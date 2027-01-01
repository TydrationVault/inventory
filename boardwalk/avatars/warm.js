import {Mesh,MeshBasicMaterial} from '../three.js?v=18a1fb25';
// The installed renderer visits a Mesh's buffers before checking its
// material's visibility. Upload immutable attributes on the normal render
// pass, with no shader or draw call, no duplicate geometry or texture.
const transfers124=[];
let blank124;
function stage124(model,signal){
 if(!world?.streamBuffers124||document.hidden||signal?.aborted)return;
 const host=world,seen=new Set(),list=[];
 model.group.traverseVisible(object=>{
  const g=object.geometry;
  if(!object.isMesh||!g?.isBufferGeometry||seen.has(g)||!g.attributes.position)return;
  seen.add(g);
  let bytes=0;
  for(const a of Object.values(g.attributes))bytes+=a.array?.byteLength||0;
  list.push({g,bytes});
 });
 if(!list.length)return;
 return new Promise(resolve=>{
  const job={list,finish};let timer;
  function finish(){
   clearTimeout(timer);signal?.removeEventListener('abort',finish);host.signal.removeEventListener('abort',finish);
   const index=transfers124.indexOf(job);if(index!==-1)transfers124.splice(index,1);
   resolve()
  }
  transfers124.push(job);
  timer=setTimeout(finish,1250);
  signal?.addEventListener('abort',finish,{once:true});host.signal.addEventListener('abort',finish,{once:true})
 })
}
export function streamFrame124(scene,owner=scene){
 if(!transfers124.length||world?.scene!==owner)return;
 const job=transfers124[0],temporary=[];
 let bytes=0;
 blank124??=new MeshBasicMaterial({visible:false});
 // Never split or copy a buffer. A large standalone attribute goes alone.
 while(job.list.length&&temporary.length<10){
  const next=job.list[job.list.length-1];
  if(bytes&&bytes+next.bytes>768*1024)break;
  job.list.pop();bytes+=next.bytes;
  const carrier=new Mesh(next.g,blank124);carrier.frustumCulled=false;
  temporary.push(carrier);scene.add(carrier)
 }
 return ()=>{
  for(const c of temporary)c.removeFromParent();
  if(!job.list.length)job.finish()
 }
}
export async function warmVisitor124(model,signal){
 if(world)await warm(model,{...world,signal,visitor:true,limit:3400});
 if(!signal.aborted)await stage124(model,signal)
}
// Get a new outfit ready while the old one is still on screen. Shader programs
// are built by the driver in the background and textures go up a few at a
// time, so the swap itself is an ordinary frame. Every wait has an end: an
// avatar is always shown, prepared or not.
let world=null;
// Checking a program for errors makes the browser wait for the driver. Keep
// the messages while developing only.
export function quiet(renderer){
 const host=globalThis.location?.hostname||'';
 renderer.debug.checkShaderErrors=/^(localhost|127\.|\[::1\])/.test(host)||new URLSearchParams(globalThis.location?.search||'').has('debug');
 return renderer
}
// The boardwalk registers its renderer, scene and camera once.
export function warmHost(host){
 world=host;
 host.signal?.addEventListener('abort',()=>{if(world===host)world=null},{once:true})
}
const rest=ms=>new Promise(ok=>setTimeout(ok,ms));
// Fitted clothes bring their own shadow programs. Build them for the sun's
// shadow map, with the side the shadow pass will choose.
const sides={0:1,1:0,2:2};
function shadows(root,renderer,scene,camera){
 let map;scene.traverse(o=>{if(o.isDirectionalLight&&o.castShadow)map??=o.shadow.map});
 if(!map||!renderer.shadowMap.enabled)return [];
 const casts=[];
 root.traverse(o=>{
  const material=o.customDepthMaterial;
  if(!o.isMesh||!o.castShadow||!material||Array.isArray(o.material))return;
  material.side=o.material.shadowSide??sides[o.material.side];
  casts.push(Object.create(o,{material:{value:material}}))
 });
 if(!casts.length)return [];
 const target=renderer.getRenderTarget();
 try{
  renderer.setRenderTarget(map);
  return [...renderer.compile({traverse(fn){casts.forEach(fn)},traverseVisible(){}},camera,scene)]
 }finally{renderer.setRenderTarget(target)}
}
// Concurrent nearby visitors can share the same 2K maps. Never let a
// second cold upload pile up behind the first. Wait for the driver to
// finish in the background, yielding to movement and input between maps.
let uploads130=Promise.resolve();
async function upload130(renderer,t,live){
 const ready=()=>renderer.properties.get(t).__version===t.version;
 if(ready())return;
 const job=uploads130.then(async()=>{
  if(!live()||ready()||document.hidden)return;
  renderer.initTexture(t);
  const gl=renderer.getContext();
  const fence=gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
  try{
   if(fence)gl.flush();
   // Even a fast upload yields a paint. Use a timer as well because
   // hidden and suspended tabs can stop receiving animation callbacks.
   await new Promise(resolve=>{
    const id=requestAnimationFrame(()=>{clearTimeout(timer);resolve()});
    const timer=setTimeout(()=>{cancelAnimationFrame(id);resolve()},90)
   });
   while(fence&&live()&&!document.hidden&&gl.clientWaitSync(fence,0,0)===gl.TIMEOUT_EXPIRED)await rest(8)
  }finally{if(fence&&!gl.isContextLost())gl.deleteSync(fence)}
 });
 uploads130=job.catch(()=>{});
 await job
}
export async function warm(model,{renderer,scene,camera,signal,limit=1400,visitor=false}={}){
 const root=model?.group||model;
 if(!root||!renderer||signal?.aborted||document.hidden)return;
 const end=performance.now()+limit;
 const live=()=>!signal?.aborted&&performance.now()<end&&!renderer.getContext().isContextLost();
 try{
  if(!live())return;
  // Lights, fog and shadows come from the scene it is about to join, so the
  // programs made here are the very ones that scene will ask for.
  const materials=[...renderer.compile(root,camera,scene)];
  materials.push(...shadows(root,renderer,scene,camera));
  const textures=new Set(),note=v=>{const t=v?.isTexture?v:v?.value;if(t?.isTexture&&!t.isRenderTargetTexture&&t.version>0&&t.image)textures.add(t)};
  for(const m of materials){
   for(const k in m)note(m[k]);
   for(const u of Object.values(m.uniforms||renderer.properties.get(m).uniforms||{}))note(u)
  }
  for(const t of textures){
   if(!live())return;
   if(visitor&&t.image.width*t.image.height>=1024*1024){
    await upload130(renderer,t,live);
    continue
   }
   const at=performance.now();
   renderer.initTexture(t);
   if(performance.now()-at>1.5)await rest(0)
  }
  // Wait without blocking where the browser can say when a program is done,
  // then read its inputs one program at a time instead of all in one frame.
  const programs=new Set(materials.map(m=>renderer.properties.get(m).currentProgram).filter(Boolean));
  if(renderer.extensions.has('KHR_parallel_shader_compile'))
   while(live()&&[...programs].some(p=>!p.isReady()))await rest(12);
  // Uniform introspection synchronously drains pending texture uploads on
  // some drivers, even with parallel shader compilation. Poll a GPU fence
  // without waiting on the main thread. Do not query after the soft deadline.
  const gl=renderer.getContext();
  if(programs.size&&live()&&gl.fenceSync&&gl.clientWaitSync){
   const fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
   if(fence)try{
    gl.flush();
    while(live()){
     const state=gl.clientWaitSync(fence,0,0);
     if(state===gl.WAIT_FAILED)return;
     if(state!==gl.TIMEOUT_EXPIRED)break;
     await rest(8)
    }
   }finally{if(!gl.isContextLost())gl.deleteSync(fence)}
  }
  for(const p of programs){
   if(!live())return;
   const at=performance.now();
   p.getUniforms();p.getAttributes();
   if(performance.now()-at>1.5)await rest(0)
  }
 }catch(error){console.warn('[Boardwalk] outfit preparation',error?.message)}
}
export const warmWorld=(model,signal)=>world?warm(model,{...world,signal}):undefined;
// A preview has its own lights. It draws with its own renderer, or with the
// boardwalk's when a phone shares one. Later detail levels use the same route.
export function warmPreview(model,{renderer=world?.renderer,scene,camera,signal}){
 const prepare=(next,stop=signal)=>warm(next,{renderer,scene,camera,signal:stop});
 model.warm703=prepare;
 return prepare(model)
}
