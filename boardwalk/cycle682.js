// One drivetrain for the local rider. Avatar yaw uses +X east and -Z north.
// Display and peer models consume the same steering, crank and wheel angles.
import {valid,surface,clamp} from './land.js';
import {swimLane24} from './seas.js';
import {shoreDepth,waterline,swimDepth} from './shore-depth20.js';
export {createCycle682,installCycleStand682} from './cycle-art682.js';

export const bikeStand682=Object.freeze({x:12,y:0,z:-10.95,yaw:Math.PI/2});
export function bikeNear682(m){
 return Math.abs(m.x-12)<=2&&Math.abs(m.y??0)<.48&&(
  (m.z>=-12.4&&m.z<=-9.8)||(m.z>=-17.12&&m.z<=-14.6))
}
const tau=Math.PI*2;
const approach=(a,b,step)=>a+clamp(b-a,-step,step);
const damping=(a,b,h,rate)=>a+(b-a)*(-Math.expm1(-h*rate));
const maxSpeed=13.5;

// Sample only built surfaces and terrain. No race loop, path or district gates.
// Never mistake a rejected solid on a dock for a gap in that dock.
function footprint(x,z,y){
 const f=valid(x,z,y+.085,1.83);
 if(f&&f[0]<=y+.26)return f;
 if(z<waterline||surface(x,z,y)||!swimLane24(x,z))return null;
 return [-shoreDepth(z),'wash']
}
function sweep(s,x,z,u,w){
 const f=footprint(x,z,s.y);
 if(!f)return false;
 // Keep the leading tyre outside walls, rails and stalls. A wheel may
 // overhang open water. Only the frame crossing the waterline counts.
 const lead=s.speed<0?-.575:.562;
 const a=x+u*lead,b=z+w*lead;
 const road=surface(a,b,f[0]);
 if(road&&(!valid(a,b,Math.max(road[0],f[0])+.035,.71)||road[0]>f[0]+.39))return false;
 s.x=x;s.z=z;s.y=f[0];s.wet=f[1]==='wash';
 s.deep=s.wet&&-f[0]>=swimDepth;
 return true
}

export function moveCycle682(s,dt,steer=0,gas=0,brake=0){
 if(s.deep||!(dt>0))return s;
 dt=Math.min(dt,.25);steer=clamp(steer,-1,1);
 brake=clamp(Math.max(-gas,brake),0,1);gas=clamp(gas,0,1);
 // At top speed each sweep covers at most 11.25 cm. Brake to a stop
 // before walking the bike back. Keep low-speed steering for tight exits.
 const steps=Math.ceil(dt*120),h=dt/steps;
 for(let i=0;i<steps;i++){
  const depth=s.wet?-s.y:0,v=s.speed||0;
  const throttle=brake>.02?-brake:gas;
  const goal=throttle*(throttle<0?3:maxSpeed)/(1+depth*1.95);
  const accel=v*throttle<0?13.5:throttle===0?2.8:throttle<0?3.8:7.5;
  s.speed=approach(v,goal,h*accel);
  const fraction=Math.abs(s.speed)/maxSpeed;
  s.steer=damping(s.steer||0,steer,h,12);
  const yawRate=(2.46-.89*fraction)*s.steer*(s.speed<0?-1:1);
  s.yaw+=yawRate*h;
  const u=Math.sin(s.yaw),w=-Math.cos(s.yaw),d=s.speed*h;
  const x=s.x,z=s.z,dx=u*d,dz=w*d;
  if(d&&!sweep(s,x+dx,z+dz,u,w)){
   // Slide the clear component along a wall. Spend no charge or extra
   // time on a warp/respawn when the front of the cycle meets a solid.
   const clear=Math.abs(dx)>Math.abs(dz)
    ?(Math.abs(dx)>1e-7&&sweep(s,x+dx,z,u,w))||(Math.abs(dz)>1e-7&&sweep(s,x,z+dz,u,w))
    :(Math.abs(dz)>1e-7&&sweep(s,x,z+dz,u,w))||(Math.abs(dx)>1e-7&&sweep(s,x+dx,z,u,w));
   if(!clear)s.speed=0;
   else s.speed*=Math.exp(-h*5*(1-Math.hypot(x-s.x,z-s.z)/Math.abs(d)))
  }
  const distance=Math.hypot(x-s.x,z-s.z)*Math.sign(d);
  s.roll=((s.roll||0)+distance/.342)%tau;
  // Pedal assist, with a freewheel when coasting. Wheel spin is independent.
  s.crank=((s.crank||0)+(gas>0?Math.min(9*h,Math.max(0,distance)*1.55):0))%tau;
  if(s.deep){s.speed=0;break}
  const fore=surface(s.x+u*.525,s.z+w*.525,s.y);
  const aft=surface(s.x-u*.525,s.z-w*.525,s.y);
  const slope=fore&&aft&&Math.abs(aft[0]-fore[0])<.68?Math.atan2(aft[0]-fore[0],1.05):0;
  s.pitch=damping(s.pitch||0,slope,h,17);
  s.lean=damping(s.lean||0,s.steer*fraction*.34,h,8.5)
 }
 return s
}

// Called after the other per-frame surf pose selection and before model.update.
// The mounted base silhouette avoids introducing running strides into the IK.
export function poseCycle682(a,state){
 const data=a.model?.group?.userData;
 if(!data)return;
 if(!state||state.deep){if(data.cycle682)delete data.cycle682;return}
 data.cycle682=state;
 a.model.surf?.('atv',0)
}
