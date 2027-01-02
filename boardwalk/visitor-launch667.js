import {westEdge146,eastEdge146,deckInset146} from './promenade-layout.js';
import * as land from './land.js?v=2612271115';
import {directions} from './directions.js';
import {swimLane24} from './seas.js?v=2612271115';
import {swimPath24} from './mission-route24.js';

export const flightSeconds=3.55;
export const chaseSpeed670=8.20;
export const swimSpeed670=3.6;
export const pursuitSwim671=14.2;
export const sprintStride671=3.28;
const tide=.045;
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const exits=[-95,-82,-75,-47,-41,-34,-29,-22,-15,-9,9,16,25,38,47,55,59,72,79,86];
export function landing(x,z){
 // A launch through either new stair opening can finish on dry sand.
 // Verify the whole route against the same floor as the other client.
 if(z>=-8.2&&z<60.15){
  if(x<westEdge146+deckInset146||x>eastEdge146-deckInset146)return
 }else if(x>89.6||x< -123.6||z< -26.8||z>178)return;
 const ground=land.valid(x,z);
 if(ground)return {x,y:ground[0],z};
 if(z>=60.18&&!land.surface(x,z)&&swimLane24(x,z))return {x,y:tide,z,swim:true}
}
// Use the same floor selector that the pedestrian will use after standing
// up. Passing the last feet height here permits some rail, underpass and
// raised prop transitions that a normal walker cannot traverse in reverse.
export function corridor130(from,to){
 let y=from.y;
 const dx=to.x-from.x,dz=to.z-from.z;
 const steps=Math.ceil(Math.hypot(dx,dz)/.045);
 for(let i=1;i<=steps;i++){
  const floor=land.valid(from.x+dx*i/steps,from.z+dz*i/steps);
  if(!floor||Math.abs(floor[0]-y)>.24)return false;
  y=floor[0]
 }
 return Math.abs(y-to.y)<.25
}
export function findLaunch(from,yaw){
 let best,range=0;
 for(const offset of [0,.5,-.5,1,-1,1.6,-1.6,Math.PI]){
  const dx=Math.sin(yaw+offset),dz=Math.cos(yaw+offset);
  let y=from.y,reach=0;
  for(let i=1;i<=280;i++){
   const d=i*.15,x=from.x+d*dx,z=from.z+d*dz;
   const ground=land.valid(x,z);
   if(!ground||z< -17.33&&from.z>=-17.33||Math.abs(ground[0]-y)>.24||Math.abs(ground[0]-from.y)>3.95)break;
   y=ground[0];reach=d
  }
  // Leave enough extra space to lie down and turn before a wall or edge.
  for(let d=reach-.9;d>range&&d>=.6;d-=.3){
   const x=from.x+d*dx,z=from.z+d*dz,ground=land.valid(x,z);
   if(!ground)continue;
   const clear=(u,v)=>Math.abs((land.valid(x+u,z+v)?.[0]??Infinity)-ground[0])<=.24;
   if(!clear(.32,0)||!clear(-.32,0)||!clear(0,.32)||!clear(0,-.32))continue;
   const spot={x,y:ground[0],z};
   if(!corridor130(spot,from))continue;
   best=spot;range=d;break
  }
  if(range>=8)return best
 }
 return best
}
export function returnPath(){
 const guide=directions(land);
 const distance=(from,path)=>{
  let length=0;
  for(const p of path){length+=gap(from,p);from=p}
  return length
 };
 return (from,to,swimming,exact=false)=>{
  const dist=gap(from,to);
  const offset=exact?0:Math.min(1,1.19/(dist||1));
  const x=to.x+(from.x-to.x)*offset;
  const z=to.z+(from.z-to.z)*offset;
  const floor=land.valid(x,z,to.y);
  const goal=floor&&Math.abs(floor[0]-to.y)<.25?{x,y:floor[0],z}:to;
  if(!swimming)return guide.shortest(from,goal)||[];
  const candidates=exits.map(x=>({x,z:59.76,y:0})).filter(q=>land.valid(q.x,q.z)?.[1]==='sand'&&swimLane24(q.x,60.5));
  const estimate=q=>gap(from,q)/swimSpeed670+gap(q,goal)/chaseSpeed670;
  candidates.sort((a,b)=>estimate(a)-estimate(b));
  let best=Infinity,path=[];
  for(const shore of candidates){
   if(estimate(shore)>=best)break;
   const landPath=guide.shortest(shore,goal);
   if(!landPath)continue;
   const waterPath=swimPath24(from,shore);
   if(!waterPath.length)continue;
   const duration=distance(from,waterPath)/swimSpeed670+distance(shore,landPath)/chaseSpeed670;
   if(duration<best){best=duration;path=[...waterPath,...landPath]}
  }
  return path
 }
}
export function escapePath670(from,victim,valid,plan){
 const away=Math.atan2(from.x-victim.x,from.z-victim.z);
 for(const range of [13,9,5]){
  for(const angle of [0,.5,-.5,1,-1,1.55,-1.55,2.1,-2.1]){
   const x=from.x+range*Math.sin(away+angle),z=from.z+range*Math.cos(away+angle);
   const ground=valid(x,z,from.y);
   if(!ground||Math.abs(ground[0]-from.y)>1.6)continue;
   const path=plan(from,{x,y:ground[0],z},false),first=path[0];
   if(!first||gap(first,victim)<gap(from,victim)-.10)continue;
   let prev=from,length=0;
   for(const point of path){length+=gap(prev,point);prev=point}
   if(length<range*1.55+1)return path
  }
 }
 return []
}
