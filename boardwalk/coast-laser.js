import {pierY} from './promenade-layout.js';
import {signCanvas} from './sign-resolution.js';
import {letter} from './label-art.js';
// The runway, gantry and beams share the playable bounds.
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
 cobalt='paint:#273e85',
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
function scorePanel(root,width){
 const c=signCanvas(800,282,true).getContext('2d');
 const ink=screen(root,'Laser Challenger • leaderboard and live score',c,width,1.22,3.225,-6.702,.72);
 let score=0,wave=0,leader=null,portrait=null,portraitURL='',revision=0;
 function paint(){
  c.fillStyle='#0b1727';c.fillRect(0,0,800,282);
  c.fillStyle='#14283a';c.fillRect(9,9,782,188);
  c.fillStyle='#b78b50';c.fillRect(10,195,780,2);
  c.fillStyle='#f0ce98';c.textAlign='left';c.font='800 29px system-ui';
  letter(c,'LASER LEADERBOARD',400,43,710,32,c.fillStyle);
  if(leader){
   c.save();c.beginPath();c.arc(84,121,50,0,2*pi);c.clip();
   c.fillStyle='#203e53';c.fillRect(34,71,100,100);
   if(portrait){
    const w=portrait.naturalWidth,h=portrait.naturalHeight,side=Math.min(w,h);
    c.drawImage(portrait,(w-side)/2,(h-side)/2,side,side,34,71,100,100)
   }else{
    c.textAlign='center';c.fillStyle='#efd8ac';c.font='800 54px system-ui';c.fillText('1',84,141)
   }
   c.restore();c.strokeStyle='#ca9e5c';c.lineWidth=3;c.beginPath();c.arc(84,121,51,0,2*pi);c.stroke();
   c.font='800 46px system-ui';
   letter(c,leader.name,458,111,568,44,'#fff4e3');
   c.font='700 27px system-ui';
   letter(c,leader.waves+(leader.waves===1?' wave cleared':' waves cleared'),458,153,560,30,'#e4c698')
  }else{
   c.font='700 43px system-ui';letter(c,'No scores yet',400,132,720,38,'#fff4e3')
  }
  c.font='750 25px system-ui';
  letter(c,'SCORE',108,241,126,26,'#d5c4aa');
  letter(c,'WAVE',501,241,118,26,'#d5c4aa');
  c.font='800 51px monospace';
  letter(c,String(score).padStart(2,'0'),272,243,154,48,'#f9f4e9');
  letter(c,String(wave).padStart(2,'0'),661,243,153,48,'#f9f4e9');
  ink.map.needsUpdate=true
 }
 return {
  score(value,n){if(value!==score||n!==wave){score=value;wave=n;paint()}},
  leader(record){
   const url=record?.portrait||'';
   if(record?.name===leader?.name&&record?.waves===leader?.waves&&url===portraitURL)return;
   if(record?.name!==leader?.name||url!==portraitURL)portrait=null;
   leader=record;portraitURL=url;const request=++revision;
   if(url&&!portrait){
    const image=new Image();
    image.onload=()=>{if(request===revision){portrait=image;paint()}};
    image.src=url
   }
   paint()
  },
  paint
 }
}

// A single textured epoxy surface. Project the beam into the floor from
// the current eye, without a mirror camera, extra scene pass or frame buffer.
function floor(root,{HALF,DEPTH,FLOOR}){
 const g=canvas(684,1092),w=g.canvas.width,h=g.canvas.height,dx=w/3;
 g.fillStyle='#122b55';g.fillRect(0,0,w,h);
 for(let lane=0;lane<3;lane++){
  g.save();g.translate((lane+.5)*dx,0);
  for(let i=0;i<15;i++){
   const v=h/15,y=v*i;
   g.fillStyle=(i+lane)%2?'#151c43':'#1b2951';g.fillRect(-dx/2+2,y+1,dx-4,v-2);
   g.fillStyle='#36608f';g.fillRect(-dx/2,y,dx,1.5);
   for(const sign of both)g.fillRect(sign*59-2.5,y+8,5,3);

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
     float lane=clamp(floor(x/${(HALF*2/3).toFixed(3)}+.5),-1.,1.);
     float d=abs(x-lane*${(HALF*2/3).toFixed(3)})-.23;
     if(lane!=q.z&&t>=1.&&abs(x)<${HALF.toFixed(2)})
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

function gantry(b,half){
 const width=half*2,z=-6.89;
 const frame='metal:#33465a',bronze='metal:#9b7c53';
 b.caster(true);
 for(const side of both){
  const x=side*(half-.038);
  b.box(x,1.55,z,.16,3.05,.24,frame);
  b.box(x,1.55,z+.133,.033,2.95,.022,bronze);
  b.box(x,.19,z,.27,.25,.36,frame);
 }
 b.box(0,3.225,z,width+.06,1.29,.26,frame);
 b.box(0,3.872,z+.085,width+.08,.045,.23,bronze);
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
function staticDeck(b,{HALF,FLOOR}){
 const width=2*HALF;
 b.box(0,.06,-3.5,width+.27,.12,6.992,navy);
 b.caster(false);
 b.box(0,.13,-3.5,width+.22,.019,6.981,gunmetal);
 for(const d of both)for(let i=0;i<13;i++){
  b.repeat('Magnetic guide',d*(HALF+.065),FLOOR,-.334-.528*i,0,rail)
 }
 b.box(0,.076,-.021,2.739,.079,.035,gold);
 for(let i=-12;i<=12;i++)b.box(i*.107,.078,-.012,.044,.073,.022,black,0,0,-.392);
 // A quiet equipment wall with matte panels and a flush beam slot.
 b.caster(true);
 b.box(0,1.40,-6.945,width-.10,2.61,.14,'paint:#243545');
 b.caster(false);
 b.box(0,1.24,-6.859,width-.56,1.88,.032,'paint:#182838');
 b.box(0,.32,-6.827,width-.75,.11,.061,black);
 for(const side of both){
  b.box(side*(HALF-.43),1.27,-6.819,.47,1.31,.044,'paint:#314454');
  for(let row=0;row<6;row++)
   b.box(side*(HALF-.43),.83+row*.16,-6.79,.32,.027,.018,'paint:#142332')
 }
 gantry(b,HALF)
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
   else for(let i=-1;i<=1;i++)if(i!==w.lane)for(const s of both)rod(i*LANE+s*.23,0,2.38,0);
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
 const state=scene[bay]??={},reflections=floor(root,bounds),display=scorePanel(root,2*bounds.HALF-.24);
 display.paint();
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
  const b=kit.build('Laser Challenger • runway',k.x,pierY,k.z);
  staticDeck(b,bounds);
  const part=b.finish();part.traverse(neon);part.position.set(0,0,0);root.add(part)

  build=beamKit(kit,bounds);
  for(const init of mounts)init();mounts.length=0
 }
 if(state.kit)mount();else state.mount=mount;
 return {
  active(){
   display.score(0,0);
   for(const p of reflections)p.y=-1
  },
  score:display.score,leader:display.leader,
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
