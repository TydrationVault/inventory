// Stand-alone ocean movement. Mission boards still belong to Kai's marked lane.
import * as land from './land.js?v=18f5be870a';
import {centerZ,radius,walkRadius} from './dock.js?v=18f5be870a';
import boxes from './solids.js?v=18f5be870a';
const shore=33.09,edge=4.59,rim=radius+.62,far=83;
const distance=(x,z)=>Math.hypot(x,z-centerZ);
export function onSea(x,z){
 // Include the arc from deck to sea and one packet of rounding at the waterline.
 return Number.isFinite(x+z)&&Math.abs(x)<=65.51&&z>=shore-.16&&z<=far+.01&&
   true
}
// Waterline capsules along the four hulls, moored floats and marker.
const hulls=[
 [59.8,53.8,54.1,64.1,2.69],[-53.3,55.75,-50.67,63.68,2.46],
 [-43.18,54.98,-45.16,57.54,1.62],[43.02,56.21,44.75,59.4,1.42],
 [40,50,40,50,1.32],[-40,50,-40,50,1.32],[-60,34.5,-60,34.5,.87]
];
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
// The round pier uses every second post on its 50-segment perimeter.
const piles=Array.from({length:25},(_,i)=>{
 const angle=2*Math.PI*i/25;
 return [15.48*Math.sin(angle),centerZ-15.48*Math.cos(angle)]
});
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
 let wet=false,arc=null,landward=false,depth=0,goal=0,held=0;
 const bed=()=>Math.max(0,Math.min(9,(m.z-shore)*.39));
 const swim=()=>wet&&!landward&&!arc&&bed()>=.92;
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
  if(z<.42||z>shore||Math.abs(x)>5.52)return false;
  for(const a of (z<7.02?[1.5,4.5].map(w=>w*land.entranceWidth(z<3?1.02:5.02)/5):[1.17,3.5]))if(Math.abs(Math.abs(x)-a)<.443&&Math.abs(z-1-4*Math.round((z-1)/4))<.44)return false;
  return true
 }
 function lower(dx,dz){
  const check=(x,z)=>passage(x,z)||Math.abs(x)>4&&land.valid(x,z)?.[1]==='sand';
  if(check(m.x+dx,m.z))m.x+=dx;
  if(m.z+dz>=shore){landward=false;m.z=shore+.01;return}
  if(check(m.x,m.z+dz))m.z+=dz;
  if(Math.abs(m.x)>4&&land.valid(m.x,m.z)?.[1]==='sand'){clear();changed()}
 }
 const clear=()=>{wet=false;landward=false;depth=goal=0;arc=null};
 function enter(){
  wet=true;
  // Force a network sample even when movement was already active.
  changed()
 }
 function tryWater(dx,dz,dt){
  if(wet||inside()||!canEnter())return false;
  const x=m.x+dx,z=m.z+dz,air=player.air;
  if(m.z>1.6&&m.z<6.7&&m.y>=1.95&&Math.abs(x)>land.walkEdge(m.z)&&Math.abs(m.x)<=land.walkEdge(m.z)+.001){
    landward=true;enter();m.x=x;m.z=z;air.flying=true;air.v=0;air.y=m.y;return true
  }
  if(m.z<shore&&m.y<.65&&Math.abs(x)<5.51&&passage(x,z)&&land.surface(m.x,m.z)?.[1]==='sand'&&land.surface(x,z)?.[1]!=='sand'){
   landward=true;enter();lower(dx,dz);return true
  }
  if(Math.abs(m.x)>4.38&&m.z<=33.16&&z>=shore&&dz>0){
   // Sand meets the sea on each side of the pier. Kai's launch prompts
   // retain priority whenever a mission board or landing is active.
   if(!land.valid(m.x,Math.min(m.z,shore)))return false;
   m.x=Math.sign(m.x)*clamp(Math.abs(x),edge,65.4);m.z=z;
   enter();return true
  }
  // Only transfer an actual outward jump with feet above the handrail.
  if(!air.flying||air.y<3.075+land.lift517(m.z)||m.z<33.3||land.surface(x,z)||!land.valid(m.x,m.z,air.y))return false;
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
  if(arc)return;if(landward)return lower(dx,dz);
  const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.085));
  if(n>100||!Number.isFinite(n))return;
  dx/=n;dz/=n;
  for(let j=0;j<n;j++){
   const sign=Math.sign(m.x)||1;
   m.x=clamp(m.x+dx,-65.4,65.4);m.z=Math.min(far,m.z+dz);
   if(m.z<45.56)for(const side of [-1,1])for(const x of [1.17,3.5])slide(m,x*side,1+4*Math.round((m.z-1)/4),.45,dx,dz);
   if(m.z>43.9&&Math.abs(distance(m.x,m.z)-15.48)<.65)
    for(const [px,pz] of piles)slide(m,px,pz,.51,dx,dz);
   if(depth<1.7)
   for(const [a,b,c,d,r] of hulls){
    const vx=c-a,vz=d-b,t=clamp(((m.x-a)*vx+(m.z-b)*vz)/(vx*vx+vz*vz||1),0,1);
    slide(m,a+t*vx,b+t*vz,r,dx,dz)
   }
   if(depth<1.4)for(const l of lights())slide(m,l.x,l.z,1.15,dx,dz);
   if(m.z<shore){
    m.z=shore;
    if(dz<0&&!player.air.flying&&Math.abs(m.x)<=4.45&&passage(m.x,shore-.1)){landward=true;m.z=shore-.1;changed();return}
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
 return {dismount,vertical,swim,get depth(){return depth},get lower(){return landward},get wading(){return wet&&!arc&&!swim()},get level(){return landward?0:swim()?-depth:-bed()},tryWater,move,fly,clear,get wet(){return wet},get diving(){return !!arc}}
}
