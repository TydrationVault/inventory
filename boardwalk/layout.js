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
 lamp:2.65,pile:2.62,bench:7.48,rail:3,railEdge:8.23,railLaser:12.73,railTrainer:trainerDeck.edge-.12
});
const {front,rail,railEdge:e,railLaser:l,railTrainer:t}=pierPlan;
// Continuous outer rail, broken only for the neck.
// At its third facet the smaller circular deck meets the same neck.
export const arcadeRails=[
 [-rail,66.1,-e,66.1],[rail,66.1,e,66.1],
 [-e,66.1,-e,90.7],[-e,90.7,-l,90.7],[-l,90.7,-l,95.5],
 [-l,95.5,-e,95.5],[-e,95.5,-e,95.9],
 [e,66.1,e,trainerDeck.start],[e,trainerDeck.start,t,trainerDeck.start],[t,trainerDeck.start,t,95.9],[t,95.9,e,95.9],
 ...[-1,1].flatMap(s=>[[s*e,95.9,s*rail,95.9],[s*rail,95.9,s*rail,99.50],
  [s*rail,99.50,s*3.611,99.879]])
];
export const arcadePiles=[
 ...[66.45,73.5,80.5,87.5,95.5].flatMap(z=>[-1,1].map(side=>[side*(pierPlan.edge-.45),z])),
 [-12.40,91.05],[-12.40,95.15],[9.05,90.46],[9.05,95.48],
 ...[121.04,126.14,131.34,136.34].flatMap(z=>[[-1.6,z],[1.6,z]]),
 ...[-10.57,-5,-1.28,1.28,5,10.57].flatMap(x=>[[x,138.76],[x,142.92]])
];
export const approachLamps=[11.02,19.02,27.02,37.02,43.12,48.32,62.02];
const west=Math.PI/2,east=-west;
export const market149=service(front,77,east),trainer149=service(trainerDeck.front,93,east);
// Each station faces the catapult. Use its local frame for all approach
// points, the raised footing, the presentation camera and the private stage.
export const compassZ=109;
// Feet remain outside the 3.632 m brass compass race. The same datum
// drives the solid, launch animation, audio, prompt and spectator view.
export const launchPost=Object.freeze({x:3.90,z:compassZ-.55,y:pierY});
export const atLaunchPost=m=>Math.abs(m.y-pierY)<.25&&Math.hypot(m.x-launchPost.x,m.z-launchPost.z)<2.25;
function radial(degrees,distance){
 const yaw=degrees*Math.PI/180;
 return [-distance*Math.sin(yaw),compassZ-distance*Math.cos(yaw),yaw]
}
// Mirror the stage axis across the fishing walk. Each wheel spindle
// projects to the very same 7.13 m tangent as the safe. The outside
// corners span the 8.39 m apron, with the same reveal on both sides.
const stageAngle=128,stageRange=7.13,wheelOffset=15.54;
const wheelDatum=side=>radial(stageAngle+side*wheelOffset,stageRange/Math.cos(wheelOffset*Math.PI/180));
export const vaultCenter=Object.freeze(service(...radial(-stageAngle,stageRange)));
function attraction(id,name,label,x,z,yaw,width,depth){
 return Object.freeze({id,name,label,width,depth,...service(x,z,yaw)})
}
export const laserStand=attraction('laser','Laser Challenger','Play Laser Challenger',-front,93,west,3.95,7);
export const wheelStand=attraction('wheel516','Prize Wheel','Free Prize Wheel',...wheelDatum(-1),3.68,1.64);
export const itemWheelStand=attraction('itemwheel517','Item Wheel','Spin the Item Wheel',...wheelDatum(1),3.68,1.64);
export const kiosks=[
 ['rings','Ring Toss',69,0xb2453e,0xef7154],
 ['cans','Can Knockdown',77,0x106762,0x27b6a4],
 ['hoops','Hoop Shot',85,0x2c5388,0x4b91ce],
 ['prizes','Prize Shop',69,0x753953,0xce6075]
].map(([id,name,z,paint,trim])=>({id,name,paint,trim,...service(id==='prizes'?front:-front,z,id==='prizes'?east:west)}));
const attractions=[laserStand,wheelStand,...kiosks,itemWheelStand];
export function nearestGame(pos){
 if(!pos||Math.abs(pos.y-pierY)>=1.35||!Number.isFinite(pos.x+pos.z)||pos.z<65)return null;
 let best=null,cost=Infinity;
 for(const k of attractions){
  const dx=pos.x-k.x,dz=pos.z-k.z,f=k.s*dx+k.c*dz;
  const d=dx*dx+dz*dz;
  if(f>0 && f<3.05 && Math.abs(k.c*dx-k.s*dz)<(k===laserStand?1.59:k.width?1.82:2.48) && d<cost){best=k;cost=d}
 }
 return best;
}
// Narrow slices keep corners of rotated booths navigable.
export const fairSolids=[...attractions,
  {...market149,width:3.56,depth:pierPlan.depth},
  {...trainer149,width:5.9,depth:pierPlan.depth}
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
