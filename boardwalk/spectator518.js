// Owner camera. Use only actors the current public room already sends.
// Never subscribe to other rooms, move the owner, or change voice proximity.
import * as T from './three.js?v=18a1fb25';
import {fraction,entranceWidth} from './land.js?v=2612271115';

const clamp=(v,lo,hi)=>Math.max(lo,Math.min(v,hi));
const turns=[0,.78,-.78,1.56,-1.56,2.35,-2.35,Math.PI];
export function watchPlayers({root,cam,others,signal,owner,authorize,publicActor,available,freeze,notice,arena}){
 let who=null,ringside=false,serial=0,yaw=0,height=0,reach=0,offset=0,priorX=0,priorZ=0;
 const bw=root.closest('#bw'),focus=new T.Vector3(),eye=new T.Vector3(),trial=new T.Vector3();
 const cover=document.createElement('div'),bar=document.createElement('div');
 const caption=document.createElement('span'),name=document.createElement('bdi'),stop=document.createElement('button');
 cover.className='watch518';stop.type='button';stop.textContent='Stop watching';
 caption.append('Watching ',name);caption.setAttribute('role','status');
 bar.append(caption,stop);cover.append(bar);
 // Share one set of camera controls with the arena renderer. The cover
 // owns the gestures so orbiting never turns, walks or zooms the owner.
 const orbit={manual:false,yaw:0,tilt:.32,zoom:1},held=new Set(),points=new Map();
 const help=document.createElement('aside'),hint=document.createElement('span'),reset=document.createElement('button');
 help.style.cssText='display:flex;align-items:center;gap:12px;position:absolute;bottom:calc(14px + env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);width:max-content;max-width:94%;padding:5px 5px 5px 15px;box-sizing:border-box;background:#071d35e8;border:1px solid #91d0ef66;border-radius:17px;font:600 13px system-ui;color:#effaff';
 reset.type='button';reset.textContent='Reset view';help.append(hint,reset);cover.append(help);
 function home(){points.clear();held.clear();orbit.manual=false;orbit.zoom=1;cover.style.cursor='grab'}
 reset.onclick=()=>{home();stop.focus({preventScroll:true})};
 function turn(x,y,z){
  if(!x&&!y&&!z)return;
  orbit.manual=true;orbit.yaw+=x;orbit.tilt=clamp(orbit.tilt+y,-.12,1.48);
  orbit.zoom=clamp(orbit.zoom*Math.exp(z),.28,6)
 }
 cover.onpointerdown=e=>{
  if(e.target!==cover||e.button>0)return;
  e.preventDefault();e.stopPropagation();cover.setPointerCapture(e.pointerId);
  points.set(e.pointerId,e);cover.style.cursor='grabbing'
 };
 cover.onpointermove=e=>{
  const p=points.get(e.pointerId);if(!p)return;
  e.preventDefault();e.stopPropagation();
  if(points.size===1)turn((e.clientX-p.clientX)*.006,(e.clientY-p.clientY)*.005,0);
  else if(points.size===2){
   const q=points.values().next().value===p?[...points.values()][1]:points.values().next().value;
   const d=a=>Math.max(10,Math.hypot(a.clientX-q.clientX,a.clientY-q.clientY));
   turn(0,0,Math.log(d(p)/d(e)))
  }
  points.set(e.pointerId,e)
 };
 cover.onpointerup=cover.onlostpointercapture=cover.onpointercancel=e=>{points.delete(e.pointerId);if(!points.size)cover.style.cursor='grab'};
 cover.addEventListener('wheel',e=>{e.preventDefault();e.stopPropagation();turn(0,0,clamp(e.deltaY*(e.deltaMode?.045:.00125),-.6,.6))},{passive:false});
 const cameraKeys=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Equal','Minus','NumpadAdd','NumpadSubtract','KeyR'];
 window.addEventListener('keydown',e=>{
  if(!who||!cameraKeys.includes(e.code)||e.metaKey||e.ctrlKey)return;
  e.preventDefault();e.stopImmediatePropagation();if(e.code==='KeyR')home();else held.add(e.code)
 },{signal,capture:true});
 window.addEventListener('keyup',e=>held.delete(e.code),{signal});
 window.addEventListener('blur',()=>{held.clear();points.clear()},{signal});
 let wasReset=false;
 function controls(dt){
  const map=window.BWPad,game=map?.active()?map.current():null;
  const axis=i=>{const v=game?.axes[i]||0;return Math.sign(v)*Math.max(0,Math.abs(v)-.18)/.82};
  const btn=k=>game?.buttons[map.button(k)]?.value||0;
  const x=held.has('ArrowRight')-held.has('ArrowLeft')+axis(2);
  const y=held.has('ArrowUp')-held.has('ArrowDown')-axis(3);
  const z=(held.has('Minus')||held.has('NumpadSubtract'))-(held.has('Equal')||held.has('NumpadAdd'))+btn('zoomout')-btn('zoomin');
  turn(x*dt*2.65,y*dt*1.55,z*dt*1.4);
  const pressed=!!game?.buttons[map.button('bag')]?.pressed;
  if(pressed&&!wasReset)home();wasReset=pressed
 }
 const peer=id=>{
  if(!owner()||signal.aborted)return null;
  const a=others.get(String(id));
  if(!a||a.removed||a.touring||!publicActor(a))return null;
  return arena?.hasVisitor(a.id)&&!arena.canObserve(a.id)?null:a
 };
 function end(message){
  ++serial;
  if(!who)return;
  who=null;
  try{
   home();cover.remove();bw?.classList.remove('spectating518','ringside652');
   if(ringside){ringside=false;arena.stopObserving()}
  }finally{if(!signal.aborted)freeze(false)}
  if(!signal.aborted&&message)notice(message)
 }
 const stopHint=()=>{
  const m=window.BWPad,pad=m?.active();
  stop.textContent='Stop watching'+(pad?' · '+m.prompt(1):'');
  hint.textContent=pad?'Right stick to orbit · '+m.prompt(m.button('zoomin'))+' / '+m.prompt(m.button('zoomout'))+' to zoom':'Drag to orbit · Scroll or pinch to zoom';
  reset.textContent='Reset view'+(pad?' · '+m.prompt(m.button('bag')):'')
 };
 window.addEventListener('bwinputchange',stopHint,{signal});stopHint();
 stop.onclick=()=>end();
 signal.addEventListener('abort',()=>end(),{once:true});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)end()},{signal});
 window.addEventListener('keydown',e=>{
  if(!who||e.code!=='Escape')return;
  e.preventDefault();e.stopImmediatePropagation();end()
 },{signal,capture:true});
 async function start(id){
  if(who||signal.aborted||!owner())return false;
  const a=peer(id);
  if(!a){notice('That player is no longer on this Boardwalk.');return false}
  const hall=!!arena?.hasVisitor(a.id);
  if(!available(hall)){notice('Finish your current activity before watching.');return false}
  const n=++serial;
  let ok=false;
  try{ok=await authorize(hall?'ringside652':undefined)}catch{}
  if(n!==serial||signal.aborted)return false;
  if(ok!==true||!owner()){notice('Could not confirm owner access.');return false}
  if(a!==peer(id)||hall!==!!arena?.hasVisitor(a.id)||!available(hall)||document.hidden){
   notice('This player is no longer available to watch.');return false
  }
  home();orbit.yaw=a.face||0;orbit.tilt=.32;
  if(hall){
   if(!arena.observe(a.id,orbit)){notice('Arena view unavailable. Try again in a moment.');return false}
   ringside=true;bw?.classList.add('ringside652')
  }
  who=a;reach=offset=0;name.textContent=who.username||'Player';
  freeze(true);bw?.classList.add('spectating518');root.append(cover);
  stop.focus({preventScroll:true});return true
 }
 // Names remain inert for all other players and for private projections.
 function label(a,enabled){
  const tag=a.tag;
  if(!tag||!!a.watch518===enabled)return;
  a.watch518=enabled;
  if(enabled){
   tag.classList.add('watchName518');tag.style.pointerEvents='auto';tag.tabIndex=0;
   tag.title='Spectate '+a.username;tag.setAttribute('aria-label',tag.title);tag.setAttribute('role','button');
   tag.onclick=event=>{event.stopPropagation();start(a.id)};
   tag.onkeydown=event=>{
    if(!event.repeat&&(event.code==='Space'||event.code==='Enter')){
     event.preventDefault();event.stopPropagation();start(a.id)
    }
   }
  }else{
   tag.classList.remove('watchName518');tag.style.pointerEvents='none';
   for(const attr of ['tabindex','role','title','aria-label'])tag.removeAttribute(attr);
   tag.onclick=tag.onkeydown=null
  }
 }
 function frame(dt){
  if(!who)return null;
  if(!available(ringside)||peer(who.id)!==who||ringside!==!!arena?.hasVisitor(who.id)){
   end('Stopped watching.');return null
  }
  // The Arena renders its own camera. Keep the exterior viewpoint intact.
  controls(dt);
  if(ringside)return who.position;
  const p=who.position,pose=who.sea;
  const vehicle=pose==='ski'||pose==='atv'||pose==='rescue'||pose==='sail'||pose==='surfboard'||pose==='kayak';
  const swim=pose==='swim'||pose==='paddle';
  // The pose code travels separately from the wheels' actual height.
  // At the figure-eight crossing both levels have the same horizontal
  // coordinates, so a gate reset can also be a purely vertical snap.
  const feet=pose==='atv'?who.pivot.position.y:p.y;
  const level=feet+(swim?.36:pose==='sail'?2:pose==='kayak'?.89:vehicle?1.24:1.12-.3*(who.low||0));
  const snap=!reach||Math.hypot(p.x-priorX,p.z-priorZ)>5||Math.abs(level-height)>2.8;
  priorX=p.x;priorZ=p.z;
  if(snap){yaw=who.face;height=level;offset=0}
  yaw+=Math.atan2(Math.sin(who.face-yaw),Math.cos(who.face-yaw))*(1-Math.exp(-8*dt));
  height+=(level-height)*(1-Math.exp(-(vehicle?6:13)*dt));
  focus.set(p.x,height,p.z);
  const base=(cam.aspect<.9?4.65:4.12)+(vehicle?1.3+clamp((who.speed||0)/9,0,1.45):0);
  const rise=vehicle?1.88:1.36;
  if(!orbit.manual){orbit.yaw=yaw+offset;orbit.tilt=Math.atan2(rise,base)}
  const radius=Math.hypot(base,rise)*orbit.zoom;
  const dist=radius*Math.cos(orbit.tilt),lift=radius*Math.sin(orbit.tilt);
  const lower=feet<.72&&p.z>3&&p.z<60.2;
  const below=swim&&p.y<-.55;
  const clearance=(shift,target)=>{
   const s=(orbit.manual?orbit.yaw:yaw)+shift;
   target.set(p.x-Math.sin(s)*dist,Math.max(feet+.21,height+lift),p.z+Math.cos(s)*dist);
   const under=lower&&Math.min(Math.abs(p.x),Math.sign(p.x)*target.x)<entranceWidth(p.z)+1.1;
   if(under)target.y=Math.min(target.y,1.58);
   else if(below)target.y=clamp(target.y,Math.min(-.2,.16-.39*(target.z-60.1)),-.19);
   const t=fraction(focus,target,.13,under);
   return Math.max(.12/radius,t-.05/radius)
  };
  // When backing against a kiosk, keep a clear shoulder instead of
  // squeezing the camera into the watched avatar.
  let best=clearance(0,eye),chosen=0;
  if(!orbit.manual&&best*radius<2.15){
   for(const side of turns){
    if(!side)continue;
    const t=clearance(side,trial);
    if(t>best+(offset===side?0:.075)){best=t;chosen=side;eye.copy(trial)}
    if(best*radius>=3.3)break
   }
  }
  offset=chosen;
  reach=snap?best:Math.min(best,reach+(best-reach)*(1-Math.exp(-9*dt)));
  cam.position.copy(focus).lerp(eye,reach);cam.lookAt(focus);cam.updateMatrixWorld();
  return p
 }
 return {start,end,frame,label,can:id=>!!peer(id),get active(){return !!who},get target(){return who}}
}
