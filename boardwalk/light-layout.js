// [x, z, foot Y, cable Y]. The bridge supports sit on the outer rails;
// rear promenade supports avoid the five crosswalks, the open stairways
// and the sight lines from the coin-operated viewing stations.
import {promenadeBack,promenadeY,rampHeight} from './promenade-layout.js';
import {approachLamps,pierPlan} from './layout.js?v=0728212e06';

const front=x=>[x,-1.102,promenadeY,5.283];
const curb=x=>[x,promenadeBack(x)+.153,promenadeY,5.26];
// Feet inside the pergola and kiosk fascias, above their work surfaces.
const bracket=(x,z=-5.42)=>[x,z,3.086,5.313];
export const westStrings=[
 [front(-123.67),curb(-123.67)],[front(-112),curb(-112)],
 [front(-99.86),curb(-99.86)],[front(-88),curb(-88)],
 [front(-76),bracket(-73.25,-5.48)],[front(-62.8),curb(-62.8)],
 [front(-48.6),curb(-52.4)],[front(-36.83),bracket(-35.76)],
 [front(-25.4),curb(-28.55)],[front(-12.55),curb(-21.85)],
 [front(-5.142),curb(-10.35)]
];
export const eastStrings=[
 [front(5.32),curb(10.92)],[front(15.32),bracket(16.24)],
 [front(26.1),curb(26.91)],[front(41.48),curb(40.1)],
 [front(55.83),bracket(55.75,-5.48)],[front(65.14),curb(65.14)],
 [front(77.94),curb(77.94)],[front(89.68),curb(89.68)]
];
export const pierStrings=approachLamps.map(z=>[-1,1].map(side=>{
 const h=rampHeight(z);
 return [side*pierPlan.lamp,z,h,h+4.879]
}));
// Back corners of booths, within the existing unwalkable footprints.
export const gameStrings=[
 [[-5.78,67.01,2,7.881],[5.78,67.01,2,7.881]],
 [[-5.78,75.01,2,7.881],[5.78,75.48,2,7.881]],
 [[-5.78,83.01,2,7.881],[5.78,81.87,2,7.881]],
 [[-6.024,90.715,2,7.881],[5.77,91.58,2,7.881]],
 [[-3.01,98.908,2,7.304],[3.01,98.908,2,7.304]]
];
export const stringSolids=[...westStrings,...eastStrings,...pierStrings,...gameStrings].flat()
 .map(([x,z,h,H])=>[x-.106,x+.106,z-.106,z+.106,h,H+.136]);
