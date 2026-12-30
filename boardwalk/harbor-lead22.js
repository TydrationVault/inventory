import {finish34,tier34} from './pbr34.js';
import {swap34,dropModel34} from './models34.js';
import {fittings37} from './lead-fittings37.js';
import * as T from './three.js?v=18a1fb25';

// A small Verlet chain bends under gravity between two independently
// animated actors. Stretch and take-up affect the lead, never player motion.
const count=14,up=new T.Vector3(0,1,0),vector=()=>new T.Vector3();
const modes={
 // working length, slack allowance, damping, width
 flat:[1.48,.33,9,.024],braid:[1.65,.38,8,.019],
 bungee:[1.08,.15,6,.024],waist:[1.4,.25,9,.022],
 traffic:[.63,.063,15,.032],retract:[2.65,.028,17,.013]
};
export function harborLead22(scene,pet,color,style=0,item={shop:'paws',slot:'leash',price:2200}){
 const root=new T.Group(),loop=new T.Group(),snap=new T.Group();
 root.name='Harbor leash • deployed';root.visible=false;root.add(loop,snap);scene.add(root);
 const mode=Object.hasOwn(modes,item.trail37)?item.trail37:'braid';
 const [reach,slack,damping,width]=modes[mode];
 const waist=mode==='waist',braid=mode==='braid',reel=mode==='retract',elastic=mode==='bungee';
 const tier=tier34(item),{tip,spool}=fittings37(loop,snap,item,color,style,mode);
 loop.name=waist?'Running belt':'Padded grip';snap.name='Swivel hook';
 const dyed={...item,color};
 const files=item.modelUrl;
 if(files&&typeof files==='object'){
  if(files.handle)swap34(loop,{...dyed,part34:'handle'});
  if(files.clasp)swap34(snap,{...dyed,part34:'clasp'})
 }else swap34(loop,dyed);

 // Generate one indexed shell. A climbing rope has spiral strand relief,
 // the shock absorber has pleated bellows, and tape has narrow woven edges.
 const segments=elastic?count*7:braid?count*5:count*3;
 const sides=12,stride=sides+1,half=width*.5,depth=braid?half:reel?.0013:.003;
 const geom=new T.BufferGeometry(),faces=[],uv=[],rgb=[],mask=[];
 const dye=new T.Color(color),accent=new T.Color(tier===2?color:tier===1?0xffedc2:0x293849);
 const edging=dye.clone().multiplyScalar(.39);
 const flatX=[1,.81,.68,0,-.68,-.81,-1,-.81,-.68,0,.68,.81];
 const flatZ=[0,.96,1,1,1,.96,0,-.96,-1,-1,-1,-.96];
 const size=(segments+1)*stride,dx=new Float32Array(size),dz=new Float32Array(size);
 const normals=new Float32Array(size*2),fold=new Float32Array(segments+1);
 for(let i=0;i<=segments;i++){
  const u=i/segments;
  fold[i]=elastic&&u>.21&&u<.76?.5-.5*Math.cos((i-21)*Math.PI*.5):0;
  for(let j=0;j<=sides;j++){
   const k=i*stride+j,s=j%sides;
   if(i<segments&&j<sides)faces.push(k,k+1,k+stride,k+1,k+1+stride,k+stride);
   const edge=braid?s%4===1:s%6===1||s%6===5;
   const band=elastic&&(Math.abs(u-.21)<.018||Math.abs(u-.76)<.018);
   const theta=s*Math.PI/6+i*.39;
   const rad=1+.075*Math.sin(s*Math.PI*.5);
   const x=braid?Math.cos(theta)*rad:flatX[s],z=braid?Math.sin(theta)*rad:flatZ[s];
   dx[k]=half*x;dz[k]=depth*z;
   normals[2*k]=braid?Math.cos(theta):s%6===0?x:0;
   normals[2*k+1]=braid?Math.sin(theta):Math.sign(z);
   const stripe=edge&&(!braid||s===1||i%6<3);
   rgb.push(...(band?edging:stripe?accent:fold[i]>.6?edging:dye).toArray());
   mask.push(tier===2&&stripe?3:0);
   uv.push(j/sides*.06,u*.73)
  }
 }
 const attr=()=>new T.BufferAttribute(new Float32Array(size*3),3).setUsage(35048); // GL_DYNAMIC_DRAW
 const pos=attr(),normal=attr();
 geom.setAttribute('position',pos);geom.setAttribute('normal',normal);geom.setIndex(faces);
 geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geom.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
 geom.setAttribute('dye34',new T.Float32BufferAttribute(mask,1));
 geom.userData.pawShop35=true; // Material weave follows the bend instead of world axes.
 const rope=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide});
 const line=new T.Mesh(geom,rope);root.add(line);line.frustumCulled=false;line.name='Gravity braid';
 finish34(rope,{...dyed,noSparks34:true},'fabric',line);
 const vectors=n=>Array.from({length:n+1},vector);
 const points=vectors(count),previous=vectors(count),samples=vectors(segments);
 const tangents=vectors(segments),wide=vectors(segments),thin=vectors(segments);
 const curve=new T.CatmullRomCurve3(points,false,'centripetal');
 const n=vector(),b=vector(),a=vector(),start=vector(),end=vector(),vel=vector(),forward=vector();
 const skull=vector(),swing=vector(),strapAxis=vector(),unit=Math.min(1,pet.rig.height||1);
 // Keep the GLB fitting cage in straight rest space while the visible
 // world-space sweep changes. Bind once, then reuse the same spline frames.
 let custom=null;
 if(files?.line){
  geom.boundingBox=new T.Box3(new T.Vector3(-half,0,-depth),new T.Vector3(half,1,depth));
  swap34(line,{...dyed,part34:'line',noSparks34:true},{changed(_,group){
   const bindings=[];
   let vertices=0;
   for(const mesh of group.children){
    const g=mesh.geometry,p=g.attributes.position,m=g.attributes.normal;
    vertices+=p.count;
    if(vertices>6144)throw Error('Use at most 6144 vertices for a moving lead');
    const original=new Float32Array(p.count*6);
    for(let i=0;i<p.count;i++){
     const k=i*6;
     original[k]=p.getX(i);
     original[k+1]=Math.max(0,Math.min(segments,p.getY(i)*segments));
     original[k+2]=p.getZ(i);
     original[k+3]=m.getX(i);original[k+4]=m.getY(i);original[k+5]=m.getZ(i)
    }
    // A rest-space tangent is no longer valid. Three derives it in the
    // fragment shader from the original UVs and the newly curved surface.
    g.deleteAttribute('tangent');
    bindings.push({p,m,original})
   }
   custom=bindings;
   if(root.visible)draw()
  }})
 }
 function bend(){
  for(const {p,m,original:c} of custom){
   for(let i=0;i<p.count;i++){
    const k=6*i,r=c[k+1],j=Math.min(segments-1,Math.floor(r)),t=r-j;
    a.lerpVectors(wide[j],wide[j+1],t).normalize();
    b.lerpVectors(thin[j],thin[j+1],t).normalize();
    n.lerpVectors(samples[j],samples[j+1],t).addScaledVector(a,c[k]).addScaledVector(b,c[k+2]);
    p.setXYZ(i,n.x,n.y,n.z);
    n.lerpVectors(tangents[j],tangents[j+1],t).multiplyScalar(c[k+4])
     .addScaledVector(a,c[k+3]).addScaledVector(b,c[k+5]).normalize();
    m.setXYZ(i,n.x,n.y,n.z)
   }
   p.needsUpdate=m.needsUpdate=true
  }
 }
 // Ellipsoid in the actual dog's heading. Pull slack clear of the
 // shoulders when a large dog passes the player on the inside of a bend.
 function clearBack(p,limit){
  const x=p.x-snap.position.x,z=p.z-snap.position.z;
  const along=x*forward.x+z*forward.z,side=x*forward.z-z*forward.x;
  const d=((side/.216)**2+(along/(along>0?.385:.338))**2)/(unit*unit);
  if(d<1)limit=Math.max(limit,snap.position.y+.021*unit-d*(.052+.122*d)*unit);
  if(pet.rig.forehead){
   // A line passing the head must go around the side or over the crest.
   // Include upright ears without applying a force to the animal itself.
   const ax=p.x-skull.x,az=p.z-skull.z;
   const dist=(ax*ax+az*az)/(.218*unit)**2;
   if(dist<1)limit=Math.max(limit,skull.y+(.126-.23*dist)*unit)
  }
  p.y=Math.max(limit,p.y)
 }
 const frame=new T.Matrix4();
 const handPose={strain:0,phase:0};
 let actorData=null,paidOut=0,compression=0;
 function hide(){
  if(actorData?.lead22===handPose)delete actorData.lead22;
  actorData=null;root.visible=false
 }
 function draw(){
  swing.subVectors(points[count-1],snap.position).normalize();
  if(swing.y<.12)swing.setY(.12).normalize();
  snap.quaternion.setFromUnitVectors(up,swing);
  points[count].copy(snap.position).addScaledVector(swing,.058);
  for(let i=0;i<=segments;i++)curve.getPoint(i/segments,samples[i]);
  // Parallel transport the tape edges to prevent sudden axial twists.
  n.set(waist?0:1,0,waist?1:0).applyQuaternion(loop.quaternion);
  for(let i=0;i<=segments;i++){
   const p=samples[i],tangent=tangents[i];
   tangent.subVectors(samples[Math.min(i+1,segments)],samples[Math.max(i-1,0)]);
   if(tangent.lengthSq()<1e-10)tangent.copy(i?tangents[i-1]:up);
   tangent.normalize();
   b.crossVectors(n,tangent);
   if(b.lengthSq()<1e-7)b.crossVectors(Math.abs(tangent.y)<.9?up:forward,tangent);
   b.normalize();n.crossVectors(tangent,b).normalize();
   wide[i].copy(n);thin[i].copy(b);
   if(custom)continue;
   const f=fold[i]*compression;
   for(let j=0;j<=sides;j++){
    const k=i*stride+j;
    a.copy(n).multiplyScalar(normals[2*k]).addScaledVector(b,normals[2*k+1]);
    normal.setXYZ(k,a.x,a.y,a.z);
    a.copy(p).addScaledVector(n,dx[k]*(1+f*.34)).addScaledVector(b,dz[k]*(1+f*2.45));
    pos.setXYZ(k,a.x,a.y,a.z)
   }
  }
  if(custom)bend();
  else pos.needsUpdate=normal.needsUpdate=true
 }
 function update(model,dt){
  if(!model?.group||!waist&&!model.hand25){hide();return}
  dt=Number.isFinite(dt)?Math.min(.1,Math.max(0,dt)):0;
  if(actorData!==model.group.userData){hide();actorData=model.group.userData}
  if(waist){
   // The socket moves with the hips and inherits measured body width.
   // Do not request the closed-hand animation for a hands-free lead.
   model.group.updateWorldMatrix(true,false);
   const hips=model.mount?.('Hips');
   if(hips)frame.fromArray(hips);
   else frame.makeTranslation(0,.93,0);
   frame.premultiply(model.group.matrixWorld);
   frame.decompose(loop.position,loop.quaternion,loop.scale);
   loop.position.add(a.set(0,.071,.011).multiply(loop.scale).applyQuaternion(loop.quaternion))
  }else{
   if(actorData.tech42?.kind==='sea-scooter'){
    // The scooter occupies both palms. Slip the lead over the left wrist,
    // keeping the hanging loop and moving webbing clear of both handles.
    model.hand25('Left',loop.position,true);
    model.group.getWorldQuaternion(loop.quaternion);
    loop.position.add(a.set(.002,.043,-.012).applyQuaternion(loop.quaternion))
   }else if(model.gripAxis23){
    model.gripAxis23('Left',loop.position,a);
    b.crossVectors(a,up);if(b.lengthSq()<1e-7)b.set(0,0,1);
    b.normalize();n.crossVectors(b,a);
    loop.quaternion.setFromRotationMatrix(frame.makeBasis(a,n,b))
   }else{
    model.hand25('Left',loop.position);
    model.group.getWorldQuaternion(loop.quaternion)
   }
  }
  if(pet.dRing34)pet.dRing34(snap.position);
  else pet.rig.nape22(snap.position);
  const skin=pet.rig.skin||pet.rig.group;
  pet.rig.forehead?.(skull);
  forward.set(0,0,1);
  if(skin)forward.transformDirection(skin.matrixWorld);
  const gap=loop.position.distanceTo(snap.position);
  if(gap>(reel?4.5:3)||!Number.isFinite(gap)){hide();return}
  if(!waist)actorData.lead22=handPose;
  handPose.strain=T.MathUtils.clamp((gap-reach*.68)/(reach*.55),0,1);handPose.phase+=dt*8;
  start.copy(tip).multiply(loop.scale).applyQuaternion(loop.quaternion).add(loop.position);
  strapAxis.subVectors(start,snap.position).normalize();
  if(strapAxis.y<.12)strapAxis.setY(.12).normalize();
  end.copy(snap.position).addScaledVector(strapAxis,.058);
  const span=start.distanceTo(end);
  const reset=!root.visible||start.distanceTo(points[0])>.66||end.distanceTo(points[count])>.66;
  if(reset){
   for(let i=0;i<=count;i++)previous[i].copy(points[i].lerpVectors(start,end,i/count));
   root.visible=true;paidOut=span
  }
  // Spring-loaded spool: pay out immediately on a pull but wind in at
  // finite speed. A shock absorber loses its folds as the line tightens.
  const spare=slack*Math.max(0,1-span/reach);
  paidOut=span+(reel?Math.min(.19,Math.max(spare,paidOut-span-1.7*dt)):spare);
  if(spool)spool.rotation.z=paidOut/.044;
  compression=T.MathUtils.clamp(1.76-span/reach,.12,1);
  const len=paidOut/count;
  const steps=Math.min(6,Math.max(1,Math.ceil(dt*90))),h=dt/steps;
  const limit=Math.min(start.y,end.y)-Math.min(.235,unit*.33);
  points[0].copy(start);points[count].copy(end);
  const drag=Math.exp(-h*damping);
  for(let k=0;k<steps;k++){
   for(let i=1;i<count;i++){
    const p=points[i];
    vel.subVectors(p,previous[i]).multiplyScalar(h?drag:0);previous[i].copy(p);
    p.add(vel);p.y-=h*h*9.81
   }
   for(let iter=0;iter<8;iter++){
    for(let j=0;j<count;j++){
     const i=iter%2?count-1-j:j,p=points[i],q=points[i+1];
     vel.subVectors(q,p);const d=vel.length();
     if(d<1e-6)continue;
     vel.multiplyScalar((d-len)/d*(i===0||i===count-1?1:.5));
     if(i!==0)clearBack(p.add(vel),limit);
     if(i!==count-1)clearBack(q.sub(vel),limit)
    }
   }
  }
  draw()
 }
 function dispose(){
  hide();dropModel34(line);dropModel34(loop);dropModel34(snap);
  root.removeFromParent();
  root.traverse(o=>{if(!o.geometry?.userData?.shared34)o.geometry?.dispose();o.material?.dispose()})
 }
 return {hide,update,dispose}
}
