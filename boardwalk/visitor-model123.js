import {incoming123} from './visitor-closet24.js';
// Shared loaders in actor.js own the GLB, animations and materials. Admit
// at most one new fitting per idle turn, even on cold entry to a busy pier.
import * as T from './three.js?v=18a1fb25';
import {crowd746} from './crowd-lod746.js';
import {mobile} from './coast-performance.js';
const waiting=[];
let pending=0,queued=false,world;
export function camera123(camera,signal){
 world=camera;
 signal.addEventListener('abort',()=>{if(world===camera)world=null},{once:true})
}
function pump(){
 if(queued||!waiting.length||pending>=(mobile()?1:2))return;
 queued=true;
 const next=()=>{
  queued=false;
  const work=waiting.shift();if(!work)return;
  pending++;work().finally(()=>{pending--;pump()});pump()
 };
 if(globalThis.requestIdleCallback)requestIdleCallback(next,{timeout:85});
 else setTimeout(next,17)
}
export function fit123(look,signal,far=true,urgent=false){
 return new Promise((resolve,reject)=>{
  const job=async()=>{
   try{
    signal?.throwIfAborted();
    const {createAvatar}=await import('./avatars/actor.js');
    signal?.throwIfAborted();
    const a=await createAvatar({...look,light70:true,far70:far},signal);
    if(signal?.aborted){a.dispose();signal.throwIfAborted()}
    resolve(a)
   }catch(e){reject(e)}
  };
  if(urgent)waiting.unshift(job);else waiting.push(job);
  pump()
 })
}
const temp=new T.Vector3();
const copy=['lessonTransfer','paw153','pet70','rodBeat23','climbProgress','beachPose','ride518','mount673','guestSwim667','missionPose','work517','pull517','nudge25','recoil669',
 'chaseRun671','cycle682','sail25','cup149','sip150','lead22','fetch17','bench','tasting','tide14','tidalDoll','rescuePose','scan173','rushPose6816'];
export async function visitorModel123(look,signal){
 const root=new T.Group();
 root.userData.avatar70=look.island70.body;
 const life=new AbortController();
 let far,near,active,dead=false,building=false,wanted=false,next=0,elapsed=0,check=0;
 function close(){
  if(dead)return;dead=true;life.abort();signal?.removeEventListener('abort',close);
  near?.dispose();far?.dispose();root.removeFromParent()
 }
 root.userData.dispose70=close;
 signal?.throwIfAborted();
 signal?.addEventListener('abort',close,{once:true});
 // A failed fetch never switches the NPC to a different body.
 for(let i=0;!far;i++){
  try{far=await fit123(look,life.signal)}
  catch(e){
   if(dead||i>=2){close();throw e}
   await new Promise(ok=>setTimeout(ok,500*(i+1)))
  }
 }
 if(dead){far.dispose();life.signal.throwIfAborted()}
 function optimize(model){model.group.traverse(o=>{
  if(o.isMesh&&o.geometry?.attributes.zone115)crowd746(o)
 })}
 optimize(far);root.add(far.group);active=far;
 function show(target){
  if(target===active)return;
  target.resume702(active.state702());target.group.visible=true;
  active.group.removeFromParent();root.add(target.group);active=target
 }
 async function detail(){
  building=true;
  try{
   const a=await fit123(look,life.signal,false,true);
   if(dead||!wanted){a.dispose();return}
   near=a
  }catch(e){if(!dead)console.warn('Visitor detail deferred',e.message);next=performance.now()+5000}
  finally{building=false}
 }
 let checkAt=0;
 async function change(nextLook){
  building=true;
  try{
   const nextModel=await fit123(nextLook,life.signal);
   if(dead){nextModel.dispose();return}
   optimize(nextModel);
   const old=far;
   show(nextModel);far=nextModel;
   Object.assign(look,nextLook);
   near?.dispose();near=null;old.dispose()
  }catch(e){if(!dead)console.warn('Visitor arrival deferred',e.message)}
  finally{building=false}
 }
 let stage='idle',at,emote,age;
 const out={group:root,look123:look,dispose:close,
  get height(){return active.height},get clearance(){return active.clearance},
  get far70(){return active===far},
  surf(kind,t){stage=kind;at=t},act(kind,t){emote=kind;age=t},
  toyGrip20:(...args)=>active.toyGrip20(...args),grip:(...args)=>active.grip(...args),hand25:(...args)=>active.hand25(...args),crown:(...args)=>active.crown(...args),
  gripAxis23:(...args)=>active.gripAxis23(...args),mount:(...args)=>active.mount(...args),
  update(dt=0,distance=0,speed=0,air,low=0){
   if(dead)return false;
   const d=root.userData;
   elapsed+=dt;
   if(!building&&!look.visitor123.fixed&&performance.now()>=checkAt){
    checkAt=performance.now()+3000+look.visitor123.id*23;
    const arrival=incoming123(look);if(arrival)change(arrival)
   }
   let range=0;
   if(world&&root.parent){
    root.updateWorldMatrix(true,false);
    temp.set(0,1,0).applyMatrix4(root.matrixWorld).applyMatrix4(world.matrixWorldInverse);
    const p=world.projectionMatrix.elements;
    const seen=temp.z<1.5&&Math.abs(temp.x)*p[0]+temp.z<1.65*p[0]&&Math.abs(temp.y)*p[5]+temp.z<1.65*p[5];
    range=temp.length()/Math.max(1,.58*p[5]);
    const busy=!!(d.nudge25||d.recoil669||d.missionPose||d.work517||d.mount673||d.ride518||d.beachPose?.motion?.throw);
    wanted=seen&&range<(active===far?9:12);
    if(wanted&&!near&&!building&&performance.now()>=next)detail();
    if(wanted&&near){show(near);check=0}
    else if(!wanted&&near){
     show(far);check+=dt;
     if(check>9){near.dispose();near=null;check=0}
    }
    active.group.visible=seen||range<3;
    if(!busy&&dt>0&&((!seen&&range>3)||elapsed<(range>35?.09:range>17?.045:0)))return false
   }
   for(const k of copy)active.group.userData[k]=d[k];
   active.act(emote,age);active.surf(stage,at);
   const delta=Math.min(elapsed,.16);elapsed=0;
   const result=active.update(delta,dt>0?distance*delta/dt:distance,speed,air,low);
   d.showCup149=active.group.userData.showCup149;
   return result
  }
 };
 return out
}
