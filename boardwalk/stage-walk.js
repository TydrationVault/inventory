// Walk a rendered avatar to a mark beside a machine and back to where the
// room has it standing. Only the pivot moves: the caller restores it before
// the next frame, so collision, packets and prices never see the offset.
const {hypot,atan2,sin,cos,exp,max,min,abs,PI}=Math;
const delta=(a,b)=>atan2(sin(b-a),cos(b-a));
export function stageWalk(a,dt,goal,yaw=0,hurry=0){
 const p=a.pivot.position,own=a.pivot.rotation.y;
 let s=a.stage14;
 if(!s){
  if(!goal)return;
  s=a.stage14={x:p.x,z:p.z,yaw:own,pace:0,step:0,there:false}
 }
 const tx=goal?goal[0]:p.x,tz=goal?goal[1]:p.z,dx=tx-s.x,dz=tz-s.z;
 let d=hypot(dx,dz);
 if(d>6){a.stage14=null;return}
 let aim=goal?yaw:own;
 s.step=0;
 if(a.speed>.3){
  // Already walking off. Fold the offset into the player's own stride.
  const keep=exp(-7*dt);
  s.x=tx-dx*keep;s.z=tz-dz*keep;s.pace=0;d*=keep
 }else if(d>.012){
  // One even walk that ends on the mark, like letting go of the stick.
  // Turn first, then step off. Never travel sideways or backwards.
  const way=atan2(dx,dz),far=d>.10||s.pace>.2,speed=min(2.7,max(goal?1.9:1.65,hurry));
  if(far)aim=way;
  if(!far||abs(delta(s.yaw,way))<.9){
   const move=min(d,(far?speed:.35)*dt);
   s.x+=dx/d*move;s.z+=dz/d*move;d-=move;
   if(far){s.step=move;s.pace+=(speed-s.pace)*(1-exp(-dt*22))}
  }
  if(d<.012){s.x=tx;s.z=tz;d=0}
 }
 if(!s.step)s.pace*=exp(-dt*22);
 if(s.pace<.02)s.pace=0;
 const turn=delta(s.yaw,aim)*(1-exp(-dt*13));
 s.yaw+=max(-9*dt,min(9*dt,turn));
 const off=abs(delta(s.yaw,aim));
 s.there=!!goal&&(d<.05&&off<.14||s.there&&d<.8);
 if(!goal&&d<.02&&off<.02&&!s.pace){a.stage14=null;return}
 p.x=s.x;p.z=s.z;a.pivot.rotation.y=s.yaw;
 return s
}
// Face the middle of a wheel from any mark in front of it.
export const watchWheel=(stand,mark)=>{const c=stand.at(0,-.6);return atan2(c[0]-mark[0],c[1]-mark[1])};
// Step up to the pin, haul it down, walk clear, then watch it slow.
export function wheelMark(stand,clear){
 const at=stand.at(clear?1.79:.88,clear?1.20:.50);
 return {at,yaw:clear?watchWheel(stand,at):stand.yaw-PI}
}
// The recorded jump is matched to an ordinary jump on the deck. The course
// and the laser gallery have their own gravity and launches, so give the clip
// a flight with the same time to the top and the same time left to the floor.
// Otherwise the arms are still overhead on touchdown and drop in one frame.
export function leapClock(a,air,pace,g){
 const s=a.leap14??={up:false,age:0,ready:.15,pace:0},k=13.4/g;
 if(!air.flying){s.up=false;s.pace=pace;return}
 // Balls and springs relaunch without a grounded step. Kick off again.
 if(s.up&&air.age+.05<s.age){s.up=false;s.age=air.age;s.pace=pace;air.flying=false;if(air.tidalFlare)air.tidalFlare=0;return}
 if(!s.up){s.up=true;s.ready=s.pace>2.92?.10:s.pace>.3?.13:.15}
 s.age=air.age;
 const launch=air.v+g*air.age,height=(launch*launch-air.v*air.v)/(2*g);
 air.ready704=s.ready;air.v*=k;air.lift=Math.max(.02,height*k)
}
