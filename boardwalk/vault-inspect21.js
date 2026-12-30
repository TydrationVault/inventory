import * as T from './three.js?v=18a1fb25';
import {miniature} from './miniatures.js?v=2612271115';
import {sculptFromArt} from './home-room.js';

// Reuse the models in the home's collection. For pictorial prizes without
// a tabletop model the gallery sculptor generates a two-sided relief.
export function display21(host,pic,tier){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(36,1,.05,45);
 const pivot=new T.Group(),model=new T.Group();
 let move=miniature(model,pic.alt);
 if(!move){
  const surface=document.createElement("canvas");
  surface.width=surface.height=768;
  const shape=sculptFromArt(surface.getContext("2d"),pic.naturalWidth?pic:null,"#ffd787",2,128);
  if(!shape)throw Error("No outline");
  const map=new T.CanvasTexture(surface);map.colorSpace=T.SRGBColorSpace;
  const material=new T.MeshLambertMaterial({map,emissiveMap:map,emissive:0x646464,alphaTest:.13,side:T.DoubleSide});
  model.add(new T.Mesh(shape,material))
 }
 pivot.add(model);scene.add(pivot);
 const light=new T.DirectionalLight(0xfff0dc,1.95),rim=new T.DirectionalLight(0x88daff,1.65);
 light.position.set(3,4,5);rim.position.set(-3,2,-4);
 scene.add(light,rim,new T.HemisphereLight(0xe4f4ff,0xffd6bd,1.83));
 move?.(0);
 model.updateMatrixWorld(true);
 const min=new T.Vector3(Infinity,Infinity,Infinity),max=new T.Vector3(-Infinity,-Infinity,-Infinity),point=new T.Vector3();
 model.traverse(o=>{
  const v=o.geometry?.attributes?.position;if(!v)return;
  for(let i=0;i<v.count;i++){point.fromBufferAttribute(v,i).applyMatrix4(o.matrixWorld);min.min(point);max.max(point)}
 });
 if(!Number.isFinite(min.x))throw Error("Empty miniature");
 const center=new T.Vector3().addVectors(min,max).multiplyScalar(.5);
 const base=new T.Group();pivot.add(base);base.add(model);base.position.copy(center).multiplyScalar(-1);
 const span=max.sub(min);
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true});
 const canvas=renderer.domElement;
 canvas.style.cssText="display:block;touch-action:none;width:100%;height:100%";canvas.setAttribute("aria-label","3D preview of "+pic.alt);
 host.replaceChildren(canvas);renderer.setPixelRatio(Math.min(2,devicePixelRatio));
 let zoom=1,x,y,id,frame,stamp=0;
 pivot.rotation.set(.065,-.22,0,"YXZ");
 function draw(){
  const {clientWidth:w,clientHeight:h}=host;if(!w||!h)return;
  camera.aspect=w/h;camera.position.z=(Math.max(span.y,span.x/camera.aspect,span.z/camera.aspect)*1.93+Math.min(span.x,span.z)*.38)/zoom;
  camera.far=Math.max(45,camera.position.z+span.length()*3);camera.updateProjectionMatrix();renderer.render(scene,camera)
 }
 const resize=new ResizeObserver(()=>{renderer.setSize(host.clientWidth,host.clientHeight,false);draw()});
 resize.observe(host);
 canvas.onpointerdown=e=>{id=e.pointerId;x=e.clientX;y=e.clientY;canvas.setPointerCapture(id)};
 canvas.onlostpointercapture=()=>{id=undefined};
 canvas.onpointermove=e=>{
  if(id!==e.pointerId)return;
  pivot.rotation.y+=(e.clientX-x)*.017;pivot.rotation.x=Math.max(-1.25,Math.min(1.25,pivot.rotation.x+(e.clientY-y)*.012));
  x=e.clientX;y=e.clientY;draw()
 };
 canvas.onwheel=e=>{e.preventDefault();zoom=Math.max(.72,Math.min(2.2,zoom*Math.exp(-e.deltaY*.0015)));draw()};
 const step=t=>{
  if(!host.isConnected)return;
  if(t-stamp>42&&!document.hidden){move(t*.001);stamp=t;draw()}
  frame=requestAnimationFrame(step)
 };
 if(move&&!matchMedia("(prefers-reduced-motion: reduce)").matches)frame=requestAnimationFrame(step);
 return {
  turn(){pivot.rotation.y+=Math.PI/3;draw()},
  zoom(){zoom=zoom>1?1:1.55;draw()},
  stop(){
   cancelAnimationFrame(frame);resize.disconnect();
   model.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()});
   renderer.dispose();renderer.forceContextLoss();canvas.remove()
  }
 }
}
