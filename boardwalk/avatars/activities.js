import {turn,at} from '../wardrobe.js?v=c4d75a3f08';
import {makeDoll} from './doll.js';
import {clearMission} from '../mission-poses.js';
import * as T from '../three.js?v=18a1fb25';
import {actions} from '../poses.js?v=c4d75a3f08';

const ease=x=>T.MathUtils.smoothstep(x,0,1),mix=T.MathUtils.lerp;
const task=new Set(['equip','cast','wait','bite','reel','catch','miss','unequip','train']);
const flags=['tidalDoll','missionPose','work517','pull517','climbProgress','recoil669','nudge25','beachPose',
 'mount673','cycle682','lead22','fetch17','rushPose6816','sail25','scan173','rescuePose','cup149','tasting','bench','guestSwim667'];
export function needsPose(data,mode,low,emote){
 return !!(low||task.has(emote)||emote?.phase||data.divePrep!=null||data.tide14?.weight||
  mode&&mode!=='idle'&&mode!=='wade'||flags.some(key=>data[key]))
}
// Measure only visible seat fabric. Masked sections of the original
// outfit must not lift the player above the slats. Measurements use the
// active mesh including its build and the binding of its own LOD.
function benchProbe(group,links,W){
 let mesh;
 group.traverse(o=>{
  if(o.isSkinnedMesh&&(o.userData.shorts728||!mesh&&o.skeleton.bones.includes(links[0])))mesh=o
 });
 if(!mesh)return;
 const {geometry:geo,skeleton,bindMatrix}=mesh,{position:p,skinIndex:idx,skinWeight:sw}=geo.attributes;
 const remap=skeleton.bones.map(b=>16*links.indexOf(b));
 const point=new T.Vector3();
 // Only build the sample for a new contact. Do not keep it afterwards.
 return {p,measure(base,z,edge,knees){
  const used=geo.index?new Uint8Array(p.count):null;
  if(used)for(const j of geo.index.array)used[j]=1;
  let lowest=Infinity;
  for(let j=0;j<p.count;j++){
   if(used&&!used[j]||p.getY(j)<.41||p.getY(j)>.98||Math.abs(p.getX(j))>.223||p.getZ(j)>.21)continue;
   let x=0,y=0,v=0;
   for(let l=0;l<4;l++){
    const w=sw.getComponent(j,l);
    if(!w)continue;
    const index=idx.getComponent(j,l),b=remap[index];
    if(!(b>=0))continue;
    point.fromBufferAttribute(p,j).applyMatrix4(bindMatrix).applyMatrix4(skeleton.boneInverses[index]);
    const {x:X,y:Y,z:Z}=point;
    x+=w*(W[b]*X+W[b+4]*Y+W[b+8]*Z+W[b+12]);
    y+=w*(W[b+1]*X+W[b+5]*Y+W[b+9]*Z+W[b+13]);
    v+=w*(W[b+2]*X+W[b+6]*Y+W[b+10]*Z+W[b+14])
   }
   if(knees)for(const knee of knees){
    const p=knee.at;
    if(Math.abs(x-p[0])<.048&&v>p[2]-.103&&v<p[2]-.052)knee.high=Math.max(knee.high,y-p[1])
   }
   if(v<z+edge&&v>z-.18)lowest=Math.min(lowest,y)
  }
  return Number.isFinite(lowest)?T.MathUtils.clamp(base-lowest,-.071,.081):0
 }}
}
// The activity solver works in avatar coordinates. Keep the native bind
// transforms, lengths and skin weights. Only the wrist axes differ.
export function activityRig(group,bones,body,base){
 const links=Object.values(bones),n=links.length+2;
 const i=Object.fromEntries(links.map((b,index)=>[b.name,index]));
 Object.assign(i,{Spine:i.Spine02,Spine1:i.Spine01,Spine2:i.Spine,Neck:i.neck,
  HeadTop_End:i.head_end,RightHandMiddle4:n-2,LeftHandMiddle4:n-1});
 const kids=links.map(b=>{
  const list=[];b.traverse(j=>{if(j.isBone)list.push(links.indexOf(j))});return list
 });
 const hands=['Right','Left'].map((side,index)=>{
  const key=side+'Hand',hand=i[key],marker=n-2+index;
  const y=bones[key+'Middle1'].position.clone().normalize().negate();
  const z=bones[key+'Index1'].position.clone().sub(bones[key+'Pinky1'].position);
  const x=new T.Vector3().crossVectors(y,z).normalize();z.crossVectors(x,y);
  const basis=new T.Matrix4().makeBasis(x,y,z);
  for(const list of kids)if(list.includes(hand))list.push(marker);
  return {hand,marker,elbow:i[side+"ForeArm"],basis,undo:basis.clone().transpose()}
 });
 const W=new Float32Array(n*16),v={W,fingers:new Float32Array(4),life:0,cfg:{h:1},
  body:{n,island709:true,url:body==='female'?'board-fem':'board'},deckFloor651:.105,boardUpright651:0};
 let doll;
 const gestures=actions(v,{i,kids},group),data=group.userData;
 const local=new T.Matrix4(),toLocal=new T.Matrix4(),root=new T.Matrix4(),mat=new T.Matrix4();
 const finger=links.map(b=>/Hand(Index|Thumb|Ring|Middle|Pinky)/.test(b.name));
 const parent=links.map(b=>links.indexOf(b.parent)),rotations=links.map(()=>new T.Quaternion());
 const baseQ=new T.Quaternion(),helper=new T.Quaternion(),hipPoint=new T.Vector3();
 function capture(){
  toLocal.copy(group.matrixWorld).invert();
  for(let j=0;j<links.length;j++){
   local.multiplyMatrices(toLocal,links[j].matrixWorld);
   mat.extractRotation(local).copyPosition(local).toArray(W,j*16)
  }
  for(const {hand,marker,basis} of hands){
   mat.fromArray(W,hand*16).multiply(basis).toArray(W,hand*16);
   mat.elements[12]-=.09*mat.elements[4];mat.elements[13]-=.09*mat.elements[5];mat.elements[14]-=.09*mat.elements[6];
   mat.toArray(W,marker*16)
  }
 }
 // Direction targets for a legacy hand sometimes point back along the
 // forearm on a shorter rig. Keep wrist twist but cap that bend. The
 // resolved axes drive both the skin and the hand socket.
 const fore=new T.Vector3(),fingers=new T.Vector3(),hinge=new T.Vector3();
 const center=new T.Vector3(),swing=new T.Matrix4();
 function wristLimit(){
  for(const {hand,marker,elbow} of hands){
   mat.fromArray(W,hand*16);center.setFromMatrixPosition(mat);
   fore.fromArray(W,elbow*16+12).sub(center).normalize().negate();
   fingers.setFromMatrixColumn(mat,1).negate();
   const dot=T.MathUtils.clamp(fingers.dot(fore),-1,1);
   if(dot>=.375)continue;
   hinge.crossVectors(fingers,fore);
   if(hinge.lengthSq()<1e-8)hinge.setFromMatrixColumn(mat,0);
   swing.makeRotationAxis(hinge.normalize(),Math.acos(dot)-1.1868);
   mat.premultiply(swing).setPosition(center).toArray(W,hand*16);
   for(let j=0;j<3;j++)W[16*marker+12+j]=W[16*hand+12+j]-.09*W[16*hand+4+j]
  }
 }
 function commit(){
  for(let j=0;j<links.length;j++){
   mat.fromArray(W,j*16);
   if(j===hands[0].hand)mat.multiply(hands[0].undo);
   else if(j===hands[1].hand)mat.multiply(hands[1].undo);
   rotations[j].setFromRotationMatrix(mat).normalize()
  }
  root.multiplyMatrices(toLocal,bones.Hips.parent.matrixWorld);
  baseQ.setFromRotationMatrix(mat.extractRotation(root));
  hipPoint.fromArray(W,i.Hips*16+12).applyMatrix4(root.invert());
  if(!Number.isFinite(hipPoint.lengthSq())||rotations.some(q=>!Number.isFinite(q.w)))return false;
  bones.Hips.position.copy(hipPoint);
  for(let j=0;j<links.length;j++){
   // Fingers keep their sampled rotation relative to the solved wrist.
   if(finger[j])continue;
   const p=parent[j]<0?baseQ:rotations[parent[j]];
   links[j].quaternion.copy(helper.copy(p).invert()).multiply(rotations[j])
  }
  group.updateWorldMatrix(false,true);
  return true
 }

 // Match the rider's pelvis to the waterline while the collision pivot
 // and camera stay in world space. Both local and network actors take
 // the same path from a shore step through a dive or board transfer.
 let prone=false,standing173=false,seated=0,settling=false,boardStance=0,fallFrom=0,fallStance=0;
 const hipHeight=body==='female'?.899:.954,floorY=0;
 const curls=[];
 for(const [b,,bind] of base){
  const part=/^(Right|Left)Hand(Index|Thumb|Ring|Middle|Pinky)([123])$/.exec(b.name);
  if(!part)continue;
  const angle=part[2]==='Thumb'?[0,.14,.31,.42][part[3]]:[0,.64,.97,.55][part[3]];
  const close=bind.clone().multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-angle));
  curls.push({b,close,side:part[1]==='Left'?1:0,mask:part[2]==='Index'?2:part[2]==='Thumb'?3:0})
 }
 let timer=0,stage='idle',live=false,hadBench=false,clearBench=false;
 // Hand off the last rendered stroke to the tow grip and back. The
 // destination stays live while reaching. Reversing mid-reach starts
 // from the displayed pose, including finger curl, on this rig only.
 let towCache,hadTow,elapsed=0,duration=0;
 function clearTow(){
  hadTow=undefined;duration=0;
  if(data.seekingTow)delete data.seekingTow
 }
 function towTransition(dt){
  const unit=data.tech42?.kind==='sea-scooter';
  if(hadTow!==undefined&&unit!==hadTow){
   elapsed=0;
   duration=unit?.3:.34
  }
  hadTow=unit;
  if(elapsed+dt+1e-6<duration){
   const from=ease(elapsed/duration);
   elapsed+=dt;
   const remain=(1-ease(elapsed/duration))/(1-from);
   for(const {b,q} of towCache)b.quaternion.slerp(q,remain);
   group.updateWorldMatrix(false,true);
   // Keep any reader of hand25 in sync with the displayed fingers.
   capture();
   if(unit)data.seekingTow=true
  }else duration=0;
  if(data.seekingTow&&(!duration||!unit))delete data.seekingTow;
  towCache??=links.filter(b=>/^(Spine|neck|Head|(?:Left|Right)(?:Shoulder|Arm|ForeArm|Hand))/.test(b.name))
   .map(b=>({b,q:new T.Quaternion()}));
  for(const {b,q} of towCache)q.copy(b.quaternion)
 }
 function prepare(dt,stageInput,surfTime,speed,time,low,emote,age){
  if(stageInput!=='swim'&&(stageInput!=='wade'||!data.tide14?.weight))clearTow();
  const active=needsPose(data,stageInput,low,emote);
  const busy=task.has(emote)||!!emote?.phase||!!data.bench;
  if(busy)timer=.42;
  else timer=Math.max(0,timer-dt);
  if(!active&&!live&&!timer)return false;
  const scale=group.scale.y;
  v.cfg.h=scale;v.life=time;
  if(!Number.isFinite(surfTime))surfTime=time;
  // Compass and rescue lessons transmit a paddle action, not a rental.
  // Animate both peers from the same shallow-water crossing, keeping
  // equipment out of the mission ledger and the rental pose packet.
  const z=group.parent?.position.z;
  let surfStage=stageInput;
  if(surfStage==='paddle'&&z>=59&&z<66){
   const lesson=data.lessonTransfer??={hand61:z<63.5?1:0,boardStep:'lesson',speed:0};
   if(z>64.35)lesson.pickup=false;
   else if(z<63.5)lesson.pickup=true;
   const h=lesson.hand61=Math.min(1,Math.max(0,lesson.hand61+(lesson.pickup?1:-1)*dt/1.32));
   lesson.z=z;lesson.stance=0;
   if(h>0)surfStage='surfboard'
  }else if(data.lessonTransfer)delete data.lessonTransfer;
  const hand61=surfStage==='surfboard'?(data.lessonTransfer||data.ride518)?.hand61||0:0;


  const water=surfStage==='paddle'||surfStage==='swim';
  // A moving ocean can lift a stationary surfer. Use stroke intent and
  // through-water speed, not vertical motion or camera movement, to sit.
  const onBoard=surfStage==='surfboard',lesson=surfStage==='paddle';
  const ride=onBoard?data.lessonTransfer||data.ride518:data.missionStroke65;
  if((onBoard||lesson)&&!hand61&&!ride?.mode&&!ride?.wipe&&!ride?.boardStep){
   const drift=Math.abs(ride?.speed??speed);
   if((ride?.effort65||0)>.055||drift>.29)settling=false;
   else if(drift<.16)settling=true;
  }else settling=false;
  seated=onBoard||lesson?Math.min(1,Math.max(0,seated+dt*(settling?1.58:-2.08))):0;
  const sit=group.userData.straddle651=ease(seated);
  if(surfStage==='surfboard'){
   // The board and rider share the waterline pivot. Rotate about the
   // pelvis when popping up, then keep the soles planted on the deck.
   // A wave can arrive on the first stroke. Let both knees clear the
   // rails, then play the full push-off instead of skipping straight to
   // the current stance. The board and its input stay fully responsive.
   const stance=ride?.stance??1;
   // A fall has three parts: tip off the heel-side rail, tumble under,
   // then swim back to the deck. Its clock is the wipe the peers receive.
   const wipe=ride?.wipe||0;
   if(!wipe||!standing173)fallFrom=0;
   if(wipe>fallFrom){if(!fallFrom)fallStance=boardStance;fallFrom=wipe}
   const fell=fallFrom-wipe,tip=wipe?ease(fell/.5):0,roll=wipe?ease((fell-.42)/.46):0;
   const adrift=wipe?ease(wipe/.62):0,spill=tip*adrift;
   group.userData.tumble653=wipe?ease(fell/.24)*adrift:0;
   // The feet leave last, once the hips are out over the water.
   group.userData.adrift653=wipe?ease((fell-.17)/.28)*adrift:0;
   if(!standing173||hand61)boardStance=stance;
   else if(wipe)boardStance=fallStance*(1-roll);
   else boardStance=sit>.11?0:Math.min(stance,boardStance+dt*1.82);
   v.boardUpright651=Math.max(ease(boardStance),ease(hand61/.29));
   const lowBoard=1-v.boardUpright651;
   const rock=lowBoard*(1-sit)*Math.PI*.5;
   const hip=hipHeight*scale,seat=.105+.155*scale+.06*Math.sin(Math.PI*sit);
   const off=ease((hand61-.31)/.33);
   const floor=floorY+.105*(1-off)+.037*Math.sin(Math.PI*off);
   const heel=tip*adrift*((1-roll)*-1.3*fallStance+roll*.66),lay=Math.max(lowBoard,tip);
   const plunge=wipe?.26*Math.sin(Math.PI*Math.min(1,fell/1.05)):0;
   if(ride?.sovereign130)group.rotation.set(ride.pitch||0,0,ride.bank||0,'YXZ');
   else group.rotation.set(rock,0,heel,'XYZ');
   // Hang the body from its hips, whichever way it leans.
   group.position.set(.93*spill+hip*Math.sin(heel),mix(floor+hip,seat,lay)-hip*Math.cos(heel)*Math.cos(rock)-.29*spill-plunge,
    .045*(1-off)-.15*lowBoard*sit-hip*Math.cos(heel)*Math.sin(rock));
   if(ride?.sovereign130)group.position.set(0,.105,0);
   standing173=true
  }else if(standing173){
   standing173=false;group.rotation.set(0,0,0);group.position.set(0,floorY,0);group.userData.boardBank173=0
  }
  const tide=group.userData.tide14;
  const immersion=tide?.active&&(surfStage==='swim'||surfStage==='wade')?tide.weight:0;
  if(immersion>0){
   // Pivot at the hips from the first wading steps to the horizontal
   // crawl. The feet sink and scull when the swimmer stops to tread.
   const hip=hipHeight*scale,drive=tide.drive||0;
   group.rotation.x=immersion*(.38+1.19*drive+(group.userData.dive517||0));
   const afloat=(tide.bed||0)+(tide.wave||0)-.245*(1-drive)+.036-.106*drive+.02*Math.sin(surfTime*2.6);
   group.position.y=mix(floorY+hip,afloat,immersion)-hip*Math.cos(group.rotation.x);
   group.position.z=-hip*Math.sin(group.rotation.x);

  }else if(water){

   group.rotation.x=(1-sit)*Math.PI/2+(group.userData.dive517||0);
   // Rider and deck share one sampled ocean transform. Only the
   // unmounted swimmer breathes independently of the water surface.
   const hip=hipHeight*scale;
   group.position.y=lesson?.11+.155*scale+.06*Math.sin(Math.PI*sit):-.096+.016*Math.sin(surfTime*2.6);
   group.position.y-=hip*Math.cos(group.rotation.x);group.position.z=-hip*Math.sin(group.rotation.x)-.15*sit;
  }else if(prone&&surfStage!=='surfboard'){
   group.rotation.x=0;group.position.y=floorY;group.position.z=0
  }
  prone=water||immersion>0;

  if(!prone&&!standing173)group.position.y=tide?.ground||0;
  stage=surfStage;
  live=active||timer>0;
  // The proximity seat supplies both entry and exit progress. A seat
  // without this field (Arena) retains its own placement.
  const bench=data.bench;
  if(stage==='kayak'||bench&&Number.isFinite(bench.amount)&&(bench.v14||!bench.recline))v.bench??=benchProbe(group,links,W);
  if(!bench)v.contact=v.step14=null;
  clearBench=hadBench&&!bench&&!busy;
  hadBench=!!bench;
  const at=bench&&Number.isFinite(bench.amount)?Math.max(0,Math.min(1,bench.amount))*.73:bench?Math.max(age||0,.76):age;
  // Reset the previous IK strength before losing the physical anchor.
  // Otherwise the release timer would play the unrelated floor sit.
  gestures.act(bench||clearBench?'sit':busy?emote:null,clearBench?0:at);
  if(!live){clearMission(group);data.showCup149=false}
  return live
 }
 function apply(dt,moving,low,surfTime,speed){
  capture();
  gestures.apply(dt,clearBench?false:moving,low,stage,surfTime,speed);
  if((stage==='swim'||stage==='wade')&&!data.climbProgress&&!data.missionPose){
   const tide=data.tide14;
   const stroke=tide?.active?tide.drive*tide.weight:stage==='swim'?1:0;
   if(stroke>0)for(const side of ['Left','Right']){
    const thigh=i[side+'UpLeg'],shin=i[side+'Leg'];
    turn(W,kids[thigh],at(W,thigh),[1,0,0],-.124*stroke);
    turn(W,kids[shin],at(W,shin),[1,0,0],-.047*stroke)
   }
  }
  if(data.tidalDoll)(doll??=makeDoll(T,group,bones,links,i,kids,W))(dt);
  wristLimit();
  if(!commit())return false;
  // The wrist limit can shift either palm by several centimetres. Pose
  // the shaft from the final sockets, in the waterline frame.
  const paddle=stage==='kayak'&&data.ride518?.paddle23;
  if(paddle){
   const right=gestures.hand25('Right',fore),left=gestures.hand25('Left',fingers);
   if(group.parent){
    group.parent.worldToLocal(right);group.parent.worldToLocal(left)
   }
   center.copy(right).lerp(left,.5).toArray(paddle);
   left.sub(right).toArray(paddle,3)
  }
  if(v.fingers[0]||v.fingers[1])for(const f of curls){
   let amount=v.fingers[f.side];
   if(!f.side&&f.mask)amount*=1-v.fingers[f.mask];
   if(amount>0)f.b.quaternion.slerp(f.close,Math.min(1,amount))
  }
  if((stage==='swim'||stage==='wade'&&data.tide14?.weight)&&!data.climbProgress&&!data.missionPose&&
     !data.tidalDoll&&!data.work517&&!data.mount673&&!data.scan173)towTransition(dt);
  else clearTow();
  if(data.tidalDoll)doll.ground?.();
  return true
 }
 return {prepare,apply,refresh:capture,gestures,dispose:()=>clearMission(group)}
}
