// Resolve a safe, remountable landing locally using the same walking mask
// as ordinary dismounts. No new coordinates are sent in the crash event.
import {valid,headroom} from './land.js';
import {dismount683} from './cycle682.js';
import {impactDoll} from './tidal-ragdoll.js';
import {Vector3} from './three.js?v=18a1fb25';

const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
export function cycleFall21(s,rear){
 const side=rear?-1:1,sin=Math.sin(s.yaw),cos=Math.cos(s.yaw);
 const energy=Math.max(0,Math.min(1,(s.speed-6)/7.5));
 const start=new Vector3(s.x,s.y,s.z),position=start.clone();
 let end=dismount683({x:s.x,y:s.y,z:s.z,yaw:s.yaw},rear);
 // Sweep each candidate all the way from the contact point. If blocked
 // head-on, rebound to the open side rather than crossing a wall.
 let best=-1;
 for(const [forward,out] of [[1,.66],[.36,1],[-.56,1],[-1,.18],[.35,-1],[-.6,-1]]){
  const length=(1.55+energy*.96)/Math.hypot(forward,out);
  const dx=length*(sin*forward+side*cos*out),dz=length*(-cos*forward+side*sin*out);
  let floor=s.y;
  for(let i=1;i<=22;i++){
   const x=s.x+dx*i/22,z=s.z+dz*i/22,v=valid(x,z,floor,2.12);
   if(!v||Math.abs(v[0]-floor)>.24||Math.abs(v[0]-s.y)>.5)break;
   floor=v[0];
   const fit=i*(1+.19*forward+.13*out);
   if(i>=8&&fit>best){end={x,y:floor,z,yaw:s.yaw};best=fit}
  }
 }
 const ceiling=Math.min(headroom(s.x,s.z,s.y)||2.15,headroom(end.x,end.z,end.y)||2.15);
 const launch=Math.min(4.45+1.95*energy,Math.sqrt(Math.max(.3,19.6*(ceiling-1.84))));
 const doll=impactDoll({vx:sin*s.speed,vz:-cos*s.speed,road:{launch,side,energy,ceiling}},s.yaw);
 doll.cycle21=true;
 let age=0;
 return {position,end,doll,mounted:{...s,passenger:rear},aim:1.08,step(dt){
  age+=dt;
  const t=Math.min(1,age/(1.04+.21*energy));
  position.copy(start).lerp(end,1-(1-t)**2);
  this.aim=1.08+Math.max(0,launch*age-4.9*age*age)*.64-.52*ease((age-.71)/.55)*(1-ease((age-1.76)/.74));
  doll.recover=ease((age-1.75)/.83);
  return age<2.59
 }}
}
