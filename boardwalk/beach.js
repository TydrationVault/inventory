// The packed models and their collision volumes share the same offsets.
export const towerShift=[-30,36],chairShift=[-17,4];
export function shifted([x,z],[l,r,t,b,y,h]){return [l+x,r+x,t+z,b+z,y,h]}
export const rentals={x:-10,z:49},welcome={x:-12.54,z:-1.78};
// One straight promenade of displays faces the main pier. Keep the
// walk around each sculpture clear as well as the aisle along the front.
export const podiums=Array.from({length:6},(_,i)=>[-14,14+i*6]);
// Paired bents under the two outer girders, with an extra-wide beach
// crossing for the rescue run near z=55. Shared by geometry and collision.
export const pierPiles=[9,17,25,33,41,49,59].flatMap(z=>[[-3.52,z],[3.52,z]]);
export const sandSolids=podiums.flatMap(([x,z],i)=>{
 const r=i?1.16:1.66;
 // Narrow strips approximate the round plinth, so the center aisle stays open.
 return Array.from({length:12},(_,j)=>{
  const lo=(j-6)*r/6,hi=(j-5)*r/6,d=Math.sqrt(r*r-Math.min(lo*lo,hi*hi));
  return [x-d,x+d,z+lo,z+hi,0,2.3]
 })
});
export function shoreAction(p){
 if(!p)return null;
 const {x,z}=p;
 if(Math.hypot(x-welcome.x,z-welcome.z)<2.35&&z< -1.4)return {id:'welcome',name:'Welcome Center'};
 if(Math.abs(p.y||0)<1.2&&podiums.some(([u,v])=>Math.hypot(x-u,z-v)<3.38))return {id:'sand',name:'Sand sculptures'};
 return null
}
