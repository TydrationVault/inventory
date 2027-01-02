// The beach stadium's X axis runs along the pier. Positive depth heads
// inland. One rigid transform carries the rally, collisions and all seating.
import {footprint} from './placement.js';
import {beachAxis} from './garage-layout.js';
const {PI,cos,sin,abs}=Math;
export const center=[-36.5,beachAxis],yaw=-PI/2,plazaZ=-18,plazaRadius=5.95;
export const onBeach=(u,v,a=0)=>[center[0]-v,center[1]+u,yaw+a];
export const blocks=[],canopies=[],clearings=[],stalls=[],bleachers=[],courtyard=[],gardens=[],rails=[],lamps=[],palms=[],extras=[];
const solid=(u,v,w,d,h,y=0,a=0)=>{
 const [x,z,angle]=onBeach(u,v,a);
 (y>=2.14?canopies:blocks).push(footprint(x,z,y,w/2,d/2,h,angle))
};
const parts=(x,z,a,w,d,h,y=0)=>{
 const n=Math.ceil(abs(sin(2*a))*w/.55)+1;
 for(let j=0;j<n;j++){
  const o=w*((j+.5)/n-.5);
  solid(x+o*cos(a),z-o*sin(a),w/n,d,h,y,a)
 }
};
const clear=(x,z,w,d)=>{const [a,b]=onBeach(x,z);clearings.push([a-d/2,a+d/2,b-w/2,b+w/2])};
clear(0,0,25.4,13.9);clear(0,plazaZ,14.3,14.3);
// One continuous level terrace, including a flat margin for adjacent sand vertices.
clearings.push([-119,-52.6,10,57]);
export const canopyZ=-8.97,backZ=10.42;
for(const s of [-1,1]){
 // Leave both stair landings and the rear pedestrian path unobstructed.
 for(const side of [-1,1]){
  const r=side<0?canopyZ:backZ,a=side<0?0:PI,u=s*6.39;
  stalls.push([u,r,a,side<0]);
  bleachers.push(onBeach(u,r,a));
  for(const j of [-1,1])extras.push([...onBeach(u+j*1.73,r,a),.465,.779,'Watch volleyball']);
  solid(u,r+side*.72,6.13,2.02,1.09);
  solid(u,r+side*1.699,6.13,.152,1.64);
  if(side<0){
   for(const j of [-1,1])for(const y of [-1.68,.258])solid(u+j*3.05,r+y,.13,.13,2.93);
   solid(u,r-.77,6.52,2.97,.73,2.86)
  }
  clear(u,r+.76*side,6.3,3.1)
 }
 // Keep the two entries clear on the axis of the steps. Each quadrant
 // shares one compass setting for the seat, stone kerb and planted palm.
 for(const k of [-1,1]){
  const u=s*3.13,v=plazaZ+k*3.13,a=Math.atan2(-u,-k*3.13);
  courtyard.push([u,v,a]);
  extras.push([...onBeach(u,v,a),.465,.85,'Sit by Pier Pressure']);
  parts(u,v,a,2.6,.63,.52);
  parts(u-.271*sin(a),v-.271*cos(a),a,2.57,.106,1.02);
  gardens.push([s,k]);
  for(let i=0;i<9;i++){
   const [p,q,h]=bedPoint(s,k,(i+.5)/9,0);
   parts(p,q,h,.39,1.10,.403)
  }
  const [p,q,h]=bedPoint(s,k,.5,0);
  palms.push([p,q,h,1.04]);solid(p,q,.45,.45,5.14);
  lamps.push([s*2.13,plazaZ+k*4.91])
 }
 for(const [x,z,k] of [[13.36,11.96,1.02],[13.36,-11.96,1.02],[13.9,4.47,.83],[13.9,-4.47,.83]]){
  const u=s*x;
  palms.push([u,z,s*1.7,k]);solid(u,z,.48,.51,4.5*k)
 }
 for(const [u,v] of [[10.14,-12.19],[14.43,-6.97],[14.43,6.97],[9.55,12.27]])lamps.push([s*u,v]);
 solid(s*2.91,plazaZ-4.67,.165,.165,4.97);
 // Corner parasols with a matched pair of usable deck chairs.
 const seatYaw=PI,u=s*11.16,v=9.42;
 solid(u,v,.164,.164,2.87);solid(u,v,2.92,2.94,.65,2.24);
 for(const k of [-1,1]){
  const X=u+k*.832*cos(seatYaw)+.52*sin(seatYaw),Z=v-k*.832*sin(seatYaw)+.52*cos(seatYaw);
  extras.push([...onBeach(X,Z,seatYaw),.418,0,'Recline',true]);
  solid(X,Z,.72,2.05,.42,0,seatYaw);
  solid(X-.628*sin(seatYaw),Z-.628*cos(seatYaw),.719,.605,1.032,0,seatYaw)
 }
}
export const baseZ=-7.63,board=[11.63,-9.42,-.61],cart=[11.64,-7.26,-1.035],rack=[-11.52,-10.15,.49];
solid(0,baseZ,.94,1.43,2.71);
parts(board[0],board[1],board[2],3.18,.43,2.93);
parts(cart[0],cart[1],cart[2],1.77,.83,1.4);
parts(rack[0],rack[1],rack[2],1.38,.684,1.03);
solid(0,plazaZ,3.28,2.51,5.63);
for(const s of [-1,1]){
 solid(2.6*s,11.61,.88,.61,.52);
 solid(2.62*s,-10.31,.61,.61,1.16)
}
// Radius and bearing in metres. The same segmented curve produces
// the physical retaining wall and its coping in the render pass.
export function bedPoint(s,k,t,edge){
 const a=PI/4+.50*(t-.5),r=6.04+edge*(.39+.15*sin(t*PI)),u=s*r*cos(a),v=k*r*sin(a);
 return [u,plazaZ+v,Math.atan2(u,v)]
}
export function parkFloor(x,z){
 const u=z-center[1],v=center[0]-x-plazaZ;
 if(u*u+v*v<=plazaRadius*plazaRadius)return 'stone'
}
