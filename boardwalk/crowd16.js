// Walks use the same XZ anchors and clearance test as the player. Outbound
// and return visits have separate look targets, dwell times and activities.
import {courts,courtBenches,courtYaw} from './shore-layout.js';
import {wheelStand,itemWheelStand,vaultCenter} from './layout.js?v=0728212e06';
import {marinaX,fingers} from './fishing-route5166.js?v=18cdd21ccb';
import {seats} from './amenity-layout.js';
const pi=Math.PI,turn=2*pi,sign=Math.sign;
const clamp=n=>Math.max(0,Math.min(1,n)),ease=n=>(n=clamp(n),n*n*(3-2*n));
export const dayTrips=[
 ['snack',-1.7,pi,[-58,-4.24],[-34,-4.36],[-33.87,-4.93]],
 ['snack',pi,1.38,[-33.3,-4.85],[-32.34,-3.58],[-8.1,-3.58]],
 ['view',-pi/2,1.27,[-22.38,-4.63],[-5.2,-4.63],[-2,-4.3],[10.1,-4.15]],
 ['gift',-1.19,pi,[2.47,-3.25],[15.9,-3.5],[17.24,-4.89]],
 ['gift',pi,.15,[18.68,-4.82],[20.6,-4.19],[42.1,-4.16]],
 ['view',.22,-1.76,[29.49,-3.27],[48.56,-3.27],[56.1,-4.15]],
 ['view',.44,-.1,[-84.6,-3.54],[-58.45,-3.54]],
 ['view',pi/2,0,[52.13,-5.61],[56.13,-4.63],[72.4,-4.63]],
 ['view',.18,-pi/2,[-1.26,5],[-1.26,42.7]],
 ['view',pi/2,pi/2,[1.26,23],[1.26,47.38],[1.34,61.45]],
 ['watch',-pi/2,-pi/2,[-1.12,67.55],[-.66,68.2],[-.66,81.63],[-1.14,83.36]],
 ['shop',pi/2,pi/2,[1.13,70.67],[.62,71.46],[.62,89.78],[1.13,91.51]],
 ['stage',-pi/2,.35,[.56,99.1],[1.15,102.22],[3.5,104.25],[4.65,107.2]],
 ['view',.23,2.86,[-.58,119.54],[-.58,137.52],[-.58,139.44],[-7.6,139.44]],
 ['drink',pi,-.4,[21.28,15.82],[22.55,17],[32,18.29],[36.52,17.83]],
 ['surf',-.12,pi,[29.1,17.85],[22.79,17.86],[22.79,33.01],[22.81,44.89]],
 ['surf',.52,-.86,[18.82,43.43],[21.25,42.21],[27.17,42.2],[29.2,47.81]],
 ['view',.42,-.67,[11.66,34.98],[28.72,34.72],[37.4,34.47]],
 ['view',-1.33,.23,[27.64,56.9],[49,55.3],[61.27,57.57]],
 ['view',-1.7,.24,[39.63,51.21],[48.48,51.74],[71.16,51.67]],
 ['dock',-pi/2,1.78,[marinaX-.51,58.31],[marinaX-.51,63],[marinaX-.51,fingers[1][0]],[-51.5,fingers[1][0]]],
 ['dock',1.63,1.12,[marinaX+.48,77.12],[marinaX+.48,fingers[4][0]],[-33.1,fingers[4][0]]],
 ['dock',.14,-1.34,[-58.9,51.5],[-54.56,50.24],[-45.89,50.24]],
 ['view',-1.27,pi,[-35.18,51.65],[-31.9,51.41],[-20.15,51.65]],
 ['sand',pi,.13,[-46,9.5],[-34,9.5],[-21,9.5]],
 ['volley',.92,-.61,[-47.5,12],[-35.5,12]],
 ['view',1.19,-.94,[-47.15,-3.42],[-27.14,-3.42]],
 ['snack',pi,-.44,[-32.32,-4.15],[-19.38,-4.15],[-12.57,-4.33]],
 ['talk',.68,-1.19,[-14.61,-3.38],[-2.94,-3.38],[8.64,-3.66]],
 ['gift',pi,.43,[17.92,-4.38],[22.61,-3.33],[34.99,-3.33]],
 ['watch',-.8,-pi/2,[1.08,65.5],[.28,67.01],[.32,76.41]],
 ['surf',-.48,pi,[24.7,42.61],[31.37,42.91],[38,41.81]],
 ['dock',.17,-pi/2,[-54.92,54.25],[-59.22,54.41],[-62.19,52.41]],
 ['view',.32,-.7,[-16.67,50.48],[-9.72,50.48]]
];
export const benches=[...seats.filter(p=>[9,-46,27,-18.3,51.79,-65].includes(p.x)).map(p=>[p.x,p.z,0]),...courtBenches];
const step=1/60;
function itinerary([topic,lookA,lookB,...line],id){
 let length=0;
 for(let i=0;i<line.length;i++){
  const [x,z]=line[i];
  if(i)length+=Math.hypot(x-line[i-1][0],z-line[i-1][1]);
  line[i]=[x,z,length]
 }
 const pace=1.18+.11*(id%4),leg=length/pace,rest=topic==='gift'||topic==='snack'||topic==='wheel'||topic==='stage'?7:3+id%3;
 const interval=leg+rest;
 function walk(d,pose){
  let n=1;
  while(n<line.length-1&&line[n][2]<d)n++;
  const [a,b,c]=line[n-1],[x,z,e]=line[n],u=clamp((d-c)/(e-c));
  pose.x=a+(x-a)*u;pose.z=b+(z-b)*u;
  pose.yaw=Math.atan2(x-a,z-b)
 }
 const ahead={},yaw=(a,b,t)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*t;
 return {topic,length,interval,pace,at(time,state){
  const sec=(time+id*5.219)%(2*interval),back=sec>interval,age=sec%interval;
  const d=pace*Math.min(leg,age),p=back?length-d:d;
  walk(p,state);walk(p+(back?-.38:.38),ahead);
  const arriving=age-leg,depart=back?lookB:lookA,look=back?lookA:lookB;
  const moveYaw=yaw(state.yaw,ahead.yaw,.5)+(back?pi:0);
  state.yaw=yaw(yaw(depart,moveYaw,ease(age/.45)),look,ease((arriving+.19)/.55));
  state.browse=ease((arriving-.16)/.45)*ease((interval-age-.12)/.52);
  state.walk=ease(age/.25)*ease(-arriving/.25);
  state.phase=(back?length+d:d)*turn/1.54;
  return state
 }}
}
export const itineraries=dayTrips.map(itinerary);
// A single one-way circuit links both wheels and the Vault. The three
// starts are spaced a third of a lap apart, leaving a full turn at each
// attraction and an unoccupied lane for the next visitor to approach.
const hubPace=1.39;
const prize={stop:wheelStand.at(.62,.77),stand:wheelStand,key:'prizeWheelDemo20',topic:'wheel'};
const item={stop:itemWheelStand.at(.62,.77),stand:itemWheelStand,key:'itemWheelDemo20',topic:'wheel'};
// Walk around the launch well. The four waiting marks follow the Vault's
// tangent, with room to step back out when the front row is occupied.
const viewing=[1.38,2.57,-1.24,-2.48].map(u=>vaultCenter.at(u,2.95));
const vault={stop:viewing[0],viewing,stand:vaultCenter,topic:'stage'};
const entry={stop:[.11,97.42],topic:'view'};
const circuit=[
 [prize.stop,7,prize],[wheelStand.at(.62,2.24)],[[ -4.36,112.8]],
 [item.stop,7,item],[itemWheelStand.at(.62,2.24)],[[.06,114.2]],
 [vault.stop,11.5,vault],[[3.57,111.02]],[[5.14,109.66]],[[5.18,107.26]],[[3.78,105.16]],[[1.04,101.16]],
 [entry.stop,1.3,entry],[[-1.18,100.65]],[[-4.07,105.66]],[[-4.91,109.2]],[wheelStand.at(.62,2.24)]
];
let period=0;
const legs=circuit.map(([[x,z],pause=0,activity],i)=>{
 const [[X,Z]]=circuit[(i+1)%circuit.length],yaw=Math.atan2(X-x,Z-z);
 const stand=activity?.stand;
 const look=stand?Math.atan2(stand.x-x,stand.z-z):yaw;
 const start=period,leave=start+pause;
 period=leave+Math.hypot(X-x,Z-z)/hubPace;
 return {x,z,X,Z,start,leave,end:period,yaw,look,activity}
});
export const hubTrips=[0,1,2].map(i=>({
 circuit:true,topic:'view',pace:hubPace,interval:period,
 at(t,m){
  const time=(t+period*i/3+legs[6].start-.95)%period;
  const leg=legs.find(l=>time<l.end)||legs[0];
  const u=clamp((time-leg.leave)/(leg.end-leg.leave));
  m.x=leg.x+(leg.X-leg.x)*u;m.z=leg.z+(leg.Z-leg.z)*u;
  m.activity=time<leg.leave?leg.activity:null;
  m.remaining=leg.leave-time;
  m.browse=m.activity?ease((time-leg.start)/.45)*ease(m.remaining/.6):0;
  m.walk=1-m.browse;m.phase=t*hubPace*turn/1.54;
  m.yaw=m.activity?leg.look:leg.yaw;
  return m
 }
}));

// Room-clock 6v6. Each side has three back-row passers, a middle
// setter and two outside hitters. Rotate coverage, not the team identities.
// Mirrored local X becomes world -Z when onCourt rotates the batch.
export const roles687=['Bumper','Bumper','Bumper','Spiker','Setter','Spiker'];
const taps=[];
let clock687=0;
for(let r=0;r<12;r++){
 const side=r%2,sgn=side?1:-1,player=side*6;
 const back=(Math.floor(r/2)+side)%3,wing=(Math.floor(r/2)+side)%2;
 const put=(id,x,y,z,flight)=>{
  taps.push({id:player+id,x:sgn*x,y,z,flight,start:clock687});
  clock687+=flight
 };
 put(back,7.64+.47*Math.sin(r*2.1),1.10,(back-1)*3.65+.48*Math.cos(2.6*r),1.19+.035*back);
 put(4,2.65,2.065,.53*Math.sin(2.57*r),1.27+.08*Math.cos(2.5*r));
 put(wing?5:3,1.29,2.81,(wing?3.72:-3.72)+.34*Math.cos(r*1.63),.94+.07*Math.sin(r))
}
export const rallyLength=clock687;
export function rally(t,index,out={}){
 const time=((t+index*2.14)%rallyLength+rallyLength)%rallyLength;
 let n=0;
 while(n<taps.length-1&&time>=taps[n+1].start)n++;
 const a=taps[n],b=taps[(n+1)%taps.length],sec=time-a.start,u=sec/a.flight;
 out.x=a.x+(b.x-a.x)*u;out.z=a.z+(b.z-a.z)*u;
 out.y=a.y+(b.y-a.y)*u+4.905*sec*(a.flight-sec);
 out.n=n;out.sec=sec;out.flight=a.flight;out.time687=time;
 out.localX=out.x;out.localZ=out.z;
 return out
}
export function rallyPlayer(ball,id,out={}){
 const slot=id%6,role=roles687[slot],side=id<6?-1:1;
 const spike=role==='Spiker',setter=role==='Setter';
 const now=ball.time687,a=taps[ball.n],b=taps[(ball.n+1)%taps.length];
 const target=id===a.id?a:id===b.id?b:null;
 const t=id===a.id?-ball.sec:id===b.id?a.flight-ball.sec:4;
 const approach=target?ease((.86-Math.abs(t))/.70):0;
 const ready=target?ease((.63-Math.abs(t))/.49):0;
 // Get underneath the ball, with the arm contact point in front of
 // the body. Athletes away from play track the ball in their own lane.
 const line=slot<3?slot-1:slot-4;
 const sway=.52*ball.localZ/5+.14*Math.sin(now*turn*15/rallyLength+id);
 const homeX=side*((spike?3.21:setter?3.64:8.41)+.075*ball.localX*side);
 const homeZ=line*3.65+sway;
 const x=target?target.x+side*(spike?.22:setter?.28:.57):homeX;
 const z=target?target.z+(spike?-side*.214:0):homeZ;
 out.x=homeX+(x-homeX)*approach;out.z=homeZ+(z-homeZ)*approach;
 out.yaw=-side*pi*.5+side*(1-approach)*.075*(ball.localZ-homeZ);
 out.jump=spike?Math.max(0,.71-4.905*t*t):0;
 out.crouch=spike?.14*ease((.17-Math.abs(Math.abs(t)-.45))/.12):setter?.10*ease((.25-Math.abs(t-.22))/.23):.21*ready;
 out.spike=spike;out.setter=setter;out.role687=role;out.ready=ready;out.tap=t;
 out.walk=.10+.49*Math.sin(pi*approach);out.phase=now*turn*48/rallyLength+id;
 return out
}

// The simulation is sampled on a 60 Hz grid. Interpolate the two poses at
// display rate so faster monitors get smooth motion and slow frames never
// need a long catch-up. No off-screen pathfinding or collision scans.
export function motionAt(route,t,out,a,b){
 const frame=Math.floor(t*60),u=t*60-frame;
 if(a.frame!==frame){route.at(frame*step,a);a.frame=frame}
 if(b.frame!==frame+1){route.at((frame+1)*step,b);b.frame=frame+1}
 out.x=a.x+u*(b.x-a.x);out.z=a.z+u*(b.z-a.z);
 out.yaw=a.yaw+u*Math.atan2(Math.sin(b.yaw-a.yaw),Math.cos(b.yaw-a.yaw));
 if(route.circuit){out.activity=a.activity;out.remaining=a.remaining-u*step}
 out.phase=a.phase+u*(b.phase-a.phase);
 out.walk=a.walk+u*(b.walk-a.walk);out.browse=a.browse+u*(b.browse-a.browse);
 return out
}
// Rotate each contact, athlete and shadow from local court coordinates
// into the same frame as the instanced net. No allocation per frame.
export function onCourt(p,x,z){
 const u=p.x;
 p.x=x+p.z;p.z=z-u;
 if(p.yaw!==undefined)p.yaw+=courtYaw;
 return p
}
export {courts,courtBenches};
