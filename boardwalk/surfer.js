import {styleVisitor} from './visitor-closet24.js';
import {staff32} from './staff32.js';
import {bindHead24} from './nameplates24.js';
import {shoreDepth} from './shore-depth20.js';
import {boardWater25} from './board-water25.js';
import {roomTime518,waterHeight} from './waves518.js';
import {signTexture} from './sign-resolution.js';
import {markerLayer,markerScale,faceMarker} from './guide-markers18.js';
import {actionProgress,rescueFloat} from './coast-dive.js';
import {weather,coastInk} from './coast-finish.js';
import {MeshStandardMaterial} from './coast-pbr.js';
import * as T from './three.js?v=18a1fb25';
import {batch} from './tackle.js?v=2612271115';
import {person,dispose} from './person.js?v=18cdd21ccb';

const {PI,sin,cos}=Math,TAU=PI*2;
const sun=0xffc84d,white=0xfff7dd,coral=0xfa573a,teal=0x05989a,ink=0x07364b;
function group(parent,name,x=0,y=0,z=0){
 const obj=new T.Group();obj.name=name;obj.position.set(x,y,z);parent.add(obj);return obj
}

// Cambered deck, turned-up nose, pinstripes, tail grip and three fins.
// Build it once per rider and move the same board from the rack to the sea.
function board(parent,rental=false){
 const obj=group(parent,'Reef board'),b=batch();
 const widths=[.108,.179,.214,.238,.255,.271,.28,.289,.294,.299,.302,.304,.305,.305,.304,.301,.294,.283,.268,.247,.221,.186,.143,.089,.003];
 const ribs=[-1,-.88,-.82,-.58,-.52,-.075,.075,.52,.58,.82,.88,1];
 const pattern=rental?[0x00aeb4,white,ink,white,coral,sun,coral,white,ink,white,0x00aeb4]:
  [coral,white,teal,white,teal,sun,teal,white,teal,white,coral];
 const lift=t=>.032*Math.pow(1-t,5)+.115*Math.pow(t,7);
 function p(i,a,face){
  const t=i/24;
  return [widths[i]*a,lift(t)+face*(.047-.027*a*a),2.35*t-1.12]
 }
 for(let i=0;i<24;i++){
  for(let j=0;j+1<ribs.length;j++){
   const a=ribs[j],d=ribs[j+1];
   for(const f of [1,-1]){
    const pad=f>0&&i>0&&i<=4&&Math.abs(a+d)<1.08;
    b.panel(p(i,a,f),p(i,d,f),p(i+1,d,f),p(i+1,a,f),pad?ink:pattern[j])
   }
  }
  for(const a of [-1,1])b.panel(p(i,a,1),p(i+1,a,1),p(i+1,a,-1),p(i,a,-1),white)
 }
 for(const i of [0,24])for(let j=1;j<ribs.length;j++){
  const a=ribs[j-1],d=ribs[j];
  b.panel(p(i,a,1),p(i,d,1),p(i,d,-1),p(i,a,-1),coral)
 }
 for(const x of [-.124,0,.124]){
  const z=x?-.77:-.917;
  b.tri([x,-.021,z+.122],[x,-.021,z-.067],[x,-.148,z-.13],ink)
 }
 // Sunset crest on the nose, visible upright and in the water.
 b.tube(0,.054,.708,0,.073,.708,.112,.112,sun,22);
 for(let i=0;i<3;i++)b.box(0,.075,.645+.024*i,.206+.016*i,.005,.012,i===2?white:coral);
 weather(b.mesh(obj),'paint');return obj
}
// A single, bounded mesh per rental. Each footprint stays at its world
// position as the rider turns. Only spray is camera-facing. The foam
// patches follow the same moving surface and lighting as the break.
function boardWake652(base){
 const n=176,pool=Array.from({length:n},()=>({life:0})),geometry=new T.BufferGeometry();
 const xyz=new T.BufferAttribute(new Float32Array(n*12),3),style=new T.BufferAttribute(new Float32Array(n*12),3);
 xyz.setUsage(35048);style.setUsage(35048); // DYNAMIC_DRAW
 const uv=new Float32Array(n*8),indices=new Uint16Array(n*6);
 for(let i=0;i<n;i++){
  const k=i*4;
  uv.set([-1,-1,1,-1,1,1,-1,1],i*8);
  indices.set([k,k+1,k+2,k,k+2,k+3],i*6)
 }
 geometry.setAttribute('position',xyz);geometry.setAttribute('details',style);
 geometry.setAttribute('uv',new T.BufferAttribute(uv,2));
 geometry.setIndex(new T.BufferAttribute(indices,1));
 // Borrow the ocean's existing mipmapped texture. No additional texture
 // or detached scene nodes remain when the board is returned.
 let root=base;
 while(root.parent)root=root.parent;
 const sea=root.children.find(c=>c.material?.uniforms?.foam65)?.material.uniforms;
 const mat=new T.ShaderMaterial({
  uniforms:{lace:sea?.foam65||{value:null},night:sea?.night518||{value:0},dusk:sea?.twilight518||{value:0}},
  side:T.DoubleSide,transparent:true,depthWrite:false,
  vertexShader:`
   attribute vec3 details;
   varying vec2 p; varying vec3 info;
   void main(){
    p=uv;info=details;
    vec4 eye=viewMatrix*vec4(position,1.);
    eye.xy+=uv*details.y;
    gl_Position=projectionMatrix*eye;
   }`,
  fragmentShader:`
   varying vec2 p; varying vec3 info;
   uniform sampler2D lace; uniform float night,dusk;
   void main(){
    float ring=dot(p,p);
    float edge=1.-smoothstep(.02,1.,ring);
    vec3 grain=texture2D(lace,p*.127+vec2(info.z,info.z*.43)).rgb;
    float froth=.11+.54*grain.b+.55*grain.r+.58*grain.g;
    float strength=info.y>0.?.86:clamp(froth,0.,1.);
    vec3 tint=mix(mix(vec3(.88,.987,1.),vec3(.96,.84,.75),dusk),vec3(.39,.61,.75),night);
    gl_FragColor=vec4(tint,edge*strength*info.x);
   }`
 });
 mat.forceSinglePass=true;
 const mesh=new T.Mesh(geometry,mat);mesh.name='Surf foam and spray';
 mesh.frustumCulled=false;mesh.renderOrder=1;mesh.visible=false;base.add(mesh);
 let last=-1,px=0,pz=0,heading=0,travel=0,index=0,expire=0;
 const rand=Math.random;
 function emit(t,x,z,dx,dz,power,side,drop){
  const a=pool[index];index=(index+1)%n;
  a.time=t;a.seed=rand()*6;a.x=x;a.z=z;a.drop=drop;
  a.radius=drop?.017+.033*rand():.106+.115*power+.066*rand();
  a.v=drop?1.12+side*(.75+1.36*rand()):0;
  a.life=drop?2*a.v/10.4:.38+.27*power+.17*rand();
  a.alpha=drop?.55+.41*rand():power*(.76+.24*rand());
  const drift=drop?.51+side*(.76+1.56*rand()):.08+.34*rand()+.48*side;
  a.vx=dx*drift;a.vz=dz*drift;
  expire=Math.max(expire,t+a.life)
 }
 return (t,speed,motion,held)=>{
  const pivot=base.parent;
  if(!pivot)return;
  const {x,z}=pivot.position,yaw=pivot.rotation.y,dt=t-last;
  let distance=Math.hypot(x-px,z-pz);
  const active=speed>.28&&!held&&!motion?.air&&motion?.mode!==2;
  if(last<0||dt<0||dt>.3||distance>3.4){
   for(const a of pool)a.life=0;
   travel=expire=distance=0;px=x;pz=z;heading=yaw
  }
  if(active){
   const riding=motion?.mode===1,pace=Math.min(1,speed/7.2);
   const lean=riding?Math.max(-1,Math.min(1,(motion.lean||0)*1.63)):0;
   const stride=riding?Math.max(.145,speed/56):.225,turn=Math.atan2(sin(yaw-heading),cos(yaw-heading));
   const dir=motion?.speed<0?-1:1;
   // Emit by distance, interpolating the previous pose across slow frames.
   // Positive steering loads the right rail. Local +X is the outside rail.
   for(let d=stride-travel;d<=distance;d+=stride){
    const u=d/distance,angle=heading+turn*u,c=cos(angle),s=sin(angle);
    for(let sign=-1;sign<=1;sign+=2){
     const edge=Math.max(0,sign*lean),width=(.301+.046*rand())*sign;
     const tail=dir*(.12+.39*rand());
     const ax=px+(x-px)*u+c*width-s*tail,az=pz+(z-pz)*u-s*width-c*tail;
     const power=riding?pace*(motion?.gliding ? .46+.41*edge:.60+.32*edge):pace*.36;
     const birth=t-dt*(1-u);
     emit(birth,ax,az,c*sign,-s*sign,power,edge,false);
     if(edge>.09&&pace>.4){
      const count=Math.floor(edge*pace*3.3+rand());
      for(let j=0;j<count;j++)emit(birth,ax,az,c*sign,-s*sign,power,edge,true)
     }
    }
   }
   travel=(travel+distance)%stride
  }else travel=0;
  px=x;pz=z;heading=yaw;last=t;
  if(t>=expire){mesh.visible=false;return}
  const clock=roomTime518()%86400;
  let count=0;
  for(const a of pool){
   const age=t-a.time;
   if(!a.life||age>=a.life)continue;
   const u=age/a.life,r=a.radius*(a.drop?1-.55*u:1+1.38*u);
   const cx=a.x+age*a.vx,cz=a.z+age*a.vz,level=waterHeight(cx,cz,clock);
   const y=level+.023+(a.drop?age*(a.v-5.2*age):0);
   const sx=a.drop?0:waterHeight(cx+r,cz,clock)-level;
   const sz=a.drop?0:waterHeight(cx,cz+r,clock)-level;
   const alpha=a.alpha*(1-u*u)*(1-.64*u);
   for(let k=0;k<4;k++){
    const i=count*4+k,dx=uv[2*i],dz=uv[2*i+1];
    xyz.setXYZ(i,a.drop?cx:cx+r*dx,y+sx*dx+sz*dz,a.drop?cz:cz+r*dz);
    style.setXYZ(i,alpha,a.drop?r:0,a.seed)
   }
   count++
  }
  mesh.visible=count>0;
  geometry.setDrawRange(0,count*6);
  if(count){
   xyz.clearUpdateRanges();style.clearUpdateRanges();
   xyz.addUpdateRange(0,count*12);style.addUpdateRange(0,count*12);
   xyz.needsUpdate=style.needsUpdate=true
  }
 }
}

// A separate rental board leaves Kai’s mission rack and its quest state alone.
const curve=x=>(x=Math.max(0,Math.min(1,x)),x*x*(3-2*x));
function transferDeck(deck,actor,motion,palm61,rail61,held61,lesson=false){
 const h=motion.hand61;
 const slide=curve((h-.31)/.34),lift=curve((h-.63)/.335);
 // Keep the deck flat on the surface beside the wading legs
 // until the near rail has cleared both feet.
 const depth=motion.deepExit?.92:Math.min(.52,shoreDepth(motion.z));
 if(actor?.model?.grip)actor.pivot.worldToLocal(actor.model.grip(palm61));
 else palm61.set(-.31,.85,.08);
 const heldWidth=lesson?Math.min(.96,.812*(actor.model?.group.scale.x||1)):.87;
 const width=lesson?1:1.1;
 deck.scale.set(width+(heldWidth-width)*lift,1,lesson?1:1.08);
 deck.quaternion.identity().slerp(held61,lift);
 rail61.set(-.204*deck.scale.x,.035,.055).applyQuaternion(held61);
 deck.position.set(-.48*slide,(lesson?.064:.056)+slide*(depth+.018),.06*slide);
 if(motion.deepExit){
  deck.position.x-=lift*.65;deck.position.y-=lift*.21;
  deck.scale.setScalar(1-lift);deck.quaternion.identity()
 }else{
  deck.position.lerp(palm61.sub(rail61),lift);
  deck.position.x-=.112*Math.sin(Math.PI*lift)
 }
}
export function rentalBoard173(parent,display=false){
 const base=group(parent,'Sunbreak surfboard');
 const deck=board(base,true);deck.scale.set(1.1,1,1.08);
 if(display)return base;
 const wake=boardWake652(base);
 deck.position.y=.056;
 const palm61=new T.Vector3(),rail61=new T.Vector3(),held61=deck.quaternion.clone().setFromEuler(deck.rotation.clone().set(-.073,0,PI/2-.165));
 return {base,board:true,boat:true,animate(t,speed,passenger,motion,actor){
  const h=motion?.hand61||0,stow=motion?.stow||0;
  deck.visible=stow<1;
  if(stow){
   // Fold into inventory while the rider is already upright.
   transferDeck(deck,actor,motion,palm61,rail61,held61);
   const f=1-curve(stow);deck.scale.multiplyScalar(f);deck.position.x*=f;return
  }
  if(h||base.userData.held61){
   base.userData.held61=h;
   transferDeck(deck,actor,motion,palm61,rail61,held61)
  }
  wake(t,speed,motion,h)
 }}
}
function medallion(parent){
 const obj=group(parent,'Lost compass'),b=batch();
 b.tube(0,0,-.038,0,0,.035,.221,.221,0xbb6120,32);
 b.tube(0,0,.035,0,0,.062,.217,.211,sun,32);
 b.tube(0,0,.062,0,0,.065,.181,.181,ink,32);
 for(let i=0;i<16;i++){
  const a=TAU*i/16;
  b.tube(.165*sin(a),.165*cos(a),.068,.143*sin(a),.143*cos(a),.068,i%4?.006:.012,.004,white,6);
  const ring=a=>[.046*cos(a),.249+.046*sin(a),0];
  b.tube(...ring(a),...ring(a+TAU/16),.011,.011,sun,6)
 }
 for(const g of [-1,1]){
  b.tri([-.045,.02,.07],[.045,-.02,.07],[g*.066,g*.14,.07],g>0?coral:white);
  b.tri([.019,.04,.069],[-.019,-.04,.069],[g*.12,-g*.057,.069],teal)
 }
 b.tube(0,0,.07,0,0,.085,.024,.024,sun);
 weather(b.mesh(obj),'metal');return obj
}
function waypoint(parent){
 const obj=group(parent,'Surf objective'),b=batch();
 for(const s of [-1,1]){
  // One inset chevron. Keep the border readable at a distance and
  // put the face on both sides for a player turning back to shore.
  const face=(z,w,h,d,c)=>b.panel([0,-d,z],[s*w,w-d,z],[s*w,w-d+h,z],[0,h-d,z],c);
  face(0,.299,.203,.196,ink);
  for(const g of [-1,1])face(g*.014,.254,.096,.142,sun)
 }
 weather(b.mesh(obj),'glow');return markerLayer(obj)
}
function ring(parent,radius){
 const obj=group(parent,'Surf marker'),b=batch();
 const p=(i,r)=>[cos(TAU*i/40)*r,0,sin(TAU*i/40)*r];
 for(let i=0;i<40;i++)if(i%5!==4)b.panel(p(i,radius),p(i+1,radius),p(i+1,radius-.066),p(i,radius-.066),i%5===0?white:sun);
 weather(b.mesh(obj),'glow');return markerLayer(obj,810)
}
function trail(parent){
 const obj=group(parent,'Wake'),b=batch();
 // Broken curls of foam on either side of the active swimmer.
 for(const g of [-1,1])for(let i=0;i<14;i++){
  const x=(.295+.028*i+.045*cos(i*17))*g,z=.46-.128*i;
  const w=.026+.015*sin(i*9),d=.075+.038*cos(i*11);
  b.panel([x-w,0,z],[x,0,z+d],[x+w,0,z],[x+.026*g,0,z-d],i%3?0xc7ffff:0xfbfff2)
 }
 const foam=b.mesh(obj);weather(foam,'glow');
 foam.material.transparent=true;foam.material.depthWrite=false;
 return obj
}

// Numbered rescue beacons. A moving amber ring marks the current mooring.
// Remove completed moorings immediately. Free swimming uses the open sea.
function rescueBeacon(parent,p,i,cam){
 const obj=group(parent,'Rescue buoy '+(i+1),p.x,0,p.z);
 rescueFloat(obj,i);
 const tower=batch();tower.tube(0,-.155,0,0,.155,0,.16,.16,0xffffff,16);
 const lens=tower.mesh(obj);weather(lens,'glow');
 lens.position.y=1.185;
 const glow=new T.Mesh(new T.SphereGeometry(.159,12,8),new MeshStandardMaterial({color:sun,emissive:sun,emissiveIntensity:.4,transparent:true,opacity:.3,depthWrite:false}));
 glow.position.y=1.185;obj.add(glow);
 const c=document.createElement('canvas');c.width=c.height=256;
 c.getContext('2d').scale(2,2);
 const ink2=signTexture(new T.CanvasTexture(c));ink2.colorSpace=T.SRGBColorSpace;
 const badge=new T.Mesh(new T.PlaneGeometry(1,1),coastInk(ink2,{transparent:true,depthWrite:false,side:T.DoubleSide}));
 markerLayer(badge,815);
 badge.position.y=1.91;badge.scale.set(.92,.92,1);obj.add(badge);
 const circle=ring(parent,1.98);
 circle.position.set(p.x,.032,p.z);
 let mode;
 function label(status){
  const g=c.getContext('2d');g.clearRect(0,0,128,128);
  g.beginPath();g.arc(64,64,57,0,TAU);
  g.fillStyle='#09354b';g.fill();g.lineWidth=8;
  g.strokeStyle=g.fillStyle=status==='now'?'#ffcf5d':'#e4f6fc';g.stroke();
  g.font='900 84px Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';
  g.fillText(String(i+1),64,69);
  ink2.needsUpdate=true;
  lens.material.color.setHex(status==='now'?0xffca38:0x3b5666);
  glow.material.color.copy(lens.material.color);
  glow.visible=status!=='off'
 }
 const tick=(time,progress,guide)=>{
  obj.visible=progress>=0&&progress<=i;circle.visible=guide&&progress===i;
  badge.visible=guide;
  if(!obj.visible)return;
  const status=progress===i?'now':'off';
  if(mode!==status){label(status);mode=status}
  const size=markerScale(cam,obj.position,1,status==='now'?23:16,44);
  badge.position.y=1.58+size*.52;badge.scale.set(size,size,1);
  const bob=time*2.44+i*1.93;
  obj.position.y=.03+waterHeight(p.x,p.z,roomTime518()%86400);circle.position.y=obj.position.y+.017;obj.rotation.z=.048*sin(bob*.76);obj.rotation.x=.044*cos(bob*.91);
  badge.quaternion.copy(obj.quaternion).invert().multiply(cam.quaternion);
  const turn=progress===i?actionProgress('light'+(i+1),'lamp'+(i+1)):0;
  glow.material.opacity=.55+.33*sin(time*4);
  lens.material.emissiveIntensity=status==='now'?.54+.96*turn:.022;
  glow.scale.setScalar(1+.47*turn);
  circle.rotation.y=-time*.6;circle.scale.setScalar(1+.1*sin(time*3))
 }
 tick.object=obj;return tick
}

// One short world-space spray per entry, never tied to the swimmer's head.
function spray(parent,p,time,high){
 const g=group(parent,'Sea splash',p.x,.031,p.z);
 const foam=batch();
 const arc=(i,r)=>[r*cos(i*TAU/44),0,r*sin(i*TAU/44)];
 for(let i=0;i<44;i++)if(i%7!==3)foam.panel(arc(i,.9),arc(i+1,.9),arc(i+1,1),arc(i,1),i%2?0xe9ffff:0xcbffff);
 const rim=foam.mesh(g);weather(rim,'glow');rim.material.transparent=true;rim.material.depthWrite=false;
 const geo=new T.BufferGeometry(),xyz=new T.BufferAttribute(new Float32Array(32*12*3),3);
 geo.setAttribute('position',xyz);
 const normal=new Float32Array(xyz.count*3);
 for(let i=0;i<xyz.count;i++)normal[3*i+1]=1;
 geo.setAttribute('normal',new T.BufferAttribute(normal,3));
 const drops=new T.Mesh(geo,new MeshStandardMaterial({color:0xeaffff,emissive:0x3a6c80,side:T.DoubleSide,transparent:true,depthWrite:false}));
 drops.frustumCulled=false;g.add(drops);
 return {g,update(t){
  const age=t-time,duration=high?.91:.54,u=Math.min(1,age/duration);
  rim.scale.setScalar(.18+(high?1.35:.78)*(1-(1-u)**2));rim.material.opacity=.84*(1-u);
  drops.material.opacity=Math.min(1,(1-u)*2);
  for(let i=0;i<32;i++){
   const a=i*2.4,r=.24+(.56+i%5*.26)*u;
   const y=(high?1:.37)*(2.7+i%7*.46)*u*(1-u)-.33*u;
   const x=r*cos(a),z=r*sin(a),w=.028*(1-.38*u),h=w*1.72;
   let k=i*12;
   for(let j=0;j<2;j++){
    const dx=j?w:0,dz=j?0:w;
    xyz.setXYZ(k++,x,y+h,z);xyz.setXYZ(k++,x+dx,y,z+dz);xyz.setXYZ(k++,x,y-h,z);
    xyz.setXYZ(k++,x,y+h,z);xyz.setXYZ(k++,x-dx,y,z-dz);xyz.setXYZ(k++,x,y-h,z)
   }
  }
  xyz.needsUpdate=true;
  if(u>=1){dispose(g);return false}
  return true
 }}
}

export function surfer({scene,signal,refresh,player,m,npc,rack,launch,compass,lights=[],cam,guideKey}){
 const stageRoot=group(scene,'Surf quest');
 const kai=group(stageRoot,'Kai',npc.x,0,npc.z);
 let showLabel=true,guideScale=1;
 bindHead24(scene,'kai',out=>showLabel&&kai.visible&&model?.crown(out));
 const shadow=new T.Mesh(new T.CircleGeometry(.36,16),new MeshStandardMaterial({color:ink,opacity:.27,transparent:true,depthWrite:false}));
 shadow.position.y=.016;shadow.rotation.x=-PI/2;shadow.scale.y=.79;kai.add(shadow);
 let model,animate,stopped=false,near=false,wave=0;
 person(styleVisitor({body:'masc',build:'athletic',skin:'#bd7950',hair:'wavy',hairColor:'#f6cf7a',mouth:'grin',
   top:'tank',topColor:'#09a8aa',accent:'#ffe2a5',bottom:'shorts',bottomColor:'#f45b39',neck:'pendant',
   glasses:'shades',glassesColor:'#133040',shoes:'sandals',shoeColor:'#422736'},20,'surf'),signal).then(p=>{
  if(stopped||signal?.aborted){dispose(p.group);return}
  animate=staff32(p,signal);model=p;kai.add(p.group);refresh?.()
 }).catch(e=>{if(!signal?.aborted)console.warn('Surfer',e.message)});
 // The cloth and its halyard move with the physical hull during launch.
 const cloth=scene.getObjectByName('Kai’s mainsail');
 let navigation=true;const target=waypoint(stageRoot),landing=ring(stageRoot,1.36);
 const jewel=medallion(stageRoot),halo=ring(stageRoot,.79);
 const buoys=lights.map((p,i)=>rescueBeacon(stageRoot,p,i,cam));
 const riders=new Map();
 const armBoard=board(stageRoot);
 const cable=group(stageRoot,'Rescue switch cord'),wire=batch();
 wire.tube(0,0,0,0,1,0,.016,.016,ink,8);weather(wire.mesh(cable),'paint');
 const pullTab=group(stageRoot,'Rescue switch grip'),cap=batch();
 cap.tube(0,-.063,0,0,.063,0,.036,.036,coral,10);
 cap.tube(0,-.021,0,0,.021,0,.038,.038,sun,10);weather(cap.mesh(pullTab),'metal');
 const up=new T.Vector3(0,1,0),from25=new T.Vector3(),to25=new T.Vector3();
 cable.visible=pullTab.visible=false;
 const hooks=scene.userData.kai518={mast:cloth,compass:jewel,rack:armBoard,cable,pullTab,buoys:buoys.map(b=>b.object)};
 const placeOnRack=()=>{
  armBoard.position.set(rack.x,1.11,rack.z);
  armBoard.rotation.set(-PI/2+.126,0,.025);armBoard.scale.setScalar(1)
 };
 placeOnRack();
 const palm=new T.Vector3(),rail=new T.Vector3(),start=new T.Vector3(),end=new T.Vector3();
 const rackPose=armBoard.quaternion.clone(),held=rackPose.clone().setFromEuler(armBoard.rotation.clone().set(-.073,0,PI/2-.165));
 const turn=rackPose.clone(),boardWave={};
 const ease=v=>{v=Math.min(1,Math.max(0,v));return v*v*(3-2*v)};
 // A point on the actual lower rail tracks the rig's solved right palm.
 // During pickup the board leaves the rack, then pivots about that point.
 function hold(a,deck,progress){
  const picking=progress!=null;
  if(a.model?.grip)a.pivot.worldToLocal(a.model.grip(palm));
  else palm.set(-.3,.822,.127);
  if(picking){
   start.copy(deck.position);rackPose.copy(deck.quaternion);
   a.pivot.localToWorld(palm);stageRoot.worldToLocal(palm);
   const pull=ease((progress-.10)/.255),tuck=ease((progress-.37)/.51);
   deck.scale.x=1+(Math.min(.96,.812*(a.model?.group.scale.x||1))-1)*tuck;
   turn.copy(a.pivot.quaternion).multiply(held);
   deck.quaternion.slerpQuaternions(rackPose,turn,tuck);
   rail.set(-.204*deck.scale.x,.035,.055).applyQuaternion(deck.quaternion);
   deck.position.lerpVectors(start,end.copy(palm).sub(rail),pull)
  }else{
   deck.scale.x=Math.min(.96,.812*(a.model?.group.scale.x||1));
   deck.quaternion.copy(held);
   deck.position.copy(palm).sub(rail.set(-.204*deck.scale.x,.035,.055).applyQuaternion(held))
  }
 }
 function level(a,props){
  if(!props.surfing)return;
  props.surfing=false;
  a.pivot.rotation.set(0,a.pivot.rotation.y,0,'YXZ')
 }
 function remove(a){
  const props=riders.get(a);
  if(!props)return;
  level(a,props);
  if(props.deck===armBoard){stageRoot.add(armBoard);placeOnRack()}
  else if(props.deck)dispose(props.deck);
  if(props.wake)dispose(props.wake);
  if(props.spray)dispose(props.spray.g);
  riders.delete(a)
 }
 function peer(a,stage,time){
  if(!a?.pivot)return;
  if(!['carry','paddle','swim'].includes(stage)){remove(a);return}
  let props=riders.get(a);
  if(!props){props={};riders.set(a,props)}
  if(stage!=='paddle')level(a,props);
  if(stage!=='swim'){
   if(!props.deck){
    props.deck=a===player?armBoard:board(a.pivot);
    if(a===player)a.pivot.add(armBoard)
   }
   const deck=props.deck;
   deck.visible=true;
   if(stage==='carry')hold(a,deck);
   else{
    const p=a.pivot.position,yaw=a.pivot.rotation.y;
    boardWater25(p.x,p.z,yaw,roomTime518()%86400,boardWave);
    const transfer=a.model?.group.userData.lessonTransfer;
    const off=curve(((transfer?.hand61||0)-.31)/.33);
    p.y=boardWave.y*(1-off)-shoreDepth(p.z)*off;
    a.pivot.rotation.set(boardWave.pitch*(1-off),yaw,boardWave.bank*(1-off),'YXZ');
    props.surfing=true;
    if(transfer?.hand61)transferDeck(deck,a,transfer,palm,rail,held,true);
    else{deck.scale.setScalar(1);deck.rotation.set(0,0,0);deck.position.set(0,.064,.026)}
   }
  }else if(props.deck)props.deck.visible=false;
  if(stage!=='carry'){
   const wake=props.wake||(props.wake=trail(a.pivot));
   wake.visible=!a.air?.flying&&!a.model?.group.userData.lessonTransfer?.hand61&&(a.speed||0)>.05;
   if(stage==='swim'&&!a.air?.flying&&!props.splashed){
    props.splashed=true;
    props.spray=spray(stageRoot,a.pivot.position,time,!!a.air?.land)
   }
   if(props.spray&&!props.spray.update(time))props.spray=null;
   wake.position.set(0,.033,.12*cos(time*5));
   wake.scale.x=(stage==='swim'?.9:1)+.064*sin(time*9);
   wake.children[0].material.opacity=Math.min(.8,(a.speed||0)*.4)*(.84+.16*sin(time*10))
  }else if(props.wake)props.wake.visible=false
 }
 function tick(time,dt,stage,progress=-1,touring=false,swimming=false,checkpoint='',sailing=false,riderStage=stage,actual=stage,pending=null){
  scene.userData.sail25?.checkpoint(checkpoint,sailing);
  // The tour camera visits Kai while the avatar stays at the entrance.
  // Keep distance-scaled labels and remote mission numbers out of his shot.
  showLabel=!touring;
  const portrait=touring&&cam?.position?.distanceTo(kai.position)<14;
  const key=guideKey?.();
  const guide=!touring&&navigation&&(!key||key==='surfer');
  for(const update of buoys)update(time,portrait||progress>=3?-1:progress,guide);
  // The objective marker and the visible equipment have different
  // lifetimes, especially on the return walk and while saving a pickup.
  peer(player,swimming?'swim':riderStage==='swim'?'idle':riderStage,time);
  if(armBoard.parent===stageRoot){
   placeOnRack();
   const action=window.bwActionPose;
   if(action?.kind==='boardGrab')hold(player,armBoard,action.progress)
  }
  const dx=m.x-npc.x,dz=m.z-npc.z,d=Math.hypot(dx,dz);
  const look=(x,z)=>Math.atan2(m.x-x,m.z-z);
  const approach=look(npc.x,npc.z);
  if(d<7&&!near)wave=1.94;
  near=d<7;
  kai.visible=d<92||portrait;
  if(model&&kai.visible){
   const yaw=near?approach:-1.93;
   const turn=yaw-model.group.rotation.y;
   model.group.rotation.y+=Math.atan2(sin(turn),cos(turn))*(1-Math.exp(-dt*6));
   model.act(wave>0?'wave':null,1.94-wave);
   wave=Math.max(0,wave-dt);animate(cam,dt)
  }
  guideScale=Math.min(1.85,1+.066*Math.max(0,d-5));
  const relay=touring||progress>=0&&stage==='paddle';
  const beacon=relay?lights[progress]:null;
  const water=stage==='paddle'&&!relay,shore=stage==='carry'||stage==='swim'||stage==='shore'||relay&&!beacon,grab=stage==='accepted';
  armBoard.visible=armBoard.parent===stageRoot||riderStage==='carry'||riderStage==='paddle';
  // Use the original world medallion from first contact to handoff, even
  // while the completed interaction is awaiting its server acknowledgement.
  const action=window.bwActionPose,doing=action?.key||pending;
  const u=action?.progress??1,rig=player.model;
  const hand=(side,out,wrist=false)=>stageRoot.worldToLocal(rig.hand25(side,out,wrist));
  const returning=actual==='swim'||actual==='return';
  const collecting=water&&doing==='grab',giving=returning&&doing==='give';
  const worn=returning&&!!rig?.hand25;
  jewel.visible=water||worn;halo.visible=water&&guide&&!collecting;
  if(water||worn){
   const surface=waterHeight(compass.x,compass.z,roomTime518()%86400);
   jewel.position.set(compass.x,.54+surface,compass.z);
   jewel.rotation.set(-.26,look(compass.x,compass.z),.17*sin(time*2));
   const take=collecting?ease((u-.08)/.27):+worn;
   const strap=collecting?ease((u-.63)/.28):+worn;
   if(take&&rig?.hand25){
    const offer=giving?ease(u/.18):0,pass=giving?ease((u-.81)/.18):0;
    const side=strap?hand('Left',to25,true):null;
    if(side)side.lerp(hand('Left',from25),offer);
    if(strap===1)jewel.position.copy(side);
    else{
     const grip=hand('Right',from25);
     if(strap)grip.lerp(side,strap);
     jewel.position.lerp(grip,take)
    }
    if(pass&&model?.hand25)jewel.position.lerp(stageRoot.worldToLocal(model.hand25('Right',from25)),pass);
    jewel.rotation.set(-.52-.98*strap*(1-offer),player.pivot.rotation.y,.11);
    jewel.position.y+=.026*take
   }
   jewel.scale.setScalar(1-.65*take-.12*strap*(giving?0:1));
   halo.position.set(compass.x,.031+surface,compass.z);halo.rotation.y=-time*.65
  }
  const switching=beacon&&doing==='light'+(progress+1)&&!!rig?.hand25;
  cable.visible=pullTab.visible=!!switching;
  if(switching){
   const buoy=buoys[progress].object;
   cable.position.copy(stageRoot.worldToLocal(buoy.localToWorld(from25.set(0,.85,0))));
   pullTab.position.copy(hand('Left',to25));
   to25.sub(cable.position);cable.scale.y=to25.length();
   cable.quaternion.setFromUnitVectors(up,to25.normalize());
   pullTab.quaternion.copy(cable.quaternion)
  }
  landing.visible=shore&&guide;
  if(shore){landing.position.set(launch.x,.034,launch.z);landing.rotation.y=time*.54}
  const goal=stage==='mend'?{x:74.7,z:58.8}:beacon||(grab?rack:water?compass:shore?launch:npc);
  target.visible=guide&&(!!beacon||stage!=='done'&&(stage!=='idle'||key==='surfer'));
  if(!target.visible)return;
  const buoyHeight=beacon?1.86+markerScale(cam,{x:goal.x,y:0,z:goal.z},1,23,44):0;
  target.position.set(goal.x,(beacon?buoyHeight:grab?2.7:water?1.13:shore?.69:3.13+(guideScale-1)*.86)+.108*sin(time*3.2),goal.z);
  target.position.y+=.23*faceMarker(target,cam,.598)
 }
 return {tick,peer,remove,set navigation(v){navigation=v},dispose(){
  if(scene.userData.kai518===hooks)delete scene.userData.kai518;
  stopped=true;
  for(const a of riders.keys())remove(a);
  dispose(stageRoot)
 }}
}
