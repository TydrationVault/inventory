import {travel37} from './retail-pets19.js';
import {entry} from './store-layout6817.js';
import {boots37} from './pet-boots37.js';
import {finish34,sparks34} from './pbr34.js';
import {swap34,dropModel34} from './models34.js';
import {model33} from './paws-design33.js';
import {style33,toyKind33,jacket35} from './paws-stock33.js';
import {ball23} from './grip23.js';
import {harborLead22} from './harbor-lead22.js';
import {fly22} from './fetch-flight22.js';
import {diamond20} from './pendant20.js';
// Shared appearance comes from the checked Street inventory. Movement
// packets can move a toy, never decide which products another player owns.
import {harness19,finish19,apparel33} from './pet-fit19.js';
import * as T from './three.js?v=18a1fb25';
import {batch} from './tackle.js?v=2612271115';
const tau=Math.PI*2;
const slots=new Set(['toy','collar','harness','bed','charm','groom','treat','leash','bowl','apparel','boots']);
function group(parent,name){
 const g=new T.Group();parent.add(g);g.name=name;return g
}
function sphere(parent,color,x,y,z,r,h=r,d=r){
 const o=new T.Mesh(new T.SphereGeometry(1,18,12),new T.MeshLambertMaterial({color}));
 parent.add(o);o.scale.set(r,h,d);o.position.set(x,y,z);return o
}
// Batched accessories already have their dye in vertex colors. Reuse those
// exact colors so the fitter never recolors ferrules, stitching or logos.
function dress34(group,item){
 if(!group||!item)return group;
 const meshes=[];
 group.traverse(o=>{if(o.isMesh&&!o.material.isShaderMaterial)meshes.push(o)});
 for(const mesh of meshes){
  const mat=mesh.material;
  const m=new T.MeshStandardMaterial({color:mat.color,vertexColors:mat.vertexColors,side:mat.side});
  mat.dispose();mesh.material=m;
  finish34(m,mesh===meshes.at(-1)?item:{...item,noSparks34:true},item.slot==='charm'||item.slot==='bowl'?'hardware':'fabric',mesh)
 }
 if(!meshes.length)sparks34(group,item);
 group.userData.swapTarget34=true;swap34(group,item);
 return group
}
function discard(g){
 if(!g)return;
 dropModel34(g);
 const nested=[];
 g.traverse(o=>{if(o!==g&&o.userData.swapTarget34)nested.push(o)});
 for(const o of nested)dropModel34(o);
 g.traverse(o=>{if(!o.geometry?.userData?.shared34)o.geometry?.dispose();o.material?.dispose()});g.removeFromParent()
}
function toyShape(scene,item){
 const {color}=item,sku=item.slot==='treat'?'treat':toyKind33(item.sku),v=style33(item);
 const g=group(scene,sku),b=batch();
 if(item.trail37==='bumper'){
  const float=travel37(item);
  float.position.set(.047,-.039,0);
  g.add(float);
  // A tug extends a braided loop between the rigid bumper and the mouth.
  // The hand and jaw animation set the length on every frame.
  if(sku==='rope'){
   const cord=group(g,'Floating tug loop'),strands=batch();
   for(const side of [-1,1]){
    const strand=t=>[t,.007*Math.sin(t*37)*side,.007*Math.cos(t*37)*side];
    for(let i=0;i<32;i++)strands.tube(...strand(i/32),...strand((i+1)/32),.006,.006,side>0?color:0xffe7a8,5)
   }
   strands.mesh(cord);
   g.length20=length=>{
    const span=Math.max(0,length-.22);
    cord.visible=span>.001;
    cord.scale.x=Math.max(.001,span);
    float.position.x=.047-span*.5;cord.position.x=.104-span*.5
   };
   g.length20(.22)
  }
  return g
 }
 if(sku==='treat'){
  b.tube(-.058,0,0,.058,0,0,.029,.029,v?color:0xbd6230,8);
  for(const s of [-1,1])for(const t of [-1,1])sphere(g,0xffbf63,.062*s,.022*t,0,.028)
 }else if(sku==='tennis'){
  sphere(g,color,0,0,0,ball23);
  for(const sign of [-1,1]){
   const point=i=>{
    const a=tau*i/32,y=.016+(v===3?0:.008*Math.sin((v===2?5:2)*a)),r=Math.sqrt(ball23**2-y*y);
    return [r*Math.sin(a),y*sign,r*Math.cos(a)]
   };
   for(let i=0;i<32;i++)b.tube(...point(i),...point(i+1),.00145+v*.00045,.00145+v*.00045,v===1&&sign===1?0xffcc56:0xfff6db,5)
  }
 }else if(sku==='rope'){
  // Keep both knots and the tassels full size while paying out the braid.
  const braid=group(g,'Braid');
  for(let k=0;k<3;k++){
   const pt=i=>[-.13+i*.0065,.012*Math.sin(i*.66+k*tau/3),.012*Math.cos(i*.66+k*tau/3)];
   for(let i=0;i<40;i++)b.tube(...pt(i),...pt(i+1),.011,.011,k===1?0xfff9cf:k===2&&v?v===7?0x5c2236:0x293e68:color,5)
  }
  b.mesh(braid);
  const knots=[-1,1].map(side=>{
   const knot=group(g,'Knot'),ends=batch();
   knot.position.x=side*.11;
   for(let j=-1;j<=1;j++)sphere(knot,j===0?0xfff7ce:color,j*.017,0,0,.021,.036,.034);
   for(let j=-3;j<=3;j++)ends.tube(side*.016,0,0,side*.064,j*.009,.018*Math.sin(j),.006,.004,color,5);
   ends.mesh(knot);return knot
  });
  g.length20=length=>{
   braid.scale.x=length/.26;knots[0].position.x=-length*.5;knots[1].position.x=length*.5
  };
  return dress34(g,item)
 }else{
  b.tube(-.103,0,0,.103,0,0,.035,.035,color,12);
  for(const side of [-1,1]){
   for(const end of [-1,1])sphere(g,color,side*.092,.029*end,0,.046,.043,.040);
   b.tube(side*.04,0,0,side*.055,0,0,.038,.038,0xfff3ce,14);
   if(v)b.tube(side*.022,0,0,side*.032,0,0,.037,.037,v===5?0xe34c48:0xffce5a,14)
  }
 }
 b.mesh(g);return dress34(g,item)
}
const along=new T.Vector3(1,0,0);
function place20(model,hand,sku,axis){
 if(model.toyGrip20)model.toyGrip20(hand,sku,axis);
 else{model.grip(hand);axis.set(0,1,0)}
}
// A dismissed dog doesn't unequip the player's checked toy. Use the same
// grip and mesh when no dog rig is active, with no simulated pet or fetch.
export function soloToy20(scene,item){
 const toy=toyShape(scene,item),axis=new T.Vector3();
 const fingers={sku:toyKind33(item.sku),bite:0,pull:0,reach:0,lift:0};
 if(fingers.sku==='chew')toy.scale.setScalar(.78);
 let data;
 function hide(){
  if(data?.fetch17===fingers)delete data.fetch17;
  data=null;toy.visible=false
 }
 return {
  sku:item.sku,color:item.color,
  show(actor){
   if(!actor?.model?.grip||actor.model.group?.userData?.detector22)return hide();
   if(data!==actor.model.group.userData)hide();
   data=actor.model.group.userData;data.fetch17=fingers;
   place20(actor.model,toy.position,fingers.sku,axis);
   toy.quaternion.setFromUnitVectors(along,axis);toy.visible=true
  },
  dispose(){hide();discard(toy)}
 }
}
// Resolve worn rows from the same checked inventory that dresses dogs.
// The owner may have dismissed the dog, or replaced the whole avatar.
const mounted42=new WeakMap();
export function bags42(model,rows){
 if(!model?.strap42)return;
 const state=mounted42.get(model)||{};
 let changed=false;
 for(const side of ['Left','Right']){
  const type=side==='Left'?'treat':'waste';
  const row=rows.find(g=>entry[g.sku]?.trail37===type);
  const prior=state[side],key=row&&row.sku+'#'+row.color;
  if(prior?.key===key)continue;
  if(prior){discard(prior.root);delete state[side];changed=true}
  if(!row)continue;
  const socket=model.strap42(side);
  if(!socket)continue;
  const item={...entry[row.sku],color:row.color||entry[row.sku].color};
  const root=group(socket,'Strap clip · '+type);
  const pocket=travel37(item);
  // Model origin is on the floor of the pouch. Bridge its carabiner to
  // the webbing, then tilt the base slightly away from the hip.
  const link=new T.Mesh(new T.TorusGeometry(.016,.0028,6,18),new T.MeshStandardMaterial({color:0xd8e4ec,metalness:.58,roughness:.29}));
  link.position.set(0,-.004,.013);link.rotation.y=Math.PI*.5;
  pocket.rotation.x=-.15;
  pocket.position.set(-.005,-.111,.047);
  root.add(pocket,link);
  state[side]={key,root};changed=true
 }
 if(changed){mounted42.set(model,state);model.syncStraps42()}
}
export function dogKit17(scene,p,id){
 const {rig,tag,size}=p.rig,small=size<.8;
 let skin,pendant,lead,coil;
 let gear={},key='',poll=-1,base,kit,neck,straps,clothes,boots,bed,stars,bubbles,toy,actorData;
 const hand=new T.Vector3(),goal=new T.Vector3(),axis=new T.Vector3(),turn22=p.g.quaternion.clone();
 const fingers={lift:0,reach:0,bite:0,pull:0};
 const clear=()=>{
  if(actorData?.fetch17===fingers)delete actorData.fetch17;
  actorData=null;
  if(toy)toy.visible=false;
 };
 function hide(){lead?.hide();clear();rig.parent.position.y=0;p.praise22=null;p.fetch17=p.ball17=p.stay17=p.tug20=null}
 function dispose(){hide();lead?.dispose();discard(kit);discard(straps);discard(clothes);discard(boots);discard(toy);rig.parent.scale.x=1}
 function sync(t){
  if(t<poll&&skin===p.rig.skin)return;
  poll=t+.23;
  const rows=(p.preview19||window.bwStreet17?.gear(id)||[]).filter(g=>slots.has(g.slot)&&entry[g.sku]?.shop==='paws'&&(p.preview19||entry[g.sku]?.trail37!=='tent')&&(!g.until||Number(g.until)>Date.now()));
  const signature=rows.map(g=>g.sku+g.color).join('/')+(p.preview19?'preview':'');
  if(key===signature&&p.baseCollar===base&&skin===p.rig.skin)return;
  skin=p.rig.skin;key=signature;discard(straps);discard(clothes);discard(boots);base=p.baseCollar;
  const old=gear;gear=Object.fromEntries(rows.map(g=>[g.slot,{...entry[g.sku],...g}]));
  discard(kit);pendant=coil=null;kit=neck=straps=clothes=boots=bed=stars=bubbles=null;
  const jewel=gear.charm&&!gear.charm.trail37;
  p.rig.collar(p.displayName||'',gear.collar?.color||base||((jewel||gear.leash&&!(gear.harness||jacket35(gear.apparel)))?'#244460':null),jewel);
  p.rig.fitCollar34(gear.collar);
  const spa=gear.groom?.sku;
  skin.material.uniforms.glow19.value.set(0);
  if(p.rig.belt){
   const uniforms=p.rig.belt.material.uniforms;
   uniforms.designer.value=+(gear.collar?.sku==='designer');
   uniforms.pattern33.value=style33(gear.collar)
  }
  // Color the coat and effects together for previews, local and remote dogs.
  // A trim is a grooming service. It must never add neckwear.
  skin.material.uniforms.gloss24.value.set(gear.groom?.color||'#ffffff').convertLinearToSRGB();
  skin.material.uniforms.shine19.value=({bath:1,sparkle:.85,trim:.4,softbrush:.42,shorecomb:.68,breezemist:.55,glowmist:1})[spa]||0;
  const finish=skin.userData.claws;
  if(finish){
   finish.visible=!gear.boots&&spa==='nails';finish.name=finish.visible?'Paw polish':'Glossy claws';
   if(finish.visible)finish.material.uniforms.dye.value.set(gear.groom.color).convertLinearToSRGB()
  }
  rig.parent.scale.x=spa==='trim'?.948:1;
  if(p.preview19&&gear.treat&&!gear.treat.trail37&&p.preview19.at(-1)?.slot==='treat')gear.toy=gear.treat;
  if(old.toy?.sku!==gear.toy?.sku||old.toy?.color!==gear.toy?.color){
   clear();discard(toy);p.fetch17=p.ball17=p.tug20=null;toy=gear.toy?toyShape(scene,gear.toy):null
  }
  if(old.leash?.sku!==gear.leash?.sku||old.leash?.color!==gear.leash?.color){
   lead?.dispose();lead=gear.leash&&!p.preview19?harborLead22(scene,p,gear.leash.color,style33(gear.leash),gear.leash):null
  }
  p.frontRing37=p.backRing37=p.dRing34=null;
  if(!rows.length)return;
  kit=group(rig,'Salty Paws');
  if(jewel||gear.leash){
   neck=group(kit,'Neck jewellery');
   if(jewel){
    if(style33(gear.charm)){
     const jewel=batch();model33(jewel,gear.charm);pendant=jewel.mesh(kit)
    }else pendant=diamond20(gear.charm.color);
    pendant.scale.setScalar(.037);
    kit.add(pendant);dress34(pendant,gear.charm)
   }
   if(gear.leash&&p.preview19?.at(-1)?.slot==='leash'){
    // Hang the same coiled model as the shop sample from the active
    // socket. Its topmost point is on the handle, even on the reel.
    const product=travel37({trail37:'braid',...gear.leash}),shape=product.children[0].geometry;
    const edge=shape.attributes.position,strap=batch();
    let at=0;
    for(let i=1;i<edge.count;i++)if(edge.getY(i)>edge.getY(at))at=i;
    const x=gear.harness?.trail37==='saddle'?-.30:-.23;
    coil=group(kit,'Stowed leash');
    product.rotation.y=-1.37;
    product.position.fromBufferAttribute(edge,at).applyQuaternion(product.quaternion)
     .negate().add(new T.Vector3(x,-.025,0));
    coil.add(product);
    strap.tube(0,0,0,-.045,.015,0,.008,.009,0xe4b777);
    strap.tube(-.045,.015,0,x*.68,.007,0,.009,.009,gear.leash.color);
    strap.tube(x*.68,.007,0,x,-.025,0,.009,.009,gear.leash.color);
    strap.tube(x,-.025,0,x,-.042,0,.011,.011,0xe4b777);
    strap.mesh(coil)
   }
  }
  // A jacket contains an integral harness. Keep the owner's separate
  // harness equipped but covered until the jacket is removed. A shopper
  // inspecting a harness can still see it on their own dog.
  const showHarness=p.preview19?.at(-1)?.slot==='harness';
  const jacket=jacket35(gear.apparel);
  if(gear.apparel&&!(jacket&&showHarness)){
   clothes=apparel33(skin,p.rig.breed,gear.apparel);
   swap34(clothes,gear.apparel)
  }
  if(gear.harness&&(!jacket||showHarness)){
   straps=harness19(skin,p.rig.breed,gear.harness.color,style33(gear.harness),gear.harness);
   swap34(straps,gear.harness)
  }
  p.backRing37=p.dRing34=clothes?.userData.eye34||straps?.userData.eye34;
  p.frontRing37=clothes?.userData.front37||straps?.userData.front37;
  if(gear.boots){
   boots=boots37(skin,p.rig.breed,gear.boots);
   swap34(boots,gear.boots)
  }
  if(p.preview19?.at(-1)?.slot==='bowl'&&gear.bowl?.trail37){
   const dish=travel37(gear.bowl);
   kit.add(dish);dish.position.set(-.16,.005,small?.65:.77)
  }else if(p.preview19?.at(-1)?.slot==='bowl'){
   const b=batch();model33(b,gear.bowl,{x:-.16,z:small?.65:.77});
   dress34(b.mesh(kit),gear.bowl).name='Dinner bowl'
  }
  if(gear.bed?.trail37){
   bed=group(kit,gear.bed.name);
   const mat=travel37(gear.bed),tent=gear.bed.trail37==='tent';
   mat.scale.setScalar(tent?1.17:1.28);
   if(!tent)mat.rotation.y=-Math.PI/2;
   mat.position.z=tent?.026:0;
   bed.userData.deck37=mat.userData.deck37*mat.scale.y;
   bed.add(mat)
  }else if(gear.bed){
   bed=group(kit,'Travel bed');
   const design=style33(gear.bed),color=gear.bed.color,cream=0xffedd4;
   const accent=design===3?0xe64242:design===5?0x9ee5ff:0xffd785;
   if(small)bed.scale.set(1.16,1,1.12);
   const b=batch();
   if(design===2||design===3){
    b.box(0,.042,0,.91,.079,1.40,color);
    for(const side of [-1,1]){
     b.tube(side*.455,.063,-.705,side*.455,.063,.705,.063,.063,color,18);
     b.tube(-.455,.063,side*.7,.455,.063,side*.7,.063,.063,color,18);
     for(const end of [-1,1])sphere(bed,color,side*.455,.063,end*.703,.063);
     if(design===3){
      b.tube(side*.455,.138,-.65,side*.455,.138,.65,.076,.076,cream,18);
      for(const end of [-1,1])sphere(bed,cream,side*.455,.138,end*.65,.076)
     }
    }
    for(let x=-1;x<=1;x++)for(let z=-2;z<=2;z++){
     sphere(bed,design===2?cream:color,x*.241,.073,z*.25,.201,.035,.197);
     b.tube(x*.241,.099,z*.25,x*.241,.112,z*.25,.016,.016,design===2?color:cream,10)
    }
   }else{
    sphere(bed,color,0,.029,0,.51,.049,.78);
    sphere(bed,design===5?0xb2cfff:cream,0,.055,0,.451,.046,.701);
    for(let i=0;i<40;i++){
     const a=i*tau/40,u=(i+1)*tau/40;
     if(design===4&&i%2===0)sphere(bed,color,.456*Math.cos(a),.103,.724*Math.sin(a),.088,.09,.127);
     for(const [y,r,tint] of [[.081,.075,color],[.15,.006,accent]])
      b.tube(.456*Math.cos(a),y,.724*Math.sin(a),.456*Math.cos(u),y,.724*Math.sin(u),r,r,tint,10)
    }
    if(design===5)for(let x=-1;x<=1;x++)for(let z=-2;z<=2;z++)
     sphere(bed,color,x*.18,.103-.004*x*x-.003*z*z,z*.19,.022,.005,.022)
   }
   b.mesh(bed);dress34(bed,gear.bed)
  }
  if(spa){
   if(['sparkle','bath','glowmist'].includes(spa))stars=finish19(kit,false,gear.groom.color);
   if(spa==='bath'||spa==='breezemist')bubbles=finish19(kit,true,gear.groom.color);
  }
 }
 function tick(t,dt,actor,animation,self,canHold){
  sync(t);
  const lying=animation==='lie';
  if(neck){
   neck.quaternion.copy(tag.quaternion);neck.scale.copy(tag.scale);
   if(!p.rig.clasp(neck.position))neck.position.copy(tag.position)
  }
  if(coil){
   if(p.dRing34)p.dRing34(coil.position);
   else p.rig.nape22(coil.position);
   rig.worldToLocal(coil.position)
  }
  if(pendant){
   if(!p.rig.clasp(pendant.position,true))pendant.position.set(0,-.004,.148).applyQuaternion(neck.quaternion).add(neck.position);
   const speed=animation==='run'?1:animation==='walk'?.52:.1;
   pendant.rotation.set(-.225-.13*speed*Math.sin(t*10),.095*Math.cos(t*2),.17*speed*Math.sin(t*7));
   if(pendant.userData.clock20)pendant.userData.clock20.value=t
  }
  // Let the whole rig (including the collar, not just the body) settle
  // on the cushion. Keep the bed's base and the network root on the floor.
  const onBed=bed&&lying&&!p.bedded&&!p.rest;
  const lift=bed?.userData.deck37??.097;
  rig.parent.position.y=onBed?lift*size:0;
  if(bed){bed.visible=!!onBed;bed.position.y=onBed?-lift:0}
  if(lead){
   const ready=canHold&&!p.fetch17&&!p.tug20&&!p.stay17&&!p.rest&&!p.bedded&&!p.spa19&&
    !(p.ball17?.until>t)&&!(p.praise22&&t-p.praise22.t<.75);
   if(ready)lead.update(actor?.model,dt);
   else lead.hide()
  }
  for(const part of [stars,bubbles])if(part){
   part.material.uniforms.clock.value=t;
   part.position.y=tag.position.y*.95;
   part.position.z=tag.position.z-.33
  }
  clear();
  if(toy&&p.preview19){
   toy.visible=true;toy.scale.setScalar(small?.67:1);
   toy.position.copy(scene.worldToLocal(p.rig.muzzle(goal,true)));
   return
  }
  if(!toy||!actor?.model?.grip||actor.model.group?.userData?.detector22)return;
  // Release the hand immediately during the server-confirmed return.
  if(self&&p.stowing690?.sku===gear.toy.sku&&p.stowing690?.color===gear.toy.color)return;
  if(actor.model.group?.userData?.tech42&&!p.fetch17&&!(p.ball17?.until>t))return;
  const sku=toyKind33(gear.toy.sku);
  toy.scale.setScalar((sku==='chew'?.78:1)*(small&&p.fetch17?.caught?.67:1));
  toy.length20?.(.22);
  const f=p.fetch17,remote=!self&&p.ball17?.until>t?p.ball17:null;
  const praise=self?f?.praise22:p.praise22&&t-p.praise22.t<.75?p.praise22.age+t-p.praise22.t:null;
  if(!canHold&&!f&&!remote&&praise==null)return;
  toy.visible=true;
  const age=f?t-f.start:0;
  fingers.praise22=null;
  if(praise!=null){
   // Both actors resolve the pose against their live skeletons. The
   // socket positions move with the dog's breed, breathing and sit.
   actorData=actor.model.group.userData;actorData.fetch17=fingers;
   const local=point=>actor.model.group.worldToLocal(point).toArray();
   p.rig.muzzle(goal,true);
   fingers.praise22={age:praise,jaw:local(goal.clone()),brow:local(p.rig.forehead(axis))};
   fingers.sku=sku;
   const u=Math.max(0,Math.min(1,(praise-.91)/.16)),blend=u*u*(3-2*u);
   if(actorData.avatar70&&sku==='tennis')actor.model.gripAxis23('Left',hand,axis);
   else place20(actor.model,hand,sku,axis);
   // The handoff is complete. Let the pat and praise finish without
   // keeping a returned rope or chew in the player's hand.
   if(blend===1&&sku!=='tennis'){toy.visible=false;return}
   toy.position.lerpVectors(goal,hand,blend);
   toy.scale.setScalar((sku==='chew'?.78:1)*(small?.67+.33*blend:1));
   toy.quaternion.copy(p.g.quaternion).slerp(turn22.setFromUnitVectors(along,axis),blend);
   return
  }
  if(!remote&&(!f||age<.50)){
   actorData=actor.model.group.userData;actorData.fetch17=fingers;
   fingers.sku=sku;
   fingers.bite=sku==='rope'?p.tug20?.bite||0:0;
   fingers.pull=p.tug20?.pull||0;
   fingers.lift=f?Math.sin(Math.min(1,age/.50)*Math.PI):0;
   fingers.reach=f?Math.sin(Math.min(1,Math.max(0,(age-.12)/.36))*Math.PI):0
  }
  if(remote)toy.position.lerp(goal.fromArray(remote.point),1-Math.exp(-dt*18));
  else if(!f||age<f.release){
   place20(actor.model,hand,sku,axis);
   toy.position.copy(hand);
   if(f)f.from.copy(hand);
   if(fingers.bite){
    // Extend from the palm to the solved jaw rather than a fixed breed height.
    p.rig.muzzle(goal);
    // The fetch anchor sits in front of the nose to suit a ball. Curl the
    // end knot back inside the mouth so the teeth touch the braid.
    const inset=small?.048:.082;
    goal.x-=Math.sin(p.g.rotation.y)*inset;goal.z-=Math.cos(p.g.rotation.y)*inset;
    goal.y+=small?.025:.045;goal.sub(hand);
    const span=Math.max(.05,goal.length()),blend=fingers.bite;
    axis.lerp(goal.multiplyScalar(1/span),blend).normalize();
    // Slide the end knot into the cupped hand as the dog takes hold.
    const length=.22+(span-.22)*blend;
    toy.length20(length);toy.position.addScaledVector(axis,length*.5*blend)
   }
   toy.quaternion.setFromUnitVectors(along,axis)
  }else if(f.caught){
   p.rig.muzzle(goal,true);
   toy.position.copy(goal);toy.rotation.copy(p.g.rotation)
  }else{
   if(f.island70&&!f.separated70){
    place20(actor.model,hand,sku,axis);f.from.copy(hand);f.separated70=true
   }
   fly22(f,age,toy)
  }
 }
 return {tick,hide,dispose,sync,get toy(){return toy},get gear(){return gear},invalidate(){poll=-1;base=undefined}}
}
