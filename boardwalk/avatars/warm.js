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
export async function warm(model,{renderer,scene,camera,signal,limit=1400}={}){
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
   const at=performance.now();
   renderer.initTexture(t);
   if(performance.now()-at>1.5)await rest(0)
  }
  // Wait without blocking where the browser can say when a program is done,
  // then read its inputs one program at a time instead of all in one frame.
  const programs=new Set(materials.map(m=>renderer.properties.get(m).currentProgram).filter(Boolean));
  if(renderer.extensions.has('KHR_parallel_shader_compile'))
   while(live()&&[...programs].some(p=>!p.isReady()))await rest(12);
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
