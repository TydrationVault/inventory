import {styleVisitor} from './visitor-closet24.js';
import {beachBeds} from './seat-layout.js';
import {shoreGulls} from './beach.js?v=7f56554600';
import {sandRise} from './coast-tide.js';
import {signCanvas} from './sign-resolution.js';
import {letter} from './label-art.js';
import {weather} from './coast-finish.js';
// Quiet, local scenery. Guests don't have accounts or compete for room slots.
import * as T from './three.js?v=18a1fb25';
import {batch,signInk} from './tackle.js?v=2612271115';



import {wayposts} from './solids.js';
const tau=2*Math.PI;
const people=[
 ['lounger',46.2,25,0,{body:'fem',height:1.01,skin:'#b07650',hair:'bob',hairColor:'#381e17',top:'tank',topColor:'#10b5ba',bottomColor:'#fff9e1',glasses:'shades'}],
 ['lounger',47.8,25,0,{body:'fem',height:.99,skin:'#ebad80',hair:'ponytail',hairColor:'#e0aa5a',topColor:'#fff4cd',bottomColor:'#34668e',glasses:'shades'}],
 ['builder',-49.5,4.8,0,{body:'masc',height:.94,skin:'#cf8f64',hair:'short',hat:'cap',hatColor:'#009396',topColor:'#ffd95e',bottomColor:'#1b597a'}],
 ['talk',-17.8,-14.6,1.16,{body:'masc',top:'hoodie',hair:'short',topColor:'#205977',bottomColor:'#f1d6ab',skin:'#94583c'}],
 ['talk',-16.46,-14.48,-1.15,{body:'fem',hair:'wavy',hairColor:'#713a21',topColor:'#f1674c',bottom:'jeans',bottomColor:'#294464',skin:'#e1ab80'}],
 ['talk',10.7,20.8,1.88,{body:'fem',hair:'ponytail',hairColor:'#492a27',topColor:'#fe8b51',bottomColor:'#fdf2c8',skin:'#c28971'}],
 ['talk',12,20.52,-1.29,{body:'masc',hair:'short',skin:'#d59064',top:'tank',topColor:'#187e9c',bottomColor:'#172e52',glasses:'shades'}]
];
function beachGuests(scene,signal,person,dispose,contact){
 const guests=[];
 people.forEach(async ([role,x,z,yaw,look],i)=>{
  try{
   const seat=role==='lounger'?beachBeds[i]:null;
   if(seat){x=seat.x;z=seat.z;yaw=seat.angle}
   const a=await person(styleVisitor(look,i+30,'shore'),signal,true);
   if(signal.aborted){dispose(a.group);return}
   const root=new T.Group(),pose={age:0,role,seat};
   a.group.userData.beachPose=pose;
   root.name='Beach • '+role;
   root.position.set(x,0,z);root.rotation.y=yaw;
   if(role==='lounger'){
    root.add(a.group);
    const shadow=contact(.7,2.18,.48);shadow.position.y=.359;root.add(shadow);
   }else{
    root.add(a.group,contact(.89,.68,.43))
   }
   root.visible=false;scene.add(root);
   guests.push({root,a,pose,x,z,model:a,s:1,voiceKey:'shore'+i,next:0,phase:i%2?Math.PI/.78:0,elapsed:1,sample:new T.Vector3()})
  }catch(e){if(!signal.aborted)console.warn('Beach guest unavailable',e.message)}
 });
 const kit=batch(),rust=0xb53a31;
 kit.tube(-48.98,0,5,-48.98,.255,5,.105,.15,0xe1492f,16);
 kit.tube(-48.98,.24,5,-48.98,.27,5,.162,.162,0xffbd4a,16);
 kit.tube(-48.98,.27,5,-48.98,.272,5,.14,.14,0xd29250,16);
 for(let j=0;j<8;j++){
  const pt=i=>[-48.98+.16*Math.cos(i*Math.PI/8),.225+.178*Math.sin(i*Math.PI/8),5];
  kit.tube(...pt(j),...pt(j+1),.009,.009,rust,5)
 }
 kit.mesh(scene);
 const tick=(t,dt,cam,me,quiet)=>{
  for(const g of guests){
   g.elapsed+=dt;
   const d2=(g.x-cam.position.x)**2+(g.z-cam.position.z)**2;
   if(d2>42*42){g.root.visible=false;continue}
   const v=g.sample.set(g.x,.81,g.z).applyMatrix4(cam.matrixWorldInverse);
   g.root.visible=v.z<1.8&&Math.abs(v.x)<2.6-v.z/cam.projectionMatrix.elements[0]&&Math.abs(v.y)<3-v.z/cam.projectionMatrix.elements[5];
   if(!g.root.visible||g.elapsed<(d2>22*22&&!cam.userData.telescope518?1/20:1/60)-.0001)continue;
   g.pose.age=t+g.phase+(g.z<0?3:0);
   g.a.update(Math.min(g.elapsed,.19),0,0);g.elapsed=0
  }
 }
 // Use the same audio channel and cooldown as visitors
 // on the pier. Only the talking partner takes a turn, never the listener.
 tick.talk=(speech,t,me,quiet)=>{
  if(quiet||!me||Math.abs(me.y)>1.8)return;
  for(const g of guests){
   if(g.pose.role!=='talk'||!g.root.visible||t<g.next||Math.sin(g.pose.age*.78)>-.45||
      (g.x-me.x)**2+(g.z-me.z)**2>49)continue;
   if(speech.say(g,'talk')){g.next=t+45;break}
  }
 };
 return tick
}

// A rounded breast and turning head keep the close-up birds readable at
// ground level. Batch the webbed feet together so they can tuck in flight.
function perched(g,b){
 const legs=batch(),head=batch(),white=0xfffdf5,orange=0xf4ac2a;
 function oval(m,y,z,rx,ry,rz,tint){
  let ring;
  for(let j=0;j<=8;j++){
   const a=Math.PI*(j/8-.5),r=Math.cos(a);
   const next=Array.from({length:12},(_,i)=>[rx*r*Math.cos(i*tau/12),y+ry*Math.sin(a),z+rz*r*Math.sin(i*tau/12)]);
   if(ring)for(let i=0;i<12;i++){
    const k=(i+1)%12;
    m.panel(ring[i],next[i],next[k],ring[k],tint)
   }
   ring=next
  }
 }
 oval(b,0,0,.094,.089,.206,white);
 oval(b,.028,-.045,.103,.072,.183,0x96a7b6);
 oval(head,.031,.019,.066,.069,.076,white);
 head.tube(0,.029,.079,0,.023,.157,.02,.009,orange);
 head.tube(0,.023,.157,0,.01,.162,.009,.002,0xf27929);
 for(const s of [-1,1]){
  head.tube(.054*s,.048,.049,.065*s,.048,.049,.011,.01,0x182834);
  const x=.043*s;
  legs.tube(x,-.05,-.02,x,-.173,-.004,.009,.008,orange);
  legs.tri([x,-.169,-.02],[x-.029,-.18,.058],[x+.029,-.18,.058],orange)
 }
 const face=head.mesh(g);face.position.set(0,.057,.14);
 return {face,feet:legs.mesh(g)}
}
function gull(scene,landed=false){
 const g=new T.Group(),white=0xfffdf5,grey=0xb5c2c8,b=batch();
 g.name='Herring gull';g.visible=false;
 const detail=landed?perched(g,b):null;
 if(!landed){
  b.tube(0,0,-.21,0,0,.112,.041,.082,white);
  b.tube(0,0,.112,0,.061,.20,.082,.059,white);
  b.tube(0,.061,.20,0,.062,.253,.059,.039,white);
  b.tube(0,.061,.248,0,.047,.357,.022,.003,0xffbc35,6)
 }
 const fan=landed?.082:.129;
 b.panel([-.032,0,-.12],[.032,0,-.12],[fan,.016,-.306],[-fan,.016,-.306],white);
 const wings=[];
 for(const s of [-1,1]){
  if(!landed)b.tube(.052*s,.08,.205,.06*s,.08,.205,.009,.009,0x1e2936,5);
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
 b.mesh(g);scene.add(g);return {g,wings,...detail}
}
// These are only scenery. No collision box, camera blocker, or buried
// treasure exclusion follows them. Circle again if the landing is occupied.
export function tidelineGulls(scene,contact){
 const lap=6.4,flock=shoreGulls.map(([x,z,yaw,turn])=>{
  const sand=sandRise(x,z),shadow=contact(.44,.64,.38);
  shadow.visible=false;shadow.position.set(x,sand+.004,z);shadow.rotation.z=yaw;scene.add(shadow);
  return {...gull(scene,true),shadow,x,z,yaw,turn,sand,left:0,lift:0}
 });
 return (t,dt,cam,me)=>flock.forEach((bird,i)=>{
  const {g,face,feet,wings,shadow,x,z,yaw,turn,sand}=bird;
  const near=me&&Math.abs(me.y)<2.8&&(me.x-x)**2+(me.z-z)**2<3.6**2;
  if(near&&bird.left<1.5)bird.left+=lap;
  const left=bird.left=Math.max(0,bird.left-dt);
  const lift=bird.lift=Math.min(1,bird.lift+dt/1.07,left/1.42);
  if((cam.position.x-x)**2+(cam.position.z-z)**2>46*46){
   shadow.visible=g.visible=false;return
  }
  const h=lift*(2-lift),open=Math.min(1,6*lift),fold=1-open;
  const heading=yaw-turn*tau*left/lap;
  g.position.set(x+turn*2.64*(Math.cos(yaw)-Math.cos(heading)),sand+.18+h*5.1,
                 z+turn*2.64*(Math.sin(heading)-Math.sin(yaw)));
  g.visible=cam.position.y>-.04&&cam.position.distanceToSquared(g.position)<40*40;
  shadow.visible=g.visible&&h<.12;
  if(!g.visible)return;
  shadow.scale.setScalar(1-Math.min(1,h/.12));
  const beat=t*13+i*2;
  g.rotation.set((left<1.42?.19:-.24)*(1-h)*open,heading,-turn*.35*h,'YXZ');
  face.rotation.set(fold*(.07+.08*Math.sin(t*3+i)),fold*.64*Math.sin(1.72*t+i),0);
  feet.scale.y=1-.88*open;
  for(const {inner,tip,s} of wings){
   inner.scale.set(1-.45*fold,1,1-.46*fold);
   inner.position.set(s*.057*fold,.06*fold,.073*fold);
   inner.rotation.set(.54*fold,s*1.56*fold,s*open*(.18+.64*Math.sin(beat)),'YXZ');
   tip.rotation.z=s*open*(-.22+.49*Math.sin(beat-.8))
  }
 })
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
// A 3-blade R8 directory takes 1 MiB including the mip chain. Keep
// the final strokes at 1024 by 256 on every blade.
function stencil(canvas,colors){
 const count=colors.length;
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
  shader.fragmentShader=`uniform vec3 bladeTop[${count}],bladeBase[${count}],bladeTrim[${count}];\n`+shader.fragmentShader
   .replace('#include <map_fragment>',`
    float yBlade=(1.-vMapUv.y)*${count}.;
    int rowBlade=int(clamp(floor(yBlade),0.,${count-1}.));
    vec3 bgBlade=mix(bladeTop[rowBlade],bladeBase[rowBlade],fract(yBlade));
    vec2 localBlade=abs(vec2(vMapUv.x,fract(yBlade))-.5);
    float trimBlade=smoothstep(.375,.442,max(localBlade.x,localBlade.y));
    vec3 fgBlade=mix(vec3(1.,.905,.687),bladeTrim[rowBlade],trimBlade);
    vec3 faceBlade=mix(bgBlade,fgBlade,texture2D(map,vMapUv).r);
    diffuseColor.rgb*=faceBlade;
   `)
   .replace('#include <emissivemap_fragment>','totalEmissiveRadiance*=faceBlade;')
 };
 ink.customProgramCacheKey=()=>'directory-stencil-'+count;
 return ink
}
// Each junction has one frame, one solid and one blade stack. The far
// face reads from the other curb, so derive arrows from world X on both.
export function streetDirections(x,side){
 const town=x<0?[['Tyde Tech',-59,0],['The Arena',-43,2],['Salty Paws',-27.6,1],['City N Surf',-17.4,0]]:
  [['Beach House',0,0],['Cottage',22,1],['Starter Home',43,2]];
 const sea=x<0?[['Pier & Vault',0,0],['Marina',-46,1],['ATV Rentals',-69,2]]:
  [['Surf & Mack',42.8,2],['Beach Rentals',22,1],['Pier & Vault',0,0]];
 return (side>0?town:sea).map(([label,at,tint])=>[label,Math.sign(at-x)*side,tint])
}
function directoryFace(group,x,side){
 const rows=streetDirections(x,side);
 const step=220,c=signCanvas(1440,step*rows.length,false,rows.length,true),g=c.getContext('2d');
 const palette=[['#134060','#071f35','#ffd782'],['#08776d','#0d4546','#bcffe3'],['#b85730','#7a2e21','#ffe3a7']];
 for(const [i,[text,dir]] of rows.entries()){
  g.save();g.translate(0,step*i);
  const height=3/rows.length;
  g.fillStyle='#000';g.fillRect(0,0,1440,step);
  g.strokeStyle='white';g.lineWidth=6;g.strokeRect(13,12,1414,196);
  g.save();g.translate(dir<0?141:1299,110);g.scale(dir,1);
  g.lineWidth=23;g.lineJoin='round';g.lineCap='round';
  g.beginPath();g.moveTo(-59,0);g.lineTo(54,0);g.moveTo(6,-49);g.lineTo(55,0);g.lineTo(6,49);g.stroke();g.restore();
  g.font='bold '+Math.round(137/height)+'px Georgia,serif';
  letter(g,text,720-dir*89,110,1068,124/height,'#fff4d8',5);
  g.restore()
 }
 const mesh=new T.Mesh(new T.PlaneGeometry(2.36,1.082),stencil(c,rows.map(([, ,style])=>palette[style])));
 mesh.name=side>0?'Town destinations':'Seaside destinations';
 mesh.position.set(0,2.86,side*.106);
 mesh.rotation.y=side>0?0:Math.PI;
 group.add(mesh)
}
export function wayfinding(scene){
 for(const x of wayposts){
  const z=-17.2;
  scene[Symbol.for('boardwalk.placement')]?.mount('Directory '+x,[
   [x-1.24,x+1.24,z-.106,z+.106,2.238,3.482],
   [x-.143,x+.143,z-.143,z+.143,0,3.64]
  ]);
  const group=new T.Group(),frame=batch();
  group.position.set(x,0,z);group.name='Wayfinding • '+(x<0?'West':'East');
  frame.box(0,1.81,0,.114,3.56,.114,0x864828);
  frame.box(0,.104,0,.286,.208,.286,0x8c8171);
  frame.box(0,3.58,0,.189,.108,.189,0xc8883f);
  for(const y of [.2,.54,2.11,3.49])frame.box(0,y,0,.158,.07,.158,0x173746);
  frame.box(0,2.86,0,2.48,1.244,.174,0x80432b);
  frame.box(0,2.86,0,2.416,1.142,.195,0xf1c675);
  frame.box(0,2.86,0,2.382,1.106,.203,0x12334a);
  for(const side of [-1,1])directoryFace(group,x,side);
  weather(frame.mesh(group)).castShadow=false;
  scene.add(group)
 }
}

export function seaside(scene,signal,person,dispose,contact){
 const guests=beachGuests(scene,signal,person,dispose,contact),birds=flock(scene);wayfinding(scene);
 const beachBirds=tidelineGulls(scene,contact);
 const update=(t,dt,cam,me,aim,quiet)=>{guests(t,dt,cam,me,quiet);birds(t,cam);beachBirds(t,dt,cam,me)};
 update.talk=guests.talk;return update
}
