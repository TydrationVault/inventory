// Shared dry-sand handoff. Both legs meet at one traversable shoreline
// point rather than independently aiming at the nearest landmark.
import {valid} from './land.js?v=2612271115';
import {swimLane24} from './seas.js?v=2612271115';
export const gearDepth24={gearEast:7.05,gearMid:8.12,gearFar:8.12};
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function shore24(from,to){
 let best=Infinity,shore;
 for(const x of [-95,-82,-75,-47,-41,-34,-29,-22,-15,-9,9,16,25,38,47,55,59,72,79,86]){
  const p={x,z:59.76};
  const d=gap(from,p)+gap(p,to);
  if(d<best&&valid(x,p.z)?.[1]==='sand'&&swimLane24(x,p.z)&&swimLane24(x,60.5)){best=d;shore=p}
 }
 return shore||{x:20,z:59.76}
}
export const wet24=p=>({x:p.x,z:p.z,water:true,y:-(p.depth||0)||0});
const steps=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]];
// Interaction targets can sit inside a moored hull. End the path within
// reach on its near side. Also handles a player pressed against a collider.
function approach(p,other,open){
 if(open(p.x,p.z))return {x:p.x,z:p.z};
 const a=Math.atan2(other.z-p.z,other.x-p.x);
 for(let r=.18;r<2.4;r+=.18)for(let i=0;i<16;i++){
  const theta=a+(i%2?-1:1)*Math.ceil(i/2)*Math.PI/8;
  const x=p.x+r*Math.cos(theta),z=p.z+r*Math.sin(theta);
  if(open(x,z))return {x,z}
 }
}
// Bounded A* for off-course riders and swimmers. Every edge and shortcut
// is sampled against the same clearance rules used by that movement mode.
export function routeAround24(from,to,open,step=1.8){
 const start=approach(from,to,open),end=approach(to,from,open);
 if(!start||!end)return [];
 const clear=(a,b)=>{
  const n=Math.ceil(gap(a,b)/.22);
  for(let i=1;i<n;i++)if(!open(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n))return false;
  return true
 };
 const route=gap(from,start)>.01?[start]:[];
 if(clear(start,end))return [...route,end];
 const first={...start,i:0,j:0,g:0,f:gap(start,end)};
 const queue=[first],seen=new Map([[0,first]]);
 while(queue.length&&seen.size<4200){
  let n=0;
  for(let k=1;k<queue.length;k++)if(queue[k].f<queue[n].f)n=k;
  const a=queue[n];queue[n]=queue[queue.length-1];queue.pop();
  if(a.closed)continue;
  a.closed=true;
  if((gap(a,end)<step*2||seen.size%11===0)&&clear(a,end)){
   const chain=[end];for(let p=a;p!==first;p=p.prev)chain.push(p);
   let cursor=start;
   while(chain.length){
    let k=0;while(k<chain.length-1&&!clear(cursor,chain[k]))k++;
    cursor=chain[k];route.push({x:cursor.x,z:cursor.z});chain.length=k
   }
   return route
  }
  for(const [di,dj] of steps){
   const i=a.i+di,j=a.j+dj,key=i+j*16384,g=a.g+step*(di*dj?Math.SQRT2:1),old=seen.get(key);
   if(old&&(old.closed||old.g<=g))continue;
   const p={i,j,x:start.x+i*step,z:start.z+j*step,g,prev:a};
   if(!open(p.x,p.z)||!clear(a,p))continue;
   if(old)old.closed=true;
   // Octile distance for the eight movement directions. Break grid ties
   // toward the goal so long crossings do not fan out over the whole bay.
   const dx=Math.abs(p.x-end.x),dz=Math.abs(p.z-end.z);
   p.f=g+(Math.max(dx,dz)+(Math.SQRT2-1)*Math.min(dx,dz))*1.0001;
   seen.set(key,p);queue.push(p)
  }
 }
 return []
}
// Player motion invalidates a cached course. Rounding a corner or changing
// objectives re-evaluates it immediately, including while a quest is pinned.
export function waterPlanner24(open,step){
 let last;
 return (from,to)=>{
  if(last&&to.x===last.x&&to.z===last.z&&to.depth===last.depth&&
     gap(from,last.start)<.48&&gap(from,last.path[0])>.7)return last.path;
  const route=routeAround24(from,to,open,step);
  if(!route.length)return [];
  const path=route.map(wet24);
  if(to.depth)path[path.length-1].y=-to.depth;
  last={x:to.x,z:to.z,depth:to.depth,start:{x:from.x,z:from.z},path};
  return path
 }
}
export const swimPath24=waterPlanner24(swimLane24);
