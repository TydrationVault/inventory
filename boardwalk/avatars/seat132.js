// Floor lounge, in metres in skeleton space. Work from the relaxed hand
// and leg axes of this body, never a prior frame or another actor's scale.
export function createSeat132(T,b,body,arms,fit,cut){
 const V=()=>new T.Vector3(),Q=()=>new T.Quaternion(),ease=T.MathUtils.smoothstep;
 const female=body==='female',hips=b.Hips;
 const X=V().set(1,0,0),Y=V().set(0,1,0),Z=V().set(0,0,1),down=V().set(0,-1,0);
 const n=V(),x=V(),y=V(),z=V(),matrix=new T.Matrix4(),rotation=Q(),swing=Q();
 const global=joint=>joint===hips?hips.quaternion.clone():global(joint.parent).multiply(joint.quaternion);
 const position=joint=>joint===hips?hips.position.clone():joint.position.clone().applyQuaternion(global(joint.parent)).add(position(joint.parent));
 const trunk=[hips,b.Spine02,b.Spine01,b.Spine,b.neck,b.Head],bind=trunk.map(global);
 const root=hips.position.clone();
 const limb=(side,leg)=>{
  const upper=b[side+(leg?'UpLeg':'Arm')],lower=b[side+(leg?'Leg':'ForeArm')],end=b[side+(leg?'Foot':'Hand')];
  const neutral=(joint,child)=>{
   const world=global(joint);
   return world.premultiply(Q().setFromUnitVectors(n.copy(child.position).applyQuaternion(world).normalize(),down))
  };
  const o={upper,lower,end,first:neutral(upper,lower),second:neutral(lower,end),last:global(end),start:position(end),
   parent:global(upper.parent),p:V(),task:V(),goal:Q(),pole:V(),a:lower.position.length(),c:end.position.length()};
  if(!leg){
   const hand=side+'Hand';
   x.copy(b[hand+'Middle1'].position).normalize();
   y.subVectors(b[hand+'Index1'].position,b[hand+'Pinky1'].position);
   z.crossVectors(x,y).normalize();y.crossVectors(z,x);
   o.palm=Q().setFromRotationMatrix(matrix.makeBasis(x,y,z)).invert();
   o.digits=[];
   const g=side==='Left'?1:-1;
   for(const [digit,open,extend] of [['Index',.24,.36],['Middle',.30,.39],['Ring',.28,.35],['Pinky',.27,.31],['Thumb',.52,.26]]){
    const first=b[hand+digit+'1'],second=b[hand+digit+'2'];
    o.digits.push([first,y.clone(),g*open],[second,y.clone().applyQuaternion(first.quaternion.clone().invert()),g*extend])
   }
  }
  return o
 };
 const sides=['Left','Right'].map(side=>({sign:side==='Left'?1:-1,leg:limb(side,true),arm:limb(side,false)}));
 const loose=Object.values(b).filter(joint=>joint.name!=='Hips').map(bone=>[bone,bone.quaternion.clone()]);
 const parent=Q(),q=Q(),chest=Q(),center=V(),a=Q(),c=Q(),toward=V(),offset=V();
 function aim(o,leg,plant=0){
  const {upper,lower,end,task,p,pole,goal,first,second}=o;
  toward.subVectors(task,p);
  const limit=o.a+o.c-.001,raw=Math.max(.035,toward.length());
  // Ease out the last few degrees of elbow extension, particularly when
  // the hands sweep around the knees on different length forearms.
  const margin=leg?0:.050-.045*plant;
  const d=leg?Math.min(raw,limit):raw<limit-margin?raw:limit-margin*Math.exp((limit-margin-raw)/margin);
  const u=(o.a*o.a-o.c*o.c+d*d)/(2*d);
  toward.normalize();
  pole.addScaledVector(toward,-pole.dot(toward)).setLength(Math.sqrt(Math.max(0,o.a*o.a-u*u)));
  // The bend plane follows the knee throughout the step. The arm can
  // swing around the shoulder without rolling the sleeve inside out.
  if(leg){
   x.crossVectors(pole,toward).normalize();
   y.copy(toward).multiplyScalar(-u).sub(pole).normalize();z.crossVectors(x,y);
   a.setFromRotationMatrix(matrix.makeBasis(x,y,z)).multiply(first);
   y.copy(toward).multiplyScalar(u-d).add(pole).normalize();z.crossVectors(x,y);
   c.setFromRotationMatrix(matrix.makeBasis(x,y,z)).multiply(second)
  }else{
   a.setFromUnitVectors(down,n.copy(toward).multiplyScalar(u).add(pole).normalize()).multiply(first);
   c.setFromUnitVectors(down,n.copy(toward).multiplyScalar(d-u).sub(pole).normalize()).multiply(second)
  }
  upper.quaternion.copy(o.parent).invert().multiply(a);
  lower.quaternion.copy(a).invert().multiply(c);
  end.quaternion.copy(c).invert().multiply(goal)
 }
 // Follow the fitted seat in bind space. A single probe per build revision
 // measures the added depth before the pelvis rolls onto its lower seam.
 const trouser=/jeans|chinos|baggy|joggers|pants/.test(cut);
 let revision=-1,pad=0;
 return function sit(progress,age=0,spread=0){
  if(fit&&revision!==fit.version){
   revision=fit.version;
   const seam=female?.820:.790;
   fit.map(offset.set(female?.087:.073,seam,-.166));
   const extra=-offset.z-.166;
   pad=T.MathUtils.clamp(extra*(extra<0?.33:trouser?.62:.46)-.62*(offset.y-seam),-.015,.039)
  }
  const p=Math.min(1,Math.max(0,progress)),start=ease(p,0,.155);
  if(!start)return;
  const transfer=ease(p,0,.23)*(1-ease(p,.28,.58)),downward=ease(p,.08,.75),rest=ease(p,.60,.95);
  const hinge=ease(p,.025,.37)*(1-ease(p,.4,.73)),brace=ease(p,.29,.60)*(1-ease(p,.68,.91));
  const breathe=Math.sin(Math.max(0,age-2.6)*1.9)*.009;
  const pelvis=.15*hinge-.51*ease(p,.34,.82);
  const back=.67*hinge-(.567+1.22*Math.max(0,pad))*ease(p,.53,.85)+breathe;
  const roll=.136*brace,turn=-.16*brace+.035*rest;
  const h=(female?(trouser?.192:.187):.185)+pad;
  hips.position.set(root.x-.061*transfer-.046*brace+.007*rest,
   root.y+(h-root.y)*downward+.008*rest,
   root.z-.10*ease(p,.08,.38)-.284*ease(p,.30,.78));
  // Distribute the weight shift over the pelvis, spine and neck. Look
  // down briefly at the bracing hand and lift the gaze as the heels settle.
  parent.identity();center.copy(hips.position);
  for(let i=0;i<trunk.length;i++){
   const bone=trunk[i];
   if(i)center.add(offset.copy(bone.position).applyQuaternion(parent));
   const pitch=i===0?pelvis:i===1?back*.7+pelvis*.3:i===2||i===3?back:i===4?.34*back+.13*hinge:.31*hinge+.16*brace+.026*rest;
   rotation.setFromAxisAngle(Y,turn*(i===0?.35:i>3?1.42:1)).multiply(swing.setFromAxisAngle(Z,roll*(i===0?.33:i>3?.38:1))).multiply(swing.setFromAxisAngle(X,pitch)).multiply(bind[i]);
   bone.quaternion.copy(parent).invert().multiply(rotation);parent.copy(rotation);
   if(i===3){chest.copy(rotation);n.copy(center)}
  }
  const reach=ease(p,.11,.31)*(1-ease(p,.38,.63));
  center.copy(n);
  for(const side of sides){
   const {sign:g,leg,arm}=side,left=g>0;
   const step=left?ease(p,.10,.30):ease(p,.3,.52),slide=left?ease(p,.54,.98):ease(p,.48,.81);
   const heel=slide*(left?.76:.13),lift=left?.048*Math.sin(Math.PI*step):0;
   leg.parent.copy(hips.quaternion);
   leg.p.copy(leg.upper.position).applyQuaternion(leg.parent).add(hips.position);
   leg.task.set(leg.start.x+g*(.045*step+.028*slide),leg.start.y*Math.cos(heel)+.054*Math.sin(heel)+lift-(left?.002:female?0:.003)*slide,
      leg.start.z+(left?.097:.02)*step+(left?.249:.086)*slide);
   leg.pole.set(g*(.115*downward+(left?.027:.033)*rest),leg.task.z-leg.p.z,leg.p.y-leg.task.y);
   leg.goal.setFromAxisAngle(Y,g*(.10*step+.07*slide)).multiply(q.setFromAxisAngle(X,-heel)).multiply(leg.last);
   aim(leg,true);
   const shoulder=arm.upper.parent;
   const plant=ease(p,left?.51:.42,left?.77:.72);
   arm.parent.copy(chest).multiply(shoulder.quaternion).premultiply(q.setFromAxisAngle(Z,-g*plant*(female?.34:.288)));
   shoulder.quaternion.copy(chest).invert().multiply(arm.parent);
   arm.p.copy(shoulder.position).applyQuaternion(chest).add(center).add(offset.copy(arm.upper.position).applyQuaternion(arm.parent));
   const around=ease(p,left?.38:.30,left?.79:.68),wide=Math.sin(Math.PI*around);
   arm.task.copy(arm.start).sub(root);
   arm.task.x+=g*(.065*reach+.216*wide);
   arm.task.z+=.315*reach+.15*hinge;
   arm.task.y+=.204*hinge;
   arm.task.add(hips.position);
   arm.task.lerp(offset.set(hips.position.x+g*(female?.225:.255),female?.042:.046,hips.position.z-(left?.271:.294)),around);
   // The actor widens the shoulder sockets after the pose. At a tilted
   // shoulder that adjustment also pushes the hand down through the floor.
   if(spread&&arms)arm.task.y-=around*spread*offset.copy(arms[left?0:1][1]).applyQuaternion(arm.parent).y;
   arm.pole.set(.56*g,.04,-1);
   // Index to little finger defines the lateral axis of each palm.
   x.set(g,-.17,-.28).normalize();
   y.set(.28*g,0,1).normalize();z.crossVectors(x,y).normalize();
   arm.goal.setFromRotationMatrix(matrix.makeBasis(x,y,z)).multiply(arm.palm);
   q.copy(arm.last).premultiply(rotation.setFromAxisAngle(X,-.89*reach));
   arm.goal.slerp(q,1-ease(p,left?.34:.30,left?.75:.66));
   aim(arm,false,plant);
   for(const [finger,axis,angle] of arm.digits)finger.quaternion.premultiply(q.setFromAxisAngle(axis,angle*plant))
  }
  if(start<1)for(const [bone,idle] of loose)bone.quaternion.slerp(idle,1-start)
 }
}
