import { atvBindingsVersion,atvKey,atvMouse,atvPad,atvCommand,readAtvInput,buttonValue } from './atv-input655.js';
import {BWPad} from './pad.js?v=430d7eecf9';
import {clamp} from './land.js?v=2612271115';
export const amount=v=>Math.pow(2,(v-50)/32);
export function radial(x,y,d){
  const n=Math.hypot(x,y);if(!Number.isFinite(n)||n<=d+1e-7)return [0,0];
  const a=Math.min(1,(n-d)/(1-d))/n;return [x*a,y*a]
 }
// Touch is centred in software. A physical stick must respect the
// saved radial dead zone, even when a keyboard or mouse is in use.
const neutral721=.005;
function walkingPressure(x,y,d){
 const n=Math.min(1,Math.hypot(x,y));
 if(!(n>d+1e-7))return 0;
 const edge=d===neutral721?.01:Math.max(.25,d+.09);
 if(n>=edge)return n;
 const t=(n-d)/(edge-d);
 return d===neutral721?n*t*(2-t):n*t*t*(3-2*t)
}
function rushAxes721(x,y,d=neutral721){
 const pressure=walkingPressure(x,y,d);
 if(!pressure)return [0,0];
 const scale=pressure/Math.hypot(x,y);
 return [x*scale,y*scale]
}
// Both exploration controllers call this once per frame on dead-zoned axes.
// The original push may still be held during the click. Its release is part
// of that gesture. A fresh deflection always belongs to manual movement.
export function sprintLatch(){
 let active=false,free=false,ux=0,uy=0,low=0;
 function reset(){active=free=false;low=0}
 function update(x,y,click,allow){
  if(!allow){reset();return false}
  if(!active){
   if(!click||y>=0||Math.abs(x)>-y)return false;
   low=Math.hypot(x,y);ux=x/low;uy=y/low;active=true
  }else if(click)reset();
  else if(!x&&!y)free=true;
  else{
   const along=x*ux+y*uy;
   // Cancel on a turn, reversal or renewed push even if the controller
   // skipped the exact centre sample. Tolerate wobble on spring return.
   if(free||along<=0||Math.abs(x*uy-y*ux)>.14||along>low+.14)reset();
   else low=Math.min(low,along)
  }
  return active
 }
 return {update,reset,get active(){return active}}
}
// Context actions are mounted in several full-screen HUDs. Project the posed
// avatar once, including seated/swimming poses, without changing the camera.
const townActions690='.bf510-use,.mob682.prompt,.mob682:not(.prompt)>[data-action=ask],.quadSeat6812,.shopHint17,.browse42,.ws673 .open,.tr6812>.go[data-do=ask],[data-context690],.q517-emote26';
export function anchorTouchActions(hud,actor,camera,point,hall=false){
 if(!hud||!actor)return;
 let left,top;
 for(const action of hud.querySelectorAll(hall?'.hContext,.q517-emote26':townActions690)){
  if(action.hidden)continue;
  if(top==null){
   if(actor.model?.crown)actor.model.crown(point);
   else{point.copy(actor.pivot.position);point.y+=actor.model?.height||1.8}
   point.y+=.1;point.project(camera);
   const seen=actor.pivot.visible&&Math.abs(point.z)<=1;
   // Keep labels stable during idle animation and away from the thumb zone
   // even if the avatar leaves the frame at a wall or while zoomed in.
   left=seen?clamp(Math.round((1+point.x)*200)/4,43,57):50;
   top=seen?clamp(Math.round((1-point.y)*200)/4,0,50):38
  }
  const target=action.classList.contains('bf510-use')?action.parentElement:action;
  // Ride again and Reboard are children of the countdown, not the full screen.
  const inTimer=action.dataset.action==='ask',x=left+(inTimer?'vw':'%'),y=top+(inTimer?'dvh':'%');
  if(target.style.getPropertyValue('--head-x690')!==x)target.style.setProperty('--head-x690',x);
  if(target.style.getPropertyValue('--head-y690')!==y)target.style.setProperty('--head-y690',y)
 }
}
export function controls(canvas,root,signal,s,onMenu,onZoom=()=>{},punchReserved=()=>false,followZoom=()=>false,tug20=()=>false,lookHeld140=()=>false,golf=()=>null){
 let paused=false,blurred=false,drag=null,thumb=null,dx=0,dy=0,rx=0,ry=0,menu=false;
 const pressed=new Set(),atvKeys=new Set(),atvButtons=new Set(),stick=document.createElement('div');
 let onAtv=false,noBoost=false,atvRevision=atvBindingsVersion();
 stick.style.cssText='position:absolute;left:max(clamp(16px,7%,66px),env(safe-area-inset-left));--floor:calc(clamp(12px,25vh - 88px,40px) + env(safe-area-inset-bottom));bottom:var(--floor);--size:clamp(96px,54vh - 64px - var(--floor),146px);width:calc(1.25 * var(--size));height:calc(1.25 * var(--size));box-sizing:border-box;border:1.5px solid #ffffff9c;border-radius:50%;background:#07173140;box-shadow:inset 0 0 0 7px #ffffff0f;pointer-events:none;display:none';
 const dot=document.createElement('div');
 dot.style.cssText='display:grid;place-items:center;width:55px;height:55px;border-radius:50%;position:absolute;left:50%;top:50%;margin:-27.5px;box-sizing:border-box;background:#fffc;border:1px solid white;box-shadow:0 3px 9px #09264544';
 // This is a passive tip. Only contacts inside the circle can take over movement.
 const sprint=document.createElement('span');
 sprint.dataset.bwSprint='';sprint.textContent='Hold to auto sprint';sprint.hidden=true;
 stick.dataset.bwStick='idle';
 dot.innerHTML='<svg aria-hidden="true" width="26" height="26" style="display:none" viewBox="0 0 24 24" fill="none" stroke="#083c49" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><path d="m5 12 7-7 7 7M5 19l7-7 7 7"/></svg>';
 stick.append(dot,sprint);root.append(stick);
 let pinch=null,water=false,down=false,up=false,diveTap=false,missionRide=false;
 // Only real input starts a hold. Check the clock on release as well as
 // on animation frames, so a slow frame cannot miss the three-second mark.
 const holdMs=3000;
 let holdStart=null,autoRun=false;
 const padRun=sprintLatch();
 // The host exposes its API as a global lexical const in the classic script.
 const visit=()=>typeof BWK==='undefined'?window.BWK?.api:BWK?.api;
 const sprintKey='bw.autoSprint690.'+(visit()?.me?.()??'guest');
 let sprintUses=0;
 function readSprintUses(){
  try{sprintUses=Math.max(sprintUses,Math.min(2,parseInt(localStorage.getItem(sprintKey),10)||0))}catch{}
 }
 readSprintUses();
 // LT is used for tricks and tug only when those actions are available.
 function reserveLT(){
  const w=visit()?.world?.(),pet=w?.town?.dogs;
  return w?.sovereignActive?.()||pet?.tugging||pet?.canTug?.()
 }
 function canAutoPad(){
  if(root.dataset.shore173||water||boostMode||paused||document.hidden||thumb||window.hall516?.fighting)return false;
  if(document.activeElement?.closest?.('input,textarea,select,[contenteditable=true],[role=dialog]'))return false;
  const world=visit()?.world?.();
  return !world?.sovereignActive?.()&&(!world?.surf?.wet||world?.surf?.sea?.wading)&&!world?.town?.entering
 }
 function indicate(){
  const mode=autoRun?'auto':thumb&&dy<-.85&&!water&&!boostMode?'running':'idle';
  if((mode!=='running'||holdStart===null)&&!sprint.hidden)sprint.hidden=true;
  if(mode===stick.dataset.bwStick)return;
  stick.dataset.bwStick=mode;
  if(autoRun&&!thumb)dot.style.transform='';
  dot.firstChild.style.display=mode!=='idle'?'block':'none';
  dot.style.backgroundColor=mode!=='idle'?'#9bf8df':'#fffc'
 }
 function disarm(){holdStart=null;autoRun=false;padRun.reset();indicate()}
 function cancelRun(){
  thumb=null;dx=dy=0;dot.style.transform='';disarm()
 }
 function trackHold(){
  if(root.dataset.shore173||visit()?.world?.()?.sovereignActive?.())return;
  if(autoRun||paused||document.hidden||boostMode||water||crouch)return;
  const forward=thumb?dy<-.85:pressed.has('KeyW')&&(pressed.has('ShiftLeft')||pressed.has('ShiftRight'));
  if(forward&&!pressed.has('KeyA')&&!pressed.has('KeyS')&&!pressed.has('KeyD'))holdStart??=performance.now();
  else holdStart=null
 }
 function checkHold(){
  if(holdStart===null||root.dataset.shore173)return;
  if(paused||document.hidden||water||boostMode||crouch||racing)return disarm();
  const elapsed=performance.now()-holdStart;
  if(elapsed<holdMs){
   if(thumb&&elapsed>2000&&sprintUses<2&&sprint.hidden){
    readSprintUses();
    if(sprintUses<2)sprint.hidden=false
   }
   return
  }
  if(thumb&&sprintUses<2){
   readSprintUses();
   sprintUses=Math.min(2,sprintUses+1);
   try{localStorage.setItem(sprintKey,String(sprintUses))}catch{}
  }
  if(thumb){thumb.autoX=dx;thumb.autoY=dy}
  holdStart=null;autoRun=true;indicate()
 }
 function endMove(e){
  if(e.pointerId!==thumb?.id)return;
  if(e.type!=='pointerup'){cancelRun();return}
  checkHold();
  thumb=null;dx=dy=0;dot.style.transform='';holdStart=null;indicate()
 }
 let touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;
 let ledge=false,ascending=false,crouch=false,crouchHeld=true,jump=false,padHeld=true,jumpID=null;
 let walkPressure=null,padIndex=null,padRevision=BWPad.revision,jogHeld=false,padCarve=false,analog=false,zoomReady=true;
 function releasePad(){
  if(padRun.active)disarm();
  boostPad=false;padIndex=null;crouch=false;padHeld=menu=jogHeld=crouchHeld=true;padCarve=analog=zoomReady=false
 }
 const button=document.createElement('button');
 button.type='button';button.setAttribute('aria-label','Jump');button.dataset.bwJump='true';
 button.dataset.jump173='';button.style.cssText='position:absolute;right:clamp(20px,8vw,72px);bottom:calc(53px + env(safe-area-inset-bottom));width:78px;height:78px;min-width:0;min-height:0;box-sizing:border-box;padding:0;margin:0;border-radius:50%;border:1.5px solid #fff6cbec;box-shadow:inset 0 0 0 5px #ffffff1a,0 3px 10px #06193536;background:#071e39a8;color:white;font:700 13px/16px Arial,sans-serif;touch-action:none;-webkit-tap-highlight-color:transparent;pointer-events:auto;flex-direction:column;align-items:center;justify-content:center;gap:2px';
 button.innerHTML='<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#ffe29b" stroke-width="2.25" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M5.5 10 12 3.5 18.5 10M12 4v12M5 20h14"/></svg><span>Jump</span>';
 root.append(button);
 const show=()=>{stick.style.display=touch&&!paused?'block':'none';button.style.display=(touch||ledge)&&!paused&&!missionRide&&!ascending?'flex':'none'};show();
 const on=(obj,k,fn)=>obj.addEventListener(k,fn,{signal});
 // Keep drive, turning and longitudinal weight transfer independent.
 let weightAxis=0,trimFinger=null,trimValue=0;
 const pitchKeys=document.createElement('div');
 pitchKeys.dataset.jet676='';pitchKeys.style.cssText='position:absolute;right:clamp(20px,8vw,72px);bottom:calc(142px + env(safe-area-inset-bottom));width:78px;pointer-events:auto;display:none;gap:6px;touch-action:none';
 function resetPitch(){trimFinger=null;weightAxis=trimValue=0;for(const b of pitchKeys.children)b.style.background='#071e39c9'}
 for(const [value,label] of [[-1,'Nose up'],[1,'Nose down']]){
  const b=document.createElement('button');b.type='button';b.textContent=label;
  b.style.cssText='color:white;border:1px solid #a4deedbf;background:#071e39c9;min-width:0;min-height:46px;width:78px;border-radius:16px;touch-action:none;user-select:none;pointer-events:auto;font:bold 12px system-ui;padding:0';
  on(b,'pointerdown',e=>{
   if(paused||e.button!==0||trimFinger!==null)return;
   e.stopPropagation();e.preventDefault();trimFinger=e.pointerId;trimValue=value;
   b.setPointerCapture(e.pointerId);b.style.background='#17787c'
  });
  for(const name of ['pointerup','pointercancel','lostpointercapture'])on(b,name,e=>{if(e.pointerId===trimFinger)resetPitch()});
  pitchKeys.appendChild(b)
 }
 root.append(pitchKeys);signal.addEventListener('abort',()=>pitchKeys.remove(),{once:true});
 const dive=button.cloneNode(false);
 delete dive.dataset.bwJump;delete dive.dataset.jump173;dive.dataset.dive517='';dive.setAttribute('aria-label','Dive');
 dive.style.bottom='calc(144px + env(safe-area-inset-bottom))';dive.style.display='none';root.append(dive);
 const caption=button.querySelector('span');
 on(dive,'pointerdown',ev=>{ev.preventDefault();dive.setPointerCapture(ev.pointerId);diveTap=down=true});
 for(const t of ['pointerup','pointercancel','lostpointercapture'])on(dive,t,()=>down=false);
 signal.addEventListener('abort',()=>dive.remove());
 let boostTap=false,boostMode=false,boostPad=false;
 const icon=button.querySelector('path'),jumpIcon=icon.getAttribute('d');
 const ladderIcon='M5 2v20M19 2v20M5 5h14M5 10h14M5 15h14M5 20h14';
 function swim(wet,boostLabel='',mounted=false,climb=false,climbing=false){
  if(ledge!==climb||ascending!==climbing){
   ledge=climb;ascending=climbing;button.toggleAttribute('data-context690',!!climb&&!climbing);show();
   const wide=climb&&!touch;
   caption.style.whiteSpace=wide?'nowrap':climb?'normal':'';
   caption.style.maxWidth=climb&&!wide?'58px':'';
   button.style.borderColor=climb?'#ffdc77':'#fff6cbec';
   button.style.background=climb?'#0d4856f2':'#071e39a8';
   button.style.fontSize=wide?'14px':'13px';
   button.style.lineHeight=climb?'14px':'16px';
   button.style.borderRadius=wide?'26px':'50%';
   button.style.width=wide?'max-content':'78px';
   button.style.height=wide?'52px':'78px';
   button.style.padding=wide?'0 16px':'0';
   button.style.flexDirection=wide?'row':'column';
   button.style.gap=wide?'8px':'2px';
   icon.setAttribute('d',climb&&climb!=='jump'&&climb!=='rail'?ladderIcon:jumpIcon)
  }
  // Mack's free rides have no boost. They still need analogue throttle
  // and must never latch walking auto-sprint after three seconds.
  const riding=(mounted||!!boostLabel)&&!wet;
  if(missionRide!==(riding&&!boostLabel)){missionRide=riding&&!boostLabel;show()}
  if(riding!==boostMode){
   boostMode=riding;boostTap=false;disarm();
   icon.setAttribute('d',riding?'M5 5l7 7-7 7M13 5l7 7-7 7':climb&&climb!=='jump'&&climb!=='rail'?ladderIcon:jumpIcon);
  }
  if(water!==wet){water=wet;root.toggleAttribute('data-swimming16',wet);disarm()}
  dive.style.display=wet&&!paused?'flex':'none';
  if(!wet){down=up=diveTap=false}
  const pad=BWPad.current(),label=wet?'Rise':boostLabel||'Jump';
  const jumpHint=touch&&!boostMode?BWPad.hint('jump','Space',pad):'';
  const key=climb&&BWPad.hint('jump','Space',pad);
  const action=climb==='rail'?'Jump to Rail':climb==='jump'?'Jump to Dock':climb==='dock'?'Climb Dock':'Climb Ladder';
  const jumpText=climb?(touch&&BWPad.mode()!=='pad'?action:'Press '+(key&&key!=='Space'?key:'E / Space')+' to '+action):label+(jumpHint?' · '+jumpHint:'');
  if(caption.textContent!==jumpText){caption.textContent=jumpText;button.setAttribute('aria-label',jumpText)}
  const bind=wet&&BWPad.hint('crouch','C',pad),txt=!touch&&BWPad.mode()!=='touch'?'Press '+(bind||'C')+' to Dive':bind?'Dive · '+bind:'↓ Dive';
  if(wet&&dive.textContent!==txt)dive.textContent=txt;
  const tap=diveTap;diveTap=false;
  return !wet||paused?0:jumpID!==null||pressed.has('Space')||BWPad.pressed('jump',pad)?1:down||pressed.has('KeyC')||BWPad.pressed('crouch',pad)?-1:tap?-2:0
 }
 const unpress=()=>{jumpID=null;button.style.transform='';button.style.backgroundColor=ledge?'#0d4856f2':'#071e39a8'};
 on(button,'click',e=>{
  // Pointer controls fire on press. A focused button or assistive device
  // can instead emit just a keyboard click, with no preceding pointerdown.
  if(!e.detail&&ledge&&!paused&&!ascending)jump=true
 });
 on(button,'pointerdown',e=>{
  if(golfWasLocked&&!golf()?.grab)releaseGolfInputs()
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
 // Left drag uses capture. Free look is a separate, explicit mouse toggle.
 // Relative motion works at the screen edges. If pointer lock is unavailable
 // or blocked in a frame, the same toggle works while over the canvas.
 let freeLook=false,lockedHere=false,previousCursor='';
 const hint=document.createElement('div');
 hint.className='camera63';hint.setAttribute('role','status');
 hint.textContent='Free look  ·  Right-click to release';
 function releaseLook(){
  if(!freeLook)return;
  freeLook=lockedHere=false;
  canvas.style.cursor=previousCursor;hint.remove();rx=ry=0;
  if(document.pointerLockElement===canvas)document.exitPointerLock?.()
 }
 on(document,'pointerlockchange',()=>{
  if(document.pointerLockElement===canvas){
   if(!freeLook){document.exitPointerLock?.();return}
   lockedHere=true
  }else if(lockedHere)releaseLook()
 });
 on(canvas,'contextmenu',e=>{if(!paused||freeLook||lookHeld140())e.preventDefault()});
 on(canvas,'mousedown',e=>{
  if(golf()?.grab||e.button!==2||onAtv&&atvMouse(e.button)||paused&&!lookHeld140()||blurred||document.hidden)return;
  e.preventDefault();
  if(freeLook){releaseLook();return}
  if(tug20())return;
  endLook();freeLook=true;previousCursor=canvas.style.cursor;canvas.style.cursor='none';root.append(hint);
  try{canvas.requestPointerLock?.()?.catch?.(()=>{})}catch{}
 });
 on(document,'mousemove',e=>{
  if(!freeLook||paused&&!lookHeld140()||blurred||document.hidden||document.pointerLockElement!==canvas&&e.target!==canvas)return;
  const factor=.004*amount(s.mouse);
  rx+=(e.movementX||0)*factor;ry+=(e.movementY||0)*factor
 });
 window.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&freeLook){e.preventDefault();e.stopImmediatePropagation();releaseLook()}
 },{capture:true,signal});
 on(document,'pointerdown',e=>{if(freeLook&&e.target!==canvas)releaseLook()});
 signal.addEventListener('abort',releaseLook,{once:true});
 function endLook(){
  const d=drag;drag=pinch=null;
  if(d?.looking)canvas.style.cursor=d.cursor
 }
 function startLook(d){
  d.looking=true;d.cursor=canvas.style.cursor;canvas.style.cursor='none'
 }
 // Only a real fullscreen transition can request Escape once. Browser
 // fullscreen (F11) and windowed play leave keyboard handling to the OS.
 let fullscreen=null,ownsEscape=false;
 function unlock(){
  if(!ownsEscape)return;
  ownsEscape=false;
  try{navigator.keyboard.unlock()}catch{}
 }
 function fullscreenChanged(){
  const el=document.fullscreenElement;
  const next=el?.contains(canvas)&&matchMedia('(pointer:fine)').matches?el:null;
  if(next===fullscreen)return;
  unlock();fullscreen=next;
  if(!next||!navigator.keyboard?.lock||!navigator.keyboard.unlock)return;
  try{
   ownsEscape=true;
   navigator.keyboard.lock(['Escape'])?.catch(()=>{if(fullscreen===next)ownsEscape=false})
  }catch{ownsEscape=false}
 }
 on(document,'fullscreenchange',fullscreenChanged);
 signal.addEventListener('abort',unlock,{once:true});
 window.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||!ownsEscape||document.fullscreenElement!==fullscreen)return;
  // A single press must always get out, even with an Arena panel open.
  e.stopImmediatePropagation();unlock();endLook();
  try{document.exitFullscreen?.()?.catch(()=>{})}catch{}
 },{capture:true,signal});
 on(window,'mouseup',e=>{if(e.button===0&&drag&&!drag.touch)endLook()});
 on(window,'gamepaddisconnected',e=>{if(e.gamepad?.index===padIndex)releasePad()});
 function resetAtv(){
  atvKeys.clear();atvButtons.clear()
 }
 function syncAtvPrefs(){
  const version=atvBindingsVersion();
  if(atvRevision!==version){resetAtv();zoomReady=false;atvRevision=version}
 }
 on(canvas,'mousedown',e=>{
  if(!onAtv||paused||blurred||document.hidden||!atvMouse(e.button))return;
  e.preventDefault();syncAtvPrefs();
  const action=atvCommand("mouse",e.button);
  if(action)root.dispatchEvent(new CustomEvent("bw-atv-command",{bubbles:true,detail:action}));
  else atvButtons.add(e.button)
 });
 on(window,'mouseup',e=>atvButtons.delete(e.button));
 on(canvas,'pointercancel',resetAtv);
 on(canvas,'auxclick',e=>{if(onAtv&&atvMouse(e.button))e.preventDefault()});
 const reset=()=>{resetPitch();pitchKeys.style.display='none';resetAtv();boostTap=false;down=diveTap=false;cancelRun();jump=false;releasePad();unpress();pressed.clear();endLook();releaseLook();rx=ry=0};
 // The first wheel sequence can still target the loading layer or HUD.
 // Capture by viewport bounds so zoom needs neither focus nor a prior click.
 window.addEventListener('wheel',e=>{
  if(golf()?.grab||(paused&&!followZoom())||document.hidden||e.ctrlKey||e.metaKey||!canvas.isConnected||e.target.closest?.('.bws-chat'))return;
  if(e.target.closest?.('input,select,textarea,[contenteditable=true],[role=dialog],[aria-modal=true]'))return;
  const r=canvas.getBoundingClientRect();
  if(!r.width||!r.height||e.clientX<r.left||e.clientX>=r.right||e.clientY<r.top||e.clientY>=r.bottom)return;
  const units=e.deltaMode===1?32:e.deltaMode===2?r.height:1;
  const delta=e.deltaY||(e.shiftKey?e.deltaX:0);
  if(!Number.isFinite(delta)||!delta)return;
  if(e.cancelable)e.preventDefault();
  onZoom(clamp(delta*units,-180,180)*.00145)
 },{signal,passive:false,capture:true});
 on(window,'blur',()=>{blurred=true;reset()});on(window,'focus',()=>{blurred=false});on(window,'pagehide',reset);on(document,'visibilitychange',reset);
 on(document,'focusin',e=>{if(e.composedPath()[0]?.matches?.('input,textarea,select,[contenteditable=true]'))reset()});
 signal.addEventListener('abort',()=>{paused=true;reset();stick.remove();button.remove()},{once:true});
 window.addEventListener('keydown',e=>{
  if(!onAtv||paused||blurred||document.hidden||e.metaKey||(e.altKey||e.ctrlKey)&&!/^(Control|Alt)/.test(e.code)||
     e.target.closest?.('input,textarea,select,[contenteditable=true],[role=dialog]')||!atvKey(e.code))return;
  e.preventDefault();e.stopImmediatePropagation();syncAtvPrefs();
  const action=atvCommand('keyboard',e.code);
  if(action){if(!e.repeat)root.dispatchEvent(new CustomEvent('bw-atv-command',{bubbles:true,detail:action}));return}
  atvKeys.add(e.code)
 },{capture:true,signal});
 on(window,'keyup',e=>atvKeys.delete(e.code));
 on(window,'keydown',e=>{
  if(golf()?.grab||paused||e.altKey||e.ctrlKey||e.metaKey||e.target.matches?.('input,textarea,select,[contenteditable=true]'))return;
  if(!e.repeat)releaseGolfInputs()
  if(e.code==='Space'){
   if(e.target.closest?.('button,a[href],[role=button]'))return;
   e.preventDefault();if(!e.repeat&&!pressed.has('Space'))jump=true;
   pressed.add('Space');return
  }
  if(e.code==='KeyC'){
   e.preventDefault();
   if(water){if(!e.repeat)diveTap=true;pressed.add(e.code);return}if(!e.repeat){cancelRun();crouch=!crouch}
   return
  }
  if(e.code==='Escape'&&!e.repeat){e.preventDefault();cancelRun();endLook();onMenu();return}
  const shiftKey=e.code==='ShiftLeft'||e.code==='ShiftRight';
  if(shiftKey||['KeyW','KeyS','KeyA','KeyD'].includes(e.code)){
   if(!shiftKey)e.preventDefault();
   if(e.repeat||pressed.has(e.code))return;
   if(autoRun&&(shiftKey||e.code==='KeyW')){
    cancelRun();pressed.delete('KeyW');return
   }
   if(thumb||autoRun)cancelRun();
   if(shiftKey)boostTap=true;
   pressed.add(e.code);trackHold();return
  }
  if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.code)){pressed.add(e.code);e.preventDefault()}
 });
 on(window,'keyup',e=>{
  if(!pressed.has(e.code))return;
  checkHold();
  pressed.delete(e.code);
  if(!thumb&&!autoRun&&['KeyW','ShiftLeft','ShiftRight','KeyA','KeyS','KeyD'].includes(e.code))trackHold()
 });
 // Only two fingers on the scenery can zoom. The stick and Jump are
 // independent. On iOS, keep native page magnification off the game canvas.
 for(const type of ['gesturestart','gesturechange']){
  canvas.addEventListener(type,e=>{if((!paused||followZoom())&&e.cancelable)e.preventDefault()},{signal,passive:false})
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
  if(paused&&!lookHeld140())return;
  if(thumb?.id===e.pointerId){
   if(thumb.stop){
    if(Math.hypot(e.clientX-thumb.stopX,e.clientY-thumb.stopY)<4)return;
    thumb.stop=false
   }
   const x=e.clientX-thumb.x,y=e.clientY-thumb.y;
   // Clamp the radius, never the angle. Forward sprint is a hold,
   // not a rectangular snap zone that steals diagonal input.
   const n=Math.max(thumb.travel,Math.hypot(x,y));
   dx=x/n;dy=y/n;
   // A deliberate change of heading or pressure resumes manual steering,
   // even if the finger stays in the forward auto-sprint sector.
   if(autoRun&&Math.hypot(dx-thumb.autoX,dy-thumb.autoY)>.1)disarm();
   if(dy<-.85&&!water&&!boostMode){crouch=false;trackHold()}
   else disarm();
   dot.style.transform='translate('+dx*thumb.travel+'px,'+dy*thumb.travel+'px)';
   indicate()
  }else if(drag?.id===e.pointerId){
   // Staggered lifts at the end of a pinch must not turn the avatar.
   if(drag.afterPinch){
    if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<12)return;
    drag.afterPinch=false;drag.x=e.clientX;drag.y=e.clientY;return
   }
   const f=drag.touch?.005*amount(s.touch):.004*amount(s.mouse);
   if(!drag.touch){
    if(!(e.buttons&1))return;
    if(!drag.looking){
     if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<=5)return;
     startLook(drag)
    }
   }
   rx+=(e.clientX-drag.x)*f;ry+=(e.clientY-drag.y)*f;drag.x=e.clientX;drag.y=e.clientY;
  }
 }
 function beginMove(e,pos){
  // A tap stops auto-sprint. A drag on the same contact can steer.
  const stop=autoRun;
  if(stop)cancelRun();
  holdStart=null;
  const travel=Math.max(1,(Math.min(pos.width,pos.height)-dot.getBoundingClientRect().width)/2);
  thumb={id:e.pointerId,x:pos.left+pos.width/2,y:pos.top+pos.height/2,travel,stop,stopX:e.clientX,stopY:e.clientY};
  e.currentTarget.setPointerCapture(e.pointerId);shift(e)
 }
 on(canvas,'pointerdown',e=>{
  if(golfWasLocked&&!golf()?.grab)releaseGolfInputs()
  if((paused&&!lookHeld140()&&(!followZoom()||e.pointerType!=='touch'))||e.button!==0||onAtv&&e.pointerType==='mouse'&&atvMouse(e.button))return;
  const t=e.pointerType!=='mouse';
  if(freeLook){if(!t)return;releaseLook()}
  if(t){touch=true;show()}
  const m={id:e.pointerId,x:e.clientX,y:e.clientY,touch:t};
  const pos=t&&stick.getBoundingClientRect();
  const cx=t&&pos.left+pos.width/2,cy=t&&pos.top+pos.height/2;
  const radius=t&&Math.hypot(m.x-cx,m.y-cy);
  // Pick the role once, by the initial contact point. A view swipe
  // through the stick (including its bounding-box corners) stays a swipe.
  const stickHit=t&&pos.width>0&&radius<=Math.min(pos.width,pos.height)/2;
  if(stickHit&&!thumb)return beginMove(e,pos);
  if(!drag)drag=m;
  else if(e.pointerType==='touch'&&drag.touch&&!pinch){
   pinch=m;pinch.length=span(drag,m)
  }else return;
  canvas.setPointerCapture(e.pointerId);shift(e)
 });
 on(canvas,'pointermove',shift);
 for(const k of ['lostpointercapture','pointerup','pointercancel']){
  on(canvas,k,e=>{
  const right=e.pointerId===drag?.id;
  endMove(e);
  if(pinch&&(right||e.pointerId===pinch.id)){
   if(right)drag=pinch;
   pinch=null;drag.afterPinch=true;return
  }
  if(right)endLook()
  });
 }
 // Keyboard and mouse events already update pressed / jump / rx / ry
 // synchronously. Sample the active pad between paints as well so a short
 // jump that starts and ends within one render frame is still seen once.
 let racing=false,padClock=null;
 function rushInput(active){
  racing=active;
  if(!active){stopRushPad();return}
  disarm();
  const pad=BWPad.current();
  if(pad){padHeld=BWPad.pressed('jump',pad);startRushPad(pad)}
 }
 function stopRushPad(){
  if(padClock!==null)clearInterval(padClock);
  padClock=null
 }
 function startRushPad(pad){
  if(padClock!==null||!racing||!pad||signal.aborted)return;
  const index=pad.index??0,revision=BWPad.revision;
  padClock=setInterval(()=>{
   if(!racing||paused||blurred||document.hidden||signal.aborted)return stopRushPad();
   const current=BWPad.current();
   if(!current||(current.index??0)!==index||revision!==BWPad.revision)return stopRushPad();
   const down=BWPad.pressed('jump',current);
   if(down&&!padHeld&&!BWPad.pressed('menu',current)&&!punchReserved(BWPad.button('jump'))&&
    !document.activeElement?.closest?.('input,textarea,select,[contenteditable=true],[role=dialog]'))jump=true;
   padHeld=down
  },3)
 }
 signal.addEventListener('abort',stopRushPad,{once:true});
 let golfWasLocked=false,waitForSticks=false
 // A fresh press can precede the first frame after a handoff or putt.
 // Clear the old golf gesture before recording the new movement.
 function releaseGolfInputs(){
  if(golfWasLocked){reset();golfWasLocked=false}
 }
 function poll(dt,vehicle=null,boardStep='',onFoot=false){
  const course=golf()
  if(course?.grab){
   if(!golfWasLocked){reset();golfWasLocked=true}
   waitForSticks=true
   return [0,0,0,0,0,0]
  }
  releaseGolfInputs()
  const atv=vehicle==='atv',road=vehicle==='road682',ski=vehicle==='ski'||road;
  syncAtvPrefs();
  if(onAtv!==atv){resetAtv();pressed.clear();zoomReady=false}
  onAtv=atv;noBoost=atv;
  let stickX=0;
  padCarve=analog=false;walkPressure=null;
  const obscured=blurred||document.hidden||!!document.activeElement?.closest?.('input,textarea,select,[contenteditable=true]');
  const blocked=paused||obscured;
  const trimVisible=touch&&ski&&!road&&!blocked;
  if((pitchKeys.style.display==='grid')!==trimVisible)pitchKeys.style.display=trimVisible?'grid':'none';
  if(!trimVisible&&trimFinger!==null)resetPitch();
  weightAxis=0;
  let jogClick=false;
  const pad=BWPad.current(),index=pad?(pad.index??0):null;
  if((padIndex!==null&&padIndex!==index)||padRevision!==BWPad.revision)releasePad();
  padIndex=index;padRevision=BWPad.revision;
  // Only the pad that owns the current fetch gesture can change zoom mode.
  if(waitForSticks){
   waitForSticks=!!pad&&Array.from(pad.axes||[]).slice(0,4).some(v=>Math.abs(v)>.16)
   if(waitForSticks)return [0,0,0,0,0,0]
  }
  const aiming24=!!pad&&!vehicle&&!blocked&&visit()?.world?.()?.town?.padHold24?.(index);
  if(racing&&!blocked)startRushPad(pad);
  if(pad){
   const live=name=>{
    if(course?.prompt&&BWPad.button(name)===0)return false
    const button=BWPad.button(name);
    return !(atv&&atvPad(button)||ski&&(name==='zoomin'||name==='zoomout'))&&!punchReserved(button)&&BWPad.pressed(name,pad)
   };
   const b=!atv&&live('menu'),south=live('jump'),j=live('jog'),low=live('crouch');
   const closer=!aiming24&&live('zoomin')&&!reserveLT(),farther=!aiming24&&live('zoomout');
   if(!blocked){
    if(b&&!menu){cancelRun();endLook();onMenu()}
    else if(!b){
     if(south&&!padHeld)jump=true;
     if(!water&&low&&!crouchHeld){cancelRun();crouch=!crouch}
     boostPad=j;
     if(j&&!jogHeld&&!low){boostTap=true;jogClick=true}
    }
   }
   // Keep normal zoom bindings while locomotion is locked to a parasail seat.
   if(!obscured&&(!paused||followZoom())&&!b){
    if(!closer&&!farther)zoomReady=true;
    else if(zoomReady&&closer!==farther&&!drag&&!thumb&&jumpID===null&&
            !document.activeElement?.closest?.('input,textarea,select,[contenteditable=true],[role=dialog]')){
     onZoom((closer?-1:1)*dt*1.3)
    }
   }
   menu=b;padHeld=south||!!(course?.prompt&&pad.buttons[0]?.pressed);jogHeld=j;crouchHeld=low
  }
  // On the harness or gun only the ordinary camera remains active.
  // Leave movement, running and jumping locked until dismount.
  if(paused&&lookHeld140()&&!obscured){
   if(pad){
    const a=BWPad.movementAxes(pad);
    const d=Number.isFinite(s.deadzone)?clamp(s.deadzone,0,40)/100:.16;
    const [u,v]=radial(a[2],a[3],d);
    rx+=u*dt*2.3*amount(s.stick);ry+=v*dt*1.5*amount(s.stick)
   }
   const result=[0,0,clamp(rx,-1,1),clamp(ry,-1,1)*(s.invertY?-1:1),0,0];
   rx=ry=0;return result
  }
  if(blocked||paused){if(thumb||autoRun||holdStart!==null)cancelRun();jump=boostTap=boostPad=false;return [0,0,0,0,0,0]}
  const fine=onFoot&&!vehicle&&!racing&&!crouch;
  const rush=racing&&!vehicle;
  const touchDead=fine?neutral721:.08;
  let [x,y]=rush?rushAxes721(dx,dy):radial(dx,dy,touchDead);
  const key=k=>+pressed.has(k);
  let mx=key('KeyD')-key('KeyA'),my=key('KeyS')-key('KeyW');
  rx+=dt*1.85*(key('ArrowRight')-key('ArrowLeft'));if(ski&&!road)weightAxis=trimValue||key('ArrowUp')-key('ArrowDown');
  else ry+=dt*(key('ArrowDown')-key('ArrowUp'));
  if(pad){
   const a=BWPad.movementAxes(pad);
   const d=Number.isFinite(s.deadzone)?clamp(s.deadzone,0,40)/100:.16;
   const moveDead=fine||rush?Math.max(neutral721,d):d;
   // One source owns the walking vector. Resting stick noise must
   // neither bend WASD nor take over as soon as a key is released.
   const manual=(fine||rush)&&!!(thumb||mx||my);
   const [j,k]=manual?[0,0]:rush?rushAxes721(a[0],a[1],moveDead):radial(a[0],a[1],moveDead);
   const [u,v]=radial(a[2],a[3],d);
   const centred=!j&&!k,wasRunning=padRun.active;
   const running=padRun.update(j,k,jogClick,(wasRunning||jogClick)&&!racing&&!vehicle&&!mx&&!my&&
    !pressed.has('ShiftLeft')&&!pressed.has('ShiftRight')&&canAutoPad());
   if(running&&!wasRunning){
    crouch=false;holdStart=null;autoRun=true;indicate();
    visit()?.say?.('Auto-sprint on · Steer with the right stick. Move the left stick or press '+BWPad.prompt('jog',pad)+' to cancel.',2800)
   }
   if(atv){[stickX]=radial(a[0],0,d)}
   else if(!running){
    if(wasRunning||!centred||jogHeld)disarm();
    analog=!vehicle&&!thumb&&!mx&&!my&&!centred;
    if(analog&&!racing)walkPressure=walkingPressure(a[0],a[1],moveDead);
    if(ski){
     // The horizontal axis only steers. Analog triggers leave the full
     // throttle range available even while the rider holds a tight turn.
     if(!weightAxis&&!thumb)weightAxis=-radial(0,a[1],d)[1];
     const steer=Math.max(0,Math.abs(a[0]||0)-d)/Math.max(.12,.72-d);
     if(!thumb&&!mx)mx=Math.sign(a[0]||0)*Math.min(1,steer*(1.35-.35*Math.min(1,steer)));
     if(!thumb&&!my)my=buttonValue(pad.buttons?.[BWPad.button('zoomin')])||-buttonValue(pad.buttons?.[BWPad.button('zoomout')]);
     padCarve=!thumb&&!!(mx||my);
    }else{mx+=j;my+=k}
   }
   rx+=u*dt*2.3*amount(s.stick);
   if(aiming24&&!BWPad.pressed('zoomin',pad)){
    // Camera radius changes independently of pitch, which controls range.
    if(!menu&&!drag&&!thumb&&jumpID===null&&!document.activeElement?.closest?.('[role=dialog]')){
     const vertical=radial(0,a[3],d)[1];
     if(vertical)onZoom(vertical*dt*1.3)
    }
   }else ry+=v*dt*1.5*amount(s.stick);
  }
  if(atv){
   const drive=readAtvInput(atvKeys,atvButtons,pad,stickX,x,y);
   const values=[drive.steer,-drive.gas,clamp(rx,-1,1),clamp(ry,-1,1)*(s.invertY?-1:1),0,0];
   rx=ry=0;jump=false;
   return values
  }
  const look=clamp(rx,-1,1);
  if((mx||my)&&thumb&&dy<-.85){cancelRun();x=y=0}
  if(road||racing)disarm();else checkHold();
  const sprinting=autoRun||!!thumb&&dy<-.85;
  if(!racing&&!vehicle&&thumb&&!mx&&!my)walkPressure=walkingPressure(dx,dy,touchDead);
  // The latch takes over only when the finger lifts. Keep the exact
  // stick vector during a long hold, including near-forward diagonals.
  if(autoRun&&!thumb){x=0;y=-1}else{x+=mx;y+=my}
  if(jump||sprinting)crouch=false;
  const jog=!crouch&&(sprinting||analog||pressed.has('ShiftLeft')||pressed.has('ShiftRight'));
  // Afloat, W controls effort and A/D control the rail independently.
  // The sticks are already radial. Keep walk/carry diagonals normalized.
  const surfing=vehicle==='surfboard'&&!boardStep;
  if(ski&&thumb&&!padCarve){
   // A full diagonal thumb drag reaches both controls, just like W+A.
   const gate=1+.4142*Math.min(1,Math.min(Math.abs(x),Math.abs(y))/.7071);
   x*=gate;y*=gate
  }
  if(surfing||ski){x=clamp(x,-1,1);y=clamp(y,-1,1)}
  const n=padCarve||surfing||ski?1:Math.max(1,Math.hypot(x,y)),result=[x/n,y/n,look,clamp(ry,-1,1)*(s.invertY?-1:1),+jog,+jump];jump=false;
  if(x||y||rx||ry)window.BW6?.input(!!(x||y),autoRun,Math.abs(rx)+Math.abs(ry)>.0005);rx=ry=0;return result
 }
 // The loading screen hands over only directions still down at reveal.
 // Start the sprint clock now, so time spent loading never enables auto-run.
 function entryWalk138(keys){
  if(paused||blurred||signal.aborted||document.hidden||
     document.activeElement?.closest?.('input,textarea,select,[contenteditable=true],[role=dialog],dialog[open]'))return;
  for(const key of keys)if(/^Key[WASD]$/.test(key))pressed.add(key);
  if(!pressed.size)return;
  for(const key of ['ShiftLeft','ShiftRight'])if(keys.has(key))pressed.add(key);
  trackHold()
 }
 return {entryWalk138,swim,poll,rushInput,get walkPressure(){return walkPressure},get weightAxis(){return weightAxis},get freeLook(){return freeLook},get padSprint(){return padRun.active},get stickMove(){return !!thumb||analog},get padMove(){return analog||padRun.active},get padCarve(){return padCarve},resetRide:reset,takeBoost(){const active=!noBoost&&(boostTap||boostPad||pressed.has('ShiftLeft')||pressed.has('ShiftRight')||boostMode&&jumpID!==null);
  boostTap=false;return active&&!paused&&!document.hidden},cancelRun,cancelSprint(){if(holdStart!==null||autoRun||padRun.active)disarm()},get crouching(){return crouch},stand(){crouch=false},pause(b){paused=!!b;reset();show()}}
}
