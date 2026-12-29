import {roomTime518,waterHeight,bankMin,bankMax} from './waves518.js';

const {sin,cos,hypot,atan2,PI}=Math;
const sat=v=>Math.max(0,Math.min(1,v));
const smooth=(a,b,x)=>{const t=sat((x-a)/(b-a));return t*t*(3-2*t)};

// A wide outbound bend clears the slalom lights. Cross the two bays
// offshore of the parasail course, then sweep back around the outer reef.
const buoys=[
 [32.5,61.95],[32.5,76.05],[32.5,90.15],[30.5,124],[30.4,180],[31.8,212],[89,209],[112,207],
 [139,167],[124,97],[157,72],[190,128],[154,218],[133,305],[30,305],[0,271],
 [-68,252],[-132,278],[-182,210],[-163,113],[-189,89],[-229,151],[-203,202],
 [-169,295],[-26,269],[90,318],[164,298],[206,210],[226,102],
 [158,139],[119,82],[186,70],[160,182],[118,211],[66,212],[29,205],[30,177],
 [30.5,150],[32.5,90.15],[32.5,76.05],[32.5,61.95]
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
 if(s<=0||s>=length)return {x:32.5,z:76.05+(s<=0?s:length-s)};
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
// The motor idles while the rider wades in and climbs onto the saddle.
const cruise=length/125;
const ramp=t=>{const x=sat(t/7);return 7*x**3*(1-.5*x)};
const run=t=>cruise*(t<13?ramp(t-6):t<131?t-9.5:125-ramp(138-t));

// A taut tow line reaches the crest at |u|=.5, the crossing used by the
// room simulation. The other half of the control range is open water.
const swing=11.84,line=16.8;
export const slope683=.31,beam683=swing*.5-slope683*Math.sqrt(line**2-(swing*.5)**2);
const invNormal=1/hypot(1,slope683);
const steer=t=>smooth(14.1,16,t)*(1-smooth(127,132,t));
const power=t=>smooth(6,13,t)*(1-smooth(131,138,t));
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
// Low, broken white water. Keep edge impulses independent of visible height.
export const wakeHeight689=.133;
export function rise683(basis,i,row){
 return wakeHeight689*row.scale*(basis[i]*row.surge+basis[i+1]+row.wash*basis[i+2])
}
const scratch={},sampleShape=new Float64Array(3);
export function swell675(x,back,t,throttle){
 wakeShape683(x,back,sampleShape,0);
 return rise683(sampleShape,0,wakeRow683(scratch,back,t,throttle))
}
export function wakeTrim689(x,z){
 if(x<=bankMin-3.75||x>=bankMax+3.75||z>=163.75)return 1;
 return smooth(1.35,3.75,Math.max(bankMin-x,x-bankMax,z-160))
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
 const d=Math.abs(lateral)-beam683-slope683*back,fade=wakeTrim689(x,z);
 if(!fade||back<1.95||back>31||d>2.7)return 0;
 if(out){
  const side=lateral<0?-1:1;
  out.crest=d*invNormal;
  out.normalX=(side*p.c+slope683*p.s)*invNormal;
  out.normalZ=(-side*p.s+slope683*p.c)*invNormal
 }
 return fade*swell675(lateral,back,wake.age,wake.lift)
}
export function tubePath675(t,u=0,v=0,jumpAt=-99,jumpU=0,jumpV=0){
 const active=t>=0&&t<150;if(!active)t=0;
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
 const dt=t-jumpAt,jumping=jumpAt>=16&&jumpAt<=127&&dt>=0;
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
 const dock=smooth(135.8,145,t);
 rider.x-=4.75*sin(PI*dock);rider.z-=28.2*dock;
 if(dock>0)rider.y=water(rider)+air;
 rider.yaw+=PI*smooth(148,150,t);
 boat.yaw+=PI*smooth(138,143,t);
 const phase=t<3.25?'Wade out':t<6?'Climb aboard':t>=145?'Step ashore':t>135?'Coasting home':jump>.07?'Hang time':rise>.48*wakeHeight689?'Riding the wake':
  t<16?'Departure channel':t<28?'East cape':t<46?'Skyline sweep':t<60?'Western cove':
  t<79?'Outer reef':t<92?'Lighthouse pass':t<116?'Open ocean':t<127?'East reef turn':'Beach run';
 return {active,age:t,boat,rider,bank:rider.bank,phase,air,jump,impact,lift:throttle,impactAge:jumping?Math.max(0,dt-duration+.07):0,
  offset,back,waterClock,trail:d=>hull(travel-d)}
}
