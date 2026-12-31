import * as T from '../three.js?v=18a1fb25';
import {followMission} from '../mission-poses.js';
// Quest props, the wheel pull, the water cannon and the victory cup each
// solve a whole stance. Carry the last displayed pose into and out of it as
// a fading offset, so hands travel to the job instead of appearing on it.
// Nothing here moves the player, and nothing is allocated between changes.
const span=.27;
function stageOf(data,mode){
 if(mode&&mode!=='idle'||data.tidalDoll)return -1;
 const job=data.missionPose;
 // The palm climb eases its own weight and its own hands.
 if(job)return job.kind==='coconut64'?-1:job.kind;
 if(data.pull517)return 1;
 if(data.rushPose6816)return data.rushPose6816.win?2:-1;
 if(data.mount673)return data.mount673.side===1||data.mount673.side===-1?3:-1;
 return 0
}
export function stageFade(group,bones){
 const rows=Object.values(bones).map(b=>({b,from:new T.Quaternion(),off:new T.Quaternion()}));
 const rest=new T.Quaternion(),q=new T.Quaternion(),hip=new T.Vector3(),shift=new T.Vector3();
 const right=new T.Vector3(),left=new T.Vector3(),p=new T.Vector3();
 let stage=0,time=0,fresh=false;
 return {
  // Before the bones are resampled they still show the previous frame.
  watch(data,mode){
   const next=stageOf(data,mode);
   if(next===stage)return;
   if(next===-1||stage===-1)time=0;
   else{
    for(const r of rows)r.from.copy(r.b.quaternion);
    hip.copy(bones.Hips.position);time=span;fresh=true
   }
   stage=next
  },
  apply(dt){
   if(time<=0)return false;
   if(fresh){
    fresh=false;
    for(const r of rows){
     r.off.copy(r.from).multiply(q.copy(r.b.quaternion).invert());
     if(r.off.w<0)r.off.set(-r.off.x,-r.off.y,-r.off.z,-r.off.w)
    }
    shift.subVectors(hip,bones.Hips.position)
   }
   time=Math.max(0,time-dt);
   const gone=1-T.MathUtils.smootherstep(time/span,0,1);
   right.setFromMatrixPosition(bones.RightHand.matrixWorld);left.setFromMatrixPosition(bones.LeftHand.matrixWorld);
   group.worldToLocal(right);group.worldToLocal(left);
   for(const r of rows)r.b.quaternion.premultiply(q.copy(r.off).slerp(rest,gone));
   bones.Hips.position.addScaledVector(shift,1-gone);
   group.updateWorldMatrix(false,true);
   // A held prop was placed at the solved palm. Keep it in the hand.
   right.sub(group.worldToLocal(p.setFromMatrixPosition(bones.RightHand.matrixWorld))).negate();
   left.sub(group.worldToLocal(p.setFromMatrixPosition(bones.LeftHand.matrixWorld))).negate();
   followMission(group,right,left);
   return true
  }
 }
}
