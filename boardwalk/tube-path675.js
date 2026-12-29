import {roomTime518,waterHeight} from './waves518.js';

const {sin,cos,hypot,atan2,PI}=Math;
const sat=v=>Math.max(0,Math.min(1,v));
const smooth=(a,b,x)=>{const t=sat((x-a)/(b-a));return t*t*(3-2*t)};

// A continuous figure eight on the open-water side of the old raceway.
// The entire towing envelope fits inside the parasailing circuit, including
// its turn back through the channel. The first bend faces the lighthouse.
const marks=[
 [21,247],[24,313],[-29,309],[-36,267],[-38,189],[-97,200],[-94,246],
 [-84,284],[-56,312],[-10,315],[36,292],[61,268],[82,232],[78,199],
 [46,185],[12,212],[-7,258],[-34,290],[-69,293],[-95,259],[-74,219],
 [-35,203],[0,215],[26,242],[15,283],[27,313],[62,317],[84,285],
 [79,251],[78,216],[62,177],[47,163],[10,172],[7,209],[51,241],
 [67,257],[64,281],[29,306],[-3,266],[-21,228],[-56,209],[-75,235],
 [-71,264],[-50,286],[-19,279],[-27,240],[-41,205],[4,190],[29,214]
];
// Round the switches before interpolation so the rope never kinks
// back over the rider when the skipper changes direction.
const buoys=marks.map((p,i,a)=>p.map((v,k)=>
 .56*v+.22*(a[(i+a.length-1)%a.length][k]+a[(i+1)%a.length][k])));
const path=[];
let length=0;
for(let i=0;i<buoys.length;i++){
 const [a,b,c,d]=[0,1,2,3].map(k=>buoys[(i+k)%buoys.length]);
 for(let j=i?1:0;j<=72;j++){
  const t=j/72,u=1-t;
  const axis=k=>(a[k]*u**3+b[k]*(4-6*t*t+3*t**3)+c[k]*(4-6*u*u+3*u**3)+d[k]*t**3)/6;
  const x=axis(0),z=axis(1),p=path.at(-1);
  if(p)length+=hypot(x-p.x,z-p.z);
  path.push({x,z,s:length})
 }
}
// The origin is selected by distance from a control point. At rest the
// boat remains moored on the same heading it takes up at the end.
const origin=path[72*29+30].s;
function sample(s){
 s=((s+origin)%length+length)%length;
 let a=0,b=path.length-1;
 while(b-a>1){const i=(a+b)>>1;if(path[i].s<s)a=i;else b=i}
 const u=path[a],v=path[b],f=(s-u.s)/(v.s-u.s);
 return {x:u.x+(v.x-u.x)*f,z:u.z+(v.z-u.z)*f}
}
function hull(s){
 const p=sample(s),a=sample(s-2),b=sample(s+2),u=b.x-a.x,w=b.z-a.z,r=1/hypot(u,w);
 p.s=u*r;p.c=w*r;p.yaw=atan2(u,w);
 p.bend=sin(atan2(b.x-p.x,b.z-p.z)-atan2(p.x-a.x,p.z-a.z));
 return p
}
const cruise=length/114;
const ramp=t=>{const x=sat(t/6);return 6*x**3*(1-.5*x)};
const run=t=>cruise*(t<6?ramp(t):t<114?t-3:114-ramp(120-t));

// The same twin curling shoulders drive the real tube, NPCs and the mesh.
// x is lateral displacement from the track, back the distance astern.
export function swell675(x,back,t,throttle){
 const width=.89+.211*back;
 // A long, rideable inboard ramp and a round lifting lip. The lip
 // stays at |u|=.58 at the tow length used by the room simulation.
 const d=Math.abs(x)-width-.055*sin(1.9*back-4*t);
 const steep=smooth(-2.60,-.07,d)*(1-smooth(.02,2.15,d));
 const lip=.34*Math.exp(-d*d*7.5);
 const surge=1.33+.105*sin(1.72*t+.35*back)+.07*cos(3.25*t-.47*back);
 const wash=Math.exp(-x*x/(1+.042*back*back));
 return throttle*smooth(1.95,5.2,back)*(1-smooth(15.8,31,back))*
  (steep*surge+lip+.08*wash*(1+.45*sin(3*back-16*t)))
}
export function tubePath675(t,u=0,v=0,jumpAt=-99,jumpU=0){
 const active=t>=0&&t<120;if(!active)t=0;
 const waterClock=roomTime518()%86400;
 const throttle=smooth(0,6,t)*(1-smooth(114,120,t)),speed=cruise*throttle;
 const travel=run(t),boat=hull(travel);
 const water=p=>waterHeight(p.x,p.z,waterClock);
 const fore=water(sample(travel+1.9)),aft=water(sample(travel-1.9));
 boat.y=.54*water(boat)+.23*(fore+aft);
 boat.speed=speed;boat.bank=-.21*throttle*Math.tanh(7*boat.bend);
 boat.pitch=-.062*throttle+.23*(aft-fore);
 const control=smooth(0,3,t)*(1-smooth(115,119,t));
 const offset=-6.48*control*Math.max(-1,Math.min(1,u)),velocity=-control*Math.max(-3.8,Math.min(3.8,v));
 const back=Math.sqrt(14.1**2-offset**2);
 const rider=hull(travel-back);
 rider.x+=offset*rider.c;rider.z-=offset*rider.s;
 const wave=x=>swell675(x,back,t,throttle);
 const rise=wave(offset),angle=(wave(offset+.42)-wave(offset-.42))/.84;
 const dt=t-jumpAt,jumping=jumpAt>=3&&jumpAt<=115&&dt>=0;
 const lift=jumping?sat(dt/1.28):0;
 const jump=4*lift*(1-lift),impact=jumping?smooth(1.175,1.28,dt)*(1-smooth(1.28,1.68,dt)):0;
 // Once airborne the arc starts at the *launch* point's elevation.
 // Do not sample a changing ramp under the craft as its flight path.
 let air=0;
 if(jump>0){
  const edge=-6.48*Math.max(-1,Math.min(1,jumpU));
  const throttle0=smooth(0,6,jumpAt)*(1-smooth(114,120,jumpAt));
  const height=swell675(edge,Math.sqrt(14.1**2-edge**2),jumpAt,throttle0);
  air=Math.max(0,height*(1-lift)+jump*(2.50+.59*throttle0+.19*height)-rise)
 }
 const kick=sat(Math.abs(velocity)*.42)*rise*(1-jump);
 rider.y=water(rider)+rise+air+.026*sin(6.75*t)*throttle;
 rider.bank=throttle*(.54*Math.tanh(angle*.86)-.09*Math.tanh(4*rider.bend)-.048*velocity)*(1-.72*jump);
 rider.pitch=-.042*throttle-.24*sin(2*PI*lift)-.09*kick+.072*impact;
 rider.yaw+=.38*Math.tanh(.42*velocity)-.032*offset;
 const phase=t<3?'Taking up the rope':t>115?'Coasting home':jump>.07?'Hang time':rise>.48?'Riding the wake':t<14?'Lighthouse run':t<79?'Outer banks':'Offshore slalom';
 return {active,age:t,boat,rider,bank:rider.bank,phase,air,jump,impact,lift:throttle,impactAge:jumping?Math.max(0,dt-1.21):0,
  offset,back,waterClock,trail:d=>hull(travel-d)}
}
