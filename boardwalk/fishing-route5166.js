import {fishingT} from './fishing-pier25.js';
// The charter's centre line now runs parallel to the marina fingers.
// Side and longitudinal measurements describe the same local boat frame
// as the model. A short plate connects its stern to the last slip.
export const moor=Object.freeze({x:-35.75,z:94.55,yaw:Math.PI/2,start:54,stern:-2.616,bow:3.828,height:.86});
export const tourStops=[
 {x:-16.4,z:58.3,yaw:Math.PI,name:'Shoreline',quest:true,height:0},
 {x:moor.x,z:moor.z,yaw:moor.yaw,name:'Moored boat',quest:true,height:moor.height}
];
export const marinaX=-42.8,marinaL=-44.6,marinaR=-41;
export const fingers=Array.from({length:6},(_,j)=>[66+6.35*j,j===5?-30:-31,j===5?-55.5:-54.5]);
export const bridgeEnd=-3.52;
export const marinaFloors=[
 [marinaL,marinaR,54,99],
 ...fingers.map(([z,end,start])=>[start,end,z-.94,z+.94]),
 [marinaR,moor.x+bridgeEnd,moor.z-.94,moor.z+.94]
];
// The floating display hulls use the same sizes as their water exclusions.
// [type,x,z,direction,scale,accent]. Leave the rental berths at (-35.8,75.525)
// and (-50,94.575), as well as the charter approach, unobstructed.
export const mooredFleet=[
 ['ski',-51.77,69.175,-1,1,0xf26729],['ski',-47.84,69.175,-1,1,0x00bfbc],
 ['sloop',-49.75,75.525,-1,1.12,0x086f95],['sport',-50,81.875,-1,1.22,0xeb513d],
 ['sail',-49.38,88.225,-1,.99],['cabin',-35.9,69.175,1,1.17,0x115584],
 ['wake',-35.5,81.875,1,1.24],['sloop',-35.92,88.225,1,1.04,0xe05d36]
];
export const marinaHulls=mooredFleet.map(([type,x,z,,k])=>{
 const ski=type==='ski',half=(ski?1.014:2.05)*k;
 return [x-half,z,x+half,z,(ski?.56:1.12)*k]
});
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
 return x>=-55.5&&x<=-30&&z>=54&&z<=99&&marinaFloors.some(([a,b,c,d])=>x>=a&&x<=b&&z>=c&&z<=d)
}
export function fishingDeck(x,z){
 // The first metre overlaps the curved apron so the recessed walking
 // radius has a continuous connection across the timber joint.
 return z>=118&&z<=fishingT.front&&Math.abs(x)<=(z<fishingT.back?2:fishingT.half)
}
export function mooringLimits(x,z){
 return z>moor.start+.1&&z<60.15&&Math.abs(x-marinaX)>1.46&&Math.abs(x-marinaX)<1.94
}
export const charterHulls=[
 [moor.x+moor.stern+.59,moor.z,moor.x+moor.bow-2.32,moor.z,2.304],
 [moor.x+moor.bow-2.21,moor.z,moor.x+moor.bow-.93,moor.z,1.62]
];
