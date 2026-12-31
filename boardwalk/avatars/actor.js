import {earType733} from './ears733.js';
import {jumpPlant} from './jump-plant.js';
import {shortSteps} from './steps.js';
import {tiltedPad} from './doll.js';
import {activityRig,needsPose} from './activities.js';
import {applyColors} from './colors.js';
import {buildState,fitBody,poseBuild,drape708} from './builds.js';
import * as T from '../three.js?v=18a1fb25';
import {GLTFLoader} from '../gltf34.js';
import {entry as clothing728} from '../store-layout6817.js';
import {capeName737,fitCape737} from './cape737.js';
import {gearStock,shoe70,garmentSlot703,savedShorts728,savedHoodie734,savedSneakers} from './fits.js';
import {decodeMotion,levelTransition,followPet} from './pace.js';
import {emotes} from '../social.js?v=95408f1d';

const clamp=(x,min=0,max=1)=>Math.max(min,Math.min(max,x)),V=()=>new T.Vector3();
const runway711={ground:0,sole707:()=>0};
const models=new Map(),motion=new Map();
const failedFiles=new Set(),pendingParts=new Map();
const src=(body,name)=>new URL('./'+body+'/'+name+(name==='motion.bin'?'?a=7011':name.startsWith('tint')?'?a=705':'?a=70a'),import.meta.url).href;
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
 if(body==='female')drape708(skin.geometry);
 else skin.geometry.setAttribute('groomRest737',skin.geometry.attributes.position);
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
  out.leftLift=floor[0];out.rightLift=floor[1];
  out.flat=flat;out.lift=Math.max(floor[0],floor[1]);
  out.level=out.lift+flat;
  if(!Number.isFinite(out.level))out.level=s.ground;
  return out
 }
}
// Ease the folded knee past the jacket sleeve during the floor sit.
// Rotate about the hip-to-heel line so the ankle stays planted, then
// clear each arm in turn and settle the upper body on the free hands.
function sitContact728(bones,body){
 const hip=bones.RightUpLeg,knee=bones.RightLeg,ankle=bones.RightFoot;
 const right=V(),axis=V(),base=V(),forward=V(),up=V().set(0,1,0);
 const heel=new T.Quaternion(),q=heel.clone(),inv=q.clone(),turn=q.clone();
 const ease=T.MathUtils.smoothstep;
 const swivel=(bone,axis,angle)=>{
  if(!angle)return;
  bone.parent.getWorldQuaternion(q);
  inv.copy(q).invert().multiply(turn.setFromAxisAngle(axis,angle)).multiply(q);
  bone.quaternion.premultiply(inv);bone.updateWorldMatrix(false,true)
 };
 return (p,shoulders)=>{
  const t=ease(p,.535,.775);
  if(t){
   ankle.getWorldPosition(axis).sub(hip.getWorldPosition(base)).normalize();
   ankle.getWorldQuaternion(heel);
   swivel(hip,axis,t*(body==='male'?.36:.49));
   ankle.quaternion.copy(knee.getWorldQuaternion(q).invert()).multiply(heel);
   ankle.updateWorldMatrix(false,true)
  }
  bones.RightArm.getWorldPosition(right).sub(bones.LeftArm.getWorldPosition(base)).setY(0).normalize();
  const lean=ease(p,.70,.89),reach=ease(p,.74,.88);
  swivel(bones.Spine02,right,lean*.29);
  swivel(bones.neck,right,-lean*.22);
  swivel(bones.RightArm,right,-reach*.33);
  swivel(bones.RightForeArm,right,-reach*.16);
  swivel(bones.LeftHand,right,-ease(p,.675,.945)*1.023);
  swivel(bones.LeftForeArm,right,-ease(p,.46,.78)*.88);
  forward.crossVectors(up,right);
  if(body==='male'&&shoulders<0)swivel(bones.RightArm,forward,.19*Math.max(-.3,shoulders)*ease(p,.712,.815)*(1-ease(p,.87,.952)));
  swivel(bones.LeftArm,forward,.56*(body==='male'?ease(p,.17,.295):ease(p,.062,.255))*(1-ease(p,.562,.76)));
  if(body==='female'){
   swivel(bones.RightArm,forward,-.711*ease(p,.735,.839)*(1-ease(p,.897,.976)));
   swivel(bones.RightArm,right,-.31*ease(p,.805,.881)*(1-ease(p,.936,.993)))
  }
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
     p.point.y+=lift*Math.sin(t*Math.PI)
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
export async function createAvatar(avatar,signal){
 const spec=avatar.island70,body=spec.body==='female'?'female':'male',far=!!avatar.far70;
 const {group,bones,man,anim,release}=await acquire(body,far,signal);
 if(avatar.light70)man.castShadow=false;
 const savedBottom=avatar.welcome70||avatar.city17?.some(r=>['bottom','set'].includes(clothing728[r?.sku]?.slot))?null:savedShorts728(avatar);
 const savedTop=avatar.welcome70||avatar.city17?.some(r=>['top','set'].includes(clothing728[r?.sku]?.slot))?null:savedHoodie734(avatar);
 const garment=!avatar.welcome70&&(!!savedTop||!!savedBottom||(avatar.city17||[]).some(x=>garmentSlot703(x?.sku)));
 const shape=fitBody(man,body,spec,{mutable:!!avatar.edit705,garment});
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
   mount.scale(new T.Vector3(.94,1.13,1.14));
  }else if(name==='Spine2'){
   const fit=buildState(man),front=V().set(.132,1.307,.153),back=V().set(.107,1.309,-.161);
   fit?.map(front);fit?.map(back);
   mount.multiply(new T.Matrix4().makeTranslation(0,body==='female'?-.039:-.064,(front.z+back.z)*.5+.006));
   mount.scale(new T.Vector3(front.x/.132,.96,(front.z-back.z)/.314*(body==='female'?.932:.898)))
  }else if(name==='Head'){
   const f=body==='female';
   mount.multiply(new T.Matrix4().makeTranslation(0,f?-.009:-.021,f?.028:.014));
   mount.scale(new T.Vector3(f?1.12:1.03,f?1.04:1,1.04))
  }
  sockets709.set(b,mount);
  return mount
 }
 let underhair,gear,pair,shorts,jacket,tint,pinna,closed=false;
 const hair=Number.isInteger(spec.hair)&&spec.hair>0&&spec.hair<=14?spec.hair:0,items=avatar.city17||[];
 const pack737=items.map(gearStock).find(i=>i?.slot==='back');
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
 let rig709,pad709,seat728;
 const measure711=()=>(probe707??=groundProbe707(man,soleGeometry707))(runway711,group.matrixWorld.elements[13]);
 const steps710=shortSteps(T,group,bones);
 function dispose(){
  if(closed)return;closed=true;group.removeFromParent();
  cloth737?.dispose();rig709?.dispose();pinna?.dispose();tint?.dispose();underhair?.dispose();gear?.dispose();shape.undress();jacket?.dispose();shorts?.dispose();pair?.dispose();shape.dispose();man.skeleton.dispose();release()
 }
 try{
  if(!avatar.welcome70){
   const {createGear}=await part('gear',()=>import('./gear.js'));
   signal?.throwIfAborted?.();
   gear=createGear({THREE:T,group,bones,man,body,far,handSocket});
   const starter=items.some(r=>['shoes','set'].includes(clothing728[r?.sku]?.slot))?null:savedSneakers(avatar);
   if(starter||items.some(row=>shoe70(row?.sku))){
    const {fitFootwear}=await part('footwear',()=>import('./footwear.js'));
    signal?.throwIfAborted?.();
    let open;
    if(starter?.open){
     const {openLast}=await part('open-footwear',()=>import('./open-footwear.js'));
     open=await openLast(body,starter,far);signal?.throwIfAborted?.()
    }
    pair=fitFootwear({body,group,man,bones,far,open,spec},items,starter)
   }
   // City sends the effective colours of worn rows, including restored outfits.
   // Layer the supported pieces after footwear, and unwind the same stack on abort.
   let tailor;
   if(garment&&far){
    try{({tailor}=await part('far-clothes',()=>import('./far-clothes.js')))}
    catch(error){console.warn('[Boardwalk] Using original garment cut',error)}
    signal?.throwIfAborted?.()
   }
   const setRow=items.find(r=>garmentSlot703(r?.sku)==='set');
   const shortsRow=setRow||items.find(r=>garmentSlot703(r?.sku)==='bottom')||savedBottom;
   if(shortsRow){
    const {addShorts}=await part('boardshorts',()=>import('./boardshorts.js'));
    signal?.throwIfAborted?.();
    shorts=await addShorts({THREE:T,man,group,body,avatar,bones,far,tailor,signal,shod:!!pair},shortsRow);
    signal?.throwIfAborted?.();
    if(!shorts)throw Error('Unable to fit '+shortsRow.sku)
   }
   const jacketRow=setRow||items.find(r=>garmentSlot703(r?.sku)==='top')||savedTop;
   if(jacketRow){
    const {addJacket}=await part('jacket',()=>import('./jacket.js'));
    signal?.throwIfAborted?.();
    jacket=await addJacket({THREE:T,man,group,body,avatar,bones,far,tailor,signal},jacketRow);
    signal?.throwIfAborted?.();
    if(!jacket)throw Error('Unable to fit '+jacketRow.sku)
   }
   if(garment)shape.dress([man,...shorts?.layers||[],...jacket?.layers||[]],jacket?.shell);
   await gear.setLook({hair,items,wear:avatar.wear||{},shoulders,profile:avatar,signal});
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
  tint=await applyColors({THREE:T,man,group,body,far,signal,edit705:!!avatar.edit705,texture},spec);
  signal?.throwIfAborted?.()
 }catch(err){dispose();throw err}
 group.scale.setScalar(shape.scale);
 group.userData.dispose70=dispose;
 group.userData.avatar70=body;
 group.userData.stature716=spec.stature;
 const data=group.userData;
 const soles708=[bones.LeftFoot,bones.RightFoot].map(foot=>({foot,from:new T.Quaternion(),to:new T.Quaternion()}));
 let settle708=null,start708=null,bridge708=null,align708=false;
 let phase=0,time=0,current='',previous=0,fade=0,outgoing=null;
 let cross=.14,leap='jump',arc=0,plant711;
 // Capture the actually displayed pose, including interrupted blends.
 const frozen=base.map(([b])=>[b,b.quaternion.clone()]),origin=V();
 let posed709=false,surfTime709;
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
  const stamp=Number.isFinite(surfTime709)?surfTime709:time,travel=speed;
  const rigTask=needsPose(data,mode,low,emote);
  const onBoard=mode==='surfboard'&&((data.lessonTransfer||data.ride518)?.hand61||0)<.96;
  const riding=onBoard||mode==='atv'||mode==='ski'||mode==='rescue'||mode==='kayak'||
   mode==='paddle'||mode==='swim'||data.mount673||data.cycle682||data.climbProgress||data.bench;
  if(riding){speed=distance=0;air=null}
  else if(mode==='wade'&&data.tide14?.weight){
   const contact=1-data.tide14.weight;
   speed*=contact;distance*=contact
  }
  const ordinary=!riding&&!rigTask&&!air?.flying&&!airborne&&air?.tidalFlare==null&&
   !land&&toss<0&&!data.pet70&&!emote&&mode==='idle';
  const settling711=plant711?.closing&&!air?.flying&&ordinary&&distance<.00001;
  if(plant711?.closing&&!settling711&&!land)plant711.clear();
  // A feather-light landing is already in motion. Let the short-step
  // solver take the very next tick instead of inserting one idle frame.
  const soft721=ordinary&&current.startsWith('jump')&&previous===1&&distance>.00001&&speed<=.14;
  const tap=steps710(dt,distance,ordinary,soft721?'idle':current,paceSpeed.walk*actions.walk.duration,previous);
  // Input release ends ground travel before the velocity filter reaches
  // zero. Recover the last running step immediately, even in suspension.
  const stopped711=ordinary&&dt>0&&distance<.00001&&(current==='run'||(current==='idle'&&settle708));
  const moving=tap?!tap.done:!settling711&&!stopped711&&speed>.14,run=!tap&&speed>2.92;
  let action=moving?(run?'run':'walk'):'idle',p;
  const wasFlying=airborne;
  if(wasFlying&&!air?.flying)land=.30;
  airborne=!!air?.flying;
  if(airborne){
   if(!wasFlying||air.prep704>0&&land>0){
    leap=air.ready704>0?(air.ready704<.112?'jumpRun':air.ready704<.14?'jumpWalk':'jump'):
      run?'jumpRun':moving?'jumpWalk':'jump';arc=0;land=0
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
   land=Math.max(0,land-dt);if(land<1e-8)land=0;
   p=1-land/1.60;
   if(!land)phase=run?.56:.5
  }else if(toss>=0){action='throw';p=(releaseFrame?1.6:toss)/actions.throw.duration}
  else if(data.pet70&&actions.pet){action='pet';p=clamp(data.pet70.age/2.1)}
  else if(!data.bench&&typeof emote==='string'&&Object.hasOwn(emotes,emote)&&actions[emote]){
   action=emote;
   p=emote==='sit'?clamp(age/actions.sit.duration):clamp(age/emotes[emote])
  }
  if(tap&&!tap.done){p=phase=tap.p}
  if(p==null){
   if(action==='idle')p=(time/actions.idle.duration)%1;
   else {
    if(action==='walk'&&current==='idle')phase=.012;
    if(current==='walk'&&action==='run'||current==='run'&&action==='walk'){
     // Measured stance centres on each rig. Match the same supporting
     // leg and its travelled distance, then advance both clips together.
     // On deceleration,
     // start blending while the trailing foot still has time to swing.
     const sync=.88;
     const enter=action==='run',offset=enter?0:sync;
     const nearest=Math.round(2*(phase-offset))*.5;
     const q=phase-offset-nearest;
     const oldStride=paceSpeed[current]*actions[current].duration;
     const newStride=paceSpeed[action]*actions[action].duration;
     const lead=q*oldStride;
     if((enter&&start708&&phase<.32)||lead<(enter?-.22:-0.445)||lead>(enter?.030:0.08)||distance===0)action=current;
     else phase=(nearest+(enter?sync:0)+lead/newStride+2)%1
    }
    phase=(phase+clamp(distance||0,0,.42)/(paceSpeed[action]*actions[action].duration*shape.scale))%1;
    p=phase
   }
  }
  if(action!==current||airborne&&!wasFlying){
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
   settle708=!tap&&action==='idle'&&(current==='walk'||current==='run')&&distance<.008&&
    !data.tide14?.stairs707&&!data.tide14?.dune707&&!data.tide14?.room707?
    changeSteps708(group,bones,soleGeometry707,man):null;
   if(settle708)cross=current==='run'?.236:.268;
   bridge708=(current==='walk'&&action==='run'||current==='run'&&action==='walk')?{phase:previous,key:current}:null;
   if(bridge708)cross=action==='run'?0.127:0.16;
   start708=action==='walk'&&current==='idle'&&!data.tide14?.stairs707&&!data.tide14?.dune707&&!data.tide14?.room707?
    changeSteps708(group,bones,soleGeometry707,man,true):null;
   const stance=k=>k==='idle'||k==='walk'||k==='run';
   align708=!settle708&&!start708&&stance(action)&&stance(current);
   if(align708&&!bridge708)for(const s of soles708)s.foot.getWorldQuaternion(s.from);
   if(outgoing){
    for(const [b,rot] of frozen)rot.copy(b.quaternion);
    origin.copy(bones.Hips.position)
   }
   if(start708){
    sample('walk',.012,1);start708.destination(true)
   }
   if(tap?.done){outgoing=null;align708=false}
   fade=outgoing?cross:0;current=action
  }
  const feet711=(action.startsWith('jump')||settling711&&action==='idle')&&!riding&&!data.tidalDoll&&air?.tidalFlare==null&&
   (plant711??=jumpPlant(T,group,bones,sample,paceSpeed,actions,measure711)).guide(action,p,phase,time,dt,distance,speed,air,!wasFlying&&airborne,wasFlying&&!airborne);
  if(feet711&&p===1&&feet711.phase!=null)phase=feet711.phase;
  previous=p;
  for(const [b,pos,rot] of base){b.position.copy(pos);b.quaternion.copy(rot)}
  fade=Math.max(0,fade-dt);
  const mix=fade?T.MathUtils.smoothstep(1-fade/cross,0,1):1;
  if(bridge708&&mix<1){
   const old=bridge708.key;
   bridge708.phase=(bridge708.phase+clamp(distance||0,0,.42)/(paceSpeed[old]*actions[old].duration*shape.scale))%1;
   outgoing.p=bridge708.phase;
   sample(old,bridge708.phase,1);
   for(const s of soles708)s.foot.getWorldQuaternion(s.from);
   for(const [b,rot] of frozen)rot.copy(b.quaternion);
   origin.copy(bones.Hips.position)
  }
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
  if(align708&&mix<1)for(const s of soles708)s.foot.getWorldQuaternion(s.to);
  if(mix<1&&settle708)settle708.destination();
  if(start708){if(p>.441)start708=null;else start708.destination()}
  if(mix<1){
   for(const [b,rot] of frozen)b.quaternion.slerp(rot,1-mix);
   bones.Hips.position.lerp(origin,1-mix)
  }
  if(tap&&!tap.done){
   sample('idle',time/actions.idle.duration%1,1);
   sample('walk',tap.gait,tap.weight)
  }
  poseBuild(T,bones,arms,shoulders+shape.armOffset/(body==='male'?.032:.028),action,p,tap&&!tap.done?1-tap.weight:0);
  const step={time,dt,speed,action,progress:p,shoulders,hair,items,tech:data.tech42};
  const tide=data.tide14;
  if(tide||ground707){
   group.position.y=Number.isFinite(tide?.ground)?tide.ground:0;
   ground707=!!tide
  }
  if(!rig709&&rigTask)rig709=activityRig(group,bones,body,base);
  const active=rig709?.prepare(dt,mode,stamp,travel,time,low,emote,age);
  const solving=active&&action!=='pet'&&action!=='throw';
  if(!solving)gear?.pose?.(step);
  group.updateWorldMatrix(true,true);
  if(action==='sit'&&p>.062&&!solving&&!riding)(seat728??=sitContact728(bones,body))(p,shoulders);
  // Preserve the planted heading through a change of gait. Blending
  // each link independently can add a momentary twist at the shoe.
  if(align708&&mix<1)for(const {foot,from,to} of soles708){
   foot.quaternion.copy(foot.parent.getWorldQuaternion(q).invert()).multiply(from.slerp(to,mix));
   foot.updateWorldMatrix(false,true)
  }
  if(start708&&(!tap||tap.blend))start708.place(p,flex??=flex707(),(p-.012)*paceSpeed.walk*actions.walk.duration);
  if(mix<1&&settle708)settle708.place(1-fade/cross,flex??=flex707());
  // A tick may consume the exact last fraction of the crouch with zero
  // flight time. Keep the planted sole level until actual takeoff.
  const planted710=!airborne||air.prep704>0||(air.ready704>0&&air.age<1e-5&&air.lift<1e-5);
  if(mix<1&&planted710&&!feet711){
   const amount=settle708?T.MathUtils.smoothstep(1-fade/cross,0,.36)*.99999:mix;
   levelTransition(group,man,bones.Hips,outgoing,action,p,amount)
  }
  if(feet711){
   feet711.apply(flex??=flex707());
   if(planted710){
    const feet=(stairProbe707??=groundProbe707(man,soleGeometry707,true))(runway711,group.matrixWorld.elements[13]);
    flex(bones,'Left',feet.leftLift+feet711.clearLeft);
    flex(bones,'Right',feet.rightLift+feet711.clearRight)
   }
  }
  if(tap&&!tap.done){
   tap.place(flex??=flex707());
   // At a start, keep a few mm of toe clearance until the stride
   // takes the weight, even on a tall rig. At a stop the ankle rolls
   // level into a stop. Flex that leg, preserving the support shoe.
   if(!distance||tap.blend>0){
    const feet=(stairProbe707??=groundProbe707(man,soleGeometry707,true))(runway711,group.matrixWorld.elements[13]);
    const arc=tap.blend*(1-tap.blend);
    const lift=distance?Math.max(.052*arc,Math.min(.0055,.36*arc)):.008;
    if(feet.leftLift>(distance?-lift:.002))flex(bones,'Left',feet.leftLift+lift);
    if(feet.rightLift>(distance?-lift:.002))flex(bones,'Right',feet.rightLift+lift)
   }
  }
  if(!riding&&!data.tidalDoll&&air?.tidalFlare==null&&tide?.sole707&&(action==='idle'||action==='walk'||action==='run'||action.startsWith('jump'))){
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
  if(action==='pet'&&data.pet70){
   followPet(group,bones,group.worldToLocal(probe.copy(data.pet70.target)),p)
  }
  posed709=!!solving&&rig709.apply(dt,moving||airborne,low,stamp,travel);
  if(!riding&&!data.tidalDoll&&air?.tidalFlare!=null){
   (pad709??=tiltedPad(T,group,man,soleGeometry707,bones,flex??=flex707()))(air,dt);
   ground707=true
  }else if(pad709)pad709.reset();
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
  const foot=phase<.5?0:1,contact=moving&&foot!==lastStep;lastStep=foot;
  return tap?!!tap.contact:contact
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
  seat.copy(group.matrixWorld).invert().multiply(b.matrixWorld);
  if(name==='Head'||name==='Hips'||name==='Spine2'||name==='LeftFoot'||name==='RightFoot')
   seat.multiply(sockets709.get(b)||socket709(name,b));
  return seat.toArray()
 }
 setMastery(avatar.wear?.back);
 const actor={group,bones,man,dispose,setMastery,get height(){return height*shape.scale},get clearance(){return (height+.095)*shape.scale},voice153:['male','female'].includes(avatar.voice22)?avatar.voice22:body,update,far70:far,
  setBody(next){
   if(!shape.set(next))return false;
   sockets709.clear();tint?.set(next);underhair?.set(next);gear?.tintCut(next);pinna?.set(next);shorts?.setSkin(next);jacket?.setSkin?.(next);pair?.setSkin?.(next);
   shoulders=clamp(Number(next.shoulders)||0,-100,100)/100;
   group.userData.stature716=next.stature;
   group.scale.setScalar(shape.scale);update(0,0);
   return true
  },
  setShoulders(n){shoulders=clamp(n,-100,100)/100;update(0,0)},
  act(kind,t){emote=kind;age=Number(t)||0},surf(kind,t){mode=kind||'idle';surfTime709=t},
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
  mount,grip:(out,radius)=>posed709?rig709.gestures.grip(out,radius):gripAxis23('Right',out),toyGrip20,gripAxis23,techGrip42:(out,axis)=>gripAxis23('Right',out,axis),
  hand25:(side,out,wrist)=>posed709?rig709.gestures.hand25(side,out,wrist):wrist?out.setFromMatrixPosition(bones[side+'Hand'].matrixWorld):gripAxis23(side,out),
  strap42:side=>gear?.strap42?.(side)||null,syncStraps42:()=>gear?.syncStraps42?.(),
  get action70(){return current},get progress70(){return previous}
 };
 update(0,0);
 return actor
}
