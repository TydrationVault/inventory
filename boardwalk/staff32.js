import * as T from './three.js?v=18a1fb25';
import {simplify} from './guest-rig17.js';

// One job per idle turn across all the staff. Don't hold up spawning a
// guide, switching the camera or opening a shop to build a distant mesh.
const jobs=[];
// Build a standard Three sphere once. The stock avatar uses a shader for
// bone transforms, so scanning the bind-pose vertices is unnecessary.
const bounds=new T.BufferGeometry();
bounds.setAttribute('position',new T.BufferAttribute(new Float32Array([0,1,0]),3));
bounds.computeBoundingSphere();
bounds.boundingSphere.radius=2;
function schedule(){
 if(globalThis.requestIdleCallback)requestIdleCallback(work,{timeout:100});
 else setTimeout(work,16)
}
function work(){
 while(jobs.length&&jobs[0].signal?.aborted)jobs.shift();
 jobs.shift()?.prepare();
 if(jobs.length)schedule()
}
export function staff32(model,signal){
 if(model.look123)return (cam,dt)=>model.update(dt,0,0);
 const parts=[],center=new T.Vector3();
 let far=false,elapsed=0;
 for(const mesh of model.group.children){
  const g=mesh.geometry;
  if(!g?.index||!g.attributes.position)continue;
  // Shader skinning can move the hands away from their rest position.
  // Include an entire wave in the renderer's frustum test.
  g.boundingSphere=bounds.boundingSphere.clone();
  mesh.frustumCulled=true;
  if(g.index.count<3000)continue;
  // Reserve space for reduced indices before the first GPU upload.
  // The geometry, fitted vertices, bones, UVs and shadow hooks stay live.
  const src=g.index.array,full=src.length,indices=new src.constructor(full*2);
  indices.set(src);
  const attr=new T.BufferAttribute(indices,1);
  g.setIndex(attr);g.setDrawRange(0,full);
  jobs.push({signal,prepare(){
   const reduced=simplify({attributes:g.attributes,index:{array:src}},mesh.name,.03);
   const low=reduced.length;
   if(!low||low>=full)return;
   indices.set(reduced,full);
   attr.addUpdateRange(full,low);attr.needsUpdate=true;
   parts.push({g,full,low});
   if(far)g.setDrawRange(full,low)
  }});
  if(jobs.length===1)schedule()
 }
 return (cam,dt)=>{
  const p=model.group.localToWorld(center.set(0,1,0));
  const range=(far?18:21)*Math.max(1,(cam?.projectionMatrix.elements[5]||0)/1.8);
  const next=!!cam&&!cam.userData.telescope518&&p.distanceToSquared(cam.position)>range*range;
  if(next!==far){
   far=next;
   for(const {g,full,low} of parts)g.setDrawRange(far?full:0,far?low:full)
  }
  elapsed+=dt;
  if(far&&elapsed<1/30)return;
  model.update(elapsed,0,0);elapsed=0
 }
}
