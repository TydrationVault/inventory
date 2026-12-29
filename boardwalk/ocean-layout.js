// World metres. +Z is offshore and +X is Kai's side from the arch.
// Boat centres, marker instancing, water exclusions and camera boxes all
// consume these same positions. Never put a fixed obstacle in the ski lane.
// From the compass looking offshore, +X is screen left.
export const lightStation={x:-20,z:231,r:3.8};
export const openSeaLimit=340;
export const sloops=[
 ['Eastern sloop',97,273,-.99,'east'],
 ['Western sloop',-115,185,1.88,'west']
];
// Keep the deep-water fleet clear of the surf face and the two tow lanes.
export const houseboat={x:-82,z:136,yaw:1.85};
export const flags=[[-60,180,-.616],[36,264,1.014]];
// One set of mission anchors for the models, water masks, stage checks,
// recovery props, prompts, guide map and the cinematics.
export const missionSea=Object.freeze({
 recovery:{x:54,z:177},compass:{x:51.8,z:169.1},tanks:[56.1,168.2],
 platform:[56.86,170.12],wreck:[45,194],buoy:{x:82,z:182},
 lights:[{x:50,z:85},{x:46,z:95},{x:43,z:105}],
 gearEast:[42,185],gearMid:[48,190],gearFar:[54,195]
});
const {recovery,buoy,platform}=missionSea;
const hull=([name,x,z,yaw])=>{
 const dx=1.39*Math.sin(yaw),dz=1.39*Math.cos(yaw);
 return [x-dx,z-dz,x+dx,z+dz,1.31]
};
const {x,z,r}=lightStation;
export const lightBase=[x,z,x,z,r];
export const sailingHulls=sloops.map(hull);
const aft=-5.54,bow=5.81,westX=Math.sin(houseboat.yaw),westZ=Math.cos(houseboat.yaw);
export const houseHull=[
 houseboat.x+westX*aft,houseboat.z+westZ*aft,
 houseboat.x+westX*bow,houseboat.z+westZ*bow,2.49
];
export const diveFloats=flags.map(([x,z])=>[x,z,x,z,1.78]);
export const oceanHulls=[
 [recovery.x+2.8,recovery.z-5.2,recovery.x-2.9,recovery.z+5.1,2.69],houseHull,...sailingHulls,
 [buoy.x,buoy.z,buoy.x,buoy.z,1.22],...diveFloats,[platform[0]-1.13,platform[1]-.56,platform[0]+1.07,platform[1]+.61,1.04],
 [75,60,75,63.96,1.31],lightBase
];
