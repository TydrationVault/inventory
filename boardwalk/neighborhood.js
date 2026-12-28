import {validTerrace20,poolSwimming20} from './beach-house20.js';
import {meetKai,schoolDoor,atSchool,schoolSpot} from './school-layout.js';
import {repairPoint} from './fishing-route5166.js?v=18cdd21ccb';
import {atCounter,till,pickup,service} from './garage-layout.js';
import {market149 as supplyArc,trainer149 as petArc} from './layout.js?v=0728212e06';
import {tiki} from './tiki.js?v=2612271115';
import {supply} from './supply.js?v=2612271115';
import {directions,bearing148} from './directions.js?v=2612271115';
import * as T from './three.js?v=18a1fb25';
import {housesView,signOffsets,walkIn,penthouseDeck} from './houses-view.js?v=2612271115';
import {homeRoom} from './home-room.js?v=2612271115';
import {companions,lesson,collars,breeds} from './companions.js?v=2612271115';
import {kiosks,vaultCenter,wheelStand,itemWheelStand,laserStand} from './layout.js?v=0728212e06';

import {rentals,welcome,sandApproach} from './beach.js?v=7f56554600';
import {counter} from './dock.js?v=7f56554600';
const keys=['','starter','cottage','beach_house'];
// Free tours stay on the public socket. A stopped sample at the original
// street X/Z with this below-ground height marks the rig absent, even to a
// late joiner. No private interior position is sent over the street channel.
export const tourHeight=-4;
const sx=[0,43,-43,0],sy=[0,0,0,penthouseDeck],sz=-36;
export const points={arena:[22,-26.2],kaiGuide:meetKai,mackGuide:[-38,48.3],rentals:[rentals.x,54.2],quad:pickup,skiLaunch:[-54,61],surfLaunch:[65,59.04],surfer:meetKai,marina:[-65.2,59.4],surfSchool:schoolDoor,atvShop:service,tiki:[22,14.97],market:supplyArc.at(0,1.45),
 wheel516:wheelStand.at(0,1.69),laser:laserStand.at(0,1.75),itemwheel517:itemWheelStand.at(0,1.75),vaultlive:[vaultCenter.x,vaultCenter.z-2.88],
 starter:[43,-26.2],cottage:[-43,-26.2],beach_house:[0,-26.2],trainer:petArc.at(0,1.45),sand:sandApproach,bait:[counter.x-1.45,counter.z],welcome:[welcome.x,welcome.z-1.37],
 ...Object.fromEntries(kiosks.map(k=>[k.id,[k.x+1.6*k.s,k.z+1.6*k.c]]))
};
const distance=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z);
const station=(id,label,p)=>({id,label,name:label,town:true,...p});
export function neighborhood(env){
 const {scene,cam,m,me,street,changeRoom,refresh,root,signal}=env;
 const direct=directions(street),pip=supply(scene),bar=tiki(env);let hello=false,nextHello=0;
 const block=housesView(scene,{signal,refresh}),coach=lesson(env);
 let entry=null;
 let room=null,returnTo=null,offset=null,stopped=false,blocked=false;
 const town={bar,facadesReady:block.ready,near,open,close,tick,dispose,route,collars,breeds,points,
  get entering(){return !!entry},get entrySpeed(){return entry?.speed||0},skipEntry,
  get room(){return room},
  terrace20:p=>room?.tier===3&&!room.preview&&validTerrace20(p),validTerrace20,poolSwimming20,
  get publicDeck20(){return block.publicDeck20},
  railPoint(p){return room?.tier===3?p:block.railPoint(p)},
  present(id){return id===me||(!room?.preview||env.others.has(id))&&!env.others.get(id)?.touring},
  local:p=>shift(p,-1),world:p=>shift(p,1)
 };
 // 5.17. The story module adds its figures and badges here once it is loaded.
 town.env517={scene,cam,m,signal,refresh,audio:env.audio};
 const dogs=town.dogs=companions(env,town);
 function shift(p,k){
  if(!offset||room?.preview)return p;
  return {...p,x:p.x+k*offset.x,z:p.z+k*sz,y:(p.y||0)+k*offset.y}
 }
 function skipEntry(){
  if(!entry)return;
  entry.dispose();entry=null;
  room.group.visible=true;block.groups[room.tier].visible=false;
  env.player.pivot.position.set(m.x,m.y,m.z);
  env.player.pivot.rotation.y=Math.PI-m.yaw;
  refresh()
 }
 function open(key,preview=false,guest=0,occupants=[]){
  skipEntry();
  const tier=keys.indexOf(key);
  if(tier<1||stopped)return false;
  // Keep the villa origin stable for existing room-relative network packets.
  const next=homeRoom(scene,{tier,x:sx[tier],y:sy[tier],z:tier===3?-27.18-13.5:sz});
  Object.assign(next,{key,preview,tier});
  const before=returnTo||{...m};
  const p=next.spawn;
  // Search outward on the entry floor only. Keep spawn order stable while
  // the first position packets arrive and avoid an occupied spot on rejoin.
  const spawn=[];
  for(let ring=0;ring<=6;ring++)for(let row=-ring;row<=ring;row++)for(let col=-ring;col<=ring;col++){
   if(Math.max(Math.abs(row),Math.abs(col))!==ring)continue;
   const x=p.x+1.17*col,z=p.z+1.17*row,y=next.valid(x,z)?.[0];
   if(Number.isFinite(y)&&Math.abs(y-p.y)<.25)spawn.push({...p,x,z})
  }
  const ordered=spawn.slice(guest).concat(spawn.slice(0,guest));
  const pos=ordered.find(a=>occupants.every(o=>Math.hypot(a.x-sx[tier]-o.x,a.z-sz-o.z)>1.06))||ordered[0];
  if(!pos||!changeRoom(next,pos)){next.dispose();return false}
  if(room){block.groups[room.tier].visible=true;room.dispose()}
  room=next;offset={x:sx[tier],y:sy[tier]};returnTo=before;
  if(preview)town.markTour?.({...before,moving:false,y:tourHeight});
  block.groups[tier].visible=false;dogs.reset();
  if(env.player?.model&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   entry=walkIn(env,block,tier,dogs);
   room.group.visible=false;block.groups[tier].visible=true
  }
  refresh();return true
 }
 function close(at){
  skipEntry();
  if(!room)return;
  const a=at&&street.valid(at.x,at.z)?{x:at.x,z:at.z,yaw:at.r??at.yaw??returnTo.yaw}:returnTo;
  block.groups[room.tier].visible=true;room.dispose();room=null;offset=null;returnTo=null;
  changeRoom(null,a);dogs.reset();refresh()
 }
 function near(){
  if(entry)return null;
  if(!room&&!town.offPets&&town.petLesson&&dogs.mine?.visible)return station('companion','Select dog');
  if(room){
   if(room.deck20?.wet(m))return null;
   if(room.deck20){const seat=town.amenities?.near();if(seat)return seat}
   const closeTo=(a,d)=>distance(a,m)<=d&&Math.abs(m.y-a.y)<1.15;
   const porch=room.tier===2&&m.z>=sz+5&&m.x>=sx[2]-5.35&&m.x<=sx[2]+.05&&m.y<1.15;
   if(!room.preview&&room.tier===1&&room.extras147?.radio&&closeTo(room.extrasPoint,1.9)&&distance(room.extrasPoint,m)<Math.min(distance(room.closet,m),distance(room.exit,m)))return station('extras','Boombox');
   if(!room.preview&&room.armor&&closeTo(room.armor,1.85))return station('armor','Armor stand');
   if(!room.preview&&closeTo(room.closet,1.55)&&distance(room.closet,m)<distance(room.exit,m))return station('wardrobe','Wardrobe');
   if(porch||closeTo(room.exit,1.72))return station('door',room.preview?'End preview':'Leave home');
   if(room.preview)return null;
   if(closeTo(room.vault,2.26))return station('vault',town.owner?'My Vault':'View collection');
   const s=room.slots.filter(p=>closeTo(p,p.kind==='frame'?1.95:1.64)).sort((a,b)=>distance(a,m)-distance(b,m))[0];
   if(room.extras147?.radio&&closeTo(room.extrasPoint,1.9)&&(!s||distance(room.extrasPoint,m)<distance(s,m)))return station('extras','Boombox');
   if(!town.offPets&&closeTo(room.bed,1.55)&&(!s||distance(room.bed,m)<distance(s,m)))return station('bed',dogs.resting?'Call dog back':'Pet bed');
   if(s)return station('display',town.owner?'Set display':'View display',{slot:+s.id});
   return null
  }
  if(m.y>.6&&m.x< -55.14&&m.z>72.32&&Math.hypot(m.x-repairPoint.x,m.z-repairPoint.z)<1.52)return station('charter518','Service engine');
  const friend517=town.people517?.near();if(friend517)return friend517;
  const amenity=town.amenities?.near();if(amenity)return amenity;
  if(m.z>13.46&&m.z<16.7&&Math.abs(m.x-22)<3.64&&m.y<1.5)return station('tiki','Tiki Bar');
  if(m.z< -23&&Math.abs(m.x-22)<4.1)return station('arena','Enter The Arena');
  if(atSchool(m))return station('rentals','Surf School',{counter:'surfSchool'});
  if(atCounter(m))return station('rentals','ATV Rentals',{counter:'atvShop'});
  if(m.x> -66.12&&m.x< -63.8&&Math.abs(m.z-59.4)<1.36&&m.y>.6)return station('rentals','Marina',{counter:'marina'});
  if(Math.abs(m.x-rentals.x)<2.65&&m.z>rentals.z-3.65&&m.z<rentals.z-1.52)return station('rentals','Beach Rentals',{counter:'rentals'});
  if(supplyArc.near(m,2.16,2.93))return station('market','Pier Supply');
  if(!town.offPets&&petArc.near(m,2.16,2.93))return station('trainer',town.people517?'Pet Trainer · Rosie':'Pet Trainer');
  if(m.z< -22.55&&!town.offHomes){
   for(let i=1;i<4;i++)if(Math.abs(m.x-sx[i])<4.6||Math.abs(m.x-sx[i]-signOffsets[i])<1.7)return station('house',i===1?'Free Studio':i===2?'Cottage':'Beach House',{key:keys[i]})
  }
  return null
 }
 // Path uses the real openings, including the stairs and the street rail.
 function route(key,stop66){
  if(room&&key!=='vault'&&key!=='door')return null;
  const a=room?(key==='vault'?room.vault:room.exit):null;
  const target=stop66&&key.startsWith("fishTour66-")?[stop66.x,stop66.z]:points[key];
  if(!a&&!target)return null;
  const [tx,tz]=a?[a.x,a.z]:target;
  // Visitors must approach the boat from land. Never point across open
  // water from the pier or encourage a swim under the deck.

  const {x,z,hint}=room?{x:tx,z:tz,hint:""}:direct(m,key,tx,tz);
  const vec=new T.Vector3(x,(a?a.y:street.surface(x,z)?.[0]||0)+1.4,z);
  const v=vec.clone().applyMatrix4(cam.matrixWorldInverse);vec.project(cam);
  return {x:vec.x,y:vec.y,aim:{x,z},angle:bearing148(cam,m,{x,z}),front:v.z<0,meters:Math.round(Math.hypot(tx-m.x,tz-m.z)),hint}
 }
 function tick(t,dt,b){
  blocked=b;bar.tick(t,dt,b||!!entry||town.training||!!town.demo||!!town.surf&&town.surf.pose!=='idle');
  if(!b&&town.aim148&&town.needle148){
   const rad=bearing148(cam,m,town.aim148);
   if(Number.isFinite(rad))town.needle148.style.transform="rotate("+rad+"rad)"
  }
  if(entry){
   if(!b&&entry.frame(dt)){
    for(const a of [env.player,...env.others.values()]){
     if(a!==env.player)a.pivot.visible=false;
     if(a.tag)a.tag.style.display='none';
     if(a.speech?.bubble)a.speech.bubble.style.visibility='hidden'
    }
    return
   }
   skipEntry()
  }
  const approach=!room&&!b&&supplyArc.near(m,2.46,3.55);
  let spoke=false;
  if(approach&&!hello){
   if(t<nextHello)hello=true;
   else if(env.audio?.pip?.()){nextHello=t+28;hello=true;spoke=true}
  }
  pip.tick(t,dt,approach,spoke);
  if(!approach)hello=false;
  room?.tick(t,cam.position);coach.tick(t,dt,b,town.demo);dogs.tick(t,dt);if(!room)town.people517?.tick(t,dt);
  if(town.demo&&!room){
   // Keep the pair above the bottom lesson card even on small phones.
   // Hide only local render groups while the camera is in the audience.
   for(const a of [env.player,...env.others.values()]){
    a.pivot.visible=false;
    if(a.tag)a.tag.style.display='none';
    if(a.speech?.bubble)a.speech.bubble.style.visibility='hidden'
   }
   const tight=cam.aspect<.62||innerHeight<=620;
   const [x,z]=petArc.at(-1.65,tight?5.58:4.66),[ax,az]=petArc.at(.16,-.85);
   cam.position.set(x,3.74,z);cam.lookAt(ax,tight?1.04:1.53,az);cam.updateMatrixWorld();return
  }
  if(!town.training||!dogs.mine?.visible||room?.preview)return;
  // An unobstructed view at the dog's eye height, above the lesson controls.
  const p=dogs.mine.position,a=Math.atan2(m.x-p.x,m.z-p.z);
  const focus=new T.Vector3(p.x+.35*(m.x-p.x),p.y+.27,p.z+.35*(m.z-p.z));
  // Trace from above deck level before tilting the camera for the controls.
  for(const r of [cam.aspect<.8?3.6:4.1,3.15,2.15,1.65])for(const d of [1.39,-1.39,1,-1,1.84,-1.84,.64,-.64,0]){
   const q=new T.Vector3(focus.x+r*Math.sin(a+d),p.y+r*.48+.31,focus.z+r*Math.cos(a+d));
   if((room||street).fraction(focus,q,.03)<.98||distance(q,m)<.68)continue;
   focus.y=p.y-(cam.aspect<.8?.085:.025)*r;
   cam.position.copy(q);cam.lookAt(focus);cam.updateMatrixWorld();return
  }
 }
 // Intersect the touch ray with the door, vault face and displays. This
 // works at any zoom and lets players tap the safe before reaching it.
 function roomHit(e,rect){
  const cursor=new T.Vector3(2*(e.clientX-rect.left)/rect.width-1,1-2*(e.clientY-rect.top)/rect.height,.5);
  const o=cam.position,ray=cursor.unproject(cam).sub(o).normalize();
  let d=Infinity,result=null;
  function test(p,y,w,h,action,angle=0,round=false){
   if(Math.abs(m.y-p.y)>1.8)return;
   const sa=Math.sin(angle),ca=Math.cos(angle);
   const dx=p.x-o.x,dz=p.z-o.z;
   const depth=round?(dx*ray.x+dz*ray.z)/(ray.x**2+ray.z**2):(sa*dx+ca*dz)/(sa*ray.x+ca*ray.z);
   if(!(depth>.02&&depth<d))return;
   const u=ray.x*depth-dx,v=ray.z*depth-dz;
   // Keep small displays comfortably tappable at a distance.
   const pad=Math.min(.14,depth*24/rect.height);
   if(Math.hypot(u,v)>w*.5+pad||Math.abs(o.y+depth*ray.y-p.y-y)>h*.5+pad)return;
   const hit=o.clone().addScaledVector(ray,depth);
   if(room.fraction(o,hit,0,round)<1-.18/depth)return;
   d=depth;result=action
  }
  test(room.exit,room.tier===3?1.5:1.26,room.tier===3?2.72:1.56,room.tier===3?3:2.58,station('door',room.preview?'End preview':'Leave home'));
  if(!room.preview){
   if(room.extras147?.radio)test(room.extrasPoint,1.78,.86,.77,station('extras','Boombox'),Math.PI/2);
   if(room.armor){
    const p=room.armor;
    const d=Math.max(Math.abs(o.x-p.x),Math.abs(o.z-p.z),.001);
    test({...p,x:p.x+.60*(o.x-p.x)/d,z:p.z+.60*(o.z-p.z)/d},1.1,1.28,2.24,station('armor','Armor stand'),p.angle,true)
   }
   test(room.closet,1.25,room.closet.width,2.42,station('wardrobe','Wardrobe'),room.closet.angle);
   test(room.vault,1.21,1.88,2.46,station('vault',town.owner?'My Vault':'View collection'));
   if(!town.offPets)test(room.bed,.23,1.52,.59,station('bed','Pet bed'),room.bed.angle,true);
   for(const p of room.slots){
    test(p,p.center,p.width,p.span,station('display',town.owner?'Set display':'View display',{slot:+p.id}),p.angle,p.kind!=='frame')
   }
  }
  return result
 }
 let tap;
 document.addEventListener('pointerlockchange',()=>{tap=null},{signal});
 root.addEventListener('pointercancel',()=>{tap=null},{signal,capture:true});
 root.addEventListener('pointermove',e=>{
  if(tap?.id===e.pointerId&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)>(e.pointerType==='mouse'?5:10))tap=null
 },{signal,capture:true});
 root.addEventListener('pointerdown',e=>{tap=null;if(e.target.tagName!=="CANVAS"||e.button!==0||e.isPrimary===false)return;
  if(e.pointerType==='touch'){
   const pad=root.querySelector('[data-bw-stick]')?.getBoundingClientRect();
   if(pad?.width&&Math.hypot(e.clientX-pad.left-pad.width/2,e.clientY-pad.top-pad.height/2)<=Math.min(pad.width,pad.height)/2)return
  }
  tap={x:e.clientX,y:e.clientY,id:e.pointerId,t:e.timeStamp}},{signal,capture:true});
 root.addEventListener('pointerup',e=>{
  if(entry){skipEntry();tap=null;return}
  if(blocked||!tap||tap.id!==e.pointerId||e.timeStamp-tap.t>525||Math.hypot(e.clientX-tap.x,e.clientY-tap.y)>(e.pointerType==='mouse'?5:10))return;
  tap=null;
  const rect=root.getBoundingClientRect();
  const hit=(p,r,h)=>{
   const q=new T.Vector3(p.x,p.y+h,p.z).project(cam);
   return Math.abs(q.z)<1&&Math.hypot(rect.left+rect.width*(1+q.x)/2-e.clientX,rect.top+rect.height*(1-q.y)/2-e.clientY)<r
  };
  let stationHit;const a=near(),dog=dogs.mine;
  const score153=p=>{
   const q=new T.Vector3(p.x,p.y+.42,p.z).project(cam);
   return Math.abs(q.z)<1?Math.hypot(rect.left+rect.width*(1+q.x)/2-e.clientX,rect.top+rect.height*(1-q.y)/2-e.clientY):Infinity
  };
  let best153=54;
  if(!room?.preview&&dog?.visible&&(best153=Math.min(best153,score153(dog.position)))<54)stationHit=station('companion','My dog');
  if(!town.petLesson)for(const p of dogs.friends153()){
   const score=score153(p.position);
   if(score<best153){best153=score;stationHit=station('friend153','Give treat',{owner:p.owner})}
  }
  if(stationHit){town.onTap?.(stationHit);return}
  else if(room)stationHit=roomHit(e,rect);
  else if(a?.key){
   const tier=keys.indexOf(a.key);
   if(hit({x:sx[tier]+signOffsets[tier],z:-27.545,y:0},105,2.18)||hit(block.entrance(tier),86,1.2))stationHit=a
  }
  else if(a?.id==='charter518'&&hit(repairPoint,94,1.44))stationHit=a;
  else if(a?.id==='amenity'){
   const q=a.fixture;
   if(hit(q,q.kind==='scope'?64:92,q.kind==='bench'?.6:q.kind==='scope'?1.5:1.08))stationHit=a
  }
  else if(a?.id==='rentals'){
   const spot=({'Surf School':[schoolSpot.x,46.25],'Marina':[-66.12,59.4,.86],'ATV Rentals':till})[a.label];
   if(hit(spot?{x:spot[0],z:spot[1],y:spot[2]||0}:{...rentals,y:0},112,1.35))stationHit=a
  }
  else if(a?.id==='arena'&&hit({x:22,y:0,z:-27.5},160,1.82))stationHit=a;
  else if(a?.id==='tiki'&&hit({x:22,y:0,z:12.37},130,2.15))stationHit=a;
  else if(a?.id==='market'&&hit({x:supplyArc.x,y:2,z:supplyArc.z},122,1.35))stationHit=a;
  else if(a?.id==='person517'&&hit(a,96,1.1))stationHit=a;
  else if(a?.id==='trainer'&&hit({x:petArc.x,y:2,z:petArc.z},115,1))stationHit=a;
  // A mouse down/up without a drag may drink. Never steal a pet, home,
  // trainer, player or menu interaction, and keep touch look independent.
  if(e.pointerType==='mouse'&&e.button===0&&!document.pointerLockElement&&(!stationHit||stationHit.id==='tiki')&&town.sip150){
   const onPeer=[...env.others.values()].some(p=>p.pivot?.visible&&hit(p.pivot.position,50,.98));
   if(!onPeer&&town.sip150())return
  }
  if(stationHit)town.onTap?.(stationHit)
 },{signal,capture:true});
 function dispose(){
  skipEntry();stopped=true;room?.dispose();pip.dispose();bar.dispose();block.dispose();coach.dispose();dogs.dispose()
 }
 return town
}
