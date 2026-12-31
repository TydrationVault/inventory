// Use the original dye swatches and stamped cloth on the saved head mount.
import {headPattern} from '../wardrobe.js';
import {coastOutfit} from '../coast-avatars.js';
import {fs} from './footwear-shaders.js';

const stock=new Set(['headset','cap','backcap','trucker','beanie','fedora','cowboy']);
const editions=new Map([
 ['Reef Snapback','premium/reef-snapback'],
 ['Frostbite Beanie','premium/frostbite-beanie'],
 ['Golden Sand Crown','premium/golden-sand-crown'],
 ["Admiral's Golden Hat",'premium/admirals-golden-hat'],
 ['Coconut Cabana','hat/fedora'],
 ['Shark Bite Snapback','hat/snapback'],
 ['Comet Headset','hat/headset'],
 ['Halo of First Light','premium/halo-of-first-light'],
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
// Vault color belongs to the selected design, never to a shared GLB.
const rarity=new Map([
 ["Admiral's Golden Hat",[103,2]],['Crown of the Deep',[138,3]],['Halo of First Light',[141,3]],
 ['Comet Headset',[108,1.25]],['Neon Loop Cap',[101,.65]]
]);
function finish(T,A,key,color,level,dye){
 const map=new T.Texture(A.img);
 map.flipY=false;map.needsUpdate=true;map.anisotropy=4;
 const tint=vector(color),glow=new Float32Array([level,0,0,0]);
 const headset=key==='hat/headset',metal=key==='premium/halo-of-first-light'||key==='premium/crown-of-the-deep'||key==='premium/golden-sand-crown';
 const mat=coastOutfit(metal?'head':'hat',map,metal||headset?{}:{WEAVE:1},T.DoubleSide,{
  bias:{value:0},base:{value:tint},accent:{value:tint},
  lining516:{value:vector('#ffffff')},glow516:{value:glow}
 },pose,fs);
 if(headset){mat.metalness=.22;mat.roughness=.42;mat.bumpScale=.00035}
 if(dye){
  mat.defines.VAULT_DYE21=1;
  mat.uniforms.vaultDye21={value:vector(dye)}
 }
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
 }else if(key==='hat/beanie'||key==='premium/frostbite-beanie'){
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
 const [id,level]=rarity.get(name)||[0,0];
 const selected=level>=2&&profile?.vaultDyes21?.['P'+id];
 const dye=/^#[a-f0-9]{6}$/i.test(selected)?selected:null;
 return {sku,color:dye||color,create(under){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(source.pos,3));
  g.setAttribute('normal',new T.BufferAttribute(source.nrm,3));
  g.setAttribute('uv',new T.BufferAttribute(source.uv,2));
  g.setIndex(new T.BufferAttribute(source.idx,1));
  const mesh=new T.Mesh(g,finish(T,source,key,color,level,dye));
  mesh.name=mesh.userData.sku=sku;
  if(key==='premium/halo-of-first-light'){
   // Keep the ring in head space. Clear both the hair and the highest
   // point of a separate saved hat without deforming the jewelry.
   mesh.name=mesh.userData.sku='P141';
   const scale=female?.864:.808;
   let crown=female?1.708:1.82;
   if(under){
    under.updateMatrix();
    const box=new T.Box3(),local=new T.Matrix4();
    under.traverse(o=>{
     if(!o.isMesh||!o.visible)return;
     local.identity();
     for(let p=o;p&&p!==under.parent;p=p.parent){p.updateMatrix();local.premultiply(p.matrix)}
     if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();
     box.union(o.geometry.boundingBox.clone().applyMatrix4(local))
    });
    crown=Math.max(crown,box.max.y)
   }
   g.computeBoundingBox();
   mesh.scale.setScalar(scale);
   mesh.position.set(0,crown+.029-scale*g.boundingBox.min.y,female?-.01:-.017)
  }else fit(T,mesh,key,female);
  if(level&&!far&&!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches){
   const glow=mesh.material.uniforms.glow516.value;
   mesh.userData.glow=({time=0,speed=0})=>{
    glow[1]=time+id*.041;
    glow[2]=.62*Math.min(1,speed/5.3125)
   }
  }
  return mesh
 }}
}
