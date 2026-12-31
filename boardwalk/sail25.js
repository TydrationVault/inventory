import {coastalKit} from './coast-kit.js';
// A staged player remains logically at the validated quest point until the
// transaction commits. The rendered pivot and the boat share a launch frame.
import * as T from './three.js?v=18a1fb25';
const {PI,sin,cos}=Math;
const cap=x=>Math.min(1,Math.max(0,x));
const ease=(a,b,x)=>{const u=cap((x-a)/(b-a));return u*u*(3-2*u)};
const mix=(a,b,k)=>a+(b-a)*k;
const actions=['patch_sail','launch_sail'];
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);

// Read the actual moving wheel, seat and footwell rather than guessing arm
// positions from the avatar heading. Shared by the boarding shot and peers.
export function helm25(ship,frame){
 const local=ship.matrix.clone(),origin=ship.matrix.clone(),v=V();
 const shipPoint=(x,y,z)=>v.set(x,y,z).applyMatrix4(local).toArray();
 const pose={mode:'helm'};
 return ()=>{
  frame.updateWorldMatrix(true,false);ship.helm25.updateWorldMatrix(true,false);
  origin.copy(frame.matrixWorld).invert();local.multiplyMatrices(origin,ship.matrixWorld);
  pose.seat=shipPoint(0,1.701,.981);
  pose.feet=[shipPoint(.177,1.122,.424),shipPoint(-.177,1.122,.424)];
  local.multiplyMatrices(origin,ship.helm25.matrixWorld);
  pose.hands=[shipPoint(.307,0,0),shipPoint(-.307,0,0)];
  return pose
 }
}

export function sail25(env,dry,direction){
 const {player,scene}=env,ship=dry?.ship25;
 const reset=()=>{
  if(!ship)return;
  dry.position.set(75,0,61.86);dry.rotation.set(0,0,0);
  ship.foam25.visible=false
 };
 let startYaw=0,mode='',completed='',active=false,progress=0,started,shown=false,wet=false;
 const frame=new T.Group(),wheel=ship&&helm25(ship,frame);
 // The top block turns the free run down beside the mast. Tracers on
 // the line move by the same distance as the head of the folded cloth.
 const run=ship&&new T.Group();
 if(ship){
  run.name='Halyard • whipping';
  const b=coastalKit(run).build('Halyard • markers');
  b.caster(false);
  for(let j=0;j<13;j++)b.repeat('Halyard turns',0,1.7+j*.47,0,0,
   k=>k.tube(0,0,0,0,.071,0,.023,.023,'rope:#c45a2c',6));
  b.finish();
  ship.add(run);run.position.set(.162,0,-.604)
 }
 function settle(){
  mode=completed='';active=wet=false;reset();
  if(player.model)delete player.model.group.userData.sail25;
  if(player.model?.group.userData.drawn25===frame)player.model.group.userData.drawn25=null
 }
 function finish(action,ok){
  if(!actions.includes(action))return;
  if(!ok)return settle();
  completed=action
 }
 function checkpoint(stage,sailing){
  if(!ship||active)return;
  shown=stage==='mended'||stage==='sailed'||stage==='slip'||stage==='voyager'||
    ['port','offshore','cargo','moor','logbook','diver'].includes(stage);
  if(!sailing)ship.reef25(+shown)
 }
 function place(x,y,z,yaw=0){
  frame.position.set(x,y,z);ship.localToWorld(frame.position);
  frame.rotation.set(0,dry.rotation.y+yaw,0)
 }
 // Turn toward the boat over the same steps, both ways.
 function face(back){
  const d=startYaw-frame.rotation.y;
  frame.rotation.y+=Math.atan2(sin(d),cos(d))*back
 }
 function push(u){
  // Four pushes separate the initial weight transfer, motion down the
  // rails, the first float and the sailor stepping over the transom.
  const roll=ease(.16,.896,u),stride=roll*4;
  const way=roll-.014*sin(8*PI*roll);
  const rise=ease(.37,.84,u),turn=ease(.45,.987,u),yaw=direction()*turn;
  const hop=ease(.695,.964,u),lift=sin(PI*hop);
  dry.rotation.y=yaw;
  dry.position.set(mix(75,73,way)+.981*sin(yaw),-.76*rise,
    mix(61.86,65,way)+.981*way*cos(yaw));
  ship.foam25.visible=rise>.42;
  if(!wet&&rise>.66){wet=true;env.audio.splash?.()}
  const exert=sin(8*PI*roll),height=.018+.014*exert+.136*rise;
  const reach=ease(0,.144,u);
  place(0,mix(height,.76,hop)+1.33*lift,mix(2.62+.041*exert,.981,hop));
  frame.position.lerp(started,1-reach);face(1-reach);
  if(hop>=.98)return wheel();
  return {mode:'push',effort:exert,stride,reach,hop,hands:[-1,1].map(s=>[
   s*.26,1.274-height,.499+.041*exert
  ])}
 }
 function hoist(u){
  // A hand-over-hand pull alternates between a loaded downstroke
  // and an open recovery hand. The sail gathers on the fixed boom.
  const reach=ease(0,.224,u)-ease(.805,1,u),lift=sin(PI*reach);
  const clip=ease(.17,.246,u)*(1-ease(.781,.835,u));
  const phase=cap((u-.226)/.567)*6;
  const cycle=phase%1,pull=phase/6-.003*sin(4*PI*cycle);
  ship.reef25(pull);
  run.position.y=-(4.125*pull%.47);
  // Step up on the near gunwale, beside the wheel, then back onto sand.
  place(.162,1.039,-.271);
  frame.position.lerp(started,1-reach);face(1-reach);
  frame.position.y+=1.32*lift;
  frame.position.x+=.44*lift;
  const hands=[0,.5].map((offset,i)=>{
   const q=(cycle+offset)%1;
   const recover=sin(PI*cap((q-.55)/.45));
   const y=1.619-.415*(q<.55?q/.55:(1-q)/.45);
   return [(i?1:-1)*.14*recover,y,.333-.061*recover]
  });
  return {mode:'hoist',hands,clip,cycle,reach,pull}
 }
 function pose(){
  if(!ship||!player.model)return;
  const job=window.bwActionPose;
  const key=completed||job?.key;
  if(!actions.includes(key)){
   if(active)settle();
   return
  }
  if(mode!==key){
   reset();mode=key;active=true;started=player.pivot.position.clone();startYaw=player.pivot.rotation.y;
   if(mode==='launch_sail')ship.reef25(1);
  }
  progress=completed?1:cap(job.progress);
  return mode==='patch_sail'?hoist(progress):push(progress)
 }
 function camera(cam){
  const mast=mode==='patch_sail',u=progress;
  player.pivot.position.copy(frame.position);
  player.pivot.quaternion.copy(frame.quaternion);
  const portrait=cap((1.12-cam.aspect)*1.45);
  const high=mast?ease(.25,.75,u)*(1-ease(.8,1,u)):0;
  const h=high*2.046;
  const at=frame.position.clone().add(V(0,1.014+h,.23));
  if(!mast)at.lerp(dry.position.clone().add(V(0,2.31,0)),.46);
  const dist=(mast?3.42+h*1.67:5.98)*(1+portrait*.66);
  const az=mast?2.252:1.967+dry.rotation.y;
  cam.position.copy(at).add(V(dist*sin(az),.42+.07*h,dist*cos(az)));
  cam.lookAt(at)
 }
 const api={frame,checkpoint,finish,settle,camera,pose,get active(){return active}};
 scene.userData.sail25=api;
 return api
}
