import {legacyPack158} from './legacy-pack.js';
import {legacyHead158,citySetHat158} from './city-head158.js';
import {lens158} from './mounts158.js';
import {savedPack131} from './gear-stock131.js';
import {seasideOptics126} from '../seaside-optics126.js';
import {rigidSocket} from './socket-fit.js';
import {tailorHat} from './millinery.js';
import {buildState} from './builds.js';
// No profile state is written here. Only the equipped catalogue rows are
// resolved. Runtime sockets stay attached even when the bag is swapped.
import {gearStock,gearStatus,twoSlotCity} from './fits.js';
import {loom,palette} from '../city-gear17.js';
import {eyewear36} from '../gear-coast36.js';
import {equipment,release,makePack} from './pack.js';
import {styleHair} from './hair.js';
import {createFlow} from './flow.js';
import {distantItem,distantLoom,fixedPack} from './distant.js';
import {grips} from './grips.js';
import {neckwear} from './neckwear.js';
import {wristwear,ownedSetting} from './wristwear.js';
import {createEarrings} from './earrings.js';
import {savedFrames,fitFrames,seatTemples129} from './optics.js';
import {sovereign} from './crown.js';

const readArt158=signal=>import('./island-art158.js').catch(()=>{
 signal?.throwIfAborted();
 return import('./island-art158.js?retry='+Date.now())
});
const id=p=>p?p.sku+'@'+p.color:'';
// Body and head scale already travel with the rigid socket. Follow the
// remaining forehead displacement in bind space, keeping the nape still.
// Evaluate once per fitting or live editor change, never in the frame loop.
function fitCrown(T,man,female,hat,style){
 const rim=hat?.userData.crown108,state=buildState(man);
 if(!rim||!state)return;
 const {cz,z}=rim,back=(cz-z)*.001,front=female?.097:.063;
 const at=new T.Vector3(),base=hat.scale.z,offset=hat.position.z;
 function refresh(){
  at.set(0,female?1.608:1.707,front);
  // The full-strength forehead patch of the face rig (region 11).
  state.map(at,null,(11<<4)|15);
  const delta=Math.max(-4,Math.min(4,(at.z-front)*500));
  rim.z=z+delta;rim.cz=cz+delta;
  const ratio=rim.z/z;
  hat.scale.z=base*ratio;
  hat.position.z=offset+back*(1-ratio);
  style.fit(rim)
 }
 refresh();
 return refresh
}
export function createGear(actor){
 const {THREE:T,bones,body,man,group,far}=actor;
 const female=body==='female',head=bones.Head,clips={},grip=grips(actor);
 const style=styleHair(T,man,head,group,female);
 const bindHead=new T.Matrix4().copy(group.matrixWorld).invert().multiply(head.matrixWorld);
 const anchor=new T.Group();anchor.name='Head mounts';anchor.matrixAutoUpdate=false;
 anchor.matrix.copy(bindHead).invert();head.add(anchor);
 const inverseBind=rigidSocket(bindHead.clone()).invert(),local=new T.Matrix4(),placement=new T.Matrix4();
 for(const side of ['Left','Right']){
  const s=clips[side]=new T.Group();
  s.name=side+' lower strap';group.add(s)
 }
 const sockets={head:anchor,clips};
 let refitCrown,fitTemples,hair=0,neck,wrist,earrings,flow,load,loadId='',hat,glasses,back,keychain,priorHead='',priorGlasses='',halo;
 function headItem(item){
  if(item.city158){
   const piece=legacyHead158(T,item,female,far);
   anchor.add(piece);return piece
  }
  if(item.sku==='tidal-crown'){
   const piece=sovereign(T,female,far);
   anchor.add(piece);return piece
  }
  if(item.frame126){
   const piece=seasideOptics126(T,item,item.color,female?'female':'male',far);
   anchor.add(piece);return piece
  }
  if(item.basic){
   const piece=(item.mountFrames||fitFrames)(T,item,female,far);
   anchor.add(piece);return piece
  }
  const b=far?distantLoom():loom(),hat=item.slot==='hat',d=palette(item.sku,item.color);
  if(hat){const piece=tailorHat(T,item,female,far,false,actor.light);anchor.add(piece);return piece}
  else{
   eyewear36(b,item,d);
   // Ease the tips behind the ear. Only the temples extend this far back.
   b.shape(0,(x,y,z)=>{
    const hook=T.MathUtils.smoothstep(.044-z,0,.077);
    return [x-Math.sign(x)*hook*(female?.005:.0028),y+(female?0:.006*hook),z]
   })
  }
  const mesh=far?distantItem(b,item):equipment(T,b,item.name,null,item);anchor.add(mesh);
  {
   // The shop frames share lens centres at ±42 mm. Pivot on the
   // bridge and match the temple bends to each unscaled head.
   const sport=item.cut==='sport',width=female?.956:.853;

   // Fit only the arms to the ears. Preserve the lens and bridge aspect.
   const scale=width;
   mesh.scale.setScalar(scale);
   mesh.position.set(0,(female?1.550:1.659)-scale*(sport?.103:.104),
    (female?.112:.0865)-scale*(sport?.118:.119))
   // The wrap and the wire bridge share the same lens role. Protect
   // their reflection from the fabric relief used on the rest of the item.
   if(!far){
    const m=mesh.material,base=m.onBeforeCompile,key=m.customProgramCacheKey();
    m.customProgramCacheKey=()=>key+'/clearGlass';
    m.onBeforeCompile=function(shader,r){
     base.call(this,shader,r);
     shader.fragmentShader=shader.fragmentShader.replace('normal=normalize(normal+vec3(g34*.28,0.));',
      'if(mask34<3.5)normal=normalize(normal+vec3(g34*.28,0.));')
    }
   }
  }
  return mesh
 }
 // Seat one rigid pin cluster against the actual fringe in head bind space.
 // The built-in curls remain the front layer under the half-up bow.
 function seatPins158(shell){
  const p=shell?.geometry?.attributes?.position;
  if(!p)return;
  const v=new T.Vector3(female?-.086:-.073,female?1.609:1.709,female?.076:.046);
  hat.updateMatrix();
  const local=hat.userData.pinLocal158??=v.clone().applyMatrix4(hat.matrix.clone().invert());
  const c=Math.cos(.51),s=Math.sin(.51),samples=new Float32Array(6).fill(-.05);
  for(let i=0;i<p.count;i++){
   const y=p.getY(i)-v.y;
   if(y<-.025||y>.036)continue;
   const x=p.getX(i)-v.x,z=p.getZ(i)-v.z,u=x*c+z*s,d=z*c-x*s;
   if(Math.abs(u)>.034||d<-.05||d>.082)continue;
   for(let j=0;j<6;j++){
    const a=u-.014*(j%3-1),b=y-(j<3?-.010:.017);
    if(a*a+b*b<.000324)samples[j]=Math.max(samples[j],d-36*(a*a+b*b))
   }
  }
  const [l,m,r,L,M,R]=samples;
  const lower=(l+2*m+r)/4,upper=(L+2*M+R)/4;
  const limit=(x,a,b)=>Math.max(a,Math.min(b,x));
  // Tuck the pins into loose curls. The distant wave shell uses
  // wider polygons between fewer samples, so ease the tips forward.
  const ease=!female&&hair===4?-.003:!female&&hair===5?-.0005:female&&far&&hair===10?.009:.0045;
  const depth=limit(.62*lower+.38*upper+ease,female?-.015:-.026,female?.057:.025);
  const pitch=limit((upper-lower+.003)/.027,-.46,.64);
  const yaw=limit((r+R-l-L)/.056,-.45,.52);
  hat.rotation.set(Math.atan(pitch),-.51-Math.atan(yaw),0,'YXZ');
  v.x-=depth*s;v.z+=depth*c;
  hat.position.copy(v).sub(local.clone().multiplyScalar(hat.scale.x).applyQuaternion(hat.quaternion))
 }
 function syncStraps42(){
  const needs=!!(clips.Left.children.length||clips.Right.children.length);
  const k=back?id(back)+'/'+id(keychain):needs?'straps':'';
  if(k!==loadId){
   const next=k?(far?fixedPack:makePack)(actor,back,keychain,clips):null;
   load?.dispose();load=next;loadId=k;
   sockets.pack=load?.sockets||null
  }
 }
 async function setLook({items=[],hair:cut=0,wear,profile,signal,outfitHat}={}){
  hair=Number.isInteger(cut)&&cut>0&&cut<=14?cut:0;
  const look={},blocked=[];
  const suit=items.find(row=>row?.sku==='spacewalk'||row?.sku==='galaxyfit');
  if(suit){
   const {headpiece}=await import('./featured.js');signal?.throwIfAborted?.();
   if(suit.sku==='spacewalk'){
    hat=headpiece(suit,female,far);anchor.add(hat);
    return blocked
   }
   look.hat={...suit,create:()=>headpiece(suit,female,far)}
  }
  for(const row of items){
   const status=gearStatus(row,body,hair);
   if(!status.fits){blocked.push(status);continue}
   const item=gearStock(row);
   if(item&&!(suit&&item.slot==='hat'))look[item.slot]={...item,color:row.color||item.color}
  }
  look.hat??=citySetHat158(items);
  const fullSet=items.some(i=>i?.slot==='set'&&!twoSlotCity(i.sku));
  if(!look.glasses&&(!fullSet||suit?.sku==='galaxyfit')&&!items.some(i=>i?.slot==='glasses')){
   look.glasses=savedFrames(profile,wear?.glasses);
   const optical=wear?.glasses||profile?.glasses;
   const sku=lens158(optical,wear?.glasses);
   if(!look.glasses&&sku){
    const {read158,mountFrames158}=await readArt158(signal);
    const row=await read158('glasses',optical,sku,profile,far,signal);
    look.glasses={...row,basic:optical,mountFrames:mountFrames158}
   }
   if(!look.glasses&&wear?.glasses){
    const {ownedFrames}=await import('./owned-optics.js').catch(error=>{
     signal?.throwIfAborted();
     return import('./owned-optics.js?retry='+Date.now())
    });
    signal?.throwIfAborted();
    look.glasses=ownedFrames(profile,wear.glasses)
   }
  }
  const covered=!!suit||!!look.hat||fullSet||items.some(i=>i?.slot==='hat'||i?.slot==='head');
  const selectedHead=wear?.hat||wear?.head;
  const haloOnly=!covered&&(!selectedHead&&profile?.hat==='halo'||selectedHead==='Halo of First Light'||selectedHead==='Aurora Halo'||selectedHead==='Orbiting Saturn Halo');
  const saved=()=>import('./headwear.js').catch(error=>{
   signal?.throwIfAborted();
   return import('./headwear.js?retry='+Date.now())
  });
  if(!covered&&!haloOnly){
   if(outfitHat)look.hat=outfitHat;
   else if(wear?.hat==='Tidal Sovereign Crown')look.hat={sku:'tidal-crown',slot:'hat'};
   else if(selectedHead||profile?.hat&&profile.hat!=='none'){
    const {savedHat}=await saved();
    signal?.throwIfAborted();
    look.hat=await savedHat(T,female,far,profile,selectedHead,signal)
   }
  }
  if(haloOnly){
   const {savedHat}=await saved();
   look.halo=await savedHat(T,female,far,profile,selectedHead,signal)
  }
  signal?.throwIfAborted();
  if(!look.back&&!fullSet){
   look.back=await legacyPack158({...actor,profile,signal},wear?.back)||savedPack131(profile,wear);
   signal?.throwIfAborted()
  }
  back=look.back;keychain=look.keychain;
  if(keychain&&!back)blocked.push({...gearStatus(keychain,body,hair),fits:false,reason:'Equip a backpack first'});
  if(id(look.hat)!==priorHead){
   if(hat)release(hat);
   if(look.hat?.create){
    hat=look.hat.create();anchor.add(hat)
   }else hat=look.hat?headItem(look.hat):null;
   refitCrown=fitCrown(T,man,female,hat,style);
   priorHead=id(look.hat)
  }
  if(halo)release(halo);
  halo=look.halo?.create(hat);
  if(halo)anchor.add(halo);
  if(id(look.glasses)!==priorGlasses){
   if(glasses)release(glasses);
   glasses=look.glasses?headItem(look.glasses):null;priorGlasses=id(look.glasses);
   fitTemples=glasses?seatTemples129(T,glasses,look.glasses,man,female):null
  }
  const cover=hat?.userData.ornament111?null:hat;
  if(hair>=2){
   const name=(female?{2:'ponytail',3:'pigtails',4:'bubbles',5:'butterfly',6:'bob',7:'shag',8:'bow',9:'bun',10:'glossy',11:'boho',12:'locs',13:'afro',14:'pixie'}:[null,null,'mullet','taper','curly','fringe','curtains','quiff','slick','surfer','ripple','braids','twists','locks','round'])[hair];
   const path='./'+name+'.js';
   const module=await import(path).catch(err=>{
    signal?.throwIfAborted();
    return import(path+'?retry='+Date.now())
   });
   signal?.throwIfAborted();
   const cut=module[name];
   flow?.dispose();
   flow=cut(T,anchor,group,far,{hat:cover,glasses,back:back||wear?.back,profile,man});
   if(!female||hat?.userData.crown108||hat?.userData.openBand159){
    const mats=flow.mesh.material;
    for(const m of Array.isArray(mats)?mats:[mats])style.patch(m)
   }
  }else if(!female&&hair===1){
   flow?.dispose();flow=createFlow(T,anchor,new T.Matrix4(),group,far,man.children.some(o=>o.userData.hoodDown));
   style.patch(flow.mesh.material)
  }else if(flow){flow.dispose();flow=null}
  // Only a floating halo sits above loose hair. Never use a hairstyle
  // to enlarge or lift a fitted hat or change the wearer's crown.
  if(halo&&!hat&&flow?.mesh?.geometry){
   // Morph bounds include the sum of every independent sway target.
   // Measure the actual crown once in head space, not the animation envelope.
   const p=flow.mesh.geometry.attributes.position;
   let crown=-Infinity;
   for(let i=0;i<p.count;i++)crown=Math.max(crown,p.getY(i));
   const bottom=halo.geometry.boundingBox.min.y*halo.scale.y;
   halo.position.y=Math.max(halo.position.y,crown+.021-bottom)
  }
  if(!female||hair<2||hair===8)style.set({hair:hair===1?1:0,hat:hat?.userData.openBand159||cover,glasses,back});
  else if(hat?.userData.crown108||hat?.userData.openBand159)style.set({hair:0,hat:hat?.userData.openBand159||hat,coils159:hair===13,hairOnly:true});
  if(hat?.name==='Perfect Game Hairpins')seatPins158(female&&hair===8?man:flow?.mesh||man);
  let forge;
  if(['watch','bracelet','earrings'].some(slot=>ownedSetting(slot,profile,wear,items))){
   forge=await import('./owned-bands.js').catch(()=>{
    signal?.throwIfAborted();
    return import('./owned-bands.js?retry='+Date.now())
   });
   signal?.throwIfAborted()
  }
  if(forge){
   const rows=['earrings','watch','bracelet'].map(slot=>ownedSetting(slot,profile,wear,items)).filter(row=>row?.legacy158);
   if(rows.length){
    const {read158,mountJewel158}=await readArt158(signal);
    const art=new Map(await Promise.all(rows.map(async row=>[row.sku,await read158(row.slot,wear[row.slot],row.sku,profile,far,signal)])));
    signal?.throwIfAborted();
    const native=forge.fittedJewel;
    forge={fittedJewel:(T,row,f,far)=>art.has(row.sku)?mountJewel158(T,art.get(row.sku),f,far):native(T,row,f,far)}
   }
  }
  // The earring tuck wraps the sleeve shader, so unwind it first.
  earrings?.dispose();wrist?.dispose();neck?.dispose();
  neck=neckwear(T,man,female,profile,wear,items);
  if(neck?.ready){await neck.ready;signal?.throwIfAborted()}
  wrist=wristwear(T,man,bones,female,profile,wear,items,forge,far);
  earrings=createEarrings(T,man,anchor,female,profile,wear,items,forge,far);
  syncStraps42();
  return blocked
 }
 function update(step){
  head.updateWorldMatrix(true,false);
  local.copy(group.matrixWorld).invert().multiply(head.matrixWorld);
  rigidSocket(placement.copy(local),group.userData.headFit||1).multiply(inverseBind);
  anchor.matrix.copy(local).invert().multiply(placement);
  anchor.matrixWorldNeedsUpdate=true;
  anchor.updateMatrixWorld(true);
  neck?.update(step);wrist?.update(step);earrings?.update(step);
  if(female&&hair===1&&!far)style.update(step);
  if(flow&&(!far||female&&hair>=2))flow.update({...step,hair});
  hat?.userData.glow?.(step);halo?.userData.glow?.(step);glasses?.userData.glow?.(step);
  const visible=!group.userData.diveKit;
  anchor.visible=clips.Left.visible=clips.Right.visible=visible;
  if(load)load.update({...step,pack:visible})
 }
 function dispose(){
  earrings?.dispose();wrist?.dispose();neck?.dispose();style.dispose();flow?.dispose();load?.dispose();release(anchor);
  for(const c of Object.values(clips))release(c)
 }
 return {get scalpHat(){return hat?.userData.ornament111?null:hat},tintCut(s){flow?.setColor?.(s.hairColor,s.skinColor);fitTemples?.();refitCrown?.()},sockets,setLook,update,dispose,pose:grip.pose,hand25:grip.hand25,strap42:s=>clips[s],syncStraps42}
}
