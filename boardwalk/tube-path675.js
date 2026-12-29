import {roomTime518,waterHeight} from './waves518.js';

const {sin,cos,hypot,atan2,PI}=Math;
const sat=v=>Math.max(0,Math.min(1,v));
const smooth=(a,b,x)=>{const t=sat((x-a)/(b-a));return t*t*(3-2*t)};

// Take the outer departure lane to the reef. Reverse the lighthouse
// pass between figure eights for views of the surf and the red launch.
// Each turn allows for the tow line and a full swing to either side.
const buoys=[
 [32.5,58],[32.5,77.6],[32.5,97.2],[33.11,138.29],[31.57,175.39],
 [15.78,212.78],[47.57,234.31],[89.59,215.2],[106.27,176.12],[97.05,148.54],
 [73.39,146.63],[34.96,150.02],[27.63,177.64],[22.79,205.38],[64.67,238.73],
 [109.08,225.61],[96.91,189.62],[50.11,212.81],[23.4,208.95],[20.91,178.59],
 [41.35,151.17],[73,144.97],[102.69,154.29],[102.89,191.66],[70.1,222.69],
 [34.02,198],[15.89,220.82],[39.05,244.13],[97.13,193.21],[104.33,173.57],
 [96.98,146.98],[66.58,147.53],[36.66,148.35],[25.57,181.15],[18.21,215.85],
 [61.44,237.22],[108.23,225.52],[98.42,191.27],[68.06,197.76],[36.13,219.49],
 [16.75,194.65],[34.77,167.36],[31.62,122.68],[32.5,97.2],[32.5,77.6],
 [32.5,58]
];
const path=[];
let length=0;
for(let i=0;i<buoys.length-3;i++){
 const [a,b,c,d]=[0,1,2,3].map(k=>buoys[i+k]);
 for(let j=i?1:0;j<=72;j++){
  const t=j/72,u=1-t;
  const axis=k=>(a[k]*u**3+b[k]*(4-6*t*t+3*t**3)+c[k]*(4-6*u*u+3*u**3)+d[k]*t**3)/6;
  const x=axis(0),z=axis(1),p=path.at(-1);
  if(p)length+=hypot(x-p.x,z-p.z);
  path.push({x,z,s:length})
 }
}
// Linear endpoint tangents keep the hull, wake mesh and rider aligned.
function sample(s){
 if(s<=0||s>=length)return {x:32.5,z:77.6+(s<=0?s:length-s)};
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
const cruise=length/110;
const ramp=t=>{const x=sat(t/6);return 6*x**3*(1-.5*x)};
const run=t=>cruise*(t<6?ramp(t):t<110?t-3:110-ramp(Math.max(0,116-t)));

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
 const throttle=smooth(0,6,t)*(1-smooth(110,116,t)),speed=cruise*throttle;
 const travel=run(t),boat=hull(travel);
 const water=p=>waterHeight(p.x,p.z,waterClock);
 const fore=water(sample(travel+1.9)),aft=water(sample(travel-1.9));
 boat.y=.54*water(boat)+.23*(fore+aft);
 boat.speed=speed;boat.bank=-.21*throttle*Math.tanh(7*boat.bend);
 boat.pitch=-.062*throttle+.23*(aft-fore);
 const control=smooth(0,3,t)*(1-smooth(109,114,t));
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
  const throttle0=smooth(0,6,jumpAt)*(1-smooth(110,116,jumpAt));
  const height=swell675(edge,Math.sqrt(14.1**2-edge**2),jumpAt,throttle0);
  air=Math.max(0,height*(1-lift)+jump*(2.50+.59*throttle0+.19*height)-rise)
 }
 const kick=sat(Math.abs(velocity)*.42)*rise*(1-jump);
 rider.y=water(rider)+rise+air+.026*sin(6.75*t)*throttle;
 rider.bank=throttle*(.54*Math.tanh(angle*.86)-.09*Math.tanh(4*rider.bend)-.048*velocity)*(1-.72*jump);
 rider.pitch=-.042*throttle-.24*sin(2*PI*lift)-.09*kick+.072*impact;
 rider.yaw+=.38*Math.tanh(.42*velocity)-.032*offset;
 // With the line loose, the tube coasts beside the motor and returns
 // to its mooring. Finish on the exact same heading as the idle craft.
 const dock=smooth(113.5,119.96,t);
 rider.x+=4.25*sin(PI*dock);rider.z-=28.2*dock;
 if(dock>0)rider.y=water(rider)+air;
 rider.yaw+=PI*smooth(117,120,t);
 boat.yaw+=PI*smooth(116,120,t);
 const phase=t<3?'Taking up the rope':t>115?'Coasting home':jump>.07?'Hang time':rise>.48?'Riding the wake':
  t<13?'Pier run':t<22?'Outer reef':t<32?'Lighthouse pass':t<50?'Offshore slalom':
  t<61?'Surf break turn':t<77?'Reef slalom':t<86?'Lighthouse pass':t<106?'Skyline turn':'Beach run';
 return {active,age:t,boat,rider,bank:rider.bank,phase,air,jump,impact,lift:throttle,impactAge:jumping?Math.max(0,dt-1.21):0,
  offset,back,waterClock,trail:d=>hull(travel-d)}
}
