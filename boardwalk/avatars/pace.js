// Boardwalk. Per-model animation data, shared by all players of that body.
// Offsets and timestamps are stored once. Rotations use normalised int16.
// The binary includes fitted walk/run cycles and model-local root travel.
export function decodeMotion(T,arrayBuffer){
 const raw=new Uint8Array(arrayBuffer),view=new DataView(arrayBuffer);
 if(view.byteLength<8||view.getUint32(0)!==0x42574d31)throw Error('Invalid avatar motion file');
 const base=8+view.getUint32(4,true);
 const meta=JSON.parse(new TextDecoder().decode(raw.subarray(8,base)));
 const times=meta.times.map(([offset,n])=>new Float32Array(arrayBuffer,base+offset,n));
 const clips=meta.clips.map(([name,duration,rows])=>{
  const tracks=rows.map(([key,clock,offset])=>{
   const track=meta.tracks[key],t=times[clock],start=base+offset;
   if(track==='Hips.position')return new T.VectorKeyframeTrack(track,t,new Float32Array(arrayBuffer,start,3*t.length));
   const packed=new Int16Array(arrayBuffer,start,4*t.length),values=new Float32Array(packed.length);
   for(let i=0;i<packed.length;i+=4){
    const scale=1/Math.sqrt(packed[i]**2+packed[i+1]**2+packed[i+2]**2+packed[i+3]**2);
    for(let k=i;k<i+4;k++)values[k]=packed[k]*scale
   }
   return new T.QuaternionKeyframeTrack(track,t,values)
  });
  return new T.AnimationClip(name,duration,tracks)
 });
 return {clips,paceSpeed:meta.paceSpeed,handSocket:meta.handSocket,body:meta.body}
}
// Pose blending can push one shoe below both source poses. During a
// crossfade alone, measure the skinned soles in the group's local frame.
// Blend the original flight heights, preserving run suspension and jumps.
// Body-specific ground clearance sampled from the fitted soles, in 0.1 mm.
const airborne={
 male:{
  run:[50,52,67,131,248,420,641,914,1088,1111,1132,1152,1171,1188,1173,1148,1119,1082,1036,980,912,831,738,634,526,417,313,217,135,70,28,24,34,36,19,20,20,21,21,22,19,14,9,6,6,6,7,22,41,52,63,61,74,138,254,426,648,922,1084,1107,1129,1151,1171,1188,1183,1160,1131,1094,1049,993,925,844,751,647,538,429,324,228,145,79,36,29,38,36,17,18,18,19,19,20,18,14,9,6,6,6,9,21,32,42,50],
  walk:[14,14,14,14,15,15,16,19,24,30,37,42,45,45,44,41,37,33,29,24,21,18,16,12,8,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,9,9,10,10,11,11,12,12,13,13,14,14,15,15,15,16,16,16,16,16,18,22,27,34,41,46,48,48,47,44,39,35,30,25,22,19,17,13,8,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,7,8,8,9,9,10,10,11,11,12,12,12,13,13,13,14]
 },
 female:{
  run:[93,95,118,200,345,543,800,1015,1037,1057,1076,1094,1111,1119,1103,1084,1059,1028,989,941,883,814,732,641,544,444,346,254,171,101,50,30,27,24,24,24,25,26,27,29,27,24,20,17,13,11,17,31,45,59,78,87,116,196,340,547,812,1035,1056,1074,1092,1110,1125,1135,1117,1097,1071,1039,1000,951,892,821,739,646,548,447,348,254,170,100,48,27,25,23,23,24,25,25,26,28,26,22,19,16,14,12,21,37,58,75,93],
  walk:[33,33,33,34,37,41,46,53,59,67,74,79,81,80,77,71,65,59,52,46,40,36,32,28,22,17,13,11,15,23,33,47,60,39,30,29,27,25,23,22,20,19,20,21,22,23,24,25,26,27,27,28,29,30,30,31,32,32,33,33,34,34,34,36,39,44,50,56,63,71,79,84,86,85,81,76,70,62,55,49,43,39,35,30,24,19,14,12,14,20,29,38,47,30,23,23,24,22,21,20,19,19,20,21,22,23,23,24,25,26,27,28,28,29,30,30,31,31,32,32,33]
 }
};
function clearance(heights,key,p){
 const table=heights[key];
 if(!table)return 0;
 const pos=Math.max(0,Math.min(1,p))*(table.length-1);
 const k=Math.min(table.length-2,Math.floor(pos));
 return (table[k]+(table[k+1]-table[k])*(pos-k))/10000
}
const supportCache=new WeakMap();
// Blending rotations between standing, walking and running moves the soles.
// Put the lower shoe back at the height those clips have it.
export function levelGait(group,man,hips,walkAt,runAt,walk,run){
 if(!man)return;
 const heights=group.userData.avatar70==='female'?airborne.female:airborne.male;
 const rest=.0006,a=rest+(clearance(heights,'walk',walkAt)-rest)*walk;
 level(group,man,hips,a+(clearance(heights,'run',runAt)-a)*run)
}
export function levelTransition(group,man,hips,outgoing,action,progress,influence){
 if(!outgoing||influence>=1||!man)return;
 const heights=group.userData.avatar70==='female'?airborne.female:airborne.male;
 const a=clearance(heights,outgoing.key,outgoing.p),b=clearance(heights,action,progress);
 level(group,man,hips,a+(b-a)*influence)
}
function level(group,man,hips,height){
 const position=man.geometry.attributes.position;
 let data=supportCache.get(man);
 if(!data){
  const soles=[];
  for(let i=0;i<position.count;i++)if(position.getY(i)<.144)soles.push(i);
  data={soles,point:hips.position.clone(),local:group.matrixWorld.clone(),undo:man.bindMatrixInverse.clone()};
  supportCache.set(man,data)
 }
 const {soles,point,local,undo}=data;
 local.copy(group.matrixWorld).invert().multiply(undo.copy(man.bindMatrixInverse).invert());
 let y=Infinity;
 for(const i of soles){
  man.applyBoneTransform(i,point.fromBufferAttribute(position,i));
  y=Math.min(y,point.applyMatrix4(local).y)
 }
 if(!Number.isFinite(y))return;
 const dy=height-y;
 hips.position.y+=dy;
 hips.updateWorldMatrix(false,true)
}

// The source clip kneels and reaches to a nominal head position.
// Preserve the recorded small patting strokes and palm orientation.
// An optional lumbar reach plus two-bone arm constraint follow the live dog.
// Call after sampling and updating matrices, with local metres and
// normalised clip progress. Returns false if inactive or out of reach.
const armCache=new WeakMap();
export function followPet(group,bones,targetLocal,progress){
 const arm=bones.RightArm,elbow=bones.RightForeArm,hand=bones.RightHand;
 if(!targetLocal||!arm||!elbow||!hand||!Number.isFinite(progress))return false;
 const sec=progress*2.1;
 function curve(u){u=Math.max(0,Math.min(1,u));return u*u*(3-2*u)}
 const weight=curve((sec-.23)/.37)*curve((1.87-sec)/.37);
 if(weight<=0)return false;
 let p=armCache.get(group);
 if(!p){
  const point=()=>arm.position.clone(),rot=()=>arm.quaternion.clone();
  p={base:point(),back:rot(),a:point(),b:point(),w:point(),goal:point(),end:point(),joint:point(),axis:point(),bend:point(),
     x:point(),y:point(),aRot:rot(),bRot:rot(),wRot:rot(),parentRot:rot(),swing:rot()};
  armCache.set(group,p)
 }
 const {base,back,a,b,w,goal,end,joint,axis,bend,x,y,aRot,bRot,wRot,parentRot,swing}=p;
 if(targetLocal.x!==undefined)goal.copy(targetLocal);else goal.fromArray(targetLocal);
 if(!Number.isFinite(goal.x+goal.y+goal.z))return false;
 arm.getWorldPosition(a);elbow.getWorldPosition(b);hand.getWorldPosition(w);
 arm.getWorldQuaternion(aRot);elbow.getWorldQuaternion(bRot);hand.getWorldQuaternion(wRot);
 arm.parent.getWorldQuaternion(parentRot);
 // Transfer only the target delta, preserving variation in the original take.
 // The captured palm has a ~30 mm inset from the wrist target. On a paw,
 // aim above the joint centre at the skin surface of the raised foot.
 const pad=group.userData.paw153;
 const paw=pad&&goal.distanceToSquared(x.fromArray(pad))<.0004;
 const offset=paw?.002:.029;
 goal.applyMatrix4(group.matrixWorld).sub(x.set(0,.72+offset,.63).applyMatrix4(group.matrixWorld));
 goal.multiplyScalar(weight).add(w);
 const one=a.distanceTo(b),two=b.distanceTo(w);
 // For a low paw, lean the recorded torso just enough to keep the target
 // within reach. Feet, knees, hip position and bone lengths stay fixed.
 // Keep the recorded palm orientation when the chest turns.
 const lumbar=bones.Spine02,reach=one+two-.002;
 let desired=goal.distanceTo(a);
 if(lumbar&&desired>reach){
  lumbar.getWorldPosition(base);
  x.subVectors(a,base);y.subVectors(goal,base);
  const u=x.length(),v=y.length();
  if(u*v>1e-6){
   const cosine=(u*u+v*v-reach*reach)/(2*u*v);
   const limit=Math.acos(Math.max(-1,Math.min(1,cosine)));
   const angle=Math.min(x.angleTo(y)-limit,.64*weight);
   axis.crossVectors(x,y);
   if(angle>0&&axis.lengthSq()>1e-10){
    lumbar.parent.getWorldQuaternion(parentRot);
    lumbar.getWorldQuaternion(back).premultiply(swing.setFromAxisAngle(axis.normalize(),angle));
    lumbar.quaternion.copy(parentRot.invert()).multiply(back);
    lumbar.updateWorldMatrix(false,true);
    arm.getWorldPosition(a);elbow.getWorldPosition(b);hand.getWorldPosition(w);
    arm.getWorldQuaternion(aRot);elbow.getWorldQuaternion(bRot);
    arm.parent.getWorldQuaternion(parentRot);
    desired=goal.distanceTo(a)
   }
  }
 }
 if(Math.min(one,two,desired)<1e-6)return false;
 const radius=Math.max(Math.abs(one-two)+.0001,Math.min(one+two-.0005,desired));
 const along=(one*one-two*two+radius*radius)/(2*radius);
 axis.subVectors(goal,a).normalize();
 bend.subVectors(b,a);bend.addScaledVector(axis,-bend.dot(axis));
 if(bend.lengthSq()<1e-10)return false;
 joint.copy(a).addScaledVector(axis,along).addScaledVector(bend.normalize(),Math.sqrt(Math.max(0,one*one-along*along)));
 end.copy(a).addScaledVector(axis,radius);
 aRot.premultiply(swing.setFromUnitVectors(x.subVectors(b,a).normalize(),y.subVectors(joint,a).normalize()));
 bRot.premultiply(swing.setFromUnitVectors(x.subVectors(w,b).normalize(),y.subVectors(end,joint).normalize()));
 arm.quaternion.copy(parentRot.invert()).multiply(aRot);
 elbow.quaternion.copy(aRot.invert()).multiply(bRot);
 hand.quaternion.copy(bRot.invert()).multiply(wRot);
 // Share twist between shoulder and elbow. Rotating the arm about its
 // own long axis and counter-rotating the forearm leaves the solved hand
 // pose and joint positions unchanged, avoiding a collapsed sleeve.
 axis.copy(elbow.position).normalize();
 const q=elbow.quaternion;
 let roll=2*Math.atan2(q.x*axis.x+q.y*axis.y+q.z*axis.z,q.w);
 // Follow the negative winding of the recorded overhead reach through π.
 if(roll>Math.PI*.5)roll-=2*Math.PI;
 if(roll< -Math.PI*1.5)roll+=2*Math.PI;
 swing.setFromAxisAngle(axis,roll*.55*weight);
 arm.quaternion.multiply(swing);
 elbow.quaternion.premultiply(swing.invert());
 arm.updateWorldMatrix(false,true);
 return Math.abs(radius-desired)<.000001
}

// Correct the relaxed take in its native Armature coordinates before
// blending locomotion. Solve the two legs to their sampled ankle targets,
// preserving the original foot orientation and side-to-side weight shift.
export function standingPose(T,b,female){
 const V=()=>new T.Vector3(),Q=()=>new T.Quaternion();
 const hips=b.Hips,rot=hips.quaternion,root=hips.position;
 const legs=['Left','Right'].map(side=>({
  thigh:b[side+'UpLeg'],shin:b[side+'Leg'],foot:b[side+'Foot'],
  knee:V(),ankle:V(),upper:Q(),lower:Q(),end:Q()
 }));
 const origin=V(),ray=V(),pole=V(),delta=V(),axis=V().set(1,0,0);
 const r=Q(),tmp=Q(),q=Q();
 const tilt=female?.035:.065,advance=female?-.007:.005;
 return ()=>{
  for(const L of legs){
   L.upper.multiplyQuaternions(rot,L.thigh.quaternion);
   L.lower.multiplyQuaternions(L.upper,L.shin.quaternion);
   L.end.multiplyQuaternions(L.lower,L.foot.quaternion);
   origin.copy(L.thigh.position).applyQuaternion(rot).add(root);
   L.knee.copy(L.shin.position).applyQuaternion(L.upper).add(origin);
   L.ankle.copy(L.foot.position).applyQuaternion(L.lower).add(L.knee)
  }
  // Roll the pelvis toward neutral around the hip joints. Reduce the
  // forward lean through the lower spine and keep the gaze horizontal.
  rot.premultiply(r.setFromAxisAngle(axis,tilt));
  root.z+=advance;
  const lean=female?-.009:-.047;
  const local=(joint,parent,angle)=>{
   q.copy(parent).invert().multiply(r.setFromAxisAngle(axis,angle)).multiply(parent);
   joint.quaternion.premultiply(q)
  };
  local(b.Spine02,rot,lean-tilt);
  tmp.copy(rot).multiply(b.Spine02.quaternion).multiply(b.Spine01.quaternion).multiply(b.Spine.quaternion);
  local(b.neck,tmp,-lean*.72);
  let lift=.019;
  for(const L of legs){
   origin.copy(L.thigh.position).applyQuaternion(rot).add(root);
   const reach=L.shin.position.length()+L.foot.position.length()-.00145;
   delta.subVectors(origin,L.ankle);
   lift=Math.min(lift,Math.sqrt(Math.max(0,reach*reach-delta.x**2-delta.z**2))-delta.y)
  }
  root.y+=Math.max(0,lift);
  for(const L of legs){
   origin.copy(L.thigh.position).applyQuaternion(rot).add(root);
   ray.subVectors(L.ankle,origin);
   const length=ray.length(),a=L.shin.position.length(),c=L.foot.position.length();
   ray.normalize();
   pole.subVectors(L.knee,origin);pole.addScaledVector(ray,-pole.dot(ray)).normalize();
   const k=(length*length+a*a-c*c)/(2*length);
   L.knee.copy(origin).addScaledVector(ray,k).addScaledVector(pole,Math.sqrt(Math.max(0,a*a-k*k)));
   const align=(prev,rest,from,to,parent,bone)=>{
    ray.copy(rest).applyQuaternion(prev).normalize();
    prev.premultiply(q.setFromUnitVectors(ray,delta.subVectors(to,from).normalize()));
    bone.quaternion.copy(parent).invert().multiply(prev)
   };
   align(L.upper,L.shin.position,origin,L.knee,rot,L.thigh);
   align(L.lower,L.foot.position,L.knee,L.ankle,L.upper,L.shin);
   L.foot.quaternion.copy(L.lower).invert().multiply(L.end)
  }
 }
}
