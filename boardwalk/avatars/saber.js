import * as T from '../three.js?v=18a1fb25';

// One measured hilt in metres. Key the midpoint and the edge direction,
// never the individual wrists. Local +Z is forward and -X is the sword side.
// phase, palm centre from shoulders, blade direction, torso yaw and pitch,
// and each wrist roll/inclination in hilt space, then elbow swivel about reach.
const guard=[0,-.05,-.264,.431, .29,.848,.442, -.096,.026, .26,.51,-.52,.09,.15,-.03];
const path=[guard,
 [.20,-.212,-.005,.361, -.547,.83,.072, -.46,.012, .34,.23,-.81,.67,-.12,.28],
 [.31,-.187,.039,.41, -.759,.595,.285, -.361,.045, .41,.225,-.92,.71,-.23,.69],
 [.49,-.009,-.085,.516, .055,.275,.96, .105,.111, .59,.76,-.79,.55,.236,.526],
 [.56,.093,-.161,.46, .481,.005,.87, .316,.142, .17,.96,-.73,.39,.7,.49],
 [.63,.182,-.238,.383, .796,-.251,.56, .502,.172, .09,.89,-.47,.22,.77,.45],
 [.728,.194,-.298,.316, .861,-.343,.383, .611,.155, .321,.85,-.228,.09,.698,.34],
 [.87,.036,-.299,.392, .55,.371,.718, .201,.063, .168,.68,-.463,.116,.51,.135],
 [1,...guard.slice(1)]];
function sample(t,out){
 let k=0;
 while(k<path.length-2&&path[k+1][0]<t)++k;
 const a=path[k-1],b=path[k],c=path[k+1],d=path[k+2],span=c[0]-b[0],u=(t-b[0])/span;
 const blend=u*u*(3-2*u),enter=u*(1-u)*(1-u)*span,leave=u*u*(u-1)*span;
 for(let j=1;j<b.length;j++){
  const m=a?(c[j]-a[j])/(c[0]-a[0]):0,n=d?(d[j]-b[j])/(d[0]-b[0]):0;
  out[j]=b[j]+(c[j]-b[j])*blend+m*enter+n*leave
 }
}
export function saberPose(group,bones,socket,base){
 const v=(x,y,z)=>new T.Vector3(x,y,z),q=()=>new T.Quaternion(),m=new T.Matrix4(),inv=m.clone();
 const source=v(),dest=v(),across=v(),front=v(),top=v(),out=q(),parent=q(),tmp=q(),U=v(0,1,0),X=v(1,0,0);
 const mid=v(),axis=v(),footLine=v(),knee=v(),keys=new Float64Array(15);
 function pos(node,pt){return pt.setFromMatrixPosition(node.matrixWorld).applyMatrix4(inv)}
 function rotation(node,rot){return rot.setFromRotationMatrix(m.extractRotation(m.multiplyMatrices(inv,node.matrixWorld)))}
 function frame(target,aim,thumb){
  front.copy(aim).normalize();across.crossVectors(front,thumb).normalize();
  return target.setFromRotationMatrix(m.makeBasis(across,front,top.crossVectors(across,front)))
 }
 function turn(node,child,line){
  source.copy(child.position).normalize().applyQuaternion(node.quaternion);
  dest.copy(line).normalize().applyQuaternion(tmp.copy(parent).invert());
  node.quaternion.premultiply(tmp.setFromUnitVectors(source,dest));
  parent.multiply(node.quaternion)
 }
 const link=v(),pole=v(),lower=v();
 function chain(side,arm){
  const root=bones[side+(arm?'Arm':'UpLeg')],joint=bones[side+(arm?'ForeArm':'Leg')],tip=bones[side+(arm?'Hand':'Foot')];
  return {root,joint,tip,start:v(),goal:v(),rot:q(),a:joint.position.length(),b:tip.position.length()}
 }
 // Two-link law of cosines with a consistent anatomical bend plane.
 // End rotation is independent of the elbow or knee bend.
 function solve({root,joint,tip,start,goal,rot,a,b},x,y,z,swivel=0){
  link.subVectors(goal,start);
  const d=Math.min(a+b-.001,Math.max(.055,link.length()));
  link.normalize();pole.set(x,y,z).addScaledVector(link,-pole.dot(link)).normalize();
  if(swivel)pole.applyAxisAngle(link,swivel);
  const f=(a*a+d*d-b*b)/(2*d);
  pole.multiplyScalar(Math.sqrt(Math.max(0,a*a-f*f))).addScaledVector(link,f);
  lower.copy(link).multiplyScalar(d).sub(pole);
  rotation(root.parent,parent);
  turn(root,joint,pole);turn(joint,tip,lower);
  tip.quaternion.copy(parent).invert().multiply(rot)
 }
 const sides=['Right','Left'].map((side,i)=>{
  const sign=i?1:-1,leg=chain(side,false),arm=chain(side,true),hand=side+'Hand';
  const grip=v().fromArray(socket);if(i)grip.x*=-1;
  const thumb=v().subVectors(bones[hand+'Index1'].position,bones[hand+'Pinky1'].position);
  const bind=frame(q(),bones[hand+'Middle1'].position,thumb).invert();
  const fingers=[];
  for(const [bone,,rest] of base){
   if(!bone.name.startsWith(hand)||bone===arm.tip)continue;
   const flex=bone.name.includes('Thumb')?[0,.2,.33,.43]:[0,.68,1.01,.59];
   const bend=flex[Number(bone.name.slice(-1))];
   if(bend)fingers.push([bone,rest.clone().multiply(q().setFromAxisAngle(X,-bend))])
  }
  return {leg,arm,sign,grip,bind,fingers,bend:v()}
 });
 const scale=(sides[0].arm.a+sides[0].arm.b)/.523;
 // Rotate around the actor's axes, respecting each bone's native GLB basis.
 function twist(node,yaw,pitch){
  rotation(node.parent,parent);
  out.setFromAxisAngle(U,yaw).multiply(tmp.setFromAxisAngle(X,pitch));
  node.quaternion.premultiply(tmp.copy(parent).invert().multiply(out).multiply(parent));
  node.updateWorldMatrix(false,false)
 }
 const ease=T.MathUtils.smootherstep;
 const hips=bones.Hips,target=v(),direction=v(),offset=v(),central=v();
 function body(t,planted){
  const yaw=keys[7],pitch=keys[8];
  const load=planted*ease(t,0,.24)*(1-ease(t,.26,.55));
  const rush=planted*ease(t,.17,.53)*(1-ease(t,.68,1));
  const step=planted*ease(t,.1,.45)*(1-ease(t,.69,1));
  const hip=rush*.152-load*.099;
  if(step||load||rush){
   // Preserve the sampled knee plane as the feet leave and re-enter
   // the stride. The rear sole remains planted for the entire cut.
   for(const {leg,sign,bend} of sides){
    pos(leg.tip,leg.goal);rotation(leg.tip,leg.rot);pos(leg.root,leg.start);
    footLine.subVectors(leg.goal,leg.start).normalize();
    pos(leg.joint,bend).sub(leg.start);
    bend.addScaledVector(footLine,-bend.dot(footLine)).normalize();
    bend.lerp(knee.set(sign*.204,0,1),ease(Math.max(step,load,rush),0,.6));
    if(sign>0){
     leg.goal.x+=step*.074;leg.goal.z+=step*.157;
     leg.goal.y+=.039*planted*Math.sin(Math.PI*(ease(t,.1,.45)+ease(t,.69,1)))**2
    }
   }
   pos(hips,target);
   target.x+=.032*rush-.028*load;target.y-=.054*rush+.028*load+.014*step;target.z+=.084*rush-.009*load;
   hips.position.copy(target).applyMatrix4(m.multiplyMatrices(inv,hips.parent.matrixWorld).invert());
   twist(hips,hip,0);
   for(const {leg,bend} of sides){
    leg.root.updateWorldMatrix(false,false);pos(leg.root,leg.start);
    solve(leg,bend.x,bend.y,bend.z)
   }
  }
  twist(bones.Spine02,(yaw-hip)*.28,pitch*.3);
  twist(bones.Spine01,(yaw-hip)*.37,pitch*.37);
  twist(bones.Spine,(yaw-hip)*.35,pitch*.33);
  twist(bones.neck,-yaw*.39,-pitch*.38);
  twist(bones.Head,-yaw*.43,-pitch*.43);
 }
 return (phase,planted)=>{
  const t=T.MathUtils.clamp(phase,0,1);
  sample(t,keys);inv.copy(group.matrixWorld).invert();
  body(t,planted);
  mid.set(0,0,0);
  for(const {arm} of sides){
   arm.root.parent.updateWorldMatrix(false,false);arm.root.updateWorldMatrix(false,false);
   mid.add(pos(arm.root,arm.start))
  }
  mid.multiplyScalar(.5);
  central.set(keys[1],keys[2],keys[3]).multiplyScalar(scale).add(mid);
  axis.set(keys[4],keys[5],keys[6]).normalize();
  // Keep the guard below the emitter and the support above the pommel.
  // Different statures retain the physical diameter and length of the hilt.
  const spread=.042/group.scale.x;
  const poleFrame=out.setFromUnitVectors(U,axis);
  for(const {arm,sign,grip,bind,fingers} of sides){
   const az=keys[sign<0?9:11],tilt=keys[sign<0?10:12],cos=Math.cos(tilt);
   direction.set(Math.sin(az)*cos,Math.sin(tilt),Math.cos(az)*cos).applyQuaternion(poleFrame);
   frame(arm.rot,direction,axis).multiply(bind);
   offset.copy(grip).applyQuaternion(arm.rot);
   arm.goal.copy(central).addScaledVector(axis,-sign*spread).sub(offset);
   for(const [bone,rot] of fingers)bone.quaternion.copy(rot)
  }
  // Pull both grips back by the same amount at maximum reach.
  for(const {arm} of sides){
   const excess=arm.goal.distanceTo(arm.start)-(arm.a+arm.b-.015);
   if(excess>0){
    target.subVectors(arm.start,arm.goal).setLength(excess);
    for(const other of sides)other.arm.goal.add(target)
   }
  }
  for(const {arm,sign} of sides)solve(arm,.83*sign,-1,-.43,keys[sign<0?13:14]);
  group.updateWorldMatrix(false,true);
  return axis
 }
}
