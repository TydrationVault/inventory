import {applyColors} from './colors.js';
import {fitBody,poseBuild} from './builds.js';
import * as T from '../three.js?v=18a1fb25';
import {GLTFLoader} from '../gltf34.js';
import {shoe70} from './fits.js';
import {decodeMotion,levelTransition,followPet} from './pace.js';
import {emotes} from '../social.js?v=95408f1d';

const clamp=(x,min=0,max=1)=>Math.max(min,Math.min(max,x)),V=()=>new T.Vector3();
const models=new Map(),motion=new Map();
const failedFiles=new Set(),pendingParts=new Map();
const src=(body,name)=>new URL('./'+body+'/'+name+(name==='motion.bin'?'?a=704':name.startsWith('tint')?'?a=705':'?a=70a'),import.meta.url).href;
function part(name,normal){
 let pending=pendingParts.get(name);
 if(pending?.then)return pending;
 const task=pending===false?import('./'+name+'.js?retry702='+Date.now()):normal();
 pending=task.catch(e=>{pendingParts.set(name,false);throw e});
 pendingParts.set(name,pending);return pending
}
async function file(body,name){
 const key=body+'/'+name;
 const c=new AbortController();let timer;
 const watchdog=()=>{clearTimeout(timer);timer=setTimeout(()=>c.abort(),12000)};
 // Time out only if the download stops advancing. A slow file with a live
 // connection may take considerably longer than the old eleven-second limit.
 watchdog();
 try{
  const response=await fetch(src(body,name),{signal:c.signal,cache:failedFiles.has(key)?'reload':'default',
    priority:name.startsWith('far.')||name==='motion.bin'?'high':'auto'});
  if(!response.ok)throw Error('HTTP '+response.status);
  let bytes;
  if(!response.body?.getReader)bytes=await response.arrayBuffer();
  else{
   const stream=response.body.getReader(),chunks=[];
   let total=0;
   for(;;){
    const {value,done}=await stream.read();if(done)break;
    if(value.byteLength){watchdog();chunks.push(value);total+=value.byteLength}
   }
   const buffer=new Uint8Array(total);let offset=0;
   for(const part of chunks){buffer.set(part,offset);offset+=part.byteLength}
   bytes=buffer.buffer
  }
  if(!bytes.byteLength)throw Error('Empty file');
  failedFiles.delete(key);return bytes
 }catch(err){
  failedFiles.add(key);
  throw new Error(key+' — '+(c.signal.aborted?'no download progress for 12 seconds':err.message||err.name),{cause:err})
 }finally{clearTimeout(timer)}
}
async function texture(body,name){
 const bytes=await file(body,name+'.webp');
 const url=URL.createObjectURL(new Blob([bytes],{type:'image/webp'}));
 try{
  const t=await new T.TextureLoader().loadAsync(url);
  t.flipY=false;t.anisotropy=4;
  if(name==='default'||name==='far')t.colorSpace=T.SRGBColorSpace;
  return t
 }catch(e){
  failedFiles.add(body+'/'+name+'.webp');
  throw new Error('Texture decode failed for '+body+'/'+name+'.webp',{cause:e})
 }finally{URL.revokeObjectURL(url)}
}
function clipsFor(body){
 if(!motion.has(body))motion.set(body,file(body,'motion.bin').then(buf=>decodeMotion(T,buf)).catch(err=>{failedFiles.add(body+'/motion.bin');motion.delete(body);throw err}));
 return motion.get(body)
}
async function prepare(body,far){
 const meshName=far?'far.glb':'fit.glb';
 const results=await Promise.allSettled([
  file(body,meshName).then(buf=>new GLTFLoader().parseAsync(buf,'').catch(e=>{
   failedFiles.add(body+'/'+meshName);throw new Error(body+'/'+meshName+' — '+e.message,{cause:e})
  })),
  texture(body,far?'far':'default'),far?null:texture(body,'detail'),far?null:texture(body,'orm'),clipsFor(body)]);
 const [asset,map,normalMap,orm,anim]=results.map(r=>r.value);
 const bad=results.find(r=>r.status==='rejected');
 if(bad){
  for(const t of [map,normalMap,orm])t?.dispose();
  asset?.scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose();o.skeleton?.dispose()});
  throw bad.reason
 }
 let skin;
 asset.scene.traverse(o=>{if(o.isSkinnedMesh)skin=o});
 if(!skin||skin.skeleton.bones.length<50){
  failedFiles.add(body+'/'+meshName);for(const t of [map,normalMap,orm])t?.dispose();
  asset.scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose();o.skeleton?.dispose()});
  throw Error(body+'/'+meshName+' — incomplete skeleton')
 }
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
// Reduce each original outsole to a small set of contact points. City
// shoes use this same sole plane in footwear.js. Pre-bind once so there
// are no geometry scans or temporary vectors during a walking frame.
function groundProbe707(man,geometry,precise=false){
 const {position,skinIndex,skinWeight}=geometry.attributes;
 const sk=man.skeleton,bins=new Map(),sample=V();
 for(let i=0;i<position.count;i++){
  const y=position.getY(i);if(y>.093)continue;
  const key=precise?i:Math.floor(position.getZ(i)*19)*100+Math.floor(position.getX(i)*20);
  if(!bins.has(key)||position.getY(bins.get(key))>y)bins.set(key,i)
 }
 const dots=[];
 for(const i of bins.values()){
  const weights=[];
  for(let j=4*i;j<4*i+4;j++){
   const k=skinIndex.array[j],w=skinWeight.array[j];if(!w)continue;
   const p=V().fromBufferAttribute(position,i).applyMatrix4(man.bindMatrix).applyMatrix4(sk.boneInverses[k]);
   weights.push({p,bone:sk.bones[k],w})
  }
  weights.side=position.getX(i)>0?0:1;dots.push(weights)
 }
 const near=[0,0],floor=[0,0],out={left:0,right:0,level:0};
 return (s,origin)=>{
  near[0]=near[1]=Infinity;floor[0]=floor[1]=-Infinity;
  for(const weights of dots){
   let x=0,y=-origin,z=0;
   for(const {p,bone,w} of weights){
    sample.copy(p).applyMatrix4(bone.matrixWorld);
    x+=sample.x*w;y+=sample.y*w;z+=sample.z*w
   }
   const j=weights.side;
   near[j]=Math.min(near[j],y);
   if(precise||y<.42)floor[j]=Math.max(floor[j],s.sole707(x,z)-y)
  }
  // Keep the motion clip's natural clearance, including run suspension.
  const flat=Math.min(near[0],near[1]);
  out.left=Number.isFinite(floor[0])?floor[0]+near[0]:s.ground;
  out.right=Number.isFinite(floor[1])?floor[1]+near[1]:s.ground;
  out.flat=flat;out.lift=Math.max(floor[0],floor[1]);
  out.level=out.lift+flat;
  if(!Number.isFinite(out.level))out.level=s.ground;
  return out
 }
}
// Flex the uphill leg without lengthening it or rolling the sole. This
// leaves the pelvis on the grade instead of bouncing with the lead foot.
function flex707(){
 const h=V(),k=V(),f=V(),goal=V(),bend=V(),axis=V(),mid=V(),u=V(),v=V();
 const ankle=new T.Quaternion(),tmp=ankle.clone(),delta=tmp.clone(),inv=tmp.clone();
 function point(b,base,end,to){
  b.parent.getWorldQuaternion(tmp);
  delta.setFromUnitVectors(u.subVectors(end,base).normalize(),v.subVectors(to,base).normalize());
  b.quaternion.premultiply(inv.copy(tmp).invert().multiply(delta).multiply(tmp));
  b.updateWorldMatrix(false,true)
 }
 return (bones,side,lift)=>{
  if(lift<.001)return;
  const thigh=bones[side+'UpLeg'],leg=bones[side+'Leg'],shoe=bones[side+'Foot'];
  h.setFromMatrixPosition(thigh.matrixWorld);k.setFromMatrixPosition(leg.matrixWorld);
  f.setFromMatrixPosition(shoe.matrixWorld);shoe.getWorldQuaternion(ankle);
  goal.copy(f);goal.y+=lift;
  const a=h.distanceTo(k),b=k.distanceTo(f);
  axis.subVectors(goal,h);
  const d=axis.length();
  if(d<Math.abs(a-b)+.001||d>=a+b)return;
  axis.divideScalar(d);
  // Preserve the original bend direction in the unmodified hip-ankle plane.
  u.subVectors(f,h).normalize();bend.subVectors(k,h).addScaledVector(u,-bend.dot(u));
  if(bend.lengthSq()<.0001)bend.set(0,0,1).transformDirection(bones.Hips.matrixWorld);
  bend.addScaledVector(axis,-bend.dot(axis)).normalize();
  const span=(a*a-b*b+d*d)/(2*d);
  mid.copy(h).addScaledVector(axis,span).addScaledVector(bend,Math.sqrt(Math.max(0,a*a-span*span)));
  point(thigh,h,k,mid);f.setFromMatrixPosition(shoe.matrixWorld);
  point(leg,mid,f,goal);
  shoe.quaternion.copy(leg.getWorldQuaternion(tmp).invert()).multiply(ankle);
  shoe.updateWorldMatrix(false,true)
 }
}
export async function createAvatar(avatar,signal){
 const spec=avatar.island70,body=spec.body==='female'?'female':'male',far=!!avatar.far70;
 const {group,bones,man,anim,release}=await acquire(body,far,signal);
 if(avatar.light70)man.castShadow=false;
 const shape=fitBody(man,body,spec,{mutable:!!avatar.edit705});
 const soleGeometry707=man.geometry;
 let probe707,stairProbe707,flex,ground707=false;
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
 const seat=new T.Matrix4();
 let gear,pair,tint,closed=false;
 const hair=spec.hair===1?1:0,items=avatar.city17||[];
 let shoulders=clamp(Number(spec.shoulders)||0,-100,100)/100;
 function dispose(){
  if(closed)return;closed=true;group.removeFromParent();
  tint?.dispose();pair?.dispose();gear?.dispose();shape.dispose();man.skeleton.dispose();release()
 }
 try{
  if(!avatar.welcome70&&(!far||items.length||hair||Object.keys(avatar.wear||{}).length)){
   const {createGear}=await part('gear',()=>import('./gear.js'));
   signal?.throwIfAborted?.();
   gear=createGear({THREE:T,group,bones,man,body,far,handSocket});
   gear.setLook({hair,items,wear:avatar.wear||{},shoulders});
   if(items.some(row=>shoe70(row?.sku))){
    const {fitFootwear}=await part('footwear',()=>import('./footwear.js'));
    signal?.throwIfAborted?.();
    pair=fitFootwear({body,group,man,bones},items)
   }
  }
  tint=await applyColors({THREE:T,man,group,body,far,signal,edit705:!!avatar.edit705,texture},spec);
  signal?.throwIfAborted?.()
 }catch(err){dispose();throw err}
 group.scale.setScalar(shape.scale);
 group.userData.dispose70=dispose;
 group.userData.avatar70=body;
 const data=group.userData;
 let phase=0,time=0,current='',previous=0,fade=0,outgoing=null;
 let cross=.14,leap='jump',arc=0;
 // Capture the actually displayed pose, including interrupted blends.
 const frozen=base.map(([b])=>[b,b.quaternion.clone()]),origin=V();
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
  const wasFlying=airborne;
  if(wasFlying&&!air?.flying)land=.30;
  airborne=!!air?.flying;
  if(airborne){
   if(!wasFlying||air.prep704>0&&land>0){
    leap=run?'jumpRun':moving?'jumpWalk':'jump';arc=0;land=0
   }
   action=leap;
   // The capture has no trajectory. Match its lift, apex and reach to
   // the active flight, accounting for boosts, stairs and low ceilings.
   if(air.prep704>0){
    p=.20*(1-air.prep704/air.ready704)/1.60
   }else{
    const age=air.age||0,vy=air.v||0,lift=air.lift||0;
    const left=(vy+Math.sqrt(vy*vy+26.8*lift))/13.4;
    const clock=age/1.097;
    const portion=Number.isFinite(air.v)&&air.ready704>0?
     (vy>0?.5*age/Math.max(.001,age+vy/13.4):Math.max(.5,age/Math.max(.001,age+left))):clock;
    arc=Math.max(arc,clamp(portion));
    p=(.2+1.10*arc)/1.60
   }
  }else if(land>0){
   action=leap;
   land=Math.max(0,land-dt);
   p=1-land/1.60;
   if(!land)phase=run?.56:.5
  }else if(toss>=0){action='throw';p=(releaseFrame?1.6:toss)/actions.throw.duration}
  else if(data.pet70&&actions.pet){action='pet';p=clamp(data.pet70.age/2.1)}
  else if(typeof emote==='string'&&Object.hasOwn(emotes,emote)&&actions[emote]){
   action=emote;
   p=emote==='sit'?clamp(age/actions.sit.duration):clamp(age/emotes[emote])
  }else if(data.bench&&actions.sit){action='sit';p=1}
  if(p==null){
   if(action==='idle')p=(time/actions.idle.duration)%1;
   else {
    phase=(phase+clamp(distance||0,0,.42)/(paceSpeed[action]*actions[action].duration*shape.scale))%1;
    p=phase
   }
  }
  if(action!==current||airborne&&!wasFlying){
   // The baked recovery ends exactly on the incoming stride. A second
   // grounded crossfade here would pull a suspended running foot down.
   const joined=previous===1&&((current==='jumpWalk'&&action==='walk')||(current==='jumpRun'&&action==='run'));
   outgoing=current&&!joined?{key:current==='jumpRun'&&previous===1?'run':current,p:current==='jumpRun'&&previous===1?.56:previous}:null;
   cross=airborne?(air.prep704>0?.078:.125):current.startsWith('jump')?.095:action==='idle'?.205:.155;
   if(outgoing){
    for(const [b,rot] of frozen)rot.copy(b.quaternion);
    origin.copy(bones.Hips.position)
   }
   fade=outgoing?cross:0;current=action
  }
  previous=p;
  for(const [b,pos,rot] of base){b.position.copy(pos);b.quaternion.copy(rot)}
  fade=Math.max(0,fade-dt);
  const mix=fade?T.MathUtils.smoothstep(1-fade/cross,0,1):1;
  sample(action,p,1);
  if(mix<1){
   for(const [b,rot] of frozen)b.quaternion.slerp(rot,1-mix);
   bones.Hips.position.lerp(origin,1-mix)
  }
  poseBuild(T,bones,arms,shoulders+shape.armOffset/(body==='male'?.032:.028),action,p);
  const step={time,dt,speed,action,progress:p,shoulders,hair,items,tech:data.tech42};
  const tide=data.tide14;
  if(tide||ground707){
   group.position.y=Number.isFinite(tide?.ground)?tide.ground:0;
   ground707=!!tide
  }
  gear?.pose?.(step);
  group.updateWorldMatrix(true,true);
  if(mix<1&&(!airborne||air?.prep704>0))levelTransition(group,man,bones.Hips,outgoing,action,p,mix);
  if(tide?.sole707&&(action==='idle'||action==='walk'||action==='run'||action.startsWith('jump'))){
   const contact=1-T.MathUtils.smoothstep(air?.lift||0,.005,.32);
   if(contact>0){
    probe707??=groundProbe707(man,soleGeometry707);
    if(tide.stairs707||tide.room707||tide.marker707)stairProbe707??=groundProbe707(man,soleGeometry707,true);
    const support=((tide.stairs707||tide.room707||tide.marker707)?stairProbe707:probe707)(tide,group.matrixWorld.elements[13]);
    const ledge=tide.stairs707||tide.room707;
    const roll=action==='idle'||ledge||tide.dune707;
    const low=roll?Math.min(support.left,support.right):support.level;
    const stride=T.MathUtils.smoothstep(speed,.12,4);
    const grade=tide.ground-1/128-(.22+.31*stride)*tide.grade707;
    const root=roll?Math.min(low,ledge?-.095:tide.dune707?grade:low):low;
    const change=clamp(root-group.position.y,-.49,.49)*contact;
    if(Math.abs(change)>.0003){
     group.position.y+=change;group.updateWorldMatrix(false,true)
    }
    if(roll){
     flex??=flex707();
     flex(bones,'Left',Math.min(.62,support.left-root)*contact);
     flex(bones,'Right',Math.min(.62,support.right-root)*contact);
     // The raised shoe can straddle a stair nose. Check the skinned toe
     // again after the knee bend without pinning a lifted stride.
     if(ledge&&contact===1){
      const target=support.flat;
      const solved=stairProbe707(tide,group.matrixWorld.elements[13]);
      const error=solved.lift+target-group.position.y;
      if(Number.isFinite(error)&&Math.abs(error)>.001){
       group.position.y+=clamp(error,-.067,.067);group.updateWorldMatrix(false,true)
      }
     }
    }
   }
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
 const actor={group,bones,man,dispose,get height(){return height*shape.scale},get clearance(){return (height+.095)*shape.scale},voice153:avatar.voice22||body,update,far70:far,
  setBody(next){
   if(!shape.set(next))return false;
   tint?.set(next);
   shoulders=clamp(Number(next.shoulders)||0,-100,100)/100;
   group.scale.setScalar(shape.scale);update(0,0);
   return true
  },
  setShoulders(n){shoulders=clamp(n,-100,100)/100;update(0,0)},
  act(kind,t){emote=kind;age=Number(t)||0},surf(kind){mode=kind},
  state702:()=>({phase,time,current,previous,emote,age,airborne,land,mode,toss,lastStep,leap,arc}),
  resume702(s){
   if(!s)return;
   ({phase,time,current,previous,emote,age,airborne,land,mode,toss,lastStep,leap,arc}=s);
   if(actions[current]){
    sample(current,previous,1);
    poseBuild(T,bones,arms,shoulders+shape.armOffset/(body==='male'?.032:.028),current,previous);
    group.updateWorldMatrix(true,true)
   }
  },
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
