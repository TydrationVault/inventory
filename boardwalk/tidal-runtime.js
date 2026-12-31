import {records,awardView,ceremony} from './tidal-show6816.js';
import * as T from './three.js?v=18a1fb25';
import {tidalArt} from './tidal-art.js';
import {padPose,PADS,stepFall27,courseYaw,stepRunner,createRunner,STAGES,WATER,HZ,FEES,REWARDS,LIMITS,GATE,START} from './tidal-sim.js';
import {impactDoll} from './tidal-ragdoll.js';
import {leapClock} from './stage-walk.js';

const modes=['Easy','Medium','Hard','Extreme'];
const dtStep=1/HZ;
// Integer wire axes keep each 1% stick increment distinct even diagonally.
const axis721=v=>Math.round(10000*clamp(v,-1,1));
const turnGain=1-Math.pow(1-.11,60/HZ),faceGain=1-Math.pow(1-.23,60/HZ);
const smooth=x=>x*x*(3-2*x);
const clock=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0');
const angle=(to,from)=>Math.atan2(Math.sin(to-from),Math.cos(to-from));
const clamp=(x,l,h)=>Math.min(h,Math.max(l,x));
const standby={run(){},frame(){},warm(){},event(){}};
function panel(root,signal){
 const style=document.createElement('style'),el=document.createElement('div');
 style.textContent=`
 #bw:has(.tr6812:not([hidden])) .bw-use{visibility:hidden}
 .tr6812[hidden]{display:none!important}
 .tr6812{position:absolute;z-index:64;inset:0;display:flex;align-items:center;justify-content:center;color:#f6ffff;font:700 14px/1.3 system-ui;text-align:center;pointer-events:none;background:transparent}
 .tr6812 button{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:10px 15px;border:1px solid #97defc70;border-radius:14px;color:#fff;background:#143b60;font:800 14px/1.2 system-ui;cursor:pointer;pointer-events:auto;touch-action:manipulation}
 .tr6812 button:hover,.tr6812 button:focus-visible{outline:3px solid #7fe8ff;outline-offset:1px}
 .tr6812 button.go,.tr6812 button.hot,.tr6812 button.picked{color:#092442;background:linear-gradient(#ffdf7f,#ffb938);border-color:#ffefaf}
 .tr6812 .go{position:absolute;bottom:29%;box-shadow:0 6px 18px #00153855}
 .tr6812.dialog{pointer-events:auto;background:linear-gradient(#03172e50,#02152aba);padding:12px}
 .tr6812 section,.tr6812 aside{background:linear-gradient(140deg,#113c66f7,#061933fa);border:1px solid #70daffc9;box-shadow:0 8px 36px #051b3b76;border-radius:23px;box-sizing:border-box}
 .tr6812 section{width:min(508px,100%);max-height:100%;overflow:auto;padding:18px 18px 15px;pointer-events:auto;touch-action:pan-y}
 .tr6812 h2{font:1000 italic 32px/1 system-ui;letter-spacing:-1.2px;margin:4px 0 9px;color:#fff}
 .tr6812 b,.tr6812 small{color:#73ebff;letter-spacing:1.5px;text-transform:uppercase;font-size:11px;font-weight:900}
 .tr6812 p{margin:7px 0 13px;font-size:13px;color:#cee4f4;line-height:1.45}
 .tr6812 .title{display:flex;align-items:center;justify-content:center;gap:14px}
 .tr6812 .title:before,.tr6812 .title:after{content:"";flex:1;height:5px;transform:skew(-19deg);background:linear-gradient(90deg,transparent,#15acff);box-shadow:0 6px #126ab5}
 .tr6812 .title:after{background:linear-gradient(90deg,#fd3e57,transparent);box-shadow:0 6px #be203d}
 .tr6812 h2.title{font-size:clamp(25px,7.4vw,38px);letter-spacing:-1.4px;text-shadow:0 3px #155da9,0 0 18px #168dffaa}
 .tr6812 .tier,.tr6812 .columns{display:grid;grid-template-columns:1.35fr .84fr .87fr 1.05fr;box-sizing:border-box;align-items:center;text-align:left;width:100%;margin:7px 0;gap:4px;font-variant-numeric:tabular-nums;padding:12px 14px;line-height:1.2}
 .tr6812 .tier{font-size:15px;min-height:49px;border-radius:12px}
 .tr6812 .tier span:last-child,.tr6812 .columns span:last-child{text-align:right}
 .tr6812 .columns{font-size:12px;padding-top:3px;padding-bottom:1px;color:#95edff}
 .tr6812 .tier.picked{box-shadow:0 2px 14px #ffb42a34}
 .tr6812 .tier em{font-style:normal}
 .tr6812 .reward{color:#f9fbff;margin:13px auto 10px}
 .tr6812 .reward strong{color:#8ce9ff}
 .tr6812 .ride{pointer-events:none;top:15%;box-shadow:0 8px 24px #05102f88}
 .tr6812 button.go{gap:10px}
 .tr6812 .key{padding:2px 6px;color:#fff;background:#103057;border-radius:5px}
 .tr6812 .fare38 button{flex:1 1 25%;padding:6px 4px}.tr6812 .fare38 button[disabled]{opacity:.5;cursor:not-allowed}.tr6812 .fare38 button[aria-pressed=true]{color:#082637;background:#81eee0}
 .tr6812 .row{display:flex;gap:8px;margin-top:12px}
 .tr6812 .row[hidden]{display:none!important}
 .tr6812 .daily31{color:#d7f6ff;font-size:14px;line-height:1.35}
 .tr6812 .row button{min-width:0;white-space:normal;overflow-wrap:normal}
 @media(max-width:420px){.tr6812 .row:not(.fare38){display:grid;grid-template-columns:1fr 1fr}.tr6812 .row .hot{grid-column:1/-1;grid-row:1}}
 .tr6812 .hot{flex:1}
 .tr6812 aside{position:absolute;top:calc(65px + env(safe-area-inset-top));display:flex;align-items:center;text-align:left;gap:13px;max-width:95%;padding:7px 8px 7px 16px;border-radius:17px}
 .tr6812 aside strong{font-size:21px;color:#ffdb75;font-variant-numeric:tabular-nums}
 .tr6812 aside small{display:block;font-size:10px;letter-spacing:1px}
 .tr6812 aside button{padding:5px 12px}
 .tr6812 .lost{width:min(398px,100%);padding:16px}
 .tr6812 .lost .hot{font-size:17px;min-height:52px}
 .tr6812 .retryOptions721{display:grid;grid-template-columns:1.65fr 1fr;gap:8px;margin-top:10px}
 .tr6812 .retryOptions721 button{font-size:14px;padding:6px}
 .tr6812 .lost button.hot:not(.rushChoice726){color:#fff;background:#143b60;border-color:#97defc70}
 .tr6812 .lost button.rushChoice726{color:#06223d;background:linear-gradient(#ffe59c,#ffbc3e);border-color:#fff0b8;outline:3px solid #77f6ff;outline-offset:2px;box-shadow:0 0 15px #21daff60}
 .tr6812 .lost .fare38{margin-block-start:12px}
 .tr6812 .signal721{color:#ffdc90}
 .tr6812 .signal721:empty,.tr6812 .fare38 button[hidden]{display:none!important}
 .tr6812 .won16 .cap721{margin:0;flex:1 0 100%;color:#ffdf88;font-size:15px}
 .tr6812 .lost button{width:100%}
 @media(max-width:570px){.tr6812 aside{top:calc(93px + env(safe-area-inset-top));gap:10px;font-size:13px}.tr6812.dialog{padding:9px}.tr6812 section{padding:15px 12px}
 .tr6812 .columns,.tr6812 .tier{padding-inline:9px;gap:3px}.tr6812 .tier{font-size:clamp(11px,3.25vw,14px)}.tr6812 .columns{font-size:clamp(10px,3vw,12px)}
 .tr6812 .row button{padding:10px 11px;font-size:13px}}
 @media(max-width:359px){.tr6812 section{padding:13px 8px}.tr6812 .columns,.tr6812 .tier{padding-inline:6px}.tr6812 .tier{font-size:11px}.tr6812 .row button{font-size:12px}}
 `;
 style.textContent+=`
 @media(max-width:440px){
  .tr6812 .columns,.tr6812 .tier{grid-template-columns:1.52fr .87fr .94fr .97fr}
  .tr6812 .tier span:first-child,.tr6812 .tier em{white-space:nowrap}
  .tr6812 .row button{padding-inline:6px}
 }
 @media(max-height:710px) and (max-width:440px){
  .tr6812.dialog{padding:5px}
  .tr6812 section{padding:8px}
  .tr6812 .tier,.tr6812 .row button{padding-block:4px;min-height:44px}
  .tr6812 .tier,.tr6812 .columns,.tr6812 p,.tr6812 .reward,.tr6812 .row{margin-block:4px;line-height:1.16}
  .tr6812 .row{gap:4px}
  .tr6812 .title{margin:0}
 }
 @media(max-height:650px) and (max-width:440px){
  .tr6812 .row:not(.fare38){grid-template-columns:.72fr 1fr 1.42fr}
  .tr6812 .row:not(.fare38) .hot{grid-area:auto}
  .tr6812 .row:not(.fare38) button{padding-inline:3px}
 }
 .tr6812 .key:empty{display:none}
 .tr6812 .row .times{background:#123d5f;color:#9df3ff}
 .tr6812 button[data-hint]:before{content:attr(data-hint);margin-right:.4em;font-weight:800}
 .tr6812 button[data-hint=""]:before{display:none}
 .tr6812 .ranks16{min-height:80px;padding-block:8px;display:grid;gap:5px;line-height:2;font-variant-numeric:tabular-nums}
 .tr6812 .ranks16>div{display:grid;grid-template-columns:36px 1fr auto;text-align:left;background:#2a537762;border-radius:8px;padding:5px 12px}
 .tr6812 .ranks16 span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 .tr6812 .ranks16 span:last-child,.tr6812 .ranks16>div:first-child{color:#ffe39d}
 .tr6812 .mode16{display:flex;align-items:center;justify-content:space-between;font-size:18px;color:#95eeff}
 .tr6812 .mode16 button{min-width:48px;font-size:22px;padding:0}
 .tr6812:has(.champ16){z-index:121}
 .tr6812 .champ16{position:absolute;inset:0;background:linear-gradient(#00163ed9,transparent 33%,transparent 61%,#031831d9);display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:calc(env(safe-area-inset-top) + 3svh) 10px calc(env(safe-area-inset-bottom) + 3svh);pointer-events:auto}
 .tr6812 .score16{filter:drop-shadow(0 3px 8px #0614389c)}
 .tr6812 .score16 small{letter-spacing:.2em;color:#b8fbff}
 .tr6812 .score16 h2{font-size:clamp(28px,min(10vw,6.5svh),68px);text-shadow:0 .06em #1450a5;margin:3px 0;color:white}
 .tr6812 .score16 strong{display:block;line-height:1;font:italic 1000 clamp(40px,min(15vw,10svh),102px)/1 system-ui;color:#ffdf68;text-shadow:0 .05em #904319,0 4px 14px #031839;letter-spacing:-.045em;font-variant-numeric:tabular-nums}
 .tr6812 .won16{display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap;background:#062043ed;border:1px solid #8cdfff91;box-shadow:0 8px 34px #081d4b66;border-radius:21px;padding:11px 15px;max-width:98%;box-sizing:border-box}
 .tr6812 .won16 strong{color:#ffdd84;font-size:21px;padding:0 12px}
 .tr6812 .prizes16>div{display:flex;align-items:center;justify-content:center;gap:12px}
 .tr6812 .prizes16 figure{display:flex;align-items:center;gap:4px;margin:0;font-size:12px}
 .tr6812 .prizes16 img{width:clamp(46px,9svh,87px);height:auto;aspect-ratio:1;filter:drop-shadow(0 0 10px #289fff88)}
 .tr6812 .won16 button:focus{outline:3px solid #95f4ff;outline-offset:2px}
 .tr6812 .won16 button.hot{flex:auto}
 .tr6812 .won16 b{letter-spacing:.09em}
 .tr6812 .ride{top:12%}
 @media(max-width:740px){.tr6812 .won16{gap:6px;width:min(96%,414px);padding:9px}.tr6812 .won16 button{padding:8px 10px;font-size:13px}.tr6812 .prizes16{width:100%}.tr6812 .row{gap:5px;flex-wrap:wrap}.tr6812 .row button{font-size:12px;padding-inline:7px}.tr6812 .row button.hot{flex:1 1 128px}.tr6812 .row .times{order:3;flex-basis:100%}}
 @media(max-height:600px){.tr6812 .won16{padding:6px 9px}.tr6812 .prizes16 img{width:40px}}
 `;
 el.className='tr6812';el.hidden=true;root.append(style,el);
 signal.addEventListener('abort',()=>{el.remove();style.remove()},{once:true});
 return el
}
function spray(scene){
 const group=new T.Group(),geometry=new T.SphereGeometry(1,5,4),foam=new T.MeshBasicMaterial({color:0xe8ffff});
 for(let i=0;i<44;i++)group.add(new T.Mesh(geometry,foam));
 group.visible=false;scene.add(group);
 let t=2;
 return {at(x,z){group.position.set(x,WATER,z);group.visible=true;t=0},
  tick(dt){
   if(!group.visible)return;t+=dt;
   if(t>1.1){group.visible=false;return}
   group.children.forEach((m,i)=>{
    const s=i*2.4,d=(.7+i%7*.32)*t+.16,h=t*(2.3+i%10*.57-8.3*t);
    m.visible=h>-.04;m.position.set(d*Math.sin(s),h,d*Math.cos(s));
    const k=.04+.065*(1-t);m.scale.set(k,k*(1+Math.abs(h)*.85),k)
   })
  }}
}
export function tidalRush(o){
 const {root,signal,scene,player,m,others,send,ready,notice,relocate,lock}=o;
 const art=tidalArt(scene,signal),sound=o.audio?.tidal||standby,el=panel(root,signal),splashes=spray(scene);
 const remote=new Map(),restoreList=[],marker=new T.Group();
 const plate=new T.Mesh(new T.CircleGeometry(.31,24),new T.MeshBasicMaterial({color:0xffdd49,side:T.DoubleSide}));
 const inset=new T.Mesh(new T.CircleGeometry(.19,24),new T.MeshBasicMaterial({color:0xff7a16,side:T.DoubleSide}));
 plate.rotation.x=inset.rotation.x=-Math.PI/2;inset.position.y=.012;marker.add(plate,inset);
 marker.visible=false;scene.add(marker);
 let state='',r,id='',tier=0,seed=0,tick=0,start=0,limit=0,batch=[],pressed=false;
 let steer=0,tilt=0,lastTurn=0,renderRunner=null;
 // A race owns its zoom, independent of the boardwalk and its shop framing.
 // Remember the choice for retries, even after a splash or changing tier.
 const wide={start:6.6,near:3,far:12},narrow={start:8.1,near:3.7,far:13.5};
 let zoomGoal=1,zoomScale=1,lens=wide;
 const zoomBounds=value=>clamp(value,lens.near/lens.start,lens.far/lens.start);
 const canZoom=()=>state==='ladder'||state==='run';
 function zoom(amount){
  if(!r)return false;
  if(canZoom()&&Number.isFinite(amount))zoomGoal=zoomBounds(zoomGoal*Math.exp(amount));
  return true
 }
 const preview={},previewEvents=[],previewTarget={},slope={};
 let heading=0,face=0,height=0,expire=0,near=false,lastWarm=0,airAge=0,fallAge=0;
 let boardAt39=0,ascent=0,climb=0,fallCarry=0;
 const board=records(scene,signal,o.onFault),ladder={mix:0,step:0};
 let show=null,rankTier=0,hints='',toCloset=false,veil=null;
 signal.addEventListener('abort',()=>{show?.dispose();veil?.remove()},{once:true});
 function bindings(){
  const pad=globalThis.BWPad,active=pad?.active?.();
  const key=pad?.hint?.('interact','E',active)??'E';
  const ok=active?pad.prompt(0,active):'',cancel=active?pad.prompt(1,active):'';
  const quit=pad?.hint?.('back','Q',active)??'Q',jump=active?pad.hint('jump','Space',active):'';
  const stamp=key+'/'+ok+'/'+cancel+'/'+quit+'/'+jump;
  if(hints===stamp)return;
  hints=stamp;
  const target=el.querySelector('.key');
  if(target)target.textContent=key;
  const move=el.querySelector('.jump16');if(move)move.textContent=jump?' · '+jump+' Jump':'';
  for(const b of el.querySelectorAll('button[data-do]')){
   const k=b.dataset.do;
   if(k==='ask'||k==='trial'||k==='change'||k.startsWith('rush')||/^[0-3]$/.test(k))continue;
   b.dataset.hint=k==='quit'?quit:k==='close'?(state==='won'&&!el.querySelector('[data-do=closet]')?ok:cancel):k==='times'||k==='prev'||k==='next'?(active?k==='prev'?'◀':'▶':''):ok
  }
 }
 function endScene(closet){
  if(state!=='won')return;
  toCloset=closet;state='fade';expire=performance.now()+470;
  veil=document.createElement('div');veil.style.cssText='position:absolute;inset:0;z-index:200;background:#031936;pointer-events:auto';
  root.append(veil);veil.animate?.([{opacity:0},{opacity:1}],{duration:455,fill:'forwards'})
 }
 function times(){
  set('ranks','<section role="dialog" aria-label="All-time fastest times"><b>TYDAL RUSH · ALL TIME</b><h2>Fastest Times</h2><div class="mode16"><button aria-label="Previous difficulty" data-do="prev">‹</button>'+modes[rankTier]+'<button aria-label="Next difficulty" data-do="next">›</button></div><div class="ranks16" aria-live="polite"></div><button data-do="close">Back</button></section>',true);
  board.fill(el,rankTier);
  board.load()?.then(()=>{if(state==='ranks')board.fill(el,rankTier)})
 }
 const lastRaceLens=new T.Group();
 const steps={...GATE},origin={...GATE};
 const busy=()=>!!state;
 const valid=()=>Math.abs(m.x-GATE.x)<3.18&&Math.abs(m.z-GATE.z)<1.61&&Math.abs(m.y)<.52&&ready();
 function set(s,html='',dialog=false){
  if(s==='run'||state==='run')o.rushInput?.(s==='run');
  renderRunner=null;
  state=s;delete el.dataset.frame;el.className='tr6812'+(dialog?' dialog':'');el.innerHTML=html;el.hidden=!html;
  hints='';if(html)bindings();
  if(dialog||s==='submerged'||s==='won'){if(document.pointerLockElement)document.exitPointerLock?.()}
 }
 function clear(){
  sound.run(false);marker.visible=false;delete player.model?.group?.userData.tidalDoll;
  show?.dispose();show=null;veil?.remove();veil=null;
  delete player.model?.group?.userData.rushPose6816;
  r=null;id=retry721='';near=false;expire=0;pressed=false;batch=[];
  set('');lock(false)
 }
 function reset(){remote.clear();art.stop();if(state)clear()}
 function back(message){
  const entered=!!r;
  clear();
  if(entered)relocate({...GATE,yaw:Math.PI/2});
  if(message)notice(message)
 }
 // Only the room can approve or settle a run. An input creates one
 // immutable request; later presses acknowledge the pending start.
 let entry38='rush_win',sponsored46=false,retry721='',balance721=null,presses721=0;
 const modes38=['trial','rush','rush_win'];
 const trial46=()=>sponsored46&&tier===0;
 const available38=()=>Number(globalThis.BWPass38?.value?.()?.available)||0;
 const fares714=FEES.slice(),cancelled714=new Set();
 function cancelEntry714(run){
  if(!run)return;
  cancelled714.add(run);
  if(cancelled714.size>8)cancelled714.delete(cancelled714.values().next().value);
  send({t:'tidal6812',op:'quit',id:run})
 }
 function balanceText721(){
  const n=balance721??(typeof BWK!=='undefined'?BWK._?.S?.coast?.tickets:null);
  return 'Balance · '+(Number.isSafeInteger(n)?n.toLocaleString():'—')+' Tickets'
 }
 function payment721(){
  return '<div class="row fare38"><button data-do="trial">Quest trial</button><button data-do="rush">Day Pass</button><button data-do="rush_win">Tickets</button></div>'
 }
 function fee31(message=''){
  const price=fares714[tier],pass=entry38==='rush',trial=entry38==='trial';
  const methods=el.querySelector('.fare38');
  methods.hidden=!trial46()&&!pass&&available38()<=0;
  for(const k of modes38){
   const b=methods.querySelector('[data-do='+k+']');
   b.hidden=k==='trial'?!trial46():k==='rush'&&!pass&&available38()<=0;
   b.classList.toggle('picked',entry38===k);b.setAttribute('aria-pressed',String(entry38===k))
  }
  const pay=el.querySelector('.hot'),again=state==='submerged';
  const amount=price+(pass?' Pass credits':' Tickets');
  pay.textContent=again?'Try Again · '+(trial?'Free trial':amount):trial?'Start quest trial':(pass?'Use ':'Pay ')+amount;
  el.querySelectorAll('.tier').forEach((b,i)=>{
   b.children[1].textContent=fares714[i];
   b.lastElementChild.textContent=pass||trial&&i===tier?'—':String(REWARDS[i])
  });
  el.querySelector('.daily31').textContent=balanceText721()+(pass?' · '+available38()+' Pass credits':'');
  const status=el.querySelector('.signal721');
  status.textContent=message||(pass?'Day Pass runs count for times only.':trial?'Free trial. Finish for 300 Tickets and a Collectible Vault.':'')
 }
 const status721='<p class="daily31"></p><p class="signal721" role="status"></p>';
 function choose(message){
  const title='Choose TYDAL RUSH difficulty';
  set('select','<section role="dialog" aria-label="'+title+'"><h2 class="title">TYDAL RUSH</h2><p>Follow the gold targets. Stay dry.</p>'+
   '<div class="columns"><span>Difficulty</span><span>Entry</span><span>Timer</span><span>Ticket prize</span></div>'+
   modes.map((mode,i)=>'<button class="tier '+(tier===i?'picked':'')+'" aria-pressed="'+(tier===i)+'" data-do="'+i+'"><span>'+mode+'</span><span>'+FEES[i]+'</span><em>'+clock(LIMITS[i])+'</em><span>'+REWARDS[i]+'</span></button>').join('')+
   '<p class="reward"><strong>Extreme</strong> · Tydal Sovereign Crown &amp; Cape</p>'+payment721()+status721+
   '<div class="row"><button data-do="close">Back</button><button class="times" data-do="times">Fastest Times</button><button class="hot" data-do="buy">Enter</button></div></section>',true);
  fee31(message);
  el.querySelector('[data-do=buy]').focus({preventScroll:true})
 }
 // Canvas focus can move on pointer unlock. Store the actual action independently.
 const choices726=['retry','change','close'];
 let choice726=0;
 function select726(i,focus=true){
  choice726=(i+choices726.length)%choices726.length;
  for(const [n,key] of choices726.entries()){
   const button=el.querySelector('[data-do='+key+']');
   button.classList.toggle('rushChoice726',n===choice726);
   if(n===choice726&&focus&&document.activeElement!==button)button.focus({preventScroll:true})
  }
 }
 el.addEventListener('focusin',e=>{
  if(state!=='submerged')return;
  const n=choices726.indexOf(e.target.dataset.do);
  if(n>=0&&n!==choice726)select726(n,false)
 },{signal});
 function retryPanel721(message){
  lock(true);expire=0;pressed=false;
  set('submerged','<section class="lost" role="dialog" aria-label="Try again"><b>TYDAL RUSH · '+modes[tier]+'</b>'+
   status721+'<button class="hot" data-do="retry"></button>'+payment721()+
   '<div class="retryOptions721"><button data-do="change">Change Difficulty</button><button data-do="close">Leave</button></div></section>',true);
  fee31(message);
  select726(0)
 }
 function ask(){
  if(busy()||!valid())return false;
  if(globalThis.BWActivities?.deny('tidal',notice))return true;
  fares714.splice(0,fares714.length,...FEES);
  sponsored46=!!globalThis.BWAdventure46?.trial(2);
  if(sponsored46)tier=0;
  entry38=trial46()?'trial':available38()>=fares714[tier]?'rush':'rush_win';
  retry721='';balance721=null;
  lock(true);sound.warm();choose();return true
 }
 function pending721(){
  el.querySelector('[role=status]').textContent='Start registered · '+(++presses721)+' presses. Only one entry requested.'
 }
 function start721(){
  if(globalThis.BWActivities?.deny('tidal',notice))return back();
  const method=entry38==='rush'?'pass':entry38==='trial'?'trial':'tickets';
  id=crypto.randomUUID();
  const packet={t:'tidal6812',op:'start',v:721,id,tier,course:7210,fee:fares714[tier],method};
  if(retry721)packet.retry=retry721;
  expire=performance.now()+16500;presses721=1;
  set('pending','<section><b>TYDAL RUSH · '+modes[tier]+'</b><p role="status">Start registered · Starting your run…</p></section>',true);
  if(!send(packet))back('Reconnect before entering TYDAL RUSH.')
 }
 function action(k){
  if(state==='pending')return pending721();
  if(k==='ask')return ask();
  if(state==='ranks'){
   if(k==='close')return choose();
   rankTier=(rankTier+(k==='prev'?3:1))%4;return times()
  }
  if(state==='won')return endScene(k==='closet'&&!!el.querySelector('[data-do=closet]'));
  if(state==='submerged'||state==='select'){
   if(k==='close')return back();
   if(modes38.includes(k)){entry38=k;fee31();if(state==='submerged')select726(0);return}
   if(state==='submerged'){
    if(k==='retry')return start721();
    if(k==='change'){
     r=null;id=retry721='';delete player.model?.group?.userData.tidalDoll;
     return choose()
    }
    return
   }
   if(k==='times'){rankTier=tier;return times()}
   if(/^[0-3]$/.test(k)){
    tier=+k;
    if(trial46())entry38='trial';
    else if(entry38==='trial')entry38=available38()>=fares714[tier]?'rush':'rush_win';
    return choose()
   }
   if(k==='buy')return start721()
  }else if(state==='run'&&k==='quit'){
   send({t:'tidal6812',op:'quit',id});back('Run ended. Choose a new entry to race again.')
  }
 }
 el.addEventListener('click',guard(e=>{
  const b=e.target.closest('button');
  if(b||state==='pending'){e.preventDefault();e.stopPropagation();action(b?.dataset.do)}
 }),{signal});
 function nav(code){
  if(state==='pending')return code==='go'?pending721():undefined;
  if(state==='ranks'){
   if(code==='up'||code==='down'){
    el.querySelector('section')?.scrollBy({top:code==='up'?-128:128,behavior:'smooth'});return
   }
   return action(code==='go'||code==='exit'?'close':code==='left'?'prev':'next')
  }
  const focused=el.contains(document.activeElement)&&document.activeElement?.dataset?.do;
  if(state==='submerged'){
   if(code==='exit')return action('close');
   if(code==='go')return action(choices726[choice726]);
   if(code==='left'||code==='up')return select726(choice726-1);
   if(code==='right'||code==='down')return select726(choice726+1);
   return
  }
  if(state==='select'&&(code==='left'||code==='right')){
   const options=['buy',...methods721(),'times','close'];
   const next=options[(Math.max(0,options.indexOf(focused))+(code==='left'?-1:1)+options.length)%options.length];
   if(modes38.includes(next))action(next);
   el.querySelector('[data-do='+next+']').focus();return
  }
  if(state==='won'){
   const prize=el.querySelector('[data-do=closet]'),close=el.querySelector('[data-do=close]');
   if(code==='exit')return action('close');
   if(code==='go')return action(prize&&document.activeElement!==close?'closet':'close');
   return (prize&&document.activeElement!==close?close:prize||close).focus()
  }
  if(state==='select'){
   if(code==='up'||code==='down')return action(String((tier+(code==='up'?3:1))%4));
   if(code==='go')return action(focused==='times'||focused==='close'?focused:'buy');
   if(code==='exit')action('close')
  }else if(state==='run'&&code==='exit')action('quit')
 }
 function methods721(){
  if(el.querySelector('.fare38').hidden)return [];
  return modes38.filter(k=>!el.querySelector('[data-do='+k+']').hidden)
 }
 const held721=new Set();
 window.addEventListener('keyup',e=>held721.delete(e.code),{signal,capture:true});
 window.addEventListener('blur',()=>held721.clear(),{signal});
 window.addEventListener('keydown',guard(e=>{
  if(!state||e.ctrlKey||e.metaKey||e.altKey||e.target.closest?.('.bw-pan,dialog,input,textarea,[contenteditable=true]'))return;
  const extra=['KeyA','KeyX'].includes(e.code);
  if(extra&&!['select','submerged','pending'].includes(state))return;
  const key=({ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',Enter:'go',NumpadEnter:'go',KeyA:'go',KeyX:'go',KeyR:'go',KeyQ:'exit'})[e.code];
  if(!key||state==='run'&&key!=='exit'||e.code==='KeyR'&&state!=='submerged')return;
  e.preventDefault();e.stopImmediatePropagation();
  if(e.repeat||held721.has(e.code))return;
  held721.add(e.code);
  const k=e.target.closest?.('.tr6812 button')?.dataset.do;
  if(key==='go'&&k){
   if(modes38.includes(k)&&entry38!==k||state==='select'&&/^[0-3]$/.test(k)&&tier!==+k)return action(k);
   if(state==='ranks'||state==='won')return action(k)
  }
  nav(key)
 }),{signal,capture:true});
 function receive(msg){
  const {op}=msg;
  if(op==='look'){
   const a=remote.get(msg.who)||{...msg};
   if(msg.air&&(!a.goal?.air||msg.vy>0&&a.goal.vy<=0))a.takeoff=performance.now();
   a.goal=msg;a.until=performance.now()+1100;remote.set(msg.who,a);return
  }
  if(op==='leave'){remote.delete(msg.who);return}
  if(op==='paid31'){
   if(Number.isSafeInteger(msg.tickets))balance721=msg.tickets;
   return notice(String(msg.message||'Your TYDAL RUSH win is in.'))
  }
  if(cancelled714.has(msg.id)){
   if(op==='start')send({t:'tidal6812',op:'quit',id:msg.id});
   if(op==='start'||op==='error'||op==='timeout')cancelled714.delete(msg.id);
   return
  }
  if(!id||msg.id!==id)return;
  if(Number.isSafeInteger(msg.tickets))balance721=msg.tickets;
  if(op==='error'&&state==='pending'){
   expire=0;id='';
   let message=String(msg.message||'Could not start the run. Please try again.');
   if(Number.isSafeInteger(msg.fee)&&msg.fee>0&&msg.fee!==fares714[tier]){
    fares714[tier]=msg.fee;
    message='Entry price updated. Check the new price before paying.'
   }
   return retry721?retryPanel721(message):choose(message)
  }
  if(op==='error'||op==='timeout')return back(msg.message||'Time’s up. Choose a difficulty to try again.');
  if(op==='out'){
   if(state==='run'&&!r?.wet&&!r?.hit)lost();
   return
  }
  if(op==='start'&&state==='pending'){
   if(msg.tier!==tier||msg.fee!==fares714[tier]||msg.limit!==LIMITS[tier]||
      !Number.isFinite(msg.ascent)||(retry721?msg.ascent!==0:msg.ascent<=0)||!Number.isSafeInteger(msg.seed)){
    send({t:'tidal6812',op:'quit',id});return back('Course updated. Refresh before entering TYDAL RUSH.')
   }
   r=createRunner(tier);seed=msg.seed;limit=LIMITS[tier];
   ascent=msg.ascent;start=performance.now()+ascent;
   tick=0;batch=[];expire=0;airAge=0;fallCarry=0;pressed=false;
   if(entry38==='rush'){
    const failed=error=>{if(!signal.aborted)safely(()=>o.onFault?.('rush',error,'pass'))};
    try{Promise.resolve(window.BWPass38?.refresh?.()).catch(failed)}catch(error){failed(error)}
   }
   steer=tilt=lastTurn=0;heading=face=Math.PI/2;climb=0;
   if(retry721){
    retry721='';ladder.mix=0;climb=1;heading=face=START.yaw;height=r.y;
    delete player.model?.group?.userData.tidalDoll;
    return beginRun721()
   }
   Object.assign(origin,{x:m.x,y:m.y,z:m.z});Object.assign(steps,origin);
   set('ladder','<aside class="ride"><div><small>'+modes[tier]+'</small>Climbing to the start</div><strong>'+clock(limit)+'</strong></aside>');
   return
  }
  if(op==='win'&&state==='check'){
   const now=performance.now();
   sound.event('finish');expire=now+(msg.regalia?14500:9500);
   show=ceremony(scene,player,now);board.load(true);
   set('won',awardView(tier,tick,msg.reward,!!msg.regalia));
   if(msg.capped||msg.noPrize||entry38==='rush'){
    const n=document.createElement('p');n.className='cap721';n.setAttribute('role','status');
    n.textContent=entry38==='rush'?'Day Pass · Time saved. Day Pass runs pay no Tickets.':
     msg.capped?'Daily Ticket limit reached. Your finish time still counts.':
     'The full prize would exceed today’s Ticket limit. No Tickets awarded. Your time was saved.';
    el.querySelector('.won16').prepend(n)
   }
   if(msg.returned38)notice('Your daily limit changed. Entry refunded.');
   if(globalThis.BWPad?.active?.())el.querySelector('button')?.focus()
  }
 }
 function draw(){
  const left=Math.ceil(limit-tick/HZ),i=Math.min(STAGES.length,r.stage);
  if(el.dataset.frame===i+'-'+left)return;
  el.dataset.frame=i+'-'+left;
  el.querySelector('small').textContent=modes[tier]+' · '+Math.min(i+1,STAGES.length)+' / '+STAGES.length;
  el.querySelector('span').textContent=STAGES[i]?.name||'Reach the checks';
  const timer=el.querySelector('strong');timer.textContent=clock(left);if(left<=10)timer.style.color='#ff776d'
 }
 function flush(){
  if(!batch.length)return;
  const data=batch;batch=[];
  if(!send({t:'tidal6812',op:'steps',id,from:tick-data.length/3,data}))back('Connection lost during the run.')
 }
 function offerRetry721(){
  // The terminal steps must be ahead of any retry on the room socket.
  flush();if(!r)return;
  retry721=id;
  retryPanel721()
 }
 function lost(){
  r.x=clamp(r.x,99.1,176.9);r.z=clamp(r.z,5.1,54.9);
  r.wet=true;r.grounded=false;
  splashes.at(r.x,r.z);sound.event('splash');sound.run(false);
  r.vy=clamp(r.vy,-9,-5);r.vx*=.18;r.vz*=.18;
  r.doll??=impactDoll({vx:r.vx+1,vz:r.vz+.6},face);r.doll.wet=true;
  fallAge=0;
  if(state!=='submerged')offerRetry721()
 }
 function run(now,x,z,jump){
  pressed||=!!jump;
  const exact=(now-start)*HZ/1000,next=Math.floor(exact);
  if(next>=limit*HZ||next-tick>HZ*1.3){
   send({t:'tidal6812',op:'quit',id});
   return back(next>=limit*HZ?'Time’s up. Choose a difficulty to try again.':'Run interrupted. Return to the gate.')
  }
  // A 30/60 Hz paint advances several 120 Hz steps. A press sampled
  // on the landing frame must not be spent on an earlier airborne step.
  // Forecast only inside this paint, with no persistent jump queue.
  let jumpTick=tick+1;
  if(pressed&&!r.grounded&&r.coyote<=0&&jumpTick<next&&next-tick<=Math.ceil(HZ/24)){
   let yaw=heading;
   Object.assign(preview,r,{target:previewTarget,events:previewEvents});
   for(;jumpTick<next;jumpTick++){
    const c=Math.cos(yaw+steer),s=Math.sin(yaw+steer);
    stepRunner(preview,{x:axis721(c*x-s*z)/10000,z:axis721(s*x+c*z)/10000,jump:false},dtStep,(seed+jumpTick*r.rate)/HZ);
    if(preview.grounded||preview.hit||preview.wet||preview.finished||preview.events.includes('spring')||preview.events.includes('bounce'))break;
    yaw+=angle(courseYaw(preview),yaw)*turnGain
   }
  }
  while(tick<next&&state==='run'){
   const c=Math.cos(heading+steer),s=Math.sin(heading+steer);
   const ax=axis721(c*x-s*z),az=axis721(s*x+c*z);
   const launch=pressed&&tick+1===jumpTick;
   batch.push(ax,az,+launch);
   stepRunner(r,{x:ax/10000,z:az/10000,jump:launch},dtStep,(seed+(++tick)*r.rate)/HZ);
   if(launch)pressed=false;
   heading+=angle(courseYaw(r),heading)*turnGain;
   if(!r.hit)face+=angle(ax||az?Math.atan2(ax,-az):r.yaw,face)*faceGain;
   // Reopen the cloth on each rebound, even with no grounded frame between balls.
   if(r.events.includes('bounce')||r.events.includes('spring')||r.events.includes('jump'))airAge=0;
   airAge=r.grounded?0:airAge+dtStep;
   for(const event of r.events)if(event!=='finish'&&event!=='splash')sound.event(event);
   if(r.hit||r.wet||r.finished||batch.length>=54)flush();
   if(!r)return;
   if(r.hit){
    r.doll=impactDoll(r.hit,face);r.grounded=false;fallAge=0;fallCarry=0;
    sound.run(false);offerRetry721()
   }else if(r.wet)lost();
   else if(r.finished){
    r.vx=r.vy=r.vz=0;r.grounded=true;
    sound.run(false);lock(true);expire=now+15500;
    set('check','<aside>Confirming finish…</aside>')
   }
  }
  if(state==='run'){
   // Show the current partial step at high refresh, without scoring it,
   // sending speculative input or firing effects twice.
   renderRunner=null;
   const fraction=exact-tick;
   if(fraction>.001){
    const c=Math.cos(heading+steer),s=Math.sin(heading+steer);
    Object.assign(preview,r,{target:previewTarget,events:previewEvents});
    stepRunner(preview,{x:axis721(c*x-s*z)/10000,z:axis721(s*x+c*z)/10000,jump:pressed},fraction/HZ,(seed+exact*r.rate)/HZ);
    if(!preview.hit&&!preview.wet&&!preview.finished)renderRunner=preview
   }
   draw()
  }
 }
 function enterSteps(now){
  const u=clamp(1-(start-now)/ascent,0,1);
  const segment=(a,b)=>clamp((u-a)/(b-a),0,1);
  const approach=smooth(segment(0,.14)),h=segment(.11,.72);
  // Constant climb speed between short acceleration and braking ramps.
  const lift=(h<.1?5*h*h:h>.9?.9-5*(1-h)**2:h-.05)/.9;
  const exit=smooth(segment(.702,.8)),jog=smooth(segment(.765,1));
  climb=u;
  steps.x=origin.x+(102.425-origin.x)*approach+.96*exit+(START.x-103.385)*jog;
  steps.y=GATE.y+(START.y-GATE.y)*lift+.09*Math.sin(exit*Math.PI);
  steps.z=origin.z+(START.z-origin.z)*approach;
  ladder.mix=smooth(segment(.07,.16))*(1-smooth(segment(.69,.78)));
  ladder.step=8*lift;
  height=steps.y;
  heading=face=Math.PI*.5*(1-smooth(segment(.69,1)));
  if(now<start)return;
  beginRun721()
 }
 function beginRun721(){
  lock(false);
  set('run','<aside><div><small></small><span></span></div><strong></strong><em class="jump16"></em><button data-do="quit">Quit</button></aside>');
  sound.run(true);draw()
 }
 function fallStep(dt){
  if(!r.wet){
   fallAge+=dt;
   stepFall27(r,dt,(seed+(tick+fallAge*HZ)*r.rate)/HZ);
   r.doll.floor27=r.grounded;
   if(r.y<=WATER){r.doll.floor27=false;lost()}
  }else{
   fallAge+=dt;
   r.vy+=(-r.vy*7+(WATER-2.65-r.y)*15)*dt;
   r.y+=r.vy*dt;r.x=clamp(r.x+r.vx*dt,99.1,176.9);r.z=clamp(r.z+r.vz*dt,5.1,54.9);
   r.vx*=Math.exp(-4*dt);r.vz*=Math.exp(-4*dt);
  }
 }
 function update(dt,x,z,jump,dx=0,dy=0){
  const now=performance.now();
  if(state==='run'){
   if(dx||dy){steer=angle(steer+dx,0);tilt=clamp(tilt+dy,-.58,.68);lastTurn=now}
   else if(now-lastTurn>950){const ease=Math.exp(-3.8*dt);steer*=ease;tilt*=ease}
  }
  const dist=Math.hypot(m.x-GATE.x,m.z-GATE.z);
  // Keep the sign readable without a per-frame leaderboard poll on the pier.
  if(dist<100&&!r&&now>=boardAt39){boardAt39=now+60000;board.load()}
  if(!el.hidden&&state!=='fade')bindings();
  if(show){
   show.tick(now);face+=angle(-Math.PI/2,face)*(1-Math.exp(-dt*6))
  }
  if(dist<20&&now>=lastWarm){sound.warm();lastWarm=now+20000}
  if(!state){
   const on=valid();
   if(on!==near){near=on;set('',near?'<button class="go" data-do="ask"><span class="key"></span> Enter Tydal Rush</button>':'')}
  }else if(expire&&now>=expire){
   if(state==='pending'){
    // A late approval is cancelled under the same request. The room
    // resolves an unused paid entry exactly once.
    cancelEntry714(id);
    back('Your run didn’t start. Checking the entry with the server.')
   }else if(state==='won')endScene(false);
   else if(state==='fade'){
    const curtain=veil;veil=null;
    back();
    const fade=curtain.animate?.([{opacity:1},{opacity:0}],{duration:480,fill:'forwards'});
    if(fade)fade.onfinish=()=>curtain.remove();else curtain.remove();
    if(toCloset)globalThis.bwRushCloset6816?.()
   }else back('Could not confirm the run. Check your ticket balance.')
  }else if(state==='ladder'){
   enterSteps(now);
   if(state==='run')run(now,x,z,jump)
  }else if(state==='run')run(now,x,z,jump);
  else if(state==='submerged'){
   fallCarry+=Math.min(.10,dt);
   while(fallCarry>=dtStep){fallStep(dtStep);fallCarry-=dtStep}
  }
  marker.visible=state==='run';
  if(marker.visible){
   marker.position.set(r.target.x,r.target.y+.067,r.target.z);
   marker.rotation.set(-Math.atan(r.target.sz||0),0,Math.atan((r.target.sx||0)/Math.hypot(1,r.target.sz||0)),'YXZ')
  }
  splashes.tick(dt);
  if(r)sound.frame(r);
  // Expire missing runners before deciding whether the course needs a frame.
  for(const [who,a] of remote){
   if(a.until<now){remote.delete(who);continue}
   const f=1-Math.exp(-16*dt);
   for(const k of ['x','y','z'])a[k]+=(a.goal[k]-a[k])*f;
   a.yaw+=angle(a.goal.yaw,a.yaw)*f
  }
  // Only an accepted start or server-replayed runner poses operate the ride.
  // The previous pose stays visible when idle. Never accumulate simulated time.
  const local=r&&(state==='ladder'||state==='run');
  const spectators=remote.size>0&&dist<185;
  if(!local&&!spectators){art.stop();return}
  const t=(Number.isFinite(window.bwClock518)?window.bwClock518+now:Date.now())/1000;
  const phase=!local?t:state==='ladder'?seed/HZ+(now-start)/1000:
   (seed+(!renderRunner?tick:(now-start)*HZ/1000)*r.rate)/HZ;
  art.tick(phase,t,local?r.rate:1)
 }
 function pre(a){
  const local=a===player,j=local?renderRunner||r:remote.get(a.id);
  if(a.model?.group){
   if(j?.doll)a.model.group.userData.tidalDoll=j.doll;
   else delete a.model.group.userData.tidalDoll
  }
  if(local&&a.model?.group){
   const data=a.model.group.userData;
   if(state==='ladder'&&ladder.mix)data.rushPose6816=ladder;
   else if(show)data.rushPose6816=show.pose;
   else delete data.rushPose6816
  }
  if(!j)return;
  if(local&&state==='ladder')return {walk:Math.min(5,climb*48,(1-climb)*48)*(1-ladder.mix),air:{flying:false,v:0,age:0,lift:0,land:0}};
  const air=local?!j.grounded:j.goal.air;
  const vy=local?j.vy:(j.goal.vy||0);
  const age=local?airAge:Math.max(0,(performance.now()-j.takeoff)/1000)||0;
  // Animation only. Neither equipment nor the pose reaches stepRunner.
  const flare=air&&!j.hit&&!j.wet&&!j.goal?.hit&&!j.goal?.wet?
   clamp(age/.12,0,1)*(.70+.30*clamp((vy+5)/9,0,1)):0;
  let tidalGround27;
  if(!air&&!j.doll){
   const a=Math.PI-face,c=Math.cos(a),s=Math.sin(a);
   const k=local&&PADS[j.support]?padPose(PADS[j.support],(seed+(j===r?tick:(performance.now()-start)*HZ/1000)*j.rate)/HZ,slope,j.rate):null;
   tidalGround27={x:k?k.sx*c-k.sz*s:0,z:k?k.sx*s+k.sz*c:0,lift:.025}
  }
  const pace=local?Math.hypot(j.vx,j.vz):j.goal.speed;
  const state14={flying:air,v:vy,age,lift:air?.44:0,land:0,tidalFlare:flare,tidalGround27};
  if(a.model?.group?.userData.avatar70)leapClock(a,state14,pace,16.6);
  return {walk:air?0:pace,air:state14}
 }
 function move(a,j,yaw){
  if(!a)return;
  const p=a.pivot;
  restoreList.push([a,p.position.clone(),p.quaternion.clone(),p.visible,a.spot.visible]);
  p.position.set(j.x,j.y,j.z);p.rotation.set(0,Math.PI-yaw,0);
  p.visible=true;a.spot.visible=false
 }
 function place(cam,dt){
  for(const [who,a] of remote)move(others.get(who),a,a.yaw);
  if(!r)return false;
  const climbing=state==='ladder',body=climbing?steps:renderRunner||r;
  move(player,body,face);
  if(show){show.draw(cam,r,performance.now(),lastRaceLens);return true}
  const s=Math.sin(heading+steer),c=Math.cos(heading+steer);
  const lost=r.hit||r.wet;
  height+=(body.y-height)*(1-Math.exp(-dt*(lost?9:5.4)));
  const view=cam.aspect<.85?narrow:wide;
  if(view!==lens){lens=view;zoomGoal=zoomBounds(zoomGoal);zoomScale=zoomBounds(zoomScale)}
  zoomScale+=(zoomGoal-zoomScale)*(1-Math.exp(-19*dt));
  const back=lens.start*zoomScale;
  // Lift the eye with the boom so the next obstacle stays in view.
  const eye=1.27+back*.44;
  const onLadder=climbing?1-smooth(clamp((climb-.66)/.34,0,1)):0;
  // Keep the lens below the marquee until it clears the back edge,
  // then ease out to race distance as we turn on the top landing.
  const offset=back+(3.23-back)*onLadder;
  cam.position.set(body.x-s*offset,height+eye+(2.78-eye)*onLadder,body.z+c*offset);
  cam.lookAt(body.x+s*1.33,height+.52+onLadder*.93-tilt*(back+1.33)*.73,body.z-c*1.33);cam.updateMatrixWorld();
  lastRaceLens.position.copy(cam.position);lastRaceLens.quaternion.copy(cam.quaternion);
  return true
 }
 function restore(){
  for(const [a,pos,q,visible,shadow] of restoreList){
   a.pivot.position.copy(pos);a.pivot.quaternion.copy(q);a.pivot.visible=visible;a.spot.visible=shadow
  }
  restoreList.length=0
 }
 // Keep ride failures local. A quit uses the original run ID. Only the
 // room can settle that entry, so no client-side credit can race a win.
 function safely(fn){try{fn()}catch(e){console.warn('TYDAL RUSH cleanup',e)}}
 function interrupt(error){
  const prior=state,runId=id,entered=!!r,local=!!prior;
  safely(()=>o.onFault?.('rush',error,prior||'observer'));
  if(runId&&['pending','ladder','run'].includes(prior))
   safely(()=>prior==='pending'?cancelEntry714(runId):send({t:'tidal6812',op:'quit',id:runId}));
  if(!local){remote.clear();safely(()=>art.stop());return}
  // Release the locks even if a faulty sound, pose or ceremony cannot stop.
  safely(restore);restoreList.length=0;
  safely(()=>sound.run(false));safely(()=>art.stop());
  safely(()=>show?.dispose());safely(()=>veil?.remove());
  show=veil=r=renderRunner=null;marker.visible=false;
  remote.clear();id=retry721=state='';expire=0;near=pressed=false;batch=[];
  delete player.model?.group?.userData.tidalDoll;
  delete player.model?.group?.userData.rushPose6816;
  el.hidden=true;el.replaceChildren();safely(()=>o.rushInput?.(false));safely(()=>lock(false));
  if(entered)safely(()=>relocate({...GATE,yaw:Math.PI/2}));
  safely(()=>notice(entered?'TYDAL RUSH interrupted. Back at the gate.':'TYDAL RUSH interrupted. Please try again.'))
 }
 function guard(fn){
  return function(...args){try{return fn(...args)}catch(error){interrupt(error)}}
 }
 function pose(a){
  try{return pre(a)}catch(error){
   if(a===player)interrupt(error);
   else{remote.delete(a.id);safely(()=>o.onFault?.('rush',error,'observer'))}
  }
 }
 return {busy,ask:guard(ask),receive:guard(receive),reset:guard(reset),update:guard(update),pre:pose,place:guard(place),
  restore:guard(restore),nav:guard(nav),canZoom,zoom:guard(zoom),active:()=>state==='run',running:()=>!!r}
}
