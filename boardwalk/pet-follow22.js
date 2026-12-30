// Both clients follow each live saddle on the same track surface. The walking
// capsule can stay at the rental stand while an E-Bike travels to the bridge.
import {sandRise} from './coast-tide.js';
const clamp=(a,b,c)=>Math.min(c,Math.max(b,a));
const turn=v=>Math.atan2(Math.sin(v),Math.cos(v));
export function rideDog22(p,bike,id,dt,street){
 const q=p.g.position,passenger=bike.riders?.some(r=>r.id===id&&r.seat===1);
 const forward=bike.speed<-.35?-1:1,side=passenger?1:-1;
 const vx=Math.sin(bike.yaw),vz=-Math.cos(bike.yaw);
 const behind=-forward*(passenger?1.66:1.18);
 let targetX=bike.x,targetZ=bike.z;
 // Tuck into single file at a post, corner or narrow ramp.
 for(let i=0;i<=4;i++){
  const lane=side*[.91,.62,.34,.12,0][i];
  const x=bike.x+behind*vx-lane*vz,z=bike.z+behind*vz+lane*vx;
  const floor=street.surface(x,z,bike.y);
  if(floor&&street.valid(x,z,floor[0]+.03,.82)){
   targetX=x;targetZ=z;break
  }
 }
 const dx=targetX-q.x,dz=targetZ-q.z,d=Math.hypot(dx,dz);
 const reset=!p.g.visible||d>12;
 const travel=reset?d:Math.min(d*(-Math.expm1(-dt*14)),dt*19);
 const speed=reset||dt<1e-6?0:travel/dt;
 const x=q.x+dx*(d>0?travel/d:0),z=q.z+dz*(d>0?travel/d:0);
 const level=reset||Math.abs(q.y-bike.y)>.86?bike.y:q.y;
 const floor=street.surface(x,z,level);
 const height=floor?(floor[1]==='sand'?Math.max(sandRise(x,z),floor[0]):floor[0]):(reset?bike.y:q.y);
 const y=reset?height:q.y+clamp(height-q.y,-dt*10,dt*10);
 // A quick bank must never teleport the pet to a new side or deck.
 q.set(x,y,z);p.g.visible=true;
 const r=speed>.2?Math.atan2(dx,dz):Math.PI-bike.yaw;
 if(reset)p.g.rotation.y=r;
 return {speed,r}
}
// Recover approximately one packet of velocity for moving remote dogs. Do
// not predict through walls, across an idle cue, or past a missed heartbeat.
export function remoteDog22(prev,goal,t){
 const dt=t-prev?.sample;
 goal.sample=t;
 if(!prev||!goal.g||!prev.g||!(dt>.055&&dt<.48))return goal;
 const x=goal.x-prev.x,z=goal.z-prev.z,v=Math.hypot(x,z)/dt;
 if(v>14||v<.1||Math.abs(turn(goal.r-prev.r))>1)return goal;
 goal.vx=x/dt;goal.vz=z/dt;
 return goal
}
export function peerTarget22(goal,t,foot){
 if(!goal?.vx&&!goal?.vz)return goal;
 const age=clamp(t-goal.sample,0,.19);
 const x=goal.x+age*goal.vx,z=goal.z+age*goal.vz;
 if(!foot(x,z,goal.y))return goal;
 return {x,z,y:goal.y,r:goal.r}
}
