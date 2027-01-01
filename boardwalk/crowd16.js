// Walks use the same XZ anchors and clearance test as the player. Outbound
// and return visits have separate look targets, dwell times and activities.
import {courts,courtBenches} from './shore-layout.js';
export {itineraries,hubTrips,sandWalks673} from './visitor-tours130.js';
import {seats} from './amenity-layout.js';
const pi=Math.PI,turn=2*pi;
const clamp=n=>Math.max(0,Math.min(1,n)),ease=n=>(n=clamp(n),n*n*(3-2*n));
export const benches=[...seats.filter(p=>[9,-46,27,18,51.79,-65].includes(p.x)).map(p=>[p.x,p.z,0]),...courtBenches];
const step=1/60;
// Room-clock 4v4. Each side has two back-row passers, a front
// setter and an outside hitter. Mirror their positions around the net.
// The two halves now face each other along the world X axis.
export const roles687=['Bumper','Bumper','Setter','Spiker'];
const taps=[];
let clock687=0;
// Series have different winners, rally lengths and contact positions.
// End a point with a real ground contact and diminishing bounces. No
// simulated result is submitted to a game, inventory, or leaderboard.
const points=[3,8,12,14,19,23,27,30,34,37,43,46,51,53,57,60];
const between=3.7;
for(let r=0;r<60;r++){
 const side=r%2,sgn=side?1:-1,player=side*4;
 const back=(Math.floor(r/2)+side)%2;
 const put=(id,x,y,z,flight)=>{
  taps.push({id:player+id,x:sgn*x,y,z,flight,start:clock687});
  clock687+=flight
 };
 put(back,7.64+.47*Math.sin(r*2.1),1.10,(back-.5)*5.1+.64*Math.cos(2.6*r),1.19+.035*back);
 put(2,2.65,2.065,-sgn*2.12+.48*Math.sin(2.57*r),1.27+.08*Math.cos(2.5*r));
 put(3,1.29,2.81,sgn*2.84+.48*Math.cos(r*1.63),.94+.07*Math.sin(r))
 if(points.includes(r+1)){
  taps[taps.length-1].scored=true;
  clock687+=between
 }
}
export const rallyLength=clock687;
export function rally(t,index,out={}){
 const time=((t+index*2.14)%rallyLength+rallyLength)%rallyLength;
 let lo=0,hi=taps.length;
 while(lo+1<hi){
  const mid=(lo+hi)>>>1;
  if(taps[mid].start<=time)lo=mid;else hi=mid;
 }
 const n=lo,a=taps[n],b=taps[(n+1)%taps.length],sec=time-a.start;
 const point=!!a.scored,age=sec-a.flight,flight=Math.min(sec,a.flight),u=flight/a.flight;
 const roll=point?ease(Math.min(1,Math.max(0,age)/1.05)):1;
 // A wide first bounce comes to rest beside the receiving passer.
 const side=Math.sign(b.x),jx=point?b.x-side*.65*(1-roll):b.x;
 const jz=point?b.z-Math.sign(b.z)*.24*(1-roll):b.z;
 out.x=a.x+(jx-a.x)*u;out.z=a.z+(jz-a.z)*u;
 out.y=a.y+((point?.131:b.y)-a.y)*u+4.905*flight*(a.flight-flight);
 if(point&&age>0){
  let w=age;
  for(const period of [.57,.25,.112]){
   if(w<=period){out.y+=4.905*w*(period-w);break}
   w-=period
  }
  out.y+=(b.y-.131)*ease((age-between+.49)/.49)
 }
 out.restart139=point?between-age:0;
 out.point139=point&&age>=0?age:-1;
 out.winner139=point?a.id>>2:-1;
 out.n=n;out.sec=sec;out.flight=a.flight;out.time687=time;
 out.localX=out.x;out.localZ=out.z;
 return out
}
export function rallyPlayer(ball,id,out={}){
 const slot=id%4,role=roles687[slot],side=id<4?-1:1;
 const spike=role==='Spiker',setter=role==='Setter';
 const now=ball.time687,a=taps[ball.n],b=taps[(ball.n+1)%taps.length];
 const target=id===a.id?a:id===b.id?b:null;
 const t=id===a.id?-ball.sec:id===b.id?(a.scored?ball.restart139:a.flight-ball.sec):4;
 const reaction=ball.point139-.18-.112*slot;
 out.celebrate=ball.winner139===(id>>2)&&reaction>=0&&reaction<1.88?reaction:-1;
 const approach=target?ease((.86-Math.abs(t))/.70):0;
 const ready=target?ease((.63-Math.abs(t))/.49):0;
 // Get underneath the ball, with the arm contact point in front of
 // the body. Athletes away from play track the ball in their own lane.
 const line=slot<2?2*slot-1:spike?side:-side;
 const sway=.52*ball.localZ/5+.14*Math.sin(now*turn*15/rallyLength+id);
 const homeX=side*((spike?3.21:setter?3.64:8.41)+.075*ball.localX*side);
 const homeZ=line*2.56+sway;
 const x=target?target.x+side*(spike?.22:setter?.28:.57):homeX;
 const z=target?target.z+(spike?-side*.214:0):homeZ;
 out.x=homeX+(x-homeX)*approach;out.z=homeZ+(z-homeZ)*approach;
 out.yaw=-side*pi*.5+side*(1-approach)*.075*(ball.localZ-homeZ);
 out.jump=spike?Math.max(0,.71-4.905*t*t):0;
 out.crouch=spike?.14*ease((.17-Math.abs(Math.abs(t)-.45))/.12):setter?.10*ease((.25-Math.abs(t-.22))/.23):.21*ready;
 if(a.scored&&id===b.id&&t<.9){
  out.crouch+=.22*ease((.42-Math.abs(t-.48))/.38)
 }
 out.spike=spike;out.setter=setter;out.role687=role;out.ready=ready;out.tap=t;
 out.walk=.10+.49*Math.sin(pi*approach);out.phase=now*turn*48/rallyLength+id;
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
 p.x+=x;p.z+=z;
 return p
}
export {courts,courtBenches};
