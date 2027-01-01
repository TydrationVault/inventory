// Fixed-step pedestrians have a single reservation set across instanced and
// individually rigged walkers. Steering uses simulation positions, never a
// projected position, render visibility or the player's camera swing.
import {valid,surface} from './land.js?v=2612271115';
import {chaseSpeed670,flightSeconds,swimSpeed670} from './visitor-launch667.js';
import {stepTrail671} from './visitor-trail671.js';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const delta=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
const fan=[0,.25,-.25,.55,-.55,.92,-.92,1.29,-1.29,1.64,-1.64];
// Steering penalties are constant per heading. A candidate whose
// minimum cost already exceeds the best route needs no trigonometry.
const penalty=fan.map(offset=>.58*(1-Math.cos(offset)));
const neighbors=[],slots23=[];
function clear(x,z){
 for(const a of neighbors){
  if((x-a.x)**2+(z-a.z)**2<a.gap*a.gap)return false
 }
 return true
}
function collect(g,p,others,locals){
 neighbors.length=0;
 // The reservation order is unchanged. Reject the many distant
 // walkers before loading body size and velocity for a near encounter.
 const px=p.x,py=p.y,pz=p.z;
 for(let i=0;i<others.length;i++){
  const a=others[i];
  if(a===g||!a.placed)continue;
  const q=a.root.position,x=q.x-px;
  if(Math.abs(x)>=3)continue;
  const z=q.z-pz;
  if(x*x+z*z<9&&Math.abs(q.y-py)<=1.15){
   const slot=slots23[neighbors.length]??={};
   slot.x=x;slot.z=z;slot.gap=.35*(a.s+g.s);slot.vx=a.vx??0;slot.vz=a.vz??0;neighbors.push(slot)
  }
 }
 for(const q of locals){
  if(!q||Math.abs(q.y-py)>1.15)continue;
  const x=q.x-px,z=q.z-pz;
  if(x*x+z*z<9){
   const slot=slots23[neighbors.length]??={};
   slot.x=x;slot.z=z;slot.gap=.35*(1.18+g.s);slot.vx=slot.vz=0;neighbors.push(slot)
  }
 }
}
export function stepVisitor(g,X,Z,look,dt,crowd,locals,limit=2.38){
 const p=g.root.position;
 if(!g.placed){
  const floor=surface(X,Z);if(!floor)return 0;
  p.set(X,floor[0],Z);collect(g,p,crowd,locals);
  if(!clear(0,0)){
   let placed=false;
   for(let i=0;i<24;i++){
    const radius=.81+.76*Math.floor(i/12),x=radius*Math.sin(i*2.39996),z=radius*Math.cos(i*2.39996);
    if(!clear(x,z))continue;
    const ground=valid(X+x,Z+z);
    if(!ground||Math.abs(ground[0]-p.y)>.2)continue;
    p.set(X+x,ground[0],Z+z);placed=true;break
   }
   if(!placed)return 0
  }
  g.placed=true;g.heading=look;g.speed=g.vx=g.vz=0;return 0
 }
 const route=g.punchReturn667;
 if(route?.network){
  const q=route.network,dx=q.x-p.x,dy=q.y-p.y,dz=q.z-p.z;
  const a=Math.hypot(dx,dy,dz)>7?1:1-Math.exp(-dt*16);
  p.set(p.x+dx*a,p.y+dy*a,p.z+dz*a);
  g.heading+=delta(q.heading,g.heading)*(1-Math.exp(-dt*17));
  g.vx=dx*a/dt;g.vz=dz*a/dt;g.speed=q.speed;
  route.up=dy*a/dt;route.airAge=route.air?(route.airAge||0)+dt:0;
  return g.speed
 }
 const followsThrough=g.punchReturn667?.attackFollow;
 if(g.punchWindup&&!followsThrough){g.speed=g.vx=g.vz=0;return 0}
 // Keep the knocked-back visitor on supported ground and clear of the crowd.
 const n=g.nudge25;
 if(n&&!followsThrough){
  if(n.launch){
   const u=clamp(n.age/flightSeconds,0,1);
   const dx=n.launch.x-n.from.x,dz=n.launch.z-n.from.z;
   const x=n.from.x+dx*u,z=n.from.z+dz*u;
   p.set(x,n.from.y+(n.launch.y-n.from.y)*u,z);
   n.lift=4*u*(1-u)*(10+.18*Math.hypot(dx,dz));
   const turn=delta(Math.atan2(n.from.x-n.launch.x,n.from.z-n.launch.z),g.heading);
   g.heading+=clamp(turn,-dt*10,dt*10);
   g.speed=g.vx=g.vz=0;return 0
  }
  const s=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
  const limit=n.fall?2.18:.71;
  const want=n.fall?.42*s(n.age/.29)+(limit-.42)*s((n.age-.23)/.55):.49*s(n.age/.24)+.22*s((n.age-.21)/.24);
  if(n.pushed<want){
   collect(g,p,crowd,locals);
   const step=Math.min(n.fall?.135:.082,want-n.pushed),x=n.dx*step,z=n.dz*step;
   const floor=valid(p.x+x,p.z+z);
   if(floor&&Math.abs(floor[0]-p.y)<.16&&neighbors.every(q=>{
    const a=(q.x-x)**2+(q.z-z)**2;
    return a>=q.gap*q.gap||a>=q.x*q.x+q.z*q.z
   })){
    p.set(p.x+x,floor[0],p.z+z);n.pushed+=step
   }else n.pushed=limit
  }
  const turn=delta(Math.atan2(-n.dx,-n.dz),g.heading);
  g.heading+=clamp(turn,-dt*(n.fall?19:6.7),dt*(n.fall?19:6.7));
  g.speed=g.vx=g.vz=0;return 0
 }
 const chase=!!g.punchReturn667;
 if(chase){
  const route=g.punchReturn667,{goal}=route;
  if(!goal){g.speed=g.vx=g.vz=0;return 0}
  if(route.trace)return stepTrail671(g,route,p,dt);
  if(route.swim){
   const dx=goal.x-p.x,dz=goal.z-p.z,len=Math.hypot(dx,dz),speed=Math.min(swimSpeed670,len/dt);
   if(len>.001){
    p.x+=dx/len*speed*dt;p.z+=dz/len*speed*dt;
    g.heading+=clamp(delta(Math.atan2(dx,dz),g.heading),-dt*7,dt*7)
   }
   const floor=surface(p.x,p.z);
   if(p.z<60.03&&floor&&floor[0]<.31){
    p.y=floor[0];route.swim=false
   }else p.y=.045;
   g.speed=speed;g.vx=g.vz=0;return speed
  }
  X=goal.x;Z=goal.z;limit=chaseSpeed670
 }
 const dx=X-p.x,dz=Z-p.z,d=Math.hypot(dx,dz);
 // Align before starting a step. Slow at a destination and face the
 // counter only after the last planted foot, even on a reversed route.
 const heading=g.heading,aim=d>.022?Math.atan2(dx,dz):look;
 const speed=Math.min(limit,Math.sqrt((chase?24:10)*d),d/dt,g.speed+dt*(chase?15:6.2));
 let desired=aim,travel=0;
 if(d>.022){
  collect(g,p,crowd,locals);
  let best=Infinity;
  for(let candidate=0;candidate<fan.length;candidate++){
   if(penalty[candidate]>=best)continue;
   const offset=fan[candidate];
   const dir=aim+offset,u=Math.sin(dir),v=Math.cos(dir);
   const turn=delta(dir,heading);
   let score=penalty[candidate]+.17*(1-Math.cos(turn))+(offset<0?.043:0);
   if(score>=best)continue;
   const step=dt*speed;
   const floor=valid(p.x+u*step,p.z+v*step);
   if(!floor||Math.abs(floor[0]-p.y)>.29)continue;
   for(const {x,z,gap,vx,vz} of neighbors){
    const dist2=x*x+z*z;
    const next=(x-u*step)**2+(z-v*step)**2;
    if(next<gap*gap&&next<dist2){score=Infinity;break}
    const a=u*speed-vx,b=v*speed-vz;
    const t=clamp((x*a+z*b)/(a*a+b*b+.001),0,.66);
    const ax=x-a*t,az=z-b*t;
    if(ax*ax+az*az>(gap+.18)**2+.000001)continue;
    const risk=Math.max(0,gap+.18-Math.hypot(ax,az));
    score+=risk*risk*9
   }
   if(score<best){best=score;desired=dir}
   if(best<.001)break
  }
  if(Number.isFinite(best))travel=speed
 }
 const turn=delta(desired,heading);
 const turnStep=(chase?11:4.95)*dt;
 g.heading=heading+clamp(turn,-turnStep,turnStep);
 // The body travels where its feet face. Abrupt changes of course or a
 // blocked tangent become a pivot in place, never a lateral glide.
 const step=travel*dt*clamp(1.48-Math.abs(turn),0,1);
 let x=Math.sin(g.heading)*step,z=Math.cos(g.heading)*step;
 if(step>0){
  const floor=valid(p.x+x,p.z+z);
  let blocked=!floor||Math.abs(floor[0]-p.y)>.29;
  for(let i=0;!blocked&&i<neighbors.length;i++){
   const q=neighbors[i],next=(q.x-x)**2+(q.z-z)**2;
   blocked=next<q.gap*q.gap&&next<q.x*q.x+q.z*q.z
  }
  if(blocked)x=z=0;
  else p.set(p.x+x,floor[0],p.z+z)
 }
 g.vx=x/dt;g.vz=z/dt;g.speed=Math.hypot(g.vx,g.vz);
 return g.speed
}
