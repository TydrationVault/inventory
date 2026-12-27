// +Z opens to the beach. +X follows the pit apron to the rental start.
// Keep models, collision strips and the point of service in the same frame.
export const garage={x:-83.5,z:51.6,yaw:.24};
export const parked=[[-3.12,4.68],[2.89,4.68],[4.88,4.68]];
const {x,z,yaw}=garage,c=Math.cos(yaw),s=Math.sin(yaw);
export function localBay(u,v){return [x+u*c+v*s,z+v*c-u*s]}
export const till=localBay(-.5,1.71);
export function atCounter(m){
 const dx=m.x-x,dz=m.z-z,u=c*dx-s*dz,v=s*dx+c*dz;
 return Math.abs(u+.5)<1.72&&v>1.77&&v<3.65&&m.y<1.5
}
// Slice along the longer dimension to keep the angled edges close to
// the timber posts, counter, tool racks and parked tyres.
export function bay(l,r,t,b,lo,hi){
 const wide=(r-l)>(b-t),n=Math.ceil(Math.max(r-l,b-t)/.55);
 return Array.from({length:n},(_,i)=>{
  const a=wide?l+(r-l)*i/n:l,d=wide?l+(r-l)*(i+1)/n:r;
  const f=wide?t:t+(b-t)*i/n,g=wide?b:t+(b-t)*(i+1)/n;
  return [x+c*a+s*f,x+c*d+s*g,z+c*f-s*d,z+c*g-s*a,lo,hi]
 })
}
