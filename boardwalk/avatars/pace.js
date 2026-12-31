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
  run:[6,7,11,15,18,23,27,33,43,57,74,94,118,148,185,226,276,333,396,469,546,631,721,818,920,1028,1138,1079,1026,975,930,890,853,823,795,772,755,739,729,721,716,716,717,722,728,735,743,748,756,761,761,765,752,738,725,708,695,684,666,648,627,609,587,565,542,513,485,456,428,399,368,338,306,270,236,202,170,140,114,92,74,59,47,34,25,16,9,7,4,4,5,4,6,5,5,6,5,6,6,8,10,10,12,11,7,6,4,5,5,4,6,4,5,5,4,6,4,5,6,4,5,4,4,6,4,5,4,3,6,6,10,14,16,22,28,36,48,64,84,107,134,166,206,252,305,366,432,508,589,676,770,870,974,1085,1151,1091,1038,986,940,899,861,829,800,776,757,740,728,719,713,712,713,717,722,727,735,740,746,750,752,755,744,731,720,706,694,680,666,652,633,615,594,570,548,518,489,460,431,400,368,336,303,266,233,196,163,135,109,87,69,54,42,30,21,13,8,6,3,4,5,4,7,5,5,6,5,6,6,8,10,10,12,10,7,6,4,5,5,4,6,4,5,5,4,6,4,4,5,4,5,4,4,6,4,5,4,4,6],
  walk:[6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,5,5,5,7,11,7,5,6,5,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,5,6,5,5,5,5,5,5,7,11,20,20,10,8,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6]
 },
 female:{
  run:[6,9,15,21,27,37,48,62,78,99,125,155,190,230,276,327,386,451,521,601,684,774,869,969,1071,1176,1116,1057,1006,956,912,873,837,806,780,758,740,726,717,709,703,700,698,700,704,711,718,720,726,723,707,695,681,668,655,640,626,608,591,575,555,534,511,487,463,435,406,377,349,322,294,267,241,215,192,162,133,107,85,66,50,37,26,16,10,6,4,6,4,6,7,5,7,6,5,6,5,6,7,7,10,8,9,8,6,6,4,5,5,4,6,4,5,5,4,6,4,4,5,4,5,4,4,6,3,4,4,3,6,9,14,20,27,38,52,68,86,110,138,171,210,253,302,356,418,486,559,644,729,820,918,1021,1125,1187,1128,1070,1017,966,921,881,844,812,785,761,742,726,716,708,700,697,694,694,697,701,709,712,717,714,701,691,677,666,656,641,628,612,596,581,560,541,519,494,471,442,413,383,354,326,296,268,241,213,189,159,129,104,81,62,45,33,23,14,8,5,3,6,4,6,7,6,8,6,6,6,5,7,7,8,10,8,8,7,6,6,4,5,5,4,6,4,5,5,4,6,4,4,6,4,5,4,4,6,4,5,4,4,6],
  walk:[6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,8,13,22,20,9,7,6,5,6,5,6,5,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,5,6,5,5,5,5,6,8,11,19,28,18,10,8,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6]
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
export function levelTransition(group,man,hips,outgoing,action,progress,influence){
 if(!outgoing||influence>=1||!man)return;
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
 const heights=group.userData.avatar70==='female'?airborne.female:airborne.male;
 const a=clearance(heights,outgoing.key,outgoing.p),b=clearance(heights,action,progress);
 const dy=a+(b-a)*influence-y;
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
