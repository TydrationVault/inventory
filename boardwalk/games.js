// Five throws per round. Shots contain only aim and power. Account tickets are
// settled separately by onFinish, never by the local animation or score.
import {makeStage} from './fair-stage.js?v=f78a1983';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),round=x=>Math.round(x*10000)/10000;
const shotsPerRound=5,rims=[0,-.51,.44,-.37,.57];
const stack=[[-.38,.22],[0,.22],[.38,.22],[-.19,.66],[.19,.66],[0,1.1]];
const names={rings:'Ring Toss',cans:'Can Knockdown',hoops:'Hoop Shot'};
const tiers={rings:[1,4,8],cans:[4,9,14],hoops:[2,6,8]};
const rules={rings:'Aim for a bottle top. Gold is worth 3.',cans:'Aim low to topple the stack.',hoops:'Aim left or right. Sink a basket for 2.'};
// Match bw_score's integer hit planes. Convert back to metres only for drawing.
const rimX=rims.map(v=>Math.round(v*1e6));
const canXY=stack.map(row=>row.map(v=>Math.round(v*1e6)));
function judge(id,n,{x,y,p},standing,offset){
 const a=Math.round(x*1e4)*100-Math.round(offset*1000)*1000;
 const Y=Math.round(y*1e4)*100,P=Math.round(p*1e4)-5000;
 if(id==='hoops'){
  const b=-P*165;
  return {x,y:1.65,z:b/1e6,points:(a-rimX[n])**2+b*b<=142000**2?2:0}
 }
 if(id==='rings'){
  const b=Y-P*132;
  const i=clamp(Math.round(a/540000),-1,1),j=clamp(Math.round(b/550000),-1,1);
  const points=(a-540000*i)**2+(b-550000*j)**2<=106000**2?(i||j?1:3):0;
  return {x,y:.666,z:b/1e6,u:i*.54+offset,v:j*.55,points}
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
:host{position:absolute;inset:0;user-select:none;touch-action:none;pointer-events:auto;font:600 15px/1.3 Arial,sans-serif;color:#fff;display:grid;place-items:center;background:#021124be;overflow:hidden;outline:none}
*{box-sizing:border-box}
[hidden]{display:none!important}
main{position:relative;isolation:isolate;width:min(100%,940px,111vh);height:min(100%,1000px);overflow:hidden;background:#112744;box-shadow:0 0 60px #0013288f;container-type:size}
#stage,canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
#stage{touch-action:none;cursor:crosshair}
#stage:focus{outline:none}
header,footer{position:absolute;left:0;right:0;display:flex;align-items:center;pointer-events:none}
header{top:0;gap:12px;background:linear-gradient(#102e47f8,#071f36fa);border-bottom:3px solid #f8bd57;box-shadow:0 6px 15px #03253c44;padding:calc(env(safe-area-inset-top,0px) + 12px) clamp(12px,4%,28px) 12px}
h1,h2,p{margin:0}
header div:first-child{flex:1}
small{display:block;color:#ffdc8e;font:800 10px/1.5 Arial,sans-serif;letter-spacing:.15em;text-transform:uppercase}
h1,h2{font:800 clamp(17px,5.5cqw,28px)/1.18 Times New Roman,serif;letter-spacing:-.035em}
aside{display:flex;align-items:center;gap:14px}
aside div{text-align:center;font-weight:800;font-size:21px;font-variant-numeric:tabular-nums}
aside div+div{padding-left:14px;border-left:1px solid #abc6d554}
button{border:0;color:#11283c;background:#ffcc61;font:800 16px/1.1 Arial,sans-serif;border-radius:14px;min-height:45px;touch-action:none;cursor:pointer;pointer-events:auto;box-shadow:0 4px 0 #cb7c21,inset 0 2px 0 #ffe6a8}
button:hover{filter:brightness(1.07)}
button:focus-visible{outline:3px solid white;outline-offset:3px}
button:active,#throw.held{transform:translateY(2px);box-shadow:0 2px 0 #b46719,inset 0 2px 0 #ffb63f}
button:disabled{filter:saturate(.5);opacity:.75}
#close{width:45px;min-width:45px;box-shadow:none;background:#062039;color:white;border:1px solid #6b97ac;display:grid;place-items:center;border-radius:50%}
#aim{position:absolute;transform:translate(-50%,-50%);border:2px solid white;box-shadow:0 0 1px 2px #112840c9,inset 0 0 1px 1px #112840c9;width:31px;height:31px;border-radius:50%;pointer-events:none;display:grid;place-items:center}
#aim:after{content:"";border-radius:50%;width:5px;height:5px;background:#ffda65;box-shadow:0 0 0 1px #162437}
#tip{position:absolute;top:calc(env(safe-area-inset-top,0px) + 11% + 20px);left:50%;transform:translateX(-50%);padding:6px 13px;background:#082640e0;border-radius:18px;font-size:clamp(12px,3.3cqw,15px);white-space:nowrap;pointer-events:none;text-align:center;max-width:96%}
#note{position:absolute;bottom:calc(env(safe-area-inset-bottom,0px) + 123px);left:50%;transform:translateX(-50%);border-radius:15px;background:#062039db;padding:4px 10px;font-size:12px;color:#fff4c5;pointer-events:none;white-space:nowrap}
#note:empty{display:none}
#stars{display:flex;gap:6px;justify-content:center;margin:12px auto 6px}
#stars svg{width:38px;height:38px;fill:#294a67;stroke:#567a92}
#stars svg.won{fill:#ffce57;stroke:#fff1a6}
#result{font-size:14px;color:#e0ebf3}
@container (max-height:720px){#note{bottom:calc(env(safe-area-inset-bottom,0px) + 98px);font-size:11px;padding:3px 8px}}
@container (max-height:630px){#note{bottom:calc(env(safe-area-inset-bottom,0px) + 78px)}}
@container (max-height:500px){#note{display:none}}
#tip.good{color:#ffe27b;background:#014d45;font-size:18px}
footer{bottom:0;flex-direction:column;padding:13px 14px calc(env(safe-area-inset-bottom,0px) + 15px);gap:9px;background:linear-gradient(0deg,#041b33 76%,#041b33e6 90%,transparent)}
footer p{font-size:clamp(12px,3.1cqw,14px);text-shadow:0 1px 3px #06162d;text-align:center}
#bar{width:min(100%,450px);display:flex;gap:16px;align-items:center}
#track{flex:1;border-radius:8px;border:1px solid #a7c4ce95;height:14px;background:linear-gradient(to right,#30768b 0% 42%,#ffd15b 42% 58%,#30768b 58%);position:relative;margin-left:4px;box-shadow:inset 0 3px 5px #05112242}
#needle{position:absolute;top:-7px;height:26px;width:6px;left:0%;transform:translateX(-50%);border-radius:4px;background:white;box-shadow:0 0 0 1.5px #0d3552,0 2px 4px #031832}
#throw{padding:0 17px;width:141px;white-space:nowrap}
#over{position:absolute;inset:0;display:grid;place-items:center;background:#021324b8;padding:15px}
.confetti{position:absolute;inset:0;pointer-events:none;overflow:hidden}
.confetti i{position:absolute;top:-16px;width:7px;height:14px;animation:fall 1.9s ease-in both}
@keyframes fall{to{transform:translate(var(--dx),calc(100cqh + 44px)) rotate(620deg) rotateX(540deg)}}
@media(prefers-reduced-motion:reduce){.confetti{display:none}}
article{position:relative;width:min(100%,340px);max-height:100%;overflow:auto;padding:24px 18px;text-align:center;border-radius:24px;background:linear-gradient(140deg,#123c55,#071a35);border:1px solid #90acc0;box-shadow:0 22px 44px #02152d88}
h2{font-size:30px;margin:6px 0 13px}
#receipt{display:block;padding:10px 0 14px;color:#bce9ed;font-size:14px}
#again,#back{display:block;width:100%;margin-top:8px}
#back{color:#fff;background:transparent;box-shadow:none}
@container (max-width:370px){header{gap:8px}small{font-size:9px}aside{gap:7px}aside div+div{padding-left:7px}h1{font-size:17px}header small{letter-spacing:.09em}#throw{padding:0 10px;width:130px}}
@container (max-height:630px){header{padding-top:calc(env(safe-area-inset-top,0px) + 6px);padding-bottom:6px}footer{gap:4px;padding-top:9px;padding-bottom:calc(env(safe-area-inset-bottom,0px) + 8px)}#tip{top:calc(env(safe-area-inset-top,0px) + 67px);font-size:12px}#throw{min-height:42px}}
`;
export function playGame({id,container,close,cue,onStart,onFinish,light=false}){
 if(!Object.hasOwn(names,id))throw new Error('Unknown midway game');
 const host=document.createElement('div'),root=host.attachShadow({mode:'open'}),ac=new AbortController();
 container.append(host);
 root.innerHTML=`<style>${css}</style><main role="dialog" aria-modal="true" aria-label="${names[id]}">
 <div id="stage" tabindex="-1"></div><div id="aim"></div>
 <header><div><small>Boardwalk Arcade</small><h1>${names[id]}</h1></div><aside><div><small>Score</small><b id="score">0</b></div><div><small>Throw</small><b id="round"></b></div></aside>
 <button id="close" aria-label="Leave game"><svg viewBox="0 0 24 24" width="22" height="22"><path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" d="m6 6 12 12M6 18 18 6"/></svg></button></header>
 <div id="tip" role="status"></div>
 <div id="note"></div><footer><p id="help"></p><div id="bar"><div id="track"><div id="needle"></div></div><button id="throw">Hold to aim</button></div></footer>
 <div id="over" hidden><article><small>Round complete</small><div id="stars" role="img">${'<svg viewBox="0 0 36 36" aria-hidden="true"><path d="M18 2 23 12 34 14 26 22 28 33 18 27 8 33 10 22 2 14 13 12Z"/></svg>'.repeat(3)}</div><h2></h2><p id="result"></p><span id="receipt" role="status"></span><button id="again">Play again</button><button id="back">Back to the pier</button></article></div></main>`;
 const $=s=>root.querySelector(s),view=$('#stage'),aim=$('#aim'),tip=$('#tip'),bar=$('#needle'),button=$('#throw'),over=$('#over');
 const rings=id==='rings',hoops=id==='hoops',cans=id==='cans';
 let stage;
 try{stage=makeStage(view,id)}catch(e){host.remove();throw e}
 const {V,projectile,net,cans3d,rings3d}=stage;
 const pos=V(),vel=V(),goal=V();
 let offset=0,loading=true,epoch=0,dead=false,frame,prev=0,now=0,score,shots,standing,flight,ended=false,charge=null,padHeld=false,backHeld=false,padArmed=false;
 let pitch=0,position=0,mode=matchMedia('(pointer:coarse)').matches?'touch':'desktop',started;
 const keys=new Set();
 const play=k=>{try{cue?.(k)}catch{}};
 const on=(el,name,f,capture=false)=>el.addEventListener(name,f,{signal:ac.signal,capture});
 function cleanup(){
  if(dead)return;dead=true;epoch++;ac.abort();cancelAnimationFrame(frame);stage.destroy();host.remove()
 }
 function leave(){if(!dead){cleanup();close?.()}}
 function hint(text,good=false){tip.textContent=text;tip.classList.toggle('good',good)}
 function help(){
  $('#help').textContent=charge?'Release when the marker is in gold':mode==='pad'?'Aim with left stick • Hold A and release in gold':mode==='touch'?'Drag to aim • Release when the meter is gold':'Aim with mouse or arrows • Hold click or Space';
  button.textContent=charge?'Release!':'Hold to throw'
 }
 function resetCans(){
  standing=stack.map(()=>true);
  cans3d.forEach(({m,shade},i)=>{m.visible=true;m.position.set(...stack[i],0);m.rotation.set(0,0,0);shade.position.x=stack[i][0];shade.visible=i<3})
 }
 async function start(){
  if(dead)return;
  const turn=++epoch;keys.clear();ended=false;score=0;shots=[];flight=null;charge=null;pitch=rings?0:.66;position=0;
  loading=true;offset=0;resetCans();for(const m of rings3d)m.visible=false;
  if(net){net.g.position.x=0;net.pivot.scale.setScalar(1)}
  over.querySelector('.confetti')?.remove();
  over.hidden=true;tip.hidden=false;view.focus({preventScroll:true});hint('Setting up…');help();
  $('#score').textContent='0';$('#round').textContent='1 / '+shotsPerRound;
  $('#note').textContent='';button.disabled=true;aim.hidden=true;bar.style.left='0%';
  started=Promise.resolve().then(()=>onStart?.()).catch(()=>false);
  const options=await started;if(turn!==epoch)return;
  offset=Number.isFinite(options?.offset)?clamp(options.offset,-.12,.12):0;
  $('#note').textContent=options?.note||(onFinish?'':'Practice round');
  stage.bottles.position.x=offset;resetCans();loading=false;hint(rules[id]);ready();
 }
 function ready(){
  flight=null;charge=null;button.disabled=false;button.classList.remove('held');projectile.visible=true;
  $('#score').textContent=score;$('#round').textContent=(shots.length+1)+' / '+shotsPerRound;
  if(!standing.some(Boolean))resetCans();
  if(net){net.g.position.x=rims[shots.length]+offset;net.pivot.scale.setScalar(1)}
  bar.style.left='0%';aim.hidden=false;help()
 }
 async function finish(){
  const turn=epoch;ended=true;over.hidden=false;aim.hidden=true;projectile.visible=false;tip.hidden=true;
  function show(total,stars,confirmed=false){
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
   $('#result').textContent=stars===3?'All three stars!':tiers[id][stars]+' points for '+(stars===0?'your first star':(stars+1)+' stars');
   if(!stars&&tiers[id][0]===1)$('#result').textContent='1 point for your first star';
  }
  show(score,tiers[id].filter(t=>score>=t).length,!onFinish);
  play('finish');
  const receipt=$('#receipt');receipt.textContent=onFinish?'Checking result…':'Practice round';$('#again').disabled=!!onFinish;
  if(!onFinish){$('#again').focus();return}
  let outcome;
  try{await started;if(turn!==epoch)return;outcome=await onFinish(shots.map(s=>({...s})))}catch{}
  if(turn!==epoch)return;
  if(Number.isInteger(outcome?.score)&&Number.isInteger(outcome?.stars))show(outcome.score,clamp(outcome.stars,0,3),true);
  receipt.textContent=typeof outcome==='string'&&outcome?outcome:outcome?.message||'Practice round';$('#again').disabled=false;$('#again').focus({preventScroll:true})
 }
 function target(x,y){
  position=clamp(x,rings?-.88:cans?-.94:-1.15,rings?.88:cans?.94:1.15);
  pitch=rings?clamp(y,-.89,.89):cans?clamp(y,.02,1.66):0
 }
 function point(e){
  const r=view.getBoundingClientRect(),x=2*(e.clientX-r.left)/r.width-1,y=1-2*(e.clientY-r.top)/r.height;
  const p=rings?stage.atY(x,y,.666):stage.atZ(x,y,cans?.171:0);target(p.x,rings?p.z:p.y)
 }
 function down(source){
  if(loading||charge||flight||ended||dead||document.hidden)return;
  charge={source,t:performance.now()};button.classList.add('held');help();hint('Release in the gold zone')
 }
 function power(){
  const f=(performance.now()-charge.t)/1180%2;
  return f<=1?f:2-f
 }
 function release(source){
  if(!charge||charge.source!==source||dead)return;
  const shot={x:round(position),y:hoops?0:round(pitch),p:round(power())};
  charge=null;button.classList.remove('held');button.disabled=true;button.textContent='In flight';aim.hidden=true;
  const hit=judge(id,shots.length,shot,standing,offset);shots.push(shot);play('toss');
  bar.style.left=shot.p*100+'%';
  const t=rings?.82:hoops?1.04:.48;
  pos.copy(stage.atZ(.03,-.45,3.15));goal.set(hit.x,hit.y,hit.z);
  vel.copy(goal).sub(pos).multiplyScalar(1/t);vel.y+=4.905*t;
  flight={t,age:0,hit,impact:false,offset:0,fall:[],bounced:false};tip.textContent='';tip.hidden=true
 }
 function cancel(){
  if(charge){charge=null;bar.style.left='0%';button.classList.remove('held');help();hint(rules[id])}
 }
 function hit(f){
  const h=f.hit;
  f.impact=true;score+=h.points;$('#score').textContent=score;tip.hidden=false;
  hint(h.points?(h.points===3&&rings?'Gold bottle! +3':hoops?'Swish! +2':cans?'Down! +'+h.points:'On the bottle! +1'):'Missed it. Try again.',h.points>0);
  play(h.points?'point':'miss');
  if(cans){
   if(h.points){
    play('metal');vel.z*=-.3;vel.x*=.35;vel.y=.8;
    for(const i of h.fall){
     standing[i]=false;const m=cans3d[i].m;cans3d[i].shade.visible=false;
     const dx=stack[i][0]+offset-h.x,dy=stack[i][1]-h.y;
     f.fall.push({m,v:V(dx*3+(i%2?.3:-.3),1.38+dy*.7,-3.7+Math.abs(dy)*2),spin:(i%2?1:-1)*(5+i)})
    }
   }
  }else if(rings){
   if(h.points)play('glass');
   else {
    const dx=h.x-h.u,dz=h.z-h.v,r=Math.hypot(dx,dz);
    if(r<.238){vel.set(dx*6,1.12,dz*6);play('glass')}
   }
  }else if(!h.points){
   const dx=h.x-net.g.position.x,dz=h.z,r=Math.hypot(dx,dz);
   if(r<.48){play('rim');vel.set(dx*4,1.82,dz*4+.3)}
  }
 }
 function animate(dt){
  const f=flight;f.age+=dt;
  const hitTime=f.age-f.t;
  if(hitTime>=0&&!f.impact){hit(f)}
  if(hitTime<0){
   pos.addScaledVector(vel,dt);pos.y-=4.905*dt*dt;vel.y-=9.81*dt
  }else if(rings&&f.hit.points){
   const h=f.hit,stacked=rings3d.filter(m=>m.visible&&Math.hypot(m.position.x-h.u,m.position.z-h.v)<.11).length;
   pos.set(h.u+(h.x-h.u)*Math.exp(-hitTime*18),Math.max(.026+stacked*.048,h.y-hitTime*2.36-4.905*hitTime**2),h.v+(h.z-h.v)*Math.exp(-hitTime*18))
  }else{
   const d=Math.min(dt,hitTime);
   if(hitTime<=dt)pos.copy(goal);
   pos.addScaledVector(vel,d);pos.y-=4.905*d*d;vel.y-=9.81*d;
   if(hoops&&pos.z<-.23&&vel.z<0&&Math.abs(pos.x-net.g.position.x)<.99&&pos.y>1.35&&pos.y<2.65){
    pos.z=-.23;vel.z*=-.62;play('bounce')
   }
   const r=hoops?.145:cans?.1:.024;
   if(Math.abs(pos.x)<2.1&&Math.abs(pos.z)<1.25&&pos.y<r&&vel.y<0){
    pos.y=r;vel.y*=-.45;vel.z*=.61;vel.x*=.71;if(!f.bounced){play('bounce');f.bounced=true}
   }
   for(const {m,v,spin} of f.fall){
    m.position.addScaledVector(v,d);v.y-=9.81*d;
    m.rotation.x+=spin*d;m.rotation.z+=v.x*2*d;
    if(m.position.z>-1.03&&m.position.y<.20&&v.y<0){m.position.y=.20;v.y*=-.41}
   }
  }
  if(net&&f.hit.points&&f.impact){
   const wave=Math.sin(Math.max(0,hitTime)*24)*Math.exp(-hitTime*6);
   net.pivot.scale.set(1+.2*wave,1+.45*wave,1+.2*wave)
  }
  projectile.rotation.x=rings?.12*Math.sin(f.age*12)*clamp(-hitTime*5,0,1):f.age*(hoops?6:-9);
  projectile.rotation.y=rings?f.age*7:0;
  if(!rings)projectile.rotation.z=f.age*.55;
  stage.ball(pos);
  if(hitTime<(cans?.88:.72))return;
  if(rings&&f.hit.points){const m=rings3d[shots.length-1];m.position.copy(pos);m.visible=true}
  f.fall.forEach(({m})=>m.visible=false);
  flight=null;
  if(shots.length>=shotsPerRound)finish();else ready()
 }
 const keyboard=['KeyA','KeyD','KeyW','KeyS','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','Enter','Escape'];
 function input(dt){
  let g;try{g=[...(navigator.getGamepads?.()||[])].find(p=>p?.connected)}catch{}
  const pressed=i=>g?.buttons[i]?.pressed||false,a=pressed(0),b=pressed(1);
  if(!a&&!b)padArmed=true;
  if(padArmed&&b&&!backHeld){leave();return}
  const axis=i=>{const v=g?.axes[i]||0;return Math.abs(v)>.18?v:0};
  const k=(c,n)=>keys.has(c)||keys.has(n)?1:0;
  const dx=axis(0)+Number(pressed(15))-Number(pressed(14))+k('KeyD','ArrowRight')-k('KeyA','ArrowLeft');
  const dy=axis(1)+Number(pressed(13))-Number(pressed(12))+k('KeyS','ArrowDown')-k('KeyW','ArrowUp');
  if((a||dx||dy)&&g&&mode!=='pad'&&!keys.size){mode='pad';help()}
  if(!loading&&!flight&&!ended&&(dx||dy))target(position+dx*dt*1.11,pitch+(rings?1:-1)*dy*dt*1.11);
  if(padArmed&&a&&!padHeld){if(ended){if(!$('#again').disabled)start()}else down('pad')}
  if(!a&&padHeld)release('pad');
  padHeld=a;backHeld=b
 }
 function loop(t){
  const dt=prev?clamp((t-prev)*.001,0,.09):0;prev=t;now+=dt;
  input(dt);if(dead)return;
  if(!ended){
   if(flight)animate(dt);
   else {
    const p=rings?V(position,.666,pitch):V(position,hoops?1.65:pitch,cans?.171:0),s=stage.screen(p);
    aim.style.left=(s.x+1)*50+'%';aim.style.top=(1-s.y)*50+'%';
    if(charge)bar.style.left=power()*100+'%';
    projectile.rotation.set(rings?.06:0,0,0);
    stage.ball(stage.atZ(.03,-.45+.012*Math.sin(now*2),3.15))
   }
   stage.draw(now,light)
  }
  frame=requestAnimationFrame(loop)
 }
 function pointer(e){
  if(e.button!==0||loading||flight||ended||charge)return;
  e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);
  mode=e.pointerType==='touch'?'touch':'desktop';
  if(e.currentTarget===view)point(e);
  down(e.pointerId)
 }
 for(const el of [view,button]){
  on(el,'pointerdown',pointer);on(el,'pointerup',e=>release(e.pointerId));on(el,'pointercancel',cancel);on(el,'lostpointercapture',e=>{if(charge?.source===e.pointerId)cancel()});
  on(el,'contextmenu',e=>e.preventDefault())
 }
 on(view,'pointermove',e=>{if(!loading&&!flight&&!ended&&(charge?.source===e.pointerId||(!charge&&e.pointerType==='mouse')))point(e)});
 on(window,'keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||!keyboard.includes(e.code))return;
  if(e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();return leave()}
  if(ended||root.activeElement?.matches('button:not(#throw)'))return;
  e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;
  keys.add(e.code);mode='desktop';if(e.code==='Space'||e.code==='Enter')down('key')
 },true);
 on(window,'keyup',e=>{keys.delete(e.code);if(e.code==='Space'||e.code==='Enter')release('key')},true);
 on(window,'blur',()=>{keys.clear();cancel()});
 on(document,'visibilitychange',()=>{keys.clear();cancel();prev=0});
 on($('#close'),'click',leave);on($('#back'),'click',leave);on($('#again'),'click',start);
 on(host,'keydown',e=>{if(e.key==='Tab'){
  e.preventDefault();const buttons=[...root.querySelectorAll('button')].filter(el=>el.offsetWidth&&!el.disabled&&(!ended||over.contains(el)));
  const i=buttons.indexOf(root.activeElement);buttons[(i+(e.shiftKey?-1:1)+buttons.length)%buttons.length]?.focus()
 }});
 start();frame=requestAnimationFrame(loop);return cleanup
}
