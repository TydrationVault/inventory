// Solve the arm chains only while a Tyde Tech item is actually held.
// All other joints retain their motion capture, including the free arm.
export function grips({THREE:T,bones,handSocket,body,group}){
 const female=body==='female';
 const V=(...args)=>new T.Vector3(...args),Q=()=>new T.Quaternion();
 const p=V().fromArray(handSocket||(female?[.027939686,.100898629,-.016936331]:[.0251787,.097642087,-.023572812]));
 const points={Right:p,Left:V(-p.x,p.y,p.z)};
 const axis=V(),x=V(),dir=V(),m=new T.Matrix4();
 function frame(q,forward,thumb){
  dir.copy(forward).normalize();
  x.crossVectors(dir,thumb).normalize();
  return q.setFromRotationMatrix(m.makeBasis(x,dir,axis.crossVectors(x,dir)))
 }
 const chains={};
 function chain(side){
  const n=side+'Hand',hand=bones[n],base=bones[side+'Arm'],elbow=bones[side+'ForeArm'];
  const thumb=V().subVectors(bones[n+'Index1'].position,bones[n+'Pinky1'].position);
  const basis=frame(Q(),bones[n+'Middle1'].position,thumb).invert();
  const fingers=[];
  for(const finger of ['Index','Middle','Ring','Pinky','Thumb']){
   for(let i=1;i<=3;i++){
    const b=bones[n+finger+i],rot=b.quaternion.clone();
    const flex=finger==='Thumb'?[0,.14,.31,.42][i]:[0,.64,.97,.55][i];
    fingers.push([b,rot.multiply(Q().setFromAxisAngle(V(1,0,0),-flex))])
   }
  }
  return {hand,base,elbow,basis,fingers}
 }
 const forward=V(),thumb=V(),goal=V(),src=V(),dst=V(),pole=V(),reach=V(),fore=V();
 const q=Q(),aim=Q(),parent=Q();
 const inv=new T.Matrix4(),mid=V();
 // Align the actual child offset in the parent's coordinates. Retain
 // the twist from the sampled pose wherever the aim allows.
 function turn(b,child,d,parent){
  src.copy(child.position).applyQuaternion(b.quaternion).normalize();
  dst.copy(d).normalize().applyQuaternion(q.copy(parent).invert());
  b.quaternion.premultiply(q.setFromUnitVectors(src,dst));
  parent.multiply(b.quaternion)
 }
 function hold(side,tech){
  const c=chains[side]??=chain(side);
  const {base,hand,elbow,basis,fingers}=c,s=side==='Left'?1:-1;
  const kind=tech.kind,rc=kind==='rc-car',sea=kind==='sea-scooter';
  base.updateWorldMatrix(true,false);
  inv.copy(group.matrixWorld).invert();
  const a=src.setFromMatrixPosition(base.matrixWorld).applyMatrix4(inv);
  parent.setFromRotationMatrix(m.extractRotation(inv.multiply(base.parent.matrixWorld)));
  const use=T.MathUtils.smoothstep(tech.use||0,0,1);
  const h=female?.92:1;
  let arc=0;
  forward.set(-s*.12,0,1);thumb.set(0,1,0);
  goal.set(Math.min(female?-.237:-.28,a.x-.085),a.y-.39*h,.335*h);
  if(rc||sea){
   // Grip spacing is specified in metres by the actual prop meshes.
   const dive=sea?(group.userData.dive517||0):0,pitch=sea?group.rotation.x-dive:0;
   const lift=Math.min(1,Math.max(0,pitch/(Math.PI*.5)));
   const spread=(rc?.078:.202)/group.scale.x;
   goal.set(mid.x+s*spread,mid.y-(rc?.148:.167)*h+.49*lift,(rc?.402:.431)*h-.177*lift);
   forward.set(0,Math.sin(pitch),Math.cos(pitch));
   if(sea&&group.userData.stature716){
    // Keep the 404 mm handle span. A little wrist rotation lets the
    // jacket cuffs pass inside the motor pods on the dry-land rig.
    // Follow the forward lean on a small frame while running.
    const lean=female?T.MathUtils.smoothstep(mid.z,0,.06)*(1-T.MathUtils.smoothstep(group.scale.y,.72,.84)):0;
    goal.z+=(.065+.047*lean)*h;
    const cant=.56;
    thumb.set(-s*Math.cos(cant),Math.sin(cant)*Math.sin(pitch),Math.sin(cant)*Math.cos(pitch));
    forward.set(s*Math.sin(cant),Math.cos(cant)*Math.sin(pitch),Math.cos(cant)*Math.cos(pitch))
   }else if(sea)thumb.set(-s,0,0)
  }else if(kind==='pocket-phone'||kind==='slate-tablet'){
   goal.set(-.17+.05*use,a.y+(-.192+.153*use)*h,(.42+.03*use)*h)
  }else if(kind==='glow-wand'){
   const phase=Math.PI*(tech.swing||0),sweep=Math.sin(phase);
   // Let the elbow lift and shorten the reach near the middle of a sweep.
   // The shaft axis and palm socket still follow the equipped prop.
   arc=sweep;
   const pitch=.25+sweep*1.31,roll=.14+Math.sin(phase*2)*.79;
   goal.x+=sweep*(.17-.201*Math.cos(phase))*h;
   goal.y+=(.091+sweep*(.216+.108*Math.cos(phase)))*h;
   goal.z+=sweep*(.149-.074*sweep*sweep)*h;
   forward.set(0,-Math.sin(pitch),Math.cos(pitch));
   thumb.set(-Math.sin(roll),Math.cos(roll)*Math.cos(pitch),Math.cos(roll)*Math.sin(pitch))
  }else{
   goal.y+=.195*h*use;goal.z+=.18*h*use;
   // Clear the full-size rear cap at rest on shorter arms.
   if(kind==='bubble-jet'&&group.userData.stature716)goal.y+=.07*(1-use)*(1-T.MathUtils.smoothstep(group.scale.y,.69,.88))
  }
  frame(aim,forward,thumb).multiply(basis);
  goal.sub(dst.copy(points[side]).applyQuaternion(aim));
  reach.subVectors(goal,a);
  const upper=elbow.position.length(),lower=hand.position.length();
  const d=Math.max(.04,Math.min(upper+lower-.003,reach.length()));
  reach.normalize();
  pole.set(s*(sea&&group.userData.stature716?.40:.66+.15*arc),-1+2.35*arc,-.55+.06*arc);
  pole.addScaledVector(reach,-pole.dot(reach)).normalize();
  const along=(upper*upper+d*d-lower*lower)/(2*d);
  pole.multiplyScalar(Math.sqrt(Math.max(0,upper*upper-along*along))).addScaledVector(reach,along);
  fore.copy(reach).multiplyScalar(d).sub(pole);
  turn(base,elbow,pole,parent);
  turn(elbow,hand,fore,parent);
  hand.quaternion.copy(parent).invert().multiply(aim);
  for(const [bone,rot] of fingers)bone.quaternion.copy(rot)
 }
 function pose({tech,action}){
  if(!tech?.kind||tech.kind==='pulse-saber'||tech.kind==='volt-bike'||tech.kind==='tydal-sovereign'||group.userData.cycle682)return;
  if(['pet','throw','wave'].includes(action))return;
  if(tech.kind==='sea-scooter'||tech.kind==='rc-car'){
   // Paired handles are one rigid object. Use the centre line of the
   // moving shoulders to avoid pulling a hand off the grip during a step.
   bones.LeftArm.updateWorldMatrix(true,false);
   bones.RightArm.updateWorldMatrix(true,false);
   mid.setFromMatrixPosition(bones.LeftArm.matrixWorld)
    .lerp(src.setFromMatrixPosition(bones.RightArm.matrixWorld),.5)
    .applyMatrix4(inv.copy(group.matrixWorld).invert())
  }
  hold('Right',tech);
  if(tech.kind==='sea-scooter'||tech.kind==='rc-car'&&!group.userData.lead22)hold('Left',tech)
 }
 return {pose,hand25(side,out){return out.copy(points[side]).applyMatrix4(bones[side+'Hand'].matrixWorld)}}
}
