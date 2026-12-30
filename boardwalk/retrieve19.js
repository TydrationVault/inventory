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
// At a wall a throw glances to the nearest long playable lane. In a
// confined corner a short lob always lands on the current floor.
export function throw19(p,player,m,t,valid,room){
 let best=-1,landing={x:m.x,y:m.y,z:m.z};
 for(const angle of [0,.32,-.32,.68,-.68,1.04,-1.04,1.45,-1.45,1.85,-1.85,2.4,-2.4,Math.PI]){
  const s=Math.sin(m.yaw+angle),c=Math.cos(m.yaw+angle),weight=(1+Math.abs(angle)*.73);
  if(6.1/weight<=best)break;
  let y=m.y;
  for(let j=1;j<=121;j++){
   const d=j*.05,x=m.x+s*d,z=m.z-c*d,f=valid(x,z,y);
   if(!f||Math.abs(f[0]-y)>.23)break;
   y=f[0];
   if(d/weight>best){best=d/weight;landing={x,y,z}}
  }
 }
 const {x,y,z}=landing,q=p.g.position;
 let path=route(q,landing,valid);
 if(!path){
  // Retry through the last valid heel position after a reconnect.
  if(line(q,m,valid))path=[{x:m.x,y:m.y,z:m.z},landing];
  else{
   const trail=p.trail.find(point=>line(q,point,valid)&&line(point,m,valid));
   if(trail)path=[trail,{x:m.x,y:m.y,z:m.z},landing];
   else{q.set(m.x,m.y,m.z);path=[landing]}
  }
 }
 return {start:t,from:player.model.grip(q.clone()),target:q.clone().set(x,y+.075,z),
  landing,path,room,owner:{x:m.x,y:m.y,z:m.z},r:Math.atan2(x-q.x,z-q.z),next:t+.45}
}
export function chase19(p,m,t,dt,valid){
 const f=p.fetch17,q=p.g.position,age=t-f.start;
 const stop={r:p.g.rotation.y,speed:0};
 if(age<.24)return {r:f.r,speed:0};
 if(!f.caught&&age>.88&&hypot(q,f.landing)<.16&&Math.abs(q.y-f.landing.y)<.23){
  f.caught=t;f.path=[];f.next=0
 }
 if(f.caught&&t-f.caught>.23&&hypot(q,m)<.95&&Math.abs(q.y-m.y)<.26&&line(q,m,valid))return {...stop,complete:true};
 if(f.caught&&t-f.caught<.2)return stop;
 if(t>=f.next&&(f.blocked||f.caught&&(!f.path.length||hypot(m,f.owner)>.45||Math.abs(m.y-f.owner.y)>.28))){
  f.owner={x:m.x,y:m.y,z:m.z};f.next=t+.32;
  const plan=route(q,f.caught?f.owner:f.landing,valid);
  if(plan){f.path=plan;f.blocked=false}
 }
 const goal=f.path[0];
 if(!goal||f.blocked)return stop;
 const d=hypot(q,goal),r=Math.atan2(goal.x-q.x,goal.z-q.z);
 f.speed=Math.min(f.caught?6.8:5.8,(f.speed||1)+dt*18);
 const step=Math.min(d,dt*f.speed);
 const x=q.x+step*Math.sin(r),z=q.z+step*Math.cos(r);
 const y=valid(x,z,q.y)?.[0];
 if(y==null||Math.abs(y-q.y)>.235||!line(q,{x,y,z},valid)){f.blocked=true;return stop}
 q.set(x,y,z);
 if(d<=step+.001)f.path.shift();
 return {r,speed:step/Math.max(.001,dt)}
}
