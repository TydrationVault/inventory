import {waterHeight,roomTime518} from './waves518.js';

// The inner loop threads the marina channel, skims the western beach,
// then passes the houseboat and crosses behind the lighthouse on the way
// back to the pier. Leave the outer bay to the wake boat at all times.
const controls=[
 [18.9,55.2],[18.9,65.4],[18.9,75.6],[16.5,112],[16.5,152],
 [6,174],[-16,165],[-20,145],[-21,123],[-27,113],
 [-54,114],[-75,105],[-75,74],[-101,68],[-134,75],[-147,103],
 [-111,130],[-83,107],[-57,123],[-56,150],[-96,172],[-131,152],
 [-147,185],[-118,220],[-79,206],[-31,195],[-29,169],[-64,150],
 [-106,191],[-56,216],[-8,203],[14,226],[61,252],[99,223],
 [114,256],[55,267],[7,226],[-14,199],[15,170],[16.5,143],
 [18.9,75.6],[18.9,65.4],[18.9,55.2]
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
 if(s<=0||s>=length)return {x:18.9,z:65.4+(s<=0?s:length-s)};
 let lo=0,hi=route.length-1;
 while(hi-lo>1){
  const i=(hi+lo)>>1;
  if(route[i].s<s)lo=i;else hi=i
 }
 const a=route[lo],b=route[hi],f=(s-a.s)/(b.s-a.s);
 return {x:a.x+(b.x-a.x)*f,z:a.z+(b.z-a.z)*f}
}
const course=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z);
const cruise=length/129.5;
function travel(t){
 // Integral of eased acceleration and braking. Arrive alongside the
 // beach by 139 seconds so the winch can actually finish its recovery.
 const ramp=(t,d)=>{const u=Math.max(0,t/d);return d*u**3*(1-.5*u)};
 return cruise*(t<8?ramp(t,8):t<=128?t-4:129.5-ramp(139-t,11))
}
function body(s,t,air){
 const p=point(s),a=point(s-3),b=point(s+3);
 const turn=course(p,b)-course(a,p);
 const v=cruise*ease(0,8,t)*(1-ease(128,139,t));
 p.speed=v;p.yaw=course(a,b);
 p.bank=-(air?.49:.32)*Math.tanh(.08*v*v*Math.sin(turn));
 return p
}
export function parasailPath673(elapsed,u=0,v=0){
 const active=elapsed>=0&&elapsed<150;
 const t=active?elapsed:0;
 const boat=body(travel(t),t,false),clock=roomTime518()%86400;
 const pivot=ease(137,141,t);
 if(t>=137)boat.yaw=Math.PI*(1+pivot);
 const dx=1.8*Math.sin(boat.yaw),dz=1.8*Math.cos(boat.yaw);
 boat.y=.5*waterHeight(boat.x,boat.z,clock)+.25*(
  waterHeight(boat.x+dx,boat.z+dz,clock)+waterHeight(boat.x-dx,boat.z-dz,clock));
 const rider=body(travel(t-2)-8.6,t-2,true);
 const settle=ease(134,142,t),reel=ease(120,142,t);
 const swing=ease(4,17,t)*(1-ease(124,134,t));
 const side=9.4*u*swing,lead=1.38*u*u*swing;
 const rightX=-Math.cos(rider.yaw),rightZ=Math.sin(rider.yaw);
 rider.x+=rightX*side+rightZ*lead;
 rider.z+=rightZ*side-rightX*lead;
 rider.y=ease(2.7,23,t)*(1-reel)*(29+1.8*Math.sin(.15*t)+.78*Math.sin(.44*t));
 rider.y+=swing*(.74*u*u-.22*Math.tanh(v));
 rider.drift=side;rider.heading=rider.yaw;
 rider.yaw-=swing*(.09*u+.19*Math.tanh(v));
 rider.bank+=swing*(.15*u+.19*Math.tanh(v));
 // The skipper swings the bow back out to sea as the rider arcs round
 // the port quarter. Finish on the level teak stern before the beach hop.
 const touchdown=boat.y+.644;
 const hop=Math.max(0,Math.min(1,(t-144.35)/1.05)),stride=ease(145.4,148.9,t);
 if(t>134){
  rider.x+=(boat.x-rider.x)*settle-4.65*Math.sin(Math.PI*settle);
  rider.z+=(boat.z-2.2-rider.z)*settle;
  rider.y+=touchdown*settle;
  rider.yaw=rider.heading=Math.PI;
  rider.bank*=1-settle;
  if(hop){
   rider.y=touchdown*(1-hop)+4*.93*hop*(1-hop);
   rider.z-=(3.99*hop+2.41*stride)
  }
 }
 const inflate=ease(0,4,t)*(1-ease(140.2,142.8,t));
 const tow=ease(0,3,t)*(1-ease(139.2,141.7,t));
 const land=ease(143,143.34,t);
 const bounce=ease(143.91,144.35,t)*(1-ease(144.35,144.58,t))+
   ease(145.26,145.4,t)*(1-ease(145.4,145.79,t));
 const leg={hop:Math.sin(Math.PI*hop),brace:bounce,step:Math.sin(Math.PI*stride),stride:stride*4*Math.PI};
 const phase=t<3?'Fitting harness':t<15?'Taking flight':t<26?'Fishing pier flyby':
  t<29?'Marina overlook':t<43?'ATV beach':t<55?'Houseboat pass':
  t<83?'Western sloop':t<97?'Lighthouse lookout':t<116?'Eastern sloop':t<124?'Skyline panorama':
  t<136?'Returning to shore':t<142?'Reeling in':t<144.35?'On deck':t<145.4?'Hop ashore':'Back on the sand';
 return {active,boat,rider,inflate,tow,phase,land,leg,seatScale:1-.39*settle*(1-stride)}
}
