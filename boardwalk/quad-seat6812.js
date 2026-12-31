import {unwind737} from './activity-recovery737.js';
// ATV guests inherit the driver's already-interpolated suspension transform.
// Their own pedestrian simulation stays separate from the rental and lap clock.
const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
export function quadSeats6812(o,base){
 const {meId,root,player,others,patrol,signal,m,notice}=o;
 const seats=new Map(),undo=[];
 let near=null,sync=0,pending='',until=0,snap=false,heading=null;
 const packet=(op,data)=>o.send({t:'quad6812',op,...data});
 const actor=id=>id===meId?player:others.get(id);
 const rear=id=>{for(const s of seats.values())if(s.guest===id)return s};
 const guest=()=>rear(meId),occupied=()=>!!guest()||pending==='board';
 const driving=()=>patrol.rented&&patrol.vehicle==='atv'&&!patrol.beaching19&&!patrol.stranded19;
 const stopped=()=>driving()&&patrol.velocity<=.4&&!patrol.state?.air&&!patrol.overtime;
 const prompt=document.createElement('button'),style=document.createElement('style');
 prompt.type='button';prompt.hidden=true;prompt.className='quadSeat6812';
 style.textContent=`
 #bw .quadSeat6812 {position:absolute;left:50%;bottom:max(15%,calc(87px + env(safe-area-inset-bottom)));z-index:6;
  min-height:44px;touch-action:manipulation;width:max-content;max-width:74%;transform:translateX(-50%);padding:11px 18px;color:#fff5dd;background:#0a3048ed;border:1px solid #63dbce;
  border-radius:15px;box-shadow:0 4px 12px #00192955;pointer-events:auto;cursor:pointer;font:bold 14px/1.25 system-ui}
 #bw .quadSeat6812[hidden],#bw .rideHUD12 .atvRear6812[hidden],#bw:has(.quadSeat6812:not([hidden])) .bw-use{display:none}
 #bw .rideHUD12 .atvRear6812{grid-column:1/-1;order:6;min-height:36px;background:#114c57;color:#befded}
 @media(max-width:740px),(pointer:coarse){#bw .quadSeat6812{bottom:32%;font-size:13px}}
 #bw:is(.clear515,.vl-on,:has(.bw-pan,.bw-win,.bws-chat:not([hidden]),.bw-pad-keys)) .quadSeat6812{visibility:hidden}`;
 root.append(style,prompt);
 function request(op,data){
  if(pending&&op!=='leave')return;
  if((op==='board'||op==='open')&&globalThis.BWActivities?.deny('atv',notice))return;
  if(packet(op,data)){pending=op;until=Date.now()+6800}
  else notice('Reconnect to the Boardwalk to continue.')
 }
 function closest(){
  if(!seats.size||!o.ready()||!o.outside())return;
  let owner=null,r=2.8;
  for(const s of seats.values()){
   if(s.owner===meId||s.guest)continue;
   const a=actor(s.owner),p=a?.position,pose=a?.ride518;
   if(!p||a.sea!=='atv'||a.medic515||!pose||pose[8]||Math.abs(pose[0])>45||Math.abs(m.y-pose[5]/200)>.85)continue;
   const d=Math.hypot(m.x-p.x,m.z-p.z);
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
  const own=seats.get(meId);
  button.hidden=!driving()||!own&&patrol.overtime;
  if(button.hidden)return;
  button.disabled=!!pending||!own&&!stopped();
  const label=pending==='open'?'Opening rear seat…':own?.guest?'Drop off passenger':own?'Rear seat open · Close':
   stopped()?'Open rear seat · Free':'Stop to invite a passenger';
  const display=key&&!button.disabled?key+' · '+label:label;
  if(button.textContent!==display)button.textContent=display
 }
 function toggle(){if(seats.has(meId))leave();else if(stopped())request('open')}
 function receive(msg){
  if(msg.t!=='quad6812')return base.receive(msg);
  const before=guest(),driver=seats.get(meId);
  if(msg.op==='error'){pending='';notice(msg.message);return}
  const store=s=>seats.set(s.owner,{...s,until:Date.now()+s.ms});
  if(msg.op==='sync'){
   if(!Array.isArray(msg.all)||msg.all.some(s=>!s?.owner))throw new TypeError('Invalid ATV seats');
   seats.clear();for(const s of msg.all)store(s)
  }
  if(msg.op==='state')store(msg);
  if(msg.op==='remove')seats.delete(msg.owner);
  if(msg.op==='land'){
   pending='';if(before)seats.delete(before.owner);
   // Try both sides of the chassis, including the bridge level. The room
   // anchor is the last grounded centre, so egress never starts mid-jump.
   const {yaw,y}=msg;
   for(const offset of [1.25,-1.25,.88,-.88,0]){
    const x=msg.x+Math.cos(yaw)*offset,z=msg.z+Math.sin(yaw)*offset;
    if(o.support(x,z,y)){o.land({x,z,y,yaw});break}
   }
   notice('Off the ATV.')
  }
  if(!before&&guest()){pending='';snap=true;notice('Rear seat · Your driver controls the ATV.')}
  if(!!before!==!!guest())o.transition();
  if(msg.owner===meId){
   pending='';
   if(!driver?.guest&&msg.guest)notice((actor(msg.guest)?.username||'Passenger')+' joined your ATV.');
   else if(driver?.guest&&!msg.guest)notice('Your passenger hopped off.');
   else if(!driver&&msg.op==='state')notice('Rear seat open. A nearby player can hop on.')
  }
 }
 function step(dt,x,z,jump,yaw){
  const now=Date.now();
  if(pending&&now>until){pending='';sync=0}
  if(now>=sync&&o.outside())sync=now+(packet('sync')?9000:1300);
  if(seats.has(meId)&&!driving()&&!pending)leave();
  const s=guest(),a=s&&actor(s.owner);
  if(a){
   if(snap){yaw=a.face;snap=false}
   else if(heading!=null)yaw+=Math.atan2(Math.sin(a.face-heading),Math.cos(a.face-heading));
   heading=a.face
  }else heading=null
  near=!s&&!pending&&closest();
  prompt.hidden=!(s||near)||!o.outside();prompt.disabled=!!pending;
  if(!prompt.hidden){
   const name=actor(s?s.owner:near)?.username||'ATV';
   const seconds=s?Math.ceil((s.until-now)/1000):0;
   const clock=seconds>0?Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0'):'Overtime';
   const key=globalThis.BWPad?.hint('interact','E')??'E';
   const label=(key?key+' · ':'')+(s?'Hop off · '+name+' · '+clock:'Ride with '+name+' · Free');
   if(prompt.textContent!==label)prompt.textContent=label
  }
  return base.step(dt,x,z,jump,yaw)
 }
 function pre(a){
  const normal=base.pre(a),s=rear(a.id),data=a.model?.group?.userData;
  if(!s){if(data?.ride518?.rear6812)delete data.ride518;return normal}
  const d=actor(s.owner),motion=d===player?patrol.state:d?.state518||d?.model?.group?.userData.ride518;
  if(data)data.ride518={rear6812:true,speed:motion?.speed||0,lean:motion?.lean||0,compression:motion?.compression||0};
  a.model?.surf?.('atv',0);return {walk:0}
 }
 function seatFrame(){
  for(const s of seats.values()){
   if(!s.guest)continue;
   const d=actor(s.owner),a=actor(s.guest);
   if(!d||!a)continue;
   const pos=a.position.clone(),rot=a.pivot.rotation.clone(),face=a.face,visible=a.spot.visible;
   undo.push(()=>{a.position.copy(pos);a.pivot.rotation.copy(rot);a.face=face;a.spot.visible=visible});
   a.position.set(0,.168,-.714).applyQuaternion(d.pivot.quaternion).add(d.position);
   a.pivot.rotation.copy(d.pivot.rotation);a.face=d.face;a.spot.visible=false
  }
 }
 function restore(){unwind737(undo,o,'quad');base.restore()}
 function recover737(){
  if(!occupied())return base.recover737();
  const s=guest();
  if(s)seats.delete(s.owner);
  pending='';sync=Date.now()+2000;snap=false;heading=near=null;prompt.hidden=true;
  o.transition();notice('Ride interrupted. Checking your seat.')
 }
 function place(cam,yaw,pitch,radius){
  if(!guest())return base.place(cam,yaw,pitch,radius);
  const focus=player.position.clone();focus.y+=1.03;
  const range=clamp((radius||4)*1.52,2.6,13),tilt=clamp(pitch+.12,.08,1.28),dist=Math.cos(tilt)*range;
  const eye=focus.clone();eye.x-=Math.sin(yaw)*dist;eye.z+=Math.cos(yaw)*dist;eye.y+=range*Math.sin(tilt);
  eye.lerp(focus,1-clamp(o.fraction(focus,eye),.16,1));
  cam.position.copy(eye);cam.lookAt(focus);cam.updateMatrixWorld();return true
 }
 signal.addEventListener('abort',()=>{restore();prompt.remove();style.remove()},{once:true});
 return {...base,recover737,step,pre,seatFrame,place,restore,receive,driverButton,toggle,
  extendQuad:()=>{if(seats.has(meId))packet('extend')},
  busy:()=>occupied()||base.busy(),riding:a=>!!rear(a.id)||base.riding(a),
  interacting:()=>!!near||occupied()||base.interacting(),ask:()=>board()||base.ask(),
  primary:()=>occupied()?leave():base.primary(),
  command:action=>occupied()?(action==='end'&&leave()):base.command(action),
  reset:()=>{seats.clear();pending='';sync=0;snap=false;near=null;prompt.hidden=true;base.reset()}
 }
}
