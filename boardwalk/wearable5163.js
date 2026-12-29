// Table displays use exactly one assembled clothing item in its rest pose.
// No avatar, skeleton, other outfit pieces or player state are attached.
import * as T from './three.js?v=18a1fb25';
import {dress,wearableSlot516} from './wardrobe.js?v=18cdd21ccb';

import {mastery} from './mastery.js?v=c4d75a3f08';
import {batch} from './tackle.js?v=2612271115';

// Bag placements persist the prize key, Vault placements persist the item name.
// Normalize both forms at the presentation boundary. Never rewrite inventory.
const prizes=new Map(Object.entries({"cove-club-cap": ["Cove Club Cap", "hat"],
"cove-club-jersey": ["Cove Club Jersey", "top"],
"cove-club-shorts": ["Cove Club Shorts", "bottom"],
"cove-club-skaters": ["Cove Club Skaters", "shoes"],
"stormline-beanie": ["Stormline Beanie", "hat"],
"stormline-hoodie": ["Stormline Hoodie", "top"],
"stormline-track-pants": ["Stormline Track Pants", "bottom"],
"stormline-high-tops": ["Stormline High Tops", "shoes"],
"angler-hat": ["Angler Hat", "hat"],
"ringmaster-hat": ["Ringmaster Hat", "hat"],
"carnival-sunglasses": ["Carnival Sunglasses", "glasses"],
"balloon-pin": ["Balloon Pin", "neck"],
"striped-jacket": ["Striped Jacket", "top"],
"tidal-crown": ["Tidal Sovereign Crown", "hat"],
"sand-crown": ["Golden Sand Crown", "hat"]}));
import {itemWheelRewards517} from './wheelrewards517.js?v=517wheel1';
for(const {key,name,slot} of itemWheelRewards517)if(slot!=='back')prizes.set(key,[name,slot]);
for(const row of [...prizes.values()])prizes.set(row[0],row);
export function isWearable(title){return !!wearableSlot516(title)||prizes.has(title)}
const capes=new Map([
 ['tidal-cape','Tidal Sovereign Cape'],
 ['gold-prize-cape','Gold Prize Cape'],
 ['tidefinder-cape','Tidefinder Cape'],
 ['hoops-skill-cape','Hoop Shot Mastery Cape'],
 ['cans-skill-cape','Can Knockdown Mastery Cape'],
 ['rings-skill-cape','Ring Toss Mastery Cape'],
 ['fishing-skill-cape','Fishing Mastery Cape'],
 ['mastery-cape','Mastery Cape'],['phoenix-cape','Phoenix Cape'],
 ['manta-cape','Manta Cape'],['eclipse-cape','Eclipse Cape']
]);
for(const name of [...capes.values()])capes.set(name,name);
export function capeDisplay(root,title){
 const name=capes.get(title);if(!name)return;
 // Same animated two-layer cloth, embroidery, collar and pulse as the
 // worn piece. A raised, oval neckband gives it a 3D shoulder silhouette.
 const form=new T.Group();root.add(form);
 form.scale.setScalar(.78);form.position.set(0,.728,-.136);form.rotation.y=Math.PI;
 const move=mastery(form),spine=form.matrix.elements.slice();
 const gold=0xffca63,silk=0x163356,b=batch();
 const collar=(i,y)=>[.174*Math.cos(i*Math.PI/18),y,-.015+.076*Math.sin(i*Math.PI/18)];
 for(let i=0;i<36;i++){
  const a=collar(i,.047),c=collar(i,.107),d=collar(i+1,.107);
  b.panel(a,c,d,collar(i+1,.047),silk);
  b.tube(...c,...d,.008,.008,gold,6);
  b.tube(...a,...collar(i+1,.047),.005,.005,gold,6)
 }
 b.tube(0,.076,.051,0,.076,.078,.049,.049,gold,10);
 b.tube(0,.076,.078,0,.076,.106,.036,.012,0x06d3cb,8);
 b.mesh(form).name='Embroidered neckband';
 return t=>move(spine,t,.55,0,0,0,false,name)
}

// Costume textures use alpha for the two dye channels and UV > 1.5 for
// the lining. Treating that channel as opacity loses the printed details.
const vertexShader=`
 varying vec2 coord;
 varying vec3 N,eye;
 void main(){
  coord=uv;
  vec4 p=modelViewMatrix*vec4(position,1.);
  N=normalMatrix*normal;
  eye=-p.xyz;
  gl_Position=projectionMatrix*p;
 }`;
const fragmentShader=`
 varying vec2 coord;
 varying vec3 N,eye;
 uniform sampler2D map;
 uniform vec3 base,accent,lining;
 void main(){
  vec2 uv=vec2(coord.x>1.5?coord.x-2.:coord.x,coord.y);
  vec4 pixel=texture2D(map,uv);
  vec3 dye=pixel.a>.74?base:pixel.a>.37?accent:vec3(1.);
  vec3 albedo=coord.x>1.5?lining:pixel.rgb*dye;
  vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.);
  vec3 v=normalize(eye);
  vec3 key=normalize(vec3(-.64,.92,.68));
  float d=max(dot(n,key)*.74+.26,0.);
  float rim=pow(1.-clamp(dot(v,n),0.,1.),3.);
  vec3 sky=mix(vec3(.53,.52,.58),vec3(.66,.73,.84),.5+.5*n.y);
  vec3 color=albedo*(sky+vec3(.55,.47,.38)*d*(.81+.19*d));
  color+=(.097+.39*albedo)*rim*vec3(.68,.66,.64);
  vec3 high=max(color-.83,0.);
  gl_FragColor=vec4(color-high*high/(high+.23),1.);
 }`;
export async function wearable(root,title,signal){
 const prize=prizes.get(title);
 if(prize)title=prize[0];
 const slot=wearableSlot516(title)||prize?.[1];
 if(!slot||signal?.aborted||!root)return false;
 let geometry,material,map;
 try{
  const v={};
  if(!await dress(v,{wear:{[slot]:title}},1,signal)||signal?.aborted)return false;
  const x=v.cfg.parts.find(p=>p.slot===slot&&(p.design516||p.pierId||p.k==='premium/'+title.toLowerCase().replaceAll(' ','-')));
  const A=x?.A;
  if(!A?.idx?.length||!A.pos?.length||!A.nrm||!A.uv)return false;
  geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.BufferAttribute(A.pos,3));
  geometry.setAttribute('normal',new T.BufferAttribute(A.nrm,3));
  geometry.setAttribute('uv',new T.BufferAttribute(A.uv,2));
  geometry.setIndex(new T.BufferAttribute(A.idx,1));
  geometry.computeBoundingBox();
  const {min,max}=geometry.boundingBox;
  const scale=.77/Math.max(max.x-min.x,max.y-min.y,max.z-min.z);
  if(!(scale>0&&Number.isFinite(scale))){geometry.dispose();return false}
  map=A.img?new T.Texture(A.img):new T.DataTexture(new Uint8Array([238,238,238,255]),1,1);
  map.flipY=false;map.anisotropy=4;map.needsUpdate=true;
  const lining=v.cfg.c.shirtColor.slice(1).match(/../g).map(c=>parseInt(c,16)/255);
  material=new T.ShaderMaterial({vertexShader,fragmentShader,side:T.DoubleSide,uniforms:{
   map:{value:map},base:{value:new T.Vector3(...x.t[0])},accent:{value:new T.Vector3(...x.t[1])},lining:{value:new T.Vector3(...lining)}
  }});
  const mesh=new T.Mesh(geometry,material);
  mesh.name=title;mesh.userData.design516=x.design516;
  mesh.scale.setScalar(scale);
  mesh.position.addVectors(min,max).multiplyScalar(-.5*scale);mesh.position.y+=.37;
  root.add(mesh);return true
 }catch{
  map?.dispose();material?.dispose();geometry?.dispose();
  return false
 }
}
