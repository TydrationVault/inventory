// The impact solver binds its own state to a rig descriptor. Keep one
// anatomical ordering across detail levels, so a streamed-in rig can take
// over a fall without restarting the impact or binding the finger joints.
const names=['Hips','Spine','Spine1','Spine2','Neck','Head','HeadTop_End'];
const parent=[-1,0,1,2,3,4,5];
for(const side of ['Left','Right']){
 const a=names.length;
 for(const joint of ['Shoulder','Arm','ForeArm','Hand','HandMiddle4','UpLeg','Leg','Foot','ToeBase'])names.push(side+joint);
 parent.push(3,a,a+1,a+2,a+3,0,a+5,a+6,a+7)
}
const order=names.map((_,j)=>j);
const body={n:names.length,names,parent,order};
const rig={i:Object.fromEntries(names.map((name,j)=>[name,j]))};

export function makeDoll(T,group,bones,links,i,kids,W){
 // W already carries the gesture solver's wrist axes and palm markers.
 // Only joint coordinates cross between local skin units and metres.
 const offset=names.map(name=>i[name]*16);
 const pose=new Float32Array(names.length*16);
 const update=dt=>{
  const doll=group.userData.tidalDoll;
  if(!doll?.apply)return;
  const scale=group.scale.y;
  for(let j=0,k=0;j<offset.length;j++,k+=16){
   const at=offset[j];
   for(let n=0;n<16;n++)pose[k+n]=W[at+n];
   for(let n=12;n<15;n++)pose[k+n]*=scale
  }
  doll.apply(pose,rig,body,dt);
  for(let j=0,k=0;j<offset.length;j++,k+=16){
   const at=offset[j];
   for(let n=0;n<16;n++)W[at+n]=pose[k+n];
   for(let n=12;n<15;n++)W[at+n]/=scale
  }
 }

 // The legacy simulation fits independent points. The skinned skeleton
 // keeps the lengths of its links even while the hips rotate back up
 // during recovery. Evaluate just the vertical row of skinning on the
 // supporting surface so a folded limb cannot cross the road.
 let skin;
 group.traverse(m=>{if(m.isSkinnedMesh&&m.skeleton.bones.includes(bones.Hips))skin=m});
 if(skin){
  const support=planeProbe(T,group,skin,skin.geometry,false);
  update.ground=()=>{
   const doll=group.userData.tidalDoll;
   if(!doll?.cycle21&&!doll?.floor27)return;
   const floor=support(0,0);
   if(floor<0){
    group.position.y-=floor;
    group.updateWorldMatrix(false,true)
   }
  }
 }
 return update
}

// Test the exact weighted vertex height above the deck in actor coordinates.
// During a normal round only the soles are required. Impact recovery can
// put the shoulder, elbow or head lower than a shoe, so test the full skin.
function planeProbe(T,group,skin,geometry,soles){
 const sk=skin.skeleton,rows=new Float32Array(sk.bones.length*4);
 const root=new T.Matrix4(),mat=new T.Matrix4();
 const {position,skinWeight,skinIndex}=geometry.attributes;
 const xyz=position.array,w=skinWeight.array,ids=skinIndex.array;
 const points=[];
 if(soles)for(let n=0;n<position.count;n++)if(position.getY(n)<.2)points.push(n);
 return (x,z)=>{
  root.copy(group.matrixWorld).invert();
  for(let j=0;j<sk.bones.length;j++){
   const e=mat.multiplyMatrices(root,sk.bones[j].matrixWorld)
    .multiply(sk.boneInverses[j]).multiply(skin.bindMatrix).elements;
   for(let k=0;k<16;k+=4)rows[j*4+(k>>2)]=e[k+1]-x*e[k]-z*e[k+2]
  }
  const end=soles?points.length:position.count;
  let floor=soles?Infinity:0;
  for(let v=0;v<end;v++){
   const vertex=soles?points[v]:v,n=vertex*3,p=vertex*4;
   let y=0;
   for(let k=p;k<p+4;k++){
    if(!w[k])continue;
    const j=ids[k]*4;
    y+=w[k]*(xyz[n]*rows[j]+xyz[n+1]*rows[j+1]+xyz[n+2]*rows[j+2]+rows[j+3])
   }
   if(y<floor)floor=y
  }
  return floor*group.scale.y
 }
}

// The race supplies a moving plane at the runner's pivot. Lift the leading
// knee into the slope first, preserving the current shoe orientation, then
// clear the remaining toe or heel overlap. Only the visual rig is offset.
export function tiltedPad(T,group,man,geometry,bones,flex){
 const support=planeProbe(T,group,man,geometry,true);
 const root=new T.Matrix4(),foot=new T.Vector3();
 let lift=0;
 function update(air,dt){
  const pad=air.tidalGround27;
  if(pad){
   const {x,z}=pad;
   // Follow downhill contact as well as uphill contact. Measure the
   // clip before the bend so the true airborne phase of a run survives.
   const flat=Math.max(0,support(0,0));
   if(flex&&(x||z)){
    root.copy(group.matrixWorld).invert();
    for(const side of ['Left','Right']){
     foot.setFromMatrixPosition(bones[side+'Foot'].matrixWorld).applyMatrix4(root);
     const rise=(x*foot.x+z*foot.z)*group.scale.y;
     if(rise>.001)flex(bones,side,Math.min(.29,rise))
    }
   }
   lift=pad.lift+flat-support(x,z)
  }else lift=Math.sign(lift)*Math.max(0,Math.abs(lift)-dt*1.8);
  group.position.y=lift;
  group.updateWorldMatrix(false,true)
 }
 update.reset=()=>{lift=0};
 return update
}
