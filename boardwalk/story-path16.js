// The compass, Harbor Book and ground lights all use the same immediate
// route node. Never draw a straight line through a building to the final NPC.
import * as T from './three.js?v=18a1fb25';
import {InstancedMesh} from './coast-instances.js';
import {sandRise} from './coast-tide.js';
import {valid} from './land.js';
export const introductions=['kai-01','mack-01','dot-01','coco-01','rook-01','juniper-01'];
export function recommendation(by,done){
 for(const id of introductions){
  if(done?.includes(id))continue;
  const q=by.get(id);
  return q?.state==='open'?q:null
 }
 return null
}
export function trail16(root,env,town){
 const {m}=env,shape=new T.PlaneGeometry(.64,.64),c=document.createElement('canvas');
 c.width=c.height=64;
 const g=c.getContext('2d');
 g.translate(32,32);
 g.strokeStyle='#ffffc3';g.shadowBlur=10;g.shadowColor='#ffbd18';g.lineWidth=5;g.lineJoin=g.lineCap='round';
 g.beginPath();g.moveTo(-17,7);g.lineTo(0,-7);g.lineTo(17,7);g.stroke();g.stroke();
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
 const mat=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
 mat.forceSinglePass=true;
 const mesh=new InstancedMesh(shape,mat,14),pose=new T.Group();
 mesh.name='Harbor Book • walking directions';
 mesh.frustumCulled=mesh.visible=mesh.castShadow=false;
 root.add(mesh);
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 let last=-1,px,pz,target;
 return function(t,quiet){
  const to=town.aim148;
  if(!to||quiet||town.room||town.entering||town.surf?.wet||town.surf?.patrol?.rented||window.hall516?.inside){mesh.visible=false;return}
  mat.opacity=reduce.matches?.93:.84+.13*Math.cos(t*3.2);
  if(mesh.visible&&to===target&&t-last<.06&&Math.hypot(m.x-px,m.z-pz)<.15)return;
  px=m.x;pz=m.z;last=t;target=to;
  const dx=to.x-px,dz=to.z-pz,d=Math.hypot(dx,dz),yaw=Math.atan2(-dx,-dz);
  const across=m.y<.65&&pz>3&&pz<60&&Math.abs(px)<5.6;
  let n=0,h=m.y;
  for(let i=0;i<14;i++){
   const r=1.04+i*.89;if(r>d-.23)break;
   const u=r/d,x=px+dx*u,z=pz+dz*u;
   const sand=across&&Math.abs(x)<5.65&&z<60;
   const f=sand?[0,'sand']:valid(x,z,h);
   if(!f||Math.abs(h-f[0])>.66)break;
   h=f[0];
   pose.position.set(x,h+.075+(f[1]==='sand'?sandRise(x,z):0),z);
   pose.rotation.set(-Math.PI/2,yaw,0,'YXZ');
   pose.updateMatrix();mesh.setMatrixAt(n++,pose.matrix)
  }
  mesh.count=n;mesh.visible=n>0;if(n)mesh.instanceMatrix.needsUpdate=true
 }
}
