// The charter's centre line now runs parallel to the marina fingers.
// Side and longitudinal measurements describe the same local boat frame
// as the model. A short plate connects its stern to the third finger.
export const moor=Object.freeze({x:-55,z:72.2,yaw:Math.PI/2,start:54,pierEnd:67.61,stern:-2.616,bow:3.828,height:.86});
export const tourStops=[
 {x:-16.4,z:58.3,yaw:Math.PI,name:'Shoreline',quest:true,height:0},
 {x:moor.x,z:moor.z,yaw:moor.yaw,name:'Moored boat',quest:true,height:moor.height}
];
export const fingers=[[61,-50],[67,-50],[73,-58.52],[77,-50]];
export const bridgeEnd=fingers[2][1]-moor.x;
export const hullWidth=z=>{
 const q=Math.max(0,(z-moor.bow+2.913)/2.913);
 return 1.976*Math.sqrt(Math.max(.017,1-q*q))-.142*Math.max(0,1-(z-moor.stern)/.85)
};
export const repairPoint=Object.freeze({x:moor.x-1.75,y:1.19,z:moor.z+1.48});
export const cabin=[.479,1.869,-2.411,-1.117];
export const wheelhouse=Object.freeze([moor.x+cabin[2],moor.x+cabin[3],moor.z-cabin[1],moor.z-cabin[0],.86,3.13]);
export const deckLevel=z=>moor.height*Math.min(1,Math.max(0,(z-moor.start)/(60-moor.start)));
export function charterDeck(x,z,overRail=false){
 const u=moor.z-z,v=x-moor.x;
 // Airborne capsules can reach the real gunwale. The usual walking
 // corridor still leaves room around the cabin and fishing equipment.
 if(overRail&&v>=moor.stern&&v<=moor.bow&&Math.abs(u)<=hullWidth(v)*.954&&
    !(v>=cabin[2]-.21&&v<=cabin[3]+.21&&u>=cabin[0]-.21&&u<=cabin[1]+.21))return true;
 if(v<bridgeEnd-.36||v>moor.bow-.65)return false;
 if(v<moor.stern+.20)return u>=-.782&&u<=.164;
 // Leave a continuous lane to the fishing mark between the pilot cab
 // and toolbox. Entering from the short pier does not touch the rail.
 if(v<cabin[3]+.348&&u>.134)return false;
 if(v<-.96&&u<-.763)return false;
 if(v>moor.bow-1.35)return Math.abs(u)<hullWidth(v)-.702;
 return Math.abs(u)<hullWidth(v)-.454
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
 return x>=4&&x<=33&&((z>=86&&z<=90)||(x>=28&&z>=77&&z<=99))
}
export function mooringLimits(x,z){
 return z>moor.start+.1&&z<60.15&&Math.abs(x+62)>1.15&&Math.abs(x+62)<1.62
}
export const charterHulls=[
 [moor.x+moor.stern+.59,moor.z,moor.x+moor.bow-2.32,moor.z,2.304],
 [moor.x+moor.bow-2.21,moor.z,moor.x+moor.bow-.93,moor.z,1.62]
];
