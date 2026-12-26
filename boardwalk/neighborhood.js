import {directions} from './directions.js?v=48cf753a';
import * as T from './three.js?v=48cf753a';
import {housesView} from './houses-view.js?v=48cf753a';
import {homeRoom} from './home-room.js?v=48cf753a';
import {companions,lesson,collars,breeds} from './companions.js?v=48cf753a';
import {kiosks} from './layout.js?v=48cf753a';

const keys=['','starter','cottage','beach_house'];
const sx=[0,43,-43,0],sy=[0,0,0,7],sz=-36;
const points={
 starter:[43,-26.2],cottage:[-43,-26.2],beach_house:[0,-26.2],trainer:[-1,22.8],sand:[-9.4,5.6],bait:[12.5,60],welcome:[0,-2.3],
 ...Object.fromEntries(kiosks.map(k=>[k.id,[k.x+1.6*k.s,k.z+1.6*k.c]]))
};
const distance=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z);
const station=(id,label,p)=>({id,label,name:label,town:true,...p});
export function neighborhood(env){
 const {scene,cam,m,me,street,changeRoom,refresh,root,signal}=env;
 const direct=directions(street);
 const block=housesView(scene,{signal,refresh}),coach=lesson(env);
 let room=null,returnTo=null,offset=null,stopped=false,blocked=false;
 const town={near,open,close,tick,dispose,route,collars,breeds,points,
  get room(){return room},
  present(id){return !room?.preview||id===me},
  local:p=>shift(p,-1),world:p=>shift(p,1)
 };
 const dogs=town.dogs=companions(env,town);
 function shift(p,k){
  if(!offset||room?.preview)return p;
  return {...p,x:p.x+k*offset.x,z:p.z+k*sz,y:(p.y||0)+k*offset.y}
 }
 function open(key,preview=false,guest=0){
  const tier=keys.indexOf(key);
  if(tier<1||stopped)return false;
  const next=homeRoom(scene,{tier,x:sx[tier],y:sy[tier],z:sz});
  Object.assign(next,{key,preview,tier});
  const before=returnTo||{...m};
  const p=next.spawn;
  const spawn=[0,.83,-.83,1.7,-1.7,0].map((dx,i)=>({...p,x:p.x+dx,z:p.z-(i===5?.81:0)})).filter(a=>next.valid(a.x,a.z));
  if(!spawn.length||!changeRoom(next,spawn[guest%spawn.length])){next.dispose();return false}
  if(room){block.groups[room.tier].visible=true;room.dispose()}
  room=next;offset={x:sx[tier],y:sy[tier]};returnTo=before;
  block.groups[tier].visible=false;dogs.reset();refresh();return true
 }
 function close(at){
  if(!room)return;
  const a=at&&street.valid(at.x,at.z)?{x:at.x,z:at.z,yaw:at.r??at.yaw??returnTo.yaw}:returnTo;
  block.groups[room.tier].visible=true;room.dispose();room=null;offset=null;returnTo=null;
  changeRoom(null,a);dogs.reset();refresh()
 }
 function near(){
  if(room){
   const closeTo=(a,d)=>distance(a,m)<=d&&Math.abs(m.y-a.y)<1.15;
   if(closeTo(room.exit,1.42))return station('door',room.preview?'End preview':'Leave home');
   if(room.preview)return null;
   if(closeTo(room.vault,1.9))return station('vault',town.owner?'My Vault':'View collection');
   const s=room.slots.filter(p=>closeTo(p,p.kind==='frame'?1.95:1.64)).sort((a,b)=>distance(a,m)-distance(b,m))[0];
   if(s)return station('display',town.owner?'Set display':'View display',{slot:+s.id});
   return null
  }
  if(!town.offPets&&Math.hypot(m.x+2.25,m.z-23)<3.45)return station('trainer','Pet Trainer');
  if(m.z< -22.55&&!town.offHomes){
   for(let i=1;i<4;i++)if(Math.abs(m.x-sx[i])<4.6)return station('house',i===1?'Free studio':i===2?'Cottage':'Beach House',{key:keys[i]})
  }
  return null
 }
 // Path uses the real openings, including the stairs and the street rail.
 function route(key){
  if(room&&key!=='vault'&&key!=='door')return null;
  const a=room?(key==='vault'?room.vault:room.exit):null;
  if(!a&&!points[key])return null;
  const [tx,tz]=a?[a.x,a.z]:points[key];
  const {x,z,hint}=room?{x:tx,z:tz,hint:""}:direct(m,key,tx,tz);
  const vec=new T.Vector3(x,(a?a.y:street.surface(x,z)?.[0]||0)+1.4,z);
  const v=vec.clone().applyMatrix4(cam.matrixWorldInverse);vec.project(cam);
  return {x:vec.x,y:vec.y,angle:Math.atan2(v.x,-v.z),front:v.z<0,meters:Math.round(Math.hypot(tx-m.x,tz-m.z)),hint}
 }
 function tick(t,dt,b){
  blocked=b;coach.tick(t,dt,b);dogs.tick(t,dt);
  if(!town.training||!dogs.mine?.visible||room)return;
  // An unobstructed view at the dog's eye height, above the lesson controls.
  const p=dogs.mine.position,a=Math.atan2(m.x-p.x,m.z-p.z);
  const focus=new T.Vector3(p.x,p.y+.06,p.z);
  for(const d of [.76,-.76,1.25,-1.25,0]){
   const q=new T.Vector3(p.x+1.86*Math.sin(a+d),p.y+1.14,p.z+1.86*Math.cos(a+d));
   if(street.fraction(focus,q,.03)<.98||distance(q,m)<.68)continue;
   cam.position.copy(q);cam.lookAt(focus);cam.updateMatrixWorld();break
  }
 }
 let tap;
 root.addEventListener('pointerdown',e=>{tap=null;if(e.target.tagName!=="CANVAS"||e.button!==0||e.isPrimary===false)return;tap={x:e.clientX,y:e.clientY,id:e.pointerId,t:e.timeStamp}},{signal,capture:true});
 root.addEventListener('pointerup',e=>{
  if(blocked||!tap||tap.id!==e.pointerId||e.timeStamp-tap.t>525||Math.hypot(e.clientX-tap.x,e.clientY-tap.y)>10)return;
  const rect=root.getBoundingClientRect();
  const hit=(p,r,h)=>{
   const q=new T.Vector3(p.x,p.y+h,p.z).project(cam);
   return Math.abs(q.z)<1&&Math.hypot(rect.left+rect.width*(1+q.x)/2-e.clientX,rect.top+rect.height*(1-q.y)/2-e.clientY)<r
  };
  let stationHit;const a=near(),dog=dogs.mine;
  if(!room?.preview&&dog?.visible&&hit(dog.position,54,.42))stationHit=station('companion','My dog');
  else if(a?.key&&hit({x:sx[keys.indexOf(a.key)],z:-27.35,y:0},105,2.18))stationHit=a;
  else if(a?.id==='trainer'&&hit({x:-2.25,y:2,z:23},115,1))stationHit=a;
  if(stationHit)town.onTap?.(stationHit)
 },{signal,capture:true});
 function dispose(){
  stopped=true;room?.dispose();block.dispose();coach.dispose();dogs.dispose()
 }
 return town
}
