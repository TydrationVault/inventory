import {waterHeight,roomTime518} from './waves518.js';

// The inside lane leaves straight alongside the compass. Round the
// offshore end of the casting deck before turning across the western bay.
// The wake boat uses the other side of this route, even with a full swing.
const controls=[
 [18.9,54],[18.9,67],[18.9,80],[18.76,122.25],[19.97,152.47],
 [12.07,171.81],[-16.88,172.93],[-25.55,137.74],[-27.8,120.9],[-41.41,112.36],
 [-62.21,114.24],[-73.57,102.19],[-80.69,73.09],[-108.17,71.51],[-115.51,103.9],
 [-107.37,146.84],[-85.74,170.13],[-52.53,145.44],[-76.58,108.08],[-116.84,141.45],
 [-105.57,195.79],[-78.08,218.04],[-27.87,206.48],[-4.38,185.8],[19.3,162.88],
 [18.88,145.34],[19.04,115.88],[18.9,80],[18.9,67],[18.9,54]
];
const ease=(a,b,t)=>{
 const u=Math.min(1,Math.max(0,(t-a)/(b-a)));
 return u*u*(3-2*u)
};
// Uniform cubic B-spline. Tabulate distance once so both boat and pilot
// travel at the same cruise speed regardless of spacing between controls.
const route=[];
let length=0;
for(let i=0;i<controls.length-3;i++){
 const [a,b,c,d]=controls.slice(i,i+4);
 for(let j=i?1:0;j<=96;j++){
  const t=j/96,q=1-t;
  const axis=k=>(q**3*a[k]+(4-6*t*t+3*t**3)*b[k]+(4-6*q*q+3*q**3)*c[k]+t**3*d[k])/6;
  const x=axis(0),z=axis(1),p=route.at(-1);
  if(p)length+=Math.hypot(x-p.x,z-p.z);
  route.push({x,z,s:length})
 }
}
function point(s){
 if(s<=0||s>=length)return {x:18.9,z:67+(s<=0?s:length-s)};
 let lo=0,hi=route.length-1;
 while(hi-lo>1){
  const i=(hi+lo)>>1;
  if(route[i].s<s)lo=i;else hi=i
 }
 const a=route[lo],b=route[hi],f=(s-a.s)/(b.s-a.s);
 return {x:a.x+(b.x-a.x)*f,z:a.z+(b.z-a.z)*f}
}
const course=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z);
const cruise=length/104.2;
function travel(t){
 // Integral of an eased throttle from rest, with a longer coast to moor.
 const ramp=(t,d)=>{const u=Math.max(0,t/d);return d*u**3*(1-.5*u)};
 return cruise*(t<8.6?ramp(t,8.6):t<=103?t-4.3:104.2-ramp(114-t,11))
}
function body(s,t,air){
 const p=point(s),a=point(s-3),b=point(s+3);
 const turn=course(p,b)-course(a,p);
 const v=cruise*ease(0,8.6,t)*(1-ease(103,114,t));
 p.speed=v;p.yaw=course(a,b);
 p.bank=-(air?.49:.32)*Math.tanh(.08*v*v*Math.sin(turn));
 return p
}
export function parasailPath673(elapsed,u=0,v=0){
 const active=elapsed>=0&&elapsed<120;
 const t=active?elapsed:0;
 const boat=body(travel(t),t,false),clock=roomTime518()%86400;
 const dx=1.8*Math.sin(boat.yaw),dz=1.8*Math.cos(boat.yaw);
 boat.y=.5*waterHeight(boat.x,boat.z,clock)+.25*(
  waterHeight(boat.x+dx,boat.z+dz,clock)+waterHeight(boat.x-dx,boat.z-dz,clock));
 // The towline pays out during ascent. Release offshore, flare alongside
 // the boat and finish on the same dry patch of beach as the launch.
 const rider=body(travel(t-2)-10.2+20.4*ease(100,116,t),t-2,true);
 rider.x+=3.9*ease(102,110,t)*(1-ease(110,116,t));
 rider.y=ease(3,24,t)*(1-ease(90,116,t))*(28+1.6*Math.sin(.15*t)+.6*Math.sin(.44*t));
 // Swing on the paid-out towline. Pulling right moves toward camera-right
 // at the default follow angle. Recover a little line as the rider banks.
 const swing=ease(3,18,t)*(1-ease(94,113,t));
 const side=9.4*u*swing,lead=1.38*u*u*swing;
 const rightX=-Math.cos(rider.yaw),rightZ=Math.sin(rider.yaw);
 rider.x+=rightX*side+rightZ*lead;
 rider.z+=rightZ*side-rightX*lead;
 rider.y+=swing*(.74*u*u-.22*Math.tanh(v*v));
 rider.drift=side;rider.heading=rider.yaw;
 rider.yaw-=swing*(.09*u+.19*Math.tanh(v));
 rider.bank+=swing*(.15*u+.19*Math.tanh(v));
 if(t>=114)boat.yaw=Math.PI*(1+ease(114,120,t));
 if(t>=116)rider.yaw=Math.PI*(1+ease(116,120,t));
 const inflate=ease(0,4,t)*(1-ease(116,120,t));
 const tow=ease(0,3,t)*(1-ease(106,109,t));
 const phase=t<3?'Fitting harness':t<14?'Taking flight':t<27?'Fishing pier flyby':
  t<39?'Marina overlook':t<50?'ATV beach':t<74?'Western sloop':
  t<93?'Skyline panorama':t<106?'Returning to shore':t<116?'Landing':'Back on the sand';
 return {active,boat,rider,inflate,tow,phase}
}
