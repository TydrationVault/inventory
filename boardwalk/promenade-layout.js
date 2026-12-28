// Horizontal beach promenade, all coordinates in metres. North is the
// sidewalk, south is the sand. The pier rises independently from z = -1.
export const promenadeY=.32,curbZ=-9.4,sidewalkEdge=65.5;
// Main deck, attractions and fishing docks share a single high-water datum.
export const pierY=3.15;
export const underpassStart=12,rampEnd=15,risers=3;
export const flights=[[-60,-50,-1,1.2],[-12,-5.3,-1,1.2],[31,41,-1,1.2]];
export const rails=[[-124,-60],[-50,-12],[-5.3,-5],[5,31],[41,90]];
// Two mirrored stairways lead from the raised pier down to both beaches.
// They sit between the bents at z = 41 and 49, clear of lamps and piles.
// Drawing, walking, camera, vehicles and routes all read this one shape.
export const pierStairs=Object.freeze({z:45.75,half:1.4,from:3.10,to:9.10,risers:16});
export const stairTop=()=>rampHeight(pierStairs.z);
export const onPierStairs=(x,z,pad=0)=>Math.abs(z-pierStairs.z)<pierStairs.half+pad&&
 Math.abs(x)>pierStairs.from-pad&&Math.abs(x)<pierStairs.to+pad;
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
