// Horizontal beach promenade, all coordinates in metres. North is the
// sidewalk, south is the sand. The pier rises independently from z = -1.
export const promenadeY=.32,curbZ=-9.4,sidewalkEdge=65.5;
// Main deck, attractions and fishing docks share a single high-water datum.
export const pierY=3.15;
export const underpassStart=12,rampEnd=15,risers=3;
export const flights=[[-60,-50,-1,1.2],[-12,-5.3,-1,1.2],[31,41,-1,1.2]];
export const rails=[[-124,-60],[-50,-12],[-5.3,-5],[5,5.812],[9.488,31],[41,90]];
export const boothX45=7.65;
export const welcomeArc45=Array.from({length:21},(_,i)=>{
 const a=(i-10)*Math.PI/20;
 return [boothX45+1.92*Math.sin(a),-1.102+.52*Math.cos(a)**2]
});
// Both wood paths have a dedicated pair of stairs. Match the guard
// breaks, visual treads, route graph and vehicle contact at each landing.
export const gateZ=58.4,beachY=pierY;
export const beachWidth=z=>5-1.90*Math.max(0,Math.min(1,(z-1)/6));
export const stairPairs=[17.56,34.96].map(z=>Object.freeze({z,half:1.4,from:3.10,to:9.10,risers:16}));
export const onPierStairs=(x,z,pad=0)=>stairPairs.some(s=>Math.abs(z-s.z)<=s.half+pad&&
 Math.abs(x)>=s.from-pad&&Math.abs(x)<=s.to+pad);
export const stepsAt=(x,z)=>stairPairs.find(s=>Math.abs(z-s.z)<=s.half&&Math.abs(x)>=s.from&&Math.abs(x)<=s.to);
export const stepHeight=(s,x)=>pierY*Math.min(1,Math.max(0,(s.to-Math.abs(x))/(s.to-s.from)));
export function promenadeBack(x){
 return -8.2+3*Math.max(0,(-88-x)/36,(x-66)/24)
}
export function rampHeight(z){
 return z>=rampEnd?pierY:promenadeY+(pierY-promenadeY)*Math.max(0,(z+1)/(rampEnd+1))
}
export function onPromenade(x,z){
 if(x< -123.55||x>89.55||z> -1.38)return null;
 if(Math.abs(x)>sidewalkEdge)return z>=promenadeBack(x)+.39?[promenadeY,'wood']:null;
 if(z>=-8.2)return [promenadeY,'wood'];
 return [promenadeY*(z-curbZ)/1.2,'wood']
}
