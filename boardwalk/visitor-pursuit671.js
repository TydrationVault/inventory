import {swimLadders} from './courses518.js';
import {routeAround24} from './mission-route24.js';
import {airClear671,railSupport,surface,valid} from './land.js?v=2612271115';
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
 const leaps=overLand(a,b)||Math.abs(a.y-b.y)>.30&&sideVault(a,b);
 if(leaps)return leaps;
 // A light pole may block the last few centimetres of a jump to the
 // cap. Land next to it on the same beam and run along it, like a player.
 if(railSupport(b.x,b.z,b.y)){
  for(const [dx,dz] of [[0,1],[0,-1],[1,0],[-1,0]]){
   const x=b.x+dx,z=b.z+dz,cap=railSupport(x,z,b.y+.12);
   if(!cap||!valid(x,z,cap[0]))continue;
   const at={x,z,y:cap[0]};
   if(!directPursuit671(at,b,false))continue;
   const path=overLand(a,at)||sideVault(a,at);
   if(path)return [...path,b]
  }
 }
 const path=plan(a,b,false,true);
 if(path.length)return path;
 // A second obstacle can sit immediately behind the first (the bench
 // behind the Welcome Center rail, or the open side of the Tiki bar).
 // Find a clear last approach and route to its takeoff separately.
 if(valid(b.x,b.z,b.y)){
  const heading=Math.atan2(a.x-b.x,a.z-b.z);
  for(const r of [2.6,4.4,6.2])for(const off of [0,.65,-.65,1.25,-1.25,1.57,-1.57,2.15,-2.15,Math.PI]){
   const x=b.x+r*Math.sin(heading+off),z=b.z+r*Math.cos(heading+off);
   const near=ground(x,z);
   if(!near)continue;
   const last=directPursuit671(near,b,false)?b:vault(near,b);
   if(!last)continue;
   const run=directPursuit671(a,near,false)?[near]:overLand(a,near);
   if(run?.length)return [...run,last]
  }
 }
 if(Math.abs(a.y-b.y)>.22)return [];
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
// An angry visitor can clear a low fence, a gap between finger docks or the
// rail of the high pier. Keep the entire parabola clear of booths and roofs.
// Use one ballistic leg, not a row of waypoints that make the runner brake
// at the crest or abort when the player changes direction.
function vault(a,b){
 const d=gap(a,b),rise=Math.abs(a.y-b.y);
 if(d>9.2||rise>4.6||d<.7&&rise<.3)return;
 const high=1.74+.085*d+.27*rise;
 const n=Math.ceil(Math.max(26,d*11));
 // Shorten the arc under an awning. Every sample still needs the full
 // body clearance, including the lip of the counter on the way down.
 arc:for(const lift of [high,1.28,.82]){
  for(let i=1;i<n;i++){
   const t=i/n,x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t,y=a.y+(b.y-a.y)*t+4*lift*t*(1-t);
   if(!airClear671(x,z,y))continue arc
  }
  return {...b,air:true,vault:{lift,time:Math.max(.54+rise*.08,d/9.45)}}
 }
}
function leapAcross(a,b){
 const d=gap(a,b);
 if(d<.8){
  const leap=vault(a,b);
  return leap&&{takeoff:a,leap,foot:b}
 }
 const dx=(b.x-a.x)/d,dz=(b.z-a.z)/d;
 const at=s=>ground(a.x+s*dx,a.z+s*dz);
 // Aim through the first obstruction. Leave enough run-up on both sides
 // for the body to rise above the beam before crossing its leading edge.
 let start=0,last=a;
 for(;start<d;start+=.17){
  const foot=at(start);
  if(!foot||Math.abs(last.y-foot.y)>.23)break;
  last=foot
 }
 if(start>=d&&Math.abs(last.y-b.y)<.23)return;
 const takeoff=start<1.7?a:at(start-1.65);
 if(!takeoff||takeoff!==a&&!directPursuit671(a,takeoff,false))return;
 for(let over=1.9;over<=7.5;over+=.48){
  const end=Math.min(d,start+over),foot=end===d?b:at(end);
  if(foot){
   const leap=vault(takeoff,foot);
   if(leap)return {takeoff,leap,foot}
  }
  if(end===d)break
 }
}
function overLand(a,b){
 let p=a,route=[];
 for(let n=0;n<4;n++){
  const leg=leapAcross(p,b);
  if(!leg)return;
  if(leg.takeoff!==p)route.push(leg.takeoff);
  route.push(leg.leap);p=leg.foot;
  if(p===b)return route;
  if(directPursuit671(p,b,false))return [...route,b]
 }
}
// A lamp post, bench, or the corner at the stairhead can obstruct a
// perfectly straight takeoff. Slide the launch or the landing along the
// obstruction, choose the shortest valid approach, and keep the jump.
function sideVault(a,b){
 const heading=Math.atan2(a.x-b.x,a.z-b.z);
 let best,cost=Infinity;
 for(const from of [false,true]){
  const center=from?a:b;
  for(const off of [0,.55,-.55,1.13,-1.13,1.57,-1.57,2.16,-2.16,2.72,-2.72,Math.PI]){
   const dir=heading+off+(from?Math.PI:0);
   for(const r of [2.2,4.4,6.4]){
    const near=ground(center.x+r*Math.sin(dir),center.z+r*Math.cos(dir));
    if(!near)continue;
    const d=gap(near,from?b:a);
    if(d+r>=cost||!(from?directPursuit671(near,b,false):directPursuit671(a,near,false)))continue;
    const jump=from?vault(a,near):vault(near,b);
    if(!jump)continue;
    cost=d+r;best=from?[jump,b]:[near,jump]
   }
  }
 }
 return best
}
function jumps(dry,sea,wetFirst){
 const candidates=[];
 if(dry.y<.55)return candidates;
 const a=Math.atan2(sea.x-dry.x,sea.z-dry.z);
 // Probe from the dry side in either direction. A swimmer can spring
 // straight out of the sea and over the nearest clear rail, even where
 // there is no ladder. The walkable surface may stop before the mesh.
 for(const off of [0,.24,-.24,.55,-.55,.92,-.92,1.42,-1.42,2.1,-2.1,Math.PI]){
  const dx=Math.sin(a+off),dz=Math.cos(a+off);
  let s=0,prev=dry;
  for(;s<23;s+=.22){
   const foot=ground(dry.x+s*dx,dry.z+s*dz);
   if(!foot||Math.abs(foot.y-prev.y)>.24)break;
   prev=foot
  }
  if(s>=23)continue;
  const foot=s<1.9?dry:ground(dry.x+(s-1.9)*dx,dry.z+(s-1.9)*dz);
  if(!foot||!directPursuit671(dry,foot,false))continue;
  for(const travel of [3.4,4.5,5.7,6.8]){
   const w=wet(dry.x+(s+travel)*dx,dry.z+(s+travel)*dz);
   if(!trailWater671(w.x,w.z)||surface(w.x,w.z)?.[0]>.42)continue;
   const leg=wetFirst?vault(w,foot):vault(foot,w);
   if(leg){candidates.push([foot,w,[leg]]);break}
  }
 }
 return candidates
}
function duration(from,path){
 let time=0;
 for(const p of path){
  time+=p.vault?.time??Math.hypot(p.y-from.y,gap(from,p))/(p.swim?pursuitSwim671:chaseSpeed670);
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
 crossing.push(...(wetFirst?jumps(target,from,true):jumps(from,target,false)));
 const start=leg=>leg[wetFirst?1:0],end=leg=>leg[wetFirst?0:1];
 const low=leg=>(leg[2]?.[0].vault?.time??(leg[2]?1.1:0))+gap(from,start(leg))/(wetFirst?pursuitSwim671:chaseSpeed670)+gap(end(leg),target)/(wetFirst?chaseSpeed670:pursuitSwim671);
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
