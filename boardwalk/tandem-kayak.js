// The rental kayak as a real double. The renter steers from the stern and
// one friend can paddle in the bow for free. The room owns the bow seat.
//
// TANDEM is the only switch. Leave it false until the room answers the
// 'kayak2' messages. While it is false the old single kayak is untouched,
// no message is ever sent and none of this code changes a pose.
export const TANDEM=false;

import * as T from './three.js?v=18a1fb25';
import {unwind737} from './activity-recovery737.js';
import {shoreDepth} from './shore-depth20.js';
import {rideWater} from './seas.js';
import {tandemKayak,SEAT} from './tandem-art.js';
export {tandemKayak};

const {sin,cos,hypot,atan2,min,max,PI}=Math;
const clamp=(x,a,b)=>max(a,min(b,x)),smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
const angle=(a,b)=>atan2(sin(b-a),cos(b-a));
// Probe a point behind the fine bow against the same water mask as the
// stern. A bow that is already inside a line may always be backed out.
const reach=2.5;
export function bowClear(s,heading,water,x=s.x,z=s.z){
 return water(x+sin(s.yaw)*reach,z-cos(s.yaw)*reach,'kayak')||
  !water(s.x+sin(heading)*reach,s.z-cos(heading)*reach,'kayak')
}
export function tandemSeats(o,base){
 if(!TANDEM)return base;
 const {meId,root,player,others,patrol,signal,m,notice}=o;
 const seats=new Map(),leaving=new Map(),undo=[];
 let near=null,sync=0,pending='',until=0,snap=false,heading=null,lost=0,landed=0;
 const packet=(op,data)=>o.send({t:'kayak2',op,...data});
 const actor=id=>id===meId?player:others.get(id);
 const bow=id=>{for(const s of seats.values())if(s.guest===id)return s};
 const guest=()=>bow(meId),occupied=()=>!!guest()||pending==='board';
 const driving=()=>patrol.rented&&patrol.vehicle==='kayak';
 const stopped=()=>driving()&&patrol.velocity<=.6&&!patrol.state?.air&&!patrol.overtime;
 const prompt=document.createElement('button');
 // Same button, size and place as the ATV's free seat.
 prompt.type='button';prompt.hidden=true;prompt.className='quadSeat6812';
 root.append(prompt);
 const A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3(),Q=new T.Quaternion(),R=new T.Quaternion(),up=new T.Vector3(0,1,0);
 function request(op,data){
  if(pending&&op!=='leave')return;
  if((op==='board'||op==='open')&&globalThis.BWActivities?.deny('kayak',notice))return;
  if(packet(op,data)){pending=op;until=Date.now()+6800}
  else notice('Reconnect to the Boardwalk to continue.')
 }
 function closest(){
  if(!seats.size||!o.outside()||!o.ready()&&!o.swimming()||m.y>1.1)return;
  let owner=null,r=2.8;
  for(const s of seats.values()){
   if(s.owner===meId||s.guest)continue;
   const a=actor(s.owner),p=a?.position,pose=a?.ride518;
   if(!p||a.sea!=='kayak'||!pose||Math.abs(pose[0])>75)continue;
   // Reach either seat, from the sand or from the water.
   const S=sin(a.face),K=-cos(a.face),t=clamp((m.x-p.x)*S+(m.z-p.z)*K,-.6,SEAT);
   const d=hypot(m.x-p.x-S*t,m.z-p.z-K*t);
   if(d<r){owner=s.owner;r=d}
  }
  return owner
 }
 function board(){
  const owner=closest();if(!owner)return false;
  request('board',{owner});return true
 }
 function leave(){if(!pending)request('leave')}
 prompt.onclick=()=>guest()?leave():board();
 function driverButton(button,key){
  if(!driving())return base.driverButton(button,key);
  const own=seats.get(meId);
  button.hidden=!own&&patrol.overtime;
  if(button.hidden)return;
  button.disabled=!!pending||!own&&!stopped();
  const label=pending==='open'?'Opening front seat…':own?.guest?'Drop off passenger':own?'Front seat open · Close':
   stopped()?'Open front seat · Free':'Stop to invite a passenger';
  if(button.textContent!==label)button.textContent=label
 }
 function toggle(){
  if(!driving())return base.toggle();
  if(seats.has(meId))leave();else if(stopped())request('open')
 }
 // Start of a boarding: walk or swim alongside, then step in.
 function arrive(s){
  const a=actor(s.guest),d=actor(s.owner);
  if(!a||!d)return;
  const from=a.position.clone(),far=from.distanceTo(d.position);
  if(far>9)return;
  s.trip={at:Date.now(),from,swim:a===player?o.swimming():a.sea==='swim',side:0,walk:0,hop:680}
 }
 function depart(s){
  if(s?.guest&&s.seen)leaving.set(s.guest,{at:Date.now(),p:s.p,q:s.q})
 }
 function store(msg,first){
  const old=seats.get(msg.owner),s={owner:msg.owner,guest:msg.guest||null,until:Date.now()+msg.ms};
  if(old&&old.guest===s.guest)for(const k of ['trip','p','q','seen','ride'])s[k]=old[k];
  else{
   depart(old);
   s.p=new T.Vector3();s.q=new T.Quaternion();
   s.ride={tandem:'bow',speed:0,lean:0,y:0,compression:0,pitch:0,bank:0,cycle23:0,pull23:0};
   if(s.guest){leaving.delete(s.guest);if(!first)arrive(s)}
  }
  seats.set(s.owner,s)
 }
 function drop(owner){depart(seats.get(owner));seats.delete(owner)}
 // Slip off beside the bow seat: into the water, or onto the sand when
 // the hull lies against the beach.
 function land(x,z,yaw){
  const S=sin(yaw),K=cos(yaw),X=x+S*SEAT,Z=z-K*SEAT;
  for(const side of [.95,-.95,1.35,-1.35]){
   const px=X+K*side,pz=Z+S*side;
   if(pz<=60.05){
    if(o.support(px,pz,0)){o.land({x:px,y:0,z:pz,yaw});landed=Date.now();return}
   }else if(rideWater(px,pz)){o.land({x:px,y:0,z:pz,yaw,wet:true});landed=Date.now();return}
  }
  o.land({x,y:0,z,yaw,wet:z>60.05});landed=Date.now()
 }
 // The driver vanished or the seat closed without a landing. Get off where
 // the kayak was last seen, never back at the launch.
 function bail(s){
  drop(s.owner);lost=0;
  if(!s.seen)return;
  B.set(0,0,1).applyQuaternion(s.q);
  const yaw=atan2(B.x,-B.z);
  land(s.p.x-sin(yaw)*SEAT,s.p.z+cos(yaw)*SEAT,yaw)
 }
 function receive(msg){
  if(msg.t!=='kayak2')return base.receive(msg);
  const before=guest(),driver=seats.get(meId);
  if(msg.op==='error'){pending='';notice(msg.message);return}
  if(msg.op==='sync'){
   if(!Array.isArray(msg.all)||msg.all.some(s=>!s?.owner))throw new TypeError('Invalid kayak seats');
   for(const id of [...seats.keys()])if(!msg.all.some(s=>s.owner===id))drop(id);
   for(const s of msg.all)store(s,!seats.has(s.owner))
  }
  if(msg.op==='state'){if(!msg.owner)throw new TypeError('Invalid kayak seat');store(msg)}
  if(msg.op==='remove')drop(msg.owner);
  if(msg.op==='land'){
   pending='';if(before)drop(before.owner);
   if((before||Date.now()-landed>4000)&&[msg.x,msg.z,msg.yaw].every(Number.isFinite))land(msg.x,msg.z,msg.yaw);
   if(before)notice('Off the kayak.')
  }else if(before&&!guest()){
   // The seat can stay open for somebody else after this rider steps off.
   const open=seats.get(before.owner);pending='';bail(before);
   if(open)seats.set(open.owner,open);
   notice('Off the kayak.')
  }
  if(!before&&guest()){pending='';snap=true;notice('Front seat · Your friend steers. You set the stroke together.')}
  if(!!before!==!!guest())o.transition();
  if(msg.owner===meId){
   pending='';
   if(!driver?.guest&&msg.guest)notice((actor(msg.guest)?.username||'Passenger')+' joined your kayak.');
   else if(driver?.guest&&!msg.guest)notice('Your passenger hopped off.');
   else if(!driver&&msg.op==='state')notice('Front seat open. A nearby player can hop on.')
  }
 }
 function step(dt,x,z,jump,yaw){
  const now=Date.now();
  if(pending&&now>until){pending='';sync=0}
  if(now>=sync&&o.outside())sync=now+(packet('sync')?9000:1300);
  if(seats.has(meId)&&!driving()&&!pending)leave();
  const s=guest(),a=s&&actor(s.owner);
  if(a?.position){
   lost=0;
   if(snap){yaw=a.face;snap=false}
   else if(heading!=null)yaw+=angle(heading,a.face);
   heading=a.face
  }else heading=null;
  if(s&&!a){lost+=dt;if(lost>3){packet('leave');bail(s);o.transition();notice('Off the kayak.')}}
  near=!s&&!pending&&closest();
  prompt.hidden=!(s||near)||!o.outside();prompt.disabled=!!pending;
  if(!prompt.hidden){
   const name=actor(s?s.owner:near)?.username||'Kayak';
   const seconds=s?Math.ceil((s.until-now)/1000):0;
   const clock=seconds>0?Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0'):'Overtime';
   const key=globalThis.BWPad?.hint('interact','E')??'E';
   const label=(key?key+' · ':'')+(s?'Hop off · '+name+' · '+clock:'Ride with '+name+' · Free');
   if(prompt.textContent!==label)prompt.textContent=label
  }
  return base.step(dt,x,z,jump,yaw)
 }
 // 0 while still alongside, then 0 to 1 over the step into the seat.
 function seated(s,now){
  const j=s.trip;if(!j)return 1;
  const t=(now-j.at-j.walk)/j.hop;
  if(t>=1){s.trip=null;return 1}
  return max(0,t)
 }
 function pre(a){
  const normal=base.pre(a),s=bow(a.id),data=a.model?.group?.userData;
  if(data){if(s||leaving.has(a.id))data.placed=true;else if(data.placed)delete data.placed}
  if(!s){if(data?.ride518?.tandem==='bow')delete data.ride518;return normal}
  const d=actor(s.owner),motion=d?.model?.group?.userData.ride518;
  if(!seated(s,Date.now())&&s.trip){
   if(data?.ride518?.tandem==='bow')delete data.ride518;
   if(s.trip.swim){a.model?.surf?.('swim',performance.now()/1000);return {walk:0}}
   a.model?.surf?.('idle',0);return {walk:s.trip.walk?2.1:0}
  }
  const r=s.ride;
  if(motion){
   for(const k of ['speed','lean','y','compression','pitch','bank'])r[k]=motion[k]||0;
   // The bow blade leads by a few hundredths and the stern follows it.
   r.cycle23=(motion.cycle23||0)+.13;r.pull23=motion.pull23||0
  }
  if(data)data.ride518=r;
  a.model?.surf?.('kayak',0);return {walk:0}
 }
 function hold(a){
  const pos=a.position.clone(),rot=a.pivot.rotation.clone(),face=a.face,visible=a.spot.visible;
  undo.push(()=>{a.position.copy(pos);a.pivot.rotation.copy(rot);a.face=face;a.spot.visible=visible});
  a.spot.visible=false
 }
 function seatFrame(){
  base.seatFrame?.();
  const now=Date.now();
  for(const s of seats.values()){
   const d=actor(s.owner),craft=d?.pivot?.userData.tandem;
   if(!s.guest){craft?.bow(null,0);continue}
   const a=actor(s.guest);
   if(!d?.pivot||!a?.pivot)continue;
   hold(a);
   A.set(0,0,SEAT).applyQuaternion(d.pivot.quaternion).add(d.position);Q.copy(d.pivot.quaternion);
   s.p.copy(A);s.q.copy(Q);s.seen=true;
   const j=s.trip;let u=1;
   if(j){
    // Work in the hull's frame, so a drifting kayak is still met alongside.
    const c=cos(d.face),k=sin(d.face),dx=j.from.x-d.position.x,dz=j.from.z-d.position.z;
    const X=dx*c+dz*k,Z=dx*k-dz*c;
    if(!j.side){
     j.side=X<0?-1:1;
     j.viaZ=clamp(Z,-1.7,SEAT);j.one=hypot(X-j.side*.86,Z-j.viaZ);j.two=SEAT-j.viaZ;
     j.walk=clamp((j.one+j.two)/2.1*1000,0,2900)
    }
    u=seated(s,now);
    const total=max(.01,j.one+j.two),w=clamp((now-j.at)/max(1,j.walk),0,1)*total;
    const e=j.one?clamp(w/j.one,0,1):1,f=j.two?clamp((w-j.one)/j.two,0,1):1;
    const lx=X+(j.side*.86-X)*e,lz=Z+(j.viaZ-Z)*e+(SEAT-j.viaZ)*f;
    B.set(d.position.x+lx*c+lz*k,0,d.position.z+lx*k-lz*c);
    B.y=j.swim?j.from.y:-min(.62,shoreDepth(B.z));
    // Turn from the walk to the bow over the step in.
    const vx=f>0?0:j.side*.86-X,vz=f>0?1:j.viaZ-Z,go=atan2(vx*c+vz*k,vx*k-vz*c);
    j.yaw??=PI-a.face;j.yaw+=angle(j.yaw,go)*(1-Math.exp(-(now-(j.last||now))/70));j.last=now;
    R.setFromAxisAngle(up,j.yaw);
    const h=smooth(u);
    A.lerpVectors(B,C.copy(A),h);A.y+=.2*sin(PI*u);Q.slerpQuaternions(R,C.lengthSq()?d.pivot.quaternion:R,h)
   }
   a.position.copy(A);a.pivot.quaternion.copy(Q);a.face=u<.5&&j?PI-j.yaw:d.face;
   craft?.bow(s.ride.paddle23,j?clamp((u-.55)/.45,0,1):1);
   if(j&&u>=1)s.trip=null
  }
  for(const [id,j] of leaving){
   const a=actor(id),t=(now-j.at)/460;
   if(t>=1||!a?.pivot){leaving.delete(id);continue}
   if(a.position.distanceTo(j.p)>4.5)continue;
   const w=1-smooth(t);hold(a);
   R.copy(a.pivot.quaternion);a.position.lerp(j.p,w);a.position.y+=.24*sin(PI*t);
   a.pivot.quaternion.slerpQuaternions(R,j.q,w)
  }
 }
 function restore(){unwind737(undo,o,'kayak');base.restore()}
 function recover737(){
  if(!occupied())return base.recover737();
  const s=guest();
  if(s)bail(s);
  pending='';sync=Date.now()+2000;snap=false;heading=near=null;prompt.hidden=true;
  o.transition();notice('Ride interrupted. Checking your seat.')
 }
 function place(cam,yaw,pitch,radius){
  const s=guest();
  if(!s)return base.place(cam,yaw,pitch,radius);
  // Frame both paddlers. The pair and the bow stay in view when upright.
  const focus=player.position.clone(),d=actor(s.owner);
  if(d?.position&&!s.trip){focus.x+=(d.position.x-focus.x)*.4;focus.z+=(d.position.z-focus.z)*.4}
  focus.y+=.92;
  const range=clamp((radius||4)*1.55*(cam.aspect<.88?1.16:1),2.6,13),tilt=clamp(pitch+.12,.08,1.28),dist=cos(tilt)*range;
  const eye=focus.clone();eye.x-=sin(yaw)*dist;eye.z+=cos(yaw)*dist;eye.y+=range*sin(tilt);
  eye.lerp(focus,1-clamp(o.fraction(focus,eye),.16,1));
  cam.position.copy(eye);cam.lookAt(focus);cam.updateMatrixWorld();return true
 }
 signal.addEventListener('abort',()=>{restore();prompt.remove()},{once:true});
 return {...base,tandem:true,recover737,step,pre,seatFrame,place,restore,receive,driverButton,toggle,
  extendQuad:()=>{if(seats.has(meId))packet('extend');else base.extendQuad?.()},
  busy:()=>occupied()||base.busy(),riding:a=>!!bow(a.id)||base.riding(a),
  interacting:()=>!!near||occupied()||base.interacting(),ask:()=>board()||base.ask(),
  primary:()=>occupied()?leave():base.primary(),
  command:action=>occupied()?(action==='end'&&leave()):base.command(action),
  reset:()=>{
   const s=guest();if(s)bail(s);
   seats.clear();leaving.clear();pending='';sync=0;snap=false;near=null;lost=0;prompt.hidden=true;base.reset()
  }
 }
}
