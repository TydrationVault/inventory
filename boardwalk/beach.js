// Coordinates are shared with the collision map. Facing the sea, the beach is to the right.
// Both the packed models and the collision volumes use these offsets.
export const towerShift=[-15,9],chairShift=[-9,2];
export function shifted([x,z],[l,r,t,b,y,h]){return [l+x,r+x,t+z,b+z,y,h]}
export const rentals={x:-15.6,z:14.25},welcome={x:-12.54,z:-1.78};
// Ease the outside entries towards the sea so both stair landings have a clear exit.
export const podiums=[[-27,3.5],...[3.5,6.05,8.6,11.15,13.7].flatMap(d=>{
 const z=3.5+.0068*d*d;
 return [[-27-d,z],[-27+d,z]]
})];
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
 if(z>.5&&z<8.2&&podiums.some(([u,v])=>Math.hypot(x-u,z-v)<3.38))return {id:'sand',name:'Sand sculptures'};
 return null
}
