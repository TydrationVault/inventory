import {pixelRatio} from './coast-performance.js';
import * as T from './three.js?v=18a1fb25';
import {sculpture} from './sand-model.js?v=18f5be870a';
// Re-render on drag and resize only. The same inspection view is used by moderators.
export function preview(container,design,light=false){
 const r=new T.WebGLRenderer({antialias:!light,alpha:true,powerPreference:'low-power'});
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(32,1,.1,32),obj=sculpture(design);
 const key=new T.DirectionalLight(0xffedca,2.28);key.position.set(4,7,3);
 const rim=new T.DirectionalLight(0xffb258,.66);rim.position.set(-6,3,-5);
 scene.add(obj,key,rim,new T.HemisphereLight(0xfffaff,0xf4bd91,1.65));
 let h=1;
 obj.traverse(o=>{if(o.geometry){o.geometry.computeBoundingBox();h=Math.max(h,o.geometry.boundingBox.max.y)}});
 const c=r.domElement;c.setAttribute('aria-label','3D sand sculpture. Drag to turn.');c.style.cssText='width:100%;height:100%;display:block;touch-action:none;cursor:grab';
 container.append(c);
 let down,dead=false;
 obj.rotation.y=-.29;
 function draw(){if(!dead)r.render(scene,camera)}
 function size(){
  const w=container.clientWidth,y=container.clientHeight;
  if(!w||!y||dead)return;
  r.setPixelRatio(Math.min(pixelRatio(),light?1:1.75));
  r.setSize(w,y,false);camera.aspect=w/y;
  const distance=Math.max(3.45,Math.max(2.92/camera.aspect,h*.89+1.54)/(2*Math.tan(16*Math.PI/180)));
  camera.position.set(0,distance*.39+.57*h,distance);camera.lookAt(0,h*.37,0);camera.updateProjectionMatrix();draw()
 }
 function turn(n){obj.rotation.y+=n;draw();cleanup.onTurn?.(obj.rotation.y)}
 c.onpointerdown=e=>{down=e.clientX;c.setPointerCapture?.(e.pointerId)};
 c.onpointermove=e=>{if(down!=null){turn((e.clientX-down)*.018);down=e.clientX}};
 c.onlostpointercapture=c.onpointercancel=c.onpointerup=()=>{down=null};
 const observer=new ResizeObserver(size);observer.observe(container);size();
 function cleanup(){
  if(dead)return;dead=true;observer.disconnect();c.remove();obj.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});r.dispose();r.forceContextLoss()
 }
 cleanup.turn=turn;
 cleanup.face=angle=>{obj.rotation.y=angle;draw()};
 cleanup.angle=()=>obj.rotation.y;
 cleanup.show=design=>{
  while(obj.children.length){const o=obj.children[0];o.geometry?.dispose();o.material?.dispose();o.removeFromParent()}
  const next=sculpture(design);obj.add(...next.children.slice());h=1;obj.traverse(o=>{if(o.geometry){o.geometry.computeBoundingBox();h=Math.max(h,o.geometry.boundingBox.max.y)}});
  obj.rotation.y=-.29;size()
 };
 return cleanup
}
export {names} from './sand-model.js?v=18f5be870a';
