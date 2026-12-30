import {raceBoard} from './rush-marquee26.js';
import {courtStraights,courtBends,courtMask,courtWalk,courtLights} from './court-walk6810.js';
import {lookout689 as post689} from './rescue-layout689.js';
import {schoolSpot,schoolDeck,schoolSolids,schoolRoof,instructor} from './school-layout.js';
import {footprint} from './placement.js';
import {shoreSolid,boundaryStrips,dunePalms,grassIslands688} from './shore-layout.js';
export {sandClearings,duneCenters,duneTrees,duneLogs} from './shore-layout.js';
// East beach hangout. Shared by the scenery, movement, treasure mask and
// camera. The main path starts at the foot of the 36 m stairway.
export const tikiSpot={x:22,z:11};
export {schoolSpot};
// The tread axis turns only once from the stair landing to the bar.
// A single straight walk joins Coco’s ramp to Beach Rentals. The outer walk ends at Surf School.
// Match both 2.8 m pier stairs. Split only at physical junctions so
// adjacent treads share a single edge without overlapping end caps.
export const stairLink=[34.6,37.4,1.2,16.16],porchLink=schoolDeck;
export const mainWalk=[
 [9.1,post689.x+1.4,16.16,18.96],
 [20.6,23.4,18.96,33.56],[41.4,44.2,18.96,33.56],
 [9.1,44.2,33.56,36.36],
 [20.6,23.4,36.36,42.8],[17.62,26.38,42.8,45.37],
 [41.4,44.2,36.36,44.7],
 [44.2,91.5,28.8,31.6],[91.5,98,28.4,32],
 [post689.x-1.4,post689.x+1.4,post689.foot+.09,16.16]
];
export const resortPaths=[stairLink,...mainWalk,porchLink];
export const paths=[...resortPaths,...courtStraights,...courtMask];
// These are tread directions, independent of length. A short connector
// or a wide landing should never accidentally turn the grain through 90°.
const straight=[
 ...courtStraights.map((q,i)=>[q,[1,3,5,7].includes(i)]),
 [stairLink,true],...mainWalk.map((q,i)=>[q,[1,2,4,6,9].includes(i)])
];
// Split at every branch on either side. A through run owns the entire
// junction. Only an exposed edge gets a fascia, lights or planting.
export const deckRuns=[];
export const pathStuds=[];
const ends=(a,b,x,X)=>a<X-.0001&&b>x+.0001;
for(const [bounds,vertical] of straight){
 const [l,r,t,b]=bounds;
 const [lo,hi,from,to]=vertical?[l,r,t,b]:[t,b,l,r];
 const links=[];
 const cuts=new Set([from,to]);
 for(const q of [...resortPaths,...courtStraights,[21.06,22.94,14.04,16.16]]){
  if(q===bounds)continue;
  const [a,d,c,e]=vertical?q:[q[2],q[3],q[0],q[1]];
  if(!(Math.abs(a-hi)<.001||Math.abs(d-lo)<.001)||!ends(from,to,c,e))continue;
  links.push([a<lo?-1:1,c,e]);
  if(c>from&&c<to)cuts.add(c);
  if(e>from&&e<to)cuts.add(e)
 }
 const order=[...cuts].sort((a,b)=>a-b);
 for(let i=1;i<order.length;i++){
  const a=order[i-1],b=order[i],mid=(a+b)/2;
  const sides=[-1,1].filter(s=>!links.some(([dir,l,r])=>s===dir&&l<mid&&mid<r));
  deckRuns.push({vertical,lo,hi,a,b,sides});
  if(b-a<1.42)continue;
  const n=Math.ceil((b-a)/4.32);
  for(const s of sides)for(let k=0;k<n;k++){
   const u=(s<0?lo:hi)-s*.173,v=a+(k+.5)*(b-a)/n;
   pathStuds.push(vertical?[u,v,0]:[v,u,Math.PI/2])
  }
 }
}
for(const {x,z,k,r,half} of courtBends)for(const side of [-1,1]){
 const a=(k+.5)*Math.PI/2,d=r+side*(half-.173);
 pathStuds.push([x+Math.cos(a)*d,z+Math.sin(a)*d,-a])
}
// A central pedestrian lane at x=22 bisects the resort garden. Mirror
// the shade structures and their textile palette across this axis.
export const cabins=[[14,23,0,1],[30,23,0,1]];
export const towels687=[[11.8,26],[16.2,26],[27.8,26],[32.2,26]];
// The fourth value is the seat setback from its pole. These waterfront
// bays leave the marina access, surf launches and rescue lane unobstructed.
export const beachPairs=[
 [-72.3,54.1,0,2.15,0],[-66.7,54.1,0,2.15,1],
 [-24,53.5,0,3.38,1],[-18,53.5,0,3.38,0],[-12,53.5,0,3.38,1],
 [59,53.8,0,2.15,0],[71,53.8,0,2.15,0]
];
export const umbrellas=[
 [11.6,30,0,.58,1],[16.4,30,0,.58,0],
 [27.6,30,0,.58,0],[32.4,30,0,.58,1],...beachPairs
];
export const seats=[];
export const hubBoxes=[...shoreSolid],hubRoofs=[];
// Course entry hands control to its own pool and platform simulation.
// Leave the entrance unobstructed as far as the foot of the stairs.
hubBoxes.push([98,178,4,28.4,0,3.5],[98,178,32,56,0,3.5],[102,178,28.4,32,0,3.5]);
// Keep the chase camera in front of the raised display. Only the
// overhead cabinet extends beyond the existing course collision.
{
 const {x,y,z,w,h}=raceBoard;
 hubRoofs.push([x-.19,x+.84,z-w*.5-.39,z+w*.5+.39,y-h*.5-.3,y+h*.5+.3])
}
// Clear the full width of stairs, T junctions and shop approaches.
const palmBeds687=dunePalms.map(([x,z])=>[x-.7,x+.7,z-.7,z+.21]);
// One torch per interval, alternating edges to open up the views.
export const pathLamps=[
 ...[17.56,34.96].flatMap((z,j)=>[11.25,19.45,27.65,33.85,39.65].map((x,i)=>[x,z+((i+j)%2?1:-1)*1.86])),
 [34.14,5.25],[37.86,12.7],[23.86,25.4],[40.94,25.4],
 ...[49,56.5,64,71.5,79,86.5,94].map((x,i)=>[x,30.2+(i%2?-1:1)*(x<91.5?1.86:2.26)]),
 [51,19.42],[56.75,15.7],[62.06,15.6],
 ...courtLights
];
for(const [x,z] of pathLamps)hubBoxes.push([x-.085,x+.085,z-.085,z+.085,0,1.892]);
const point=(x,z,a,u,v)=>[x+u*Math.cos(a)+v*Math.sin(a),z+v*Math.cos(a)-u*Math.sin(a)];
const {x:t,z:d}=tikiSpot;
// Match the built Tiki bar piece by piece. The deck, the gaps between
// stools and the space behind the counter are traversable from either side.
const barPart=(x,z,w,l,h,top)=>[t+x-w/2,t+x+w/2,d+z-l/2,d+z+l/2,.45,h,top];
hubBoxes.push(...schoolSolids,
 barPart(0,1.912,6.11,1.108,1.546,'wood'),
 barPart(0,-2.604,4.56,.646,3.55),
 barPart(0,1.19,.61,.51,2.72)
);
for(const side of [-1,1]){
 hubBoxes.push(barPart(side*2.704,.311,.704,2.101,1.545,'wood'));
 for(const z of [-2.85,0,2.85])hubBoxes.push(barPart(side*3.85,z,.348,.348,4.38));
 for(const [x,z] of [[2.4,2.78],[.9,2.78],[3.4,1.4]])
  hubBoxes.push(barPart(side*x,z,.354,.354,1.203,'wood'))
}
// The roof beam starts above the counter. The old menu-height ceiling
// spanned the entire building, cancelling jumps under open thatch.
hubRoofs.push(...schoolRoof,[t-4.55,t+4.55,d-3.68,d+3.68,4.14,5.97]);
for(const [x,z,a,k] of cabins){
 for(const s of [-1,1]){
  seats.push([...point(x,z,a,s*.714,0),a]);
  for(const q of [-1,1]){
   const [u,v]=point(x,z,a,s*1.387,q*1.217);
   hubBoxes.push(footprint(u,v,0,.133,.126,2.69,a))
  }
 }
 hubRoofs.push(footprint(x,z,2.33,1.59,1.46,[.64,.86,1.006][k],a))
}
for(const [x,z,a,setback] of umbrellas){
 hubBoxes.push([x-.083,x+.083,z-.083,z+.083,0,2.92]);
 hubRoofs.push([x-1.507,x+1.507,z-1.507,z+1.507,2.235,2.92]);
 // The watching pairs sit in front of the poles, including space for
 // the camera at the headrest. Leave the waterline free for walking.
 for(const s of [-1,1])seats.push([...point(x,z,a,s*.819,setback),a])
}
for(const [x,z,a] of seats){
 const [u,v]=point(x,z,a,0,-.628);
 hubBoxes.push([...footprint(x,z,0,.362,1.024,.423,a),'wood'],
  [...footprint(u,v,0,.359,.302,1.032,a),'wood'])
}
export function onHubWalk(x,z){
 if(x<0)return courtWalk(x,z);
 if(x<1.83||x>102||z<1.2||z>52)return false;
 if(x>=98&&z>=28.4&&z<=32)return true;
 if(Math.abs(x-post689.x)<.735&&z>=post689.foot&&z<=post689.foot+.09)return true;
 for(const [l,r,t,b] of resortPaths)if(x>=l&&x<=r&&z>=t&&z<=b)return true;
 return false
}
// Small, soft clumps among the sand. Keep all junctions open, with
// ample breaks for players crossing the path from either side.
export const pathBeds=[];
for(const [i,{vertical,lo,hi,a,b,sides}] of deckRuns.entries()){
 if(b-a<4.1)continue;
 const n=Math.ceil((b-a)/8.3);
 for(const s of sides)for(let j=0;j<n;j++){
  const u=(s<0?lo:hi)+s*.377,v=a+(j+(s>0?.375:.625))*(b-a)/n;
  const [x,z]=vertical?[u,v]:[v,u];
  if(pathLamps.some(([X,Z])=>Math.hypot(X-x,Z-z)<1.15)||
     hubBoxes.some(([l,r,t,d])=>x>=l-.55&&x<=r+.55&&z>=t-.55&&z<=d+.55)||
     paths.some(([l,r,t,d])=>x>=l-.32&&x<=r+.32&&z>=t-.32&&z<=d+.32))continue;
  pathBeds.push([x,z,(vertical?0:-Math.PI/2)+(s<0?Math.PI:0),.52+.08*((i+j)%4)])
 }
}
export const beachToys=[...pathBeds.map(([x,z])=>[x-.32,x+.32,z-.32,z+.32]),...boundaryStrips,[instructor.x-.48,instructor.x+.48,instructor.z-.54,instructor.z+.54],
 ...palmBeds687,...grassIslands688.map(([x,z,k])=>[x-k,x+k,z-k*.74,z+k*.74]),...towels687.map(([x,z])=>[x-.48,x+.48,z-1.06,z+1.06]),
 [-49.92,-48.66,4.48,5.22]];
