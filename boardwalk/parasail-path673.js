import {waterHeight,roomTime518} from './waves518.js';

// Broad crossing legs around both sides of the bay, inside the tow
// lane. Leave the last fairway straight for the winch and boat landing.
const controls=[
 [18.9,55.2],[18.9,65.4],[18.9,75.6],[14.2,93.5],
 [25.8,142.3],[-6.3,204.1],[-53.6,224.0],[-116.7,220.8],
 [-146.5,184.2],[-151.5,122.5],[-139.2,70.1],[-84.6,67.9],
 [-56.1,112.7],[5.3,184.2],[31.1,244.6],[61.5,290.1],
 [103.7,267.1],[83.5,221.2],[15.1,244.5],[-11.3,215.0],
 [-83.9,84.7],[-137.5,89.5],[-152.4,133.5],[-145.1,187.6],
 [-115.3,222.7],[-35.3,214.3],[-6.6,190.7],[25.7,150.1],
 [14.3,92.0],[18.9,75.6],[18.9,65.4],[18.9,55.2]
];
const ease=(a,b,t)=>{
 const u=Math.min(1,Math.max(0,(t-a)/(b-a)));
 return u*u*(3-2*u)
};
// Uniform cubic B-spline with a distance lookup independent of control spacing.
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
// Spend more of the ride on gentle turns. Measure curvature over
// a broad window, then integrate the travel time at one-metre intervals.
// This keeps the horizon level without pointing the camera across a bend.
const slow=new Float32Array(Math.ceil(length)+1);
for(let i=0;i<slow.length;i++){
 const a=point(i-10),b=point(i),c=point(i+10);
 const turn=course(b,c)-course(a,b);
 slow[i]=Math.max(1,Math.abs(Math.sin(turn))*4.25)
}
const timing=[];
let end=0;
for(let i=0;i<slow.length;i++){
 let weight=0;
 for(let j=-14;j<=14;j++)weight+=(15-Math.abs(j))*(slow[i+j]||1);
 if(i)end+=weight/225*Math.min(1,length-i+1);
 timing.push(end)
}
const cruise=end/129.5;
function distance(t){
 if(t<0||t>=end)return t<0?t:length+t-end;
 let a=0,b=timing.length-1;
 while(b-a>1){
  const m=(a+b)>>1;
  if(timing[m]<t)a=m;else b=m
 }
 return a+(t-timing[a])/(timing[b]-timing[a])*Math.min(1,length-a)
}
function travel(t){
 // Integral of eased acceleration and braking. Arrive alongside the
 // beach by 139 seconds so the winch can actually finish its recovery.
 const ramp=(t,d)=>{const u=Math.max(0,t/d);return d*u**3*(1-.5*u)};
 return distance(cruise*(t<8?ramp(t,8):t<=128?t-4:129.5-ramp(139-t,11)))
}
function body(s,t,air){
 const p=point(s),a=point(s-3),b=point(s+3);
 const turn=course(p,b)-course(a,p);
 const v=travel(t+.5)-travel(t-.5);
 p.speed=v;p.yaw=course(a,b);
 p.bank=-(air?.19:.24)*Math.tanh(.08*v*v*Math.sin(turn));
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
 const swing=ease(8,18,t)*(1-ease(124,134,t));
 const side=9.4*u*swing,lead=1.38*u*u*swing;
 const rightX=-Math.cos(rider.yaw),rightZ=Math.sin(rider.yaw);
 rider.x+=rightX*side+rightZ*lead;
 rider.z+=rightZ*side-rightX*lead;
 rider.y=ease(2.7,23,t)*(1-reel)*(29+1.12*Math.sin(.12*t)+.25*Math.sin(.31*t));
 rider.y+=swing*(.74*u*u-.22*Math.tanh(v));
 rider.drift=side;
 const leadS=travel(t-2)-8.6;
 rider.heading=course(point(leadS-12),point(leadS+12));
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
  const level=ease(134,139,t);
  for(const key of ['yaw','heading']){
   const d=Math.PI-rider[key];
   rider[key]+=Math.atan2(Math.sin(d),Math.cos(d))*level
  }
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
 const phase=t<3?'Fitting harness':t<14?'Taking flight':t<19?'Fishing pier flyby':
  t<27?'Lighthouse lookout':t<38?'Western sloop':t<47?'ATV beach':
  t<57?'Marina overlook':t<67?'Across the bay':t<80?'Eastern sloop':
  t<94?'Skyline panorama':t<104?'Peninsula pass':t<119?'Sunset bank':
  t<132?'Returning to shore':t<142?'Reeling in':t<144.35?'On deck':t<145.4?'Hop ashore':'Back on the sand';
 return {active,boat,rider,inflate,tow,phase,land,leg,seatScale:1-.39*settle*(1-stride)}
}
