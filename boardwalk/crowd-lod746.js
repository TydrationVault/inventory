// Distance detail for the people of the Boardwalk. A visitor's hair alone
// can hold 60,000 triangles. Once those triangles are smaller than a pixel,
// draw a lighter index over the very same vertices, materials and pose.
// The change depends on the size on screen, so up close and on larger or
// zoomed displays every person keeps the complete model.
import * as T from './three.js?v=18a1fb25';
const steps=[.012,.024,.05],ready=[],at=new T.Vector3(),size=new T.Vector2();
let timer=0;
// Merge vertices that share a cell, a facing, a joint and a texture patch.
// Every key packs into one exact integer, so this stays quick on phones.
export function lighter746(geometry,cell){
 const {position,normal,uv,ids,motion516:moving}=geometry.attributes,src=geometry.index.array,count=position.count;
 const p=position.array,n=normal.array,t=uv?.array,j=ids?.array,m=moving?.array;
 const map=new Int32Array(count).fill(-1),cells=new Map(),out=[],seen=new Set();
 const place=i=>{
  if(map[i]>=0)return map[i];
  const a=3*i,q=k=>Math.round(p[a+k]/cell)+512&1023;
  let key=(q(0)*1024+q(1))*1024+q(2);
  key=key*8+(n[a]>0)+2*(n[a+1]>0)+4*(n[a+2]>0);
  key=key*128+(j?j[4*i]&127:0);
  key=key*256+(t?(Math.floor(t[2*i]*6)&15)*16+(Math.floor(t[2*i+1]*6)&15):0);
  // Swinging and spinning parts merge only within the same moving piece.
  if(m&&m[4*i]>.5)key+='|'+m[4*i]+'|'+m[4*i+1]+'|'+m[4*i+2]+'|'+m[4*i+3];
  let first=cells.get(key);
  if(first===undefined)cells.set(key,first=i);
  return map[i]=first
 };
 for(let i=0;i<src.length;i+=3){
  const a=place(src[i]),b=place(src[i+1]),c=place(src[i+2]);
  if(a===b||b===c||a===c)continue;
  const low=Math.min(a,b,c),[x,y,z]=low===a?[a,b,c]:low===b?[b,c,a]:[c,a,b];
  if(count<=131072){
   const key=(x*131072+y)*131072+z;
   if(seen.has(key))continue;
   seen.add(key)
  }
  out.push(a,b,c)
 }
 return count>65535?new Uint32Array(out):new Uint16Array(out)
}
// People built from the same parts share one prepared index.
const made=new WeakMap();
function shared(geometry,cell){
 const data=geometry.attributes.position.array,src=geometry.index.array;
 let sum=0;for(let i=0;i<src.length;i+=7)sum=(sum*31+src[i])%2147483647;
 if(!made.has(data))made.set(data,new Map());
 const all=made.get(data),key=cell+'/'+src.length+'/'+sum;
 if(!all.has(key))all.set(key,lighter746(geometry,cell));
 return all.get(key)
}
// Prepare meshes between frames, a few milliseconds at a time.
function work(){
 timer=0;
 const start=performance.now();
 do{
  const next=ready.shift();
  if(next)try{next()}catch(e){console.warn('Distance detail',e.message)}
 }while(ready.length&&performance.now()-start<6);
 if(ready.length)timer=setTimeout(work,12)
}
function later(job){ready.push(job);timer||=setTimeout(work,24)}
export function crowd746(mesh){
 const full=mesh.geometry;
 if(!full.index||full.index.count<3600)return;
 const levels=[];let state=0,level=-1,closed=false;
 // Disposal can begin on any visible level. Shared index fallbacks
 // can appear several times. Release each geometry only once.
 const close=event=>{
  if(closed)return;
  closed=true;
  const geometries=new Set([full,...levels]);
  for(const g of geometries)g.removeEventListener('dispose',close);
  geometries.delete(event.target);
  for(const g of geometries)g.dispose()
 };
 full.addEventListener('dispose',close);
 function build(){
  if(closed)return;
  for(const cell of steps){
   const last=levels[levels.length-1]||full,index=shared(full,cell);
   // Keep a level only when it saves a worthwhile amount.
   if(!index.length||index.length>last.index.count*.8){levels.push(last);continue}
   const g=new T.BufferGeometry();
   for(const name in full.attributes)g.setAttribute(name,full.attributes[name]);
   g.setIndex(new T.BufferAttribute(index,1));
   if(full.boundingSphere)g.boundingSphere=full.boundingSphere.clone();
   g.addEventListener('dispose',close);levels.push(g)
  }
  state=2
 }
 const before=mesh.onBeforeRender;
 mesh.onBeforeRender=function(renderer,scene,camera,...rest){
  before?.call(this,renderer,scene,camera,...rest);
  if(closed||this.geometry!==full&&!levels.includes(this.geometry))return;
  if(!camera.isPerspectiveCamera){level=-1;this.geometry=full;return}
  const m=this.matrixWorld.elements;
  at.setFromMatrixPosition(camera.matrixWorld);
  // Measure to the nearest part of the body, not to its feet.
  const away=Math.max(0,Math.hypot(at.x-m[12],at.y-m[13]-1,at.z-m[14])-1);
  renderer.getDrawingBufferSize(size);
  const scale=Math.hypot(m[4],m[5],m[6])||1;
  const pixel=2*away/(camera.projectionMatrix.elements[5]*(renderer.getRenderTarget()?.height||size.y))/scale;
  // Maintain the full model for inspection. At a long optical zoom,
  // subtract the camera-relative clearance before applying the threshold.
  const nearby=away/(camera.zoom||1)<(level<0?7.5:7);
  if(nearby){level=-1;this.geometry=full;return}
  if(!state){if(pixel>steps[0]){state=1;later(build)}return}
  if(state<2)return;
  // A margin on the way back prevents switching to and fro at one spot.
  let want=steps.length-1;
  while(want>=0&&pixel<=steps[want]*(level>=want?.88:1))want--;
  level=want;this.geometry=want<0?full:levels[want]
 }
}
