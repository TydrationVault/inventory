// Short steps share the walk clip. Step timing controls the swing while
// the player's real displacement controls the two ankle destinations.
// The parent never moves here. The same input still travels exactly as far.
export function shortSteps(T,group,bones){
 const V=()=>new T.Vector3(),Q=()=>new T.Quaternion(),smooth=T.MathUtils.smoothstep;
 const feet=['Left','Right'].map(side=>({side,foot:bones[side+'Foot'],rest:V(),rot:Q(),tip:Q(),
  point:V(),angle:Q(),toe:Q(),offset:V(),start:V(),bank:Q(),curl:Q(),lock:0,raise:0,lift:0,yaw:0}));
 const at=V(),last=V(),delta=V(),heading=Q(),inverse=Q(),matrix=new T.Matrix4(),target=V(),tmp=V(),hip=V();
 let ready=false,active=false,first=true,side=0,stop=0,amount=0,travel=0;
 let progress=0,raise=0,fast=0,carry=0,gait=0,blend=0,lastRate=0;
 let age=0,launched=false,durationOff=0,lastYaw=0;
 const up=V().set(0,1,0),spin=Q();
 function stay(f,turn){
  // Keep the contact patch still on a turn until the leg lifts.
  // Permit a pivot on the forefoot as the pelvis turns past the ankle.
  const x=f.rest.x+f.offset.x,z=f.rest.z+f.offset.z;
  const c=Math.cos(turn),s=Math.sin(turn),a=f.yaw+turn;
  const t=f.yaw=T.MathUtils.clamp(a,-1.21,1.21);
  f.offset.x=x*c+z*s+.043*(Math.sin(a)-Math.sin(t))-f.rest.x-delta.x;
  f.offset.z=z*c-x*s+.043*(Math.cos(a)-Math.cos(t))-f.rest.z-delta.z;
 }
 let lag=0,turnLift=0,stagger=0,gap=.12;
 function remember(){
  group.updateWorldMatrix(true,true);
  inverse.copy(group.getWorldQuaternion(heading)).invert();
  matrix.copy(group.matrixWorld).invert();
  for(const f of feet){
   f.foot.getWorldPosition(f.start).applyMatrix4(matrix).sub(f.rest);
   f.raise=f.start.y;f.start.y=0;f.yaw=0;
   f.foot.getWorldQuaternion(f.bank).premultiply(inverse);
   f.curl.copy(bones[f.side+'ToeBase'].quaternion)
  }
 }
 function begin(){
  matrix.copy(group.matrixWorld).invert();
  for(const f of feet){
   f.foot.getWorldPosition(f.rest).applyMatrix4(matrix);
   f.foot.getWorldQuaternion(f.rot).premultiply(inverse);
   f.tip.copy(bones[f.side+'ToeBase'].quaternion);
   f.offset.set(0,0,0);f.yaw=f.lock=f.lift=0
  }
  active=first=launched=true;age=0;side=0;gait=.012;
  stop=amount=travel=progress=fast=carry=blend=lastRate=0
 }
 // On a sharp turn or a change during a landing, keep the shoe
 // carrying the weight still. Finish transferring weight before the
 // next pivot, even if another command arrives during the turn.
 let linked=false,linkTime=0,quiet=0,steps=0,closing=0,forward=0;
 function pivot(dt,distance,steer){
  const moving=distance>.00001,scale=group.scale.y;
  if(!linked){
   linked=true;linkTime=0;steps=0;forward=0;quiet=0;closing=0;
   side=+(feet[1].lift>feet[0].lift);
  }
  if(moving){quiet=0;forward+=distance;closing=0}else{quiet+=dt;forward=0}
  const desired=steer+lag,cap=(steps===0?10.0:14.5)*dt;
  let turn=T.MathUtils.clamp(desired,-cap,cap);
  // Keep the planted ankle on its own side of the hips until it can lift.
  const fixed=feet[1-side],x=fixed.rest.x+fixed.offset.x,z=fixed.rest.z+fixed.offset.z;
  const bank=side?1:-1;
  for(let i=0;i<6&&bank*(x*Math.cos(turn)+z*Math.sin(turn))<.069+Math.min(.023,distance/scale);i++)turn*=.64;
  group.rotation.y=lag=desired-turn;
  const lead=T.MathUtils.clamp(-steer/Math.expm1(15*dt)-lag,-1.65,1.65);
  if(linkTime===0){
   remember();
   for(const f of feet){f.lock=1;f.offset.copy(f.start)}
   if(!closing&&quiet>.05&&Math.abs(lead)<1.57)closing=2
  }else inverse.copy(group.getWorldQuaternion(heading)).invert();
  delta.setY(0).applyQuaternion(inverse);
  if(delta.lengthSq()<1e-12||delta.length()>distance*1.7+.01)delta.set(0,0,1);
  delta.setLength(distance/scale);
  const swing=feet[side],planted=feet[1-side];
  for(const f of feet)stay(f,turn);
  const sign=side?-1:1,d=.062;
  const p=Math.min(1,(linkTime+dt)/d),left=1-smooth(p,0,1);
  const ratio=left/Math.max(1.e-6,1-smooth(linkTime/d,0,1));
  linkTime+=dt;
  target.copy(swing.rest);
  const angle=closing?lead:T.MathUtils.clamp(lead,-.49,.49);
  if(!closing){target.x=sign*.158;target.z=0}
  target.applyAxisAngle(up,angle).sub(swing.rest);
  swing.offset.lerp(target,1-ratio);
  swing.yaw=swing.yaw*ratio+(closing?angle:sign*Math.max(.18,sign*angle))*(1-ratio);
  swing.lock=left;
  swing.lift=swing.raise*left+.041*Math.sin(Math.PI*p);
  planted.lift=planted.raise;
  gait=(gait+dt*1.31)%1;
  const end=closing===1;
  if(p>=1){
   steps++;side=1-side;linkTime=0;
   if(closing)closing--;
   if(end){
    group.rotation.y=lag=0;
    active=launched=linked=false;
    return {done:true}
   }
  }
  return {gait,p:gait,weight:end?.15*left:.15,blend:0,place,contact:p>=1}
 }
 function advance(dt,distance,open,current,stride,previous){
  const root=group.parent||group;
  root.getWorldPosition(at);
  delta.subVectors(at,last);last.copy(at);
  const yaw=root.rotation.y,steer=ready?Math.atan2(Math.sin(lastYaw-yaw),Math.cos(lastYaw-yaw)):0;
  lastYaw=yaw;
  const moving=distance>.00001,scale=group.scale.y;
  // Rapid direction reversals alternate support. The authoritative
  // pivot, game input and camera turn immediately. Ease the visible
  // pelvis only through the support transfer during a short tap.
  const wanted=steer+lag;
  const redirect=moving&&stop>0&&Math.abs(steer)>.15;
  const turning=dt>0&&!moving&&!stop&&age<.14&&Math.abs(steer/Math.expm1(15*dt)+lag)>.45;
  // A held direction leaves the pivot on distance, independent of
  // ankle separation or heading. Let the normal launch finish the turn.
  const resume=open&&linked&&moving&&forward+distance>.12*scale;
  if(open&&dt>0&&active&&!resume&&(linked||redirect||turning))return pivot(dt,distance,steer);
  if(resume){
   remember();
   for(const f of feet){f.lock=1;f.offset.copy(f.start)}
   side=+(feet[1].lift>feet[0].lift);
   first=true;progress=travel=stop=blend=fast=0;
   amount=.25;age=.10
  }
  linked=false;
  // A fast reversal can reach full stride before the visible body
  // faces the new heading. Keep the turn bounded across that handoff.
  const later=active?!redirect&&(stop>.037||age>.086):lag!==0;
  const cap=dt*(later?20:11.55);
  const turn=open&&(active||lag||moving&&current==='idle')&&dt>0?T.MathUtils.clamp(wanted,-cap,cap):wanted;
  if(lag||wanted!==turn)group.rotation.y=lag=wanted-turn;
  const lead=dt>0?T.MathUtils.clamp(-steer/Math.expm1(15*dt)-lag,-1.39,1.39):0;
  gap=.116+.028*smooth(Math.abs(lead),.55,1.20);
  if(!open){launched=active=false;ready=false;return}
  const rate=dt>0?distance/dt:lastRate;
  if(launched)age+=dt;
  const walkRelease=!active&&launched&&current==='walk'&&!moving;
  if(!active&&launched&&(current==='walk'||current==='run')&&dt>0&&
    (!moving&&(current==='walk'||age<.31)||moving&&rate<1.03*scale)){
   // Rejoin shorter steps on a lightening stick, including when a
   // fast initial input is released right at the normal handover.
   remember();
   active=true;first=false;stop=fast=0;
   side=feet[0].raise>feet[1].raise?0:1;
   progress=.18;raise=Math.min(.08,Math.max(.025,feet[side].raise));
   for(const f of feet){f.lift=f.raise;f.offset.copy(f.start);f.lock=1}
   amount=1;blend=1;gait=previous;
  }
  if(!active){
   if(!moving||current!=='idle'){if(current==='idle')launched=false;ready=true;return}
   group.updateWorldMatrix(true,true);
   inverse.copy(group.getWorldQuaternion(heading)).invert();
   begin();if(turn>.07)side=1
  }else inverse.copy(group.getWorldQuaternion(heading)).invert();
  lastRate=rate;
  delta.setY(0).applyQuaternion(inverse);
  if(!ready||delta.lengthSq()<1e-12||delta.length()>distance*1.7+.01)delta.set(0,0,1);
  ready=true;
  delta.setLength(distance/scale);
  if(moving)for(const f of feet){
   stay(f,turn);f.lock=Math.max(0,f.lock-12*dt)
  }
  const push=T.MathUtils.clamp(rate/1.35,0,1);
  if(moving){
   if(stop){
    fast=0;
    const shifted=stop>=durationOff*.49||progress>=.82||feet[1-side].offset.z<-.22;
    if(shifted){
     side=1-side;first=false;
     progress=T.MathUtils.clamp((stop-durationOff)/durationOff,0,.48)
    }else progress=Math.min(.88,progress+.5*stop/durationOff);
    if(redirect||stop>=1.55*durationOff){
     // A shoe still in the air carries on as the first new step. It can't
     // be dropped to the ground and dragged back under the hips.
     const higher=feet[0].lift-feet[1].lift;
     age=0;first=true;side=Math.abs(higher)>.012?+(higher<0):turn>0?1:0;
     progress=0;travel=0;
     for(const f of feet){f.lock=f.yaw=0}
    }
    amount*=1-smooth(stop,0,.19);
    raise=.018+.016*push
   }
   stop=0;travel+=distance;
   fast=rate>1.18*scale?fast+distance:0;
   amount=Math.min(1,amount+dt*9);
   // Join the normal distance-driven gait only on a sustained stride.
   // The first landing has a known phase, so keep it for the transition.
   if(first)blend=smooth(fast/scale,rate>3?.094:.20,.445);
   else blend=smooth(fast/scale,.11,.40);
   if(blend>=1){active=false;return}
  }else{
   if(stop===0){
    fast=0;carry=weight();
    remember();
    stagger=.18*smooth(Math.abs(lead),.47,1.30);
    turnLift=smooth(Math.abs(lead),.09,.92);
    durationOff=walkRelease&&age>.296?1/12:.060+.024*Math.min(1,travel/.155)+.023*turnLift+.016*smooth(travel,.39,.44);
    blend=0
   }
   stop+=dt;
   const d=durationOff;
   const u=1-smooth(stop,0,d*2);
   for(let j=0;j<2;j++){
    const f=feet[(side+j)%2],t=T.MathUtils.clamp(stop/d-j,0,1);
    const left=1-smooth(t,0,1);
    if(stop===dt)f.offset.copy(f.start);
    stay(f,turn);
    const ratio=left/Math.max(.000001,1-smooth((stop-dt)/d-j,0,1));
    f.lock=left;
    const h=lead*(1-ratio);
    f.offset.multiplyScalar(ratio);f.yaw*=ratio;
    if(h||!j&&stagger){
     target.copy(f.rest);
     if(!j)target.z+=stagger;
     target.applyAxisAngle(up,lead).sub(f.rest);
     f.offset.addScaledVector(target,1-ratio);f.yaw+=h
    }
    const rest=Math.min(.056,.006+.16*f.start.length()+.035*turnLift);
    // An outgoing full stride may still be pivoting on the toe. Let the
    // forefoot clear the surface as it rolls back to its flat rest pose.
    const toe=Math.abs(f.start.z)>.12?.018:0;
    // Lift off and set down gently. A plain arc drops the last few
    // centimetres in one frame, which snaps the straightening knee.
    f.lift=f.raise*left+Math.sin(t*Math.PI)**2*(toe+(j?rest:Math.max(.006+.019*turnLift,rest-.5*f.raise)))
   }
   const follow=smooth(stop,d*2,d*2+.081);
   if(stagger&&stop>d*2){
    const landing=feet[side];
    landing.offset.z-=follow*stagger;
    landing.lift=.026*Math.sin(Math.PI*follow)
   }
   if(stop>=d*2+(stagger?.081:0)){
    if(lag)group.rotation.y=lag=0;active=launched=false;
    return {done:true}
   }
   return {gait,p:gait,weight:u*carry,blend,place}

  }
  const foot=feet[side],planted=feet[1-side];
  planted.lift=Math.max(0,planted.lift-dt*1.5);
  const duration=first?.27-.091*push:.338-.081*push;
  if(progress===0)raise=.016+.016*push;
  const prior=progress;
  progress=Math.min(first&&fast>.015?.92:1,progress+Math.max(dt/duration,first?0:distance/.395));
  const now=smooth(progress,0,1),before=smooth(prior,0,1);
  const move=(now-before)/Math.max(1.e-6,1-before);
  target.copy(delta).setLength(Math.min(.218,travel/scale*.59,rate*.147/scale));
  foot.offset.lerp(target,move);foot.yaw*=1-move;
  foot.lift=Math.max(raise*Math.sin(Math.PI*progress),foot.lift-dt*1.5);
  gait=first?.012+.288*progress:((side?.30:.80)+.5*progress)%1;
  let contact=false;
  if(progress>=1){
   progress=0;first=false;side=1-side;contact=moving;

  }

  const launch=.012+travel/(stride*scale);
  const p=first&&fast?launch%1:gait;
  if(blend)gait=p;
  return {gait,p,blend,weight:weight(),contact,place}
 }
 function weight(){
  const w=amount*(.13+.49*Math.min(1,travel/.23));
  return w+(1-w)*blend
 }
 function place(solve){
  const scale=group.scale.y;
  let lower=0;
  // Resolve the two banks into separate lanes for a reversing step.

  const move=feet[0].lift>feet[1].lift?0:1;
  for(const f of feet){
   const sign=f.side==='Left'?1:-1;
   if(!linked){
    // The new stride can plant farther forward than the short-step limit.
    // During a stop keep that planted position until this foot lifts.
    const planted=stop>0&&age>.296;
    f.offset.z=T.MathUtils.clamp(f.offset.z,planted?Math.min(-.41,f.start.z):-.41,planted?Math.max(.33,f.start.z):.33);
    f.offset.x=sign*T.MathUtils.clamp(f.offset.x*sign,.008-Math.abs(f.rest.x),.165);
    if(f===feet[move]){
     const spread=feet[0].rest.x+feet[0].offset.x-feet[1].rest.x-feet[1].offset.x;
     if(spread<gap)f.offset.x+=sign*(gap-spread)
    }
   }
   f.point.copy(f.rest).add(f.offset);f.point.y+=f.lift;
   f.point.applyMatrix4(group.matrixWorld);
   f.angle.copy(f.rot);f.toe.copy(f.tip);
   if(f.lock){f.angle.slerp(f.bank,f.lock);f.toe.slerp(f.curl,f.lock)}
   if(f.yaw)f.angle.premultiply(spin.setFromAxisAngle(up,f.yaw));
   f.angle.premultiply(heading);
   if(blend){
    f.point.lerp(f.foot.getWorldPosition(tmp),blend);
    f.angle.slerp(f.foot.getWorldQuaternion(inverse),blend);
    f.toe.slerp(bones[f.side+'ToeBase'].quaternion,blend)
   }
   const a=bones[f.side+'Leg'].position.length(),b=f.foot.position.length();
   bones[f.side+'UpLeg'].getWorldPosition(hip);
   tmp.subVectors(f.point,hip);
   const y=Math.sqrt(Math.max(0,((a+b-.001)*scale)**2-tmp.x**2-tmp.z**2));
   lower=Math.max(lower,-tmp.y-y)
  }
  if(lower>.00001){
   bones.Hips.position.y-=Math.min(.14,lower/scale);
   bones.Hips.updateWorldMatrix(false,true)
  }
  for(const f of feet)solve(bones,f.side,0,f)
 }
 return advance
}
// Hold a loaded shoe where it landed while the body steers around it. The
// clips only travel straight ahead, so without this every turn sweeps the
// planted foot sideways. The lifted foot eases back to the captured stride.
export function turnPlant(T,group,bones){
 const V=()=>new T.Vector3(),Q=()=>new T.Quaternion(),limit=T.MathUtils.clamp;
 const mark=()=>({at:V(),now:V(),last:V()});
 const feet=['Left','Right'].map(side=>({side,foot:bones[side+'Foot'],toeBone:bones[side+'ToeBase'],
  x:0,z:0,yaw:0,ankle:V(),last:V(),marks:[mark(),mark(),mark()],point:V(),angle:Q(),toe:Q()}));
 const matrix=new T.Matrix4(),up=V().set(0,1,0),spin=Q(),hip=V();
 let before=0,live=false,px=0,pz=0,curve=0,drift=0;
 // Heel, ball and toe marks under the flat shoe of the bind pose. They
 // tell which part of the sole is on the ground as the foot rolls.
 group.updateMatrixWorld(true);matrix.copy(group.matrixWorld).invert();
 for(const f of feet)for(let j=0;j<3;j++){
  const bone=j?f.toeBone:f.foot,{at}=f.marks[j];
  bone.getWorldPosition(at).applyMatrix4(matrix).setY(0);at.z+=j===1?0:j?.055:-.055;
  bone.worldToLocal(at.applyMatrix4(group.matrixWorld))
 }
 return (dt,distance,open,solve)=>{
  const yaw=(group.parent?.rotation.y||0)+group.rotation.y;
  const turn=Math.atan2(Math.sin(yaw-before),Math.cos(yaw-before));before=yaw;
  const root=group.parent||group,wx=root.position.x-px,wz=root.position.z-pz,step=Math.hypot(wx,wz);
  px=root.position.x;pz=root.position.z;
  if(!open||dt<=0){live=false;curve=drift=0;for(const f of feet)f.x=f.z=f.yaw=0;return}
  // The clip assumes travel along the chest. A turning body lags behind
  // its new course, so remove the sideways part of the real step as well.
  const known=step>1e-5&&step<distance*1.3+.002,h=group.scale.y;
  const cy=Math.cos(yaw),sy=Math.sin(yaw);
  const side=known?(wx*cy-wz*sy)/h:0,ahead=known?(wz*cy+wx*sy-distance)/h:0;
  // On a steady bend, step into the turn by half of what the stance will
  // give back. The shoe then passes under the hips square to the body.
  const ease=1-Math.exp(-dt*9);
  curve+=(limit(turn/dt,-3.5,3.5)-curve)*ease;
  drift+=(limit(side/dt,-1.2,1.2)-drift)*ease;
  const half=distance>1e-5?Math.min(.3,.42*h*dt/distance):0;
  const lead=limit(curve*half,-.5,.5),lc=Math.cos(lead),ls=Math.sin(lead);
  const c=Math.cos(turn),s=Math.sin(turn);
  matrix.copy(group.matrixWorld).invert();
  for(const f of feet){
   const p=f.foot.getWorldPosition(f.ankle).applyMatrix4(matrix);
   let low=f.marks[0];
   for(let j=0;j<3;j++){
    const m=f.marks[j];
    m.now.copy(m.at).applyMatrix4((j?f.toeBone:f.foot).matrixWorld).applyMatrix4(matrix);
    if(m.now.y<low.now.y)low=m
   }
   // About-turns outrun any planted leg. Let those pivot freely.
   const loaded=Math.abs(turn)>25*dt?0:1-T.MathUtils.smoothstep(low.now.y,.012,.04);
   if(live&&loaded){
    // Carry the touching mark through this frame's turn, then find the
    // ankle around it. A shoe at its natural limit pivots on that mark.
    const a=Math.cos(f.yaw),b=Math.sin(f.yaw),rx=low.last.x-f.last.x,rz=low.last.z-f.last.z;
    const mx=f.last.x+f.x+rx*a+rz*b,mz=f.last.z+f.z+rz*a-rx*b;
    const x=mx*c-mz*s-side+low.now.x-low.last.x,z=mz*c+mx*s-ahead+low.now.z-low.last.z;
    const next=limit(f.yaw-turn*loaded,-.8,.8),d=Math.cos(next),e=Math.sin(next);
    const nx=low.now.x-p.x,nz=low.now.z-p.z;
    f.x+=(x-p.x-nx*d-nz*e-f.x)*loaded;f.z+=(z-p.z-nz*d+nx*e-f.z)*loaded;f.yaw=next
   }
   f.last.copy(p);for(const m of f.marks)m.last.copy(m.now);
   if(loaded<1){
    const k=Math.exp(-dt*16*(1-loaded)),x=p.x*lc+p.z*ls-p.x+drift*half,z=p.z*lc-p.x*ls-p.z;
    f.x=x+(f.x-x)*k;f.z=z+(f.z-z)*k;f.yaw=lead+(f.yaw-lead)*k
   }
   const reach=Math.hypot(f.x,f.z);
   if(reach>.24){f.x*=.24/reach;f.z*=.24/reach}
  }
  live=true;
  for(const f of feet){
   if(Math.abs(f.x)+Math.abs(f.z)+Math.abs(f.yaw)<.0008)continue;
   // Never cross one shoe through the other.
   const sign=f.side==='Left'?1:-1;
   f.point.copy(f.ankle);f.point.z+=f.z;
   f.point.x=sign*Math.max(sign*(f.point.x+f.x),Math.min(.02,sign*f.point.x));
   f.point.applyMatrix4(group.matrixWorld);
   f.foot.getWorldQuaternion(f.angle).premultiply(spin.setFromAxisAngle(up,f.yaw));
   f.toe.copy(f.toeBone.quaternion);
   bones[f.side+'UpLeg'].getWorldPosition(hip);
   const max=(bones[f.side+'Leg'].position.length()+f.foot.position.length()-.0015)*h;
   const d=f.point.distanceTo(hip);
   if(d>max)f.point.sub(hip).multiplyScalar(max/d).add(hip);
   solve(bones,f.side,0,f)
  }
 }
}
