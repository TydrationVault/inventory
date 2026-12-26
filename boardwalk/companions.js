import * as T from './three.js?v=18a1fb25';
import {person,dispose} from './person.js?v=18a1fb25';
import {petArt} from './pet-art.js?v=18a1fb25';
import {batch,sign} from './tackle.js?v=18a1fb25';

export const breeds={german_shepherd:'shepherd',golden_retriever:'golden',labrador:'labrador',french_bulldog:'frenchie',rottweiler:'rottweiler'};
export const collars=['#F05948','#F5AC35','#18B7A0','#3092E0','#B675D5','#F485A5','#344053','#F3E8D6'];
export function lesson({scene,m,signal,audio,refresh}){
 const booth=new T.Group(),shep=petArt('shepherd',{signal}),hand=new T.Vector3();
 booth.position.set(-2.25,2,23);scene.add(booth);booth.add(shep.group);
 shep.collar('','#1c9185');shep.group.position.set(.60,0,-.92);shep.group.rotation.y=-.578;
 const b=batch(),wood=0x996338,sun=0xffba47;
 for(const i of [-1,1]){
  b.box(-.83,1.39,i*1.5-.27,.11,2.78,.11,wood);
  b.box(.06,2.75,i*1.5-.27,1.93,.09,.08,wood);
  b.box(.14,2.39,i*1.5-.27,1.77,.41,.08,0x184b54);
  const g=new T.Group();g.rotation.y=i===1?Math.PI:0;g.position.set(.14,2.39,i*1.55-.27);
  booth.add(g);sign(g,1.76,.40,0,0,0,'PET TRAINER')
 }
 for(let i=0;i<10;i++)b.box(.06,2.83,i*.31-1.67,2.05,.12,.31,i%2?0x24958c:0xfef5d8);
 b.box(-.84,1.38,-.27,.085,2.65,2.97,0x116261);
 b.box(.12,.013,-.28,1.83,.025,2.74,0x33787b);
 for(const x of [-.7,.94])b.box(x,.03,-.28,.03,.015,2.61,sun);
 const logo=new T.Group();logo.rotation.y=-Math.PI/2;logo.position.set(-.78,2.03,-.27);booth.add(logo);
 sign(logo,2.56,.52,0,0,0,'PET TRAINER');
 // Brass paw prints flank the training mat.
 for(const z of [-1.32,.77]){
  const pad=(y,w,r)=>b.tube(-.792,y,z+w,-.775,y,z+w,r,r,sun,14);
  pad(1.34,0,.13);pad(1.49,-.158,.056);pad(1.565,-.054,.057);pad(1.565,.054,.057);pad(1.49,.158,.056)
 }
 b.mesh(booth);
 const treat=new T.Group(),u=batch();scene.add(treat);treat.visible=false;
 u.box(0,0,0,.18,.046,.046,0xf5d192);
 for(const x of [-.09,.09])for(const y of [-.026,.026])u.box(x,y,0,.05,.048,.05,0xffe2a8);
 u.mesh(treat);
 let trainer,stopped=false,clock=0,last=-60;
 person({body:'fem',skin:'#c7865e',hair:'ponytail',hat:'cap',hatColor:'#0d5863',hairColor:'#54332a',top:'tee',topColor:'#0e8278',bottom:'jeans',bottomColor:'#293349',shoes:'sneakers'},signal).then(p=>{
  if(stopped||signal.aborted){dispose(p.group);return}
  trainer=p;const bag=batch();bag.box(.18,.95,.105,.175,.16,.125,0x573d2f);bag.box(.18,.995,.174,.18,.045,.018,sun);
  bag.mesh(p.group);p.group.rotation.y=2.564;booth.add(p.group);refresh()
 }).catch(e=>{if(!signal.aborted)console.warn('Trainer',e.message)});
 return {
  tick(time,dt,quiet){
   const r=Math.hypot(m.x+2.25,m.z-23);
   if(r>30||!trainer){treat.visible=false;return}
   const old=clock;clock=(clock+dt)%12;
   if(r<7&&!quiet&&time-last>35&&(old>clock||old===0)&&audio.trainer?.())last=time;
   trainer.act('train',clock);trainer.update(dt,0,0);
   shep.update(dt,clock<.72?'idle':clock<2.95?'sit':clock<4.23?'spin':clock<5.9?'happy':clock<7.45?'eat':clock<9.2?'sit':'idle');
   treat.visible=clock>=4.92&&clock<6.35;
   if(treat.visible)treat.position.copy(trainer.grip(hand))
  },
  dispose(){stopped=true;shep.dispose();dispose(booth);dispose(treat)}
 }
}

// World-space rendering, per-place metre coordinates on the wire. Appearance
// comes only from a checked account record, never from movement packets.
export function companions({scene,signal,me,m,others,valid,surface,street},town){
 const pets=new Map(),dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 let last=-1,prior='',until=0,cmd='',seconds=0,anchor;
 function remove(id){const p=pets.get(id);if(p){p.rig.dispose();pets.delete(id)}}
 function set(id,d){
  id=String(id);
  if(!Object.hasOwn(breeds,d?.k)){remove(id);return}
  let p=pets.get(id);
  if(!p||p.key!==d.k||p.id!==d.id){
   remove(id);if(pets.size>=6)return;
   const rig=petArt(breeds[d.k],{signal});
   scene.add(rig.group);rig.group.visible=false;
   pets.set(id,p={rig,key:d.k,id:d.id,g:rig.group,trail:[]});
   if(id===me){cmd='';prior=''}
  }
  p.rig.collar(d.n||'',collars[d.c]||null)
 }
 function recv(id,d,a){
  const p=pets.get(String(id));if(!p||String(id)===me||!Array.isArray(d)||d.length!==5||!d.every(Number.isFinite))return;
  const pos=town.world({x:d[0],y:d[1],z:d[2]});
  const bed=town.room?.bed;
  // The room service already supports stationary pets. A settled dog at
  // this exact raised cushion lies down, including on a visitor's first frame.
  const sleeping=bed&&!town.room.preview&&d[4]===0&&dist(pos,bed)<.025&&Math.abs(pos.y-bed.y-bed.height)<.025;
  const f=(town.room?.preview?street.valid:valid)(pos.x,pos.z);
  if(!sleeping&&(!f||town.room&&!town.room.preview&&Math.abs(f[0]-pos.y)>.25))return;
  if(p.bedded&&!sleeping)p.g.visible=false;
  p.bedded=sleeping;
  if(sleeping&&pets.get(me)?.rest&&String(id)<me)action('');
  p.aim={...pos,r:d[3],g:d[4]};
  if(a!==undefined){p.a=a;p.end=seconds+(a==='sit'?120:2)}
 }
 function action(a,duration=2){
  const p=pets.get(me);
  if(p?.rest){
   if(p.rest.onBed)p.g.visible=false;
   p.rest=null;p.trail.length=0
  }
  cmd=a;until=seconds+duration;anchor={...m};prior=''
 }
 // A destination can be close in plan view but behind the staircase
 // railing or on another floor. Check the whole route against the home's
 // walkable floor and follow the owner's recent path around tight corners.
 function path(a,b){
  const n=Math.ceil(dist(a,b)/.115);
  let y=surface(a.x,a.z)?.[0];if(y==null)return false;
  for(let i=1;i<=n;i++){
   const f=valid(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n);
   if(!f||Math.abs(f[0]-y)>.16)return false;
   y=f[0]
  }
  return true
 }
 // Compute once per command, never per frame. All edges are tested against
 // the real walking surface, including the narrow cottage stair landings.
 function toBed(start,end){
  const queue=[{x:start.x,z:start.z,i:0,j:0}],seen=new Set([0]);
  for(let n=0;n<queue.length&&n<11000;n++){
   const u=queue[n];
   if((n===0||dist(u,end)<.55)&&path(u,end)){
    const route=[end];
    for(let v=u;v.parent;v=v.parent)if(!path(v.parent,route[0]))route.unshift(v);
    return route
   }
   for(const [di,dj] of [[0,1],[0,-1],[1,0],[-1,0],[1,1],[-1,1],[-1,-1],[1,-1]]){
    const i=u.i+di,j=u.j+dj,k=i*256+j;
    if(seen.has(k))continue;
    const v={x:start.x+i*.20,z:start.z+j*.20,i,j,parent:u};
    if(path(u,v)){seen.add(k);queue.push(v)}
   }
  }
 }
 function rest(){
  const p=pets.get(me),room=town.room,bed=room?.bed;
  if(!bed||room.preview||!p)return 'Call a dog inside first.';
  if(p.rest){action('');return ''}
  if([...pets.values()].some(q=>q.bedded))return 'Another dog is using the bed.';
  if(dist(m,bed)>14.7)return 'Move closer to the pet bed first.';
  const route=toBed(p.g.visible?p.g.position:m,bed.entry);
  if(!route)return 'Bring your dog closer to the bed first.';
  action('');p.rest={route,progress:0};
  return ''
 }
 function bedStep(p,bed,dt){
  const q=p.g.position,s=p.rest;
  if(!p.g.visible){q.set(m.x,m.y,m.z);p.g.visible=true}
  if(s.route.length){
   const goal=s.route[0],d=dist(q,goal),step=Math.min(d,dt*2.45);
   const r=Math.atan2(goal.x-q.x,goal.z-q.z);
   q.x+=step*Math.sin(r);q.z+=step*Math.cos(r);
   q.y=surface(q.x,q.z)[0];
   if(d<=step+.0001)s.route.shift();
   return {speed:2.45,r}
  }
  s.onBed=true;
  const t=s.progress=Math.min(1,s.progress+dt/.47);
  q.x=bed.x;q.z=bed.entry.z+(bed.z-bed.entry.z)*t;
  q.y=bed.y+bed.height*t+.17*Math.sin(Math.PI*t);
  return {speed:t<1?1.65:0,r:bed.yaw}
 }
 function atHome(p,q,o,goal,face){
  const trail=p.trail;
  if(!trail.length||dist(o,trail[0])>.15){
   trail.unshift({x:o.x,z:o.z,r:Math.PI-face});if(trail.length>42)trail.pop()
  }
  if(!path(o,goal)||dist(o,goal)<.39){
   for(const angle of [0,.72,-.72,1.57,-1.57,2.48,-2.48,Math.PI]){
    const a=face+angle,b={x:o.x-.84*Math.sin(a),z:o.z+.84*Math.cos(a),r:Math.PI-face};
    if(path(o,b)){goal=b;break}
   }
  }
  if(!p.g.visible||path(q,goal))return goal;
  for(const waypoint of trail)if(dist(q,waypoint)>.086&&path(q,waypoint))return waypoint;
  // A late remote sample, respawn or reconnect can skip the whole route.
  // Reappear only on a verified clear spot on the owner's current floor.
  if(dist(q,o)>2.75){p.g.visible=false;return goal}
  return {x:q.x,z:q.z,r:goal.r}
 }
 function tick(t,dt){
  seconds=t;
  for(const [id,p] of pets){
   const self=id===me,o=self?m:others.get(id)?.position,g=p.g,q=g.position;
   if(!o||!town.present(id)){g.visible=false;continue}
   const outside=!self&&town.room?.preview;
   const floor=outside?street.surface:surface,footing=outside?street.valid:valid;
   const face=self?m.yaw:others.get(id).face;
   const s=Math.sin(face),c=Math.cos(face);
   let goal=p.aim,speed=0,r,sleeping=false;
   if(p.rest){
    ({speed,r}=bedStep(p,town.room.bed,dt));sleeping=p.rest.progress===1
   }else if(p.bedded){
    const b=town.room.bed;
    q.set(b.x,b.y+b.height,b.z);g.visible=true;r=b.yaw;sleeping=true
   }else{
   if(self||!goal||dist(o,goal)>15){
    if(self&&cmd&&(t>until||dist(anchor,o)>.95))cmd='';
    // The studio camera sits close against the rear wall. Keep the dog
    // beside its owner rather than between the camera and the owner.
    goal=!outside&&town.room?.tier===1?{x:o.x-.52*c+.29*s,z:o.z-.52*s-.29*c,r:Math.PI-face}:
     {x:o.x-.71*c-.81*s,z:o.z-.71*s+.81*c,r:Math.PI-face};
    if(self&&cmd&&g.visible)goal={x:q.x,z:q.z,r:Math.atan2(o.x-q.x,o.z-q.z)};
    if(!footing(goal.x,goal.z))goal={x:o.x+.69*c-.55*s,z:o.z+.69*s+.55*c,r:Math.PI-face};
    if(!footing(goal.x,goal.z))goal={x:o.x,z:o.z,r:Math.PI-face}
   }
   // A dog waits on the dry sand when its owner heads out to sea.
   if(!town.room||outside){
    const pose=self?town.surf?.pose:others.get(id)?.sea;
    if(pose==='paddle'||pose==='swim')goal={x:47.25,z:31.52,r:0}
   }
   if(town.room&&!outside)goal=atHome(p,q,o,goal,face);
   const d=dist(q,goal),snap=!g.visible||d>9;
   r=goal.r;
   if(snap){q.x=goal.x;q.z=goal.z;g.rotation.y=r}
   else if(d>.075){
    const step=Math.min(d,dt*Math.min(10.4,d*(self?5:9)));
    r=Math.atan2(goal.x-q.x,goal.z-q.z);
    const x=q.x+step*Math.sin(r),z=q.z+step*Math.cos(r);
    if(footing(x,z)){q.x=x;q.z=z;speed=step/Math.max(dt,.001)}
    else if((!town.room||outside)&&d>1.65){q.x=goal.x;q.z=goal.z}
   }
   q.y=(floor(q.x,q.z)||[o.y])[0];g.visible=true;
   }
   const a=r-g.rotation.y;g.rotation.y+=Math.atan2(Math.sin(a),Math.cos(a))*(1-Math.exp(-dt*11));
   const pose=sleeping?'lie':self?cmd:t<p.end?p.a:null,gait=speed>3.7?2:speed>.45?1:0;
   // Keep the existing wire gait codes while matching the stride to follow speed.
   const gaitName=gait===2?'run':speed>1.68?'trot':gait===1?'walk':null;
   p.rig.update(dt,gaitName||(pose==='wag'?'happy':pose||'idle'),speed);
   if(self&&t-last>=.21&&!town.room?.preview&&(!p.rest?.onBed||sleeping)){
    const l=town.local(q),d=[l.x,l.y,l.z,g.rotation.y,gait].map(x=>Math.round(x*100)/100);
    const msg=d.join('/')+pose;
    if((msg!==prior||sleeping&&t-last>4)&&town.sendPet?.(d,sleeping?'sit':pose||null)){last=t;prior=msg}
   }
  }
 }
 // Exterior entry is purely visual. Keep this approach separate from
 // the network trail, whose coordinates are already local to the room.
 function walkIn(dt,x,y,z,speed){
  const p=pets.get(me);if(!p)return;
  p.g.position.set(x,y,z);p.g.rotation.y=Math.PI;p.g.visible=true;
  p.rig.update(dt,'trot',speed)
 }
 function finishEntry(){
  const p=pets.get(me);if(p){p.g.visible=false;p.trail.length=0}
 }
 return {set,recv,remove,action,rest,get resting(){return !!pets.get(me)?.rest},tick,walkIn,finishEntry,get mine(){return pets.get(me)?.g},reset(){prior='';cmd='';last=-1;for(const p of pets.values()){p.g.visible=false;p.aim=null;p.a=null;p.end=0;p.trail.length=0;p.bedded=false;p.rest=null}},
 dispose(){for(const id of pets.keys())remove(id)}}
}
