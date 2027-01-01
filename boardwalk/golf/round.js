import {clearance} from './segments.js'
import {T,group,mesh,V,PI,cos,sin} from './craft.js'
import {greens,center,level} from './holes.js'
import {shoot,lineTo,sample} from './shot.js'
import {newActor,address,ballAt,swing,golfball} from './golfer.js'
import {r,cap} from './greens.js'
export function view(root,actor){
 const player=address(root,actor),ball=golfball(root),aim=group(root);
 const trace=new T.BufferGeometry(),points=new T.BufferAttribute(new Float32Array(22*3),3);
 trace.setAttribute('position',points);
 const mark=new T.LineSegments(trace,new T.LineBasicMaterial({color:0xfffae1}));
 mark.frustumCulled=false;aim.add(mark);
 const pin=mesh(aim,new T.TorusGeometry(.066,.004,6,32),new T.MeshBasicMaterial({color:0xffeb95,side:T.DoubleSide}));pin.rotation.x=-PI/2;
 function frame(h,from,angle,power,shot,t,dt=.016){
  let course=h.a+angle;
  player.place(h,from,angle);player.pose(swing(t,power));
  let p=t<=0||!shot?[0,from[0],h.floor(...from)+r,from[1]]:sample(shot.frames,t);
  ballAt(ball,h,p);aim.visible=t<-.01;
  for(let j=0;j<22;j++){
   let u=.037+j*.071,x=from[0]+cos(angle)*u,z=from[1]+sin(angle)*u;
   points.setXYZ(j,...h.pos(x,z,h.floor(x,z)+.015))
  }
  points.needsUpdate=true;
  pin.position.set(...h.pos(...h.end,h.floor(...h.end)+.022));
  const origin=V(...h.pos(...from,h.floor(...from)+.009));
  let dir=V(cos(course),0,sin(course)),lat=V(-sin(course),0,cos(course));
  let eye=origin.clone().addScaledVector(dir,-2.34).addScaledVector(lat,.79).add(V(0,.781,0)),
      target=origin.clone().addScaledVector(dir,.92).addScaledVector(lat,-.14).add(V(0,.21,0));
  const blend=T.MathUtils.smootherstep(t,.05,.82);
  if(shot&&blend>0){
   let a=sample(shot.frames,Math.max(0,t-.14)),b=sample(shot.frames,Math.min(shot.duration,t+.125)),dx=b[1]-a[1],dz=b[3]-a[3];
   if(Math.hypot(dx,dz)>.002)lastDir=h.a+Math.atan2(dz,dx);
   let turned=dir.angleTo(facing);
   facing.lerp(V(cos(lastDir),0,sin(lastDir)),1-Math.exp(-dt*9)).normalize();
   let pos=ball.position.clone(),behind=pos.clone().addScaledVector(facing,-1.4).add(V(0,.58,0));
   const head=V(...h.pos(...h.end,h.floor(...h.end)+.01));
   if(shot.holed&&shot.duration-t<.48)pos.lerp(head,1-cap((shot.duration-t)/.48));
   eye.lerp(behind,blend);target.lerp(pos.addScaledVector(facing,.27).add(V(0,.051,0)),blend)
  }else {facing.copy(dir);lastDir=course}
  player.base.visible=t<.85||ball.position.distanceTo(origin)>2;
  const k=h.inv(eye.x,eye.z);eye.y=Math.max(h.enclose(...k)?level+h.floor(...k)+.21:.26,eye.y);
  // Test the full view segment against the elevated attraction and the terrain.
  for(let j=1;j<=12;j++){
   const f=j/12,pt=target.clone().lerp(eye,f),[x,z]=h.inv(pt.x,pt.z);
   let high=h.enclose(x,z)?level+h.floor(x,z):level;
   for(let [u,v,r] of h.posts||[])if(Math.hypot(x-u,z-v)<r+.18)high+=1.45;
   if(pt.y<high+.06)eye.y+=(high+.06-pt.y)/f
  }
  const obstacles=root.getObjectByName(h.name)?.getObjectByName('Attraction');
  if(obstacles&&obstacles.children.length){
   const near=clearance(root,obstacles,target,eye)
   if(near<eye.distanceTo(target)-.00001){
    const len=Math.max(.175,near-.09)
    eye.sub(target).setLength(len).add(target)
    eye.y=Math.max(eye.y,target.y+.12,level+.16)
   }
  }
  return [eye.toArray(),target.toArray(),58-blend*14]
 }

 let lastDir=0,facing=V(1,0,0);
 return {frame,player,ball,aim,show(yes){player.base.visible=ball.visible=aim.visible=yes}}
}
