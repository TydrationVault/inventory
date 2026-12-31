import * as T from '../three.js?v=18a1fb25';
import {GLTFLoader} from '../gltf34.js';
import {shoe70} from './fits.js';
import {decodeMotion,levelTransition,followPet} from './pace.js';
import {emotes} from '../social.js?v=95408f1d';

const clamp=(x,min=0,max=1)=>Math.max(min,Math.min(max,x)),V=()=>new T.Vector3();
const models=new Map(),motion=new Map();
const src=(body,name)=>new URL('./'+body+'/'+name+'?a=70a',import.meta.url).href;
async function file(body,name){
 for(let attempt=0;attempt<2;attempt++){
  const c=new AbortController(),timer=setTimeout(()=>c.abort(),11000);
  try{
   const r=await fetch(src(body,name),{signal:c.signal,cache:attempt?'reload':'default'});
   if(!r.ok)throw Error('Avatar file unavailable');
   return await r.arrayBuffer()
  }catch(e){if(attempt)throw e}finally{clearTimeout(timer)}
 }
}
async function texture(body,name){
 const bytes=await file(body,name+'.webp');
 const url=URL.createObjectURL(new Blob([bytes],{type:'image/webp'}));
 try{
  const t=await new T.TextureLoader().loadAsync(url);
  t.flipY=false;t.anisotropy=4;
  if(name==='default'||name==='far')t.colorSpace=T.SRGBColorSpace;
  return t
 }finally{URL.revokeObjectURL(url)}
}
function clipsFor(body){
 if(!motion.has(body))motion.set(body,file(body,'motion.bin').then(buf=>decodeMotion(T,buf)).catch(err=>{motion.delete(body);throw err}));
 return motion.get(body)
}
async function prepare(body,far){
 const [asset,map,normalMap,orm,anim]=await Promise.all([
  file(body,far?'far.glb':'fit.glb').then(buf=>new GLTFLoader().parseAsync(buf,'')),
  texture(body,far?'far':'default'),far?null:texture(body,'detail'),far?null:texture(body,'orm'),clipsFor(body)]);
 let skin;
 asset.scene.traverse(o=>{if(o.isSkinnedMesh)skin=o});
 if(!skin||skin.skeleton.bones.length<50)throw Error('Incomplete character');
 const mat=new T.MeshStandardMaterial({map,normalMap,roughnessMap:orm,metalnessMap:orm,metalness:orm?.75:0,roughness:.92});
 mat.normalScale.set(.8,.8);skin.material.dispose();skin.material=mat;
 return {source:asset.scene,skin,anim,dispose(){for(const x of [map,normalMap,orm,skin.geometry,skin.skeleton,mat])x?.dispose()}}
}
// A material and geometry per model and distance. Skeletons, equipment and samplers are per person.
async function acquire(body,far,signal){
 const key=body+(far?'-far':'');
 let e=models.get(key);
 if(!e){
  e={users:0,ready:prepare(body,far)};models.set(key,e)
 }
 clearTimeout(e.timer);e.users++;
 let asset;
 try{asset=await e.ready}catch(err){if(models.get(key)===e)models.delete(key);throw err}
 const release=()=>{
  if(--e.users)return;
  e.timer=setTimeout(()=>{if(!e.users&&models.get(key)===e){models.delete(key);asset.dispose()}},1500)
 };
 if(signal?.aborted){release();throw signal.reason||Error('Cancelled')}
 const group=asset.source.clone(true),bones={};
 let man;
 group.traverse(o=>{if(o.isBone)bones[o.name]=o;if(o.isSkinnedMesh)man=o});
 const s=asset.skin.skeleton;
 man.bind(new T.Skeleton(s.bones.map(b=>bones[b.name]),s.boneInverses),asset.skin.bindMatrix);
 man.frustumCulled=false;man.castShadow=!far;man.receiveShadow=!far;
 group.updateMatrixWorld(true);
 return {group,bones,man,anim:asset.anim,release}
}
export async function createAvatar(avatar,signal){
 const spec=avatar.island70,body=spec.body==='female'?'female':'male',far=!!avatar.far70;
 const {group,bones,man,anim,release}=await acquire(body,far,signal);
 if(avatar.light70)man.castShadow=false;
 const {clips,handSocket,paceSpeed}=anim;
 const height=body==='male'?1.80:1.70;
 const actions=Object.create(null),base=Object.values(bones).map(b=>[b,b.position.clone(),b.quaternion.clone()]);
 const arms=['LeftArm','RightArm'].map(name=>{
  const bone=bones[name],inv=bone.parent.getWorldQuaternion(new T.Quaternion()).invert();
  return [bone,V().set((body==='male'?.032:.028)*(name==='LeftArm'?1:-1),0,0).applyQuaternion(inv)]
 });
 for(const clip of clips){
  const tracks=[];
  for(const t of clip.tracks){
   const [name,field]=t.name.split('.');
   if(bones[name]&&(field==='position'||field==='quaternion'))tracks.push([bones[name][field],t.createInterpolant()])
  }
  actions[clip.name]={tracks,duration:clip.duration}
 }
 const q=new T.Quaternion(),v=V(),probe=V(),palm=V().fromArray(handSocket);
 const seat=new T.Matrix4(),local=new T.Matrix4(),floor=new T.Vector3();
 let gear,pair,closed=false;
 const hair=spec.hair===1?1:0,items=avatar.city17||[];
 let shoulders=clamp(Number(spec.shoulders)||0,-100,100)/100;
 function dispose(){
  if(closed)return;closed=true;group.removeFromParent();
  pair?.dispose();gear?.dispose();man.skeleton.dispose();release()
 }
 try{
  if(!avatar.welcome70&&(!far||items.length||hair||Object.keys(avatar.wear||{}).length)){
   const {createGear}=await import('./gear.js');
   signal?.throwIfAborted?.();
   gear=createGear({THREE:T,group,bones,man,body,far,handSocket});
   gear.setLook({hair,items,wear:avatar.wear||{},shoulders});
   if(items.some(row=>shoe70(row?.sku))){
    const {fitFootwear}=await import('./footwear.js');
    signal?.throwIfAborted?.();
    pair=fitFootwear({body,group,man,bones},items)
   }
  }
 }catch(err){dispose();throw err}
 group.userData.dispose70=dispose;
 group.userData.avatar70=body;
 const data=group.userData;
 let phase=0,time=0,current='',previous=0,fade=0,outgoing=null;
 let emote,age=0,airborne=false,land=0,mode='idle',toss=-1,lastStep=0;
 function sample(action,p,w){
  const a=actions[action],at=a.duration*clamp(p);
  for(const [out,read] of a.tracks){
   const x=read.evaluate(at);
   if(w===1)out.fromArray(x);
   else if(out.isQuaternion)out.slerp(q.fromArray(x),w);
   else out.lerp(v.fromArray(x),w)
  }
 }
 function update(dt=0,distance=0,speed=dt>0?distance/dt:0,air,low=0){
  if(closed)return false;
  dt=clamp(dt||0,0,.2);time+=dt;
  const releaseFrame=toss>=0&&toss<1.6&&toss+dt>=1.6;
  if(toss>=0){toss+=dt;if(toss>=actions.throw.duration)toss=-1}
  const moving=speed>.14,run=speed>2.92;
  let action=moving?(run?'run':'walk'):'idle',p;
  if(airborne&&!air?.flying)land=.48;
  airborne=!!air?.flying;
  if(airborne){
   action='jump';p=(.4+.65*clamp((air.age||0)/1.097))/1.7
  }else if(land>0){
   action='jump';land=Math.max(0,land-dt);p=1-land/.48*(.65/1.7)
  }else if(toss>=0){action='throw';p=(releaseFrame?1.6:toss)/actions.throw.duration}
  else if(data.pet70&&actions.pet){action='pet';p=clamp(data.pet70.age/2.1)}
  else if(typeof emote==='string'&&Object.hasOwn(emotes,emote)&&actions[emote]){
   action=emote;
   p=emote==='sit'?clamp(age/actions.sit.duration):clamp(age/emotes[emote])
  }else if(data.bench&&actions.sit){action='sit';p=1}
  if(p==null){
   if(action==='idle')p=(time/actions.idle.duration)%1;
   else {
    phase=(phase+clamp(distance||0,0,.42)/(paceSpeed[action]*actions[action].duration))%1;
    p=phase
   }
  }
  if(action!==current){
   outgoing=current?{key:current,p:previous}:null;fade=outgoing?.14:0;current=action
  }
  previous=p;
  for(const [b,pos,rot] of base){b.position.copy(pos);b.quaternion.copy(rot)}
  fade=Math.max(0,fade-dt);
  const mix=fade?T.MathUtils.smoothstep(1-fade/.14,0,1):1;
  if(mix<1)sample(outgoing.key,outgoing.p,1);
  sample(action,p,mix);
  for(const [b,off] of arms)b.position.addScaledVector(off,shoulders);
  const step={time,dt,speed,action,progress:p,shoulders,hair,items,tech:data.tech42};
  gear?.pose?.(step);
  group.updateWorldMatrix(true,true);
  if(mix<1)levelTransition(group,man,bones.Hips,outgoing,action,p,mix);
  // World physics already lifts the pivot. Remove capture-space height once.
  if(airborne&&action==='jump'){
   local.copy(group.matrixWorld).invert();
   let min=Infinity;
   for(const name of ['LeftFoot','RightFoot','LeftToeBase','RightToeBase']){
    const b=bones[name];if(b)min=Math.min(min,floor.setFromMatrixPosition(b.matrixWorld).applyMatrix4(local).y)
   }
   if(Number.isFinite(min))bones.Hips.position.y-=Math.max(0,min-.055);
   bones.Hips.updateWorldMatrix(false,true)
  }
  if(action==='pet'&&data.pet70){
   followPet(group,bones,group.worldToLocal(probe.copy(data.pet70.target)),p)
  }
  if(gear)gear.update(step);
  pair?.update();
  const foot=phase<.5?0:1,contact=moving&&foot!==lastStep;lastStep=foot;
  return contact
 }
 function gripAxis23(side,out,axis){
  const hand=bones[side+'Hand'];
  if(axis)axis.set(0,0,1).transformDirection(hand.matrixWorld);
  if(gear?.hand25)return gear.hand25(side,out);
  return out.copy(palm).applyMatrix4(hand.matrixWorld)
 }
 function toyGrip20(out,sku,axis){
  if(axis)axis.set(0,1,0);
  return out.copy(palm).applyMatrix4(bones.RightHand.matrixWorld)
 }
 function mount(name){
  const b=bones[{Spine2:'Spine',Spine1:'Spine01',Neck:'neck'}[name]||name]||bones.Spine;
  return seat.copy(group.matrixWorld).invert().multiply(b.matrixWorld).toArray()
 }
 const actor={group,bones,man,dispose,height,clearance:height+.095,voice153:avatar.voice22||body,update,far70:far,
  setShoulders(n){shoulders=clamp(n,-100,100)/100;update(0,0)},
  act(kind,t){emote=kind;age=Number(t)||0},surf(kind){mode=kind},
  startThrow70(at=0){toss=at},get throwing70(){return toss>=0},
  crown:out=>out.set(0,height-1.61+(body==='female'?.1:0),0).applyMatrix4(bones.Head.matrixWorld),
  mount,grip:out=>gripAxis23('Right',out),toyGrip20,gripAxis23,techGrip42:(out,axis)=>gripAxis23('Right',out,axis),
  hand25:(side,out,wrist)=>wrist?out.setFromMatrixPosition(bones[side+'Hand'].matrixWorld):gripAxis23(side,out),
  strap42:side=>gear?.strap42?.(side)||null,syncStraps42:()=>gear?.syncStraps42?.(),
  get action70(){return current},get progress70(){return previous}
 };
 update(0,0);
 return actor
}
