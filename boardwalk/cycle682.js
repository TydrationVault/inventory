// One drivetrain for the local rider. Avatar yaw uses +X east and -Z north.
// Display and peer models consume the same steering, crank and wheel angles.
import {valid,surface,clamp,headroom} from './land.js';
import {rampHeight} from './promenade-layout.js';
import {swimLane24} from './seas.js';
import {shoreDepth,waterline,swimDepth} from './shore-depth20.js';
export {createCycle682,installCycleStand682} from './cycle-art682.js';

export const bikeStand682=Object.freeze({x:12,y:0,z:-10.95,yaw:Math.PI/2});
export function bikeNear682(m){
 return Math.abs(m.x-12)<=2&&Math.abs(m.y??0)<.48&&(
  (m.z>=-12.4&&m.z<=-9.8)||(m.z>=-17.12&&m.z<=-14.6))
}
export function dismount683(p){
 if(p.wet)return p;
 // Step out on the open side of the frame, even when parked by a rail.
 for(const d of [.88,-.88,.58,-.58]){
  const x=p.x+d*Math.cos(p.yaw),z=p.z+d*Math.sin(p.yaw);
  const floor=valid(x,z,p.y,2.15);
  if(floor&&Math.abs(floor[0]-p.y)<.48&&valid((p.x+x)*.5,(p.z+z)*.5,p.y,2.15))
   return {...p,x,y:floor[0],z}
 }
 return p
}
const tau=Math.PI*2;
const approach=(a,b,step)=>a+clamp(b-a,-step,step);
const damping=(a,b,h,rate)=>a+(b-a)*(-Math.expm1(-h*rate));
const maxSpeed=13.5;

const gravity=17.6;
// Actual treads on the main pier are 7/18 m long. Use their upper envelope
// for tyres while the walking capsule uses the smoother line under it.
function roadY(x,z,f){
 if(Math.abs(x)>3.1||z<58.61||z>=66||f[1]!=='wood'||f[2])return f[0];
 return Math.max(f[0],rampHeight(z+7/18))
}
function footprint(x,z,y){
 const f=valid(x,z,y+.07,1.83);
 if(f&&f[0]<=y+.26)return f;
 if(z<waterline||surface(x,z,y)||!swimLane24(x,z))return null;
 return [-shoreDepth(z),'wash']
}
function sweep(s,x,z,u,w,y){
 const f=footprint(x,z,y);
 if(!f)return null;
 // A wheel can overhang the water; loss is assessed at the frame.
 const lead=s.speed<0?-.575:.562;
 const a=x+u*lead,b=z+w*lead,road=surface(a,b,y);
 if(road&&(!valid(a,b,Math.max(y,f[0],road[0])+.07,.71)||road[0]>Math.max(y,f[0])+.39))return null;
 s.x=x;s.z=z;
 return f
}
function launch(q,speed,grade){
 q.air=true;q.vy=speed*grade;q.rise=q.grade=0
}
// Look only one takeoff distance ahead. A solid has to be low enough to
// clear, support an actual landing, and leave headroom for the rider.
function jumpable(s,q,u,w){
 const v=s.speed;
 if(q.air||q.cool>0||s.wet||v<4.5)return;
 const d=.58+.254*v,x=s.x+d*u,z=s.z+d*w;
 const low=valid(x,z,s.y+.07,1.78);
 if(low&&low[0]<s.y+.26)return;
 const top=valid(x,z,s.y+1.38,1.83);
 if(!top||!top[2]&&(!low||top[0]-s.y<.26))return;
 const height=top[0]-s.y;
 if(height<.13||height>1.38)return;
 // Don't treat the distant incline of a ramp as a step.
 if(!top[2]){
  const prev=surface(x-u*.35,z-w*.35,s.y);
  if(!prev||top[0]-prev[0]<.25)return
 }
 const impulse=.428+height*.235;
 const rise=v*impulse*.245-gravity*.245*.245*.5;
 if(rise>height+.055)launch(q,v,impulse)
}
function suspension(s,q,f,u,w,travel,h){
 const speed=Math.abs(s.speed),x=s.x,z=s.z;
 const road=roadY(x,z,f),wash=f[1]==='wash';
 const fx=x+u*.499,fz=z+w*.499,rx=x-u*.543,rz=z-w*.543;
 const front=surface(fx,fz,s.y),back=surface(rx,rz,s.y);
 const fore=front&&!wash&&Math.abs(front[0]-f[0])<.58?roadY(fx,fz,front):road;
 const aft=back&&!wash&&Math.abs(back[0]-f[0])<.58?roadY(rx,rz,back):road;
 const slope=clamp(Math.atan2(aft-fore,1.042),-.56,.56);
 const rise=road-(q.floor??road);
 q.floor=road;q.cool=Math.max(0,q.cool-h);
 if(!q.air&&travel>.0001&&q.cool<=0&&speed>3.6&&!wash){
  const grade=rise/travel;
  // Latch the grade while climbing. When the rolling surface flattens
  // at a lip, carry that momentum into a single ballistic arc.
  if(q.rise>.08&&q.grade>.12&&grade<q.grade*.44){
   launch(q,speed,clamp(.17+q.grade*.85,.285,.574))
  }else if(grade>.04){
   q.rise+=rise;q.grade=Math.max(q.grade,Math.min(.48,grade))
  }else q.grade=q.rise=0
 }else if(!q.air)q.grade=q.rise=0;
 if(!q.air&&rise<-.13&&s.y>road+.12)launch(q,0,0);
 if(q.air){
  s.y+=(q.vy-h*gravity*.5)*h;q.vy-=h*gravity;
  const ceiling=road+headroom(x,z,s.y)-1.83;
  if(!wash&&s.y>ceiling&&ceiling>=road){s.y=ceiling;q.vy=Math.min(0,q.vy)}
  const pitch=clamp(-Math.atan2(q.vy,Math.max(4,speed))*.68,-.45,.39);
  s.pitch=damping(s.pitch||0,pitch,h,10);
  if(s.y<=road+.005&&q.vy<=0){
   q.air=false;q.cool=.15;q.vy=0
  }
 }
 if(!q.air){
  s.pitch=damping(s.pitch||0,slope,h,36);
  const p=Math.sin(s.pitch);
  s.y=wash?road:Math.max(road,fore+.499*p,aft-.543*p)+.342*(1/Math.cos(slope)-1);
 }
 // The server's water boundary applies even on a missed jump into the sea.
 s.deep=wash&&-f[0]>=swimDepth;s.wet=wash&&(!q.air||s.deep);
 if(s.deep){q.air=false;s.y=f[0]}
}

export function moveCycle682(s,dt,steer=0,gas=0,brake=0){
 if(s.deep||!(dt>0))return s;
 dt=Math.min(dt,.25);steer=clamp(steer,-1,1);
 brake=clamp(Math.max(-gas,brake),0,1);gas=clamp(gas,0,1);
 // At top speed each sweep covers at most 11.25 cm. Brake to a stop
 // before walking the bike back. Keep low-speed steering for tight exits.
 const q=s.suspension683??={air:!!s.air,vy:0,grade:0,rise:0,cool:0};
 const steps=Math.ceil(dt*120),h=dt/steps;
 for(let i=0;i<steps;i++){
  const depth=s.wet?-s.y:0,v=s.speed||0;
  const throttle=brake>.02?-brake:gas;
  const goal=throttle*(throttle<0?3:maxSpeed)/(1+depth*1.95);
  const accel=v*throttle<0?13.5:throttle===0?2.8:throttle<0?3.8:7.5;
  s.speed=q.air?v:approach(v,goal,h*accel);
  const fraction=Math.abs(s.speed)/maxSpeed;
  s.steer=damping(s.steer||0,steer,h,12);
  const yawRate=(2.46-.89*fraction)*s.steer*(s.speed<0?-1:1);
  s.yaw+=yawRate*h*(q.air?.38:1);
  const u=Math.sin(s.yaw),w=-Math.cos(s.yaw),d=s.speed*h;
  const x=s.x,z=s.z,dx=u*d,dz=w*d;
  jumpable(s,q,u,w);
  const y=s.y+(q.air?q.vy*h:0);
  let f=d&&sweep(s,x+dx,z+dz,u,w,y);
  if(!f&&d){
   // Slide a clear component along a wall. Still integrate gravity if the
   // handlebars meet a solid in mid-air.
   const alongX=()=>Math.abs(dx)>1e-7&&sweep(s,x+dx,z,u,w,y);
   const alongZ=()=>Math.abs(dz)>1e-7&&sweep(s,x,z+dz,u,w,y);
   f=Math.abs(dx)>Math.abs(dz)?alongX()||alongZ():alongZ()||alongX();
   if(!f)s.speed=0;
   else s.speed*=Math.exp(-h*5*(1-Math.hypot(x-s.x,z-s.z)/Math.abs(d)))
  }
  f||=footprint(x,z,s.y);
  const distance=Math.hypot(x-s.x,z-s.z)*Math.sign(d);
  s.roll=((s.roll||0)+distance/.342)%tau;
  // Pedal assist, with a freewheel when coasting. Wheel spin is independent.
  s.crank=((s.crank||0)+(gas>0?Math.min(9*h,Math.max(0,distance)*1.55):0))%tau;
  if(f)suspension(s,q,f,u,w,Math.abs(distance),h);
  if(s.deep){s.speed=0;break}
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
