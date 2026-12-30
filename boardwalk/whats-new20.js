import * as T from './three.js?v=18a1fb25';
import {stores} from './store-layout6817.js';
import {markerScale} from './guide-markers18.js';

// One small, shared atlas and plane. Both strings, neon and the pointer are
// baked once, so the live badges require no text layout or canvas uploads.
function artwork(){
 const c=document.createElement('canvas');c.width=512;c.height=256;
 const g=c.getContext('2d');
 function silhouette(){
  g.beginPath();g.moveTo(100,32);g.lineTo(412,32);
  g.arcTo(480,32,480,100,68);g.lineTo(480,114);g.arcTo(480,182,412,182,68);
  g.lineTo(294,182);g.lineTo(256,222);g.lineTo(218,182);g.lineTo(100,182);
  g.arcTo(32,182,32,114,68);g.lineTo(32,100);g.arcTo(32,32,100,32,68);g.closePath();
 }
 const rim=g.createLinearGradient(0,32,0,196);
 rim.addColorStop(0,'#fff9c3');rim.addColorStop(.4,'#ffdc48');rim.addColorStop(1,'#ff9657');
 g.lineJoin='round';g.shadowBlur=20;g.shadowColor='#ffb73b';
 silhouette();g.lineWidth=26;g.strokeStyle='#082a44';g.stroke();g.fillStyle='#082a44';g.fill();
 g.shadowBlur=0;g.strokeStyle=rim;g.lineWidth=12;g.stroke();
 const fill=g.createLinearGradient(0,47,0,178);
 fill.addColorStop(0,'#fff9b5');fill.addColorStop(.53,'#ffdf59');fill.addColorStop(1,'#ffa93e');
 g.textAlign='center';g.font='italic 1000 116px system-ui,sans-serif';
 g.fillStyle='#c05d24';g.fillText('NEW',252,153,262);
 g.fillStyle=fill;g.fillText('NEW',252,146,262);
 for(const x of [88,424]){
  g.save();g.translate(x,106);g.fillStyle='#7affeb';g.shadowColor='#50f9ff';g.shadowBlur=11;
  g.beginPath();g.moveTo(0,-33);
  for(let i=0;i<4;i++){g.quadraticCurveTo(5,-6,25,0);g.rotate(Math.PI/2);g.lineTo(0,-33)}
  g.fill();g.restore()
 }
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
 return map
}

export function whatsNew20(scene,signal){
 const map=artwork(),material=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,fog:false,toneMapped:false});
 const plane=new T.PlaneGeometry(3.2,1.6);
 const group=new T.Group();group.name='New on the Boardwalk';scene.add(group);
 function add(name,x,y,z){
  const badge=new T.Mesh(plane,material);badge.name=name+' • NEW';
  badge.position.set(x,y,z);badge.renderOrder=765;
  group.add(badge);return {badge,y}
 }
 // Tops of the shop fascias and Tydal arch. Keep the point above the sign
 // even when the camera zooms out and we enlarge distant markers.
 const marks=[add(stores.paws.name,stores.paws.x,6.67,-28.28),
              add(stores.city.name,stores.city.x,6.67,-28.28),
              add('TYDAL RUSH',98.03,6.52,30.2)];
 const lowMotion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 signal.addEventListener('abort',()=>{
  group.removeFromParent();plane.dispose();material.dispose();map.dispose()
 },{once:true});
 const prior=new T.Vector3(),here=new T.Vector3();
 return (cam,time,visible,course)=>{
  group.visible=visible;if(!visible)return;
  const h=cam.userData?.viewportHeight18||globalThis.innerHeight||720;
  const reduced=lowMotion?.matches;
  for(let i=0;i<marks.length;i++){
   const {badge,y}=marks[i],p=badge.position;
   badge.visible=!(i===2&&course);
   if(!badge.visible)continue;
   p.y=y+.9;
   const size=markerScale(cam,p,3.2,52,116);
   const lift=reduced?0:Math.sin(time*2.8+i*.83)*.13;
   badge.scale.setScalar(size);badge.quaternion.copy(cam.quaternion);
   p.y=y+.28+size*(.91+lift);
   // Viewed obliquely from the pier the two signs may line up. Stagger
   // vertically only while their projected edges would intersect.
   if(i<2){
    const dot=(i?here:prior).copy(p).applyMatrix4(cam.matrixWorldInverse);
    if(i&&dot.z<-.1&&prior.z<-.1){
     const focal=cam.projectionMatrix.elements[5]*h*.5;
     const a=1.6*size/-dot.z,b=1.6*marks[0].badge.scale.x/-prior.z;
     const gap=Math.abs(dot.x/dot.z-prior.x/prior.z);
     const overlap=Math.min(1,Math.max(0,(1.08-gap/(a+b))*2.5));
     if(focal>0&&overlap>0)p.y+=overlap*(.57*(a+b)+3/focal)*(-dot.z)
    }
   }
  }
 }
}
