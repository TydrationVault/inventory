// Courts run lengthwise across the west beach. Leave a wide through-route
// to Mack's station on the garage side and keep both baselines walkable.
import {footprint} from './placement.js';
export const courts=[[-49.9,12.9],[-49.9,25.9]];
export const courtBenches=[[-54.44,18.38,Math.PI],[-45.57,20.42,0],[-54.05,31.58,Math.PI],[-45.44,7.16,0]];
export const sandClearings=[[-58.05,-41.75,8.7,30.1]];
export const duneCenters=[[-66,35],[-56,42],[-42,39],[-28,32],[16.3,29],[55.8,28],[68.6,32],[77.4,21],[31.7,43.4]];
// Clumps live on the shoulders, preserving sandy corridors over the crests.
export const dunePalms=[
 [-68.94,33.4,.61,1.1],[-67.29,31.7,2.57,.87],[-53.22,43.83,1.57,1.073],
 [-44.57,40.87,3.36,.93],[-30.85,30.67,3.75,1.114],
 [13.62,26.97,2.19,1.074],[58.69,26.08,.687,.909],[71.14,30.29,2.73,1.171],
 [79.82,18.85,.897,1.084],[81.41,20.19,4.595,.888],[34.88,44.9,2.01,1.134]
];
export const driftwood=[
 [-63.39,37.63,.433,1.17],[-58.7,40.14,-.512,.93],[-39.25,36.81,.147,.84],
 [-25.14,33.96,-.926,1.016],[19.22,30.96,.335,.925],[53.08,29.78,-.84,.91],
 [65.21,33.33,.817,.962],[74.64,23.14,-.26,1.12],[29.41,40.97,.574,.86]
];
export const shoreSolid=[],boundaryStrips=[];
for(const [x,z] of courts){
 shoreSolid.push([x-.044,x+.044,z-4.31,z+4.31,.88,2.443]);
 for(const s of [-1,1]){
  const Z=z+s*4.36;
  shoreSolid.push([x-.179,x+.179,Z-.179,Z+.179,0,2.794]);
  boundaryStrips.push([x-8.03,x+8.03,z+4*s-.034,z+4*s+.034],
   [x+8*s-.034,x+8*s+.034,z-4.03,z+4.03])
 }
}
for(const [x,z,yaw] of courtBenches){
 const back=z-.323*Math.cos(yaw);
 shoreSolid.push([x-1.36,x+1.36,z-.37,z+.315,0,.468,'wood'],
  [x-1.36,x+1.36,back-.07,back+.075,0,.976,'wood'])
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
