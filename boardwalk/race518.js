import {roomTime518} from './waves518.js';
import {markerLayer,faceMarker} from './guide-markers18.js';
import {terrain,inAtvPark,onTrack62} from './terrain518.js';
import {jetCourse} from './coast-channel.js';
import {courses,beside} from './courses518.js';
import {batch,boxVisible} from './tackle.js?v=2612271115';

export const timeText=ms=>Math.floor(ms/60000)+':'+String(Math.floor(ms/1000)%60).padStart(2,'0')+'.'+Math.floor(ms%1000/100);
export function gatePose(kind,i){
 const {gates}=courses[kind],[x,z]=gates[i],[u,v]=gates[(i+1)%gates.length];
 const yaw=kind==='atv'&&i===0?Math.PI:Math.atan2(u-x,z-v);
 // Leave the lip clear when restarting at the end of a ramp.
 return {x,z,yaw,y:kind==='atv'?terrain(x,z,i===2?4:0):0}
}
export function countdown(kind,x,z,air,left,dt){
 const c=courses[kind];
 if(!c||kind==='atv'&&(air||inAtvPark(x,z)||onTrack62(x,z,.5))||
    beside(c.gates,x,z,c.margin,true)||beside(c.entry,x,z,c.margin))return 3;
 return air?left:Math.max(0,left-dt)
}
export function race518({scene,cam,root,signal,m,patrol,send}){
 const tracks={atv:scene.userData.dirt5182,ski:jetCourse(scene,signal)};
 const pointer=batch();
 for(const dx of [-1,1])pointer.panel([0,0,0],[dx*.92,.69,0],[dx*.92,1.15,0],[0,.49,0],0xffd354);
 const arrow=markerLayer(pointer.mesh(scene,true));arrow.name='Race • active gate';arrow.visible=false;
 arrow.material.depthTest=true;
 const hud=document.createElement('div'),warning=document.createElement('div');
 hud.className='race518';warning.className='return518';warning.innerHTML='<span>Return to track</span><strong></strong>';
 warning.setAttribute('role','status');warning.hidden=hud.hidden=true;root.append(warning);
 let kind=null,last=0,next=0,lap=1,best=0,started=false,since=0,finish=null,left=3,why='',showTill=0,entry=0,confirmed=false,retry=0;
 let entered=false,line=null,lockout=false,pendingAt=0,goAt=0;
 const startDistance=()=>{
  const g=courses[patrol.vehicle]?.gates[0];
  return g?Math.hypot(m.x-g[0],m.z-g[1]):Infinity
 };
 const names={gold:'Gold',silver:'Silver',bronze:'Bronze',finish:'Finish'};
 const resultText=f=>(names[f.medal]||'Finish')+'  '+timeText(f.elapsed)+(f.award?'  +'+f.award+' tickets':'  ·  Daily cap reached');
 const dirTo=target=>{
  const a=Math.atan2(target[0]-m.x,m.z-target[1])-m.yaw;
  return ['↑','↗','→','↘','↓','↙','←','↖'][(Math.round(a*4/Math.PI)%8+8)%8]
 };
 const heats=scene.userData.heats19=Object.create(null);
 const queued=()=>!!line&&!line.go&&line.at>roomTime518()*1000-2200;
 function observe(p){
  if(!['atv','ski'].includes(p.kind)||!Number.isSafeInteger(p.at))return;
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
 const cruise=()=>patrol.rented&&['ski','atv'].includes(patrol.vehicle);
 const offered=()=>cruise()&&!entered&&!patrol.beaching19&&patrol.timeLeft()>3200&&startDistance()<=courses[patrol.vehicle].radius-.18;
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
  entered=false;lockout=true;line=null;kind=null;started=false;pendingAt=goAt=0;patrol.racing62(null);sync();arrow.visible=false;warning.hidden=hud.hidden=true
 }
 const sync=()=>send({t:'race518',kind,grid19:true,course650:kind==='ski'?courses.ski.gates.length:undefined});
 function packet(p){
  if(p.t==='line19')return observe(p);
  if(!kind||kind!==p.kind)return;
  if('line19' in p){
   line=p.line19;
   if(line?.go)observe({...line,kind})
  }
  confirmed=true;why=p.why||(kind==='ski'&&p.course650!==courses.ski.gates.length?'course':'');
  if(why){
   leave();badge('cruise','Could not start or save the race. Return to the start line and try again.');
   retry=performance.now()+3500;return
  }
  if(p.done){
   leave();finish=p;showTill=performance.now()+5500;last=next=0;lap=1;started=false
  }else{
   next=p.next;lap=p.lap;started=p.started;
   if(started){
    if(!goAt)goAt=performance.now()-p.elapsed;
    patrol.racing62(p.elapsed);pendingAt=0;
    last=(next+courses[kind].gates.length-1)%courses[kind].gates.length;finish=null}
   since=performance.now()-p.elapsed
  }
  best=p.best||0
 }
 // The entrance arch, opposite shore and fly camera can all look over
 // both courses. Cull by the current view, never by the rider's district.
 function prepareView(){
  tracks.atv.visible=boxVisible(cam,-115,4,30,48,7,34);
  tracks.ski.visible=boxVisible(cam,15,3,189,82,9,127);
  if(tracks.ski.visible)tracks.ski.userData.wave(roomTime518()%86400)
 }
 function tick(dt,hidden){
  const now=performance.now();
  if(!cruise()||startDistance()>10)lockout=false;
  if(entered&&(!cruise()||kind&&kind!==patrol.vehicle))leave();
  if(!hidden&&!lockout&&patrol.vehicle==='ski'&&offered())join();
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
   else if(why==='course'&&now<retry)badge('cruise','Refresh for the updated jet ski race. Free ride is still available.');
   else if(why&&now<retry)badge('cruise','Race unavailable · Ride back to the start to retry');
   else if(offered())badge('cruise',patrol.timeLeft()<5000?'Rental ending':'Free ride  ·  Start a two-lap race here');
   else{
    const gates=courses[patrol.vehicle].gates;
    let toStart=gates[0];
    if(patrol.vehicle==='ski'){
     const route=courses.ski.entry;
     if(m.x< -45&&m.z<66)toStart=route[1];
     else if(m.x< -29&&m.z<79)toStart=route[2];
     else if(m.x< -32&&m.z<122)toStart=route[3][1]-m.z>5?route[3]:route[4];
     else if(m.x<0&&m.z<165.5)toStart=m.x< -39?route[5]:route[6];
     else if(m.x<15&&m.z>=165.5)toStart=route[7];
    }else if(m.x>-74&&m.z>14)toStart=courses.atv.entry[1];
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
  const title=kind==='ski'?'Jet Ski Race':'ATV Race';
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
   if(entry<c.entry.length){target=c.entry[entry];guide=kind==='ski'?'Red left · green right':'Join the dirt track'}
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
  const level=kind==='atv'?terrain(target[0],target[1],next===2?4:0):0;
  const distance=Math.hypot(m.x-target[0],m.z-target[1]);
  arrow.visible=!hidden&&distance>(kind==='ski'?8:5);
  if(arrow.visible){
   arrow.position.set(target[0],level+(kind==='ski'?3.15:2.25)+.15*Math.sin(now*.004),target[1]);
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
  // Coast owns the instanced gate buffers and shared physical materials.
  tracks.ski.removeFromParent();arrow.removeFromParent();arrow.geometry.dispose();
  for(const m of [arrow.material].flat())m?.dispose()
 },get kind(){return kind}}
}
