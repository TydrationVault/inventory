import {pierY} from './promenade-layout.js';
// Laser Challenger. All distances are metres in the host pier's coordinate
// system. Network receipts are derived from the input log by the account service.
import * as T from './three.js?v=18a1fb25';
import {laserMachine} from './coast-laser.js';
import {amount,radial} from './controls.js';
// Meter dimensions. The collision slab is centred on the same mark as the feet.
const HALF=1.38,DEPTH=7,LANE=.92,FLOOR=.143,MARK=-.80,EMIT=-6.65;
const JUMP=810,SLIDE=210,LAST=60,STEP=8;
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b)),unit=t=>clamp(t,0,1);
const ease=t=>(t=unit(t),t*t*(3-2*t));
const add=(parent,name)=>{const g=new T.Group();g.name=name;parent.add(g);return g};
export function laserStand517(scene,k){
 const root=add(scene,'Laser Challenger');
 root.position.set(k.x,pierY,k.z);root.rotation.y=k.yaw;
 const machine=laserMachine(scene,root,k,{HALF,DEPTH,LANE,FLOOR,MARK});
 function rig(index){
  const group=add(root,'Travelling lasers'),carriage=machine.carriage(group,index);
  group.visible=false;
  return {group,hide(){group.visible=false;carriage.hide()},draw(w,t,h){
   const z=EMIT+(MARK-EMIT)*(t-w.start)/w.duration;
   group.visible=z<-.09;
   group.position.set(0,FLOOR,z);
   if(!group.visible){carriage.hide();return}
   carriage.show(w,z,w.duck?w.height*h/1.83:w.height)
  }}
 }
 const current=rig(0);
 let passed;
 const shadow=new T.Mesh(new T.CircleGeometry(.33,20),new T.MeshBasicMaterial({color:0x001321,transparent:true,opacity:.64,depthWrite:false}));
 shadow.rotation.x=-Math.PI/2;shadow.visible=false;root.add(shadow);
 let active=false,previous=null,cleared=null;
 root.userData.laser={
  shadow,score:machine.score,active(v){active=v;shadow.visible=v;machine.active(v);current.hide();passed?.hide();previous=cleared=null},
  idle(time){
   if(active)return;
   // The display resets just inside the front rail.
   current.draw({height:.31,duration:1,start:0},time*.305%1,1.83)
  },
  show(w,t,height){
   if(w!==previous){
    cleared=w?previous:null;previous=w
   }
   if(cleared){
    (passed??=rig(1)).draw(cleared,t,height);
    if(!passed.group.visible)cleared=null
   }else passed?.hide();
   if(w)current.draw(w,t,height);
   else current.hide()
  }
 };
 root.userData.laser.idle(0);
 return root
}
export function laserCourt517(stand,player,cam,leave){
 if(!stand?.userData.laser||!player?.model)throw Error('The laser deck is not ready.');
 const rig=stand.userData.laser,body=add(stand,'Challenger'),focus=new T.Vector3();
 let last=0,done=false,air=null,crouched=0,orbit=0,tilt=0,magnify=1;
 const fov=cam.fov,zoom=cam.zoom,originalAspect=cam.aspect;
 rig.active(true);body.rotation.y=Math.PI;body.position.set(0,FLOOR,MARK);
 function view(dx=0,dy=0,dz=0,reset=false){
  if(done)return;
  if(reset){orbit=tilt=0;magnify=1}
  else{
   const limit=cam.aspect<.9?.30:.43;
   orbit=clamp(orbit+dx,-limit,limit);
   tilt=clamp(tilt+dy,-.13,.15);
   magnify=clamp(magnify*Math.exp(dz),.82,cam.aspect<.9?1.13:1.22)
  }
  last=0;
  frame()
 }
 function frame(){
  if(done)return;
  if(last!==cam.aspect){
   last=cam.aspect;
   // Frame the rear emitter and near feet between the HUD and controls,
   // leaving horizontal clearance for both feet during lateral dodges.
   const desktop=unit((last-.67)/.65),y=5.60-1.34*desktop,z=3.1-.7*desktop;
   const a=Math.atan((y-2.60)/(z-EMIT)),b=Math.atan((y-FLOOR)/(z+.32));
   const pitch=(a+b)*.5-.018;
   const tan=Math.max(Math.tan((b-a)/2)/.679,1.69/(Math.hypot(y-FLOOR,z+.40)*last));
   const eye=pitch+tilt,h=5*Math.cos(eye);
   focus.set(0,y-5*Math.sin(pitch),z-5*Math.cos(pitch));
   cam.position.set(Math.sin(orbit)*h,focus.y+5*Math.sin(eye),focus.z+Math.cos(orbit)*h);
   stand.localToWorld(focus);stand.localToWorld(cam.position);
   cam.zoom=magnify;cam.fov=360/Math.PI*Math.atan(tan);
   cam.lookAt(focus);cam.updateProjectionMatrix();cam.updateMatrixWorld()
  }
  if(player.model.group.parent!==body)body.add(player.model.group);
  player.pivot.visible=false;
  // Restore the exact stance after the world advances the actor per frame.
  if(air||crouched){player.model.act(null,0);player.model.update(0,0,0,air,crouched)}
 }
 function pose(state,w,t){
  if(done)return;
  const {lift,x,low}=motion(state,t),phase=unit((t-state.jump)/JUMP);
  const v=4*.86*(1-2*phase)/.81,age=(t-state.jump)/1000,land=clamp(.96-age,0,.15);
  const lean=(state.lane-state.from)*Math.sin(Math.PI*unit((t-state.shift)/SLIDE));
  crouched=low;
  air=lift>0||land>0?{age,lift,flying:lift>0,v,land}:null;
  body.position.set(x,FLOOR+lift,MARK);
  body.rotation.set(0,Math.PI-.35*lean,.13*lean,'YXZ');
  rig.shadow.position.set(x,FLOOR+.012,MARK);rig.shadow.scale.set(1-lift*.3,.72-lift*.21,1);
  rig.score(state.score,w?.n||0);rig.show(w,t,player.model.height||1.83)
 }
 function dispose(){
  if(done)return;
  done=true;rig.active(false);body.removeFromParent();
  player.pivot.add(player.model.group);player.pivot.visible=true;
  player.model.act(null,0);player.model.update(0,0,0);
  if(cam.userData.activeBooth==='laser')delete cam.userData.activeBooth;
  cam.zoom=zoom;cam.fov=originalAspect===cam.aspect?fov:(cam.aspect<1?64:54);
  cam.updateProjectionMatrix();leave()
 }
 cam.userData.activeBooth='laser';frame();
 return {frame,state:null,pose,dispose,view,cam,score:rig.score}
}

// The avatar and the replay both use metre coordinates. No reaction cue
// determines success. Test the volume swept past the shoulders and feet
// in fixed 8 ms steps through the full overlap, even after a dropped frame.
export function laserWave517(seed,n,start,pace=1){
 const base=2190-21*(n-1),duration=pace===2?Math.ceil(base*92/100):base;
 const type=(seed+n*13+Math.floor(n*n/7)+Math.floor(n/5))%7;
 const gate=n<=3?n===3:type>=3&&type<=4;
 const duck=n<=3?n===2:type>=5;
 const lane=n===3?(seed%2?1:-1):(seed+n*7+Math.floor(n*n/5))%3-1;
 const at=start+duration,half=Math.ceil(185*duration/5850);
 return {n,start,duration,at,enter:at-half,end:at+half,gate,duck,lane,height:duck?1.61:(160+6*(n-1))/1000}
}
export const runner5172=()=>({lane:0,from:0,shift:-5000,jump:-5000,duck:-5000,rise:-5000,score:0});
export function laserAction517(s,a,t){
 if(a==='J'){
  if(t-s.jump<JUMP||t<s.rise+150)return false;
  s.jump=t
 }else if(a==='C'){
  if(t-s.jump<JUMP||t<s.rise+150)return false;
  s.duck=t;s.rise=Infinity
 }else if(a==='U'){
  if(s.rise!==Infinity)return false;
  s.rise=Math.max(s.duck+575,t)
 }else{
  const d=a==='L'?-1:a==='R'?1:0;
  if(!d||t-s.shift<SLIDE||Math.abs(s.lane+d)>1)return false;
  s.from=s.lane;s.lane+=d;s.shift=t
 }
 return true
}
function motion(s,t){
 const phase=unit((t-s.jump)/JUMP);
 const lift=.86*4*phase*(1-phase),shift=ease((t-s.shift)/SLIDE);
 const low=Math.min(unit((t-s.duck)/140),1-unit((t-s.rise)/150));
 return {lift,x:LANE*(s.from+(s.lane-s.from)*shift),low}
}
export function laserHit5172(s,w,t){
 if(t<w.enter||t>w.end)return false;
 const {lift,x,low}=motion(s,t);
 if(w.gate){
  // Two rods in each blocked lane. Both remain solid above jump height.
  for(let lane=-1;lane<=1;lane++)if(lane!==w.lane){
   const dx=Math.abs(Math.round(x*1000)-lane*920);
   if(Math.abs(dx-200)<=270)return true
  }
  return false
 }
 const soles=Math.round(lift*1000),top=soles+1830-Math.round(450*low);
 const beam=Math.round(w.height*1000);
 return soles<=beam+32&&top>=beam-32
}
const styles=`
:host{position:absolute;inset:0;display:block;touch-action:none;pointer-events:auto;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;font:600 15px/1.35 system-ui,sans-serif;color:#f8fcff;container-type:size}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
[hidden]{display:none!important}
main{position:absolute;inset:0;overflow:hidden;--navy:#081e35f5;--gold:#ffd47a;--mint:#74f8d6;--edge:1px solid #9defff57;--margin:max(10px,env(safe-area-inset-bottom,0px))}
button{color:inherit;background:#183b59;border:var(--edge);font:inherit;cursor:pointer;touch-action:none;min-height:44px;border-radius:15px;box-shadow:0 3px 0 #0614227f;text-shadow:0 1px 2px #06142252}
button:active:not(:disabled){transform:translateY(2px);box-shadow:none}
button:focus-visible{outline:3px solid #f8fbff;outline-offset:3px}
button:disabled{opacity:.58;cursor:wait}
strong,.gold{background:linear-gradient(#ffea9a,#ffba50);color:#122a43;border-color:#fff1b188;font-weight:850;text-shadow:none}
header,footer,#sheet,#count{position:absolute;left:50%;transform:translateX(-50%)}
header{top:max(10px,env(safe-area-inset-top,0px));width:min(96%,502px);display:flex;align-items:center;gap:10px;padding:7px 9px 7px 14px;border:var(--edge);border-radius:17px;background:var(--navy);font-variant-numeric:tabular-nums;box-shadow:0 3px 12px #0002}
header div:first-child{flex:1}
header b{font:800 clamp(15px,4.6cqw,22px)/1.2 Georgia,serif;color:var(--gold)}
#count{top:30%;z-index:1;font-size:clamp(56px,12cqh,114px);font-weight:900;text-shadow:0 3px #ab3d38,0 0 24px #201c23;line-height:1;color:var(--gold);pointer-events:none}
#laserGoal26{display:flex;align-items:center;gap:6px;font:800 clamp(12px,3.3cqw,16px)/1.32 system-ui;color:var(--gold)}
#laserGoal26 span{color:var(--mint);margin-left:auto}
#laserProgress26{height:5px;border-radius:8px;background:#051325;margin:5px 0 0;overflow:hidden}
#laserProgress26 i{display:block;width:0;height:100%;background:var(--mint)}
#laserProgress26[aria-valuenow="1"] i{width:100%}
#quit{min-width:44px;font-size:24px;line-height:1}
#view{min-width:44px;padding:0 6px;font-size:12px;line-height:1.1}
#view svg{display:block;width:19px;height:19px;margin:auto;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
#look{font-size:12px;text-align:center;padding:4px 8px;background:var(--navy);border:var(--edge);border-radius:11px;justify-self:center;pointer-events:none}
main[data-look]{cursor:grab}main[data-look="free"]{cursor:crosshair}
#score{font-size:22px;line-height:1.15;color:var(--mint);display:block;text-align:center}
@media(prefers-reduced-motion:no-preference){#score.bonus{animation:pulse .45s ease-out}@keyframes pulse{35%{color:var(--gold);transform:scale(1.45)}}}
small{display:block;font-weight:800;font-size:10px;line-height:1.25;letter-spacing:.11em;text-transform:uppercase;color:#99d7ea}
#stage{margin-top:2px;display:block;font-size:12px;color:#b7cde0}
footer{display:grid;gap:8px;bottom:var(--margin);width:min(96%,464px)}
#buttons{display:grid;grid-template-columns:1fr 1fr 1.13fr 1.13fr;gap:6px}
#buttons button{height:clamp(54px,9cqh,78px);background-color:var(--navy);padding:2px;line-height:1.15;font-weight:850;font-size:clamp(13px,3.8cqw,18px)}
#buttons button.held{outline:3px solid var(--mint);outline-offset:-4px}
#buttons #C{background:#12665e;border-color:#7cf9cb}
#buttons svg{display:block;margin:0 auto 2px}
#buttons svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}
#buttons small{font-size:10px;margin-top:2px}
#buttons .gold small{color:#263f55}
#sheet{width:min(92%,394px);bottom:max(8%,var(--margin));padding:clamp(14px,3.5cqh,25px);background:linear-gradient(158deg,#0e3a57f7,#08182ffc);border-radius:22px;border:var(--edge);box-shadow:0 12px 36px #031c3e55}
h1{font:800 clamp(25px,6cqw,32px)/1.1 Georgia,serif;margin:5px 0 12px;color:var(--gold)}
p{margin:0}
#sheet small{color:var(--mint);letter-spacing:.16em}
#tips{display:grid;gap:10px;font-size:14px}
#tips p{display:flex;gap:10px;align-items:center}
#tips svg{min-width:43px;width:43px;height:43px;background:#081c33;box-shadow:0 0 0 1px #ffffff38;border-radius:12px}
#tips b{color:var(--mint)}
#note{font-size:14px;margin-top:13px;padding-top:12px;border-top:1px solid #b9eaff32;color:#ffe5a8}
#cta{margin-top:16px;display:flex;gap:8px}
#cta button{flex:1;font-size:15px;min-height:48px}
#cta .gold{flex:1.4}
#result{line-height:1.5}
@media(pointer:coarse){#buttons small{display:none}}
@container(max-height:690px){
 header{padding-block:3px;top:max(4px,env(safe-area-inset-top,0px))}
 #sheet{bottom:var(--margin);max-height:calc(100% - 85px);overflow:auto;touch-action:pan-y}
 #buttons button{height:48px}#buttons small{display:none}
}
@container(max-width:360px){#buttons{gap:4px}#buttons svg{width:16px}header{gap:5px;padding-inline:9px}}
@container(max-height:430px){header{width:min(65%,410px)}#sheet{width:min(80%,460px);max-height:78%;overflow:auto;touch-action:pan-y}footer{width:min(96%,464px);bottom:4px}#buttons button{height:40px}#buttons svg{display:none}}
`;
const arrow=(d)=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+d+'"/></svg>';
const html=`<style>${styles}</style>
<main aria-label="Laser Challenger">
<header><div><b id="laserTitle">Laser Challenger</b><div id="laserGoal26" hidden>Quest · Finish one run<span>0/1</span></div>
<div id="laserProgress26" hidden role="progressbar" aria-label="Quest · Finish one run of Laser Challenger" aria-valuemin="0" aria-valuemax="1" aria-valuenow="0"><i></i></div><span id="stage">60 waves · 3 lanes</span></div>
<div><small>Cleared</small><span id="score">0</span></div>
<button id="view" title="Reset camera" aria-label="Reset camera">${arrow('M3 12a9 9 0 1 1 3 7m-3-7v-6m0 6h6')}</button>
<button id="quit" aria-label="Leave game">×</button></header>
<div id="count" hidden aria-live="assertive"></div>
<footer hidden>
 <div id="look">Drag the play area to look</div>
 <div id="buttons">
  <button id="L">${arrow('M21 12H3m8-8-8 8 8 8')}Left<small>A</small></button>
  <button id="R">${arrow('M3 12h18m-8-8 8 8-8 8')}Right<small>D</small></button>
  <button id="C">${arrow('M12 2v14m-6-6 6 6 6-6M4 21h16')}Crouch<small>C / S</small></button>
  <button id="J" class="gold">${arrow('M12 21V3M4 11l8-8 8 8')}Jump<small>Space</small></button>
 </div>
</footer>
<section id="sheet">
 <small id="tag">Pier arcade</small>
 <h1 id="title">Dodge the lasers</h1>
 <div id="tips">
  <p><svg viewBox="0 0 44 44" aria-hidden="true"><path d="M7 31H37" stroke="#ff3854" stroke-width="5" stroke-linecap="round"/><path d="M7 26Q22-5 37 26M29 23L37 26 39 18" fill="none" stroke="#fed272" stroke-width="3" stroke-linecap="round"/></svg><span><b>Jump</b> over the low red bars.</span></p>
  <p><svg viewBox="0 0 44 44" aria-hidden="true"><path d="M7 9H37" stroke="#ff3854" stroke-width="5" stroke-linecap="round"/><path d="M22 16V33m-8-8 8 8 8-8" fill="none" stroke="#77f7cc" stroke-width="3" stroke-linecap="round"/></svg><span><b>Crouch</b> under high beams. Hold to stay low.</span></p>
  <p><svg viewBox="0 0 44 44" aria-hidden="true"><path d="M9 8v28M35 8v28" stroke="#ff3854" stroke-width="5" stroke-linecap="round"/><path d="M22 9v26m-5-7 5 7 5-7" fill="none" stroke="#77f7cc" stroke-width="3" stroke-linecap="round"/></svg><span><b>Move left or right</b> through the gap between upright lasers.</span></p>
 </div>
 <p id="result" role="status" hidden></p>
 <p id="note" role="status">Each wave gets faster. Earn 3 tickets per wave and 5 extra every 5 waves. One hit ends your run.</p>
 <div id="cta"><button id="exit">Leave</button><button id="play" class="gold">Start run</button></div>
</section></main>`;
export function playLaser517({container,close,cue,onStart,onFinish,onShot,court,setting=()=>undefined}){
 const host=document.createElement('div'),root=host.attachShadow({mode:'open'}),ac=new AbortController();
 host.style.cssText='position:absolute;inset:0;pointer-events:auto';
 container.append(host);root.innerHTML=html;
 const $=sel=>root.querySelector(sel),title=$('#title'),sheet=$('#sheet'),tips=$('#tips'),tag=$('#tag'),note=$('#note'),result=$('#result'),button=$('#play'),count=$('#count');
 const score=$('#score'),stage=$('#stage'),footer=$('footer');
 const goal=$('#laserGoal26'),progress=$('#laserProgress26');
 const surface=$('main'),lookHint=$('#look');
 surface.dataset.look='ready';
 function showGoal(active,verified=false){
  $('#laserTitle').hidden=active;goal.hidden=progress.hidden=!active;
  goal.lastElementChild.textContent=verified?'✓ 1/1':'0/1';
  progress.setAttribute('aria-valuenow',verified?'1':'0')
 }
 const controls={J:$('#J'),C:$('#C'),L:$('#L'),R:$('#R')};
 let sample=0;
 const held=new Map();
 const listen=(target,type,fn,extra={})=>target.addEventListener(type,fn,{...extra,signal:ac.signal});
 const sound=k=>{try{cue?.(k)}catch{}};
 const put=(el,s)=>{if(el.textContent!==s)el.textContent=s};
 let state=runner5172(),mode='intro',seed=0,pace=1,wave=null,log=[],go=0,frame=0,pause=null,best=0,pad=null,practice=false;
 let previousFrame=0,freeLook=false,drag=null;
 const dead=()=>ac.signal.aborted;
 const cleanup=()=>{if(!dead()){ac.abort();cancelAnimationFrame(frame);host.remove()}};
 const leave=()=>{if(!dead()){cleanup();close?.()}};
 const status=s=>{if(!dead())put(note,String(s))};
 const receipt=s=>{if(!dead())put(result,String(s))};
 function event(a,ms){
  log.push({a,ms});onShot?.(log)
 }
 function view(t){
  put(stage,(practice?'Practice ':'Wave ')+wave.n+' / '+LAST+' · '+((MARK-EMIT)*1000/wave.duration).toFixed(1)+' m/s');
  court.pose(state,wave,t)
 }
 function showCount(s){
  if(count.textContent!==s){put(count,s);sound(s==='GO'?'point':'ring')}
  count.hidden=false
 }
 async function start(){
  if(dead()||!['intro','over'].includes(mode)||button.disabled)return;
  mode='loading';button.disabled=true;status('Getting the deck ready…');
  let d;
  try{d=onStart?await onStart(status):{}}catch(e){
   if(!dead()){mode='intro';button.disabled=false;status(e?.message||'Could not start. Try again.')}return
  }
  if(dead())return;
  if(!d){mode='intro';button.disabled=false;status('Could not start. Try again.');return}
  state=runner5172();log=[];seed=Number.isInteger(d.seed)?d.seed:0;
  pace=d.pace===2||!onStart?2:1;
  wave=laserWave517(seed,1,0,pace);sample=wave.enter;pause=null;
  practice=/practice|limit reached/i.test(d.note||'');
  const q=window.quests517?.round26?.('laser');
  showGoal(!!(q?.game==='laser'&&q.metric==='round'&&onFinish&&!practice));
  note.textContent=d.note||'';score.textContent='0';score.classList.remove('bonus');
  put(stage,practice?'Practice · No tickets':'60 waves · 3 lanes');
  sheet.hidden=true;footer.hidden=false;clearHeld();
  court.pose(state,null,0);
  go=performance.now()+3000;mode='counting';
  if(document.hidden)pause=performance.now();
  showCount('3')
 }
 async function finish(w,hit,t){
  mode='saving';footer.hidden=count.hidden=true;
  event('E',t);court.pose(state,w,t);clearHeld();
  sound(hit?'miss':'finish');
  best=Math.max(best,state.score);
  sheet.hidden=false;tips.hidden=true;result.hidden=false;button.disabled=true;
  put(tag,hit?'Laser contact':'Perfect run');
  put(title,state.score+' '+(state.score===1?'wave':'waves')+' cleared');
  put(note,hit?(w.gate?'Move into the gap between the columns.':w.duck?'Crouch under the beam at head height.':'Jump clear of the low beam.')+' Best this visit · '+best:'All 60 waves cleared. The deck is yours!');
  put(button,'Play again');receipt('Checking score…');
  let d;
  try{d=await onFinish?.(log.map(e=>({...e})),receipt)}catch(e){d=e?.message||'Connection lost. Check your bag.'}
  if(dead())return;
  if(!goal.hidden){
   if(Number.isInteger(d?.score))showGoal(true,true);
   else {showGoal(false);put(tag,'Quest progress unconfirmed')}
  }
  if(Number.isInteger(d?.score)&&d.score!==state.score){
   court.score?.(d.score,w.n);put(score,String(d.score));put(title,d.score+' waves cleared')
  }
  receipt(typeof d==='string'?d:d?.message||(Number.isInteger(d?.tickets)?'+'+d.tickets+' tickets':'Practice round · No tickets'));
  mode='over';button.disabled=false;
  button.focus({preventScroll:true})
 }
 function advance(t){
  if(mode==='counting'){
   if(t<0){showCount(String(Math.ceil(-t/1000)));return}
   mode='play';showCount('GO')
  }
  if(mode!=='play')return;
  if(t>=320)count.hidden=true;
  while(sample<=t){
   if(laserHit5172(state,wave,sample)){finish(wave,true,sample);return}
   if(sample<wave.end){sample=Math.min(sample+STEP,wave.end);continue}
   state.score++;put(score,String(state.score));score.classList.toggle('bonus',state.score%5===0);
   if(wave.n===LAST){finish(wave,false,sample);return}
   sound(state.score%5?'point':'finish');
   wave=laserWave517(seed,wave.n+1,wave.end,pace);sample=wave.enter
  }
  view(t)
 }
 function action(a){
  if(dead()||mode!=='play'||pause!==null||document.hidden)return;
  const ms=Math.max(0,Math.floor(performance.now()-go));
  // An input never changes a collision the beams have already crossed.
  advance(ms);
  if(mode!=='play'||!laserAction517(state,a,ms))return;
  event(a,ms);
  if(a!=='U')sound(a==='J'?'toss':'woodHit');
  view(ms)
 }
 function press(id,a){
  if(!a||held.has(id)||mode!=='play'||pause!==null||dead())return;
  held.set(id,a);controls[a].classList.add('held');action(a)
 }
 function release(id){
  const a=held.get(id);if(!a)return;
  held.delete(id);
  if([...held.values()].includes(a))return;
  controls[a].classList.remove('held');
  if(a==='C')action('U')
 }
 function clearHeld(){
  held.clear();
  for(const b of Object.values(controls))b.classList.remove('held')
 }
 const sensitivity=key=>{const value=setting(key);return amount(Number.isFinite(value)?value:50)};
 const pitchSign=()=>setting('invertY')?-1:1;
 function aimView(dx,dy,dz=0){if(dx||dy||dz)court.view?.(dx,dy*pitchSign(),dz)}
 function endLook(){
  drag=null;freeLook=false;surface.dataset.look='ready'
 }
 function gamepad(now,dt){
  const bindings=window.BWPad,g=bindings?.current();
  if(!g){
   if(pad){release('padC');release('padJ');release('padLR')}
   pad=null;return
  }
  const button=i=>!!g.buttons?.[i]?.pressed;
  const deadzone=clamp(Number.isFinite(setting('deadzone'))?setting('deadzone'):16,0,40)/100;
  const [x,y]=radial(g.axes?.[0]||0,g.axes?.[1]||0,deadzone);
  const horizontal=Math.abs(x)>=Math.abs(y);
  const j=bindings.pressed?.('jump',g)??button(0),b=bindings.pressed?.('back',g)??button(1);
  const c=bindings.pressed?.('crouch',g)||!j&&button(13)||!horizontal&&y>0;
  const d=!j&&button(14)?-1:!j&&button(15)?1:horizontal?Math.sign(x):0;
  const [u,v]=radial(g.axes?.[2]||0,g.axes?.[3]||0,deadzone);
  const zoom=Number(!!bindings.pressed?.('zoomin',g))-Number(!!bindings.pressed?.('zoomout',g));
  if(u||v||zoom)aimView(-u*dt*1.85*sensitivity('stick'),-v*dt*1.36*sensitivity('stick'),zoom*dt*.78);
  const a=['intro','over'].includes(mode)?button(0):j;
  if(pad&&g.index===pad.id){
   if(b&&!pad.b){leave();return}
   if(!a)release('padJ');
   if(!c)release('padC');
   const playReady=mode==='play'&&!pad.play;
   if(a&&!pad.a){
    if(mode==='play')press('padJ','J');
    else if(mode==='intro'||mode==='over')start()
   }
   if(c&&(!pad.c||playReady))press('padC','C');
   if(pad.d!==d||!d)release('padLR');
   const elapsed=Math.floor(now-go);
   if(d&&(playReady||pad.d!==d||!held.has('padLR')||elapsed>=state.shift+SLIDE&&Math.abs(state.lane+d)<=1)){
    release('padLR');press('padLR',d>0?'R':'L')
   }
  }else if(pad){
   release('padC');release('padJ');release('padLR')
  }
  pad={id:g.index,d,a,b,c,play:mode==='play'}
 }
 function labels(){
  const input=window.BWPad,g=input?.active?.();
  const labels=g?['Stick ←','Stick →',input.prompt('crouch',g),input.prompt('jump',g)]:['A','D','C / S','Space'];
  ['L','R','C','J'].forEach((k,i)=>put(controls[k].querySelector('small'),labels[i]));
  put(lookHint,g?'Right stick to look · '+input.prompt('zoomin',g)+' / '+input.prompt('zoomout',g)+' to zoom':
   input?.mode?.()==='touch'?'Drag the play area to look':'Drag to look · Scroll to zoom')
 }
 listen(window,'bwinputchange',labels);labels();
 function tick(){
  if(dead())return;
  if(pause===null&&!document.hidden){
   const now=performance.now();
   const dt=previousFrame?clamp((now-previousFrame)/1000,0,.05):1/60;
   previousFrame=now;
   advance(Math.floor(now-go));gamepad(now,dt)
  }
  if(!dead())frame=requestAnimationFrame(tick)
 }
 function releaseAll(){
  for(const k of [...held.keys()])release(k);
  if(mode==='play'&&state.rise===Infinity)action('U')
 }
 listen(window,'blur',()=>{endLook();releaseAll()});
 listen(document,'visibilitychange',()=>{
  pad=null;previousFrame=0;endLook();
  if(document.hidden){if(pause===null)pause=performance.now()}
  else if(pause!==null){go+=performance.now()-pause;pause=null;releaseAll()}
 });
 const keys={KeyA:'L',ArrowLeft:'L',KeyD:'R',ArrowRight:'R',Space:'J',ArrowUp:'J',KeyW:'J',Enter:'J',KeyC:'C',KeyS:'C',ArrowDown:'C'};
 listen(window,'keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return;
  if(e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();return leave()}
  const a=keys[e.code];
  if(!a)return;
  if(['Space','Enter'].includes(e.code)&&root.activeElement?.matches('button')&&(!root.activeElement.closest('footer')||mode!=='play'))return;
  e.preventDefault();e.stopImmediatePropagation();
  if(e.repeat)return;
  if(a==='J'&&(mode==='intro'||mode==='over'))start();
  else press(e.code,a)
 },{capture:true});
 listen(window,'keyup',e=>release(e.code),{capture:true});
 listen(surface,'contextmenu',e=>{if(e.target===surface)e.preventDefault()});
 listen(surface,'pointerdown',e=>{
  if(e.target!==surface||document.hidden)return;
  if(e.pointerType==='mouse'&&e.button===2){
   e.preventDefault();freeLook=!freeLook;surface.dataset.look=freeLook?'free':'ready';return
  }
  if(e.button!==0||drag)return;
  e.preventDefault();surface.setPointerCapture?.(e.pointerId);
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,touch:e.pointerType!=='mouse'}
 });
 listen(surface,'pointermove',e=>{
  if(drag?.id===e.pointerId){
   const factor=(drag.touch?.0048:.0037)*sensitivity(drag.touch?'touch':'mouse');
   aimView((drag.x-e.clientX)*factor,(drag.y-e.clientY)*factor);
   drag.x=e.clientX;drag.y=e.clientY
  }else if(freeLook&&e.target===surface&&e.pointerType==='mouse'){
   const factor=.0037*sensitivity('mouse');
   aimView(-e.movementX*factor,-e.movementY*factor)
  }
 });
 for(const type of ['pointerup','pointercancel','lostpointercapture'])
  listen(surface,type,e=>{if(drag?.id===e.pointerId)drag=null});
 listen(surface,'wheel',e=>{
  if(e.target!==surface||e.ctrlKey||!e.deltaY)return;
  e.preventDefault();aimView(0,0,-Math.sign(e.deltaY)*.082)
 },{passive:false});
 listen($('#view'),'click',()=>{endLook();court.view?.(0,0,0,true)});
 for(const [a,b] of Object.entries(controls)){
  listen(b,'pointerdown',e=>{
   if(e.button!==0)return;
   e.preventDefault();
   try{b.setPointerCapture(e.pointerId)}catch{}
   press(e.pointerId,a)
  });
  for(const event of ['pointerup','pointercancel','lostpointercapture'])listen(b,event,e=>release(e.pointerId));
  listen(b,'click',e=>{if(!e.detail){press('tap',a);release('tap')}})
 }
 listen($('#quit'),'click',leave);listen($('#exit'),'click',leave);listen(button,'click',start);
 listen(host,'keydown',e=>{
  if(e.key!=='Tab')return;
  e.preventDefault();
  const buttons=[...root.querySelectorAll('button')].filter(b=>!b.disabled&&b.offsetWidth);
  const i=buttons.indexOf(root.activeElement);
  buttons[(i+(e.shiftKey?-1:1)+buttons.length)%buttons.length]?.focus()
 });
 court.pose(state,null,0);button.focus({preventScroll:true});frame=requestAnimationFrame(tick);
 return cleanup
}
