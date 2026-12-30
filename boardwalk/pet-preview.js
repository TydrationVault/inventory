import {dogKit17} from './dog-kit17.js';
import {pixelRatio} from './coast-performance.js';
import * as T from './three.js?v=18a1fb25';
import {petArt} from './pet-art.js?v=18cdd21ccb';

// Keep the actual player's companion in the scene. This is its own rig and
// renderer, using the same verified breed asset and collar as the Boardwalk.
export function previewDog(host,breed,{color,name,onReady,onError,onSpin,gear,breedKey}){
 const abort=new AbortController(),signal=abort.signal;
 const dog=petArt(breed,{name,color,signal});
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let paused=reduced,angle=-.59,raf=0,last=0,dead=false,drag=null,dirty=true;
 let renderer,observer,scene,camera,canvas,kit;
 const wearing=rows=>rows.filter(row=>!['bed','toy','bowl'].includes(row.slot)).sort((a,b)=>Number(a.slot==='leash')-Number(b.slot==='leash'));
 const pet={displayName:name,baseCollar:color,rig:dog,g:dog.group,key:breedKey,preview19:wearing(gear||[])};
 function dress(rows){
  if(dead)return;
  pet.preview19=wearing(rows);kit?.invalidate();dirty=true
 }
 const spin=play=>{paused=!play;onSpin(play)};
 function stop(){
  if(dead)return;
  dead=true;abort.abort();cancelAnimationFrame(raf);observer?.disconnect();
  kit?.dispose();dog.dispose();
  scene?.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});
  canvas?.remove();renderer?.dispose();renderer?.forceContextLoss()
 }
 function fail(){
  if(dead)return;
  stop();onError()
 }
 function size(){
  if(dead)return;
  const w=host.clientWidth,h=host.clientHeight;
  if(!w||!h)return;
  renderer.setPixelRatio(Math.min(pixelRatio(),1.8));
  renderer.setSize(w,h,false);
  const ratio=w/h,unit=dog.height;
  // Include ears and tail at every angle, even with the portrait canvas.
  const y=unit*Math.max(.729,1.13/ratio);
  const distance=y/Math.tan(Math.PI/30);
  camera.aspect=ratio;
  camera.position.set(0,.40*unit+.198*distance,.98*distance);camera.lookAt(0,.40*unit,0);
  camera.updateProjectionMatrix();dirty=true
 }
 function turn(by){
  if(dead)return;
  spin(false);angle+=by;dirty=true
 }
 function tick(now){
  if(dead)return;
  raf=requestAnimationFrame(tick);
  if(document.hidden||!canvas.isConnected)return;
  if(!dirty&&(paused||now-last<32))return;
  const dt=dirty?0:Math.min(.12,(now-last)/1000);
  last=now;dirty=false;
  if(!paused)angle+=dt*Math.PI/8;
  dog.group.rotation.y=angle;
  try{
   dog.update(dt,'idle');
   kit?.tick(now*.001,dt,null,'idle',true,true);
   renderer.render(scene,camera)
  }catch{fail()}
 }
 dog.ready.then(loaded=>{
  if(dead)return;
  // When the network is unavailable, keep the same built-in breed as the live companion.
  renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
  camera=new T.PerspectiveCamera(12,1,.02,48);
  const h=dog.height;
  scene=new T.Scene();
  const key=new T.DirectionalLight(0xffedd3,2.3);key.position.set(-3,6,5);
  const rim=new T.DirectionalLight(0xffe8bb,1.2);rim.position.set(5,4,-4);
  scene.add(dog.group,key,rim,new T.HemisphereLight(0xf5feff,0xb1d0dc,1.7));
  if(gear)kit=dogKit17(scene,pet,'preview');
  // Layered trim on the turntable, below the rig's contact shadow.
  for(const [y,r,color] of [[-.056,1,0x10283d],[-.022,1,0xffcb6b],[-.012,.976,0x16485d],[-.009,.916,0x58aaaf],[-.007,.903,0x277585]]){
   const disk=new T.Mesh(new T.CircleGeometry(r*h,80),new T.MeshBasicMaterial({color}));
   disk.rotation.x=-Math.PI/2;disk.position.y=y*h;scene.add(disk)
  }
  canvas=renderer.domElement;
  canvas.setAttribute('aria-label',name+' in 3D. Drag to turn.');
  canvas.setAttribute('role','img');
  const listen=(type,fn)=>canvas.addEventListener(type,fn,{signal});
  listen('webglcontextlost',fail);
  listen('pointerdown',e=>{
   if(!e.isPrimary||e.button!==0)return;
   canvas.setPointerCapture(e.pointerId);drag=e.clientX;spin(false)
  });
  listen('pointermove',e=>{
   if(!e.isPrimary||drag===null||!canvas.hasPointerCapture(e.pointerId))return;
   turn((e.clientX-drag)*Math.PI*2/Math.max(1,canvas.clientWidth*.84));drag=e.clientX
  });
  listen('lostpointercapture',()=>{drag=null});
  host.append(canvas);observer=new ResizeObserver(size);observer.observe(host);
  size();tick(performance.now());if(!dead){onReady();onSpin(!paused)}
 }).catch(fail);
 return {stop,turn,dress,toggle:()=>{if(!dead){spin(paused);dirty=true}}}
}
