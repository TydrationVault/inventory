import * as T from './three.js?v=18a1fb25';
import {tidalArt} from './tidal-art.js';
import {courseYaw,stepRunner,createRunner,STAGES,WATER} from './tidal-sim.js';
import {impactDoll} from './tidal-ragdoll.js';

const modes=['Easy','Medium','Hard','Extreme'],limits=[180,120,79,54],prizes=['25 tickets','50 tickets','100 tickets','Crown + Cape'];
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
 .tr6812 section{width:min(380px,100%);max-height:95%;overflow:auto;padding:18px 18px 15px;pointer-events:auto;touch-action:pan-y}
 .tr6812 h2{font:1000 italic 32px/1 system-ui;letter-spacing:-1.2px;margin:4px 0 9px;color:#fff}
 .tr6812 b,.tr6812 small{color:#73ebff;letter-spacing:1.5px;text-transform:uppercase;font-size:11px;font-weight:900}
 .tr6812 p{margin:7px 0 13px;font-size:13px;color:#cee4f4;line-height:1.45}
 .tr6812 .tier{display:grid;grid-template-columns:1fr .6fr 1.4fr;text-align:left;width:100%;margin:6px 0;gap:5px;font-size:14px}
 .tr6812 .tier span:last-child{text-align:right}
 .tr6812 .tier em{font-style:normal;font-variant-numeric:tabular-nums}
 .tr6812 .row{display:flex;gap:8px;margin-top:12px}
 .tr6812 .hot{flex:1}
 .tr6812 aside{position:absolute;top:calc(65px + env(safe-area-inset-top));display:flex;align-items:center;text-align:left;gap:13px;max-width:95%;padding:7px 8px 7px 16px;border-radius:17px}
 .tr6812 aside strong{font-size:21px;color:#ffdb75;font-variant-numeric:tabular-nums}
 .tr6812 aside small{display:block;font-size:10px;letter-spacing:1px}
 .tr6812 aside button{padding:5px 12px}
 .tr6812 .lost{position:absolute;bottom:24%;width:min(300px,86%);padding:16px}
 .tr6812 .lost button{width:100%}
 @media(max-width:570px){.tr6812 aside{top:calc(93px + env(safe-area-inset-top));gap:10px;font-size:13px}.tr6812 .tier{padding:9px 10px;font-size:13px}}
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
 let heading=0,face=0,height=0,expire=0,near=false,lastWarm=0,airAge=0,fallAge=0;
 const busy=()=>!!state;
 const valid=()=>Math.hypot(m.x-55,m.z-30.2)<3.42&&Math.abs(m.y)<.52&&ready();
 function set(s,html='',dialog=false){
  state=s;delete el.dataset.frame;el.className='tr6812'+(dialog?' dialog':'');el.innerHTML=html;el.hidden=!html;
  if(dialog||s==='submerged'){if(document.pointerLockElement)document.exitPointerLock?.()}
 }
 function clear(){
  sound.run(false);marker.visible=false;delete player.model?.group?.userData.tidalDoll;
  r=null;id='';near=false;expire=0;pressed=false;batch=[];
  set('');lock(false)
 }
 function reset(){remote.clear();if(state)clear()}
 function back(message){
  const entered=!!r;
  clear();
  if(entered)relocate({x:55,z:30.2,y:0,yaw:Math.PI/2});
  if(message)notice(message)
 }
 function choose(){
  set('select','<section role="dialog" aria-label="Choose Tidal Rush difficulty"><b>12 stages &nbsp; / &nbsp; 10 tickets per run</b><h2>Tidal Rush</h2><p>Follow each gold target, then land on the checkered tiles. Capes are cosmetic here. One splash ends your run.</p>'+
   modes.map((mode,i)=>'<button class="tier '+(tier===i?'picked':'')+'" aria-pressed="'+(tier===i)+'" data-do="'+i+'"><span>'+mode+'</span><em>'+clock(limits[i])+'</em><span>'+prizes[i]+'</span></button>').join('')+
   '<p>Finish Extreme to unlock the blue and red Tidal Sovereign Crown &amp; Cape.</p><div class="row"><button data-do="close">Back</button><button class="hot" data-do="buy">Enter for 10 tickets</button></div></section>',true)
 }
 function ask(){
  if(busy()||!valid())return false;
  lock(true);sound.warm();choose();return true
 }
 function action(k){
  if(k==='ask')return ask();
  if(state==='select'){
   if(k==='close')return clear();
   if(/^[0-3]$/.test(k)){tier=+k;return choose()}
   if(k==='buy'){
    id=crypto.randomUUID();
    expire=performance.now()+16500;
    set('pending','<section><b>Tidal Rush</b><p>Checking your entry…</p></section>',true);
    if(!send({t:'tidal6812',op:'start',id,tier,course:6813}))back('Reconnect before entering Tidal Rush.')
   }
  }else if(state==='run'&&k==='quit'){
   send({t:'tidal6812',op:'quit',id});back('Run ended. A new entry costs 10 tickets.')
  }else if(state==='submerged'&&k==='respawn'||state==='won'&&k==='close')back()
 }
 el.addEventListener('click',e=>{const b=e.target.closest('button');if(b){e.preventDefault();e.stopPropagation();action(b.dataset.do)}},{signal});
 function nav(code){
  if(state==='select'){
   if(code==='up'||code==='down'){tier=(tier+(code==='up'?3:1))%4;choose()}
   if(code==='go')action('buy');
   if(code==='exit')action('close')
  }else if(state==='submerged'&&code==='go')action('respawn');
  else if(state==='won')action('close');
  else if(state==='run'&&code==='exit')action('quit')
 }
 window.addEventListener('keydown',e=>{
  if(!state||e.repeat||state==='run'&&e.code!=='KeyQ')return;
  const key=({ArrowUp:'up',ArrowDown:'down',Enter:'go',KeyR:'go',KeyQ:'exit'})[e.code];
  if(!key||state==='run'&&key!=='exit'||e.code==='KeyR'&&state!=='submerged')return;
  if(e.target.closest?.('input,textarea,[contenteditable=true]'))return;
  if(e.code==='Enter'&&e.target.closest?.('.tr6812 button'))return;
  e.preventDefault();e.stopImmediatePropagation();nav(key)
 },{signal,capture:true});
 function receive(msg){
  const {op}=msg;
  if(op==='look'){
   const a=remote.get(msg.who)||{...msg};
   if(msg.air&&(!a.goal?.air||msg.vy>0&&a.goal.vy<=0))a.takeoff=performance.now();
   a.goal=msg;a.until=performance.now()+1100;remote.set(msg.who,a);return
  }
  if(op==='leave'){remote.delete(msg.who);return}
  if(!id||msg.id!==id)return;
  if(op==='error'||op==='timeout')return back(msg.message||'Time’s up. Enter again for 10 tickets.');
  if(op==='out'){
   if(state==='run'&&!r?.wet&&!r?.hit)back('You fell in. Enter again for 10 tickets.');
   return
  }
  if(op==='start'&&state==='pending'){
   r=createRunner();seed=msg.seed;limit=msg.limit;start=performance.now();
   tick=0;batch=[];expire=0;heading=face=airAge=0;height=r.y;
   set('run','<aside><div><small></small><span></span></div><strong></strong><button data-do="quit">Quit</button></aside>');
   sound.run(true);lock(false);draw();return
  }
  if(op==='win'&&state==='check'){
   sound.event('finish');expire=performance.now()+8000;
   set('won','<section><b>'+modes[tier]+' &nbsp; / &nbsp; '+(tick/60).toFixed(2)+' seconds</b><h2>Course clear!</h2><p>'+
    (msg.regalia?'Tidal Sovereign Crown &amp; Cape unlocked. Find both in your bag.':'You earned '+msg.reward+' tickets.')+
    '</p><button class="hot" data-do="close">Return to the gate</button></section>',true)
  }
 }
 function draw(){
  const left=Math.ceil(limit-tick/60),i=Math.min(STAGES.length,r.stage);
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
 function lost(){
  r.x=clamp(r.x,58.65,109.35);r.z=clamp(r.z,11.65,42.35);
  r.wet=true;r.grounded=false;
  splashes.at(r.x,r.z);sound.event('splash');sound.run(false);
  r.vy=Math.min(-5,r.vy);r.vx*=.18;r.vz*=.18;
  r.doll??=impactDoll({vx:r.vx+1,vz:r.vz+.6},face);r.doll.wet=true;
  set('sink');fallAge=0
 }
 function run(now,x,z,jump){
  pressed||=!!jump;
  const next=Math.floor((now-start)*.06);
  if(next>=limit*60||next-tick>78){
   send({t:'tidal6812',op:'quit',id});
   return back(next>=limit*60?'Time’s up. A new run costs 10 tickets.':'Run interrupted. Return to the gate.')
  }
  while(tick<next&&state==='run'){
   const c=Math.cos(heading),s=Math.sin(heading);
   const ax=Math.round(100*clamp(c*x-s*z,-1,1)),az=Math.round(100*clamp(s*x+c*z,-1,1));
   batch.push(ax,az,+pressed);
   stepRunner(r,{x:ax/100,z:az/100,jump:pressed},1/60,(seed+ ++tick)/60);
   if(r.y<3&&!r.grounded){r.x=clamp(r.x,58.65,109.35);r.z=clamp(r.z,11.65,42.35)}
   pressed=false;
   heading+=angle(courseYaw(r),heading)*.11;
   if(!r.hit)face+=angle(r.yaw,face)*.23;
   // Reopen the cloth on each rebound, even with no grounded frame between balls.
   if(r.events.includes('bounce')||r.events.includes('spring')||r.events.includes('jump'))airAge=0;
   airAge=r.grounded?0:airAge+1/60;
   for(const event of r.events)if(event!=='finish'&&event!=='splash')sound.event(event);
   if(r.hit||r.wet||r.finished||batch.length>=27)flush();
   if(!r)return;
   if(r.hit){
    r.doll=impactDoll(r.hit,face);r.grounded=false;fallAge=0;
    sound.run(false);set('fall')
   }else if(r.wet)lost();
   else if(r.finished){
    sound.run(false);expire=now+15500;
    set('check','<aside>Confirming finish…</aside>')
   }
  }
  if(state==='run')draw()
 }
 function update(dt,x,z,jump){
  const now=performance.now(),t=(Number.isFinite(window.bwClock518)?window.bwClock518+now:Date.now())/1000;
  const dist=Math.hypot(m.x-55,m.z-30.2);
  if(dist<20&&now>=lastWarm){sound.warm();lastWarm=now+20000}
  if(!state){
   const on=valid();
   if(on!==near){near=on;set('',near?'<button class="go" data-do="ask">E &nbsp; Tidal Rush &nbsp; · &nbsp; 10 tickets</button>':'')}
  }else if(expire&&now>=expire){
   back(['won','submerged'].includes(state)?'':'Could not confirm the run. Check your ticket balance.')
  }else if(state==='run')run(now,x,z,jump);
  else if(state==='fall'){
   fallAge+=dt;r.vy-=16.6*dt;r.y+=r.vy*dt;
   r.x=clamp(r.x+r.vx*dt,58.72,109.28);r.z=clamp(r.z+r.vz*dt,11.72,42.28);
   if(r.y<=WATER)lost()
  }else if(state==='sink'||state==='submerged'){
   fallAge+=dt;
   r.vy+=(-r.vy*7+(WATER-1.22-r.y)*15)*dt;
   r.y+=r.vy*dt;r.x=clamp(r.x+r.vx*dt,58.65,109.35);r.z=clamp(r.z+r.vz*dt,11.65,42.35);
   r.vx*=Math.exp(-4*dt);r.vz*=Math.exp(-4*dt);
   if(state==='sink'&&r.y<WATER-1.04){
    expire=now+3000;
    set('submerged','<section class="lost"><b>Out of the running</b><p>Back to the gate in <strong>3</strong> seconds</p><button class="hot" data-do="respawn">Respawn</button></section>')
   }
   if(state==='submerged')el.querySelector('strong').textContent=Math.ceil((expire-now)/1000)
  }
  marker.visible=state==='run';
  if(marker.visible)marker.position.set(r.target.x,r.target.y+.067,r.target.z);
  if(dist<118||r||remote.size)art.tick(r&&state==='run'?(seed+tick)/60:t);
  splashes.tick(dt);sound.frame(r);
  for(const [who,a] of remote){
   if(a.until<now){remote.delete(who);continue}
   const f=1-Math.exp(-16*dt);
   for(const k of ['x','y','z'])a[k]+=(a.goal[k]-a[k])*f;
   a.yaw+=angle(a.goal.yaw,a.yaw)*f
  }
 }
 function pre(a){
  const local=a===player,j=local?r:remote.get(a.id);
  if(a.model?.group){
   if(j?.doll)a.model.group.userData.tidalDoll=j.doll;
   else delete a.model.group.userData.tidalDoll
  }
  if(!j)return;
  const air=local?!j.grounded:j.goal.air;
  const vy=local?j.vy:(j.goal.vy||0);
  const age=local?airAge:Math.max(0,(performance.now()-j.takeoff)/1000)||0;
  // Animation only. Neither equipment nor the pose reaches stepRunner.
  const flare=air&&!j.hit&&!j.wet&&!j.goal?.hit&&!j.goal?.wet?
   clamp(age/.12,0,1)*(.70+.30*clamp((vy+5)/9,0,1)):0;
  return {walk:air?0:local?Math.hypot(j.vx,j.vz):j.goal.speed,air:{flying:air,v:vy,age,lift:air?.44:0,land:0,tidalFlare:flare}}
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
  move(player,r,face);
  const s=Math.sin(heading),c=Math.cos(heading);
  const lost=r.hit||r.wet,drag=r.wet?.66:1;
  height+=(r.y-height)*(1-Math.exp(-dt*(lost?9:5.4)));
  const back=(cam.aspect<.85?6.95:5.45)*drag;
  cam.position.set(r.x-s*back,height+(lost?3.5:3.8),r.z+c*back);
  cam.lookAt(r.x+s*1.33,height+.52,r.z-c*1.33);cam.updateMatrixWorld();
  return true
 }
 function restore(){
  for(const [a,pos,q,visible,shadow] of restoreList){
   a.pivot.position.copy(pos);a.pivot.quaternion.copy(q);a.pivot.visible=visible;a.spot.visible=shadow
  }
  restoreList.length=0
 }
 return {busy,ask,receive,reset,update,pre,place,restore,nav,active:()=>state==='run',running:()=>!!r}
}
