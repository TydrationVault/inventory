// Keep the contact phase advancing with world travel during takeoff and
// recovery. The original flight, game distance and jump clock are untouched.
export function jumpPlant(T,group,bones,sample,speeds,actions,measure,uneven=[0,0]){
 const V=()=>new T.Vector3(),Q=()=>new T.Quaternion(),smooth=T.MathUtils.smoothstep;
 const pose=()=>({point:V(),angle:Q(),toe:Q()});
 const shoes=['Left','Right'].map(side=>({side,foot:bones[side+'Foot'],toeBone:bones[side+'ToeBase'],rest:pose(),goal:pose(),from:pose(),offset:V(),...pose()}));
 for(const s of shoes){s.hold=V();s.hop=0;s.live=V();s.seen=pose();s.keep=pose()}
 const far=s=>s.live.distanceToSquared(s.point)>.0121;
 let turnover=0,tracked=false;
 const across=V().set(1,0,0);
 const inv=new T.Matrix4(),heading=Q(),local=Q(),point=V(),hip=V(),q=Q();
 let kind='',motion='',launch=0,travel=0,landing=0,touch=0,weight=0,lead=1,reachZ=.255,contact=false,aim=.29;
 const output={apply,phase:null,clearLeft:0,clearRight:0};
 let stopping=-1,first=0,groundMove=false,arrive721='';
 function capture(name){
  group.updateWorldMatrix(true,true);
  inv.copy(group.matrixWorld).invert();local.copy(group.getWorldQuaternion(heading)).invert();
  for(const s of shoes){
   const dst=s[name];
   s.foot.getWorldPosition(dst.point).applyMatrix4(inv);
   if(name==='from')dst.point.y-=uneven[+(s===shoes[1])]/group.scale.y;
   s.foot.getWorldQuaternion(dst.angle).premultiply(local);
   dst.toe.copy(s.toeBone.quaternion)
  }
 }
 function guide(action,p,phase,time,dt,distance,speed,air,begin,landed){
  if(begin||!kind||action.startsWith('jump')&&action!==kind){
   arrive721='';turnover=0;tracked=false;kind=action;launch=phase;travel=landing=touch=0;stopping=-1;groundMove=false;
   capture('from');lead=+(shoes[1].from.point.z>shoes[0].from.point.z);
   if(kind==='jumpRun'){
    // Test the actual sole. A loaded forefoot can leave the ankle
    // several centimetres above its standing height.
    const floor=measure();
    contact=(lead?floor.rightLift:floor.leftLift)>-.006;
    aim=Math.min(.294,Math.max(.18,speed*(air?.ready704||.1)/group.scale.y-.19))
   }else if(kind==='jumpWalk'){
    // A jump can arrive before the first full stride. Preserve the
    // measured stance offset and ease in the unfinished swing.
    const floor=measure();
    sample('walk',launch,1);capture('goal');
    for(const s of shoes){
     s.offset.subVectors(s.from.point,s.goal.point);
     s.starting=s.offset.lengthSq()>.00010;
     s.loaded=(s===shoes[0]?floor.leftLift:floor.rightLift)>-.005
    }
   }
   sample('idle',time/actions.idle.duration%1,1);capture('rest');
   // A standing jump can follow a stride that has only just been let go.
   // Keep the weight-bearing shoe near its print and bring the other one
   // down during the crouch, rather than closing both within one frame.
   const prop=+(shoes[1].from.point.y-shoes[1].rest.point.y<shoes[0].from.point.y-shoes[0].rest.point.y);
   for(let j=0;j<2;j++){
    const s=shoes[j],a=s.from.point,b=s.rest.point,x=a.x-b.x,z=a.z-b.z,d=Math.hypot(x,z);
    s.hold.copy(b);
    if(j===prop&&a.y-b.y<.06&&d>.001){const k=Math.min(1,.16/d);s.hold.x+=x*k;s.hold.z+=z*k}
    s.hop=a.y-b.y<.06?Math.min(.045,.35*Math.hypot(a.x-s.hold.x,a.z-s.hold.z)):0
   }
  }
  const scale=group.scale.y;
  output.clearLeft=output.clearRight=0;
  const t=action==='idle'?1.60:p*1.60;
  const taking=t<.75;
  const gap=taking?t-.20:1.30-t;
  // Only the 175 ms edges of the airborne capture can blend into a stance.
  if(gap>.175){tracked=false;return null}
  weight=1-smooth(gap,0,.175);
  motion=kind==='jumpRun'?'run':kind==='jumpWalk'?'walk':'idle';
  // Keep the approved takeoff and flight capture. During the usual
  // landing blend, meet the ground in the gait the player has steered
  // into, even if the jump began from a complete stop.
  if(!taking&&dt>0&&action!=='idle'){
   if(air?.flying||landed||!arrive721){
    arrive721=distance/dt>2.92?'run':distance/dt>.14?'walk':distance>.00001?'idle':motion;
   }
   motion=arrive721
  }
  output.phase=null;
  const stride=motion==='idle'?0:speeds[motion]*actions[motion].duration;
  const step=distance/scale;
  if(!taking&&motion!=='idle'){
   if(step<.00001){
    // Also ease the stride closed when the stick is released in the
    // last instant of a flight or on the very frame of contact.
    if(groundMove&&stopping<0){
     capture('from');stopping=0;
     first=+(shoes[1].from.point.y-shoes[1].rest.point.y>shoes[0].from.point.y-shoes[0].rest.point.y)
    }
    motion='idle';groundMove=false
   }else{groundMove=true;stopping=-1}
  }
  if(taking){
   const ground=air?.prep704>0?1:dt>0?Math.max(0,1-(air?.age||0)/dt):0;
   travel+=step*ground;
   if(motion==='walk')sample(motion,(launch+travel/stride)%1,1);
  }else if(motion!=='idle'){
   // Match the final left/right stance of each baked recovery. Advance
   // the feet by actual distance even while the torso is absorbing impact.
   const end=motion==='run'?.56:.5;
   if(landed||air?.flying){
    const count=Math.ceil(.3/Math.max(.001,dt)-1e-5);
    // Keep the strike timeline signed. A short stride can begin just
    // before phase zero. Only the looped animation sample wraps.
    landing=end-step*(count-1)/stride;touch=0;
    reachZ=.255+Math.min(.11,Math.max(0,(.29-landing)*stride-.68))
   }else{
    landing+=step/stride;touch+=step
   }
   output.phase=landing-Math.floor(landing);
   sample(motion,output.phase,1)
  }
  if(motion!=='idle'&&(!taking||motion==='walk'))capture('goal');
  // Keep the soles on their shared landing marks during the few
  // centimetres before a very light input hands off to short steps.
  const short721=!taking&&!air?.flying&&arrive721==='idle'&&distance>.00001&&distance<=.14*dt;
  if(short721)touch=landed?0:touch+step;
  for(const s of shoes){
   const dst=motion==='idle'?s.rest:s.goal;
   s.point.copy(dst.point);
   s.angle.copy(dst.angle);s.toe.copy(dst.toe);
   if(short721)s.point.z-=touch;
   s.amount=weight
  }
  if(taking&&motion==='idle'){
   const u=Math.min(1,t/.16),w=smooth(u,0,1);
   for(const s of shoes){
    s.point.lerpVectors(s.from.point,s.hold,w);
    s.point.y+=s.hop*Math.sin(Math.PI*u);
    s.angle.slerpQuaternions(s.from.angle,s.rest.angle,w);
    s.toe.slerpQuaternions(s.from.toe,s.rest.toe,w)
   }
  }
  // If movement is released during recovery, lower the lifted shoe
  // first. This can finish just after the idle pose resumes.
  if(taking&&motion==='walk'){
   for(const s of shoes)if(s.starting){
    if(s.loaded){
     s.point.copy(s.from.point);s.point.z-=travel;
     s.angle.copy(s.from.angle);s.toe.copy(s.from.toe);
     const pass=smooth(-s.point.z,.31,.52);
     if(pass){
      s.point.lerp(s.goal.point,pass);
      s.angle.slerp(s.goal.angle,pass);s.toe.slerp(s.goal.toe,pass);
      s.point.y+=.058*Math.sin(Math.PI*pass)
     }
    }else{
     const w=1-smooth(t,0,.192);
     s.point.lerp(s.from.point,w);
     s.angle.slerp(s.from.angle,w);s.toe.slerp(s.from.toe,w);
     s.point.y+=.042*Math.sin(w*Math.PI)
    }
   }
  }
  if(stopping>=0){
   stopping+=dt;
   for(let j=0;j<2;j++){
    const s=shoes[(first+j)%2],u=Math.min(1,Math.max(0,stopping/.1-j)),v=smooth(u,0,1);
    s.point.lerpVectors(s.from.point,s.rest.point,v);
    s.point.y+=.048*Math.sin(Math.PI*u);
    s.angle.slerpQuaternions(s.from.angle,s.rest.angle,v);
    s.toe.slerpQuaternions(s.from.toe,s.rest.toe,v)
   }
   if(stopping>=.2)stopping=-1
  }
  if(motion==='run'&&taking){
   // A sprint can be between contacts on jump input. Put the leading
   // foot down, roll off it and allow the other ankle to pass through.
   const s=shoes[lead],f=shoes[1-lead],before=s.from;
   const height=Math.max(0,before.point.y-s.rest.point.y);
   const clock=.5*t;
   const anchored=contact||height<.04;
   const reach=smooth(clock,0,Math.min(.075,.026+.16*height));
   const hold=anchored?before:s.rest;
   s.point.copy(hold.point);
   s.point.z=(anchored?before.point.z:aim)-travel;
   s.point.lerp(before.point,anchored?0:1-reach);
   const roll=.83*smooth(-s.point.z,.34,.69);
   if(roll){
    const y=s.point.y,z=.146,c=Math.cos(roll),k=Math.sin(roll);
    s.point.z+=y*k+z*(1-c);
    s.point.y+=z*k-y*(1-c)+.031*smooth(roll,0,.32)
   }
   s.angle.slerpQuaternions(before.angle,hold.angle,reach);
   if(roll)s.angle.premultiply(q.setFromAxisAngle(across,roll));
   s.toe.slerpQuaternions(before.toe,hold.toe,reach);
   f.point.copy(f.from.point);
   f.point.z+=((lead?.145:-.19)-f.point.z)*smooth(clock,.011,.125);
   // A heel already near the hip has to swing down as it passes. Raising
   // it further folds the shin through the thigh and flips the knee.
   const high=f.from.point.y;
   f.point.y+=.065*smooth(clock,0,.07)*(1-smooth(high,.42,.60))-Math.max(0,high-.48)*smooth(clock,0,.11);
   f.angle.copy(f.from.angle);f.toe.copy(f.from.toe);
   f.amount=1-smooth(clock,.038,.129);
   // A toe in the downward arc is still travelling horizontally.
   // Keep it clear until the new foothold is reached.
   if(!anchored)output[lead?'clearRight':'clearLeft']=.016*(1-smooth(reach,.94,1));
   output[lead?'clearLeft':'clearRight']=.034*smooth(clock,0,.042);
  }else if(motion==='run'&&kind==='jumpRun'){
   // The running landing is right-first. Carry that contact up to the
   // next left strike, then hand the right leg to the captured swing.
   const s=shoes[1];
   const z=reachZ-touch;
   s.point.copy(s.rest.point);s.point.z=Math.max(-.44,z);
   s.angle.copy(s.rest.angle);s.toe.copy(s.rest.toe);
   s.amount*=1-smooth(landing,.265,.43);
   // At the rear reach limit the heel lifts before its toe can drag.
   s.point.y+=.085*Math.max(smooth(landing,.26,.34),smooth(-z,.37,.50));
   const blend=smooth(t,1.535,1.60);
   if(blend){
    s.point.copy(s.goal.point);
    s.angle.copy(s.goal.angle);s.toe.copy(s.goal.toe);
    s.amount=blend
   }
  }
  // Losing speed in the air changes the stance under the body, for a player
  // over water as well as for one seen through room packets. Swing the feet
  // across to the new marks instead of swapping them.
  const swap=tracked&&!taking&&air?.flying&&dt>0&&shoes.some(far);
  for(const s of shoes)s.live.copy(s.point);
  if(swap){
   turnover=.13;
   for(const s of shoes){s.keep.point.copy(s.seen.point);s.keep.angle.copy(s.seen.angle);s.keep.toe.copy(s.seen.toe)}
  }
  tracked=!taking;
  if(turnover>0){
   turnover=Math.max(0,turnover-dt);
   const k=smooth(turnover/.13,0,1);
   for(const s of shoes){s.point.lerp(s.keep.point,k);s.angle.slerp(s.keep.angle,k);s.toe.slerp(s.keep.toe,k)}
  }
  for(const s of shoes){s.seen.point.copy(s.point);s.seen.angle.copy(s.angle);s.seen.toe.copy(s.toe)}
  return output
 }
 function apply(solve){
  const scale=group.scale.y;
  group.getWorldQuaternion(heading);
  let lower=0;
  for(const s of shoes){
   if(!s.amount)continue;
   s.point.applyMatrix4(group.matrixWorld).lerp(s.foot.getWorldPosition(point),1-s.amount);
   s.angle.premultiply(heading).slerp(s.foot.getWorldQuaternion(q),1-s.amount);
   s.toe.slerp(s.toeBone.quaternion,1-s.amount);
   bones[s.side+'UpLeg'].getWorldPosition(hip);
   const a=bones[s.side+'Leg'].position.length(),b=s.foot.position.length();
   point.subVectors(s.point,hip);
   const y=Math.sqrt(Math.max(0,((a+b-(motion==='run'?.007:.001))*scale)**2-point.x*point.x-point.z*point.z));
   lower=Math.max(lower,-point.y-y)
  }
  if(lower>.00001){
   bones.Hips.position.y-=Math.min(.175,lower/scale);
   bones.Hips.updateWorldMatrix(false,true)
  }
  for(const s of shoes)if(s.amount)solve(bones,s.side,0,s)
 }
 return {guide,get arrival721(){return arrive721},get closing(){return stopping>=0},clear(){stopping=-1;groundMove=false}}
}
