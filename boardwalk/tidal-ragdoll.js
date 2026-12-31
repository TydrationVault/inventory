import * as T from './three.js?v=18a1fb25';
// The velocity of the hips moves the avatar pivot. Joint velocities here
// are relative to that moving frame, in the skin's own length units.
export function impactDoll(hit,yaw){
 const V=T.Vector3,rot=new T.Group(),v=new V(),d=new V(),tmp=new V(),from=new V(),to=new V();
 const arm=rot.matrix.clone(),delta=rot.matrix.clone();
 let rig,links=[],points,old,pose,child,hip,remaining=0,span,rest,turns,basis;
 const dt=1/120;
 // The boardwalk uses the same articulated rig with solid contacts,
 // friction and restitution instead of the course's moving water frame.
 const road=hit.road;
 const target=road?rot.matrix.clone():null,turn=road?rot.quaternion.clone():null;
 let pads,elapsedRoad=0;
 function bind(W,r,b){
  rig=b;hip=r.i.Hips;links.length=0;
  pose=W.slice();rest=Array.from({length:b.n},(_,i)=>new V().fromArray(W,i*16+12));
  points=rest.map(p=>p.clone());child=points.map(()=>-1);
  const center=points[hip],head=points[r.i.Head];
  span=Math.max(.001,head.distanceTo(center));
  const {vx,vz}=hit,dir=Math.PI-yaw,c=Math.cos(dir),s=Math.sin(dir);
  const axis=new V(c*vz+s*vx,2.1,s*vz-c*vx).normalize().multiplyScalar(5.7+Math.min(4,Math.hypot(vx,vz)*.37));
  if(road){
   axis.set(5.45+road.energy*2.8,road.side*.92,road.side*(1.35+road.energy*.66));
  }
  // Turn each limb from its parent's current frame. Measured from the
  // standing pose, a head or hand past upside down flips over in a frame.
  turns=points.map(()=>new T.Quaternion());basis=null;
  const l=r.i.LeftUpLeg,q=r.i.RightUpLeg,top=r.i.Spine1??r.i.Spine;
  if(l>=0&&q>=0&&top>=0)basis={l,q,top,rest:frame14(rest,l,q,top,new T.Quaternion()).invert()};
  pads=b.names.map(n=>/Hips|Spine/.test(n)?.143:n==='Head'?.155:/UpLeg|Leg|Arm|Shoulder|Neck/.test(n)?.092:/Toe|Hand/.test(n)?.048:.073)
  old=points.map((p,i)=>{
   const whip=/Hand|ForeArm|Toe|Foot/.test(b.names[i])?2.5:.32;
   v.crossVectors(axis,d.subVectors(p,center)).addScaledVector(tmp.set(Math.sin(i*2),Math.cos(i*4),Math.sin(i*5)),span*whip);
   if(road)v.y+=road.launch;
   return p.clone().addScaledVector(v,-dt)
  });
  function link(a,b,low=1,high=1){
   if(a<0||b<0||a==null||b==null)return;
   const len=rest[a].distanceTo(rest[b]);
   if(len>span*.00001)links.push([a,b,len*low,len*high])
  }
  for(const i of b.order){
   const j=b.parent[i];if(j<0)continue;
   link(j,i);if(child[j]<0||i===r.i.Spine||i===r.i.Neck)child[j]=i;
   if(b.parent[j]>=0)link(b.parent[j],i,/Leg|ForeArm|Foot|Hand|Arm/.test(b.names[i])?.34:.76,1.18)
  }
  const torso=['Hips','Spine','Spine1','Spine2','LeftShoulder','RightShoulder','LeftUpLeg','RightUpLeg','Neck'].map(n=>r.i[n]);
  torso.forEach((i,n)=>torso.slice(0,n).forEach(j=>link(i,j,.99,1.01)));
  link(r.i.Spine1,r.i.Head,.89,1.08);
  link(r.i.LeftLeg,r.i.RightLeg,.44,3.3);
  link(r.i.LeftArm,r.i.RightArm,.87,1.18)
 }
 // The pelvis has three known corners, so it keeps its roll as well.
 function frame14(list,l,q,top,out){
  from.subVectors(list[l],list[q]).normalize();
  to.subVectors(list[top],list[hip]);to.addScaledVector(from,-to.dot(from)).normalize();
  d.crossVectors(from,to);
  return out.setFromRotationMatrix(arm.makeBasis(from,to,d))
 }
 function solve(wet,floor){
  if(road)elapsedRoad+=dt;
  for(let i=0;i<points.length;i++){
   const p=points[i],q=old[i];
   v.subVectors(p,q).multiplyScalar(wet?.948:road&&elapsedRoad>1.08?.945:.9988);q.copy(p);
   p.add(v);
   // Air drag on loose limbs and buoyancy after entry.
   if(road)p.y-=9.81*dt*dt;
   else if(i!==hip)p.y+=span*(wet?1.65:-.72)*dt*dt
  }
  for(let j=0;j<7;j++){
   for(const [i,k,low,high] of links){
    const a=points[i],b=points[k],len=d.subVectors(b,a).length();
    if(len<1e-8||len>=low&&len<=high)continue;
    const e=(len-Math.max(low,Math.min(high,len)))/len;
    const w=i===hip?.18:k===hip?.82:.5;
    a.addScaledVector(d,e*w);b.addScaledVector(d,-e*(1-w))
   }
   // Reproject every joint after every pass so a limb cannot stay
   // under the road or accelerate through the ceiling of the underpass.
   if(road)for(let i=0;i<points.length;i++){
    const p=points[i],q=old[i],pad=pads[i];
    if(p.y<pad){
     const rebound=Math.max(0,q.y-p.y)*.22;
     p.y=pad;q.y=pad-rebound;
     q.x+=(p.x-q.x)*.19;q.z+=(p.z-q.z)*.19
    }else if(p.y>road.ceiling-pad)p.y=q.y=road.ceiling-pad
   }
  }
  d.subVectors(rest[hip],points[hip]);
  if(road)d.y=0;
  for(let i=0;i<points.length;i++){points[i].add(d);old[i].add(d);
   if(floor&&points[i].y<pads[i])points[i].y=old[i].y=pads[i]
  }
 }
 return {wet:false,apply(W,r,b,elapsed){
  if(!rig||road&&rig!==b)bind(W,r,b);
  if(rig!==b)return;
  remaining+=Math.min(.09,elapsed);
  while(remaining>=dt){solve(this.wet,this.floor27);remaining-=dt}
  for(const i of b.order){
   const j=child[i]>=0?child[i]:b.parent[i],up=b.parent[i];
   if(up>=0)turns[i].copy(turns[up]);else turns[i].identity();
   if(j<0)continue;
   if(i===hip&&basis)frame14(points,basis.l,basis.q,basis.top,turns[i]).multiply(basis.rest);
   from.subVectors(rest[j],rest[i]);to.subVectors(points[j],points[i]);
   if(from.lengthSq()>1e-10&&to.lengthSq()>1e-10){
    if(i!==hip||!basis){
     from.normalize().applyQuaternion(turns[i]);
     turns[i].premultiply(rot.quaternion.setFromUnitVectors(from,to.normalize()))
    }
    rot.quaternion.copy(turns[i]);
    delta.makeRotationFromQuaternion(rot.quaternion);
    arm.fromArray(pose,16*i).premultiply(delta).setPosition(points[i]);
    // Blend the current locomotion pose back in without shearing the
    // clothing and accessory transforms during the get-up.
    if(road&&this.recover>0){
     target.fromArray(W,16*i);
     turn.setFromRotationMatrix(target);
     rot.quaternion.setFromRotationMatrix(arm).slerp(turn,this.recover);
     v.fromArray(W,16*i+12);
     tmp.copy(points[i]).lerp(v,this.recover);
     arm.makeRotationFromQuaternion(rot.quaternion).setPosition(tmp)
    }
    arm.toArray(W,16*i)
   }else points[i].toArray(W,i*16+12)
  }
 }}
}
