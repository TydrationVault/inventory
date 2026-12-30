// Shared appearance comes from the checked Street inventory. Movement
// packets can move a toy, never decide which products another player owns.
import * as T from './three.js?v=18a1fb25';
import {batch} from './tackle.js?v=2612271115';
const tau=Math.PI*2;
const slots=new Set(['toy','collar','harness','bed','charm','groom','treat']);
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
 if(sku==='tennis'){
  sphere(g,color,0,0,0,.074);
  for(const sign of [-1,1]){
   const point=i=>{
    const a=tau*i/32,y=.042+.018*Math.sin(2*a),r=Math.sqrt(.074**2-y*y);
    return [r*Math.sin(a),y*sign,r*Math.cos(a)]
   };
   for(let i=0;i<32;i++)b.tube(...point(i),...point(i+1),.0038,.0038,0xfff6db,5)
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
 const width=p.key==='rottweiler'?1.18:small?1.1:1;
 let gear={},key='',poll=-1,base,kit,neck,straps,bed,stars,nails,bubbles,toy,actorData;
 const hand=new T.Vector3(),goal=new T.Vector3(),fingers={lift:0,reach:0};
 const clear=()=>{
  if(actorData?.fetch17===fingers)delete actorData.fetch17;
  actorData=null;
  if(toy)toy.visible=false;
 };
 function hide(){clear();p.fetch17=p.ball17=p.stay17=null}
 function dispose(){hide();discard(kit);discard(toy);rig.parent.scale.x=1}
 function sync(t){
  if(t<poll)return;
  poll=t+.23;
  const rows=(window.bwStreet17?.gear(id)||[]).filter(g=>slots.has(g.slot)&&(!g.until||Number(g.until)>Date.now()));
  const signature=rows.map(g=>g.sku+g.color).join('/');
  if(key===signature&&p.baseCollar===base)return;
  key=signature;base=p.baseCollar;
  const old=gear;gear=Object.fromEntries(rows.map(g=>[g.slot,{...g}]));
  discard(kit);kit=neck=straps=bed=stars=nails=bubbles=null;
  p.rig.collar(p.displayName||'',gear.collar?.color||base);
  const spa=gear.groom?.sku;
  rig.parent.scale.x=spa==='trim'?.948:1;
  if(old.toy?.sku!==gear.toy?.sku||old.toy?.color!==gear.toy?.color){
   clear();discard(toy);p.fetch17=p.ball17=null;toy=gear.toy?toyShape(scene,gear.toy):null
  }
  if(!rows.length)return;
  kit=group(rig,'Salty Paws');
  if(gear.collar?.sku==='designer'||gear.charm||spa==='trim'){
   neck=group(kit,'Neck jewellery');const b=batch();
   if(gear.collar?.sku==='designer'){
    for(let i=0;i<16;i++)b.box(.15*Math.sin(tau*i/16),0,.151*Math.cos(tau*i/16),.022,.023,.022,0xffcf54)
   }
   if(gear.charm){
    b.tube(0,-.018,.165,0,-.057,.169,.008,.008,0xffdf79);
    b.tube(0,-.072,.16,0,-.072,.18,.045,.045,0xffca4d,10);
    b.tube(0,-.072,.18,0,-.072,.188,.033,.031,gear.charm.color,7)
   }
   if(spa==='trim'){
    for(const s of [-1,1])b.tube(0,0,.168,s*.077,0,.17,.013,.043,gear.groom.color);
    b.box(0,0,.17,.034,.036,.036,0xffe997)
   }
   b.mesh(neck)
  }
  if(gear.harness){
   const b=batch(),color=gear.harness.color;straps=group(kit,'Glow harness');
   for(const z of [.16,-.14]){
    const pt=i=>[Math.cos(i*tau/24)*.176*width,Math.sin(i*tau/24)*.20,z];
    for(let i=0;i<24;i++)b.tube(...pt(i),...pt(i+1),.021,.021,color)
   }
   for(const x of [-.175,.175,0])b.tube(x*width,x?0:.195,-.14,x*width,x?0:.195,.16,.019,.019,color);
   b.box(0,.222,0,.076,.018,.074,0xffe29c);b.mesh(straps,true)
  }
  if(gear.bed){
   bed=group(kit,'Travel bed');
   sphere(bed,gear.bed.color,0,.027,0,.51,.070,.78);
   sphere(bed,0xffedd4,0,.042,0,.452,.055,.704)
  }
  if(spa){
   stars=group(kit,'Fresh coat');
   const b=batch(),count=spa==='sparkle'?15:6;
   for(let i=0;i<count;i++){
    const x=.3*Math.cos(i*2.4),y=.19+.64*((i*7)%count)/count,z=.53*Math.sin(i*2.4);
    b.box(x,y,z,.009,.076,.009,0xffffff);b.box(x,y,z,.051,.011,.051,gear.groom.color)
   }
   b.mesh(stars,true);
   if(spa==='bath'){
    bubbles=group(kit,'Bath bubbles');
    for(let i=0;i<5;i++){
     const ball=sphere(bubbles,i%2?gear.groom.color:0xa5fbff,.28*Math.cos(i*2.4),i*.14,.37*Math.sin(i*2.4),.035+i*.005);
     ball.material.transparent=true;ball.material.opacity=.64;ball.material.depthWrite=false
    }
   }
   if(spa==='nails'){
    nails=group(kit,'Paw polish');const b=batch();
    for(const x of [-.096,.096])for(const z of [-.19,.34])for(const dx of [-.027,0,.027])
     b.tube(x+dx,.036,z,x+dx,.022,z+.022,.012,.006,gear.groom.color);
    b.mesh(nails)
   }
  }
 }
 function tick(t,dt,actor,animation,self,canHold){
  sync(t);
  const lying=animation==='lie';
  if(neck){neck.position.copy(tag.position);neck.quaternion.copy(tag.quaternion);neck.scale.copy(tag.scale)}
  if(straps){
   straps.position.y=(small?.33:.47)+(tag.position.y-(small?.46:.6))*.24;
   straps.visible=!lying&&animation!=='eat';straps.rotation.x=animation==='sit'?-.36:0
  }
  if(bed)bed.visible=lying&&!p.bedded&&!p.rest;
  if(stars){stars.rotation.y=t*.92;stars.position.y=.085*Math.sin(2*t);stars.scale.y=.83+.16*Math.sin(4*t)}
  if(bubbles){bubbles.position.y=.46+Math.sin(t*3)*.18;bubbles.rotation.y=-t}
  if(nails)nails.visible=animation==='idle';
  clear();if(!toy||!actor?.model?.grip)return;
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
   tag.localToWorld(goal.set(0,.117,small?.247:.282));
   toy.position.lerp(goal,1-Math.exp(-dt*45));toy.rotation.copy(p.g.rotation)
  }else{
   const u=Math.min(1,(age-.22)/.65);
   toy.position.copy(f.from).lerp(f.target,u);toy.position.y+=4.5*u*(1-u);
   if(u<1)toy.rotation.x+=dt*13
  }
 }
 return {tick,hide,dispose,get toy(){return toy},get gear(){return gear},invalidate(){poll=-1;base=undefined}}
}
