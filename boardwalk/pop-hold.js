// Shoulder a rifle with both hands on the ordinary standing pose. Runs after
// the avatar's own update, so breathing and clothing keep working. Only the
// spine, neck, head and arms are turned; the feet stay where they stand.
import * as T from './three.js?v=18a1fb25';
import {GRIP,FORE} from './pop-stand.js';
const V=(...a)=>new T.Vector3(...a),Q=()=>new T.Quaternion(),M=()=>new T.Matrix4(),UP=V(0,1,0);
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
export function rifleHold(model,female,seat=.05){
 const B=model.bones,G=model.group;
 const list=Object.values(B).filter(b=>/^(Spine|neck|Head$|(Left|Right)(Shoulder|Arm|ForeArm|Hand))/.test(b.name));
 const rows=list.map(b=>({b,pre:b.quaternion.clone(),wrote:Q(),on:false}));
 const palm=V().fromArray(female?[.0279,.1009,-.0169]:[.0252,.0976,-.0236]),points={Right:palm,Left:V(-palm.x,palm.y,palm.z)};
 const a=V(),b=V(),c=V(),x=V(),m=M(),q=Q(),p=Q(),r=Q();
 function frame(out,forward,thumb){
  a.copy(forward).normalize();x.crossVectors(a,thumb).normalize();
  return out.setFromRotationMatrix(m.makeBasis(x,a,b.crossVectors(x,a)))
 }
 const chains={};
 for(const side of ['Right','Left']){
  const n=side+'Hand',thumb=V().subVectors(B[n+'Index1'].position,B[n+'Pinky1'].position);
  const basis=frame(Q(),B[n+'Middle1'].position,thumb).invert(),fingers=[];
  for(const f of ['Index','Middle','Ring','Pinky','Thumb'])for(let i=1;i<=3;i++){
   const bone=B[n+f+i];if(!bone)continue;
   let flex=f==='Thumb'?[0,.20,.30,.38][i]:[0,.80,1.02,.62][i];
   if(side==='Right'&&f==='Index')flex=[0,.42,.70,.38][i];
   if(side==='Left')flex*=f==='Thumb'?.6:.74;
   fingers.push([bone,bone.quaternion.clone().multiply(Q().setFromAxisAngle(V(1,0,0),-flex)),bone.quaternion.clone()])
  }
  chains[side]={basis,fingers,base:B[side+'Arm'],elbow:B[side+'ForeArm'],hand:B[n]}
 }
 // Turn a bone about an axis given in world space.
 function twist(bone,axis,angle){
  if(!bone||!angle)return;
  bone.parent.matrixWorld.decompose(c,p,x);q.setFromAxisAngle(axis,angle);
  bone.quaternion.premultiply(p).premultiply(q).premultiply(p.invert());bone.updateWorldMatrix(false,true)
 }
 const src=V(),dst=V(),goal=V(),reach=V(),pole=V(),fore=V(),fw=V(),th=V(),parent=Q(),aim=Q(),inv=M(),g0=Q(),keep=[Q(),Q(),Q()];
 function turn(bone,child,d){
  src.copy(child.position).applyQuaternion(bone.quaternion).normalize();
  dst.copy(d).normalize().applyQuaternion(r.copy(parent).invert());
  bone.quaternion.premultiply(r.setFromUnitVectors(src,dst));parent.multiply(bone.quaternion)
 }
 // spot, forward and thumb are in the rifle's frame; the hand is solved in the avatar's.
 function arm(side,gun,spot,forward,thumb,elbow,weight){
  if(weight<=0)return;
  const k=chains[side],{base,elbow:bend,hand}=k;
  keep[0].copy(base.quaternion);keep[1].copy(bend.quaternion);keep[2].copy(hand.quaternion);
  G.matrixWorld.decompose(c,g0,x);g0.invert();inv.copy(G.matrixWorld).invert();
  gun.matrixWorld.decompose(c,q,x);q.premultiply(g0);
  fw.fromArray(forward).applyQuaternion(q);th.fromArray(thumb).applyQuaternion(q);
  goal.fromArray(spot).applyMatrix4(gun.matrixWorld).applyMatrix4(inv);
  frame(aim,fw,th).multiply(k.basis);goal.sub(dst.copy(points[side]).applyQuaternion(aim));
  const from=fore.setFromMatrixPosition(base.matrixWorld).applyMatrix4(inv);
  base.parent.matrixWorld.decompose(c,parent,x);parent.premultiply(g0);
  reach.subVectors(goal,from);
  const upper=bend.position.length(),lower=hand.position.length(),d=Math.max(.06,Math.min(upper+lower-.004,reach.length()));
  reach.normalize();pole.fromArray(elbow).applyQuaternion(q);pole.addScaledVector(reach,-pole.dot(reach)).normalize();
  const along=(upper*upper+d*d-lower*lower)/(2*d);
  pole.multiplyScalar(Math.sqrt(Math.max(0,upper*upper-along*along))).addScaledVector(reach,along);
  fore.copy(reach).multiplyScalar(d).sub(pole);
  turn(base,bend,pole);turn(bend,hand,fore);hand.quaternion.copy(parent).invert().multiply(aim);
  if(weight<1){base.quaternion.slerp(keep[0],1-weight);bend.quaternion.slerp(keep[1],1-weight);hand.quaternion.slerp(keep[2],1-weight)}
  for(const [bone,close,open] of k.fingers)bone.quaternion.copy(open).slerp(close,weight);
  base.updateWorldMatrix(false,true)
 }
 const dir=V(),right=V(),pocket=V(),axis=V(),nose=V();
 const api={
  // Put back the plain pose if the avatar was not updated since last time.
  begin(){for(const w of rows){if(w.on&&w.b.quaternion.equals(w.wrote))w.b.quaternion.copy(w.pre);w.pre.copy(w.b.quaternion)}},
  end(){for(const w of rows){w.wrote.copy(w.b.quaternion);w.on=true}},
  // Face the target and settle the cheek. Returns the shoulder pocket.
  body(target,up,stoop=0){
   G.updateWorldMatrix(true,true);
   B.RightArm.getWorldPosition(pocket);dir.subVectors(target,pocket).normalize();
   axis.set(0,0,1).transformDirection(G.matrixWorld);
   const yaw=wrap(Math.atan2(dir.x,dir.z)-Math.atan2(axis.x,axis.z)),pitch=Math.asin(dir.y);
   right.crossVectors(dir,UP).normalize();const s=G.matrixWorld.elements[5];
   const spare=.50*Math.sign(yaw)*Math.min(1,Math.abs(yaw)/.5),swing=yaw-spare;
   // Stay bladed: the support shoulder leads. The waist only follows the aim.
   for(const n of ['Spine02','Spine01','Spine'])twist(B[n],UP,(spare*.05+swing*.30)*up);
   twist(B.Spine02,right,-.055*up-.20*stoop);twist(B.Spine01,right,-.13*stoop);twist(B.Spine,right,(-.035+pitch*.34)*up-.08*stoop);
   twist(B.RightShoulder,dir,-.17*up);twist(B.LeftShoulder,UP,-.22*up);
   twist(B.neck,UP,(spare*.40+swing*.04)*up);twist(B.neck,right,-.19*up);twist(B.neck,dir,.10*up);
   twist(B.Head,UP,(spare*.42+swing*.04)*up);twist(B.Head,right,(pitch*.62-.05)*up);twist(B.Head,dir,.17*up);
   B.RightArm.getWorldPosition(pocket);
   return pocket.addScaledVector(right,-seat*s).addScaledVector(dir,.045*s).addScaledVector(UP,.078*s)
  },
  hands(gun,rightWeight,leftWeight){
   gun.updateWorldMatrix(true,false);
   // +X is the shooter's left. The grip hand is a handshake; the support
   // hand lies open under the fore-end with the thumb along the side.
   arm('Right',gun,[GRIP[0]-.004,GRIP[1]+.006,GRIP[2]-.004],[.16,-.20,1],[0,1,.30],[-.62,-1,-.18],rightWeight);
   arm('Left',gun,[FORE[0]+.002,FORE[1]+.022,FORE[2]-.02],[-.80,.12,.62],[.55,.35,.80],[.30,-1,-.10],leftWeight)
  }
 };
 return api
}
