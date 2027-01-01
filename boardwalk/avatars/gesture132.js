// Work in the avatar's space, in metres. Every pose can be reconstructed
// directly from the emote clock, even when a remote player changes LOD.
export function createGestures132(T,B,body,base,arms){
 const V=(...a)=>new T.Vector3(...a),Q=()=>new T.Quaternion(),ease=T.MathUtils.smoothstep;
 const {sin,cos,PI,sqrt,min,max}=Math,k=body==='female'?.91:1;
 const x=V(),y=V(),z=V(),matrix=new T.Matrix4(),euler=new T.Euler(),inv=Q(),q=Q(),local=Q();
 const fwd=V(),thumb=V(),wrist=V(),pole=V(),u=V(),v=V(),normal=V(),axis=V(),reach=V(),along=V();
 const turn=Q(),upper=Q(),lower=Q(),hand=Q(),X=V(1,0,0),Y=V(0,1,0);
 const rest=new Map(base.map(([b,,r])=>[b,r]));
 function palm(out,dir,radial){
  y.copy(dir).normalize();x.crossVectors(y,radial).normalize();
  return out.setFromRotationMatrix(matrix.makeBasis(x,y,z.crossVectors(x,y)))
 }
 const origin={p:V(),q:Q()},joint=b=>({b,p:V(),q:Q()});
 function follow(parent,j){
  j.p.copy(j.b.position).applyQuaternion(parent.q).add(parent.p);
  j.q.multiplyQuaternions(parent.q,j.b.quaternion);return j
 }
 function tilt(parent,j,pitch,yaw,roll){
  q.setFromEuler(euler.set(pitch,yaw,roll,'YXZ'));
  j.b.quaternion.premultiply(inv.copy(parent.q).invert().multiply(q).multiply(parent.q));
  return follow(parent,j)
 }
 const hips=joint(B.Hips),lumbar=joint(B.Spine02),back=joint(B.Spine01),chest=joint(B.Spine),neck=joint(B.neck),head=joint(B.Head);
 const sides=['Right','Left'].map((side,i)=>{
  const sign=i?1:-1,n=side+'Hand',fingers=[],radial=V().subVectors(B[n+'Index1'].position,B[n+'Pinky1'].position);
  const basis=palm(Q(),B[n+'Middle1'].position,radial).invert();
  const finger=B[n+'Middle1'].position.clone().normalize();
  const inside=V().crossVectors(radial,finger).normalize().multiplyScalar(-sign);
  radial.addScaledVector(finger,-radial.dot(finger)).normalize();
  // The two rigs have different finger lengths and rolled knuckle axes.
  // Define flexion in the palm plane, preserving each joint's bind twist.
  for(const digit of ['Thumb','Index','Middle','Ring','Pinky']){
   const folded=Q(),extended=Q(),lifted=Q(),isThumb=digit==='Thumb';
   for(let j=0;j<3;j++){
    const b=B[n+digit+(j+1)],bind=rest.get(b);
    function direct(parent,rad,dist,depth){
     axis.copy(radial).multiplyScalar(rad).addScaledVector(finger,dist).addScaledVector(inside,depth).normalize();
     axis.applyQuaternion(inv.copy(parent).invert());
     const result=Q().setFromUnitVectors(along.copy(Y).applyQuaternion(bind),axis).multiply(bind);
     parent.multiply(result);return result
    }
    const spread=digit==='Index'?.045:digit==='Pinky'?-.088:digit==='Ring'?-.032:0;
    const arc=[1.49,3.07,4.05][j];
    const flat=isThumb?direct(extended,.55,.84,-.12):direct(extended,spread,1,[.015,.055,.107][j]);
    const curled=isThumb?direct(folded,...(body==='female'?[[.29,.64,.7],[-.58,.73,.32],[-.93,.4,.01]]:[[-.32,.68,.68],[-.74,.43,.5],[-.85,.48,.18]])[j]):
     direct(folded,spread*.22,cos(arc),sin(arc));
    const raised=isThumb?direct(lifted,1,j===0?.17:.09,j===0?0:.07):flat;
    fingers.push({b,digit,flat,curled,raised})
   }
  }
  const a=joint(B[side+'Arm']),e=joint(B[side+'ForeArm']),h=joint(B[n]),thigh=joint(B[side+'UpLeg']),shin=joint(B[side+'Leg']),foot=joint(B[side+'Foot']);
  return {sign,clav:joint(B[side+'Shoulder']),a,e,h,basis,fingers,offset:arms.find(([b])=>b===a.b)[1],
   thigh,shin,foot,A:e.b.position.length(),C:h.b.position.length(),D:shin.b.position.length(),E:foot.b.position.length()}
 });
 // Law of cosines with a bend plane. Keep upper and lower bone lengths
 // fixed. The small reach reserve keeps straight limbs from flipping.
 function solve(from,to,A,C){
  reach.subVectors(to,from);
  const d=max(.01,min(A+C-.002,reach.length())),a=(d*d+A*A-C*C)/(2*d);
  reach.normalize();pole.addScaledVector(reach,-pole.dot(reach)).normalize();
  u.copy(reach).multiplyScalar(a).addScaledVector(pole,sqrt(max(0,A*A-a*a)));
  v.copy(reach).multiplyScalar(d).sub(u).normalize();u.normalize()
 }
 function aim(parent,j,dir,out){
  out.multiplyQuaternions(parent,j.b.quaternion);
  turn.setFromUnitVectors(along.copy(Y).applyQuaternion(out),dir);
  out.premultiply(turn);j.b.quaternion.copy(inv.copy(parent).invert().multiply(out))
 }
 function plant({sign,thigh,shin,foot,D,E},weight){
  follow(hips,thigh);
  pole.set(sign*.16,-.1,1);solve(thigh.p,foot.p,D,E);
  const a=thigh.q,b=shin.q;
  aim(hips.q,thigh,u,upper);aim(upper,shin,v,lower);
  foot.b.quaternion.copy(inv.copy(lower).invert().multiply(foot.q));
  // Blend into the measured resting knee axis at the edges of the clip.
  if(weight<1){
   thigh.b.quaternion.slerp(inv.copy(hips.q).invert().multiply(a),1-weight);
   shin.b.quaternion.slerp(inv.copy(a).invert().multiply(b),1-weight);
   foot.b.quaternion.slerp(inv.copy(b).invert().multiply(foot.q),1-weight)
  }
 }
 function blend(b,parent,world,w){b.quaternion.slerp(local.copy(parent).invert().multiply(world),w)}
 function poseArm(c,amount,grip,curl){
  const {a,e,h,basis,fingers,clav,A,C}=c;
  solve(a.p,wrist,A,C);
  normal.crossVectors(v,u).normalize();
  upper.setFromRotationMatrix(matrix.makeBasis(normal,u,z.crossVectors(normal,u)));
  palm(hand,fwd,thumb).multiply(basis);
  // Pronation belongs in the forearm. Leave just a little at the wrist.
  axis.copy(X).applyQuaternion(hand);
  axis.addScaledVector(v,-axis.dot(v)).normalize().lerp(normal,.13).normalize();
  lower.setFromRotationMatrix(matrix.makeBasis(axis,v,z.crossVectors(axis,v)));
  blend(a.b,clav.q,upper,amount);blend(e.b,upper,lower,amount);blend(h.b,lower,hand,amount);
  for(const {b,digit,flat,curled,raised} of fingers){
   const ext=grip==='point'&&digit==='Index'||grip==='up'&&digit==='Thumb';
   q.copy(ext?raised:flat);
   if(grip==='clap'&&digit==='Thumb')q.slerp(raised,.2);
   else if(!ext)q.slerp(curled,curl);
   b.quaternion.slerp(q,amount)
  }
 }
 const beat=(t,c,w)=>1-ease(Math.abs(t-c),0,w);
 const steps=[0,-1,-1,-1,0,0,1,0,0],other=[0,0,-1,0,0,1,1,1,0];
 const sway=[0,-.17,-.19,-.02,0,.17,.19,.02,0];
 return (kind,t,p,width)=>{
  const dancing=kind==='dance',cheering=kind==='cheer',laughing=kind==='laugh';
  const w=ease(t,0,dancing?.20:.39)*(1-ease(p,dancing?.94:.81,1));
  const bounce=sin(4*PI*t),rock=sin(2*PI*t-.6),swing=sin(2*PI*t+.5);
  const chuckle=beat(t,.60,.19)+beat(t,.97,.18)+beat(t,1.33,.17)+beat(t,1.70,.19)+beat(t,2.10,.20);
  const punch=beat(t,.68,.37)+beat(t,1.36,.33)+beat(t,2.12,.41);
  const open=1-max(beat(t,.48,.21),beat(t,.89,.22),beat(t,1.32,.22),beat(t,1.73,.20),beat(t,2.08,.18));
  let dx=.019,dy=.004,dz=0,tiltX=.01,twist=.045,bank=.02,nod=.015,look=0;
  const clock=min(8,max(0,(t-.08)*2)),step=min(7,Math.floor(clock)),travel=clock-step,move=ease(travel,.03,.86);
  if(dancing){
   dx=k*(sway[step]+(sway[step+1]-sway[step])*ease(travel,.1,1)+.032*rock);
   dy=.048+.027*bounce;dz=-.016;tiltX=.045+.049*bounce;twist=.28*rock;bank=.12*swing;nod=.085*bounce;look=-twist*.55
  }else if(cheering){
   dy=.046-.042*punch;dx=.035*sin(4*t);dz=-.018;tiltX=.05-.132*punch;twist=.126*sin(4*t);bank=-dx*1.6;nod=-.12*punch
  }else if(laughing){
   dy=.014+.019*chuckle;dz=-.036;tiltX=.148+.16*chuckle;bank=-.073;twist=-.102;nod=-.23+.242*chuckle;look=.09
  }else if(kind==='clap'){
   dx=.022*rock;dy=.006+.008*(1-open);tiltX=.024+.035*(1-open);nod=.053*(1-open);twist=.027*rock
  }else if(kind==='wave'){
   dx=.031;bank=-.072;twist=.16;look=-.21;nod=.04*sin(7*t)
  }else if(kind==='point'){
   twist=-.11;bank=.047;look=-.29;nod=-.025;dx=-.031;tiltX=.083
  }else{twist=.137;look=-.17;nod=.145*beat(t,.79,.26)-.05;bank=-.06}
  follow(origin,hips);
  for(const c of sides){
   follow(follow(follow(hips,c.thigh),c.shin),c.foot);
   if(dancing){
    const path=c.sign<0?steps:other,delta=path[step+1]-path[step];
    const lift=delta?sin(PI*move)**2:0;
    c.foot.p.add(x.set(.18*k*(path[step]+delta*move),.067*lift,.044*lift))
   }
  }
  hips.b.position.add(x.set(dx,-dy,dz).multiplyScalar(w));
  tilt(origin,hips,0,-twist*.24*w,-bank*.4*w);
  let drop=0;
  for(const {thigh,foot,D,E} of sides){
   follow(hips,thigh);x.subVectors(thigh.p,foot.p);
   drop=max(drop,x.y-sqrt(max(0,(D+E-.002)**2-x.x*x.x-x.z*x.z)))
  }
  hips.b.position.y-=drop*w;follow(origin,hips);
  for(const c of sides)plant(c,w);
  tilt(hips,lumbar,tiltX*.5*w,twist*.55*w,bank*.65*w);
  tilt(lumbar,back,tiltX*.3*w,twist*.38*w,bank*.5*w);
  tilt(back,chest,tiltX*.2*w,twist*.31*w,bank*.25*w);
  tilt(chest,neck,nod*.5*w,look*.6*w,-bank*.13*w);
  tilt(neck,head,nod*.5*w,look*.4*w,-bank*.13*w);
  for(const c of sides){
   const s=c.sign;
   if(s>0&&(kind==='wave'||kind==='thumbs'||kind==='point'))continue;
   const raise=cheering?.26+.28*punch:kind==='wave'?.21:0;
   tilt(chest,c.clav,0,-s*(kind==='clap'?.21:.065)*w,s*raise*w);
   const a=follow(c.clav,c.a).p;
   a.addScaledVector(x.copy(c.offset).applyQuaternion(c.clav.q),width);
   wrist.copy(a);pole.set(s*.58,-1,-.24);thumb.set(0,1,0);fwd.set(0,0,1);
   let curl=.08;
   if(kind==='wave'){
    const wave=sin((t-.39)*10.4);
    wrist.add(x.set(-.225+wave*.061,.155+.022*cos(7*t),.19).multiplyScalar(k));
    pole.set(-1,-.64,-.33);fwd.set(wave*.42,1,.13);thumb.set(1,-wave*.42,.03);curl=.018
   }else if(kind==='clap'){
    wrist.set(s*(.030+.150*open),chest.p.y-.123*k+s*.014+.022*rock,chest.p.z+(.284+.023*open)*k-s*.009);
    pole.set(s*.9,-1,-.24);fwd.set(s*(-.091-.20*open),.64,.76);thumb.set(0,.76,-.64);curl=0
   }else if(kind==='point'){
    fwd.set(-.45,-.083,.89).normalize();wrist.addScaledVector(fwd,c.A+c.C-.009-.009*beat(t,.94,.25));
    thumb.set(.66,.74,.33);curl=.99
   }else if(kind==='thumbs'){
    wrist.add(x.set(-.077,-.036+.024*beat(t,.73,.27),.372).multiplyScalar(k));
    fwd.set(.34,.08,1);curl=1
   }else if(cheering){
    const thrust=punch*(s<0?.94:.83)+.09*s*sin(t*4.4);
    wrist.add(x.set(s*(.175+.042*thrust),.125+.348*thrust,.195-.105*thrust).multiplyScalar(k));
    pole.set(s,-.65,-.24);fwd.set(-s*.18,1,.11);thumb.set(-s,.1,.36);curl=.995
   }else if(laughing){
    if(s<0){
     wrist.copy(head.p).add(x.set(-.095,-.155+.013*chuckle,.178).multiplyScalar(k));
     pole.set(-.3,-1,.08);fwd.set(.72,.65,.07);thumb.set(-.56,.72,-.23);curl=.20
    }else{
     wrist.copy(back.p).add(x.set(.078,-.116,.223).multiplyScalar(k));
     pole.set(1,-1,-.18);fwd.set(-1,.12,-.07);thumb.set(.12,1,0);curl=.14
    }
   }else{
    const hit=.5+.5*s*rock;
    wrist.add(x.set(s*(.195-.282*hit),-.32+.265*hit+.061*bounce,.153+.194*hit).multiplyScalar(k));
    pole.set(s,-1,-.38);fwd.set(-s*(.19+hit*.46),-.2+.65*hit,.82);thumb.set(-s,.95,-.1);curl=.71
   }
   poseArm(c,w,kind==='thumbs'?'up':kind,curl)
  }
 }
}
