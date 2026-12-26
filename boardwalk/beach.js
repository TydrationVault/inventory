// Coordinates are shared with the collision map. Facing the sea, the beach is to the right.
// Both the packed models and the collision volumes use these offsets.
export const towerShift=[-10,9],chairShift=[-9,2];
export function shifted([x,z],[l,r,t,b,y,h]){return [l+x,r+x,t+z,b+z,y,h]}
// Winner and ten building slots, kept in front-to-back display order.
export const podiums=[[-19.5,3.5],[-23,8.15],[-16,8.15],[-23,4.85],[-16,4.85],[-23,1.55],[-16,1.55],[-23,11.45],[-16,11.45],[-23,14.75],[-16,14.75]];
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
 if(x>=-25.45&&x<=-13.55&&z>=0&&z<=16.4)return {id:'sand',name:'Sand sculptures'};
 return null
}
