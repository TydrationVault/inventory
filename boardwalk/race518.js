import {courses,beside} from './courses518.js';
import {batch} from './tackle.js?v=2612271115';

export const timeText=ms=>Math.floor(ms/60000)+':'+String(Math.floor(ms/1000)%60).padStart(2,'0')+'.'+Math.floor(ms%1000/100);
export function gatePose(kind,i){
 const {gates}=courses[kind],[x,z]=gates[i],[u,v]=gates[(i+1)%gates.length];
 const yaw=Math.atan2(u-x,z-v);
 // Leave the lip clear when restarting at the end of a ramp.
 return {x:x+(kind==='atv'&&i===1?.7:0),z,yaw}
}
export function countdown(kind,x,z,air,left,dt){
 const c=courses[kind];
 if(!c||beside(c.gates,x,z,c.margin,true)||beside(c.entry,x,z,c.margin))return 3;
 return air?left:Math.max(0,left-dt)
}
function jetCourse(scene){
 const c=courses.ski,line=5,b=batch();
 const navy=0x102d46,white=0xfff5d5,orange=0xfe6c27,cyan=0x1cb2c2;
 const post=(x,z,r,y,h,color)=>b.tube(x,y,z,x,h,z,r,r*.83,color,6);
 function marker(x,z,primary){
  post(x,z,.37,-.25,.41,primary);post(x,z,.26,.4,.53,white);post(x,z,.22,.52,.76,primary)
 }
 for(let i=0;i<c.entry.length-1;i++){
  const [x,z]=c.entry[i],[X,Z]=c.entry[i+1],dx=X-x,dz=Z-z;
  const count=Math.ceil(Math.hypot(dx,dz)/6);
  for(let j=0;j<count;j++){
   const u=x+dx*(j+.5)/count,v=z+dz*(j+.5)/count;
   if(!(u< -49&&v<66))marker(u,v,cyan)
  }
 }
 for(let i=0;i<c.gates.length;i++){
  const n=c.gates.length,[x,z]=c.gates[i],[X,Z]=c.gates[(i+1)%n];
  const [p,q]=c.gates[(i+n-1)%n],l=Math.hypot(X-p,Z-q);
  for(const side of [-1,1])marker(x+side*(Z-q)*line/l,z-side*(X-p)*line/l,orange)
 }
 const [x,z]=c.gates[0],height=3.7;
 for(const side of [-1,1])post(x,z+line*side,.09,-.35,height+.63,navy);
 for(let i=0;i<20;i++)for(let j=0;j<2;j++)
  b.box(x,height+.32*j,z-line+line*(i+.5)/10,.07,.32,line/10,(i+j)%2?navy:white);
 const mesh=b.mesh(scene);mesh.name='Marina • offshore circuit';return mesh
}
export function race518({scene,cam,root,signal,m,patrol,send}){
 const tracks={atv:scene.userData.dirt5182,ski:jetCourse(scene)};
 const pointer=batch();
 for(const dx of [-1,1])pointer.panel([0,0,0],[dx*.92,.69,0],[dx*.92,1.15,0],[0,.49,0],0xffd354);
 const arrow=pointer.mesh(scene,true);arrow.visible=false;
 const hud=document.createElement('div'),warning=document.createElement('div');
 hud.className='race518';warning.className='return518';warning.innerHTML='<span>Return to track</span><strong></strong>';
 warning.setAttribute('role','status');warning.hidden=hud.hidden=true;root.append(warning);
 let kind=null,last=0,next=0,lap=1,best=0,started=false,since=0,finish=null,left=3,why='',showTill=0,entry=0,confirmed=false,retry=0;
 const sync=()=>send({t:'race518',kind});
 function packet(p){
  if(!kind||kind!==p.kind)return;
  confirmed=true;why=p.why||'';
  if(why){retry=performance.now()+3500;return}
  if(p.done){
   finish=p;showTill=performance.now()+5500;last=next=0;lap=1;started=false
  }else{
   next=p.next;lap=p.lap;started=p.started;
   if(started){last=(next+courses[kind].gates.length-1)%courses[kind].gates.length;finish=null}
   since=performance.now()-p.elapsed
  }
  best=p.best||0
 }
 function tick(dt,hidden,viewer=m){
  const ride=patrol.rented&&courses[patrol.vehicle]?patrol.vehicle:null,now=performance.now();
  tracks.atv.visible=viewer.x<4&&viewer.z<115;tracks.ski.visible=viewer.x<10&&viewer.z>4;
  if(ride!==kind){
   kind=ride;last=next=entry=0;lap=1;best=0;confirmed=started=false;finish=null;left=3;why='';sync();retry=now+3500
  }
  if(!kind){hud.hidden=warning.hidden=true;arrow.visible=false;return}
  if((!confirmed||why)&&now>=retry){sync();retry=now+8000}
  const c=courses[kind];
  // A manual reset uses the original pickup, including mid-race.
  if(Math.hypot(m.x-c.entry[0][0],m.z-c.entry[0][1])<2.2)entry=0;
  left=countdown(kind,m.x,m.z,patrol.state?.air,left,dt);
  if(left<=0){left=3;patrol.respawn(gatePose(kind,last));entry=c.entry.length}
  if(!hud.isConnected)root.closest('#bw')?.querySelector('.rideHUD12')?.append(hud);
  hud.hidden=!!hidden;warning.hidden=!!hidden||left>=3;
  if(!warning.hidden&&warning.lastChild.textContent!==String(Math.ceil(left)))warning.lastChild.textContent=String(Math.ceil(left));
  let target=c.gates[next],guide='';
  if(entry<c.entry.length){
   if(beside(c.gates,m.x,m.z,c.radius,true))entry=c.entry.length;
   else for(let j=c.entry.length-1;j>=entry;j--){
    if(Math.hypot(c.entry[j][0]-m.x,c.entry[j][1]-m.z)<6){entry=j+1;break}
   }
   if(entry<c.entry.length){target=c.entry[entry];guide=kind==='ski'?'Follow teal buoys':'Join the dirt track'}
  }
  // Follow the track in the direction of travel from the dirt access road
  // to the chequered line. A direct bearing would cut across open sand.
  if(!started&&!guide&&kind==='atv'&&entry>=c.entry.length){
   let idx=0,dist=Infinity;
   for(let i=0;i<c.gates.length;i++){
    const [x,z]=c.gates[i],d=Math.hypot(m.x-x,m.z-z);
    if(d<dist){idx=i;dist=d}
   }
   if(idx>=4&&idx<11){
    target=c.gates[idx+1];guide='Follow the dirt track'
   }
  }
  arrow.visible=!hidden;
  arrow.position.set(target[0],2.1+.17*Math.sin(now*.004),target[1]);
  arrow.rotation.y=Math.atan2(cam.position.x-target[0],cam.position.z-target[1]);
  const a=Math.atan2(target[0]-m.x,m.z-target[1])-m.yaw;
  const dir=['↑','↗','→','↘','↓','↙','←','↖'][(Math.round(a*4/Math.PI)%8+8)%8];
  const to=next?'Gate '+next+'/'+(c.gates.length-1):started?'Finish line':'Start line';
  const label=finish&&now<showTill?'Finish '+timeText(finish.elapsed)+(finish.award?'  +75 tickets':''):why?'Race sync pending':!confirmed?'Connecting to race…':started?'Lap '+lap+'/'+c.laps+'   '+timeText(now-since):guide||'Ride through the start';
  const msg=label+'   '+dir+' '+(guide?'Path':to)+'\nBest '+(best?timeText(best):'—')+(kind==='ski'?'   •   75 first finish daily':'   •   Time trial');
  if(hud.textContent!==msg)hud.textContent=msg
 }
 signal.addEventListener('abort',()=>{hud.remove();warning.remove()},{once:true});
 return {packet,tick,sync,dispose(){
  hud.remove();warning.remove();
  for(const mesh of [tracks.ski,arrow]){
   mesh.removeFromParent();mesh.geometry.dispose();
   for(const m of [mesh.material].flat())m?.dispose()
  }
 },get kind(){return kind}}
}
