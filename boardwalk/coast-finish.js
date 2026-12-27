import {printSettings,printLayer} from './sign-resolution.js';
// Apply atlas finishes to existing articulated meshes without rebaking
// transforms, splitting draw calls or changing their vertex/skin ordering.
import * as T from './three.js?v=18a1fb25';
import {MeshStandardMaterial} from './coast-pbr.js';
import {avatarFinish} from './coast-atlas.js';

export function coastInk(canvas,options={}){
 const map=canvas.isTexture?canvas:new T.CanvasTexture(canvas);
 map.anisotropy=4;printSettings(map);map.colorSpace=T.SRGBColorSpace;
 const {material,tiles}=avatarFinish();
 const [u,v,w,h]=tiles.get('paint');
 // Share the physical texture source with the station atlas. An independent
 // UV transform keeps the original lettering and its transparent edge.
 const finish=material.bumpMap.clone();
 finish.offset.set(u,v);finish.repeat.set(w,h);finish.needsUpdate=true;
 const ink=new MeshStandardMaterial({map,bumpMap:finish,bumpScale:.006,
  roughnessMap:finish,roughness:.95,emissiveMap:map,emissive:0xffedd7,
  emissiveIntensity:.47,...options});
 ink.addEventListener('dispose',()=>finish.dispose());
 return printLayer(ink)
}
export function weather(root,kind='wood'){
 const {material,tiles}=avatarFinish();
 root.traverse(mesh=>{
  if(!mesh.isMesh||!mesh.material||Array.isArray(mesh.material))return;
  const old=mesh.material,g=mesh.geometry;
  if(old.isShaderMaterial||old.isMeshStandardMaterial)return;
  if(!g.attributes.normal)g.computeVertexNormals();
  mesh.castShadow=false;mesh.receiveShadow=true;
  if(old.map&&g.attributes.uv){
   mesh.material=coastInk(old.map,{side:old.side,transparent:old.transparent,opacity:old.opacity,alphaTest:old.alphaTest,depthWrite:old.depthWrite});
   old.dispose();return
  }
  const finish=typeof kind==='function'?kind(mesh):kind;
  const [u,v,w,h]=tiles.get(finish);
  const {position:p,normal:n,color}=g.attributes;
  const uv=new Uint16Array(2*p.count);
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
   const a=Math.abs(n.getX(i)),b=Math.abs(n.getY(i)),c=Math.abs(n.getZ(i));
   const s=a>c?z:x,t=b>Math.max(a,c)?(a>c?x:z):y;
   uv[i*2]=Math.round(65535*(u+w*(.5+.493*Math.sin(1.63*s+.14*t))));
   uv[i*2+1]=Math.round(65535*(v+h*(.5+.493*Math.sin(2.12*t+.09*s))))
  }
  g.setAttribute('uv',new T.BufferAttribute(uv,2,true));
  const mat=material.clone();
  mat.vertexColors=!!color;
  if(old.color)mat.color.copy(old.color);
  mat.transparent=old.transparent;mat.opacity=old.opacity;mat.depthWrite=old.depthWrite;
  if(old.polygonOffset){
   mat.polygonOffset=true;
   mat.polygonOffsetFactor=old.polygonOffsetFactor;
   mat.polygonOffsetUnits=old.polygonOffsetUnits
  }
  mat.emissiveIntensity=finish==='glow'?1.23:.22;
  mat.userData.coastShared=true;
  mesh.material=mat;old.dispose()
 });
 return root
}
