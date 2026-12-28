// Render-only contact for local players and observers. Network coordinates
// retain their established meaning: feet on the shallows, hips at sea level.
import * as T from './three.js?v=18a1fb25';
import {InstancedMesh} from './coast-instances.js';
import {MeshStandardMaterial} from './coast-pbr.js';
import {waveHeight,roomTime518} from './waves518.js';
import {waterline,swimDepth} from './shore-depth20.js';
import {sandRise} from './coast-tide.js';

const {max,min,abs,sin,cos,exp}=Math;
const unit=x=>min(1,max(0,x));
const ease=x=>(x=unit(x),x*x*(3-2*x));
const mix=(a,b,t)=>a+(b-a)*t;

function spray(scene,signal){
 // A fixed ring shared by everybody. Skip uploading the instance buffer
 // and drawing entirely when the last drop has fallen back into the sea.
 const pool=Array.from({length:64},()=>({life:0}));
 const c=document.createElement('canvas');c.width=c.height=16;
 const ctx=c.getContext('2d'),g=ctx.createLinearGradient(0,0,0,16);
 g.addColorStop(0,'#ffffff');g.addColorStop(.69,'#b0e7fa');g.addColorStop(1,'#f8ffff');
 ctx.fillStyle=g;ctx.fillRect(0,0,16,16);
 const texture=new T.CanvasTexture(c);
 const mat=new MeshStandardMaterial({map:texture,bumpMap:texture,bumpScale:.015,
  roughnessMap:texture,roughness:.18,emissive:0x366f81,transparent:true,opacity:.86,depthWrite:false});
 const mesh=new InstancedMesh(new T.SphereGeometry(1,6,4),mat,pool.length);
 mesh.name='Foam droplets';mesh.visible=mesh.castShadow=mesh.frustumCulled=false;
 mesh.receiveShadow=true;mesh.count=0;scene.add(mesh);
 const stamp=new T.Group();
 let next=0,live=false;
 signal.addEventListener('abort',()=>{
  scene.remove(mesh);mesh.dispose();mesh.geometry.dispose();texture.dispose();mat.dispose()
 },{once:true});
 function burst(x,z,level,n,power){
  live=true;
  for(let i=0;i<n;i++){
   const q=pool[next++%pool.length],angle=i*(Math.PI*2/n)+next*2.4;
   const rad=.08+.21*Math.random(),speed=power*(.46+Math.random());
   q.x=x+rad*sin(angle);q.z=z+rad*cos(angle);q.y=level+.06;
   q.vx=speed*sin(angle);q.vz=speed*cos(angle);q.vy=power*(1.35+Math.random());
   q.life=q.vy/6.2+.06;q.size=(.018+.027*Math.random())*min(1.4,power+.33)
  }
 }
 function step(dt){
  if(!live)return;
  let n=0;
  for(const q of pool){
   if(q.life<=0||(q.life-=dt)<=0)continue;
   q.vy-=12.4*dt;q.x+=q.vx*dt;q.z+=q.vz*dt;q.y+=q.vy*dt;
   const r=q.size*min(1,q.life*8);
   stamp.position.set(q.x,q.y,q.z);
   stamp.scale.set(r,r*(1+.32*abs(q.vy)),r);stamp.rotation.set(.24*q.vz,0,-.24*q.vx);
   stamp.updateMatrix();mesh.setMatrixAt(n++,stamp.matrix)
  }
  mesh.count=n;mesh.visible=live=n>0;
  if(n)mesh.instanceMatrix.needsUpdate=true
 }
 return {burst,step}
}

export function shoreMotion(scene,signal){
 const {burst,step}=spray(scene,signal);
 function pose(a,dt,mode,landed,arc,inside,floor,dist,deck=null){
  const p=a.position,data=a.model.group.userData;
  const s=a.tide14??={weight:0,lastWeight:0,drive:0,contact:false,ground:0,trail:0,entry:1,ready:false};
  data.tide14=s;
  const airborne=a.air.flying||arc,climbing=data.climbProgress;
  const near=!airborne&&(mode==='swim'||mode==='wade')&&(!!deck||!inside&&p.z>=waterline);
  const contact=near&&!climbing;
  const continuous=s.ready&&dist<1.2;
  const entering=contact&&!s.contact&&continuous;
  const impact=entering&&(landed||s.falling);
  s.ground=!inside&&!airborne&&mode==='idle'&&floor[1]==='sand'&&abs(floor[0])<.01?sandRise(p.x,p.z):0;
  s.active=near;
  s.ready=true;s.falling=airborne;s.contact=contact;
  if(!near){
   s.entry=1;s.eye=NaN;s.trail=s.wave=s.bed=s.weight=s.drive=0;
   return
  }
  const level=deck?.waterY||0,swimming=mode==='swim',depth=swimming?max(0,level-p.y):0;
  // A wading pivot is on the sloping seabed. Compensate *before*
  // switching to the server's water-level pivot at 92 cm.
  s.bed=!swimming&&!climbing?max(0,-p.y):0;
  const want=swimming?(deck?ease((deck.oy-p.y)/.21):1):ease((s.bed-.57)/(swimDepth-.57));
  if(impact)s.entry=0;
  if(!continuous)s.entry=1;
  s.entry=min(1,s.entry+dt/.34);
  s.weight=climbing?s.lastWeight*(1-ease(climbing/.47)):want*ease(s.entry);
  if(!climbing)s.lastWeight=s.weight;
  const drive=max(unit(a.speed*.54),ease(depth/.28));
  if(!climbing)s.drive=mix(s.drive,drive,continuous?1-exp(-dt*10):1);
  const wave=deck?.015*sin(a.face+p.x+roomTime518()*1.64):waveHeight(p.x,p.z,roomTime518()%86400);
  s.wave=wave*(1-ease(depth/.42))-.21*sin(Math.PI*s.entry);
  const eye=swimming?p.y+mix(.68,.16,ease((depth-.03)/.43)):
   climbing?p.y+mix(1.23,.68,s.weight):mix(p.y+1.23,.68,s.weight);
  // A larger breaker should lift the camera with the swimmer, without
  // shaking the view on every small ripple or during a dive.
  const view=eye+(deck?0:max(0,s.wave-.08)*s.weight*.82);
  s.eye=continuous&&Number.isFinite(s.eye)?mix(s.eye,view,1-exp(-dt*12)):view;
  if(!contact||depth>.28||!continuous)return;
  if(entering){
   if(deck)deck.wake(p.x-deck.ox,p.z-deck.oz);
   burst(p.x,p.z,level+wave,impact?24:10,impact?1.85:.96);s.trail=0
  }else if((s.trail+=dist)>(swimming?1.18:.8)){
   s.trail=0;s.bank=-(s.bank||1);
   const side=s.bank*(swimming?.46:.14),front=swimming?.29:.12;
   burst(p.x+side*cos(a.face)+front*sin(a.face),p.z+side*sin(a.face)-front*cos(a.face),level+wave,swimming?5:4,.52)
  }
 }
 return {pose,step}
}
