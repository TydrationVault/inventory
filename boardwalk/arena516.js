import {styleVisitor} from './visitor-closet24.js';
import {turn124} from './visitor-model123.js';
import {warm} from './avatars/warm.js';
import {seatSections} from './arena-crowd18.js';
import {arenaWalk24} from './arena-walk24.js';
import {goldLine24} from './gold-line24.js';
import {signCanvas,signTexture,printLayer} from './sign-resolution.js';
import {uniformMaterial,footfall} from './coast-heroes.js';
import {ringside,saluteRig} from './ringside.js?v=6e00a677e9';
import {interiorArt} from './interiors5164.js?v=0728212e06';
import {metalType} from './metal-type.js?v=7f56554600';
import {BWPad} from './pad.js?v=430d7eecf9';
import {amount,radial,sprintLatch,anchorTouchActions} from './controls.js?v=2612271115';
import * as T from './three.js?v=18a1fb25';
import {arenaFront,arenaDeck,slidingLeaves,concessions20,turnbuckles,joinSignage,finishBatch,venueShared,disposeVenueMaterial,drape} from './coast-arena.js';
import {coastInk} from './coast-finish.js';
import {MeshStandardMaterial} from './coast-pbr.js';
import {plate24,face24} from './nameplates24.js';
import {batch,crewBadge} from './tackle.js?v=2612271115';
import {fruitCup657} from './tiki.js';
import {person,selected703} from './avatars/scene703.js';
const pi=Math.PI,tau=pi*2,V=T.Vector3,midnight=0x11182f,rim=0x384461,metal=0x798398,ice=0x63f6ff,gold=0xffc055;
const accents=[0x2477ff,0xff486a],cut=(x,a,b)=>Math.min(b,Math.max(a,x)),round=x=>Math.round(x*100)/100;
const group=(p,x=0,y=0,z=0)=>{let a=new T.Group();p.add(a);a.position.set(x,y,z);return a};
// The outdoor scene stays resident. Keep only the crowd detail phones can show.
const compactHall=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0&&/iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent);
function free(o){
 // Release shared player assets through their owner before freeing venue material.
 const instances=[];
 o?.traverse(n=>{if(n.userData?.dispose70)instances.push(n)});
 for(const n of instances)n.userData.dispose70();
 if(instances.includes(o))return;
 o?.removeFromParent();
 const maps=new Set();
 o?.traverse(n=>{
  if(n.isInstancedMesh)n.dispose();
  n.geometry?.dispose();
  const m=n.material;
  if(!m)return;
  if(venueShared(m)){disposeVenueMaterial(m);return}
  // Avatar textures are shader uniforms. The club floor shares its map
  // with the trim, and all sections share one spectator atlas.
  for(const map of [m.map,m.uniforms?.map?.value,m.uniforms?.finishes?.value]){
   if(!map||maps.has(map)||n.userData.borrowedCape===map)continue;
   maps.add(map);map.dispose();
   if(map.isCanvasTexture&&!map.userData?.heroSource)map.image.width=map.image.height=0
  }
  m.dispose()
 })
}
// WebKit may refuse an auxiliary 2D surface while WebGL is still healthy.
// Leave the room and its controls running, even if a decal cannot be drawn.
function inkContext517(canvas){
 try{const g=canvas.getContext('2d');if(g)return g}catch{}
 canvas.width=canvas.height=0;
 return null
}
function flatMap517(...rgba){
 const map=new T.DataTexture(new Uint8Array(rgba),1,1);
 map.needsUpdate=true;return map
}
function retryInk136(mesh,paint,onReady){
  const ink=mesh.material;
  // Retry the original art after transient canvas pressure. Do not keep
  // the venue alive or resurrect resources after its geometry is freed.
  let attempts=0,task;
  const cancel=()=>{clearTimeout(task);mesh.geometry.removeEventListener('dispose',cancel)};
  const retry=()=>{
   if(!mesh.parent||mesh.material!==ink)return cancel();
   let replacement;
   try{replacement=paint()}catch{}
   if(replacement){
    replacement.side=ink.side;mesh.material=replacement;ink.dispose();cancel();onReady?.()
   }else if(++attempts<3)task=setTimeout(retry,2000*attempts);
   else cancel()
  };
  mesh.geometry.addEventListener('dispose',cancel);
  task=setTimeout(retry,1200+(mesh.id%37)*45)
 }
function board(p,x,y,z,w,h,title,sub='',yaw=0,color='#ffca67',size=1024,raised=false){
 const W=size,H=Math.round(size*h/w);
 let c,g;
 function paint(){
  c=size===384?document.createElement('canvas'):signCanvas(W,H,size>1024);
  if(size===384){c.width=W;c.height=H}
  g=inkContext517(c);
  if(!g)return null;
  const ink=coastInk(c,{emissiveIntensity:.54,bumpScale:.002});
  if(raised)ink.polygonOffsetFactor=0;
  return ink
 }
 const plate=new T.Mesh(new T.PlaneGeometry(w,h),paint()||new MeshStandardMaterial({color:midnight}));
 // The raised facade letters already stand proud of the timber.
 // Keep the face bias constant when looking up from under the lintel.
 if(!g)retryInk136(plate,paint,()=>draw(title,sub));
 plate.position.set(x,y,z);plate.rotation.y=yaw;p.add(plate);
 function draw(t,l){
  if(!g){title=t;sub=l;return}
  const grad=g.createLinearGradient(0,0,W,H);
  grad.addColorStop(0,'#08131e');grad.addColorStop(.48,'#1e364e');grad.addColorStop(1,'#03111d');
  g.fillStyle=grad;g.fillRect(0,0,W,H);
  const main=t==='THE ARENA';
  const gold=g.createLinearGradient(0,H*.08,0,H*.69);
  ['#ffefb7','#fff6dc','#ebc77b','#b88338','#ffeab1'].forEach((v,i)=>gold.addColorStop([0,.18,.52,.85,1][i],v));
  const scale=W/H,edges=scale>2.2;
  for(let i=0;i<2;i++){
   const margin=H*(i?.057:.016);
   g.lineWidth=i?H*.006:H*.022;g.strokeStyle=i?color:gold;
   g.strokeRect(margin,margin,W-margin*2,H-margin*2)
  }
  if(main){
   for(const s of [-1,1]){
    crest(g,W/2+s*(W*.5-.48*H),H*.48,.32*H,gold)
   }
  }else if(edges&&(!raised||t==="ENTER"))for(let s of [-1,1]){
   g.save();g.translate(W/2+s*(W*.5-.13*H),H/2);g.scale(-s*H/100,H/100);
   g.fillStyle=color;g.fill(new Path2D('M0 0L24 -6L33 0L24 6ZM0 -14L18 -17L23 -12ZM0 14L18 17L23 12Z'));g.restore()
  }
  if(raised){plate.material.map.needsUpdate=true;return}
  const size=main?.498:l?.444:.544;
  g.textAlign='center';g.textBaseline='middle';
  g.font='bold '+Math.round(H*size)+'px '+(main?'Georgia,serif':'Arial,sans-serif');
  const max=W-(main?1.72:edges?1.11:.28)*H,mid=l?.43:.539;
  g.shadowBlur=6;g.shadowColor='#0009';g.fillStyle='#573720';g.fillText(t,W/2,H*(mid+.027),max);
  g.shadowBlur=0;g.fillStyle=main?gold:'#fff3d4';g.fillText(t,W/2,H*mid,max);
  if(l){
   g.font='bold '+Math.round(H*.162)+'px Arial';g.fillStyle=color;
   g.fillText(l,W/2,H*.766,max)
  }
  plate.material.map.needsUpdate=true
 }
 draw(title,sub);return {plate,get g(){return g},get c(){return c},draw}
}
// The sky beams are feathered, transparent volumes. They do not add
// shadow passes to every mesh in the outdoor world.
// All four pleated standards share a small surface and one shader clock.
// Wave in the vertex shader so the club does not rebuild cloth each frame.
function standards42(f){
 const pts=[],uv=[],index=[],time={value:0};
 for(const x of [-7.212,7.212])for(const z of [-3.66,-15.33]){
  const n=pts.length/3;
  for(let j=0;j<2;j++)for(let i=0;i<=16;i++){
   const t=i/16;
   pts.push(x+t*1.789,11.146+j*.943-.103*t,z);
   uv.push(t,j);
   if(i<16&&j===0){
    const a=n+i;index.push(a,a+1,a+17,a+17,a+1,a+18)
   }
  }
 }
 const cloth=new T.BufferGeometry();
 cloth.setAttribute('position',new T.BufferAttribute(new Float32Array(pts),3));
 cloth.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2));cloth.setIndex(index);
 const mat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{clock:time},
 vertexShader:`uniform float clock;
 varying vec2 st;varying float shade;
 void main(){
  vec3 p=position;
  float phase=uv.x*7.4-clock*2.6+p.z*.63+p.x*.44;
  shade=.85+.19*cos(phase);
  p.z+=uv.x*(.43*sin(phase)+.12*sin(phase*1.67));
  p.y+=uv.x*.103*sin(phase*1.87);
  st=uv;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`,
 fragmentShader:`varying vec2 st;varying float shade;
 void main(){
  vec2 p=abs(st-.5);
  vec3 c=vec3(.76,.035,.045);
  float border=max(p.x,p.y);
  if(border>.426&&border<.457||p.x*1.88+p.y<.283)c=vec3(1.,.63,.092);
  if(p.x*1.88+p.y<.148)c=vec3(.34,.015,.013);
  gl_FragColor=vec4(c*shade,1.);
  #include <colorspace_fragment>
 }`});
 const flag=new T.Mesh(cloth,mat);flag.name='The Arena • rooftop flags';f.add(flag);
 return time
}

function fightNight(f){
 const flags=standards42(f);
 const heads=[];
 for(let side of [-1,1])for(let i=0;i<2;i++){
  const root=group(f,side*(i?3.51:6.77),i?10.22:9.68,-.34);
  const housing=batch(),lamp=batch(),pivot=group(root,0,.44),tint=i?0xfff4ca:0xffe4a1;
  housing.tube(0,-.22,0,0,.275,0,.221,.286,0x192939,16);
  housing.tube(0,.275,0,0,.35,0,.285,.285,0x997242,16);
  finishBatch(housing,pivot,'metal');lamp.tube(0,.349,0,0,.36,0,.233,.233,tint,16);finishBatch(lamp,pivot,'glow');
  const pts=[],seg=18;
  const p=(j,y)=>[(.236+.081*y)*Math.sin(j*tau/seg),.36+y,(.236+.081*y)*Math.cos(j*tau/seg)];
  for(let j=0;j<seg;j++)pts.push(...p(j,0),...p(j+1,0),...p(j+1,28),...p(j,0),...p(j+1,28),...p(j,28));
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(new Float32Array(pts),3));geo.computeVertexNormals();
  const haze=new T.ShaderMaterial({uniforms:{tint:{value:new T.Color(tint)}},transparent:true,depthWrite:false,
   vertexShader:`varying float rim; varying float fade;
    void main(){vec4 view=modelViewMatrix*vec4(position,1.);
     rim=dot(normalize(normalMatrix*normal),normalize(-view.xyz));
     fade=1.-(position.y-.36)/28.;gl_Position=projectionMatrix*view;}`,
   fragmentShader:`uniform vec3 tint; varying float rim; varying float fade;
    void main(){gl_FragColor=vec4(tint,.62*fade*fade*smoothstep(.0,.75,rim));
    #include <colorspace_fragment>
    }`});
  pivot.add(new T.Mesh(geo,haze));heads.push({pivot,i,side})
 }
 // The main silhouette, lettering and beams remain legible at a distance.
 // Small moving yokes and glass hardware cannot be seen across the bay.
 let last=-Infinity;
 f.userData.tick=(time,camera)=>{
  const distance=camera?Math.hypot(camera.position.x+43,camera.position.z+28.5):0;
  if(distance>68&&time>=last&&time-last<.08)return;
  last=time;
  flags.value=time;
  for(const {pivot,i,side} of heads){
   pivot.children[0].visible=pivot.children[1].visible=distance<74;
   const t=time*(i?.61:.46)+(i?pi:0);
   pivot.rotation.set(.19+.151*Math.cos(t),0,side*(.48*Math.sin(t)+(i?.18:-.25)))
  }
 }
}

function facade(scene){
 const f=group(scene,-43,0,-27.48),{shell:b,lights:e,finish}=arenaFront(f);
 const door=slidingLeaves(f);
 f.userData.door=door;door.position(0);
 // A real opening and recessed lobby behind the leaves, rather than
 // animating handles against an opaque full-width reflection panel.
 b.box(0,4.64,-11.45,17.1,9.28,12.9,0x102438);
 b.box(0,6.68,-2.5,17.1,5.2,5,0x102438);
 b.box(0,-.069,-2.5,5.35,.155,5.12,0x293649);
 b.box(0,2.02,-4.922,4.94,4,.122,0x162237);
 board(f,0,2.414,-4.85,3.66,.91,'RINGSIDE','T R A I N E R   /   F R U I T   B A R',0,'#8af1eb');
 for(const s of [-1,1]){
  b.box(s*5.575,2.04,-2.753,5.95,4.08,4.489,0x152a42);
  e.box(s*2.274,.021,-2.47,.052,.02,4.805,0xf1cf85);
  for(let j=1;j<=5;j++){
   const z=-j*.899;
   e.box(s*2.55,2.025,z,.042,4,.056,0xfbd987);
   e.box(s*1.269,4.032,z,2.55,.03,.058,0xffe4a2)
  }
 }
 for(let i=0;i<3;i++)for(const s of [-1,1])e.tube(0,.038,-1-i*1.28,s*.523,.038,-.66-i*1.28,.032,.032,0xe7b568);
 b.box(0,6.56,.36,14.23,3.5,.5,0x091525);
 for(let i=-35;i<=35;i++){
  b.box(i*.23,6.73,.03,.07,4.94,.1,i%3?0x17374d:0x245066);

 }
 // Broad cornices, graduated bronze reveals, clerestory and illuminated soffit.
 for(const [w,h,z] of [[17.35,9.24,.22],[15.65,9.51,.26],[10.1,9.78,.3],[8.72,10.05,.33]]){
  b.box(0,h,-9,w,.35,18+2*z,0x23475a);
  e.box(0,h+.108,z+.015,w,.064,.048,0xc79b58)
 }
 for(const s of [-1,1]){
  b.box(s*8.35,4.74,-8.88,.62,9.53,18.15,0x223852);
  for(let x of [3.04,7.94]){
   b.box(s*x,2.3,.28,.596,4.6,.72,0x112635);
   b.box(s*x,.34,.34,.787,.687,.78,0x263d49);
   b.box(s*x,.73,.34,.816,.089,.824,0xbd9148);
   for(let i=-1;i<2;i++)e.box(s*x+i*.154,2.52,.652,.05,3.41,.052,i===0?0xffeab7:0xad813d);
   if(x>7)for(let i=0;i<3;i++){
    b.box(s*(8.26-.29*i),6.61-.2*i,.25,.262,5.74-.52*i,.71,0x325160);
    e.box(s*(8.26-.29*i),6.61-.2*i,.63,.063,5.74-.52*i,.05,0xddac5f)
   }
  }
  b.box(s*5.47,.41,.17,4.2,.82,.27,0x1a3143);
  e.box(s*5.47,.783,.331,4.17,.046,.046,0xb9883b);
  for(let i=-2;i<=2;i++)b.box(s*5.47+i*.963,2.48,.318,.06,3.39,.072,0x815d2e);
  for(const h of [1.21,3.66])b.box(s*5.47,h,.338,4.04,.053,.068,0xab8441);
  board(f,s*5.47,2.44,.432,3.58,1.17,s>0?'RINGSIDE':'TRAINING',s>0?'S P E C T A T O R S':'H E R O E S   /   X P',0,'#7de3ef',768,true);
  metalType(e,s>0?'RINGSIDE':'TRAINING',s*5.47,2.55,.434,2.85,.428,.068,.105,true);
  metalType(e,s>0?'SPECTATORS':'HEROES / XP',s*5.47,2.13,.434,2.36,.15,.031,.52,true)
 }
 const reflections=(g,w,h)=>{
  const glass=g.createLinearGradient(0,0,0,h);
  ['#204369','#624f74','#ffa166','#394055','#121f32'].forEach((v,i)=>glass.addColorStop([0,.38,.45,.53,1][i],v));
  g.fillStyle=glass;g.fillRect(0,0,w,h);
  for(let i=0;i<92;i++){
   const x=(17*i+11)%w,y=110+Math.sin(i*33)*14;
   g.fillStyle='#15243c';g.fillRect(x,y,15,49);
   g.fillStyle='#ffe394';g.fillRect(x+3,y+3,2,2)
  }
  g.fillStyle='#06122475';g.fillRect(0,0,w,h);
  for(let i=0;i<25;i++){
   g.fillStyle=i%3?'#b1dbfa0f':'#b9d9ff1c';g.beginPath();
   const x=i*57-62;g.moveTo(x,0);g.lineTo(x+11,0);g.lineTo(x+112,h);g.lineTo(x+87,h);g.fill()
  }
 };
 for(const s of [-1,1]){
  painted(f,[s*5.264,2.04,.283],4.779,4.06,0,reflections,[512,384]);
  painted(door.leaves[+(s>0)],[0,2.114,.054],2.441,3.398,0,reflections,[384,512])
 }
 for(const [w,h,z] of [[16.13,4.49,1.06],[10.15,4.33,1.24],[7.39,4.17,1.54]]){
  b.box(0,h,z*.5,w,.212,z,0x192b3a);e.box(0,h-.051,z,w,.051,.031,0xdeba77)
 }
 for(let i=-9;i<=9;i++){
  e.tube(i*.375,4.08,1.286,i*.375,3.995,1.286,.069,.052,0xffecc4,8)
 }
 const ribbon=painted(f,[0,4.697,2.426],8.953,.816,0,(g,w,h)=>{
  g.fillStyle='#fff3ba';g.fillRect(0,0,w,h);
  g.textAlign='center';g.textBaseline='middle';
  g.fillStyle='#25181b';g.font='900 91px sans-serif';
  g.fillText('FIGHT NIGHT   ★   HEROES   ★   LIVE DUELS',w/2,h/2+3,w*.95)
 },[1536,128]);
 ribbon.material.emissiveIntensity=.65;
 board(f,0,6.11,2.392,9.06,1.556,'THE ARENA','',0,'#ffca67',1536,true);
 board(f,0,3.216,.39,4.118,.621,'ENTER','',0,'#f0d196',512,true);
 metalType(e,'ENTER',0,3.216,.392,2.56,.371,.083,.75);
 metalType(e,'THE ARENA',0,6.11,2.405,6.189,1.069,.202,.12);
 fightNight(f);
 finish();return f
}
// The same octagon describes the walkable gallery, the entry corridors,
// the rails and the face of the grandstand. Distances in arena metres.
const halfX=33,halfZ=31.8,stepX=15.25,stepZ=5.8,nSteps=18,stepRun=nSteps*.37,stepHalf=1.38,
 upperX=stepX+stepRun,upperY=4.41,walkway=3.20,
 seatX=5.15,seatZ=14.85,counterX=7,counterZ=21.25,spawnZ=16.78,
 rowZ=19.2,entry=22.06,cornerCut=7,edgeX=upperX+walkway,north=-rowZ-walkway,south=27.55,
 ringX=9.5,ringZ=9.1,tableX=stepX+3.2,seatFront=5.72-rowZ,duelZ=12.55;
// Feet follow the canvas and the two approaches. Air height must never
// select the upper gallery just because a visitor is off the ground.
const ropeX=ringX*6.86/7.3,ropeZ=ringZ*6.12/6.5,stepCentre=7.83,
 stairEnd=ringZ+4.5*.379,innerX=ropeX-.42,innerZ=ropeZ-.42;
function ringFloor(x,z){
 const a=Math.abs(x),b=Math.abs(z),step=Math.abs(a-stepCentre);
 if(a<=innerX&&b<=innerZ)return deck;
 if(step<=.52&&z>=innerZ&&z<=stairEnd)return deck*cut((stairEnd-z)/(stairEnd-ringZ),0,1);
 // Clearance from the fascia, corner padding and sides of both flights.
 if(a<ringX+.44&&b<ringZ+.44||step<1.08&&z>ringZ&&z<stairEnd-.08)return -1;
 return null
}
function leapPath(p,dx,dz){
 // Launch only towards a rope. The highest point is directly over it.
 // The far landing is always clear of the corner pads and the end seats.
 const axis=Math.abs(dx)>Math.abs(dz)?'x':'z',along=axis==='x';
 const side=Math.sign(p[axis]),rope=along?ropeX:ropeZ,edge=along?ringX:ringZ;
 const start=p[axis],across=along?p.z:p.x,into=(along?dx:dz)*side<0;
 if(!side||Math.abs(across)>(along?innerZ:innerX)-.08)return null;
 const gap=(Math.abs(start)-rope)*(into?1:-1);
 if(gap<.38||gap>(into?3.82:2.66))return null;
 const target=(into?rope-1.28:edge+1.98)*side,top=2.99;
 const up=Math.sqrt(2*(top-p.y)/16),down=Math.sqrt(2*(top-(into?deck:0))/16);
 return {axis,start,middle:side*rope,target,top,up,down,into}
}
function arcStep(p,path,t){
 const {axis,start,middle,target,up,down,top,into}=path;
 // Ease towards the rope and away from it. Enough vertical clearance
 // before reaching the apron even when launching against the lip.
 const q=cut((t-up)/(t<up?up:down),-1,1),u=Math.abs(q);
 p[axis]=middle+((q<0?start:target)-middle)*u*(1.66-.66*u);
 p.y=top-8*(t-up)**2;
 if(t<up+down)return false;
 p[axis]=target;p.y=into?deck:0;return true
}
const stairs=z=>Math.abs(Math.abs(z)-stepZ)<=stepHalf-.29;
const shell=(x,z)=>Math.max(Math.abs(x)-upperX,-z-rowZ,z-entry,
 (Math.abs(x)-upperX+cornerCut+Math.max(-z-rowZ,z-entry))/Math.SQRT2);
function ok(x,z,height,locked=false){
 const a=Math.abs(x),b=Math.abs(z);
 if(a>edgeX||z<north||z>south)return false;
 const h=ringFloor(x,z);
 if(h!==null)return !locked&&h>=0&&Math.abs(height-h)<.26;
 if(height>0&&height<.26&&z>=stairEnd&&z<=stairEnd+.2&&Math.abs(a-stepCentre)<1.08)height=0;
 const d=shell(x,z);
 if(height>=upperY-.0001){
  if(stairs(z)&&a>=stepX&&a<upperX+.35)return true;
  return d>=.32&&d<=walkway-.35
 }
 if(height>0)return stairs(z)&&a>=stepX-.5&&a<=upperX+.35;
 if(z<seatFront+.42&&a>1.68&&a<10.64||a>tableX-1.06&&a<tableX+2.19&&b<3.72)return false;
 if(a>seatX-.86&&a<seatX+4.9&&z>seatZ-.9&&z<seatZ+.98)return false;
 if(Math.abs(a-counterX)<2.86&&z>counterZ-(x>0?1.063:.98))return false;
 if(x>0&&Math.hypot(Math.abs(x-counterX)-1.59,z-counterZ+1.217)<.667)return false;
 if(a<3.0&&z>entry-1.21)return true;
 if(a<3.88&&z>entry-.56||a>3.88&&z>counterZ-.94)return false;
 if(d>-.41)return false;
 // No sideways jump onto a stair. Both top and bottom have a real landing.
 if(a>stepX-.33&&Math.abs(b-stepZ)<stepHalf+.3&&(!stairs(z)||a>stepX+.4))return false;
 return true
}
function elevation(x,z,height){
 const h=ringFloor(x,z);
 if(h!==null&&h>=0)return h;
 if(z>=stairEnd&&z<=stairEnd+.2&&Math.abs(Math.abs(x)-stepCentre)<1.08)return 0;
 return stairs(z)?upperY*cut((Math.abs(x)-stepX)/stepRun,0,1):height>0?upperY:0
}
function cameraSolids(){
 const solids=[],box=(x,y,z,w,h,d)=>solids.push([x-w/2-.12,x+w/2+.12,y-.12,y+h+.12,z-d/2-.12,z+d/2+.12]);
 box(0,0,0,ringX*2+.08,.96,ringZ*2+.08);
 // The lobby doors and lintel are nearer than the outer shell.
 box(0,0,28.12,7.28,4.42,.72);
 box(0,3.24,21.94,6.86,1.18,.32);
 box(0,0,halfZ-1,2*halfX,16,1);
 box(0,0,-rowZ-3,2*halfX,upperY,6);
 box(0,upperY,-rowZ-walkway-3,2*halfX,4,6);
 box(0,upperY-.29,entry+3,2*halfX,.28,6);
 box(0,upperY,entry+walkway+3,2*halfX,4,6);
 for(const s of [-1,1]){
  box(s*6.15,0,seatFront-2.81,8.32,3.73,5.68);
  box(s*(tableX+.49),0,0,2.48,1.59,6.4);
  box(s*stepCentre,0,9.91,1.68,.98,1.56);
  box(s*counterX,0,counterZ+.58,5.05,4.23,2.54);
  box(counterX+s*1.59,0,counterZ-1.217,.643,.87,.643);
  box(s*12.75,0,entry+3,18.84,upperY-.01,6.5);
  // The ringside chairs still have their walk and sit bounds. The
  // follow lens can pass above or behind them without shortening its arm.
  box(s*(upperX+3),0,0,6,upperY,2*halfZ);
  box(s*(upperX+walkway+3),upperY,0,6,4,2*halfZ);
  for(const k of [-1,1]){
   for(let i=0;i<nSteps;i++)box(s*(stepX+(i+.5)*.37),0,k*stepZ,.37,(i+1)*upperY/nSteps,2*stepHalf);
   for(let i=0;i<7;i++){
    const end=k>0?entry:rowZ;
    box(s*(upperX-.5-i),0,k*(end-3+i),1,upperY,7);
    box(s*(upperX-.5-i+walkway/Math.SQRT2),upperY,k*(end-3+i+walkway/Math.SQRT2),1,4,7)
   }
  }
 }
 return solids
}

// A continuous mezzanine bridges the entrance. The accessible promenade
// follows each bevel, with four flights to the floor. Seating blocks are
// split by illuminated step aisles which continue through numbered portals.
function* grandstand(room,steel,led,fans,rnd,fit,details){
 const V=upperX,N=rowZ,S=entry,C=cornerCut,corner=Math.SQRT2-1;
 const endpoints=d=>[[V-C+d*corner,-N-d],[V+d,-N+C-d*corner],[V+d,S-C+d*corner],
  [V-C+d*corner,S+d],[-V+C-d*corner,S+d],[-V-d,S-C+d*corner],[-V-d,-N+C-d*corner],[-V+C-d*corner,-N-d]];
 const point=(i,d,t,h)=>{
  const a=endpoints(d),[x,z]=a[i],[u,v]=a[(i+1)%a.length],len=Math.hypot(u-x,v-z);
  return [(x+u)/2+(u-x)*t/len,h,(z+v)/2+(v-z)*t/len]
 };
 for(let i=0;i<8;i++){
  yield;
  const P=(d,t,h)=>point(i,d,t,h),span=d=>Math.hypot(...endpoints(d)[i].map((c,j)=>c-endpoints(d)[(i+1)%8][j]))/2;
  const yaw=-(i+1)*pi/4,blue=i<4,accent=blue?0x76cee2:0xefbc72;
  const aisle=i%2===0?[0]:i===1||i===5?[-7.25,0,7.25]:[-6,6];
  const rail=(d,t,stop,h,r,c,b=steel)=>b.tube(...P(d,t,h),...P(d,stop,h),r,r,c,6);
  const across=(a,b,h,l,c,start=-Infinity,end=Infinity)=>{
   const at=(d,y,left)=>P(d,left?Math.max(start,-span(d)):Math.min(end,span(d)),y);
   steel.panel(at(a,l,true),at(a,l,false),at(b,h,false),at(b,h,true),c)
  };
  const strip=(d,y,h,c,start=-Infinity,end=Infinity)=>across(d,d,h,y,c,start,end);
  const span0=span(0);
  // Continuous decks with open sides at the entrance.
  across(0,walkway,upperY,upperY,0x34445a);
  across(0,walkway,upperY-.25,upperY-.25,0x132339);
  if(i===3){
   for(const sign of [-1,1]){
    
    // The concession counters fill two alcoves under the seats.
    strip(0,0,upperY,midnight,sign>0?3.42:-4.52,sign>0?4.52:-3.42);
    strip(0,0,upperY,midnight,sign>0?9.47:-span0,sign>0?span0:-9.47);
    strip(0,4.17,upperY,midnight,sign>0?4.52:-9.47,sign>0?9.47:-4.52);
    for(const edge of [4.5,9.5]){
     const x=sign*edge;steel.box(x,2.07,22.69,.096,4.15,1.76,0x112538);
     led.box(x,1.77,21.808,.055,3.53,.029,0x9d8351)
    }
    steel.box(sign*3.52,2.03,25.23,.24,4.08,6.47,0x1c3448);
    led.box(sign*3.33,1.29,25.25,.047,.08,6.5,accent);
    for(let j=0;j<4;j++){
     const z=22.29+1.67*j;
     steel.box(sign*3.35,2.075,z,.132,4.15,.26,0x335168);
     led.box(sign*3.263,2.13,z,.036,3.95,.063,0xf0cca1)
    }
   }
   for(let k=0;k<4;k++)led.box(0,4.14,22.39+k*1.67,6.7,.029,.046,0xffebc0);
   // Recessed Art Deco inlays lead into the main concourse.
   for(const s of [-1,1]){
    for(let j=0;j<4;j++){
     const z=22.96+1.612*j,x=s*3.367;
     fit.leather.box(x,2.306,z,.016,2.224,1.254,0x7c2338);
     for(const t of [-1,1]){
      fit.brass.box(x-s*.02,2.306,z+t*.608,.039,2.209,.027,0xf4c879);
      fit.brass.box(x-s*.02,2.306+t*1.087,z,.039,.037,1.23,0xf4c879);
      for(const k of [-1,1])fit.brass.tube(x-s*.051,2.306+k*.821,z,x-s*.051,2.306,z+t*.421,.024,.024,0xc69656,8)
     }
    }
   }
   // Face the sign toward arrivals at the doors and people looking back.
   board(room,0,3.65,21.673,4.1,.74,'EXIT   /   SHORE STREET','',pi,'#ffecbd',640);
   steel.box(0,3.71,21.94,6.86,.87,.19,0x15273c);
  }else{
   strip(0,0,upperY,midnight);
   const n=Math.round(span0/1.13);
   for(let j=0;j<n;j++){
    const a=(j*2/n-1)*span0,b=((j+1)*2/n-1)*span0;
    strip(-.04,.145,upperY-.49,j%2?0x21394f:0x1d3349,a+.042,b-.042);
    const l=a+.05,r=b-.05;
    fit.oak.panel(P(-.058,l,.367),P(-.058,r,.367),P(-.058,r,1.12),P(-.058,l,1.12),j%2?0x573831:0x4e3429);
    rail(-.068,l,r,1.131,.014,0xe5b779,fit.brass);
    if(j%3===0)fit.brass.tube(...P(-.07,l,.18),...P(-.07,l,upperY-.53),.022,.022,0x9d7e56,6)
    rail(-.057,a+.085,b-.085,.27,.023,0xbc955f);
    rail(-.057,a+.085,b-.085,upperY-.68,.023,0x4e6e81)
   }
   // Layered club wall panels. Radius and depth follow the octagonal wall,
   // leaving the four stair gates and circulation clear.
   const bays=Math.max(1,Math.floor(span0/1.82));
   for(let j=0;j<bays;j++){
    const mid=span0*((j+.5)*2/bays-1),r=span0/bays-.147;
    const wood=fit.oak,brass=fit.brass;
    for(const h of [1.279,3.487])rail(-.093,mid-r,mid+r,h,.019,0xe5bd7c,brass);
    for(const k of [-1,1]){
     const t=mid+r*k;
     brass.tube(...P(-.093,t,1.279),...P(-.093,t,3.487),.018,.018,0xc58640,8);
     for(const v of [.062,.113,.159])wood.tube(...P(-.074,t-v*k,1.331),...P(-.074,t-v*k,3.441),.019,.019,0x774725,8)
    }
    const cap=(k,h)=>P(-.079,mid+r*k,h);
    fit.leather.panel(cap(-.83,1.362),cap(.83,1.362),cap(.83,3.404),cap(-.83,3.404),blue?0x133653:0x552131);
    for(const k of [-1,1])for(const h of [1.831,2.877]){
     brass.tube(...P(-.127,mid,2.354+(h>2?-.087:.087)),...P(-.127,mid+k*.53,2.354),.018,.018,0xf2c77c,8);
     brass.tube(...P(-.124,mid,h),...P(-.124,mid+k*.251,2.354),.016,.016,0xe3b875,8)
    }
   }
   // Cast bronze wall sconces accent the continuous circulation route.
   for(const j of [-1,1]){
    const at=span0*j*.59;
    fit.halos.push([...P(-.265,at,2.245),1.04,0xffbc7a]);
    // Ocean Modern wall lights face inward at every corner.
    fit.sconce((x,y,z)=>P(-.183-z*1.82,at+x*1.82,1.83+1.82*y),
      [[fit.brass,0xd8ac6b],[led,0xffe9b6]]);
    for(const y of [1.816,2.66])rail(-.178,at-.138,at+.138,y,.031,0xd2ac72,fit.brass)
   }
  }
  const gates=i===1?[-stepZ,stepZ].map(z=>z-(S-N)*.5):i===5?[-stepZ,stepZ].map(z=>z+(S-N)*.5):[];
  for(const [start,end] of (gates.length?[[-span0,gates[0]-stepHalf],[gates[0]+stepHalf,gates[1]-stepHalf],[gates[1]+stepHalf,span0]]:[[-span0,span0]])){
   strip(-.008,upperY-.34,upperY,0x30465b,start,end);
   for(const [dh,c,r] of [[-.28,0x54708a,.046],[-.061,accent,.026],[.36,0x6e899b,.02],[.95,0xdebb82,.04]])rail(-.057,start,end,upperY+dh,r,c,led);
   const n=Math.ceil((end-start)/1.6);
   for(let k=0;k<=n;k++)details.post(...P(-.048,start+(end-start)*k/n,upperY))
  }
  const rows=i===3?3:4,run=i===3?1.168:1.394,rise=.59,far=walkway+run*rows,top=upperY+rows*rise;
  for(let j=0;j<rows;j++){
   const d=walkway+run*j,h=upperY+j*rise;
   let prev=-Infinity;
   for(const stair of [...aisle,Infinity]){
    const edge=stair-.89;
    strip(d,h,h+rise,j%2?0x293b53:0x1d3043,prev,edge);
    across(d,d+run,h+rise,h+rise,0x34475b,prev,edge);
    rail(d,Math.max(-span(d),prev),Math.min(edge,span(d)),h+rise-.046,.023,j%2?0xc0a273:0x5f8fa6,led);
    const start=Math.max(-span(d),prev),end=Math.min(edge,span(d));
    const n=Math.floor((end-start)/1.10);
    for(let l=0;l<n;l++){
     const k=(start+end)*.5+(l-(n-1)*.5)*1.097;
     const [x,y,z]=P(d+run*.58,k,h+rise+.016);
     if(rnd()<.9)fans.seat(x,y,z,yaw,rnd);
     else details.chair(x,y,z,yaw)
    }
    if(!Number.isFinite(stair))break;
    for(let k=0;k<3;k++){
     const a=d+k*run/3,b=h+k*rise/3;
     strip(a,b,b+rise/3,0x263648,stair-.89,stair+.89);
     across(a,a+run/3,b+rise/3,b+rise/3,0x4b5862,stair-.89,stair+.89);
     rail(a,stair-.876,stair+.876,b+rise/3,.022,k===2?0xffde99:0x768b9b,led);
    }
    for(let s of [-.874,.874]){
     strip(d,h,h+rise,0x203145,stair+s-.01,stair+s+.01);
     steel.panel(P(d,stair+s,h),P(d,stair+s,h+rise),P(d+run,stair+s,h+rise),P(d+run,stair+s,h),0x1e3143)
    }
    prev=stair+.89
   }
  }
  // Upper landings meet the doors of the gated sections.
  across(far,far+.84,top,top,0x34475b);
  strip(far+.84,top,top+2.85,midnight);
  for(const t of aisle){
   const back=far+.81;
   strip(back,top,top+2.28,0x070e18,t-.94,t+.94);
   for(const k of [-1,1]){
    steel.tube(...P(back,t+k*.91,top),...P(back,t+k*.91,top+2.29),.07,.07,metal,5);
    led.tube(...P(back-.08,t+k*.91,top),...P(back-.08,t+k*.91,top+2.27),.021,.021,accent,6);
    for(let l=0;l<rows*3;l+=3){
     const at=(l+.23)/3,d=walkway+at*run,x=t+k*.867,y=upperY+(l+1)*rise/3;
     steel.tube(...P(d,x,y),...P(d,x,y+.85),.028,.028,metal,5)
    }
    steel.tube(...P(walkway+.112,t+k*.867,upperY+1.045),...P(far,t+k*.867,top+1),.037,.037,0xdeb682)
   }
   rail(back-.03,t-.95,t+.95,top+2.24,.073,accent,led);
   const [x,y,z]=P(back-.11,t,top+2.569);
   board(room,x,y,z,1.97,.52,'SEC  '+(101+i*3+aisle.indexOf(t)),'',yaw,'#f3d294',256).plate.name='Section signs'
  }
 }
 // Lower north seats stop short of each side aisle. Central access is
 // kept clear for the standings alcove below the hanging scoreboard.
 for(const side of [-1,1]){
  const mid=side*6.15;
  for(let row=0;row<4;row++){
   const y=(row+1)*.625,front=seatFront-row*1.406;
   for(const f of [-1,1]){
    const x=mid+f*2.452;
    steel.box(x,y/2,front-.704,3.243,y,1.412,0x263750);
    led.box(x,y-.063,front+.012,3.22,.037,.021,row%2===0?0xb98b5b:0x59748c);
    for(const i of [-1,0,1])fans.seat(x+i*1.036,y+.014,front-.796,0,rnd);
   }
   for(let step=0;step<3;step++){
    const z=front-step*.469,top=y-.625*(2-step)/3;
    steel.box(mid,top/2,z-.235,1.68,top,.47,0x3a4a5c);
    led.box(mid,top-.026,z+.01,1.66,.031,.02,step===2?0xe5bd81:0x82a8bf)
   }
   for(const f of [-1,1]){
    const x=mid+f*.809;
    steel.tube(x,y-.42,front-.21,x,y+.436,front-.21,.042,.042,metal)
   }
  }
  for(const f of [-1,1]){
   const x=mid+f*.809;
   steel.tube(x,1.061,seatFront-.21,x,3.48,.11-rowZ,.041,.041,0xdab77e)
  }
  // Judges’ tables fit the galleries between each pair of stairways.
  const x=side*tableX;
  steel.box(x,.58,0,1.18,1.16,6.4,0x142339);
  fit.oak.box(x,1.165,0,1.37,.085,6.53,0x965334);
  fit.brass.box(x-side*.677,1.168,0,.032,.025,6.54,0xe8ba73);
  for(let j=-19;j<=19;j++)fit.oak.box(x-side*.594,.586,.16*j,.018,.867,.106,0x674333);
  led.box(x-side*.605,1.06,0,.035,.036,6.38,0xe3b27a);
  led.box(x-side*.605,.12,0,.035,.036,6.38,0xa17f33);
  for(let k=-1;k<=1;k++){
   const z=k*1.99;
   steel.box(x,1.217,z,.48,.017,.67,0xd7d9cf);
   steel.box(x,1.23,z+.28,.32,.014,.025,0x141d34);
   steel.tube(x,1.217,z-.5,x,1.289,z-.5,.14,.13,0x252e36);
   steel.tube(x,1.289,z-.5,x+side*.33,1.49,z-.4,.019,.019,metal);
   steel.tube(x+side*.33,1.49,z-.4,x+side*.45,1.548,z-.36,.053,.068,midnight);
   fans.seat(side*(tableX+1.26),.072,z,-side*pi/2,rnd)
  }
  board(room,side*(tableX-.61),.606,0,3.66,.655,side===1?'JUDGES':'PRESS','',-side*pi/2,'#e1c587',512);
  // A four-step corner ladder leads from the floor to the canvas.
  const stairX=side*stepCentre;
  for(let j=0;j<4;j++){
   const z=ringZ+1.33-.379*j,h=.24*(j+1);
   steel.box(stairX,h/2,z,1.66,h,.384,0x26394e);
   led.box(stairX,h-.023,z+.196,1.62,.035,.02,0xc6a463)
  }
 }
 board(room,0,1.98,.11-rowZ,3.36,1.016,'STANDINGS','P L A Y E R   D U E L S',0,'#afdcea',640);
 // Four separate routes between the promenade and the main concourse.
 for(let s of [-1,1])for(let k of [-1,1]){
  const z=stepZ*k;
  for(let i=0;i<nSteps;i++){
   const x=s*(stepX+(i+.5)*.37),h=upperY*(i+1)/nSteps;
   steel.box(x,h*.5,z,.372,h,2*stepHalf,0x35495d);
   led.box(x-s*.17,h-.009,z,.029,.041,2*stepHalf,i%3?0x668298:0xe8cb94);
   for(let side of [-1,1]){
    const Z=z+side*(stepHalf-.04);
    if(i%3===0)steel.tube(x,h,Z,x,h+.96,Z,.036,.036,metal);
    if(i%3===1)led.box(x,h-.27,Z+side*.049,.16,.056,.026,0xffdea0)
   }
  }
  for(let a of [stepHalf-.04,-stepHalf+.04]){
   steel.tube(s*(stepX+.18),1.21,z+a,s*(upperX-.04),upperY+1.081,z+a,.045,.045,0xd8b071)
  }
 }
}
// Reuse the house assets at their real scale. Packed furniture contains
// only vertex positions (in mm) and triangles divided into two finishes.
// One texture packs the stone, oak and woven cloth grain into R, G and B.
function finishes(){
 const {models:villaAssets,tiles:clubSamples}=interiorArt();
 const canvas=document.createElement('canvas');canvas.width=canvas.height=384;
 const g=inkContext517(canvas);
 const map=g?new T.CanvasTexture(canvas):flatMap517(193,164,128,255);
 map.wrapS=map.wrapT=1000; // Three.js RepeatWrapping
 map.anisotropy=4;
 if(g){
  g.fillStyle='#c1a480';g.fillRect(0,0,384,384);
  const sheet=new Image();
  sheet.onload=()=>{if(canvas.width){g.drawImage(sheet,0,0);map.needsUpdate=true}};sheet.src=clubSamples
 }
 const catalog=villaAssets.map(src=>{
  const d=new DataView(Uint8Array.from(atob(src),c=>c.charCodeAt(0)).buffer);
  let i=0;
  function read(){const v=d.getInt16(i,true);i+=2;return v}
  const p=Array.from({length:read()},()=>[read()*.001,read()*.001,read()*.001]);
  const f=[];while(i<d.byteLength)f.push([read(),read(),read(),read()]);
  return (project,mats)=>{
   const out=p.map(v=>project(...v));
   for(const [k,a,b,c] of f)mats[k][0].tri(out[a],out[b],out[c],mats[k][1])
  }
 });
 return {map,halos:[],chair:catalog[0],pendant:catalog[1],sconce:catalog[2],oak:batch(),stone:batch(),leather:batch(),brass:batch()}
}
function houseFinish(mesh,map,key){
 // Continuous world scale across a full batch. Use the dominant face
 // of each triangle so bevels and cabinet end grain keep their proportions.
 const finish={
  leather:[0x51474a,19,.48],oak:[0x4a3020,29,.46],stone:[0x6a7e8a,66,.29],brass:[0xecbd6c,51,.61],metal:[0x7b91a6,49,.31]
 }[key];
 const m=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true});
 mesh.material.dispose();mesh.material=m;mesh.name='Boxing Club / '+key;
 const plain=key==='metal'||key==='brass';
 if(!plain){
 const geo=mesh.geometry,p=geo.getAttribute('position'),n=geo.getAttribute('normal'),uv=[];
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),nx=Math.abs(n.getX(i)),ny=Math.abs(n.getY(i)),nz=Math.abs(n.getZ(i));
  const top=ny>nx&&ny>nz;
  uv.push((!top&&nx>nz?z:x)*finish[2],(top?z:y)*finish[2])
 }
 geo.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2));
 m.map=map;
 }
 m.customProgramCacheKey=()=>'venue5164'+key;
 const grain=key==='oak'?'(.46+.91*grain.g)':key==='stone'?'(.53+.58*grain.r)':'(.78+.43*grain.b)';
 m.onBeforeCompile=shader=>{
  if(!plain)shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',
   'vec3 grain=texture2D(map,vMapUv).rgb; diffuseColor.rgb*='+grain+';');
  const tint=new T.Color(finish[0]).toArray().map(v=>v.toFixed(4)).join(',');
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 eyeClub=normalize(vViewPosition);
   float gleam=pow(max(0.,dot(normal,normalize(eyeClub+vec3(-.3,.68,.59)))),${finish[1]}.);
   float edgeClub=pow(max(0.,1.-abs(dot(normal,eyeClub))),3.);
   float brushed=.94+.06*clamp(1.-fwidth(vViewPosition.y)*55.,0.,1.)*sin(vViewPosition.y*110.);
   outgoingLight+=vec3(${tint})*(.52*gleam*brushed+.23*edgeClub);
   outgoingLight+=diffuseColor.rgb*.145;
   #include <opaque_fragment>`);
 };
 return mesh
}

// Build the same hall in short turns on approach. No half-built scene is
// attached, and a reconnect can finish a pending build synchronously.
function* bowl(job){
 const fit=finishes();job.map=fit.map;
 const room=job.room=new T.Scene();room.background=new T.Color(0x0e1326);
 const light=new T.HemisphereLight(0xd6ecff,0x847e95,1.58),key=new T.DirectionalLight(0xffe5c1,1.39);
 key.position.set(-4,12,6);room.add(light,key);
 const steel=batch(),led=batch(),masks=group(room),details=arenaDeck(room,compactHall);
 yield;
 const ring=group(room,0,.96,0),floor=batch(),frame=group(room);
 // The ring, ropes, corner pads and canvas are one assembly. Preserve the
 // human height of the hardware when stretching the two horizontal axes.
 const apron=batch();
 ring.scale.set(ringX/7.3,1,ringZ/6.5);frame.scale.copy(ring.scale);masks.scale.copy(ring.scale);
 const markAisle=groundPaint(room,ring,fit.map);
 yield;
 for(const side of [-1,1]){
  steel.box((halfX-.3)*side,8,0,.42,16,2*halfZ,midnight);steel.box(0,8,(halfZ-.5)*side,2*halfX,16,.4,midnight);
  for(let i=-5;i<=5;i++){
   const x=i*5.86,z=i*5.48;
   steel.box((halfX-1)*side,7.75,z,.75,15.5,.45,rim);
   steel.box(x,7.7,(halfZ-1.05)*side,.57,15.4,.58,rim);
   for(let j=0;j<3;j++){
    steel.box(x,8.8+j*1.15,(halfZ-1)*side,4,1,.07,0x152034);
    led.box(x,8.3+j*1.15,(halfZ-1.18)*side,3.93,.047,.06,0x445e79)
   }
   for(let y of [7.45,12.35]){
    led.box((halfX-1.46)*side,y,z,.11,.07,4.52,side>0?0x4a80af:0xc99e5a);
    led.box(x,y,(halfZ-1.46)*side,4.52,.07,.09,side>0?0xc99e5a:0x4a80af)
   }
  }

 }
 steel.box(0,15.6,0,2*halfX,.22,2*halfZ,0x0f1323);
 // A single stretched canvas meets the apron. Build only the vertical
 // perimeter below it, so the underside never pokes through at an angle.
 for(const side of [-1,1]){
  for(const [lo,hi,color] of [[-1.02,-.077,0x141c36],[-.077,.005,0x36486a]]){
   const x=7.3*side,z=6.5*side;
   floor.panel([-x,lo,z],[x,lo,z],[x,hi,z],[-x,hi,z],color);
   floor.panel([x,lo,z],[x,lo,-z],[x,hi,-z],[x,hi,z],color)
  }
 }
 // Trim strips follow the apron. A solid luminous slab through the middle
 // of the platform used to appear as a gold block in portrait battles.
 for(const y of [.12,.72,.84])for(const edge of [-1,1]){
  const tint=y<.8?0xc3985d:0xfbd49d;
  apron.box(0,y,edge*6.514,14.682,.036,.044,tint);
  apron.box(edge*7.318,y,0,.046,.036,13.071,tint)
 }

 yield;
 finishBatch(apron,frame,'glow');const gate=corners(frame,masks);
 yield;
 finishBatch(floor,ring,'fabric');
 
 for(let k of [-1,1]){
  if(k>0)board(room,0,11.33,k*(halfZ-1.64),14.8,2.84,'THE ARENA','T Y D R A T I O N     /     S H O R E   S T R E E T',k>0?pi:0);
  board(room,(halfX-1.67)*k,11.56,0,12.6,2.53,k>0?'EAST STAND':'WEST STAND','R I N G S I D E',-k*pi/2);
 }
 yield* furnishing(room,steel,led,fit);
 const rank=board(room,0,9.47,1-rowZ,8.1,2.15,'LEADERS','TODAY');
 for(let i of [-1,1])steel.tube(i*3.43,10.49,.89-rowZ,i*3.43,15.55,.89-rowZ,.051,.051,metal);
 board(room,0,3.79,28.45,5.17,.58,'SHORE STREET','',pi);
 const fans=job.fans=seatSections(room,details);
 let seed=51860;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 yield* grandstand(room,steel,led,fans,rnd,fit,details);
 yield;
 joinSignage(room,'Boxing pennants',3);
 joinSignage(room,'Section signs',4);
 joinSignage(frame,'Apron lettering',1);
 yield;
 const lamps=lighting(room,steel,led,fit.halos);
 for(const kind of ['oak','leather','brass','stone']){
  yield;houseFinish(fit[kind].mesh(room),fit.map,kind)
 }
 yield;finishBatch(steel,room,'metal');
 yield;finishBatch(led,room,'glow');
 yield;
 let populated=false;
 return {room,rank,masks,gate,score:details.finish(),releaseFans:fans.dispose,
  populate(){if(!populated){populated=true;fans.build()}},anim(t,on,cheer,camera){
  light.intensity=on?.93:1.38;key.intensity=on?1.85:1.43;
  lamps(cheer,on);markAisle(camera?.aspect||1.6);
  details.cull(camera);fans.animate(t,cheer,camera)
 }}
}
// The crest is hand drawn in local coordinates so signs, the woven entrance
// runner and the screen-printed fight canvas share a crisp club identity.
function crest(g,x,y,r,ink){
 g.save();g.translate(x,y);g.scale(r/100,r/100);
 g.fillStyle=ink;
 const path='M0 -98L18 -53L7 -61L7 19Q45 17 49 -21L36 -16L62 -63L74 -9L61 -21Q60 26 9 34L12 63L0 86L-12 63L-9 34Q-60 26 -61 -21L-74 -9L-62 -63L-36 -16L-49 -21Q-45 17 -7 19L-7 -61L-18 -53Z';
 g.fill(new Path2D(path));
 for(const s of [-1,1]){
  g.save();g.scale(s,1);
  g.fill(new Path2D('M20 52Q48 40 81 16Q65 40 20 59ZM22 69Q58 56 71 42Q56 63 22 75Z'));
  g.restore()
 }
 g.restore()
}
function painted(parent,at,w,h,yaw,bake,dims=[1024,256],flat=false,transparent=false){
 const lettering=!flat&&(dims[1]===128||dims[1]===774||dims[1]===80);
 const density=!lettering&&compactHall&&Math.max(...dims)>512?.5:1;
 function paint(){
  const c=lettering?signCanvas(...dims,dims[0]>1024):document.createElement('canvas');
  if(!lettering){c.width=Math.ceil(dims[0]*density);c.height=Math.ceil(dims[1]*density)}
  const g=inkContext517(c);
  if(!g)return null;
  g.scale(density,density);bake(g,...dims);
  const ink=coastInk(c,{transparent,depthWrite:!transparent,bumpScale:flat?.016:.003,emissiveIntensity:flat?.12:.26});
  if(flat){signTexture(ink.map);printLayer(ink)}
  return ink
 }
 const ink=paint()||new MeshStandardMaterial({color:midnight,visible:!transparent});
 const segments=flat&&w>12||h>w*1.35?12:1;
 const mesh=new T.Mesh(new T.PlaneGeometry(w,h,segments,segments),ink);
 if(!ink.map)retryInk136(mesh,paint);
 mesh.position.set(...at);mesh.rotation.y=yaw;if(flat)mesh.rotateX(-pi/2);
 parent.add(mesh);return mesh
}
function* furnishing(room,steel,led,fit){
 for(const side of [-1,1]){
  yield;
  const desk=side*counterX,oak=0x704133;
  // Box seats are individual upholstered chairs, with piping, arms and brass feet.
  for(let i=0;i<5;i++){
   const x=side*(seatX+i*1.01);
   steel.box(x,.089,seatZ,.62,.18,.6,rim);
   steel.box(x,.039,seatZ,.61,.051,.58,metal);
   // Cushion top is .18 m above a .55 m chair. Bring the foot plates
   // up with it so the sitter's shins clear the front upholstery.
   fit.oak.box(x,.275,seatZ-.617,.662,.054,.311,oak);
   for(const s of [-1,1]){
    fit.brass.tube(x+s*.246,.197,seatZ-.306,x+s*.246,.252,seatZ-.625,.025,.025,0xd4a568);
    fit.brass.box(x,.301,seatZ-.615+s*.118,.667,.009,.022,0xdba758)
   }
   // Bay Villa lounge seat, reupholstered in club leather. The
   // mounting plate keeps the cushion at the same height as the sit pose.
   const hide=side>0?0x802c47:0x195773;
   fit.chair((u,y,v)=>[x+v,.18+y,seatZ-u],[[fit.brass,0xcca66a],[fit.leather,hide]]);
   for(let j of [-1,1]){
    fit.oak.box(x+j*.375,.802,seatZ+.008,.132,.049,.795,oak);
    fit.brass.tube(x+j*.378,.765,seatZ-.347,x+j*.378,.765,seatZ+.31,.018,.018,0xb69259,6)
   }
   fit.brass.tube(x-.399,.977,seatZ+.421,x+.399,.977,seatZ+.421,.018,.018,0xd9aa67,8);
   fit.leather.box(x,.734,seatZ+.428,.766,.326,.04,hide);
   for(const h of [.586,.88])fit.brass.tube(x-.342,h,seatZ+.451,x+.342,h,seatZ+.451,.006,.006,0xc69e69,5);
   for(const j of [-1,1])fit.brass.tube(x+j*.342,.586,seatZ+.451,x+j*.342,.88,seatZ+.451,.006,.006,0xc69e69,5);
  }
  const fruit=side>0,station=concessions20(room,desk,counterZ,fruit);
  const title=fruit?'AFTERGLOW':'TRAINER';
  board(station,0,fruit?3.593:3.582,fruit?.473:.601,fruit?3.34:3.678,.803,title,fruit?'F R U I T   B A R':'H E R O E S   /   X P',0,fruit?'#ffb39f':'#82f6ff',1024).plate.name=title;
  for(const s of [-1,1])fit.halos.push([desk+1.47*s,fruit?2.453:1.525,counterZ-.184,.8,fruit?0xff855f:0x66e8f9]);
  // Hang the pennants on the inner truss. The entire hem clears the
  // highest portal and the raked corner wall, including at grazing angles.
  const railZ=-rowZ+.82, barY=13.03;
  steel.tube(side*6.04,barY,railZ,side*17.58,barY,railZ,.066,.066,0xcb9c54,10);
  for(const k of [6.14,11.8,17.48]){
   steel.tube(side*k,barY,railZ,side*k,14.67,-15,.056,.056,metal,6);
   steel.tube(side*k,barY,railZ,side*k,14.67,-22,.056,.056,metal,6)
  }
  for(let i=2;i<=4;i++){
   const x=(7.94+3.82*(i-2))*side,z=railZ,red=side>0;
   const h=4.19,w=2.77;
   const cloth=painted(room,[x,barY-.12-h/2,z],w,h,0,(g,w,h)=>{
    g.fillStyle=red?'#711f39':'#0b4862';g.fillRect(0,0,w,h);
    const silk=g.createLinearGradient(0,0,w,0);
    ['#0005','#fff1','#0002','#fff1','#0005'].forEach((t,i)=>silk.addColorStop(i/4,t));
    g.fillStyle=silk;g.fillRect(0,0,w,h);
    g.lineWidth=5;g.strokeStyle='#e1bd75';g.strokeRect(12,12,w-24,h-24);
    g.lineWidth=1.7;g.strokeRect(19,19,w-38,h-38);
    g.save();g.scale(w/256,h/476);
    for(let r of [72,78]){g.beginPath();g.arc(128,149,r,0,tau);g.lineWidth=2;g.stroke()}
    crest(g,128,154,69,'#e6c57e');
    g.fillStyle='#eed39c';g.font='bold 75px Georgia';g.textAlign='center';
    g.fillText(['I','II','III'][i-2],128,344);
    g.font='bold 25px Arial';g.fillText('B O X I N G',128,409);g.restore()
   },[512,774]);
   steel.tube(x-w*.5,barY-h-.129,z,x+w*.5,barY-h-.129,z,.026,.026,0xd4a560,6);
   drape(cloth);
   cloth.name='Boxing pennants';
   for(const a of [-1,1]){
    steel.box(x+a*w*.353,barY-.068,z,.139,.269,.094,0xdaaf64);
    steel.tube(x+a*1.36,barY-.112,z,x+a*1.36,barY-.246,z,.036,.036,0xf3cd83)
   }
  }
 }
 // Street-facing doors provide a physical destination behind the exit marker.
 for(let s of [-1,1]){
  steel.box(s*1.294,1.745,28.663,2.53,3.49,.302,0x284157);
  fit.oak.box(s*1.294,1.79,28.497,2.23,3.07,.041,0x714734);
  for(let j of [-1,1]){
   fit.brass.box(s*(1.294+j*1.061),1.79,28.471,.027,2.974,.019,0xdbbb7b);
   fit.brass.box(s*1.294,1.79+j*1.48,28.471,2.145,.027,.019,0xdbbb7b)
  }
  for(const k of [-1,1]){
   const x=s*(1.293+k*.754);
   fit.brass.tube(x, .64,28.416,x,2.904,28.416,.021,.021,0xe1b773,12);
   for(const h of [.65,2.9])fit.brass.tube(x,h,28.416,s*1.295,h+(h<1?-.178:.178),28.416,.027,.027,0xc78d49,12);
   for(const h of [1.15,1.922])fit.brass.tube(s*.322,h,28.302,s*.322,h,28.494,.062,.062,0xd8aa69,12);
  }
  fit.brass.tube(s*.322,1.106,28.302,s*.322,1.951,28.302,.049,.049,0xe3c48d,16);
  led.box(s*2.572,1.74,28.435,.048,3.456,.06,0xddbe91)
 }
}

function groundPaint(room,ring,map){
 // An etched floor, low amber light along the aisles and broad pools
 // beneath the downlights. No dynamic shadow map required on mobile.
 const stage=new T.Mesh(new T.PlaneGeometry(2*halfX,2*halfZ),new T.ShaderMaterial({
  uniforms:{finishes:{value:map}},
  vertexShader:`varying vec2 p;void main(){vec4 world=modelMatrix*vec4(position,1.);p=world.xz;gl_Position=projectionMatrix*viewMatrix*world;}`,
  fragmentShader:`
   uniform sampler2D finishes;
   varying vec2 p;
   float hash(vec2 v){vec3 s=fract(vec3(v.xyx)*.1031);s+=dot(s,s.yzx+33.33);return fract((s.x+s.y)*s.z);}
   float boxShadow(vec2 v,vec2 size){vec2 d=max(abs(v)-size,0.);return exp(-dot(d,d)*2.);}
   void main(){
    vec2 q=abs(p),u=p*vec2(.63,1.27);
    u.x+=mod(floor(u.y),2.)*.5;
    vec2 cell=fract(u),e=min(cell,1.-cell),g=max(vec2(.001),fwidth(u));
    vec2 lines=(1.-smoothstep(vec2(.001),.003+g,e))*min(vec2(1.),.011/g);
    float grain=hash(floor(p*217.));
    vec3 col=vec3(.103,.154,.206)*(.81+.22*hash(floor(u))+.16*grain-.44*max(lines.x,lines.y));
    vec3 surf=texture2D(finishes,p*vec2(.264,.243)).rgb;
    col*=.72+.43*surf.r;
    // Alternating slate cuts. Fade the tiny flecks into the tile colour
    // near the horizon so the floor stays steady while orbiting the ring.
    vec2 slab=floor(u);
    float speck=smoothstep(.81,.99,grain)*(1.-smoothstep(.008,.072,max(g.x,g.y)));
    vec3 flake=mix(vec3(.085,.156,.209),vec3(.212,.169,.107),hash(slab));
    col+=flake*speck+.048*pow(surf.r,3.)*vec3(.78,.93,1.);
    col*=.93+.11*hash(slab+51.);
    // Brass-inlaid oak border separates the polished stone promenade
    // from the ring. The long grain tracks the direction of travel.
    vec2 frame=q-vec2(11.89,11.52);
    float edge=max(frame.x,frame.y),gap=abs(edge),aa=clamp(fwidth(edge),.003,.14);
    float band=1.-smoothstep(.164,.164+aa,gap);
    vec2 axis=frame.x>frame.y?p.xy:p.yx;
    float oak=texture2D(finishes,axis*vec2(.74,.32)).g;
    col=mix(col,vec3(.36,.206,.114)*(.56+.68*oak),band);
    col+=vec3(.68,.48,.17)*(1.-smoothstep(.007,.012+aa,abs(gap-.14)))*min(1.,.045/aa);
    // Metallic diamonds in the guard strip around the competition floor.
    float inset=abs(fract(.85*axis.y)-.5)*.68+gap;
    col+=vec3(.49,.37,.17)*(1.-smoothstep(.064,.069+aa,inset))*band;
    vec2 pool=q-vec2(8.3,8.2);
    col+=vec3(.14,.21,.265)*exp(-dot(pool,pool)*.05);
    col+=vec3(.091,.126,.15)*exp(-.11*pow(abs(length(p)-9.),2.));
    float aisle=abs(q.x-3.48);
    if(p.y>7.1&&p.y<29.){
     if(q.x<3.56){
      col=mix(vec3(.073,.127,.18),vec3(.443,.052,.109),smoothstep(15.,22.,p.y))*(.61+.23*grain+.34*surf.b+.11*sin(p.y*1.7));
      col+=vec3(.055,.089,.12)*exp(-.34*pow(abs(q.x-2.28),2.));
      float braid=abs(fract(.71*p.y)-.5)*.82+abs(q.x-3.);
      col+=vec3(.136,.109,.048)*(1.-smoothstep(.02,.024+aa,abs(braid-.22)));
     }
     col+=vec3(.41,.28,.091)*(1.-smoothstep(.0,.036,aisle));
     col+=vec3(.79,.63,.29)*(1.-smoothstep(.001,.012,abs(q.x-3.36)));
     vec2 dotPos=vec2(aisle*2.5,mod(p.y-.5,1.96)-.98);
     col+=vec3(.55,.34,.117)*exp(-dot(dotPos,dotPos)*3.);
    }
    col*=1.-.80*boxShadow(vec2(q.x-7.16,p.y-14.8),vec2(2.25,.56));
    col*=1.-.69*boxShadow(vec2(q.x-7.,p.y-21.9),vec2(2.21,1.04));
    col*=1.-.83*boxShadow(p,vec2(9.49,9.1));
    vec2 reflection=max(q-vec2(9.48,9.07),0.);
    col+=vec3(.44,.31,.12)*exp(-length(reflection)*2.)*(.75+.36*grain);
    float aisleLight=exp(-.3*abs(8.2-q.x)-.46*abs(14.1-p.y));
    col+=vec3(.127,.19,.24)*aisleLight;
    // Recessed lighting in the entry bays with a short reflection on
    // the polished stone. Keep the view to the centre mat unobstructed.
    vec2 d=vec2(abs(q.x-7.)-1.64,p.y-20.39);
    col+=vec3(.32,.19,.083)*exp(-dot(d,d)*.59);
    col+=vec3(.13,.087,.04)*exp(-abs(d.x)*6.-abs(d.y)*.62)*(.5+surf.r);
    gl_FragColor=vec4(col,1.);
   }`
 }));
 stage.position.y=-.001;stage.rotation.x=-pi/2;room.add(stage);
 const waypoints=[];
 for(let side of [-1,1]){
  const marker=painted(room,[side*1.99,.008,19.2],2.32,2.42,0,(g,w,h)=>{
   g.fillStyle='#eccd8f';g.textAlign='center';
   g.font='bold 100px Arial';g.fillText(side>0?'FRUIT BAR':'TRAINER',256,224,488);
   g.save();g.translate(256,89);g.scale(side,1);
   g.fill(new Path2D('M-180 -11H88L68 -49L192 0L68 49L88 11H-180Z'));g.restore();
  },[512,256],true,true);waypoints.push(marker)
 }
 // A painted challenge mark sits in the existing entrance axis. The
 // whole lane remains open, with two corners pointing toward the ring.
 const pad=painted(room,[0,.012,duelZ],6.24,4.88,0,(g,w,h)=>{
  g.translate(w/2,h/2);g.textAlign='center';g.textBaseline='middle';
  const poly=new Path2D('M-378 -333 L378 -333 L488 -162 V162 L378 333 H-378 L-488 162 V-162 Z');
  g.fillStyle='#0b192b';g.fill(poly);g.strokeStyle='#cfaa64';g.lineWidth=7;g.stroke(poly);
  g.save();g.scale(.972,.955);g.lineWidth=2;g.stroke(poly);g.restore();
  for(const s of [-1,1]){
   g.save();g.scale(s,1);
   const color=s>0?'#c34550':'#398ae1';g.fillStyle=color;
   g.fill(new Path2D('M285 -42L405 -232 463 -148V148L405 232 285 42Z'));
   g.strokeStyle='#ffe9b9';g.lineWidth=8;
   g.stroke(new Path2D('M397 -106L340 0 397 106'));g.restore()
  }
  g.fillStyle='#ffdc90';g.font='900 245px Georgia,serif';g.fillText('1v1',0,-16,524);
  g.fillStyle='#fff3d6';g.font='bold 63px Arial';g.fillText('C H A L L E N G E',0,213,597);
  g.fillStyle='#d9b271';g.fill(new Path2D('M-116 -172 L0 -270 116 -172 0 -210 Z'))
 },[1024,768],true,true);
 pad.name='1v1 challenge mat';
 painted(ring,[0,.005,0],14.6,13,0,(g,w,h)=>{
  const gold='#d9bb7f',white='#eee4ca';
  g.translate(w/2,h/2);
  const wash=g.createRadialGradient(0,-90,60,0,0,900);
  wash.addColorStop(0,'#526d82');wash.addColorStop(.54,'#2f475f');wash.addColorStop(1,'#0f2037');
  g.fillStyle=wash;g.fillRect(-w/2,-h/2,w,h);
  function circle(radius,width,style){g.beginPath();g.arc(0,0,radius,0,tau);g.lineWidth=width;g.strokeStyle=style;g.stroke()}
  for(let i=0;i<2;i++){
   g.strokeStyle=['#ba9456','#8193a9'][i];g.lineWidth=i?2:6;
   const d=i?52:24;g.strokeRect(-w/2+d,-h/2+d,w-2*d,h-2*d)
  }
  for(const a of [-1,1])for(const b of [-1,1]){
   g.save();g.translate(a*w/2,b*h/2);g.scale(-a,-b);
   g.fillStyle=a===b?'#a63249':'#1971a3';g.fill(new Path2D('M0 0H292L0 292Z'));
   g.fillStyle=white;g.fill(new Path2D('M0 305L305 0H324L0 324Z'));g.restore()
  }
  circle(315,7,gold);circle(304,2,gold);circle(232,2,gold);
  for(const [txt,sign] of [['B O A R D W A L K',1],['B O X I N G   C L U B',-1]]){
   g.save();g.textAlign='center';g.textBaseline='middle';g.font='bold 52px Arial';g.fillStyle=white;
   let step=.129;
   for(let i=0;i<txt.length;i++){
    g.save();g.rotate(sign*(i-(txt.length-1)/2)*step);g.fillText(txt[i],0,-sign*268);g.restore()
   }
   g.restore()
  }
  crest(g,0,8,204,gold);
  for(const side of [-1,1]){
   g.save();g.scale(side,1);
   g.fillStyle=gold;g.fill(new Path2D('M264 -22L270 -6L293 0L270 6L264 22L258 6L238 0L258 -6Z'));
   for(let k=0;k<3;k++){
    const len=295-k*52,cy=k*31-26;
    g.fill(new Path2D('M344 '+cy+'h'+len+'l-26 11H344Z'))
   }
   g.restore()
  }
  // Canvas weave, hem, slight print wear. All baked once, mip-filtered at distance.
  for(let i=-h/2;i<h/2;i+=3){g.fillStyle='#141e2912';g.fillRect(-w/2,i,w,1)}
  for(let i=-w/2;i<w/2;i+=3){g.fillStyle='#ffffff0a';g.fillRect(i,-h/2,1,h)}
  // Reinforced sewn hem and a double line of contrast stitching.
  g.setLineDash([7,6]);g.lineWidth=2;
  for(const offset of [37,46]){
   g.strokeStyle=offset===37?'#f4e4c997':'#0c243caa';
   g.strokeRect(offset-w/2,offset-h/2,w-2*offset,h-2*offset)
  }
  let seed=615;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  for(let i=0;i<5400;i++){g.fillStyle=i%3?'#ffffff0d':'#14213221';g.fillRect(w*(rand()-.5),h*(rand()-.5),1+8*rand(),.5+2.5*rand())}
 },[1536,1368],true);
 return aspect=>{
  const width=cut(aspect*3.72,1.19,3.16);
  for(const mark of waypoints){
   mark.position.x=Math.sign(mark.position.x)*(.81+width)*.5;
   mark.scale.x=(width-.81)/2.32;
   mark.scale.y=.75+.25*mark.scale.x
  }
 }
}
// Broad lamps use view-facing quads with a soft core. Render the beams
// analytically in one transparent pass, rather than intersecting solid cones.
function lighting(room,steel,led,accents){
 const positions=[],uv=[],colors=[];
 function lamp(x,y,z,r,c){
  for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){
   positions.push(x,y,z);uv.push(u*r,v*r,r);colors.push(c>>16,c>>8&255,c&255)
  }
 }
 for(const args of accents)lamp(...args);
 const circle=(i,y,r)=>[Math.cos(i*pi/24)*r,y,Math.sin(i*pi/24)*r];
 for(let i=0;i<48;i++){
  // The curved truss and all the lamp housings are instanced in arenaDeck.
  if(i%6===0)steel.tube(...circle(i,13.87,8.38),...circle(i,15.6,8.38),.048,.048,rim,5);
  const [x,,z]=circle(i,13.69,8.41);
  const c=i%12<6?0xffe6b8:0xbbe8ff;
  lamp(x*.973,13.33,z*.973,1.5,c)
 }
 for(const s of [-1,1]){
  for(let i=-5;i<=5;i++){
   for(const [x,z,h,col] of [[i*5.86,s*(halfZ-2.45),13.06,s>0?0xff9153:0x75dbff],[s*(halfX-2.32),i*5.48,13.05,s>0?0x64dcfa:0xffb761]]){
    for(let k=-1;k<=1;k++){
     const ax=x+(Math.abs(x)>halfX-2.6?0:k*.49),az=z+(Math.abs(x)>halfX-2.6?k*.49:0);
     lamp(ax*.996,h-.13,az*.996,k?1.4:3.2,col)
    }
   }
  }
  for(let i=1;i<11;i++){
   const z=7.51+i*1.96;
   steel.tube(3.48*s,.01,z,3.48*s,.031,z,.108,.108,rim);
   led.tube(3.48*s,.033,z,3.48*s,.038,z,.07,.07,0xffedb7);
   lamp(3.48*s,.052,z,.30,0xffcc77)
  }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.BufferAttribute(new Float32Array(positions),3));
 geo.setAttribute('glow',new T.BufferAttribute(new Float32Array(uv),3));
 geo.setAttribute('hue',new T.BufferAttribute(new Uint8Array(colors),3,true));
 const halos=new T.Mesh(geo,new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms:{pulse:{value:1}},
  vertexShader:`
   attribute vec3 glow,hue;varying vec2 t;varying vec3 c;
   void main(){
    t=glow.xy/glow.z;c=hue;vec4 p=modelViewMatrix*vec4(position,1.);
    p.xy+=glow.xy;gl_Position=projectionMatrix*p;
   }`,
  fragmentShader:`
   varying vec2 t;varying vec3 c;uniform float pulse;
   void main(){
    float q=dot(t,t);
    float flare=.13*exp(-q*4.)+.34*exp(-q*26.)+.68*exp(-q*230.)+.15*exp(-t.y*t.y*720.-t.x*t.x*8.);
    gl_FragColor=vec4(c,min(1.,flare*pulse));
   }`
 }));
 halos.renderOrder=4;room.add(halos);
 const rays=new T.Mesh(new T.SphereGeometry(12,32,18),new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{factor:{value:1}},
  vertexShader:`
   varying vec3 wp;void main(){wp=position;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}
  `,
  fragmentShader:`
   varying vec3 wp;uniform float factor;
   void main(){
    if(!gl_FrontFacing&&length(cameraPosition)>12.)discard;
    vec3 dir=normalize(wp-cameraPosition);
    float r=0.;
    for(int i=0;i<4;i++){
     vec3 source=vec3(i<2?-5.82:5.82,8.75,mod(float(i),2.)==0.?-5.82:5.82);
     vec3 axis=normalize(vec3(-.73*source.x,-7.65,-.85*source.z));
     vec3 off=cameraPosition-source;
     float den=dot(dir,axis);
     float d=dot(off,axis),x=(d*den-dot(off,dir))/max(.001,1.-den*den);
     float t=clamp(d+den*x,0.,9.9);
     float width=.31+.174*t;
     float s=length(off+dir*max(x,0.)-axis*t);
     r+=exp(-s*s/(width*width))*(1.-smoothstep(5.,9.9,t))*(1.-.062*t)*smoothstep(0.,.62,x);
    }
    gl_FragColor=vec4(.72,.86,1.,r*.21*factor);
   }`
 }));
 // Back surfaces only would hide beams behind set dressing. Keep the volume
 // on the entry shell when looking in from the foyer.
 rays.material.forceSinglePass=true;
 rays.visible=true;room.add(rays);
 return (cheer,on)=>{
  halos.material.uniforms.pulse.value=1+.21*cheer;
  rays.material.uniforms.factor.value=on?.76:1
 }
}
function corners(room,masks){
 turnbuckles(masks);
 const weak=batch(),gates=batch();
 for(let s of [-1,1]){
  for(let axis of [0,1]){
   for(let j=0;j<4;j++){
    const height=1.375+j*.346;
    const p=t=>axis?[s*6.86,height-.097*(1-t*t),6.12*t]:[6.86*t,height-.097*(1-t*t),s*6.12];
    const c=[0x224c82,0xf7ecd9,0xa02c39,0xe1d9ca][j];
    for(let k=-8;k<8;k++){
     const piece=!axis&&s===1&&(k< -6||k>=6)?gates:weak;
     piece.tube(...p(k/8),...p((k+1)/8),.038,.038,c,8)
    }
    if(!axis&&s===1&&j===0)for(const d of [-1,1]){
     const x=d*6.86*.75;
     weak.tube(x,.96,6.12,x,2.43,6.12,.061,.061,midnight,10);
     weak.tube(x,2.387,6.12,x,2.46,6.12,.071,.06,gold,10)
    }
    for(const k of [-.51,0,.51]){
     weak.tube(...p(k-.014),...p(k+.014),.045,.045,0xf7eaca,8);
     if(j<3){const a=p(k);weak.tube(...a,a[0],a[1]+.346,a[2],.017,.017,0xcdb487,6)}
    }
   }
   const at=axis?[s*7.34,.446,0]:[0,.446,s*6.543],angle=axis?s*pi/2:s===1?0:pi;
   painted(room,at,axis?12.99:14.64,.51,angle,(g,w,h)=>{
    g.fillStyle='#111927';g.fillRect(0,0,w,h);
    g.textAlign='center';g.fillStyle='#ffdea0';g.font='bold 44px Arial';
    g.fillText('B O A R D W A L K     •     B O X I N G   C L U B',w/2,53);
    for(const a of [-1,1]){
     crest(g,w/2+a*636,42,37,'#e9c58c');
     g.fillStyle='#bc975d';g.fillRect(w/2+a*781-80,38,160,4)
    }
   },[2048,80]).name='Apron lettering'
  }
 }
 finishBatch(weak,masks,'rope');
 const gate=finishBatch(gates,masks,'rope');
 gate.name='Canvas entrance ropes';gate.visible=false;return gate
}

// Broadcasts are display snapshots. They carry no authority over scores, HP, rewards or wearables.
// Map authoritative combat units to the larger stage equally for both
// cameras. Physics and cast timing stay in the match coordinate system.
// Keep even the diagonal corner posts beyond the fighters’ soles. The
// foreground model and its camera use this same uniform world scale.
const scale=1.85, deck=.96;
const school12=new Set(['storm','tide','steel','shell','claw','spirit','magma','frost']);
 const id12=n=>Number.isInteger(n)&&n>=0&&n<=65535;
 function track12(body){
  const v=body.throw12;
  if(v&&!(Array.isArray(v)&&v.length===9&&v.every((n,i)=>Number.isFinite(n)&&Math.abs(n)<(i<3?7:1.01))))body={...body,throw12:null};
  const a=body.cast12;
  if(!a)return body;
  if(Array.isArray(a)&&a.length===6&&id12(a[0])&&[0,1,2].includes(a[1])&&school12.has(a[2])
   &&Number.isFinite(a[3])&&Math.abs(a[3])<5&&Number.isFinite(a[4])&&a[4]>.01&&a[4]<4&&[0,1].includes(a[5]))return body;
  return {...body,cast12:null}
 }
 function validFx12(f){
  return school12.has(f?.el)&&[f.x,f.y,f.z??0,f.w].every(x=>Number.isFinite(x)&&Math.abs(x)<7)
    &&(f.id==null||id12(f.id))&&(f.r==null||Number.isInteger(f.r)&&f.r>=0&&f.r<=5)
    &&(f.phase==null||['charge','flight','hit'].includes(f.phase))
    &&[f.dx??0,f.dz??0,f.p??0].every(n=>Number.isFinite(n)&&Math.abs(n)<2)
 }
function verify(d,api){
 if(!d||typeof d.id!=='string'||!/^(duel|training)\d{1,18}$/.test(d.id)||!Array.isArray(d.fighters)||d.fighters.length!==2)return null;
 for(const o of d.fighters)if(!api.valid(o?.hero)||!/^[\w -]{0,35}$/.test(o.name)||![o.x,o.y,o.z??0,o.yaw,o.size,o.hp,o.t,o.flash].every(Number.isFinite)||Math.abs(o.x)>4.4||Math.abs(o.y)>3||Math.abs(o.z??0)>4.25||o.size<.2||o.size>2.6||Math.abs(o.t)>1000)return null;
 return {call:Number.isInteger(d.call)&&d.call>=1&&d.call<=5?d.call:0,id:d.id,end:d.end===1||d.end===2||d.end===3?d.end:0,live:!!d.live,ultImpact:d.ultImpact===true,fighters:d.fighters.map(track12),received12:performance.now(),
 fx:Array.isArray(d.fx)?d.fx.slice(0,4).filter(validFx12):[]}
}
function spectator(hall,api,camera){
 const H=api.H,E=H._e,mount=group(hall.room,0,deck,0);
 mount.scale.setScalar(scale);
 let generation=0,match='',actors=[],effects=[],sampleTime=0,animationTime=0,fail=0;
 function clear(){
  generation++;match='';actors=[];effects=[];sampleTime=animationTime=0;
  for(const c of [...mount.children])free(c)
 }
 function body(A,dynamic){
  const geo=new T.BufferGeometry();
  geo.setAttribute('uv',new T.BufferAttribute(A.uv,2));geo.setIndex(new T.BufferAttribute(A.idx,1));
  geo.setAttribute('position',new T.BufferAttribute(dynamic?.outP||A.pos,3));
  if(dynamic?.outN||A.nrm)geo.setAttribute('normal',new T.BufferAttribute(dynamic?.outN||A.nrm,3));else geo.computeVertexNormals();
  const model=new T.Mesh(geo,uniformMaterial(A));
  model.castShadow=!!dynamic;model.receiveShadow=true;
  model.frustumCulled=false;model.matrixAutoUpdate=false;mount.add(model);return model
 }
 // Identical curved guard, viewport-independent. This scene uses one mesh
 // per guarding fighter, tucked under the same scale as the combat bodies.
 function shieldNode67(){
  const f=E.guardShape67(),geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(f.pos,3));
  geo.setAttribute('uv',new T.BufferAttribute(f.uv,2));
  geo.setIndex(new T.BufferAttribute(f.ix,1));
  const mesh=new T.Mesh(geo,new T.ShaderMaterial({
   transparent:true,depthWrite:false,premultipliedAlpha:true,side:T.DoubleSide,
   uniforms:{state:{value:new V(0,0,1)}},
   vertexShader:'varying vec2 panel; void main(){panel=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:f.frag
  }));
  // Keep the glass guard legible from edge-on seats on either side.
  const edge=new T.BufferGeometry(),points=[];
  for(let j=0;j<64;j++){
   const point=(k,r,z)=>{
    const t=k*tau/64,y=Math.cos(t)*r;
    return [Math.sin(t)*r*(1+.138*y),y,z]
   };
   for(let n=0;n<4;n++){
    const side=(k,l)=>point(k,1+.03*Math.cos(l*pi/2),.036*Math.sin(l*pi/2));
    points.push(...side(j,n),...side(j+1,n),...side(j+1,n+1),...side(j,n),...side(j+1,n+1),...side(j,n+1))
   }
  }
  edge.setAttribute("position",new T.BufferAttribute(new Float32Array(points),3));
  const rim=new T.Mesh(edge,new T.MeshBasicMaterial({transparent:true,opacity:.88,depthWrite:false,side:T.DoubleSide,color:0xa8faff}));
  rim.scale.set(.405,.527,.405);rim.position.z=-.132;mesh.add(rim);
  mesh.name='Ringside guard';mesh.material.forceSinglePass=true;mount.add(mesh);return mesh
 }
 function defend67(a,M){
  if(!a.guard||a.name==='ko'){if(a.shield67)a.shield67.visible=false;return}
  const o=a.shield67??=shieldNode67();
  const [x,y,z,h]=E.guardAnchor67(a,M);
  o.visible=true;o.rotation.y=a.yaw;o.scale.setScalar(h);o.position.set(x,y,z);
  o.children[0].material.color.setHex(a.low12?0xffb14c:0xafffff);
  o.material.uniforms.state.value.set(performance.now()*.0028,a.low12?1:0,1.12)
 }
 function follow(w,a,M,th){
  const [p,d,z]=th?[th.slice(0,3),th.slice(3,6),th.slice(6)]:E.place(a,w,M),W=w.W,gy=W.lo+(W.hi-W.lo)*w.grip,k=w.len*a.size/(W.hi-W.lo);
  const [h,j]=E.handleCenter(w,gy),dir=new V(...d),up=new V(...z),x=new V().crossVectors(dir,up);
  const q=w.mesh516??=body(W);
  w.tipAt??=[0,0,0];for(let n=0;n<3;n++)w.tipAt[n]=p[n]+d[n]*w.len*a.size*(1-w.grip);
  q.visible=!w.gone;
  const t=new V(...p).addScaledVector(dir,-gy*k).addScaledVector(x,-h*k).addScaledVector(up,-j*k);
  q.matrix.makeBasis(x.multiplyScalar(k),dir.multiplyScalar(k),up.multiplyScalar(k)).setPosition(t);
  q.matrixWorldNeedsUpdate=true
 }
 // A fixed pool keeps cast artwork bounded. The guest uses the same eight
 // elemental renderers as the duel, with the local camera facing the art.
 function sprite12(){
  const canvas=document.createElement('canvas');canvas.width=270;canvas.height=240;
  const ctx=inkContext517(canvas);
  if(!ctx)return false; // Cache the failed slot until the next match.
  const map=new T.CanvasTexture(canvas);
  map.generateMipmaps=false;map.minFilter=map.magFilter;map.colorSpace=T.SRGBColorSpace;
  const node=new T.Mesh(new T.PlaneGeometry(1,1).translate(0,.1875,0),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,toneMapped:false}));
  node.renderOrder=5;node.name='Ringside spell';mount.add(node);
  return {ctx,node,map}
 }
 function magic12(d,dt,now){
  const age=(now-d.received12)*.001;
  for(let j=0;j<Math.max(effects.length,d.fx.length);j++){
   const f=d.fx[j];
   let slot=effects[j];
   if(!f||!actors.length||age>.38){
    if(slot)slot.node.visible=false;
    continue
   }
   slot??=effects[j]=sprite12();
   if(!slot)continue;
   const {ctx,node,map}=slot;
   const phase=f.phase||'flight',hit=phase==='hit',i=f.i===1?1:0;
   const side=d.fighters[i],target=d.fighters[1-i];
   const actor=actors[i].a,dx=f.dx??target.x-side.x,dz=f.dz??(target.z||0)-(side.z||0);
   const c=camera.matrixWorld.elements;
   const facing=dx*c[0]+dz*c[2]<0?-1:1;
   const heading=Math.sign(dx*c[0]+dz*c[2])||1;
   const turn=phase==='flight'?Math.atan2((dx*c[4]+dz*c[6])*heading,Math.max(.12,Math.abs(dx*c[0]+dz*c[2]))):0;
   const pos=node.position,key=f.id??f.el;
   const k=slot.key!==key||!node.visible||hit?1:1-Math.exp(-dt*26);
   slot.key=key;
   // During gathering bind to the observer's actual fingertip or blade,
   // rather than a screen coordinate from the other player's device.
   const guard=actors[1-i].a.shield67;
   const point=phase==='charge'&&actor.cast?api.palm12(actor,side.hero,f.ult):
     hit&&f.block&&guard?.visible?guard.position:null;
   pos.x+=((point?.x??f.x)-pos.x)*k;
   pos.y+=((point?.y??f.y)-pos.y)*k;
   pos.z+=((point?.z??f.z??0)-pos.z)*k;
   const tier=f.r??2,large=!!f.ult,low=!large;
   const p=cut((f.p??.45)+age/(hit?(large?(f.block?.6:1.15):.35):.44),0,1);
   const loc={x:135,y:165};
   ctx.clearRect(0,0,270,240);
   node.visible=window.TYUltimateFX.draw(ctx,{hero:side.hero,element:f.el,rarity:tier,
     seed:1+(f.id||0)%97,phase,p,t:now*.001,facing,heroHeight:100/[.67,.77,.87,.98,1.1,1.25][tier],
     origin:loc,position:loc,impact:loc,low,poseidonMythic:large&&side.hero==='poseidon-sovereign-of-the-endless-sea',
     outcome:f.block?'block':'hit'});
   if(!node.visible)continue;
   if(hit&&f.block&&p<1){
    // A quick deflection ripple remains visible from seats edge-on to the shield.
    ctx.save();ctx.translate(loc.x,loc.y);ctx.globalAlpha=(1-p)*.95;
    ctx.lineWidth=4*(1-p)+1;ctx.strokeStyle='#d2ffff';ctx.shadowBlur=7;ctx.shadowColor='#3cffff';
    const r=12+48*Math.sqrt(p);
    ctx.beginPath();ctx.arc(0,0,r,0,tau);ctx.stroke();
    ctx.beginPath();
    for(let b=0;b<12;b++){
     const x=r*(b%2?.86:.67);
     ctx.rotate(tau/12);ctx.moveTo(x,0);ctx.lineTo(r*1.16,0)
    }
    ctx.stroke();ctx.restore()
   }
   const size=side.size*(large?.72:phase==='charge'?.29:hit?.47:.42);
   node.scale.set(2.7*size,2.4*size,1);
   node.quaternion.copy(camera.quaternion);node.rotateZ(turn);
   node.material.opacity=(hit?.94:1)*cut((.38-age)/.12,0,1);
   map.needsUpdate=true
  }
 }
 function pose12(a,o,age,dt){
  const info=o.cast12;
  if(!info||age>.35){a.cast=null;a.castId12=null;return}
  const [id,k,el,t,rel,n]=info;
  if(id!==a.castId12){
   a.castId12=id;
   a.cast=api.cast12(o.hero,k,el,rel,n)
  }
  if(a.cast)a.cast.t=Math.max(0,t+Math.min(.12,age)-dt)
 }
 function draw(d,dt){
  if(!d){if(match)clear();return}
  const id=d.id+(d.podium?'-podium-':'-')+d.fighters.map(o=>o.hero).join('|');
  if(match!==id){
   if(performance.now()<fail)return;
   clear();match=id;const token=generation;
   Promise.all(d.fighters.map(o=>H.load(o.hero))).then(data=>{
    if(token!==generation)return;
    actors=data.map((A,i)=>{
     const a=E.makeActor(A),{x,y,z=0,yaw,size}=d.fighters[i];Object.assign(a,{plant:true,x,y,z:z??0,yaw,size});
     if(d.podium)Object.assign(a,{x:0,y:0,yaw:0,size:1.378});
     H.play(a,'idle',{loop:true});H.step(a,.01);E.skinCPU(a);api.weapon(a,d.fighters[i].hero);
     const mesh=body(A,a),halo=new T.Mesh(new T.CircleGeometry(.46,32),footfall());
     halo.material.color.setHex(accents[i]);halo.receiveShadow=true;halo.rotation.x=-pi/2;mount.add(halo);
     return {mesh,a,halo,M:new Float32Array(16)}
    })
    // The spectator renderer owns its own pair. Give the strike solver
    // those two bodies and moving roots, with no links to the local fight.
    if(!d.podium&&actors.length===2){
     const act=actors.map(o=>o.a),[left,right]=act;
     left.ringside23=right.ringside23={act,
      get px(){return left.x},get pz(){return left.z},
      get exs(){return right.x},get ezs(){return right.z}
     }
    }
   }).catch(()=>{if(token===generation){fail=performance.now()+3500;clear()}})
  }
  const step=1/(compactHall?60:120);
  sampleTime+=dt;animationTime+=dt;
  if(sampleTime+.0005<step)return;
  sampleTime=Math.min(step,Math.max(0,sampleTime-step));
  dt=Math.min(animationTime,.10);animationTime=0;
  actors.forEach(({mesh,a,halo,M},i)=>{
   const o=d.fighters[i],newMove=o.name!==a.name;
   // A freshly witnessed result gets one salute. A champion loaded from a
   // previous result or a late-joining spectator stays in a quiet pose.
   const salute=d.ceremony12&&performance.now()-d.ceremony12<2200;
   if(salute&&!a.saluted12){
    a.saluted12=true;H.play(a,'victory',{blend:.12})
   }
   if(d.podium){halo.material.color.setHex(gold);halo.material.opacity=.52}
   if(newMove&&!salute)H.play(a,o.name,{loop:/^(walk|idle|rest|block)$/.test(o.name),blend:.06});
   if(!d.podium&&(newMove||Math.abs(a.t-o.t)>.18))a.t=Math.max(0,o.t);
   const alpha=1-Math.exp(-dt*23),turn=o.yaw-a.yaw;
   for(const k of ['x','y','z','size'])a[k]+=((o[k]??0)-a[k])*alpha;
   a.yaw+=Math.atan2(Math.sin(turn),Math.cos(turn))*alpha;
  });
  // Interpolate both roots before either attack samples its opponent.
  actors.forEach((actor,i)=>{
   const {mesh,a,halo,M}=actor,o=d.fighters[i];
   if(i===0&&d.playerName){
    if(!actor.namePlate){
     actor.namePlate=board(mount,0,0,0,1.5,.32,d.playerName,'',0,'#fff7c8',384).plate;
     actor.namePlate.name=d.playerName
    }
    actor.namePlate.position.set(a.x,a.y+1.76*a.size+.14,a.z);
    actor.namePlate.quaternion.copy(camera.quaternion);
   }
   if(!d.podium){
    const b=actors[1-i]?.a,x=b?.x-a.x,z=b?.z-a.z,r=Math.hypot(x,z);
    a.plane11=r>.045?{x:x/r,z:z/r}:{x:Math.sin(a.yaw),z:Math.cos(a.yaw)};
    a.baseX11=a.x;a.baseZ11=a.z;a._to=a.yaw
   }
   const age=(performance.now()-d.received12)*.001;
   pose12(a,o,age,dt);
   a.low12=!!o.low12;a.guard=!!o.guard&&age<.52;
   H.step(a,dt);E.skinCPU(a);E.modelM(a,M);
   mesh.geometry.attributes.position.needsUpdate=true;mesh.geometry.attributes.normal.needsUpdate=true;
   mesh.matrix.fromArray(M);mesh.matrixWorldNeedsUpdate=true;
   mesh.material.color.setRGB(...(a.A.tier516||[1,1,1])).multiplyScalar(1+cut(o.flash,0,.55));
   for(const w of a.attach||[])follow(w,a,M,age<.38&&a.attach[0]===w?o.throw12:null);
   defend67(a,M);
   halo.position.set(a.x,.026,a.z);halo.scale.setScalar(o.casting||o.name==='ultimate'?1.4+.25*Math.sin(performance.now()*.03):.83)
  });
  magic12(d,dt,performance.now());
 }
 return {draw,clear,dispose(){clear();mount.removeFromParent()}}
}
// Keep the crowd on a continuously running clock, even between hits and
// across missed packets. Crossfade just the steady middle of the recording.
const standsCache12=new WeakMap();
function crowdLoop12(ctx,input){
 const hz=input.sampleRate,head=Math.floor(.88*hz),overlap=Math.floor(.62*hz);
 const size=Math.floor(3.52*hz),loop=ctx.createBuffer(input.numberOfChannels,size,hz);
 if(head+size+overlap>input.length)return input;
 for(let k=0;k<loop.numberOfChannels;k++){
  const a=input.getChannelData(k),out=loop.getChannelData(k);
  out.set(a.subarray(head,head+size));
  for(let i=0;i<overlap;i++){
   const phase=(Math.PI*.5)*i/(overlap-1);
   out[i]=a[head+size+i]*Math.cos(phase)+out[i]*Math.sin(phase)
  }
 }
 return loop
}
function standsAudio12(ctx,prefs,mix,voice){
 if(!ctx||ctx.state==='closed')return;
 const files=standsCache12.get(ctx)||new Map();
 standsCache12.set(ctx,files);
 const gain=()=>{
  const bus=ctx.createGain();bus.gain.value=0;bus.connect(ctx.destination);return bus
 };
 const crowd=gain(),mic=gain(),rounds=new Map();
 let bed,line,pending,current='',closed=false,swell=0,lastSurge=-Infinity,wasImpact=false,wasFinish=false;
 function load(key){
  if(files.has(key))return files.get(key);
  const url=key==='crowd'?'boardwalk/applause516.mp3':voice.dir+voice.files[key];
  const job=voice.buf[key]?Promise.resolve(voice.buf[key]):fetch(url,{cache:'force-cache'})
   .then(r=>{if(!r.ok)throw Error();return r.arrayBuffer()})
   .then(b=>ctx.decodeAudioData(b))
   .then(b=>key==='crowd'?crowdLoop12(ctx,b):b)
   .catch(()=>{files.delete(key);return null});
  files.set(key,job);return job
 }
 const buffers={};
 function warm(){
  if(closed)return;
  for(const key of ['three','two','one','fight','ultimate','ko','crowd'])if(!buffers[key]){
   load(key).then(b=>{
    if(!b||closed)return;
    buffers[key]=b;
    if(key!=='crowd'||bed)return;
    bed=ctx.createBufferSource();bed.buffer=b;bed.loop=true;bed.connect(crowd);bed.start()
   })
  }
 }
 function volume(bus,v,lag){
  if(bus.target===v)return;
  bus.target=v;
  const t=ctx.currentTime,g=bus.gain;
  if(v===0){g.cancelScheduledValues(t);g.setValueAtTime(0,t)}
  else g.setTargetAtTime(v,t,lag)
 }
 function stopLine(){
  pending=null;
  if(line){const src=line;line=null;src.onended=null;src.stop();src.disconnect()}
 }
 const master=()=>!document.hidden&&!prefs.muted&&mix.on?cut((prefs.master??80)/100,0,1):0;
 function speak(key){
  if(!master()||!mix.ann||ctx.state!=='running')return;
  if(key==='ultimate'&&(line||pending))return;
  pending={key,until:performance.now()+340}
 }
 function play(){
  if(!pending)return;
  if(performance.now()>pending.until){pending=null;return}
  const buf=buffers[pending.key];if(!buf)return;
  stopLine();
  const src=ctx.createBufferSource();line=src;src.buffer=buf;src.connect(mic);
  src.onended=()=>{if(line===src)line=null;src.disconnect()};
  src.start()
 }
 function watch(d){
  if(!d)return;
  if(current!==d.id){stopLine();current=d.id;warm()}
  if(!rounds.has(d.id)){
   if(rounds.size>=32)rounds.delete(rounds.keys().next().value);
   rounds.set(d.id,{count:4,live:false,ult:false,last:-Infinity,ko:false})
  }
  const state=rounds.get(d.id);
  if(d.end){
   if(!state.ko&&d.end!==3&&d.call===5)speak('ko');
   state.ko=true;return
  }
  if(state.ko)return;
  // Countdown values only move forward. A duplicate frame from the other
  // side of a duel or a late join cannot replay an earlier call.
  if(!state.live&&!d.live&&d.call>=1&&d.call<=3&&d.call<state.count){
   state.count=d.call;speak(['','one','two','three'][d.call])
  }
  if(d.live&&!state.live){
   state.live=true;
   if(d.call===4||state.count<4)speak('fight')
  }
  const ult=d.live&&d.fighters.some(o=>o.name==='ultimate');
  if(ult&&!state.ult&&ctx.currentTime-state.last>1.4){
   state.last=ctx.currentTime;speak('ultimate')
  }
  state.ult=ult
 }
 function update(d,active,key,fighting,localImpact=false){
  if(closed)return;
  if(fighting&&current){stopLine();current=''}
  if(d)watch(d);
  const m=master(),ann=m*mix.ann;
  if(!ann||ctx.state!=='running')stopLine();else play();
  volume(mic,ann,.012);
  const t=ctx.currentTime;
  const impact=localImpact||!!d?.ultImpact,finish=key==='finish';
  if(((impact&&!wasImpact)||(finish&&!wasFinish))&&t-lastSurge>1.1){
   lastSurge=t;swell=t+(finish?1.5:1.12)
  }
  wasImpact=impact;wasFinish=finish;
  const rise=Math.max(0,Math.min(1,(swell-t)/.42));
  const level=(active ? .17 : .075)+rise*.86;
  const v=m*mix.sfx*(prefs.effects??55)/100*level*(line ? .58 : 1);
  volume(crowd,v,v>crowd.target ? .13 : .45)
 }
 function hide(){
  if(document.hidden){stopLine();volume(crowd,0);volume(mic,0)}
 }
 document.addEventListener('visibilitychange',hide);
 warm();
 return {update,end:d=>{if(current===d.id)watch(d)},close(){
  closed=true;document.removeEventListener('visibilitychange',hide);
  stopLine();mic.disconnect();
  if(bed){bed.stop();bed.disconnect()}
  crowd.disconnect()
 }}
}

export function arenaFacade(env){
 const {scene,player,others,prefs,renderer,signal}=env,building=facade(scene),api=window.A516,doc=document.documentElement;
 const camera=new T.PerspectiveCamera(54,1,.07,125),peers=new Map(),models=new Map(),keys=new Set(),origin=new V(),goal=new V(),active=new AbortController();
 let hall,stage,local,inside=false,ended=false,fighting=false,menu,layer,msg,summary,tips,action,joy,stick,drag,angle=0,tilt=0,walk=[0,0],lastButtons=[],pose='walk',lastMode,actedAt=0,seat=0,calls=0,fade=0,lastBeat='',viewId='',mood=0,backoff=0,ranking,rankLoop,pvpLoop,eye,focus,fov,prev=0,stands,stopped=false;
 const auto=sprintLatch(),air={v:0,age:0,lift:0,land:0,flying:false};
 let feet=0,path=null,queued=false,locked=false,jumpButton;
 function resetFlight(y){
  feet=y;path=null;queued=false;
  air.v=air.age=air.lift=air.land=0;air.flying=false
 }
 let turn=0,look=0,boom=0,revision=-1,padIndex=null,help=false,zoom=0,zoomTarget=0;
 let cup657=null,cupState657=null,sipStart657=0;
 const cupAnchor657=new V();
 function clearCup657(){
  if(local?.model) {local.model.group.userData.cup149=false;local.model.group.userData.sip150=0}
  if(cup657)free(cup657);
  cup657=null
 }
 function setCup657(value){
  const key=value?.drink;
  if(cupState657?.drink!==key&&!sipStart657)clearCup657();
  cupState657=value
 }
 function drawCup657(now){
  const grip=local?.model;
  if(!grip)return;
  const drinking=sipStart657>0&&now-sipStart657<830;
  if(sipStart657&&!drinking){sipStart657=0;clearCup657()}
  if(!drinking&&(!cupState657?.drink||cupState657.until<Date.now()||fighting||observer||air.flying)){
   if(cup657)clearCup657();
   return
  }
  if(!cup657)cup657=fruitCup657(hall.room,cupState657?.drink);
  if(!cup657)return;
  const phase=drinking?now-sipStart657:0;
  const amount=Math.max(0,Math.min(1,phase/215,(830-phase)/190));
  grip.group.userData.cup149=true;grip.group.userData.sip150=amount*amount*(3-2*amount);
  cup657.visible=!!local.pivot.visible&&!!grip.group.userData.showCup149;
  if(!cup657.visible)return;
  grip.grip(cupAnchor657);cup657.position.copy(cupAnchor657);cup657.position.y+=.02;
  cup657.rotation.order='YXZ';cup657.rotation.set(-.32*amount,local.pivot.rotation.y,0)
 }
 const node=(parent,tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;parent?.append(e);return e};
 const btn=(p,t,f,cls)=>{const b=node(p,'button',cls,t);b.type='button';b.onclick=async()=>{if(b.disabled)return;try{b.disabled=true;await f()}catch(e){hint(e.message||'Please try again')}finally{b.disabled=false}};return b};
 const blocked=()=>!!document.querySelector('#bw.choosing18,#bw .bws-chat:not([hidden]),#bw .bw-pan');
 const mounted=()=>document.querySelector('.bw-pad-keys,.bw6-dialog[open],#wvDialog516[open]')||blocked()||doc.classList.contains('ashop516')||api.busy()||document.querySelector('.askwrap.open,.hdwrap.open,.t2-sheet[aria-modal=true]');
 function release(){
  queued=false;auto.reset();walk=[0,0];keys.clear();endLook();stick=pinch=null;fingers.clear();turn=look=0;
  if(joy)joy.style.transform=''
 }
 function hint(line,controls=false){
  if(!inside)return;help=controls;msg.textContent=line;clearTimeout(fade);
  fade=setTimeout(()=>{help=false;msg.textContent=''},3900)
 }
 function instructions(){
  const key=BWPad.hint('interact','E');
  return key?(BWPad.mode()==='pad'?'Left stick to move  ·  Right stick to look':'WASD to move  ·  Drag to look')+'  ·  '+BWPad.hint('jump','Space')+' to jump  ·  '+key+' to interact':'Move with the stick. Tap Jump near the ropes to enter.'
 }
 let refreshDuel=null;
 function hide(){refreshDuel=null;help=false;calls++;menu.hidden=true;menu.replaceChildren();release();msg.textContent=''}
 function card(title,detail){
  hide();menu.hidden=false;const header=node(menu,'header'),block=node(header,'div');
  node(block,'small',null,'THE ARENA');node(block,'h2',null,title);menu.setAttribute('aria-label','Arena · '+title);btn(header,'Close',hide);
  prompt.hidden=true;if(detail)node(menu,'p',null,detail);menu.scrollTop=0;header.lastChild.focus({preventScroll:true});return calls
 }
 function lane(t){const p=node(menu,'div','hgrid');for(let i=0;i<t.length;i+=2)btn(p,t[i],t[i+1]);return p}
 function localPos(x,y,z,yaw){
  resetFlight(y);const root=local.pivot;root.position.set(x,y,z);root.rotation.y=yaw;angle=yaw-pi;tilt=.158;boom=0;padIndex=null;release()
 }
 // Result screens can stay open for minutes. Ended packets must not
 // keep rewinding the fighters or take priority over a live match.
 let podium=null,openId='',localRound=0;
 const completed=new Set();
 function retire(id){
  if(!id)return;
  completed.add(id);
  if(completed.size>96)completed.delete(completed.values().next().value)
 }
 function finish66(id,hero,relay=true,celebrate=false){
  retire(id);openId='';
  if(!hero||!api.valid(hero)){podium=null;return}
  podium={ceremony12:celebrate?performance.now():0,id:id||'solo'+(++localRound),podium:true,relay:!!id&&relay,
   fighters:[{hero,x:0,y:0,yaw:0,size:1.378,t:0,name:'idle',flash:0,guard:false}],fx:[]}
 }
 function ground(){
  if(!inside)return;
  fighting=false;eye=null;pose='walk';doc.classList.remove('acombat516');hide();
  // Clear any lingering spectator zoom and held movement before the
  // first hall frame. Place the camera on the arena side of the exit.
  zoom=zoomTarget=boom=turn=look=0;
  localPos(0,0,spawnZ,pi);hall.masks.visible=true;
  env.audio?.arena516?.('hall');scores()
 }
 function fight(){if(!inside)return;fightLens=0;hide();stage.clear();retire(podium?.id);podium=null;openId="";fighting=true;env.audio?.arena516?.('fight');doc.classList.add('acombat516');eye=null;hall.masks.visible=true}
 function report737(error,phase){
  if(!signal.aborted)try{env.onFault?.('mission',error,'arena_'+phase)}catch{}
 }
 function safely737(fn){
  try{fn()}catch(error){report737(error,'release')}
 }
 function recover737(error,phase){
  report737(error,phase);
  if(phase==='frame')safely737(()=>renderer.resetState?.());
  if(arrival){
   const entry=arrival;arrival=null;
   safely737(()=>{player.pivot.position.copy(entry.origin);player.pivot.rotation.y=entry.yaw});
   safely737(()=>holdDoor(false))
  }else if(observer){
   safely737(()=>env.endObserver737?.());
   safely737(stopObserving);
   return inside
  }else if(inside){
   // Fighters render on a separate canvas. Retry the backdrop next
   // frame without ending, restarting or settling a live bout.
   if(phase==='frame'&&(fighting||api?.run))return true;
   leave(true)
  }else if(phase==='frame')return false;
  safely737(()=>env.notice?.('The Arena was interrupted. You can try again.'));
  return false
 }
 // One short-lived venue per facade. Only the static room and instanced
 // spectators may survive an exit. Never cache clients, matches or names.
 let visit124=0,pending124=null,spare124=null,expiry124=0,waiting124=null,staff124=null;
 function discard124(){
  clearTimeout(expiry124);
  const job=pending124,saved=spare124;
  pending124=spare124=null;
  if(job){
   job.steps.return();job.fans?.dispose();job.map?.dispose();
   if(job.room)free(job.room)
  }
  if(saved){saved.prewarm124?.abort();saved.releaseFans();free(saved.room)}
 }
 function reserve124(){
  if(!pending124){
   const job=pending124={};job.steps=bowl(job)
  }
  return pending124
 }
 function step124(job){
  const result=job.steps.next();
  if(result.done){
   pending124=null;spare124=result.value;
   expiry124=setTimeout(discard124,compactHall?12000:25000)
  }
 }
 function preheat124(){
  if(!api?.H||pending124||spare124||ended||signal.aborted)return;
  env.travel136?.();
  const job=reserve124();
  (async()=>{
   while(pending124===job){
    await turn124();
    if(pending124!==job||ended||signal.aborted)return;
    step124(job)
    if(spare124&&renderer.compile){
     // Prime the venue shader variants and textures while the exterior
     // camera still owns the screen. This never gates play on GPU fences.
     const saved=spare124;
     await turn124();
     if(spare124===saved&&!signal.aborted){
      const token=saved.prewarm124=new AbortController();
      const materials=new Set(),objects=[];
      saved.room.traverseVisible(node=>{
       if(!node.material||materials.has(node.material))return;
       materials.add(node.material);objects.push(node)
      });
      // Program preparation is per material. Avoid handing the driver a
      // whole arena's shaders, signs and maps in one browser task.
      const until=performance.now()+750;
      for(let i=0;i<objects.length&&performance.now()<until;i+=10){
       if(token.signal.aborted||signal.aborted||saved!==spare124)break;
       const batch=objects.slice(i,i+10);
       const root={traverse:fn=>batch.forEach(fn),traverseVisible(){}};
       await warm(root,{renderer,scene:saved.room,camera,signal:token.signal,limit:80});
       await turn124()
      }
     }
    }
   }
  })().catch(error=>{
   if(pending124===job){discard124();report737(error,'prewarm')}
  })
 }
 function take124(){
  try{
   if(!spare124&&!pending124)env.travel136?.();
   while(!spare124)step124(reserve124());
   clearTimeout(expiry124);
   const ready=spare124;spare124=null;ready.prewarm124?.abort();return ready
  }catch(error){discard124();throw error}
 }
 // The exterior avatar is already fitted and uploaded. Move its actual
 // group to the indoor pivot. world.body skips it while the hall owns pose.
 // An appearance update can replace player.model between any two frames.
 function returnLocal124(){
  const model=local?.model;
  if(!model)return;
  const g=model.group,data=g.userData;
  delete data.arenaLocal124;
  if(g.parent===local.pivot)g.removeFromParent();
  if(model===player.model){
   if(local.restY!=null)g.position.y=local.restY;
   delete data.bench;delete data.recoil669;
   data.cup149=false;data.sip150=0;
   player.pivot.add(g);model.act(null,0)
  }
  local.model=null;delete local.restY
 }
 function syncLocal124(){
  if(!local||local.model===player.model)return;
  returnLocal124();
  const model=player.model;
  if(!model)return;
  local.model=model;model.group.userData.arenaLocal124=true;
  local.pivot.add(model.group)
 }
 function clearRoom124(reuse){
  staff124?.abort();staff124=null;
  returnLocal124();
  stage?.dispose();
  for(const entry of models.values()){
   entry.talk?.remove();
   if(entry.coachLabel)free(entry.coachLabel);
   free(entry.pivot)
  }
  models.clear();
  if(!hall)return;
  if(reuse&&!ended&&!signal.aborted){
   hall.line24?.hide();hall.salute?.(null,scale,deck);
   hall.rank.draw('LEADERS','TODAY');
   spare124=hall;expiry124=setTimeout(discard124,compactHall?12000:25000)
  }else{hall.releaseFans();free(hall.room)}
 }
 function leave(force=false){
  if(!inside||(!force&&(fighting||observer)))return;
  refreshDuel=null;inside=false;stopped=true;clearInterval(pvpLoop);clearTimeout(rankLoop);clearTimeout(fade);
  // A failed effect must not keep the shell input lock or overlay.
  safely737(release);safely737(clearCup657);sipStart657=0;
  safely737(()=>stands?.close());stands=null;safely737(()=>env.audio?.arena516?.(''));
  doc.classList.remove('ah516','acombat516');
  safely737(()=>api.leave());layer?.remove();
  safely737(()=>env.discover22?.release?.());
  safely737(()=>clearRoom124(!force));
  window.dispatchEvent(new CustomEvent('boardwalk-hall-change',{detail:{inside:false}}));
  // The stage closure owns the mount and its entire parent scene.
  stage=local=hall=null;calls++
 }
 function place(where,watch){
  if((where==='sit'||where==='rail')&&closedBout('ringside'))return;
  if(!inside)return;
  hide();actedAt=0;pose=where;viewId=watch||'';
  // Spectator seats 5166. The old alternation placed consecutive
  // visitors 45 metres apart on opposite sides of the upper gallery.
  // The two staggered rows share one viewing section between stairways.
  // Both the rendered avatar and voice use the actual reserved position.
  if(where==='sit'||where==='rail'){
   const ids=[...others.keys(),api.user].sort(),i=Math.max(0,ids.indexOf(api.user))%10;
   const now=performance.now(),rail=where==='rail';
   const occupied=[...peers].filter(([id,p])=>others.has(id)&&!p.off&&!p.busy&&p.until>now).map(([,p])=>p);
   const points=Array.from({length:10},(_,n)=>{
    const col=n%5,row=Math.floor(n/5),x=seatX+col*1.01;
    return rail?[-upperX-.66-row*1.32,upperY,(col-2)*1.15+row*.38,pi/2]:[row?x:-x,.62,seatZ,pi]
   });
   const open=n=>!occupied.some(p=>Math.abs(p.y-points[n][1])<.8&&Math.hypot(p.x-points[n][0],p.z-points[n][2])<.95);
   const order=Array.from({length:10},(_,j)=>(i+j)%10);
   // When there are only a few spectators, fill seats on their side
   // before starting the second bank of ringside chairs.
   if(!rail){
    const seated=occupied.find(p=>p.pose==='sit');
    if(seated)order.sort((a,b)=>Number(points[a][0]*seated.x<0)-Number(points[b][0]*seated.x<0))
   }
   // An approach from the aisle should take the nearest free chair.
   const here=local.pivot.position;
   if(!rail&&Math.abs(here.z-seatZ)<2.28&&Math.abs(here.x)>3.76)
    order.sort((a,b)=>Math.abs(points[a][0]-here.x)-Math.abs(points[b][0]-here.x));
   const reserved=order.find(open);
   if(reserved==null){pose='walk';hint('Those seats are taken. Try the other section.');return}
   seat=reserved;
   localPos(...points[seat])
  }else{
   // Land between the two banks, clear of the challenge pad. The
   // Watch action remains available to move to another seat.
   pose="walk";localPos((seat%5-2)*1.05,0,seatZ+1.7+Math.floor(seat/5)*1.1,pi)
  }
  if(watching()){
   centreSeat();
   hint(BWPad.mode()==='pad'?'Right stick to orbit  ·  Left stick to pan':BWPad.hint('interact','E')&&!matchMedia('(pointer:coarse)').matches?'Drag to orbit  ·  WASD to pan  ·  Scroll to zoom':'Swipe to orbit  ·  Stick to pan  ·  Pinch to zoom')
  }
  near()
 }
 function closedBout(id,notify=hint){
  return globalThis.BWActivities?.deny('arena',notify)||globalThis.BWActivities?.deny(id,notify)
 }
 async function duels(selected){
  if(!inside||fighting||closedBout('duel'))return;
  const n=card('1v1 challenge','Loading your fighters…');
  let d;
  try{d=await api.load()}catch{}
  if(n!==calls||!inside||fighting)return;
  const info=menu.lastChild;
  if(!d){info.textContent='Couldn’t load your fighters.';btn(menu,'Try again',()=>duels(selected),'wide gold');return}
  if(!d.done||!d.list.length){
   info.textContent=d.list.length?'Finish the trainer lesson to unlock 1v1.':'Claim a starter hero with Coach Rook to unlock 1v1.';
   btn(menu,'Meet Coach Rook',trainer,'wide gold');return
  }
  info.textContent='Friendly match · No entry fee or wager';
  const label=node(menu,'label','hFighter','Your fighter');label.htmlFor='duelFighter';
  const sel=node(menu,'select');sel.id=label.htmlFor;
  for(const hero of d.list){
   const opt=node(sel,'option',null,hero.name+' · Lv '+hero.level);opt.value=hero.id;
   if(String(selected||d.sel)===opt.value)opt.selected=true
  }
  const field=node(menu,'label','hFighter hChoose','Invite by username');field.htmlFor='duelName';
  const line=node(menu,'div','hSend'),input=node(line,'input');
  Object.assign(input,{id:'duelName',placeholder:'Username',maxLength:48,autocapitalize:'off',autocomplete:'off',spellcheck:false});
  const send=btn(line,'Challenge',()=>challenge(input.value),'gold');send.id='duelSend';
  const status=node(menu,'p','hError');status.setAttribute('role','status');
  input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();send.click()}};
  input.oninput=()=>{if(!sending)status.textContent=''};
  const title=node(menu,'small','hPool'),list=node(menu,'div');
  let sending=false,stamp='',after=0;
  const rivals=()=>Array.from(peers).filter(([id,p])=>id!==api.user&&!p.off&&!p.duel&&!p.busy&&p.until>performance.now()&&others.get(id)?.username).map(([id])=>[id,others.get(id).username]);
  async function challenge(value,id){
   if(sending||n!==calls||closedBout('duel',line=>status.textContent=line))return;
   const name=value.trim().replace(/^@/,'').trim();
   if(!name){status.textContent='Enter a player’s username.';input.focus();return}
   if(name.toLowerCase()===api.username?.toLowerCase()){status.textContent='Choose another player to fight.';return}
   if(id&&!rivals().some(([k,u])=>k===id&&u===name)){status.textContent='That player is no longer available.';return}
   sending=true;status.textContent='Sending challenge…';
   try{
    await api.enter('duel',sel.value,name,()=>n===calls);
    if(n===calls){hide();hint('Challenge sent to '+name)}
   }catch(e){if(n===calls)status.textContent=e.message||'Couldn’t send the challenge.'}
   finally{sending=false}
  }
  refreshDuel=now=>{
   if(now<after||n!==calls)return;after=now+250;
   const players=rivals(),key=JSON.stringify(players);if(stamp===key)return;stamp=key;
   title.textContent='Available in the arena · '+players.length;
   list.replaceChildren();
   if(!players.length)node(list,'p','hQuiet','No other fighters here yet. Invite a friend by username or have them join you here.');
   for(const [id,name] of players)btn(list,'Challenge '+name,()=>challenge(name,id),'wide hRival')
  };
  refreshDuel(0)
 }
 let people12,status12='',nextRoster12=0;
 function showPlayers12(){hide();api.players()}
 function place12(id){
  if(inside&&id===api.user)return fighting?'Fighting':pose==='sit'?'Watching':'In Arena';
  const p=peers.get(id);
  if(p&&!p.off&&p.until>performance.now())return p.busy?'Fighting':p.pose==='sit'?'Watching':'In Arena'
 }
 function roster12(now){
  if(!people12||now<nextRoster12)return;
  nextRoster12=now+400;
  const list=api.list12?.()||[],next=JSON.stringify(list.map(p=>[p.id,p.n,p.at,place12(p.id)]));
  const title=list.length?'Players · '+list.length:'Players';
  if(people12.textContent!==title)people12.textContent=title;
  if(status12!==next){status12=next;api.refresh12?.()}
 }
 function hallMenu(){
  card('Arena menu');
  if(window.quests517)lane(['Harbor Book',()=>{hide();window.quests517?.book()},'How to Play',()=>{hide();window.quests517?.howto?.()}]);
  btn(menu,'Players',showPlayers12,'wide');
  btn(menu,'Voice settings',()=>{hide();api.voiceSettings()},'wide');
  btn(menu,'1v1 · Challenge a player',()=>duels(),'wide gold');
  btn(menu,'Meet Coach Rook',trainer,'wide');
  lane(['Watch',choice,'Cheer',()=>{hide();emote517('cheer')},
   'Standings',()=>stats(),'Fruit bar',()=>{hide();api.bar()}]);
  btn(menu,'Exit Arena',()=>leave(),'wide')
 }
 function choice(){
  card('Ringside','Watch from the front row or take the stairs beside the ring. You can come and go during a match.');
  lane(['Take a seat',()=>place('sit'),'Upper deck',()=>place('rail'),'Ground floor',()=>place('walk'),'Cheer',()=>{hide();emote517('cheer')}]);
  const games=live();
  if(!games.length)btn(menu,'1v1 · Challenge a player',()=>duels(),'wide gold');
  for(const d of games)btn(menu,labels(d),()=>place('sit',d.id),'wide gold');
  btn(menu,'Meet Coach Rook',trainer,'wide')
 }
 function stats(tab='daily'){
  card('Champions','Player duels only. Today starts at midnight Eastern. AI training earns XP.');
  const grid=lane(['Today',()=>stats('daily'),'All time',()=>stats('lifetime')]);
  grid.children[+(tab==='lifetime')].classList.add('gold');
  function update(){
   let box=menu.querySelector('.hboards');if(!box)box=node(menu,'div','hboards');box.replaceChildren();
   const row=(a,b,c)=>{const line=node(box,'div','ht');node(line,'span',null,a);node(line,'b',null,b);node(line,'i',null,c)};
   row('Player','Today','Total');const entries=ranking?.[tab];
   if(!entries?.length)node(box,'p',null,entries?'The first win is still up for grabs.':'Waiting for scores…');
   entries?.forEach((p,i)=>row((i+1)+'  '+p.name,p.today,p.lifetime))
  }
  menu.reboard=update;update();scores()
 }
 async function scores(){
  const session=hall,visit=visit124;if(!inside)return;
  try{
   const r=await api.board();if(!inside||visit!==visit124||session!==hall||!r)return;ranking=r;
   if(menu.querySelector('.hboards'))menu.reboard();
   const daily=r.daily?.[0],life=r.lifetime?.[0];
   hall.rank.draw(daily?daily.name+'  ·  '+daily.today+' TODAY':'FIRST WIN OPEN',life?'ALL TIME    /    '+life.name+'   ·   '+life.lifetime+' WINS':'DUELS   /   DAILY & ALL TIME')
  }catch{if(visit===visit124&&session===hall&&hall)hall.rank.draw('CHAMPIONS','RECONNECTING')}
  if(inside&&visit===visit124&&session===hall){clearTimeout(rankLoop);rankLoop=setTimeout(scores,cut((ranking?.next||Infinity)-Date.now()+150,1500,14000))}
 }
 async function trainer(){
  if(!inside||fighting)return;
  const n=card('Coach Rook · Trainer','Loading your heroes…');
  let d;
  try{d=await api.load()}catch{if(n===calls){menu.lastChild.textContent='Couldn’t load your heroes.';btn(menu,'Retry',trainer)}return}
  if(n!==calls||!inside||fighting)return;
  menu.lastChild.remove();
  const nav=node(menu,'div','hTabs'),fightTab=btn(nav,'Fight',()=>choose(false)),shopTab=btn(nav,'Fighters',()=>choose(true));
  const play=node(menu,'div','hBattle'),manage=node(menu,'div','hManage');
  const change=(who,value)=>who.setAttribute('aria-pressed',String(value));
  function choose(shop){
   change(fightTab,!shop);change(shopTab,shop);
   play.hidden=shop;manage.hidden=!shop;menu.scrollTop=0
  }
  choose(false);window.quests517?.hall(nav);
  if(d.list.length){
   const label=node(play,'label','hPick');
   const art=node(label,'img');art.alt='';
   const text=node(label,'div'),name=node(text,'b'), title=node(text,'span'),tier=node(text,'small');
   const sel=node(label,'select');sel.id=label.htmlFor='hallFighter';sel.setAttribute('aria-label','Select fighter');
   for(const h of d.list){const o=node(sel,'option',null,h.name+' · '+h.rarity+' · Lv '+h.level);o.value=h.id;o.selected=String(h.id)===String(d.sel)}
   node(play,'p','hReady','All fighters are equally strong. Levels bring rewards at 5, 10, 15 and 20.');
   const detail=node(play,'p','hReady','Checking trainer…');
   // 5.17.1: how far the free vault is, and what counts for it
   const goal=node(play,'p','hReady');goal.id='hallVault5171';goal.hidden=true;
   Promise.resolve(api.vault5171?.()).then(t=>{if(t&&n===calls){goal.textContent=t;goal.hidden=false}}).catch(()=>{});
   const run=async(mode,target)=>{
    if(n!==calls||fighting)return;
    // Fighter rewards and already-running bouts are independent of entry.
    if(mode!=='stats'&&closedBout(mode==='practice'?'practice':'training',line=>detail.textContent=line))return;
    await api.enter(mode,sel.value,target);if(mode==='rest'&&n===calls)trainer()
   };
   const train=btn(play,d.done?'Fight AI  ·  Earn XP':'Start your first lesson',()=>run(d.done?'ai':'lesson'),'wide gold');
   const rest=btn(play,'Use skips',()=>run('rest'),'wide gold');rest.hidden=true;
   const options=node(play,'div','hgrid');btn(options,'Practice',()=>run('practice'));
   detail.setAttribute('role','status');
   sel.onchange=async()=>{const id=sel.value,h=d.list[sel.selectedIndex];if(!h)return;
    update();const parts=h.name.split(', ');
    name.textContent=parts.shift();title.textContent=parts.join(', ');tier.textContent=h.rarity.toUpperCase()+' · LEVEL '+h.level;
    art.hidden=!h.portrait;
    if(h.portrait){art.onerror=()=>{art.onerror=()=>{art.hidden=true};art.src=h.fallback};art.src=h.portrait}
    rest.hidden=true;train.hidden=false;
    detail.textContent='Checking trainer…';
    try{
     const st=await api.status(id);if(n!==calls||id!==sel.value)return;
     detail.textContent=st?(st.ready?st.ready+' AI fight'+(st.ready===1?'':'s')+' ready':'Resting · '+st.wait+'    /    '+st.skips+' skips available'):'Practice is free.';
     if(st&&!st.ready&&d.done){train.hidden=true;rest.hidden=false;rest.textContent='End rest for '+st.cost+' skips';rest.disabled=st.skips<st.cost}
    }catch{if(n===calls&&id===sel.value)detail.textContent='Check your rest timer after training.'}
   };
   btn(options,'1v1 challenge',()=>duels(sel.value));
   node(manage,'small',null,'SELECTED FIGHTER');
   const upgrade=btn(manage,'Level & rewards',()=>run('stats'),'wide gold');
   const update=()=>upgrade.textContent=d.list[sel.selectedIndex].name.split(',')[0]+' · Level & rewards';
   sel.onchange()
  }else{
   node(play,'p',null,'Claim your first hero to begin training.');
   btn(play,'Claim starter hero',async()=>{try{await api.starter();await trainer()}catch(e){play.querySelector('p').textContent=e.message}},'wide gold')
  }
  node(manage,'small',null,'COLLECTION');
  btn(manage,'My heroes',()=>api.shop('mine'),'wide');
  node(manage,'small',null,'ARENA SUPPLIES');
  for(const [label,tab] of [['Hero Shop','shop'],['XP & boosts','boost'],['Training skips','skips']])btn(manage,label,()=>api.shop(tab),'wide')
 }
 function build(){
  layer=node(document.getElementById('bw'),'div');layer.id='hall516';
  const head=node(layer,'div','hline');people12=btn(head,'Players',showPlayers12,'hPlayers');btn(head,'Menu',hallMenu);
  const dock=node(layer,'div','hdock');action=btn(dock,'Watch',()=>near()(),'gold');
  jumpButton=node(dock,'button','hJump','Jump');jumpButton.type='button';
  jumpButton.style.cssText='grid-column:2;grid-row:1;min-height:56px;touch-action:none;border-color:#8edee8;color:#ecfbff';
  jumpButton.onpointerdown=e=>{if(e.button===0){e.preventDefault();requestJump()}};
  jumpButton.onclick=e=>{if(!e.detail)requestJump()};
  prompt=btn(layer,'',()=>near()(),'gold hContext');prompt.hidden=true;
  orbitTools=node(layer,'div','hOrbit');orbitTools.hidden=true;
  btn(orbitTools,'−',()=>zoomBy(.202)).setAttribute('aria-label','Zoom out');
  btn(orbitTools,touchHall.matches?'Reset view':'Centre',()=>{if(watching())centreSeat();else zoomTarget=standardRadius()}).setAttribute('aria-label','Reset view');
  btn(orbitTools,'+',()=>zoomBy(-.202)).setAttribute('aria-label','Zoom in');
  if(window.quests517){
   // 5.17. Stories ask for a wave or a clap in here. Same smiley and wheel as outside.
   const face=btn(layer,'',emotes517,'hEmote');face.setAttribute('aria-label','Emotes');face.title='Emotes';
   face.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M8 9v1m8-1v1M7.5 14Q12 20 16.5 14"/></svg>'
  }
  const pad=node(layer,'div','hstick');joy=node(pad,'i');summary=node(layer,'div','hscore');msg=node(layer,'div','hmsg');msg.setAttribute('role','status');
  menu=node(layer,'section','hcard');menu.setAttribute('role','dialog');menu.setAttribute('aria-label','Arena');menu.hidden=true;
  let travel;
  pad.onpointerdown=e=>{
   if(stick!=null)return;
   travel=Math.max(1,(pad.getBoundingClientRect().width-joy.getBoundingClientRect().width)/2);
   pad.setPointerCapture(e.pointerId);stick=e.pointerId;pad.onpointermove(e)
  };
  pad.onpointermove=e=>{
   if(e.pointerId!==stick)return;
   const r=pad.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,d=Math.max(travel,Math.hypot(x,y));
   walk=[x/d,y/d];joy.style.transform='translate('+travel*x/d+'px,'+travel*y/d+'px)'
  };
  pad.onlostpointercapture=()=>{stick=null;walk=[0,0];joy.style.transform=''};
  layer.onpointerdown=e=>{
   if(!menu.hidden&&e.target===layer){hide();return}
   if(e.target!==layer||e.button!==0)return;
   if(e.pointerType==='touch'){
    if(fingers.size>=2)return;
    fingers.set(e.pointerId,[e.clientX,e.clientY]);layer.setPointerCapture(e.pointerId);
    if(fingers.size===2){
     const [a,b]=fingers.values();pinch=Math.max(10,Math.hypot(a[0]-b[0],a[1]-b[1]));drag=null;return
    }
   }
   if(drag)return;
   layer.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY,touch:e.pointerType!=='mouse'}
  };
  layer.onpointermove=e=>{
   if(fingers.has(e.pointerId)){
    fingers.set(e.pointerId,[e.clientX,e.clientY]);
    if(pinch){
     const [a,b]=fingers.values(),d=Math.max(10,Math.hypot(a[0]-b[0],a[1]-b[1]));
     zoomBy(Math.log(pinch/d));pinch=d;return
    }
   }
   if(drag?.id!==e.pointerId)return;
   const d=drag,f=d.touch?.005*amount(prefs.touch??50):.004*amount(prefs.mouse??50);
   if(!d.touch){
    if(!(e.buttons&1))return;
    if(!d.started){
     if(Math.hypot(e.clientX-d.x,e.clientY-d.y)<=5)return;
     d.started=true;d.cursor=layer.style.cursor;layer.style.cursor='none'
    }
   }
   turn+=(e.clientX-d.x)*f;look+=(e.clientY-d.y)*f;d.x=e.clientX;d.y=e.clientY
  };
  const lift=e=>{if(fingers.delete(e.pointerId))pinch=null};
  layer.onlostpointercapture=e=>{lift(e);if(e.pointerId===drag?.id)endLook()};
  layer.onpointerup=layer.onpointercancel=e=>{lift(e);if(e.pointerId===drag?.id)endLook()};
  layer.onwheel=e=>{
   if(!menu.hidden||mounted()||e.ctrlKey||e.metaKey)return;
   e.preventDefault();zoomBy(cut(e.deltaY*(e.deltaMode===1?32:e.deltaMode===2?layer.clientHeight:1),-180,180)*.00145)
  };
 }
 function endLook(){
  if(drag?.started&&layer)layer.style.cursor=drag.cursor;
  drag=null
 }
 function standardRadius(){return env.root.clientWidth<.9*env.root.clientHeight?4.35:3.95}
 const watching=()=>pose==='sit'||pose==='rail';
 let watchingZoom=1,zoomGoal=1,panX=0,panZ=0,orbitTools,prompt,closeHint='',pinch=null,frameWidth=0;
 const fingers=new Map(), touchHall=matchMedia('(pointer: coarse), (max-width: 760px)');
 let fightLens=0;
 function zoomFight(step){if(fighting)fightLens=cut(fightLens+step,0,4)}
 function centreSeat(){
  angle=pose==='sit'?0:Math.sign(local.pivot.position.x)*1.17;
  tilt=pose==='sit'?.248:.364;watchingZoom=zoomGoal=1;turn=look=panX=panZ=frameWidth=0;
  release()
 }
 function zoomBy(delta){
  if(watching())zoomGoal=cut(zoomGoal*Math.exp(delta),.37,1.81);
  else zoomTarget=cut((zoomTarget||standardRadius())*Math.exp(delta),1.65,9)
 }
 function settleBar(x){
  if([...peers.values()].some(p=>p.until>performance.now()&&!p.off&&Math.hypot(p.x-x,p.z-counterZ+1.217)<.59)){
   hint('This stool is taken. Try the other side.');return
  }
  hide();actedAt=0;pose='bar';localPos(x,.847,counterZ-1.217,0);
  hint('Move to stand up.');near()
 }
 function standBar(){
  const p=local.pivot.position;
  pose='walk';resetFlight(0);p.y=0;p.z=counterZ-2.14;actedAt=0
 }
 function near(){
  const {x,y,z}=local.pivot.position;
  let t='Watch',f=choice,context='';
  if(watching()){t='Ground floor';f=()=>place('walk')}
  else if(y<.4&&Math.abs(x)<3.14&&Math.abs(z-duelZ)<2.66){context='1v1 · Challenge a player';f=()=>duels()}
  else if(y<.4&&z>24.83&&Math.abs(x)<3){context='Exit Arena';f=()=>leave()}
  else if(pose==='bar'){context='Order at fruit bar';f=()=>api.bar()}
  else if(y<.4&&Math.hypot(Math.abs(x-counterX)-1.59,z-counterZ+1.217)<1.128){
   context='Sit at Afterglow';f=()=>settleBar(counterX+Math.sign(x-counterX)*1.59)
  }
  else if(y<.4&&Math.abs(Math.abs(x)-counterX)<3.15&&z>counterZ-3.22&&z<counterZ){
   if(x<0){context='Talk to Coach Rook';f=()=>{window.quests517?.greet?.('rook');return trainer()}}
   else{context='Order at fruit bar';f=()=>api.bar()}
  }else if(y<.4&&z<3.15-rowZ&&Math.abs(x)<2){context='View standings';f=()=>stats()}
  else if(y>upperY-.06&&!stairs(z)){context='Watch from upper deck';f=()=>place('rail')}
  else if(y<.4&&Math.abs(z-seatZ)<2.27&&Math.abs(Math.abs(x)-seatX-2)<3.42){context='Take a seat';f=()=>place('sit')}

  const key=BWPad.hint('interact','E');
  const text=key?key+' · '+t:t;
  if(action.textContent!==text)action.textContent=text;
  const bubble=context&&menu.hidden&&!mounted();
  if(closeHint!==context){
   if(context&&help){help=false;msg.textContent='';clearTimeout(fade)}
   closeHint=context
  }
  if(prompt.hidden===!!bubble)prompt.hidden=!bubble;
  if(action.hidden!==!!bubble)action.hidden=!!bubble;
  if(bubble){
   const label=(key?key+'   ·   ':'Tap · ')+context;
   if(prompt.textContent!==label)prompt.textContent=label
  }
  const touchJump=touchHall.matches&&pose==='walk'&&!fighting&&menu.hidden;
  if(jumpButton.hidden===touchJump){
   jumpButton.hidden=!touchJump;
   action.style.gridColumn=touchJump?'1':'';
   action.style.gridRow=touchJump?'1':''
  }
  const showZoom=watching()||touchHall.matches;
  if(orbitTools.hidden===showZoom)orbitTools.hidden=!showZoom;
  return f
 }
 function requestJump(){
  if(inside&&!fighting&&pose==='walk'&&!air.flying&&air.land<=0&&menu.hidden&&!mounted())queued=true
 }
 function shortcut(e){
  if(observer||!inside||fighting||blocked()||e.ctrlKey||e.metaKey||e.altKey||api.busy()||document.querySelector('.askwrap.open,.hdwrap.open'))return;
  if(doc.classList.contains('ashop516')){if(e.key==='Escape'){e.stopImmediatePropagation();api.back()}return}
  if(e.key==='Escape'){e.stopImmediatePropagation();e.preventDefault();if(!e.repeat)menu.hidden?leave():hide();return}
  if(!menu.hidden){
   if(e.key==='Tab'&&!document.getElementById('req9')){
    const taps=[...menu.querySelectorAll('button,select,input')].filter(el=>el.offsetWidth&&!el.disabled), i=taps.indexOf(document.activeElement);
    if(taps.length&&(i<0||i===(e.shiftKey?0:taps.length-1))){e.preventDefault();taps[e.shiftKey?taps.length-1:0].focus()}
   }
   return
  }
  if(watching()&&['Equal','Minus','NumpadAdd','NumpadSubtract','KeyR'].includes(e.code)){
   e.preventDefault();e.stopImmediatePropagation();
   if(e.code==='KeyR')centreSeat();else zoomBy(['Equal','NumpadAdd'].includes(e.code)?-.12:.12);return
  }
  if(e.code==='Space'&&!watching()&&!e.target?.closest?.('input,textarea,select,[contenteditable=true]')){
   e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)requestJump();return
  }
  if(e.code==='KeyG'&&!e.isComposing&&!e.target?.closest?.('input,textarea,select,[contenteditable=true]')&&window.quests517){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat&&!window.quests517.quick26?.())emotes517();return}
  if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyE'].includes(e.code)){
   e.preventDefault();e.stopImmediatePropagation();if(e.code==='KeyE'){if(!e.repeat&&!window.sipFromArena657?.())near()()}else keys.add(e.code)
  }
 }
 function listen(type,fn){window.addEventListener(type,fn,{capture:true,signal:active.signal})}
 listen('keydown',shortcut);listen('keyup',e=>keys.delete(e.code));listen('blur',release);
 listen('bwinputchange',()=>{if(inside&&help)msg.textContent=instructions()});
 listen('mouseup',e=>{if(inside&&drag&&!drag.touch&&e.button===0)endLook()});
 listen('visibilitychange',()=>{if(inside){release();padIndex=null}});
 // An emote plays for a moment and everybody in the hall sees it. Older pages
 // read an unknown pose as standing.
 const poses517=new Set(['wave','dance','laugh','clap','cheer','point','thumbs']);
 let acted517='cheer';
 function emotes517(){if(inside&&!fighting&&menu.hidden&&!mounted()){release();BWSocial.wheel()}}
 function emote517(k){
  if(!inside||fighting)return false;
  if(!k){actedAt=0;return true}
  if(k==='sit')place('sit');
  else if(poses517.has(k)){acted517=k;actedAt=performance.now()+2600}
  return true
 }
 function stickPad(dt){
  const pad=BWPad.current();
  if(!pad){auto.reset();padIndex=null;return [0,0]}
  const was=lastButtons,changed=padIndex!==pad.index||revision!==BWPad.revision;
  lastButtons=pad.buttons.map(b=>b?.pressed);padIndex=pad.index;revision=BWPad.revision;
  const hit=i=>!changed&&lastButtons[i]&&!was[i];
  if(changed)auto.reset();
  const menuKey=BWPad.button('menu');
  const direction=!menu.hidden&&BWPad.direction(pad,'hall');
  if(menu.hidden?hit(menuKey):hit(9)){
   if(menu.hidden){
    hallMenu();
    const first=menu.querySelector('button:not(header button)');first?.focus({preventScroll:true})
   }else hide()
  }
  else if(hit(menu.hidden?BWPad.button('back'):1))menu.hidden?leave():hide();
  else if(!menu.hidden&&hit(0)){
   const focused=document.activeElement;
   if(menu.contains(focused)&&!focused.disabled){
    if(focused.matches('input')&&typeof BWK!=='undefined')BWK.api.typeWithPad(focused);
    else if(focused.matches('select')){focused.selectedIndex=(focused.selectedIndex+1)%focused.length;focused.dispatchEvent(new Event('change',{bubbles:true}))}
    else if(focused.matches('button'))focused.click()
   }
  }
  else if(menu.hidden&&hit(BWPad.button('interact'))){
   const el=document.activeElement;
   if(((menu.hidden?layer:menu).contains(el)||el?.closest('#req9'))&&el.matches('button')&&el.offsetWidth)el.click();
   else if(menu.hidden&&!window.sipFromArena657?.())near()()
  }else if(menu.hidden&&hit(BWPad.button('jump')))requestJump();
  else if(menu.hidden&&!mounted()&&window.quests517?.quick26?.(hit))return [0,0];
  else if(window.quests517&&menu.hidden&&!mounted()&&hit(BWPad.button('emote')))emotes517();
  else if(direction||[12,13,14,15].some(hit)){
   const btns=[...document.querySelectorAll('#req9 button'),...(menu.hidden?layer:menu).querySelectorAll('button,select,input')].filter(x=>x.offsetWidth&&!x.disabled);
   const idx=btns.indexOf(document.activeElement),dir=hit(12)||hit(14)||direction==='left'||direction==='up'?-1:1;
   if(document.activeElement?.tagName==='SELECT'&&(hit(14)||hit(15)||direction==='left'||direction==='right')){
    const s=document.activeElement;s.selectedIndex=(s.selectedIndex+s.length+dir)%s.length;s.dispatchEvent(new Event('change',{bubbles:true}))
   }else btns[(idx<0?0:idx+dir+btns.length)%btns.length]?.focus()
  }
  if(!inside||!menu.hidden||mounted()){auto.reset();return [0,0]}
  const [lx,ly,rx,ry]=BWPad.movementAxes(pad),d=(prefs.deadzone??16)/100,[x,y]=radial(rx,ry,d);
  turn+=x*dt*2.3*amount(prefs.stick??50);look+=y*dt*1.5*amount(prefs.stick??50);
  const toward=BWPad.pressed('zoomin',pad),away=BWPad.pressed('zoomout',pad);
  if(toward!==away&&!changed)zoomBy((toward?-1:1)*dt*1.3);
  const [px,pz]=radial(lx,ly,d);
  const allow=pose==='walk'&&stick==null&&!keys.has('KeyW')&&!keys.has('KeyA')&&!keys.has('KeyS')&&!keys.has('KeyD');
  return auto.update(px,pz,hit(BWPad.button('jog')),allow)?[0,-1]:[px,pz]
 }
 function move(dt){
  if(mounted()||document.hidden){release();padIndex=null;if(air.flying)advance(local.pivot.position,0,0,dt);return}
  const [px,pz]=stickPad(dt);
  if(!inside)return;
  if(!menu.hidden||mounted()){if(air.flying)advance(local.pivot.position,0,0,dt);return}
  const key=k=>+keys.has(k);
  turn+=dt*1.85*(key('ArrowRight')-key('ArrowLeft'));look+=dt*(key('ArrowDown')-key('ArrowUp'));
  angle-=cut(turn,-1,1);tilt=cut(tilt+cut(look,-1,1)*(prefs.invertY?-1:1),-.14,.96);
  turn=look=0;
  const [tx,tz]=radial(walk[0],walk[1],.08);
  let u=key('KeyD')-key('KeyA')+tx+px,v=key('KeyS')-key('KeyW')+tz+pz;
  if(player.punchCatch672?.place===1&&Date.now()-player.punchCatch672.at<800||
     player.punchRecoil669?.place===1&&Date.now()-player.punchRecoil669.at<4020){
   u=v=0;queued=false
  }
  const cap=Math.max(1,Math.hypot(u,v)),p=local.pivot.position;
  if(watching()){
   tilt=cut(tilt,.176,1.04);const c=Math.cos(angle),s=Math.sin(angle);
   panX=cut(panX+(u*c+v*s)*dt*3.2/cap,-4.8,4.8);
   panZ=cut(panZ+(v*c-u*s)*dt*3.2/cap,-2.4,2.4);
   near();return
  }
  const c=Math.cos(angle),s=Math.sin(angle),dx=(u*c+v*s)/cap,dz=(v*c-u*s)/cap;
  if(u||v){
   if(pose==='bar')standBar();
   if(layer.contains(document.activeElement))document.activeElement.blur();
   pose='walk';actedAt=0;
   if(!path)local.pivot.rotation.y=Math.atan2(dx,dz)
  }
  if(queued){
   queued=false;actedAt=0;
   const yaw=local.pivot.rotation.y;
   path=locked?null:leapPath(p,Math.sin(yaw),Math.cos(yaw));
   if(path)local.pivot.rotation.y=path.axis==='x'?Math.sign(path.target-path.start)*pi/2:path.target>path.start?0:pi;
   air.flying=true;air.age=air.land=0;air.v=path?16*path.up:6.64
  }
  if(pose==='walk'){
   // Keep each test within a fraction of a tread even after a slow frame.
   const parts=Math.max(1,Math.ceil(dt*48));
   for(let i=0;i<parts;i++)advance(p,dx,dz,dt/parts)
  }
  near()
 }
 function advance(p,dx,dz,dt){
  air.land=Math.max(0,air.land-dt);
  if(air.flying)air.age+=dt;
  if(path){
   const arrived=arcStep(p,path,air.age);
   air.v=16*(path.up-air.age);
   if(!arrived){
    air.lift=Math.max(0,p.y-feet);return
   }
   feet=p.y;path=null
  }else{
   const x=p.x+dx*4.36*dt,z=p.z+dz*4.36*dt;
   if(dx&&ok(x,p.z,feet,locked)){p.x=x;feet=elevation(p.x,p.z,feet)}
   if(dz&&ok(p.x,z,feet,locked)){p.z=z;feet=elevation(p.x,p.z,feet)}
   if(!air.flying){p.y=feet;return}
   p.y+=air.v*dt-6.7*dt*dt;air.v-=13.4*dt;
   air.lift=Math.max(0,p.y-feet);
   if(air.lift>0)return
  }
  p.y=feet;air.v=air.lift=0;air.land=.17;air.flying=false;
  env.audio?.step?.('street',4.36,true)
 }
 const voicePoint=new V();
 function talkBadge(id,o){
  // Use the actual spectator camera, even when the view is panned.
  if(o.pivot.visible&&o.model&&!fighting&&window.vSpeaking66?.(id)){
   voicePoint.copy(o.pivot.position);
   voicePoint.y+=o.label?2.35:(o.model.height||1.8)+.22;
   voicePoint.project(camera);
   const {x,y,z}=voicePoint;
   if(z>=-1&&z<=1&&Math.abs(x)<.95&&y<.91&&y>-.97){
    if(!o.talk){o.talk=speakerBadge();layer.prepend(o.talk)}
    o.talk.style.display='inline-flex';
    o.talk.style.left=(50+50*x)+'%';o.talk.style.top=(50-50*y)+'%';
    return
   }
  }
  if(o.talk)o.talk.style.display='none'
 }
 function add(id,rec){
  const pivot=group(hall.room),o={pivot,last:new V(),serial:rec.serial};models.set(id,o);
  const shade=new T.Mesh(new T.PlaneGeometry(1.26,.96),new T.ShaderMaterial({
   transparent:true,depthWrite:false,
   vertexShader:`varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec2 q;void main(){gl_FragColor=vec4(.008,.014,.028,.76*pow(max(0.,1.-dot(q,q)),2.));}`
  }));
  shade.position.set(0,.016,0);shade.rotation.x=-pi/2;pivot.add(shade);o.shade=shade;
  const wear={...(rec.wear??rec.avatar?.wear)},cape=/Mastery Cape|^(Manta|Eclipse|Phoenix|Tidefinder|Gold Prize) Cape$/.test(wear.back)?wear.back:null;
  if(cape)delete wear.back;for(const k of ['bubble','rodskin','title'])delete wear[k];
  if(id==='local')return o;
  function attach(model){
   if(models.get(id)!==o){free(model.group);return}
   pivot.add(model.group);o.model=model;
   if(id==='npc-1')o.coachLabel=plate24(pivot.parent,crewBadge,'Coach Rook',1.66,.326);
   if(cape){
    // Keep the resident, already uploaded embroidered map. Exterior and
    // interior still have separate skinning, wave and animation uniforms.
    const source=rec.model?.group?.getObjectByName(cape)?.material?.uniforms?.map?.value;
    if(source?.image?.width)model.group.userData.capeSource20={name:cape,map:source};
    model.setMastery?.(cape)
   }
   if(id!=='local'&&!id.startsWith('npc'))o.label=board(pivot,0,2.14,0,1.47,.29,String(rec.username||'Guest').slice(0,26),'',0,'#fff7c8',384)
  }
  const appearance={...rec.avatar,wear};
  if(selected703(appearance)&&rec.serial){
   try{appearance.city17=JSON.parse(rec.serial).city17||appearance.city17}catch{}
  }
  // Keep full staff materials but split fittings across the same turns as
  // visitors. A quick exit cancels queued work before it can repopulate a room.
  const worker=id.startsWith('npc')&&selected703(appearance)?staff124?.signal:null;
  const load=()=>person(appearance,signal,()=>models.get(id)===o);
  const staff=async()=>{
   await turn124();
   worker.throwIfAborted();
   const {createAvatar}=await import('./avatars/actor.js');
   worker.throwIfAborted();
   return createAvatar({...appearance,far70:false},worker,()=>turn124())
  };
  (worker?staff().catch(e=>{
   if(worker.aborted||models.get(id)!==o)throw e;
   return load()
  }):load()).then(attach).catch(error=>{
   if(models.get(id)!==o||signal.aborted)return;
   console.warn('[Boardwalk] Arena character',error);
   if(selected703(appearance)||o.model)return;
   person({},signal).then(attach).catch(()=>{if(inside)hint('Avatar unavailable. Reconnect to reload.')})
  });return o
 }
 // Motor whirr and latch, routed through the existing unlocked effects mix.
 function mechanism(open){
  if(prefs.muted||document.hidden||!api?.sound12)return;
  let ac,mix;try{[ac,mix]=api.sound12()}catch{return}
  const volume=(mix?.on?mix.sfx:0)*(prefs.master??80)*(prefs.effects??55)/10000;
  if(!(volume>0)||ac?.state!=='running')return;
  const t=ac.currentTime;
  for(const [start,duration,a,b,level] of [[0,.577,open?93:156,open?185:84,.115],[.526,.086,369,122,.156],[.562,.075,218,123,.106]]){
   const osc=ac.createOscillator(),gain=ac.createGain(),begin=t+start;
   osc.type='triangle';osc.frequency.setValueAtTime(a,begin);osc.frequency.exponentialRampToValueAtTime(b,begin+duration);
   gain.gain.setValueAtTime(0,begin);gain.gain.linearRampToValueAtTime(level*volume,begin+duration*.24);gain.gain.exponentialRampToValueAtTime(.0001,begin+duration);
   osc.connect(gain);gain.connect(ac.destination);osc.onended=()=>{osc.disconnect();gain.disconnect()};
   osc.start(begin);osc.stop(begin+duration+.013)
  }
 }
 let aperture=0,opening=false,arrival=null;
 function holdDoor(value){
  if(typeof BWK!=='undefined'&&BWK.api?.hold)BWK.api.hold('arenaDoor20',value);
  else env.pauseInput?.(value)
 }
 function approach(dt){
  const p=env.m;
  // Keep the hall ready for a return through the doors. On a phone do
  // not carry a second venue into another attraction across the street.
  if(compactHall&&!inside&&!observer&&!arrival&&(spare124||pending124)&&Math.hypot(p.x+43,p.z+28.5)>19)discard124();
  const open=!!arrival||(p.z<(opening?-21.85:-22.85)&&Math.abs(p.x+43)<(opening?4.8:4.05)&&p.z>-28.2);
  if((arrival||open)&&!opening)preheat124();
  if(open!==opening){opening=open;mechanism(open)}
  const next=cut(aperture+(open?1:-1)*dt/.575,0,1);
  if(next!==aperture)building.userData.door.position(aperture=next);
  if(!arrival||aperture<.7)return;
  const a=arrival;
  a.t=Math.min(1,a.t+dt/a.duration);
  const u=a.t*a.t*(3-2*a.t),q=player.pivot;
  const x=a.origin.x+(-43-a.origin.x)*Math.min(1,u*1.6);
  const z=a.origin.z+(-28.685-a.origin.z)*u;
  q.position.set(x,a.origin.y,z);q.rotation.y=pi+Math.atan2(a.origin.x+43,Math.max(.05,a.origin.z+28.685))*(1-u);
  a.speed=a.distance*6*a.t*(1-a.t)/a.duration;
  if(a.t===1){
   q.position.copy(a.origin);q.rotation.y=a.yaw;arrival=null;
   try{enterHall()}finally{holdDoor(false)}
  }
 }
 function start(){
  if(observer||inside||ended||!api||arrival||waiting124)return;
  // Reconnect can arrive before the first exterior actor is installed.
  // Stay in the playable exterior until the saved look is actually ready.
  if(!player.model){
   if(!player.load)return;
   const request=waiting124=player.load;
   request.then(()=>{
    if(waiting124!==request)return;
    waiting124=null;
    if(player.model||player.load!==request)start()
   },()=>{if(waiting124===request)waiting124=null});
   return
  }
  // Reconnect and duel returns have no exterior walk-in.
  if(env.m.z>=-22||Math.abs(env.m.x+43)>4.2)return enterHall();
  if(globalThis.BWActivities?.deny('arena',line=>typeof BWK!=='undefined'&&BWK.api?.say?.(line)))return;
  const origin=player.pivot.position.clone(),distance=Math.hypot(origin.x+43,origin.z+28.685);
  arrival={origin,distance,duration:cut(distance/5,.41,1.248),t:0,speed:0,yaw:player.pivot.rotation.y};
  holdDoor(true);preheat124()
 }
 function enterHall(){
  if(inside||ended||!api)return;
  try{buildHall737()}catch(error){recover737(error,'entry')}
 }
 function buildHall737(){
  if(!api.H)throw new Error('Arena renderer unavailable');
  mood=0;lastBeat='';actedAt=0;hall=take124();inside=true;visit124++;lastMode=null;stopped=false;build();api.start();doc.classList.add('ah516');
  stage=spectator(hall,api,camera);
  window.dispatchEvent(new CustomEvent('boardwalk-hall-change',{detail:{inside:true}}));
  local=add('local',player);syncLocal124();localPos(0,0,spawnZ,pi);pose='walk';viewId='';angle=0;
  staff124=new AbortController();
  for(const sign of [-1,1]){
   const who=add('npc'+sign,{avatar:styleVisitor(sign<0?{body:'masc',skin:'#a56846',hair:'short',build:'athletic'}:{body:'fem',hair:'wavy'},44+sign,'arena')});
   who.pivot.position.set(sign*counterX,0,counterZ+.73);who.pivot.rotation.y=pi
  }
  try{
   const [ctx,mix,voice]=api.sound12();
   stands=standsAudio12(ctx,prefs,mix,voice)
  }catch{}
  env.audio?.arena516?.('hall');zoomTarget=zoom=0;
  hint(instructions(),true);near();
  scores();api.roster().catch(()=>{});api.poll();pvpLoop=setInterval(()=>{if(inside&&!document.hidden)api.poll()},1900)
 }
 function packet(){
  if(stopped&&!inside){stopped=false;return {off:true}}
  if(!inside)return;
  const now=performance.now(),p=local.pivot.position,d={x:round(p.x),y:round(p.y),z:round(p.z),r:round(local.pivot.rotation.y),pose:pose==='bar'?'sit':performance.now()<actedAt?acted517:pose};
  if(!fighting&&air.flying)d.air=[round(air.age),round(air.lift),round(air.v)];
  if(fighting){
   d.duel=api.sample();d.busy=true;
   const run=api.run;
   if(d.duel&&run)d.duel.call=run.res?.ko?5:now<run.callUntil12?run.call12:0
  }
  else if(podium?.relay)d.champ={id:podium.id,hero:podium.fighters[0].hero}
  const next=JSON.stringify(d);if(lastMode===next&&now-prev<(d.duel?.live?200:1300))return;
  lastMode=next;prev=now;return d
 }
 function receive(id,d){
  if(!d||d.off){if(peers.has(id))peers.get(id).off=true;return}
  if(![d.x,d.y,d.z,d.r].every(Number.isFinite)||Math.abs(d.x)>edgeX+.05||d.z<north-.05||d.z>south+.05||Math.abs(d.r)>40||d.y<0||d.y>upperY+1.68)return;
  const jump=Array.isArray(d.air)&&d.air.length===3&&d.air.every(Number.isFinite)&&d.air[0]>=0&&d.air[0]<1.6&&d.air[1]>=0&&d.air[1]<=3.1&&Math.abs(d.air[2])<11?
   {flying:true,age:d.air[0],lift:d.air[1],v:d.air[2],land:0}:null;
  if(d.y>upperY+.05&&!jump)return;
  if(!fighting&&!podium&&!openId&&d.champ&&others.has(id)&&typeof d.champ.id==="string"&&/^(duel|training)\d{1,18}$/.test(d.champ.id)&&!completed.has(d.champ.id)&&api.valid(d.champ.hero))
    finish66(d.champ.id,d.champ.hero,false);
  peers.set(id,{air:jump,x:d.x,y:d.y,z:d.z,yaw:d.r,pose:d.pose==='sit'?'sit':poses517.has(d.pose)?d.pose:null,busy:!!d.busy,until:performance.now()+4300,duel:verify(d.duel,api)})
 }
 function live(){
  const all=new Map();
  for(const [id,a] of [...peers].sort((a,b)=>a[0].localeCompare(b[0]))){
   const d=a.duel,player=others.get(id);
   if(!d||!player||completed.has(d.id))continue;
   if(d.id.startsWith('training'))d.playerName=String(player.username||'Player').slice(0,26);
   if(!all.has(d.id)||d.end)all.set(d.id,d)
  }
  const bouts=[...all.values()],ongoing=bouts.filter(d=>!d.end);
  const ended=bouts.filter(d=>d.end).sort((a,b)=>Number(b.id===openId)-Number(a.id===openId));
  for(const d of ended){if(!ongoing.length)stands?.end(d);retire(d.id)}
  if(ongoing.length){
   podium=null;openId=(ongoing.find(d=>d.id===viewId)||ongoing[0]).id
  }else if(ended.length){
   const d=ended[0];
   finish66(d.id,d.fighters[d.end-1]?.hero,false,true)
  }else openId='';
  return ongoing
 }
 function labels(d){return (d.end===3?"DRAW  ·  ":"")+d.fighters.map((f,i)=>api.name(f.hero)+(d.end?(d.end===i+1?'  ★':''):'  '+Math.ceil(cut(f.hp,0,100))+'%')).join('    vs    ')}
 const solids=cameraSolids(),direction=new V();
 function view(v,asp,lens,out,t){
  if(!v.actors[1])return lens;
  // Both the character canvas and the ring must use exactly this projection.
  const vf=ringside(v,asp,out,t)+(fighting&&!v.finish5166?fightLens*pi/36:0);
  fov=vf*180/pi;eye=out.slice();focus=t.slice();return vf
 }
 function orbitDistance(length,dt){
  let limit=length,soft=length;
  const p=[goal.x,goal.y,goal.z],v=[direction.x,direction.y,direction.z];
  for(const b of solids){
   // A rounded clearance envelope starts easing before an edge crosses
   // the sightline. The exact intersection remains the hard safety stop.
   if(v[1]>=0&&p[1]>b[3])continue;
   const dist2=t=>{
    const x=p[0]+t*v[0],y=p[1]+t*v[1],z=p[2]+t*v[2];
    return Math.max(b[0]-x,0,x-b[1])**2+Math.max(b[2]-y,0,y-b[3])**2+Math.max(b[4]-z,0,z-b[5])**2
   };
   if(dist2(0)>(soft+1.5)**2)continue;
   let near=0,far=limit;
   for(let i=0;i<3;i++){
    const a=b[i*2]-p[i],z=b[i*2+1]-p[i],d=v[i];
    if(Math.abs(d)<1e-6){if(a>0||z<0){far=-1;break}continue}
    near=Math.max(near,Math.min(a/d,z/d));far=Math.min(far,Math.max(a/d,z/d))
   }
   if(near<=far)limit=near;
   for(let t=.25;t<soft;t+=.25)soft=Math.min(soft,t+10*dist2(t)/t)
  }
  const target=Math.max(.09,Math.min(limit,soft));
  boom=boom?boom+(target-boom)*(1-Math.exp(-dt*(target<boom?20:9))):target;
  return boom=Math.min(boom,Math.max(.09,limit))
 }
 function pointCamera(battle,dt,match){
  const p=local.pivot.position,aspect=env.root.clientWidth/env.root.clientHeight||innerWidth/innerHeight;
  camera.aspect=aspect;camera.fov=58;camera.near=.07;
  if(battle&&eye){
   const ratio=(api.run?.v?.canvas?.clientHeight||innerHeight*.81)/innerHeight;
   camera.fov=fov;camera.aspect=aspect/ratio;
   camera.position.fromArray(eye).multiplyScalar(scale);camera.position.y+=deck;goal.fromArray(focus).multiplyScalar(scale);goal.y+=deck;
   // Cover the full projected diagonal and an off-centre fight. The
   // near plane must never cut the mat or a corner in the foreground.
   camera.near=Math.max(.12,camera.position.distanceTo(goal)-15.25);camera.lookAt(goal);camera.updateProjectionMatrix();camera.projectionMatrix.elements[5]*=ratio;camera.projectionMatrix.elements[9]-=1-ratio;
   return
  }
  if(watching()){
   watchingZoom+=(zoomGoal-watchingZoom)*(1-Math.exp(-dt*12));
   // Move the orbit pivot with pan, keep the lens inside the illuminated
   // bowl. Zoom past the stairs by widening the lens, not crossing a rail.
   const portrait=aspect<.75,base=portrait?15.64:12.34;
   const radius=base*watchingZoom;
   goal.set(panX,2.05,panZ);
   const dx=Math.sin(angle)*Math.cos(tilt),dy=Math.sin(tilt),dz=Math.cos(angle)*Math.cos(tilt);
   const maxX=(14.6-Math.sign(dx)*panX)/Math.max(.001,Math.abs(dx)),
    maxY=6.18/dy,maxZ=((dz>0?13.293:12.57)-Math.sign(dz)*panZ)/Math.max(.001,Math.abs(dz));
   // Keep the optical centre in front of the chairs, below the gantry
   // and above rope/post caps at all pan angles. A tighter zoom cannot
   // drop the camera into the ring hardware or through another visitor.
   const orbit=Math.min(maxX,maxY,maxZ,radius);
   camera.position.set(panX+dx*orbit,Math.max(3.599,2.05+dy*orbit),panZ+dz*orbit);
   const d=camera.position.distanceTo(goal);
   // Frame both fighters even across the widest bout on a portrait screen.
   // The framing can expand during a bout but never retract on an attack.
   // Player pan and zoom are independent of that baseline.
   if(!match)frameWidth=0;
   else for(const a of match.fighters)frameWidth=Math.max(frameWidth,(Math.hypot(a.x,a.z||0)+.61*a.size)*scale);
   const half=Math.max(Math.tan((portrait?60:46)*pi/360)*base,frameWidth/aspect);
   camera.near=.08;camera.fov=cut(360/pi*Math.atan(half*watchingZoom/d),35,131);
  }else{
   const target=zoomTarget||standardRadius();
   zoom=zoom?zoom+(target-zoom)*(1-Math.exp(-dt*14)):target;
   // Raise the sightline progressively when facing either counter. The
   // spring arm then clears the padded chairs and includes the marquee.
   const service=cut((p.z-16.47)/1.87,0,1)*cut((3.54-Math.abs(Math.abs(p.x)-counterX))/1.3,0,1)*cut(-Math.cos(angle)*2,0,1);
   goal.set(p.x,pose==='bar'?1.92:p.y+1.29+.698*service,p.z);
   camera.fov+=5.8*service;
   direction.set(Math.sin(angle)*Math.cos(tilt),Math.sin(tilt),Math.cos(angle)*Math.cos(tilt));
   const distance=orbitDistance(zoom,dt);
   camera.position.copy(goal).addScaledVector(direction,distance)
  }
  camera.lookAt(goal);camera.updateProjectionMatrix()
 }
 // An outside observer borrows the rendering path only. Do not enter the
 // hall, create a local avatar, send positions, or change voice proximity.
 let observer=null;
 function canObserve(id){
  const p=peers.get(id);
  if(!api||ended||arrival||fighting||api.run||!others.has(id)||!p||p.off||p.until<=performance.now())return false;
  // Practice and unverified bouts intentionally have no public fighters.
  return p.busy ? !!p.duel&&!p.duel.end&&!completed.has(p.duel.id) : !p.duel
 }
 function observe(id,orbit){
  if(observer||!canObserve(id)||inside&&(!menu.hidden||air.flying))return false;
  if(!inside){
   try{hall=take124();stage=spectator(hall,api,camera);
    const sound=api.sound12?.();if(sound)stands=standsAudio12(sound[0],prefs,sound[1],sound[2])
   }
   catch{hall?.releaseFans();free(hall?.room);hall=stage=null;return false}
  }
  observer={id,orbit,viewId,yaw:peers.get(id).yaw,width:0};
  release();boom=0;padIndex=null;return true
 }
 function stopObserving(){
  if(!observer)return;
  viewId=observer.viewId;observer=null;boom=0;padIndex=null;release();
  if(!inside){
   stands?.close();stands=null;env.discover22?.release?.();clearRoom124(false);hall=stage=null
  }
 }
 function follow(p,dt){
  camera.aspect=env.root.clientWidth/env.root.clientHeight||innerWidth/innerHeight;
  camera.near=.07;
  const orbit=observer.orbit;
  if(p.busy){
   // Use the selected bout even when another match is on the main screen.
   // Hold the widest framing to avoid zooming on each individual strike.
   const w=observer;
   if(w.bout!==p.duel.id){w.width=0;w.bout=p.duel.id}
   for(const f of p.duel.fighters)w.width=Math.max(w.width,(Math.hypot(f.x,f.z||0)+Math.max(1.02,.61*f.size))*scale);
   goal.set(0,deck+1.4,0);
   camera.position.set(0,6.4,12.5);
   camera.fov=cut(360/pi*Math.atan(Math.max(5.36,w.width/camera.aspect)/camera.position.distanceTo(goal)),46,131);
   if(orbit&&!orbit.manual){orbit.yaw=0;orbit.tilt=Math.atan2(6.4-goal.y,12.5)}
   if(orbit?.manual){
    const distance=cut(camera.position.distanceTo(goal)*orbit.zoom,2,25);
    direction.set(-Math.sin(orbit.yaw),Math.tan(orbit.tilt),Math.cos(orbit.yaw)).normalize();
    camera.position.copy(goal).addScaledVector(direction,distance);camera.position.y=Math.max(camera.position.y,deck+.28)
   }
   boom=0
  }else{
   const d=p.yaw-observer.yaw;
   observer.yaw+=Math.atan2(Math.sin(d),Math.cos(d))*(1-Math.exp(-8*dt));
   const seat=p.pose==='sit',yaw=observer.yaw;
   goal.copy(models.get(observer.id)?.pivot.position||origin.set(p.x,p.y,p.z));
   goal.y+=seat?.98:1.24;
   direction.set(-Math.sin(yaw),seat?.55:.33,-Math.cos(yaw)).normalize();
   if(orbit&&!orbit.manual){orbit.yaw=pi-yaw;orbit.tilt=Math.atan(seat?.55:.33)}
   if(orbit?.manual)direction.set(-Math.sin(orbit.yaw),Math.tan(orbit.tilt),Math.cos(orbit.yaw)).normalize();
   camera.position.copy(goal).addScaledVector(direction,orbitDistance((camera.aspect<.9?5:4.1)*(orbit?.zoom||1),dt));
   camera.fov=58
  }
  camera.lookAt(goal);camera.updateProjectionMatrix()
 }
 function tick(time,dt){
  try{return frame737(time,dt)}catch(error){return recover737(error,'frame')}
 }
 function frame737(time,dt){
  const now=performance.now();
  for(const [id,o] of peers){
   const a=others.get(id);
   if(o.until<now||o.off){peers.delete(id);if(a?.pivot){a.pivot.visible=true;if(a.tag)a.tag.style.display=''}continue}
   if(a?.pivot){a.pivot.visible=false;if(a.tag)a.tag.style.display='none'}
  }
  if(!inside&&!observer){building.userData.tick(time,env.cam);approach(dt);if(!inside)return false}
  if(inside){syncLocal124();roster12(now);refreshDuel?.(now)}
  if(fighting&&!api.run)ground()

  const streams=fighting?[]:live(),target=observer&&peers.get(observer.id);
  if(observer&&(!target||!canObserve(observer.id)))return false;
  const watched=target?.duel||streams.find(x=>x.id===viewId)||streams[0];
  if(watched)viewId=watched.id;
  locked=!!(fighting||watched);
  hall.gate.visible=locked;
  if(!fighting&&!observer){
   const p=local.pivot.position;
   if(locked&&(path||ringFloor(p.x,p.z)!==null)){
    actedAt=0;pose='walk';localPos(0,0,spawnZ,pi);hint('A bout is starting. Watch from ringside.')
   }
   move(dt);if(!inside)return false
  }
  const run=fighting?api.run:null;
  if(inside&&!observer&&!fighting&&!mounted()&&api.run===null&&menu.hidden)layer.style.pointerEvents='auto';
  const event=watched||run&&{id:run.id,fighters:run.act,end:run.over,fx:run.v?.el},happening=!!(fighting||watched);
  const key=event?.end||!fighting&&podium?.ceremony12&&now-podium.ceremony12<2200?'finish':event?.fighters?.some(a=>a?.name==='ultimate'||a?.name==='ko')?'power':event?.fx?.length?'element':event?.fighters?.some(a=>a?.name==='hit')?'hit':now<actedAt?'cheer':happening?'fight':'';
  const label=watched?labels(watched):!fighting&&podium?'Champion  ·  '+api.name(podium.fighters[0].hero).split(',')[0]:'';if(inside&&summary.textContent!==label)summary.textContent=label;
  if(key!==lastBeat){
   lastBeat=key;
   if(key){mood=key==='finish'?1.5:key==='power'?1:key==='element'?.72:key==='cheer'?.93:.5;
   }
  }
  stands?.update(watched,happening,key,fighting,!!run&&now-(run.ultHitAt??-1e5)<360);
  mood=Math.max(0,mood-dt*.5);
  if(observer)follow(target,dt);else pointCamera(fighting,dt,watched);
  const localFinal=run?.v?.finish5166;
  let ceremony=localFinal?run.v:null;
  if(!fighting&&podium?.ceremony12&&now-podium.ceremony12<3400){
   ceremony=podium.fx12??={actors:podium.fighters,finish5166:{start:podium.ceremony12,cheerAt:0,win:0,still:matchMedia('(prefers-reduced-motion: reduce)').matches}}
  }
  if(ceremony&&!hall.salute)hall.salute=saluteRig(hall.room);
  hall.salute?.(ceremony,scale,deck);
  hall.score(time,event,api);
  hall.anim(time,happening,Math.min(1,mood),camera);
  hall.masks.visible=true;
  // All four ropes and all four posts stay connected at every angle.
  // Local fighters render in front of this stage in a separate canvas.
  stage.draw(fighting?null:watched||podium,dt);
  for(const [id,o] of peers){
   const a=others.get(id);if(!a||o.busy)continue;
   let rig=models.get(id);
   if(rig&&rig.serial!==a.serial){rig.talk?.remove();free(rig.pivot);models.delete(id);rig=null}
   if(!rig){rig=add(id,a);rig.pivot.position.set(o.x,o.y,o.z)}
   rig.pivot.position.lerp(origin.set(o.x,o.y,o.z),Math.min(1,dt*13));rig.pivot.rotation.y=o.yaw
  }
  for(const [id,o] of models){
   const self=id==='local',npc=id.startsWith('npc'),peer=peers.get(id);
   if(!self&&!npc&&(!peer||!others.has(id))){o.talk?.remove();free(o.pivot);models.delete(id);continue}
   const p=o.pivot.position,dist=Math.min(.3,p.distanceTo(o.last));o.last.copy(p);
   o.pivot.visible=!(self&&(fighting||pose==='rail'||pose==='walk'&&boom<.82)||peer?.busy||fighting&&p.z>4||
    locked&&peer&&ringFloor(p.x,p.z)!==null);
   const flight=self?air:peer?.air;
   o.shade.visible=!!o.model&&!flight?.flying&&(p.y===0||p.y===upperY||Math.abs(p.y-deck)<.02);
   if(o.label)o.label.plate.quaternion.copy(camera.quaternion).premultiply(o.pivot.quaternion.clone().invert());
   const anim=npc?(Math.cos(time+Math.sign(p.x))>.94?'wave':null):self?(now<actedAt?acted517:pose==='sit'?'sit':null):peer.pose;
   if(o.model){
    const bar=self?pose==='bar':peer?.pose==='sit'&&p.z>counterZ-1.844&&p.x>0;
    const seated=bar||(self?pose:peer?.pose)==='sit',g=o.model.group;
    // Packets retain the legacy cushion height. Offset only the rendered
    // skeleton so the same chair solver can also serve ground-level seats.
    if(seated){
     const h=bar?.847:.737;
     if(g.userData.bench?.seatHeight!==h)g.userData.bench={dx:0,dz:bar?-.06:.136,seatHeight:h,footrest:bar?.393:.309,recline:0};
     if(o.restY==null){o.restY=g.position.y;o.satAt=time}
     g.position.y=o.restY
    }else if(o.restY!=null){
     g.position.y=o.restY;delete g.userData.bench;delete o.restY
    }
    const actor=self?player:others.get(id),hit=actor?.punchRecoil669;
    if(hit?.place===1){
     const age=(Date.now()-hit.at)/1000;
     const yaw=o.pivot.rotation.y;
     if(age<4.02)g.userData.recoil669={age,retaliation:true,
      forward:hit.dx*Math.sin(yaw)+hit.dz*Math.cos(yaw),side:hit.dx*Math.cos(yaw)-hit.dz*Math.sin(yaw)};
     else{delete g.userData.recoil669;delete actor.punchRecoil669}
    }else delete g.userData.recoil669;
    o.model.act(seated?'sit':anim,seated?time-o.satAt:time);
    const footfall=o.model.update(dt,seated?0:dist,undefined,flight);
    if(seated)g.position.y-=p.y;
    if(self&&footfall&&!air.flying&&air.land<=0&&pose==='walk'&&!fighting&&dist>0&&!document.hidden)
     env.audio?.step?.('street',Math.min(4.36,dist/Math.max(.001,dt)))
   }
  }
  const coach=models.get('npc-1');
  if(coach?.coachLabel){
   camera.updateMatrixWorld();
   coach.coachLabel.visible=inside&&!fighting&&!podium&&menu.hidden&&coach.pivot.visible&&face24(coach.coachLabel,coach.model.crown(origin),camera,28)
  }
  const objective=!observer&&!fighting&&pose==='walk'&&menu.hidden&&!mounted()&&api.questPath27?.on!==false&&window.quests517?.indoor24?.('arena');
  if(objective){
   hall.way24??=arenaWalk24(ok,elevation,{counterX,counterZ,seatX,seatZ,rowZ,duelZ,upperY,stepZ,stepX,upperX,stepCentre,stairEnd,deck});
   hall.line24??=goldLine24(hall.room);
   const {x,z}=local.pivot.position,from={x,y:feet,z};
   hall.line24.draw(time,from,hall.way24(from,objective,locked))
  }else hall.line24?.hide();
  if(inside)drawCup657(now);
  if(inside)env.drawChase?.(hall.room,camera);
  env.discover22?.(hall.room,camera,time,inside&&!observer?local?.pivot.position:null,
   inside&&!observer&&!fighting&&!podium&&pose==='walk'&&menu.hidden&&!mounted(),models,...env.viewport22());
  env.renderer.render(hall.room,camera);
  // First input and draw always precede the four queued seat fittings.
  hall.populate();
  if(inside&&!observer&&!fighting&&menu.hidden&&touchHall.matches)
   anchorTouchActions(layer.parentElement,local,camera,voicePoint,true);
  if(!observer)for(const [id,o] of models)if(!id.startsWith('npc'))talkBadge(id,o);
  return true
 }
 function dispose(){ended=true;waiting124=null;discard124();stopObserving();if(arrival){arrival=null;holdDoor(false)}leave(true);active.abort();free(building);if(window.openArena516===start){delete window.openArena516;delete window.hall516}}
 try{
  const k='arenaResume516:'+api?.user, r=JSON.parse(sessionStorage.getItem(k));if(r)sessionStorage.removeItem(k);
  if(r&&Date.now()-r.time<1800000)setTimeout(async()=>{
   if(ended||inside||!api||api.busy())return;start();
   if(r.training){
    try{await api.roster()}catch(error){if(!ended&&inside)report737(error,'roster');return}
    if(!ended&&inside&&!fighting)hint("Return to Coach Rook and select your hero to resume AI training.")}
  },1400)
 }catch{}
 function voiceRange(id){
  const p=peers.get(id);
  if(!inside||!local||!p||p.off||p.until<=performance.now()||!others.has(id))return Infinity;
  // Active bouts are heard at the ring, never at an absent fighter's lobby position.
  // Keep private practice sessions and unverified bouts out of proximity.
  if((p.busy||p.duel)&&(!p.busy||!p.duel||p.duel.end))return Infinity;
  const here=local.pivot.position;
  if(!fighting&&!p.busy)return here.distanceTo(new V(p.x,p.y,p.z));
  if(fighting&&p.busy)return 0;
  // Measure from the nearest ring edge so the front row is in range.
  const a=fighting?p:here;
  return Math.hypot(Math.max(0,Math.abs(a.x)-ringX),a.y-deck,Math.max(0,Math.abs(a.z)-ringZ))
 }
 window.openArena516=start;window.hall516={
  coach18(){
   if(!inside||fighting||!menu.hidden||!local||watching()||mounted())return null;
   const p=local.pivot.position;
   if(p.y>.4||Math.hypot(p.x+counterX,p.z-counterZ)>4.4)return null;
   return {camera,position:[-counterX,1.91,counterZ+.73]}
  },
  hallMenu,showPlayers12,emotes517,leave:()=>leave(),hide,setCup657,canSip657:()=>inside&&!fighting&&menu.hidden&&!observer&&!air.flying&&!!cup657&&!sipStart657,sip657(){if(inside&&cup657)sipStart657=performance.now()},get menuOpen(){return !!inside&&!menu.hidden},
  zoomFight,place12,get inside(){return inside},get pose(){return pose},get fighting(){return fighting},get heading(){return angle},emote517,start,packet,receive,view,trainer,duels,ground,scores,fight,voiceRange,finish66};
 function pursuit(id){
  if(!inside||!local)return null;
  const remote=id&&peers.get(id),point=id?models.get(id)?.pivot.position:local.pivot.position;
  if(!point||id&&(!remote||remote.off))return null;
  const valid=(x,z,y=point.y)=>ok(x,z,y,locked)?[elevation(x,z,y),'wood']:null;
  return {kind:1,point,entrance:{x:0,y:0,z:spawnZ+.8},valid,
   air:!!(id?remote.air:air.flying),blocked:fighting||!!observer||id&&remote.busy,
   airClear:(x,z,y)=>ok(x,z,Math.max(0,y-1.5),locked)||ok(x,z,0,locked)};
 }
 return {tick,dispose,pursuit,canObserve,observe,stopObserving,get entrySpeed(){return arrival?.speed||0},voiceRange,hasVisitor:id=>peers.has(id)}
}

// Voice level comes only from the local analyser of a live audio stream.
// This visual overlay never intercepts touches or creates a network event.
export function speakerBadge(inline=false){
 const badge=document.createElement('span');
 badge.className='talking5166';badge.setAttribute('role','img');badge.setAttribute('aria-label','Speaking');
 badge.style.cssText='pointer-events:none;display:inline-flex;justify-content:center;align-items:center;color:#05273c;background:#74ffe0;border:1px solid #d1fff7;box-shadow:0 1px 4px #011e37a8;border-radius:50%;box-sizing:border-box;'+(inline?'width:21px;height:21px;vertical-align:middle;':'position:absolute;transform:translate(-50%,-100%);width:25px;height:25px;');
 badge.innerHTML='<svg aria-hidden="true" width="84%" height="84%" viewBox="0 0 24 24" fill="currentColor"><path d="M2 9h4l6-5v16l-6-5H2z"/><path d="M15 8.5q3.8 3.5 0 7M18 5.5q6.6 6.5 0 13" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="2.1"/></svg>';
 return badge
}
