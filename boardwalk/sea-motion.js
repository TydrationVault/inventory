// Time is the room clock in seconds, matching the rendered wave surface.
// Each call sets a complete pose relative to the saved waterline. It never
// integrates offsets or changes the planar game, collision or race position.
import {waveHeight} from './waves518.js';
import * as T from './three.js?v=18a1fb25';

export function floatPose(group,t,x,z,baseY=0,amplitude=1){
 const a=.26*x+1.12*z+1.83*t,b=.76*z-.48*x+1.48*t;
 group.position.y=baseY+(waveHeight(x,z,t)-.022)*amplitude;
 // Filter high frequency ripples: the keel spans several wave samples.
 group.rotation.x=-amplitude*(.027*Math.cos(a)+.008*Math.cos(b));
 group.rotation.z=amplitude*(.018*Math.cos(a)-.017*Math.cos(b));
 return group
}

// Reuse one transform and upload only the small matrix palette. The broad
// phase bounds include the complete excursion, so culling stays stable.
export function floatInstances(mesh,anchors,amplitude=1){
 const pose=new T.Group();
 if(mesh.count!==anchors.length)throw Error('Mooring count differs from rendered floats');
 mesh.computeBoundingSphere();
 mesh.boundingSphere.radius+=.65*amplitude;
 return t=>{
  for(let i=0;i<anchors.length;i++){
   const [x,z,yaw=0,y=0]=anchors[i];
   pose.position.set(x,y,z);pose.rotation.set(0,yaw,0,'YXZ');
   floatPose(pose,t,x,z,y,amplitude);
   pose.updateMatrix();
   mesh.setMatrixAt(i,pose.matrix)
  }
  mesh.instanceMatrix.needsUpdate=true
 }
}
