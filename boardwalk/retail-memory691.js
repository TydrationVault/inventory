// Only discard the GPU copy of rebuildable scenery. Three re-uploads the
// original buffers on the next draw. No material, avatar or catalog edits.
import {Vector3} from './three.js';
export function trimOutside691(scene,cam){
 if(!cam)return;
 const eye=new Vector3(),P=cam.projectionMatrix.elements;
 const discard=new Set(),keep=new Set();
 const slopes=[Math.hypot(1,1/P[0]),Math.hypot(1,1/P[5])];
 scene.traverse(mesh=>{
  if(!mesh.isMesh)return;
  const g=mesh.geometry,b=g?.boundingSphere;
  if(!b||mesh.isInstancedMesh||mesh.isSkinnedMesh||!mesh.frustumCulled||g.userData?.shared34)return;
  eye.copy(b.center).applyMatrix4(mesh.matrixWorld).applyMatrix4(cam.matrixWorldInverse);
  const radius=b.radius*mesh.matrixWorld.getMaxScaleOnAxis()+2;
  // Avoid cached shadows, streamable GLBs and all rigs. A material map
  // reused anywhere in view always wins over an eviction candidate.
  const cold=eye.length()>radius+14&&(eye.z>radius||
    Math.abs(eye.x)+eye.z/P[0]>radius*slopes[0]||Math.abs(eye.y)+eye.z/P[5]>radius*slopes[1]);
  const list=cold?discard:keep;
  const mat=mesh.material;
  if(!mat||Array.isArray(mat)||mat.isShaderMaterial||mat.skinning||mesh.userData?.model34)return;
  if(!mesh.castShadow&&!g.attributes.skinIndex&&g.attributes.position?.array?.byteLength>65536)list.add(g);
  const map=mat.map;
  if(map?.isCanvasTexture&&!map.userData.shared34&&!map.isRenderTargetTexture&&
     map.image?.width*map.image?.height>=131072)list.add(map)
 });
 for(const asset of discard)if(!keep.has(asset))asset.dispose()
}
