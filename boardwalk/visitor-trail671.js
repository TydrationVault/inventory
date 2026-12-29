import {rideWater,swimLane24} from './seas.js?v=2612271115';
import {airClear671,valid} from './land.js?v=2612271115';
import {chaseSpeed670,pursuitSwim671} from './visitor-launch667.js';

const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export const trailWater671=(x,z)=>swimLane24(x,z)||rideWater(x,z,'surfboard');

export function sampleTrail671(trace,p,mode){
 const {x,y,z}=p;
 if(!Number.isFinite(x+y+z))return;
 const swim=mode==='wet',air=mode==='air';
 const last=trace.at(-1);
 if(!last||last.swim!==swim||last.air!==air||gap(last,p)>=.36||Math.abs(last.y-y)>.23)
  trace.push({x,y:swim?.045:y,z,swim,air})
}

function leap(g,route,p,dt,q){
 if(route.leap?.goal!==q)route.leap={goal:q,x:p.x,y:p.y,z:p.z,age:0};
 const leg=route.leap,{lift,time}=q.vault;
 const t=Math.min(1,(leg.age+=dt)/time);
 const x=leg.x+(q.x-leg.x)*t,z=leg.z+(q.z-leg.z)*t;
 const y=leg.y+(q.y-leg.y)*t+4*lift*t*(1-t);
 const angle=Math.atan2(q.x-leg.x,q.z-leg.z);
 const turn=Math.atan2(Math.sin(angle-g.heading),Math.cos(angle-g.heading));
 g.heading+=Math.max(-13*dt,Math.min(13*dt,turn));
 g.vx=(x-p.x)/dt;g.vz=(z-p.z)/dt;g.speed=Math.hypot(g.vx,g.vz);
 route.up=(y-p.y)/dt;route.air=t<1;route.airAge=route.air?leg.age:0;
 route.swim=!route.air&&!!q.swim;
 route.momentum=g.speed;
 p.set(x,y,z);
 return g.speed
}

export function stepTrail671(g,route,p,dt){
 const q=route.goal,dx=q.x-p.x,dz=q.z-p.z,d=Math.hypot(dx,dz);
 if(q.vault)return leap(g,route,p,dt,q);
 route.leap=null;
 const angle=d>.025?Math.atan2(dx,dz):g.heading;
 const turn=Math.atan2(Math.sin(angle-g.heading),Math.cos(angle-g.heading));
 g.heading+=Math.max(-11*dt,Math.min(11*dt,turn));
 const max=q.climb?4.8:q.swim?pursuitSwim671:chaseSpeed670;
 const speed=route.momentum=Math.min(max,(route.momentum||g.speed||0)+dt*(q.swim?22:17));
 const step=Math.min(d,speed*dt*Math.max(.19,1-Math.abs(turn)*.33));
 const u=d>.001?step/d:1,x=p.x+dx*u,z=p.z+dz*u;
 const water=!route.place&&trailWater671(x,z);
 const floor=route.walkable||valid;
 let y=p.y,swimming=route.swim,airborne=route.air;
 if(q.swim){
  if(water){
   if(route.air&&y>.15)y+=Math.max(-8*dt,(.045-y)*u);
   else{y=.045;swimming=true;airborne=false}
  }else if(route.swim||route.air){g.speed=g.vx=g.vz=0;return 0}
  else{
   const foot=floor(x,z,y);
   if(!foot||Math.abs(foot[0]-y)>.3){g.speed=g.vx=g.vz=0;return 0}
   y=foot[0]
  }
 }else if(q.air||route.air){
  const rise=q.y-y;
  y+=Math.max(-8*dt,Math.min((q.climb?6:9)*dt,rise*u));
  if(!q.climb&&!(route.airClear||airClear671)(x,z,y)){g.speed=g.vx=g.vz=0;return 0}
  swimming=false;airborne=!!q.air||Math.abs(y-q.y)>.026;
 }else{
  const foot=floor(x,z,y);
  if(!foot||Math.abs(foot[0]-y)>.3){g.speed=g.vx=g.vz=0;return 0}
  y=foot[0];swimming=false;airborne=false
 }
 route.swim=swimming;
 route.airAge=airborne?(airborne===route.air?(route.airAge||0)+dt:dt):0;
 route.up=(y-p.y)/dt;route.air=airborne;
 p.set(x,y,z);
 g.vx=d>.001?dx/d*step/dt:0;g.vz=d>.001?dz/d*step/dt:0;g.speed=step/dt;
 return g.speed
}
