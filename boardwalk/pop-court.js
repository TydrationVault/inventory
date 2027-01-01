import {viewpoint140} from './booth-look140.js';
// The player's place at Balloon Pop: camera over the shoulder, the rifle in
// both hands, and the exact ray from the sights to the balloons.
import * as T from './three.js?v=18a1fb25';
import {PLANE,COUNTER,GUN_X,MUZZLE} from './pop-stand.js';
import {BOARD,FLIGHT,DROP} from './pop-sim.js';
import {rifleHold} from './pop-hold.js';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ease=t=>(t=clamp(t,0,1),t*t*(3-2*t));
export function popCourt(stand,player,cam,leave){
 const rig=stand?.userData.pop;
 if(!rig||!player?.model)throw Error('Balloon Pop is not ready.');
 const model=player.model,tall=model.height||1.75,V=(...a)=>new T.Vector3(...a);
 const stance=new T.Group();stance.name='Balloon Pop shooter';stand.add(stance);
 // Shorter players get the wooden step every shooting stall keeps ready.
 const lift=clamp(1.60-tall,0,.44),size=clamp(tall/1.88,.72,1),head=lift+tall;
 stance.position.set(GUN_X-.175*size,lift,.50-(1-size)*.42);stance.rotation.y=Math.PI-.56;
 const fov=cam.fov,zoom=cam.zoom,first=cam.aspect;let done=false,last=0;
 let hold=null;if(model.bones?.RightHandIndex1&&model.bones.Spine02)hold=rifleHold(model,player.avatar?.island70?.body==='female');
 // Older avatars have no bones to solve: they aim from their own eyes instead.
 const shy=V(.15,-.34,-.42);if(!hold)stance.visible=false;
 const focus=V(),corner=V(),eye=V(),ray=V(),target=V(0,1.9,PLANE),smooth=V(0,1.9,PLANE),muzzle=V(),pocket=V(),d=V(),right=V(),up=V(),m=new T.Matrix4(),aimQ=new T.Quaternion(),gunP=V(),gunQ=new T.Quaternion(),inv=new T.Quaternion();
 let phase='take',clock=0,kick=0,breath=0;
 const look140=viewpoint140(cam,()=>{last=0;view()});
 function view(){
  if(last===cam.aspect)return;last=cam.aspect;
  const tallView=last<.9,rise=clamp(head-1.76,-.1,.24);
  cam.position.set(tallView?.36:.50,(tallView?2.28:2.10)+rise,tallView?2.62:2.05);focus.set(tallView?.02:.04,tallView?1.20:1.88,PLANE);
  cam.zoom=1;look140.apply(focus);stand.localToWorld(cam.position);stand.localToWorld(focus);cam.lookAt(focus);cam.updateMatrixWorld();
  // Fit the whole board between the score strip and the controls.
  let tan=.2;const high=tallView?.74:.76,low=tallView?.60:.80;
  for(const x of [-1.42,1.42])for(const y of [BOARD.low/1000-.02,BOARD.high/1000+.05]){
   stand.localToWorld(corner.set(x,y,PLANE)).applyMatrix4(cam.matrixWorldInverse);
   tan=Math.max(tan,Math.abs(corner.x)/(-corner.z*last*.965),Math.abs(corner.y)/(-corner.z*(corner.y>0?high:low)))
  }
  cam.fov=360/Math.PI*Math.atan(tan);cam.updateProjectionMatrix()
 }
 // Screen position (-1..1) to whole millimetres on the balloon plane, and back.
 function pick(x,y,out){
  stand.worldToLocal(eye.setFromMatrixPosition(cam.matrixWorld));
  stand.worldToLocal(ray.set(x,y,.5).unproject(cam)).sub(eye);
  const k=(PLANE-eye.z)/Math.min(-1e-5,ray.z);
  out.x=Math.round((eye.x+ray.x*k)*1000);out.y=Math.round((eye.y+ray.y*k)*1000);return out
 }
 function project(x,y,out){stand.localToWorld(corner.set(x/1000,y/1000,PLANE)).project(cam);out.x=corner.x;out.y=corner.y;return out}
 function basis(dx,out){up.set(0,1,0);right.crossVectors(up,dx).normalize();up.crossVectors(dx,right);return out.setFromRotationMatrix(m.makeBasis(right,up,dx))}
 function frame(dt=0){
  if(done)return;
  dt=Math.min(.1,dt||0);api.tick?.(dt);if(done)return;
  view();clock+=dt;breath+=dt;kick*=Math.exp(-dt*17);
  if(model.group.parent!==stance)stance.add(model.group);player.pivot.visible=false;
  smooth.lerp(target,1-Math.exp(-dt*24));
  const gun=rig.gun;
  if(gun){
   // Reach down, close the hand, bring the stock up. The return is the same way back.
   const span=phase==='take'?1.05:.95,u=phase==='ready'?1:phase==='rest'?0:phase==='take'?clamp(clock/span,0,1):1-clamp(clock/span,0,1);
   const raise=ease((u-.32)/.68),grab=ease(u/.32),second=ease((u-.34)/.34);
   if(rig.step){rig.step.visible=!!hold&&lift>.015;rig.step.position.set(stance.position.x,0,stance.position.z);rig.step.scale.set(1,Math.max(.02,lift),1)}
   if(hold){
    hold.begin();
    stand.localToWorld(corner.copy(smooth));
    pocket.copy(hold.body(corner,Math.max(raise,.35*grab),grab*(1-raise)));stand.worldToLocal(pocket)
   }else stand.worldToLocal(pocket.setFromMatrixPosition(cam.matrixWorld)).add(shy);
   d.copy(smooth);d.y+=.002*Math.sin(breath*1.7);d.sub(pocket).normalize();
   pocket.addScaledVector(d,-.017*kick);d.y+=.030*kick;d.normalize();
   basis(d,aimQ);
   gunP.lerpVectors(rig.rest.p,pocket,raise);gunP.y+=.07*Math.sin(Math.PI*raise);
   gunQ.copy(rig.rest.q).slerp(aimQ,raise);
   gun.position.copy(gunP);gun.quaternion.copy(gunQ);gun.scale.setScalar(1+(size-1)*raise);
   gun.updateMatrix();gun.updateWorldMatrix(false,true);
   if(hold){hold.hands(gun,grab,second);hold.end()}
   rig.lash();
   if(phase==='take'&&clock>=span){phase='ready';clock=0}
   if(phase==='return'&&clock>=span){phase='rest';clock=0;api.rested?.()}
  }
  rig.effects(dt,FLIGHT/1000)
 }
 const api={look140,cam,frame,state:{id:'cans'},pick,project,rig,tick:null,rested:null,
  get ready(){return phase==='ready'},get phase(){return phase},
  aim(x,y){target.set(clamp(x,-1900,1900)/1000,clamp(y,700,3300)/1000,PLANE)},
  // The BB leaves the real muzzle and lands where the rules say it does.
  fire(x,y,landed){
   if(!rig.gun)return;
   smooth.lerp(target,.8);kick=1;
   muzzle.fromArray(MUZZLE).applyMatrix4(rig.gun.matrix);rig.launch(muzzle,x,y-DROP,landed)
  },
  take(){if(phase==='rest'||phase==='return'){phase='take';clock=0}},
  putBack(){if(phase==='ready'||phase==='take'){phase='return';clock=0}},
  dispose(){
   if(done)return;done=true;
   if(cam.userData.activeBooth==='balloons')delete cam.userData.activeBooth;
   try{hold?.begin();rig.active(false)}catch(e){console.warn('Balloon Pop release',e)}
   player.pivot.add(model.group);player.pivot.visible=true;stance.removeFromParent();
   cam.zoom=zoom;cam.fov=cam.aspect===first?fov:cam.aspect<1?64:54;leave();cam.updateProjectionMatrix();
   player.model.act(null,0);player.model.update(0,0,0)
  }};
 try{rig.active(true);cam.userData.activeBooth='balloons';view();frame(0)}
 catch(error){try{api.dispose()}catch(e){console.warn('Balloon Pop release',e)}throw error}
 return api
}
