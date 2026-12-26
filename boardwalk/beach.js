// Coordinates are shared with the collision map. Facing the sea, the beach is to the right.
// Both the packed models and the collision volumes use these offsets.
export const towerShift=[-10,9],chairShift=[-9,2];
export function shifted([x,z],[l,r,t,b,y,h]){return [l+x,r+x,t+z,b+z,y,h]}
export const podiums=[[-11,12.75],[-14.3,5.25],[-7.3,5.25],[-14.3,8.7],[-7.3,8.7],[-14.3,12.15],[-7.3,12.15]];
export const sandSolids=podiums.map(([x,z],i)=>{
 const r=i?.91:1.29;
 return [x-r,x+r,z-r,z+r,0,2.3]
});
export function shoreAction(p){
 if(!p)return null;
 const {x,z}=p;
 if(z>=-5.9&&z<=6.4&&Math.abs(x)<3.5)return {id:'welcome',name:'Welcome Center'};
 if(x>=-16.8&&x<=-5.2&&z>=2.1&&z<=15.1)return {id:'sand',name:'Sand sculptures'};
 return null
}
