// No profile state is written here. Only the equipped catalogue rows are
// resolved. Runtime sockets stay attached even when the bag is swapped.
import {gearStock,gearStatus,twoSlotCity} from './fits.js';
import {loom,millinery,palette} from '../city-gear17.js';
import {hat36,eyewear36} from '../gear-coast36.js';
import {equipment,release,makePack} from './pack.js';
import {styleHair} from './hair.js';
import {createFlow} from './flow.js';
import {distantItem,distantLoom,fixedPack} from './distant.js';
import {grips} from './grips.js';
import {neckwear} from './neckwear.js';
import {wristwear} from './wristwear.js';
import {createEarrings} from './earrings.js';
import {savedFrames,fitFrames} from './optics.js';
import {sovereign} from './crown.js';

const id=p=>p?p.sku+'@'+p.color:'';
export function createGear(actor){
 const {THREE:T,bones,body,man,group,far}=actor;
 const female=body==='female',head=bones.Head,clips={},grip=grips(actor);
 const style=styleHair(T,man,head,group,female);
 const bindHead=new T.Matrix4().copy(group.matrixWorld).invert().multiply(head.matrixWorld);
 const anchor=new T.Group();anchor.name='Head mounts';anchor.matrixAutoUpdate=false;
 anchor.matrix.copy(bindHead).invert();head.add(anchor);
 for(const side of ['Left','Right']){
  const s=clips[side]=new T.Group();
  s.name=side+' lower strap';group.add(s)
 }
 const sockets={head:anchor,clips};
 let hair=0,neck,wrist,earrings,flow,load,loadId='',hat,glasses,back,keychain,priorHead='',priorGlasses='',halo;
 function headItem(item){
  if(item.sku==='tidal-crown'){
   const piece=sovereign(T,female,far);
   anchor.add(piece);return piece
  }
  if(item.basic){
   const piece=fitFrames(T,item,female,far);
   anchor.add(piece);return piece
  }
  const b=far?distantLoom():loom(),hat=item.slot==='hat',d=palette(item.sku,item.color);
  if(hat)hat36(b,item,d,millinery);
  else{
   eyewear36(b,item,d);
   // Ease the tips behind the ear. Only the temples extend this far back.
   b.shape(0,(x,y,z)=>{
    const hook=T.MathUtils.smoothstep(.044-z,0,.077);
    return [x-Math.sign(x)*hook*(female?.005:.0028),y+(female?0:.006*hook),z]
   })
  }
  const mesh=far?distantItem(b,item):equipment(T,b,item.name,null,item);anchor.add(mesh);
  if(hat&&item.cut==='beanie'){
   // Keep the sewn label clear of the brows and let the folded edge
   // follow the skull down to the nape. Pivot on the catalogue cuff.
   const short=item.edition35==='dock',band=short ? .151 : .14;
   mesh.userData.knit703=true;
   mesh.scale.set(female ? 1.01 : .851,short ? .83 : .717,female ? .997 : .868);
   mesh.rotation.x=female?-.172:-.151;
   const edge=new T.Vector3(0,band,-.006).multiply(mesh.scale).applyQuaternion(mesh.quaternion);
   mesh.position.set(0,female?1.571:1.667,female?-.014:-.018).sub(edge)
  }else if(hat){
   const y=(female?1.592:1.684)+(item.cut==='bucket'?.024:item.cut==='dad'?.006:0);
   mesh.scale.set(female?1.16:1.025,1.14,female?1.215:1.031);
   mesh.position.set(0,y-1.14*.15,female?-.01:-.015)
  }else{
   // The shop frames share lens centres at ±42 mm. Pivot on the
   // bridge and match the temple bends to each unscaled head.
   const sport=item.cut==='sport',width=female?.956:.853;
   const rise=female?.913:.858,depth=female?.874:.847;
   mesh.scale.set(width,rise,depth);
   mesh.position.set(0,(female?1.550:1.659)-rise*(sport?.103:.104),
    (female?.112:.0865)-depth*(sport?.118:.119))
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
 function syncStraps42(){
  const needs=!!(clips.Left.children.length||clips.Right.children.length);
  const k=back?id(back)+'/'+id(keychain):needs?'straps':'';
  if(k!==loadId){
   const next=k?(far?fixedPack:makePack)(actor,back,keychain,clips):null;
   load?.dispose();load=next;loadId=k;
   sockets.pack=load?.sockets||null
  }
 }
 async function setLook({items=[],hair:cut=0,wear,profile,signal}={}){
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
  const fullSet=items.some(i=>i?.slot==='set'&&!twoSlotCity(i.sku));
  if(!look.glasses&&(!fullSet||suit?.sku==='galaxyfit')&&!items.some(i=>i?.slot==='glasses'))look.glasses=savedFrames(profile,wear?.glasses);
  const covered=!!suit||!!look.hat||fullSet||items.some(i=>i?.slot==='hat'||i?.slot==='head');
  const haloOnly=!covered&&!wear?.hat&&wear?.head==='Halo of First Light';
  const saved=()=>import('./headwear.js').catch(error=>{
   signal?.throwIfAborted();
   return import('./headwear.js?retry='+Date.now())
  });
  if(!covered&&!haloOnly){
   if(wear?.hat==='Tidal Sovereign Crown')look.hat={sku:'tidal-crown',slot:'hat'};
   else if(wear?.hat||profile?.hat&&profile.hat!=='none'){
    const {savedHat}=await saved();
    signal?.throwIfAborted();
    look.hat=await savedHat(T,female,far,profile,wear?.hat,signal)
   }
  }
  if(haloOnly){
   const {savedHat}=await saved();
   look.halo=await savedHat(T,female,far,profile,wear.head,signal)
  }
  signal?.throwIfAborted();
  back=look.back;keychain=look.keychain;
  if(keychain&&!back)blocked.push({...gearStatus(keychain,body,hair),fits:false,reason:'Equip a backpack first'});
  if(id(look.hat)!==priorHead){
   if(hat)release(hat);
   if(look.hat?.create){
    hat=look.hat.create();anchor.add(hat)
   }else hat=look.hat?headItem(look.hat):null;
   priorHead=id(look.hat)
  }
  if(halo)release(halo);
  halo=look.halo?.create(hat);
  if(halo)anchor.add(halo);
  if(id(look.glasses)!==priorGlasses){
   if(glasses)release(glasses);
   glasses=look.glasses?headItem(look.glasses):null;priorGlasses=id(look.glasses)
  }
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
   flow=cut(T,anchor,group,far,{hat,glasses,back:back||wear?.back,profile,man});
   if(!female)style.patch(flow.mesh.material)
  }else if(!female&&hair===1){
   flow?.dispose();flow=createFlow(T,head,bindHead,group,far,man.children.some(o=>o.userData.hoodDown));
   style.patch(flow.mesh.material)
  }else if(flow){flow.dispose();flow=null}
  if(!female||hair<2||hair===8)style.set({hair:hair===1?1:0,hat,glasses,back});
  neck?.dispose();neck=neckwear(T,man,female,profile,wear,items);
  wrist?.dispose();wrist=wristwear(T,man,bones,female,profile,wear,items);
  earrings?.dispose();
  earrings=createEarrings(T,man,anchor,female,profile,wear,items);
  syncStraps42();
  return blocked
 }
 function update(step){
  neck?.update();wrist?.update();earrings?.update();
  if(female&&hair===1&&!far)style.update(step);
  if(flow&&(!far||female&&hair>=2))flow.update({...step,hair});
  hat?.userData.glow?.(step);halo?.userData.glow?.(step);
  const visible=!group.userData.diveKit;
  anchor.visible=clips.Left.visible=clips.Right.visible=visible;
  if(load)load.update({...step,pack:visible})
 }
 function dispose(){
  neck?.dispose();wrist?.dispose();earrings?.dispose();style.dispose();flow?.dispose();load?.dispose();release(anchor);
  for(const c of Object.values(clips))release(c)
 }
 return {get scalpHat(){return hat},tintCut:s=>flow?.setColor?.(s.hairColor,s.skinColor),sockets,setLook,update,dispose,pose:grip.pose,hand25:grip.hand25,strap42:s=>clips[s],syncStraps42}
}
