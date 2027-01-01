// The court walk joins both stair landings. Four long straightaways and
// two S bends are laid out from the same tangencies as the planked turns.
import {stairPairs} from './promenade-layout.js';
import {marinaX,moor} from './fishing-route5166.js';
import {service,walkLimits} from './garage-layout.js';
const half=1.4,r=3.12,step=Math.PI/2,west=-57.8,{north,south}=walkLimits;
export const rentalJunction=[west,service[1]];
const [[x0,z0],[x1,z1]]=stairPairs.map(({to,z})=>[-to,z]);
const angle=(x,z,k)=>({x,z,k,r,half});
const near=-14.35,far=-15;
export const courtBends=[
 angle(near+r,z0-r,1),angle(near-r,north+r,3),
 angle(west+r,north+r,2),angle(west+r,south-r,1),
 angle(far-r,south-r,0),angle(far+r,z1+r,2)
];
const horiz=(x,X,z)=>[x,X,z-half,z+half],vert=(x,z,Z)=>[x-half,x+half,z,Z];
export const courtStraights=[
 horiz(near+r,x0,z0),vert(near,north+r,z0-r),horiz(west+r,near-r,north),
 vert(west,north+r,south-r),horiz(west+r,far-r,south),
 vert(far,z1+r,south-r),horiz(far+r,x1,z1),
 vert(marinaX,south+half,moor.start),horiz(service[0]-.14,west+3.25,service[1]),vert(west+3.25,service[1],north)
];
// The renderer follows exact circular radii. The scenery and buried-find
// exclusion masks use small conservative sections around the same arcs.
export const courtMask=courtBends.flatMap(({x,z,k})=>Array.from({length:6},(_,i)=>{
 const a=(k+i/6)*step,b=a+step/6;
 const span=f=>[f(a)*(r-half),f(a)*(r+half),f(b)*(r-half),f(b)*(r+half)];
 const X=span(Math.cos),Z=span(Math.sin);
 return [x+Math.min(...X),x+Math.max(...X),z+Math.min(...Z),z+Math.max(...Z)]
}));
export function courtWalk(x,z){
 if(x<service[0]-.14||x>x0||z<north-half||z>moor.start)return false;
 for(const [l,R,t,b] of courtStraights)if(x>=l&&x<=R&&z>=t&&z<=b)return true;
 for(const q of courtBends){
  const dx=x-q.x,dz=z-q.z,d=dx*dx+dz*dz;
  if((q.k===1||q.k===2?dx<=0:dx>=0)&&(q.k<2?dz>=0:dz<=0)&&
     d>=(r-half)**2&&d<=(r+half)**2)return true
 }
 return false
}
export const courtLights=[
 [-11.1,z0-1.86],[-11.1,z1+1.86],
 ...[-19,-28,-37,-46,-55].map((x,i)=>[x,north+(i%2?-1:1)*1.86]),
 ...[-19,-27,-35,-45,-53].map((x,i)=>[x,south+(i%2?1:-1)*1.86]),
 ...[17.3,25.5,33.7,41.9].map((z,i)=>[west+(i%2?1:-1)*1.86,z]),
 [marinaX+1.86,50.5],[-63.1,service[1]+1.86]
];
