// Horizontal beach promenade, all coordinates in metres. North is the
// sidewalk, south is the sand. The pier rises independently from z = -1.
export const promenadeY=.32,curbZ=-9.4,sidewalkEdge=65.5;
// Main deck, attractions and fishing docks share a single high-water datum.
export const pierY=3.15;
export const underpassStart=66,rampEnd=66,risers=3;
export const flights=[[-60,-50,-1,1.2],[-12,-5.3,-1,1.2],[31,41,-1,1.2]];
export const rails=[[-124,-60],[-50,-12],[-5.3,-5],[5,31],[41,90]];
// Shore-level timber paths cross at z=17.56. Only the final staircase is raised.
export const beachY=.027,gateZ=58.4,stepStart=59;
export const cannonPad=(x,z)=>Math.abs(x)<=3.88&&Math.abs(z-29)<=1.62;
export const beachWidth=z=>z<2?5-(5-1.83)*Math.max(0,(z+1)/3):
 z<52?1.83:z<56?1.83+(z-52)*.65:z<59?4.43:3.1;
export const onPierStairs=(x,z,pad=0)=>z>=stepStart-pad&&z<=rampEnd+pad&&Math.abs(x)<=3.1+pad;
export function promenadeBack(x){
 return -8.2+3*Math.max(0,(-88-x)/36,(x-66)/24)
}
export function rampHeight(z){
 if(z<2)return promenadeY+(beachY-promenadeY)*Math.min(1,Math.max(0,(z+1)/3));
 if(z<=stepStart)return beachY;
 return z>=rampEnd?pierY:beachY+(pierY-beachY)*(z-stepStart)/(rampEnd-stepStart)
}
export function onPromenade(x,z){
 if(x< -123.55||x>89.55||z> -1.38)return null;
 if(Math.abs(x)>sidewalkEdge)return z>=promenadeBack(x)+.39?[promenadeY,'wood']:null;
 if(z>=-8.2)return [promenadeY,'wood'];
 return [promenadeY*(z-curbZ)/1.2,'wood']
}
