import {clamp} from './land.js?v=989f8261';
export function controls(canvas,root,signal,s,onMenu,onZoom=()=>{}){
 let paused=false,drag=null,thumb=null,dx=0,dy=0,rx=0,ry=0,menu=false;
 const pressed=new Set(),stick=document.createElement('div');
 stick.style.cssText='position:absolute;left:clamp(16px,7%,66px);bottom:calc(40px + env(safe-area-inset-bottom));width:106px;height:106px;box-sizing:border-box;border:1.5px solid #ffffff9c;border-radius:50%;background:#07173140;box-shadow:inset 0 0 0 7px #ffffff0f;pointer-events:none;display:none';
 const dot=document.createElement('div');
 dot.style.cssText='width:42px;height:42px;border-radius:50%;margin:31px;background:#fffc;border:1px solid white;box-shadow:0 3px 9px #09264544';
 stick.append(dot);root.append(stick);
 let touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;
 let jump=false,padHeld=true;
 const button=document.createElement('button');
 button.type='button';button.setAttribute('aria-label','Jump');button.dataset.bwJump='true';
 button.style.cssText='position:absolute;right:clamp(20px,8vw,72px);bottom:calc(53px + env(safe-area-inset-bottom));width:78px;height:78px;min-width:0;min-height:0;box-sizing:border-box;padding:0;margin:0;border-radius:50%;border:1.5px solid #fff6cbec;box-shadow:inset 0 0 0 5px #ffffff1a,0 3px 10px #06193536;background:#071e39a8;color:white;font:700 13px/16px Arial,sans-serif;touch-action:none;-webkit-tap-highlight-color:transparent;pointer-events:auto;flex-direction:column;align-items:center;justify-content:center;gap:2px';
 button.innerHTML='<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#ffe29b" stroke-width="2.25" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M5.5 10 12 3.5 18.5 10M12 4v12M5 20h14"/></svg><span>Jump</span>';
 root.append(button);
 const show=()=>{stick.style.display=touch&&!paused?'block':'none';button.style.display=touch&&!paused?'flex':'none'};show();
 const on=(obj,k,fn)=>obj.addEventListener(k,fn,{signal});
 const unpress=()=>{button.style.transform='';button.style.backgroundColor='#071e39a8'};
 on(button,'pointerdown',e=>{
  if(paused||e.button!==0)return;
  e.preventDefault();jump=true;button.style.transform='scale(.92)';button.style.backgroundColor='#195279e0';
  button.setPointerCapture?.(e.pointerId)
 });
 for(const k of ['pointerup','pointercancel','lostpointercapture'])on(button,k,unpress);
 on(button,'click',e=>{if(!paused&&e.detail===0)jump=true});
 const reset=()=>{jump=false;padHeld=true;unpress();pressed.clear();drag=thumb=null;dx=dy=rx=ry=0;dot.style.transform=''};
 const amount=v=>Math.pow(2,(v-50)/32);
 // The first wheel sequence can still target the loading layer or HUD.
 // Capture by viewport bounds so zoom needs neither focus nor a prior click.
 window.addEventListener('wheel',e=>{
  if(paused||document.hidden||e.ctrlKey||e.metaKey||!canvas.isConnected)return;
  if(e.target.closest?.('input,select,textarea,[contenteditable=true],[role=dialog],[aria-modal=true]'))return;
  const r=canvas.getBoundingClientRect();
  if(!r.width||!r.height||e.clientX<r.left||e.clientX>=r.right||e.clientY<r.top||e.clientY>=r.bottom)return;
  const units=e.deltaMode===1?32:e.deltaMode===2?r.height:1;
  const delta=e.deltaY||(e.shiftKey?e.deltaX:0);
  if(!Number.isFinite(delta)||!delta)return;
  if(e.cancelable)e.preventDefault();
  onZoom(clamp(delta*units,-180,180)*.00145)
 },{signal,passive:false,capture:true});
 on(window,'blur',reset);on(document,'visibilitychange',reset);
 on(window,'keydown',e=>{
  if(paused||e.altKey||e.ctrlKey||e.metaKey||e.target.matches?.('input,textarea,select,[contenteditable=true]'))return;
  if(e.code==='Space'){
   if(e.target.closest?.('button,a[href],[role=button]'))return;
   e.preventDefault();if(!e.repeat&&!pressed.has('Space'))jump=true;
   pressed.add('Space');return
  }
  if(e.code==='ShiftLeft'||e.code==='ShiftRight'){pressed.add(e.code);return}
  if(e.code==='Escape'&&!e.repeat){e.preventDefault();onMenu();return}
  if(['KeyW','KeyS','KeyA','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.code)){pressed.add(e.code);e.preventDefault()}
 });
 on(window,'keyup',e=>pressed.delete(e.code));
 function shift(e){
  if(thumb?.id===e.pointerId){
   const x=e.clientX-thumb.x,y=e.clientY-thumb.y,n=Math.max(34,Math.hypot(x,y));dx=x/n;dy=y/n;
   dot.style.transform='translate('+dx*34+'px,'+dy*34+'px)';
  }else if(drag?.id===e.pointerId){
   const f=drag.touch?.005*amount(s.touch):.004*amount(s.mouse);
   rx+=(e.clientX-drag.x)*f;ry+=(e.clientY-drag.y)*f;drag.x=e.clientX;drag.y=e.clientY;
  }
 }
 on(canvas,'pointerdown',e=>{
  if(paused||e.button!==0)return;
  const t=e.pointerType!=='mouse',r=canvas.getBoundingClientRect();
  if(t){touch=true;show()}
  const m={id:e.pointerId,x:e.clientX,y:e.clientY,touch:t};
  if(t&&m.x-r.left<r.width*.5&&!thumb){
   const pos=stick.getBoundingClientRect();
   if(Math.hypot(m.x-pos.left-53,m.y-pos.top-53)<72){m.x=pos.left+53;m.y=pos.top+53}
   thumb=m
  }else if(!drag)drag=m;else return;
  canvas.setPointerCapture(e.pointerId);shift(e)
 });
 on(canvas,'pointermove',shift);
 for(const k of ['lostpointercapture','pointerup','pointercancel'])on(canvas,k,e=>{
  if(e.pointerId===thumb?.id){thumb=null;dx=dy=0;dot.style.transform=''}
  if(e.pointerId===drag?.id)drag=null
 });
 function radial(x,y,d){
  const n=Math.hypot(x,y);if(!Number.isFinite(n)||n<=d)return [0,0];
  const a=Math.min(1,(n-d)/(1-d))/n;return [x*a,y*a]
 }
 function poll(dt){
  let pad;
  try{pad=Array.from(navigator.getGamepads?.()||[]).find(g=>g?.connected)}catch{}
  const b=!!pad?.buttons[9]?.pressed;
  if(b&&!menu&&!paused)onMenu();menu=b;
  const south=!!pad?.buttons[0]?.pressed;
  if(!paused&&south&&!padHeld)jump=true;
  padHeld=south;
  if(paused||document.hidden){jump=false;return [0,0,0,0,0,0]}
  let [x,y]=radial(dx,dy,.08);
  const key=k=>+pressed.has(k);
  x+=key('KeyD')-key('KeyA');y+=key('KeyS')-key('KeyW');
  rx+=dt*1.85*(key('ArrowRight')-key('ArrowLeft'));ry+=dt*(key('ArrowDown')-key('ArrowUp'));
  if(pad){
   const a=pad.axes,d=s.deadzone/100;
   const [j,k]=radial(a[0],a[1],d),[u,v]=radial(a[2],a[3],d);
   x+=j;y+=k;rx+=u*dt*2.3*amount(s.stick);ry+=v*dt*1.5*amount(s.stick);
  }
  const jog=pressed.has('ShiftLeft')||pressed.has('ShiftRight');
  const n=Math.max(1,Math.hypot(x,y)),result=[x/n,y/n,clamp(rx,-1,1),clamp(ry,-1,1)*(s.invertY?-1:1),+jog,+jump];jump=false;
  rx=ry=0;return result
 }
 return {poll,pause(b){paused=!!b;reset();show()}}
}
