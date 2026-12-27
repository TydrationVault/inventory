import {pierPlan,arcadePiles} from './layout.js?v=0728212e06';
import {pierPiles} from './beach.js?v=7f56554600';
import {ladders518} from './courses518.js';
import {charterHulls,charterDeck} from './fishing-route5166.js?v=18cdd21ccb';
// Stand-alone ocean movement. Mission boards still belong to Kai's marked lane.
import * as land from './land.js?v=2612271115';
import {centerZ,radius,walkRadius,pileR} from './dock.js?v=7f56554600';
import boxes from './solids.js?v=0728212e06';
const shore=60.09,edge=pierPlan.stem+.59,rim=radius+.62,far=146;
const distance=(x,z)=>Math.hypot(x,z-centerZ);
export function onSea(x,z){
 // Include the arc from deck to sea and one packet of rounding at the waterline.
 return Number.isFinite(x+z)&&x>=-124.01&&x<=90.01&&z>=shore-.16&&z<=far+.01
}
// Waterline capsules along the four hulls, moored floats and marker.
const hulls=[...charterHulls,
 [56.8,107.8,51.1,118.1,2.69],[-54.3,94.75,-51.67,102.68,2.46],
 [-29.18,99.98,-31.16,102.54,1.62],[75.02,72.21,76.75,75.4,1.42],
 [73,114,73,114,2.22],[-33,78,-33,78,1.32],[55.73,105.56,57.93,106.73,1.04],[75,60,75,63.96,1.31],
 [-52,118,-52,118,3.8],[22,106,22,106,1.05]
];
const hullFree=(x,z,pad)=>!hulls.some(([a,b,c,d,r])=>{
 const u=c-a,v=d-b,t=clamp(((x-a)*u+(z-b)*v)/(u*u+v*v||1),0,1);
 return (x-a-t*u)**2+(z-b-t*v)**2<(r+pad)**2
});
export function rideWater(x,z,kind){
 if(kind==='surfboard')return x>=61&&x<=71&&z>=60.35&&z<75;
 if(!onSea(x,z)||x< -122.9||x>89||z<60.44||z>145||distance(x,z)<radius+1.55)return false;
 if(z<100&&Math.abs(x)<(z<64.5||z>97.5?pierPlan.stem+1.49:pierPlan.edge+1.49)||
  z>89.1&&z<97.1&&x<0&&x>-pierPlan.laserEdge-1.49||x>=4&&x<34.5&&z>84.6&&z<91.4||x>26.5&&x<34.5&&z>75.5&&z<100.5)return false;
 if(x> -74.1&&x< -62&&z<64.1)return false;
 // The rental leaves the first slip parallel to the finger docks.
 if(x> -65&&x< -49&&z<79.6&&!(x>=-56.25&&z>=62.8&&z<=65.2))return false;
 return hullFree(x,z,1.04)
}
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
// The round pier uses every second post on its 50-segment perimeter.
const piles=Array.from({length:25},(_,i)=>{
 const angle=2*Math.PI*i/25;
 return [pileR*Math.sin(angle),centerZ-pileR*Math.cos(angle)]
});
const obstacles=boxes.filter(b=>b[3]>=59&&b[5]>3.07);
function blocked(x,z){
 if(Math.abs(Math.abs(x)-pierPlan.lamp)<.62&&Math.abs(z-62)<.69)return true;
 return obstacles.some(b=>x>b[0]-.3&&x<b[1]+.3&&z>b[2]-.3&&z<b[3]+.3)
}
// Push out along a contact normal, retaining lateral travel. At a head-on
// collision ease sideways so holding "towards shore" clears the back of the dock.
function slide(p,x,z,r,dx,dz){
 const u=p.x-x,v=p.z-z,d=Math.hypot(u,v);
 if(d>=r)return;
 const a=d?u/d:1,b=d?v/d:0;
 const tangent=dx*b-dz*a,s=Math.hypot(dx,dz);
 const side=Math.abs(tangent)<s*.42 ? (tangent<0?-1:1)*(s*.42-Math.abs(tangent)):0;
 p.x=x+r*a+side*b;p.z=z+r*b-side*a
}
export function freeSea({m,player,inside,audio,changed},canEnter,lights){
 let climb=null, wet=false,arc=null,landward=false,depth=0,goal=0,held=0;
 const bed=()=>Math.max(0,Math.min(9,(m.z-shore)*.39));
 const swim=()=>wet&&!landward&&!climb&&!arc&&bed()>=.92;
 function vertical(dt,direction,pitch,forward){
  if(!swim()){depth=goal=held=0;return}
  if(direction<0){
   if(!held)goal=Math.max(goal,1.75);
   held+=dt;if(held>.22)goal+=dt*2.9
  }else{
   held=0;
   if(direction>0)goal=Math.max(0,depth-3.5*dt);
   else if(goal>.3&&Math.abs(pitch)>.21)goal+=forward*Math.sin(pitch)*dt*2.9
  }
  goal=clamp(goal,0,bed()-.65);
  depth=Math.min(bed()-.65,depth+clamp(goal-depth,-dt*3.5,dt*2.95))
 }
 function passage(x,z){
  if(z<land.underpassStart||z>shore||Math.abs(x)>land.entranceWidth(z)+1.52)return false;
  if(pierPiles.some(([px,pz])=>Math.abs(x-px)<.46&&Math.abs(z-pz)<.46))return false;
  return true
 }
 function lower(dx,dz){
  const check=(x,z)=>passage(x,z)||Math.abs(x)>land.entranceWidth(z)&&land.valid(x,z)?.[1]==='sand';
  if(check(m.x+dx,m.z))m.x+=dx;
  if(m.z+dz>=shore){landward=false;m.z=shore+.01;return}
  if(check(m.x,m.z+dz))m.z+=dz;
  if(Math.abs(m.x)>land.entranceWidth(m.z)&&land.valid(m.x,m.z)?.[1]==='sand'){clear();changed()}
 }
 const clear=()=>{climb=null;wet=false;landward=false;depth=goal=0;arc=null};
 function enter(){
  wet=true;
  // Force a network sample even when movement was already active.
  changed()
 }
 function tryWater(dx,dz,dt){
  if(wet||inside()||!canEnter())return false;
  const x=m.x+dx,z=m.z+dz,air=player.air;
  if(charterDeck(m.x,m.z)||charterDeck(x,z))return false;
  if(m.z<shore&&m.y<.65&&passage(x,z)&&land.surface(m.x,m.z)?.[1]==='sand'&&land.surface(x,z)?.[1]!=='sand'){
   landward=true;enter();lower(dx,dz);return true
  }
  if(m.y<.55&&Math.abs(m.x)>pierPlan.stem+.38&&m.z<=60.16&&z>=shore&&dz>0){
   // Sand meets the sea on each side of the pier. Kai's launch prompts
   // retain priority whenever a mission board or landing is active.
   if(!land.valid(m.x,Math.min(m.z,shore)))return false;
   // Stay on sand when entering the wave lane on foot, preserving lateral motion.
   if(x>60.6&&x<71.35){if(land.valid(x,m.z))m.x=x;return true}
   m.x=Math.sign(m.x)*clamp(Math.abs(x),edge,x<0?123.9:89.9);m.z=z;
   enter();return true
  }
  // Only transfer an actual outward jump with feet above the handrail.
  if(!air.flying||air.y<3.075+land.lift517(m.z)||m.z<60.3||land.surface(x,z)||!land.valid(m.x,m.z,air.y))return false;
  const d=distance(m.x,m.z),round=d<=walkRadius+.001&&m.z>=99.49;
  const nx=round?m.x/d:Math.sign(m.x),nz=round?(m.z-centerZ)/d:0;
  const speed=Math.hypot(dx,dz);
  if(!speed||nx*dx+nz*dz<.18*speed||(!round&&Math.abs(m.x)<pierPlan.stem-.66))return false;
  // Keep enough outward momentum to clear the fascia even if input stops.
  const time=(air.v+Math.sqrt(air.v*air.v+2*13.4*air.y))/13.4;
  const reach=clamp(speed/Math.max(.001,dt)*time,1.89,4.9);
  const X=m.x+reach*(.78*nx+.22*dx/speed),Z=m.z+reach*(.78*nz+.22*dz/speed);
  if(Math.abs(X)<edge&&Z<=centerZ||distance(X,Z)<rim||Z<shore+.1)return false;
  for(let j=0;j<=32;j++)if(blocked(m.x+(X-m.x)*j/32,m.z+(Z-m.z)*j/32))return false;
  arc={x:m.x,z:m.z,X,Z,time,age:0};
  fly(dt);enter();return true
 }
 function fly(dt){
  if(!arc)return;
  arc.age+=dt;
  const u=Math.min(1,arc.age/arc.time);
  m.x=arc.x+u*(arc.X-arc.x);m.z=arc.z+u*(arc.Z-arc.z);
  if(u===1)arc=null
 }
 function move(dx,dz){
  if(arc||climb)return;if(landward)return lower(dx,dz);
  const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.085));
  if(n>100||!Number.isFinite(n))return;
  dx/=n;dz/=n;
  for(let j=0;j<n;j++){
   const sign=Math.sign(m.x)||1;
   m.x=clamp(m.x+dx,-123.9,89.9);m.z=Math.min(far,m.z+dz);
   // Swim into a ladder to climb. No button, raycast or player occupancies.
   if(depth<.52)for(const [x,z,X,Z] of ladders518){
    if((m.x-x)**2+(m.z-z)**2<1.38**2&&dx*(X-x)+dz*(Z-z)>.00001){
     climb={x:m.x,z:m.z,X,Z,h:land.valid(X,Z)[0],age:0};m.yaw=Math.atan2(X-x,z-Z);
     depth=goal=0;return
    }
   }
   if((m.x+52)**2+(m.z-118)**2<16)slide(m,-52,118,3.8,dx,dz);
   if(Math.abs(m.z-64.81)<.52)for(const side of [-1,1])slide(m,pierPlan.pile*side,64.81,.49,dx,dz);
   if(m.z>=65.9&&m.z<96.1)for(const [x,z] of arcadePiles)if(Math.abs(m.z-z)<.51)slide(m,x,z,.49,dx,dz);
   if(m.z>98.9&&Math.abs(distance(m.x,m.z)-pileR)<.65)
    for(const [px,pz] of piles)slide(m,px,pz,.51,dx,dz);
   if(depth<1.7)
   for(const [a,b,c,d,r] of hulls){
    const vx=c-a,vz=d-b,t=clamp(((m.x-a)*vx+(m.z-b)*vz)/(vx*vx+vz*vz||1),0,1);
    slide(m,a+t*vx,b+t*vz,r,dx,dz)
   }
   if(depth<1.4)for(const l of lights())slide(m,l.x,l.z,1.15,dx,dz);
   // Buoy-marked race water and the wave channel are reserved for rides.
   if(m.x< -60&&m.z>84){
    if(m.z-dz<=84)m.z=84;else m.x=-60
   }
   if(m.x>60.6&&m.x<71.35&&m.z<75.5){
    if(m.z-dz>=75.5)m.z=75.5;
    else if(m.x-dx<=60.6)m.x=60.6;
    else if(m.x-dx>=71.35)m.x=71.35
   }
   if(m.x> -73.3&&m.x< -63.2&&m.z<63.3){
    if(m.x-dx<=-73.3)m.x=-73.3;else if(m.x-dx>=-63.2)m.x=-63.2;else m.z=63.3
   }
   if(m.z<shore){
    m.z=shore;
    if(dz<0&&!player.air.flying&&Math.abs(m.x)<=pierPlan.stem+.45&&passage(m.x,shore-.1)){landward=true;m.z=shore-.1;changed();return}
    if(dz<0&&!player.air.flying&&land.valid(m.x,shore-.1)){
     m.z=shore-.1;clear();audio.cue?.('land');changed();return
    }
   }
  }
 }
 // A timed rental ends right where the rider is, even over deep water
 // or on the sand under the pier. Preserve the separate lower layer.
 function dismount(water){
  clear();landward=!water&&land.valid(m.x,m.z)?.[1]!=='sand';wet=water||landward;
  m.y=0;if(water)audio.splash?.();changed()
 }
 function ascend(dt){
  if(!climb)return;
  const c=climb,t=Math.min(1,(c.age+=dt)/.79),u=t*t*(3-2*t);
  m.x=c.x+(c.X-c.x)*u;m.z=c.z+(c.Z-c.z)*u;m.y=c.h*Math.min(1,t*1.4);
  if(t===1){clear();player.air.y=m.y;audio.cue?.('land');changed()}
 }
 return {ascend,get climbing(){return !!climb},dismount,vertical,swim,get depth(){return depth},get lower(){return landward},get wading(){return wet&&!arc&&!swim()},get level(){return climb?m.y:landward?0:swim()?-depth:-bed()},tryWater,move,fly,clear,get wet(){return wet},get diving(){return !!arc}}
}
