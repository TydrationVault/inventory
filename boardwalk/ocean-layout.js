// World metres. +Z is offshore and +X is Kai's side from the arch.
// Boat centres, marker instancing, water exclusions and camera boxes all
// consume these same positions. Never put a fixed obstacle in the ski lane.
// From the compass looking offshore, +X is screen left.
export const lightStation={x:70,z:164,r:3.8};
export const openSeaLimit=340;
export const sloops=[
 ['Eastern sloop',80,89,3.66319,'east'],
 ['Western sloop',-20,172,2.44169,'west']
];
// Moor both western craft beyond the extended surf bank, in the open
// water between the two jet ski straightaways.
export const houseboat={x:-5,z:177,yaw:1.42};
export const flags=[[-43,130,-.616],[24,112,1.014]];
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
 [56.8,107.8,51.1,118.1,2.69],houseHull,...sailingHulls,
 [73,114,73,114,2.22],...diveFloats,[55.73,105.56,57.93,106.73,1.04],
 [75,60,75,63.96,1.31],lightBase
];
