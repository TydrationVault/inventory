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
  sphere(g,color,0,0,0,.074);
  for(const sign of [-1,1]){
   const point=i=>{
    const a=tau*i/32,y=.042+.018*Math.sin(2*a),r=Math.sqrt(.074**2-y*y);
    return [r*Math.sin(a),y*sign,r*Math.cos(a)]
   };
   for(let i=0;i<32;i++)b.tube(...point(i),...point(i+1),.0038,.0038,0xfff6db,5)
  }
 }else if(sku==='rope'){
  for(let k=0;k<3;k++){
   const pt=i=>[-.13+i*.0065,.012*Math.sin(i*.66+k*tau/3),.012*Math.cos(i*.66+k*tau/3)];
   for(let i=0;i<40;i++)b.tube(...pt(i),...pt(i+1),.011,.011,k===1?0xfff9cf:color,5)
  }
  for(const side of [-1,1]){
   for(let j=0;j<3;j++)sphere(g,j===1?0xfff7ce:color,side*(.084+j*.017),0,0,.021,.036,.034);
   for(let j=-3;j<=3;j++)b.tube(side*.126,0,0,side*.169,j*.009,.018*Math.sin(j),.006,.004,color,5)
  }
 }else{
  b.tube(-.103,0,0,.103,0,0,.035,.035,color,12);
  for(const side of [-1,1]){
   for(const end of [-1,1])sphere(g,color,side*.092,.029*end,0,.046,.043,.040);
   b.tube(side*.04,0,0,side*.055,0,0,.038,.038,0xfff3ce,14)
  }
 }
 b.mesh(g);return g
}
export function dogKit17(scene,p,id){
 const {rig,tag,size}=p.rig,small=size<.8;
 let skin;
 let gear={},key='',poll=-1,base,kit,neck,straps,bed,stars,nails,bubbles,toy,actorData;
 const hand=new T.Vector3(),goal=new T.Vector3(),fingers={lift:0,reach:0};
 const clear=()=>{
  if(actorData?.fetch17===fingers)delete actorData.fetch17;
  actorData=null;
  if(toy)toy.visible=false;
 };
 function hide(){clear();p.fetch17=p.ball17=p.stay17=null}
 function dispose(){hide();discard(kit);discard(straps);discard(toy);rig.parent.scale.x=1}
 function sync(t){
  if(t<poll&&skin===p.rig.skin)return;
  poll=t+.23;
  const rows=(p.preview19||window.bwStreet17?.gear(id)||[]).filter(g=>slots.has(g.slot)&&(!g.until||Number(g.until)>Date.now()));
  const signature=rows.map(g=>g.sku+g.color).join('/');
  if(key===signature&&p.baseCollar===base&&skin===p.rig.skin)return;
  skin=p.rig.skin;key=signature;discard(straps);base=p.baseCollar;
  const old=gear;gear=Object.fromEntries(rows.map(g=>[g.slot,{...g}]));
  discard(kit);kit=neck=straps=bed=stars=nails=bubbles=null;
  p.rig.collar(p.displayName||'',gear.collar?.color||base||((gear.charm||gear.leash)?'#244460':null));
  const spa=gear.groom?.sku;
  skin.material.uniforms.glow19.value.set(0);
  if(p.rig.belt)p.rig.belt.material.uniforms.designer.value=+(gear.collar?.sku==='designer');
  skin.material.uniforms.shine19.value=spa==='bath'?1:spa==='sparkle'?.85:spa?.4:0;
  const polish=skin.material.uniforms.polish19;
  if(polish){
   const dye=new T.Color(gear.groom?.color||0).convertLinearToSRGB();
   polish.value.set([dye.r,dye.g,dye.b,+(spa==='nails')])
  }
  rig.parent.scale.x=spa==='trim'?.948:1;
  if(p.preview19&&gear.treat&&p.preview19.at(-1)?.slot==='treat')gear.toy=gear.treat;
  if(old.toy?.sku!==gear.toy?.sku||old.toy?.color!==gear.toy?.color){
   clear();discard(toy);p.fetch17=p.ball17=null;toy=gear.toy?toyShape(scene,gear.toy):null
  }
  if(!rows.length)return;
  kit=group(rig,'Salty Paws');
  if((gear.collar?.sku==='designer'&&!p.rig.belt)||gear.charm||gear.leash||spa==='trim'){
   neck=group(kit,'Neck jewellery');const b=batch();
   if(gear.collar?.sku==='designer'&&!p.rig.belt){
    for(let i=0;i<16;i++)b.box(.15*Math.sin(tau*i/16),0,.151*Math.cos(tau*i/16),.022,.023,.022,0xffcf54)
   }
   if(gear.charm){
    b.tube(0,-.018,.165,0,-.057,.169,.008,.008,0xffdf79);
    b.tube(0,-.072,.16,0,-.072,.18,.045,.045,0xffca4d,10);
    b.tube(0,-.072,.18,0,-.072,.188,.033,.031,gear.charm.color,7)
   }
   if(gear.leash){
    // A rolled lead clipped to a brass swivel, attached at the collar.
    b.tube(-.004,0,.158,-.138,-.013,.097,.011,.011,0xffce6b);b.tube(-.138,-.013,.097,-.17,-.029,.044,.011,.011,0xffce6b);
    for(let j=0;j<3;j++)for(let i=0;i<24;i++){
     const pt=a=>[-.168-j*.013,-.095+.065*Math.cos(a),.023+.048*Math.sin(a)];
     b.tube(...pt(i*tau/24),...pt((i+1)*tau/24),.008,.008,gear.leash.color,6)
    }
    b.box(-.18,-.034,.023,.052,.018,.027,0x392a22);
    b.box(-.18,-.034,.023,.054,.012,.031,0xefbd68)
   }
   if(spa==='trim'){
    for(const s of [-1,1])b.tube(0,0,.168,s*.077,0,.17,.013,.043,gear.groom.color);
    b.box(0,0,.17,.034,.036,.036,0xffe997)
   }
   if(!p.rig.belt||gear.charm||gear.leash||spa==='trim'){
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
   if(spa==='sparkle'||spa==='bath')stars=finish19(kit,false);
   if(spa==='bath')bubbles=finish19(kit,true);
   if(spa==='nails'){
    nails=group(kit,'Paw polish')
   }
  }
 }
 function tick(t,dt,actor,animation,self,canHold){
  sync(t);
  const lying=animation==='lie';
  if(neck){
   neck.quaternion.copy(tag.quaternion);neck.scale.copy(tag.scale);
   if(!p.rig.clasp(neck.position))neck.position.copy(tag.position)
  }
  if(bed)bed.visible=lying&&!p.bedded&&!p.rest;
  for(const part of [stars,bubbles])if(part){
   part.material.uniforms.clock.value=t;
   part.position.y=tag.position.y*.95;
   part.position.z=tag.position.z-.33
  }
  if(nails)nails.visible=animation==='idle';
  clear();
  if(toy&&p.preview19){
   toy.visible=true;toy.scale.setScalar(small?.67:1);
   toy.position.copy(scene.worldToLocal(p.rig.muzzle(goal)));
   return
  }
  if(!toy||!actor?.model?.grip)return;
  toy.scale.setScalar(small&&p.fetch17?.caught?.67:1);
  const f=p.fetch17,remote=!self&&p.ball17?.until>t?p.ball17:null;
  if(!canHold&&!f&&!remote)return;
  toy.visible=true;
  const age=f?t-f.start:0;
  if(!remote&&(!f||age<.50)){
   actorData=actor.model.group.userData;actorData.fetch17=fingers;
   fingers.lift=f?Math.sin(Math.min(1,age/.50)*Math.PI):0;
   fingers.reach=f?Math.sin(Math.min(1,Math.max(0,(age-.12)/.36))*Math.PI):0
  }
  if(remote)toy.position.lerp(goal.fromArray(remote.point),1-Math.exp(-dt*18));
  else if(!f||age<.22){
   toy.position.copy(actor.model.grip(hand));
   if(f)f.from.copy(toy.position);
   toy.rotation.set(0,actor.pivot?.rotation.y||0,.08)
  }else if(f.caught){
   p.rig.muzzle(goal);
   toy.position.lerp(goal,1-Math.exp(-dt*45));toy.rotation.copy(p.g.rotation)
  }else{
   const u=Math.min(1,(age-.22)/.65);
   toy.position.copy(f.from).lerp(f.target,u);toy.position.y+=4.5*u*(1-u);
   if(u<1)toy.rotation.x+=dt*13
  }
 }
 return {tick,hide,dispose,get toy(){return toy},get gear(){return gear},invalidate(){poll=-1;base=undefined}}
}
