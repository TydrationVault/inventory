import {T,V,group,mesh,bake,canvas,beam,panel,contour,sweep,iron,brass,cream,cos,sin,PI} from './craft.js';
import {cap,r,level} from './greens.js';
import {sample} from './shot.js';
import {golfball,putter} from './equipment.js'
export {golfball,putter}
const axisX=V(1,0,0),axisZ=V(0,0,1),Q=()=>new T.Quaternion();
function turn(b,child,d){
 const v=b.getWorldQuaternion(Q()),a=child.position.clone().applyQuaternion(v).normalize(),adj=Q().setFromUnitVectors(a,d.normalize());
 b.quaternion.copy(b.parent.getWorldQuaternion(Q()).invert().multiply(adj).multiply(v));b.updateWorldMatrix(false,true)
}
export function grip(actor,side,target,dir,up,across=null){
 const bone=actor.bones,name=side+'Hand',hand=bone[name],arm=bone[side+'Arm'],fore=bone[side+'ForeArm'],sign=side==='Left'?1:-1;
 const basis=(a,b)=>{let y=a.clone().normalize(),x=y.clone().cross(b).normalize();return Q().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,x.clone().cross(y)))};
 let local=basis(bone[name+'Middle1'].position,bone[name+'Index1'].position.clone().sub(bone[name+'Pinky1'].position));
 let goal=basis(dir,across?across.clone().cross(up).multiplyScalar(1).addScaledVector(up,-.28):up).multiply(local.invert());
 const L=actor.height/1.8,shaft=up.clone().normalize()
 const normal=across?across.clone().multiplyScalar(sign):V().crossVectors(shaft,dir).normalize().multiplyScalar(sign)
 const radial=normal.clone().cross(shaft).normalize().multiplyScalar(across?-sign:sign)
 const center=target.clone().addScaledVector(shaft,(across?0:.010)*L)
 const wrist=center.clone().addScaledVector(normal,(across?.021:.031)*L).addScaledVector(radial,(across?-.002:-.007)*L)
   .sub(bone[name+'Middle1'].position.clone().applyQuaternion(goal).multiply(hand.getWorldScale(V())))
 const a=arm.getWorldPosition(V()),k=fore.getWorldPosition(V()).distanceTo(a),l=hand.getWorldPosition(V()).distanceTo(fore.getWorldPosition(V())),v=wrist.sub(a),d=cap(v.length(),.08,k+l-.0004),z=v.normalize();
 let pole=across?V(sign*.093,-.42,-.90).applyQuaternion(actor.group.getWorldQuaternion(Q())):V(sign*.83,-.42,-.69).applyQuaternion(actor.group.getWorldQuaternion(Q()));pole.addScaledVector(z,-pole.dot(z)).normalize();
 let along=(k*k+d*d-l*l)/(2*d),off=pole.multiplyScalar(Math.sqrt(Math.max(0,k*k-along*along))).addScaledVector(z,along);
 const down=z.multiplyScalar(d).sub(off);turn(arm,fore,off);turn(fore,hand,down);
 if(across){
  const pre=fore.getWorldQuaternion(Q()),delta=goal.clone().multiply(pre.clone().invert())
  const spin=down.clone().normalize()
  const v=spin.multiplyScalar(spin.dot(V(delta.x,delta.y,delta.z)))
  const twist=new T.Quaternion(v.x,v.y,v.z,delta.w).normalize()
  const combined=Q().slerp(twist,.48).multiply(pre)
  fore.quaternion.copy(arm.getWorldQuaternion(Q()).invert().multiply(combined));fore.updateWorldMatrix(true,true)
 }
 hand.quaternion.copy(fore.getWorldQuaternion(Q()).invert().multiply(goal));
 hand.updateWorldMatrix(true,true)
 for(let n of ['Index','Middle','Ring','Pinky']){
  const digit=bone[name+n+1],knuckle=digit.getWorldPosition(V())
  if(across){
   const i=['Index','Middle','Ring','Pinky'].indexOf(n)
   // Seat the palm on a slant. Bias the fingertips round the back of the shaft.
   const contact=center.clone().addScaledVector(normal,[.023,.024,.024,.022][i]*L)
     .addScaledVector(radial,[-.009,-.004,.001,.005][i]*L)
     .addScaledVector(shaft,[.021,.005,-.011,-.026][i]*L)
   digit.position.copy(hand.worldToLocal(contact));digit.updateWorldMatrix(true,true)
   digit.getWorldPosition(knuckle)
  }
  const h=knuckle.clone().sub(center).dot(shaft)
  const line=center.clone().addScaledVector(shaft,h)
  for(let j=1;j<3;j++){
   const first=bone[name+n+j],second=bone[name+n+(j+1)]
   const p=first.getWorldPosition(V()),l=second.getWorldPosition(V()).distanceTo(p)
   const dx=p.clone().sub(line),x=dx.dot(normal),z=dx.dot(radial)
   const d=Math.hypot(x,z),radius=(across?(j===1?.0245:.0234):(j===1?.0249:.0228))*L
   const fall=across?Math.min(.8*l,Math.max(0,Math.sqrt(Math.max(0,l*l-(d-radius)**2))),(.008+['Index','Middle','Ring','Pinky'].indexOf(n)*.001)*L/(j===1?1:1.9)):0
   const arc=Math.acos(cap((d*d+radius*radius-l*l+fall*fall)/(2*d*radius),-1,1))
   const a=Math.atan2(z,x)+arc
   const end=line.clone().addScaledVector(shaft,-fall).addScaledVector(normal,radius*Math.cos(a)).addScaledVector(radial,radius*Math.sin(a))
   turn(first,second,end.sub(p));line.addScaledVector(shaft,-fall)
  }
  const distal=bone[name+n+3]
  if(across){
   const p=distal.getWorldPosition(V()).sub(line),a=Math.atan2(p.dot(radial),p.dot(normal))+.44
   const tip=radial.clone().multiplyScalar(Math.cos(a)).addScaledVector(normal,-Math.sin(a))
   const orig=distal.getWorldQuaternion(Q())
   const d=distal.position.clone().applyQuaternion(orig).normalize()
   distal.quaternion.copy(distal.parent.getWorldQuaternion(Q()).invert().multiply(Q().setFromUnitVectors(d,tip)).multiply(orig))
  }else distal.quaternion.multiply(Q().setFromAxisAngle(axisX,-.65))
 }
 if(!across)for(let i=1;i<=3;i++)bone[name+'Thumb'+i]?.quaternion.multiply(Q().setFromAxisAngle(axisX,[0,-.23,-.41,-.4][i]))
 hand.updateWorldMatrix(true,true)
 // Solve the thumb on the near side of the shaft, separately from finger curl.
 const root=bone[name+'Thumb1'],joint=bone[name+'Thumb2'],end=bone[name+'Thumb3']
 if(across&&root&&joint&&end){
  // Seat the thumb pad on the front face. Preserve the lengths of
  // the thumb segments and avoid a sharp flex at the distal joint.
  const thenar=center.clone().addScaledVector(shaft,.061*L).addScaledVector(normal,.017*L).addScaledVector(radial,-.018*L)
  root.position.copy(hand.worldToLocal(thenar));root.updateWorldMatrix(true,true)
  const pad=shaft.clone().negate().addScaledVector(normal,-.34).addScaledVector(radial,-.09)
  turn(root,joint,pad)
  turn(joint,end,shaft.clone().negate().addScaledVector(normal,-.23).addScaledVector(radial,-.07))
  const orig=end.getWorldQuaternion(Q())
  const d=end.position.clone().applyQuaternion(orig).normalize()
  const to=shaft.clone().negate().addScaledVector(normal,-.085).normalize()
  end.quaternion.copy(end.parent.getWorldQuaternion(Q()).invert().multiply(Q().setFromUnitVectors(d,to)).multiply(orig))
 }else if(root&&joint&&end){
  const p=root.getWorldPosition(V()),w=joint.getWorldPosition(V()),l1=w.distanceTo(p),l2=w.distanceTo(end.getWorldPosition(V()))
  const a=p.clone().sub(target).dot(shaft),centerline=target.clone().addScaledVector(shaft,a)
  const tip=centerline.clone().addScaledVector(normal,-.004*L).addScaledVector(radial,-.024*L)
  const horizontal=p.distanceTo(tip)
  tip.addScaledVector(shaft,-Math.min(.034*L,Math.sqrt(Math.max(0,(l1+l2-.001)**2-horizontal**2))))
  const u=tip.clone().sub(p),d=cap(u.length(),Math.abs(l1-l2)+.00001,l1+l2-.00001)
  u.normalize()
  const elbow=normal.clone().addScaledVector(radial,-.27)
  elbow.addScaledVector(u,-u.dot(elbow)).normalize()
  const along=(d*d+l1*l1-l2*l2)/(2*d)
  const knuckle=u.multiplyScalar(along).addScaledVector(elbow,Math.sqrt(Math.max(0,l1*l1-along*along)))
  turn(root,joint,knuckle);turn(joint,end,tip.sub(joint.getWorldPosition(V())))

 }
 hand.updateWorldMatrix(true,true)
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
export function address(parent,actor){
 const base=group(parent),A=actor.group,b=actor.bones,scale=actor.height/1.8;
 base.add(A);A.position.set(0,0,-(scale<.975?.436:.459)*scale);A.rotation.set(0,0,0);
 const clubSize=Math.max(.99,scale)
 const pivot=group(base,-r-.00001*clubSize,1.25*scale,0),club=putter(pivot);club.scale.setScalar(clubSize);club.position.y=-1.25*scale+.001;
 const restore=Object.values(b).filter(o=>o?.isBone).map(o=>[o,o.quaternion.clone(),o.position.clone()]);
 function pose(rad=0){
  for(let [o,q,p] of restore){o.quaternion.copy(q);o.position.copy(p)}
  pivot.rotation.z=rad;
  base.updateWorldMatrix(true,true);
  const bend=(bone,amount,axis=axisX)=>{
   const orig=bone.getWorldQuaternion(Q());
   const q=Q().setFromAxisAngle(axis.clone().applyQuaternion(A.getWorldQuaternion(Q())),amount);
   bone.quaternion.copy(bone.parent.getWorldQuaternion(Q()).invert().multiply(q).multiply(orig));bone.updateWorldMatrix(true,true)
  };
  // Hinge from the hips. Counter-rotate the femurs so the stance stays planted.
  const hinge=scale<.975?.407:.362
  bend(b.Hips,hinge);bend(b.Spine02,.129);bend(b.Spine01,.172);bend(b.Spine,.112)
  bend(b.neck,.096);bend(b.Head,.167);bend(b.Spine,.17,axisZ)
  // Rock the shoulder girdle around the upper sternum, with a quiet head.
  bend(b.Spine,rad*.58,axisZ);bend(b.Spine01,-rad*.062,axisZ)
  bend(b.neck,-rad*.712,axisZ);bend(b.Head,rad*.20,axisZ)
  for(let side of ['Left','Right']){
   let s=side==='Left'?1:-1;
   bend(b[side+'UpLeg'],.136-hinge);bend(b[side+'UpLeg'],s*.095,axisZ);
   bend(b[side+'Leg'],-.265);bend(b[side+'Foot'],.129);
   const gripY=s>0?.838:.773;
   grip(actor,side,club.localToWorld(V(-.005,gripY,-.187-.24*(gripY-.647))),V(-s*.20,-.99,.24).transformDirection(club.matrixWorld),V(0,1,-.24).transformDirection(club.matrixWorld),V(1,0,0).transformDirection(club.matrixWorld))
  }
  A.updateWorldMatrix(true,true)
 }
 let lastAngle
 function place(h,pos,angle,rad=0){
  const [x,y,z]=h.pos(...pos,h.floor(...pos)+.009);
  base.position.set(x,y,z);base.rotation.y=-(h.a+angle)
  // All grip targets are relative to the player's base. The solved
  // local pose remains valid while aiming or following the ball.
  if(rad!==lastAngle){pose(rad);lastAngle=rad}
 }
 // Align the contact mesh at address before the first backswing.
 pose(0);lastAngle=0;base.updateMatrixWorld(true)
 seatGrip(actor,club)
 return {base,pose,place,club,actor}
}
export function swing(t,power){
 const q=cap(power/100),b=.025+.339*q**1.18,n=.34+.16*q;
 // Shoulder pendulum. Take the putter away with quiet wrists and
 // accelerate through contact. The impact instant is shared with the ball.
 const down=.267-.096*q, through=down*1.08
 const ease=u=>.5-.5*cos(PI*cap(u))
 if(t< -down)return -b*ease((t+n+down)/n)
 if(t<0)return b*sin(t*PI/(2*down))
 if(t<through)return 1.08*b*sin(t*PI/(2*through))
 return 1.08*b*(1-ease((t-through-.105)/.59))
}
export function ballAt(ball,h,p){
 const [,x,y,z]=p;
 ball.position.set(...h.pos(x,z,y+.009));const prev=ball.userData.place
 if(!p[0]||!prev||prev[0]>=p[0])ball.userData.reset()
 else ball.userData.roll(x-prev[1],z-prev[2],y-h.floor(x,z)>r+.014)
 ball.userData.place=[p[0],x,z]
}
export function handover(actor,clerk,putter,t){
 const board=putter.parent,u=cap((t-.08)/.68),v=u*u*(3-2*u)
 const retreat=cap((t-.58)/.42),b=retreat*retreat*(3-2*retreat)
 const extension=cap((t-.43)/.19)
 const target=V(.008+.12*b,1.326+.093*sin(v*PI)-.367*b,15.153+.523*v+1.114*b)
 putter.rotation.set(-1.32*(1-b),0,0)
 const handoff=V(-.005,.795,-.222)
 putter.position.copy(target).sub(handoff.clone().applyQuaternion(putter.quaternion))
 putter.updateWorldMatrix(true,true)
 const tilt=V(0,1,-.24).transformDirection(putter.matrixWorld)
 for(let [player,receiving] of [[actor,true],[clerk,false]]){
  const R=player.group.getWorldQuaternion(Q()),g=player.group.localToWorld(V(-.247,1.016,.24))
  const reach=receiving?cap((t-.08)/.35):1-extension
  const dest=putter.localToWorld(handoff.clone().add(V(0,receiving?-.052:.051,receiving?.0125:-.0125)))
  grip(player,'Right',g.lerp(dest,reach),V(.28,-.14,.82).applyQuaternion(R),tilt)
 }
}
