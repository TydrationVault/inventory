import {roomTime518} from './waves518.js';
import {markerLayer,faceMarker} from './guide-markers18.js';
import {terrain} from './terrain518.js';
import {jetCourse} from './coast-channel.js';
import {courses,beside} from './courses518.js';
import {batch,boxVisible} from './tackle.js?v=2612271115';

export const timeText=ms=>Math.floor(ms/60000)+':'+String(Math.floor(ms/1000)%60).padStart(2,'0')+'.'+Math.floor(ms%1000/100);
export function gatePose(kind,i){
 const {gates}=courses[kind],[x,z]=gates[i],[u,v]=gates[(i+1)%gates.length];
 const yaw=Math.atan2(u-x,z-v);
 // Leave the lip clear when restarting at the end of a ramp.
 return {x,z,yaw,y:kind==='atv'?terrain(x,z,i===2?4:0):0}
}
export function countdown(kind,x,z,air,left,dt){
 const c=courses[kind];
 if(!c||beside(c.gates,x,z,c.margin,true)||beside(c.entry,x,z,c.margin))return 3;
 return air?left:Math.max(0,left-dt)
}
export function race518({scene,cam,root,signal,m,patrol,send}){
 const tracks={atv:scene.userData.dirt5182,ski:jetCourse(scene,signal)};
 const pointer=batch();
 for(const dx of [-1,1])pointer.panel([0,0,0],[dx*.92,.69,0],[dx*.92,1.15,0],[0,.49,0],0xffd354);
 const arrow=markerLayer(pointer.mesh(scene,true));arrow.name='Race • active gate';arrow.visible=false;
 const hud=document.createElement('div'),warning=document.createElement('div');
 hud.className='race518';warning.className='return518';warning.innerHTML='<span>Return to track</span><strong></strong>';
 warning.setAttribute('role','status');warning.hidden=hud.hidden=true;root.append(warning);
 let kind=null,last=0,next=0,lap=1,best=0,started=false,since=0,finish=null,left=3,why='',showTill=0,entry=0,confirmed=false,retry=0;
 let entered=false,line=null;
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
 const cruise=()=>patrol.rented&&patrol.vehicle==='ski';
 const offered=()=>cruise()&&!entered&&Math.hypot(m.x-courses.ski.gates[0][0],m.z-courses.ski.gates[0][1])<10;
 function join(){
  if(!offered())return false;
  entered=true;finish=null;return true
 }
 function leave(){
  if(!entered)return;
  entered=false;line=null;kind=null;sync();arrow.visible=false;warning.hidden=hud.hidden=true
 }
 const sync=()=>send({t:'race518',kind,grid19:true});
 function packet(p){
  if(p.t==='line19')return observe(p);
  if(!kind||kind!==p.kind)return;
  if('line19' in p){
   line=p.line19;
   if(line?.go)observe({...line,kind})
  }
  confirmed=true;why=p.why||'';
  if(why){retry=performance.now()+3500;return}
  if(p.done){
   line=null;if(kind==='ski')leave();finish=p;showTill=performance.now()+5500;last=next=0;lap=1;started=false
  }else{
   next=p.next;lap=p.lap;started=p.started;
   if(started){last=(next+courses[kind].gates.length-1)%courses[kind].gates.length;finish=null}
   since=performance.now()-p.elapsed
  }
  best=p.best||0
 }
 // The entrance arch, opposite shore and fly camera can all look over
 // both courses. Cull by the current view, never by the rider's district.
 function prepareView(){
  tracks.atv.visible=boxVisible(cam,-97,4,30,33,7,34);
  tracks.ski.visible=boxVisible(cam,-74,3,203,54,7,140);
  if(tracks.ski.visible)tracks.ski.userData.wave(roomTime518()%86400)
 }
 function tick(dt,hidden){
  if(!cruise())entered=false;
  const ride=patrol.rented&&(patrol.vehicle==='atv'||entered)?patrol.vehicle:null,now=performance.now();
  if(ride!==kind){
   line=null;kind=ride;last=next=entry=0;lap=1;best=0;confirmed=started=false;finish=null;left=3;why='';sync();retry=now+3500
  }
  if(patrol.beaching19){
   left=3;warning.hidden=hud.hidden=true;arrow.visible=false;return
  }
  if(!kind){
   warning.hidden=true;arrow.visible=false;
   if(!cruise()){hud.hidden=true;finish=null;return}
   const result=finish?.kind==='ski'&&now<showTill;
   attach();hud.hidden=!!hidden;
   if(result)badge('finish','Finish '+timeText(finish.elapsed)+(finish.award?'  +175 tickets':'')+'   Best '+timeText(best||finish.elapsed));
   else badge('cruise',offered()?'Free roam  ·  Race available here':'Free-roam cruise  ·  Race at the checkered gate');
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
  if(queued()){
   arrow.visible=false;warning.hidden=true;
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
  arrow.visible=!hidden;
  const level=kind==='atv'?terrain(target[0],target[1],next===2?4:0):0;
  arrow.position.set(target[0],level+2.1+.17*Math.sin(now*.004),target[1]);
  faceMarker(arrow,cam,1.84,32,68);
  const a=Math.atan2(target[0]-m.x,m.z-target[1])-m.yaw;
  const dir=['↑','↗','→','↘','↓','↙','←','↖'][(Math.round(a*4/Math.PI)%8+8)%8];
  const to=next?'Gate '+next+'/'+(c.gates.length-1):started?'Finish line':'Start line';
  const label=line?.go&&!started?'GO!':finish&&now<showTill?'Finish '+timeText(finish.elapsed)+(finish.award?'  +175 tickets':''):why?'Race sync pending':!confirmed?'Connecting to race…':started?'Lap '+lap+'/'+c.laps+'   '+timeText(now-since):guide||'Ride through the start';
  const msg=title+'  ·  '+label+'   '+dir+' '+(guide?'Path':to)+'\nBest '+(best?timeText(best):'—')+(line?.go?(line.ai?'   •   2 AI riders':'   •   Multiplayer'):(kind==='ski'?'   •   175 first finish daily':'   •   3 laps'));
  badge('race',msg)
 }
 signal.addEventListener('abort',()=>{hud.remove();warning.remove()},{once:true});
 return {packet,tick,restore,get holding19(){return queued()},prepareView,sync,join,leave,get offered(){return offered()},get competing(){return entered},dispose(){
  hud.remove();warning.remove();
  // Coast owns the instanced gate buffers and shared physical materials.
  tracks.ski.removeFromParent();arrow.removeFromParent();arrow.geometry.dispose();
  for(const m of [arrow.material].flat())m?.dispose()
 },get kind(){return kind}}
}
