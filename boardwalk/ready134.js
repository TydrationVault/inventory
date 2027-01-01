import {Mesh,MeshBasicMaterial,Vector3} from './three.js';
import {mobile} from './coast-performance.js';
import {trimOutside691} from './retail-memory691.js';
// Everything close to the player is handed to the graphics chip a little at
// a time, before the camera first turns to it. Without this, the first look
// around a shop built its shaders and sent every texture in the same frame.
//
// Phones reporting ample memory keep a larger preparation radius.
//
// If the phone ever closes the page for using too much, the note below is
// still there when it comes back, and that phone goes back to the careful way.
const LIVE='bw-live134',TIGHT='bw.tight134';
let tight=false;
if(mobile())try{
 if(sessionStorage.getItem(LIVE))localStorage.setItem(TIGHT,Date.now());
 sessionStorage.removeItem(LIVE);
 tight=Date.now()-(Number(localStorage.getItem(TIGHT))||0)<14*864e5;
 globalThis.addEventListener('pagehide',()=>{try{sessionStorage.removeItem(LIVE)}catch{}});
 globalThis.addEventListener('pageshow',e=>{if(e.persisted)try{sessionStorage.setItem(LIVE,'1')}catch{}})
}catch{}
export function roomy134(){
 if(!mobile())return true;
 if(tight)return false;
 const nav=globalThis.navigator;
 if(nav?.deviceMemory)return nav.deviceMemory>=6;
 // Screen dimensions say nothing about the available tab memory. On
 // WebKit only prepare nearby scenery, keeping all assets at full detail.
 return false
}
const BUFFER=640*1024;
export function readyWorld134({renderer,scene,cam,at,signal,extra=()=>[]}){
 const roomy=roomy134(),range=roomy?(mobile()?34:48):13;
 if(mobile())try{
  sessionStorage.setItem(LIVE,'1');
  signal.addEventListener('abort',()=>{try{sessionStorage.removeItem(LIVE)}catch{}},{once:true})
 }catch{}
 let sent=new WeakSet(),built=new WeakMap();
 const watched=new WeakSet(),p=new Vector3(),blank=new MeshBasicMaterial({visible:false});
 let queue=[],waiting=[],lights=[],scan=0,skip=0,stats={programs:0,textures:0,buffers:0};
 const forget=e=>sent.delete(e.target);
 signal.addEventListener('abort',()=>{queue=[];waiting=[];blank.dispose()},{once:true});
 // Buffers and textures this world no longer needs are simply not listed.
 function look(entry=false){
  const me=at(),list=[];lights=[];
  const reach=entry&&!mobile()?Infinity:range;
  const added=new Set();
  const note=o=>{
   if(o.isLight){lights.push(o);return}
   const g=o.geometry;
   if(!o.isMesh||o.isSkinnedMesh||!g?.attributes?.position||!o.material)return;
   const s=g.boundingSphere;let far;
   if(s){p.copy(s.center).applyMatrix4(o.matrixWorld);far=Math.hypot(p.x-me.x,p.z-me.z)-s.radius*o.matrixWorld.getMaxScaleOnAxis()}
   else far=Math.hypot(o.matrixWorld.elements[12]-me.x,o.matrixWorld.elements[14]-me.z);
   if(far<reach&&!added.has(o)&&!done(o)){added.add(o);list.push([far,o])}
  };
  scene.traverseVisible(note);
  // Window cards start invisible until the first camera step.
  for(const o of scene.children)if(o.userData.window138&&!added.has(o)&&!done(o)){
   list.push([0,o]);added.add(o)
  }
  if(roomy)for(const root of extra(me,reach))root.traverse(note);
  list.sort((a,b)=>b[0]-a[0]);queue=list.map(x=>x[1])
 }
 const mats=o=>Array.isArray(o.material)?o.material:[o.material];
 const key=m=>m.version;
 const done=o=>sent.has(o.geometry)&&mats(o).every(m=>!m||built.get(m)===key(m));
 // Some dynamic maps are owned by a video stream, a render
 // target or a shared source. Never retry a declined upload indefinitely.
 let tried=new WeakMap();
 const loaded=t=>renderer.properties.get(t).__version===t.version||tried.get(t)===t.version;
 function textures(o){
  const out=[];
  const note=v=>{const t=v?.isTexture?v:v?.value;if(t?.isTexture&&!t.isRenderTargetTexture&&!t.isVideoTexture&&t.version>0&&t.image&&t.image.complete!==false&&!loaded(t))out.push(t)};
  for(const m of mats(o)){
   if(!m)continue;
   for(const k in m)note(m[k]);
   for(const u of Object.values(m.uniforms||renderer.properties.get(m).uniforms||{}))note(u)
  }
  return out
 }
 // One small piece of work. Returns the buffers to send with this frame.
 function step(){
  if(waiting.length){
   const i=waiting.findIndex(q=>q.isReady());
   if(i>=0){const [q]=waiting.splice(i,1);q.getUniforms();q.getAttributes();return}
  }
  const o=queue.at(-1);if(!o)return;
  // Signs are painted onto one large sheet. Do a few of them per frame.
  if(o.userData.wake134&&!o.userData.wake134())return;
  if(!o.parent||!o.geometry||!o.material){queue.pop();return}
  const next=mats(o).find(m=>m&&built.get(m)!==key(m));
  // Let the driver finish one or two before it is handed another.
  if(next&&waiting.length>1)return;
  if(next){
   // Lights come from the last look, so a compile need not walk the world.
   const stage=Object.create(scene,{traverseVisible:{value:fn=>{for(const l of lights)fn(l)}}});
   const only={traverse:fn=>fn(o),traverseVisible(){}};
   for(const m of renderer.compile(only,cam,stage)){
    const q=renderer.properties.get(m).currentProgram;
    if(q&&!q.seen134){q.seen134=true;waiting.push(q);stats.programs++}
   }
   for(const m of mats(o))if(m)built.set(m,key(m));
   return
  }
  const [t]=textures(o);
  if(t){tried.set(t,t.version);renderer.initTexture(t);stats.textures++;return}
  const batch=[];let bytes=0;
  while(queue.length&&batch.length<12){
   const q=queue.at(-1),g=q.geometry;
   if(q!==o&&(!q.parent||q.userData.wake134||!q.material||
       !mats(q).every(m=>!m||built.get(m)===key(m))||textures(q).length))break;
   if(g&&!sent.has(g)){
    let n=0;for(const a of Object.values(g.attributes))n+=a.array?.byteLength||0;n+=g.index?.array?.byteLength||0;
    if(bytes&&bytes+n>BUFFER)break;
    bytes+=n;sent.add(g);
    if(!watched.has(g)){watched.add(g);g.addEventListener('dispose',forget)}
    const carrier=new Mesh(g,blank);carrier.frustumCulled=false;carrier.matrixAutoUpdate=false;batch.push(carrier)
   }
   queue.pop()
  }
  stats.buffers+=batch.length;
  return batch
 }
 // Material programs, full-resolution maps, lettering and immutable
 // buffers can be prepared before the first walk. The normal background
 // step still handles newly arrived and device-evicted assets.
 let seenX=Infinity,seenZ=Infinity;
 function remember(){
  const me=at();seenX=me.x;seenZ=me.z;scan=performance.now()+1600
 }
 function begin138(){
  scene.updateMatrixWorld();look(true);remember();
  return queue.length
 }
 function batch138(root){
  const stop=performance.now()+7;
  let bytes=0;
  for(let i=0;i<96&&(queue.length||waiting.length);i++){
   const count=queue.length+waiting.length,before=stats.textures;
   let carriers;
   try{carriers=step()}catch(error){
    // Keep interrupted artwork available to the original on-demand loader.
    if(!queue.length)throw error;
    queue.pop();console.warn('[Boardwalk] Deferred display',error?.message)
   }
   if(carriers)for(const mesh of carriers){
    const g=mesh.geometry;
    bytes+=g.index?.array?.byteLength||0;
    for(const a of Object.values(g.attributes))bytes+=a.array?.byteLength||0;
    root.add(mesh)
   }
   if(bytes>4*BUFFER||performance.now()>=stop||
      count===queue.length+waiting.length&&waiting.length>1&&before===stats.textures)break
  }
  if(!queue.length&&!waiting.length)remember()
 }
 return {roomy,stats,begin138,batch138,get left(){return queue.length+waiting.length},frame(dt){
  if(document.hidden||signal.aborted||renderer.getContext().isContextLost())return;
  const now=performance.now();
  if(!queue.length&&!waiting.length&&now>scan){
   const me=at();
   if(Math.hypot(me.x-seenX,me.z-seenZ)<4){scan=now+600;return}
   remember();look();return
  }
  // A frame that is already slow does not get extra work twice in a row.
  if(dt>.05&&(skip=!skip))return;
  let carriers;
  try{carriers=step()}catch(error){queue.pop();console.warn('[Boardwalk] preparation',error?.message)}
  if(!carriers?.length)return;
  for(const c of carriers)scene.add(c);
  return ()=>{for(const c of carriers)c.removeFromParent()}
 },travel(){
  // Cancel only speculative uploads. Never dispose the renderer or any
  // player model. Rebuildable off-camera scenery uploads again on demand.
  queue=[];lights=[];seenX=Infinity;scan=performance.now()+800;
  trimOutside691(scene,cam)
 },lost(){
  // The restored context owns a new set of programs, textures and buffers.
  // Never poll a program handle left behind by the previous context.
  waiting=[];queue=[];lights=[];seenX=Infinity;tried=new WeakMap();sent=new WeakSet();built=new WeakMap();scan=0
 }}
}
// Hand the driver the shaders of whatever the first frame will show, while
// the rest of the world is still being built. Nothing here waits for them.
export function sooner136({renderer,scene,cam,at,yaw,done}){
 try{
  const wide=Math.min(1.2,Math.tan(cam.fov*Math.PI/360)*cam.aspect+.12);
  const me=at(),sx=Math.sin(yaw),sz=-Math.cos(yaw),p=new Vector3(),list=[];
  scene.updateMatrixWorld();
  scene.traverseVisible(o=>{
   if(!o.isMesh||!o.material||!o.geometry||done.has(o))return;
   const s=o.geometry.boundingSphere;p.setFromMatrixPosition(o.matrixWorld);
   if(s)p.copy(s.center).applyMatrix4(o.matrixWorld);
   const x=p.x-me.x,z=p.z-me.z,r=s?s.radius*o.matrixWorld.getMaxScaleOnAxis():1,ahead=x*sx+z*sz;
   if(ahead<-r||Math.abs(x*sz-z*sx)>Math.max(0,ahead)*wide+r+4)return;
   done.add(o);list.push(o)
  });
  if(list.length)renderer.compile({traverse:fn=>list.forEach(fn),traverseVisible(){}},cam,scene);
  return list.length
 }catch(error){console.warn('[Boardwalk] early preparation',error?.message)}
}
