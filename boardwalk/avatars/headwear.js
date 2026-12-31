// Use the original dye swatches and stamped cloth on the saved head mount.
import {headPattern} from '../wardrobe.js';
import {coastOutfit} from '../coast-avatars.js';
import {fs} from './footwear-shaders.js';

const stock=new Set(['headset','cap','backcap','trucker','beanie','fedora','cowboy']);
const editions=new Map([
 ['Crown of the Deep','premium/crown-of-the-deep'],
 ['Ringmaster Hat','premium/ringmaster-hat'],
 ['Neon Loop Cap','hat/snapback'],
 ['Midnight Bat Beanie','hat/beanie']
]);
const pose='uniform float bias;void coastalPose(out vec3 p,out vec3 n){p=position;n=normal;}';
const vector=hex=>new Float32Array(hex.slice(1).match(/../g).map(x=>parseInt(x,16)/255));

async function original(key,stamp,near,signal){
 for(let pass=0;;pass++){
  signal?.throwIfAborted();
  const op=new AbortController(),cancel=()=>op.abort(signal.reason);
  signal?.addEventListener('abort',cancel,{once:true});
  const timer=setTimeout(()=>op.abort(),11000);
  try{
   const cut=await headPattern(key,stamp,near,op.signal);
   signal?.throwIfAborted();
   return cut
  }catch(error){
   signal?.throwIfAborted();
   if(pass)throw new Error('Headwear '+key+' failed twice: '+error.message,{cause:error})
  }finally{
   clearTimeout(timer);
   signal?.removeEventListener('abort',cancel)
  }
 }
}
function finish(T,A,key,color,stamp){
 const map=new T.Texture(A.img);
 map.flipY=false;map.needsUpdate=true;map.anisotropy=4;
 const tint=vector(color),glow=new Float32Array([stamp==='Neon Loop Cap'?.65:0,0,0,0]);
 const headset=key==='hat/headset',metal=key==='premium/crown-of-the-deep';
 const mat=coastOutfit(metal?'head':'hat',map,metal||headset?{}:{WEAVE:1},T.DoubleSide,{
  bias:{value:0},base:{value:tint},accent:{value:tint},
  lining516:{value:vector('#ffffff')},glow516:{value:glow}
 },pose,fs);
 if(headset){mat.metalness=.22;mat.roughness=.42;mat.bumpScale=.00035}
 const compile=mat.onBeforeCompile;
 mat.onBeforeCompile=function(program,renderer){
  compile.call(this,program,renderer);
  // WebKit can sample black from the zero-area palette islands.
  program.fragmentShader=program.fragmentShader.replace('vec4 dye=texture2D(map,coord);',
   'vec2 dx=dFdx(coord),dy=dFdy(coord);vec4 dye=dot(dx,dx)+dot(dy,dy)<1.e-10?textureLod(map,coord,0.):textureGrad(map,coord,dx,dy);')
 };
 mat.customProgramCacheKey=()=>'saved-headwear';
 mat.addEventListener('dispose',()=>map.dispose());
 return mat
}
function fit(T,mesh,key,w){
 if(key==='hat/headset'){
  mesh.userData.earcups=true;
  mesh.scale.set(w?1.015:.761,w?.854:.734,w?1.18:.972);
  mesh.position.set(0,(w?1.523:1.635)-.081*mesh.scale.y,w?-.012:-.026)
 }else if(key==='hat/beanie'){
  mesh.userData.knit703=mesh.userData.lowDome=true;
  mesh.scale.set(w?.933:.76,w?.724:.72,w?.97:.839);
  mesh.rotation.x=w?-.172:-.151;
  const rim=new T.Vector3(0,.151,-.006).multiply(mesh.scale).applyQuaternion(mesh.quaternion);
  mesh.position.set(0,w?1.571:1.667,w?-.014:-.018).sub(rim)
 }else{
  if(key==='hat/cowboy'||key==='hat/fedora')mesh.userData.lowDome=true;
  const offset=['hat/backcap','hat/cap'].includes(key)?.141:.154;
  mesh.scale.set(w?.985:.861,w?.851:.849,w?1.088:.957);
  mesh.position.set(0,(w?1.594:1.689)-offset*mesh.scale.y,w?-.01:-.014)
 }
}
export async function savedHat(T,female,far,profile,name,signal){
 const key=name?editions.get(name):stock.has(profile?.hat)?'hat/'+profile.hat:null;
 if(!key)return null;
 const color=name?'#ffffff':/^#[\da-f]{6}$/i.test(profile.hatColor)?profile.hatColor:'#d63031';
 const stamp=name&&key.startsWith('hat/')?name:null;
 const source=await original(key,stamp,!far,signal),sku=name||key;
 signal?.throwIfAborted();
 return {sku,color,create(){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(source.pos,3));
  g.setAttribute('normal',new T.BufferAttribute(source.nrm,3));
  g.setAttribute('uv',new T.BufferAttribute(source.uv,2));
  g.setIndex(new T.BufferAttribute(source.idx,1));
  const mesh=new T.Mesh(g,finish(T,source,key,color,stamp));
  mesh.name=mesh.userData.sku=sku;
  fit(T,mesh,key,female);
  if(stamp&&!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches){
   const glow=mesh.material.uniforms.glow516.value;
   mesh.userData.glow=({time=0,speed=0})=>{
    glow[1]=time+(stamp==='Neon Loop Cap'?101:20)*.041;
    glow[2]=.62*Math.min(1,speed/5.3125)
   }
  }
  return mesh
 }}
}
