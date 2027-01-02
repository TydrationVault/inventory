// The court walk joins both stair landings. Four long straightaways and
// two S bends are laid out from the same tangencies as the planked turns.
import {stairPairs} from './promenade-layout.js';
import {marinaX,moor} from './fishing-route5166.js';
import {service,walkLimits} from './garage-layout.js';
import {center,plazaZ} from './beach-park141.js';
const half=1.4,r=3.15,step=Math.PI/2,west=-51.23,{north,south}=walkLimits;
const [[x0,z0],[x1,z1]]=stairPairs.map(({to,z})=>[-to,z]);
const axis=center[0]-plazaZ,outer=-12.48,branch=-55,serviceLane=service[1]+1.31,rentalTurn=2.19;
export const rentalJunction=[branch,serviceLane];
const angle=(x,z,k)=>({x,z,k,r,half});
// One mirrored pair of quarter turns runs directly onto the stone.
// The other branches meet the outer walk and wrap the entire court.
export const courtBends=[
 angle(axis+r,z0+r,2),angle(axis+r,z1-r,1),
 angle(outer-r,north+r,3),angle(outer-r,south-r,0),
 angle(west+r,north+r,2),angle(west+r,south-r,1),
 {...angle(branch+rentalTurn,13.86,1),r:rentalTurn}
];
const horiz=(x,X,z)=>[x,X,z-half,z+half],vert=(x,z,Z)=>[x-half,x+half,z,Z];
export const courtStraights=[
 horiz(axis+r,x0,z0),vert(outer,north+r,z0-half),horiz(west+r,outer-r,north),
 vert(west,north+r,south-r),horiz(west+r,outer-r,south),
 vert(outer,z1+half,south-r),horiz(axis+r,x1,z1),
 vert(marinaX,south+half,moor.start),horiz(service[0]-1.34,branch-half,serviceLane),
 vert(branch,1.2,13.86),horiz(branch+rentalTurn,west-half,13.86+rentalTurn)
];
export const verticalCourtRuns=new Set([1,3,5,7,9]);
// The renderer follows exact circular radii. The scenery and buried-find
// exclusion masks use small conservative sections around the same arcs.
export const courtMask=courtBends.flatMap(({x,z,k,r,half})=>Array.from({length:6},(_,i)=>{
 const a=(k+i/6)*step,b=a+step/6;
 const span=f=>[f(a)*(r-half),f(a)*(r+half),f(b)*(r-half),f(b)*(r+half)];
 const X=span(Math.cos),Z=span(Math.sin);
 return [x+Math.min(...X),x+Math.max(...X),z+Math.min(...Z),z+Math.max(...Z)]
}));
export function courtWalk(x,z){
 if(x<service[0]-1.34||x>x0||z<1.2||z>moor.start)return false;
 for(const [l,R,t,b] of courtStraights)if(x>=l&&x<=R&&z>=t&&z<=b)return true;
 for(const q of courtBends){
  const dx=x-q.x,dz=z-q.z,d=dx*dx+dz*dz;
  if((q.k===1||q.k===2?dx<=0:dx>=0)&&(q.k<2?dz>=0:dz<=0)&&
     d>=(q.r-q.half)**2&&d<=(q.r+q.half)**2)return true
 }
 return false
}
export const courtLights=[
 ...[-1,1].flatMap(s=>[
  [-10.4,center[1]+s*10.61],
  ...[-18.8,-26.5,-33.6,-40.4,-47.5].map((x,i)=>[x,center[1]+s*(17.2+(i%2?-1:1)*1.86)]),
  [west-1.86,center[1]+s*12.68]
 ]),
 [marinaX+1.86,50.5],
 ...Array.from({length:8},(_,i)=>[-58.62-7.34*i,serviceLane+(i%2?1:-1)*1.86])
];
