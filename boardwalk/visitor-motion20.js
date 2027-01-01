// Fixed-step pedestrians have a single reservation set across instanced and
// individually rigged walkers. Steering uses simulation positions, never a
// projected position, render visibility or the player's camera swing.
import {valid,surface} from './land.js?v=2612271115';
import {chaseSpeed670,flightSeconds,swimSpeed670,corridor130} from './visitor-launch667.js';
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
// The scripted target keeps walking while its actor is knocked down.
// Record bends as they pass, then jog back through the verified launch lane
// and the missed turns. No chase across walls and no full world path search.
function detour130(p,mark){
 const angle=Math.atan2(mark.x-p.x,mark.z-p.z);
 let best,score=Infinity;
 for(const radius of [.84,1.74,3.25,5.4]){
  for(const turn of [1.22,-1.22,1.72,-1.72,.78,-.78,2.15,-2.15,2.64,-2.64]){
   const x=p.x+radius*Math.sin(angle+turn),z=p.z+radius*Math.cos(angle+turn);
   const ground=valid(x,z);
   if(!ground||Math.abs(ground[0]-p.y)>.8)continue;
   const value=radius+Math.hypot(x-mark.x,z-mark.z);
   if(value>score)continue;
   const point={x,z,y:ground[0]};
   if(corridor130(p,point)&&corridor130(point,mark)){score=value;best=point}
  }
  if(best)return best
 }
}
function returnLane(g,n,X,Z){
 let r=g.recover130;
 if(n&&n!==r?.hit){
  const {from,launch}=n;
  const count=Math.max(1,Math.ceil(Math.hypot(from.x-launch.x,from.z-launch.z)/1.8));
  r=g.recover130={hit:n,points:[],index:0};
  for(let i=1;i<=count;i++){
   const x=launch.x+(from.x-launch.x)*i/count,z=launch.z+(from.z-launch.z)*i/count;
   const floor=valid(x,z);
   if(floor)r.points.push({x,z,y:floor[0]})
  }
 }
 const p=g.root.position,last=r.points.at(-1);
 if((!last||(X-last.x)**2+(Z-last.z)**2>.31)&&r.points.length<128){
  const ground=valid(X,Z);
  if(ground)r.points.push({x:X,z:Z,y:ground[0]})
 }
 if(n)return;
 if(r.index>=16){r.points.splice(0,r.index);r.index=0}
 const goalDist=(p.x-X)**2+(p.z-Z)**2;
 // Look a few steps ahead so a guest following another down the pier can
 // overtake, rather than orbiting a breadcrumb occupied by that person.
 let mark=r.points[r.index];
 if(mark&&(!r.until||((p.x-mark.x)**2+(p.z-mark.z)**2<1.3&&r.until<9))){
  r.until=12;
  if(!corridor130(p,mark)&&!(r.defer>0)){
   r.defer=28;
   const around=detour130(p,mark);
   if(around){r.points.splice(r.index,0,around);return around}
  }
  if(goalDist<6.25&&last&&corridor130(p,last)){g.recover130=null;return}
  for(let j=Math.min(r.points.length-1,r.index+6);j>r.index;j--){
   const q=r.points[j];
   if((p.x-q.x)**2+(p.z-q.z)**2<19&&corridor130(p,q)){
    r.index=j;mark=q;break
   }
  }
 }
 r.until--;if(r.defer>0)r.defer--;
 if(mark&&((p.x-mark.x)**2+(p.z-mark.z)**2>.4||goalDist>1))return mark;
 g.recover130=null
}
// In a narrow lane two stationary neighbours can block every forward
// heading at once. After a genuine standstill, pick a short walking target
// in the nearest open gap, including over the shoulder. Never teleport a
// guest or ignore the normal floor, turning, and separation tests.
const yieldAngles139=[.97,-.97,1.42,-1.42,1.83,-1.83,2.17,-2.17,2.57,-2.57,Math.PI];
function stepAside139(g,p,X,Z,crowd,locals){
 collect(g,p,crowd,locals);
 const angle=Math.atan2(X-p.x,Z-p.z);
 for(const length of [1.14,.61]){
  for(const turn of yieldAngles139){
   const u=Math.sin(angle+turn),v=Math.cos(angle+turn);
   let free=true;
   for(const q of neighbors){
    // Test the closest approach along the entire segment. If a player
    // stepped into the guest, only allow a step away from that player.
    const along=clamp(u*q.x+v*q.z,0,length);
    if(along>0&&(q.x-u*along)**2+(q.z-v*along)**2<q.gap*q.gap){free=false;break}
   }
   if(!free)continue;
   const x=p.x+length*u,z=p.z+length*v,floor=valid(x,z);
   if(!floor)continue;
   const n={x,z,y:floor[0],time:1.74};
   if(corridor130(p,n))return n
  }
 }
}
export function stepVisitor(g,X,Z,look,dt,crowd,locals,limit=2.38){
 const p=g.root.position;
 if(!g.placed){
  const floor=valid(X,Z);if(!floor)return 0;
  g.recover130=null;g.aside139=null;g.wait139=0;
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
   returnLane(g,n,X,Z);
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
 if(!chase&&g.recover130){
  const point=returnLane(g,null,X,Z);
  if(point){X=point.x;Z=point.z;limit=3.85}
 }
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
 if(chase||g.recover130||!(limit>.1)){
  g.aside139=null;g.wait139=0
 }else{
  if(!g.aside139){
   const blocked=g.speed<.12&&(X-p.x)**2+(Z-p.z)**2>1;
   g.wait139=blocked?(g.wait139||0)+dt:0;
   if(g.wait139>.56){
    g.wait139=0;
    g.aside139=stepAside139(g,p,X,Z,crowd,locals)
   }
  }
  const n=g.aside139;
  if(n){
   if((n.time-=dt)>0&&(n.x-p.x)**2+(n.z-p.z)**2>.045){
    X=n.x;Z=n.z;limit=Math.min(limit,1.58)
   }else g.aside139=null
  }
 }
 const dx=X-p.x,dz=Z-p.z,d=Math.hypot(dx,dz);
 // Align before starting a step. Slow at a destination and face the
 // counter only after the last planted foot, even on a reversed route.
 const heading=g.heading,aim=d>.022?Math.atan2(dx,dz):look;
 const speed=Math.min(limit,Math.sqrt((chase?24:10)*d),d/dt,g.speed+dt*(chase?15:6.2));
 let desired=aim,travel=0,chosenFloor=null;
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
   if(score<best){best=score;desired=dir;chosenFloor=floor}
   if(best<.001)break
  }
  if(Number.isFinite(best))travel=speed
 }
 const turn=delta(desired,heading);
 const turnStep=(chase?11:g.recover130?7.6:4.95)*dt;
 g.heading=heading+clamp(turn,-turnStep,turnStep);
 // The body travels where its feet face. Abrupt changes of course or a
 // blocked tangent become a pivot in place, never a lateral glide.
 const step=travel*dt*clamp(1.48-Math.abs(turn),0,1);
 let x=Math.sin(g.heading)*step,z=Math.cos(g.heading)*step;
 if(step>0){
  // Usually the chosen candidate and the planted step are identical.
  // Recheck only if the turn limit changed the direction or speed.
  const floor=desired===g.heading&&step===travel*dt?chosenFloor:valid(p.x+x,p.z+z);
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
