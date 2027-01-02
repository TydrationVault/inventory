import {fishingT} from './fishing-pier25.js';
// Lights use exactly the same deck coordinates as collision. Reserve the full
// roof and sign envelopes before solving any railing run, in either direction.
import {pierY,beachWidth,promenadeBack,promenadeY,rampHeight,flights,westEdge146,eastEdge146} from './promenade-layout.js';
import {approachLamps,pierPlan,arcadeRails,kiosks,popStand,market149,redemption,arcadeSeats,fairSolids,vaultCenter} from './layout.js?v=0728212e06';
import {amenitySolids,amenityRoofs,viewers,pierScopes} from './amenity-layout.js';
import {welcome,sandSign,marquee} from './beach.js?v=7f56554600';
import {swimLadders} from './courses518.js';
import {placementGrid,footprint} from './placement.js';
const reserved=placementGrid();
export const clearWalks=[
 [westEdge146,eastEdge146,-4.37,-2.95,.315,2.77],[-1.77,1.77,-3.7,100,.315,pierY+3.37],
 ...flights.map(([l,r])=>[l,r,-4,1.3,0,5]),
 ...[-49.5,-25,0,23,49.55,65].map(x=>[x-.409,x+.409,-11,-4,.2,4]),
 [-1.58,1.58,118,fishingT.front,pierY,pierY+3.38],
 ...swimLadders.map(([x,z])=>footprint(x,z,0,.883,.883,5))
];
export const keepOpen=[
 ...amenitySolids,...amenityRoofs,...fairSolids,...clearWalks,
 // The gateway and raised deck need both pier edges clear
 // from the rescue path and the beach, even after automatic pole shifts.
 [-1.99,1.99,49.3,60.7,2.8,6.6],
 ...arcadeSeats.map(([x,z])=>footprint(x,z,pierY,.22,.83,.95)),
 ...[...viewers,...pierScopes].map(p=>footprint(p.x,p.z,p.y,.672,.974,2)),
 footprint(welcome.x,welcome.z,0,1.516,1.595,4.3),
 footprint(sandSign[0],sandSign[1],0,marquee.width/2+1.38,3.4,marquee.y+marquee.height/2+.27),
 footprint(vaultCenter.x,vaultCenter.z,pierY,3.81,2.38,6.75),
 // Canopy valances extend past the solid back corners.
 ...[kiosks[0],popStand,kiosks[1],kiosks[2]].map(({z})=>footprint(-pierPlan.front-1.3,z,pierY,1.65,2.502,5.4)),
 footprint(-pierPlan.front-3.5,93,pierY,3.79,2.1,5.4),footprint(pierPlan.front+1.3,93,pierY,1.65,1.95,5.4),
 ...[redemption,market149].map(k=>footprint(k.x+k.depth/2,k.z,pierY,k.depth/2+.42,k.width/2+.088,5.8))
];
reserved.place('Structures, signs and pedestrian access',keepOpen);
export const poleBox=([x,z,h,H])=>[x-.125,x+.125,z-.125,z+.125,h,H+.136];
const reserve=(id,point,range)=>reserved.along(id,point,q=>[poleBox(q)],range);
const front=(x,height=5.283)=>reserve('Seaward '+x,d=>x+d>=westEdge146+.2&&x+d<=eastEdge146-.2&&[x+d,-1.102,promenadeY,height]);
const curb=x=>reserve('Curb '+x,d=>x+d>=westEdge146+.2&&x+d<=eastEdge146-.2&&[x+d,promenadeBack(x+d)+.177,promenadeY,5.26]);
// Keep the end posts and the pair flanking Sand Sculptures. The
// throat of the promenade now shares its first posts with the pier.
export const westStrings=[
 ...[westEdge146+.35,-237.5,-215,-192,-169,-146].map(x=>[front(x),curb(x)]),
 [front(-123.67),curb(-123.67)],[front(-106.3),curb(-102)],
 [front(-80),curb(-88)],[front(-61.2),curb(-59.4)],
 [front(-38.75),curb(-35.4)],[front(-23.58),curb(-10.35)]
];
export const eastStrings=[
 [front(26.1),curb(10.92)],[front(46.48),curb(36.52)],
 [front(65.14),curb(70.3)],[front(85.9),curb(89.68)],
 ...[109,132,155,eastEdge146-.35].map(x=>[front(x),curb(x)])
];
const rampHooks=z=>[-1,1].map(s=>[s*(beachWidth(z)-.1),z,rampHeight(z),rampHeight(z)+5.26]);
export const entryHooks=[-1,1].map(s=>[s*(beachWidth(-1)-.1),-1.102,promenadeY,5.96]);
export const pierStrings=[1,7,15,25.5,39.5,46.7].map(rampHooks);
// Follow the same ordered line segments as the timber handrails. A
// corner always gets a hanger. Only straight runs can share a span.
// Stop at the neck where the radial posts take over on the round deck.
export const gameStrings=[-1,1].map(sign=>{
 const path=[];
 const post=(x,z)=>path.push([x,z,pierY,pierY+6.26]);
 for(const [x,z,X,Z] of arcadeRails){
  if(sign*x<=0||Z>99.5)continue;
  if(!path.length)post(x,z);
  if(Z-z>15)post(x,(z+Z)/2);
  post(X,Z)
 }
 return path
});
export const stringSolids=[...westStrings,...eastStrings,entryHooks,...pierStrings,...gameStrings].flat().map(poleBox);
