import {finish34,surfaces34,tier34} from './pbr34.js';
import {swap34,dropModel34} from './models34.js';
import {batch} from './tackle.js';
import * as T from './three.js?v=18a1fb25';
// Simulate only a visible lead. The handle belongs to the solved left hand,
// the snap hook to the animating dorsal collar seam. The intervening links
// are free to sag and swing but cannot pull the player through a collider.
const count=14,segments=count*3,sides=8,up=new T.Vector3(0,1,0);
export function harborLead22(scene,pet,color,style=0,item={shop:'paws',slot:'leash',price:2200}){
 const root=new T.Group(),loop=new T.Group(),snap=new T.Group();
 root.name='Harbor leash • deployed';root.visible=false;root.add(loop,snap);scene.add(root);
 const tier=tier34(item);
 const metal=style===4?0xffaf92:tier===2?0xfad256:tier===1?0xe9ac52:0xc7d1d7;
 const grip=batch(),bolt=batch(),ink=0x202c38;
 const strap=(p,q,r,tint)=>grip.tube(...p,...q,r,r,tint,8);
 const ring=(shape,r,h,cy,w,tint)=>{
  for(let i=0;i<20;i++){
   const a=i*Math.PI/10,b=a+Math.PI/10;
   shape.tube(r*Math.cos(a),cy+h*Math.sin(a),0,r*Math.cos(b),cy+h*Math.sin(b),0,w,w,tint,7)
  }
 };
 // The padded webbing curls outside the fingers, terminating in a
 // miniature ferrule. Embroidered borders follow both faces of the loop.
 const pt=(i,s=0)=>[.071*Math.cos(i*Math.PI/24),-.146*Math.sin(i*Math.PI/24),s];
 for(let i=0;i<24;i++){
  strap(pt(i),pt(i+1),.011,color);
  if(tier)for(const d of [-1,1])strap(pt(i,d*.0105),pt(i+.58,d*.0105),.00115,0xffdda9)
 }
 grip.tube(-.068,0,0,.068,0,0,.016,.016,ink,16);
 for(const side of [-1,1]){
  grip.tube(.058*side,0,0,.072*side,0,0,.017,.017,metal,16);
  grip.tube(.047*side,0,0,.058*side,0,0,.016,.018,0x324656,16)
 }
 for(let i=-5;i<=5;i++)grip.tube(i*.008-.001,0,0,i*.008+.001,0,0,.0164,.0164,0x36414a,12);
 grip.tube(0,-.16,0,0,-.134,0,.011,.013,metal,10);
 // Swivel pin, hollow jaw, thumb lever, return spring and sleeve.
 ring(bolt,.012,.017,.012,.0031,metal);
 bolt.tube(0,.025,0,0,.046,0,.006,.007,metal,12);
 bolt.tube(0,.044,0,0,.062,0,.009,.009,metal,12);
 bolt.tube(.010,.004,0,.01,.025,0,.002,.002,ink,8);
 bolt.tube(.006,.028,0,.016,.021,0,.003,.004,metal,10);
 for(const y of [.041,.047,.056,.062])bolt.tube(0,y-.001,0,0,y+.001,0,.0105,.0105,metal,12);
 const gpu=(shape,parent,role)=>{
  const obj=shape.mesh(parent);
  obj.material.dispose();
  obj.material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide});
  finish34(obj.material,item,role,obj)
 };
 gpu(grip,loop,'fabric');gpu(bolt,snap,'hardware');
 swap34(loop,item);
 const geo=new T.BufferGeometry(),faces=[],uv=[],rgb=[];
 const dye=new T.Color(color),accent=new T.Color([0x333844,0xffefc8,0x20344e,0xd2e57d,0xffc5a3,0x9be8ff][style]);
 const stride=sides+1;
 for(let i=0;i<=segments;i++)for(let j=0;j<=sides;j++){
  if(i<segments&&j<sides){
   const a=i*stride+j,b=a+1;
   faces.push(a,b,a+stride,b,b+stride,a+stride)
  }
  uv.push(j/sides,i/segments*11);
  const h=j%sides;
  const border=style===1?i%7<2:style===2?(i+h)%4===0:style===3?i%6<2&&h<4:style===4?h%3===0:style===5&&(h===1||h===5);
  rgb.push(...(border?accent:dye).toArray())
 }
 const attr=()=>new T.BufferAttribute(new Float32Array((segments+1)*stride*3),3);
 const pos=attr(),normal=attr();
 geo.setAttribute('position',pos);geo.setAttribute('normal',normal);geo.setIndex(faces);
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
 const {map,bumpMap,roughnessMap,bumpScale,roughness}=surfaces34('rope');
 const rope=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,map,bumpMap,roughnessMap,bumpScale,roughness});
 if(style===5)rope.emissive.copy(dye).multiplyScalar(.55);
 const line=new T.Mesh(geo,rope);root.add(line);line.frustumCulled=false;line.name='Gravity braid';
 // Keep sparkle emitters attached to the padded loop. The deforming
 // world-space sweep has no static particle bounds.
 finish34(rope,{...item,noSparks34:true},'fabric',line);
 const V=()=>new T.Vector3(),points=Array.from({length:count+1},V),previous=points.map(V);
 const curve=new T.CatmullRomCurve3(points,false,'centripetal');
 const samples=Array.from({length:segments+1},V),swing=V(),strapAxis=V();
 const n=V(),b=V(),a=V(),offset=V(),start=V(),end=V(),vel=V();
 const C=Array.from({length:sides},(_,i)=>Math.cos(i*2*Math.PI/sides)),S=C.map((_,i)=>Math.sin(i*2*Math.PI/sides));
 // A bone-anchored, elliptical clearance around the withers keeps slack
 // from passing through a jacket or harness when the dog overtakes us.
 // Scale by breed and rotate with the owner-independent dog heading.
 const forward=V(),unit=Math.min(1,pet.rig.height);
 function clearBack(p,limit){
  if(pet.dRing34){
   const x=p.x-snap.position.x,z=p.z-snap.position.z;
   const along=x*forward.x+z*forward.z,side=x*forward.z-z*forward.x;
   const r=(side/.216)**2+(along/(along>0?.385:.338))**2;
   const d=r/(unit*unit);
   if(d<1)limit=Math.max(limit,snap.position.y+.021*unit-d*(.052+.122*d)*unit)
  }
  p.y=Math.max(limit,p.y)
 }
 const frame=loop.matrix.clone();
 const handPose={strain:0,phase:0};
 let actorData=null;
 function hide(){
  if(actorData?.lead22===handPose)delete actorData.lead22;
  actorData=null;root.visible=false
 }
 function draw(){
  // Orient the swivel about the actual tangent. Set the last spline
  // vertex to the rotating sleeve, never an arbitrary world-Y offset.
  swing.subVectors(points[count-1],snap.position).normalize();
  if(swing.y<.12)swing.setY(.12).normalize();
  snap.quaternion.setFromUnitVectors(up,swing);
  points[count].copy(snap.position).addScaledVector(swing,.058);
  for(let i=0;i<=segments;i++)curve.getPoint(i/segments,samples[i]);
  n.set(0,0,1);
  for(let i=0;i<=segments;i++){
   const p=samples[i];
   a.subVectors(samples[Math.min(i+1,segments)],samples[Math.max(i-1,0)]).normalize();
   b.crossVectors(a,n);if(b.lengthSq()<1e-7)b.crossVectors(a,up);
   b.normalize();n.crossVectors(b,a).normalize();
   for(let j=0;j<=sides;j++){
    const k=i*stride+j,s=j%sides;
    offset.copy(n).multiplyScalar(C[s]).addScaledVector(b,S[s]);
    normal.setXYZ(k,offset.x,offset.y,offset.z);
    const radius=.0097+.0007*Math.cos(i*.77+s*2.35);
    offset.multiplyScalar(radius).add(p);
    pos.setXYZ(k,offset.x,offset.y,offset.z)
   }
  }
  pos.needsUpdate=normal.needsUpdate=true
 }
 function update(model,dt){
  if(!model?.hand25){hide();return}
  if(actorData!==model.group.userData){hide();actorData=model.group.userData}
  if(model.gripAxis23)model.gripAxis23('Left',loop.position,a);
  else model.hand25('Left',loop.position);
  if(pet.dRing34){
   pet.dRing34(snap.position);
   forward.set(0,0,1).transformDirection(pet.rig.skin.matrixWorld);
  }
  else pet.rig.nape22(snap.position);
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
  strapAxis.subVectors(start,snap.position).normalize();
  if(strapAxis.y<.12)strapAxis.setY(.12).normalize();
  end.copy(snap.position).addScaledVector(strapAxis,.058);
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
     if(i!==0)clearBack(p.add(vel),limit);
     if(i!==count-1)clearBack(q.sub(vel),limit);
    }
   }
  }
  draw()
 }
 function dispose(){hide();dropModel34(loop);root.removeFromParent();root.traverse(o=>{if(!o.geometry?.userData?.shared34)o.geometry?.dispose();o.material?.dispose()})}
 return {hide,update,dispose}
}
