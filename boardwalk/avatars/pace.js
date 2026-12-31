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
const airborne={
 run:[9,31,20,3,1,43,165,363,637,896,794,746,733,748,787,842,847,747,654,569,492,424,365,280,184,112,69,15,6,5,6,13,17,8,5,6,6,14,14,5,3,5,39,137,298,531,835,1205,1278,1091,928,799,719,685,678,668,675,689,695,673,596,483,351,217,102,25,2,4,6,20,16,13,10,8,10,7,6,4,5,10,9],
 jump:[0,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,3,9,17,6,5,13,32,66,92,129,175,297,420,545,671,844,1019,1196,1375,1522,1670,1818,1966,2082,2199,2316,2434,2532,2632,2731,2831,2904,2977,3051,3124,3168,3212,3257,3303,3317,3332,3350,3369,3368,3368,3368,3369,3352,3336,3319,3303,3260,3217,3175,3133,3063,2993,2924,2855,2763,2670,2578,2486,2373,2259,2146,2033,1897,1761,1624,1488,1336,1171,1006,843,699,557,419,284,210,139,68,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,0],
 walk:[6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,5,8,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,5,5,5,5,5,17,9,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6]
};
function clearance(key,p){
 const table=airborne[key];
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
 const a=clearance(outgoing.key,outgoing.p),b=clearance(action,progress);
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
