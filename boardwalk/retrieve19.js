import {toyKind33} from './paws-stock33.js';
import {target22,bounce22} from './fetch-flight22.js';
// Short local paths on the same walking surfaces used by the dog. First
// try a direct path, then A* only for obstructed legs of a retrieval.
const hypot=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const offsets=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
function line(a,b,valid){
 const steps=Math.max(1,Math.ceil(hypot(a,b)/.052));
 let y=a.y;
 for(let i=1;i<=steps;i++){
  const f=valid(a.x+(b.x-a.x)*i/steps,a.z+(b.z-a.z)*i/steps,y);
  if(!f||Math.abs(f[0]-y)>.232)return false;
  y=f[0]
 }
 return Math.abs(y-b.y)<.23
}
function route(a,b,valid){
 if(line(a,b,valid))return [b];
 const step=.29,seen=new Map(),queue=[];
 function add(n){
  let k=queue.length;queue.push(n);
  while(k){const prev=(k-1)>>1;if(queue[prev].rank<=n.rank)break;
   queue[k]=queue[prev];k=prev
  }
  queue[k]=n
 }
 function pop(){
  const best=queue[0],last=queue.pop();
  if(queue.length){
   let k=0;
   for(;;){
    let child=k*2+1;if(child>=queue.length)break;
    if(queue[child+1]?.rank<queue[child].rank)child++;
    if(last.rank<=queue[child].rank)break;
    queue[k]=queue[child];k=child
   }
   queue[k]=last
  }
  return best
 }
 add({x:a.x,y:a.y,z:a.z,i:0,j:0,cost:0,rank:0});
 for(let n=0;n<900&&queue.length;n++){
  const u=pop();
  if((hypot(u,b)<.66||n%12===1)&&line(u,b,valid)){
   const route=[b];
   for(let v=u;v.parent;v=v.parent)if(!line(v.parent,route[0],valid))route.unshift(v);
   return route
  }
  for(const [dx,dz] of offsets){
   const i=u.i+dx,j=u.j+dz,x=a.x+i*step,z=a.z+j*step;
   const y=valid(x,z,u.y)?.[0];if(y==null||Math.abs(y-u.y)>.235)continue;
   const key=(i*512+j)*256+Math.round(y*4),cost=u.cost+step*(dx&&dz?1.4142:1);
   if((seen.get(key)??Infinity)<=cost+.00001)continue;
   const point={x,y,z,i,j,parent:u,cost,rank:cost+1.12*Math.hypot(x-b.x,z-b.z)};
   if(!line(u,point,valid))continue;
   seen.set(key,cost);add(point)
  }
 }
}
export function throw19(p,player,m,t,valid,room,aim){
 const q=p.g.position,sku=toyKind33(p.kit?.gear?.toy?.sku)||'tennis';
 const f=aim||target22(m,5.4,valid,sku,room);
 const from=player.model.toyGrip20?.(q.clone(),sku)||player.model.grip(q.clone());
 Object.assign(f,{start:t,from,release:aim?0:.16,room});
 bounce22(f,valid,sku);
 const {landing}=f,{x,z}=landing;
 let path=route(q,landing,valid);
 if(!path){
  // Retry through the last valid heel position after a reconnect.
  if(line(q,m,valid))path=[{x:m.x,y:m.y,z:m.z},f.impact,landing];
  else{
   const trail=p.trail.find(point=>line(q,point,valid)&&line(point,m,valid));
   if(trail)path=[trail,{x:m.x,y:m.y,z:m.z},f.impact,landing];
   else{q.set(m.x,m.y,m.z);path=[f.impact,landing]}
  }
 }
 return Object.assign(f,{path,owner:{x:m.x,y:m.y,z:m.z},r:Math.atan2(x-q.x,z-q.z),next:t+.45})
}
// Plan once, using the same ground and collision checks as fetch. Walk
// around the owner's feet before turning to latch onto the second knot.
export function tug20(p,m,valid,room){
 const q=p.g.position,owner={x:m.x,y:m.y,z:m.z,yaw:m.yaw};
 const around=(x,z,y)=>Math.hypot(x-m.x,z-m.z)<.41?null:valid(x,z,y);
 for(const range of [p.key==='french_bulldog'?1.34:1.65,1.28]){
  for(const delta of [.10,-.21,.38,-.58,.74,-.95,1.18]){
   const a=m.yaw+delta,x=m.x+range*Math.sin(a),z=m.z-range*Math.cos(a);
   const y=valid(x,z,m.y)?.[0],point={x,y,z};
   if(y==null||Math.abs(y-m.y)>.19||!line(m,point,valid))continue;
   const path=(hypot(q,m)>.44&&route(q,point,around))||route(q,point,valid);
   if(path)return {owner,point,path,room,bite:0,pull:0,age:0}
  }
 }
}
export function pull20(p,dt,valid){
 const s=p.tug20,q=p.g.position;
 const goal=s.path[0],stop={r:p.g.rotation.y,speed:0};
 if(goal){
  const d=hypot(q,goal),step=Math.min(d,dt*3.35),r=Math.atan2(goal.x-q.x,goal.z-q.z);
  const x=q.x+step*Math.sin(r),z=q.z+step*Math.cos(r),y=valid(x,z,q.y)?.[0];
  if(y==null||Math.abs(y-q.y)>.235){p.tug20=null;return stop}
  q.set(x,y,z);if(d<=step+.001)s.path.shift();
  return {r,speed:step/Math.max(.001,dt)}
 }
 // Give the dog a beat to turn. The tether itself follows both skeletons.
 s.age+=dt;
 if(s.age>=5)return {...stop,complete:true};
 s.bite=Math.min(1,Math.max(0,(s.age-.15)/.25),(5-s.age)/.34);
 s.bite=s.bite*s.bite*(3-2*s.bite);
 const a=s.age*6.5;
 s.pull=.79*Math.sin(a)+.21*Math.sin(a*2.31);
 const r=Math.atan2(s.owner.x-q.x,s.owner.z-q.z);
 const shift=s.bite*.07*s.pull,x=s.point.x-shift*Math.sin(r),z=s.point.z-shift*Math.cos(r);
 const y=valid(x,z,q.y)?.[0];if(y!=null&&Math.abs(y-q.y)<.1)q.set(x,y,z);
 return {r:r+.114*Math.sin(a*1.4)*s.bite,speed:0}
}
function return22(p,m,valid){
 const span=p.key==='french_bulldog'?.76:.965;
 const q=p.g.position;
 // Face the owner at a muzzle-to-palm distance. Try adjacent positions
 // if furniture is blocking the ideal sit or there is a step in the way.
 for(const offset of [0,.27,-.27,.59,-.59,.93,-.93,1.43,-1.43,2.35,-2.35,Math.PI]){
  const a=m.yaw+offset,x=m.x+span*Math.sin(a),z=m.z-span*Math.cos(a),y=valid(x,z,m.y)?.[0];
  if(y==null||Math.abs(y-m.y)>.14||!line(m,{x,y,z},valid))continue;
  const plan=route(q,{x,y,z},valid);
  if(plan)return plan
 }
 return route(q,m,valid)
}
export function chase19(p,m,t,dt,valid){
 const f=p.fetch17,q=p.g.position,age=t-f.start;
 const stop={r:p.g.rotation.y,speed:0};
 if(age<(f.island70?f.release:.17))return {r:f.r,speed:0};
 if(!f.caught&&age>=f.release+f.travel-.035&&hypot(q,f.landing)<.165&&Math.abs(q.y-f.landing.y)<.23){
  f.caught=t;f.path=[];f.next=0;f.speed=.5
 }
 if(f.caught&&t-f.caught<.2)return stop;
 if(f.caught&&f.praise22!=null){
  // Never lock the player's movement for a cosmetic interaction.
  if(hypot(m,f.owner)>.24||Math.abs(m.y-f.owner.y)>.23||Math.abs(m.yaw-f.owner.yaw)>.48){
   if(f.praise22>=1.04)return {...stop,complete:true};
   f.praise22=null;f.next=0
  }else{
   f.praise22+=dt;
   if(f.praise22>=3.15)return {...stop,complete:true};
   return {r:Math.atan2(m.x-q.x,m.z-q.z),speed:0,sit:true}
  }
 }
 if(t>=f.next&&(f.blocked||f.caught&&(!f.path.length||hypot(m,f.owner)>.16||Math.abs(m.y-f.owner.y)>.18||Math.abs(m.yaw-f.owner.yaw)>.2))){
  f.owner={x:m.x,y:m.y,z:m.z,yaw:m.yaw};f.next=t+.21;
  const plan=f.caught?return22(p,m,valid):route(q,f.landing,valid);
  if(plan){f.path=plan;f.blocked=false}
 }
 const goal=f.path[0];
 if(!goal||f.blocked)return stop;
 const d=hypot(q,goal),r=Math.atan2(goal.x-q.x,goal.z-q.z);
 if(f.caught&&f.path.length===1&&d<.045&&hypot(q,m)<1.32&&Math.abs(q.y-m.y)<.25&&!m.moving&&line(q,m,valid)){
  f.praise22=0;f.owner={x:m.x,y:m.y,z:m.z,yaw:m.yaw};p.cueAt=t;
  return {r:Math.atan2(m.x-q.x,m.z-q.z),speed:0,sit:true}
 }
 const cap=f.caught?7.1:6.2;
 const desired=f.path.length===1?Math.min(cap,Math.sqrt(32*d)):cap;
 f.speed=Math.min(desired,(f.speed||1)+dt*18);
 const step=Math.min(d,dt*f.speed);
 const x=q.x+step*Math.sin(r),z=q.z+step*Math.cos(r);
 const y=valid(x,z,q.y)?.[0];
 if(y==null||Math.abs(y-q.y)>.235||!line(q,{x,y,z},valid)){f.blocked=true;return stop}
 q.set(x,y,z);
 if(d<=step+.001)f.path.shift();
 return {r,speed:step/Math.max(.001,dt)}
}
