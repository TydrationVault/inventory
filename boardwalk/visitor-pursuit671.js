import {swimLadders} from './courses518.js';
import {routeAround24} from './mission-route24.js';
import {airClear671,surface,valid} from './land.js?v=2612271115';
import {chaseSpeed670,pursuitSwim671} from './visitor-launch667.js';
import {trailWater671} from './visitor-trail671.js';

const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const tide=.045;
const wet=(x,z)=>({x,y:tide,z,swim:true});
const ground=(x,z)=>{
 const f=valid(x,z);
 return f&&{x,y:f[0],z}
};
export function directPursuit671(a,b,swimming){
 if(swimming!==!!b.swim||b.air)return false;
 const count=Math.max(1,Math.ceil(gap(a,b)/(swimming?.24:.13)));
 let y=a.y;
 for(let i=1;i<=count;i++){
  const x=a.x+(b.x-a.x)*i/count,z=a.z+(b.z-a.z)*i/count;
  if(swimming){
   if(!trailWater671(x,z))return false
  }else{
   const f=valid(x,z,y);
   if(!f||Math.abs(f[0]-y)>.24)return false;
   y=f[0]
  }
 }
 return swimming||Math.abs(b.y-y)<.26
}
const water=(a,b)=>directPursuit671(a,b,true)?[b]:routeAround24(a,b,trailWater671,1.2).map(q=>wet(q.x,q.z));
function land(plan,a,b){
 if(directPursuit671(a,b,false))return [b];
 const path=plan(a,b,false,true);
 if(path.length||Math.abs(a.y-b.y)>.22)return path;
 return routeAround24(a,b,(x,z)=>{
  const f=valid(x,z,a.y);
  return !!f&&Math.abs(f[0]-a.y)<.23
 },.69).map(p=>({x:p.x,y:valid(p.x,p.z,a.y)[0],z:p.z}));
}
const shores=[-114,-97,-83,-75,-48,-41,-34,-29,-22,-15,-9,9,16,25,38,48,55,64,73,82,88];
function shoreCrossings(a,b){
 return [...new Set([...shores,a.x,b.x].filter(x=>x>=-123.8&&x<=89.8))].flatMap(x=>{
  const foot=ground(x,59.78),w=wet(x,60.52);
  return foot&&foot.y<.28&&trailWater671(x,59.78)&&directPursuit671(w,wet(x,59.78),true)?[[foot,w]]:[]
 })
}
function ladderCrossings(){
 return swimLadders.flatMap(([x,z,X,Z])=>{
  const foot=ground(X,Z),d=Math.hypot(x-X,z-Z);
  if(!foot||!d)return [];
  const u=(x-X)/d,v=(z-Z)/d;
  for(const r of [1.55,1.85,2.15]){
   const w=wet(x+r*u,z+r*v);
   if(!trailWater671(w.x,w.z))continue;
   const y=foot.y+1.08;
   const top={x:w.x,y,z:w.z,air:true,climb:true},over={x:X,y,z:Z,air:true,climb:true};
   return [[foot,w,[top,over,foot]]]
  }
  return []
 })
}
function jumps(from,target){
 const candidates=[];
 if(from.y<.55)return candidates;
 const a=Math.atan2(target.x-from.x,target.z-from.z);
 for(const off of [0,.42,-.42,.85,-.85,1.38,-1.38,2.1,-2.1,Math.PI]){
  const dx=Math.sin(a+off),dz=Math.cos(a+off);
  let takeoff=from;
  for(let i=1;i<=18;i++){
   const x=from.x+i*.39*dx,z=from.z+i*.39*dz;
   const f=ground(x,z);
   if(f&&Math.abs(f.y-from.y)<.32){takeoff=f;continue}
   if(surface(x,z,from.y)?.[0]>from.y+.3)break;
   for(const travel of [2.8,3.65,4.5]){
    const w=wet(takeoff.x+travel*dx,takeoff.z+travel*dz);
    if(!trailWater671(w.x,w.z)||surface(w.x,w.z)?.[0]>.42)continue;
    const arc=[];
    for(let j=1;j<12;j++){
     const t=j/12,x=takeoff.x+(w.x-takeoff.x)*t,z=takeoff.z+(w.z-takeoff.z)*t,y=takeoff.y*(1-t*t)+1.72*Math.sin(Math.PI*t);
     if(!airClear671(x,z,y))break;
     arc.push({x,y,z,air:true})
    }
    if(arc.length===11){candidates.push([takeoff,w,[...arc,w]]);break}
   }
   break
  }
 }
 return candidates
}
function duration(from,path){
 let time=0;
 for(const p of path){
  time+=Math.hypot(p.y-from.y,gap(from,p))/(p.swim?pursuitSwim671:chaseSpeed670);
  from=p
 }
 return time
}
export function pursuitPath671(plan,from,target,swimming){
 if(directPursuit671(from,target,swimming))return [target];
 if(swimming&&target.swim)return water(from,target);
 if(!swimming&&!target.swim)return land(plan,from,target);
 const crossing=shoreCrossings(from,target);
 const wetFirst=swimming;
 if(wetFirst&&target.y>.55)crossing.push(...ladderCrossings());
 if(!wetFirst)crossing.push(...jumps(from,target));
 const start=leg=>leg[wetFirst?1:0],end=leg=>leg[wetFirst?0:1];
 const low=leg=>gap(from,start(leg))/(wetFirst?pursuitSwim671:chaseSpeed670)+gap(end(leg),target)/(wetFirst?chaseSpeed670:pursuitSwim671);
 crossing.sort((a,b)=>low(a)-low(b));
 let best=[],cost=Infinity;
 for(const leg of crossing){
  if(low(leg)>=cost)break;
  const [foot,w,arc]=leg;
  const dry=wetFirst?land(plan,foot,target):land(plan,from,foot);
  if(!dry.length&&gap(wetFirst?foot:from,wetFirst?target:foot)>.12)continue;
  const swim=wetFirst?water(from,w):water(w,target);
  if(!swim.length)continue;
  const path=wetFirst?[...swim,...(arc||[wet(foot.x,foot.z),foot]),...dry]:[...dry,...(arc||[w]),...swim];
  const seconds=duration(from,path)+(arc?.[0].climb ? .45 : 0);
  if(seconds<cost){best=path;cost=seconds}
 }
 return best
}
