// The launch shares the second marina finger. The first and last fingers
// stay open for rental pickup and the swim ladder respectively.
export const moor=Object.freeze({x:-55,start:54,pierEnd:67.61,stern:68.284,bow:74.728,height:.86});
export const tourStops=[
 {x:-16.4,z:58.3,yaw:Math.PI,name:'Shoreline',quest:true,height:0},
 {x:moor.x,z:70.9,yaw:Math.PI,name:'Moored boat',quest:true,height:moor.height}
];
export const fingers=[[61,-50],[67,-50],[73,-58.52],[77,-50]];
export const hullWidth=z=>{
 const q=Math.max(0,(z-moor.bow+2.913)/2.913);
 // Round shouldered foredeck, flared sides and a softly pinched transom.
 return 1.976*Math.sqrt(Math.max(.017,1-q*q))-.142*Math.max(0,1-(z-moor.stern)/.85)
};
export const repairPoint=Object.freeze({x:moor.x-1.48,y:1.19,z:69.15});
export const wheelhouse=Object.freeze([moor.x+.479,moor.x+1.869,68.489,69.783,.86,3.13]);
export const deckLevel=z=>moor.height*Math.min(1,Math.max(0,(z-moor.start)/(60-moor.start)));
export function charterDeck(x,z){
 const side=x-moor.x;
 if(z<moor.pierEnd-.35||z>moor.bow-.65)return false;
 if(z<moor.stern+.20)return side>=-.782&&side<=.164;
 // Crew can walk from the second finger to the tour ring on the centre
 // line and stand at the toolbox without passing through the cabin.
 if(z<wheelhouse[3]+.348&&side>.134)return false;
 if(z<69.94&&side<-.763)return false;
 if(z>moor.bow-1.35)return Math.abs(side)<hullWidth(z)-.702;
 return Math.abs(side)<hullWidth(z)-.454
}
export function marinaDeck(x,z){
 if(x< -63.15||x> -50.35||z<54||z>77.75)return false;
 if(x<=-60.85)return true;
 for(const [Z,end] of fingers){
  const far=Z===67?moor.pierEnd-.35:Z+.75;
  if(z>=Z-.75&&z<=far&&x<=end-.35)return true
 }
 return false
}
export function fishingDeck(x,z){
 return x>=4&&x<=32.60&&((z>=86.4&&z<=89.6)||(x>=28.4&&z>=77.4&&z<=98.6))
}
export function mooringLimits(x,z){
 return z>moor.start+.1&&z<60.15&&Math.abs(x+62)>1.15&&Math.abs(x+62)<1.62
}
export const charterHulls=[
 [moor.x,moor.stern+.59,moor.x,moor.bow-2.32,2.304],
 [moor.x,moor.bow-2.21,moor.x,moor.bow-.93,1.62]
];
