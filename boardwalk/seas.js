// Stand-alone ocean movement. Mission boards still belong to Kai's marked lane.
import * as land from './land.js?v=5e737daa';
import {centerZ,radius,walkRadius} from './dock.js?v=5e737daa';
import boxes from './solids.js?v=5e737daa';
const shore=33.09,edge=4.59,rim=radius+.62,far=83;
const distance=(x,z)=>Math.hypot(x,z-centerZ);
export function onSea(x,z){
 // Include the arc from deck to sea and one packet of rounding at the waterline.
 return Number.isFinite(x+z)&&Math.abs(x)<=65.51&&z>=shore-.16&&z<=far+.01&&
   (Math.abs(x)>=3.17||z>centerZ)&&distance(x,z)>walkRadius-.13
}
// Waterline capsules along the four hulls, moored floats and marker.
const hulls=[
 [59.8,53.8,54.1,64.1,2.69],[-53.3,55.75,-50.67,63.68,2.46],
 [-43.18,54.98,-45.16,57.54,1.62],[43.02,56.21,44.75,59.4,1.42],
 [40,50,40,50,1.32],[-40,50,-40,50,1.32],[-60,34.5,-60,34.5,.87]
];
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
const obstacles=boxes.filter(b=>b[3]>=32&&b[5]>3.07);
function blocked(x,z){
 if(Math.abs(Math.abs(x)-3.46)<.62&&(Math.abs(z-35)<.69||Math.abs(z-43)<.69))return true;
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
 let wet=false,arc=null;
 const clear=()=>{wet=false;arc=null};
 function enter(){
  wet=true;
  // Force a network sample even when movement was already active.
  changed()
 }
 function tryWater(dx,dz,dt){
  if(wet||inside()||!canEnter()||m.z<shore-.8)return false;
  const x=m.x+dx,z=m.z+dz,air=player.air;
  if(Math.abs(m.x)>4.38&&m.z<=33.16&&z>=shore&&dz>0){
   // Sand meets the sea on each side of the pier. Kai's launch prompts
   // retain priority whenever a mission board or landing is active.
   if(!land.valid(m.x,Math.min(m.z,shore)))return false;
   m.x=Math.sign(m.x)*clamp(Math.abs(x),edge,65.4);m.z=z;
   enter();return true
  }
  // Only transfer an actual outward jump with feet above the handrail.
  if(!air.flying||air.y<3.095||m.z<33.3||land.surface(x,z)||!land.valid(m.x,m.z,air.y))return false;
  const d=distance(m.x,m.z),round=d<=walkRadius+.001&&m.z>=44.49;
  const nx=round?m.x/d:Math.sign(m.x),nz=round?(m.z-centerZ)/d:0;
  const speed=Math.hypot(dx,dz);
  if(!speed||nx*dx+nz*dz<.18*speed||(!round&&Math.abs(m.x)<2.58))return false;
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
  if(arc)return;
  const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.085));
  if(n>100||!Number.isFinite(n))return;
  dx/=n;dz/=n;
  for(let j=0;j<n;j++){
   const sign=Math.sign(m.x)||1;
   m.x=clamp(m.x+dx,-65.4,65.4);m.z=Math.min(far,m.z+dz);
   slide(m,0,centerZ,rim,dx,dz);
   // The straight ramp joins the round deck without a gap underneath.
   if(m.z<centerZ&&Math.abs(m.x)<edge)m.x=sign*edge;
   for(const [a,b,c,d,r] of hulls){
    const vx=c-a,vz=d-b,t=clamp(((m.x-a)*vx+(m.z-b)*vz)/(vx*vx+vz*vz||1),0,1);
    slide(m,a+t*vx,b+t*vz,r,dx,dz)
   }
   for(const l of lights())slide(m,l.x,l.z,1.15,dx,dz);
   if(m.z<shore){
    m.z=shore;
    if(dz<0&&!player.air.flying&&land.valid(m.x,shore-.1)){
     m.z=shore-.1;clear();audio.cue?.('land');changed();return
    }
   }
  }
 }
 return {tryWater,move,fly,clear,get wet(){return wet},get diving(){return !!arc}}
}
