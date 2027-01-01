// The beach stadium's X axis runs along the pier. Positive depth heads
// inland. One rigid transform carries the rally, collisions and all seating.
import {footprint} from './placement.js';
import {beachAxis} from './garage-layout.js';
const {PI,cos,sin,abs}=Math;
export const center=[-39,beachAxis],yaw=-PI/2,plazaZ=-20.5;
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
clear(0,0,25.4,13.9);clear(0,plazaZ,17.62,11.5);clear(0,-13,3,6);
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
 for(const k of [-1,1]){
  const u=s*3.98,v=plazaZ+k*2.88,a=Math.atan2(-u,-k*3.68);
  courtyard.push([u,v,a]);
  extras.push([...onBeach(u,v,a),.465,.85,'Sit by Pier Pressure']);
  parts(u,v,a,2.6,.63,.52);
  parts(u-.271*sin(a),v-.271*cos(a),a,2.57,.106,1.02)
 }
 for(let j=0;j<11;j++){
  const a=(j-5)*.127,x=s*7.04*cos(a),z=plazaZ+4.55*sin(a);
  gardens.push([x,z]);
  solid(x,z,.8+1.36*cos(a*1.45),.64,.49)
 }
 for(const [x,z,k] of [[6.66,-1.55,1.12],[6.41,1.88,.81],[12.93,12.34,.93],[13.14,-12.27,.69]]){
  const u=s*x,v=z>11||z< -11?z:plazaZ+z;
  palms.push([u,v,s*1.7,k]);solid(u,v,.48,.51,4.5*k)
 }
 for(const [u,v] of [[1.95,plazaZ+4.56],[5.52,plazaZ-.12],[10.43,-13.05],[13.91,-5.18],[13.91,5.18],[9.09,13.71]]){
  lamps.push([s*u,v]);solid(s*u,v,.195,.195,2.33)
 }
 // Background rail runs follow the edge of the playing area with
 // gates instead of an unbroken barrier across the approaches.
 for(const [x,z,X,Z,n] of [[3,13.71,9.09,13.71,3],[9.09,13.71,12.61,13.71,2],[12.61,13.71,13.91,12.41,1],[13.91,12.41,13.91,5.18,3],[13.91,5.18,13.91,-5.18,4]]){
  const u=s*x,U=s*X,a=Math.atan2(z-Z,U-u);
  rails.push([u,z,U,Z,n]);
  parts((u+U)/2,(z+Z)/2,a,Math.hypot(U-u,Z-z),.14,.87)
 }
 const flagX=4.83*s,flagZ=plazaZ-4.08;
 solid(flagX,flagZ,.165,.165,4.97);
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
// Arc-length sampled fan walks. Both start on the existing 2.8 m
// landings. Their margins have the same tangents as the timber nosings.
const curves=[[-10.35,-28.54,-10.35,-25.85,-2.83,-27.41,-1.87,-23.81],
 [7.05,-27.69,7.05,-25.73,2.86,-27.11,1.87,-23.81]];
export const spurs=curves.map(([x,z,a,b,c,d,u,v])=>{
 const at=t=>{
  const i=1-t,f=(m,n,o,p)=>m*i**3+3*n*i*i*t+3*o*i*t*t+p*t**3;
  return [f(x,a,c,u),f(z,b,d,v)]
 };
 const points=Array.from({length:81},(_,i)=>at(i/80));
 let total=0;
 const lengths=points.map(([x,z],i)=>{if(i)total+=Math.hypot(x-points[i-1][0],z-points[i-1][1]);return total});
 const n=Math.round(total/.288);
 return Array.from({length:n+1},(_,i)=>{
  const l=total*i/n,j=Math.max(1,lengths.findIndex(x=>x>=l-.00001)),t=(j-1+(l-lengths[j-1])/(lengths[j]-lengths[j-1]))/80;
  const [X,Z]=at(t),[a,b]=at(t+.0001),[c,d]=at(t-.0001),angle=Math.atan2(c-a,b-d);
  return [X,Z,angle]
 })
});
export function parkFloor(x,z){
 if(x< -28.1||x> -9.08||z<15.9||z>37.11)return;
 const u=z-center[1],v=center[0]-x;
 if((u/8.67)**2+((v-plazaZ)/5.59)**2<=1)return 'stone';
 if(abs(u)<1.37&&v>=-15.3&&v<=-10.99)return 'wood';
 if(v> -23.32)return;
 for(const path of spurs)for(let i=0;i<path.length;i+=2){
  const [p,q]=path[i];
  if((u-p)**2+(v-q)**2<1.278)return 'wood'
 }
}
