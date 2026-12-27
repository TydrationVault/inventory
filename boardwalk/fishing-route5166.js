// The launch shares the second marina finger. The first and last fingers
// stay open for rental pickup and the swim ladder respectively.
export const moor=Object.freeze({x:-50,start:54,stern:68,bow:73.4,height:.86});
export const tourStops=[
 {x:-16.4,z:58.3,yaw:Math.PI,name:'Shoreline',quest:true,height:0},
 {x:moor.x,z:70.9,yaw:Math.PI,name:'Moored boat',quest:true,height:moor.height}
];
export const fingers=[[61,-45],[67,-45],[73,-52.4],[77,-45]];
export const hullWidth=z=>z<=moor.bow-2.32?1.76:Math.max(.14,1.76-1.62*((z-moor.bow+2.32)/2.32)**1.61);
export const deckLevel=z=>moor.height*Math.min(1,Math.max(0,(z-moor.start)/(60-moor.start)));
export function charterDeck(x,z){
 if(z<moor.stern-.35||z>moor.bow-.58)return false;
 const d=Math.abs(x-moor.x);
 if(z<moor.stern+1.56)return d<=.88;
 return d<hullWidth(z)-.43
}
export function marinaDeck(x,z){
 if(x< -58.15||x> -45.35||z<54||z>77.75)return false;
 if(x<=-55.85)return true;
 for(const [Z,end] of fingers)if(Math.abs(z-Z)<=.75&&x<=end-.35)return true;
 return false
}
export function fishingDeck(x,z){
 return x>=4&&x<=32.60&&((z>=86.4&&z<=89.6)||(x>=28.4&&z>=77.4&&z<=98.6))
}
export function mooringLimits(x,z){
 return z>moor.start+.1&&z<60.15&&Math.abs(x+57)>1.15&&Math.abs(x+57)<1.62
}
export const charterHulls=[
 [moor.x,moor.stern,moor.x,moor.bow-2.14,2.08],
 [moor.x,moor.bow-2.05,moor.x,moor.bow-1,1.4]
];
