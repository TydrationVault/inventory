import {palms as tikiPalms} from './tiki-layout140.js';
// One regulation-shaped court with expanded run-up space for 4v4.
import {footprint} from './placement.js';
import {beachAxis} from './garage-layout.js';
// The long axis points from the pier toward the ATV Rentals counter.
export const courts=[[-36.5,beachAxis]],courtYaw=0;
export const courtView=[courts[0][0],beachAxis-8.8];
export const courtBenches=courts.flatMap(([x,z])=>[-1,1].flatMap(side=>
 [-1,1].map(end=>[x+6.12*end,z+8.1*side,side>0?Math.PI:0])));
export const sandClearings=courts.map(([x,z])=>[x-12.25,x+12.25,z-6.25,z+6.25]);
export const duneCenters=[[-66,35],[-56,42],[-60,24],[-49,9],[-21,18],[-23,31],[-42,41],[-29,41],[-15,49],[-66,11],[14.3,31],[33.7,38.4],[43.5,9.8],[36,52.5]];
// Matched planting beds bracket the cabanas, Tiki garden and Surf School.
// The south-east trunk and its landward approach belong to Coco #4.
export const dunePalms=[
 // The grove follows the inland edge of the peninsula. Keep the two
 // launch lanes, the crest landing and the view out to sea open.
 [-195,33,.25,1.16],[-197.1,35,-1.1,.88],[-216,47,1.1,1.03],
 [-221,48.8,-.1,.93],[-241,61,.7,1.3],[-243.8,59.5,1.5,.88],
 [-199,17.5,-.1,.92],[-201,18.5,1.9,1.11],[-222,32,.55,.96],
 [-230,36.1,1.82,1.21],[-236,41.5,.11,.87],[-244,19,1.9,1.34],
 [-246,17.3,1.2,.95],[-254.4,30,.2,1.02],[-232,9,-.48,.84],
 [-250,67,.62,1.11],[-253.1,65.5,-1.25,.92],[-232,80.9,-.6,.8],
 [-154,30,.77,1.14],[-158,28.5,2.1,.96],
 [12,10,-.64,1.04],[32,10,2.5,1.04],...tikiPalms.map(([x,z,a,k])=>[22+x,11+z,a,k]),
 [9.12,23,.75,1],[34.88,23,2.39,1],
 [9.12,39.4,1.13,1.134],[34.88,39.4,2.01,1.134],
 [56,48,.3,1.08],[74,48,2.84,1.08],
 [-50.9,15.5,-1.48,1.07],[-48.4,14.2,1.13,.83],
 [-22.4,19.25,.81,.98],[-24.25,39.4,1.57,1.08],
 [-51.1,35.6,-.9,.89],[-31.6,48.9,-.3,.92]
];
// Only the planted margins carry driftwood, away from the footpaths.
export const driftwood=[
 [12,8.84,0,.76],[32,8.84,Math.PI,.76],
 [-51.35,17.4,.57,.68],[-24.3,18.3,-.38,.91],
 [-53.75,29.8,-.95,1.16],[-18.05,15.54,.83,.61],
 [-22.2,37.2,-.67,.85],[-33.8,48,.18,.74],[-10.4,42.1,-.31,.98]
];
// Hand-placed beds release the center of the court, benches, quest routes,
// rescue aisle and soft sand between the courtside groups for detecting.
export const grassIslands688=[
 [-52.1,15.9,.84],[-46.6,15.7,.71],[-49.7,18.65,.54],[-48.6,21.3,.82],
 [-55.1,29.1,.72],[-52.5,31.1,.63],[-50.2,34.7,.67],[-47.9,38,.61],
 [-54.2,8.1,.85],[-42.8,12.5,.48],[-29.5,14.4,.65],[-31.8,13.7,.52],
 [-24.7,19.4,.84],[-21.2,18.3,.54],[-23.8,26.3,.74],[-25.2,27.2,.47],
 [-19.9,29.6,.62],[-20.5,15.25,.87],[-10.2,13,.53],[-10.8,25.6,.6],
 [-23.75,36.9,.77],[-22.4,39.7,.69],[-25.6,40.2,.43],[-17.4,40.1,.65],
 [-11.83,41.8,.72],[-9.6,43,.62],[-35.2,47.6,.76],[-30.4,49.26,.63],
 [-27.35,54.6,.67],[-7.4,51.1,.56],[-60.2,42.4,.77],[-49.7,48,.68]
];
export const shoreSolid=[],boundaryStrips=[];
for(const [x,z] of courts){
 shoreSolid.push([x-.066,x+.066,z-6.46,z+6.46,.88,2.443]);
 for(const s of [-1,1]){
  const Z=z+s*6.54;
  shoreSolid.push([x-.27,x+.27,Z-.27,Z+.27,0,2.794]);
  boundaryStrips.push([x-12.05,x+12.05,z+6*s-.051,z+6*s+.051],
   [x+12*s-.051,x+12*s+.051,z-6.05,z+6.05])
 }
}
for(const [x,z,yaw] of courtBenches){
 const back=z-.323*Math.cos(yaw);
 shoreSolid.push([x-1.36,x+1.36,z-.37,z+.37,0,.468,'wood'],
  [x-1.36,x+1.36,back-.075,back+.075,0,.976,'wood'])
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
