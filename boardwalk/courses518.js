import {fishingT} from './fishing-pier25.js';
import {approach} from './garage-layout.js';
import {lap141 as circuit,tables} from './terrain518.js';
// Gate zero is also the finish line. Coordinates in metres, +Z seaward.
// Keep these in sync with the authoritative room course.
export const courses = {
 atv:{laps:2,radius:5.35,margin:6.25,gates:circuit,entry:approach},
};
export function beside(path,x,z,width,loop=false){
 for(let j=loop?0:1;j<path.length;j++){
  const [a,b]=path[j?j-1:path.length-1],u=path[j][0]-a,v=path[j][1]-b;
  const f=Math.min(1,Math.max(0,((x-a)*u+(z-b)*v)/(u*u+v*v||1)));
  if((x-a-f*u)**2+(z-b-f*v)**2<=width*width)return true
 }
 return false
}
export const ramps518=tables;
export const ladders518=[[10,109,8.35,109],[-2,134.34,-.65,134.34],[-42.8,99,-42.8,97.75]];
// Three original exits retain their network relocation records. The new ones
// use the same swim animation, with ordinary interpolated movement packets.
// Each tuple gives the edge and a clear, dry landing in deck coordinates.
export const extraLadders=[
 [-54.5,72.35,-53.15,72.35],[-54.5,85.05,-53.15,85.05],
 [-31,66,-32.35,66],[-31,78.7,-32.35,78.7],[-31,91.4,-32.35,91.4],
 [0,fishingT.front,0,fishingT.exit],[2,123.34,.65,123.34],
 [3.1,97.5,1.77,97.5],[-3.1,97.5,-1.77,97.5]
];
export const swimLadders=[...ladders518,...extraLadders];
