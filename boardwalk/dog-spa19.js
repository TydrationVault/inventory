import {finish34} from './pbr34.js';
import {swap34,dropModel34} from './models34.js';
import * as T from './three.js?v=18a1fb25';
import {batch} from './tackle.js?v=2612271115';
import {finish19} from './pet-fit19.js';
const ease=v=>(v=Math.max(0,Math.min(1,v)),v*v*(3-2*v));
// One short shot for the local shopper, independent of the network trail.
// A quick dip into spa-blue hides the move past the shelving. Each frame
// is derived from the normal gameplay camera and leaves its orbit intact.
export function spaShot19(scene,p,item,t){
 const wash=item.sku==='bath',x=-23.32,y=wash?.56:.84,z=wash?-31.04:-33.06;
 const fx=new T.Group(),tool=new T.Group(),shape=batch();
 scene.add(fx);fx.visible=false;fx.add(tool);fx.position.set(x,y,z);
 const start=p.g.position.clone(),facing=p.g.rotation.y;
 let age=0,removed=false;
 const hose=[],up=new T.Vector3(0,1,0),next=new T.Vector3(),a=new T.Vector3(),v=new T.Vector3();
 if(wash){
  // Segments share a flexible rubber profile. The last joint runs from
  // the fixed wall connector to the animated hand sprayer.
  const pipe=new T.SphereGeometry(1,8,6),rubber=new T.MeshLambertMaterial({color:0x172c43});
  for(let i=0;i<16;i++){const o=new T.Mesh(pipe,rubber);fx.add(o);hose.push(o)}
 }
 function bend(){
  a.set(.34,.94,-.735);
  for(let i=1;i<=hose.length;i++){
   const t=i/hose.length,q=1-t,o=hose[i-1];
   next.set(.34*q+(tool.position.x+.054)*t+.13*Math.sin(t*Math.PI),.94*q+(tool.position.y+.204)*t+.188*Math.sin(t*Math.PI),-.735*q+tool.position.z*t);
   v.subVectors(next,a);o.position.copy(a).lerp(next,.5);o.scale.set(.019,v.length()*.8,.019);
   o.quaternion.setFromUnitVectors(up,v.normalize());a.copy(next)
  }
 }
 const fade=document.createElement('div');
 fade.style&&(fade.style.cssText='position:fixed;inset:0;background:#082d40;opacity:0;pointer-events:none;z-index:80');
 document.body?.append(fade);
 const h=p.rig.height,head=wash?.91*h:.83*h;
 const motes=finish19(fx,wash,item.color);motes.position.y=.48*h;
 if(wash){
  shape.tube(.11,.18,0,0,.05,0,.021,.026,0x8dbac7);
  shape.tube(0,.08,0,0,.014,0,.046,.085,0xddeef3,16);
  shape.tube(0,.017,0,0,0,0,.079,.08,0x185465,16);
  for(let i=0;i<13;i++){
   const a=i*2.4,dx=.07*Math.cos(a),dz=.07*Math.sin(a);
   shape.tube(dx*.8,0,dz*.8,dx*1.4,-.33,dz*1.4,.002,.004,i%2?0xc0ffff:0x79ccff,5)
  }
 }else if(item.sku==='nails'){
  shape.tube(0,0,0,0,.13,0,.008,.012,item.color);
  shape.tube(0,.052,0,0,.13,0,.023,.022,0xffc253,12)
 }else if(item.sku==='softbrush'||item.sku==='shorecomb'){
  const brush=item.sku==='softbrush';
  shape.tube(0,0,0,.155,.075,0,.025,.019,item.color);
  shape.box(0,0,0,brush?.092:.026,.034,.16,item.color);
  for(let i=-5;i<=5;i++)shape.box(0,-.033,i*.014,brush?.087:.012,.05,.006,brush?0xf4d8a3:0xb2dce5)
 }else if(['sparkle','breezemist','glowmist'].includes(item.sku)){
  shape.tube(.10,.025,0,0,-.03,0,.042,.031,item.color,16);
  shape.tube(.12,.017,0,.12,-.11,0,.022,.021,0x145979)
 }else{
  shape.tube(0,0,0,.155,.075,0,.025,.019,0x1ebdb3);
  shape.box(0,0,0,.096,.038,.124,0xffae59);
  for(let i=-3;i<=3;i++)shape.box(0,-.042,i*.018,.083,.049,.005,0x132b47)
 }
 const device=shape.mesh(tool);
 finish34(device.material,item,wash?'hardware':'fabric',device);
 swap34(device,item);
 function dispose(){
  if(removed)return;
  removed=true;dropModel34(device);fade.remove?.();fx.removeFromParent();fx.traverse(o=>{if(!o.geometry?.userData?.shared34)o.geometry?.dispose();o.material?.dispose()});
  p.g.position.copy(start);p.g.rotation.y=facing;p.g.visible=true;p.spa19=null
 }
 return {dispose,tick(time){
   age=time-t;
   if(age>4.5){dispose();return}
   const cover=Math.max(0,Math.min(1,1.25-Math.abs(age-.32)*4,1.25));
   if(fade.style)fade.style.opacity=Math.max(cover,Math.max(0,Math.min(1,1.25-Math.abs(age-4.18)*4)));
   motes.material.uniforms.clock.value=age;
   fx.visible=age>.32&&age<4.18;
   if(fx.visible){
    p.g.position.copy(fx.position);
    p.g.rotation.y=-.09+.06*Math.sin(age*2.3);
    if(item.sku==='nails')tool.position.set(-.071,.067+.018*Math.sin(age*9),h*.34);
    else tool.position.set(-.08+.066*Math.sin(age*5),head+.025*Math.cos(age*7),.28*Math.sin(age*3));
    tool.rotation.z=wash?.31:.12*Math.cos(age*7);if(wash)bend()
   }else{p.g.position.copy(start);p.g.rotation.y=facing}
   p.g.visible=true
  },
  frame(cam){
   if(!fx.visible||removed)return false;
   const d=cam.aspect<.85?2.22:1.75;
   cam.position.set(x-d,y+1.31,z+1.05-.68*ease((age-.32)/3.86));
   cam.lookAt(x,y+.49*h,z+.03);cam.updateMatrixWorld();return true
  }}
}
