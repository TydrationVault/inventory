import {pierY} from './promenade-layout.js';
import {signCanvas} from './sign-resolution.js';
import {letter} from './label-art.js';
// The emitter deck lives in the original 3.10 × 7 m collision envelope.
// Only the visual equipment moves. Laser Challenger owns time and hit tests.
import * as T from './three.js?v=18a1fb25';
import {InstancedMesh} from './coast-instances.js';
import {avatarFinish} from './coast-atlas.js';
import {coastInk} from './coast-finish.js';

const bay=Symbol.for('boardwalk.laser');
export function attachLaser(scene,kit){
 const state=scene[bay]??={};state.kit=kit;
 state.mount?.();delete state.mount;
 kit.signal?.addEventListener('abort',()=>{delete scene[bay]},{once:true})
}
const pi=Math.PI,both=[-1,1],steel='metal:#8eb6db',gold='metal:#ffaf3f',
 navy='paint:#111633',black='rubber:#0b1222',gunmetal='metal:#38477c',
 cobalt='paint:#273e85',purple='paint:#763edf',pink='paint:#eb3986',
 cyan='glow:#0bdfff',lilac='glow:#ac65ff',white='glow:#e1faff',
 red='glow:#ff0b35',amber='glow:#ffc84a';

function canvas(width,height){
 const c=document.createElement('canvas');c.width=width;c.height=height;
 return c.getContext('2d')
}
function screen(parent,name,g,w,h,y,z,power){
 const ink=coastInk(g.canvas,{roughness:.55,bumpScale:.001,emissiveIntensity:power,emissive:0xffffff});
 const face=new T.Mesh(new T.PlaneGeometry(w,h),ink);
 face.name=name;face.position.set(0,y,z);parent.add(face);
 return ink
}
function marquee(arch){
 const g=signCanvas(768,240).getContext('2d'),bg=g.createLinearGradient(0,0,0,240);
 bg.addColorStop(0,'#340f68');bg.addColorStop(.6,'#120f39');bg.addColorStop(1,'#101932');
 g.fillStyle=bg;g.fillRect(0,0,768,240);
 g.lineWidth=2;g.strokeStyle='#c5d1fc1a';for(let i=-11;i<=11;i++){
  g.beginPath();g.moveTo(384,30);g.lineTo(384+i*67,240);g.stroke()
 }
 for(const d of both){
  g.save();g.translate(384+d*303,19);g.scale(d,1);
  for(const [x,y,c] of [[5,8,'#d72086'],[0,0,'#ffce5e']]){
   g.fillStyle=c;g.beginPath();
   for(const [a,b] of [[-10,0],[46,0],[9,41],[41,41],[-42,122],[-9,61],[-48,61]])g.lineTo(a+x,b+y);
   g.fill()
  }
  g.restore()
 }
 g.textAlign='center';g.font='italic 1000 151px sans-serif';
 g.fillStyle='#c02292';letter(g,'LASER',384,87,460,103,g.fillStyle);
 const shine=g.createLinearGradient(0,23,0,138);
 shine.addColorStop(0,'white');shine.addColorStop(.56,'#79fcff');shine.addColorStop(.57,'#2ca1fc');shine.addColorStop(1,'#9cf4ff');
 g.fillStyle=shine;letter(g,'LASER',384,78,460,103,g.fillStyle);
 g.font='italic 1000 81px sans-serif';g.fillStyle='#fff4ba';letter(g,'CHALLENGER',384,185,666,59,g.fillStyle);
 screen(arch,'Laser Challenger • entry',g,2.56,.80,3.01,-.047,.83)
}
function scorePanel(root){
 const c=signCanvas(640,152).getContext('2d'),ink=screen(root,'Laser Challenger • live scores',c,2.54,.606,2.947,-6.735,.98);
 let last=-1,number=-1;
 return (score,wave)=>{
  if(last===score&&number===wave)return;
  last=score;number=wave;
  c.fillStyle='#060a21';c.fillRect(0,0,640,152);
  for(let i=0;i<2;i++){
   const x=320*i,accent=i?'#7df4ff':'#ffcc58',text=i?'WAVE':'SCORE';
   c.fillStyle=i?'#10214a':'#2b1644';c.fillRect(x+5,6,310,140);
   c.fillStyle=accent;c.fillRect(x+6,8,308,6);c.fillRect(x+6,138,308,6);
   c.textAlign='center';c.font='900 51px sans-serif';letter(c,text,x+88,76,137,73,c.fillStyle);
   c.font='bold 118px monospace';c.fillStyle='#fff9ee';
   letter(c,String(i?wave:score).padStart(2,'0'),x+236,76,128,94,c.fillStyle)
  }
  ink.map.needsUpdate=true
 }
}

// A single textured epoxy surface. Project the beam into the floor from
// the current eye, without a mirror camera, extra scene pass or frame buffer.
function floor(root,{HALF,DEPTH,FLOOR}){
 const g=canvas(432,1092),w=g.canvas.width,h=g.canvas.height,dx=w/3;
 g.fillStyle='#122b55';g.fillRect(0,0,w,h);
 for(let lane=0;lane<3;lane++){
  g.save();g.translate((lane+.5)*dx,0);
  for(let i=0;i<15;i++){
   const v=h/15,y=v*i;
   g.fillStyle=(i+lane)%2?'#151c43':'#1b2951';g.fillRect(-dx/2+2,y+1,dx-4,v-2);
   g.fillStyle='#36608f';g.fillRect(-dx/2,y,dx,1.5);
   for(const sign of both)g.fillRect(sign*59-2.5,y+8,5,3);
   if(i%2||i>11)continue;
   g.beginPath();g.moveTo(-28,y+48);g.lineTo(0,y+33);g.lineTo(28,y+48);
   g.strokeStyle='#258aae';g.lineWidth=6;g.stroke()
  }
  g.restore()
 }
 for(let i=0;i<=3;i++){
  const x=i*dx;
  g.fillStyle='#114f84';g.fillRect(x-3,0,6,h);
  for(let j=0;j<26;j++){g.fillStyle=j%4?'#54e0fa':'#ddd3ff';g.fillRect(x-1.6,8+j*42,3.2,25)}
 }
 const ink=coastInk(g.canvas,{roughness:.35,metalness:.18,bumpScale:.0012,emissive:0xbcdfff,emissiveIntensity:.45});
 const mirror=[new T.Vector3(0,-1,0),new T.Vector3(0,-1,0)];
 ink.onBeforeCompile=shader=>{
  shader.uniforms.lasers={value:mirror};
  const params='varying vec2 deck; varying vec3 viewer;\n';
  shader.vertexShader=params+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   vec3 eye=-(modelViewMatrix[3].xyz*mat3(modelViewMatrix));
   viewer=vec3(eye.x,eye.z,-eye.y-${DEPTH.toFixed(2)}*.5);
   deck=vec2(position.x,-position.y-${DEPTH.toFixed(2)}*.5);
  `);
  shader.fragmentShader=params+'uniform vec3 lasers[2];\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',`
   #include <emissivemap_fragment>
   float shine=0.;
   for(int i=0;i<2;i++){
    vec3 q=lasers[i];
    if(q.y<0.)continue;
    float dz=deck.y-q.x;
    float fade=1./(1.+dz*dz*390.);
    if(q.y>0.){
     float plane=mix(q.x,viewer.z,q.y/(max(.01,viewer.y)+q.y));
     float d=(deck.y-plane)/(.065+q.y*.083);
     shine+=.097/(1.+d*d)+fade*.26;
    }else{
     float t=(q.x-viewer.z)/(deck.y-viewer.z+.0001);
     float x=mix(viewer.x,deck.x,t);
     float lane=clamp(floor(x/.92+.5),-1.,1.);
     float d=abs(x-lane*.92)-.2;
     if(lane!=q.z&&t>=1.&&abs(x)<1.38)
      shine+=.32*(1.-smoothstep(0.,2.38,(t-1.)*viewer.y))/(1.+d*d*128.);
    }
   }
   totalEmissiveRadiance+=vec3(1.,.025,.09)*shine;
  `)
 };
 const deck=new T.Mesh(new T.PlaneGeometry(2*HALF,DEPTH-.07),ink);
 deck.name='Laser Challenger • polished grid';deck.receiveShadow=true;
 deck.rotation.x=-pi/2;deck.position.set(0,FLOOR,-DEPTH/2);root.add(deck);
 return mirror
}

function portal(b,entry){
 // Split satin-steel trusses outside the play lanes. The entry gantry
 // folds out of the overhead play view along with its cabinet marquee.
 const z=entry?-.225:-6.862,h=entry?3.45:3.36;
 b.caster(false);
 for(const side of both){
  const x=side*1.452;
  for(const j of both){
   b.tube(x,.16,z+j*.094,x,h,z+j*.094,.041,.041,steel,8);
   b.tube(x-side*.053,.35,z+j*.09,x-side*.053,2.55,z+j*.09,.014,.014,j<0?lilac:cyan,6)
  }
  for(let i=0;i<8;i++){
   const u=i%2?.084:-.084,y=.355+.273*i;
   b.tube(x,y,z-u,x,y+.273,z+u,.024,.024,i%2?purple:gunmetal,6);
   b.box(x,y,z,.165,.041,.241,gunmetal)
  }
  for(const y of [.244,.48,2.452,3.365]){
   b.box(x,y,z,.178,.135,.263,navy);
   b.box(x,y+.018,z,.182,.034,.269,y===.244?amber:cyan)
  }
  for(let j=0;j<3;j++)b.box(x,1.114+j*.121,z+.126,.118,.044,.033,pink,0,0,.36*side);
  const arm=side*1.23;
  b.tube(x,2.182,z,arm,2.583,z,.07,.07,cobalt,6);
  b.tube(x,2.182,z+.076,arm,2.583,z+.076,.021,.021,lilac,6)
 }
 b.caster(!entry);
 b.box(0,3.01,z,2.888,.916,.19,navy);
 b.caster(false);
 for(const d of both){
  b.box(0,3.01+.433*d,z+.103,2.721,.055,.075,cobalt);
  b.box(0,3.01+.439*d,z+.146,2.59,.024,.022,d>0?lilac:cyan);
  b.box(d*1.317,3.005,z+.13,.078,.816,.082,gunmetal);
  for(let i=0;i<7;i++)b.box(d*1.318,2.697+i*.107,z+.177,.05,.061,.018,i%2?cyan:lilac)
 }
 if(!entry)return;
 for(const d of both){
  // Angular fins frame the marquee without protruding over the walkway.
  for(let i=0;i<3;i++){
   const x=d*(.836+.231*i),y=3.639-.093*i;
   b.box(x,y,z,.228,.465,.14,i%2?purple:cobalt,0,0,-d*.56);
   b.box(x,y+.028,z+.075,.146,.316,.018,i%2?lilac:cyan,0,0,-d*.56)
  }
  b.tube(0,3.969,z,d*.94,3.471,z,.069,.069,gunmetal,8);
  b.tube(0,3.969,z+.072,d*.94,3.471,z+.072,.021,.021,lilac,6)
 }
 for(let i=0;i<4;i++)b.box(0,3.527+i*.094,z,1.32-i*.301,.046,.115,i%2?purple:pink);
 b.torus(0,3.78,z+.101,.202,.029,gold,0,0,0,20);
 b.torus(0,3.78,z+.101,.143,.017,cyan,0,0,0,16);
 b.tube(0,3.78,z+.067,0,3.78,z+.107,.064,.079,lilac,10)
}

function rail(b){
 b.box(0,.03,0,.163,.119,.502,navy);
 b.box(0,.097,0,.144,.038,.476,gunmetal);
 b.box(0,.127,0,.042,.027,.412,steel);
 b.box(0,.143,0,.024,.007,.391,cyan);
 for(const d of both){
  b.box(.054*d,.12,.012,.022,.016,.26,cobalt);
  b.box(.055*d,.122,-.144,.019,.023,.033,lilac);
  b.box(0,.033,.197*d,.179,.061,.038,gunmetal)
 }
}
function emitter(b){
 // A lens, gimbal rings, cooling vanes and illuminated alignment marks.
 b.box(0,0,0,.776,1.048,.105,navy);
 for(const d of both){
  b.box(d*.355,0,.077,.042,.92,.076,gunmetal);
  for(let j=0;j<5;j++)b.box(d*.336,(j-2)*.148,.12,.047,.068,.022,j%2?cyan:lilac);
  b.box(0,d*.476,.064,.626,.043,.064,cobalt)
 }
 b.tube(0,0,.066,0,0,.122,.307,.265,gunmetal,12);
 b.torus(0,0,.126,.237,.031,steel,0,0,0,14);
 b.torus(0,0,.151,.177,.018,lilac,0,0,0,14);
 b.tube(0,0,.124,0,0,.158,.138,.092,black,12);
 b.ball(0,0,.157,.084,.084,.037,cyan,10);
 for(let i=0;i<8;i++){
  const a=i*pi/4;
  b.box(.214*Math.sin(a),.214*Math.cos(a),.158,.048,.084,.038,i%2?gold:steel,0,0,-a)
 }
}
function staticDeck(b,{LANE,FLOOR,MARK}){
 b.box(0,.06,-3.5,3.072,.12,6.992,navy);
 b.caster(false);
 b.box(0,.13,-3.5,3.049,.019,6.981,gunmetal);
 for(let i=-1;i<=1;i++){
  const x=i*LANE;
  for(const d of both){
   b.box(x+d*.36,FLOOR+.003,MARK,.021,.004,.432,gold);
   for(const j of both)b.box(x+d*.285,FLOOR+.004,MARK+.21*j,.176,.005,.023,amber)
  }
  b.repeat('Emitter',x,1.32,-6.865,0,emitter)
 }
 for(const d of both)for(let i=0;i<13;i++){
  b.repeat('Magnetic guide',d*1.458,FLOOR,-.334-.528*i,0,rail)
 }
 b.box(0,.076,-.021,2.739,.079,.035,gold);
 for(let i=-12;i<=12;i++)b.box(i*.107,.078,-.012,.044,.073,.022,black,0,0,-.392);
 b.caster(true);b.box(0,1.362,-6.941,2.842,2.504,.112,gunmetal);
 b.caster(false);
 for(const d of both){
  for(let i=0;i<5;i++){
   const y=1.318+d*(.598+i*.095);
   b.box(0,y,-6.873,2.678,.058,.061,navy);
   b.box(0,y,-6.836,(i+1)*.448,.023,.016,(i%2)?purple:cobalt)
  }
  b.box(0,1.32+d*1.085,-6.832,2.68,.071,.043,lilac);
  b.box(d*.461,1.32,-6.832,.027,1.109,.045,cyan)
 }
 portal(b,false)
}

// One four-slot batch covers either one full-width horizontal beam or the
// four vertical columns. No geometry is created at wave changes or replay.
function beamModel(b){
 b.tube(0,0,0,0,1,0,.032,.032,red,10);
 b.box(0,.5,.031,.015,1,.003,white);
 for(const d of both){
  const y=d===1?0:1;
  b.tube(0,y-.023*d,0,0,y,0,.095,.087,gunmetal,10);
  b.tube(0,y-.018*d,0,0,y-.011*d,0,.098,.098,gold,10);
  b.tube(0,y,0,0,y+.015*d,0,.083,.057,red,10);
  b.tube(0,y+.015*d,0,0,y+.019*d,0,.045,.041,white,10)
 }
}
function beamKit(kit,{HALF,LANE}){
 const atlas=avatarFinish().material;
 function part(form){
  const b=kit.build('Laser carriage',0,0,0,true);form(b);return b.finish()
 }
 const shape=part(beamModel);
 const haze=part(b=>b.tube(0,0,0,0,1,0,.083,.083,red,10));
 const post=part(b=>{
  b.tube(0,.067,0,0,1,0,.029,.029,steel,8);
  b.box(0,.054,0,.131,.086,.163,gunmetal);
  b.box(0,.093,0,.109,.021,.135,amber)
 });
 const lit=atlas.clone();lit.userData.coastShared=true;
 lit.emissive.set(0xffffff);lit.emissiveIntensity=2.1;
 lit.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`
   #include <emissivemap_fragment>
   totalEmissiveRadiance*=vColor.rgb;
  `)
 };
 const glow=lit.clone();glow.onBeforeCompile=lit.onBeforeCompile;
 Object.assign(glow,{opacity:.19,transparent:true,depthWrite:false,side:T.FrontSide});
 const cursor=new T.Group();
 function rig(parent){
  function instance(geo,material,count){
   const m=new InstancedMesh(geo,material,count);
   parent.add(m);m.frustumCulled=false;
   const release=()=>{geo.removeEventListener('dispose',release);m.dispose()};
   geo.addEventListener('dispose',release);
   return m
  }
  const beams=instance(shape,lit,4),mist=instance(haze,glow,4),stands=instance(post,lit,2);
  let prev=-2,lastHeight=-1;
  return (w,y)=>{
   const slot=w.gate?w.lane:2;
   if(prev===slot&&lastHeight===y&&stands.visible===!!w.duck)return;
   lastHeight=y;prev=slot;
   let n=0;
   function rod(x,y,len,angle){
    cursor.position.set(x,y,0);cursor.rotation.z=angle;cursor.scale.y=len;cursor.updateMatrix();
    beams.setMatrixAt(n,cursor.matrix);mist.setMatrixAt(n++,cursor.matrix)
   }
   if(!w.gate)rod(-HALF,y,2*HALF,-pi/2);
   else for(let i=-1;i<=1;i++)if(i!==w.lane)for(const s of both)rod(i*LANE+s*.2,0,2.38,0);
   beams.count=mist.count=n;beams.instanceMatrix.needsUpdate=mist.instanceMatrix.needsUpdate=true;
   stands.visible=!!w.duck;
   if(w.duck){
    cursor.rotation.z=0;cursor.scale.y=y;
    for(const side of both){
     cursor.position.set(HALF*side,0,0);cursor.updateMatrix();stands.setMatrixAt(side===1?1:0,cursor.matrix)
    }
    stands.instanceMatrix.needsUpdate=true
   }
  }
 }
 return rig
}
export function laserMachine(scene,root,k,bounds){
 const state=scene[bay]??={},front=new T.Group();
 front.name='Laser Challenger • gateway';root.add(front);
 const reflections=floor(root,bounds),score=scorePanel(root);
 score(0,0);marquee(front);
 const mounts=[];let build;
 function mount(){
  const kit=state.kit,finishes=new Map();
  // The pier atlas emits warm bulbs. Filter its lamp mask through the
  // actual diode colour here, keeping blue and violet LEDs cool at night.
  function neon(mesh){
   if(!mesh.isMesh)return;
   const base=mesh.material;
   if(!finishes.has(base)){
    const tint=base.clone();tint.userData.coastShared=true;
    tint.customProgramCacheKey=()=>'laser-diodes/'+base.customProgramCacheKey();
    tint.onBeforeCompile=(shader,renderer)=>{
     base.onBeforeCompile(shader,renderer);
     shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`
      #include <emissivemap_fragment>
      totalEmissiveRadiance*=vColor.rgb*vec3(1.,1.45,3.2);
     `)
    };
    finishes.set(base,tint)
   }
   mesh.material=finishes.get(base);
   mesh.onBeforeRender=()=>{mesh.material.emissiveIntensity=base.emissiveIntensity}
  }
  for(const [key,parent,make] of [['runway',root,staticDeck],['entry arch',front,b=>portal(b,true)]]){
   const b=kit.build('Laser Challenger • '+key,k.x,pierY,k.z);
   make(b,bounds);
   const part=b.finish();part.traverse(neon);part.position.set(0,0,0);parent.add(part)
  }
  build=beamKit(kit,bounds);
  for(const init of mounts)init();mounts.length=0
 }
 if(state.kit)mount();else state.mount=mount;
 return {
  active(v){
   front.visible=!v;score(0,0);
   for(const p of reflections)p.y=-1
  },
  score,
  carriage(parent,i){
   let draw;
   if(build)draw=build(parent);else mounts.push(()=>{draw=build(parent)});
   return {
    hide(){reflections[i].y=-1},
    show(w,z,y){
     reflections[i].set(z,w.gate?0:y,w.gate?w.lane:0);
     draw?.(w,y)
    }
   }
  }
 }
}
