import {ball23} from './grip23.js';
import {harborLead22} from './harbor-lead22.js';
import {fly22} from './fetch-flight22.js';
import {diamond20} from './pendant20.js';
// Shared appearance comes from the checked Street inventory. Movement
// packets can move a toy, never decide which products another player owns.
import {harness19,finish19} from './pet-fit19.js';
import * as T from './three.js?v=18a1fb25';
import {batch} from './tackle.js?v=2612271115';
const tau=Math.PI*2;
const slots=new Set(['toy','collar','harness','bed','charm','groom','treat','leash']);
function group(parent,name){
 const g=new T.Group();parent.add(g);g.name=name;return g
}
function sphere(parent,color,x,y,z,r,h=r,d=r){
 const o=new T.Mesh(new T.SphereGeometry(1,18,12),new T.MeshLambertMaterial({color}));
 parent.add(o);o.scale.set(r,h,d);o.position.set(x,y,z);return o
}
function discard(g){
 if(!g)return;
 g.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});g.removeFromParent()
}
function toyShape(scene,{color,sku}){
 const g=group(scene,sku),b=batch();
 if(sku==='treat'){
  b.tube(-.058,0,0,.058,0,0,.029,.029,0xbd6230,8);
  for(const s of [-1,1])for(const t of [-1,1])sphere(g,0xffbf63,.062*s,.022*t,0,.028)
 }else if(sku==='tennis'){
  sphere(g,color,0,0,0,ball23);
  for(const sign of [-1,1]){
   const point=i=>{
    const a=tau*i/32,y=.016+.008*Math.sin(2*a),r=Math.sqrt(ball23**2-y*y);
    return [r*Math.sin(a),y*sign,r*Math.cos(a)]
   };
   for(let i=0;i<32;i++)b.tube(...point(i),...point(i+1),.00145,.00145,0xfff6db,5)
  }
 }else if(sku==='rope'){
  // Keep both knots and the tassels full size while paying out the braid.
  const braid=group(g,'Braid');
  for(let k=0;k<3;k++){
   const pt=i=>[-.13+i*.0065,.012*Math.sin(i*.66+k*tau/3),.012*Math.cos(i*.66+k*tau/3)];
   for(let i=0;i<40;i++)b.tube(...pt(i),...pt(i+1),.011,.011,k===1?0xfff9cf:color,5)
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
  return g
 }else{
  b.tube(-.103,0,0,.103,0,0,.035,.035,color,12);
  for(const side of [-1,1]){
   for(const end of [-1,1])sphere(g,color,side*.092,.029*end,0,.046,.043,.040);
   b.tube(side*.04,0,0,side*.055,0,0,.038,.038,0xfff3ce,14)
  }
 }
 b.mesh(g);return g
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
 const fingers={sku:item.sku,bite:0,pull:0,reach:0,lift:0};
 if(item.sku==='chew')toy.scale.setScalar(.78);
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
   place20(actor.model,toy.position,item.sku,axis);
   toy.quaternion.setFromUnitVectors(along,axis);toy.visible=true
  },
  dispose(){hide();discard(toy)}
 }
}
export function dogKit17(scene,p,id){
 const {rig,tag,size}=p.rig,small=size<.8;
 let skin,pendant,lead;
 let gear={},key='',poll=-1,base,kit,neck,straps,bed,stars,bubbles,toy,actorData;
 const hand=new T.Vector3(),goal=new T.Vector3(),axis=new T.Vector3(),turn22=p.g.quaternion.clone();
 const fingers={lift:0,reach:0,bite:0,pull:0};
 const clear=()=>{
  if(actorData?.fetch17===fingers)delete actorData.fetch17;
  actorData=null;
  if(toy)toy.visible=false;
 };
 function hide(){lead?.hide();clear();p.praise22=null;p.fetch17=p.ball17=p.stay17=p.tug20=null}
 function dispose(){hide();lead?.dispose();discard(kit);discard(straps);discard(toy);rig.parent.scale.x=1}
 function sync(t){
  if(t<poll&&skin===p.rig.skin)return;
  poll=t+.23;
  const rows=(p.preview19||window.bwStreet17?.gear(id)||[]).filter(g=>slots.has(g.slot)&&(!g.until||Number(g.until)>Date.now()));
  const signature=rows.map(g=>g.sku+g.color).join('/');
  if(key===signature&&p.baseCollar===base&&skin===p.rig.skin)return;
  skin=p.rig.skin;key=signature;discard(straps);base=p.baseCollar;
  const old=gear;gear=Object.fromEntries(rows.map(g=>[g.slot,{...g}]));
  discard(kit);pendant=null;kit=neck=straps=bed=stars=bubbles=null;
  p.rig.collar(p.displayName||'',gear.collar?.color||base||((gear.charm||gear.leash)?'#244460':null),gear.charm);
  const spa=gear.groom?.sku;
  skin.material.uniforms.glow19.value.set(0);
  if(p.rig.belt)p.rig.belt.material.uniforms.designer.value=+(gear.collar?.sku==='designer');
  // Color the coat and effects together for previews, local and remote dogs.
  // A trim is a grooming service. It must never add neckwear.
  skin.material.uniforms.gloss24.value.set(gear.groom?.color||'#ffffff').convertLinearToSRGB();
  skin.material.uniforms.shine19.value=spa==='bath'?1:spa==='sparkle'?.85:spa==='trim'?.4:0;
  const finish=skin.userData.claws;
  if(finish){
   finish.visible=spa==='nails';finish.name=finish.visible?'Paw polish':'Glossy claws';
   if(finish.visible)finish.material.uniforms.dye.value.set(gear.groom.color).convertLinearToSRGB()
  }
  rig.parent.scale.x=spa==='trim'?.948:1;
  if(p.preview19&&gear.treat&&p.preview19.at(-1)?.slot==='treat')gear.toy=gear.treat;
  if(old.toy?.sku!==gear.toy?.sku||old.toy?.color!==gear.toy?.color){
   clear();discard(toy);p.fetch17=p.ball17=p.tug20=null;toy=gear.toy?toyShape(scene,gear.toy):null
  }
  if(old.leash?.color!==gear.leash?.color){
   lead?.dispose();lead=gear.leash&&!p.preview19?harborLead22(scene,p,gear.leash.color):null
  }
  if(!rows.length)return;
  kit=group(rig,'Salty Paws');
  if((gear.collar?.sku==='designer'&&!p.rig.belt)||gear.charm||gear.leash){
   neck=group(kit,'Neck jewellery');const b=batch();
   if(gear.collar?.sku==='designer'&&!p.rig.belt){
    for(let i=0;i<16;i++)b.box(.15*Math.sin(tau*i/16),0,.151*Math.cos(tau*i/16),.022,.023,.022,0xffcf54)
   }
   if(gear.charm){
    pendant=diamond20(gear.charm.color);
    pendant.scale.setScalar(.037);
    kit.add(pendant)
   }
   if(gear.leash&&p.preview19){
    // A rolled lead clipped to a brass swivel, attached at the collar.
    b.tube(-.004,0,.158,-.138,-.013,.097,.011,.011,0xffce6b);b.tube(-.138,-.013,.097,-.17,-.029,.044,.011,.011,0xffce6b);
    for(let j=0;j<3;j++)for(let i=0;i<24;i++){
     const pt=a=>[-.168-j*.013,-.095+.065*Math.cos(a),.023+.048*Math.sin(a)];
     b.tube(...pt(i*tau/24),...pt((i+1)*tau/24),.008,.008,gear.leash.color,6)
    }
    b.box(-.18,-.034,.023,.052,.018,.027,0x392a22);
    b.box(-.18,-.034,.023,.054,.012,.031,0xefbd68)
   }
   if(!p.rig.belt&&gear.collar?.sku==='designer'||gear.leash&&p.preview19){
    const jewels=b.mesh(neck);
    if(p.rig.belt&&jewels)jewels.position.z=-.148
   }
  }
  if(gear.harness)straps=harness19(skin,p.rig.breed,gear.harness.color);
  if(gear.bed){
   bed=group(kit,'Travel bed');
   sphere(bed,gear.bed.color,0,.027,0,.51,.070,.78);
   sphere(bed,0xffedd4,0,.042,0,.452,.055,.704);
   const b=batch();
   for(let i=0;i<38;i++){
    const a=i*tau/38,u=(i+1)*tau/38;
    for(const [size,y,r,tint] of [[1,.081,.075,gear.bed.color],[1,.15,.006,0xffd785]])
     b.tube(.456*Math.cos(a)*size,y,.724*Math.sin(a),.456*Math.cos(u)*size,y,.724*Math.sin(u),r,r,tint,10)
   }
   b.mesh(bed)
  }
  if(spa){
   if(spa==='sparkle'||spa==='bath')stars=finish19(kit,false,gear.groom.color);
   if(spa==='bath')bubbles=finish19(kit,true,gear.groom.color);
  }
 }
 function tick(t,dt,actor,animation,self,canHold){
  sync(t);
  const lying=animation==='lie';
  if(neck){
   neck.quaternion.copy(tag.quaternion);neck.scale.copy(tag.scale);
   if(!p.rig.clasp(neck.position))neck.position.copy(tag.position)
  }
  if(pendant){
   if(!p.rig.clasp(pendant.position,true))pendant.position.set(0,-.004,.148).applyQuaternion(neck.quaternion).add(neck.position);
   const speed=animation==='run'?1:animation==='walk'?.52:.1;
   pendant.rotation.set(-.225-.13*speed*Math.sin(t*10),.095*Math.cos(t*2),.17*speed*Math.sin(t*7));
   pendant.userData.clock20.value=t
  }
  if(bed)bed.visible=lying&&!p.bedded&&!p.rest;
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
   toy.position.copy(scene.worldToLocal(p.rig.muzzle(goal)));
   return
  }
  if(!toy||!actor?.model?.grip||actor.model.group?.userData?.detector22)return;
  const sku=gear.toy.sku;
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
   p.rig.muzzle(goal);
   fingers.praise22={age:praise,jaw:local(goal.clone()),brow:local(p.rig.forehead(axis))};
   fingers.sku=sku;
   const u=Math.max(0,Math.min(1,(praise-.91)/.16)),blend=u*u*(3-2*u);
   place20(actor.model,hand,sku,axis);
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
   p.rig.muzzle(goal);
   toy.position.lerp(goal,1-Math.exp(-dt*45));toy.rotation.copy(p.g.rotation)
  }else{
   fly22(f,age,toy)
  }
 }
 return {tick,hide,dispose,get toy(){return toy},get gear(){return gear},invalidate(){poll=-1;base=undefined}}
}
