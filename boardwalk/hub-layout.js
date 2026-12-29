import {schoolSpot,schoolDeck,schoolSolids,schoolRoof,instructor} from './school-layout.js';
import {picnic} from './beach.js?v=7f56554600';
import {footprint} from './placement.js';
import {shoreSolid,boundaryStrips} from './shore-layout.js';
export {sandClearings,duneCenters,duneTrees,duneLogs} from './shore-layout.js';
// East beach hangout. Shared by the scenery, movement, treasure mask and
// camera. The main path starts at the foot of the 36 m stairway.
export const tikiSpot={x:22,z:11};
export {schoolSpot};
// The tread axis turns only once from the stair landing to the bar.
// A single straight walk joins Coco’s ramp to Kai’s open school porch.
export const stairLink=[34.74,37.26,1.2,16.4],porchLink=schoolDeck;
export const mainWalk=[[1.83,44.17,16.4,18.72],[20.76,23.24,18.72,33.74],[41.43,44.17,18.72,33.74],
 [1.83,44.17,33.74,36.18],[20.76,23.24,36.18,44.7],[41.43,44.17,36.18,42.8],[38.42,47.18,42.8,45.37]];
export const paths=[stairLink,...mainWalk,porchLink];
// Flush guide lights between the two rows of wicker lanterns.
export const pathStuds=[stairLink,...mainWalk].flatMap(([l,r,t,b])=>{
 if(b-t<=r-l)return [];
 const n=Math.ceil((b-t)/3.68);
 return Array.from({length:n},(_,i)=>t+(b-t)*(i+.5)/n).flatMap(z=>[[l+.18,z],[r-.18,z]])
});
// Groups open to the sea, with pairs of loungers facing different views.
// Cabin style 0 = pinstriped ridge, 1 = curved canvas, 2 = hipped fabric.
export const cabins=[
 [14.58,21.1,.315,2],[51.25,15.9,-.27,1],
 [60.4,37.4,.314,2],[71.8,22.8,.298,1]
];
// Shelters open to the water beyond the courts. Leave the entire
// sculpture row and stairs unobstructed. Each shade owns two loungers.
export const beachPairs=[
 [-56.1,48.31,-.316],[-44.86,45.48,.282],
 [-17.25,53.47,-.269],[-11.18,54.19,-.41]
];
export const umbrellas=[
 [10.31,24.56,.229],[16.36,25.22,-.238],
 [55.91,18.52,-.312],[64.2,41.1,.377],[56.65,40.39,.124],
 [68.67,26.31,.272],[75.92,25.47,-.462],
 [13.21,38.2,.305],[32.1,21.99,.392],...beachPairs
];
// Move the obstructed pair out from behind Rentals. No pole or
// canopy between a reclining player and the west bank. Keep both
// launch paths and a walkable stretch of sand along the waterline.
export const seats=[[61.21,53.41,0],[62.83,53.41,0],
 [-27.06,58.04,.129],[-24.94,58.04,.066]];
export const hubBoxes=[...shoreSolid],hubRoofs=[];
// Low basket lanterns stay outside the travel lanes, including both junctions.
export const pathLamps=[17.56,34.96].flatMap(z=>
 [4.72,11.08,17.77,26.27,32.18,39].flatMap(x=>[-1,1].map(d=>[x,z+d*1.49])));
for(const [x,z] of pathLamps)hubBoxes.push([x-.103,x+.103,z-.103,z+.103,0,.92,'wood']);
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
for(const [x,z,a] of umbrellas){
 hubBoxes.push([x-.083,x+.083,z-.083,z+.083,0,2.92]);
 hubRoofs.push([x-1.507,x+1.507,z-1.507,z+1.507,2.235,2.92]);
 // The watching pairs sit in front of the poles, including space for
 // the camera at the headrest. Leave the waterline free for walking.
 const front=x<0&&x>-20&&z>53;
 for(const s of [-1,1])seats.push([...point(x,z,a,s*(front?.81:.731),front?3.52:.429),a])
}
for(const [x,z,a] of seats){
 const [u,v]=point(x,z,a,0,-.628);
 hubBoxes.push([...footprint(x,z,0,.362,1.024,.423,a),'wood'],
  [...footprint(u,v,0,.359,.302,1.032,a),'wood'])
}
export function onHubWalk(x,z){
 if(x<1.83||x>47.18||z<1.2||z>52)return false;
 for(const [l,r,t,b] of paths)if(x>=l&&x<=r&&z>=t&&z<=b)return true;
 return false
}
export const beachToys=[...boundaryStrips,[instructor.x-.48,instructor.x+.48,instructor.z-.54,instructor.z+.54],[picnic[0]-1,picnic[0]+1,picnic[1]-.9,picnic[1]+.9],[27.3,29.3,20.5,22.3],[37.3,39.3,27.5,29.3]];
