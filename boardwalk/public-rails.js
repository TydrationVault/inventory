import {fishingT,castingRails} from './fishing-pier25.js';
import {pierPlan,arcadeRails,popDeck} from './layout.js?v=0728212e06';
import {pierY,stairPairs,rampHeight,rampEnd,promenadeY,rails,welcomeArc45,westEdge146,eastEdge146} from './promenade-layout.js';
import {entranceWidth,pierGate} from './solids.js?v=0728212e06';
import {railR,steps,turn,polar} from './dock.js?v=7f56554600';
import {swimLadders} from './courses518.js';
import {moor,hullWidth} from './fishing-route5166.js?v=18cdd21ccb';

// [x,z,x,z,base at each end]. Keep the physical cuts at the ladder
// openings identical to the timber meshes.
export function railSections(x,z,X,Z,y=pierY,Y=y){
 const dx=X-x,dz=Z-z,d=Math.hypot(dx,dz);
 if(d>1.76&&Math.max(z,Z)>60)for(const [u,v] of swimLadders){
  const f=((u-x)*dx+(v-z)*dz)/(d*d),gap=.88/d;
  if(f<=gap||f>=1-gap||Math.hypot(x+dx*f-u,z+dz*f-v)>.15)continue;
  const a=f-gap,c=f+gap,dy=Y-y;
  return [
   ...railSections(x,z,x+dx*a,z+dz*a,y,y+dy*a),
   ...railSections(x+dx*c,z+dz*c,X,Z,y+dy*c,Y)
  ]
 }
 return [[x,z,X,Z,y,Y]]
}
export const marinaOrigin=[-49.4,58.65];
export const wharfRailLines=[
 [-4.731,-3.686,4.816,-3.686,6],
 [-4.731,4.371,4.816,4.371,6],
 [-4.731,-3.686,-4.731,4.371,5],
 [4.816,3.35,4.816,4.371,1]
];
export const marinaGangway=[-44.6,-41].map(x=>[x,54,x,60,0,moor.height]);
export const fishingRails=[
 ...[-1,1].flatMap(s=>[
  [s*2.44,118.50,s*1.90,118.68],[s*1.90,118.68,s*1.90,fishingT.back+.12],
  [s*1.90,fishingT.back+.12,s*(fishingT.half-.12),fishingT.back+.12],[s*(fishingT.half-.12),fishingT.back+.12,s*(fishingT.half-.12),fishingT.rail]
 ])
];
export const charterRailStations=[moor.stern,moor.stern+.85,moor.stern+2.21,moor.bow-2.913,
 moor.bow-2.51,moor.bow-2,moor.bow-1.57,moor.bow-1.09,moor.bow-.72,moor.bow-.382,moor.bow-.147,moor.bow-.05,moor.bow];
const heightAt=v=>moor.height+.143+.664+Math.max(0,v-(moor.bow-2.32))*.076;
const boatRail=(side,v)=>moor.z-side*hullWidth(v)*1.02*.982;
const walkway=[-1,1].flatMap(s=>{
 const x=s*pierPlan.rail;
 const lines=[...[[ -1,1],[1,7]].map(([a,b])=>[s*(entranceWidth(a)-.1),a,s*(entranceWidth(b)-.1),b,rampHeight(a),rampHeight(b)]),
  [x,7,x,rampEnd,rampHeight(7),pierY]];
 let start=rampEnd;
 for(const {z,half,from,to} of stairPairs){
  lines.push([x,start,x,z-half+.09],...[-1,1].map(t=>[s*from,z+t*(half-.09),s*to,z+t*(half-.09),pierY,0]));
  start=z+half-.09
 }
 return [...lines,[x,start,x,pierGate.z-.41],[x,pierGate.z+.41,x,s>0?popDeck.rail:66]]
});
const round=Array.from({length:steps},(_,i)=>i<3||i>=steps-3||i===12||i>=23&&i<27?null:
 [polar(railR,i*turn,0),polar(railR,(i+1)*turn,0)]).filter(Boolean)
 .map(([[x,,z],[X,,Z]])=>[x,z,X,Z,pierY,pierY]);

// Store the slender cap as a line, rather than an axis-aligned wall
// around long diagonal or curved runs.
const cells=new Map(),empty=[],cell=(x,z)=>Math.floor(x/4)+64*Math.floor(z/4);
function index(x,z,X,Z,y,Y,h,w){
 const dx=X-x,dz=Z-z,inv=1/(dx*dx+dz*dz);
 const r={x,z,dx,dz,base:y,high:h,dy:Y-y,inv,w};
 for(let i=Math.floor((Math.min(x,X)-.42)/4);i<=Math.floor((Math.max(x,X)+.42)/4);i++)
  for(let j=Math.floor((Math.min(z,Z)-.42)/4);j<=Math.floor((Math.max(z,Z)+.42)/4);j++){
   const key=i+64*j;
   if(!cells.has(key))cells.set(key,[]);
   cells.get(key).push(r)
  }
}
for(const [x,z,X,Z,y,Y] of [...arcadeRails,...walkway,...marinaGangway,...fishingRails].flatMap(r=>railSections(...r)).concat(round))
 index(x,z,X,Z,y,Y,1.032,.084);
for(const [x,z,X,Z] of castingRails)index(x,z,X,Z,pierY,pierY,fishingT.cap,.089);
// The promenade fascia rises from the sand. Index from sand height so
// both approaches meet the exact same timber cap as coast-promenade.
for(const [lo,hi] of rails)
 index(lo+.082,-1.102,hi-.082,-1.102,0,0,promenadeY+1.032,.084);
for(let i=1;i<welcomeArc45.length;i++)index(...welcomeArc45[i-1],...welcomeArc45[i],0,0,promenadeY+1.032,.084);
for(const [x,z,X,Z] of wharfRailLines)
 index(marinaOrigin[0]+x,marinaOrigin[1]+z,marinaOrigin[0]+X,marinaOrigin[1]+Z,.86,.86,1.038,.079);
for(const side of [-1,1])for(let i=1;i<charterRailStations.length;i++){
 const a=charterRailStations[i-1],b=charterRailStations[i];
 index(moor.x+a,boatRail(side,a),moor.x+b,boatRail(side,b),heightAt(a)-.79,heightAt(b)-.79,.822,.038)
}
function near(x,z,feet,pad,landing){
 let top=-Infinity;
 for(const r of cells.get(cell(x,z))||empty){
  const dx=x-r.x,dz=z-r.z,t=Math.max(0,Math.min(1,(dx*r.dx+dz*r.dz)*r.inv));
  const base=r.base+t*r.dy,h=base+r.high;
  // On an incline the next sample can be 12 cm higher at a slow frame
  // rate. Take the slope into account without lowering a flat guard.
  const rise=r.dy?Math.min(.22,Math.abs(r.dy)*Math.sqrt(r.inv)*.4):0;
  if(feet<base-.24||landing&&feet<h-.075-rise)continue;
  if((dx-t*r.dx)**2+(dz-t*r.dz)**2<=(r.w+pad)**2)top=Math.max(top,h)
 }
 return top
}
// A horizontal capsule must be able to leave a beam before it loses its
// support. A wider contact than the barrier avoids a dead band along the lip.
export const railBlocks=(x,z,feet)=>near(x,z,feet,.184,false)>feet+.074;
export function railSupport(x,z,feet){
 // The terminal rails bound the deck. A seaward cap must never give
 // the bike a landing or a jump target beyond either playable end.
 if(z<0&&(x<westEdge146||x>eastEdge146))return null;
 const y=near(x,z,feet,.208,true);
 return Number.isFinite(y)?[y,'wood',true]:null
}

// A player deliberately walking along a narrow cap can balance on its
// centre past the lights. Steering across the cap releases it immediately.
export function balanceOnRail672(p,feet,dx,dz){
 const speed=Math.hypot(dx,dz);
 if(!speed)return;
 let best=.962,offset;
 for(const r of cells.get(cell(p.x,p.z))||empty){
  const ux=p.x-r.x,uz=p.z-r.z,t=(ux*r.dx+uz*r.dz)*r.inv;
  if(t<0||t>1||Math.abs(feet-r.base-r.high-t*r.dy)>.035)continue;
  const alignment=Math.abs(dx*r.dx+dz*r.dz)*Math.sqrt(r.inv)/speed;
  if(alignment<=best)continue;
  const x=t*r.dx-ux,z=t*r.dz-uz,d=Math.hypot(x,z);
  if(d>r.w+.208||d<.001)continue;
  const w=Math.min(1,speed*.47/d);
  best=alignment;offset=[x*w,z*w]
 }
 return offset
}
