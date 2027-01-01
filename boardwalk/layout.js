import {fishingT} from './fishing-pier25.js';
import {pierY} from './promenade-layout.js';
// Local +Z is the public side. Visuals, collision, camera and prompts share this frame.
function service(x,z,yaw){
 const s=Math.sin(yaw),c=Math.cos(yaw);
 const at=(u,v)=>[x+u*c+v*s,z-u*s+v*c];
 const near=(m,width,range)=>{
  const dx=m.x-x,dz=m.z-z,f=dx*s+dz*c;
  return f>-.08&&f<range&&Math.abs(dx*c-dz*s)<width&&Math.abs(m.y-pierY)<1.2
 };
 return {x,z,yaw,at,near,s,c}
}
// Half widths measured from the middle of the walkway. The 7 m laser
// gallery alone gets a deeper bay. Its counter stays on the same line.
export const trainerDeck=Object.freeze({start:89.9,end:96,edge:9.50,front:6.15});
export const pierPlan=Object.freeze({
 stem:3.10,front:5.60,depth:2.50,edge:8.35,laserEdge:12.85,
 lamp:2.65,pile:2.62,bench:5.18,rail:3,railEdge:8.23,railLaser:12.73,railTrainer:trainerDeck.edge-.12
});
// The original Balloon Pop deck is now the approach to the shop row.
export const popDeck=Object.freeze({start:60.2,end:66,rail:60.32});
const {front,rail,railEdge:e,railLaser:l,railTrainer:t}=pierPlan;
// Continuous outer rail, broken only for the neck.
// At its third facet the smaller circular deck meets the same neck.
export const arcadeRails=[
 [-rail,66.1,-e,66.1],[rail,popDeck.rail,e,popDeck.rail],
 [-e,66.1,-e,90.7],[-e,90.7,-l,90.7],[-l,90.7,-l,95.5],
 [-l,95.5,-e,95.5],[-e,95.5,-e,95.9],
 [e,popDeck.rail,e,trainerDeck.start],[e,trainerDeck.start,t,trainerDeck.start],[t,trainerDeck.start,t,95.9],[t,95.9,e,95.9],
 ...[-1,1].flatMap(s=>[[s*e,95.9,s*rail,95.9],[s*rail,95.9,s*rail,99.50],
  [s*rail,99.50,s*3.611,99.879]])
];
// Set the corner bearings first, then divide each straight run into
// equal bays. The outer return of the shop deck is in pierPiles.
const stations141=(a,b,bays)=>Array.from({length:bays+1},(_,i)=>a+(b-a)*i/bays);
export const arcadePiles=[
 ...stations141(66.45,95.55,4).flatMap(z=>[-1,1].map(side=>[side*(pierPlan.edge-.45),z])),
 [-12.40,91.05],[-12.40,95.15],[9.05,90.46],[9.05,95.48],
 ...stations141(121.04,fishingT.back-2,3).flatMap(z=>[[-1.6,z],[1.6,z]]),
 ...stations141(.43-fishingT.half,fishingT.half-.43,5).flatMap(x=>[[x,fishingT.back+.42],[x,fishingT.center],[x,fishingT.front-.42]])
];
export const approachLamps=[11.02,19.02,27.02,37.02,43.12,48.32,62.02];
const west=Math.PI/2,east=-west;
// Split the games side into four equal bays between the gate return
// and the step out to Laser Challenger. Keep the three original game
// IDs in their saved order, independent of the physical lineup.
const gameBay=i=>66.1+(i+.5)*(90.7-66.1)/4;
// Use all the opposite deck up to the dunk tank. The three equal gaps
// give the slatted seats clearance at both ends and between the awnings.
export const shopBuilt=12.6;
const shopWidth=11.5,gap=(trainerDeck.start-popDeck.rail-2*shopWidth)/3;
const shopBay=i=>popDeck.rail+gap+shopWidth/2+i*(shopWidth+gap);
const counterBay=z=>({...service(4.45,z,east),width:shopWidth,depth:3.55,reach:5.63});
export const arcadeSeats=[0,1,2].map(i=>[pierPlan.bench,popDeck.rail+gap/2+i*(shopWidth+gap),east]);
export const market149=counterBay(shopBay(1)),trainer149={
 ...service(-27.6,-42.45,0),
 near(m,width,range){
  return Math.abs(m.y)<.7&&Math.abs(m.x-this.x)<Math.min(width,1.35)&&m.z>this.z-.65&&m.z<this.z+Math.min(2.45,range)
 }
};
// Each station faces the catapult. Use its local frame for all approach
// points, the raised footing, the presentation camera and the private stage.
export const compassZ=109;
// The fixed post stays aligned with the brass E while the compass opens.
export const bearingRadius=3.118;
export const launchPost=Object.freeze({x:bearingRadius,z:compassZ,y:pierY});
export const atLaunchPost=m=>Math.abs(m.y-pierY)<.25&&Math.hypot(m.x-launchPost.x,m.z-launchPost.z)<2.25;
function radial(degrees,distance){
 const yaw=degrees*Math.PI/180;
 return [-distance*Math.sin(yaw),compassZ-distance*Math.cos(yaw),yaw]
}
// Facing the fishing pier, the bank sits to the right. Mirror the
// wheel centres on either side of the opposite swimming ladder.
const wheelDatum=side=>radial(-90-30*side,7.80);
export const vaultCenter=Object.freeze(service(...radial(90,7.13)));
function attraction(id,name,label,x,z,yaw,width,depth){
 return Object.freeze({id,name,label,width,depth,...service(x,z,yaw)})
}
export const laserStand=attraction('laser','Laser Challenger','Play Laser Challenger',-front,93,west,3.95,7);
// At the end of the shop row, straight across from the laser gallery.
export const dunkStand=attraction('dunk','Dunk Tank','Dunk the Clown',front,93,east,3.54,2.60);
export const popStand=attraction('balloons','Balloon Pop','Play Balloon Pop',-front,gameBay(1),west,4.5,2.5);
export const wheelStand=attraction('wheel516','Ticket Wheel','Free Ticket Wheel',...wheelDatum(-1),3.68,1.64);
export const itemWheelStand=attraction('itemwheel517','Prize Wheel','Spin the Prize Wheel',...wheelDatum(1),3.68,1.64);
export const kiosks=[
 ['rings','Ring Toss',gameBay(0),0xb2453e,0xef7154],
 ['cans','Can Knockdown',gameBay(2),0x106762,0x27b6a4],
 ['hoops','Hoop Shot',gameBay(3),0x2c5388,0x4b91ce],
 ['prizes','Prize Shop',shopBay(0),0x753953,0xce6075]
].map(([id,name,z,paint,trim])=>({id,name,paint,trim,...(id==='prizes'?counterBay(z):service(-front,z,west))}));
export const redemption=kiosks.find(k=>k.id==='prizes');
export const dotStand=redemption.at(0,-1.16);
export const dotApproach=redemption.at(0,1.33);
const attractions=[popStand,laserStand,dunkStand,wheelStand,...kiosks,itemWheelStand];
export function nearestGame(pos){
 if(!pos||Math.abs(pos.y-pierY)>=1.35||!Number.isFinite(pos.x+pos.z)||pos.z<popDeck.start)return null;
 let best=null,cost=Infinity;
 for(const k of attractions){
  const dx=pos.x-k.x,dz=pos.z-k.z,f=k.s*dx+k.c*dz;
  const d=dx*dx+dz*dz;
  if(f>0 && f<3.05 && Math.abs(k.c*dx-k.s*dz)<(k.reach??(k===laserStand?1.59:k===dunkStand?1.70:k.width?1.82:2.48)) && d<cost){best=k;cost=d}
 }
 return best;
}
// Narrow slices keep corners of rotated booths navigable.
export const fairSolids=[...attractions,
  market149
 ].flatMap(({id,x,z,c,s,width=4.5,depth=2.50})=>{
 const height=id===wheelStand.id||id===itemWheelStand.id?6.64:5.7;
 const out=[],n=Math.abs(s*c)<.01?1:depth>5?16:8;
 for(let i=0;i<n;i++){
  const u=width*((i+.5)/n-.5);
  for(let j=0;j<n;j++){
   const v=-depth*(j+.5)/n,dx=c*u+s*v,dz=c*v-s*u;
   const l=(width*Math.abs(c)+depth*Math.abs(s))/(2*n),h=(width*Math.abs(s)+depth*Math.abs(c))/(2*n);
   out.push([x+dx-l,x+dx+l,z+dz-h,z+dz+h,pierY,pierY+height-2])
  }
 }
 return out
});
