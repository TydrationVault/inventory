import {circuit,tables} from './terrain518.js';
// Gate zero is also the finish line. Coordinates in metres, +Z seaward.
// Keep these in sync with the authoritative room course.
export const courses = {
 atv:{laps:3,radius:4.75,margin:5.85,gates:circuit,entry:[[-73,49],[-73,43],[-79,42]]},
 ski:{laps:2,radius:6,margin:8,gates:[[-91,66],[-79,67],[-69,72],[-66,82],[-72,90],[-84,94],[-90,104],[-99,110],[-110,106],[-115,96],[-116,82],[-110,71],[-101,66]],entry:[[-54,37],[-46,37],[-41.4,39],[-41.4,49],[-41.4,59],[-55,58],[-80,55],[-101,56],[-106,61],[-101,66]]}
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
export const ramps518=tables;
export const ladders518=[[-10,109,-8.35,109],[10,109,8.35,109],[24,90,24,88.65],[-62,78.1,-62,76.85]];
// Four original exits retain their network relocation records. The new ones
// use the same swim animation, with ordinary interpolated movement packets.
// Each tuple gives the edge and a clear, dry landing in deck coordinates.
export const extraLadders=[
 [-50,61,-51.35,61],[-50,77,-51.35,77],[-63.5,70,-62,70],
 [33,88,31.38,88],[13,86,13,87.35],
 [3.1,63.36,1.77,63.36],[-3.1,63.36,-1.77,63.36],
 [3.1,97.5,1.77,97.5],[-3.1,97.5,-1.77,97.5]
];
export const swimLadders=[...ladders518,...extraLadders];
