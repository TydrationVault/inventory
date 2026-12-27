// Laser Challenger. All distances are metres in the host pier's coordinate
// system. Network receipts are derived from the input log by the account service.
import * as T from './three.js?v=18a1fb25';
const HALF=.762,DEPTH=2.4384,LANE=.508,FLOOR=.143,MARK=-.47,EMIT=-2.40;
const JUMP=760,SLIDE=140,LAST=60;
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
 const board=new T.Mesh(new T.PlaneGeometry(1.74,.544),signInk(c));
 board.position.set(0,2.33,-2.442);parent.add(board)
}
function beam(group,batch,vertical){
 const g=add(group,vertical?'Vertical safety gate':'Low crossing beam');
 const light=batch(),fittings=batch(),haze=batch();
 const length=vertical?1.94:1.63;
 const point=v=>vertical?[0,v,0]:[v,0,0];
 const rod=(b,start,end,r,c)=>b.tube(...point(start),...point(end),r,r,c,10);
 rod(light,0,length,.023,hot);rod(haze,0,length,.054,hot);
 if(vertical)light.box(0,length/2,.022,.013,length,.008,0xffddd8);
 else light.box(length/2,.02,.01,length,.011,.02,0xffe5dc);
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
 // Five by eight feet of clear play area, inlaid lane lines and foot pads.
 h.box(0,.059,-1.31,1.92,.118,2.61,ink);
 h.box(0,.12,-1.31,1.89,.024,2.58,steel);
 for(let lane=-1;lane<=1;lane++){
  const x=lane*LANE;
  for(let i=0;i<7;i++){
   const z=-.045-(i+.5)*DEPTH/7;
   h.box(x,.136,z,LANE-.009,.013,DEPTH/7-.01,(i+lane)%2?0x14334c:0x193e57);
   for(const d of [-1,1])h.box(x+d*.213,.144,z-.135,.017,.004,.017,steel)
  }
  for(const d of [-1,1]){
   h.box(x+d*.213,.145,MARK,.018,.007,.28,gold);
   lights.box(x+d*.17,.148,MARK-.15,.072,.004,.015,lemon);
   lights.box(x+d*.17,.148,MARK+.15,.072,.004,.015,lemon);
   for(let i=0;i<3;i++){
    const z=-1.17-.40*i;
    h.panel([x,.145,z+.026],[x+d*.10,.145,z-.022],[x+d*.10,.145,z+.032],[x,.145,z+.08],0x36738b)
   }
  }
 }
 for(const x of [-.254,.254])for(let n=0;n<12;n++)lights.box(x,.147,-.13-.193*n,.009,.004,.091,0x68b0ba);
 // Armoured rails, rear trusses, amber bulbs, red status lights and kick plates.
 for(const d of [-1,1]){
  const x=d*.88;
  h.box(x,.17,-1.305,.20,.137,2.58,shell);
  h.box(x,.233,-1.305,.173,.025,2.58,ink);
  h.box(x,.138,-.019,.175,.173,.031,gold);
  h.box(x,1.25,-2.51,.183,2.51,.19,ink);
  h.box(x,1.32,-2.40,.137,2.39,.047,shell);
  lights.box(d*.816,1.18,-2.367,.016,1.60,.012,blue);
  h.box(d*.96,.195,-1.317,.021,.035,2.53,gold);
  for(let n=0;n<12;n++){
   const z=-.145-n*.195;
   lights.box(x,.249,z,.085,.008,.125,n%3===0?lemon:blue);
   for(const s of [-1,1])h.box(x+s*.065,.249,z,.013,.009,.053,steel)
  }
  for(const z of [-.16,-2.31]){
   h.box(x,.315,z,.181,.15,.17,ink);h.box(x,.375,z,.179,.031,.173,gold);
   lights.box(x,.409,z,.11,.039,.098,hot)
  }
  for(let n=0;n<5;n++){
   const y=.49+n*.31;
   h.box(x,y,-2.364,.15,.109,.03,ink);lights.box(x,y,-2.34,.098,.028,.015,gold)
  }
  h.tube(x,.28,-1.82,x,1.07,-2.5,.042,.042,steel,8);
  h.box(d*.95,.083,-1.31,.024,.025,2.5,blue)
 }
 h.box(0,.32,-2.525,1.81,.35,.148,ink);lights.box(0,.39,-2.44,1.51,.036,.009,blue);
 h.box(0,2.33,-2.533,1.97,.763,.149,ink);
 for(const y of [1.99,2.67]){
  h.box(0,y,-2.444,1.95,.066,.048,gold);
  for(let j=-8;j<=8;j++)lights.tube(.11*j,y,-2.42,.11*j,y,-2.398,.018,.023,0xfff0b7,8)
 }
 for(const x of [-.925,.925])h.box(x,2.33,-2.45,.062,.654,.057,gold);
 h.box(0,.078,-.01,1.51,.081,.024,0xf0ae43);
 for(let i=-6;i<=6;i++)h.box(i*.115,.079,.004,.048,.073,.009,ink);
 h.mesh(root);lights.mesh(root,true);logo(root,signInk);
 const hurdle=beam(root,batch,false),trail=hurdle.clone();
 trail.name='Cleared beam';trail.visible=false;root.add(trail);
 const gates=[-1,0,1].map(i=>{const g=beam(root,batch,true);g.position.set(i*LANE,FLOOR,EMIT);g.visible=false;return g});
 const safe=batch();
 for(const d of [-1,1]){
  safe.box(d*.225,.008,0,.022,.008,2.09,aqua);
  for(let i=0;i<3;i++){
   const z=.67-i*.42;
   safe.panel([0,.01,z],[d*.125,.01,z+.092],[d*.125,.01,z+.159],[0,.01,z+.067],aqua)
  }
 }
 const gap=safe.mesh(root,true);gap.visible=false;
 const shadow=new T.Mesh(new T.CircleGeometry(.275,20),new T.MeshBasicMaterial({color:0x001321,transparent:true,opacity:.58,depthWrite:false}));
 shadow.rotation.x=-Math.PI/2;shadow.visible=false;root.add(shadow);
 let active=false,previous=null,cleared=null;
 root.userData.laser={
  shadow,active(v){active=v;shadow.visible=v;gates.forEach(g=>g.visible=false);gap.visible=hurdle.visible=trail.visible=false;previous=cleared=null},
  idle(time){if(active)return;hurdle.visible=true;hurdle.position.set(-.815,.44,EMIT+2.17*(time*.47%1))},
  show(w,t){
   // Keep the crossing beam travelling under the feet, even though the
   // next hazard already started at the far end of the deck.
   if(w!==previous){
    cleared=w&&previous&&!previous.gate?previous:null;
    previous=w
   }
   const tail=cleared?(t-cleared.at)/175:1;
   trail.visible=tail<1;
   if(trail.visible){
    trail.position.set(-.815,FLOOR+cleared.height,MARK+.33*tail);
    trail.scale.y=trail.scale.z=1-tail*tail
   }
   hurdle.visible=!!w&&!w.gate;
   gap.visible=!!w&&w.gate;
   for(let i=0;i<3;i++)gates[i].visible=!!w&&w.gate&&i-1!==w.lane;
   if(!w)return;
   const z=EMIT+(MARK-EMIT)*unit((t-w.start)/(w.at-w.start));
   if(w.gate){gap.position.set(LANE*w.lane,FLOOR+.002,-1.26);for(const g of gates)g.position.z=z}
   else hurdle.position.set(-.815,FLOOR+w.height,z)
  }
 };
 root.userData.laser.idle(0);
 return root
}
export function laserCourt517(stand,player,cam,leave){
 if(!stand?.userData.laser||!player?.model)throw Error('The laser deck is not ready.');
 const rig=stand.userData.laser,body=add(stand,'Challenger'),focus=new T.Vector3();
 let last=0,done=false,air=null;
 const fov=cam.fov,zoom=cam.zoom,originalAspect=cam.aspect;
 rig.active(true);body.rotation.y=Math.PI;body.position.set(0,FLOOR,MARK);
 function frame(){
  if(done)return;
  if(last!==cam.aspect){
   last=cam.aspect;
   const distance=5.42,span=Math.max(4.73,2.79/last),a=.987;
   focus.set(0,.86,-1.15);cam.position.copy(focus).add(new T.Vector3(0,distance*Math.sin(a),distance*Math.cos(a)));
   stand.localToWorld(focus);stand.localToWorld(cam.position);
   cam.zoom=1;cam.fov=360/Math.PI*Math.atan(.5*span/distance);
   cam.lookAt(focus);cam.updateProjectionMatrix();cam.updateMatrixWorld()
  }
  if(player.model.group.parent!==body)body.add(player.model.group);
  player.pivot.visible=false;
  // The visit already advanced the real rig once. Supply the jump state
  // without advancing its animation clock a second time.
  if(air){player.model.act(null,0);player.model.update(0,0,0,air)}
 }
 function pose(state,w,t){
  if(done)return;
  const phase=unit((t-state.jump)/JUMP),v=4*.832*(1-2*phase)/.76;
  const lift=.832*4*phase*(1-phase),age=(t-state.jump)/1000,land=clamp(.93-age,0,.17);
  const shift=ease((t-state.shift)/SLIDE),x=LANE*(state.lane+(state.from-state.lane)*(1-shift));
  const lean=(state.lane-state.from)*Math.sin(Math.PI*shift);
  air=lift>0||land>0?{age,lift,flying:lift>0,v,land}:null;
  body.position.set(x,FLOOR+lift,MARK);
  body.rotation.set(0,Math.PI-.33*lean,.10*lean,'YXZ');
  rig.shadow.position.set(x,FLOOR+.012,MARK);rig.shadow.scale.set(1-lift*.3,.72-lift*.21,1);
  rig.show(w,t)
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

// The server independently replays the same discrete input events. The
// moving beam and the scoring checks below use the very same contact clock.
export function laserWave517(seed,n,start){
 const duration=Math.max(930,1850-40*(n-1));
 const tolerance=Math.max(175,310-7*(n-1));
 const gate=n>=4&&n%3===1;
 const lane=(seed+Math.floor(n*37/11)+n*n)%3-1;
 const height=.832*(1-(tolerance/380)**2)-.093;
 return {n,start,at:start+duration,duration,tolerance,gate,lane,height}
}
const runner=()=>({lane:0,from:0,shift:-1000,jump:-1000,score:0});
export function laserAction517(s,a,ms){
 if(a==='J'){
  if(ms-s.jump<JUMP)return false;
  s.jump=ms
 }else{
  const d=a==='L'?-1:a==='R'?1:0;
  if(!d||ms-s.shift<SLIDE||Math.abs(s.lane+d)>1)return false;
  s.from=s.lane;s.lane+=d;s.shift=ms
 }
 return true
}
export const laserPass517=(s,w)=>w.gate?
 s.lane===w.lane&&w.at-s.shift>=SLIDE/2:Math.abs(w.at-s.jump-JUMP/2)<=w.tolerance;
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
#buttons{display:grid;grid-template-columns:1fr 1.4fr 1fr;gap:9px}
#buttons button{height:clamp(54px,9cqh,78px);background-color:var(--navy);font-weight:850;font-size:clamp(16px,4.6cqw,20px)}
#buttons button.prompt{outline:3px solid var(--mint);outline-offset:-4px}
#buttons svg{display:inline-block;width:19px;height:19px;vertical-align:-3px;margin-inline-end:5px;fill:none;stroke:currentColor;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}
#buttons small{font-size:10px;margin-top:2px}
#buttons .gold small{color:#263f55}
#guide{display:flex;align-items:center;gap:12px;min-height:38px;padding:7px 13px;border-radius:12px;background:var(--navy);border:var(--edge);color:var(--gold)}
#guide.ready{color:var(--mint)}
#instruction{min-width:107px;white-space:nowrap;font-size:14px;text-align:center}
#timing{flex:1;position:relative;background:#54728b;height:9px;border-radius:12px}
#sweet{position:absolute;inset-block:0;border-radius:12px;background:var(--gold)}
#needle{position:absolute;width:4px;height:19px;top:-5px;left:0;transform:translateX(-50%);background:white;box-shadow:0 0 0 1px #173651,0 0 6px #1e516b;border-radius:3px}
#lanes{flex:1;display:flex;gap:6px}
#lanes span{border-radius:7px;background:#6b233c;box-shadow:inset 0 -2px #fc3152;flex:1;text-align:center;font-size:12px;color:#ffe7ee;padding:3px 0}
#lanes .safe{color:#102f37;background:var(--mint);box-shadow:none}
#lanes .here{outline:2px solid white;outline-offset:1px}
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
@container(max-height:620px){
 header{padding-block:4px;top:5px}footer{gap:5px}#guide{min-height:32px;padding-block:4px}
 #sheet{bottom:var(--margin)}#buttons button{height:48px}#buttons small{display:none}
}
@container(max-width:360px){#buttons{gap:6px}#buttons svg{margin-inline-end:2px;width:15px}#guide{gap:4px;padding-inline:5px}#instruction{font-size:13px;min-width:91px}}
@container(max-height:425px){header{width:min(65%,410px)}#sheet{width:min(80%,460px);max-height:78%;overflow:auto;touch-action:pan-y}footer{width:min(96%,464px);bottom:4px}}
@container(max-height:425px) and (min-width:550px){
 #sheet{width:min(92%,590px);padding:10px 16px}#sheet small{display:none}h1{font-size:22px}#tips{grid-template-columns:1fr 1fr;font-size:12px}
 #cta{margin-top:9px}#note{font-size:13px;margin-top:8px;padding-top:7px}
 #guide{position:absolute;bottom:0;left:calc(50% - 120px);width:240px;padding:4px;gap:3px}#instruction{min-width:84px;font-size:12px}
 #buttons{display:flex;justify-content:space-between}#buttons button{width:80px;font-size:14px}
 #buttons svg{display:none}#buttons .gold{position:absolute;bottom:54px;right:0}
}
`;
const arrow=(d)=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+d+'"/></svg>';
const html=`<style>${styles}</style>
<main aria-label="Laser Challenger">
<header><div><b>Laser Challenger</b><span id="stage">60 waves · 3 lanes</span></div>
<div><small>Cleared</small><span id="score">0</span></div>
<button id="quit" aria-label="Leave game">×</button></header>
<div id="count" hidden aria-live="assertive"></div>
<footer hidden>
 <div id="guide">
  <div id="instruction" role="status"></div>
  <div id="timing" aria-hidden="true"><i id="sweet"></i><i id="needle"></i></div>
  <div id="lanes" aria-hidden="true" hidden><span></span><span></span><span></span></div>
 </div>
 <div id="buttons">
  <button id="L">${arrow('M21 12H3m8-8-8 8 8 8')}Left<small>A</small></button>
  <button id="J" class="gold">${arrow('M12 21V3M4 11l8-8 8 8')}Jump<small>Space</small></button>
  <button id="R">${arrow('M3 12h18m-8-8 8 8-8 8')}Right<small>D</small></button>
 </div>
</footer>
<section id="sheet">
 <small id="tag">Pier arcade</small>
 <h1 id="title">Dodge the lasers</h1>
 <div id="tips">
  <p><svg viewBox="0 0 44 44" aria-hidden="true"><path d="M7 31H37" stroke="#ff3854" stroke-width="5" stroke-linecap="round"/><path d="M7 26Q22-5 37 26M29 23L37 26 39 18" fill="none" stroke="#fed272" stroke-width="3" stroke-linecap="round"/></svg><span><b>Jump</b> over low beams when the marker reaches gold.</span></p>
  <p><svg viewBox="0 0 44 44" aria-hidden="true"><path d="M9 8v28M35 8v28" stroke="#ff3854" stroke-width="5" stroke-linecap="round"/><path d="M22 9v26m-5-7 5 7 5-7" fill="none" stroke="#77f7cc" stroke-width="3" stroke-linecap="round"/></svg><span><b>Move left or right</b> into the mint lane to pass upright beams.</span></p>
 </div>
 <p id="result" role="status" hidden></p>
 <p id="note" role="status">Earn 3 tickets per wave and 5 extra every 5 waves. One hit ends the run.</p>
 <div id="cta"><button id="exit">Leave</button><button id="play" class="gold">Start run</button></div>
</section></main>`;
export function playLaser517({container,close,cue,onStart,onFinish,onShot,court}){
 const host=document.createElement('div'),root=host.attachShadow({mode:'open'}),ac=new AbortController();
 host.style.cssText='position:absolute;inset:0;pointer-events:auto';
 container.append(host);root.innerHTML=html;
 const $=sel=>root.querySelector(sel),title=$('#title'),sheet=$('#sheet'),tips=$('#tips'),tag=$('#tag'),note=$('#note'),result=$('#result'),button=$('#play'),count=$('#count');
 const guide=$('#guide'),score=$('#score'),stage=$('#stage'),footer=$('footer'),instruction=$('#instruction'),timing=$('#timing'),needle=$('#needle'),sweet=$('#sweet'),lanes=$('#lanes');
 const controls={J:$('#J'),L:$('#L'),R:$('#R')};
 const listen=(target,type,fn,extra={})=>target.addEventListener(type,fn,{...extra,signal:ac.signal});
 const sound=k=>{try{cue?.(k)}catch{}};
 const put=(el,s)=>{if(el.textContent!==s)el.textContent=s};
 let state=runner(),mode='intro',seed=0,wave=null,log=[],go=0,frame=0,pause=null,best=0,pad=null,practice=false;
 const dead=()=>ac.signal.aborted;
 const cleanup=()=>{if(!dead()){ac.abort();cancelAnimationFrame(frame);host.remove()}};
 const leave=()=>{if(!dead()){cleanup();close?.()}};
 const status=s=>{if(!dead())put(note,String(s))};
 const receipt=s=>{if(!dead())put(result,String(s))};
 function event(a,ms){
  log.push({a,ms});onShot?.(log)
 }
 function view(t){
  const w=wave,left=w.at-t;
  put(stage,(practice?'Practice ':'Wave ')+w.n+' / '+LAST+' · '+(w.gate?'Lane change':w.height>.49?'High beam':'Low beam'));
  timing.hidden=w.gate;lanes.hidden=!w.gate;
  let text='',key='';
  if(w.gate){
   key=state.lane<w.lane?'R':state.lane>w.lane?'L':'';
   text=key?'Move '+(key==='L'?'left':'right'):'Stay here';
   for(let i=0;i<3;i++){
    const item=lanes.children[i],safe=i-1===w.lane;
    item.classList.toggle('safe',safe);item.classList.toggle('here',i-1===state.lane);
    put(item,safe?'Safe':'×')
   }
  }else{
   const good=Math.abs(left-JUMP/2)<=w.tolerance;
   const clear=laserPass517(state,w);
   if(good&&!clear){key='J';text='Jump now'}
   else text=clear?'In the air':left<JUMP/2-w.tolerance?'Too late':'Get ready';
   sweet.style.left=(100*(1-(JUMP/2+w.tolerance)/w.duration))+'%';
   sweet.style.width=200*w.tolerance/w.duration+'%';
   needle.style.left=100*unit(1-left/w.duration)+'%'
  }
  guide.classList.toggle('ready',!!key||w.gate);
  for(const k of ['J','L','R'])controls[k].classList.toggle('prompt',key===k);
  put(instruction,text);court.pose(state,w,t)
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
  state=runner();log=[];seed=Number.isInteger(d.seed)?d.seed:0;
  wave=laserWave517(seed,1,0);pause=null;
  practice=/practice|limit reached/i.test(d.note||'');
  note.textContent=d.note||'';score.textContent='0';score.classList.remove('bonus');
  put(stage,practice?'Practice · No tickets':'60 waves · 3 lanes');
  sheet.hidden=true;footer.hidden=false;timing.hidden=lanes.hidden=true;
  guide.classList.remove('ready');for(const b of Object.values(controls))b.classList.remove('prompt');
  put(instruction,'Watch the timing bar');court.pose(state,null,0);
  go=performance.now()+3000;mode='counting';
  if(document.hidden)pause=performance.now();
  showCount('3')
 }
 async function finish(w,hit){
  mode='saving';footer.hidden=count.hidden=true;
  event('E',w.at);court.pose(state,w,w.at);
  sound(hit?'miss':'finish');
  best=Math.max(best,state.score);
  sheet.hidden=false;tips.hidden=true;result.hidden=false;button.disabled=true;
  put(tag,hit?'Laser contact':'Perfect run');
  put(title,state.score+' '+(state.score===1?'wave':'waves')+' cleared');
  put(note,hit?(w.gate?'Watch for the mint lane.':'Jump when the marker reaches gold.')+' Best this visit · '+best:'All 60 waves cleared. The deck is yours!');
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
  while(t>=wave.at){
   const ok=laserPass517(state,wave);
   if(ok){state.score++;put(score,String(state.score));score.classList.toggle('bonus',state.score%5===0)}
   if(!ok||wave.n===LAST){finish(wave,!ok);return}
   sound(state.score%5?'point':'finish');
   wave=laserWave517(seed,wave.n+1,wave.at)
  }
  view(t)
 }
 function action(a){
  if(dead()||mode!=='play'||pause!==null||document.hidden)return;
  const ms=Math.floor(performance.now()-go);
  advance(ms);
  // On the exact collision millisecond the beam already scored. A new
  // action belongs to the next millisecond in the server's replay.
  if(mode!=='play')return;
  const stamp=Math.max(wave.start+1,ms);
  if(!laserAction517(state,a,stamp))return;
  event(a,stamp);sound(a==='J'?'toss':'woodHit');view(ms)
 }
 function gamepad(now){
  const g=window.BWPad?.current();
  if(!g){pad=null;return}
  const button=i=>!!g.buttons?.[i]?.pressed,axis=g.axes?.[0]||0;
  const j=window.BWPad?.pressed?.('jump',g)??button(0),b=window.BWPad?.pressed?.('back',g)??button(1);
  const d=axis<-.58||button(14)&&!j?-1:axis>.58||button(15)&&!j?1:0;
  const a=['intro','over'].includes(mode)?button(0):j;
  if(pad&&g.index===pad.id){
   if(b&&!pad.b){leave();return}
   if(a&&!pad.a){if(mode==='play')action('J');else if(mode==='intro'||mode==='over')start()}
   if(d&&(pad.d!==d||now>=pad.next)){action(d>0?'R':'L');pad.next=now+(d===pad.d?230:270)}
  }
  pad={id:g.index,d,a,b,next:pad?.next??now+270}
 }
 function labels(){
  const input=window.BWPad,g=input?.active?.();
  const labels=g?['Stick ←',input.prompt('jump',g),'Stick →']:['A','Space','D'];
  ['L','J','R'].forEach((k,i)=>put(controls[k].querySelector('small'),labels[i]))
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
 listen(document,'visibilitychange',()=>{
  pad=null;
  if(document.hidden){if(pause===null)pause=performance.now()}
  else if(pause!==null){go+=performance.now()-pause;pause=null}
 });
 listen(window,'keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return;
  if(e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();return leave()}
  const a=({KeyA:'L',ArrowLeft:'L',KeyD:'R',ArrowRight:'R',Space:'J',ArrowUp:'J',KeyW:'J',Enter:'J'})[e.code];
  if(!a)return;
  if(['Space','Enter'].includes(e.code)&&root.activeElement?.matches('button')&&(!root.activeElement.closest('footer')||mode!=='play'))return;
  e.preventDefault();e.stopImmediatePropagation();
  if(e.repeat)return;
  if(a==='J'&&(mode==='intro'||mode==='over'))start();
  else action(a)
 },{capture:true});
 for(const [a,b] of Object.entries(controls)){
  listen(b,'pointerdown',e=>{
   if(e.button!==0)return;
   e.preventDefault();action(a)
  });
  listen(b,'click',e=>{if(!e.detail)action(a)})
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
