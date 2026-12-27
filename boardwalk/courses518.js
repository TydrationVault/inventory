// Gate zero is also the finish line. Coordinates in metres, +Z seaward.
// Keep these in sync with the authoritative room course.
export const courses = {
 atv:{laps:3,radius:4.75,margin:6.1,gates:[[-108,14],[-98,14],[-86,14],[-75,18],[-70,31],[-74,43],[-85,45],[-96,44],[-103,50],[-113,48],[-117,34],[-115,21]],entry:[[-110.65,9.2],[-108,14]]},
 ski:{laps:2,radius:6,margin:8,gates:[[-91,66],[-79,67],[-69,72],[-66,82],[-72,90],[-84,94],[-90,104],[-99,110],[-110,106],[-115,96],[-116,82],[-110,71],[-101,66]],entry:[[-54,37],[-43,37],[-39,39],[-38,48],[-41,57],[-55,58],[-80,55],[-101,56],[-106,61],[-101,66]]}
};
for(const points of [courses.ski.entry,courses.ski.gates])for(const p of points)p[1]+=27;
export function beside(path,x,z,width,loop=false){
 for(let j=loop?0:1;j<path.length;j++){
  const [a,b]=path[j?j-1:path.length-1],u=path[j][0]-a,v=path[j][1]-b;
  const f=Math.min(1,Math.max(0,((x-a)*u+(z-b)*v)/(u*u+v*v||1)));
  if((x-a-f*u)**2+(z-b-f*v)**2<=width*width)return true
 }
 return false
}
export const ramps518=[[-102,14,1],[-82,45,-1]].map(([x,z,side])=>({x,z,side,length:4,height:1.25,width:4.5,lip:x+4*side,deck:false}));
export const ladders518=[[-16,115,-14.35,115],[16,115,14.35,115],[24,90,24,88.65],[-62,78.1,-62,76.85]];
