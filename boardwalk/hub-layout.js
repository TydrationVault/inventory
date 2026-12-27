import {footprint} from './placement.js';
import {shoreSolid,boundaryStrips} from './shore-layout.js';
export {sandClearings,duneCenters,duneTrees,duneLogs} from './shore-layout.js';
// East beach hangout. Shared by the scenery, movement, treasure mask and
// camera. The main path starts at the foot of the 36 m stairway.
export const tikiSpot={x:22,z:11},schoolSpot={x:51,z:11};
// One sand-level boardwalk from the entrance stairs to both services.
// Slats follow a shallow bend and turn up to meet the surf porch. The
// same plank extents are used by rendering, sand grading and detection.
export const stairLink=[34.74,37.26,1.2,17.36],porchLink=[46.42,53.11,12.06,13.94];
const bend=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
const shoreEdge=x=>16.4+.96*bend(23.24,34.74,x)-3.42*bend(37.26,46.42,x);
const left=20.81,right=48.57,count=94,pitch=(right-left)/count;
export const mainWalk=Array.from({length:count},(_,i)=>{
 const x=left+i*pitch,z=shoreEdge(x+pitch*.5);
 return [x,x+pitch,z,z+2.15]
});
export const paths=[stairLink,...mainWalk,porchLink];
// Groups open to the sea, with pairs of loungers facing different views.
// Cabin style 0 = pinstriped ridge, 1 = curved canvas, 2 = hipped fabric.
export const cabins=[
 [13.52,12.97,.315,2],[31.1,9.26,-.391,0],[61.16,11.36,-.291,1],
 [67.38,10.61,.314,2],[63.77,39.11,-.312,0],[77.04,37.33,.298,1]
];
export const umbrellas=[
 [10.31,9.16,.229],[15.54,17.26,-.238],[29.42,13.43,.299],[41.23,9.34,.421],
 [41.74,13.16,-.219],[57.39,14.07,-.312],[62.19,16.49,.377],[67.13,15.27,.124],
 [71.75,12.39,-.401],[59.86,41.37,-.39],[65.55,44.1,.272],
 [73.51,41.12,-.462],[78.41,42.11,.305],[82.1,38.71,.392]
];
export const seats=[[51.21,48.41,0],[52.83,48.41,0]];
export const hubBoxes=[...shoreSolid],hubRoofs=[];
const point=(x,z,a,u,v)=>[x+u*Math.cos(a)+v*Math.sin(a),z+v*Math.cos(a)-u*Math.sin(a)];
const {x:t,z:d}=tikiSpot,{x:u,z:v}=schoolSpot;
hubBoxes.push(
 [u-2,u+2,v-1,v+1,0,3.54],
 [u-.72,u+1.99,v+3.05,v+3.95,0,2.29],
 [u-2.2,u-1.8,v+3.05,v+3.45,0,1.83],
 [t-4,t+4,d-3,d+2.5,0,3.76],
 [t-3.58,t-1.12,d+2.45,d+2.96,0,1.2],
 [t+1.12,t+3.58,d+2.45,d+2.96,0,1.2],
 ...[-3.85,3.85].map(a=>[t+a-.202,t+a+.202,d+2.65,d+3.05,0,4.52])
);
hubRoofs.push([u-2.4,u+2.4,v-1.4,v+1.4,2.45,3.54],[t-4.55,t+4.55,d-3.68,d+3.68,3.38,5.97]);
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
 for(const s of [-1,1])seats.push([...point(x,z,a,s*.731,.429),a])
}
for(const [x,z,a] of seats){
 const [u,v]=point(x,z,a,0,-.628);
 hubBoxes.push([...footprint(x,z,0,.362,1.024,.423,a),'wood'],
  [...footprint(u,v,0,.359,.302,1.032,a),'wood'])
}
export function onHubWalk(x,z){
 if(x<left||x>porchLink[1]||z<stairLink[2]||z>19.51)return false;
 if(x>=stairLink[0]&&x<=stairLink[1]&&z<=stairLink[3])return true;
 if(x>=porchLink[0]&&x<=porchLink[1]&&z>=porchLink[2]&&z<=porchLink[3])return true;
 if(x>right)return false;
 const plank=mainWalk[Math.min(count-1,Math.floor((x-left)/pitch))];
 return z>=plank[2]&&z<=plank[3]
}
export const beachToys=[...boundaryStrips,[-34,-32,25.6,27.4],[27.3,29.3,20.5,22.3],[37.3,39.3,27.5,29.3],[-9.54,-9.20,26.01,26.35]];
