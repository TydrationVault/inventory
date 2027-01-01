import {styleVisitor} from './visitor-closet24.js';
import {camp41} from './dog-camp41.js';
import {travel37} from './retail-pets19.js';
import {finish34} from './pbr34.js';
import {swap34} from './models34.js';
import {model33} from './paws-design33.js';
import {toyKind33} from './paws-stock33.js';
import {bindHead24} from './nameplates24.js';
import {rideDog22,remoteDog22,peerTarget22} from './pet-follow22.js';
import {target22,guide22} from './fetch-flight22.js';
import {throw19,chase19,tug20,pull20} from './retrieve19.js';
import {sandRise} from './coast-tide.js';
import {spaShot19} from './dog-spa19.js';
import {dogKit17,soloToy20,bags42} from './dog-kit17.js';
import {aboveStreet21} from './street-surf21.js';
import {trainer149 as petArc} from './layout.js?v=0728212e06';
import * as T from './three.js?v=18a1fb25';
import {person,dispose} from './person.js?v=18cdd21ccb';
import {petArt} from './pet-art.js?v=18cdd21ccb';
import {batch} from './tackle.js?v=2612271115';

export const breeds={german_shepherd:'shepherd',golden_retriever:'golden',labrador:'labrador',french_bulldog:'frenchie',rottweiler:'rottweiler'};
export const collars=['#F05948','#F5AC35','#18B7A0','#3092E0','#B675D5','#F485A5','#344053','#F3E8D6'];
export function lesson({scene,m,signal,audio,refresh}){
 const booth=new T.Group(),shep=petArt('shepherd',{signal}),hand=new T.Vector3();
 const [tx,tz]=petArc.at(-.46,-.21);
 booth.position.set(tx,.026,tz);scene.add(booth);booth.add(shep.group);
 shep.collar('Biscuit','#1c9185');shep.group.position.set(.91,0,.50);shep.group.rotation.y=Math.atan2(-shep.group.position.x,-shep.group.position.z);
 const rug=new T.Group(),mat=batch();booth.add(rug);rug.position.set(.46,-.026,.21);
 mat.box(0,.013,0,2.35,.024,1.63,0x084d5a);mat.box(0,.025,0,2.26,.004,1.54,0x168a8a);
 for(let i=0;i<4;i++)for(const q of [-1,1])mat.box(q*(.973+.038*i),.028,0,.024,.001,1.54,i%2?0xf4d69f:0xe8fff7);
 for(const q of [-1,1])mat.box(0,.028,.73*q,2.21,.001,.018,0xf4d69f);
 mat.mesh(rug);
 const sun=0xffba47;
 const treat=new T.Group(),u=batch();scene.add(treat);treat.visible=false;
 u.box(0,0,0,.18,.046,.046,0xf5d192);
 for(const x of [-.09,.09])for(const y of [-.026,.026])u.box(x,y,0,.05,.048,.05,0xffe2a8);
 u.mesh(treat);
 let trainer,stopped=false,clock=0,last=-60;
 bindHead24(scene,'rosie',out=>trainer?.crown(out));
 person(styleVisitor({body:'fem',skin:'#c7865e',hair:'ponytail',hat:'cap',hatColor:'#0d5863',hairColor:'#54332a',top:'tee',topColor:'#0e8278',bottom:'jeans',bottomColor:'#293349',shoes:'sneakers'},18,'trainer'),signal).then(p=>{
  if(stopped||signal.aborted){dispose(p.group);return}
  trainer=p;const bag=batch();bag.box(.18,.95,.105,.175,.16,.125,0x573d2f);bag.box(.18,.995,.174,.18,.045,.018,sun);
  bag.mesh(p.group);p.group.rotation.y=shep.group.rotation.y+Math.PI;booth.add(p.group);refresh()
 }).catch(e=>{if(!signal.aborted)console.warn('Trainer',e.message)});
 return {
  tick(time,dt,quiet,demo){
   const r=Math.hypot(m.x-tx,m.z-tz);
   if(r>30||!trainer){treat.visible=false;return}
   const old=clock;clock=(clock+dt)%12;
   if(petArc.near(m,1.06,1.52)&&!quiet&&time-last>35&&(old>clock||old===0)&&audio.trainer?.())last=time;
   // Run each free demonstration on its own cue, independent of the idle loop.
   const phase=demo?Math.max(0,(performance.now()-demo.started)/1000):0;
   if(demo){
    const sit=demo.action==='sit',reward=demo.action==='reward';
    trainer.act('train',reward?5+phase:sit?Math.min(2.2,phase):.12);
    trainer.update(dt,0,0);
    shep.update(dt,reward?(phase>1?'eat':'sit'):sit?(phase>.45?'sit':'idle'):'happy',0,undefined,reward?.24:.48);
    treat.visible=reward&&phase<1.65;
    if(treat.visible)treat.position.copy(trainer.grip(hand));
    return
   }
   trainer.act('train',clock);trainer.update(dt,0,0);
   shep.update(dt,clock<.72?'idle':clock<2.95?'sit':clock<4.23?'spin':clock<5.9?'happy':clock<7.45?'eat':clock<9.2?'sit':'idle',0,undefined,clock>=5&&clock<8.7?.23:.48);
   treat.visible=clock>=4.92&&clock<6.35;
   if(treat.visible)treat.position.copy(trainer.grip(hand))
  },
  dispose(){stopped=true;shep.dispose();dispose(booth);dispose(treat)}
 }
}

// World-space rendering, per-place metre coordinates on the wire. Appearance
// comes only from a checked account record, never from movement packets.
function feedingBowl(scene,item){
 const bowl=new T.Group(),food=new T.Group(),rim=batch(),bites=batch();
 scene.add(bowl);bowl.add(food);bowl.visible=false;bowl.name='Pet dinner';
 if(item?.trail37){
  const dish=travel37(item);
  dish.scale.setScalar(1.37);bowl.add(dish)
 }else{
 if(item)model33(rim,item);
 else{
 rim.tube(0,0,0,0,.036,0,.20,.20,0x113b51,24);
 rim.tube(0,.031,0,0,.139,0,.199,.163,0x26b9ad,24);
 rim.tube(0,.108,0,0,.130,0,.175,.171,0xffc647,24);
 rim.tube(0,.135,0,0,.148,0,.17,.17,0xfff3c8,24);
 rim.tube(0,.148,0,0,.149,0,.148,.148,0x254a58,24);
 }
 const shape=rim.mesh(bowl);if(item){finish34(shape.material,item,'hardware',shape);swap34(shape,item)}
 }
 for(let i=0;i<29;i++){
  const t=i*2.399963,r=.124*Math.sqrt(i/29),h=.067-.056*r/.124;
  bites.box(Math.sin(t)*r,h,Math.cos(t)*r,.035,.034,.03,[0xffb145,0xba6330,0xe08738,0xf8d281][i%4])
 }
 bites.mesh(food);food.position.y=item?.trail37?.105:.15;
 if(item?.trail37)food.children[0].scale.setScalar(.79);
 return {bowl,food}
}
const unit=n=>Math.min(1,Math.max(0,n)),ease=n=>unit(n)**2*(3-2*unit(n));
const yaw=r=>Math.atan2(Math.sin(r),Math.cos(r));
const tau=Math.PI*2;
// car21 is a persistent local traffic service, even on foot. Peers do
// not have this service. Only a real contact, ride or exit occupies the hand.
const onCar20=a=>!!(a?.car21?.carrier||a?.car21?.onTop||a?.car21?.exiting);
function busyHands20(a){
 const pose=a?.model?.group?.userData;
 return a?.kind||a?.ride518||a?.touring||onCar20(a)||a?.air?.flying||pose?.detector22||pose?.scan173||pose?.cycle682||pose?.tidalDoll||pose?.rushPose6816||pose?.sail25||pose?.tasting||pose?.cup149||pose?.missionPose
}
// A dog needs clearance for the snout and haunches even when it turns.
// Project the desired heel point as well as each actual step. Use the same
// walkable surface as the follower and search around blocked shop corners.
export function separate117(q,owner,radius,near,footing,face){
 const y=owner.y||0;
 function clear(x,z){
  for(const p of near){
   if(Math.abs((p.y||0)-y)>.79)continue;
   const dx=x-p.x,dz=z-p.z;
   if(dx*dx+dz*dz<radius*radius-.00001)return false
  }
  return true
 }
 const ox=q.x,oz=q.z;
 if(clear(ox,oz)&&footing(ox,oz,y))return true;
 let x=ox,z=oz;
 for(let n=0;n<3;n++){
  for(const p of near){
   if(Math.abs((p.y||0)-y)>.79)continue;
   const dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);
   if(d<radius){
    x=p.x+(radius+.035)*(d>.001?dx/d:-Math.cos(face));
    z=p.z+(radius+.035)*(d>.001?dz/d:-Math.sin(face))
   }
  }
  if(clear(x,z)&&footing(x,z,y)){q.x=x;q.z=z;return true}
 }
 let best=Infinity;
 const bearing=Math.atan2(oz-owner.z,ox-owner.x);
 for(const span of [radius+.05,radius+.38,radius+.83,2.15]){
  for(let j=0;j<20;j++){
   const a=bearing+j*Math.PI/10,x=owner.x+Math.cos(a)*span,z=owner.z+Math.sin(a)*span;
   const cost=(x-ox)**2+(z-oz)**2;
   if(cost>=best||!clear(x,z)||!footing(x,z,y))continue;
   let legal=true;
   for(let t=.2;t<1;t+=.2)if(!footing(owner.x+(x-owner.x)*t,owner.z+(z-owner.z)*t,y)){legal=false;break}
   if(legal){q.x=x;q.z=z;best=cost}
  }
  if(best<.4)break
 }
 return best<Infinity
}
export function companions({scene,audio,signal,me,m,others,valid,surface,street,player,cam},town){
 const dryPassage=(x,z)=>town.surf?.sea?.passage(x,z)?[0,'sand']:street.valid(x,z)?.[1]==='sand'?[0,'sand']:null;
 const solo=new Map(),pets=new Map(),dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 let last=-1,prior='',until=0,cmd='',seconds=0,anchor;
 function remove(id){const p=pets.get(id);if(p){if(visit24?.p===p)visit24=null;if(p.heart){p.heart.removeFromParent();p.heart.material.dispose()}p.spa19?.dispose();p.kit.dispose();p.rig.dispose();if(p.bowl)dispose(p.bowl);pets.delete(id)}}
 let gearPoll=-1;
 const camp=camp41({scene,m,player,valid,signal},town,()=>{
  const p=pets.get(me);
  return busy22()||busyHands20(player)||town.petLesson||town.surf?.patrol?.riding||p?.fetch17||p?.tug20||p?.spa19||aiming22
 });
 function gear20(id){
  pets.get(id)?.kit.invalidate();gearPoll=-1;
  bags42((id===me?player:others.get(id))?.model,window.bwStreet17?.gear?.(id)||[]);
  if(id===me)camp.verify()
 }
 // World ticks are throttled while menus are open. Resolve a confirmed
 // hand change before the user throws, without waiting on the renderer.
 function syncToy40(item){
  const kit=pets.get(me)?.kit;
  if(!kit)return false;
  kit.sync(seconds);
  const hand=kit.gear.toy;
  return !!hand&&hand.sku===item.sku&&hand.color===item.color
 }
 function clearSolo(id){solo.get(id)?.dispose();solo.delete(id)}
 function syncSolo(id){
  const rows=window.bwStreet17?.gear?.(id)||[];
  bags42((id===me?player:others.get(id))?.model,rows);
  if(pets.has(id))return;
  const item=rows.find(g=>g.slot==='toy'),old=solo.get(id);
  if(old?.sku===item?.sku&&old?.color===item?.color)return;
  clearSolo(id);
  if(item)solo.set(id,soloToy20(scene,item))
 }
 function resend22(){last=-1;prior='';const p=pets.get(me);if(p)p.stowed22=undefined}
 function set(id,d){
  id=String(id);
  if(!Object.hasOwn(breeds,d?.k)){remove(id);return}
  let p=pets.get(id);
  if(!p||p.key!==d.k||p.id!==d.id){
   remove(id);
   // One verified dog per player. The room already enforces its player
   // capacity, so a second, lower cap would drop the last player to join.
   clearSolo(id);
   const rig=petArt(breeds[d.k],{signal});
   scene.add(rig.group);rig.group.visible=false;
   pets.set(id,p={rig,key:d.k,id:d.id,g:rig.group,trail:[]});p.kit=dogKit17(scene,p,id);
   if(id===me){cmd='';resend22()}
  }
  p.displayName=d.n;
  p.baseCollar=collars[d.c]||null;p.kit.invalidate();p.rig.collar(d.n||'',p.baseCollar)
 }
 function recv(id,d,a,ball,stowed22,fetch22){
  const p=pets.get(String(id));if(!p||String(id)===me)return;
  if(stowed22!==undefined)p.stowed22=stowed22===true;
  if(p.stowed22||!Array.isArray(d)||d.length!==5||!d.every(Number.isFinite))return;
  const pos=town.world({x:d[0],y:d[1],z:d[2]});
  const bed=town.room?.bed;
  // The room service already supports stationary pets. A settled dog at
  // this exact raised cushion lies down, including on a visitor's first frame.
  const sleeping=bed&&!town.room.preview&&d[4]===0&&dist(pos,bed)<.025&&Math.abs(pos.y-bed.y-bed.height)<.025;
  const f=(town.room?.preview?street.valid:valid)(pos.x,pos.z,pos.y);
  if(!sleeping&&(!f||town.room&&!town.room.preview&&Math.abs(f[0]-pos.y)>.25))return;
  if(p.bedded&&!sleeping)p.g.visible=false;
  p.bedded=sleeping;
  if(sleeping&&pets.get(me)?.rest&&String(id)<me)action('');
  // The room protocol accepts Sit, Wag and Eat. Whole turns preserve
  // direction for older viewers. New clients recognize the variants.
  p.tug20=null;
  if(d[4]===0&&!sleeping){
   const turns=Math.round((d[3]-yaw(d[3]))/tau);
   if(turns===8&&a==='wag'){p.tug20={bite:1,pull:0};a=null}
   if(turns>=9&&turns<=11&&a==='sit')a='paw';
   if(turns>=11&&turns<=13&&a==='wag')a='spin';
   if(turns>=13&&turns<=15&&a==='sit')a='lie'
  }
  p.aim=remoteDog22(p.aim,{...pos,r:yaw(d[3]),g:d[4]},seconds);
  if(ball!==undefined){
   const loc=Array.isArray(ball)&&ball.length===3&&ball.every(Number.isFinite)?town.world({x:ball[0],y:ball[1],z:ball[2]}):null;
   if(loc&&!(p.ball17?.until>seconds)&&fetch22==null)others.get(id)?.model?.startThrow70?.();
   p.ball17=loc?{point:[loc.x,loc.y,loc.z],until:seconds+.8}:null;
   p.praise22=Number.isFinite(fetch22)?{age:fetch22,t:seconds}:null
  }
  if(a!==undefined){
   if(p.a!==a||p.end<=seconds)p.cueAt=seconds;
   p.a=a;p.end=p.cueAt+(a==='sit'||a==='lie'?120:a==='eat'?4.4:a==='paw'?4:2)
  }
 }
 function action(a,duration=2){
  const p=pets.get(me);
  if(p?.rest){
   if(p.rest.onBed)p.g.visible=false;
   p.rest=null;p.trail.length=0
  }
  dot42=null;
  if(p){p.cueAt=seconds;p.fetch17=p.stay17=p.tug20=null}
  cmd=a;until=seconds+duration;anchor={...m};prior=''
 }
 // A destination can be close in plan view but behind the staircase
 // railing or on another floor. Check the whole route against the home's
 // walkable floor and follow the owner's recent path around tight corners.
 function path(a,b){
  const n=Math.ceil(dist(a,b)/.115);
  let y=surface(a.x,a.z,a.y)?.[0];if(y==null)return false;
  for(let i=1;i<=n;i++){
   const f=valid(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n,y);
   if(!f||Math.abs(f[0]-y)>.16)return false;
   y=f[0]
  }
  return b.y==null||Math.abs(b.y-y)<.23
 }
 // Compute once per command, never per frame. All edges are tested against
 // the real walking surface, including the narrow cottage stair landings.
 function busy22(){return !!(town.petStow22?.()||town.petHold22?.()||town.offPets)}
 // The owner's dot supplies a short-lived target only. Use normal dog
 // position packets so chasing never generates extra messages or rewards.
 let dot42=null;
 const leashRange42={flat:1.46,braid:1.56,bungee:1.12,waist:1.4,traffic:.8,retract:2.62};
 function laser42(point){
  const p=pets.get(me);
  dot42=null;
  if(!point||![point.x,point.y,point.z].every(Number.isFinite)||!p?.g.visible||
    player.model?.group?.userData?.tech42?.kind!=='laser-pointer'||busy22()||camp.placing||
    p.fetch17||p.tug20||p.spa19||p.rest||p.stay17||p.boarded||p.bedded||p.wasBike22||
    town.entering||town.room?.preview||town.petLesson||aiming22||cmd&&seconds<until)return false;
  const ground=town.surf?.sea?.lower?dryPassage:valid;
  const f=ground(point.x,point.z,m.y);
  if(!f||f[2]||Math.abs(point.y-f[0])>.38||dist(point,m)>12)return false;
  dot42={x:point.x,z:point.z,expires:seconds+.22,room:town.room,pet:p};
  return true
 }
 function followDot42(p,o,q,dt,ground){
  const lead=p.kit.gear.leash;
  const limit=lead?leashRange42[lead.trail37]||1.4:5.6;
  const d=dist(dot42,o),amount=Math.min(limit,Math.max(.33,d-.47*p.rig.size))/Math.max(.001,d);
  const dx=o.x+amount*(dot42.x-o.x)-q.x,dz=o.z+amount*(dot42.z-o.z)-q.z;
  const gap=Math.hypot(dx,dz),travel=Math.min(5.75*Math.min(.09,dt),gap*(-Math.expm1(-dt*8.5)));
  const r=gap>.07?Math.atan2(dx,dz):Math.atan2(dot42.x-q.x,dot42.z-q.z);
  let walked=0;
  // Never use the ordinary long-distance heel snap for a moving dot.
  // Sweep even a slow frame in short steps and stop at a wall or drop.
  while(walked< travel-.0001&&gap>.034){
   const step=Math.min(.09,travel-walked);
   const x=q.x+step*dx/gap,z=q.z+step*dz/gap,f=ground(x,z,q.y);
   if(!f||f[2]||Math.abs(f[0]-q.y)>.17)break;
   q.set(x,f[0],z);walked+=step
  }
  return {speed:walked/Math.max(dt,.001),r}
 }
 // Tie a return to the specific shop copy in hand at the start of play.
 // A dog, account or toy change must never stow a replacement.
 const sameToy690=(a,b)=>!!a&&!!b&&a.sku===b.sku&&(a.original44||a.color)===(b.original44||b.color);
 async function finishToy690(p,toy){
  if(!toy||toyKind33(toy.sku)==='tennis'||p.stowing690||signal.aborted||pets.get(me)!==p)return;
  const shop=window.bwStreet17,held=shop?.gear(me)?.find(r=>r.slot==='toy');
  if(!sameToy690(held,toy))return;
  p.stowing690=held;
  try{
   await shop.equip24(held,false);
  }catch{
   if(!signal.aborted&&window.bwStreet17===shop){
    shop.recheck?.();
    if(typeof BWK!=='undefined')BWK.api.say('Couldn’t confirm toy storage. Check Animal → Toys & fetch.',4000)
   }
  }finally{
   p.stowing690=null;
   if(!signal.aborted&&pets.get(me)===p)p.kit.invalidate()
  }
 }
 function canToss(){
  const p=pets.get(me);
  return !!(!player.model?.group?.userData?.tech42&&!camp.placing&&p?.kit.toy&&!p.stowing690&&p.g.visible&&!town.room?.preview&&!p.boarded&&!p.fetch17&&!p.spa19&&!p.rest&&!p.bedded&&
   !busy22()&&!town.petLesson&&!town.surf?.patrol?.riding&&!town.entering&&!busyHands20(player)&&!p.tug20&&
   player.model?.grip)
 }
 function cancelTug(){
  const p=pets.get(me);if(!p?.tug20)return false;
  p.tug20=null;prior='';return true
 }
 const isTug41=sku=>toyKind33(sku)==='rope';
 const prefersTug41=()=>{
  const sku=pets.get(me)?.kit.gear.toy?.sku;
  return isTug41(sku)&&sku!=='tosslight'
 };
 function canTug(){return canToss()&&isTug41(pets.get(me).kit.gear.toy?.sku)}
 function tug(){
  if(cancelTug())return true;
  if(!canTug())return false;
  const p=pets.get(me),ground=town.surf?.sea?.lower?dryPassage:valid;
  const plan=tug20(p,m,ground,town.room);if(!plan)return false;
  cancelAim22();action('');p.kerb=null;plan.toy690=p.kit.gear.toy;p.tug20=plan;return true
 }
 let aiming22;
 function cancelAim22(){
  if(!aiming22)return false;
  aiming22.guide.dispose();
  aiming22=null;return true
 }
 function beginAim22(){
  if(!canToss()||aiming22)return false;
  const p=pets.get(me),original=p.kit.gear.toy.sku,sku=toyKind33(original);
  if(sku!=='tennis'&&sku!=='chew'&&sku!=='rope')return false;
  aiming22={guide:guide22(scene),sku,original,room:town.room,started:seconds};
  updateAim22();
  return true
 }
 function updateAim22(){
  const a=aiming22;
  if(!a)return;
  if(!canToss()||pets.get(me).kit.gear.toy.sku!==a.original||a.room!==town.room){cancelAim22();return}
  // Charge with hold duration and fine-tune distance by looking up/down.
  // Replan only when the target actually moves.
  const u=ease((seconds-a.started)/1.18);
  const distance=Math.round(Math.max(1.36,Math.min(7.08,2.7+4.1*u-4.3*((a.pitch??.16)-.16)))*50)/50;
  const ground=town.surf?.sea?.lower?dryPassage:valid;
  if(!a.plan||a.distance!==distance||a.yaw!==m.yaw||a.x!==m.x||a.z!==m.z||a.y!==m.y){
   a.plan=target22(m,distance,ground,a.sku,town.room);
   Object.assign(a,{distance,x:m.x,y:m.y,z:m.z,yaw:m.yaw})
  }
  const from=player.model.toyGrip20?.(hand,a.sku)||player.model.grip(hand);
  a.guide.tick(a.plan,from,seconds)
 }
 function toss(){
  if(!canToss())return false;
  const p=pets.get(me);action('');p.kerb=null;
  const ground=town.surf?.sea?.lower?dryPassage:valid;
  p.fetch17=throw19(p,player,m,seconds,ground,town.room,aiming22?.plan);
  if(p.fetch17&&player.model?.startThrow70){
   player.model.startThrow70();p.fetch17.release=1.6;p.fetch17.island70=true
  }
  if(p.fetch17){p.fetch17.toy690=p.kit.gear.toy;audio?.preparePraise22?.(player.model?.voice153)}
  cancelAim22();
  return true
 }
 function try19(item){
  const pet=pets.get(me),key=pet?.key||'german_shepherd',rig=petArt(breeds[key],{signal});
  const group=new T.Group();group.add(rig.group);
  const rows=(window.bwStreet17?.gear?.(me)||[]).filter(g=>g.shop!=='city'&&g.slot!==item.slot&&g.slot!=='toy'&&!(item.slot==='apparel'&&g.slot==='harness'||item.slot==='harness'&&g.slot==='apparel'));
  const d={displayName:pet?.displayName,baseCollar:pet?.baseCollar,rig,g:rig.group,key,preview19:[...rows,item]};
  const kit=dogKit17(group,d,me);
  let time=.5,closed=false;
  const pose=item.slot==='bed'?'lie':'idle';
  function update(dt=.016){
   if(closed)return;
   time+=dt;rig.update(dt,pose);kit.tick(time,dt,null,pose,true,true)
  }
  update(.12);
  const ready=rig.ready.then(()=>{update(.15);return true});
  return {group,height:rig.height,update,ready,dispose(){if(!closed){closed=true;kit.dispose();rig.dispose();group.removeFromParent()}}}
 }
 function groom19(item){
  const p=pets.get(me);
  if(!p||!['bath','trim','sparkle','nails','softbrush','shorecomb','breezemist','glowmist'].includes(item?.sku)||town.offPets||town.room||town.entering||
    Math.abs(m.x+27.6)>5.3||m.z> -27.9||m.z< -45)return false;
  action('');p.spa19?.dispose();p.kit.invalidate();
  p.spa19=spaShot19(scene,p,item,seconds);p.spa19.at={x:m.x,z:m.z};return true
 }
 function spaView19(cam){return pets.get(me)?.spa19?.frame(cam)}
 function stay(){
  const p=pets.get(me);if(!p?.g.visible)return;
  const active=p.stay17;action('');
  if(!active)p.stay17={x:p.g.position.x,y:p.g.position.y,z:p.g.position.z,r:p.g.rotation.y}
 }
 function reward(){
  const p=pets.get(me);
  if(!p?.kit.gear.treat||!p.g.visible||p.rest||dist(m,p.g.position)>2.6)return false;
  action('');p.snackTime=-100;
  return treat153(me,p.id,me)
 }
 function toBed(start,end){
  const queue=[{x:start.x,y:start.y,z:start.z,i:0,j:0}],seen=new Set();
  for(let n=0;n<queue.length&&n<11000;n++){
   const u=queue[n];
   if((n===0||dist(u,end)<.55)&&path(u,end)){
    const route=[end];
    for(let v=u;v.parent;v=v.parent)if(!path(v.parent,route[0]))route.unshift(v);
    return route
   }
   for(const [di,dj] of [[0,1],[0,-1],[1,0],[-1,0],[1,1],[-1,1],[-1,-1],[1,-1]]){
    const i=u.i+di,j=u.j+dj,x=start.x+i*.20,z=start.z+j*.20;
    const y=valid(x,z,u.y)?.[0];if(y==null)continue;
    const k=(i*512+j)*256+Math.round(y*4);
    if(seen.has(k))continue;
    const v={x,y,z,i,j,parent:u};
    if(path(u,v)){seen.add(k);queue.push(v)}
   }
  }
 }
 function rest(){
  const p=pets.get(me),room=town.room,bed=room?.bed;
  if(!bed||room.preview||!p)return 'Call a dog inside first.';
  if(p.rest){action('');return ''}
  if([...pets.values()].some(q=>q.bedded))return 'Another dog is using the bed.';
  if(dist(m,bed)>14.7)return 'Move closer to the pet bed first.';
  const route=toBed(p.g.visible?p.g.position:m,bed.entry);
  if(!route)return 'Bring your dog closer to the bed first.';
  action('');p.rest={route,progress:0};
  return ''
 }
 function bedStep(p,bed,dt){
  const q=p.g.position,s=p.rest;
  if(!p.g.visible){q.set(m.x,m.y,m.z);p.g.visible=true}
  if(s.route.length){
   const goal=s.route[0],d=dist(q,goal),step=Math.min(d,dt*2.45);
   const r=Math.atan2(goal.x-q.x,goal.z-q.z);
   q.x+=step*Math.sin(r);q.z+=step*Math.cos(r);
   q.y=surface(q.x,q.z,q.y)[0];
   if(d<=step+.0001)s.route.shift();
   return {speed:2.45,r}
  }
  s.onBed=true;
  const t=s.progress=Math.min(1,s.progress+dt/.47);
  q.x=bed.entry.x+(bed.x-bed.entry.x)*t;q.z=bed.entry.z+(bed.z-bed.entry.z)*t;
  q.y=bed.y+bed.height*t+.17*Math.sin(Math.PI*t);
  return {speed:t<1?1.65:0,r:bed.yaw}
 }
 function atHome(p,q,o,goal,face){
  const trail=p.trail;
  if(!trail.length||dist(o,trail[0])>.15){
   trail.unshift({x:o.x,y:o.y,z:o.z,r:Math.PI-face});if(trail.length>42)trail.pop()
  }
  if(!path(o,goal)||dist(o,goal)<.39){
   for(const angle of [0,.72,-.72,1.57,-1.57,2.48,-2.48,Math.PI]){
    const a=face+angle,b={x:o.x-.84*Math.sin(a),z:o.z+.84*Math.cos(a),r:Math.PI-face};
    if(path(o,b)){goal=b;break}
   }
  }
  goal.y??=surface(goal.x,goal.z,o.y)?.[0];
  if(!p.g.visible||path(q,goal))return goal;
  for(const waypoint of trail)if(dist(q,waypoint)>.086&&path(q,waypoint))return waypoint;
  // A late remote sample, respawn or reconnect can skip the whole route.
  // Reappear only on a verified clear spot on the owner's current floor.
  if(dist(q,o)>2.75||Math.abs(q.y-o.y)>2.45){p.g.visible=false;return goal}
  return {x:q.x,z:q.z,r:goal.r}
 }
 // Owner gestures are applied to the avatar before its skeleton updates.
 // The bowl uses that same animated palm position in the current frame.
 function gesture(actor,t){
  if(actor.id===me&&camp.placing)return camp.gesture();
  if(visit24&&t-visit24.at>2.1)visit24=null;
  if(visit24?.actor===actor.id&&actor.speed<.28){
   const dog=visit24.p,q=dog.g.position,o=actor.position,age=t-visit24.at;
   if(dog.g.visible&&dist(q,o)<(visit24.feed?2.82:1.55)&&Math.abs(q.y-o.y)<.34){
    const g=actor.pivot;
    g.rotation.y+=yaw(Math.atan2(q.x-o.x,q.z-o.z)-g.rotation.y)*ease(age/.28)*(1-ease((age-1.5)/.6));
    if(!visit24.feed&&actor.model?.group.userData.avatar70)
     actor.model.group.userData.pet70={age,target:dog.rig.forehead(new T.Vector3())};
    return 5.15+age*1.95
   }
  }
  const p=pets.get(actor.id);
  if(!p?.g.visible||p.rest||p.bedded)return;
  const a=actor.id===me?cmd:p.a,age=t-p.cueAt;
  const praise=actor.id===me?p.fetch17?.praise22:p.praise22&&t-p.praise22.t<.75?p.praise22.age+t-p.praise22.t:null;
  if(praise!=null&&praise<=3.15){
   if(praise>=1.05&&actor.model?.group.userData.avatar70)
    actor.model.group.userData.pet70={age:praise-1.05,target:p.rig.forehead(new T.Vector3())};
   const pivot=actor.pivot,q=p.g.position,o=actor.position,blend=ease(praise/.28)*(1-ease((praise-2.68)/.47));
   pivot.rotation.y+=yaw(Math.atan2(q.x-o.x,q.z-o.z)-pivot.rotation.y)*blend;return
  }
  if(!a||actor.speed>.38||age<0||age>4.4||dist(p.g.position,actor.position)>2.5)return;
  if(a!=='eat'&&a!=='paw'&&a!=='spin'&&a!=='sit'&&a!=='lie')return;
  const g=actor.pivot,q=p.g.position,o=actor.position;
  const align=ease(age/.44)*(1-ease((age-3.1)/1.25));
  g.rotation.y+=yaw(Math.atan2(q.x-o.x,q.z-o.z)-g.rotation.y)*align;
  if(a==='paw'&&actor.model&&age<3.75){
   const point=p.rig.pad(hand);
   if(!point||dist(q,o)>1.47||Math.abs(q.y-o.y)>.26)return;
   if(actor.model.group.userData.avatar70)actor.model.group.userData.pet70={age:age*.56,target:point.clone()};
   actor.model.group.userData.paw153=actor.model.group.worldToLocal(point).toArray();
   return 11+age
  }
  if(a==='eat')return 4.9+age;
  if(age>2.1)return;
  return a==='spin'?2.55+age*.98:age
 }
 const hand=new T.Vector3();
 function meal(p,o,model,t){
  const dish=p.kit.gear.bowl,key=dish?dish.sku+dish.color:'';
  if(!p.bowl||p.dish33!==key){
   if(p.bowl)dispose(p.bowl);
   Object.assign(p,feedingBowl(scene,dish));p.dish33=key
  }
  const {bowl,food,g}=p,q=g.position,age=t-p.cueAt;
  bowl.visible=g.visible&&age<4.4&&age>=0;
  if(!bowl.visible)return;
  const bearing=Math.atan2(o.x-q.x,o.z-q.z);
  const reach=Math.min(p.key==='french_bulldog'?.43:.67,dist(o,q)*.67);
  const x=q.x+reach*Math.sin(bearing),z=q.z+reach*Math.cos(bearing);
  if(model?.grip)model.grip(hand);else hand.set(o.x,o.y+.86,o.z);
  hand.y+=.015;
  const down=ease((age-.83)/.59);
  bowl.position.set(hand.x+(x-hand.x)*down,hand.y+(q.y+.009-hand.y)*down,hand.z+(z-hand.z)*down);
  bowl.scale.setScalar(ease(age/.24)*(1-ease((age-4.05)/.35)));
  const fill=1-ease((age-1.75)/2.1);
  food.scale.set(.45+.55*fill,fill,.45+.55*fill);food.visible=fill>.035
 }
 // A dog on the bed, in a preview or on a different floor can't be fed.
 function inReach153(p,o,r){
  if(!o||town.offPets||town.room?.preview||town.entering||!p?.g.visible||p.rest||p.bedded)return false;
  const q=p.g.position;
  return Math.abs(o.y-q.y)<1.05&&dist(o,q)<=r&&(!town.room||path(o,q))
 }
 // Pick the nearest body along the tapped ray. The dog and owner are
 // bound together so a second dog crossing the cursor can't receive it.
 function pick24(e,rect){
  if(!cam||town.offPets||town.room?.preview||!rect.width||!rect.height)return;
  const o=cam.position,v=new T.Vector3((e.clientX-rect.left)*2/rect.width-1,1-(e.clientY-rect.top)*2/rect.height,.5).unproject(cam).sub(o).normalize();
  let closest=Infinity,picked;
  const nearby=friends153();
  for(const [owner,p] of pets){
   if(!p.g.visible||!town.present(owner))continue;
   const a=p.g.position,r=p.g.rotation.y,h=p.rig.height,small=p.key==='french_bulldog';
   const lying=!!(p.rest||p.bedded||p.a==='lie');
   // Cover the head, torso and hindquarters. Add a small touch margin.
   const test=(along,y,size)=>{
    const x=a.x+Math.sin(r)*along-o.x,z=a.z+Math.cos(r)*along-o.z,dy=a.y+y-o.y;
    const depth=x*v.x+dy*v.y+z*v.z;
    const rad=size+(e.pointerType==='touch'?.085:.035);
    if(depth<=0)return;
    const disc=rad*rad-(x*x+dy*dy+z*z-depth*depth);
    if(disc<0||depth-Math.sqrt(disc)>=closest)return;
    closest=depth-Math.sqrt(disc);
    picked=owner===me?{id:'companion'}:(!town.petLesson&&nearby.find(x=>x.owner===owner&&x.dog===p.id))
   };
   test(0,h*(lying?.25:.47),small?.21:.29);
   test(small?.2:.38,h*(lying?.36:.75),small?.18:.235);
   test(small?-.17:-.30,h*(lying?.19:.42),small?.15:.23)
  }
  return picked
 }
 let heartMap,heartShape;
 function makeHeart24(){
  if(!heartMap){
   const c=document.createElement('canvas');c.width=c.height=128;
   const ctx=c.getContext('2d'),fill=ctx.createLinearGradient(0,17,0,113);
   fill.addColorStop(0,'#ff87ad');fill.addColorStop(.58,'#ff3565');fill.addColorStop(1,'#d60745');
   ctx.beginPath();ctx.moveTo(64,111);ctx.bezierCurveTo(-46,34,42,-7,64,36);ctx.bezierCurveTo(86,-7,174,34,64,111);
   ctx.lineJoin='round';ctx.shadowBlur=8;ctx.shadowColor='#651336';ctx.strokeStyle='#fff6e6';ctx.lineWidth=8;
   ctx.stroke();ctx.fillStyle=fill;ctx.fill();ctx.shadowBlur=0;
   ctx.strokeStyle='#ffdfeb';ctx.lineWidth=7;ctx.lineCap='round';ctx.beginPath();ctx.arc(39,49,14,3.42,4.85);ctx.stroke();
   heartMap=new T.CanvasTexture(c);heartMap.colorSpace=T.SRGBColorSpace;
   heartShape=new T.PlaneGeometry(1,1);
  }
  const icon=new T.Mesh(heartShape,new T.MeshBasicMaterial({map:heartMap,transparent:true,depthTest:false,depthWrite:false,fog:false}));
  icon.name='Happy dog';icon.renderOrder=849;icon.castShadow=icon.receiveShadow=false;
  return icon
 }
 let visit24;
 function affection24(owner,dog,actor,feed=false){
  const p=pets.get(owner);
  if(!p?.g.visible||p.bedded||p.rest||!town.present(owner)||town.room?.preview||
   p.id!==dog||town.offPets)return false;
  const slot=feed?'fed24':'pet24';
  if(seconds-(p[slot]??-10)<1.9)return false;
  p[slot]=seconds;
  if(!p.heart){p.heart=makeHeart24();p.g.add(p.heart)}
  p.love=seconds;
  if(actor)visit24={actor,p,at:seconds,feed};
  const d=dist(p.g.position,m);
  if(d<10)audio?.happyDog24?.(Math.max(.12,Math.min(1,1.3-d*.13)),p.key==='french_bulldog');
  return true
 }
 function heart24(p,t){
  if(!p.heart)return;
  const a=t-p.love,g=p.heart;
  g.visible=a>=0&&a<1.7&&!p.bedded&&!p.rest;
  if(!g.visible)return;
  g.position.set(0,p.rig.height+.22+.36*a,0);
  g.quaternion.copy(p.g.quaternion).invert().multiply(cam.quaternion);
  g.scale.setScalar(.52*ease(a/.16)*(1+.07*Math.sin(9*a)));
  g.material.opacity=1-ease((a-1.08)/.62)
 }
 function friends153(){
  const found=[];
  for(const [id,p] of pets)if(id!==me&&town.present(id)&&others.has(id)&&
    !(seconds<p.end&&["lie","eat","spin","paw"].includes(p.a))&&inReach153(p,m,2.65))
   found.push({owner:id,dog:p.id,name:p.displayName,breed:p.key,position:p.g.position,range:dist(m,p.g.position)});
  return found.sort((a,b)=>a.range-b.range)
 }
 function guests153(){
  const p=pets.get(me),guests=[];
  if(!p||(cmd&&cmd!=="sit"&&cmd!=="wag")||town.petLesson||document.hidden)return {dog:null,guests};
  for(const [id,o] of others)if(guests.length<9&&town.present(id)&&inReach153(p,o.position,3.35))guests.push(id);
  return {dog:p.id,guests:guests.sort()}
 }
 function treat153(id,dog,actorId){
  const p=pets.get(id);
  if(!p?.g.visible||p.bedded||p.rest||!town.present(id)||town.room?.preview||
    (dog!=null&&dog!==p.id)||seconds-(p.snackTime??-99)<5)return false;
  if(town.offPets)return false;
  // The receipt identifies a specific feeder. If an older server omitted
  // that ID, keep the happy reaction, but never guess whose hand to use.
  const actor=actorId===me?player:others.get(actorId);
  p.feeder25=actorId&&actor?.model?.grip&&actor.pivot?.visible!==false&&
    town.present(actorId)&&inReach153(p,actor.position,3.35)?{id:actorId,actor,from:new T.Vector3()}:null;
  p.snackTime=seconds;affection24(id,p.id,p.feeder25?.id,true);
  if(!p.feeder25)return true;
  const biscuit=p.kit.gear.treat?.color||0xf6ae50;
  if(p.biscuit&&p.biscuit33!==biscuit){dispose(p.biscuit);p.biscuit=null}
  if(!p.biscuit){
   p.biscuit33=biscuit;
   const bone=new T.Group(),b=batch();
   bone.name='Dog biscuit';bone.visible=false;
   b.box(0,0,0,.23,.085,.07,biscuit);
   for(const side of [-1,1])for(const end of [-1,1])
    b.tube(side*.12,end*.045,-.04,side*.12,end*.045,.04,.055,.055,0xffbe59,10);
   for(const x of [-.055,0,.055])b.box(x,0,.038,.018,.018,.012,0x98501d);
   const snack=b.mesh(bone);p.g.add(bone);p.biscuit=bone;
   if(p.kit.gear.treat&&!p.kit.gear.treat.trail37){
    finish34(snack.material,p.kit.gear.treat,'fabric',snack);
    swap34(snack,p.kit.gear.treat)
   }
  }
  return true
 }
 function snack153(p,t){
  const age=t-p.snackTime,g=p.biscuit;
  const f=p.feeder25;
  if(!(age>=0&&age<2.9)){p.feeder25=null;return false}
  if(!g||!f)return age>.68;
  if(!f.released){
   const a=f.id===me?player:others.get(f.id);
   if(a!==f.actor||!a.model?.grip||a.pivot?.visible===false||!town.present(f.id)||
      !inReach153(p,a.position,3.35)||age>.9&&!f.seen){
    p.feeder25=null;return age>.68
   }
   a.model.grip(f.from);f.seen=true;f.released=age>=.68
  }
  // Stay on the solved palm during the bend. At release retain the last
  // world-space contact, rather than pinning a moving hand to the dog.
  const u=unit((age-.68)/.58),drop=ease(u),crunch=ease((age-1.36)/.91);
  const start=p.g.worldToLocal(hand.copy(f.from));
  const nose=p.key==='french_bulldog'?.42:.63;
  g.position.set((1-drop)*start.x,(1-drop)*start.y+.085*drop+.5*u*(1-u),start.z+(nose-start.z)*drop);
  g.rotation.set(drop*Math.PI/2,0,.22*Math.sin(drop*Math.PI*2));
  g.scale.setScalar(ease(age/.115)*(.87+.13*drop)*(1-crunch));g.visible=crunch<.99;
  return age>.68
 }
 function screen(){
  const p=pets.get(me);
  if(!p?.g.visible||!cam)return null;
  const v=p.g.position.clone();v.y+=p.rig.height+.08;v.project(cam);
  if(Math.abs(v.z)>=1||Math.abs(v.x)>1||Math.abs(v.y)>1)return null;
  return {x:Math.min(83,Math.max(17,(v.x+1)*50)),y:Math.max(23,(1-v.y)*50)}
 }
 const nearby117=[];
 function tick(t,dt){
  seconds=t;camp.tick(dt);updateAim22();
  const event22=busy22();
  if(pets.has(me)&&town.petActivity117?.())town.dismiss117?.();
  nearby117.length=0;
  if(pets.size){
   nearby117.push(m);
   for(const [id,actor] of others)if(actor.position&&town.present(id))nearby117.push(actor.position)
  }
  if(t>=gearPoll){
   gearPoll=t+.25;syncSolo(me);
   for(const id of others.keys())syncSolo(id)
  }
  for(const [id,toy] of solo){
   const actor=id===me?player:others.get(id);
   if(!actor||pets.has(id)){clearSolo(id);continue}
   const busy=actor.model?.group?.userData?.tech42||busyHands20(actor)||actor.atSea19||id===me&&(camp.placing||event22||town.surf?.wet||town.surf?.patrol?.riding);
   toy.show(!busy&&town.present(id)&&actor.pivot?.visible!==false&&!town.offPets&&!town.room?.preview&&!town.entering?actor:null)
  }
  for(const [id,p] of pets){
   const self=id===me,actor=self?player:others.get(id),bike=town.petBike22?.(id);
   const o=bike||(self?m:actor?.position),g=p.g,q=g.position;
   // The dunes are drawn above the flat walking plane. Lift only the
   // visible dog. Paths and packets keep the walking height.
   if(p.sand831){q.y-=p.sand831;p.sand831=0}
   const stow=self?event22||(!bike&&!!(town.surf?.wet&&!town.surf?.sea?.lower||town.surf?.sea?.climbing)):
    !bike&&p.stowed22;
   if(p.bowl)p.bowl.visible=false;
   if(stow){
    if(self&&(!p.stowed22||t-last>=3)){
     // This state is visual only and must never call the paid pet RPC.
     const l=town.local(m);
     if(town.sendPet?.([l.x,l.y||0,l.z,0,0],null,null,true)){last=t;p.stowed22=true}
    }
    if(self){cancelAim22();prior='';cmd=''}
    if(!p.parked22){
     p.spa19?.dispose();g.visible=false;p.kit.hide();p.parked22=true;
     p.boarded=p.release=p.kerb=p.aim=p.a=p.rest=p.praise22=null;
     p.bedded=false;p.end=0;p.trail.length=0
    }
    continue
   }
   if(p.parked22){p.parked22=false;if(self)resend22()}
   if(!!p.wasBike22!==!!bike){
    p.wasBike22=!!bike;p.aim=p.a=p.rest=p.boarded=p.kerb=p.praise22=null;
    p.bedded=p.away=false;p.end=0;p.trail.length=0;
    if(self){resend22();cmd='';cancelAim22()}
    if(bike)p.kit.hide()
   }
   if(p.biscuit)p.biscuit.visible=false;
   if(p.spa19&&(town.room||town.entering||town.offPets||!o||onCar20(player)||!town.present(id)||dist(o,p.spa19.at)>.50||
    Math.abs(o.x+27.6)>5.3||o.z> -27.9||o.z< -45))p.spa19.dispose();
   if(p.spa19){
    p.spa19.tick(t);
    if(p.spa19){
     p.rig.update(dt,'idle',0,undefined,.23);
     p.kit.tick(t,dt,player,'idle',true,false);continue
    }
   }
   if(!o||!town.present(id)){g.visible=false;p.kit.hide();continue}
   const outside=!self&&town.room?.preview;
   const under=(!town.room||outside)&&(self?town.surf?.sea?.lower:others.get(id)?.under19);
   const floor=under?dryPassage:outside?street.surface:surface,footing=under?dryPassage:outside?street.valid:valid;
   // The pet stays equipped. Suppress the rig and its network trail together
   // until the owner lands. A lower passage under the deck is still dry.
   const poolAway=!!(town.room?.deck20&&!outside&&(town.room.deck20.wet(o)||self&&town.room.deck20.climbing));
   if(!bike&&(!town.room||outside||poolAway||p.away&&town.room?.deck20)){
    const actor=self?player:others.get(id),surf=town.surf;
    const away=self?surf?.patrol?.riding||surf?.wet&&!surf.sea?.lower||surf?.sea?.climbing:
     actor.atSea19||actor.ride518||actor.touring;
    // An airborne owner, prop or collision margin is not proof of a swim.
    // Leave ground pets on the last dry support during short gaps.
    if(poolAway||away||(!floor(o.x,o.z,o.y)&&!actor.air?.flying&&!g.visible)||p.away&&actor.air?.flying){
     if(self){cmd='';prior='';last=-1}
     g.visible=false;p.kit.hide();p.boarded=p.release=p.kerb=null;p.away=true;p.aim=null;p.a=null;p.end=0;p.trail.length=0;
     continue
    }
    if(p.away){p.away=false;p.aim=null}
   }
   // A rotation in place is not a request to change sides. Base heel position
   // on a short trail of actual movement, with a bounded turn rate on reversals.
   const liveFace=bike?bike.yaw:self?m.yaw:others.get(id).face;
   if(!p.heel65||!g.visible||dist(p.heel65,o)>4||p.boarded||p.rest||p.bedded){
    p.heel65={x:o.x,z:o.z,face:liveFace}
   }
   const h65=p.heel65,d65=dist(h65,o);
   if(d65>.24){
    const heading=Math.atan2(o.x-h65.x,h65.z-o.z);
    const limit=Math.min(3.7*dt,(d65-.24)*2.5);
    h65.face+=Math.max(-limit,Math.min(limit,yaw(heading-h65.face)));
    h65.x=o.x-.24*Math.sin(heading);h65.z=o.z+.24*Math.cos(heading)
   }
   const face=h65.face;
   const gap117=p.key==='french_bulldog'?.66:.87;
   const s=Math.sin(face),c=Math.cos(face);
   let goal=peerTarget22(p.aim,t,footing),speed=0,r,sleeping=false;
   const deck=self&&!town.room&&player.car21?.dog;
   const chase42=self&&dot42?.pet===p&&dot42.room===town.room&&t<dot42.expires&&
    player.model?.group?.userData?.tech42?.kind==='laser-pointer'&&g.visible&&dist(o,q)<7&&
    !cmd&&!bike&&!deck&&!p.release&&!p.rest&&!p.bedded&&!p.stay17&&!p.fetch17&&!p.tug20;
   if(self){
    if(p.stay17&&(deck||town.room||dist(o,p.stay17)>9))p.stay17=null;
    const tug=p.tug20;
    if(tug&&(deck||tug.room!==town.room||town.entering||town.offPets||town.petLesson||busyHands20(player)||
       m.moving||dist(tug.owner,o)>.035||Math.abs(tug.owner.y-o.y)>.08||Math.abs(yaw(tug.owner.yaw-m.yaw))>.55))cancelTug();
    const f=p.fetch17;
    if(f&&(deck||f.room!==town.room||town.entering||town.offPets||t-f.start>24||dist(o,q)>14))p.fetch17=null
   }
   if(p.kerb&&(town.room||cmd||dist(p.kerb,o)>.52))p.kerb=null;
   if(bike){
    ({speed,r}=rideDog22(p,bike,id,dt,street))
   }else if(deck){
    cmd='';p.rest=null;p.kerb=null;p.release=null;
    if(!p.boarded){
     // Start where the dog was actually standing. Blend into the moving
     // roof, then lock to its transform instead of chasing a moving goal.
     const from=g.visible&&dist(q,o)<4.5?q:o;
     p.boarded={x:from.x,y:from.y,z:from.z,age:0}
    }
    const b=p.boarded,u=deck.exit?1:Math.min(1,(b.age+=dt)/.41);
    const f=u*u*(3-2*u);
    q.x=b.x+(deck.x-b.x)*f;q.z=b.z+(deck.z-b.z)*f;
    q.y=b.y+(deck.y-b.y)*u+4*u*(1-u)*1.22;
    g.visible=true;r=deck.r;
    if(deck.exit&&deck.y<.001)p.kerb={...o}
   }else if(chase42){
    ({speed,r}=followDot42(p,o,q,dt,footing))
   }else if(self&&p.tug20){
    const step=pull20(p,dt,footing);
    speed=step.speed;r=step.r;
    if(step.complete){const toy=p.tug20.toy690;cancelTug();void finishToy690(p,toy);affection24(me,p.id)}
   }else if(self&&p.fetch17){
    const step=chase19(p,o,t,dt,footing);
    speed=step.speed;r=step.r;
    if(p.fetch17.praise22>=1.37&&!p.fetch17.voiced22){
     p.fetch17.voiced22=true;
     window.bwPraise22?.()
    }
    if(step.complete){const toy=p.fetch17.toy690;p.fetch17=null;void finishToy690(p,toy);affection24(me,p.id);town.fetched17?.(p.id)}
   }else if(p.rest){
    ({speed,r}=bedStep(p,town.room.bed,dt));sleeping=p.rest.progress===1
   }else if(p.bedded){
    const b=town.room.bed;
    q.set(b.x,b.y+b.height,b.z);g.visible=true;r=b.yaw;sleeping=true
   }else{
   if(self&&p.stay17)goal=p.stay17;
   else if(self||!goal||dist(o,goal)>15){
    if(self&&cmd&&(t>until||dist(anchor,o)>.95))cmd='';
    // The studio camera sits close against the rear wall. Keep the dog
    // beside its owner rather than between the camera and the owner.
    goal=!outside&&town.room?.tier===1?{x:o.x-.52*c+.29*s,z:o.z-.52*s-.29*c,r:Math.PI-face}:
     {x:o.x-.71*c-.81*s,z:o.z-.71*s+.81*c,r:Math.PI-face};
    if(self&&cmd&&g.visible&&(dist(q,o)<1.8||cmd==='paw')){
     goal={x:q.x,z:q.z,r:Math.atan2(o.x-q.x,o.z-q.z)};
     if(cmd==='paw'){
      const span=p.key==='french_bulldog'?.817:1.08;
      const r=goal.r,target={x:o.x-span*Math.sin(r),z:o.z-span*Math.cos(r),r};
      if(footing(target.x,target.z,o.y)&&path(o,target))goal=target
     }
     if(cmd==='eat'&&dist(q,o)<.9){
      const r=goal.r,target={x:o.x-1.08*Math.sin(r),z:o.z-1.08*Math.cos(r),r};
      if(footing(target.x,target.z,o.y)&&path(o,target))goal=target
     }
    }
    if(p.kerb)goal={x:q.x,z:q.z,r:g.rotation.y};
    if(!footing(goal.x,goal.z,o.y))goal={x:o.x+.69*c-.55*s,z:o.z+.69*s+.55*c,r:Math.PI-face};
    if(!footing(goal.x,goal.z,o.y))goal={x:o.x-.97*c,z:o.z-.97*s,r:Math.PI-face}
   }
   if(town.room&&!outside||self&&Math.abs(o.x+22.5)<11&&o.z< -27&&o.z> -45)goal=atHome(p,q,o,goal,face);
   goal={...goal};
   if(!separate117(goal,o,gap117,nearby117,footing,face)){
    g.visible=false;p.kit.hide();continue
   }
   const d=dist(q,goal),snap=!g.visible||d>9;
   r=goal.r;
   if(snap){q.x=goal.x;q.z=goal.z;g.rotation.y=r}
   else if(d>.018){
    const step=Math.min(dt*14.8,d*(-Math.expm1(-dt*(self?8.2:11))));
    r=Math.atan2(goal.x-q.x,goal.z-q.z);
    const x=q.x+step*Math.sin(r),z=q.z+step*Math.cos(r);
    if(footing(x,z,q.y)){q.x=x;q.z=z;speed=step/Math.max(dt,.001)}
    else if((!town.room||outside)&&d>1.65){q.x=goal.x;q.z=goal.z}
   }
   const ground=(floor(q.x,q.z,snap?o.y:q.y)||[o.y])[0];
   if(p.boarded){
    if(q.y>ground+.05&&!town.room&&!snap)p.release={y:q.y,age:0};
    p.boarded=null
   }
   if(!self&&!town.room&&goal?.y>0&&aboveStreet21(goal)){
    q.y=snap?goal.y:q.y+(goal.y-q.y)*(1-Math.exp(-dt*15))
   }else if(p.release&&!snap&&!town.room){
    const u=Math.min(1,(p.release.age+=dt)/.44);
    q.y=ground+(p.release.y-ground)*(1-u)+1.75*u*(1-u);
    if(u>=1)p.release=null
   }else{q.y=ground;p.release=null}
   g.visible=true;
   }
   if(!bike&&!deck&&!p.boarded&&!p.rest&&!sleeping&&g.visible){
    const x=q.x,z=q.z;
    if(!separate117(q,o,gap117,nearby117,footing,face)){
     g.visible=false;p.kit.hide();continue
    }
    if(x!==q.x||z!==q.z){
     q.y=floor(q.x,q.z,q.y)?.[0]??q.y;
     speed=Math.max(speed,Math.min(2.8,Math.hypot(q.x-x,q.z-z)/Math.max(dt,.001)))
    }
   }
   const pose=sleeping?'lie':self?(p.fetch17?.praise22!=null?'sit':cmd):t<p.end?p.a:null,gait=speed>3.7?2:speed>.45?1:0;
   // Resolve the handler from the live owner on both clients. The spin is a
   // child rotation, never a heading to feed back into the follow steering.
   const age=t-p.cueAt,range=dist(q,o),handler=self?player:others.get(id);
   const command=!sleeping&&!p.rest&&pose&&range>.08&&range<2.55;
   let gaze=chase42?-.48/Math.max(1,dist(q,dot42)):0;
   if(command){
    if(!gait||((pose==='paw'||pose==='eat')&&range<1.45))r=Math.atan2(o.x-q.x,o.z-q.z);
    if(!gait){
     const eye=o.y+(handler?.model?.height||1.8)*(pose==='paw'?.65:.87);
     const muzzle=q.y+p.rig.height*(pose==='lie'?.49:.75);
     gaze=Math.max(0,Math.min(.57,Math.atan2(eye-muzzle,Math.max(.26,range-.27))*.68))
    }
   }
   g.rotation.y+=yaw(r-g.rotation.y)*(1-Math.exp(-dt*(command?16:11)));
   // Keep the existing wire gait codes while matching the stride to follow speed.
   // Hysteresis keeps jitter in peer packets from re-starting a clip on
   // every frame. Feed the rig a low-pass ground speed, not packet distance.
   p.pace22=command&&!gait?0:(p.pace22||0)+(speed-(p.pace22||0))*(-Math.expm1(-dt*22));
   const pace=p.pace22;
   const gaitName=p.gait22=pace>(p.gait22==='run'?3.33:3.78)?'run':
    pace>(p.gait22==='trot'?1.43:1.68)?'trot':pace>(p.gait22?.12:.25)?'walk':null;
   const dining=pose==='eat';
   if(dining)meal(p,o,(self?player:others.get(id))?.model,t);
   const sharing153=!deck&&!sleeping&&!gaitName&&(!pose||pose==="sit"||pose==="wag")&&snack153(p,t);
   // Settle facing the handler before turning once. Follow the bowl down
   // when eating and leave the resting pose on a bed completely alone.
   const waiting=dining&&age<1.25||pose==='spin'&&age<.32;
   heart24(p,t);
   const animation=gaitName||(sharing153?'eat':!pose&&t-p.love<1.55?'happy':waiting?'idle':pose==='wag'?'happy':pose||'idle');
   if(p.fetch17?.praise22!=null||p.praise22&&t-p.praise22.t<.75)gaze=.2;
   if(p.tug20?.bite){
    if(!self)p.tug20.pull=Math.sin(6.5*t);
    gaze=(.25-.19*p.tug20.pull)*p.tug20.bite
   }
   if(!bike&&!deck&&!sleeping&&!p.release&&(!town.room||outside)){
    const f=floor(q.x,q.z,q.y);
    if(f?.[1]==='sand'&&Math.abs(q.y-f[0])<.05){
     p.sand831=Math.max(0,sandRise(q.x,q.z)-.0078-f[0]);q.y+=p.sand831
    }
   }
   p.rig.update(dt,animation,pace,age,gaze);
   p.kit.tick(t,dt,handler,animation,self,!bike&&!deck&&!sleeping&&!town.room?.preview&&!town.entering&&!town.petLesson&&
    (!self||!camp.placing)&&!sharing153&&!command&&!p.boarded&&!busyHands20(handler)&&(!self||!town.surf?.patrol?.riding));
   if(self&&t-last>=(p.fetch17?.151:.172)&&!town.room?.preview&&(!p.rest?.onBed||sleeping)&&(!bike||!prior||t-last>=3)){
    const turns=p.tug20?.bite?8:pose==='paw'?10:pose==='spin'?12:pose==='lie'&&!sleeping?14:0;
    const l=town.local(q),d=[l.x,l.y-(p.sand831||0),l.z,yaw(g.rotation.y)+turns*tau,gait].map(x=>Math.round(x*100)/100);
    const wire=turns===8?'wag':pose==='paw'||pose==='lie'?'sit':pose==='spin'?'wag':pose;
    const point=p.fetch17&&p.kit.toy?.visible?town.local(p.kit.toy.position):null;
    const ball=point?[point.x,point.y,point.z].map(v=>Math.round(v*100)/100):null;
    const fetch22=p.fetch17?.praise22??undefined;
    const msg=d.join('/')+pose+(ball?.join('/')||'')+(fetch22??'');
    if((msg!==prior||t-last>=3)&&town.sendPet?.(d,sleeping?'sit':wire||null,ball,false,fetch22)){
     p.stowed22=false;last=t;prior=msg
    }
   }
  }
 }
 // Exterior entry is purely visual. Keep this approach separate from
 // the network trail, whose coordinates are already local to the room.
 function walkIn(dt,x,y,z,speed){
  const p=pets.get(me);if(!p)return;
  p.spa19?.dispose();p.kit.hide();p.g.position.set(x,y,z);p.g.rotation.y=Math.PI;p.g.visible=true;
  p.rig.update(dt,'trot',speed)
 }
 function finishEntry(){
  const p=pets.get(me);if(p){p.g.visible=false;p.trail.length=0}
 }
 return {dismiss117(){
   cancelAim22();cancelTug();cmd='';prior='';dot42=null;
   const loc=town.local(m);
   town.sendPet?.([loc.x,loc.y||0,loc.z,0,0],null,null,true);
   const p=pets.get(me);
   if(p){p.kit.hide();p.g.visible=false;remove(me)}
   clearSolo(me)
  },tentPeer726:camp.peer,resetTents726:camp.reset,rejectTent726:camp.reject,
  useTent41:camp.use,get tent41(){return camp.item},isTug41,get prefersTug41(){return prefersTug41()},
  laser42,resend22,gear20,syncToy40,try19,groom19,spaView19,toss,canToss,beginAim22,cancelAim22,get aiming22(){return !!aiming22},aimView22(pitch){if(aiming22)aiming22.pitch=pitch},tug,canTug,cancelTug,get tugging(){return !!pets.get(me)?.tug20},get throwing(){return !!pets.get(me)?.fetch17},stay,reward,get staying(){return !!pets.get(me)?.stay17},affection24,pick24,friends153,guests153,treat153,set,recv,remove,action,rest,gesture,screen,get resting(){return !!pets.get(me)?.rest},tick,walkIn,finishEntry,get mine(){return pets.get(me)?.g},reset(){dot42=null;camp.clear();cancelAim22();resend22();cmd='';for(const p of pets.values()){p.praise22=null;p.parked22=false;p.spa19?.dispose();p.kit.hide();p.g.visible=false;p.boarded=p.release=p.kerb=null;if(p.bowl)p.bowl.visible=false;p.aim=null;p.a=null;p.end=0;p.trail.length=0;p.bedded=false;p.rest=null}},
 dispose(){camp.reset();cancelAim22();for(const id of solo.keys())clearSolo(id);for(const id of pets.keys())remove(id);heartShape?.dispose();heartMap?.dispose()}}
}
