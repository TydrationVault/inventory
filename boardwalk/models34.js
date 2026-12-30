// The procedural item is also the fitting cage. Keep it in the live rig:
// the original animation, layers and game sockets are still authoritative.
import * as T from './three.js?v=18a1fb25';
import {entry} from './store-layout6817.js';
import {finish34} from './pbr34.js';

const cache=new Map(),mounted=new WeakMap(),failure=new Map();
const waits=new WeakMap();
function bounded(work,signal){
 if(signal.aborted)return Promise.reject(signal.reason);
 return new Promise((resolve,reject)=>{
  const stop=()=>reject(signal.reason);
  signal.addEventListener('abort',stop,{once:true});
  work.then(resolve,reject).finally(()=>signal.removeEventListener('abort',stop))
 })
}
const axes=['x','y','z'];
const sourceFor=item=>{
 const url=item?.modelUrl??entry[item?.sku]?.modelUrl;
 return typeof url==='string'?url:url?.[item?.part34||'display']
};
export const hasModel34=item=>!!sourceFor(item);

let draco,active=0,retire;
async function parse(url,signal){
 const response=await fetch(url,{signal,credentials:'same-origin'});
 if(!response.ok||Number(response.headers.get('content-length'))>24*1024*1024)throw Error('Model unavailable or over 24 MB');
 const bytes=await response.arrayBuffer(),header=new DataView(bytes);
 if(header.byteLength>24*1024*1024||header.getUint32(0,true)!==0x46546c67||header.getUint32(4,true)!==2)
  throw Error('Expected a glTF 2.0 binary');
 // Only self-contained files. A catalog entry may not import scripts,
 // material URLs, or detached texture/buffer assets from other hosts.
 const manager=new T.LoadingManager();
 manager.setURLModifier(link=>{
  if(!/^(blob:|data:)/.test(link))throw Error('Embed the textures and buffers inside the GLB');
  return link
 });
 const {GLTFLoader,DRACOLoader}=await import('./gltf34.js');
 signal.throwIfAborted();
 clearTimeout(retire);active++;
 try{
  if(!draco){
   draco=new DRACOLoader().setWorkerLimit(1);
   // Reuse the official decoder worker. Bundle both files locally so a
   // deployment never needs a CDN or WebAssembly-specific hosting rules.
   draco._loadLibrary=async file=>{
    const d=await import('./draco34.js');
    if(file.endsWith('.wasm'))return Uint8Array.from(atob(d.wasm),c=>c.charCodeAt(0)).buffer;
    if(file==='draco_wasm_wrapper.js')return d.wrapper;
    throw Error('This Draco model requires WebAssembly')
   }
  }
  const asset=await bounded(new GLTFLoader(manager).setDRACOLoader(draco).parseAsync(bytes,''),signal);
  const root=asset.scene;
  root.updateMatrixWorld(true);
  const meshes=[],textures=new Set();
  let vertices=0;
  root.traverseVisible(o=>{
   if(!o.isMesh||!o.geometry?.attributes.position||!o.material)return;
   if(o.isInstancedMesh||Array.isArray(o.material))throw Error('Export material parts as separate primitives');
   const names=[];
   for(let p=o;p;p=p.parent)names.push(p.name||'');
   meshes.push({o,names});
   vertices+=o.geometry.attributes.position.count;
   for(const t of Object.values(o.material))if(t?.isTexture){
    t.userData.shared34=true;textures.add(t)
   }
  });
  const dispose=()=>{
   for(const {o} of meshes){o.geometry.dispose();o.material.dispose()}
   for(const t of textures){t.dispose();t.source?.data?.close?.()}
  };
  if(!vertices||vertices>200000||meshes.length>48||signal.aborted){
   dispose();throw Error('No renderable item or the item exceeds the mesh budget')
  }
  return {meshes,dispose}
 }finally{
  if(!--active)retire=setTimeout(()=>{draco?.dispose();draco=null},30000)
 }
}

// In-flight downloads and immutable material maps are shared. Geometry is
// copied only when binding to an individual body, never for a recolor frame.
function acquire(url){
 let r=cache.get(url);
 if(!r){
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),12000);
  r={refs:0,controller};
  r.ready=bounded(parse(url,controller.signal),controller.signal).then(asset=>{
   failure.delete(url);
   r.asset=asset;return asset
  }).catch(e=>{
   if(cache.get(url)===r)cache.delete(url);
   if(!controller.signal.aborted||r.refs)failure.set(url,Date.now()+30000);
   throw e
  }).finally(()=>clearTimeout(timeout));
  cache.set(url,r)
 }
 r.refs++;clearTimeout(r.timer);return r
}
function release(url,r){
 if(!r||--r.refs||cache.get(url)!==r)return;
 const discard=()=>{
  if(!r.refs&&cache.get(url)===r){
   cache.delete(url);r.controller.abort();r.asset?.dispose()
  }
 };
 if(cache.size>6)discard();
 else r.timer=setTimeout(discard,r.asset?30000:750)
}

function targetCage(target){
 const bounds=new T.Box3(),parts=[];
 target.updateWorldMatrix(true,true);
 const inv=new T.Matrix4().copy(target.matrixWorld).invert();
 target.traverse(o=>{
  if(!o.isMesh||!o.geometry?.attributes.position||(target.isMesh&&target!==o))return;
  const g=o.geometry;
  if(!g.boundingBox)g.computeBoundingBox();
  bounds.union(g.boundingBox.clone().applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld)));
  parts.push(o)
 });
 if(!parts.length||bounds.isEmpty())throw Error('Target has no geometry');
 return {bounds,parts}
}

function selectParts(asset,item){
 const part=item.part34;
 if(!part||part==='display'||item.slot!=='set'||typeof item.modelUrl!=='string')return asset.meshes;
 const filter=new RegExp('(^|[^a-z])'+part.replace(/[^a-z]/gi,'')+'([^a-z]|$)','i');
 const subset=asset.meshes.filter(m=>m.names.some(name=>filter.test(name)));
 if(subset.length)return subset;
 throw Error('Set needs a named node for '+part)
}

function roleFor(m){
 const mat=m.o.material,tag=mat.userData.role34||'';
 const label=tag||[mat.name,m.names[0]].join(' ');
 if(/metal|steel|gold|brass|chrome|zip|button|buckle|hardware|chain|\bring|rivet|snap|clasp/i.test(label))return 'hardware';
 if(/print|decal|logo|label|trim|accent|embroid|patch|tag|led|glass|sole|lace/i.test(label))return 'logo';
 if(/dye|fabric|cloth|canvas|primary|main|leather|denim|knit|cotton|webbing/i.test(label))return 'fabric';
 return ''
}

// Find three nearby cage samples without scanning the entire garment for
// each vertex. Duplicate seam vertices share a position and get the same
// weights even when their normal and UV attributes differ.
function binder(g,b){
 const pos=g.attributes.position,ids=[0,0,0],ds=[0,0,0];
 const coords=[0,0,0];
 function tree(list,k){
  if(!list.length)return null;
  list.sort((i,j)=>pos.getComponent(i,k)-pos.getComponent(j,k));
  const mid=list.length>>1,next=(k+1)%3;
  return {idx:list[mid],axis:k,left:tree(list.slice(0,mid),next),right:tree(list.slice(mid+1),next)}
 }
 const root=tree([...new Set(g.index?.array||Array.from({length:pos.count},(_,i)=>i))],0);
 function query(node){
  const v=node.idx,k=node.axis,dx=pos.getX(v)-coords[0],dy=pos.getY(v)-coords[1],dz=pos.getZ(v)-coords[2];
  const d=k===0?dx:k===1?dy:dz,near=d>0?node.left:node.right,far=d>0?node.right:node.left;
  const dist=dx*dx+dy*dy+dz*dz;
  if(dist<ds[2]){
   let r=2;while(r>0&&dist<ds[r-1]){ds[r]=ds[r-1];ids[r]=ids[r-1];r--}
   ds[r]=dist;ids[r]=v
  }
  if(near)query(near);
  if(far&&d*d<ds[2])query(far)
 }
 const radius=b.getSize(new T.Vector3()).length();
 return (x,y,z)=>{
  coords[0]=x;coords[1]=y;coords[2]=z;
  ds.fill(Infinity);query(root);
  return {ids,ds,radius}
 }
}
function weights(g,base,nearest){
 const a=g.attributes.position,source=base.attributes;
 const ids=new Float32Array(a.count*4),weights=new Float32Array(ids.length);
 const influence=new Map(),n=new T.Vector3(),p=new T.Vector3(),anchor=new T.Vector3(),v=new T.Vector3();
 for(let i=0;i<a.count;i++){
  const q=nearest(a.getX(i),a.getY(i),a.getZ(i));
  // Rest-pose clearance is inherited from the fitted clothing. Only push
  // inwards-facing penetrations out to the local tangent plane. Keep
  // distant authored relief, hems and disconnected details intact.
  if(source.normal&&q.ds[0]<(q.radius*.055)**2){
   n.set(0,0,0);anchor.set(0,0,0);let total=0;
   for(let k=0;k<3;k++){
    const f=1/(1e-8+q.ds[k]),index=q.ids[k];
    n.addScaledVector(v.fromBufferAttribute(source.normal,index),f);
    anchor.addScaledVector(v.fromBufferAttribute(source.position,index),f);total+=f
   }
   anchor.divideScalar(total);
   if(n.length()>.56*total){
    n.normalize();p.fromBufferAttribute(a,i);
    const gap=v.subVectors(anchor,p).dot(n)+q.radius*.0009;
    if(gap>0){
     p.addScaledVector(n,Math.min(gap,.029*q.radius));
     a.setXYZ(i,p.x,p.y,p.z)
    }
   }
  }
  influence.clear();
  for(let j=0;j<3;j++){
   const v=q.ids[j],scale=1/(q.ds[j]+1e-8);
   for(let k=0;k<(source.ids?4:1);k++){
    const w=scale*(source.weights?.getComponent(v,k)??1);
    if(!w)continue;
    const id=source.ids?.getComponent(v,k)??source.part?.getX(v)??0;
    influence.set(id,(influence.get(id)||0)+w)
   }
  }
  const best=Array.from(influence).sort((a,b)=>b[1]-a[1]).slice(0,4);
  const sum=best.reduce((n,[,weight])=>n+weight,0);
  if(!sum)throw Error('Empty bind weights');
  for(const [k,[id,w]] of best.entries()){ids[i*4+k]=id;weights[i*4+k]=w/sum}
 }
 g.setAttribute('ids',new T.BufferAttribute(ids,4));
 g.setAttribute('weights',new T.BufferAttribute(weights,4))
}

// Preserve the GLB's PBR, maps, normals and custom tier shader while using
// exactly the same palette of live joint matrices as its fitted garment.
function skin(m,bones,rig){
 const palette=bones||rig,n=palette.value.length/(bones?4:16),prior=m.onBeforeCompile,key=m.customProgramCacheKey?.()||'';
 const code=bones?
  'uniform vec4 bind34['+n+'];mat4 joint34(float id){int i=3*int(id);return transpose(mat4(bind34[i],bind34[i+1],bind34[i+2],vec4(0.,0.,0.,1.)));}':
  'uniform mat4 bind34['+n+'];mat4 joint34(float id){return bind34[int(id)];}';
 m.customProgramCacheKey=()=>key+':bind34:'+n+':'+!!bones;
 m.onBeforeCompile=function(shader,renderer){
  shader.uniforms.bind34=palette;
  shader.vertexShader=code+'\nattribute vec4 ids,weights;\n'+shader.vertexShader
   .replace('#include <beginnormal_vertex>',`
    #include <beginnormal_vertex>
    mat4 deformed34=joint34(ids.x)*weights.x+joint34(ids.y)*weights.y+joint34(ids.z)*weights.z+joint34(ids.w)*weights.w;
    objectNormal=mat3(deformed34)*objectNormal;
    #ifdef USE_TANGENT
     objectTangent=mat3(deformed34)*objectTangent;
    #endif
   `)
   .replace('#include <begin_vertex>','#include <begin_vertex>\n transformed=(deformed34*vec4(transformed,1.)).xyz;');
  prior?.call(this,shader,renderer)
 }
}

function attach(target,item,asset,record,options){
 const {parts,bounds}=targetCage(target),selection=selectParts(asset,item);
 const src=new T.Box3(),size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3());
 let dye=null;
 for(const m of selection){
  const g=m.o.geometry;
  if(!g.boundingBox)g.computeBoundingBox();
  src.union(g.boundingBox.clone().applyMatrix4(m.o.matrixWorld));
  if(!roleFor(m)&&(!dye||dye.geometry.attributes.position.count<g.attributes.position.count))dye=m.o
 }
 if(selection.some(m=>roleFor(m)==='fabric'))dye=null;
 const original=src.getSize(new T.Vector3()),origin=src.getCenter(new T.Vector3());
 const scale=axes.filter(k=>original[k]>1e-6&&size[k]>1e-6).map(k=>size[k]/original[k]);
 if(!scale.length||!scale.every(Number.isFinite))throw Error('Unusable model dimensions');
 const uniform=Math.min(...scale);
 const resize=axes.map(k=>size[k]>1e-6&&original[k]>1e-6?size[k]/original[k]:uniform);
 const transform=new T.Matrix4().makeTranslation(...center.toArray())
  .multiply(new T.Matrix4().makeScale(...resize))
  .multiply(new T.Matrix4().makeTranslation(-origin.x,-origin.y,-origin.z));
 const {bones,rig}=target.material?.uniforms||{};
 const attrs=target.geometry?.attributes;
 const bind=(rig||bones&&attrs?.ids&&attrs?.weights)&&target.geometry;
 const nearest=bind?binder(bind,bounds):null;
 const group=record.group=new T.Group();
 group.name='GLB '+item.sku;
 for(const source of selection){
  const o=source.o,role=roleFor(source)||(o===dye?'fabric':'logo');
  const mat=o.material.isMeshStandardMaterial?o.material.clone():new T.MeshStandardMaterial({color:o.material.color,map:o.material.map,side:o.material.side});
  const g=o.geometry.clone(),mesh=new T.Mesh(g,mat);
  mesh.name=o.name;mesh.frustumCulled=false;mesh.receiveShadow=target.receiveShadow;
  mesh.renderOrder=target.renderOrder;group.add(mesh);
  g.deleteAttribute('skinIndex');g.deleteAttribute('skinWeight');
  g.applyMatrix4(new T.Matrix4().multiplyMatrices(transform,o.matrixWorld));
  if(!g.attributes.normal)g.computeVertexNormals();
  if(role==='fabric'&&item.color)mat.color.set(item.color);
  mat.userData={...mat.userData,role34:role,coastShared:true};
  if(bind){weights(g,bind,nearest);g.computeBoundingBox();g.computeBoundingSphere()}
  options.fit?.(mesh,target,item);
  const originalParticles=parts.some(o=>o.children.some(c=>c.userData.particles34));
  (options.finish||finish34)(mat,{...item,noSparks34:item.noSparks34||originalParticles||source!==selection[0]},role,mesh);
  if(bind)skin(mat,bones,rig)
 }
 target.add(group);
 // Mask only the original drawings. The socket, its descendants, animation
 // data and shared materials are left intact for other items and rollback.
 for(const o of new Set([...parts,...(options.hide||[])])){
  if(!o)continue;
  record.masks.set(o,o.layers.mask);o.layers.mask=0
 }
 target.userData.model34=group.uuid
}

export function dropModel34(target){
 const r=mounted.get(target);if(!r)return;
 mounted.delete(target);delete target.userData.model34;
 r.signal?.removeEventListener('abort',r.drop);
 r.cancel.abort();
 for(const g of r.watched)g.removeEventListener('dispose',r.disposed);
 for(const [o,mask] of r.masks)o.layers.mask=mask;
 r.group?.removeFromParent();
 r.group?.traverse(o=>{if(!o.geometry?.userData?.shared34)o.geometry?.dispose();o.material?.dispose()});
 release(r.url,r.resource)
}
export function updateModel34(target){return mounted.get(target)?.group}
export async function modelsReady34(root){
 const pending=[];
 root.traverse(o=>{if(waits.has(o))pending.push(waits.get(o))});
 return Promise.all(pending)
}
export function swap34(target,item,options={}){
 if(!target||!mounted.has(target)&&!hasModel34(item))return false;
 const pending=mount(target,item,options);
 waits.set(target,pending);
 pending.finally(()=>{if(waits.get(target)===pending)waits.delete(target)});
 return pending
}
async function mount(target,item,options){
 if(!target)return false;
 if(mounted.has(target))dropModel34(target);
 if(!hasModel34(item)||options.signal?.aborted)return false;
 item={...entry[item.sku],...item};
 let url;try{url=new URL(sourceFor(item),document.baseURI).href}catch{return false}
 if(!/^https?:/i.test(url)||!new URL(url).pathname.toLowerCase().endsWith('.glb')||failure.get(url)>Date.now())return false;
 const r={url,masks:new Map(),watched:new Set(),cancel:new AbortController(),signal:options.signal};
 mounted.set(target,r);
 r.drop=()=>{if(mounted.get(target)===r)dropModel34(target)};
 target.traverse(o=>{if(o.geometry&&!o.isPoints&&(o===target||!target.isMesh))r.watched.add(o.geometry)});
 // Never splice a group's children from inside Object3D.traverse.
 // Cancel immediately, then detach after its parent's traversal completes.
 r.disposed=target.isMesh?r.drop:()=>{r.cancel.abort();queueMicrotask(r.drop)};
 for(const g of r.watched)g.addEventListener('dispose',r.disposed);
 r.signal?.addEventListener('abort',r.drop,{once:true});
 try{
  r.resource=acquire(url);
  const asset=await bounded(r.resource.ready,r.cancel.signal);
  if(mounted.get(target)!==r||r.cancel.signal.aborted)return false;
  attach(target,item,asset,r,options);
  options.changed?.(target,r.group);
  return true
 }catch(error){
  if(mounted.get(target)===r){
   r.drop();
   if(!options.signal?.aborted&&error.name!=='AbortError')console.warn('Using procedural item',item.sku,error.message)
  }
  return false
 }
}
