import {styleVisitor} from './visitor-closet24.js';
// A seated spectator is a regular visitor. The stands share a small number
// of sampled seated poses, plus individual seat transforms. No per-seat
// models or per-frame clothing allocations, even with every seat taken.
import * as T from './three.js?v=18a1fb25';
import {InstancedMesh} from './coast-instances.js';
import {coastAtlas} from './coast-atlas.js';
import {person,dispose} from './person.js?v=519c85d9ec';
import {prepareRig} from './guest-rig17.js';

const styles=[
 {body:'fem',skin:'#985c3b',hair:'ponytail',top:'tee',bottom:'jeans',build:'average'},
 {body:'masc',skin:'#d89f72',hair:'short',top:'tee',bottom:'shorts',build:'athletic',hat:'cap'},
 {body:'masc',skin:'#ad724d',hair:'quiff',top:'hoodie',bottom:'shorts',build:'average'},
 {body:'fem',skin:'#efb48a',hair:'bob',top:'tank',bottom:'shorts',build:'athletic'}
];
export function seatSections(parent,details){
 const controller=new AbortController(),{signal}=controller;
 const buckets=styles.map(()=>({seats:[],draws:[],poses:[]}));
 const mobile=matchMedia('(pointer:coarse)').matches;
 const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const local=new T.Group(),eye=new T.Vector3();
 const states=mobile?7:11;
 let counter=0;
 function seat(x,y,z,yaw,rnd){
  details.chair(x,y,z,yaw);
  const index=(counter++ + 2*Math.floor(rnd()*2))%styles.length,bucket=buckets[index];
  // The seat stays aligned with its step. A small yaw turns faces and
  // shoulders toward the centre of the ring without skewing feet.
  const sn=Math.sin(yaw),cs=Math.cos(yaw);
  const angle=yaw-.31*Math.atan2(x*cs-z*sn,-z*cs-x*sn)+.082*(rnd()-.5);
  bucket.seats.push({x,y,z,angle,pose:Math.floor(rnd()*states)})
 }
 function build(){
  const atlas=coastAtlas();
  for(const [index,bucket] of buckets.entries()){
   const {seats,draws,poses}=bucket;
   if(!seats.length)continue;
   function pool(label,geometry,mat){
    const mesh=new InstancedMesh(geometry,mat,seats.length);
    mesh.name='Arena spectators • '+index+' / '+draws.length;
    mesh.frustumCulled=false;mesh.count=0;mesh.visible=false;draws.push(mesh);parent.add(mesh);return mesh
   }
   person(styleVisitor({...styles[index],hairColor:'#332621'},[0,1,5,3][index],'arena'),signal,true).then(avatar=>{
    if(signal.aborted){dispose(avatar.group);return}
    signal.addEventListener('abort',()=>dispose(avatar.group),{once:true});
    prepareRig(avatar,'stand'+index,seats.length,pool,atlas,signal,wardrobe=>{
     for(let k=0;k<states;k++){
      poses.push({id:k+index*states,bench:true,s:1,slot17:k,motion:{phase:0,seat:1,seatHeight:.497}})
     }
     for(const spot of seats){
      local.position.set(spot.x,spot.y+wardrobe.rig.floorY,spot.z);
      local.rotation.y=spot.angle;local.scale.setScalar(wardrobe.rig.scale);
      local.updateMatrix();spot.matrix=local.matrix.clone()
     }
     bucket.wardrobe=wardrobe
    },states)
   }).catch(err=>{if(!signal.aborted)console.warn('Arena audience unavailable',err.message)})
  }
 }
 function animate(t,cheer,camera){
  if(!camera)return;
  camera.updateMatrixWorld();
  const px=camera.projectionMatrix.elements[0],py=camera.projectionMatrix.elements[5];
  for(const {seats,draws,poses,wardrobe} of buckets){
   if(!wardrobe)continue;
   for(const draw of draws)draw.count=0;
   for(const spot of seats){
    eye.set(spot.x,spot.y+.9,spot.z).applyMatrix4(camera.matrixWorldInverse);
    if(eye.z>1||Math.abs(eye.x)*px+eye.z>1.45*px||Math.abs(eye.y)*py+eye.z>1.45*py)continue;
    const p=poses[spot.pose];
    p.motion.cheer18=calm?0:cheer;
    const mesh=wardrobe.dress(p,t,eye.length()/Math.max(1,.57*py));
    mesh.setMatrixAt(mesh.count++,spot.matrix)
   }
   for(const mesh of draws){
    mesh.visible=mesh.count>0;
    if(mesh.visible)mesh.instanceMatrix.needsUpdate=true
   }
  }
 }
 return {seat,build,animate,dispose:()=>controller.abort()}
}
