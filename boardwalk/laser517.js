// Laser Challenger. All distances are metres in the host pier's coordinate
// system. Network receipts are derived from the input log by the account service.
import * as T from './three.js?v=18a1fb25';
// Meter dimensions. The collision slab is centred on the same mark as the feet.
const HALF=1.38,DEPTH=7,LANE=.92,FLOOR=.143,MARK=-.80,EMIT=-6.65;
const JUMP=810,SLIDE=210,LAST=60,STEP=8;
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b)),unit=t=>clamp(t,0,1);
const ease=t=>(t=unit(t),t*t*(3-2*t));
const ink=0x102338,shell=0x225170,steel=0x5592a6,gold=0xf2a940,white=0xffefd0;
const blue=0x33e9ff,aqua=0x6cffca,hot=0xff1435,lemon=0xffdf78;
const add=(parent,name)=>{const g=new T.Group();g.name=name;parent.add(g);return g};
function logo(parent,signInk){
 const c=document.createElement('canvas');c.width=768;c.height=240;
 const g=c.getContext('2d'),w=c.width,h=c.height,grad=g.createLinearGradient(0,0,0,h);
 grad.addColorStop(0,'#12557a');grad.addColorStop(1,'#07152c');g.fillStyle=grad;g.fillRect(0,0,w,h);
 g.lineWidth=4;g.strokeStyle='#72e6f8';g.strokeRect(8,8,w-16,h-16);
 g.textAlign='center';g.fillStyle='#ffe087';g.font='italic 900 130px Arial,sans-serif';
 g.shadowColor='#811e2c';g.shadowOffsetY=6;g.fillText('LASER',w/2,132);
 g.shadowOffsetY=3;g.font='italic 900 78px Arial,sans-serif';g.fillStyle='#f7f8e4';g.fillText('CHALLENGER',w/2,211);
 g.shadowOffsetY=0;
 for(const side of [-1,1]){
  g.save();g.translate(w/2+side*286,34);g.fillStyle='#ff5550';g.beginPath();
  g.moveTo(-10,0);g.lineTo(45,0);g.lineTo(10,40);g.lineTo(39,40);g.lineTo(-36,109);g.lineTo(-9,59);g.lineTo(-42,59);g.closePath();g.fill();
  g.restore()
 }
 const board=new T.Mesh(new T.PlaneGeometry(2.70,.844),signInk(c));
 board.position.set(0,3.10,-6.792);parent.add(board)
}
function beam(group,batch,vertical){
 const g=add(group,vertical?'Vertical safety gate':'Crossing beam');
 const light=batch(),fittings=batch(),haze=batch();
 const length=vertical?2.38:HALF*2;
 const point=v=>vertical?[0,v,0]:[v,0,0];
 const rod=(b,start,end,r,c)=>b.tube(...point(start),...point(end),r,r,c,10);
 rod(light,0,length,.032,hot);rod(haze,0,length,.071,hot);
 if(vertical)light.box(0,length/2,.031,.013,length,.008,0xffddd8);
 else light.box(length/2,.028,.012,length,.011,.02,0xffe5dc);
 for(const [a,d] of [[0,1],[length,-1]]){
  rod(fittings,a-.06*d,a,.065,ink);rod(fittings,a-.044*d,a-.024*d,.074,gold);
  rod(light,a,a+.026*d,.048,hot)
 }
 fittings.mesh(g);light.mesh(g,true);
 const mist=haze.mesh(g,true);
 Object.assign(mist.material,{transparent:true,opacity:.23,depthWrite:false,side:T.FrontSide});
 return g
}
export function laserStand517(scene,k,batch,signInk){
 const root=add(scene,'Laser Challenger'),h=batch(),lights=batch();
 root.position.set(k.x,2,k.z);root.rotation.y=k.yaw;
 // Three full-width lanes on a 7 m deck. Insets and lamps are batched
 // so this remains a low draw-call booth while the player explores.
 h.box(0,.059,-3.50,3.08,.118,6.99,ink);
 h.box(0,.12,-3.50,3.048,.024,6.97,steel);
 for(let lane=-1;lane<=1;lane++){
  const x=lane*LANE;
  for(let i=0;i<15;i++){
   const z=-.04-(i+.5)*.46;
   h.box(x,.136,z,LANE-.014,.013,.445,(i+lane)%2?0x13364d:0x1a425a);
   for(const d of [-1,1])h.box(x+d*.396,.144,z-.16,.026,.004,.026,steel)
  }
  for(const d of [-1,1]){
   h.box(x+d*.36,.145,MARK,.023,.007,.42,gold);
   for(const s of [-1,1])lights.box(x+d*.285,.148,MARK+.21*s,.17,.005,.024,lemon);
   for(let i=0;i<6;i++){
    const z=-1.63-.89*i;
    h.panel([x,.145,z+.026],[x+d*.17,.145,z-.06],[x+d*.17,.145,z+.019],[x,.145,z+.105],0x307086)
   }
  }
 }
 for(const x of [-.46,.46])for(let n=0;n<24;n++)lights.box(x,.147,-.145-.284*n,.012,.004,.158,0x7bc5cd);
 // Low rails leave both side views open. The rear portal stays inside
 // the collision footprint and clears the high beams below the marquee.
 for(const d of [-1,1]){
  const x=d*1.46;
  h.box(x,.17,-3.495,.166,.137,6.955,shell);
  h.box(x,.233,-3.495,.15,.025,6.94,ink);
  h.box(x,.138,-.019,.16,.173,.031,gold);
  h.box(x,1.764,-6.89,.168,3.52,.184,ink);
  h.box(x,1.39,-6.78,.135,2.48,.047,shell);
  lights.box(d*1.414,1.48,-6.742,.018,1.95,.012,blue);
  h.box(d*1.53,.195,-3.5,.02,.035,6.92,gold);
  for(let n=0;n<24;n++){
   const z=-.14-n*.286;
   lights.box(x,.249,z,.084,.008,.167,n%4===0?lemon:blue);
   for(const s of [-1,1])h.box(x+s*.061,.249,z,.013,.009,.06,steel)
  }
  for(const z of [-.115,-6.58]){
   h.box(x,.315,z,.168,.15,.17,ink);h.box(x,.375,z,.166,.031,.173,gold);
   lights.box(x,.409,z,.11,.039,.098,hot)
  }
  for(let n=0;n<6;n++){
   const y=.49+n*.35;
   h.box(x,y,-6.741,.146,.109,.03,ink);lights.box(x,y,-6.716,.098,.028,.015,gold)
  }
  h.tube(x,.28,-5.8,x,1.47,-6.86,.042,.042,steel,8);
  h.box(d*1.54,.083,-3.5,.014,.025,6.91,blue)
 }
 h.box(0,.32,-6.889,2.827,.35,.148,ink);lights.box(0,.39,-6.81,2.68,.036,.009,blue);
 h.box(0,3.10,-6.89,3.08,1.072,.163,ink);
 for(const y of [2.61,3.59]){
  h.box(0,y,-6.792,3.075,.075,.048,gold);
  for(let j=-10;j<=10;j++)lights.tube(.14*j,y,-6.76,.14*j,y,-6.733,.023,.027,0xfff0b7,8)
 }
 for(const x of [-1.464,1.464])h.box(x,3.10,-6.80,.079,.973,.057,gold);
 h.box(0,.078,-.01,2.75,.081,.02,0xf0ae43);
 for(let i=-11;i<=11;i++)h.box(i*.117,.079,-.004,.055,.073,.008,ink);
 h.mesh(root);lights.mesh(root,true);logo(root,signInk);
 function rig(){
  const group=add(root,'Travelling lasers'),bar=beam(group,batch,false);
  // Twin red columns span the unsafe portion of each lane. The head
  // beam has emitter stalks so it cannot be mistaken for a floor beam.
  const uprights=batch();
  for(const d of [-1,1]){
   const x=d*HALF;
   uprights.tube(x,.078,0,x,1,0,.027,.027,steel,8);
   uprights.box(x,.065,0,.148,.128,.19,gold)
  }
  const supports=uprights.mesh(group);
  const columns=[-1,0,1].map(i=>{
   const pair=add(group,'Gate');
   for(const d of [-1,1]){
    const g=beam(pair,batch,true);
    g.position.set(i*LANE+d*.2,0,0)
   }
   return pair
  });
  // Project the beam's moving position onto the floor. In particular,
  // an overhead beam should visibly float above its own shadow.
  const ping=new T.Mesh(new T.PlaneGeometry(2*HALF,.084),new T.MeshBasicMaterial({color:0xfc223c,transparent:true,opacity:.36,depthWrite:false}));
  ping.rotation.x=-Math.PI/2;ping.position.y=.01;group.add(ping);
  group.visible=false;
  return {group,draw(w,t,h){
   const z=EMIT+(MARK-EMIT)*(t-w.start)/w.duration;
   group.visible=z<-.09;
   group.position.set(0,FLOOR,z);
   if(!group.visible)return;
   const height=w.duck?w.height*h/1.83:w.height;
   bar.position.set(-HALF,height,0);bar.visible=ping.visible=!w.gate;
   supports.visible=w.duck;supports.scale.y=height;
   for(let i=0;i<3;i++)columns[i].visible=w.gate&&i-1!==w.lane
  }}
 }
 const current=rig();
 let passed;
 const shadow=new T.Mesh(new T.CircleGeometry(.33,20),new T.MeshBasicMaterial({color:0x001321,transparent:true,opacity:.64,depthWrite:false}));
 shadow.rotation.x=-Math.PI/2;shadow.visible=false;root.add(shadow);
 let active=false,previous=null,cleared=null;
 root.userData.laser={
  shadow,active(v){active=v;shadow.visible=v;current.group.visible=false;if(passed)passed.group.visible=false;previous=cleared=null},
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
    (passed??=rig()).draw(cleared,t,height);
    if(!passed.group.visible)cleared=null
   }else if(passed)passed.group.visible=false;
   if(w)current.draw(w,t,height);
   else current.group.visible=false
  }
 };
 root.userData.laser.idle(0);
 return root
}
export function laserCourt517(stand,player,cam,leave){
 if(!stand?.userData.laser||!player?.model)throw Error('The laser deck is not ready.');
 const rig=stand.userData.laser,body=add(stand,'Challenger'),focus=new T.Vector3();
 let last=0,done=false,air=null,crouched=0;
 const fov=cam.fov,zoom=cam.zoom,originalAspect=cam.aspect;
 rig.active(true);body.rotation.y=Math.PI;body.position.set(0,FLOOR,MARK);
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
   focus.set(0,y-5*Math.sin(pitch),z-5*Math.cos(pitch));cam.position.set(0,y,z);
   stand.localToWorld(focus);stand.localToWorld(cam.position);
   cam.zoom=1;cam.fov=360/Math.PI*Math.atan(tan);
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
  rig.show(w,t,player.model.height||1.83)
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
 return {frame,state:null,pose,dispose,cam}
}

// The avatar and the replay both use metre coordinates. No reaction cue
// determines success. Test the volume swept past the shoulders and feet
// in fixed 8 ms steps through the full overlap, even after a dropped frame.
export function laserWave517(seed,n,start){
 const duration=2190-21*(n-1);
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
#quit{min-width:44px;font-size:24px;line-height:1}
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
<header><div><b>Laser Challenger</b><span id="stage">60 waves · 3 lanes</span></div>
<div><small>Cleared</small><span id="score">0</span></div>
<button id="quit" aria-label="Leave game">×</button></header>
<div id="count" hidden aria-live="assertive"></div>
<footer hidden>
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
export function playLaser517({container,close,cue,onStart,onFinish,onShot,court}){
 const host=document.createElement('div'),root=host.attachShadow({mode:'open'}),ac=new AbortController();
 host.style.cssText='position:absolute;inset:0;pointer-events:auto';
 container.append(host);root.innerHTML=html;
 const $=sel=>root.querySelector(sel),title=$('#title'),sheet=$('#sheet'),tips=$('#tips'),tag=$('#tag'),note=$('#note'),result=$('#result'),button=$('#play'),count=$('#count');
 const score=$('#score'),stage=$('#stage'),footer=$('footer');
 const controls={J:$('#J'),C:$('#C'),L:$('#L'),R:$('#R')};
 let sample=0;
 const held=new Map();
 const listen=(target,type,fn,extra={})=>target.addEventListener(type,fn,{...extra,signal:ac.signal});
 const sound=k=>{try{cue?.(k)}catch{}};
 const put=(el,s)=>{if(el.textContent!==s)el.textContent=s};
 let state=runner5172(),mode='intro',seed=0,wave=null,log=[],go=0,frame=0,pause=null,best=0,pad=null,practice=false;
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
  wave=laserWave517(seed,1,0);sample=wave.enter;pause=null;
  practice=/practice|limit reached/i.test(d.note||'');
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
  if(Number.isInteger(d?.score)&&d.score!==state.score){
   put(score,String(d.score));put(title,d.score+' waves cleared')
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
   wave=laserWave517(seed,wave.n+1,wave.end);sample=wave.enter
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
 function gamepad(now){
  const g=window.BWPad?.current();
  if(!g){
   if(pad){release('padC');release('padJ');release('padLR')}
   pad=null;return
  }
  const button=i=>!!g.buttons?.[i]?.pressed,axis=g.axes?.[0]||0;
  const j=window.BWPad?.pressed?.('jump',g)??button(0),b=window.BWPad?.pressed?.('back',g)??button(1);
  const c=window.BWPad?.pressed?.('crouch',g)||button(13)||(g.axes?.[1]||0)>.72;
  const d=axis<-.58||button(14)&&!j?-1:axis>.58||button(15)&&!j?1:0;
  const a=['intro','over'].includes(mode)?button(0):j;
  if(pad&&g.index===pad.id){
   if(b&&!pad.b){leave();return}
   if(!a)release('padJ');
   if(!c)release('padC');
   if(a&&!pad.a){
    if(mode==='play')press('padJ','J');
    else if(mode==='intro'||mode==='over')start()
   }
   if(c&&!pad.c)press('padC','C');
   if(pad.d!==d||!d)release('padLR');
   if(d&&(pad.d!==d||now>=pad.next)){
    release('padLR');press('padLR',d>0?'R':'L');pad.next=now+(d===pad.d?230:270)
   }
  }
  pad={id:g.index,d,a,b,c,next:pad?.next??now+270}
 }
 function labels(){
  const input=window.BWPad,g=input?.active?.();
  const labels=g?['Stick ←','Stick →',input.prompt('crouch',g),input.prompt('jump',g)]:['A','D','C / S','Space'];
  ['L','R','C','J'].forEach((k,i)=>put(controls[k].querySelector('small'),labels[i]))
 }
 listen(window,'bwinputchange',labels);labels();
 function tick(){
  if(dead())return;
  if(pause===null&&!document.hidden){
   const now=performance.now();
   advance(Math.floor(now-go));gamepad(now)
  }
  if(!dead())frame=requestAnimationFrame(tick)
 }
 function releaseAll(){
  for(const k of [...held.keys()])release(k);
  if(mode==='play'&&state.rise===Infinity)action('U')
 }
 listen(window,'blur',releaseAll);
 listen(document,'visibilitychange',()=>{
  pad=null;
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
