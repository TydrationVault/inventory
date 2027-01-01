import {tikiFloor} from './tiki-layout140.js';
// Render-only contact for local players and observers. Network coordinates
// retain their established meaning: feet on the shallows, hips at sea level.
import * as T from './three.js?v=18a1fb25';
import {InstancedMesh} from './coast-instances.js';
import {MeshStandardMaterial} from './coast-pbr.js';
import {waveHeight,roomTime518} from './waves518.js';
import {waterline,swimDepth} from './shore-depth20.js';
import {sandRise} from './coast-tide.js';
import {stepsAt,flights,risers,promenadeY,pierY} from './promenade-layout.js';
import {surface} from './land.js';
import {onTrack62,circuit,width62,bermEdge,bridgeUV,bridgeJump,tables} from './terrain518.js';
import {approach,pitRadius,garage} from './garage-layout.js';
import {paths} from './hub-layout.js';
import {lookout689 as post689} from './rescue-layout689.js';
import {centerZ} from './dock.js?v=7f56554600';

const {max,min,abs,sin,cos,exp}=Math;
const unit=x=>min(1,max(0,x));
const ease=x=>(x=unit(x),x*x*(3-2*x));
const mix=(a,b,t)=>a+(b-a)*t;

// Physics uses a ramp for stairs and a plane below the dunes. For shoe
// contact sample the cedar tread tops and the indexed dunes instead.
// Resolve the original layer so walking under the pier stays on the sand.
// The esplanade has inset asphalt and beveled ramps at the five
// crossings. Use the same half-metre curb samples as esplanade.js.
const crossings707=[-49,-25,0,23,50.9];
const mats707=[[-2.694,-39.101,3.94,4.51],[.12,-33.785,1.78,4.2],[2.705,-33.142,1.327,5.18]];
function curb707(x,far){
 let d=far?abs(x+43)-.84:5;
 for(const X of crossings707)d=min(d,abs(x-X));
 return .006+.061*unit(d-1.56)
}
function street707(x,z){
 if(abs(x+43)<2.15&&z>=-28.148&&z<=-25.318)return .032;
 if(z< -28.54){
  if(abs(x+27.6)<5){
   if(abs(x+27.6)<1.41&&abs(z+30.26)<.655)return .034;
   for(const [u,v,w,h] of mats707)if(abs(x+27.6-u)<=w/2&&abs(z-v)<=h/2)return .038
  }
  return x>=-32.7&&x<=-12.3 ? .013 : 0
 }
 const d=abs(z+22)-4;
 if(d<-.097)return -.018;
 if(d<.157){
  const u=Math.floor(x*2)*.5;
  const y=mix(curb707(u,z< -22),curb707(u+.5,z< -22),2*(x-u));
  return d<-.075?y-.008*unit((-.075-d)/.022):mix(y,.003,unit((d+.075)/.232))
 }
 if(d<.5)for(const X of crossings707)if(abs(x-X)<1.37)return .018;
 return z< -22?.003:.001
}
function trackTop707(x,z){
 const [startX,startZ]=circuit[0];
 if(x>=startX-pitRadius-.4&&x<=approach[0][0]+pitRadius+.4&&z>=1&&z<=approach[0][1]){
  for(let i=1;i<approach.length;i++){
   const a=approach[i-1],b=approach[i],dx=b[0]-a[0],dz=b[1]-a[1];
   const t=unit(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz));
   const w=1.31+(pitRadius+.4-1.31)*ease(7*(i-1+t)/(approach.length-1));
   if(i===approach.length-1&&z>startZ)continue;
   if((x-a[0]-dx*t)**2+(z-a[1]-dz*t)**2<w*w)return .056
  }
 }
 if(abs(x-startX)<=width62&&z>=startZ-.16&&z<=startZ+.48)return .054;
 // The painted lip chevrons sit above the dirt on the jump approaches.
 if(x<bermEdge){
  for(const r of tables){
   const f=(x-r.x)*r.dx+(z-r.z)*r.dz;
   if(f<-.1||f>r.length+.06)continue;
   const side=abs((z-r.z)*r.dx-(x-r.x)*r.dz);
   if(side>1.81)continue;
   const k=side/.301,tip=f+.121*k;
   if(tip>=.68&&tip<=.931||tip>=1.86&&tip<=2.111||tip>=r.length-.871&&tip<=r.length-.62)return .059
  }
  if(onTrack62(x,z,-.33))return .019;
  // Narrow band where the track material feathers into the sand.
  if(onTrack62(x,z,.29))return .005
 }
 return -1/128
}
function shoeFloor707(x,z){
 if(this.room707)return this.room707(x,z,this.base707);
 // An open patch of dunes has no intersecting timber or traffic layers.
 if(this.ground>.033)return sandRise(x,z)-1/128;
 if(z<=-9.4&&this.base707===0)return street707(x,z);
 const f=surface(x,z,this.base707);
 // A deck too high to step onto is a wall beside the shoe, not a floor
 // under it. Otherwise standing against the tiki bar lifts the body 45 cm.
 if(!f||Math.abs(f[0]-this.base707)>.48||f[0]-this.base707>.34&&!this.stairs707)return this.ground;
 let y=f[0];
 if(x<garage.x+6&&(f[1]==='sand'||f[1]==='dirt')){
  if(y>2.72){
   const [u,v]=bridgeUV(x,z);
   if(abs(u)<=bridgeJump.start&&abs(v)<=4.21)return y-.008-this.base707
  }
  if(y<.01&&abs(x+124)<10&&abs(z-30)<10){
   const [u,v]=bridgeUV(x,z);
   if(abs(u)<6.1){
    const [along,across]=bridgeUV(x,60-z);
    const width=4.65+.59*ease(abs(along)/6);
    if(abs(across)>width-.31)return .005-this.base707
   }
  }
  const top=trackTop707(x,z);
  if(top>0)return y+top-this.base707
 }
 if(f[1]==='sand'&&abs(y)<.01){
  y=sandRise(x,z)-1/128;
  // At the outer lip the same sole can rest partly on a plank. Ease
  // over the last half sample spacing of the rubber contact patch.
  const edge=this.edge707;
  if(edge){
   const d=max(edge[0]-x,x-edge[1],edge[2]-z,z-edge[3]);
   if(d<.052)y=max(y,.0105-.0183*ease((d-.032)/.020))
  }
 }
 if(f[1]==='wood'){
  if(y===pierY&&abs(z-centerZ)<3.6&&abs(x)<3.6){
   const r=Math.hypot(x,z-centerZ);
   if(r<3.55)y+=r<.68?.032:r>=2.92?.020:.011
  }
  const bar=tikiFloor(x,z,this.base707,true);
  if(bar!=null)return bar-this.base707;
  const st=stepsAt(x,z)||stepsAt(x-Math.sign(x)*.003,z);
  if(st){
   const i=max(0,min(st.risers-1,Math.floor((abs(x)-st.from-.003)*st.risers/(st.to-st.from))));
   y=pierY*(1-(i+.5)/st.risers)+.007
  }else if(post689.onSteps(x,z)){
   y=(Math.min(15,Math.floor((post689.foot-z)*16/(post689.foot-post689.z)))+.5)*2.65/16
  }else if(z>=-1&&z<1.2){
   for(const [l,r,a,b] of flights)if(x>=l&&x<=r&&z>=a&&z<b){
    y=promenadeY*(1-(Math.floor((z-a)*risers/(b-a))+.5)/risers)+.0025;break
   }
  }
 }
 return y-this.base707
}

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
 function pose(a,dt,mode,landed,arc,inside,floor,dist,deck=null,room=null){
  const p=a.position,data=a.model.group.userData;
  const s=a.tide14??={weight:0,lastWeight:0,drive:0,contact:false,ground:0,trail:0,entry:1,ready:false};
  data.tide14=s;
  const airborne=a.air.flying||arc,climbing=data.climbProgress;
  const near=!airborne&&(mode==='swim'||mode==='wade')&&(!!deck||!inside&&p.z>=waterline);
  const contact=near&&!climbing;
  const continuous=s.ready&&dist<1.2;
  const entering=contact&&!s.contact&&continuous;
  const impact=entering&&(landed||s.falling);
  // Keep the terrain datum throughout compression, flight and touchdown.
  // The jump solver already supplies the ballistic height in the pivot.
  const walking=!inside&&!arc&&mode==='idle'&&!floor[2];
  const island=!!data.avatar70;
  s.ground=walking&&(island||!airborne)&&floor[1]==='sand'&&abs(floor[0])<.01?sandRise(p.x,p.z):0;
  // Stepping between props of slightly different height moves the capsule
  // at once. Only the drawn body eases over the difference.
  const prop=!!floor[2],hop=floor[0]-s.base707;
  if(!island||airborne||arc||inside||mode!=='idle'||dist>.4||!s.ready)s.rise14=s.fall14=0;
  else if((prop||s.prop14)&&!s.falling&&abs(hop)>.004&&abs(hop)<.14)s.rise14=(s.rise14||0)-hop;
  if(s.rise14){
   const c=(s.fall14||0)+17*s.rise14,k=exp(-17*dt);
   s.rise14=(s.rise14+c*dt)*k;s.fall14=(s.fall14-17*c*dt)*k;
   if(abs(s.rise14)<.0004)s.rise14=s.fall14=0
  }
  s.prop14=prop;
  s.base707=floor[0];s.edge707=null;
  s.dune707=s.ground>.0001;
  if(island&&walking&&s.ground<=.033&&floor[0]<.04&&p.z>0&&p.x>garage.x){
   for(const r of paths){
    const d=max(r[0]-p.x,p.x-r[1],r[2]-p.z,p.z-r[3]);
    if(abs(d)<.83){s.edge707=r;break}
   }
  }
  // How far onto a staircase the body is, so the knees settle into the
  // climb over the first tread and straighten again past the last one.
  s.tread14=0;s.dip14=.095;
  const X=abs(p.x);
  if(X<10.1&&X>2.11){
   const d=min(abs(p.z-17.56),abs(p.z-34.96));
   if(d<2.2)s.tread14=ease(10.1-X)*ease((X-2.11)/.99)*ease((2.2-d)/.7)
  }
  if(p.z>-1.7&&p.z<1.9){
   for(const [l,r] of flights)if(p.x>l-.3&&p.x<r+.3){s.tread14=ease((p.z+1.7)/.7)*ease((1.9-p.z)/.7);s.dip14=.05;break}
  }else if(abs(p.x-post689.x)<.78&&p.z>post689.z-.7&&p.z<post689.foot+.8){
   s.tread14=ease((p.z-post689.z+.7)/.7)*ease((post689.foot+.8-p.z)/.8);s.dip14=.08
  }
  s.stairs707=s.tread14>0;
  const grade=floor[1]==='street'||floor[1]==='sand'||floor[1]==='dirt'||floor[1]==='wood'&&
    (p.z<16||floor[0]!==pierY||s.stairs707||abs(p.z-centerZ)<4.4&&abs(p.x)<4.4);
  s.room707=island&&mode==='idle'&&room?.nearTreads707?.(p.x,p.z)?room.tread707:null;
  s.sole707=island&&(walking&&grade||s.room707)?shoeFloor707:null;
  // Outline the painted finish and the high edges of the ATV chevrons.
  // Elsewhere the coarse footprint is enough for the continuous road.
  s.marker707=false;
  if(p.x<bermEdge&&walking&&island){
   s.marker707=abs(p.x-circuit[0][0])<width62+1&&abs(p.z-circuit[0][1])<1.35;
   for(const r of tables)if(abs(p.x-r.x)<r.length+1&&abs(p.z-r.z)<r.length+1){
    s.marker707=true;break
   }
  }
  s.grade707=0;
  if(s.dune707){
   const x=p.x,z=p.z;
   s.grade707=ease(s.ground/.041)*Math.hypot(sandRise(x+.8,z)-sandRise(x-.8,z),sandRise(x,z+.8)-sandRise(x,z-.8))/1.6
  }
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
  s.weight=climbing?(deck?s.lastWeight*(1-ease(climbing/.47)):0):want*ease(s.entry);
  if(!climbing)s.lastWeight=s.weight;
  const drive=max(unit(a.speed*.54),ease(depth/.28));
  if(!climbing)s.drive=mix(s.drive,drive,continuous?1-exp(-dt*6):1);
  const wave=deck?.015*sin(a.face+p.x+roomTime518()*1.64):waveHeight(p.x,p.z,roomTime518()%86400);
  s.wave=wave*(1-ease(depth/.42))-.21*sin(Math.PI*s.entry);
  const eye=swimming?p.y+mix(.68,.16,ease((depth-.03)/.43)):
   climbing?p.y+(deck?mix(1.23,.68,s.weight):mix(1.68,1.23,ease(p.y+1))):mix(p.y+1.23,.68,s.weight);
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
 return {pose,step,splash52:(x,z)=>burst(x,z,waveHeight(x,z,roomTime518()%86400),24,1.85)}
}
