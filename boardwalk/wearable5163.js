// Table displays use exactly one assembled clothing item in its rest pose.
// No avatar, skeleton, other outfit pieces or player state are attached.
import * as T from './three.js?v=18a1fb25';
import {dress,wearableSlot516} from './wardrobe.js?v=0728212e06';

export function isWearable(title){return !!wearableSlot516(title)}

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
 const slot=wearableSlot516(title);
 if(!slot||signal?.aborted||!root)return false;
 let geometry,material,map;
 try{
  const v={};
  if(!await dress(v,{wear:{[slot]:title}},1,signal)||signal?.aborted)return false;
  const x=v.cfg.parts.find(p=>p.slot===slot&&p.design516);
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
