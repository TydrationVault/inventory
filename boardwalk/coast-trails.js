// One bounded pair of buffers per beach. Riders, peers and visitors all
// deposit in world space, so old tracks and dust never turn with the ATV.
import * as T from './three.js?v=18a1fb25';
import {InstancedMesh,InstancedBufferAttribute} from './coast-instances.js';
import {terrain,onTrack62,coastRise689} from './terrain518.js';
import {courses,beside} from './courses518.js';
import {coastAtlas} from './coast-atlas.js';

const pools=new WeakMap(),limit=384,puffs=192,life=3.65;
const {abs,min,max,cos,sin}=Math;
function grooves(clock){
 const geo=new T.BufferGeometry(),n=limit*8;
 const pos=new T.BufferAttribute(new Float32Array(n*3),3);
 const wear=new T.BufferAttribute(new Float32Array(n*4),4);
 const idx=new Uint16Array(limit*12);
 for(let i=0;i<limit*2;i++){
  const k=i*4;
  idx.set([k,k+1,k+3,k,k+3,k+2],i*6)
 }
 geo.setIndex(new T.BufferAttribute(idx,1));geo.setAttribute('position',pos);geo.setAttribute('tread',wear);
 const m=new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
  uniforms:{clock,life:{value:life}},
  vertexShader:`attribute vec4 tread;uniform float clock,life;varying vec3 printUV;
   void main(){
    float age=max(0.,clock-tread.z);
    printUV=vec3(tread.xy,tread.w*(1.-smoothstep(.18*life,life,age)));
    gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`varying vec3 printUV;
   void main(){
    float s=abs(printUV.x),v=printUV.y*6.1;
    float line=abs(fract(v-.30*s+step(0.,printUV.x)*.24)-.5);
    float groove=1.-smoothstep(.125,.231+min(.16,fwidth(v)),line);
    float edge=1.-smoothstep(.71,1.,s);
    float dark=edge*(.41+.59*groove)*printUV.z;
    gl_FragColor=vec4(.151,.067,.024,dark);
   }`
 });
 m.forceSinglePass=true;
 const mesh=new T.Mesh(geo,m);mesh.name='ATV • fading chevron treads';mesh.renderOrder=2;
 mesh.frustumCulled=mesh.visible=false;
 let slot=0,count=0,expiry=-1;
 function mark(t,ax,ay,az,ac,as,bx,by,bz,bc,bs,v,d,power){
  const k=slot*8;
  for(let j=0;j<8;j++){
   const at=(j&2)!==0,edge=j%2?1:-1;
   const u=(j<4?-.445:.445)+edge*(.111+.026*power);
   const x=(at?bx:ax)+u*(at?bc:ac),z=(at?bz:az)-u*(at?bs:as);
   const y=terrain(x,z,at?by:ay)+.045;
   pos.setXYZ(k+j,x,y,z);
   wear.setXYZW(k+j,edge,at?v+d:v,t,power)
  }
  slot=(slot+1)%limit;count=min(limit,count+1);
  geo.setDrawRange(0,count*12);
  mesh.visible=true;pos.needsUpdate=wear.needsUpdate=true;expiry=t+life
 }
 return {mesh,mark,frame(t){if(t>expiry){mesh.visible=false;slot=count=0}}}
}

function roost(clock){
 const graphic=new T.PlaneGeometry(1,1);
 const drift=new InstancedBufferAttribute(new Float32Array(puffs*4),4);
 const lift=new InstancedBufferAttribute(new Float32Array(puffs*4),4);
 graphic.setAttribute('drift',drift);graphic.setAttribute('lift',lift);
 const atlas=coastAtlas().material,twilight={value:0};
 const ink=new T.ShaderMaterial({
  uniforms:{clock,twilight},transparent:true,depthWrite:false,
  vertexShader:`uniform float clock;
   attribute vec4 drift,lift;
   varying vec2 bulb;varying vec3 particle;
   void main(){
    float age=max(0.,clock-lift.w),u=min(age*lift.z,1.);
    vec3 p=instanceMatrix[3].xyz+drift.xyz*(age*(1.-u*.48));
    p.y-=.126*u*u;
    vec4 v=viewMatrix*vec4(p,1.);
    float radius=lift.y*(.29+1.19*u);
    v.xy+=position.xy*radius;
    bulb=2.*position.xy;
    particle=vec3(lift.x*(1.-u*u),drift.w,u);
    gl_Position=projectionMatrix*v;
   }`,
  fragmentShader:`uniform float twilight;
   varying vec2 bulb;varying vec3 particle;
   void main(){
    float d=dot(bulb,bulb);
    float fog=(1.-smoothstep(.02,1.,d))*particle.x;
    vec3 soil=mix(vec3(.384,.208,.094),vec3(.714,.457,.24),particle.z);
    vec3 color=mix(vec3(.903,.748,.521),soil,particle.y);
    gl_FragColor=vec4(color*mix(vec3(1.),vec3(.37,.47,.60),twilight),fog);
   }`
 });
 const mesh=new InstancedMesh(graphic,ink,puffs);
 mesh.name='ATV • rear tyre dust';mesh.frustumCulled=mesh.visible=false;mesh.renderOrder=3;
 let idx=0,count=0,expiry=-1,seed=4514;
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 function puff(t,x,y,z,dx,dz,power,dirt){
  const i=idx,q=mesh.instanceMatrix.array;
  q[i*16+12]=x;q[i*16+13]=y+.102;q[i*16+14]=z;
  drift.setXYZW(i,dx,.53+random()*.56+power*.87,dz,dirt?1:0);
  lift.setXYZW(i,(.23+random()*.31)*power,.39+.48*power+.32*random(),1.22+random()*.58,t);
  idx=(idx+1)%puffs;count=min(count+1,puffs);
  mesh.count=count;mesh.visible=true;expiry=t+.84;
  mesh.instanceMatrix.needsUpdate=lift.needsUpdate=drift.needsUpdate=true
 }
 return {mesh,puff,frame(t){
  if(t>expiry){mesh.visible=false;count=idx=0}
  else twilight.value=min(1,max(0,(atlas.emissiveIntensity-.19)/1.32))
 }}
}

export function tracks(scene,parent){
 const clock={value:0},prints=grooves(clock),cloud=roost(clock);
 parent.add(prints.mesh,cloud.mesh);
 pools.set(scene,{mark:prints.mark,puff:cloud.puff});
 return {
  frame(t){clock.value=t;prints.frame(t);cloud.frame(t)},
  dispose(){
   pools.delete(scene);
   for(const m of [prints.mesh,cloud.mesh]){m.removeFromParent();m.geometry.dispose();m.material.dispose();m.dispose?.()}
  }
 }
}
const path=courses.atv;
function onDirt(x,z){
 return x< -66&&z<59.65+coastRise689(x)&&(onTrack62(x,z)||beside(path.entry,x,z,2.73))
}

export function tireDust(base){
 let fx,contact=false,wasDirt=false,last=-1,v=0,speed=0;
 let ax,ay,az,ac,as;
 return (t,state)=>{
  if(!fx){
   for(let p=base.parent;p&&!fx;p=p.parent)fx=pools.get(p);
   if(!fx)return
  }
  if(!state||state.air||abs(state.speed)<.45){contact=false;return}
  const chassis=base.parent,p=chassis.position,angle=chassis.rotation.y;
  const s=sin(angle),c=cos(angle),rear=.635*cos(state.pitch||0);
  const x=p.x-s*rear,z=p.z-c*rear,y=state.y||0;
  if(!Number.isFinite(t+x+z+y+state.speed)){contact=false;return}
  const d=Math.hypot(x-ax,z-az),dt=t-last;
  // Never bridge a jump, an offscreen gap, a teleport or a respawn.
  if(contact&&d<.233&&dt<.21&&dt>=0)return;
  const dirt=state.dirt??onDirt(x,z);
  if(contact&&dt>0&&dt<.23&&d<2.15&&d>.042&&abs(y-ay)<1.31){
   const slip=state.slip||0,pace=abs(state.speed);
   const accel=max(0,(pace-speed)/dt,state.load*5||0);
   const push=min(1,.038*pace+.081*accel+.24*abs(slip)+.85*(state.compression||0));
   if(dirt&&wasDirt)fx.mark(t,ax,ay,az,ac,as,x,y,z,c,s,v,d,.28+.44*push);
   if(approachDust(push,pace)){
    const back=-state.speed*(.161+.143*push);
    for(let j=-1;j<=1;j+=2){
     const X=x+c*j*.445,Z=z-s*j*.445;
     const side=j*(.43+.22*push)-slip*.63;
     fx.puff(t,X,terrain(X,Z,y),Z,s*back+c*side,c*back-s*side,push,dirt)
    }
   }
   v=(v+d)%100
  }else v=0;
  contact=true;wasDirt=dirt;last=t;speed=abs(state.speed);
  ax=x;ay=y;az=z;ac=c;as=s
 }
}
function approachDust(push,pace){return push>.18||pace>1.6}
