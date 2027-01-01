import {fishingT} from './fishing-pier25.js';
import {pierY} from './promenade-layout.js';
import {pierPlan,compassZ,launchPost as post} from './layout.js?v=0728212e06';
// The new timber deck shares these origins with collision and the six active bays.
export const centerZ=compassZ, radius=10, walkRadius=radius-.70, pileR=radius-.52;
export const railR=radius-.19, steps=50, turn=2*Math.PI/steps;
// Globe garlands attach to slim wooden uprights along the outside rail.
// The centre stays open above the compass and the left ladder exit.
// Place the posts between cabinets, clear of the ladder and behind the new vault.
// Tight chords along the circular guard. Keep the swimming ladder and
// the fishing pier opening clear. The two vault posts hug its outer rim.
const anchors=[3,6.1,8.5,11,14,16.85,19.5,22.4,27.6,30.5,33.35,35.35,39.65,41.65,44.45,47];
export const polar=(r,a,y)=>[r*Math.sin(a),y,centerZ-r*Math.cos(a)];
// Six positions on the outside of the fishing T. Keep the two retired
// IDs as aliases so saved quests and in-flight receipts remain valid.
// On the left end looking back toward shore. The public side faces the stem.
export const counter={x:-7.8,z:141.7,s:1,yaw:Math.PI/2};
export const marlowSpot={x:counter.x-1.18,z:counter.z};
export const baitApproach=[counter.x+1.45,counter.z];
export const bayNumbers=[1,2,3,3,4,4,5,6],activeBays=[0,1,3,4,6,7];
export const bayPoints=bayNumbers.map((number,id)=>({
 x:fishingT.xs[number-1],z:fishingT.bays,yaw:Math.PI,number,retired:!activeBays.includes(id)
}));
export const stringAnchors=anchors.map(i=>polar(i===35.35||i===39.65?9.88:railR,i*turn,pierY+5.89));
// Centres, end angles and radii shared by the curved timber benches,
// close collision slices, the planters and their seated emote targets.
const rad=Math.PI/180;
const planterR=radius-1.017;
export const seatR=radius-.90,seatArc=8.13*rad;
export const curvedSeats=[-39.15,33.7].map(d=>{
 const arc=d*rad,[x,y,z]=polar(seatR,arc,pierY);
 return {kind:'bench',label:'Sit by the compass',x,y,z,arc}
});
export const planterPositions=[-51.35,-27.45,45.6]
 .map(d=>polar(planterR,d*rad,pierY));
export function roundSeat(p){
 if(Math.abs(p.y-pierY)>.14||p.z<100||p.z>108.5)return;
 const r=Math.hypot(p.x,p.z-centerZ);
 if(r>seatR-.49||r<seatR-1.49)return;
 const a=Math.atan2(p.x,centerZ-p.z);
 return curvedSeats.find(q=>Math.abs(a-q.arc)<seatArc-.015)
}
function curvedBounds(q){
 const n=7;
 return Array.from({length:n},(_,i)=>{
  const a=q.arc+seatArc*((2*i+1)/n-1),u=seatArc/n;
  const v=[-1,1].flatMap(s=>[-1,1].map(t=>polar(seatR+.317*s,a+u*t,pierY)));
  const x=v.map(p=>p[0]),z=v.map(p=>p[2]);
  return [Math.min(...x),Math.max(...x),Math.min(...z),Math.max(...z),pierY,pierY+1.068]
 })
}
export const hubStringSolids=stringAnchors.map(([x,h,z])=>[x-.125,x+.125,z-.125,z+.125,pierY,h+.136]);
export const dockSolids=[
 [post.x-.245,post.x+.245,post.z-.245,post.z+.245,pierY,pierY+1.43,'wood'],
 [counter.x-pierPlan.depth,counter.x+.07,counter.z-1.4,counter.z+1.4,pierY,pierY+3.04],
 ...hubStringSolids,
 ...[-1,1].flatMap(s=>[119.32,138.14].map(z=>{
  const x=s*1.91,half=z===119.32?.16:.10;
  return [x-half,x+half,z-half,z+half,pierY,pierY+4.1]
 })),
 ...curvedSeats.flatMap(curvedBounds),
 ...planterPositions.map(([x,,z])=>[x-.406,x+.406,z-.406,z+.406,pierY,pierY+1.134])
];
