// A station owns only its live targets. Reuse the visit's camera, renderer,
// avatar, lighting and pier. The server still sees the player at the counter.
import * as T from './three.js?v=18a1fb25';

import {scaleAt} from './fair-stage.js?v=0728212e06';
export function enterCourt(id,stand,player,cam,leave){
 const scale=scaleAt[id];
 if(!stand||!Number.isFinite(scale)||!player?.model)throw Error('The station is not ready.');
 const root=new T.Group(),stance=new T.Group(),target=new T.Vector3();
 const hoop=id==='hoops',ring=id==='rings';
 const props=stand.userData.display;
 props.visible=false;
 root.name='Live targets';root.position.set(0,1.045,-1.24);root.scale.setScalar(scale);
 stance.name='Throwing stance';stance.rotation.y=Math.PI-.113;
 stand.add(root,stance);
 const originalZoom=cam.zoom,originalFov=cam.fov;
 let state={phase:'hold',id,progress:0,x:0,y:0},done=false,lastAspect=0;
 // Match the basketball model’s 0.65 scale. The two shooting lines
 // stand 6.75 and 7.85 court metres from the rim, up from four.
 let step=0;
 function setRange(line){
  step=line?(hoop?(line===1?6.75:7.85)*scale-2.60:line*.88):0;
  lastAspect=0;frame()
 }
 function frame(){
  if(done)return;
  const a=cam.aspect,portrait=a<.88;
  if(lastAspect!==a){
   lastAspect=a;
   // Keep the targets in front of the aiming hand on a narrow screen.
   stance.position.set(portrait?(ring?-.1:hoop?-.232:-.34):-.50,0,(hoop?1.36:1.18)+step);
   const width=ring?2.47:hoop?2.37:2.54;
   const d=step+(portrait?Math.max(ring?5.16:4.66,width/(2*a*Math.tan(.49))):4.92);
   const z=d-1.24,focus=hoop?1.775:ring?(portrait?1.055:1.14):1.35;
   // Keep the hand and head visible when the line moves away from the
   // counter. A constant viewing angle pushes them below the frame.
   const base=hoop?2.60:2.42,follow=base/(base+step);
   const rise=(ring?.467:hoop?.134:.219)*follow;
   cam.position.set((ring?(portrait?1.38:1.72):portrait?.18:.58)*follow,focus+d*rise,z);
   stand.localToWorld(cam.position);
   target.set(0,focus,-1.24);stand.localToWorld(target);
   cam.zoom=1+.075*step;cam.fov=portrait?56:hoop?39:41;cam.updateProjectionMatrix();
   cam.lookAt(target);cam.updateMatrixWorld();
  }
  if(player.model.group.parent!==stance)stance.add(player.model.group);
  player.pivot.visible=false
 }
 function pose(data){
  if(done)return;
  state=data;
  // The input callback runs between animation frames. Solve the hand now
  // so release starts exactly at the new wrist position even at low FPS.
  player.model.act(state,0);player.model.update(0,0,0)
 }
 function hand(){
  const v=player.model.grip(new T.Vector3());
  root.worldToLocal(v);
  // Hold the outer edge of the ring and cup the balls from below.
  if(ring){v.z-=.159;v.y+=.007}
  else if(hoop){v.x-=.097/scale;v.y+=.069/scale;v.z-=.066/scale}
  else {v.z-=.055;v.y+=.037}
  return v
 }
 function dispose(){
  if(done)return;
  done=true;props.visible=true;
  if(cam.userData.activeBooth===id)delete cam.userData.activeBooth;
  if(stand.userData.plate)stand.userData.plate.position.x=0;
  player.pivot.add(player.model.group);player.pivot.visible=true;
  player.model.act(null,0);player.model.update(0,0,0);
  stance.removeFromParent();root.removeFromParent();
  cam.zoom=originalZoom;cam.fov=cam.aspect===lastAspect?originalFov:(cam.aspect<.9?64:54);
  cam.updateProjectionMatrix();leave()
 }
 frame();pose(state);
 cam.userData.activeBooth=id;
 return {root,cam,pose,hand,dispose,frame,setRange,plate:stand.userData.plate,get state(){return state}}
}
