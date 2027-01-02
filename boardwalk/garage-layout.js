import {circuit} from './terrain518.js';
import {stairPairs} from './promenade-layout.js';
// The midpoint of the existing stair gaps is the shared axis of the
// memorial and the net. Service and the race are on a separate apron.
export const beachAxis=(stairPairs[0].z+stairPairs[1].z)/2;
export const walkLimits={north:beachAxis-17.2,south:beachAxis+17.2};
export const garage={x:-116,z:1.32,yaw:0};
const {x,z,yaw}=garage,c=Math.cos(yaw),s=Math.sin(yaw);
export const pickup=localBay(-6.75,4.68);
const dx=circuit[0][0]-pickup[0],dz=circuit[0][1]-pickup[1],len=Math.hypot(dx,dz);
export const pitYaw=Math.atan2(dx,-dz);
// One straight tangent for the pickup, tread, race entry and map.
export function pitCurve(t,d=0){
 return [pickup[0]+dx*t-d*dz/len,pickup[1]+dz*t+d*dx/len]
}
export const approach=Array.from({length:15},(_,i)=>pitCurve(i/14));
export const pitRadius=2.29;
export const parked=[[5.94,0],[8.04,0],[10.14,0]];
export function localBay(u,v){return [x+u*c+v*s,z+v*c-u*s]}
export const till=localBay(-.5,1.71),service=localBay(-.5,2.68);
export function atCounter(m){
 const dx=m.x-x,dz=m.z-z,u=c*dx-s*dz,v=s*dx+c*dz;
 return Math.abs(u+.5)<1.72&&v>1.77&&v<3.65&&m.y<1.5
}
// Slice the rotated footprint on world X. A bounding box around an
// angled parking mat would otherwise close the aisle at both corners.
export function bay(l,r,t,b,lo,hi){
 const corners=[localBay(l,t),localBay(l,b),localBay(r,b),localBay(r,t)];
 const left=Math.min(...corners.map(p=>p[0])),right=Math.max(...corners.map(p=>p[0]));
 if(Math.abs(s)<1e-8)return [[left,right,z+t,z+b,lo,hi]];
 if(Math.abs(c)<1e-8)return [[left,right,z-r,z-l,lo,hi]];
 const n=Math.ceil((right-left)/.30);
 return Array.from({length:n},(_,i)=>{
  const a=left+(right-left)*i/n,d=left+(right-left)*(i+1)/n,depths=[];
  for(const [j,[X,Z]] of corners.entries()){
   const [u,v]=corners[(j+1)%4];
   if(X>=a&&X<=d)depths.push(Z);
   if(X===u)continue;
   for(const x of [a,d]){
    const q=(x-X)/(u-X);
    if(q>=0&&q<=1)depths.push(Z+q*(v-Z))
   }
  }
  return [a,d,Math.min(...depths),Math.max(...depths),lo,hi]
 })
}
