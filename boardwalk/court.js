import {viewpoint140} from './booth-look140.js';
import {pierPlan} from './layout.js?v=0728212e06';
// A station owns only its live targets. Reuse the visit's camera, renderer,
// avatar, lighting and pier. The server still sees the player at the counter.
import * as T from './three.js?v=18a1fb25';

import {scaleAt} from './fair-stage.js?v=0728212e06';
import {laserCourt517} from './laser517.js?v=laser517';
import {popCourt} from './pop-court.js';
export function enterCourt(id,stand,player,cam,leave,share){
 if(id==='laser')return laserCourt517(stand,player,cam,leave,share);
 if(id==='balloons')return popCourt(stand,player,cam,leave);
 const scale=scaleAt[id];
 if(!stand||!Number.isFinite(scale)||!player?.model)throw Error('The station is not ready.');
 const root=new T.Group(),stance=new T.Group(),target=new T.Vector3();
 const hoop=id==='hoops',ring=id==='rings',dunk=id==='dunk'?stand.userData.dunk:null;
 const props=stand.userData.display;
 props.visible=false;
 root.name='Live targets';root.position.set(0,1.045,-1.24);root.scale.setScalar(scale);
 stance.name='Throwing stance';stance.rotation.y=Math.PI-.113;
 stand.add(root,stance);
 const originalZoom=cam.zoom,originalFov=cam.fov;
 let state={phase:'hold',id,progress:0,x:0,y:0},done=false,lastAspect=0;
 // Match the basketball model’s 0.65 scale. The two shooting lines
 // stand 6.75 and 7.85 court metres from the rim, up from four.
 // The dunk tank is thrown at from one line, four metres out.
 let step=dunk?1.86:0;
 const look140=viewpoint140(cam,()=>{lastAspect=0;frame()});
 function setRange(line){
  step=dunk?1.86:line?(hoop?(line===1?6.75:7.85)*scale-2.60:line*.88):0;
  lastAspect=0;frame()
 }
 function frame(){
  if(done)return;
  const a=cam.aspect,portrait=a<.88;
  if(lastAspect!==a){
   lastAspect=a;
   // Keep the targets in front of the aiming hand on a narrow screen.
   stance.position.set(dunk?(portrait?-.36:-.72):portrait?(ring?-.1:hoop?-.232:-.34):-.50,0,(hoop?1.36:1.18)+step);
   if(ring){
    // Look down over the throwing shoulder. Frame the necks and the
    // throwing line together, even after the player steps back.
    const pitch=.83-.064*step,depth=4.83+1.01*step;
    const span=Math.max(portrait?5.96+1.47*step:4.24+1.07*step,2.34/a);
    target.set(portrait?0:-.20,1.51,(portrait?-.24:-.39)+.48*step);
    cam.position.copy(target).add(new T.Vector3(portrait?-.15:1.23,depth*Math.sin(pitch),depth*Math.cos(pitch)));
    cam.zoom=1;cam.fov=360/Math.PI*Math.atan(.5*span/depth)
   }else{
    // A constant viewing angle would crop a long-range shooter.
    const width=dunk?3.72:hoop?2.37:2.54;
    // On a tall phone the far line can put the lens inside the
    // opposite kiosk. Preserve target framing with zoom, without
    // changing throw positions, the aim ray or any player inputs.
    const requested=step+(portrait?Math.max(4.66,width/(2*a*Math.tan(.49))):4.92);
    const d=Math.min(requested,2*pierPlan.front+.78);
    const base=hoop?2.60:2.42,follow=base/(base+step),focus=dunk?(portrait?1.72:1.93):hoop?1.775:1.35;
    cam.position.set((portrait?.18:.58)*follow,focus+d*(hoop?.134:.219)*follow,d-1.24);
    target.set(0,focus,-1.24);
    cam.zoom=(dunk?1:1+.075*step)*d/requested;cam.fov=portrait?56:dunk?48:hoop?39:41
   }
   look140.apply(target);stand.localToWorld(cam.position);stand.localToWorld(target);
   cam.updateProjectionMatrix();
   cam.lookAt(target);cam.updateMatrixWorld();
  }
  if(player.model.group.parent!==stance)stance.add(player.model.group);
  player.pivot.visible=false
 }
 function pose(data){
  if(done)return;
  state=dunk?{...data,id:'cans'}:data;
  // The input callback runs between animation frames. Solve the hand now
  // so release starts exactly at the new wrist position even at low FPS.
  player.model.act(state,0);player.model.update(0,0,0)
 }
 function hand(){
  const v=player.model.grip(new T.Vector3(),dunk?.062:id==='cans'?.1*scale:0);
  root.worldToLocal(v);
  // The ring socket follows the tangent at its 174 mm centreline.
  if(ring)v.z-=.174;
  return v
 }
 function dispose(){
  if(done)return;
  done=true;props.visible=true;dunk?.active(false);
  if(cam.userData.activeBooth===id)delete cam.userData.activeBooth;
  if(stand.userData.plate)stand.userData.plate.position.x=0;
  player.pivot.add(player.model.group);player.pivot.visible=true;
  stance.removeFromParent();root.removeFromParent();
  cam.zoom=originalZoom;cam.fov=cam.aspect===lastAspect?originalFov:(cam.aspect<.9?64:54);
  leave();cam.updateProjectionMatrix();
  player.model.act(null,0);player.model.update(0,0,0)
 }
 try{frame();pose(state);dunk?.active(true);cam.userData.activeBooth=id}
 catch(error){try{dispose()}catch(e){console.warn('Court release',e)}throw error}
 return {look140,dunk,root,cam,pose,hand,dispose,frame,setRange,plate:stand.userData.plate,get state(){return state}}
}
