// Coordinates are shared with the collision map. Facing the sea, the beach is to the right.
// Both the packed models and the collision volumes use these offsets.
export const towerShift=[-15,9],chairShift=[-9,2];
export function shifted([x,z],[l,r,t,b,y,h]){return [l+x,r+x,t+z,b+z,y,h]}
// Winner between the west stairs. Alternate shore-parallel plinths so low-detail mode stays centered.
export const podiums=[[-28,3.5],...[3.65,6.35,9.05,11.75,14.45].flatMap(d=>[[-28-d,3.5],[-28+d,3.5]])];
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
 if(z>=-5.9&&z<=6.4&&Math.abs(x)<3.5)return {id:'welcome',name:'Welcome Center'};
 if(Math.abs(x+28)<16.15&&z>=.6&&z<=6.72)return {id:'sand',name:'Sand sculptures'};
 return null
}
