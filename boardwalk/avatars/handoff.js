import * as T from '../three.js?v=18a1fb25';
// Equipping, putting away or swapping something in the hands used to
// replace the whole arm in a single frame. Carry the last displayed pose
// over as a fading offset on top of the live one. Walking, aiming and the
// solved grip keep moving underneath, and an interrupted reach simply
// continues from wherever the hand is. Nothing is stored between changes.
const kinds=['equip','cast','wait','bite','reel','catch','miss','unequip','train'];
const devices=['pocket-phone','slate-tablet','laser-pointer','glow-wand','pulse-saber','bubble-jet','rc-car'];
const mounts=['mount673','cycle682','climbProgress','bench','tidalDoll','rushPose6816','sail25','rescuePose','divePrep','missionPose','work517','beachPose','guestSwim667'];
export function handTask(data,mode,emote,solved,busy){
 if(mode&&mode!=='idle'&&mode!=='wade'||data.tide14?.weight)return -1;
 for(const key of mounts)if(data[key])return -1;
 let n=0;
 if(typeof emote==='string')n=kinds.indexOf(emote)+1;else if(emote?.phase)n=15;
 // A held device is set aside for a wave, a pat or a throw.
 if(data.tech42&&!(busy||emote==='wave')){n+=16*(1+devices.indexOf(data.tech42.kind));if(solved)n+=32768}
 if(data.lead22)n+=256;
 if(data.fetch17)n+=data.fetch17.praise22?1024:512;
 if(data.nudge25)n+=2048;
 if(data.recoil669)n+=4096;
 if(data.cup149||data.tasting)n+=8192;
 if(data.scan173)n+=16384;
 return n
}
export function handoff(bones){
 const rows=Object.values(bones).map(b=>({b,leg:/Hips|Leg|Foot|Toe/.test(b.name),from:new T.Quaternion(),off:new T.Quaternion()}));
 const rest=new T.Quaternion(),q=new T.Quaternion(),hip=new T.Vector3(),shift=new T.Vector3();
 let left=0,span=0,fresh=false,whole=false;
 return {
  // Call before the bones are resampled. They still show the last frame.
  // Legs belong to the stride unless the task itself moves them.
  begin(time,legs){
   whole=legs;
   for(const r of rows)r.from.copy(r.b.quaternion);
   hip.copy(bones.Hips.position);span=left=time;fresh=true
  },
  clear(){left=0},
  get active(){return left>0},
  apply(dt,group){
   if(left<=0)return;
   if(fresh){
    fresh=false;
    for(const r of rows){
     r.off.copy(r.from).multiply(q.copy(r.b.quaternion).invert());
     if(r.off.w<0)r.off.set(-r.off.x,-r.off.y,-r.off.z,-r.off.w)
    }
    shift.subVectors(hip,bones.Hips.position)
   }
   left=Math.max(0,left-dt);
   const gone=1-T.MathUtils.smootherstep(left/span,0,1);
   for(const r of rows)if(whole||!r.leg)r.b.quaternion.premultiply(q.copy(r.off).slerp(rest,gone));
   if(whole)bones.Hips.position.addScaledVector(shift,1-gone);
   group.updateWorldMatrix(false,true)
  }
 }
}
