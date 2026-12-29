// One regulation-shaped court with expanded run-up space for 6v6.
import {footprint} from './placement.js';
export const courts=[[-41.5,26]],courtYaw=Math.PI/2;
export const courtBenches=courts.flatMap(([x,z])=>[-1,1].flatMap(side=>
 [-1,1].map(end=>[x+8.1*side,z+6.12*end,-side*courtYaw])));
export const sandClearings=courts.map(([x,z])=>[x-6.25,x+6.25,z-12.25,z+12.25]);
export const duneCenters=[[-66,35],[-56,42],[-60,24],[-49,9],[-21,18],[59,9],[-23,31],[-42,41],[-29,41],[-15,49],[-66,11],[14.3,31],[55.8,28],[68.6,32],[76.4,16],[33.7,38.4],[43.5,9.8],[66.4,13],[36,52.5],[79,39]];
// Matched planting beds bracket the cabanas, Tiki garden and Surf School.
// The south-east trunk and its landward approach belong to Coco #4.
export const dunePalms=[
 [12,10,-.64,1.04],[32,10,2.5,1.04],
 [9.12,23,.75,1],[34.88,23,2.39,1],
 [9.12,39.4,1.13,1.134],[34.88,39.4,2.01,1.134],
 [56,48,.3,1.08],[74,48,2.84,1.08]
];
// Only the planted margins carry driftwood, away from the footpaths.
export const driftwood=[[12,8.84,0,.76],[32,8.84,Math.PI,.76]];
export const shoreSolid=[],boundaryStrips=[];
for(const [x,z] of courts){
 shoreSolid.push([x-6.46,x+6.46,z-.066,z+.066,.88,2.443]);
 for(const s of [-1,1]){
  const X=x+s*6.54;
  shoreSolid.push([X-.27,X+.27,z-.27,z+.27,0,2.794]);
  boundaryStrips.push([x+6*s-.051,x+6*s+.051,z-12.05,z+12.05],
   [x-6.05,x+6.05,z+12*s-.051,z+12*s+.051])
 }
}
for(const [x,z,yaw] of courtBenches){
 const back=x-.323*Math.sin(yaw);
 shoreSolid.push([x-.37,x+.37,z-1.36,z+1.36,0,.468,'wood'],
  [back-.075,back+.075,z-1.36,z+1.36,0,.976,'wood'])
}
export const duneTrees=dunePalms.map(([x,z,yaw,k])=>footprint(x,z,0,.274*k,.256*k,4.64*k,yaw));
shoreSolid.push(...duneTrees);
export const duneLogs=[];
for(const [x,z,yaw,k] of driftwood){
 // Three short boxes follow each log to preserve sand in the corners.
 const c=Math.cos(yaw)*k,s=Math.sin(yaw)*k;
 for(const t of [-.89,0,.89])duneLogs.push([...footprint(x+t*c,z-t*s,0,.468*k,.294*k,.443*k,yaw),'wood'])
}
shoreSolid.push(...duneLogs);
