import {batch} from './tackle.js';
import * as T from './three.js?v=18a1fb25';
// Simulate only a visible lead. The handle belongs to the solved left hand,
// the snap hook to the animating dorsal collar seam. The intervening links
// are free to sag and swing but cannot pull the player through a collider.
const count=14,sides=7,up=new T.Vector3(0,1,0);
export function harborLead22(scene,pet,color,style=0){
 const root=new T.Group(),loop=new T.Group(),snap=new T.Group();
 root.name='Harbor leash • deployed';root.visible=false;root.add(loop,snap);scene.add(root);
 const rope=new T.MeshLambertMaterial({color});
 const grip=batch(),bolt=batch(),brass=0xffc974;
 const ring=(shape,r,h,cy,w,tint)=>{
  for(let i=0;i<24;i++){
   const a=i*Math.PI/12,b=a+Math.PI/12;
   shape.tube(r*Math.cos(a),cy+h*Math.sin(a),0,r*Math.cos(b),cy+h*Math.sin(b),0,w,w,tint,8)
  }
 };
 // Brass ferrules and the stitched strap sit outside the palm edges.
 const pt=i=>[.071*Math.cos(i*Math.PI/22),-.146*Math.sin(i*Math.PI/22),0];
 for(let i=0;i<22;i++)grip.tube(...pt(i),...pt(i+1),.008,.008,color,10);
 grip.tube(-.068,0,0,.068,0,0,.016,.016,0x20364c,16);
 for(const side of [-1,1])grip.tube(.058*side,0,0,.072*side,0,0,.0164,.0164,brass,16);
 grip.tube(0,-.16,0,0,-.134,0,.011,.013,brass,10);
 ring(bolt,.019,.024,.012,.0048,brass);
 bolt.tube(0,.026,0,0,.062,0,.012,.009,brass,10);
 grip.mesh(loop);bolt.mesh(snap);
 const geo=new T.BufferGeometry(),faces=[];
 for(let i=0;i<count;i++)for(let j=0;j<sides;j++){
  const a=i*sides+j,b=i*sides+(j+1)%sides;faces.push(a,b,a+sides,b,b+sides,a+sides)
 }
 const attr=()=>new T.BufferAttribute(new Float32Array((count+1)*sides*3),3);
 const pos=attr(),normal=attr();
 geo.setAttribute('position',pos);geo.setAttribute('normal',normal);geo.setIndex(faces);
 if(style){
  const trim=attr(),dye=new T.Color(color),accent=new T.Color([0,0xffefc8,0x20344e,0xd2e57d,0xffc5a3,0x9be8ff][style]);
  for(let i=0;i<=count;i++)for(let j=0;j<sides;j++){
   const edge=style===1?i%4===0:style===2?(i+j)%4===0:style===3?i%3===0&&j<4:style===4?j%3===0:j===1||j===4;
   (edge?accent:dye).toArray(trim.array,(i*sides+j)*3)
  }
  geo.setAttribute('color',trim);rope.color.set(0xffffff);rope.vertexColors=true;
  if(style===5)rope.emissive.copy(dye).multiplyScalar(.55)
 }
 const line=new T.Mesh(geo,rope);root.add(line);line.frustumCulled=false;
 const V=()=>new T.Vector3(),points=Array.from({length:count+1},V),previous=points.map(V);
 const n=V(),b=V(),a=V(),offset=V(),start=V(),end=V(),vel=V();
 const C=Array.from({length:sides},(_,i)=>Math.cos(i*2*Math.PI/sides)),S=C.map((_,i)=>Math.sin(i*2*Math.PI/sides));
 const frame=loop.matrix.clone();
 const handPose={strain:0,phase:0};
 let actorData=null;
 function hide(){
  if(actorData?.lead22===handPose)delete actorData.lead22;
  actorData=null;root.visible=false
 }
 function draw(){
  n.set(0,0,1);
  for(let i=0;i<=count;i++){
   const p=points[i];
   a.subVectors(points[Math.min(i+1,count)],points[Math.max(i-1,0)]).normalize();
   b.crossVectors(a,n);if(b.lengthSq()<1e-7)b.crossVectors(a,up);
   b.normalize();n.crossVectors(b,a).normalize();
   for(let j=0;j<sides;j++){
    offset.copy(n).multiplyScalar(C[j]).addScaledVector(b,S[j]);
    normal.setXYZ(i*sides+j,offset.x,offset.y,offset.z);
    offset.multiplyScalar(.0096).add(p);
    pos.setXYZ(i*sides+j,offset.x,offset.y,offset.z)
   }
  }
  pos.needsUpdate=normal.needsUpdate=true;
  snap.quaternion.setFromUnitVectors(up,a.subVectors(points[count-1],snap.position).normalize())
 }
 function update(model,dt){
  if(!model?.hand25){hide();return}
  if(actorData!==model.group.userData){hide();actorData=model.group.userData}
  if(model.gripAxis23)model.gripAxis23('Left',loop.position,a);
  else model.hand25('Left',loop.position);
  pet.rig.nape22(snap.position);
  const gap=loop.position.distanceTo(snap.position);
  // Reel in automatically after a long Stay, teleport or missed update.
  if(gap>3||!Number.isFinite(gap)){hide();return}
  actorData.lead22=handPose;
  handPose.strain=Math.min(1,Math.max(0,(gap-1.25)*2));handPose.phase+=dt*8;
  if(model.gripAxis23){
   // The grip rotates with the knuckle line, the hanging loop with gravity.
   b.crossVectors(a,up);if(b.lengthSq()<1e-7)b.set(0,0,1);
   b.normalize();n.crossVectors(b,a);
   loop.quaternion.setFromRotationMatrix(frame.makeBasis(a,n,b))
  }else model.group.getWorldQuaternion(loop.quaternion);
  start.set(0,-.158,0).applyQuaternion(loop.quaternion).add(loop.position);
  end.copy(snap.position);end.y+=.05;
  if(!root.visible||start.distanceTo(points[0])>.66||end.distanceTo(points[count])>.66){
   for(let i=0;i<=count;i++)previous[i].copy(points[i].lerpVectors(start,end,i/count));
   root.visible=true
  }
  const gap2=start.distanceTo(end),len=Math.max(.58,gap2+.32*Math.max(0,1-gap2/1.5))/count;
  const steps=Math.min(6,Math.max(1,Math.ceil(dt*90))),h=Math.min(dt/steps,.017);
  const limit=Math.min(start.y,end.y)-.21;
  points[0].copy(start);points[count].copy(end);
  for(let k=0;k<steps;k++){
   for(let i=1;i<count;i++){
    const p=points[i];
    vel.subVectors(p,previous[i]).multiplyScalar(Math.exp(-h*9));previous[i].copy(p);
    p.add(vel);p.y-=h*h*9.81
   }
   for(let iter=0;iter<8;iter++){
    for(let j=0;j<count;j++){
     const i=iter%2?count-1-j:j,p=points[i],q=points[i+1];
     vel.subVectors(q,p);const d=vel.length();
     if(d<1e-6)continue;
     vel.multiplyScalar((d-len)/d*(i===0||i===count-1?1:.5));
     if(i!==0){p.add(vel);p.y=Math.max(limit,p.y)}
     if(i!==count-1){q.sub(vel);q.y=Math.max(limit,q.y)}
    }
   }
  }
  draw()
 }
 function dispose(){hide();root.removeFromParent();root.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})}
 return {hide,update,dispose}
}
