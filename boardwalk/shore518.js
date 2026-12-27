import {signCanvas} from './sign-resolution.js';
import {letter} from './label-art.js';
import {weather} from './coast-finish.js';
// Quiet, local scenery. Guests don't have accounts or compete for room slots.
import * as T from './three.js?v=18a1fb25';
import {batch,signInk} from './tackle.js?v=2612271115';


import {between} from './traffic5165.js?v=2612271115';
import {pierGate} from './land.js?v=2612271115';
const tau=2*Math.PI;
const people=[
 ['lounger',46.2,25,0,{body:'fem',height:1.01,skin:'#b07650',hair:'bob',hairColor:'#381e17',top:'tank',topColor:'#10b5ba',bottomColor:'#fff9e1',glasses:'shades'}],
 ['lounger',47.8,25,0,{body:'fem',height:.99,skin:'#ebad80',hair:'ponytail',hairColor:'#e0aa5a',topColor:'#fff4cd',bottomColor:'#34668e',glasses:'shades'}],
 ['builder',-10,25.98,0,{body:'masc',height:.94,skin:'#cf8f64',hair:'short',hat:'cap',hatColor:'#009396',topColor:'#ffd95e',bottomColor:'#1b597a'}],
 ['talk',-17.8,-14.6,1.16,{body:'masc',top:'hoodie',hair:'short',topColor:'#205977',bottomColor:'#f1d6ab',skin:'#94583c'}],
 ['talk',-16.46,-14.48,-1.15,{body:'fem',hair:'wavy',hairColor:'#713a21',topColor:'#f1674c',bottom:'jeans',bottomColor:'#294464',skin:'#e1ab80'}],
 ['talk',10.7,20.8,1.88,{body:'fem',hair:'ponytail',hairColor:'#492a27',topColor:'#fe8b51',bottomColor:'#fdf2c8',skin:'#c28971'}],
 ['talk',12,20.52,-1.29,{body:'masc',hair:'short',skin:'#d59064',top:'tank',topColor:'#187e9c',bottomColor:'#172e52',glasses:'shades'}]
];
function beachGuests(scene,signal,person,dispose,contact){
 const guests=[];
 people.forEach(async ([role,x,z,yaw,look],i)=>{
  try{
   const a=await person({top:'tee',bottom:'shorts',shoes:'sandals',...look},signal);
   if(signal.aborted){dispose(a.group);return}
   const root=new T.Group(),pose={age:0,role};
   a.group.userData.beachPose=pose;
   root.name='Beach • '+role;
   root.position.set(x,0,z);root.rotation.y=yaw;
   if(role==='lounger'){
    const bed=new T.Group();bed.rotation.x=-Math.PI/2;
    bed.position.set(0,.493,.84);bed.add(a.group);root.add(bed);
    const shadow=contact(.7,2.18,.48);shadow.position.y=.359;root.add(shadow);
   }else{
    root.add(a.group,contact(.89,.68,.43))
   }
   root.visible=false;scene.add(root);
   guests.push({root,a,pose,x,z,phase:i%2?Math.PI/.78:0,elapsed:1,sample:new T.Vector3()})
  }catch(e){if(!signal.aborted)console.warn('Beach guest unavailable',e.message)}
 });
 const kit=batch(),rust=0xb53a31;
 kit.tube(-9.37,0,26.18,-9.37,.255,26.18,.105,.15,0xe1492f,16);
 kit.tube(-9.37,.24,26.18,-9.37,.27,26.18,.162,.162,0xffbd4a,16);
 kit.tube(-9.37,.27,26.18,-9.37,.272,26.18,.14,.14,0xd29250,16);
 for(let j=0;j<8;j++){
  const pt=i=>[-9.37+.16*Math.cos(i*Math.PI/8),.225+.178*Math.sin(i*Math.PI/8),26.18];
  kit.tube(...pt(j),...pt(j+1),.009,.009,rust,5)
 }
 kit.mesh(scene);
 return (t,dt,cam,me,quiet)=>{
  for(const g of guests){
   g.elapsed+=dt;
   const d=Math.hypot(g.x-cam.position.x,g.z-cam.position.z);
   const v=g.sample.set(g.x,.81,g.z).applyMatrix4(cam.matrixWorldInverse);
   g.root.visible=d<36&&v.z<.8&&!between(cam,me,g.root.position,.54,.67,1.96)&&
    (!me||Math.hypot(g.x-me.x,g.z-me.z)>(quiet?7:.85))&&
    Math.abs(v.x)<2.6-v.z/cam.projectionMatrix.elements[0]&&Math.abs(v.y)<3-v.z/cam.projectionMatrix.elements[5];
   if(!g.root.visible||g.elapsed<(d>23?.16:d>11?.072:.027))continue;
   g.pose.age=t+g.phase+(g.z<0?3:0);
   g.a.update(Math.min(g.elapsed,.19),0,0);g.elapsed=0
  }
 }
}

function gull(scene){
 const g=new T.Group(),white=0xfffdf5,grey=0xb5c2c8,b=batch();
 g.name='Herring gull';
 b.tube(0,0,-.21,0,0,.112,.041,.082,white);
 b.tube(0,0,.112,0,.061,.20,.082,.059,white);
 b.tube(0,.061,.20,0,.062,.253,.059,.039,white);
 b.tube(0,.061,.248,0,.047,.357,.022,.003,0xffbc35,6);
 b.panel([-.032,0,-.12],[.032,0,-.12],[.129,.016,-.306],[-.129,.016,-.306],white);
 const wings=[];
 for(const s of [-1,1]){
  b.tube(.052*s,.08,.205,.06*s,.08,.205,.009,.009,0x1e2936,5);
  const w=batch(),p=batch(),ink=0x273646;
  w.panel([0,.032,.11],[.337*s,.024,.108],[.38*s,0,-.064],[0,0,-.133],grey);
  w.panel([0,0,-.133],[.38*s,0,-.064],[.34*s,0,-.104],[0,0,-.158],white);
  w.tri([0,.032,.11],[.337*s,.024,.108],[0,0,.073],white);
  const inner=w.mesh(g);
  p.panel([-.003*s,.024,.108],[.21*s,-.026,-.014],[.19*s,-.041,-.118],[.042*s,0,-.064],grey);
  p.tri([.21*s,-.026,-.014],[.342*s,-.084,-.16],[.19*s,-.041,-.118],ink);
  p.tri([.032*s,0,-.06],[.19*s,-.041,-.118],[.237*s,-.062,-.151],white);
  const tip=p.mesh(inner);tip.position.x=.337*s;wings.push({inner,tip,s})
 }
 b.mesh(g);scene.add(g);return {g,wings}
}
function flock(scene){
 const birds=Array.from({length:6},()=>gull(scene));
 return (t,cam)=>birds.forEach(({g,wings},i)=>{
  const k=i%3,pod=i<3,a=t*(pod?.125:-.097)+i*.19+(pod?.18:2);
  const dx=34*Math.cos(a),dz=-14*Math.sin(a);
  g.position.set((pod?-9:16)+34*Math.sin(a),8.3+1.54*k+1.1*Math.sin(a*2+i)+(pod?0:2.1),(pod?32:69)+14*Math.cos(a)-1.9*k);
  g.visible=cam.position.y>-.04&&cam.position.distanceToSquared(g.position)<76*76;if(!g.visible)return;
  g.rotation.set(-.054*Math.cos(2*a+i),Math.atan2(dx,dz)+(pod?0:Math.PI),(pod?-1:1)*(.07+.32*Math.abs(Math.sin(a))),'YXZ');
  const beat=t*8.9+i*3.24,glide=Math.max(0,Math.sin(t*1.05+i*2));
  for(const {inner,tip,s} of wings){
   inner.rotation.z=s*(.25+.05*Math.cos(2*a)+.56*glide*Math.sin(beat));
   tip.rotation.z=s*(-.19+.43*glide*Math.sin(beat-.85))
  }
 })
}
// Direction boards share one monochrome stencil across the colour and
// emissive passes. The wood, enamel and pinstripe colours remain uniforms.
// A 3-blade directory takes 768 KiB instead of 3 MiB, including on WebGL2
// context restore. Keep the final strokes at 1024 by 256 on every blade.
function stencil(canvas,colors){
 const {width:w,height:h}=canvas;
 const rgba=canvas.getContext('2d').getImageData(0,0,w,h).data;
 const pixels=new Uint8Array(w*h);
 for(let y=0;y<h;y++){
  let i=(h-1-y)*w,j=y*w*4;
  for(let x=0;x<w;x++,j+=4)pixels[i++]=rgba[j]
 }
 canvas.width=canvas.height=0;
 // RedFormat (1028) is absent from the reduced Three export list.
 const map=new T.DataTexture(pixels,w,h,1028);
 const ink=signInk(map);map.colorSpace='';map.needsUpdate=true;
 ink.onBeforeCompile=shader=>{
  for(const [i,key] of ['bladeTop','bladeBase','bladeTrim'].entries())
   shader.uniforms[key]={value:colors.map(c=>new T.Color(c[i]))};
  shader.fragmentShader='uniform vec3 bladeTop[3],bladeBase[3],bladeTrim[3];\n'+shader.fragmentShader
   .replace('#include <map_fragment>',`
    float yBlade=(1.-vMapUv.y)*3.;
    int rowBlade=int(clamp(floor(yBlade),0.,2.));
    vec3 bgBlade=mix(bladeTop[rowBlade],bladeBase[rowBlade],fract(yBlade));
    vec2 localBlade=abs(vec2(vMapUv.x,fract(yBlade))-.5);
    float trimBlade=smoothstep(.375,.442,max(localBlade.x,localBlade.y));
    vec3 fgBlade=mix(vec3(1.,.905,.687),bladeTrim[rowBlade],trimBlade);
    vec3 faceBlade=mix(bgBlade,fgBlade,texture2D(map,vMapUv).r);
    diffuseColor.rgb*=faceBlade;
   `)
   .replace('#include <emissivemap_fragment>','totalEmissiveRadiance*=faceBlade;')
 };
 ink.customProgramCacheKey=()=>'directory-stencil-1';
 return ink
}
// Timber fingerboards hang on a pair of bronze rails. The two faces
// have opposite points because the same silhouette is seen from behind.
function directory(scene,x,y,z,side,rows,gateway=false){
 const unit=gateway?pierGate.unit:.362, w=gateway?pierGate.board:2.58, d=gateway?.068:.167;
 if(!gateway)scene[Symbol.for('boardwalk.placement')]?.mount('Directory '+x,[
  [x-w/2-.06,x+w/2+.06,z-.2,z+.2,y-1.83*unit,y+1.83*unit],
  [x-.143,x+.143,z-.143,z+.143,0,y+.78]
 ]);
 const group=new T.Group();group.position.set(x,y,z);group.rotation.y=side===1?0:Math.PI;
 // Pitch the entrance blades toward approaching players and keep the
 // ends inside the two handrails when viewed from either landing.
 if(gateway)group.rotateX(.088);
 group.name='Wayfinding • '+rows.map(r=>r[0]).join(' / ');scene.add(group);
 const c=signCanvas(1440,660,false,3);
 const g=c.getContext('2d');const step=220;
 const frame=batch(),p=[],uv=[];
 const palette=[['#134060','#071f35','#ffd782'],['#08776d','#0d4546','#bcffe3'],['#b85730','#7a2e21','#ffe3a7']];
 for(const [i,[text,dir]] of rows.entries()){
  const y=(1-i)*unit*1.16,l=-w*.5,r=w*.5;
  const pts=[[l+(dir<0?.218:.05),.5],[r-(dir>0?.218:.05),.5],[r,0],[r-(dir>0?.218:.05),-.5],[l+(dir<0?.218:.05),-.5],[l,0]];
  for(let k=0;k<pts.length;k++){
   const a=pts[k],b=pts[(k+1)%pts.length];
   const face=(v,t)=>[v[0],y+unit*v[1],d+t];
   frame.panel(face(a,-.106),face(b,-.106),face(b,0),face(a,0),k===0?0xd49950:0x784126);
   frame.tri(face(a,-.105),face(b,-.105),[0,y,d-.105],0x623b26);
   for(const v of [[0,0],b,a]){p.push(...face(v,.001));uv.push(.5+v[0]/w,1-(i+.5-v[1])/3)}
  }
  g.save();g.translate(0,step*i);
  g.fillStyle='#000';g.fillRect(0,0,1440,step);
  for(let j=0;j<2;j++){
   g.strokeStyle='white';g.lineWidth=j?3:13;g.beginPath();
   for(const [x,Y] of pts)g.lineTo(720+(j?.963:.986)*x*1440/w,110-Y*(j?175:204));
   g.closePath();g.stroke()
  }
  const x=dir<0?180:1260;
  g.save();g.translate(x,110);g.rotate(dir*Math.PI/2);
  g.strokeStyle='white';g.lineWidth=24;g.lineJoin='round';g.lineCap='round';
  g.beginPath();g.moveTo(0,57);g.lineTo(0,-55);g.moveTo(-53,-3);g.lineTo(0,-56);g.lineTo(53,-3);g.stroke();g.restore();
  g.textAlign='center';g.textBaseline='middle';g.font='bold 137px Georgia,serif';
  const factor=(1440/step)/(w/unit);
  g.translate(dir<0?798:642,0);g.scale(factor,1);
  letter(g,text,0,110,949/factor,125,'#fff4d8',6);
  g.restore();
  for(const j of [-1,1])frame.tube(j*(w/2-.24),y+.126,d-.006,j*(w/2-.24),y+.126,d+.017,.024,.021,0xffce74,7)
 }
 const brace=gateway?pierGate.hanger:.86;
 for(const a of [-brace,brace]){
  frame.box(a,.029,d-.128,gateway?.093:.069,unit*3.83,.06,0x70402a);
  if(!gateway)frame.box(a*.5,0,d-.115,.96,.12,.098,0x204455)
 }
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(p),3));
 geometry.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2));
 geometry.computeVertexNormals();
 group.add(new T.Mesh(geometry,stencil(c,rows.map(([, ,style])=>palette[style]))));
 weather(frame.mesh(group)).castShadow=false
}
function wayfinding(scene){
 const frame=batch();
 const {z,mid,unit,hanger,sill}=pierGate;
 for(const x of [-hanger,hanger]){
  frame.tube(x,mid-unit*1.74,z,x,sill,z,.043,.043,0x4b3429);
  for(const h of [-1,0,1]){
   const y=mid+unit*h*1.16,d=.13+.088*(y-mid);
   frame.tube(x,y,z-d,x,y,z+d,.048,.048,0xcd8742)
  }
  for(const y of [mid-unit*1.74,mid+unit*1.64,sill-.2])frame.tube(x,y,z,x,y+.122,z,.079,.079,0xd99e51)
 }
 // The directional blades formerly hung from retired street lamps.
 // Support each double-sided stack on one brass-capped timber upright.
 for(const x of [-22,7,34.95]){
  const d=-17.2;
  frame.box(x,1.81,d,.114,3.56,.114,0x864828);
  frame.box(x,.104,d,.286,.208,.286,0x8c8171);
  frame.box(x,3.58,d,.189,.108,.189,0xc8883f);
  for(const y of [.2,.54,2.11,3.49])frame.box(x,y,d,.158,.07,.158,0x173746);
  for(const t of [-1,0,1])frame.tube(x,2.86+t*.42,d-.118,x,2.86+t*.42,d+.118,.059,.059,0xbb884b)
 }
 frame.mesh(scene);
 directory(scene,0,mid,z-.166,-1,[['Pier Games & Vault',0,0],['Tiki Bar  ·  Kai',-1,1],['Sand  ·  Marina',1,2]],true);
 directory(scene,0,mid,z+.166,1,[['Beach House',0,0],['Studio  ·  Arena',1,2],['Cottage',-1,1]],true);
 // Give each street junction its nearest destinations instead of
 // repeating a full directory every few steps.
 for(const x of [-22,7,34.95]){
  const town=x<0?[['Cottage',-1,0],['Beach House',1,1],['Arena',1,2]]:
   x>20?[['Boxing Arena',-1,2],['Free Studio',1,0],['Beach House',-1,1]]:
   [['Beach House',-1,0],['Arena  ·  Studio',1,2],['Cottage',-1,1]];
  const sea=x<0?[['Marina  ·  ATV',1,2],['Mack',1,1],['Sand  ·  Pier Games',-1,0]]:
   x>20?[['Tiki Bar',1,1],['Surf School',-1,2],['Pier Games',1,0]]:
   [['Pier & Vault',1,0],['Tiki Bar  ·  Kai',-1,1],['Rentals  ·  Mack',1,2]];
  directory(scene,x,2.86,-17.2,1,town);
  directory(scene,x,2.86,-17.2,-1,sea)
 }
}

export function seaside(scene,signal,person,dispose,contact){
 const guests=beachGuests(scene,signal,person,dispose,contact),birds=flock(scene);wayfinding(scene);
 return (t,dt,cam,me,aim,quiet)=>{guests(t,dt,cam,me,quiet);birds(t,cam)}
}
