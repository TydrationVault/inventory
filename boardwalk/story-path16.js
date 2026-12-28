// The compass, Harbor Book and ground lights all use the same immediate
// route node. Never draw a straight line through a building to the final NPC.
import * as T from './three.js?v=18a1fb25';
import {InstancedMesh} from './coast-instances.js';
import {sandRise} from './coast-tide.js';
import {valid,surface} from './land.js';
import {markerLayer,faceMarker} from './guide-markers18.js';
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
 c.width=c.height=128;
 const g=c.getContext('2d');
 g.scale(2,2);g.translate(32,32);
 g.lineJoin=g.lineCap='round';
 g.beginPath();g.moveTo(-19,8);g.lineTo(0,-8);g.lineTo(19,8);
 g.strokeStyle='#492d13';g.shadowBlur=13;g.shadowColor='#ffbd18';g.lineWidth=10;g.stroke();
 g.shadowBlur=0;g.strokeStyle='#ffbe23';g.lineWidth=7;g.stroke();
 g.strokeStyle='#fff9cd';g.lineWidth=3;g.stroke();
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
 const mat=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
 const mesh=new InstancedMesh(shape,mat,15),pose=new T.Group();
 markerLayer(mesh,810);
 mesh.name='Harbor Book • walking directions';
 mesh.frustumCulled=mesh.visible=mesh.castShadow=false;
 root.add(mesh);
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 let last=-1,px,pz,tx,tz,previousKey;
 return function(t,quiet,npc){
  const to=town.aim148;
  const key=town.guideKey18,afloat=town.surf?.wet&&!town.surf.sea?.lower||town.surf?.patrol?.rented;
  if(!to||!Number.isFinite(to.x+to.z)||quiet||town.guideOff17||town.room||town.entering||
   window.hall516?.inside){mesh.visible=false;return}
  mat.opacity=reduce.matches?.93:.84+.13*Math.cos(t*3.2);
  if(mesh.visible&&key===previousKey&&to.x===tx&&to.z===tz&&t-last<.033&&Math.hypot(m.x-px,m.z-pz)<.095)return;
  px=m.x;pz=m.z;last=t;tx=to.x;tz=to.z;previousKey=key;
  const dx=to.x-px,dz=to.z-pz,d=Math.hypot(dx,dz),yaw=Math.atan2(-dx,-dz);
  const across=m.y<.65&&pz>3&&pz<60&&Math.abs(px)<5.6;
  let n=0,h=m.y;
  for(let i=0;!afloat&&i<14;i++){
   const r=1.04+i*.89;if(r>d-.23)break;
   const u=r/d,x=px+dx*u,z=pz+dz*u;
   const sand=across&&Math.abs(x)<5.65&&z<60;
   const f=sand?[0,'sand']:valid(x,z,h);
   if(!f||Math.abs(h-f[0])>.66)break;
   h=f[0];
   pose.position.set(x,h+.075+(f[1]==='sand'?sandRise(x,z):0),z);
   pose.rotation.set(-Math.PI/2,yaw,0,'YXZ');
   pose.scale.setScalar(1+.036*r);
   pose.updateMatrix();mesh.setMatrixAt(n++,pose.matrix)
  }
  // Waypoints without a character badge or a mission-specific beacon
  // get one inverted chevron above the same route node as the HUD.
  // Reuse the trail material and instance buffer, including over water.
  if(d>1.8&&env.cam&&key&&!npc&&key!=='surfer'&&key!=='fishTour66'){
   // Keep the next chevron in view as the player moves. Never extend it
   // through a bend. Inside the last segment it settles on the actual stop.
   const u=Math.min(1,9/d),x=px+dx*u,z=pz+dz*u;
   const ground=across&&Math.abs(x)<5.65&&z<60?0:surface(x,z,m.y)?.[0]??0;
   pose.position.set(x,ground+1.65,z);
   const size=faceMarker(pose,env.cam,.45,26,48);
   pose.position.y+=size*.16;
   pose.rotateZ(Math.PI);
   pose.updateMatrix();mesh.setMatrixAt(n++,pose.matrix)
  }
  mesh.count=n;mesh.visible=n>0;if(n)mesh.instanceMatrix.needsUpdate=true
 }
}
