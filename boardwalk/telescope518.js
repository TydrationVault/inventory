// All nine eyepieces use the existing world camera and controller settings.
// Moving the eye never relocates a player or broadcasts camera coordinates.
import {BWPad} from './pad.js?v=430d7eecf9';

const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const smooth=x=>x*x*(3-2*x);
const css=`
#bw.lens518>:is(.bw-use,.bw-top,.bw-left,.bw-over,.bw-mid,.bw-low,.bw-hint,.bw-tools,.t14-tip,.t14-pin,.t14-pill,.t14-paw,.sip150,.rideHUD12,.q517-hud,.bw-note,.bw-auto,.mic5164,.vl-clock,.bw-tap,.map516),
[data-optics518]>:not(.telescope518,canvas){display:none!important;pointer-events:none!important}
.telescope518[hidden]{display:none!important}
.telescope518{position:absolute;inset:0;z-index:15;pointer-events:none;color:#fff9df;text-align:center;user-select:none;touch-action:none;
 font:600 13px/1.22 system-ui,sans-serif;font-variant-numeric:tabular-nums;
 background:radial-gradient(ellipse 56% 54% at center,transparent 62%,#02223b24 82%,#011c3299 89%,#edc26a9c 89.3%,#061728e6 90%,#081725 94%)}
.telescope518 .glassMarks{position:absolute;left:50%;top:50%;width:78px;height:78px;transform:translate(-50%,-50%);filter:drop-shadow(0 1px 1px #031729ad)}
.telescope518 .bearing,.telescope518 .lensControls,.telescope518 .lensTips{
 position:absolute;left:50%;transform:translateX(-50%);box-sizing:border-box;max-width:calc(100% - 18px);width:max-content;
 background:#04213bef;box-shadow:inset 0 0 0 1px #f3d39375,0 4px 14px #0004;border-radius:18px}
.telescope518 .bearing{top:calc(env(safe-area-inset-top) + 14px);padding:7px 16px;color:#fff0be;letter-spacing:1px}
.telescope518 .lensTips{bottom:calc(env(safe-area-inset-bottom) + 86px);padding:7px 13px;font-size:clamp(11px,3.45vw,13px);text-wrap:balance}
.telescope518 .lensControls{bottom:calc(env(safe-area-inset-bottom) + 14px);display:flex;align-items:center;gap:4px;padding:6px;pointer-events:auto}
#bw .telescope518 button{margin:0;display:block;border-radius:13px;border:1px solid #82cccda1;background:linear-gradient(#176078,#0a3f57);color:white;
 font:700 24px/1 system-ui,sans-serif;box-shadow:inset 0 -3px #00182a52;appearance:none;min-width:46px;min-height:46px;padding:0 7px;
 cursor:pointer;touch-action:none;-webkit-tap-highlight-color:transparent}
#bw .telescope518 button:last-child{margin-left:6px;background:linear-gradient(#fff2b7,#efb84d);color:#062139;border-color:#ffe39d;font-size:15px;padding-inline:16px}
#bw .telescope518 button:active{transform:translateY(2px)}
#bw .telescope518 button:focus-visible{outline:2px solid white;outline-offset:1px}
.telescope518 .power{display:block;width:57px;font-size:16px;color:#fff3ce}
#bw .bf510-use[data-lens518]{--stamp:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Cpath stroke='%23f8d17f' stroke-width='3' stroke-linecap='round' d='M20 21L12 34M20 21L28 34M20 21V34'/%3E%3Cg transform='rotate(-24 20 16)'%3E%3Crect fill='%23ffe19a' x='4' y='13' width='23' height='7' rx='2'/%3E%3Crect fill='%235ccae7' x='14' y='10' width='17' height='13' rx='2'/%3E%3Crect fill='%23f9b946' x='29' y='7' width='6' height='19' rx='2'/%3E%3C/g%3E%3C/svg%3E")}
@media(pointer:coarse) and (orientation:portrait){
 #bw .bw-use .bf510-use[data-lens518][data-station]:has(small:not([hidden])){width:100%;max-width:100%;flex-direction:column;gap:4px;padding:7px 5px;white-space:normal}
 #bw .bw-use .bf510-use[data-lens518][data-station] small{padding:2px 5px}
}
`;
const cardinals=['N','NE','E','SE','S','SW','W','NW'];
const plus=['Equal','NumpadAdd'],minus=['Minus','NumpadSubtract'];
export function telescope({root,cam,player,input,signal,available}){
 const host=root.closest('#bw'),lens=document.createElement('div'),style=document.createElement('style');
 style.textContent=css;lens.className='telescope518';lens.hidden=true;
 lens.innerHTML=`<div class="bearing"></div>
 <svg class="glassMarks" aria-hidden="true" viewBox="-39 -39 78 78" fill="none" stroke="#fff9dfbb" stroke-width="1.2">
  <path d="M-37 0h28M9 0h28M0-37v28M0 9v28M-24-4v8M24-4v8M-4-24h8M-4 24h8"/><circle r="4"/>
 </svg>
 <div class="lensTips"></div>
 <div class="lensControls" role="group" aria-label="Telescope">
  <button type="button" aria-label="Zoom out">−</button><span class="power"></span>
  <button type="button" aria-label="Zoom in">+</button><button type="button" aria-label="Exit telescope">Exit</button>
 </div>`;
 root.append(style,lens);
 const bearing=lens.querySelector('.bearing'),tips=lens.querySelector('.lensTips'),power=lens.querySelector('.power');
 const [out,closer,exit]=lens.querySelectorAll('button');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let scope=null,held=0;
 const keys=new Set();
 const listen=(target,name,fn,capture=false)=>target.addEventListener(name,fn,{signal,capture});
 const down=g=>BWPad.pressed('interact',g)||BWPad.pressed('back',g);
 function hint(){
  if(!scope)return;
  const g=BWPad.active();
  tips.textContent=g?'Pan with either stick · '+BWPad.prompt('zoomin',g)+' / '+BWPad.prompt('zoomout',g)+' zoom · '+BWPad.prompt('back',g)+' exit':
   BWPad.mode()==='touch'?'Drag to pan · Pinch to zoom':'Drag or use arrows · Scroll or ± to zoom · Esc exits'
 }
 function open(q){
  if(scope||!available(q))return;
  input.resetRide();
  // Frame the crossing riders from the westernmost promenade viewer,
  // the ski course from the west rail and the sailboat from the east.
  const yaw=q.x===-97?.109:q.x===28?.32:q.x===48?.06:q.z>0?(q.x<0?-1.11:1.36):q.angle;
  const pitch=q.x===-97?-.111:q.z>0?.04:.026;
  scope={q,pitch,tilt:pitch,yaw,pan:yaw,zoom:2.35,power:2.35,age:0,closing:false,
   saved:{zoom:cam.zoom,near:cam.near,eye:cam.position.clone(),heading:cam.quaternion.clone(),visible:player.pivot.visible},
   padHeld:down(BWPad.current())};
  cam.userData.telescope518=true;
  host?.classList.add('lens518');root.dataset.optics518='';lens.hidden=false;hint();
  lens.style.opacity='0';if(BWPad.mode()==='keyboard')exit.focus({preventScroll:true})
 }
 function restore(){
  if(!scope)return;
  const {zoom,near,eye,heading,visible}=scope.saved;
  cam.position.copy(eye);cam.quaternion.copy(heading);
  cam.zoom=zoom;cam.near=near;cam.updateProjectionMatrix();cam.updateMatrixWorld();
  delete cam.userData.telescope518;
  player.pivot.visible=visible;scope=null;held=0;keys.clear();
  if(lens.contains(document.activeElement))document.activeElement.blur();
  lens.hidden=true;host?.classList.remove('lens518');delete root.dataset.optics518;
  input.resetRide()
 }
 function leave(){
  if(!scope||scope.closing)return;
  scope.closing=true;held=0;keys.clear();input.resetRide()
 }
 function zoom(delta){
  if(!scope)return false;
  if(!scope.closing&&Number.isFinite(delta))scope.power=clamp(scope.power*Math.exp(-delta),1,8);
  return true
 }
 // Tap for a precise notch, hold for a continuous sweep. Native clicks
 // keep assistive activation working without doubling a pointer press.
 for(const [button,sign] of [[out,1],[closer,-1]]){
  listen(button,'pointerdown',e=>{
   if(e.button||!scope||!e.isPrimary)return;
   e.preventDefault();button.setPointerCapture(e.pointerId);
   held=sign;scope.hold=0;zoom(sign*.204)
  });
  for(const name of ['pointerup','pointercancel','lostpointercapture'])listen(button,name,()=>held=0);
  listen(button,'click',e=>{if(!e.detail)zoom(sign*.204)})
 }
 // After a mobile pinch the browser may delay or suppress the synthetic
 // click. Honor a deliberate release inside Exit on the same frame.
 let exitId=null;
 listen(exit,'pointerdown',e=>{
  if(e.pointerType!=='touch'||e.button||!scope||!e.isPrimary)return;
  exitId=e.pointerId;exit.setPointerCapture(exitId)
 });
 listen(exit,'pointerup',e=>{
  if(e.pointerId!==exitId)return;
  exitId=null;
  const r=exit.getBoundingClientRect();
  if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom)leave()
 });
 for(const event of ['pointercancel','lostpointercapture'])listen(exit,event,e=>{
  if(e.pointerId===exitId)exitId=null
 });
 exit.addEventListener('touchend',e=>{if(e.cancelable)e.preventDefault()},{signal,passive:false});
 listen(exit,'click',leave);
 listen(window,'bwinputchange',hint);
 listen(window,'blur',restore);
 listen(document,'visibilitychange',()=>{if(document.hidden)restore()});
 listen(window,'keydown',e=>{
  if(!scope||e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return;
  const k=e.code;
  if(k!=='Escape'&&k!=='KeyE'&&!plus.includes(k)&&!minus.includes(k))return;
  e.preventDefault();e.stopImmediatePropagation();
  if(e.repeat)return;
  if(k==='Escape'||k==='KeyE')leave();
  else {keys.add(k);zoom(plus.includes(k)?-.14:.14)}
 },true);
 listen(window,'keyup',e=>keys.delete(e.code),true);
 signal.addEventListener('abort',()=>{restore();style.remove();lens.remove()},{once:true});
 function look(x,z,dx,dy,jump,dt){
  if(!scope)return false;
  const s=scope;
  if(!available(s.q)){restore();return false}
  const pad=down(BWPad.current());
  if(pad&&!s.padHeld)leave();
  s.padHeld=pad;input.stand();if(x||z)input.cancelRun();
  if(s.closing){
   s.age-=dt/.25;
   if(s.age<=0||reduced.matches)restore();
   return true
  }
  s.age=reduced.matches?1:Math.min(1,s.age+dt/.36);
  if(held&&(s.hold+=dt)>.31)zoom(held*dt*1.65);
  if(keys.size)zoom((+minus.some(k=>keys.has(k))-plus.some(k=>keys.has(k)))*dt*1.32);
  // Unbounded yaw avoids any seam when turning around to follow a rider.
  const gain=1.52/(.62+.38*s.zoom);
  s.pan-=(dx+x*dt*1.75)*gain;
  s.tilt=clamp(s.tilt+(dy+z*dt*1.14)*gain,-1.13,1.12);
  const turn=1-Math.exp(-dt*16);
  s.yaw+=(s.pan-s.yaw)*turn;s.pitch+=(s.tilt-s.pitch)*turn;
  s.zoom+=(s.power-s.zoom)*(1-Math.exp(-dt*12));
  return true
 }
 function view(){
  if(!scope)return false;
  const {saved,q,yaw,pitch,age,zoom}=scope;
  const t=smooth(age),sin=Math.sin(yaw),cos=Math.cos(yaw);
  // Rotate the objective around the pivot rather than panning back
  // through the metal eyepieces. Keep the same eye and aim for all FOVs.
  const eye=cam.position.set(q.x+.46*sin,q.y+1.565,q.z+.46*cos);
  cam.lookAt(eye.x+sin,eye.y-Math.tan(pitch),eye.z+cos);
  if(t<1){eye.lerp(saved.eye,1-t);cam.quaternion.slerp(saved.heading,1-t)}
  const mag=saved.zoom+(zoom-saved.zoom)*t,near=saved.near+(.23-saved.near)*t;
  if(Math.abs(cam.zoom-mag)>.00001||cam.near!==near){
   cam.zoom=mag;cam.near=near;cam.updateProjectionMatrix()
  }
  cam.updateMatrixWorld();player.pivot.visible=false;
  const angle=((Math.round(180-yaw*180/Math.PI)%360)+360)%360;
  if(scope.bearing!==angle){
   scope.bearing=angle;bearing.textContent=cardinals[Math.round(angle/45)%8]+'  '+String(angle).padStart(3,'0')+'°'
  }
  const value=Math.round(mag*10);
  if(scope.value!==value){scope.value=value;power.textContent=(value/10).toFixed(1)+'×'}
  if(scope.opacity!==t){scope.opacity=t;lens.style.opacity=t}
  return true
 }
 return {get active(){return !!scope},open,zoom,look,view,leave}
}
