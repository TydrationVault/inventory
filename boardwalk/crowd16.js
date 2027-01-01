// Walks use the same XZ anchors and clearance test as the player. Outbound
// and return visits have separate look targets, dwell times and activities.
import {courts,courtBenches} from './shore-layout.js';
export {itineraries,hubTrips,sandWalks673} from './visitor-tours130.js';
import {seats} from './amenity-layout.js';
const pi=Math.PI,turn=2*pi;
const clamp=n=>Math.max(0,Math.min(1,n)),ease=n=>(n=clamp(n),n*n*(3-2*n));
export const benches=[...seats.filter(p=>[9,-46,27,18,51.79,-65].includes(p.x)).map(p=>[p.x,p.z,0]),...courtBenches];
const step=1/60;
// The same scheduled play, collision timing and spin on every client.
// Four lanes per side. The front row can reverse setter and outside,
// and receive, set and attack choices use separate timing patterns.
export const roles687=['Bumper','Bumper','Setter','Spiker'];
const taps=[],radius140=.107,between=3.7;
let clock687=0,rotation140=0;
const points=[3,8,12,14,19,23,27,30,34,37,43,46,51,53,57,60];
for(let r=0;r<60;r++){
 const side=r%2,sgn=side?1:-1,player=side*4;
 const back=(Math.floor(r/2)+side)%2;
 const put=(id,kind,x,y,z,flight,rpm)=>{
  const turn=rpm*pi/30;
  taps.push({id:player+id,kind,x:sgn*x,y,z,flight,start:clock687,spin:rotation140,turn});
  clock687+=flight;rotation140+=turn*flight
 };
 const lane=(2*back-1)*(2.39+.79*Math.cos(2.6*r));
 if(r===0||points.includes(r)){
  put(back,'serve',11.73,1.035,lane,1.72+.08*Math.sin(r*.9),39);
  continue
 }
 const low=r%5===2||r%7===0,reverse=r%4===1||r%7===4;
 const wing=reverse?2:3,front=5-wing,line=(reverse?-1:1)*sgn;
 const kind=r%6===2?'tip':r%3===0?'roll':'spike';
 put(back,low?'dig':'pass',7.58+.64*Math.sin(r*2.1),low?.735:1.07,lane,1.13+.108*Math.cos(r),low?109:77);
 put(front,reverse?'backset':'set',2.72+.35*Math.sin(r),1.965,-line*1.82+.61*Math.sin(2.57*r),
     1.22+.142*Math.cos(2.5*r),reverse?-48:36);
 put(wing,kind,1.40+.40*Math.cos(r*.96),kind==='spike'?2.79:kind==='tip'?2.57:2.66,
     line*2.77+.70*Math.cos(r*1.63),kind==='spike'?.92+.049*Math.sin(r):kind==='tip'?1.24:1.055,kind==='spike'?210:kind==='tip'?49:132);
 if(points.includes(r+1)){
  taps[taps.length-1].scored=true;
  rotation140+=4.8;clock687+=between
 }
}
// End on a whole number of revolutions, including the reset after
// the last point, so a loop boundary never flicks the ball's panels.
export const rallyLength=clock687;
// Running scores derived from the very same deterministic landing events.
const sets141=[0,0];
for(const stroke of taps){
 stroke.blue141=sets141[0];stroke.red141=sets141[1];
 if(stroke.scored)sets141[stroke.id>>2]++
}
const loopTrim140=(Math.round(rotation140/turn)*turn-rotation140)/rallyLength;
export function rally(t,index,out={}){
 const time=((t+index*2.14)%rallyLength+rallyLength)%rallyLength;
 let lo=0,hi=taps.length;
 while(lo+1<hi){
  const mid=(lo+hi)>>>1;
  if(taps[mid].start<=time)lo=mid;else hi=mid;
 }
 const n=lo,a=taps[n],b=taps[(n+1)%taps.length],sec=time-a.start;
 const point=!!a.scored,age=sec-a.flight,flight=Math.min(sec,a.flight),u=flight/a.flight;
 const roll=point?1-(1-clamp(Math.max(0,age)/2.15))**2:1;
 const jx=point?b.x-Math.sign(b.x)*2.62*(1-roll):b.x;
 const jz=point?b.z-Math.sign(b.z)*.47*(1-roll):b.z;
 out.x=a.x+(jx-a.x)*u;out.z=a.z+(jz-a.z)*u;
 out.y=a.y+((point?radius140:b.y)-a.y)*u+4.905*flight*(a.flight-flight);
 if(point&&age>0){
  let w=age;
  for(const period of [.57,.25,.112]){
   if(w<=period){out.y+=4.905*w*(period-w);break}
   w-=period
  }
  out.y+=(b.y-radius140)*ease((age-between+.88)/.81)
 }
 out.spin140=a.spin+a.turn*flight+(point?4.8*roll:0)+time*loopTrim140;
 out.kind140=a.kind;out.hitter140=a.id;
 out.restart139=point?between-age:0;
 out.point139=point&&age>=0?age:-1;
 out.winner139=point?a.id>>2:-1;
 out.blue141=a.blue141+(out.winner139===0&&out.point139>=0?1:0);
 out.red141=a.red141+(out.winner139===1&&out.point139>=0?1:0);
 out.n=n;out.sec=sec;out.flight=a.flight;out.time687=time;
 out.localX=out.x;out.localZ=out.z;
 return out
}
export function rallyPlayer(ball,id,out={},height=1.76){
 const slot=id%4,side=id<4?-1:1;
 const now=ball.time687,a=taps[ball.n],b=taps[(ball.n+1)%taps.length];
 const target=id===a.id?a:id===b.id?b:null;
 const t=id===a.id?-ball.sec:id===b.id?(a.scored?ball.restart139:a.flight-ball.sec):4;
 const reaction=ball.point139-.18-.112*slot;
 out.celebrate=ball.winner139===(id>>2)&&reaction>=0&&reaction<1.88?reaction:-1;
 const kind=target?.kind,serve=kind==='serve',dig=kind==='dig';
 const setter=kind==='set'||kind==='backset',spike=kind==='spike'||kind==='tip'||kind==='roll';
 const approachTime=serve?(t>0?2.58:1.48):spike?.856:.91;
 const approach=target?ease((approachTime-Math.abs(t))/(approachTime-(serve&&t>0?.96:.16))):0;
 const ready=target?ease(((serve&&t>0?1.25:.65)-Math.abs(t))/(serve&&t>0?.42:.52)):0;
 const line=slot<2?2*slot-1:slot===3?side:-side;
 const sway=.35*ball.localZ/5+.095*Math.sin(now*turn*15/rallyLength+id);
 const homeX=side*((slot<2?8.42:slot===3?3.21:3.64)+.051*ball.localX*side);
 const homeZ=line*2.56+sway;
 const reach=spike?.202:setter?.239:serve?.522:dig?.51:.546;
 const x=target?target.x+side*reach:homeX;
 const z=target?target.z+side*(spike?-.19:serve?.188:0):homeZ;
 out.x=homeX+(x-homeX)*approach;out.z=homeZ+(z-homeZ)*approach;
 out.yaw=-side*pi*.5+side*(1-approach)*.075*(ball.localZ-homeZ);
 // Taller athletes need less lift. A shorter setter springs onto
 // the set while a taller one can reach it from the sand.
 const jump=spike?Math.max(0,target.y-height*1.16-.076):
  setter?Math.max(0,target.y-height*1.087-.038):0;
 out.jump=Math.max(0,jump-4.905*t*t);
 const landing=spike?Math.sqrt(jump/4.905):0;
 const brace=spike?ease((.21-Math.abs(Math.abs(t)-landing-.093))/.18):0;
 out.crouch=.048*(1-ready)+.157*brace+(setter?.094*ease((.26-Math.abs(t-.21))/.24):
  spike?0:serve?.41*ease((.49-Math.abs(t-.90))/.39):ready*(dig?.31:.165));
 out.court140=true;out.shot140=kind;out.spike=spike;out.setter=setter;
 out.role687=spike?'Spiker':setter?'Setter':serve?'Server':roles687[slot];out.ready=ready;out.tap=t;
 const travel=Math.hypot(x-homeX,z-homeZ);
 out.walk=Math.min(.92,travel*1.01)*Math.sin(pi*approach);
 out.phase=turn*(id*.31+(t>0?approach:2-approach)*travel/1.34);
 return out
}

// The simulation is sampled on a 60 Hz grid. Interpolate the two poses at
// display rate so faster monitors get smooth motion and slow frames never
// need a long catch-up. No off-screen pathfinding or collision scans.
export function motionAt(route,t,out,a,b){
 if(route.circuit)return route.at(t,out);
 const frame=Math.floor(t*60),u=t*60-frame;
 if(a.frame!==frame){route.at(frame*step,a);a.frame=frame}
 if(b.frame!==frame+1){route.at((frame+1)*step,b);b.frame=frame+1}
 out.x=a.x+u*(b.x-a.x);out.z=a.z+u*(b.z-a.z);
 out.yaw=a.yaw+u*Math.atan2(Math.sin(b.yaw-a.yaw),Math.cos(b.yaw-a.yaw));
 out.phase=a.phase+u*(b.phase-a.phase);
 out.walk=a.walk+u*(b.walk-a.walk);out.browse=a.browse+u*(b.browse-a.browse);
 return out
}
// Translate each contact, athlete and shadow from local court coordinates
// into the same frame as the instanced net. No allocation per frame.
export function onCourt(p,x,z){
 const u=p.x;
 p.x=x-p.z;p.z=z+u;
 if(p.court140)p.yaw-=pi/2;
 return p
}
export {courts,courtBenches};
