// Getting on and off a saddle. The ride pose and the standing pose are both
// solved elsewhere. This only carries the displayed body between the two:
// walk to the side of the vehicle, take the bars, step up, swing the outer
// leg over the seat and sit. Getting off plays the same path in reverse.
// Purely visual. Vehicles, capsules, clocks and packets never wait for it.
import * as T from '../three.js?v=18a1fb25';

const clamp=T.MathUtils.clamp,smooth=T.MathUtils.smoothstep,PI=Math.PI;
// Lateral standing distance from the centreline of each vehicle.
const beside={bike:.50,bike2:.50,atv:.86,atv2:.86,ski:1.36};
const reachMax=3.4,sides=['Left','Right'];
const V=()=>new T.Vector3(),Q=()=>new T.Quaternion(),M=()=>new T.Matrix4();

export function mountStep({group,bones}){
 const data=group.userData,all=Object.values(bones),held=all.map(Q);
 const shown=M(),fixed=M(),anchor=M(),rel=M(),inv=M(),m=M(),one=V().set(1,1,1);
 const homeP=V(),homeQ=Q(),toP=V(),toQ=Q(),v=V(),w=V(),n=V(),pole=V(),a=V(),b=V(),c=V();
 const q=Q(),q2=Q(),p2=Q(),size=V(),goal=V(),hipQ=Q(),hipP=V();
 const X=V(),Z=V(),Y=V().set(0,1,0);
 // Endpoints in group space for the held pose, and in pivot space per frame.
 const end=()=>({hip:V(),hipQ:Q(),foot:[V(),V()],footQ:[Q(),Q()],hand:[V(),V()],handQ:[Q(),Q()]});
 const kept=end(),from=end(),live=end();
 let key,seen=0,phase='',ride='',on=false,time=0,length=0,side=1,moved=false,fresh=false,level=null,climb=null,pace=0,walked=0,total=0,near=0;
 let centered=false,portable=false,grasp,interrupted=false;
 const origin=V(),heading=Q();
 const path=[V(),V(),V()];let turn0=0,turn1=0;

 function ends(out,frame){
  const read=(bone,p,r)=>{m.multiplyMatrices(frame,bone.matrixWorld).decompose(p,r,size)};
  read(bones.Hips,out.hip,out.hipQ);
  for(let i=0;i<2;i++){
   read(bones[sides[i]+'Foot'],out.foot[i],out.footQ[i]);
   read(bones[sides[i]+'Hand'],out.hand[i],out.handQ[i])
  }
 }
 function hold(){
  // Bones still carry the pose of the last painted frame.
  for(let i=0;i<all.length;i++)held[i].copy(all[i].quaternion);
  hipP.copy(bones.Hips.position);
  group.updateWorldMatrix(true,true);
  ends(kept,inv.copy(group.matrixWorld).invert())
 }
 // Boats, the catapult and the hover board solve their own paths. Their
 // first and last frames still differ from the pose around them, so ease
 // the joints across that seam. before() keeps the last painted pose.
 const past=all.map(Q),seam=all.map(Q),pastHip=V(),seamHip=V(),pastP=V(),pastQ=Q(),seamP=V(),seamQ=Q();
 const shownHip=V(),shownTurn=Q(),hipRow=all.indexOf(bones.Hips);
 let tag='',ease=0,span25=.26,carried=false,known=false,frameTime=0,hopped=0;const easeTime=.26;
 function soften(dt){
  const kind=data.boat22||(data.mount673?data.mount673.launch>6.2?'fly':data.mount673.launch!=null?'launch':'mount':
   data.ride518?.duck30!=null?'hover':'');
  if(kind!==tag){
   // The hover deck floats well clear of the ground. Rise and drop with it
   // instead of changing height between two frames.
   const e=group.matrixWorld.elements,o=shown.elements;
   group.updateWorldMatrix(false,false);
   const gap=o[13]-e[13];
   hopped=(kind==='hover'||tag==='hover')&&Math.abs(gap)<1.1&&Math.hypot(o[12]-e[12],o[14]-e[14])<.6?gap:0;
   const hover=kind==='hover'||tag==='hover';
   tag=kind;
   for(let i=0;i<all.length;i++)seam[i].copy(past[i]);
   seamHip.copy(pastHip);seamP.copy(pastP);seamQ.copy(pastQ);carried=false;span25=easeTime;
   if(known&&!hover){
    // The craft also moves the pivot: from the waterline down to the lowest
    // rung, or from the pier onto the deck. Start from the body as it was
    // last seen, not from the same offset on the new pivot.
    const rig=bones.Hips.parent;rig.updateWorldMatrix(true,false);bones.Hips.updateWorldMatrix(false,false);
    const gap=v.setFromMatrixPosition(bones.Hips.matrixWorld).distanceTo(shownHip);
    if(gap<1.6){
     rig.worldToLocal(seamHip.copy(shownHip));
     rig.getWorldQuaternion(p2);seam[hipRow].copy(p2.invert()).multiply(shownTurn);
     carried=true;span25=easeTime+.24*gap
    }
   }
   ease=span25;
  }
  if(!(ease>0)||phase)return;
  ease-=dt;
  if(ease<=0)return;
  const k=smooth(ease/span25,0,1);
  for(let i=0;i<all.length;i++)all[i].quaternion.slerp(seam[i],k);
  if(carried||bones.Hips.position.distanceTo(seamHip)*group.scale.y<.65)bones.Hips.position.lerp(seamHip,k);
  if(kind==='hover'||!kind){
   // The deck is a step up from the ground.
   homeP.copy(group.position);homeQ.copy(group.quaternion);
   if(!carried&&homeP.distanceTo(seamP)<.5)group.quaternion.slerp(seamQ,k);
   if(!hopped&&!carried)group.position.lerp(seamP,homeP.distanceTo(seamP)<.5?k:0);
   group.position.y+=hopped*k;moved=true
  }
  group.updateWorldMatrix(false,true)
 }
 function stop(){phase='';data.mounting=null}
 // Called before the clips are sampled. next is the vehicle, '' on foot or
 // null for any activity with its own entry and exit.
 function before(next,dt,speed){
  if(dt>0){pastP.copy(group.position);pastQ.copy(group.quaternion)}
  if(moved){group.position.copy(homeP);group.quaternion.copy(homeQ);moved=false}
  seen++;fresh=false;
  if(dt>0){
   for(let i=0;i<all.length;i++)past[i].copy(all[i].quaternion);
   pastHip.copy(bones.Hips.position);frameTime=dt
  }
  const prior=key;key=next;
  if(next)portable=!!data.cycle682?.portable134;
  if(next===null){if(phase)stop();return}
  if(prior!==undefined&&prior!==null&&prior!==next&&(!prior||!next)&&seen<=2){
   interrupted=!!phase;hold();
   phase='hold';ride=next||prior;on=!!next;time=0;fixed.copy(shown);
   data.mounting=on?'on':'off'
  }
  if(!phase||phase==='hold')return;
  // Never leave the rider behind a vehicle that is already pulling away.
  const v0=Math.abs(on?speed:0);
  time+=dt*(centered?1+Math.min(.85,v0*.12):on?1+Math.min(3,Math.max(0,v0-.35)*2.6):1+Math.min(1,speed*.35))
 }
 const walking=()=>phase==='walk';
 function start(){
  phase='step';time=0;level=climb=null;length=centered?(on?.56:.48):on?1:.92
 }
 function bezier(out,p,o,r,t){
  const f=1-t;
  return out.copy(p).multiplyScalar(f*f).addScaledVector(o,2*t*f).addScaledVector(r,t*t)
 }
 // Two-bone reach in world space. Segment lengths are never changed.
 function spin(bone,delta){
  bone.parent.getWorldQuaternion(p2);
  bone.quaternion.premultiply(q2.copy(p2).invert().multiply(delta).multiply(p2));
  bone.updateWorldMatrix(false,true)
 }
 function aim(bone,child,dir){
  a.setFromMatrixPosition(bone.matrixWorld);
  b.setFromMatrixPosition(child.matrixWorld).sub(a).normalize();
  spin(bone,q.setFromUnitVectors(b,c.copy(dir).normalize()))
 }
 function limb(base,joint,tip,target,bend){
  const A=v.setFromMatrixPosition(base.matrixWorld),B=w.setFromMatrixPosition(joint.matrixWorld);
  const upper=A.distanceTo(B),lower=B.distanceTo(n.setFromMatrixPosition(tip.matrixWorld));
  const dir=n.copy(target).sub(A);
  const d=clamp(dir.length(),Math.abs(upper-lower)+.004,upper+lower-.0015);dir.normalize();
  pole.copy(bend).addScaledVector(dir,-bend.dot(dir));
  if(pole.lengthSq()<1e-6)pole.copy(B).sub(A).addScaledVector(dir,-B.sub(A).dot(dir));
  pole.normalize();
  const along=(upper*upper-lower*lower+d*d)/(2*d);
  pole.multiplyScalar(Math.sqrt(Math.max(0,upper*upper-along*along))).addScaledVector(dir,along);
  const fore=w.copy(dir).multiplyScalar(d).sub(pole);
  aim(base,joint,pole);aim(joint,tip,fore)
 }
 function face(bone,world){
  bone.parent.getWorldQuaternion(p2);bone.quaternion.copy(p2.invert()).multiply(world);
  bone.updateWorldMatrix(false,true)
 }
 const span=(t,x,y)=>smooth(t,x,y);
 // Run after the clip or the ride solver, before clothing reads the bones.
 function apply(dt,speed){
  if(!phase)return;
  homeP.copy(group.position);homeQ.copy(group.quaternion);
  if(phase==='hold'){
   for(let i=0;i<all.length;i++)all[i].quaternion.copy(held[i]);
   bones.Hips.position.copy(hipP);group.updateWorldMatrix(true,true);return
  }
  if(phase==='walk'){
   walked=Math.min(total,walked+pace*dt*(time>1.4?3:1));
   const t=walked/total;
   bezier(toP,path[0],path[1],path[2],t);
   bezier(v,path[0],path[1],path[2],Math.min(1,t+.05)).sub(bezier(w,path[0],path[1],path[2],Math.max(0,t-.05)));
   let yaw=Math.atan2(v.x,v.z);
   const toward=(p,r,k)=>p+Math.atan2(Math.sin(r-p),Math.cos(r-p))*k;
   yaw=toward(turn0,yaw,span(t,0,.35)*span(total,.35,1));yaw=toward(yaw,turn1,span(t,.6,1));
   group.position.copy(toP);group.quaternion.setFromAxisAngle(Y,yaw);moved=true;
   group.updateWorldMatrix(true,true);
   if(t>=1){
    hold();rel.compose(group.position,group.quaternion,group.scale);start()
   }
   return
  }
  // On exit the ride speed is gone. Use the actual walking speed
  // from the clip, so a running start clears the saddle sooner.
  if(!on&&!centered)time+=dt*Math.min(.6,Math.abs(speed||0)*.12);
  const u=Math.min(1,time/length);
  if(u>=1)return stop();
  const pivot=group.parent;
  pivot.updateWorldMatrix(true,false);group.updateWorldMatrix(false,true);
  // The solved pose of this frame is the live endpoint.
  inv.copy(pivot.matrixWorld).invert();
  ends(live,inv);
  // Portable gear moves with the player. Pinning a removed vehicle in
  // world space drags a rider backward if they start walking mid-step.
  if(!on&&!centered){
   rel.multiplyMatrices(inv,fixed).decompose(toP,toQ,size);
   // Retain the planted foot for small shifts of the pivot. Once walking
   // away, follow the player instead of stretching back to a stale seat.
   const away=toP.distanceTo(origin),yaw=toQ.angleTo(heading);
   if(away>.16)toP.lerp(origin,1-.16/away);
   if(yaw>.27)toQ.slerp(heading,1-.27/yaw);
   rel.compose(toP,toQ,size)
  }else rel.decompose(toP,toQ,size);
  from.hip.copy(kept.hip).applyMatrix4(rel);from.hipQ.copy(toQ).multiply(kept.hipQ);
  for(let i=0;i<2;i++){
   from.foot[i].copy(kept.foot[i]).applyMatrix4(rel);from.footQ[i].copy(toQ).multiply(kept.footQ[i]);
   from.hand[i].copy(kept.hand[i]).applyMatrix4(rel);from.handQ[i].copy(toQ).multiply(kept.handQ[i])
  }
  if(!on){
   // The ground solver can flex while the soles cross the edge of a pad.
   // Settle onto the standing height instead of following every sample.
   const y=live.hip.y,k=1-Math.exp(-dt*12),last=smooth(u,.6,1);
   for(let i=0;i<2;i++){
    if(level==null)sole[i].copy(live.foot[i]);else sole[i].lerp(live.foot[i],k);
    live.foot[i].lerp(sole[i],1-last)
   }
   level=level==null?y:level+(y-level)*(1-Math.exp(-dt*7));
   live.hip.y=level+(y-level)*smooth(u,.72,1)
  }
  const A=on?from:live,B=on?live:from,r=on?u:1-u;
  // Vehicle axes in pivot space.
  const frameQ=on?homeQ:toQ;
  X.set(1,0,0).applyQuaternion(frameQ);Z.set(0,0,1).applyQuaternion(frameQ);
  const s=side,outer=s>0?1:0,inner=1-outer,sc=group.scale.y;
  // A short rider steps on the pedal first. A tall one straddles the frame.
  // Decide once. Breathing moves the hips across the line.
  const step=climb??=!ride.startsWith('bike')||A.hip.y<B.hip.y;
  // A frame spawned around the rider has no seat to swing over. Step
  // straight between the two pedals and the floor, one foot at a time.
  // This also covers a passenger whose vehicle disappeared at their feet.
  if(centered){
   const k=span(r,0,1),back=on?1-k:k;
   group.position.lerp(toP,back);group.quaternion.slerp(toQ,back);moved=true;
   // Keep the hands with the grips while the feet take the weight.
   if(!grasp){
    const reach=new Set();
    for(const name of sides)bones[name+'Arm'].traverse(b=>reach.add(b));
    grasp=all.map(b=>reach.has(b))
   }
   const grip=span(r,.13,.57);
   for(let i=0;i<all.length;i++)all[i].quaternion.slerp(held[i],grasp[i]?(on?1-grip:grip):back);
   bones.Hips.position.lerp(hipP,back);
   // Compress slightly as the first foot takes the weight.
   bones.Hips.position.y-=.032*Math.sin(PI*r)*span(1-r,.40,.65);
   group.updateWorldMatrix(false,true);pivot.getWorldQuaternion(hipQ);
   for(let i=0;i<2;i++){
    const t=i?span(r,.03,.82):span(r,.18,.97),name=sides[i],g=i?-1:1;
    goal.copy(A.foot[i]).lerp(B.foot[i],t);
    const arc=Math.sin(PI*t);
    goal.x+=g*.047*arc;goal.z+=.048*arc;
    pivot.localToWorld(goal);
    hipD.copy(Z).addScaledVector(X,g*.16).applyQuaternion(hipQ);
    limb(bones[name+'UpLeg'],bones[name+'Leg'],bones[name+'Foot'],goal,hipD);
    anchorQ.copy(A.footQ[i]).slerp(B.footQ[i],t).premultiply(hipQ);
    face(bones[name+'Foot'],anchorQ)
   }
   return
  }
  const hips=step?span(r,.15,.84):span(r,.14,.74);
  const swing=step?span(r,.26,.82):span(r,.08,.66),plant=step?span(r,.03,.31):span(r,.64,.98);
  const blend=span(r,.08,.92),arch=Math.sin(PI*hips),busy=Math.sin(PI*r);
  for(let i=0;i<all.length;i++){
   const live0=all[i].quaternion;
   if(on)live0.copy(q.copy(held[i]).slerp(live0,blend));
   else live0.slerp(held[i],blend)
  }
  // Root first, then the pelvis on its own path through the saddle.
  group.position.copy(homeP).lerp(toP,on?1-hips:hips);
  group.quaternion.copy(homeQ).slerp(toQ,on?1-blend:blend);moved=true;
  hipQ.copy(A.hipQ).slerp(B.hipQ,blend);
  goal.copy(A.hip).lerp(B.hip,hips);goal.y+=arch*(step?.105:.045)*(.6+.4*sc);
  group.updateWorldMatrix(false,false);
  const root=bones.Hips.parent;root.updateWorldMatrix(true,false);
  pivot.localToWorld(goal);bones.Hips.position.copy(root.worldToLocal(goal));
  pivot.getWorldQuaternion(q);q.multiply(hipQ);
  root.getWorldQuaternion(p2);bones.Hips.quaternion.copy(p2.invert()).multiply(q);
  bones.Hips.updateWorldMatrix(false,true);
  // Fold over the bars and away from the leg in the air.
  pivot.getWorldQuaternion(hipQ);
  const lean=Math.sin(PI*swing);
  v.copy(X).applyQuaternion(hipQ);q.setFromAxisAngle(v,.30*busy*.5);spin(bones.Spine02,q);
  v.copy(X).applyQuaternion(hipQ);q.setFromAxisAngle(v,.30*busy*.5);spin(bones.Spine01,q);
  v.copy(Z).applyQuaternion(hipQ);q.setFromAxisAngle(v,-s*.13*lean);spin(bones.Spine02,q);
  for(const i of [inner,outer]){
   const out=i===outer,t=out?swing:plant,name=sides[i],g=i?-1:1;
   if(out){
    // Over the back of the saddle, clear of the seat at every stature.
    n.copy(B.hip).addScaledVector(Z,-(.33+.07*sc));n.y=B.hip.y+.07;
    pole.copy(n).multiplyScalar(2).addScaledVector(A.foot[i],-.5).addScaledVector(B.foot[i],-.5);
    bezier(goal,A.foot[i],pole,B.foot[i],t)
   }else{
    goal.copy(A.foot[i]).lerp(B.foot[i],t);goal.y+=(step?.10:.05)*Math.sin(PI*t)
   }
   const knee=hipP;knee.copy(Z).multiplyScalar(1-.45*(out?lean:0)).addScaledVector(X,g*(.16+(out?1.0*lean:0)));knee.y+=.05;
   pivot.localToWorld(goal);knee.applyQuaternion(hipQ);
   limb(bones[name+'UpLeg'],bones[name+'Leg'],bones[name+'Foot'],goal,knee);
   q.copy(A.footQ[i]).slerp(B.footQ[i],t).premultiply(hipQ);
   if(out&&lean>.001){v.copy(X).applyQuaternion(hipQ);q.premultiply(p2.setFromAxisAngle(v,.55*lean))}
   face(bones[name+'Foot'],anchorQ.copy(q))
  }
  for(let i=0;i<2;i++){
   const name=sides[i],g=i?-1:1,h=i===inner?span(r,.02,.27):span(r,.16,.50);
   const hand=bones[name+'Hand'];
   goal.setFromMatrixPosition(hand.matrixWorld);
   pivot.localToWorld(b.copy(B.hand[i]));goal.lerp(b,h);
   hand.getWorldQuaternion(anchorQ);
   q.copy(B.handQ[i]).premultiply(hipQ);anchorQ.slerp(q,h);
   // Keep the elbow on the side the solved pose already chose.
   const elbow=hipP.setFromMatrixPosition(bones[name+'ForeArm'].matrixWorld).sub(a.setFromMatrixPosition(bones[name+'Arm'].matrixWorld));
   elbow.normalize().addScaledVector(v.copy(X).applyQuaternion(hipQ),g*.35);elbow.y-=.25;
   limb(bones[name+'Arm'],bones[name+'ForeArm'],hand,goal,elbow);
   face(hand,anchorQ)
  }
  group.updateWorldMatrix(false,true)
 }
 const anchorQ=Q(),hipD=V();
 // Called once every pivot has its final transform for the frame.
 function place(){
  seen=0;
  const pivot=group.parent;if(!pivot)return;
  pivot.updateWorldMatrix(true,false);
  if(phase==='hold'){
   rel.multiplyMatrices(inv.copy(pivot.matrixWorld).invert(),fixed).decompose(toP,toQ,size);
   if(Math.hypot(toP.x,toP.z)>reachMax||Math.abs(toP.y)>1.7){stop();shown.copy(group.matrixWorld);return}
   group.position.copy(toP);group.quaternion.copy(toQ);moved=true;
   // Stand on whichever side the feet already are. Mount from the left
   // when there is no preference.
   const across=on?toP.x:-V1.copy(toP).applyQuaternion(q.copy(toQ).invert()).x;
   side=across<-.12?-1:1;fresh=true;
   origin.copy(toP);heading.copy(toQ);
   centered=portable||interrupted||Math.hypot(toP.x,toP.z)<.34&&Math.abs(toP.y)<.48;
   const stand=beside[ride],d=Math.hypot(toP.x-side*stand,toP.z-(ride.endsWith('2')?-.45:.02));
   if(on&&!centered&&d>.30&&Math.hypot(toP.x,toP.z)>.35&&(ride==='ski'?toP.y>.4&&Math.abs(toP.x)>stand-.1:Math.abs(toP.y)<.5)){
    path[0].copy(toP);path[2].set(side*stand,ride==='ski'?toP.y:0,ride.endsWith('2')?-.45:.02);
    path[1].copy(path[0]).lerp(path[2],.5);
    // Round the nose or tail instead of cutting a corner of the vehicle.
    if(Math.abs(toP.x)<stand&&Math.abs(toP.z)>1)path[1].x=side*(stand+.22);
    total=0;v.copy(path[0]);
    for(let i=1;i<=8;i++){bezier(w,path[0],path[1],path[2],i/8);total+=w.distanceTo(v);v.copy(w)}
    v.set(0,0,1).applyQuaternion(toQ);turn0=Math.atan2(v.x,v.z);turn1=0;
    pace=clamp(total/.78,1.25,3.7);walked=0;phase='walk';time=0
   }else start()
  }
  soften(frameTime);
  group.updateWorldMatrix(false,false);shown.copy(group.matrixWorld);
  bones.Hips.updateWorldMatrix(true,false);
  shownHip.setFromMatrixPosition(bones.Hips.matrixWorld);bones.Hips.getWorldQuaternion(shownTurn);known=true
 }
 const V1=V(),sole=[V(),V()];
 return {before,apply,place,walking,get pace(){return pace},get active(){return phase},get fresh(){return fresh},
  get amount(){return phase==='step'?Math.min(1,time/length):0}}
}
