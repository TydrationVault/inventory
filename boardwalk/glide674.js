import {surface,valid,support,headroom,airClear671} from './land.js?v=2612271115';
import {clearWater,swimLane24} from './seas.js';

import {launchPost as switch674} from './layout.js?v=0728212e06';
export {switch674};
export const peak674=9.2,close674=7.85;
export const limit674=(v,a,b)=>Math.max(a,Math.min(b,v));
export function smooth674(a,b,t){
 const u=limit674((t-a)/(b-a),0,1);return u*u*(3-2*u)
}
const blend=(a,b,t)=>a+(b-a)*t;
export const turn674=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
const face=(a,b,u)=>a+turn674(a,b)*u;
const ease=smooth674,pi=Math.PI;
// The same compression drives the moving cap and the performer's wrist.
export function press6812(t){
 if(t<.64)return ease(.54,.64,t);
 if(t>=.95)return 0;
 const u=(t-.64)/.31;
 return Math.cos(1.65*pi*u)*(1-ease(0,1,u))*Math.exp(-1.9*u)
}
export function script674(r,t){
 // Approach radially, press the switch, then walk around the fixed post
 // along a tangent to the centre. All observers sample the same timeline.
 const {sx,sz}=r,dx=sx-switch674.x,dz=sz-switch674.z;
 const a=Math.atan2(dx,dz),radius=.69,centre=109;
 const arc=turn674(a,-pi/2),swing=Math.sign(arc)*Math.max(0,Math.abs(arc)-Math.acos(radius/switch674.x));
 const end=a+swing,ex=switch674.x+radius*Math.sin(end),ez=switch674.z+radius*Math.cos(end);
 const heading=Math.atan2(-ex,centre-ez),contact=a+pi;
 const arcLen=radius*Math.abs(swing),length=Math.hypot(ex,centre-ez)+arcLen;
 const u=limit674((t-.96)/1.84,0,1);
 // Set off quickly and ease down over the last steps, so the run settles
 // through a walk before the feet stop on the compass.
 const off=.12,slow=.30,even=1-(off+slow)/2;
 const d=length*(u<off?u*u/(2*off):u>1-slow?even-(1-u)**2/(2*slow):u-off/2)/even;
 r.press=press6812(t);
 if(t<=.96){
  const step=ease(0,.43,t);
  r.x=blend(sx,switch674.x+radius*Math.sin(a),step);
  r.z=blend(sz,switch674.z+radius*Math.cos(a),step);
  r.walk=t<.43?Math.abs(Math.hypot(dx,dz)-radius)/.43*Math.sin(pi*t/.43)*1.57:0;
  r.yaw=face(pi-r.syaw,contact,ease(0,.4,t))
 }else if(d<arcLen){
  const angle=a+swing*d/arcLen;
  r.x=switch674.x+radius*Math.sin(angle);r.z=switch674.z+radius*Math.cos(angle);
  r.yaw=angle+Math.sign(swing)*pi/2
 }else{
  const v=(d-arcLen)/(length-arcLen);
  r.x=ex*(1-v);r.z=blend(ez,centre,v);
  r.yaw=face(heading,pi,ease(2.24,2.8,t))
 }
 if(t>.96)r.walk=length/(1.84*even)*Math.min(u/off,(1-u)/slow,1);
 const out=swing?a+Math.sign(swing)*pi/2:heading;
 // Turn away from the switch over the first slow steps.
 if(t>.80&&t<1.36)r.yaw=face(contact,t<=.96?out:r.yaw,ease(.80,1.36,t));
 r.y=3.15-2*ease(4.1,5.25,t);
 if(t>6.2)r.y=61.15-60*(1-Math.min(1,(t-6.2)/3))**2;
 r.bank=0;r.open=0;r.speed=0;r.pitch=0;r.sink=0;
 return r
}
// Keep an actual capsule on a walkable surface. Reject roofs, posts, stalls,
// the inside of buildings, dry sand under a raised deck, and moored hulls.
function ground(x,z){
 if(x< -122.8||x>88.8||z<(Math.abs(x)>64.9?-3:-26)||z>309)return;
 const f=valid(x,z);
 if(f&&f[0]>=0&&f[0]<=7){
  const y=f[0],pad=.31;
  if(headroom(x,z,y)!==Infinity||!valid(x,z,y,1.85)||!airClear671(x,z,y)||Math.abs((support(x,z,y)?.[0]??-10)-y)>.04)return;
  for(const [i,j] of [[pad,0],[-pad,0],[0,pad],[0,-pad]]){
   const h=valid(x+i,z+j);
   if(!h||Math.abs(h[0]-y)>.25)return
  }
  return {x,y,z,wet:false}
 }
 if(!f&&clearWater(x,z)&&swimLane24(x,z)&&airClear671(x,z,0))return {x,y:0,z,wet:true}
}
export function landing674(x,z){
 x=limit674(x,-122.8,88.8);z=limit674(z,Math.abs(x)>64.9?-3:-26,309);
 const at=ground(x,z);if(at)return at;
 for(let n=1;n<=52;n++){
  const steps=16+2*n,d=n*.37;
  for(let i=0;i<steps;i++){
   const a=i*2*pi/steps;
   const q=ground(x+Math.sin(a)*d,z+Math.cos(a)*d);if(q)return q
  }
 }
 return {x:0,z:103.7,y:3.15,wet:false}
}
// Check the same curved descent that the rider will fly, not just the
// touchdown point. Aim for open ground ahead, then shorten or divert.
// Keep the incoming descent through the flare, easing vertical speed
// to zero at the surface. Start the final approach only near the deck,
// sand or sea. A low obstacle directly ahead may need an earlier turn.
const drop=f=>f+f*f*(1-f);
export function clearance684(r){
 return r.y-Math.max(0,surface(r.x,r.z,r.y)?.[0]||0)
}
function needsFlare684(r,t,vx,vz){
 if(t>=39.1)return true;
 if(r.y>11.25)return false;
 if(clearance684(r)<=2.25)return true;
 // Sweep a short section ahead of the rider instead of locking steering
 // across the entire last eleven metres of a flight.
 const reach=r.speed*.32;
 for(let d=.18;d<=reach;d+=.26){
  const y=r.y-.14-r.sink*d/r.speed;
  if(!airClear671(r.x+vx*d,r.z+vz*d,y))return true
 }
 return false
}
function approach674(r,t){
 const {x,y,z,yaw,bank}=r,reach=limit674(r.speed*limit674(clearance684(r)*.23,.58,1.6),2,22);
 const plan=(to,turn)=>({at:t,to,x,y,z,bank,yaw,turn,pitch:r.pitch,duration:limit674((y-to.y)*.45,1.08,3.45)});
 for(const angle of [0,.12,-.12,.28,-.28,.52,-.52,.86,-.86,1.28,-1.28,1.74,-1.74,2.3,-2.3,pi]){
  const ax=Math.sin(yaw+angle),az=Math.cos(yaw+angle);
  trial:for(const scale of [1,.88,.72,.55,.4,.26,.12]){
   const d=reach*scale,to=ground(x+ax*d,z+az*d);
   if(!to||to.y>y-.38)continue;
   const steps=Math.ceil(Math.hypot(d,y-to.y)*10);
   for(let i=steps-1;i>0;i--){
    const f=i/steps,u=f*(2-f);
    const px=blend(x,to.x,u),pz=blend(z,to.z,u),py=blend(y,to.y,drop(f))-.065;
    if(!airClear671(px,pz,py+.065)||!airClear671(px+.075*az,pz-.075*ax,py)||
       !airClear671(px-.075*az,pz+.075*ax,py))continue trial
   }
   return plan(to,angle)
  }
 }
 return plan(landing674(x,z),0)
}
// Integrate in small steps so pitch response and the final flare remain
// consistent on touch screens and high-refresh displays.
export function glide674(r,elapsed,delta,horizontal,forward){
 r.walk=0;
 let remain=Math.min(.25,Math.max(0,delta));
 while(remain>1e-7){
  const dt=Math.min(1/90,remain);remain-=dt;
  const t=elapsed-remain;
  if(r.approach){
   const a=r.approach,f=limit674((t-a.at)/a.duration,0,1),u=f*(2-f);
   r.x=blend(a.x,a.to.x,u);r.z=blend(a.z,a.to.z,u);
   r.y=blend(a.y,a.to.y,drop(f));
   r.yaw=a.yaw+a.turn*ease(0,.42,f);
   r.bank=a.bank*(1-u);
   r.pitch=a.pitch*(1-ease(0,.36,f))-.17*ease(.46,.76,f)*(1-ease(.77,.97,f));
   const clearance=r.y-a.to.y;
   r.settle=1-ease(.03,.79,clearance);
   r.open=ease(0,.27,clearance);
   if(f>=1)return a.to;
   continue
  }
  const lift=ease(peak674,peak674+.68,t);
  r.open=lift;
  // Speed stores energy for a flare. Sustained back pressure eventually
  // loses lift as the wing slows. Positive local X rotation noses down.
  const command=limit674(forward||0,-1,1)*lift*ease(2.25,9,r.y);
  const energy=limit674((r.speed-4.55)/6,0,1);
  const angle=command*(command>0?.48:.11+.21*energy);
  r.pitch+=(angle-r.pitch)*(1-Math.exp(-dt*4.6));
  const dive=Math.max(0,r.pitch)/.48,flare=Math.max(0,-r.pitch)/.32;
  const trim=8.8+10.3*dive-4.45*Math.min(1,flare*2.35);
  r.speed+=(trim-r.speed)*(1-Math.exp(-dt*(lift<.98?3.5:flare>.1?1.27:.86)));
  const sink=2.23+dive*(2.13+.174*r.speed)+.59*Math.abs(r.bank)-flare*(.45+1.72*energy);
  r.sink+=(Math.max(.46,sink)-r.sink)*(1-Math.exp(-dt*5.25));
  // Bank away from map edges before reaching them. Beyond the street
  // the playable apron narrows, so keep the outer corners clear.
  const dx=Math.sin(r.yaw),dz=Math.cos(r.yaw),margin=r.speed+2;
  const street=r.z< -3,minX=street?-64.9:-122.8,maxX=street?64.9:88.8;
  const minZ=Math.abs(r.x)>64.9-margin?-3:-26;
  let steer=-horizontal;
  if(dx<-.08&&r.x<minX+margin)steer=dz>=0?1:-1;
  else if(dx>.08&&r.x>maxX-margin)steer=dz>=0?-1:1;
  else if(dz<-.08&&r.z<minZ+margin)steer=dx>=0?-1:1;
  else if(dz>.08&&r.z>309-margin)steer=dx>=0?1:-1;
  r.bank+=(steer*.47-r.bank)*(1-Math.exp(-dt*6.5));
  r.yaw+=r.bank*3.32*dt;
  const vx=Math.sin(r.yaw),vz=Math.cos(r.yaw);
  r.x=limit674(r.x+vx*dt*r.speed,minX,maxX);
  r.z=limit674(r.z+vz*dt*r.speed,Math.abs(r.x)>64.9?-3:-26,309);
  r.y-=r.sink*dt*(.48+.52*lift);
  if(needsFlare684(r,t,vx,vz))r.approach=approach674(r,t)
 }
}
