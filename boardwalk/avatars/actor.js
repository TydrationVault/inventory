import {isLegacyPack158} from './legacy-pack.js';
import {citySlot158,cityCrop158,cityFull158} from './city-archive158.js';
import {createSeat132} from './seat132.js';
import {createGestures132} from './gesture132.js';
import {expression132} from './smile132.js';
import {savedPack131} from './gear-stock131.js';
import {rigidSocket} from './socket-fit.js';
import {wristChannels} from './wristwear.js';
import {earType733} from './ears733.js';
import {jumpPlant} from './jump-plant.js';
import {tiltedPad} from './doll.js';
import {stageFade} from './stage-fade.js';
import {mountStep} from './mount-step.js';
import {activityRig,needsPose} from './activities.js';
import {saberPose} from './saber.js';
import {handTask,handoff} from './handoff.js';
import {waterBridge} from './water-bridge.js';
import {applyColors,groomCrown129} from './colors.js';
import {buildState,fitBody,poseBuild,drape708} from './builds.js';
import {mobile} from '../coast-performance.js';
import * as T from '../three.js?v=18a1fb25';
import {GLTFLoader} from '../gltf34.js';
import {entry as clothing728} from '../store-layout6817.js';
import {capeName737,fitCape737} from './cape737.js';
import {gearStock,shoe70,garmentSlot703,savedShorts728,savedHoodie734,savedSneakers} from './fits.js';
import {decodeMotion,standingPose,levelTransition,levelGait,followPet} from './pace.js';
import {emotes} from '../social.js?v=95408f1d';

const clamp=(x,min=0,max=1)=>Math.max(min,Math.min(max,x)),V=()=>new T.Vector3();
const runway711={ground:0,sole707:()=>0};
const models=new Map(),motion=new Map();
const failedFiles=new Set(),pendingParts=new Map();
const src=(body,name)=>new URL('./'+body+'/'+name+(name==='motion.bin'?'?a=7012':name.startsWith('tint')?'?a=705':'?a=70a'),import.meta.url).href;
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
 // Decode away from the main thread where the browser can. The pixels are
 // the same: no colour conversion, no premultiplied alpha and no flip.
 if(globalThis.createImageBitmap)try{
  const image=await createImageBitmap(new Blob([bytes],{type:'image/webp'}),{premultiplyAlpha:'none',colorSpaceConversion:'none',imageOrientation:'none'});
  const t=new T.Texture(image);
  t.flipY=false;t.anisotropy=4;t.needsUpdate=true;
  if(name==='default'||name==='far')t.colorSpace=T.SRGBColorSpace;
  return t
 }catch{ /* The ordinary decoder below also reports a damaged file. */ }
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
async function prepare(body,far,small){
 const meshName=far?'far.glb':'fit.glb';
 const results=await Promise.allSettled([
  file(body,meshName).then(buf=>new GLTFLoader().parseAsync(buf,'').catch(e=>{
   failedFiles.add(body+'/'+meshName);throw new Error(body+'/'+meshName+' — '+e.message,{cause:e})
  })),
  texture(body,far?'far':'default'),far?null:texture(body,small?'detail-phone':'detail'),far?null:texture(body,small?'orm-phone':'orm'),clipsFor(body)]);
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
 if(body==='female')drape708(skin.geometry);
 else groomCrown129(skin.geometry);
 const mat=new T.MeshStandardMaterial({map,normalMap,roughnessMap:orm,metalnessMap:orm,metalness:orm?.75:0,roughness:.92});
 mat.normalScale.set(.8,.8);skin.material.dispose();skin.material=mat;
 return {source:asset.scene,skin,anim,dispose(){for(const x of [map,normalMap,orm,skin.geometry,skin.skeleton,mat])x?.dispose()}}
}
// A material and geometry per model and distance. Skeletons, equipment and samplers are per person.
// Phones use half-size relief and gloss maps in the game, where a texel is
// already smaller than a pixel. The avatar editor always gets the full maps.
async function acquire(body,far,signal,closeup){
 const small=!far&&!closeup&&mobile(),key=body+(far?'-far':small?'-phone':'');
 let e=models.get(key);
 if(!e){
  e={users:0,ready:prepare(body,far,small)};models.set(key,e)
 }
 clearTimeout(e.timer);e.users++;
 let asset;
 try{asset=await e.ready}catch(err){if(models.get(key)===e)models.delete(key);throw err}
 const release=()=>{
  if(--e.users)return;
  // Switching back and forth should not fetch and decode a body again. A
  // phone holds on to one unused body at most, and for a shorter time.
  e.drop=()=>{clearTimeout(e.timer);if(!e.users&&models.get(key)===e){models.delete(key);asset.dispose()}};
  const phone=mobile();
  if(phone&&!far)for(const [k,other] of models)if(other!==e&&!other.users&&!k.endsWith('-far'))other.drop?.();
  e.timer=setTimeout(e.drop,phone?45000:180000)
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
 return (s,origin,lead)=>{
  near[0]=near[1]=Infinity;floor[0]=floor[1]=-Infinity;
  for(const weights of dots){
   let x=0,y=-origin,z=0;
   for(const {p,bone,w} of weights){
    sample.copy(p).applyMatrix4(bone.matrixWorld);
    x+=sample.x*w;y+=sample.y*w;z+=sample.z*w
   }
   const j=weights.side;
   near[j]=Math.min(near[j],y);
   if(precise||y<.42)floor[j]=Math.max(floor[j],s.sole707(x,z)-y);
   if(lead&&(lead[2*j]||lead[2*j+1]))floor[j]=Math.max(floor[j],s.sole707(x+lead[2*j],z+lead[2*j+1])-y)
  }
  // Keep the motion clip's natural clearance, including run suspension.
  const flat=Math.min(near[0],near[1]);
  out.left=Number.isFinite(floor[0])?floor[0]+near[0]:s.ground;
  out.right=Number.isFinite(floor[1])?floor[1]+near[1]:s.ground;
  out.leftNear=near[0];out.rightNear=near[1];
  out.leftLift=floor[0];out.rightLift=floor[1];
  out.flat=flat;out.lift=Math.max(floor[0],floor[1]);
  out.level=out.lift+flat;
  if(!Number.isFinite(out.level))out.level=s.ground;
  return out
 }
}
// A shoe changes tread within one frame as its toe passes a stair nose.
// Look a little ahead of the swinging shoe and carry it from tread to
// tread instead. A planted shoe has no speed and stays exactly on its own.
function stairFeet14(bones){
 const feet=[bones.LeftFoot,bones.RightFoot];
 const y=[0,0],v=[0,0],x=[0,0],z=[0,0],lead=[0,0,0,0];
 let on=false;
 function ahead(dt){
  for(let j=0;j<2;j++){
   const e=feet[j].matrixWorld.elements;
   for(let k=0;k<2;k++){
    const last=k?z:x,now=e[12+2*k];
    let d=on&&dt>0?(now-last[j])/dt*.05:0;
    if(Math.abs(d)<.012||Math.abs(d)>.7)d=0;
    lead[2*j+k]=clamp(d,-.2,.2);last[j]=now
   }
  }
  return lead
 }
 // Work in world height, so the body's climb never drags the shoes.
 function settle(support,base,dt,speed){
  const w=24+7*Math.min(5.4,speed||0),k=Math.exp(-w*dt);
  for(let j=0;j<2;j++){
   const to=base+(j?support.right:support.left),gap=y[j]-to;
   if(!on||Math.abs(gap)>.75){y[j]=to;v[j]=0}
   else{const c=v[j]+w*gap;y[j]=to+(gap+c*dt)*k;v[j]=(v[j]-w*c*dt)*k}
  }
  on=true;support.left=y[0]-base;support.right=y[1]-base
 }
 // A shoe already swinging above its tread needs no second lift. Only a
 // planted one takes the whole height of the step.
 function raise(need,high){
  if(need<=0)return 0;
  const soft=Math.min(.05,need),d=need-Math.max(0,high-.012);
  return d>=soft?d:d<=-soft?0:(d+soft)**2/(4*soft)
 }
 return {ahead,settle,raise,reset(){on=false}}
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
 return (bones,side,lift,placement)=>{
  if(!placement&&lift<.001)return;
  const thigh=bones[side+'UpLeg'],leg=bones[side+'Leg'],shoe=bones[side+'Foot'];
  h.setFromMatrixPosition(thigh.matrixWorld);k.setFromMatrixPosition(leg.matrixWorld);
  f.setFromMatrixPosition(shoe.matrixWorld);shoe.getWorldQuaternion(ankle);
  if(placement){
   goal.copy(placement.point);
   ankle.copy(placement.angle);
   bones[side+'ToeBase'].quaternion.copy(placement.toe)
  }else{goal.copy(f);goal.y+=lift}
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
// Settle the swinging shoe first. Keep the standing shoe where it was
// until the first one has landed. Both legs retain their real lengths.
function changeSteps708(group,bones,geometry,man,launch=false){
 const inv=group.matrixWorld.clone().invert(),q=group.getWorldQuaternion(new T.Quaternion()).invert();
 const pair=['Left','Right'].map(side=>{
  const shoe=bones[side+'Foot'];
  return {side,low:Infinity,from:shoe.getWorldPosition(V()).applyMatrix4(inv),
   rot:shoe.getWorldQuaternion(q.clone()).premultiply(q),tip:bones[side+'ToeBase'].quaternion.clone(),
   point:V(),angle:q.clone(),toe:q.clone(),to:V(),end:q.clone(),hip:V(),offset:V()}
 });
 const pos=geometry.attributes.position,pt=V();
 if(!launch)for(let i=0;i<pos.count;i++){
  if(pos.getY(i)>.093)continue;
  const shoe=pair[+(pos.getX(i)<0)];
  man.applyBoneTransform(i,pt.fromBufferAttribute(pos,i)).applyMatrix4(man.matrixWorld).applyMatrix4(inv);
  shoe.low=Math.min(shoe.low,pt.y)
 }
 if(pair[1].low>pair[0].low)pair.reverse();
 const rootQ=q.clone(),tmp=V();
 return {
  destination(initial=false){
   group.updateWorldMatrix(true,true);
   inv.copy(group.matrixWorld).invert();group.getWorldQuaternion(rootQ).invert();
   for(const p of pair){
    const f=bones[p.side+'Foot'];
    f.getWorldPosition(p.to).applyMatrix4(inv);
    f.getWorldQuaternion(p.end).premultiply(rootQ);
    p.toe.copy(bones[p.side+'ToeBase'].quaternion);
    if(initial)p.offset.subVectors(p.from,p.to).setY(0)
   }
  },
  place(clock,solve,distance=0){
   const scale=group.matrixWorld.getMaxScaleOnAxis();
   group.getWorldQuaternion(rootQ);
   let lower=0;
   for(let i=0;i<2;i++){
    const p=pair[i],t=launch?clamp((clock-.012)/.106):clamp((clock-(i?.50:0))/.5);
    const u=T.MathUtils.smoothstep(t,0,1);
    const lift=Math.min(.067,.029+.1*p.from.distanceTo(p.to));
    if(launch&&i){
     // Foot pitch changes as weight rolls from the flat sole to its
     // front pad. The measured pivot displacement is 28.7 mm at 4°.
     const align=1-T.MathUtils.smoothstep(clock,.317,.441);
     p.point.copy(p.to).addScaledVector(p.offset,align);
     p.point.x-=.002*align;p.point.z+=.0287*align;
     tmp.copy(p.from);tmp.z-=distance;
     p.point.lerp(tmp,1-u)
    }else{
     p.point.lerpVectors(p.from,p.to,u);
     if(launch)p.point.z-=distance*(1-u);
     p.point.y+=lift*Math.sin(t*Math.PI)**2
    }
    p.point.applyMatrix4(group.matrixWorld);
    const roll=u;
    p.angle.slerpQuaternions(p.rot,p.end,roll).premultiply(rootQ);
    p.toe.slerp(p.tip,1-roll);
    bones[p.side+'UpLeg'].getWorldPosition(p.hip);
    const a=bones[p.side+'Leg'].position.length(),b=bones[p.side+'Foot'].position.length();
    tmp.subVectors(p.point,p.hip);
    const dy=Math.sqrt(Math.max(0,((a+b-.001)*scale)**2-tmp.x**2-tmp.z**2));
    lower=Math.max(lower,-tmp.y-dy)
   }
   if(lower>.00001){
    bones.Hips.position.y-=Math.min(.16,lower/scale);
    bones.Hips.updateWorldMatrix(false,true)
   }
   for(const p of pair)solve(bones,p.side,0,p)
  }
 }
}
// A player who took their own top or bottoms off gets a plain white tee and
// shorts. Empty profiles keep the character's original outfit. Display only.
function plain70(look,slot){
 if(look[slot]||look.wear?.[slot]||!look.plain70?.includes(slot))return null;
 return slot==='top'?savedHoodie734({top:'tee',topColor:'#ffffff',accent:'#ffffff'}):savedShorts728({bottom:'shorts'})
}
export async function createAvatar(avatar,signal,{pause124,sampler124=false}={}){
 const siren=!avatar.welcome70&&avatar.city17?.find(x=>x?.sku==='beachgirl');
 let outfit;
 if(siren){
  const {sirenFit}=await part('sunset-siren',()=>import('./sunset-siren.js'));
  signal?.throwIfAborted?.();
  outfit=sirenFit(T,avatar,siren);
  avatar=outfit.look
 }
 const spec=avatar.island70,body=spec.body==='female'?'female':'male',far=!!avatar.far70;
 const {group,bones,man,anim,release}=await acquire(body,far,signal,!!avatar.edit705);
 // Only background visitors opt in. Player spawns, closet, previews and
 // saved looks keep the direct path. Acquired assets are still released
 // when a world exits between two asynchronous fitting phases.
 if(pause124){
  await pause124();
  if(signal?.aborted){man.skeleton.dispose();release();signal.throwIfAborted()}
 }
 if(avatar.light70)man.castShadow=false;
 const savedBottom=avatar.welcome70||avatar.city17?.some(r=>['bottom','set'].includes(clothing728[r?.sku]?.slot))?null:savedShorts728(avatar)||plain70(avatar,'bottom');
 const savedTop=avatar.welcome70||avatar.city17?.some(r=>['top','set'].includes(clothing728[r?.sku]?.slot))?null:savedHoodie734(avatar)||plain70(avatar,'top');
 const garment=!avatar.welcome70&&(!!savedTop||!!savedBottom||(avatar.city17||[]).some(x=>garmentSlot703(x?.sku)));
 const shape=fitBody(man,body,spec,{mutable:!!avatar.edit705,garment,stockWrist108:!avatar.welcome70&&wristChannels(avatar)});
 const soleGeometry707=man.geometry;
 let probe707,stairProbe707,feet14,flex,ground707=false;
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
 const seat=new T.Matrix4(),sockets709=new Map();
 // The waist lead, dive mask, tanks and fins are authored in anatomical
 // axes. A GLB bone matrix includes its native bind rotation as well.
 function socket709(name,b){
  const sk=man.skeleton;
  const mount=new T.Matrix4().extractRotation(sk.boneInverses[sk.bones.indexOf(b)]);
  if(name.endsWith('Foot')){
   const side=name.startsWith('Left')?'Left':'Right';
   const toe=bones[side+'ToeBase'].position.clone().applyMatrix4(mount.clone().invert());
   mount.multiply(new T.Matrix4().makeRotationY(Math.atan2(toe.x,toe.z)));
   mount.multiply(new T.Matrix4().makeTranslation(side==='Left'?.008:-.008,-.007,.002));
  }else if(name==='Spine2'){
   const fit=buildState(man),front=V().set(.132,1.307,.153),back=V().set(.107,1.309,-.161);
   fit?.map(front);fit?.map(back);
   mount.multiply(new T.Matrix4().makeTranslation(0,body==='female'?-.039:-.064,(front.z+back.z)*.5+.006));
  }else if(name==='Head'){
   const f=body==='female';
   mount.multiply(new T.Matrix4().makeTranslation(0,f?-.009:-.021,f?.028:.014));
  }
  sockets709.set(b,mount);
  return mount
 }
 let underhair,gear,pair,shorts,jacket,tint,pinna,closed=false;
 const hair=Number.isInteger(spec.hair)&&spec.hair>0&&spec.hair<=14?spec.hair:0,items=avatar.city17||[];
 const pack737=items.map(gearStock).find(i=>i?.slot==='back')||isLegacyPack158(avatar.wear?.back)||savedPack131(avatar,avatar.wear);
 // Straps are made from the clothed shoulders of this exact sampler.
 if(pack737)sampler124=false;
 // Keep the back slot exclusive for outfits that have no pack frame.
 const packed737=items.some(i=>i?.sku==='spacewalk'||clothing728[i?.sku]?.slot==='back'&&gearStock(i)?.slot!=='back');
 let award737,cloth737;
 function setMastery(name){
  if(closed)return;
  const load=pack737&&gear?.sockets?.pack?.cargo;
  const next=packed737||avatar.welcome70||pack737&&!load?null:capeName737(name);
  if(load)load.userData.underlay=!!next;
  if(next!==award737){cloth737?.dispose();cloth737=null;award737=next}
 }
 let shoulders=clamp(Number(spec.shoulders)||0,-100,100)/100;
 let rig709,pad709,seat132,gestures132,face132;
 const measure711=()=>(probe707??=groundProbe707(man,soleGeometry707))(runway711,group.matrixWorld.elements[13]);
 const stage14=stageFade(group,bones);
 function dispose(){
  if(closed)return;closed=true;group.removeFromParent();
  cloth737?.dispose();rig709?.dispose();pinna?.dispose();tint?.dispose();face132?.dispose();underhair?.dispose();gear?.dispose();shape.undress();jacket?.dispose();shorts?.dispose();pair?.dispose();shape.dispose();man.skeleton.dispose();release()
 }
 try{
  if(!avatar.welcome70){
   const {createGear}=await part('gear',()=>import('./gear.js'));
   signal?.throwIfAborted?.();
   gear=createGear({THREE:T,group,bones,man,body,far,handSocket,light:!!avatar.light70});
   const starter=items.some(r=>(clothing728[r?.sku]?.slot==='shoes'||(clothing728[r?.sku]?.slot==='set'&&!clothing728[r?.sku]?.parts36)))?null:savedSneakers(avatar);
   if(starter||items.some(row=>shoe70(row?.sku)||cityFull158(row?.sku))){
    const {fitFootwear}=await part('footwear',()=>import('./footwear.js'));
    signal?.throwIfAborted?.();
    let open;
    if(starter?.open){
     const {openLast}=await part('open-footwear',()=>import('./open-footwear.js'));
     open=await openLast(body,starter,far);signal?.throwIfAborted?.()
    }
    if(pause124){await pause124();signal?.throwIfAborted()}
    pair=await fitFootwear({signal,body,group,man,bones,far,open,spec,draftSignal138:pause124&&avatar.visitor123?signal:null},items,starter);
    signal?.throwIfAborted?.()
   }
   // City sends the effective colours of worn rows, including restored outfits.
   // Layer the supported pieces after footwear, and unwind the same stack on abort.
   let tailor;
   if(!sampler124&&garment&&far){
    try{({tailor}=await part('far-clothes',()=>import('./far-clothes.js')))}
    catch(error){console.warn('[Boardwalk] Using original garment cut',error)}
    signal?.throwIfAborted?.()
   }
   const setRow=items.find(r=>garmentSlot703(r?.sku)==='set');
   let jacketRow=setRow||items.find(r=>garmentSlot703(r?.sku)==='top')||savedTop;
   // A crop exposes the stock scan's cut-off legs. Give those legs
   // the continuous rise and skin weights of our plain trousers
   // instead of mounting a rigid waistband over the two thigh pieces.
   // Render only. Equipped, saved, and explicitly cleared slots take priority.
   const crop=jacketRow?.sku==='P058'||cityCrop158(jacketRow?.sku)||jacketRow?.sku==='top/croptop'||['croplaid','boxy','utility'].includes(clothing728[jacketRow?.sku]?.shape36);
   const shortsRow=jacketRow?.starter159==='dress'?{...jacketRow,slot:'bottom',cut:null}:setRow||items.find(r=>garmentSlot703(r?.sku)==='bottom')||savedBottom||
    (crop?savedShorts728(body==='female'?{bottom:'chinos',bottomColor:'#141f42'}:{bottom:'jeans',bottomColor:'#192638'}):null);
   if(!jacketRow&&shortsRow?.starter159==='overalls')jacketRow=savedHoodie734({top:'tee',topColor:shortsRow.accent});
   if(!sampler124&&shortsRow){
    const {addShorts}=await part('boardshorts',()=>import('./boardshorts.js'));
    signal?.throwIfAborted?.();
    if(pause124){await pause124();signal?.throwIfAborted()}
    shorts=await addShorts({THREE:T,man,group,body,avatar,bones,far,tailor,signal,shod:!!pair},shortsRow);
    signal?.throwIfAborted?.();
    if(!shorts)throw Error('Unable to fit '+shortsRow.sku)
   }
   if(!sampler124&&jacketRow){
    const addJacket=citySlot158(jacketRow.sku)?
     (await part('city-archive-cloth158',()=>import('./city-archive-cloth158.js'))).addRetiredTop158:
     (await part('jacket',()=>import('./jacket.js'))).addJacket;
    signal?.throwIfAborted?.();
    if(pause124){await pause124();signal?.throwIfAborted()}
    const bib159=shortsRow?.starter159==='overalls';
    jacket=await addJacket({THREE:T,man,group,body,avatar,bones,far:far&&!bib159,tailor:bib159?null:tailor,signal,pause124},jacketRow);
    signal?.throwIfAborted?.();
    if(!jacket)throw Error('Unable to fit '+jacketRow.sku)
   }
   if(pause124){await pause124();signal?.throwIfAborted()}
   if(!sampler124&&garment)shape.dress([man,...shorts?.layers||[],...jacket?.layers||[]],jacket?.shell,shorts?.layers,clothing728[shortsRow?.sku]||shortsRow);
   if(pause124){await pause124();signal?.throwIfAborted()}
   if(!sampler124&&shortsRow?.starter159==='overalls'&&jacket?.layers[0]){
    const {attachOverall159}=await import('./starter-print159.js');
    await attachOverall159(T,shorts,jacket,shortsRow,signal)
   }
   if(outfit){
    outfit.print(jacket?.layers[0]);
    outfit.print(shorts?.layers[0])
   }
   await gear.setLook({hair,items,outfitHat:outfit?.hat,wear:avatar.wear||{},shoulders,profile:avatar,signal});
   signal?.throwIfAborted?.();
  }
  if(body==='female'&&(hair<2||hair===8||avatar.welcome70)&&(avatar.edit705||earType733(spec.earType)!=='default')){
   const {fitPinna733}=await part('pinna733',()=>import('./pinna733.js'));
   signal?.throwIfAborted?.();
   pinna=await fitPinna733(T,man,far,spec,signal)
  }
  if(body==='female'&&hair>=2&&hair!==8&&!avatar.welcome70){
   const {scalp}=await part('scalp',()=>import('./scalp.js'));
   signal?.throwIfAborted?.();
   underhair=await scalp(T,man,far,spec,signal,gear?.scalpHat,jacket);
   signal?.throwIfAborted?.()
  }
  if(pause124){await pause124();signal?.throwIfAborted()}
  tint=await applyColors({THREE:T,man,group,body,far,signal,edit705:!!avatar.edit705,texture},spec);
  if(pause124)await pause124();
  signal?.throwIfAborted?.()
 }catch(err){dispose();throw err}
 const restHead=bones.Head.scale.clone(),stand=standingPose(T,bones,body==='female');
 function sizeRig(){
  const factor=group.userData.headFit=clamp(Math.pow(shape.scale,-.42),.94,1.148);
  bones.Head.scale.copy(restHead).multiplyScalar(factor);
  // Reserve the extra crown height at the root so stature stays in inches.
  group.scale.setScalar(shape.scale*height/(height+.19*(factor-1)))
 }
 sizeRig();
 group.userData.dispose70=dispose;
 group.userData.avatar70=body;
 group.userData.stature716=spec.stature;
 const data=group.userData;
 const stride27={pace:0,last:0,lead:.02,walk:0,run:0};
 let phase=0,time=0,current='',previous=0,fade=0,outgoing=null;
 let spring140,cross=.14,leap='jump',arc=0,plant711;
 // Capture the actually displayed pose, including interrupted blends.
 const frozen=base.map(([b])=>[b,b.quaternion.clone()]),origin=V();
 const armRows=base.flatMap(([b],i)=>/^(Left|Right)(Arm|ForeArm|Hand)/.test(b.name)?[i]:[]);
 const armSet=new Set(armRows),route=base.map(()=>new T.Quaternion());
 let gesture708=false,petGap=null,previousPet=0;
 let posed709=false,surfTime709;
 let saber,saberAxis;
 let hands=0,shown=0,lastAge=0,change;
 let rise14=0,onSeat14=false,left14=0,leave14,hips14,emote,age=0,airborne=false,land=0,mode='idle',toss=-1,lastStep=0,still731=0,drop731=false,layer731=0;
 // The pose below everything that is solved on top of the clip: 1 crouch,
 // 2 uneven ground (and how far it raised each shoe), 4 hand and body
 // tasks. All of it runs again on every frame, so a blend that starts
 // from the finished pose would apply it twice.
 const uneven731=[0,0],bare731={hips:V(),q:base.map(()=>new T.Quaternion())};
 function keep731(layer,held){
  if(!layer731){
   // Arms holding something were saved before the grip was posed.
   for(let j=0;j<base.length;j++)if(!held||!armSet.has(j))bare731.q[j].copy(base[j][0].quaternion);
   bare731.hips.copy(bones.Hips.position)
  }
  layer731|=layer
 }
 function sample(action,p,w){
  if(w===1&&Object.hasOwn(emotes,action)){
   if(action==='sit'){
    if(!data.bench){
     sample('idle',0,1);
     seat132??=createSeat132(T,bones,body,arms,buildState(man),shorts?.layers?.[0]?.userData.item34?.cut);
     seat132(p,age,shoulders+shape.armOffset/(body==='male'?.032:.028));return
    }
   }else{
    const t=p*emotes[action];
    sample('idle',t/actions.idle.duration%1,1);
    (gestures132??=createGestures132(T,bones,body,base,arms))(action,t,p,shoulders+shape.armOffset/(body==='male'?.032:.028));
    return
   }
  }
  const a=actions[action],at=a.duration*clamp(p);
  for(const [out,read] of a.tracks){
   const x=read.evaluate(at);
   if(w===1)out.fromArray(x);
   else if(out.isQuaternion)out.slerp(q.fromArray(x),w);
   else out.lerp(v.fromArray(x),w)
  }
  if(action==='idle'&&w===1)stand()
 }
 const bridgeWater=waterBridge(group,bones);
 let medium='';
 function bridgeKey(flying){
  const mount=data.mount673,sea=mode==='swim'||mode==='paddle'||mode==='wade'&&data.tide14?.weight>.02;
  medium=data.tidalDoll?'':data.divePrep!=null?(data.divePrep<1.87?'staged':data.divePrep<5.37?'staged fit':'staged leap'):data.sail25?'staged '+data.sail25.mode:data.climbProgress?'climb':mount&&(mount.side===0||mount.side===3)?'tour':
   mode==='surfboard'||mode==='kayak'?mode:sea?'sea':flying&&(medium==='sea'||medium==='air')?'air':'';
  // The first solved frame after a splash is a change of its own.
  return medium==='sea'&&posed709?'afloat':medium
 }
 // Saddles share one way on and off. Every other activity keeps its own.
 const saddle=mountStep({group,bones});
 function saddleKind(){
  // Promenade cyclists enter the scene in motion, already on the saddle.
  if(data.cycle682?.alreadyRiding)return null;
  if(data.tidalDoll||data.mount673||data.climbProgress||data.bench||data.sail25||data.tech42?.kind==='tydal-sovereign')return null;
  if(data.cycle682)return data.cycle682.passenger?'bike2':'bike';
  if(mode==='atv')return data.ride518?.rear6812?'atv2':'atv';
  return mode==='ski'?'ski':mode==='idle'?'':null
 }
 function update(dt=0,distance=0,speed=dt>0?distance/dt:0,air,low=0){
  if(closed)return false;
  dt=clamp(dt||0,0,.2);
  saddle.before(saddleKind(),dt,data.cycle682?data.cycle682.speed||0:data.ride518?.speed||0);
  if(!saddle.walking())return tick(dt,distance,speed,air,low);
  // The last steps to the vehicle use the ordinary walk or run.
  const {cycle682,ride518}=data,stage=mode;
  mode='idle';delete data.cycle682;delete data.ride518;
  try{return tick(dt,saddle.pace*dt,saddle.pace)}
  finally{
   mode=stage;
   if(cycle682)data.cycle682=cycle682;
   if(ride518)data.ride518=ride518
  }
 }
 function tick(dt,distance,speed,air,low=0){
  const flight=air;
  time+=dt;
  const releaseFrame=toss>=0&&toss<1.6&&toss+dt>=1.6;
  if(toss>=0){toss+=dt;if(toss>=actions.throw.duration)toss=-1}
  // Leaving a seat early hands the displayed pose to whatever is next.
  if(onSeat14&&!data.bench&&!data.tidalDoll){
   leave14??=base.map(([b])=>[b,b.quaternion.clone()]);
   for(const [b,rot] of leave14)rot.copy(b.quaternion);
   (hips14??=V()).copy(bones.Hips.position);left14=.24
  }
  onSeat14=!!data.bench?.v14;
  stage14.watch(data,mode);
  const stamp=Number.isFinite(surfTime709)?surfTime709:time,travel=speed;
  const rigTask=needsPose(data,mode,low,emote);
  // Down on the boards or mid-swing, the stride solvers must let go.
  const task=handTask(data,mode,emote,rigTask,!!data.pet70||toss>=0),again=emote===shown&&age<lastAge-.03;
  if(task!==hands||again&&task>0){
   if(task<0||hands<0)change?.clear();
   // Being hit snaps on by itself. A swing starts fast, the rest is eased.
   else if(!(task&4096&~hands)||hands&~4096)(change??=handoff(bones)).begin(task&6144&~hands?.1:(task&15)&&(hands&15)?.18:.27,!!((task|hands)&7168)||saberAxis!=null||data.tech42?.kind==='pulse-saber');
   hands=task
  }
  shown=emote;lastAge=age;
  const onBoard=mode==='surfboard'&&((data.lessonTransfer||data.ride518)?.hand61||0)<.96;
  const riding=onBoard||mode==='atv'||mode==='ski'||mode==='rescue'||mode==='kayak'||
   mode==='paddle'||mode==='swim'||data.mount673||data.cycle682||data.climbProgress||data.bench;
  if(riding){speed=distance=0;air=null}
  else if(mode==='wade'&&data.tide14?.weight){
   const contact=1-data.tide14.weight;
   speed*=contact;distance*=contact
  }
  // A player who has come to rest in a touchdown can set off before the
  // recovery is over. Leave from the displayed stance like any other
  // start, instead of cutting into the middle of a landing stride.
  if(land>0&&!airborne&&!air?.flying&&!riding&&distance>.00001&&still731>.045){
   land=0;current='jump';previous=.99;plant711?.clear();stride27.pace=0
  }
  still731=distance<.00001?still731+dt:0;
  // Once the sea carries the hips there is no floor to plant a shoe on.
  // The ground solvers would level a prone swimmer as the stride ends.
  const afloat=mode==='swim'||mode==='paddle'||onBoard||mode==='kayak'||mode==='wade'&&data.tide14?.weight>.01;
   // Get up off the ground the way we went down, not through a fade. The
  // settled part of the pose is short. Being thrown or mounting skips it.
  if(emote==='sit'||riding||rigTask||air?.flying||airborne)rise14=0;
  else if(current==='sit'&&!rise14)rise14=previous;
  if(rise14&&dt>0){
   const at=rise14*actions.sit.duration;
   rise14=Math.max(0,at-dt*(Object.hasOwn(emotes,emote)?3.0:at>2.45?4.2:2.35))/actions.sit.duration;
   if(rise14*actions.sit.duration<.03)rise14=0
  }
  if(rise14)speed=distance=0;
  const ordinary=!rise14&&!(left14>0)&&!riding&&!rigTask&&!air?.flying&&!airborne&&air?.tidalFlare==null&&
   !land&&toss<0&&!data.pet70&&!emote&&mode==='idle';
  // Walking, running and standing are one continuous blend. The legs keep
  // cycling as the body picks up or sheds speed, so any key can be pressed
  // or released at any moment without holding a foot in mid air.
  if(!land&&!airborne)plant711?.clear();
  const still27=distance<=.001*dt,ease27=stride27;
  if(riding)ease27.pace=0;
  else if(airborne||air?.flying||land>0)ease27.pace=speed;
  else{
   const want=still27?0:speed;
   ease27.pace+=(want-ease27.pace)*(1-Math.exp(-dt*(want>ease27.pace?17:13)));
   if(!want&&ease27.pace<.35)ease27.pace=Math.max(0,ease27.pace-dt*2.2)
  }
  const pace27=ease27.pace,moving=riding?false:airborne||air?.flying||land>0?speed>.14:!still27||ease27.walk>.002&&current!=='idle';
  const run=pace27>(current==='run'?2.8:3.3);
  let action=moving?(run?'run':'walk'):'idle',p;
  const wasFlying=airborne;
  // A drop of a few centimetres, or the gap between two stools, is only a
  // step down. Leave the stride running instead of absorbing a landing.
  if(wasFlying&&!air?.flying)land=drop731&&(air?.age??1)<.16?0:.30;
  airborne=!!air?.flying;
  if(airborne){
   if(!wasFlying||air.prep704>0&&land>0){
    leap=air.ready704>0?(air.ready704<.112?'jumpRun':air.ready704<.14?'jumpWalk':'jump'):
      run?'jumpRun':moving?'jumpWalk':'jump';arc=0;land=0;
    drop731=Number.isFinite(air.v)&&air.v<=0;if(drop731)arc=.5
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
    // On the way down, spread the rest of the reach over the time that is
    // left. A bench passing underneath or a low ceiling changes that time
    // in one frame and must not skip part of the pose. Stepping off a
    // ledge has no push-off, so it joins this same descent at the apex.
    if(drop731||Number.isFinite(air.v)&&air.ready704>0)
     arc=vy>0?Math.max(arc,clamp(.5*age/Math.max(.001,age+vy/13.4))):
      Math.min(1,arc+(1-arc)*dt/Math.max(.001,left+dt));
    else arc=Math.max(arc,clamp(clock));
    p=(.2+1.10*arc)/1.60
   }
  }else if(land>0){
   action=leap;
   land=Math.max(0,land-dt);if(land<1e-8)land=0;
   p=1-land/1.60;
   if(!land)phase=run?.56:.5
  }else if(toss>=0){action='throw';p=(releaseFrame?1.6:toss)/actions.throw.duration}
  else if(data.pet70&&actions.pet){action='pet';p=clamp(data.pet70.age/2.1)}
  else if(rise14){action='sit';p=rise14}
  else if(!data.bench&&typeof emote==='string'&&Object.hasOwn(emotes,emote)&&actions[emote]){
   action=emote;
   // Re-selecting Sit or receiving a duplicate packet must never play
   // the descent from standing when the hips are already on the ground.
   p=emote==='sit'?Math.max(current==='sit'?previous:0,clamp(age/actions.sit.duration)):clamp(age/emotes[emote])
  }
  // Short steps at light stick pressure. The idle blend shortens the
  // stride as well as the swing, so apply it to both on this same tick.
  const toward27=(was,to)=>riding||airborne||land>0?to:was+clamp(to-was,-dt/.17,dt/.13);
  const t132=clamp(pace27/1.4);
  const walk27=ease27.walk=toward27(ease27.walk,t132*(2-t132));
  const run27=ease27.run=toward27(ease27.run,T.MathUtils.smoothstep(pace27,2.1,4.3));
  if(p==null){
   if(action==='idle')p=(time/actions.idle.duration)%1;
   else {
    // Set off with the feet passing each other, close to how they stood.
    if(current==='idle'&&ease27.last<.12)phase=ease27.lead=ease27.lead===.52?.02:.52;
    const walkStride=paceSpeed.walk*actions.walk.duration,runStride=paceSpeed.run*actions.run.duration;
    const along=still27?pace27*dt*.62:clamp(distance,0,.42);
    // Use the length of the displayed step, not a whole walking cycle
    // for a shuffle. Bound cadence while accelerating out of a standstill.
    const reach132=walkStride*Math.max(still27?.4:.01,walk27);
    const stride132=(reach132+(runStride-reach132)*run27)*shape.scale;
    phase=(phase+Math.min(2.1*dt,along/stride132))%1;
    p=phase
   }
  }
  ease27.last=pace27;
  const stance27=k=>k==='idle'||k==='walk'||k==='run';
  if(stance27(action)&&stance27(current))current=action;
  // The same wave or cheer can be asked for again before it has finished.
  if(action!==current||airborne&&!wasFlying||again&&action===emote&&emote!=='sit'){
   // The baked recovery ends exactly on the incoming stride. A second
   // grounded crossfade here would pull a suspended running foot down.
   const joined=previous===1&&((current==='jumpWalk'&&action==='walk')||(current==='jumpRun'&&action==='run')||
    current.startsWith('jump')&&air?.tidalFlare==null&&plant711?.arrival721===action&&(action==='walk'||action==='run'));
   outgoing=current&&!joined?{key:current==='jumpRun'&&previous===1?'run':current,p:current==='jumpRun'&&previous===1?.56:previous}:null;
   // The jump can start on either support leg. Carry the displayed pose
   // through push-off and into the first part of flight before committing
   // to the landing lead. The physics clock remains authoritative.
   const takeoff=action==='jumpRun'?.20:action==='jumpWalk'?.17:.123;
   cross=airborne?(air.prep704>0?takeoff:Math.max(.125,takeoff)):current.startsWith('jump')?.095:action==='idle'?.205:.155;
   // Break into a run straight out of a dance: the walk was never fully
   // on screen, so carry on from the pose that is.
   const midway=gesture708&&fade>.02;gesture708=midway;
   // Leaving an emote travels further than a change of step.
   if(current==='sit'||current==='pet'){cross=Math.max(cross,airborne?.24:.36);gesture708=true}
   else if(current==='throw'||Object.hasOwn(emotes,current)||Object.hasOwn(emotes,action)||action==='pet'){cross=Math.max(cross,airborne?.2:.27);gesture708=true}
   if(midway)cross=Math.max(cross,.2);
   if(current.startsWith('jump')&&!airborne)cross=.17;
   if(current==='sit'&&!airborne)cross=.3;
   if(outgoing){
    const under=layer731&1&&low>0||layer731&2&&data.tide14?.sole707||
     layer731&4&&task>=0&&(rigTask||data.tech42||change?.active);
    // In the water and on rides, the activity solver adds its own bend to
    // this blend. Fade from the clip under the last solved pose.
    if(!under&&posed709&&rigTask&&actions[outgoing.key]){
     for(const [b,pos,rot] of base){b.position.copy(pos);b.quaternion.copy(rot)}
     sample(outgoing.key,outgoing.p,1)
    }
    for(let j=0;j<frozen.length;j++){frozen[j][1].copy(under?bare731.q[j]:frozen[j][0].quaternion);route[j].copy(frozen[j][1])}
    origin.copy(under?bare731.hips:bones.Hips.position)
   }
   fade=outgoing?cross:0;current=action
  }
  // Springing up off the floor has no planted feet to hold on to.
  const feet711=!(airborne&&fade>0&&(outgoing?.key==='sit'||outgoing?.key==='pet'))&&action.startsWith('jump')&&!riding&&!data.tidalDoll&&air?.tidalFlare==null&&
   (plant711??=jumpPlant(T,group,bones,sample,paceSpeed,actions,measure711,uneven731)).guide(action,p,phase,time,dt,distance,speed,air,!wasFlying&&airborne,wasFlying&&!airborne);
  if(feet711&&p===1&&feet711.phase!=null)phase=feet711.phase;
  layer731=uneven731[0]=uneven731[1]=0;
  previous=p;
  for(const [b,pos,rot] of base){b.position.copy(pos);b.quaternion.copy(rot)}
  fade=Math.max(0,fade-dt);
  const mix=fade?T.MathUtils.smoothstep(1-fade/cross,0,1):1;
  const blend27=stance27(action);
  if(blend27){
   if(walk27<1)sample('idle',time/actions.idle.duration%1,1);
   if(walk27>0&&run27<1)sample('walk',phase,walk27);
   // The run lands a little later in its clip than the walk does.
   if(run27>0)sample('run',(phase+.037)%1,run27<1?run27:1)
  }else
  sample(action,p,1);
  // If steering changed the destination gait, its foot solver already
  // tracks the new stride. Ease the torso into the same phase during
  // recovery only. The original launch and airborne pose stay intact.
  if(!airborne&&action.startsWith('jump')&&feet711&&plant711.arrival721==='idle'&&distance>.00001)
   sample('idle',time/actions.idle.duration%1,T.MathUtils.smoothstep(p,1.3/1.6,1));
  if(!airborne&&feet711?.phase!=null&&action.startsWith('jump')){
   const gait=plant711.arrival721;
   if((gait==='run'&&action!=='jumpRun')||(gait==='walk'&&action!=='jumpWalk'))
    sample(gait,feet711.phase,T.MathUtils.smoothstep(p,1.3/1.6,1))
  }
  if(mix<1){
   // Stay on one side of the turn while the new clip moves underneath.
   // The shorter way round can change mid-blend and whip an arm over.
   for(let i=0;i<frozen.length;i++){
    const [b,rot]=frozen[i],to=b.quaternion,was=route[i];
    if(to.dot(was)<0)to.set(-to.x,-to.y,-to.z,-to.w);
    was.copy(to);
    const d=clamp(to.dot(rot),-1,1);
    if(d>-.02||d<-.995){to.slerp(rot,1-mix);continue}
    const angle=Math.acos(d),part=Math.sin(angle),x=Math.sin(mix*angle)/part,y=Math.sin((1-mix)*angle)/part;
    to.set(to.x*x+rot.x*y,to.y*x+rot.y*y,to.z*x+rot.z*y,to.w*x+rot.w*y)
   }
   bones.Hips.position.lerp(origin,1-mix)
  }
  poseBuild(T,bones,arms,shoulders+shape.armOffset/(body==='male'?.032:.028),action==='clap'?'gesture':action,p,blend27&&action==='walk'?1-walk27:0);
  if(action==='jump'&&!drop731&&!riding&&air?.tidalFlare==null)
   (spring140??=jumpSwing140(T,bones,group))(p*1.60);
  const step={time,dt,speed,action,progress:p,shoulders,hair,items,tech:data.tech42};
  const tide=data.tide14;
  if(tide||ground707){
   group.position.y=Number.isFinite(tide?.ground)?tide.ground:0;
   ground707=!!tide
  }
  if(!rig709&&rigTask)rig709=activityRig(group,bones,body,base);
  const active=rig709?.prepare(dt,mode,stamp,travel,time,low,emote,age);
  const solving=active&&action!=='pet'&&action!=='throw';
  const held=task>=0&&!solving&&data.tech42;
  if(held)for(const i of armRows)bare731.q[i].copy(base[i][0].quaternion);
  if(!solving)gear?.pose?.(step);
  group.updateWorldMatrix(true,true);
  // A very short stride still has a distinct swing. Preserve the captured
  // ankle pitch and leg lengths while giving the passing foot clearance.
  // Solve before levelling the soles and before stair or slope adjustment.
  if(blend27&&walk27>0&&walk27<1&&!run27&&!airborne&&!afloat&&!riding){
   const q=(phase+.18)%1,arc=Math.sin(Math.PI*clamp((q%.5)/.45));
   const lift=.036*Math.min(1,walk27/.12)*(1-walk27)**2*arc*arc*mix*group.scale.y;
   if(lift>.001)(flex??=flex707())(bones,q<.5?'Left':'Right',lift)
  }
  // A tick may consume the exact last fraction of the crouch with zero
  // flight time. Keep the planted sole level until actual takeoff.
  const planted710=!airborne||air.prep704>0||(air.ready704>0&&air.age<1e-5&&air.lift<1e-5);
  if(mix<1&&planted710&&!feet711&&!afloat){
   const startY=bones.Hips.position.y;
   const transition=Object.hasOwn(emotes,action)||Object.hasOwn(emotes,outgoing?.key);
   if(transition&&blend27)levelGait(group,man,bones.Hips,phase,(phase+.037)%1,walk27*mix,run27*mix);
   else levelTransition(group,man,bones.Hips,outgoing,action,p,mix);
   if(transition&&mix>.62&&(!blend27||!(walk27>0&&walk27<1||run27>0&&run27<1))){
    bones.Hips.position.y+=(startY-bones.Hips.position.y)*T.MathUtils.smoothstep(mix,.62,1);
    bones.Hips.updateWorldMatrix(false,true)
   }
  }else if(blend27&&!airborne&&!afloat&&(walk27>0&&walk27<1||run27>0&&run27<1))
   levelGait(group,man,bones.Hips,phase,(phase+.037)%1,walk27,run27);
  if(feet711){
   feet711.apply(flex??=flex707());
   if(planted710){
    const feet=(stairProbe707??=groundProbe707(man,soleGeometry707,true))(runway711,group.matrixWorld.elements[13]);
    flex(bones,'Left',feet.leftLift+feet711.clearLeft);
    flex(bones,'Right',feet.rightLift+feet711.clearRight)
   }
  }
  if(!riding&&!data.tidalDoll&&air?.tidalFlare==null&&tide?.sole707&&(action==='idle'||action==='walk'||action==='run'||action.startsWith('jump'))){
   const contact=1-T.MathUtils.smoothstep(air?.lift||0,.005,.32);
   if(tide.stairs707)feet14??=stairFeet14(bones);
   if(!contact||!tide.stairs707)feet14?.reset();
   if(contact>0){
    probe707??=groundProbe707(man,soleGeometry707);
    if(tide.stairs707||tide.room707||tide.marker707)stairProbe707??=groundProbe707(man,soleGeometry707,true);
    const support=((tide.stairs707||tide.room707||tide.marker707)?stairProbe707:probe707)(tide,group.matrixWorld.elements[13],tide.stairs707?feet14.ahead(dt):undefined);
    if(tide.stairs707)feet14.settle(support,tide.base707,dt,speed);
    const ledge=tide.stairs707||tide.room707;
    const roll=action==='idle'||ledge||tide.dune707;
    const low=roll?Math.min(support.left,support.right):support.level;
    const stride=T.MathUtils.smoothstep(speed,.12,4);
    const grade=tide.ground-1/128-(.22+.31*stride)*tide.grade707;
    const root=tide.stairs707&&!tide.room707?low+(Math.min(low,-tide.dip14)-low)*tide.tread14:
     roll?Math.min(low,ledge?-.095:tide.dune707?grade:low):low;
    const change=clamp(root-group.position.y,-.49,.49)*contact;
    if(Math.abs(change)>.0003){
     group.position.y+=change;group.updateWorldMatrix(false,true)
    }
    if(roll){
     flex??=flex707();
     let left=support.left-root,right=support.right-root;
     if(tide.stairs707&&!tide.room707){left=feet14.raise(left,support.leftNear);right=feet14.raise(right,support.rightNear)}
     left=Math.min(.62,left)*contact;right=Math.min(.62,right)*contact;
     if(left>.004||right>.004){keep731(2,held);uneven731[0]=Math.max(0,left);uneven731[1]=Math.max(0,right)}
     flex(bones,'Left',left);
     flex(bones,'Right',right);
     // The raised shoe can straddle a stair nose. Check the skinned toe
     // again after the knee bend without pinning a lifted stride.
     if(tide.room707&&contact===1){
      const target=support.flat;
      const solved=stairProbe707(tide,group.matrixWorld.elements[13]);
      let error=solved.lift+target-group.position.y;
      // A toe may cross the edge of the next tread as the knee bends.
      // Lift just that shoe before adjusting the whole body a second time.
      if(error>.067){
       const used=group.position.y+.04-target;
       flex(bones,'Left',Math.min(.18,solved.leftLift-used));
       flex(bones,'Right',Math.min(.18,solved.rightLift-used));
       const corrected=stairProbe707(tide,group.matrixWorld.elements[13]);
       error=corrected.lift+target-group.position.y
      }
      if(Number.isFinite(error)&&Math.abs(error)>.001){
       group.position.y+=clamp(error,-.067,.067);group.updateWorldMatrix(false,true)
      }
     }
    }
   }
  }
  if(tide?.rise14&&!riding&&!data.tidalDoll){group.position.y+=tide.rise14;group.updateWorldMatrix(false,true)}
  if(action==='pet'&&data.pet70){
   // The take kneels at arm's length. Settle that far from the head while
   // the legs are stepping down, and step back out on the way up. The
   // collision capsule and what the network sends stay where they are.
   group.worldToLocal(probe.copy(data.pet70.target));
   const step=data.pet70.age,far=clamp(Math.hypot(probe.x,probe.z)+group.position.z/group.scale.z-.63,-.18,.42);
   petGap=p<=previousPet||petGap==null?far:petGap+(far-petGap)*(1-Math.exp(-dt*8));previousPet=p;
   group.position.z=petGap*group.scale.z*T.MathUtils.smoothstep(step,.06,.62)*(1-T.MathUtils.smoothstep(step,1.5,2.06));
   group.updateWorldMatrix(false,true);
   followPet(group,bones,group.worldToLocal(probe.copy(data.pet70.target)),p)
  }
  if(solving&&low>0)keep731(1,held);
  if(task>=0&&(solving||held||change?.active))keep731(4,held);
  if(action!=='pet'&&petGap!=null){
   // Cut short: let the step out finish with the blend.
   group.position.z*=Math.exp(-dt*11);
   if(Math.abs(group.position.z)<.002){group.position.z=0;petGap=null}
   group.updateWorldMatrix(false,true)
  }
  posed709=!!solving&&rig709.apply(dt,moving||airborne,low,stamp,travel);
  // Solve against the completed stride, including stair corrections and crouch.
  saberAxis=null;
  if(task>=0&&data.tech42?.kind==='pulse-saber'&&!riding&&action!=='pet'&&action!=='throw'&&action!=='wave'){
   const planted=blend27&&!airborne&&!tide?.stairs707?(1-walk27)*(1-low):0;
   saberAxis=(saber??=saberPose(group,bones,handSocket,base))(data.tech42.swing||0,planted);
   if(posed709)rig709.refresh()
  }
  // Rolling up off the ground after a punch tips each shoe onto its edge.
  // Raise that ankle by whatever part of the sole would go underground.
  if(posed709&&data.recoil669&&!airborne){
   group.updateWorldMatrix(false,true);
   const feet=(stairProbe707??=groundProbe707(man,soleGeometry707,true))(runway711,group.matrixWorld.elements[13]);
   flex??=flex707();flex(bones,'Left',feet.leftLift);flex(bones,'Right',feet.rightLift)
  }
  if(left14>0){
   left14=onSeat14||riding?0:left14-dt;
   if(left14>0){
    const w=T.MathUtils.smoothstep(left14/.24,0,1);
    for(const [b,rot] of leave14)b.quaternion.slerp(rot,w);
    bones.Hips.position.lerp(hips14,w);group.updateWorldMatrix(false,true)
   }
  }
  if(change?.active){
   // An immediately triggered cut finishes the draw before contact.
   change.apply(saberAxis&&data.tech42.swing>0?3.5*dt:dt,group);
   if(posed709)rig709.refresh()
  }
  bridgeWater(bridgeKey(!!flight?.flying),dt,data.ride518);
  if(!riding&&!data.tidalDoll&&air?.tidalFlare!=null){
   (pad709??=tiltedPad(T,group,man,soleGeometry707,bones,flex??=flex707()))(air,dt);
   ground707=true
  }else if(pad709)pad709.reset();
  if(stage14.apply(dt)&&posed709)rig709.refresh?.();
  saddle.apply(dt,speed);
  if(gear)gear.update(step);
  pair?.update();
  shorts?.update?.(step);
  jacket?.update?.(step);
  if(award737){
   try{
    cloth737??=fitCape737({man,group,body,name:award737,far,pack:pack737&&gear.sockets.pack.cargo,cut:pack737?.cut,dye:avatar.vaultDyes21?.P133});
    const hidden=data.diveKit||mode==='atv'||mode==='ski'||mode==='rescue'||mode==='kayak'||onBoard;
    cloth737.update(step,air,low,hidden)
   }catch(error){
    setMastery(null);console.warn('[Boardwalk] Award garment unavailable',error)
   }
  }
  if(face132||action!=='sit'&&Object.hasOwn(emotes,action))(face132??=expression132(man,body)).update(action,p,dt);
  const foot=phase<.5?0:1,contact=moving&&!still27&&foot!==lastStep;lastStep=foot;
  return contact
 }
 function gripAxis23(side,out,axis){
  if(posed709)return rig709.gestures.gripAxis23(side,out,axis);
  const hand=bones[side+'Hand'];
  if(axis)axis.set(0,0,1).transformDirection(hand.matrixWorld);
  if(gear?.hand25)return gear.hand25(side,out);
  return out.copy(palm).applyMatrix4(hand.matrixWorld)
 }
 function toyGrip20(out,sku,axis){
  if(posed709&&data.fetch17)return rig709.gestures.toyGrip20(out,sku,axis);
  if(axis)axis.set(0,1,0);
  return out.copy(palm).applyMatrix4(bones.RightHand.matrixWorld)
 }
 function mount(name){
  const b=bones[{Spine2:'Spine',Spine1:'Spine01',Neck:'neck'}[name]||name]||bones.Spine;
  rigidSocket(seat.copy(group.matrixWorld).invert().multiply(b.matrixWorld),b===bones.Head?data.headFit:1);
  if(name==='Head'||name==='Hips'||name==='Spine2'||name==='LeftFoot'||name==='RightFoot')
   seat.multiply(sockets709.get(b)||socket709(name,b));
  return seat.toArray()
 }
 setMastery(avatar.wear?.back);
 // One template can sample independent crowd poses without cross-fading
 // a seat or gesture from the person who used this slot on the last draw.
 const request123={role:'day',age:0,motion:null};
 function crowdPose123(g,t){
  // Sample from bind space like update(). Arm socket offsets are additive.
  // They must never accumulate between guests or across idle cycles.
  for(const [bone,pos,rot] of base){bone.position.copy(pos);bone.quaternion.copy(rot)}
  const m=g.motion,walk=clamp(m.walk||0),run=clamp(m.run669||0);
  const when=t+g.id*.873,phase=((m.phase||0)/6.28318530718+10001.25)%1;
  const party=m.celebrate>=0&&!m.nudge25&&g.celebrate658?.kind;
  const air=m.chaseAir671,swim=m.swim667&&!m.nudge25?.punch;
  let action='idle',p=when/actions.idle.duration%1;
  if(party&&actions[party]){
   action=party;p=m.celebrate/actions[party].duration%1
  }else if(air&&actions.jump){action='jump';p=clamp(air.airAge/actions.jump.duration)}
  sample(action,p,1);
  if(action==='idle'&&walk){
   if(run<1)sample('walk',phase,walk);
   if(run)sample('run',(phase+.037)%1,run);
   action=run>.5?'run':'walk';p=phase
  }
  poseBuild(T,bones,arms,shoulders+shape.armOffset/(body==='male'?.032:.028),action==='clap'?'gesture':action,p);
  const stage=swim?'swim':'idle';
  request123.age=when;request123.motion=m;
  data.guestSwim667=!!swim;
  data.beachPose=!swim&&!party&&(m.seat||m.ready||m.crouch||m.jump||m.pull||m.browse||m.nudge25)?request123:null;
  group.position.set(0,0,0);group.rotation.set(0,0,0);
  if(data.beachPose||swim){
   rig709??=activityRig(group,bones,body,base);
   rig709.prepare(1/60,stage,when,swim?2.67:0,when,0,null,0);
   group.updateMatrixWorld(true);rig709.apply(1/60,!!walk,0,when,swim?2.67:0);
  }
  group.updateMatrixWorld(true);
  if(gear&&(pack737||items.length>3))gear.update({time:when,dt:1/60,speed:g.speed||0,action,progress:p,shoulders,hair,items});
  const sole140=pair?.update();
  // Crowd poses bypass the walker floor solver. Use the actual sneaker
  // minimum, or the original outsole if the replacement is unavailable.
  // Release the constraint above the sand during a jump.
  if(m.court140){
   const lift=Number.isFinite(sole140)?-sole140*group.scale.y:measure711().lift;
   m.sole140=lift*(1-T.MathUtils.smoothstep(m.jump,0,.10))
  }
 }
 const actor={group,bones,man,dispose,setMastery,crowdPose123,mask123:tint?.mask123,get height(){return height*shape.scale},get clearance(){return height*shape.scale+.095*group.scale.x*data.headFit},voice153:['male','female'].includes(avatar.voice22)?avatar.voice22:body,update,far70:far,
  // The putting double has a stationary lower body. Fit both soles to
  // its level local plane before the golfer tilts that plane onto the lie.
  plantPutt151(){
   if(closed)return;
   const feet=(stairProbe707??=groundProbe707(man,soleGeometry707,true))(runway711,group.matrixWorld.elements[13]);
   const drop=Math.max(feet.leftNear,feet.rightNear);
   if(!Number.isFinite(drop))return;
   flex??=flex707();
   flex(bones,'Left',drop-feet.leftNear);
   flex(bones,'Right',drop-feet.rightNear);
   const sole=pair?.update();
   group.position.y=Number.isFinite(sole)?-sole*group.scale.y:-drop;
   group.updateWorldMatrix(true,true)
  },
  // Re-use the stair contact probes when a heel or toe
  // reaches a raised kerb. Each knee absorbs only its own step.
  supportPutt151(surface){
   if(closed)return;
   if(surface){
    const y=group.matrixWorld.elements[13];
    const feet=stairProbe707(surface,y);
    flex(bones,'Left',Math.min(feet.leftLift-y,.18));
    flex(bones,'Right',Math.min(feet.rightLift-y,.18));
   }
   pair?.update()
  },
  // A putt drives the bones directly. Refit the moving sockets and
  // garments without stepping the idle clip over the hands or stance.
  dressPutt151(progress){
   if(closed)return;
   const step={time,dt:0,speed:0,action:'idle',progress,shoulders,hair,items,tech:data.tech42};
   gear?.update(step);
   shorts?.update?.(step);
   jacket?.update?.(step);
   cloth737?.update(step,null,0,!!data.diveKit)
  },
  setBody(next,drag=false){
   face132?.reset();
   if(!shape.set(next,drag))return false;
   sockets709.clear();tint?.set(next);underhair?.set(next);gear?.tintCut(next);pinna?.set(next);shorts?.setSkin(next);jacket?.setSkin?.(next);pair?.setSkin?.(next);
   shoulders=clamp(Number(next.shoulders)||0,-100,100)/100;
   group.userData.stature716=next.stature;
   sizeRig();update(0,0);
   return true
  },
  setShoulders(n){shoulders=clamp(n,-100,100)/100;update(0,0)},
  act(kind,t){emote=kind;age=Number(t)||0},surf(kind,t){mode=kind||'idle';surfTime709=t},
  state702:()=>({phase,time,current,previous,emote,age,airborne,land,mode,toss,lastStep,leap,arc,hands,shown,lastAge,
   gait132:{...stride27},strideBones132:current==='walk'||current==='run'?bones:null,
   blend132:fade>0&&(Object.hasOwn(emotes,current)||Object.hasOwn(emotes,outgoing?.key))?{body,fade,cross,origin,outgoing,frozen,route}:null,
   shownBones:fade>0||change?.active||petGap?bones:null}),
  resume702(s){
   if(!s)return;
   ({phase,time,current,previous,emote,age,airborne,land,mode,toss,lastStep,leap,arc}=s);
   if(actions[current]){
    Object.assign(stride27,s.gait132);
    if(current==='idle'||Object.hasOwn(emotes,current)||s.strideBones132){
     fade=0;change?.clear();
     for(const [b,pos,rot] of base){b.position.copy(pos);b.quaternion.copy(rot)}
    }
    sample(current,previous,1);
    poseBuild(T,bones,arms,shoulders+shape.armOffset/(body==='male'?.032:.028),current==='clap'?'gesture':current,previous);
    hands=s.hands||0;shown=s.shown;lastAge=s.lastAge||0;
    if(s.strideBones132&&!s.shownBones){
     // Preserve the short-step swing when a far walker comes into focus.
     for(const [b] of base){
      const from=s.strideBones132[b.name];if(from)b.quaternion.copy(from.quaternion)
     }
     bones.Hips.position.copy(s.strideBones132.Hips.position)
    }
    if(s.shownBones){
     // Swapping to the lighter model halfway into a wave or a step: begin
     // on the pose that was on screen, not on the finished one.
     for(const name in bones){const b=s.shownBones[name];if(b)bones[name].quaternion.copy(b.quaternion)}
     bones.Hips.position.copy(s.shownBones.Hips.position);
     const k=s.blend132;
     if(k?.body===body&&k.frozen.length===frozen.length){
      // LOD swaps mid-gesture carry the original blend path. Holding
      // a second copy of the same reach would make the hand hesitate.
      fade=k.fade;cross=k.cross;origin.copy(k.origin);outgoing=k.outgoing;gesture708=true;
      for(let i=0;i<frozen.length;i++){frozen[i][1].copy(k.frozen[i][1]);route[i].copy(k.route[i])}
      change?.clear()
     }else (change??=handoff(bones)).begin(.2,true)
    }
    group.updateWorldMatrix(true,true)
   }
  },
  startThrow70(at=0){toss=at},get throwing70(){return toss>=0},
  mounting:saddle,
  // How far the body still is from standing, 0 to 1.
  get rising14(){return rise14&&clamp((rise14*actions.sit.duration-.42)/1.6)},
  crown:out=>out.set(0,height-1.61+(body==='female'?.1:0),0).applyMatrix4(bones.Head.matrixWorld),
  mount,grip:(out,radius)=>posed709?rig709.gestures.grip(out,radius):gripAxis23('Right',out),toyGrip20,gripAxis23,techGrip42:(out,axis)=>gripAxis23('Right',out,axis),
  get saberAxis(){return saberAxis},
  hand25:(side,out,wrist)=>saberAxis&&!wrist&&gear?gear.hand25(side,out):posed709?rig709.gestures.hand25(side,out,wrist):wrist?out.setFromMatrixPosition(bones[side+'Hand'].matrixWorld):gripAxis23(side,out),
  strap42:side=>gear?.strap42?.(side)||null,syncStraps42:()=>gear?.syncStraps42?.(),
  get action70(){return current},get progress70(){return previous}
 };
 update(0,0);
 return actor
}

// Standing countermovement jump. Shoulder swing, elbow flexion and palm
// roll follow separate arcs. Times use the pose clock so a low ceiling,
// the last step onto a bench and a boosted takeoff retime together.
// seconds, upper/forearm pitch from down, lateral flare, palm roll
const swingKeys140=[
 [0,   0,12,17,11, 0],
 [.11,-28,-9,21,15, 4],
 [.21,-11,30,21,11, 0],
 [.45, 51,116,24, 5, 8],
 [.64, 59,112,32,13,22],
 [.94, 27,66,43,37,41],
 [1.21,-5,21,33,28,36],
 [1.38,-20,3,22,18,18],
 [1.6, 0,12,17,11,0]
];
function jumpSwing140(T,bones,group){
 const rot=()=>new T.Quaternion(),vec=()=>new T.Vector3();
 const root=rot(),base=rot(),up=rot(),lo=rot(),d=rot(),zero=rot();
 const axis=vec(),target=vec(),rad=Math.PI/180;
 const pairs=['Left','Right'].map((s,i)=>[i?-1:1,bones[s+'Arm'],bones[s+'ForeArm'],bones[s+'Hand']]);
 function point(q,tip,pitch,flare){
  const a=pitch*rad,b=flare*rad,c=Math.cos(b);
  target.set(Math.sin(b),-Math.cos(a)*c,Math.sin(a)*c).applyQuaternion(base);
  axis.copy(tip.position).normalize().applyQuaternion(q);
  q.premultiply(d.setFromUnitVectors(axis,target))
 }
 const k=swingKeys140;
 return time=>{
  const gain=T.MathUtils.smoothstep(time,0,.105)*(1-T.MathUtils.smoothstep(time,1.34,1.60));
  if(!gain)return;
  group.getWorldQuaternion(root);
  for(const [g,arm,fore,hand] of pairs){
   const t=time+g*.014*gain;
   let i=1;while(i<k.length-1&&k[i][0]<t)i++;
   const a=k[i-1],b=k[i],prev=k[Math.max(0,i-2)],next=k[Math.min(k.length-1,i+1)];
   const h=b[0]-a[0],u=(t-a[0])/h,v=1-u;
   const value=j=>a[j]*v*v*(1+2*u)+b[j]*u*u*(1+2*v)+h*u*v*(
    v*(b[j]-prev[j])/(b[0]-prev[0])-u*(next[j]-a[j])/(next[0]-a[0]));
   arm.parent.getWorldQuaternion(base).invert().multiply(root);
   up.copy(arm.quaternion);
   point(up,fore,value(1)+g*3,g*value(3));
   lo.multiplyQuaternions(up,fore.quaternion);
   point(lo,hand,value(2)+g*5,g*value(4));
   // Share the turn through the forearm. Do not swivel at the wrist.
   lo.multiply(d.setFromAxisAngle(axis.copy(hand.position).normalize(),g*value(5)*rad));
   arm.quaternion.slerp(up,gain);
   fore.quaternion.slerp(lo.premultiply(up.invert()),gain);
   hand.quaternion.slerp(zero,.49*gain)
  }
 }
}
