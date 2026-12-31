import * as T from '../three.js?v=18a1fb25';
// Climbing out, taking a board, stepping off a craft and diving in each
// hand the skeleton to a different solver. When the two poses disagree,
// carry the last displayed one into the new one for a fraction of a
// second. Poses that already agree pass through untouched. The collision
// pivot is never moved, and nothing is allocated after construction.
export function waterBridge(group,bones){
 const hips=bones.Hips,limbs=[...new Set(Object.values(bones))].filter(b=>b!==hips);
 const watch=limbs.map(b=>/(UpLeg|Leg|Foot|Arm|Spine)$/.test(b.name));
 const shown=limbs.map(()=>new T.Quaternion()),from=limbs.map(()=>new T.Quaternion());
 const at=new T.Vector3(),turn=new T.Quaternion(),was=new T.Vector3(),wasTurn=new T.Quaternion();
 const start=new T.Vector3(),startTurn=new T.Quaternion(),root=new T.Vector3(),oldRoot=new T.Vector3();
 const pivotTurn=new T.Quaternion(),oldTurn=new T.Quaternion();
 const inverse=new T.Matrix4(),parentTurn=new T.Quaternion();
 let last='',ready=false,time=0,length=0,arc=0,aboard=false,level=0;
 return (key,dt,ride)=>{
  const pivot=group.parent;
  if(!pivot){ready=false;return}
  hips.getWorldPosition(at);hips.getWorldQuaternion(turn);
  root.setFromMatrixPosition(pivot.matrixWorld);pivot.getWorldQuaternion(pivotTurn);
  // A board or kayak lifts its rider onto the swell after this solve.
  const swell=ride&&(key==='surfboard'||key==='kayak')?(ride.y||0)-(ride.compression||0)-root.y:0;
  if(key!==last){
   const jump=Math.hypot(root.x-oldRoot.x,root.z-oldRoot.z),hop=key==='kayak'&&jump>.05;
   length=0;
   // Tours place the rider after this solve as well, and hand back a
   // pivot at the same spot. Compare those inside the pivot's own frame.
   aboard=key==='tour'||last==='tour'||key==='staged'||last==='staged';
   if(ready&&dt>0&&dt<=.1&&(aboard||jump<(hop?3.6:1.2))){
    if(!aboard){
     // Otherwise compare in the world. The pivot's height is a datum
     // that changes from the feet to the waterline.
     was.applyQuaternion(oldTurn);wasTurn.premultiply(oldTurn);was.y+=level-root.y;
     // The kayak floats just off the sand. Hop across to its seat.
     if(hop){was.x+=oldRoot.x-root.x;was.z+=oldRoot.z-root.z}
     at.sub(root);at.y+=swell
    }else{
     parentTurn.copy(pivotTurn).invert();
     at.sub(root).applyQuaternion(parentTurn);turn.premultiply(parentTurn)
    }
    const gap=was.distanceTo(at),slack=Math.max(1,60*dt);
    let bend=wasTurn.angleTo(turn);
    for(let i=0;i<limbs.length;i++)if(watch[i])bend=Math.max(bend,shown[i].angleTo(limbs[i].quaternion));
    if((hop||gap<1.9)&&(gap>.05*slack||bend>.2*slack)){
     for(let i=0;i<limbs.length;i++)from[i].copy(shown[i]);
     start.copy(was);startTurn.copy(wasTurn);
     time=0;arc=hop?.34:0;length=hop?.55+.09*gap:.26+.14*Math.min(1,Math.max(gap,bend*.5))
    }
    hips.getWorldPosition(at);hips.getWorldQuaternion(turn)
   }
   last=key
  }
  at.sub(root);
  if(time<length){
   time+=dt;
   const w=1-T.MathUtils.smoothstep(time,0,length);
   if(w>0){
    for(let i=0;i<limbs.length;i++)limbs[i].quaternion.slerp(from[i],w);
    if(aboard){
     parentTurn.copy(pivotTurn).invert();
     at.applyQuaternion(parentTurn).lerp(start,w).applyQuaternion(pivotTurn);
     turn.premultiply(parentTurn).slerp(startTurn,w).premultiply(pivotTurn)
    }else{
     at.y+=swell;at.lerp(start,w);at.y+=arc*Math.sin(Math.PI*Math.min(1,time/length))-swell;
     turn.slerp(startTurn,w)
    }
    hips.position.copy(at).add(root).applyMatrix4(inverse.copy(hips.parent.matrixWorld).invert());
    hips.quaternion.copy(hips.parent.getWorldQuaternion(parentTurn).invert()).multiply(turn);
    group.updateWorldMatrix(false,true)
   }
  }
  for(let i=0;i<limbs.length;i++)shown[i].copy(limbs[i].quaternion);
  oldRoot.copy(root);oldTurn.copy(pivotTurn);level=root.y+swell;
  parentTurn.copy(pivotTurn).invert();
  was.copy(at).applyQuaternion(parentTurn);wasTurn.copy(turn).premultiply(parentTurn);
  ready=true
 }
}
