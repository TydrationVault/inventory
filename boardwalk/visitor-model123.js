import {incoming123} from './visitor-closet24.js';
import * as T from './three.js?v=18a1fb25';
import {crowd746} from './crowd-lod746.js';
import {mobile} from './coast-performance.js';
import {warmVisitor124} from './avatars/warm.js';
// Every fitting phase and batch mesh uses the same browser task queue.
// Promise continuations alone cannot yield to a paint or keyboard event.
// A single MessageChannel also works on a saturated frame and on Safari,
// where waiting on idle callbacks can starve people in front of the user.
const waiting=[],steps=[],channel=new MessageChannel();
let pending=0,queued=false,world,held;
let progress={detail:0,total:0,complete:0};
export function holdVisitors124(signal){
 const token=held={};
 progress={detail:0,total:0,complete:0};
 function release(){
  if(held!==token)return;
  held=null;pump()
 }
 if(signal.aborted)release();
 else signal.addEventListener('abort',release,{once:true});
 return release
}
export function visitorWork124(){
 return {...progress,pending,queued:waiting.length,steps:steps.length,cached:parked.size}
}
let textUntil124=0;
export function camera123(camera,signal){
 textUntil124=0;
 if(typeof document!=='undefined'){
  // Give text input first use of the main thread, including IME and
  // mobile keyboards. A focused but idle field never holds the queue.
  const hold=()=>{textUntil124=performance.now()+180};
  const options={capture:true,signal};
  for(const event of ['beforeinput','compositionstart','compositionupdate','compositionend']){
   document.addEventListener(event,hold,options)
  }
  document.addEventListener('keydown',e=>{
   const el=e.target;
   if(e.isComposing||el?.isContentEditable||el?.matches?.('textarea,input:not([type]),input:is([type=text],[type=search],[type=email],[type=tel],[type=url],[type=password],[type=number])'))hold()
  },options)
 }
 world=camera;
 signal.addEventListener('abort',()=>{if(world===camera)world=null},{once:true})
}
function post(){
 if(queued||!steps.length)return;
 queued=true;channel.port2.postMessage(0)
}
channel.port1.onmessage=()=>{
 if(!steps.length){queued=false;return}
 const defer=textUntil124-performance.now();
 if(defer>0){
  setTimeout(()=>{queued=false;post()},Math.ceil(defer));
  return
 }
 queued=false;
 const now=performance.now();let best=0,score=-Infinity;
 for(let i=0;i<steps.length;i++){
  const s=steps[i],value=s.priority+(now-s.start)/160;
  if(value>score){score=value;best=i}
 }
 const job=steps.splice(best,1)[0];
 job.resolve();
 post()
};
export function turn124(priority=0,signal){
 return new Promise(resolve=>{
  if(signal?.aborted){resolve();return}
  const step={priority,start:performance.now(),resolve(){
   signal?.removeEventListener('abort',cancel);resolve()
  }};
  // Unwind interrupted fits immediately, even during extended typing.
  // The awaiting owner checks the signal and releases its own resources.
  function cancel(){
   const i=steps.indexOf(step);
   if(i>=0)steps.splice(i,1);
   resolve()
  }
  signal?.addEventListener('abort',cancel,{once:true});
  steps.push(step);post()
 })
}
function pump(){
 if(held)return;
 const limit=mobile()?1:2;
 while(waiting.length){
  let index=0;
  for(let i=1;i<waiting.length;i++){
   if(waiting[i].priority>waiting[index].priority)index=i
  }
  // Keep one extra lane for an immediately visible detail request.
  // Other pending actors may be waiting on the network.
  if(pending>=limit+(waiting[index].priority===3?1:0))return;
  const {work}=waiting.splice(index,1)[0];pending++;
  work().finally(()=>{pending--;pump()})
 }
}
export function fit123(look,signal,far=true,urgent=false,{sampler=false,display=false,needed138}={}){
 const v=look.visitor123;
 const priority=urgent?3:sampler?1:v?.role==='guide'||v?.role==='trainer'||v?.role==='fishing'?2:v?.fixed||v?.role==='walk'?1:0;
 const counts=progress;
 counts.total++;
 if(urgent)counts.detail++;
 return new Promise((resolve,reject)=>{
  const work=async()=>{
   try{
    signal?.throwIfAborted();
    // A late detail request on a phone should leave a paint and an
    // input opportunity between fitting steps. Entry work and visible
    // interactions do not share this throttle.
    const pause=needed138?async()=>{
     if(!signal?.aborted&&!document.hidden)await new Promise(ok=>{
      let settled=false;
      const finish=()=>{if(settled)return;settled=true;cancelAnimationFrame(frame);clearTimeout(timer);ok()};
      const frame=requestAnimationFrame(finish),timer=setTimeout(finish,80)
     });
     return turn124(priority,signal)
    }:()=>turn124(priority,signal);
    await pause();signal?.throwIfAborted();
    const {createAvatar}=await import('./avatars/actor.js');
    signal?.throwIfAborted();
    if(needed138&&!needed138()){resolve(null);return}
    const a=await createAvatar({...look,light70:true,far70:far},signal,{pause124:pause,sampler124:sampler});
    // Only individually rendered people need their own programs.
    // Batch sources are never drawn and use a separate shared material.
    if(display&&!signal?.aborted){
     await pause();
     if(needed138&&!needed138()){a.dispose();resolve(null);return}
     try{await warmVisitor124(a,signal)}catch(e){a.dispose();throw e}
    }
    if(signal?.aborted){a.dispose();signal.throwIfAborted()}
    resolve(a)
   }catch(e){reject(e)}finally{counts.complete++;if(urgent)counts.detail--}
  };
  waiting.push({priority,work});pump()
 })
}
// Only hidden detail consumes this cache budget. On-screen actors never
// compete for a place. The oldest detached rig retires on pressure.
const parked=new Set(),residents138=new Set();
// Choose actual nearby people once, after their primary outfits have
// attached. Reuse the bounded hidden-detail cache, never a second cache.
export function nearby138(me){
 const warm=[],p=new T.Vector3();
 for(const actor of residents138){
  if(!actor.root.parent||!actor.can())continue;
  actor.root.getWorldPosition(p);
  const d=Math.hypot(p.x-me.x,p.z-me.z);
  if(!mobile()||d<32)warm.push([d,actor]);
 }
 warm.sort((a,b)=>a[0]-b[0]);
 const selected=warm.slice(0,Math.max(0,capacity124()-parked.size));
 for(const [,actor] of selected)actor.start();
 return selected.length
}
function capacity124(){
 return mobile()||globalThis.navigator?.deviceMemory<=4?4:20
}
let scouting=false;
function hidden(node){
 for(;node;node=node.parent)if(!node.visible)return true;
 return false
}
const temp=new T.Vector3();
const copy=['lessonTransfer','paw153','pet70','rodBeat23','climbProgress','beachPose','ride518','mount673','guestSwim667','missionPose','work517','pull517','nudge25','recoil669',
 'chaseRun671','cycle682','sail25','cup149','sip150','lead22','fetch17','bench','tasting','tide14','tidalDoll','rescuePose','scan173','rushPose6816'];
export async function visitorModel123(look,signal){
 const root=new T.Group();
 root.userData.avatar70=look.island70.body;
 // Scene.updateMatrixWorld walks even invisible children. Skip only
 // renderer traversal of parked rigs. Explicit pose/interaction updates
 // use updateWorldMatrix, and the first visible frame refreshes children.
 const updateWorld=root.updateMatrixWorld,lastWorld=new T.Matrix4();
 let dirty=true;
 root.updateMatrixWorld=function(force){
  if(active?.group.visible===false||hidden(this)){
   dirty=true;this.matrixWorldNeedsUpdate=true;
   if(near)park();
   return
  }
  if(active===near)parked.delete(evict);
  // Pose updates and moving ancestors still propagate immediately.
  // Skip the second walk of an unchanged, held distance pose.
  if(!dirty&&active===far){
   this.updateWorldMatrix(false,false);
   if(lastWorld.equals(this.matrixWorld))return;
   force=true
  }
  updateWorld.call(this,force);
  dirty=false;lastWorld.copy(this.matrixWorld)
 };
 const life=new AbortController();
 let far,near,active,dead=false,building=false,wanted=false,next=0,elapsed=0;
 const resident138={root,can:()=>!dead&&!building&&!near,start:()=>detail(true)};
 function close(){
  residents138.delete(resident138);
  if(dead)return;dead=true;life.abort();signal?.removeEventListener('abort',close);
  parked.delete(evict);near?.dispose();far?.dispose();root.removeFromParent()
 }
 root.userData.dispose70=close;
 signal?.throwIfAborted();
 signal?.addEventListener('abort',close,{once:true});
 // A failed fetch never switches the NPC to a different body.
 for(let i=0;!far;i++){
  try{far=await fit123(look,life.signal,true,false,{display:true})}
  catch(e){
   if(dead||i>=2){close();throw e}
   await new Promise(ok=>setTimeout(ok,500*(i+1)))
  }
 }
 if(dead){far.dispose();life.signal.throwIfAborted()}
 function optimize(model){model.group.traverse(o=>{
  if(o.isMesh&&o.geometry?.attributes.zone115)crowd746(o)
 })}
 optimize(far);root.add(far.group);active=far;residents138.add(resident138);
 function show(target){
  if(target===active)return;
  dirty=true;target.resume702(active.state702());target.group.visible=true;
  active.group.removeFromParent();root.add(target.group);active=target
 }
 function evict(){
  parked.delete(evict);
  if(!near||dead)return;
  if(near===active){
   const visible=near.group.visible;
   show(far);far.group.visible=visible
  }
  near.dispose();near=null
 }
 // On a low-memory device keep nearby detail across short camera
 // turns. Retire the most distant detached body first, even when it
 // finished fitting last. Never evict an on-screen body.
 const compact138=capacity124()===4;
 evict.distance138=()=>{
  if(dead||!world||!root.parent||hidden(root))return Infinity;
  const p=root.matrixWorld.elements,c=world.position;
  return (p[12]-c.x)**2+(p[13]-c.y)**2+(p[14]-c.z)**2
 };
 function park(){
  if(parked.has(evict))return;
  parked.add(evict);
  if(parked.size>capacity124()){
   let retire=parked.values().next().value;
   if(compact138){
    let max=-1;
    for(const f of parked){const d=f.distance138();if(d>max){max=d;retire=f}}
   }
   retire()
  }
 }
 async function detail(early=false,immediate=false){
  if(early)scouting=true;
  building=true;
  try{
   const needed138=compact138&&!early&&!immediate?()=>wanted&&!dead&&!hidden(root):undefined;
   const a=await fit123(look,life.signal,false,!early,{display:true,needed138});
   if(!a)return;
   if(dead){a.dispose();return}
   near=a;
   if(!wanted||hidden(root))park()
  }catch(e){if(!dead)console.warn('Visitor detail deferred',e.message);next=performance.now()+5000}
  finally{building=false;if(early)scouting=false}
 }
 let checkAt=0,inView138=0;
 async function change(nextLook){
  building=true;
  try{
   const nextModel=await fit123(nextLook,life.signal,true,false,{display:true});
   if(dead){nextModel.dispose();return}
   optimize(nextModel);
   const old=far;
   show(nextModel);far=nextModel;
   Object.assign(look,nextLook);
   evict();old.dispose()
  }catch(e){if(!dead)console.warn('Visitor arrival deferred',e.message)}
  finally{building=false}
 }
 let stage='idle',at,emote,age;
 const out={group:root,look123:look,dispose:close,
  // Expose only the already-fitted far mesh to the one matching day
  // template. The crowd keeps its own animation state and skeleton.
  get fitted124(){return dead?null:far},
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
    const onScreen=seen&&!hidden(root);
    wanted=onScreen&&range<(active===far?9:12);
    // Start tracking before the 9 m transition. A quick pan should
    // not launch a fitting for every distant person the lens crosses.
    inView138=onScreen&&range<12?inView138+Math.min(.075,dt):0;
    if(!near&&!building&&performance.now()>=next){
     if(wanted&&(!compact138||busy||inView138>=(range<4.5?.10:.18)))detail(false,busy);
     else if((!compact138||inView138>=.18)&&onScreen&&range<12&&!held&&!pending&&!waiting.length&&!scouting&&parked.size<capacity124())detail(true)
    }
    if(wanted&&near){parked.delete(evict);show(near)}
    else if(!wanted&&near){show(far);park()}
    active.group.visible=seen||range<3;
    if(!busy&&dt>0&&((!seen&&range>3)||elapsed<(range>35?.09:range>17?.045:0)))return false
   }
   for(const k of copy)active.group.userData[k]=d[k];
   active.act(emote,age);active.surf(stage,at);
   const delta=Math.min(elapsed,.16);elapsed=0;
   dirty=true;const result=active.update(delta,dt>0?distance*delta/dt:distance,speed,air,low);
   d.showCup149=active.group.userData.showCup149;
   return result
  }
 };
 return out
}
