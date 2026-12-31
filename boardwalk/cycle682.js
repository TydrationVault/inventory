import {coastRise689} from './terrain518.js';
// One drivetrain for the local rider. Avatar yaw uses +X east and -Z north.
// Display and peer models consume the same steering, crank and wheel angles.
import {sandRise} from './coast-tide.js';
import {valid,surface,clamp,headroom,railSupport,railBlocks,airClear671} from './land.js';
import {stepsAt,stepHeight} from './promenade-layout.js';
import {swimLane24,onSea} from './seas.js';
import {shoreDepth,waterline,swimDepth,wadingLength} from './shore-depth20.js';
export {createCycle682,installCycleStand682} from './cycle-art682.js';

import {bikeLaunch} from './coast-rest.js';
export const bikeStand682=Object.freeze({x:bikeLaunch[0],y:0,z:bikeLaunch[1],yaw:Math.PI/2});
export function bikeNear682(m){
 return Math.abs(m.x-bikeStand682.x)<=2&&Math.abs(m.y??0)<.48&&Math.abs(m.z-bikeStand682.z)<=1.22
}
export function dismount683(p,rear=false){
 if(p.wet)return p;
 // Step out on the open side of the frame, even when parked by a rail.
 for(const d of rear?[-.62,.62,-.88,.88]:[.62,-.62,.88,-.88]){
  const x=p.x+d*Math.cos(p.yaw),z=p.z+d*Math.sin(p.yaw);
  const floor=valid(x,z,p.y,2.15);
  if(floor&&Math.abs(floor[0]-p.y)<.48&&valid((p.x+x)*.5,(p.z+z)*.5,p.y,2.15))
   return {...p,x,y:floor[0],z}
 }
 // A parked bike may rest on a low display. Step down onto adjacent
 // sand, outside the footprint reserved for the exhibit on foot.
 if(valid(p.x,p.z,p.y,1.83,true)?.[1]==='sandstone'){
  for(const d of [.6,1,1.5])for(let j=0;j<8;j++){
   const a=p.yaw+j*Math.PI/4+(rear?Math.PI:0);
   const x=p.x+d*Math.cos(a),z=p.z+d*Math.sin(a),floor=valid(x,z,0,2.15);
   if(floor)return {...p,x,z,y:floor[0]}
  }
 }
 return p
}
const tau=Math.PI*2;
const approach=(a,b,step)=>a+clamp(b-a,-step,step);
const damping=(a,b,h,rate)=>a+(b-a)*(-Math.expm1(-h*rate));
const maxSpeed=13.5;

const gravity=17.6;
// Follow the high side of a transverse stair tread with the tyre.
function roadY(x,z,f){
 // The rendered dunes are triangulated above the old flat navigation
 // plane. Sample the exact grid beneath each wheel, including its diagonal.
 if(f[1]==='sand')return Math.max(f[0],sandRise(x,z));
 if(f[1]==='dirt')return f[0]+.019;
 const stair=stepsAt(x,z);
 return stair&&!f[2]?Math.max(f[0],stepHeight(stair,Math.abs(x)-(stair.to-stair.from)/(2*stair.risers))):f[0]
}
function underDeck687(x,z,y,f){
 return z>=waterline&&y<.42&&f?.[1]==='wood'&&f[0]>=2.85&&swimLane24(x,z)
}
function footprint(x,z,y,air){
 const f=valid(x,z,y+.07,1.83,true);
 if(f&&f[0]<=y+.26)return f;
 if(z<waterline+coastRise689(x))return null;
 const deck=surface(x,z,y);
 if(underDeck687(x,z,y,deck))return [-shoreDepth(z-coastRise689(x)),'wash'];
 if(deck)return null;
 // Ladder and mooring margins apply to a swimmer at water level, not
 // to a bicycle coasting off the deck above them.
 if(air||y>.05?(!onSea(x,z)||!airClear671(x,z,y)):!swimLane24(x,z))return null;
 return [-shoreDepth(z-coastRise689(x)),'wash']
}
function sweep(s,x,z,u,w,y){
 const f=footprint(x,z,y,s.suspension683.air);
 if(!f)return null;
 // A wheel can overhang the water; loss is assessed at the frame.
 const lead=s.speed<0?-.575:.562;
 const a=x+u*lead,b=z+w*lead,road=surface(a,b,y);
 if(road&&!underDeck687(a,b,y,road)&&(!valid(a,b,Math.max(y,f[0],road[0])+.07,.71,true)||road[0]>Math.max(y,f[0])+.39)){
  if(!s.suspension683.rail||!railBlocks(a,b,y)||!airClear671(a,b,y+1.34))return null
 }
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
 if(q.air||q.cool>0||s.wet)return;
 // On a narrow pier there isn't always a full run-up. Find the rail at
 // the predicted wheel contact, even when starting beside it. A small
 // hop clears the cap and speed determines the remaining range.
 if(s.z>1&&Math.abs(s.x)<56&&Math.abs(v)>.025){
  const side=Math.sign(v),d=.59+Math.abs(v)*.236;
  const fence=D=>{
   const x=s.x+u*D*side,z=s.z+w*D*side;
   return railBlocks(x,z,s.y)&&railSupport(x,z,s.y+1.39)&&airClear671(x,z,s.y+1.39)
  };
  for(let sample=d;sample>.11;sample-=.4)if(fence(sample)){
   const speed=Math.max(4.2,Math.abs(v));
   s.speed=side*speed;
   launch(q,speed,Math.max(6.55/speed,.641));
   q.rail=true;return
  }
 }
 if(Math.abs(v)<.025)return;
 // Sample the takeoff point and the tyre. The second probe handles
 // mounting beside a plinth or turning into it after the run-up.
 const side=Math.sign(v),speed=Math.abs(v),d=.58+.245*speed;
 for(const r of [d,.585]){
  const x=s.x+side*r*u,z=s.z+side*r*w;
  const low=valid(x,z,s.y+.07,1.78,true);
  if(low&&low[0]<s.y+.26)continue;
  const top=valid(x,z,s.y+1.43,1.83,true);
  if(!top||!top[2]&&(!low||top[0]-s.y<.26))continue;
  const height=top[0]-s.y;
  if(height<.12||height>1.43)continue;
  // Don't treat the distant incline of a ramp as a step.
  if(!top[2]){
   const prev=surface(x-side*u*.35,z-side*w*.35,s.y);
   if(!prev||top[0]-prev[0]<.25)continue
  }
  // No hop under a low roof. The rider needs headroom above the landing.
  let low683=false;
  for(let t=0;t<=2.6&&!low683;t+=.4){
   const X=s.x+side*t*u,Z=s.z+side*t*w,g=surface(X,Z,s.y);
   low683=!!g&&g[0]+headroom(X,Z,s.y+.07)<top[0]+1.95
  }
  if(low683)continue;
  // Front-wheel lift at walking pace, then a longer arc with speed.
  const lift=(height+.10)/.245+gravity*.245*.5;
  launch(q,speed,.428+height*.235);
  q.vy=Math.max(lift+speed*.055,q.vy);
  q.hop=true;return
 }
}
// For a hard impact, keep the bike outside the collider and redirect
// its motion into an open tangent. A head-on pole has two valid sides;
// prefer the rider's current steering and latch it through the rebound.
function deflect(s,q,d,y,h){
 const x=s.x,z=s.z,side=Math.sign(s.steer)||q.side||1;
 for(const angle of [.28,.63,1,1.36,1.67,2.18,2.65,Math.PI]){
  for(const sign of [side,-side]){
   const turn=angle*sign,yaw=s.yaw+turn,u=Math.sin(yaw),w=-Math.cos(yaw);
   const f=sweep(s,x+u*d,z+w*d,u,w,y);
   if(!f)continue;
   if(!q.impact){
    s.bump684=Math.abs(s.speed);
    s.speed*=.62;
    q.impact=.36
   }
   q.side=sign;
   s.yaw+=sign*Math.min(angle,7.5*h);
   return f
  }
 }
 return null
}
function suspension(s,q,f,u,w,travel,h){
 const speed=Math.abs(s.speed),x=s.x,z=s.z;
 const wash=f[1]==='wash';
 // An open lip carries momentum too. The splash plane is the water
 // surface, not the seabed. Let a rider pass over a slip onto the next dock.
 if(wash&&!q.air&&s.y>.065)launch(q,speed,.271);
 let road=wash&&q.air?0:roadY(x,z,f);
 // Both wheel hubs need support at the rim. At low speeds the rear
 // can still be on the display when the frame has already cleared it.
 let nose=-Infinity,tail=-Infinity;
 if(!wash&&(q.hop||f[2]||s.y>road+.1)){
  const front=valid(x+.565*u,z+.565*w,s.y+.13,.71,true);
  const back=valid(x-.578*u,z-.578*w,s.y+.13,.71,true);
  if(front?.[2]&&front[0]<=s.y+.15)nose=front[0];
  if(back?.[2]&&back[0]<=s.y+.15)tail=back[0];
  road=Math.max(road,nose,tail)
 }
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
 if(!q.air&&!wash&&rise<-.13&&s.y>road+.12)launch(q,0,0);
 if(q.air){
  s.y+=(q.vy-h*gravity*.5)*h;q.vy-=h*gravity;
  const ceiling=road+headroom(x,z,s.y)-1.83;
  if(!wash&&s.y>ceiling&&ceiling>=road){s.y=ceiling;q.vy=Math.min(0,q.vy)}
  const pitch=clamp(-Math.atan2(q.vy,Math.max(4,speed))*.68,-.45,.39);
  s.pitch=damping(s.pitch||0,pitch,h,10);
  const p=Math.sin(s.pitch);
  if(s.y<=Math.max(road,nose+.499*p,tail-.543*p)+.005&&q.vy<=0){
   if(!wash&&!q.rail&&!q.hop&&q.vy< -10.5&&s.speed>=10)
    s.impact21={speed:s.speed,yaw:s.yaw};
   q.air=q.rail=q.hop=false;q.cool=.15;q.vy=0
  }
 }
 if(!q.air){
  s.pitch=damping(s.pitch||0,slope,h,36);
  const p=Math.sin(s.pitch);
  s.y=wash?road:Math.max(road,Math.max(nose,fore)+.499*p,Math.max(tail,aft)-.543*p)+.342*(1/Math.cos(slope)-1);
 }
 // The server's water boundary applies even on a missed jump into the sea.
 s.wet=wash&&!q.air;s.deep=s.wet&&-f[0]>=swimDepth;
 if(s.deep)s.y=0
}

// While airborne a bike can clear a dock or a moored hull. A splashdown
// can therefore overlap a water-level collider, with no legal first step
// in any direction. Slide the frame out at a bounded rate, including on a
// restored rental with no trail. Never cross a solid deck or the depth limit.
const outlets32=Array.from({length:16},(_,i)=>[Math.sin(i*tau/16),-Math.cos(i*tau/16)]);
function releaseWash32(s,q,h){
 const {x,z}=s;
 if(!q.outlet32){
  let blocked=0;
  search:for(let n=1;n<=20;n++)for(let i=0;i<outlets32.length;i++){
   if(blocked&(1<<i))continue;
   const [u,w]=outlets32[i],X=x+u*n*.1,Z=z+w*n*.1;
   if(Z<waterline||Z>=waterline+wadingLength||surface(X,Z)){
    blocked|=1<<i;continue
   }
   if(swimLane24(X,Z)){q.outlet32=[X,Z];break search}
  }
  if(!q.outlet32)return false
 }
 const [X,Z]=q.outlet32,dx=X-x,dz=Z-z,d=Math.hypot(dx,dz);
 const k=Math.min(1,8*h/d);
 s.x=x+dx*k;s.z=z+dz*k;
 s.y=q.floor=-shoreDepth(s.z);
 s.speed=q.vy=q.wedge31=0;s.pitch=damping(s.pitch||0,0,h,20);
 if(k===1)q.outlet32=null;
 return true
}

// A few corners have a floor but no room for a bike. If a rider holds the
// throttle there without moving, return along the last clear positions.
function freeWedge31(s,q,x,z,throttle,h){
 const trail=q.trail31??=[],last=trail.at(-1);
 if(q.air){q.wedge31=0;return}
 if(Math.hypot(s.x-x,s.z-z)>h*.06){
  q.wedge31=0;
  if((!last||Math.hypot(s.x-last[0],s.z-last[1])>=.6)&&footprint(s.x,s.z,s.y,false)){
   trail.push([s.x,s.z,s.y]);if(trail.length>8)trail.shift()
  }
  return
 }
 if(Math.abs(throttle)<.2||footprint(s.x,s.z,s.y,false)){q.wedge31=0;return}
 q.wedge31=(q.wedge31||0)+h;
 if(q.wedge31<.8||!last)return;
 trail.pop();q.wedge31=0;s.speed=0;q.vy=0;q.rail=q.hop=false;
 [s.x,s.z,s.y]=last
}

// In-game physics runs on whole 120 Hz ticks. The renderer, IK, camera
// and pet followers share one interpolated sample. Neither a slow frame
// nor a 144/240 Hz display changes the size of a tyre/contact sweep.
const cycleHz22=120;
const cycleFields22=['x','y','z','yaw','roll','crank','pitch','lean','steer','speed'];
const phase22=(a,b)=>{const d=(b-a)%tau;return d>Math.PI?d-tau:d< -Math.PI?d+tau:d};
export function cycleView22(s){return s?.clock22?.view??s}
export function driveCycle22(s,dt,steer=0,gas=0,brake=0){
 const clock=s.clock22??={ticks:0,phase:0,last:{},view:{}};
 const {last,view}=clock;
 const total=clock.phase+clamp(dt,0,.25)*cycleHz22,steps=Math.floor(total+1e-8);
 clock.phase=Math.max(0,total-steps);
 // Save only the two neighboring poses, never an unbounded frame queue.
 if(!clock.ticks)for(const key of cycleFields22)last[key]=s[key]||0;
 s.bump684=0;s.impact21=null;
 if(steps&&!s.deep)moveCycle682(s,steps/cycleHz22,steer,gas,brake,clock,steps);
 for(const key of cycleFields22){
  const a=last[key],b=s[key]||0;
  const delta=key==='roll'||key==='crank'||key==='yaw'?phase22(a,b):b-a;
  view[key]=a+delta*clock.phase
 }
 view.kind=s.kind;view.owner=s.owner;view.riders=s.riders;view.until=s.until;
 view.wet=s.wet;view.deep=s.deep;view.air=!!s.suspension683?.air;
 return view
}
// The room and offline path probes can also request an exact finite
// distance, including a shorter final contact at the end of a test path.
export function moveCycle682(s,dt,steer=0,gas=0,brake=0,clock=null,ticks=0){
 s.bump684=0;s.impact21=null;
 if(s.deep||!(dt>0))return s;
 dt=Math.min(dt,.25);steer=clamp(steer,-1,1);
 brake=clamp(Math.max(-gas,brake),0,1);gas=clamp(gas,0,1);
 // At top speed each sweep covers at most 11.25 cm. Brake to a stop
 // before walking the bike back. Keep low-speed steering for tight exits.
 const q=s.suspension683??={air:!!s.air,vy:0,grade:0,rise:0,cool:0};
 const steps=clock?ticks:Math.ceil(dt*cycleHz22),h=clock?1/cycleHz22:dt/steps;
 for(let i=0;i<steps;i++){
  if(clock){
   clock.ticks++;
   if(i===steps-1)for(const key of cycleFields22)clock.last[key]=s[key]||0
  }
  if(s.wet&&!q.air&&s.x>=-56&&s.x<=-30&&s.z>=waterline&&s.z<waterline+wadingLength&&
   (q.outlet32||!swimLane24(s.x,s.z))&&releaseWash32(s,q,h))continue;
  q.impact=Math.max(0,(q.impact||0)-h);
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
   const progress=Math.hypot(x-s.x,z-s.z)/Math.abs(d);
   if(progress<.57&&!((q.rail||q.hop)&&q.vy>0)){
    // A blocked normal component is a crash. Scraping along a wall,
    // slow-speed parking, intentional hops and shore losses stay distinct.
    if(s.speed>=6.25&&!s.wet&&!q.air&&!q.impact&&!s.impact21)
     s.impact21={speed:s.speed,yaw:s.yaw};
    s.x=x;s.z=z;
    f=deflect(s,q,d,y,h);
    if(!f)s.speed=0
   }else if(f)s.speed*=Math.exp(-h*4*(1-progress))
  }
  f||=footprint(x,z,s.y,q.air);
  // A bike restored inside a newly loaded exhibit can start with the
  // frame already overlapping its rim. Keep vertical integration alive
  // while the rider lifts free, including when stationary or reversing.
  if(!f){
   const top=valid(x,z,s.y+1.43,1.83,true);
   if(top?.[2]&&top[0]>s.y&&top[0]-s.y<=1.43){
    if(!q.air){
     launch(q,1,Math.sqrt(2*gravity*(top[0]-s.y+.08)));q.hop=true
    }
    f=surface(x,z,s.y)
   }
  }
  // A roof over an airborne rider ends the climb, never the fall.
  if(!f&&q.air){
   q.vy=Math.min(0,q.vy);q.rail=q.hop=false;
   f=surface(x,z,s.y)||(z>=waterline+coastRise689(x)?[-shoreDepth(z-coastRise689(x)),'wash']:null)
  }
  // When creeping into a railing the centre waits for the front wheel
  // to rise, then resumes at its preserved approach speed.
  const distance=Math.hypot(x-s.x,z-s.z)*Math.sign(d);
  s.roll=((s.roll||0)+distance/.342)%tau;
  // Pedal assist, with a freewheel when coasting. Wheel spin is independent.
  s.crank=((s.crank||0)+(gas>0?Math.min(9*h,Math.max(0,distance)*1.55):0))%tau;
  if(f)suspension(s,q,f,u,w,Math.abs(distance),h);
  if(s.deep){s.speed=0;break}
  freeWedge31(s,q,x,z,throttle,h);
  s.lean=damping(s.lean||0,s.steer*fraction*.34,h,8.5)
 }
 return s
}

// Called after the other per-frame surf pose selection and before model.update.
// The mounted base silhouette avoids introducing running strides into the IK.
export function poseCycle682(a,state,passenger=false){
 const data=a.model?.group?.userData;
 if(!data)return;
 if(!state||state.deep){if(data.cycle682)delete data.cycle682;return}
 // The rear rider reads the identical suspension and steering state. Give
 // only their rig the passenger flag, never the driver or network snapshot.
 if(passenger){
  if(!data.cycle682?.passenger||Object.getPrototypeOf(data.cycle682)!==state)
   data.cycle682=Object.assign(Object.create(state),{passenger:true})
 }else data.cycle682=state;
 a.model.surf?.('atv',0)
}
