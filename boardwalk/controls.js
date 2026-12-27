import {BWPad} from './pad.js?v=430d7eecf9';
import {clamp} from './land.js?v=cd32d37c5b';
export const amount=v=>Math.pow(2,(v-50)/32);
export function radial(x,y,d){
  const n=Math.hypot(x,y);if(!Number.isFinite(n)||n<=d)return [0,0];
  const a=Math.min(1,(n-d)/(1-d))/n;return [x*a,y*a]
 }
export function controls(canvas,root,signal,s,onMenu,onZoom=()=>{}){
 let paused=false,drag=null,thumb=null,dx=0,dy=0,rx=0,ry=0,menu=false;
 const pressed=new Set(),stick=document.createElement('div');
 stick.style.cssText='position:absolute;left:clamp(16px,7%,66px);bottom:calc(40px + env(safe-area-inset-bottom));width:146px;height:146px;box-sizing:border-box;border:1.5px solid #ffffff9c;border-radius:50%;background:#07173140;box-shadow:inset 0 0 0 7px #ffffff0f;pointer-events:none;display:none';
 const dot=document.createElement('div');
 dot.style.cssText='width:42px;height:42px;border-radius:50%;margin:49px;background:#fffc;border:1px solid white;box-shadow:0 3px 9px #09264544';
 // These indicators share the existing stick's non-interactive layer. They never
 // capture a second finger needed for looking around, jumping or interacting.
 const ring=document.createElement('div'),hint=document.createElement('span');
 stick.dataset.bwStick='idle';
 ring.style.cssText='position:absolute;inset:-3px;border-radius:50%;mask:radial-gradient(closest-side,transparent 90%,black 93%);-webkit-mask:radial-gradient(closest-side,transparent 90%,black 93%)';
 hint.setAttribute('role','status');
 hint.style.cssText='position:absolute;top:calc(100% + 8px);left:50%;transform:translateX(-50%);white-space:nowrap;font:700 11px/15px Arial,sans-serif;letter-spacing:0;padding:4px 8px;border-radius:14px;box-shadow:0 2px 8px #08294438;background:#061e35e8;color:#ffe39b';
 dot.innerHTML='<svg aria-hidden="true" width="26" height="26" style="margin:8px;display:none" viewBox="0 0 24 24" fill="none" stroke="#083c49" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><path d="m5 12 7-7 7 7M5 19l7-7 7 7"/></svg>';
 hint.hidden=ring.hidden=true;stick.append(ring,dot,hint);root.append(stick);
 let running=false,forwardAt=null,progress=-1,pinch=null;
 function indicate(mode){
  if(mode===stick.dataset.bwStick)return;
  stick.dataset.bwStick=mode;
  const auto=mode==='running',ready=mode==='ready';
  hint.hidden=ring.hidden=mode==='idle';
  hint.textContent=auto?'Auto-run · tap to stop':ready?'Lift to auto-run':mode==='holding'?'Hold up for 1s':'';
  hint.style.color=auto||ready?'#93ffe6':'#ffe39b';
  dot.firstChild.style.display=auto?'block':'none';
  dot.style.backgroundColor=auto?'#9bf8df':'#fffc';
  if(auto||ready)ring.style.background='#7aefda';
  progress=-1
 }
 function releaseStick(){
  thumb=null;dx=dy=0;dot.style.transform=''
 }
 function cancelRun(){
  running=false;forwardAt=null;
  releaseStick();indicate('idle')
 }
 let lastTap=-Infinity,water=false,down=false,up=false,diveTap=false,riseTap=false;
 function holdForward(){if(thumb&&Math.hypot(dx,dy)>.21)thumb.dragged=true}
 let touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;
 let crouch=false,crouchHeld=true,jump=false,padHeld=true,jumpID=null;
 let padIndex=null,padRevision=BWPad.revision,jogHeld=false,padJog=false,fullForward=false,zoomReady=true;
 function releasePad(){
  boostPad=false;padIndex=null;crouch=false;padHeld=menu=jogHeld=crouchHeld=true;padJog=fullForward=zoomReady=false
 }
 const button=document.createElement('button');
 button.type='button';button.setAttribute('aria-label','Jump');button.dataset.bwJump='true';
 button.style.cssText='position:absolute;right:clamp(20px,8vw,72px);bottom:calc(53px + env(safe-area-inset-bottom));width:78px;height:78px;min-width:0;min-height:0;box-sizing:border-box;padding:0;margin:0;border-radius:50%;border:1.5px solid #fff6cbec;box-shadow:inset 0 0 0 5px #ffffff1a,0 3px 10px #06193536;background:#071e39a8;color:white;font:700 13px/16px Arial,sans-serif;touch-action:none;-webkit-tap-highlight-color:transparent;pointer-events:auto;flex-direction:column;align-items:center;justify-content:center;gap:2px';
 button.innerHTML='<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#ffe29b" stroke-width="2.25" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M5.5 10 12 3.5 18.5 10M12 4v12M5 20h14"/></svg><span>Jump</span>';
 root.append(button);
 const show=()=>{stick.style.display=touch&&!paused?'block':'none';button.style.display=touch&&!paused?'flex':'none'};show();
 const on=(obj,k,fn)=>obj.addEventListener(k,fn,{signal});
 const dive=button.cloneNode(false);
 delete dive.dataset.bwJump;dive.dataset.dive517='';dive.setAttribute('aria-label','Dive');
 dive.style.bottom='calc(144px + env(safe-area-inset-bottom))';dive.style.display='none';root.append(dive);
 const caption=button.querySelector('span');
 on(dive,'pointerdown',ev=>{ev.preventDefault();dive.setPointerCapture(ev.pointerId);diveTap=down=true});
 for(const t of ['pointerup','pointercancel','lostpointercapture'])on(dive,t,()=>down=false);
 signal.addEventListener('abort',()=>dive.remove());
 let boostTap=false,boostMode=false,boostPad=false;
 const icon=button.querySelector('path'),jumpIcon=icon.getAttribute('d');
 function swim(wet,boostLabel=''){
  const riding=!!boostLabel&&!wet;
  if(riding!==boostMode){
   boostMode=riding;boostTap=false;
   icon.setAttribute('d',riding?'M5 5l7 7-7 7M13 5l7 7-7 7':jumpIcon);
   padJog=false
  }
  water=wet;dive.style.display=wet&&!paused?'flex':'none';
  if(!wet){down=up=diveTap=false}
  const pad=BWPad.current(),label=wet?'Rise':boostLabel||'Jump';
  const jumpHint=touch&&!boostMode?BWPad.hint('jump','Space',pad):'';
  const jumpText=label+(jumpHint?' · '+jumpHint:'');
  if(caption.textContent!==jumpText){caption.textContent=jumpText;button.setAttribute('aria-label',jumpText)}
  const bind=wet&&BWPad.hint('crouch','C',pad),txt=bind?'Dive · '+bind:'↓ Dive';
  if(wet&&dive.textContent!==txt)dive.textContent=txt;
  const tap=diveTap;diveTap=false;
  return !wet||paused?0:jumpID!==null||pressed.has('Space')||BWPad.pressed('jump',pad)?1:down||pressed.has('KeyC')||BWPad.pressed('crouch',pad)?-1:tap?-2:0
 }
 const unpress=()=>{jumpID=null;button.style.transform='';button.style.backgroundColor='#071e39a8'};
 on(button,'pointerdown',e=>{
  if(paused||e.button!==0)return;
  e.preventDefault();if(boostMode)boostTap=true;else jump=true;jumpID=e.pointerId;button.style.transform='scale(.92)';button.style.backgroundColor='#195279e0';
  button.setPointerCapture?.(e.pointerId)
 });
 for(const k of ['pointerup','pointercancel','lostpointercapture'])on(button,k,e=>{
  if(jumpID!==e.pointerId)return;
  if(k!=='pointerup')jump=false;
  unpress()
 });
 on(button,'click',e=>{if(!paused&&e.detail===0){if(boostMode)boostTap=true;else jump=true}});
 // Mouse look starts only after a drag, so clicking a pet, door or display
 // never captures the cursor. Touch look keeps its own absolute coordinates.
 let pending=null;
 const locked=()=>document.pointerLockElement===canvas;
 function endLook(){
  const d=drag;drag=pinch=null;
  if(!d?.looking)return;
  canvas.style.cursor=d.cursor;
  if(locked())document.exitPointerLock()
 }
 function startLook(d){
  d.looking=true;d.cursor=canvas.style.cursor;canvas.style.cursor='none';
  if(pending||document.pointerLockElement||!canvas.requestPointerLock)return;
  pending=d;
  // Some browsers return a promise and some report only a document event.
  // Keep this pair until the attempt settles, even if the game closes first.
  function finish(){
   if(pending!==d)return;
   pending=null;
   document.removeEventListener('pointerlockchange',finish);
   document.removeEventListener('pointerlockerror',finish);
   if(!locked())return; // Normal captured drag remains available if denied.
   if(d!==drag||paused||signal.aborted)document.exitPointerLock();
   else d.locked=true
  }
  document.addEventListener('pointerlockchange',finish);
  document.addEventListener('pointerlockerror',finish);
  try{canvas.requestPointerLock()?.then(finish,finish)}catch{finish()}
 }
 on(document,'pointerlockchange',()=>{
  // Esc can release the OS cursor without a keydown reaching the page.
  if(drag?.locked&&!locked())endLook()
 });
 on(window,'mouseup',e=>{if(e.button===0&&drag&&!drag.touch)endLook()});
 on(window,'gamepaddisconnected',e=>{if(e.gamepad?.index===padIndex)releasePad()});
 const reset=()=>{boostTap=false;lastTap=-Infinity;down=diveTap=false;cancelRun();jump=false;releasePad();unpress();pressed.clear();endLook();rx=ry=0};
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
 on(window,'blur',reset);on(window,'pagehide',reset);on(document,'visibilitychange',reset);
 on(document,'focusin',e=>{if(e.composedPath()[0]?.matches?.('input,textarea,select,[contenteditable=true]')){cancelRun();endLook()}});
 signal.addEventListener('abort',()=>{paused=true;reset();stick.remove();button.remove()},{once:true});
 on(window,'keydown',e=>{
  if(paused||e.altKey||e.ctrlKey||e.metaKey||e.target.matches?.('input,textarea,select,[contenteditable=true]'))return;
  if(e.code==='Space'){
   if(e.target.closest?.('button,a[href],[role=button]'))return;
   e.preventDefault();if(!e.repeat&&!pressed.has('Space'))jump=true;
   pressed.add('Space');return
  }
  if(e.code==='KeyC'){
   e.preventDefault();
   if(water){if(!e.repeat)diveTap=true;pressed.add(e.code);return}if(!e.repeat){cancelRun();crouch=!crouch;padJog=false}
   return
  }
  if(e.code==='ShiftLeft'||e.code==='ShiftRight'){if(!e.repeat&&!pressed.has(e.code))boostTap=true;pressed.add(e.code);return}
  if(e.code==='Escape'&&!e.repeat){e.preventDefault();cancelRun();endLook();onMenu();return}
  if(['KeyW','KeyS','KeyA','KeyD'].includes(e.code))cancelRun();
  if(['KeyW','KeyS','KeyA','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.code)){pressed.add(e.code);e.preventDefault()}
 });
 on(window,'keyup',e=>pressed.delete(e.code));
 // Only two fingers on the scenery can zoom. The stick and Jump are
 // independent. On iOS, keep native page magnification off the game canvas.
 for(const type of ['gesturestart','gesturechange']){
  canvas.addEventListener(type,e=>{if(!paused&&e.cancelable)e.preventDefault()},{signal,passive:false})
 }
 const span=(a,b)=>Math.max(20,Math.hypot(b.x-a.x,b.y-a.y));
 function shift(e){
  if(pinch&&(e.pointerId===drag.id||e.pointerId===pinch.id)){
   const finger=e.pointerId===drag.id?drag:pinch;
   finger.x=e.clientX;finger.y=e.clientY;
   const next=span(drag,pinch);
   if(Math.abs(pinch.length-next)>=1){
    // The world's camera radius is multiplied by exp(amount).
    onZoom(Math.log(pinch.length/next));pinch.length=next
   }
   return
  }
  if(thumb?.id===e.pointerId){
   const x=e.clientX-thumb.x,y=e.clientY-thumb.y,n=Math.max(51,Math.hypot(x,y));dx=x/n;dy=y/n;
   dot.style.transform='translate('+dx*51+'px,'+dy*51+'px)';
   // A full ring arms auto-run. The thumb still has manual control until lift.
   holdForward()
  }else if(drag?.id===e.pointerId){
   // Staggered lifts at the end of a pinch must not turn the avatar.
   if(drag.afterPinch){
    if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<12)return;
    drag.afterPinch=false;drag.x=e.clientX;drag.y=e.clientY;return
   }
   const f=drag.touch?.005*amount(s.touch):.004*amount(s.mouse);
   if(!drag.touch){
    // Ignore the synthetic recenter events some browsers generate at lock.
    if(!(e.buttons&1))return;
    if(locked()){
     rx+=e.movementX*f;ry+=e.movementY*f;return
    }
    if(!drag.looking){
     if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<=5)return;
     startLook(drag)
    }
   }
   rx+=(e.clientX-drag.x)*f;ry+=(e.clientY-drag.y)*f;drag.x=e.clientX;drag.y=e.clientY;
  }
 }
 on(canvas,'pointerdown',e=>{
  if(paused||e.button!==0)return;
  const t=e.pointerType!=='mouse';
  if(t){touch=true;show()}
  const m={id:e.pointerId,x:e.clientX,y:e.clientY,touch:t};
  const pos=t&&stick.getBoundingClientRect();
  const cx=t&&pos.left+pos.width/2,cy=t&&pos.top+pos.height/2;
  const radius=t&&Math.hypot(m.x-cx,m.y-cy);
  // Pick the role once, by the initial contact point. A view swipe
  // through the stick (including its bounding-box corners) stays a swipe.
  const stickHit=t&&pos.width>0&&radius<=Math.min(pos.width,pos.height)/2;
  if(stickHit&&!thumb){
   m.stop=running;if(running)cancelRun();m.start=performance.now();m.x=cx;m.y=cy
   thumb=m
  }else if(!drag)drag=m;
  else if(e.pointerType==='touch'&&drag.touch&&!pinch){
   pinch=m;pinch.length=span(drag,m)
  }else return;
  canvas.setPointerCapture(e.pointerId);shift(e)
 });
 on(canvas,'pointermove',shift);
 for(const k of ['lostpointercapture','pointerup','pointercancel'])on(canvas,k,e=>{
  const left=e.pointerId===thumb?.id,right=e.pointerId===drag?.id;
  if(left){
   if(k==='pointerup')shift(e);
   const now=performance.now(),tap=k==='pointerup'&&!thumb.dragged&&!thumb.stop&&now-thumb.start<270&&!paused&&!document.hidden;
   const twice=tap&&now-lastTap<335;cancelRun();lastTap=tap&&!twice?now:-Infinity;
   if(twice){running=true;indicate('running')}
  }
  if(pinch&&(right||e.pointerId===pinch.id)){
   if(right)drag=pinch;
   pinch=null;drag.afterPinch=true;return
  }
  // Acquiring pointer lock implicitly releases pointer capture.
  if(right&&!(k==='lostpointercapture'&&!drag.touch&&(pending===drag||locked())))endLook()
 });
 function poll(dt){
  const pad=BWPad.current(),index=pad?(pad.index??0):null;
  if((padIndex!==null&&padIndex!==index)||padRevision!==BWPad.revision)releasePad();
  padIndex=index;padRevision=BWPad.revision;
  if(pad){
   const b=BWPad.pressed('menu',pad),south=BWPad.pressed('jump',pad),j=BWPad.pressed('jog',pad);
   const low=BWPad.pressed('crouch',pad);
   const closer=BWPad.pressed('zoomin',pad),farther=BWPad.pressed('zoomout',pad);
   if(!paused&&!document.hidden){
    if(b&&!menu){cancelRun();endLook();onMenu()}
    else if(!b){
     if(south&&!padHeld)jump=true;
     if(!water&&low&&!crouchHeld){cancelRun();crouch=!crouch;padJog=false}
     boostPad=j;
     if(j&&!jogHeld){boostTap=true;if(!boostMode)padJog=!padJog;crouch=false}
     // Releasing the triggers arms zoom again after a pause or remap.
     if(!closer&&!farther)zoomReady=true;
     else if(zoomReady&&closer!==farther&&!drag&&!thumb&&jumpID===null&&
             !document.activeElement?.closest?.('input,textarea,select,[contenteditable=true],[role=dialog]')){
      onZoom((closer?-1:1)*dt*1.3)
     }
    }
   }
   menu=b;padHeld=south;jogHeld=j;crouchHeld=low
  }
  if(paused||document.hidden){if(thumb||running)cancelRun();jump=false;return [0,0,0,0,0,0]}
  if(forwardAt!==null)holdForward();
  let [x,y]=radial(dx,dy,.08);
  const key=k=>+pressed.has(k);
  let mx=key('KeyD')-key('KeyA'),my=key('KeyS')-key('KeyW');
  rx+=dt*1.85*(key('ArrowRight')-key('ArrowLeft'));ry+=dt*(key('ArrowDown')-key('ArrowUp'));
  if(pad){
   const a=pad.axes||[],d=s.deadzone/100;
   const [j,k]=radial(a[0],a[1],d),[u,v]=radial(a[2],a[3],d);
   // Click L3 while moving to jog until recentering or clicking again.
   // A full forward push also jogs. A small release margin avoids flicker.
   if(!j&&!k&&!jogHeld)padJog=false;
   fullForward=k<0&&a[1]<=(fullForward?-.83:-.92);
   mx+=j;my+=k;rx+=u*dt*2.3*amount(s.stick);ry+=v*dt*1.5*amount(s.stick);
  }
  const look=clamp(rx,-1,1);
  if((mx||my)&&(running||forwardAt!==null)){cancelRun();x=y=0}
  // Movement is rotated by the new camera yaw in world.js, so a swipe
  // changes both the view and the running direction in the same frame.
  if(running){x=0;y=-1}else{x+=mx;y+=my}
  if(jump||running)crouch=false;
  const jog=!crouch&&(running||thumb&&dy<-.85||fullForward||padJog||pressed.has('ShiftLeft')||pressed.has('ShiftRight'));
  const n=Math.max(1,Math.hypot(x,y)),result=[x/n,y/n,look,clamp(ry,-1,1)*(s.invertY?-1:1),+jog,+jump];jump=false;
  rx=ry=0;return result
 }
 return {swim,poll,resetRide:reset,takeBoost(){const active=boostTap||boostPad||pressed.has('ShiftLeft')||pressed.has('ShiftRight')||boostMode&&jumpID!==null;
  boostTap=false;return active&&!paused&&!document.hidden},cancelRun,get crouching(){return crouch},stand(){crouch=false},pause(b){paused=!!b;reset();show()}}
}
