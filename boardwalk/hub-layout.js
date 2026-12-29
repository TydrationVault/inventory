import {courtStraights,courtMask,courtWalk,courtLights} from './court-walk6810.js';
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
export const stairLink=[34.74,37.26,1.2,16.4],porchLink=schoolDeck;
export const mainWalk=[[9.10,44.17,16.4,18.72],[20.76,23.24,18.72,33.74],[41.43,44.17,18.72,33.74],
 [9.10,44.17,33.74,36.18],[20.76,23.24,36.18,42.8],[17.62,26.38,42.8,45.37],[41.43,44.17,36.18,44.7],
 // Widen the last section to meet the 3.6 m TYDAL RUSH gate.
 [44.17,91.5,28.98,31.42],[91.5,98,28.4,32],
 [44.17,post689.x+1.22,16.4,18.72],[post689.x-1.22,post689.x+1.22,post689.foot+.09,16.4]];
export const resortPaths=[stairLink,...mainWalk,porchLink];
export const paths=[...resortPaths,...courtStraights,...courtMask];
// Flush guide lights between the two rows of bamboo torches.
export const pathStuds=[stairLink,...mainWalk].flatMap(([l,r,t,b])=>{
 if(b-t<=r-l)return [];
 const n=Math.ceil((b-t)/3.68);
 return Array.from({length:n},(_,i)=>t+(b-t)*(i+.5)/n).flatMap(z=>[[l+.18,z],[r-.18,z]])
});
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
// Clear the full width of stairs, T junctions and shop approaches.
const palmBeds687=dunePalms.map(([x,z])=>[x-.7,x+.7,z-.7,z+.21]);
// One torch per interval, alternating edges to open up the views.
export const pathLamps=[
 ...[17.56,34.96].flatMap((z,j)=>[11.25,19.45,27.65,35.85,44.6].map((x,i)=>[x,z+((i+j)%2?1:-1)*1.56])),
 [34.42,5.25],[37.58,12.7],[23.56,25.4],[41.11,25.4],
 ...[49,56.5,64,71.5,79,86.5,94].map((x,i)=>[x,30.2+(i%2?-1:1)*(x<91.5?1.56:2.14)]),
 [51,19.06],[56.75,16.06],[61.76,15.6],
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
export const beachToys=[...boundaryStrips,[instructor.x-.48,instructor.x+.48,instructor.z-.54,instructor.z+.54],
 ...palmBeds687,...grassIslands688.map(([x,z,k])=>[x-k,x+k,z-k*.74,z+k*.74]),...towels687.map(([x,z])=>[x-.48,x+.48,z-1.06,z+1.06]),
 [-49.92,-48.66,4.48,5.22]];
