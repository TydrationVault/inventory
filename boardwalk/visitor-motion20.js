// Fixed-step pedestrians have a single reservation set across instanced and
// individually rigged walkers. Steering uses simulation positions, never a
// projected position, render visibility or the player's camera swing.
import {valid,surface} from './land.js?v=2612271115';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const delta=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
const fan=[0,.25,-.25,.55,-.55,.92,-.92,1.29,-1.29,1.64,-1.64];
const neighbors=[];
function clear(x,z){
 for(const a of neighbors){
  if((x-a.x)**2+(z-a.z)**2<a.gap*a.gap)return false
 }
 return true
}
function collect(g,p,others,locals){
 neighbors.length=0;
 const add=(q,s,vx=0,vz=0)=>{
  if(!q||Math.abs(q.y-p.y)>1.15)return;
  const x=q.x-p.x,z=q.z-p.z;
  if(x*x+z*z<9)neighbors.push({x,z,gap:.35*(s+g.s),vx,vz})
 };
 for(const a of others)if(a!==g&&a.placed)add(a.root.position,a.s,a.vx,a.vz);
 for(const q of locals)add(q,1.18)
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
 if(g.punchWindup){g.speed=g.vx=g.vz=0;return 0}
 // Keep the knocked-back visitor on supported ground and clear of the crowd.
 const n=g.nudge25;
 if(n){
  const s=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
  const limit=n.fall?2.18:.71;
  const want=n.fall?limit*(1-(1-clamp(n.age/.59,0,1))**2):.49*s(n.age/.24)+.22*s((n.age-.21)/.24);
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
 const dx=X-p.x,dz=Z-p.z,d=Math.hypot(dx,dz);
 // Align before starting a step. Slow at a destination and face the
 // counter only after the last planted foot, even on a reversed route.
 const heading=g.heading,aim=d>.022?Math.atan2(dx,dz):look;
 const speed=Math.min(limit,Math.sqrt(10*d),d/dt,g.speed+dt*6.2);
 let desired=aim,travel=0;
 if(d>.022){
  collect(g,p,crowd,locals);
  let best=Infinity;
  for(const offset of fan){
   const dir=aim+offset,u=Math.sin(dir),v=Math.cos(dir);
   const turn=delta(dir,heading);
   let score=.58*(1-Math.cos(offset))+.17*(1-Math.cos(turn))+(offset<0?.043:0);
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
    const risk=Math.max(0,gap+.18-Math.hypot(x-a*t,z-b*t));
    score+=risk*risk*9
   }
   if(score<best){best=score;desired=dir}
   if(best<.001)break
  }
  if(Number.isFinite(best))travel=speed
 }
 const turn=delta(desired,heading);
 g.heading=heading+clamp(turn,-dt*4.95,dt*4.95);
 // The body travels where its feet face. Abrupt changes of course or a
 // blocked tangent become a pivot in place, never a lateral glide.
 const step=travel*dt*clamp(1.48-Math.abs(turn),0,1);
 let x=Math.sin(g.heading)*step,z=Math.cos(g.heading)*step;
 if(step>0){
  const floor=valid(p.x+x,p.z+z);
  if(!floor||Math.abs(floor[0]-p.y)>.29||neighbors.some(q=>{
   const next=(q.x-x)**2+(q.z-z)**2;
   return next<q.gap*q.gap&&next<q.x*q.x+q.z*q.z
  }))x=z=0;
  else p.set(p.x+x,floor[0],p.z+z)
 }
 g.vx=x/dt;g.vz=z/dt;g.speed=Math.hypot(g.vx,g.vz);
 return g.speed
}
