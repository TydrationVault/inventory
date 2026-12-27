// The hull and the ramp are shared geography, including for visiting players.
// The tour only controls the gold mark and permission to fish here.
export const moor=Object.freeze({x:17.8,start:30.9,stern:37.4,bow:42.8,height:.86});
export const tourStops=[
 {x:-16.4,z:31.3,yaw:Math.PI,name:'Shoreline',quest:true,height:0},
 {x:moor.x,z:40.3,yaw:Math.PI,name:'Moored boat',quest:true,height:moor.height}
];
export const hullWidth=z=>z<=40.48?1.76:Math.max(.14,1.76-1.62*((z-40.48)/2.32)**1.61);
export const deckLevel=z=>moor.height*Math.min(1,Math.max(0,(z-moor.start)/(moor.stern-moor.start)));
export function charterDeck(x,z){
 if(z<moor.start||z>moor.bow-.58)return false;
 const d=Math.abs(x-moor.x);
 if(z<moor.stern+.16)return d<=.84;
 if(z<38.96)return d<=.88;
 return d<hullWidth(z)-.43
}
export function mooringLimits(x,z){
 return z>moor.start+.23&&z<33.15&&Math.abs(x-moor.x)>.84&&Math.abs(x-moor.x)<1.43
}
export const charterHulls=[[moor.x,33.1,moor.x,37.5,1.39],[moor.x,37.57,moor.x,40.66,2.08],[moor.x,40.75,moor.x,41.8,1.4]];
