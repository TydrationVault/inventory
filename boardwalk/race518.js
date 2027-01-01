import {roomTime518} from './waves518.js';
import {markerLayer,faceMarker} from './guide-markers18.js';
import {terrain,inAtvPark,onTrack62} from './terrain518.js';
import {courses,beside} from './courses518.js';
import {batch,boxVisible} from './tackle.js?v=2612271115';

export const timeText=ms=>Math.floor(ms/60000)+':'+String(Math.floor(ms/1000)%60).padStart(2,'0')+'.'+Math.floor(ms%1000/100);
export function gatePose(kind,i){
 const {gates}=courses[kind],[x,z]=gates[i],[u,v]=gates[(i+1)%gates.length];
 const yaw=kind==='atv'&&i===0?Math.atan2(-.819,-.574):Math.atan2(u-x,z-v);
 // Leave the lip clear when restarting at the end of a ramp.
 return {x,z,yaw,y:kind==='atv'?terrain(x,z,i===0?4:0):0}
}
export function countdown(kind,x,z,air,left,dt){
 const c=courses[kind];
 if(!c||kind==='atv'&&(air||inAtvPark(x,z)||onTrack62(x,z,.5))||
    beside(c.gates,x,z,c.margin,true)||beside(c.entry,x,z,c.margin))return 3;
 return air?left:Math.max(0,left-dt)
}
export function race518({scene,cam,root,signal,m,patrol,send,onRaceError,onRaceSync}){
 const track=scene.userData.dirt5182;
 const pointer=batch();
 for(const dx of [-1,1])pointer.panel([0,0,0],[dx*.92,.69,0],[dx*.92,1.15,0],[0,.49,0],0xffd354);
 const arrow=markerLayer(pointer.mesh(scene,true));arrow.name='Race • active gate';arrow.visible=false;
 arrow.material.depthTest=true;
 const hud=document.createElement('div'),warning=document.createElement('div');
 hud.className='race518';warning.className='return518';warning.innerHTML='<span>Return to track</span><strong></strong>';
 warning.setAttribute('role','status');warning.hidden=hud.hidden=true;root.append(warning);
 let kind=null,last=0,next=0,lap=1,best=0,started=false,since=0,finish=null,left=3,why='',showTill=0,entry=0,confirmed=false,retry=0;
 let entered=false,line=null,pendingAt=0,goAt=0;
 const startDistance=()=>{
  const g=courses[patrol.vehicle]?.gates[0];
  return g?Math.hypot(m.x-g[0],m.z-g[1]):Infinity
 };
 const names={gold:'Gold',silver:'Silver',bronze:'Bronze',finish:'Finish'};
 const resultText=f=>(names[f.medal]||'Finish')+'  '+timeText(f.elapsed)+(f.award?'  +'+f.award+' tickets':'  ·  Time saved');
 const dirTo=target=>{
  const a=Math.atan2(target[0]-m.x,m.z-target[1])-m.yaw;
  return ['↑','↗','→','↘','↓','↙','←','↖'][(Math.round(a*4/Math.PI)%8+8)%8]
 };
 const heats=scene.userData.heats19=Object.create(null);
 const queued=()=>!!line&&!line.go&&line.at>roomTime518()*1000-2200;
 function observe(p){
  if(p.kind!=='atv'||!Number.isSafeInteger(p.at))return;
  if(p.kind===kind&&line?.go&&p.at!==line.at)return;
  heats[p.kind]={at:p.at/1000,ai:p.ai===true}
 }
 function attach(){
  if(!hud.isConnected)root.closest('#bw')?.querySelector('.rideHUD12')?.append(hud)
 }
 function badge(mode,label){
  if(hud.dataset.mode!==mode)hud.dataset.mode=mode;
  if(hud.textContent!==label)hud.textContent=label
 }
 function restore(){
  if(!patrol.stranded19)return false;
  if(!kind)return patrol.respawn();
  left=3;entry=courses[kind].entry.length;
  return patrol.respawn(gatePose(kind,last))
 }
 const cruise=()=>patrol.rented&&patrol.vehicle==='atv';
 const closed=()=>globalThis.BWActivities?.open('atvrace')===false;
 const offered=()=>cruise()&&(patrol.vehicle!=="atv"||patrol.state?.y>=3.2&&!patrol.state?.air)&&!entered&&!closed()&&!patrol.beaching19&&patrol.timeLeft()>3200&&startDistance()<=courses[patrol.vehicle].radius-.18;
 function join(){
  if(!offered())return false;
  entered=true;finish=null;pendingAt=performance.now();goAt=0;
  // Hold position on entry so a rider at full boost cannot coast past
  // the start line during the round trip to the authoritative room.
  align();return true
 }
 function align(){
  const v=patrol.state;if(!v)return;
  v.yaw=m.yaw=gatePose(patrol.vehicle,0).yaw;
  v.vx=v.vz=v.speed=v.load=v.lean=v.steer=v.rate=v.slip=0
 }
 function leave(){
  if(!entered)return;
  entered=false;line=null;kind=null;started=false;pendingAt=goAt=0;
  arrow.visible=false;warning.hidden=hud.hidden=true;patrol.racing62(null);sync()
 }
 // Race presentation, reporting and the optional pass refresh must
 // never interrupt the world frame or a confirmed finish.
 function report(error,phase){
  try{onRaceSync?.(error,phase)}catch(e){console.warn('ATV diagnostic',e)}
 }
 function sync(){
  try{return send({t:'race518',kind,grid19:true})}
  catch(error){report(error,'sync');return false}
 }
 function refreshPass(){
  try{Promise.resolve(globalThis.BWPass38?.refresh?.()).catch(error=>report(error,'pass'))}
  catch(error){report(error,'pass')}
 }
 function packet(p){
  if(!p||p.kind!=='atv')return false;
  if(p.t==='line19')return observe(p);
  if(p.t!=='race518'||kind!==p.kind)return false;
  // Keep the last confirmed checkpoint on an incomplete room snapshot.
  // A bad gate would otherwise throw in the next animation frame. Reuse
  // the existing throttled sync without changing the score or booking.
  const course=courses[kind],timer=Number.isFinite(p.elapsed)&&p.elapsed>=0;
  const progress=typeof p.started==='boolean'&&(p.started?timer:!started)&&
   Number.isInteger(p.next)&&p.next>=0&&p.next<course.gates.length&&
   Number.isInteger(p.lap)&&p.lap>=1&&p.lap<=course.laps;
  if(p.why&&typeof p.why!=='string'||!p.why&&(
   p.done!=null&&typeof p.done!=='boolean'||
   (p.done?!timer:!progress)||
   p.line19!=null&&!Number.isSafeInteger(p.line19.at))){
   if(confirmed)report(new TypeError('Invalid race snapshot'),'resync');
   confirmed=false;return false
  }
  if('line19' in p){
   line=p.line19;
   if(line?.go)observe({...line,kind})
  }
  confirmed=true;why=p.why||'';
  if(why){
   leave();badge('cruise','Could not start or save the race. Return to the start line and try again.');
   retry=performance.now()+3500;return false
  }
  if(p.done){
   if(Number.isFinite(p.best)&&p.best>0)best=p.best;
   leave();finish={kind:p.kind,medal:typeof p.medal==='string'?p.medal:'',elapsed:p.elapsed,
    award:Number.isFinite(p.award)?p.award:0};
   showTill=performance.now()+5500;last=next=0;lap=1;started=false;refreshPass();return true
  }else{
   next=p.next;lap=p.lap;started=p.started;
   if(started){
    if(!goAt)goAt=performance.now()-p.elapsed;
    patrol.racing62(p.elapsed);pendingAt=0;
    last=(next+courses[kind].gates.length-1)%courses[kind].gates.length;finish=null}
   since=performance.now()-(started?p.elapsed:0)
  }
  best=Number.isFinite(p.best)&&p.best>0?p.best:0
 }
 function prepareView(){
  if(!track)return;
  // Keep the last good culling result until the next frame.
  try{track.visible=boxVisible(cam,-160,4,53,99,7,58)}
  catch(error){report(error,'track')}
 }
 // Confine an unexpected race failure to the heat. Use the same pickup
 // and remaining rental time as the normal Back at pickup action.
 function tick(dt,hidden){
  if(!entered){
   try{advance(dt,hidden)}
   catch(error){
    hud.hidden=warning.hidden=true;arrow.visible=false;
    report(error,'rideHUD')
   }
   return
  }
  try{advance(dt,hidden)}
  catch(error){
   console.warn('ATV race interrupted',error);
   why='interrupted';retry=performance.now()+5500;
   try{leave()}catch(e){console.warn('ATV race release',e)}
   let atPickup=false;
   try{if(cruise()&&patrol.timeLeft()>0)atPickup=!!patrol.respawn()}
   catch(e){console.warn('ATV pickup',e)}
   try{onRaceError?.(error,atPickup)}catch(e){console.warn('ATV notice',e)}
  }
 }
 function advance(dt,hidden){
  const now=performance.now();
  if(entered&&(!cruise()||kind&&kind!==patrol.vehicle))leave();
  if(entered&&!started&&now-pendingAt>10500){leave();why='timeout';retry=now+3500}
  const ride=entered?patrol.vehicle:null;
  if(ride!==kind){
   line=null;kind=ride;last=next=entry=0;lap=1;best=0;confirmed=started=false;finish=null;left=3;why='';sync();retry=now+3500
  }
  if(patrol.beaching19){
   left=3;warning.hidden=hud.hidden=true;arrow.visible=false;return
  }
  if(!kind){
   warning.hidden=true;arrow.visible=false;
   if(!cruise()){hud.hidden=true;finish=null;return}
   const result=finish?.kind===patrol.vehicle&&now<showTill;
   attach();hud.hidden=!!hidden;
   if(result)badge('finish',resultText(finish)+'  ·  Best '+timeText(best||finish.elapsed));
   else if(closed())badge('cruise','Free ride  ·  ATV races closed');
   else if(why&&now<retry)badge('cruise','Race unavailable · Ride back to the start to retry');
   else if(offered())badge('cruise',patrol.timeLeft()<5000?'Rental ending':'Free ride  ·  Start a two-lap race here');
   else{
    const gates=courses[patrol.vehicle].gates;
    let toStart=gates[0];
    if(m.x> -86&&m.z<28){
     const lane=courses.atv.entry;
     let nearest=0;
     for(let j=1;j<lane.length;j++)if(Math.hypot(lane[j][0]-m.x,lane[j][1]-m.z)<Math.hypot(lane[nearest][0]-m.x,lane[nearest][1]-m.z))nearest=j;
     toStart=lane[Math.min(nearest+1,lane.length-1)]
    }
    badge('cruise','Free ride  ·  '+dirTo(toStart)+'  Start line '+Math.round(startDistance())+' m')
   }
   return
  }
  if((!confirmed||why)&&now>=retry){sync();retry=now+8000}
  const c=courses[kind];
  // A manual reset uses the original pickup, including mid-race.
  if(Math.hypot(m.x-c.entry[0][0],m.z-c.entry[0][1])<2.2)entry=0;
  left=countdown(kind,m.x,m.z,patrol.state?.air,left,dt);
  if(left<=0){left=3;patrol.respawn(gatePose(kind,last));entry=c.entry.length}
  attach();
  hud.hidden=!!hidden;warning.hidden=!!hidden||left>=3;
  if(!warning.hidden&&warning.lastChild.textContent!==String(Math.ceil(left)))warning.lastChild.textContent=String(Math.ceil(left));
  const title='ATV Race';
  if(entered&&!started&& !queued()&&!line?.go){arrow.visible=false;warning.hidden=true;badge("count","Lining up…");return}
  if(queued()){
   align();arrow.visible=false;warning.hidden=true;
   badge('count',title+'   •   Starting in '+Math.max(1,Math.ceil(line.at/1000-roomTime518())));
   return
  }
  if(line&&!line.go){line=null;sync()}
  let target=c.gates[next],guide='';
  if(entry<c.entry.length){
   if(beside(c.gates,m.x,m.z,c.radius,true))entry=c.entry.length;
   else for(let j=c.entry.length-1;j>=entry;j--){
    if(Math.hypot(c.entry[j][0]-m.x,c.entry[j][1]-m.z)<(kind==='atv'?2.6:6)){entry=j+1;break}
   }
   if(entry<c.entry.length){target=c.entry[entry];guide='Join the dirt track'}
  }
  // Follow the track in the direction of travel from the dirt access road
  // to the chequered line. A direct bearing would cut across open sand.
  if(!started&&!guide&&kind==='atv'&&entry>=c.entry.length){
   let idx=0,dist=Infinity;
   for(let i=0;i<c.gates.length;i++){
    const [x,z]=c.gates[i],d=Math.hypot(m.x-x,m.z-z);
    if(d<dist){idx=i;dist=d}
   }
   if(idx>=3&&idx<c.gates.length-1){
    target=c.gates[idx+1];guide='Follow the dirt track'
   }
  }
  const level=kind==='atv'?terrain(target[0],target[1],next===0?4:0):0;
  const distance=Math.hypot(m.x-target[0],m.z-target[1]);
  arrow.visible=!hidden&&distance>5;
  if(arrow.visible){
   arrow.position.set(target[0],level+2.25+.15*Math.sin(now*.004),target[1]);
   faceMarker(arrow,cam,1.84,26,44)
  }
  const a=Math.atan2(target[0]-m.x,m.z-target[1])-m.yaw;
  const dir=['↑','↗','→','↘','↓','↙','←','↖'][(Math.round(a*4/Math.PI)%8+8)%8];
  const to=next?'Gate '+next+'/'+(c.gates.length-1):started?'Finish line':'Start line';
  const label=goAt&&now-goAt<1000?'GO!':started?'Lap '+lap+'/'+c.laps+'   '+timeText(now-since):'Get ready';
  const msg=title+'  ·  '+label+'   '+dir+' '+(guide?'Path':to)+'\nBest '+(best?timeText(best):'—')+(line?.go?(line.ai?'   •   Solo':'   •   Multiplayer'):'')+(patrol.overtime?'   •   Finish this race':'');
  badge('race',msg)
 }
 signal.addEventListener('abort',()=>{hud.remove();warning.remove()},{once:true});
 return {packet,tick,restore,get holding19(){return entered&&!started&&!line?.go},prepareView,sync,join,leave,get offered(){return offered()},get competing(){return entered},dispose(){
  hud.remove();warning.remove();
  arrow.removeFromParent();arrow.geometry.dispose();
  for(const m of [arrow.material].flat())m?.dispose()
 },get kind(){return kind}}
}
