// Ring Toss ends on the first miss or ninth throw. Other games last five throws. Account tickets are
// settled separately by onFinish, never by the local animation or score.
import {makeStage} from './fair-stage.js?v=9d365ffc';
import {swipe,shotFor,ringShot,ringContact,dropRing,arc} from './throws.js?v=8d3e1957';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const rims=[0,-.51,.44,-.37,.57],ringHeight=.684;
const stack=[[-.38,.22],[0,.22],[.38,.22],[-.19,.66],[.19,.66],[0,1.1]];
const names={rings:'Ring Toss',cans:'Can Knockdown',hoops:'Hoop Shot'};
const tiers={rings:[1,4,8],cans:[3,6,10],hoops:[2,6,8]};
const rules={rings:'First miss ends the run. Land all 9 for +15.',cans:'Aim low. Knock down 10 cans for three stars.',hoops:'Lead the moving basket. Each shot is worth 2.'};
const prizes={cans:'5 / 10 / 15',hoops:'7 / 15 / 22',rings:'10 / 20 / 30'};
// A complete sweep takes 20 s. The server repeats this calculation using
// the recorded release time, including a 180 ms wind-up and 600 ms flight.
const travelMs=780;
export const hoopX=ms=>Math.round(570*Math.sin(ms*Math.PI/10000))/1000;
// Match bw_score's integer hit planes. Convert back to metres only for drawing.
const rimX=rims.map(v=>Math.round(v*1e6));
const canXY=stack.map(row=>row.map(v=>Math.round(v*1e6)));
export function judge(id,n,{x,y,p,ms},standing,offset){
 const a=Math.round(x*1e4)*100-Math.round(offset*1000)*1000;
 const Y=Math.round(y*1e4)*100,P=Math.round(p*1e4)-5000;
 if(id==='hoops'){
  const b=-P*165;
  const centre=Number.isInteger(ms)?Math.round(hoopX(ms+travelMs)*1e6):rimX[n];
  return {x,y:1.65,z:b/1e6,u:centre/1e6+offset,points:(a-centre)**2+b*b<=142000**2?2:0}
 }
 if(id==='rings'){
  const b=Y-P*132;
  const i=clamp(Math.round(a/540000),-1,1),j=clamp(Math.round(b/550000),-1,1);
  const points=(a-540000*i)**2+(b-550000*j)**2<=106000**2?(i||j?1:3):0;
  return {x,y:ringHeight,z:b/1e6,u:i*.54+offset,v:j*.55,points}
 }
 const b=Y+P*160,fall=[];
 let up=0,hits=0;
 for(let i=0;i<standing.length;i++)if(standing[i])up|=1<<i;
 if(!up)up=63;
 canXY.forEach(([cx,cy],i)=>{
  if((up&(1<<i))&&(a-cx)**2+(b-cy)**2<=300000**2)hits|=1<<i
 });
 // Each upper can depends on both supports. Carry the collapse through
 // the entire pyramid, then count and animate only previously upright cans.
 if(hits&3)hits|=8;
 if(hits&6)hits|=16;
 if(hits&24)hits|=32;
 hits&=up;
 for(let i=0;i<canXY.length;i++)if(hits&(1<<i))fall.push(i);
 return {x,y:b/1e6,z:.171,fall,points:fall.length}
}
const css=`
:host{position:absolute;inset:0;user-select:none;-webkit-user-select:none;touch-action:none;pointer-events:auto;font:600 16px/1.3 Arial,sans-serif;color:#fff;display:block;overflow:hidden;outline:none}
*{box-sizing:border-box}
[hidden]{display:none!important}
main{position:absolute;inset:0;overflow:hidden;container-type:size;--top:max(10px,env(safe-area-inset-top,0px));--bottom:max(15px,env(safe-area-inset-bottom,0px));--panel:linear-gradient(155deg,#143c54f5,#061f36f5)}
#stage{position:absolute;inset:0;touch-action:none;cursor:crosshair;outline:none}
header,footer,#tip{position:absolute;left:50%;transform:translateX(-50%);pointer-events:none;width:min(96%,570px);display:flex;align-items:center;background:var(--panel);border-radius:20px;border:1px solid #fff3ce66;box-shadow:0 6px 20px #04223f3d}
header{top:var(--top);padding:10px 14px 10px 18px;gap:20px}
h1,h2,p{margin:0}
header div:first-child{flex:1}
small{display:block;color:#ffdd94;font:800 12px/1.4 Arial,sans-serif;letter-spacing:.1em;text-transform:uppercase}
h1,h2{font:800 clamp(17px,5cqw,28px)/1.15 Georgia,serif;letter-spacing:-.02em}
aside{display:flex;align-items:center;gap:16px}
aside div{text-align:center;font-weight:800;font-size:24px;font-variant-numeric:tabular-nums;white-space:nowrap}
aside div+div{padding-left:16px;border-left:1px solid #abc6d554}
button{border:0;color:#11283c;background:linear-gradient(170deg,#ffe39a,#ffbe44);font:800 17px/1.1 Arial,sans-serif;border-radius:13px;min-height:46px;touch-action:none;cursor:pointer;pointer-events:auto;box-shadow:0 4px 0 #cb7c21,inset 0 2px 0 #ffe6a8}
button:hover{filter:brightness(1.07)}
button:focus-visible{outline:3px solid white;outline-offset:3px}
button:active,#throw.held{transform:translateY(2px);box-shadow:0 2px 0 #b46719,inset 0 2px 0 #ffb63f}
button:disabled{filter:saturate(.5);opacity:.8}
#close{width:46px;min-width:46px;box-shadow:none;background:#062039;color:white;border:1px solid #6b97ac;display:grid;place-items:center;border-radius:50%}
#aim{position:absolute;transform:translate(-50%,-50%);border:2px solid white;box-shadow:0 0 1px 2px #112840c9,inset 0 0 1px 1px #112840c9;width:27px;height:27px;border-radius:50%;pointer-events:none;display:grid;place-items:center}
#aim:after{content:"";border-radius:50%;width:4px;height:4px;background:#ffda65;box-shadow:0 0 0 1px #162437}
.rings #stage{cursor:default}
.rings.tracking #stage,.rings.tracking #throw.held{cursor:none}
.rings #aim{border-color:#fffce8;width:clamp(22px,3.5cqh,32px);height:clamp(22px,3.5cqh,32px)}
.rings #aim:after{width:6px;height:6px;background:#ffdb52}
#tip{top:calc(var(--top) + 84px);width:max-content;max-width:94%;padding:8px 17px;font-size:clamp(14px,3.65cqw,18px);text-align:center}
#tip.good{color:#ffe27b;background:#014d45}
#note{margin-top:2px;font-size:14px;color:#c0dfeb}
#stars{display:flex;gap:6px;justify-content:center;margin:12px auto 6px}
#stars svg{width:38px;height:38px;fill:#294a67;stroke:#567a92}
#stars svg.won{fill:#ffce57;stroke:#fff1a6}
#result{font-size:16px;color:#e0ebf3}
footer{bottom:var(--bottom);flex-direction:column;padding:12px 18px 16px;gap:10px}
footer p{font-size:clamp(15px,3.7cqw,18px);text-align:center;text-wrap:balance}
#bar{display:flex;gap:8px;align-items:center;justify-content:center;width:100%}
#pay{display:grid;flex:1;color:#ffe69f;text-align:center;gap:1px;font-size:14px;line-height:1.15;font-weight:800;font-variant-numeric:tabular-nums}
#pay small{font-size:11px;color:#d1e7ef;letter-spacing:0;text-transform:none}
#throw{padding:0 12px;min-width:138px;white-space:nowrap}
.flick #throw{cursor:grab}
#skill{position:absolute;width:clamp(196px,62cqw,294px);pointer-events:none;user-select:none;display:grid;place-items:center;gap:7px;
 transform:translate(-50%,-100%);color:#fff;font-size:13px;font-weight:800;line-height:1.1;letter-spacing:.025em;
 padding:8px 13px 11px;border-radius:14px;background:linear-gradient(#133751f8,#03182cf5);border:1.5px solid #d5efffaa;
 box-shadow:0 6px 16px #0a1a3455}
#skill.ok{color:#ffe498;border-color:#ffd060}
#track{--span:8%;width:100%;border-radius:7px;border:1px solid #d7f8fc99;height:23px;
 background:linear-gradient(to right,#1f6380 0% calc(50% - var(--span)),#ffca47 calc(50% - var(--span)) calc(50% + var(--span)),#1f6380 calc(50% + var(--span)));
 position:relative;box-shadow:inset 0 2px 5px #00172e80}
.cans #track{--span:12%}
.hoops #track{--span:8.5%}
#needle{position:absolute;top:-5px;bottom:-5px;width:6px;left:0%;transform:translateX(-50%);border-radius:4px;background:white;box-shadow:0 0 0 1.5px #0d3552,0 2px 4px #031832}
#scope{display:none}
.flick #skill{width:167px;display:flex;justify-content:space-between;gap:9px;padding:7px 10px}
.flick #track{display:none}
.flick #scope{display:block;position:relative;border:1px solid #c0d8e1aa;border-radius:50%;background:radial-gradient(circle,#ffcc4c 0 43%,#144966 45%);width:48px;height:48px;flex:0 0 auto}
#pip{position:absolute;border-radius:50%;width:7px;height:7px;transform:translate(-50%,-50%);background:white;box-shadow:0 0 0 1.5px #082133,0 2px 3px #0016}
#caption{text-align:center;text-wrap:balance}
#receipt.credited{color:#83ffc4}
#over{position:absolute;inset:0;display:grid;place-items:center;background:#02132482;padding:15px}
.confetti{position:absolute;inset:0;pointer-events:none;overflow:hidden}
.confetti i{position:absolute;top:-16px;width:7px;height:14px;animation:fall 1.9s ease-in both}
@keyframes fall{to{transform:translate(var(--dx),calc(100cqh + 44px)) rotate(620deg) rotateX(540deg)}}
@media(prefers-reduced-motion:reduce){.confetti{display:none}}
article{position:relative;width:min(100%,350px);max-height:100%;overflow:auto;padding:24px 18px;text-align:center;border-radius:24px;background:linear-gradient(140deg,#123c55,#071a35);border:1px solid #90acc0;box-shadow:0 22px 44px #02152d88}
h2{font-size:30px;margin:6px 0 13px}
#receipt{display:block;padding:10px 0 14px;color:#bce9ed;font-size:16px}
#again,#back{display:block;width:100%;margin-top:8px}
#back{color:#fff;background:transparent;box-shadow:none}
#over.pad button:focus{outline:3px solid #82fff0;outline-offset:3px}
/* Keep the throwing wrist visible to the left of the instruction strip. */
@container (min-aspect-ratio:9/10){
 footer{left:67%;width:min(58%,538px);gap:7px;padding:10px 16px 14px}
 .flick footer{width:min(56%,475px)}
 footer p{font-size:clamp(15px,1.3cqw,18px)}
}
@container (max-width:490px){
 header{gap:9px;padding:8px 9px 8px 12px}
 aside{gap:8px}aside div{font-size:19px}aside div+div{padding-left:8px}
 small{font-size:10px;letter-spacing:.05em}
 #note{font-size:12px}
 #tip{top:calc(var(--top) + 78px)}
 footer{padding:10px 12px 14px;gap:7px}
 #throw{min-width:119px;font-size:15px}
}
@container (max-width:370px){#note{font-size:11px}h1{font-size:16px}header{gap:6px}aside div{font-size:17px}aside{gap:5px}aside div+div{padding-left:5px}}
@container (max-height:640px){header{padding-block:5px}#tip{top:calc(var(--top) + 66px);padding-block:5px}footer{gap:5px;padding-block:6px 10px}}
`;
export function playGame({id,container,close,cue,onStart,onFinish,onShot,court,light=false}){
 if(!Object.hasOwn(names,id))throw new Error('Unknown midway game');
 const host=document.createElement('div'),root=host.attachShadow({mode:'open'}),ac=new AbortController();
 container.append(host);
 root.innerHTML=`<style>${css}</style><main class="${id}" role="application" aria-label="${names[id]}">
 <div id="stage" tabindex="-1"></div><div id="aim" hidden></div>
 <header><div><h1>${names[id]}</h1><div id="note"></div></div><aside><div><small>Score</small><b id="score">0</b></div><div><small>Throw</small><b id="round"></b></div></aside>
 <button id="close" aria-label="Leave game"><svg viewBox="0 0 24 24" width="22" height="22"><path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" d="m6 6 12 12M6 18 18 6"/></svg></button></header>
 <div id="tip" role="status"></div>
 <footer><p id="help"></p><div id="bar"><div id="pay"><small>Tickets for 1 / 2 / 3 stars</small><span></span></div><button id="throw">Hold to aim</button></div></footer>
 <div id="skill" hidden aria-hidden="true"><div id="scope"><div id="pip"></div></div><span id="caption"></span><div id="track"><div id="needle"></div></div></div>
 <div id="over" hidden><article><small>Round complete</small><div id="stars" role="img">${'<svg viewBox="0 0 36 36" aria-hidden="true"><path d="M18 2 23 12 34 14 26 22 28 33 18 27 8 33 10 22 2 14 13 12Z"/></svg>'.repeat(3)}</div><h2></h2><p id="result"></p><span id="receipt" role="status"></span><button id="again">Play again</button><button id="back">Back to the pier</button></article></div></main>`;
 const $=s=>root.querySelector(s),view=$('#stage'),aim=$('#aim'),tip=$('#tip'),bar=$('#needle'),button=$('#throw'),over=$('#over');
 const main=$('main');
 const rings=id==='rings',hoops=id==='hoops',cans=id==='cans',shotsPerRound=rings?9:5;
 let landed=0,replayDeadline=0,classic=false,roundOrigin=0;
 const skill=$('#skill'),caption=$('#caption'),pip=$('#pip');
 const elapsed=()=>Math.max(0,Math.floor(performance.now()-roundOrigin));
 function moveRim(ms){if(net&&!classic)net.g.position.x=hoopX(ms)+offset}
 // Follow the actual input in local screen coordinates. A touch needs more
 // clearance than a mouse. Keyboard and pad players see it above their aim.
 function meter(power){
  if(!charge||loading||flight||ended){skill.hidden=true;return}
  const swipe=rings&&(charge.origin||charge.direct);
  if(swipe){
   const h=ringGoal;pip.hidden=!h;
   if(h){
    const x=h.x-h.u,z=h.z-h.v,k=Math.min(98,19/Math.max(.001,Math.hypot(x,z)));
    pip.style.left=23+k*x+'px';pip.style.top=23+k*z+'px'
   }
   skill.classList.toggle('ok',!!h?.points);
   const txt=h?h.points?'Release!':'Center dot':charge.origin?'Swipe up':'Aim at bottles';
   if(caption.textContent!==txt)caption.textContent=txt
  }else{
   const p=hoops?shotFor(id,position,pitch,power).p:power;
   const ok=Math.abs(p-.5)<=(hoops?.085:cans?.12:.08);
   bar.style.left=p*100+'%';skill.classList.toggle('ok',ok);
   const txt=ok?'Release!':'Release in gold';
   if(caption.textContent!==txt)caption.textContent=txt
  }
  const rect=view.getBoundingClientRect(),e=charge.pointer;
  skill.hidden=false;
  const half=skill.offsetWidth/2,h=skill.offsetHeight;
  const x=e?e.clientX-rect.left:aim.offsetLeft,y=e?e.clientY-rect.top:aim.offsetTop;
  const gap=e?.pointerType==='touch'?70:52;
  skill.style.left=clamp(x,half+7,rect.width-half-7)+'px';
  const top=cans?(1-stage.screen(V(0,1.37,0)).y)*rect.height/2-12:y-gap;
  skill.style.top=clamp(Math.min(y-gap,top),h+6,rect.height-6)+'px'
 }
 const again=$('#again');
 const roundTag=$('article small');
 let stage;
 try{stage=makeStage(court,id)}catch(e){court?.dispose();host.remove();throw e}
 const {V,projectile,net,cans3d,rings3d}=stage;
 const pos=V(),vel=V(),goal=V();
 let mouse=null,ringGoal=null;
 let offset=0,loading=true,epoch=0,dead=false,frame,prev=0,score,shots,standing,flight,ended=false,charge=null,padHeld=false,backHeld=false,padArmed=false;
 let pitch=0,position=0,mode=matchMedia('(pointer:coarse)').matches?'touch':'desktop',started;
 let resultDir=false,resultReady=false;
 const keys=new Set();
 const play=k=>{try{cue?.(k)}catch{}};
 const on=(el,name,f,capture=false)=>el.addEventListener(name,f,{signal:ac.signal,capture});
 function cleanup(){
  if(dead)return;dead=true;epoch++;ac.abort();cancelAnimationFrame(frame);stage.destroy();host.remove()
 }
 function leave(){if(!dead){cleanup();close?.()}}
 function hint(text,good=false){tip.textContent=text;tip.classList.toggle('good',good)}
 function help(){
  const flick=rings&&(mode==='touch'||mode==='desktop');
  main.classList.toggle('flick',flick);
  if(flick){
   const touch=mode==='touch';
   $('#help').textContent=charge?(touch?'Steer left or right. Lift when the dot lines up.':'Release when the drifting dot is over a bottle top.'):
    touch?'Swipe up to aim. Faster goes farther. Watch the drifting dot.':'Move the dot over a bottle top. Click to toss as it sways.';
   button.textContent=charge?'Release to toss':touch?'Swipe up to toss':'Drag to a bottle';
   return
  }
  $('#help').textContent=
   charge?(hoops?'Aim slightly ahead of the hoop. Release in gold.':cans?'Aim low. Release in gold.':'Release when the marker is in gold'):mode==='pad'?'Aim with the left stick or D-pad. Hold '+(window.BWPad?.prompt(0)||'A')+' and release in gold.':
   mode==='touch'?'Drag to aim. Lift your finger in gold.':
   mode==='keys'?'Aim with arrows. Hold Space and release in gold.':'Move to aim. Hold the mouse button and release in gold.';
  button.textContent=charge?'Release!':'Hold to throw'
 }
 function resetCans(){
  standing=stack.map(()=>true);
  cans3d.forEach(({m,shade},i)=>{m.visible=true;m.position.set(stack[i][0]+offset,stack[i][1],0);m.rotation.set(0,0,0);shade.position.x=m.position.x;shade.visible=i<3})
 }
 async function start(){
  if(dead)return;
  skill.hidden=true;landed=0;replayDeadline=0;again.textContent='Play again';roundTag.textContent='Round complete';
  const turn=++epoch;keys.clear();ended=false;projectile.visible=false;stage.ballShadow.visible=false;score=0;shots=[];flight=null;charge=null;pitch=rings?0:hoops?1.65:.66;position=0;
  loading=true;offset=0;mouse=ringGoal=null;resetCans();for(const m of rings3d)m.visible=false;
  if(net){net.g.position.x=0;net.pivot.scale.setScalar(1)}
  over.querySelector('.confetti')?.remove();
  over.hidden=true;$('footer').hidden=false;tip.hidden=false;view.focus({preventScroll:true});hint('Setting up…');help();
  $('#score').textContent='0';$('#round').textContent='1 / '+shotsPerRound;
  $('#note').textContent='';button.disabled=true;aim.hidden=true;bar.style.left='0%';
  started=Promise.resolve().then(()=>onStart?.(message=>{if(turn===epoch&&!dead)hint(message)})).catch(()=>false);
  const options=await started;if(turn!==epoch)return;
  classic=options?.arcade===145;
  roundOrigin=performance.now()-Math.max(0,Number(options?.elapsed)||0);
  if(hoops&&!classic&&options?.restored&&options.shots?.length){
   const latest=options.shots[options.shots.length-1].ms;
   if(Number.isInteger(latest))roundOrigin=Math.min(roundOrigin,performance.now()-latest-1200)
  }
  $('#pay span').textContent=classic?'10 / 17 / 24':prizes[id];
  $('#pay').hidden=!onFinish||!options||String(options.note||'').startsWith('Practice');
  offset=Number.isFinite(options?.offset)?clamp(options.offset,-.12,.12):0;
  $('#note').textContent=options?.note||(onFinish?'':'Practice round');
  stage.bottles.position.x=offset;resetCans();loading=false;
  // Rebuild the released throws, including a ring or ball in flight at refresh.
  // The authority for the final result is always the server's stored round.
  if(options?.restored&&Array.isArray(options.shots)){
   for(const shot of options.shots){
    if(!standing.some(Boolean))resetCans();
    const h=judge(id,shots.length,shot,standing,offset);
    shots.push({...shot});score+=h.points;
    if(cans)for(const i of h.fall){
     standing[i]=false;cans3d[i].m.visible=false;cans3d[i].shade.visible=false
    }
    if(rings&&h.points){
     const n=rings3d.filter(m=>m.visible&&Math.hypot(m.position.x-h.u,m.position.z-h.v)<.2).length;
     const m=rings3d[landed++];m.position.set(h.u,.023+n*.049,h.v);m.visible=true
    }
    if(rings&&!h.points||shots.length===shotsPerRound)break
   }
   if(options.receipt||shots.length===shotsPerRound||rings&&shots.length!==landed){
    $('#round').textContent=shots.length+' / '+shotsPerRound;$('footer').hidden=true;finish();return
   }
  }
  const firstTip=classic&&hoops?'Aim at the basket and release in gold.':classic&&cans?'Knock down 14 cans for three stars.':rules[id];
  hint(options?.restored?'Round restored · Throw '+(shots.length+1)+' of '+shotsPerRound:firstTip);ready();
 }
 function ready(){
  flight=null;charge=null;button.disabled=false;button.classList.remove('held');projectile.visible=true;
  $('#score').textContent=score;$('#round').textContent=(shots.length+1)+' / '+shotsPerRound;
  if(!standing.some(Boolean))resetCans();
  if(net){if(classic)net.g.position.x=rims[shots.length]+offset;else moveRim(elapsed());net.pivot.scale.setScalar(1)}
  bar.style.left='0%';$('footer').hidden=false;help();
  if(rings&&mode==='touch')position=pitch=0;
  aim.hidden=rings
 }
 async function finish(){
  resultDir=false;resultReady=false;over.classList.toggle('pad',mode==='pad');
  const turn=epoch;ended=true;over.hidden=false;aim.hidden=true;projectile.visible=false;tip.hidden=true;
  const targets=cans&&classic?[4,9,14]:tiers[id];
  function show(total,stars,confirmed=false,hitCount=landed){
   if(stars===3&&confirmed&&!light&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
    const shower=document.createElement('div');shower.className='confetti';shower.setAttribute('aria-hidden','true');
    for(let i=0;i<44;i++){
     const bit=document.createElement('i');
     bit.style.left=(i*37%100)+'%';bit.style.animationDelay=(i*13%21)*.023+'s';
     bit.style.setProperty('--dx',(i*69%115-57)+'px');
     bit.style.background=['#ffc85a','#ff717d','#38e4ce','#fff6ae','#a19bff'][i%5];
     shower.append(bit)
    }
    over.prepend(shower)
   }
   $('h2').textContent=total+' point'+(total===1?'':'s');
   $('#score').textContent=total;
   $('#stars').setAttribute('aria-label',stars+' of 3 stars');
   $('#stars').querySelectorAll('svg').forEach((el,i)=>el.classList.toggle('won',i<stars));
   $('#result').textContent=stars===3?'All three stars!':targets[stars]+' points for '+(stars===0?'your first star':(stars+1)+' stars');
   if(!stars&&targets[0]===1)$('#result').textContent='1 point for your first star';
   if(rings){
    roundTag.textContent=hitCount===9?'Perfect run!':'First miss · Run over';
    $('h2').textContent=hitCount+' / 9 landed';
    $('#result').textContent=total+' point'+(total===1?'':'s')+' · '+stars+' of 3 stars'+(stars<3&&!classic?' · 6 hits and 8 points for 3 stars':'')
   }
  }
  const localStars=Math.min(rings&&!classic&&landed<6?2:3,targets.filter(t=>score>=t).length);
  show(score,localStars,!onFinish);
  if(onFinish)$('#result').textContent='Checking your score…';
  play('finish');
  const receipt=$('#receipt');receipt.classList.remove('credited');receipt.textContent=onFinish?'Checking result…':'Practice round';$('#again').disabled=!!onFinish;
  if(!onFinish){$('#again').focus();return}
  let outcome;
  try{await started;if(turn!==epoch)return;outcome=await onFinish(shots.map(s=>({...s})),message=>{if(turn===epoch&&!dead)receipt.textContent=message})}catch{}
  if(turn!==epoch||dead)return;
  if(Number.isInteger(outcome?.score)&&Number.isInteger(outcome?.stars))show(outcome.score,clamp(outcome.stars,0,3),true,outcome.landed);
  else $('#result').textContent=localStars+' of 3 stars · Local score';
  receipt.textContent=typeof outcome==='string'&&outcome?outcome:outcome?.message||'Practice round';
  receipt.classList.toggle('credited',receipt.textContent.startsWith('✓ +'));
  if(rings&&outcome?.cooldown>0){
   replayDeadline=performance.now()+Math.min(outcome.cooldown,10000);
   again.disabled=true;again.textContent='Next run in '+Math.ceil(outcome.cooldown/1000)+'s';
   // A or Escape can leave during the countdown. No automatic throw.
   $('#back').focus({preventScroll:true})
  }else{again.disabled=false;again.focus({preventScroll:true})}
 }
 function target(x,y){
  position=clamp(x,rings?-.88:cans?-.94:-1.15,rings?.88:cans?.94:1.15);
  pitch=rings?clamp(y,-.89,.89):cans?clamp(y,.02,1.66):clamp(y,.72,2.52)
 }
 function point(e){
  const r=view.getBoundingClientRect(),x=2*(e.clientX-r.left)/r.width-1,y=1-2*(e.clientY-r.top)/r.height;
  if(rings){
   const v=stage.atY(x,y,ringHeight);
   const inRange=!!v&&Math.abs(v.x)<=.88&&Math.abs(v.z)<=.89;
   main.classList.toggle('tracking',inRange);
   if(v)target(v.x,v.z);
   return inRange
  }
  const p=stage.atZ(x,y,cans?.171:0);target(p.x,p.y)
 }
 function down(source,event){
  if(loading||charge||flight||ended||dead||document.hidden)return;
  charge={source,t:performance.now(),pointer:event};
  if(rings&&event&&mode==='touch'){
   charge.origin=[event.clientX,event.clientY];
   charge.rect=view.getBoundingClientRect();
   position=pitch=0;
   hint('Follow the dot. Gold scores 3.')
  }else if(rings&&event){
   charge.direct=true;mouse=event;
   hint(rules.rings)
  }else hint(hoops?(classic?'Aim at the hoop':'Follow the hoop'):cans?'Aim low':'Release in gold');
  if(cans)tip.hidden=true;
  button.classList.add('held');help()
 }
 // Single source of truth for the reticle, hand and submitted shot. Mouse
 // picks a depth directly; a swipe or timed throw also contributes power.
 function sampleRing(event,timing){
  const now=performance.now();
  let p=timing;
  if(charge?.origin){
   if(!event)return null;
   const [x,y]=charge.origin;
   const raw=swipe(event.clientX-x,y-event.clientY,now-charge.t,charge.rect.height);
   if(!raw)return null;
   target(raw.x,raw.y);p=raw.p
  }else if(mode==='desktop'){
   if(!mouse||!point(event||mouse))return null;
   p=.5
  }else main.classList.remove('tracking');
  return ringShot(position,pitch,p,now*.001)
 }
 function ringImpact(shot){
  const h=judge(id,shots.length,shot,standing,offset);
  h.wall=h.z<-.89;h.z=clamp(h.z,-.89,1.13);return h
 }
 function power(){
  const f=(performance.now()-charge.t)/1180%2;
  return f<=1?f:2-f
 }
 function release(source,event){
  if(!charge||charge.source!==source||dead)return;
  const timing=power();
  const same=!event||event.clientX===charge.clientX&&event.clientY===charge.clientY;
  const shot=rings?(same&&charge.sample||sampleRing(event,timing)):shotFor(id,position,pitch,timing);
  if(!shot){cancel();hint(mode==='touch'?'Swipe up. A tap keeps your ring.':'Release near the bottles to toss.');return}
  if(hoops&&!classic)shot.ms=elapsed();
  skill.hidden=true;charge=null;main.classList.remove('tracking');button.classList.remove('held');button.disabled=true;button.textContent='In flight';aim.hidden=true;
  const h=rings?(ringGoal=ringImpact(shot)):judge(id,shots.length,shot,standing,offset);shots.push(shot);onShot?.(shots);
  bar.style.left=(rings?shot.p:timing)*100+'%';
  // Each shot begins in the live rig's hand. The launch point is sampled at
  // the release keyframe, so no screen-space approximation drives the throw.
  flight={age:0,ms:shot.ms,hit:h,impact:false,fall:[],bounced:false,marked:false};
  tip.hidden=true;$('#help').textContent='';$('footer').hidden=true
 }
 function cancel(){
  if(charge){
   skill.hidden=true;charge=null;main.classList.remove('tracking');bar.style.left='0%';button.classList.remove('held');
   if(rings)position=pitch=0;
   tip.hidden=false;help();hint(rules[id])
  }
 }
 function mark(f){
  if(f.marked)return;
  const h=f.hit;f.marked=true;if(rings&&h.points)landed++;score+=h.points;$('#score').textContent=score;tip.hidden=false;
  let miss='Missed it. Try again.';
  if(rings){
   if(f.ring.glass)miss='Clipped the bottle. Aim for the neck.';
   else if(h.z>.66)miss='Short throw. Aim farther back.';
   else if(h.z<-.66)miss='Too far. Ease up on the throw.';
   else miss='Between bottles. Adjust your angle.'
  }
  if(hoops)miss=f.rim?'Off the rim. Try again.':h.z<-.18?'Too strong. Release earlier.':h.z>.18?'Too short. Add power.':'Wide shot. Adjust your aim.';
  if(rings&&h.points&&!classic&&landed<6){
   const hits=6-landed,goal=Math.max(0,8-score);
   hint((h.points===3?'Gold! +3':'Landed! +1')+' · '+hits+' more hit'+(hits===1?'':'s')+(goal>hits?' and '+goal+' points':'')+' for 3 stars',true);
   play('point');return
  }
  hint(h.points?(h.points===3&&rings?'Gold bottle! +3':hoops?'Swish! +2':cans?'Down! +'+h.points:'On the bottle! +1'):miss,h.points>0);
  play(h.points?'point':'miss')
 }
 function touch(f){
  const h=f.hit;
  f.impact=true;
  if(cans&&h.points){
   play('metal');vel.z*=-.3;vel.x*=.35;vel.y=.8;
   for(const i of h.fall){
    standing[i]=false;const m=cans3d[i].m;cans3d[i].shade.visible=false;
    const dx=stack[i][0]+offset-h.x,dy=stack[i][1]-h.y;
    f.fall.push({m,v:V(dx*3+(i%2?.3:-.3),1.38+dy*.7,-2.65+Math.abs(dy)*1.42),spin:(i%2?1:-1)*(5+i)})
   }
  }else if(rings){
   const n=rings3d.filter(m=>m.visible&&Math.hypot(m.position.x-h.u,m.position.z-h.v)<.2).length;
   f.ring=ringContact(h,n,offset,rings3d.filter(m=>m.visible).map(m=>m.position));
   if(h.wall){f.ring.vz=.35;play('woodHit')}
   if(f.ring.glass)play('glass')
  }else if(hoops){
   const dx=h.x-net.g.position.x,dz=h.z,r=Math.hypot(dx,dz);
   if(h.points)play('swish');
   else if(f.rim){
    play('rim');
    // Deflect outside the cylinder. Back-rim shots rebound forward and
    // to the side instead of dropping through while recorded as a miss.
    if(dz<-.1)vel.set(dx<0?-2.38:2.38,2.15,.54);
    else vel.set(dx*2.04/r,2.15,dz*2.04/r)
   }
   else if(dz<-.225&&Math.abs(dx)<1.05){play('bounce');vel.z=Math.abs(vel.z)*.45;vel.y*=-.28}
  }
 }
 function pose(phase,progress){
  court.pose({phase,progress,id,x:ringGoal?.x??position,y:ringGoal?.z??pitch})
 }
 function animate(dt){
  const f=flight;f.age+=dt;
  if(hoops&&!classic)moveRim(f.ms+Math.round(f.age*1000));
  const air=f.age-.18;
  if(air<0){
   pose('wind',f.age/.18);
   stage.ball(court.hand());return
  }
  if(!f.start){
   pose('wind',1);f.start=court.hand().clone();play('toss');
   const h=f.hit;
   goal.set(h.x,h.y,h.z);
   if(hoops&&!h.points){
    const dx=h.x-h.u;
    if(Math.abs(dx)<1.05)goal.z=Math.max(h.z,-.225);
    const radius=Math.hypot(dx,goal.z),fromTube=radius-.308;
    // Find the first vertical tangent of the ball and rim, whose radii
    // sum to .166m. Stop above the tube rather than inside its centre.
    if(Math.abs(fromTube)<.166){
     goal.y+=Math.sqrt(.166**2-fromTube**2);
     f.rim=true
    }
   }
   // Keep physical time in world units even on the scaled basketball stand.
   f.g=9.81/court.root.scale.x;
   f.t=rings?.706:hoops?classic?clamp(.591+(pitch-1.65)*.074,.536,.644):.60:.464;
   vel.copy(goal).sub(f.start).multiplyScalar(1/f.t);vel.y-=.5*f.g*f.t
  }else pose('follow',Math.min(1,air/.4));
  const after=air-f.t;
  if(after<0){
   // Evaluate the arc analytically. Air resistance slows the light ring
   // horizontally before it drops onto a bottle. The exact contact point
   // is sampled even if the browser skips the frame containing it.
   arc(pos,f.start,goal,air/f.t,f.g,f.t,id);
   if(cans&&pos.y<.10&&pos.z<1.38){pos.y=.10;if(!f.bounced){play('woodHit');f.bounced=true}}
  }else{
   if(!f.impact){if(hoops)net.g.position.x=f.hit.u;pos.copy(goal);touch(f)}
   const d=Math.min(dt,after);
   if(rings){
    const q=dropRing(f.ring,d,play);pos.set(q.x,q.y,q.z);
    if(q.rest)mark(f)
   }else{
    pos.addScaledVector(vel,d);pos.y-=.5*f.g*d*d;vel.y-=f.g*d;
    if(hoops&&f.hit.points){
     const wave=Math.sin(after*24)*Math.exp(-after*6);
     net.pivot.scale.set(1+.2*wave,1+.45*wave,1+.2*wave);
     // The net redirects a made shot downwards away from the backboard.
     vel.x*=Math.exp(-d*28);vel.z*=Math.exp(-d*28);
     pos.x=net.g.position.x+(pos.x-net.g.position.x)*Math.exp(-d*19);pos.z*=Math.exp(-d*19)
    }else if(hoops&&pos.z<-.225&&vel.z<0&&Math.abs(pos.x-net.g.position.x)<1.06&&pos.y>1.35&&pos.y<2.65){
     pos.z=-.225;vel.z*=-.6;play('bounce')
    }
    const r=hoops?.145:.1,depth=1/court.root.scale.x;
    if(pos.z<-.99*depth&&vel.z<0){pos.z=-.99*depth;vel.z*=-.4;play('woodHit')}
    if(Math.abs(pos.x)<2.1*depth&&pos.z<1.36*depth&&pos.y<r&&vel.y<0){
     pos.y=r;vel.y*=-.45;vel.z*=.61;vel.x*=.71;if(!f.bounced){play('bounce');f.bounced=true}
    }
    for(const {m,v,spin} of f.fall){
     m.position.addScaledVector(v,d);v.y-=9.81*d;
     m.rotation.x+=spin*d;m.rotation.z+=v.x*2*d;
     if(m.position.z<-.85&&v.z<0){m.position.z=-.85;v.z*=-.51;play('metal')}
     if(m.position.z<1.25&&m.position.y<.20&&v.y<0){m.position.y=.20;v.y*=-.41}
    }
    if(after>.18)mark(f)
   }
  }
  projectile.rotation.x=rings?.123*Math.sin(air*12)*clamp(-after*6,0,1):air*(hoops?6:-9);
  projectile.rotation.y=rings?air*7:0;
  if(!rings)projectile.rotation.z=air*.55;
  stage.ball(pos);
  if(after<(cans?.94:rings?.99:.77)||rings&&!f.ring.rest)return;
  if(rings&&f.ring.caught){const m=rings3d[shots.length-1];m.position.copy(pos);m.visible=true}
  mark(f);
  f.fall.forEach(({m})=>m.visible=false);
  flight=null;
  if(shots.length>=shotsPerRound||rings&&!f.hit.points){stage.ballShadow.visible=false;finish()}else ready()
 }
 const keyboard=['KeyA','KeyD','KeyW','KeyS','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','Enter','Escape'];
 function input(dt){
  let g;try{g=[...(navigator.getGamepads?.()||[])].find(p=>p?.connected)}catch{}
  const pressed=i=>g?.buttons[i]?.pressed||false,a=pressed(0),b=pressed(1);
  if(!a&&!b)padArmed=true;
  if(padArmed&&b&&!backHeld){leave();return}
  const axis=i=>{const v=g?.axes[i]||0;return Math.abs(v)>.18?v:0};
  // Wait for the last aim to be released before navigating round results.
  if(ended){
   const dir=pressed(12)||pressed(13)||pressed(14)||pressed(15)||Math.abs(axis(1))>.6||Math.abs(axis(0))>.6;
   if(!dir&&!a&&!b)resultReady=true;
   if(resultReady&&dir&&!resultDir&&!$('#again').disabled){
    over.classList.add('pad');
    (root.activeElement===$('#back')?$('#again'):$('#back')).focus()
   }
   if(resultReady&&a&&!padHeld){
    if(root.activeElement===$('#back'))return leave();
    if(!$('#again').disabled)start()
   }
   resultDir=dir;padHeld=a;backHeld=b;return
  }
  const k=(c,n)=>keys.has(c)||keys.has(n)?1:0;
  const dx=axis(0)+Number(pressed(15))-Number(pressed(14))+k('KeyD','ArrowRight')-k('KeyA','ArrowLeft');
  const dy=axis(1)+Number(pressed(13))-Number(pressed(12))+k('KeyS','ArrowDown')-k('KeyW','ArrowUp');
  if((a||dx||dy)&&g&&mode!=='pad'&&!keys.size&&!charge?.direct&&!charge?.origin){mode='pad';if(!flight&&!ended)help()}
  if(!loading&&!flight&&!ended&&!charge?.origin&&!charge?.direct&&(dx||dy))target(position+dx*dt*1.11,pitch+(rings?1:-1)*dy*dt*1.11);
  if(padArmed&&a&&!padHeld)down('pad')
  if(!a&&padHeld){if(g)release('pad');else if(charge?.source==='pad')cancel()}
  padHeld=a;backHeld=b
 }
 function loop(t){
  const dt=prev?clamp((t-prev)*.001,0,.09):0;prev=t;
  input(dt);if(dead)return;
  if(ended&&replayDeadline){
   const remain=Math.ceil((replayDeadline-performance.now())/1000);
   if(remain>0){
    const label='Next run in '+remain+'s';
    if(again.textContent!==label)again.textContent=label
   }else if(!document.hidden){
    replayDeadline=0;start()
   }
  }
  if(!ended&&!loading){
   if(flight)animate(dt);
   else {
    moveRim(elapsed());
    const timing=charge?power():.5;
    if(rings){
     const e=charge?.origin?charge.last:mouse;
     const shot=sampleRing(e,timing);
     ringGoal=shot?ringImpact(shot):null;
     if(charge){
      charge.sample=shot;charge.clientX=e?.clientX;charge.clientY=e?.clientY;
      if(charge.origin||charge.direct){
       const msg=shot?'Release to toss':charge.origin?'Swipe up to aim':'Drag to a bottle';
       if(button.textContent!==msg)button.textContent=msg
      }
     }
    }
    aim.hidden=rings&&!ringGoal;
    if(!aim.hidden){
     const p=rings?V(ringGoal.x,ringGoal.y,ringGoal.z):V(position,pitch,cans?.171:0),s=stage.screen(p);
     aim.style.left=(s.x+1)*50+'%';aim.style.top=(1-s.y)*50+'%'
    }
    if(charge)meter(timing);
    projectile.rotation.set(rings?.06:0,0,0);
    pose('hold',0);stage.ball(court.hand())
   }
  }
  frame=requestAnimationFrame(loop)
 }
 function pointer(e){
  if(e.button!==0||loading||flight||ended||charge)return;
  e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);
  mode=e.pointerType==='touch'?'touch':'desktop';
  if(!rings&&e.currentTarget===view)point(e);
  down(e.pointerId,e)
 }
 for(const el of [view,button]){
  on(el,'pointerdown',pointer);
  on(el,'pointermove',e=>{
   if(loading||ended)return;
   if(flight){if(rings&&e.pointerType==='mouse')mouse=e;return}
   if(charge?.source===e.pointerId){
    charge.pointer=e;
    if(charge.origin)charge.last=e;
    else if(charge.direct)mouse=e;
    else if(el===view)point(e)
   }else if(!charge&&e.pointerType==='mouse'&&el===view){
    if(rings){
     mouse=e;if(mode!=='desktop'){mode='desktop';help()}
    }else point(e)
   }
  });
  on(el,'pointerup',e=>release(e.pointerId,e));
  on(el,'pointercancel',e=>{if(charge?.source===e.pointerId)cancel()});on(el,'lostpointercapture',e=>{if(charge?.source===e.pointerId)cancel()});
  on(el,'contextmenu',e=>e.preventDefault())
 }
 on(window,'keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||!keyboard.includes(e.code))return;
  if(e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();return leave()}
  if(ended||root.activeElement?.matches('button:not(#throw)'))return;
  e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;
  keys.add(e.code);if(!charge&&!flight){mode='keys';help()}if(e.code==='Space'||e.code==='Enter')down('key')
 },true);
 on(window,'keyup',e=>{keys.delete(e.code);if(e.code==='Space'||e.code==='Enter')release('key')},true);
 on(window,'blur',()=>{keys.clear();padArmed=resultReady=false;cancel()});
 on(document,'visibilitychange',()=>{keys.clear();padArmed=resultReady=false;cancel();prev=0});
 on($('#close'),'click',leave);on($('#back'),'click',leave);on($('#again'),'click',start);
 on(host,'keydown',e=>{if(e.key==='Tab'){
  e.preventDefault();const buttons=[...root.querySelectorAll('button')].filter(el=>el.offsetWidth&&!el.disabled&&(!ended||over.contains(el)));
  const i=buttons.indexOf(root.activeElement);buttons[(i+(e.shiftKey?-1:1)+buttons.length)%buttons.length]?.focus()
 }});
 start();frame=requestAnimationFrame(loop);return cleanup
}
