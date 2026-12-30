import {circuit} from './terrain518.js';
// The open face looks down the sand toward the courts, across the
// promenade-to-marina footpath. The pickup leads into the near gantry.
// The court, spur, counter and entrance sign line up on the midpoint
// between the two long walks. The till sits half a metre off the bay axis.
export const walkLimits={north:10.72,south:45.1};
export const beachAxis=(walkLimits.north+walkLimits.south)*.5;
export const garage={x:-69,z:beachAxis-.5,yaw:Math.PI/2};
const {x,z,yaw}=garage,c=Math.cos(yaw),s=Math.sin(yaw);
export const pickup=localBay(6,2.475);
// One cubic joins the bay to the +Z start tangent. The tread, arrows,
// pickup orientation and race approach corridor use this same geometry.
const a1=[pickup[0],4.6],a2=[circuit[0][0],4.6];
export const pitYaw=Math.atan2(a1[0]-pickup[0],pickup[1]-a1[1]);
export function pitCurve(t,d=0){
 const [x,z]=pickup,[u,v]=a1,[m,n]=a2,[X,Z]=circuit[0],a=1-t;
 const value=(p,q,r,s)=>a*a*a*p+3*a*a*t*q+3*a*t*t*r+t*t*t*s;
 const tangent=(p,q,r,s)=>a*a*(q-p)+2*a*t*(r-q)+t*t*(s-r);
 const dx=tangent(x,u,m,X),dz=tangent(z,v,n,Z),h=Math.hypot(dx,dz);
 return [value(x,u,m,X)-d*dz/h,value(z,v,n,Z)+d*dx/h]
}
// Sample the very same curve for tyres, race arrows and the overhead map.
export const approach=Array.from({length:15},(_,i)=>pitCurve(i/14));
export const pitRadius=2.29;
export const parked=[[-3.12,4.68],[2.32,4.68],[4.25,4.68]];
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
