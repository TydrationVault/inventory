// Local +Z opens towards the promenade stairs. The pit exits to the west.
// Keep models, collision strips and the point of service in the same frame.
export const garage={x:-69.5,z:14,yaw:Math.PI*.75};
export const pickup=[-72,8],apron=[-78,8.8];
// Point along the opening, two metres short of the arch to allow for
// turning radius on the way to the bridge.
export const pitYaw=Math.atan2(-10,-4);
export const parked=[[-3.12,4.68],[2.32,4.68],[4.25,4.68]];
const {x,z,yaw}=garage,c=Math.cos(yaw),s=Math.sin(yaw);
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
