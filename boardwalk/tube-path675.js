import {roomTime518,waterHeight} from './waves518.js';

const {sin,cos,hypot,atan2,PI}=Math;
const sat=v=>Math.max(0,Math.min(1,v));
const smooth=(a,b,x)=>{const t=sat((x-a)/(b-a));return t*t*(3-2*t)};

// Take the outer departure lane to the reef. Reverse the lighthouse
// pass between figure eights for views of the surf and the red launch.
// Each turn allows for the tow line and a full swing to either side.
const buoys=[
 [35.8,58.0],[35.8,77.6],[35.8,97.2],[37.53,138.76],[33.8,175.27],
 [14.81,212.36],[47.49,234.28],[89.59,215.2],[106.27,176.08],[97.02,147.87],
 [73.41,143.98],[37.11,150.04],[28.46,178.87],[20.83,205.95],[65.83,245.71],
 [113.45,227.03],[96.21,188.75],[48.27,214.66],[24.69,206.83],[21.39,181.75],
 [44.0,151.72],[72.96,142.16],[102.66,153.69],[102.91,191.73],[70.56,224.25],
 [32.16,201.68],[12.16,228.02],[39.56,255.49],[98.05,196.18],[104.47,173.69],
 [96.91,146.16],[66.63,145.08],[38.06,148.36],[27.12,181.78],[18.43,216.26],
 [62.41,243.46],[109.11,228.63],[100.16,195.41],[69.04,197.57],[37.15,218.57],
 [15.54,195.11],[37.72,165.75],[36.2,122.97],[35.8,97.2],[35.8,77.6],
 [35.8,58.0]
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
 if(s<=0||s>=length)return {x:35.8,z:77.6+(s<=0?s:length-s)};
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

// A taut tow line reaches the crest at |u|=.5, the crossing used by the
// room simulation. The other half of the control range is open water.
const swing=11.84,line=16.8;
export const slope683=.31,beam683=swing*.5-slope683*Math.sqrt(line**2-(swing*.5)**2);
const invNormal=1/hypot(1,slope683);
const steer=t=>smooth(0,3,t)*(1-smooth(109,114,t));
const power=t=>smooth(0,6,t)*(1-smooth(110,116,t));
const behind=(control,x)=>Math.sqrt((14.1+(line-14.1)*control)**2-x*x);

// Precompute the common wave terms once per mesh row. Retain the same
// centreline samples to let other craft ride the curved, moving wake.
export function wakeRow683(row,back,t,throttle){
 row.surge=1.33+.105*sin(1.72*t+.35*back)+.07*cos(3.25*t-.47*back);
 row.wash=.08*(1+.45*sin(3*back-16*t));
 row.scale=throttle*smooth(1.95,5.2,back)*(1-smooth(15.8,31,back));
 return row
}
// The mesh's lateral coordinates never change. Calculate these shape
// coefficients once per vertex, then animate just the three row weights.
export function wakeShape683(x,back,basis,i){
 const d=Math.abs(x)-(beam683+slope683*back);
 basis[i]=smooth(-2.85,-.07,d)*(1-smooth(.02,2.35,d));
 basis[i+1]=.34*Math.exp(-d*d*7.5);
 basis[i+2]=Math.exp(-x*x/(1+.042*back*back))
}
export function rise683(basis,i,row){
 return row.scale*(basis[i]*row.surge+basis[i+1]+row.wash*basis[i+2])
}
const scratch={},sampleShape=new Float64Array(3);
export function swell675(x,back,t,throttle){
 wakeShape683(x,back,sampleShape,0);
 return rise683(sampleShape,0,wakeRow683(scratch,back,t,throttle))
}
let wake=null;
export function publishWake683(view){wake=view}
export function wakeAt683(x,z,out){
 if(out){out.crest=Infinity;out.normalX=out.normalZ=0}
 if(!wake||Math.abs(x-wake.boat.x)>37||Math.abs(z-wake.boat.z)>37)return 0;
 let best=Infinity,row;
 for(let i=0;i<wake.rows.length;i++){
  const r=wake.rows[i],dx=x-r.p.x,dz=z-r.p.z,d2=dx*dx+dz*dz;
  if(d2<best){row=r;best=d2}
 }
 const p=row.p,dx=x-p.x,dz=z-p.z;
 const back=row.back-dx*p.s-dz*p.c,lateral=dx*p.c-dz*p.s;
 const d=Math.abs(lateral)-beam683-slope683*back;
 if(back<1.95||back>31||d>2.7)return 0;
 if(out){
  const side=lateral<0?-1:1;
  out.crest=d*invNormal;
  out.normalX=(side*p.c+slope683*p.s)*invNormal;
  out.normalZ=(-side*p.s+slope683*p.c)*invNormal
 }
 return swell675(lateral,back,wake.age,wake.lift)
}
export function tubePath675(t,u=0,v=0,jumpAt=-99,jumpU=0,jumpV=0){
 const active=t>=0&&t<120;if(!active)t=0;
 const waterClock=roomTime518()%86400;
 const throttle=power(t),speed=cruise*throttle;
 const travel=run(t),boat=hull(travel);
 const water=p=>waterHeight(p.x,p.z,waterClock);
 const fore=water(sample(travel+1.9)),aft=water(sample(travel-1.9));
 boat.y=.54*water(boat)+.23*(fore+aft);
 boat.speed=speed;boat.bank=-.21*throttle*Math.tanh(7*boat.bend);
 boat.pitch=-.062*throttle+.23*(aft-fore);
 const control=steer(t);
 const offset=-swing*control*Math.max(-1,Math.min(1,u)),velocity=-control*swing*v;
 const back=behind(control,offset);
 const rider=hull(travel-back);
 rider.x+=offset*rider.c;rider.z-=offset*rider.s;
 const wave=x=>swell675(x,back,t,throttle);
 const rise=wave(offset),angle=(wave(offset+.42)-wave(offset-.42))/.84;
 const dt=t-jumpAt,jumping=jumpAt>=3&&jumpAt<=115&&dt>=0;
 // Freeze the speed across the wake at takeoff. A slow edge approach
 // makes a hop; a full cut from outside carries both riders further.
 const throttle0=jumping?power(jumpAt):0,control0=jumping?steer(jumpAt):0;
 const cutSpeed=Math.abs(jumpV)*swing*control0;
 const duration=.53+.38*throttle0+.67*sat(cutSpeed/15);
 const lift=jumping?sat(dt/duration):0;
 const jump=4*lift*(1-lift),impact=jumping?smooth(-.105,0,dt-duration)*(1-smooth(0,.4,dt-duration)):0;
 let air=0;
 if(jump>0){
  const edge=-swing*control0*Math.max(-1,Math.min(1,jumpU));
  const height=swell675(edge,behind(control0,edge),jumpAt,throttle0);
  air=Math.max(0,height*(1-lift)+jump*1.91*duration**2-rise)
 }
 const kick=sat(Math.abs(velocity)*.128)*rise*(1-jump);
 rider.y=water(rider)+rise+air+.026*sin(6.75*t)*throttle;
 rider.bank=throttle*(.54*Math.tanh(angle*.86)-.09*Math.tanh(4*rider.bend)-.011*velocity)*(1-.72*jump);
 rider.pitch=-.042*throttle-.24*sin(2*PI*lift)-.09*kick+.072*impact;
 rider.yaw+=.38*Math.tanh(.12*velocity)-.028*offset;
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
 return {active,age:t,boat,rider,bank:rider.bank,phase,air,jump,impact,lift:throttle,impactAge:jumping?Math.max(0,dt-duration+.07):0,
  offset,back,waterClock,trail:d=>hull(travel-d)}
}
