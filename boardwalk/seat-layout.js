import {extras} from './beach-park141.js';
import {tikiSeats} from './tiki-layout140.js';
import {pierY} from './promenade-layout.js';
// The frame is the same one used to bake each chair in coast-hub,
// shore-games and coast-pier. Interaction and remote emotes share it.
import {seats as beds} from './hub-layout.js';
import {courtBenches} from './shore-layout.js';
import {centerZ,seatR} from './dock.js?v=7f56554600';
import {arcadeSeats} from './layout.js?v=0728212e06';
export const pierBenches=arcadeSeats;
const anchor=([x,z,angle],y,label,seatHeight,half,recline=false)=>
 ({kind:'bench',x,y,z,angle,label,seatHeight,half,recline});
// Reserve a chair in each cabana for the two ambient sunbathers.
export const beachBeds=[beds[0],beds[3]].map(b=>({...anchor(b,0,'Recline',.418,0,true),dz:-.271}));
export const loungers=beds.filter((_,i)=>i!==0&&i!==3).map(b=>anchor(b,0,'Recline',.418,0,true));
export const sidewalkSeats=[-32,16.5,32.5].map(x=>anchor([x,-17,0],0,'Sit by the sea',.45,.476));
export const seatAnchors=[...tikiSeats,...loungers,...sidewalkSeats,
 ...courtBenches.map(b=>anchor(b,0,'Watch volleyball',.465,.825)),
 ...pierBenches.map(b=>anchor(b,pierY,'Sit on the pier',.525,.344)),
 ...extras.map(([x,z,a,h,w,label,recline])=>anchor([x,z,a],recline||label==='Watch volleyball'?0:.027,label,h,w,recline))];

export function outdoorSeat(p){
 let best,d=Infinity;
 for(const q of seatAnchors){
  const x=p.x-q.x,z=p.z-q.z;
  if(Math.abs(x)>2.45||Math.abs(z)>2.45||Math.abs(p.y-q.y)>.19)continue;
  const c=Math.cos(q.angle),s=Math.sin(q.angle);
  const u=Math.abs(c*x-s*z),v=s*x+c*z;
  // Loungers can be approached from the foot or either side, never
  // through the backrest. Benches only offer seats from their front.
  if(q.tucked ? u>1.06||v<-.36||v>.57 : q.recline ? u>1.08||v<-.38||v>1.98 : u>q.half+.41||v<.39||v>1.53)continue;
  const score=u*u+v*v;
  if(score<d){d=score;best=q}
 }
 return best
}
export function seatPoseAt(q,x,z,out={}){
 const yaw=q.arc==null?q.angle||0:-Math.atan2(x,centerZ-z);
 const c=Math.cos(yaw),s=Math.sin(yaw);
 const u=(x-q.x)*c-(z-q.z)*s,v=(x-q.x)*s+(z-q.z)*c;
 const half=q.half??.546;
 out.flat=!!q.flat;out.angle=yaw;out.recline=!!q.recline;out.seatHeight=q.seatHeight??.48;
 out.dx=q.arc==null?Math.max(-half,Math.min(half,u))-u:0;
 out.dz=q.arc==null?(q.flat?0:q.recline?-.271:q.y===pierY?.063:.012)-v:Math.hypot(x,centerZ-z)-seatR;
 return out
}
