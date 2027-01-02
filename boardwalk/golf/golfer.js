import {T,V,group,cos,sin,PI} from './craft.js';
import {surface143} from './terrain143.js'
import {cap,r} from './greens.js';
import {golfball,putter,gripPoint,shaftAxis} from './equipment.js'
export {golfball,putter}
const axisX=V(1,0,0),axisZ=V(0,0,1),Q=()=>new T.Quaternion();
const ease=t=>{const u=cap(t);return u*u*(3-2*u)}
const digits=['Index','Middle','Ring','Pinky']
const wristSpace=new WeakMap()
function turn(b,child,d){
 const q=b.getWorldQuaternion(Q()),a=child.position.clone().applyQuaternion(q).normalize(),adj=Q().setFromUnitVectors(a,d.normalize());
 b.quaternion.copy(b.parent.getWorldQuaternion(Q()).invert().multiply(adj).multiply(q));b.updateWorldMatrix(false,true)
}
function basis(a,b){
 const y=a.clone().normalize(),x=y.clone().cross(b).normalize()
 return Q().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,x.clone().cross(y)))
}
// A single rigid gauge drives both hands and the forged shaft. S runs
// toward the butt, N points out the back of the hand, B follows finger curl.
function hold(actor,side,club,height,dorsal,angle,weight=1,elbow){
 if(weight<=0)return
 const bone=actor.bones,name=side+'Hand',hand=bone[name],arm=bone[side+'Arm'],fore=bone[side+'ForeArm'],sign=side==='Left'?1:-1
 if(!hand||!bone[name+'Middle1'])return
 const L=actor.height/1.8,scale=hand.getWorldScale(V()),S=shaftAxis().transformDirection(club.matrixWorld)
 const center=club.localToWorld(gripPoint(height))
 const N=dorsal.clone().addScaledVector(S,-dorsal.dot(S)).normalize(),B=V().crossVectors(S,N).multiplyScalar(sign)
 const contact=ease((weight-.68)/.32)
 if(weight<1)center.addScaledVector(N,.11*(1-contact)*L)
 const parts=weight<1?[arm,fore,...Object.keys(bone).filter(n=>n.startsWith(name)).map(k=>bone[k])].map(o=>[o,o.position.clone(),o.quaternion.clone()]):null
 let shape=wristSpace.get(hand)
 if(!shape){
  const middle=bone[name+'Middle1'].position.clone(),spread=bone[name+'Index1'].position.clone().sub(bone[name+'Pinky1'].position)
  shape={middle,rotation:basis(middle,spread).invert()};wristSpace.set(hand,shape)
 }
 const forward=S.clone().multiplyScalar(-cos(angle)).addScaledVector(B,sin(angle)).addScaledVector(N,-.16)
 const spread=B.clone().multiplyScalar(-cos(angle)).addScaledVector(S,-sin(angle))
 const goal=basis(forward,spread).multiply(shape.rotation)
 const wrist=center.clone().addScaledVector(N,.031*L).addScaledVector(B,-.006*L)
  .sub(shape.middle.clone().multiply(scale).applyQuaternion(goal))
 const shoulder=arm.getWorldPosition(V()),el=fore.getWorldPosition(V()),k=el.distanceTo(shoulder),l=hand.getWorldPosition(V()).distanceTo(el)
 const v=wrist.sub(shoulder),d=cap(v.length(),Math.abs(k-l)+.0001,k+l-.00005),z=v.normalize()
 const pole=(elbow||V(sign*.37,-.55,-1)).applyQuaternion(actor.group.getWorldQuaternion(Q()))
 pole.addScaledVector(z,-pole.dot(z)).normalize()
 const along=(k*k+d*d-l*l)/(2*d),off=pole.multiplyScalar(Math.sqrt(Math.max(0,k*k-along*along))).addScaledVector(z,along)
 const down=z.clone().multiplyScalar(d).sub(off)
 turn(arm,fore,off);turn(fore,hand,down)
 // Share rotation with the forearm rather than corkscrewing the wrist.
 const pre=fore.getWorldQuaternion(Q()),delta=goal.clone().multiply(pre.clone().invert()),spin=down.normalize()
 spin.multiplyScalar(spin.dot(V(delta.x,delta.y,delta.z)))
 const twist=new T.Quaternion(spin.x,spin.y,spin.z,delta.w).normalize()
 const combined=Q().slerp(twist,.58).multiply(pre)
 fore.quaternion.copy(arm.getWorldQuaternion(Q()).invert().multiply(combined))
 hand.quaternion.copy(combined.invert().multiply(goal));hand.updateWorldMatrix(true,true)
 const carry=angle>1,small=actor.group.userData.avatar70==='female'
 const clearance=carry?((small?-.00042:.00211)+.014*(club.scale.x/L-1)):0
 const handInv=hand.matrixWorld.clone().invert()
 // The little finger is nearest the cap, the index points down the shaft.
 // Flex around the tapered handle at each joint, preserving bone lengths.
 for(let i=0;i<4;i++){
  const n=name+digits[i],base=bone[n+'1']
  const line=center.clone().addScaledVector(S,[-.025,-.006,.013,.031][i]*L)
  const at=line.clone().addScaledVector(N,([.029,.031,.030,.027][i]+clearance)*L).addScaledVector(B,[-.010,-.006,-.002,.001][i]*L)
  base.position.copy(at).applyMatrix4(handInv);base.updateWorldMatrix(false,true)
  for(let j=1;j<3;j++){
   const first=bone[n+j],second=bone[n+(j+1)],p=first.getWorldPosition(V())
   const l=second.getWorldPosition(V()).distanceTo(p),offset=p.clone().sub(line)
   const x=offset.dot(N),z=offset.dot(B),d=Math.hypot(x,z)
   const radius=((j===1?.0275:.024)+clearance)*L,drop=(j===1?.009:.0035)*L*cos(angle)
   const a=Math.atan2(z,x)+Math.acos(cap((d*d+radius*radius-l*l+drop*drop)/(2*d*radius),-1,1))
   line.addScaledVector(S,-drop)
   const end=line.clone().addScaledVector(N,radius*cos(a)).addScaledVector(B,radius*sin(a))
   turn(first,second,end.sub(p))
  }
  const tip=bone[n+'3'],p=tip.getWorldPosition(V()).sub(line),a=Math.atan2(p.dot(B),p.dot(N))+.42
  distal(tip,B.clone().multiplyScalar(cos(a)).addScaledVector(N,-sin(a)))
 }
 // Thumb runs down the flat face, opposite the curling fingertips.
 const root=bone[name+'Thumb1'],joint=bone[name+'Thumb2'],end=bone[name+'Thumb3']
 if(root&&joint&&end){
  const pad=center.clone().addScaledVector(S,(carry?-.025:.026)*L).addScaledVector(N,.019*L).addScaledVector(B,(carry?(small?-.0245:-.027):- .024)*L)
  root.position.copy(pad).applyMatrix4(handInv);root.updateWorldMatrix(false,true)
  turn(root,joint,S.clone().negate().addScaledVector(N,carry?-1.4:-.54))
  turn(joint,end,S.clone().negate().addScaledVector(N,carry?-2.2:-.38).addScaledVector(B,.11))
  distal(end,S.clone().negate().addScaledVector(N,carry?-1.2:-.15))
 }
 if(parts)for(const [o,p,q] of parts){
  const blend=o===arm||o===fore||o===hand?ease(weight/.68):contact
  o.position.lerp(p,1-blend);o.quaternion.slerp(q,1-blend)
 }
 arm.updateWorldMatrix(false,true)
}
function distal(tip,direction){
 const orig=tip.getWorldQuaternion(Q()),v=tip.position.clone().applyQuaternion(orig).normalize()
 tip.quaternion.copy(tip.parent.getWorldQuaternion(Q()).invert().multiply(Q().setFromUnitVectors(v,direction.normalize())).multiply(orig))
}
export async function newActor(look={},signal){
 const {createAvatar}=await import('../avatars/actor.js');
 const a=await createAvatar({...look,island70:{body:'male',hair:2,facial:'stubble',...look.island70}},signal,{pause124:()=>new Promise(r=>setTimeout(r,0))});
 for(let i=0;i<8;i++)a.update(.033,0,0,null);
 return a
}
// Apply a local contact correction once to the putting double, never to
// the shared mesh or walking avatar. Grasped fingers remain rigid relative
// to the putter, so this needs no per-frame vertex work or shader patch.
function seatGrip(actor,club){
 const man=actor.man,original=man?.geometry
 if(!original?.attributes?.skinWeight)return
 const {position:p,skinWeight:w,skinIndex:k}=original.attributes,bones=man.skeleton.bones
 const fingers=bones.map(b=>/^(Left|Right)Hand/.test(b.name))
 const toClub=club.matrixWorld.clone().invert().multiply(man.matrixWorld)
 const boneMatrices=bones.map((bone,i)=>toClub.clone().multiply(man.bindMatrixInverse).multiply(bone.matrixWorld).multiply(man.skeleton.boneInverses[i]).multiply(man.bindMatrix))
 const m=new T.Matrix4(),v=V(),fit=[],near=[]
 for(let i=0;i<p.count;i++){
  if(!fingers[k.getX(i)])continue
  const a=m.elements
  a.fill(0)
  for(let j=0;j<4;j++){
   const weight=w.getComponent(i,j)
   if(!weight)continue
   const b=boneMatrices[k.getComponent(i,j)].elements
   for(let t=0;t<16;t++)a[t]+=weight*b[t]
  }
  v.fromBufferAttribute(p,i).applyMatrix4(m)
  if(v.y<.622||v.y>.95)continue
  // Normal plane of the inclined shaft. Account for the grip taper
  // and leave clearance for the curved surface between mesh vertices.
  const u=cap((v.y-.645)/.275),radius=.0128+.0029*u-.00091*sin(u*PI)+.00047
  const dx=v.x+.005,dz=(v.z+.187+.24*(v.y-.647))*.9723873
  const len=Math.hypot(dx,dz)
  if(len>radius+.028||len<1e-8)continue
  const delta=len-radius,stretch=1+.5*(Math.sqrt(delta*delta+.00000034)-delta)/len
  const pt=near[i]={i,v:v.clone(),inv:m.clone().invert(),x:dx*stretch,z:dz*stretch,radius}
  fit.push(pt)
 }
 if(!fit.length)return
 // Checking the vertices alone misses a long triangle spanning the shaft.
 // Fit its nearest edge to a common tangent plane, then settle the neighbours.
 const index=original.index,faces=[]
 if(index)for(let i=0;i<index.count;i+=3){
  const a=near[index.getX(i)]
  if(!a)continue
  const b=near[index.getX(i+1)],c=near[index.getX(i+2)]
  if(b&&c)faces.push([a,b,c])
 }
 for(let pass=0;pass<4;pass++){
  let moved=false
  for(const tri of faces){
   let best=Infinity,nx=0,nz=0
   for(let k=0;k<3;k++){
    const a=tri[k],b=tri[(k+1)%3],dx=b.x-a.x,dz=b.z-a.z
    const u=cap(-(a.x*dx+a.z*dz)/(dx*dx+dz*dz+1e-16))
    const x=a.x+u*dx,z=a.z+u*dz,d=x*x+z*z
    if(d<best){best=d;nx=x;nz=z}
   }
   if(best<1e-12||best>.017*.017)continue
   const dist=Math.sqrt(best);nx/=dist;nz/=dist
   for(const a of tri){
    const gap=a.radius-a.x*nx-a.z*nz
    if(gap>.000005){a.x+=nx*gap;a.z+=nz*gap;moved=true}
   }
  }
  if(!moved)break
 }
 const local=original.clone(),dst=local.attributes.position
 for(const {i,v,x,z,inv} of fit){
  const dv=z-(v.z+.187+.24*(v.y-.647))*.9723873
  v.x=x-.005;v.y+=.233373*dv;v.z+=.9723873*dv
  v.applyMatrix4(inv)
  if(Number.isFinite(v.x+v.y+v.z))dst.setXYZ(i,v.x,v.y,v.z)
 }
 dst.needsUpdate=true;man.geometry=local
 const release=actor.dispose
 actor.dispose=function(){
  if(man.geometry===local){man.geometry=original;local.dispose()}
  return release.call(actor)
 }
}
// One test per ball position, independent of aim. A clear flat patch
// needs no per-shoe survey when the player turns or the network updates.
function unevenLie(h,x,z,reach){
 if(x-reach<-h.apron||h.ramps.some(([a,b])=>x+reach>a&&x-reach<b))return true
 for(const b of h.bounds){
  const u=x-b.ax,v=z-b.az,t=cap((u*b.dx+v*b.dz)*b.inv)
  if((u-t*b.dx)**2+(v-t*b.dz)**2<reach*reach)return true
 }
 return false
}
export function address(parent,actor){
 const base=group(parent),A=actor.group,b=actor.bones,scale=actor.height/1.8
 const female=A.userData.avatar70==='female',depth=(female?.365:.412)*scale
 base.add(A);A.position.set(0,0,-depth);A.rotation.set(0,0,0)
 const pivot=group(base,-r-.00001*scale,1.28*scale,0),club=putter(pivot,parent)
 club.scale.setScalar(scale);club.position.y=-1.28*scale+.0007
 base.updateWorldMatrix(true,true)
 const body=A.getWorldQuaternion(Q())
 const bend=(bone,amount,axis=axisX)=>{
  const orig=bone.getWorldQuaternion(Q())
  const q=Q().setFromAxisAngle(axis.clone().applyQuaternion(body),amount)
  bone.quaternion.copy(bone.parent.getWorldQuaternion(Q()).invert().multiply(q).multiply(orig));bone.updateWorldMatrix(false,true)
 }
 // Plant once after the hip hinge. Preserve those ankle and knee
 // transforms throughout the stroke, including replayed remote shots.
 const hinge=.464
 bend(b.Hips,hinge)
 for(const side of ['Left','Right']){
  const s=side==='Left'?1:-1,thigh=b[side+'UpLeg'],shin=b[side+'Leg'],shoe=b[side+'Foot']
  bend(thigh,.119-hinge);bend(thigh,s*.088,axisZ)
  bend(shin,-.237);bend(shoe,.118);bend(shoe,-s*.088,axisZ)
  // The idle pose loads one leg more than the other. Keep each ankle
  // and sole in place, but direct the knee toward its own toes before
  // the kerb solver inherits (and amplifies) the bend direction.
  const hip=thigh.getWorldPosition(V()),knee=shin.getWorldPosition(V()),foot=shoe.getWorldPosition(V())
  const sole=shoe.getWorldQuaternion(Q()),axis=foot.clone().sub(hip).normalize()
  const forward=b[side+'ToeBase'].getWorldPosition(V()).sub(foot)
  forward.addScaledVector(axis,-forward.dot(axis)).normalize()
  const thighDir=knee.sub(hip),along=axis.dot(thighDir)
  const offset=thighDir.addScaledVector(axis,-along).length()
  const goal=hip.clone().addScaledVector(axis,along).addScaledVector(forward,offset)
  turn(thigh,shin,goal.clone().sub(hip));turn(shin,shoe,foot.sub(goal))
  shoe.quaternion.copy(shin.getWorldQuaternion(Q()).invert().multiply(sole));shoe.updateWorldMatrix(false,true)
 }
 actor.plantPutt151()
 const restore=[],legs=[]
 for(const o of Object.values(b))if(o?.isBone){
  const list=/^(Left|Right)(UpLeg|Leg|Foot)$/.test(o.name)?legs:restore
  list.push([o,o.quaternion.clone(),o.position.clone()])
 }
 function pose(rad=0){
  for(let [o,q,p] of restore){o.quaternion.copy(q);o.position.copy(p)}
  pivot.rotation.z=rad
  base.updateWorldMatrix(true,true)
  A.getWorldQuaternion(body)
  // Hip hinge and soft knees, quiet neck. The shoulders rock on the same
  // pendulum as the club, with a slight trail-side drop for the lower hand.
  bend(b.Spine02,.055);bend(b.Spine01,.048);bend(b.Spine,.041)
  bend(b.neck,.224);bend(b.Head,.165)
  bend(b.Spine,.09+rad*.74,axisZ)
  bend(b.neck,-.08-rad*.69,axisZ);bend(b.Head,-.01-rad*.05,axisZ)
  for(let side of ['Left','Right']){
   const s=side==='Left'?1:-1
   hold(actor,side,club,s>0?.853:.782,V(s,0,0).transformDirection(club.matrixWorld),.405,1,V(s*.91,-.44,-1))
  }
  A.updateWorldMatrix(true,true)
  actor.dressPutt151(rad)
 }
 let lastAngle,lastHole,lastX,lastZ,lastHeading,uneven=false
 const up=V(0,1,0),normal=V(),heading=Q(),incline=Q()
 const support={ground:0,sole707(x,z){
  const top=surface143(x,z,this.ground)?.[0]
  return top!=null&&top<=this.ground+.26?top:-Infinity
 }}
 function place(h,pos,angle,rad=0){
  const [u,v]=pos,newLie=lastHole!==h||lastX!==u||lastZ!==v,moved=newLie||angle!==lastHeading
  const reset=uneven
  if(newLie)uneven=unevenLie(h,u,v,.74*scale)
  if(moved){
   lastHole=h;lastX=u;lastZ=v;lastHeading=angle
   const f=h.floor(u,v),c=cos(angle),s=sin(angle)
   // A stable three-point support plane through both shoes and the ball.
   // Pivot about the ball centre so a change of lie cannot pull the face away.
   const at=(a,b)=>{
    const x=u+a*c-b*s,z=v+a*s+b*c
    if(h.enclose(x,z))return h.floor(x,z)-f
    const [X,Y,Z]=h.world(x,z)
    const surface=surface143(X,Z,Y+f+.009)?.[0]??.055
    // Let the knees take a raised edge instead of tipping the club.
    return cap(surface-Y-f-.009,-.145,0)
   }
   const w=.158*scale,left=at(w,-depth),right=at(-w,-depth)
   normal.set(cap((right-left)/(2*w),-.39,.39),1,cap((right+left)/(2*depth),-.39,.39)).normalize()
   heading.setFromAxisAngle(up,-(h.a+angle));incline.setFromUnitVectors(up,normal)
   base.quaternion.copy(heading).multiply(incline)
   base.position.set(...h.pos(u,v,f+r+.009)).addScaledVector(normal.applyQuaternion(heading),-r)
   if(reset)for(const [o,q] of legs)o.quaternion.copy(q)
  }
  if(rad!==lastAngle){pose(rad);lastAngle=rad}
  else if(moved)base.updateWorldMatrix(true,true)
  if(moved&&(uneven||reset)){
   support.ground=base.matrixWorld.elements[13]
   actor.supportPutt151(uneven?support:null)
  }
 }
 pose(0);lastAngle=0;base.updateMatrixWorld(true)
 seatGrip(actor,club)
 return {base,pose,place,club,actor}
}
export function swing(t,power){
 const q=cap(power/100),b=.065*q+.308*q**1.17
 // The player owns every millimetre of the draw. Waiting and network
 // round-trips leave the held pose untouched until the timed forward arc.
 const down=.224-.084*q,through=down*1.09
 if(t<=-down)return -b
 if(t<0)return b*sin(t*PI/(2*down))
 if(t<through)return 1.09*b*sin(t*PI/(2*through))
 return 1.09*b*(1-ease((t-through-.105)/.59))
}
export function ballAt(ball,h,p,frames){
 const [,x,y,z]=p
 ball.position.set(...h.pos(x,z,y+.009))
 ball.rotation.y=-h.a
 ball.userData.roll(p,frames,Math.abs(y-h.floor(x,z)-r)>.014)
}
const upright=Q().setFromUnitVectors(shaftAxis(),V(0,1,0))
function align(S,N){
 S.normalize();N.addScaledVector(S,-N.dot(S)).normalize()
 return Q().setFromRotationMatrix(new T.Matrix4().makeBasis(N,S,N.clone().cross(S))).multiply(upright)
}
const receiving=.787,offering=.686
function carryFrame(actor,pace=0,stride=0,air=0,settle=0){
 const A=actor.group,body=A.getWorldQuaternion(Q()),scale=actor.height/1.8
 const chest=A.worldToLocal(actor.bones.Spine.getWorldPosition(V()))
 const wave=pace*sin(stride),pulse=pace*sin(2*stride-.5)
 const point=A.localToWorld(chest.add(V(.004+.018*wave,-.179+.012*pulse+.039*air-.023*settle,.234+.022*pace+.019*air).multiplyScalar(scale/A.scale.y)))
 const S=V(-.526-.036*wave-.062*air,-.87+.021*pulse,.151+.037*wave-.055*air+.036*settle)
 const N=V(.154-.044*wave,.095,1)
 return {q:body.multiply(align(S,N)),point}
}
function setClub(club,frame,scale){
 const P=club.parent
 club.scale.setScalar(scale)
 club.quaternion.copy(P.getWorldQuaternion(Q()).invert()).multiply(frame.q)
 club.position.copy(P.worldToLocal(frame.point)).sub(gripPoint(receiving).multiplyScalar(scale).applyQuaternion(club.quaternion))
 club.visible=true;club.updateWorldMatrix(false,true)
}
export function carry(actor,club,pace,stride,air,settle){
 const frame=carryFrame(actor,pace,stride,air,settle)
 setClub(club,frame,actor.height/1.8)
 hold(actor,'Left',club,receiving,axisX.clone().applyQuaternion(frame.q),1.52,1,V(.58,-.92,-.64))
}
export function handover(actor,clerk,club,t){
 const reach=ease((t-.055)/.33),release=1-ease((t-.48)/.15),retreat=ease((t-.61)/.39)
 const scale=actor.height/1.8,target=carryFrame(actor)
 // For the transfer the blade faces out over the counter. Both players
 // take the same handle, with a short overlap before the clerk lets go.
 const extend=ease(t/.37)
 const C=clerk.group,point=C.localToWorld(V(-.422,1.186+.053*sin(PI*extend),.397+.16*extend))
 const q=C.getWorldQuaternion(Q()).multiply(align(V(-1,-.09,.09),V(.08,1,.22)))
 point.lerp(target.point,retreat);point.y+=.106*sin(PI*retreat)
 // Sweep outside the face on the way to the shoulder.
 const side=C.getWorldQuaternion(Q()).multiply(align(V(.10,-.876,.48),V(.134,-.52,-.95)))
 const mid=q.clone().slerp(side,retreat)
 q.copy(mid).slerp(side.slerp(target.q,retreat),retreat)
 setClub(club,{point,q},scale)
 const N=axisX.clone().applyQuaternion(q)
 hold(actor,'Left',club,receiving,N,1.52,reach,V(.83,-.76,-.18-.22*retreat))
 hold(clerk,'Right',club,offering,N,1.52,release,V(-.46,-.81,-.44))
}
