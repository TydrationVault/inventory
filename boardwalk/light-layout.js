// Lights use exactly the same deck coordinates as collision. Reserve the full
// roof and sign envelopes before solving any railing run, in either direction.
import {pierY,promenadeBack,promenadeY,rampHeight,flights} from './promenade-layout.js';
import {approachLamps,pierPlan,trainerDeck,fairSolids,vaultCenter} from './layout.js?v=0728212e06';
import {amenitySolids,amenityRoofs,viewers,pierScopes} from './amenity-layout.js';
import {welcome,sandSign,marquee} from './beach.js?v=7f56554600';
import {swimLadders} from './courses518.js';
import {placementGrid,footprint} from './placement.js';
const reserved=placementGrid();
export const clearWalks=[
 [-124,90,-4.37,-2.95,.315,2.77],[-1.77,1.77,-3.7,100,.315,pierY+3.37],
 ...flights.map(([l,r])=>[l,r,-4,1.3,0,5]),
 ...[-49.5,-25,0,23,49.55].map(x=>[x-.409,x+.409,-11,-4,.2,4]),
 [-1.58,1.58,118,144,pierY,pierY+3.38],
 ...swimLadders.map(([x,z])=>footprint(x,z,0,.883,.883,5))
];
export const keepOpen=[
 ...amenitySolids,...amenityRoofs,...fairSolids,...clearWalks,
 // Mack’s overhead mission sign at Z=54.63 needs both pier edges clear
 // from the rescue path and the beach, even after automatic pole shifts.
 [-1.99,1.99,49.3,60.7,2.8,6.6],
 ...[-1,1].flatMap(s=>[73,s>0?80.2:81].map(z=>footprint(pierPlan.bench*s,z,pierY,.22,.83,.95))),
 ...[...viewers,...pierScopes].map(p=>footprint(p.x,p.z,p.y,.672,.974,2)),
 footprint(welcome.x,welcome.z,0,1.516,1.595,4.3),
 footprint(sandSign[0],sandSign[1],0,2.196,marquee.width/2+.68,marquee.y+marquee.height/2+.27),
 footprint(vaultCenter.x,vaultCenter.z,pierY,3.81,2.38,6.75),
 // Canopy valances extend past the solid back corners.
 ...[-1,1].flatMap(s=>(s<0?[69,77,85,93]:[69,77,83,93]).map(z=>
  footprint(s*(z===93?s<0?pierPlan.front+3.5:trainerDeck.front+1.3:pierPlan.front+1.3),z,pierY,z===93&&s<0?3.79:1.65,z===93&&s>0?3.05:z===83?1.972:2.502,z===93&&s>0?6.32:5.4)))
];
reserved.place('Structures, signs and pedestrian access',keepOpen);
export const poleBox=([x,z,h,H])=>[x-.125,x+.125,z-.125,z+.125,h,H+.136];
const reserve=(id,point,range)=>reserved.along(id,point,q=>[poleBox(q)],range);
const front=(x,height=5.283)=>reserve('Seaward '+x,d=>x+d>=-123.8&&x+d<=89.8&&[x+d,-1.102,promenadeY,height]);
const curb=x=>reserve('Curb '+x,d=>x+d>=-123.8&&x+d<=89.8&&[x+d,promenadeBack(x+d)+.177,promenadeY,5.26]);
export const westStrings=[
 [front(-123.67),curb(-123.67)],[front(-112),curb(-112)],
 [front(-99.86),curb(-99.86)],[front(-88),curb(-88)],
 [front(-76),curb(-73.25)],[front(-62.8),curb(-62.8)],
 [front(-48.6),curb(-52.4)],[front(-33.31,7.01),curb(-35.76)],
 [front(-20.15,7.01),curb(-31.09)],[front(-12.55),curb(-21.85)],
 [front(-5.142),curb(-10.35)]
];
export const eastStrings=[
 [front(5.32),curb(10.92)],[front(15.32),curb(16.24)],
 [front(26.1),curb(26.91)],[front(41.48),curb(40.1)],
 [front(55.83),curb(55.75)],[front(65.14),curb(65.14)],
 [front(77.94),curb(77.94)],[front(89.68),curb(89.68)]
];
// Tie the street strings into the path at the south timber threshold.
export const entryHooks=[-1,1].map(s=>[s*4.36,.08,promenadeY,5.96]);
export const pierStrings=[
 ...[4.8,12.5,21.5,25,33,41.5,48.6,54.2].map(z=>[-1,1].map(s=>[s*(z<52?1.99:3.64),z,rampHeight(z),5.26])),
 [-1,1].map(s=>[s*2.87,63,rampHeight(63),7.42])
];
const fair=(s,z,x=pierPlan.edge-.31)=>reserve('Carnival '+s+' '+z,d=>z+d>=66.217&&z+d<=99.156&&[s*x,z+d,pierY,pierY+5.881],3);
export const gameStrings=[
 [fair(-1,66.326),fair(1,66.326)],
 [fair(-1,73),fair(1,73)],
 [fair(-1,81),fair(1,80.02)],
 [fair(-1,88.61),fair(1,85.54)],
 [fair(-1,96.235,2.84),fair(1,96.235,2.84)],
 [fair(-1,98.94,2.84),fair(1,98.94,2.84)]
];
export const stringSolids=[...westStrings,...eastStrings,entryHooks,...pierStrings,...gameStrings].flat().map(poleBox);
