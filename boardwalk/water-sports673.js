import {BWPad} from './pad.js?v=430d7eecf9';
import {aim673,inside673} from './cannon-zone673.js';
import {cannonArt673} from './cannon-art673.js';
import {soaked673} from './soaked673.js';
import {parasailArt673,frameSail673} from './parasail-art673.js';
import {roomTime518} from './waves518.js';
import {parasailPath673} from './parasail-path673.js';

const clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
const label=(s)=>s<0?'North beach':s>0?'South beach':'Parasailing';
const css=`
#bw:has(.ws673 .live:not([hidden])) :is(.shell18,.tracker18,.quick63,.tools65,.bw6-shop,.bw-use,.rideHUD12,.camera63,.owner20,.t14-arrow,.bw512-use,.bw-punch658,.punch658,.nav148-track,.bw-top,.bw-hint,.bw-chat,.crew20){visibility:hidden!important;pointer-events:none!important}
.ws673,.ws673 *{box-sizing:border-box;user-select:none;touch-action:none;-webkit-tap-highlight-color:transparent}
.ws673{position:absolute;inset:0;z-index:6;pointer-events:none;color:#effaff;font:600 14px/1.28 system-ui,sans-serif}
.ws673 [hidden],.ws673[hidden]{display:none!important}
.ws673 button,.rent673 button{cursor:pointer;pointer-events:auto;border:1px solid #92e7f966;border-radius:15px;box-shadow:0 3px 14px #00152854;background:#082844ee;color:#fff;min-height:46px;font:700 15px/1.2 system-ui,sans-serif;padding:10px 16px}
.ws673 button:focus-visible,.rent673 button:focus-visible{outline:3px solid white;outline-offset:3px}
.ws673 button:active{filter:brightness(1.18)}
.ws673 .gold,.rent673 .gold{color:#0c243a;background:linear-gradient(#fff4b9,#ffcd58);border-color:#ffe7a2}
.ws673 .open{position:absolute;left:50%;bottom:clamp(142px,22%,210px);transform:translateX(-50%);white-space:nowrap;border-radius:30px}
.ws673 .open span{font-size:13px;opacity:.85}
.ws673 kbd{border:1px solid currentColor;border-radius:6px;padding:2px 6px;font:inherit;font-size:12px;margin-left:5px}
.ws673 .cluster{position:absolute;top:max(14px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);background:linear-gradient(125deg,#041d34f5,#104564f5);border:1px solid #83d2e977;border-radius:18px;box-shadow:0 6px 18px #00132644;display:grid;grid-template-columns:auto auto;gap:5px 22px;padding:11px 18px;min-width:244px;font-variant-numeric:tabular-nums}
.ws673 .cluster strong{font-size:16px;letter-spacing:-.02em}
.ws673 time{color:#ffdf84;justify-self:end;font-size:17px}
.ws673 .detail{grid-column:1/-1;display:flex;align-items:center;gap:5px;color:#c5f5ff;font-size:13px}
.ws673 .detail i{height:6px;flex:1;background:#55e2ff;border-radius:3px}
.ws673 .detail i.empty{background:#d8f6ff30;min-height:0;min-width:0;border:0;padding:0;margin:0}
.ws673 .aim{position:absolute;inset:0;pointer-events:auto;cursor:crosshair}
.ws673 .dot{position:absolute;top:50%;left:50%;width:30px;height:30px;transform:translate(-50%,-50%);border:2px solid white;box-shadow:0 0 0 1px #002f50aa,0 1px 6px #001022aa,inset 0 0 3px #00364fbb;border-radius:50%}
.ws673 .dot::after{content:"";position:absolute;inset:10px;background:white;border-radius:50%;box-shadow:0 0 3px #032337}
.ws673 .dot.hit{border-color:#ffdb65;box-shadow:0 0 18px #feca42}
.ws673 .action{position:absolute;right:max(14px,env(safe-area-inset-right));bottom:max(108px,env(safe-area-inset-bottom));min-width:88px;min-height:65px;font-size:17px}
.ws673 .action:disabled{filter:saturate(.4);opacity:.86}
.ws673 .leave{position:absolute;bottom:112px;left:max(15px,env(safe-area-inset-left));background:#091f35df}
.ws673 .hint{position:absolute;bottom:16%;left:50%;transform:translateX(-50%);text-align:center;padding:8px 15px;background:#061b30cb;border:1px solid #a0e2f943;border-radius:18px;font-size:13px}
.rent673{color:#e2f6ff;line-height:1.45;display:grid;gap:16px}
.rent673 .price{background:#102f4d;border:1px solid #45879988;color:#ffdf86;text-align:center;font-size:18px;padding:13px;border-radius:14px;font-weight:700}
.rent673 .gold{min-height:52px}
.rent673 .rider674{overflow-wrap:anywhere;text-align:center;font-size:16px}
.rent673 .timer674{color:#ffde86;font-variant-numeric:tabular-nums;text-align:center}
@media(max-width:650px){.ws673 .cluster{top:max(72px,calc(env(safe-area-inset-top) + 42px));min-width:192px;gap:4px 12px;padding:9px 13px}.ws673 .cluster strong{font-size:14px}.ws673 time{font-size:15px}.ws673 .hint{bottom:26%;width:max-content;max-width:72vw;font-size:12px}.ws673 .open{bottom:28%;font-size:14px;padding:8px 13px}.ws673 .open span{display:block}.ws673 .leave{bottom:118px}.ws673 .action{bottom:113px}}
@media(max-height:680px){.ws673 .hint{bottom:194px}.ws673 .cluster{top:max(10px,env(safe-area-inset-top))}}
@media(max-height:590px){.ws673 .hint{bottom:auto;top:max(96px,calc(env(safe-area-inset-top) + 82px))}}
`;
export function waterSports673(opts){
 const {scene,root,signal,m,meId,player,others,send,notice,audio,openWin,lock,ready,prefs,relocate}=opts;
 const art=cannonArt673(scene,signal),tour=parasailArt673(scene,signal),soaked=soaked673(opts);
 const div=document.createElement('div'),style=document.createElement('style');style.textContent=css;
 div.className='ws673';div.innerHTML='<button class="gold open" hidden>Water cannon <span></span><kbd></kbd></button><div class="live" hidden><div class="aim"></div><div class="cluster"><strong></strong><time></time><div class="detail"></div></div><div class="dot"></div><div class="hint"></div><button class="leave">Exit</button><button class="gold action">Fire</button></div>';
 root.append(div);document.head.append(style);
 const get=sel=>div.querySelector(sel);
 const open=get('.open'),live=get('.live'),trigger=get('.action'),leave=get('.leave'),surface=get('.aim'),hint=get('.hint'),detail=get('.detail'),dot=get('.dot');
 const states={},keys=new Set(),undo=[];
 let local=null,pending=null,pendingAt=0,mount=null,drag=null,flight,orbit=0,pitch=.28,fireAt=0,aimAt=0,lastPad=false,lastBack=false,hitUntil=0,prevUI='',syncAt=0,dirty=false;
 let invitation=null,requested=null,coastUntil=0,ambientAfter=0;
 const seat674=.77;
 const packet=(op,side,more)=>send({t:'water673',op,side,...more});
 const on=(el,ev,fn)=>el.addEventListener(ev,fn,{signal});
 const active=()=>local!=null;
 const close=(manual=false)=>{
  if(!active())return;
  const side=local;local=null;
  if(manual)packet('leave',side);
  if(!side){
   const end=parasailPath673(120).rider;
   const s=states[0];
   const slot=s?.guest?(s.id===meId?-1:1):0;
   relocate({x:end.x+slot*seat674,z:end.z,y:0,yaw:0});
   audio.tour674?.(false,0);
   ambientAfter=roomTime518()+8;
  }
  // A held stick or radial selection must return to centre before walking.
  BWPad.finishWheel((prefs.deadzone||0)/100);
  delete states[side];live.hidden=true;drag=null;keys.clear();lock(false);
  notice(side===0?'Back on the beach':manual?'Cannon released':'Turn complete')
 };
 function near(){
  if(!ready()||pending!=null||active())return null;
  const side=Math.sign(m.x);
  return Math.abs(m.y-3.15)<.27&&Math.abs(m.x)>.15&&Math.hypot(m.x-side*2.4,m.z-29)<2.24?side:null
 }
 function invitable(){
  return Array.from(others.values()).filter(a=>a.id&&a.id!==meId&&!a.removed&&!a.view&&!a.ride518&&
   (!a.sea||a.sea==='idle')&&!Object.values(states).some(s=>s.id===a.id||s.guest===a.id))
   .map(a=>({id:a.id,name:a.username||'Player'})).sort((a,b)=>a.name.localeCompare(b.name))
 }
 function clearOffer(sendReply=false){
  const req=invitation,waiting=pending!=null;
  invitation=requested=null;pending=null;
  // Closing with X or gamepad Back releases the dialog before onClose runs.
  // Re-evaluate movement now that this reservation no longer holds input.
  if(waiting&&!active())lock(false);
  if(!req)return;
  req.win?.close();
  if(sendReply)packet(req.host?'cancel':'decline',0,{token:req.token})
 }
 function showOffer(msg){
  const host=msg.op==='invited';
  if(!msg.token||!msg.guest||!(msg.ms>0)||!(host?msg.id===meId:msg.guest===meId))return;
  if(invitation?.token===msg.token)return;
  if(active()||invitation||!host&&(pending!=null||!ready()||Date.now()<coastUntil)||host&&requested!==msg.guest){
   packet(host?'cancel':'decline',0,{token:msg.token});return
  }
  const name=host?others.get(msg.guest)?.username||'your friend':String(msg.name||'A friend');
  const req=invitation={host,token:msg.token,until:Date.now()+msg.ms};
  pending=0;pendingAt=req.until;
  const panel=document.createElement('div');panel.className='rent673';
  panel.innerHTML='<div class="price"></div><div class="rider674"></div><div class="timer674"></div><button class="gold" data-primary654>Join for free</button><button></button>';
  panel.querySelector('.price').textContent=host?'Tandem · 500 tickets total':'Two minutes · Free for you';
  panel.querySelector('.rider674').textContent=host?
   'Waiting for '+name+' to join. You only pay if they accept.':
   name+' invited you to parasail. Joining takes you to the beach now. '+name+' pays for both of you.';
  req.timer=panel.querySelector('.timer674');
  req.timer.textContent=Math.ceil(msg.ms/1000)+'s left';
  const [yes,no]=panel.querySelectorAll('button');
  no.textContent=host?'Cancel invitation':'Decline';if(host)yes.remove();
  no.onclick=()=>{if(invitation===req)clearOffer(true)};
  const safeAt=performance.now()+500;
  yes.onclick=()=>{
   if(invitation!==req||performance.now()<safeAt||host)return;
   if(Date.now()>=req.until||Date.now()<coastUntil)return clearOffer(true);
   const {token}=req;clearOffer();
   if(!ready()||active()){packet('decline',0,{token});return}
   pending=0;pendingAt=Date.now();
   if(!packet('accept',0,{token})){pending=null;notice('Reconnect to join your friend.');return}
   notice('Getting the boat ready…')
  };
  req.win=openWin({title:'Tandem parasailing',node:panel,onClose:()=>{if(invitation===req)clearOffer(true)}});
  if(!req.win)clearOffer(true)
 }
 function start(side,guest=null){
  if(pending!=null||active())return;
  if(!side&&Date.now()<coastUntil){notice('After firing, wait '+Math.ceil((coastUntil-Date.now())/1000)+'s to parasail.');return}
  pending=side;pendingAt=Date.now();
  if(guest){
   requested=guest;
   if(!packet('invite',0,{guest})){clearOffer();notice('Reconnect to send an invitation.');return}
   notice('Sending invitation…');return
  }
  if(!packet('buy',side)){pending=null;notice('Reconnect to the Boardwalk to book this ride.');return}
  notice(side?'Checking your tickets…':'Checking boat availability…')
 }
 function ask(){
  const side=near();
  if(!side)return false;
  const s=states[side];
  if(s&&s.until>Date.now()){
   if(s.id===meId)start(side);else notice('Cannon in use · '+Math.ceil((s.until-Date.now())/1000)+'s left');
   return true
  }
  const panel=document.createElement('div');panel.className='rent673';
  panel.innerHTML='<div class="price">10 tickets · 6 bursts · 30 seconds</div><div>Spray the sand on '+label(side)+'. A hit knocks someone down, then protects them from both cannons for 30 seconds.</div><div>One turn per minute. Wait 20 seconds after firing to parasail.</div><button class="gold" data-primary654>Start for 10 tickets</button><button>Cancel</button>';
  const win=openWin({title:'Water cannon',node:panel});
  if(!win)return false;
  const [yes,no]=panel.querySelectorAll('button');
  yes.onclick=()=>{if(!panel.isConnected||yes.disabled)return;yes.disabled=true;win.close();start(side)};
  no.onclick=()=>win.close();
  return true
 }
 function enter(s){
  if(active()||s.until<=Date.now())return;
  local=s.side;
  orbit=0;pitch=.28;hitUntil=0;aimAt=0;fireAt=0;dirty=false;prevUI='';
  live.hidden=false;trigger.hidden=dot.hidden=!local;open.hidden=true;
  get('strong').textContent=s.guest?'Tandem flight':label(local);
  lock(true);document.activeElement?.blur?.();
  if(local===0){
   const a=parasailPath673(0).rider;
   relocate({x:a.x,z:a.z,y:0,yaw:Math.PI-a.yaw});
   audio.tour674?.(true,clamp(120-(s.until-Date.now())/1000,0,120));
   detail.textContent='Fitting harness';leave.textContent='End tour';
  }else{
   detail.innerHTML='<span></span>'+('<i></i>'.repeat(6));leave.textContent='Exit';
   s.target=aim673(local,Math.atan2(s.target.z-29,Math.abs(s.target.x)-2.4),Math.hypot(s.target.z-29,Math.abs(s.target.x)-2.4))
  }
 }
 function receive(msg){
  const {op,side,id,x,z,ms}=msg;
  if(op==='error'){
   if(invitation&&msg.token&&msg.token!==invitation.token)return;
   clearOffer();notice(msg.message);return
  }
  if(op==='invited'||op==='offer'){showOffer(msg);return}
  if(op==='solo'&&side===0&&id&&ms>0){
   const old=states[0],seat=old?.guest===id?seat674:-seat674;
   if(local===0&&msg.exited===meId)close();
   else if(local===0&&id===meId){get('strong').textContent='Parasailing';notice('Your friend returned to shore. Enjoy the rest of the flight!')}
   states[0]={side:0,id,until:Date.now()+ms,seat,soloAt:Date.now()};
   return
  }
  if(![-1,0,1].includes(side))return;
  if(op==='end'){
   if(local===side)close();
   if(!side)ambientAfter=roomTime518()+8;
   delete states[side];return
  }
  if(op==='aim'){
   if(states[side]?.id===id&&inside673(side,x,z)&&local!==side)states[side].target={x,y:.85,z};
   return
  }
  if(!['state','start','burst'].includes(op)||!Number.isFinite(ms)||!id)return;
  const now=Date.now(),old=states[side],mine=id===meId||!side&&msg.guest===meId;
  if(op==='burst'&&mine)coastUntil=now+20000;
  const s=states[side]={side,id,guest:msg.guest||null,left:msg.left,until:now+ms,occupied:true,target:old&&local===side?old.target:{x,y:.85,z}};
  if(mine&&(op==='start'||op==='state'&&(pending===side||side===0&&!active()))){
   clearOffer();enter(s);
   if(op==='start'){
    if(Number.isInteger(msg.tickets))notice(msg.tickets.toLocaleString()+' tickets left');
    window.BWBag?.refresh?.()
   }
  }
  if(op==='burst'){
   const q={x,z,y:.85},ear=(a,b)=>Math.max(0,1-Math.hypot(m.x-a,m.z-b)/30);
   art.burst(side,q);audio.water673?.(false,Math.max(ear(2.4*side,29),ear(x,z)*.56));
   setTimeout(()=>{
    if(signal.aborted)return;
    let struck=false;
    for(const h of msg.hits||[])if(soaked.hit(h)){struck=true;art.splash({x:h.x,z:h.z,y:1.12})}
    if(struck||msg.hits?.length){
     audio.water673?.(true,mine?.80:ear(x,z));
     if(mine)hitUntil=Date.now()+640
    }
   },140)
  }
 }
 function fire(){
  if(!local||!ready(true)||Date.now()<fireAt)return;
  const s=states[local];if(!s||s.left<1||s.until<=Date.now())return;
  const {x,z}=s.target;
  const crowd=soaked.targets().filter(a=>Math.hypot(x-a.x,z-a.z)<=2.35).slice(0,10).map(a=>[a.slot,a.x,a.z]);
  if(packet('fire',local,{x,z,crowd}))fireAt=Date.now()+1220
 }
 function steer(dx,dy){
  if(!active()||!ready(true))return;
  if(!local){orbit-=dx;pitch=clamp(pitch+dy*.65,-.09,.92);return}
  const s=states[local],t=s.target;
  s.target=aim673(local,t.angle+local*dx,t.range-dy*10);dirty=true
 }
 on(open,'click',ask);
 on(leave,'click',()=>close(true));on(trigger,'click',fire);
 // A touch that ends a pan can suppress the next synthetic click on iOS.
 // Fire at contact, with fireAt deduplicating the subsequent click.
 on(trigger,'pointerdown',e=>{
  if(e.pointerType==='touch'&&!trigger.disabled){e.preventDefault();fire()}
 });
 on(surface,'pointerdown',e=>{
  if(!active()||e.button!==0)return;
  e.preventDefault();surface.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY};
  if(e.pointerType==='mouse')fire()
 });
 on(surface,'pointermove',e=>{
  if(!active()||e.pointerType!=='mouse'&&drag?.id!==e.pointerId)return;
  const dx=drag?e.clientX-drag.x:e.movementX,dy=drag?e.clientY-drag.y:e.movementY;
  if(drag){drag.x=e.clientX;drag.y=e.clientY}
  const gain=e.pointerType==='mouse'?.0032*(.5+prefs.mouse/100):.0058*(.5+prefs.touch/100);
  if(Math.abs(dx)+Math.abs(dy)<180)steer(dx*gain,dy*gain)
 });
 for(const ev of ['pointerup','pointercancel','lostpointercapture'])on(surface,ev,()=>{drag=null});
 on(window,'blur',()=>{keys.clear();drag=null});
 on(window,'keyup',e=>keys.delete(e.code));
 on(window,'keydown',e=>{
  if(!active()||!ready(true)||e.altKey||e.ctrlKey||e.metaKey||e.target.closest?.('input,textarea,select,[contenteditable=true]'))return;
  if(!['Space','Escape','KeyW','KeyS','KeyA','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.code))return;
  e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;
  if(e.code==='Escape')close(true);else if(e.code==='Space')fire();else keys.add(e.code)
 });
 function update(dt){
  const now=Date.now();
  soaked.tick();
  if(syncAt===0&&packet('sync',0))syncAt=now;
  if(invitation){
   const seconds=Math.ceil((invitation.until-now)/1000);
   if(seconds<=0){clearOffer(true);notice('Invitation expired.')}
   else if(invitation.seconds!==seconds){invitation.seconds=seconds;invitation.timer.textContent=seconds+'s left'}
  }
  if(pending!=null&&now-pendingAt>15500){clearOffer();notice('Connection interrupted. Check your booking.');packet('sync',0)}
  for(const s of Object.values(states))if(s.until<=now){
   if(s.side===local)close();else delete states[s.side];
   if(!s.side)ambientAfter=roomTime518()+8
  }
  const pad=BWPad.current(),gp=BWPad.mode()==='pad',touch=BWPad.mode()==='touch'||!gp&&matchMedia('(pointer:coarse)').matches;
  const pressed=!!pad?.buttons?.[7]?.pressed,back=!!pad&&BWPad.pressed('back',pad);
  mount=near();open.hidden=!mount;
  if(mount){
   const s=states[mount],ui=(s?s.id===meId?'Resume':'In use':'10 tickets')+'|'+(gp?BWPad.prompt('interact'):touch?'':'E');
   if(ui!==prevUI){
    prevUI=ui;const [price,key]=ui.split('|');
    open.querySelector('span').textContent=price;
    const k=open.querySelector('kbd');k.hidden=!key;k.textContent=key
   }
  }
  if(active()&&ready(true)){
   const key=(a,b)=>+(keys.has('Key'+a)||keys.has('Arrow'+b));
   const axis=i=>{const v=pad?.axes?.[i]||0,d=prefs.deadzone/100;return Math.abs(v)>d?Math.sign(v)*(Math.abs(v)-d)/(1-d):0};
   const dx=key('D','Right')-key('A','Left')+axis(2),dy=key('S','Down')-key('W','Up')+axis(3);
   if(dx||dy)steer(dx*dt*1.33,dy*dt*1.36);
   if(dirty&&local&&now>=aimAt){
    const t=states[local].target;
    if(packet('aim',local,{x:t.x,z:t.z})){aimAt=now+75;dirty=false}
   }
   if(back&&!lastBack)close(true);else if(pressed&&!lastPad)fire()
  }else keys.clear();
  lastBack=back;lastPad=pressed;
  if(active()){
   const s=states[local],left=Math.ceil((s.until-now)/1000),time=Math.floor(left/60)+':'+('0'+left%60).slice(-2);
   const ui=[time,gp,touch,s.left,now<fireAt,now<hitUntil,flight?.phase].join('|');
   if(ui!==prevUI){
    prevUI=ui;get('time').textContent=time;
    const backKey=gp?BWPad.prompt('back'):touch?'':'Esc';
    leave.textContent=(local?'Exit':s.guest?'Leave tour':'End tour')+(backKey?' · '+backKey:'');
    hint.hidden=local===0&&left<113;
    hint.textContent=local?(gp?'Right stick to aim · RT / R2 to fire':touch?'Drag to aim · Tap Fire':'Mouse or WASD to aim · Click or Space to fire'):(gp?'Right stick to look around':touch?'Drag to look around':'Move the mouse to look around');
    if(local){
     trigger.textContent=s.left===0?'Empty':now<fireAt?'Refilling':'Fire';
     trigger.disabled=s.left===0||now<fireAt;
     detail.querySelector('span').textContent=s.left+' / 6';
     detail.querySelectorAll('i').forEach((e,i)=>e.classList.toggle('empty',i>=s.left));
     dot.classList.toggle('hit',hitUntil>now)
    }else detail.textContent=flight?.phase||'Fitting harness'
   }
  }
  // Idle tours follow the room epoch, without consuming a reservation.
  // A paid state immediately swaps the NPC out of this same physical rig.
  const ride=states[0],clock=roomTime518(),phase=clock%146;
  const ambient=!ride&&clock>=ambientAfter&&phase<120;
  flight=parasailPath673(ride?clamp(120-(ride.until-now)/1000,0,120):ambient?phase:-1);
  flight.ambient=ambient;flight.duo=!!ride?.guest;
  flight.seat=flight.duo?-seat674:ride?.soloAt?ride.seat*(1-clamp((now-ride.soloAt)/570,0,1))**2:0;
  tour.tick(dt,flight);art.tick(dt,states)
 }
 function pose(a){
  const data=a.model?.group?.userData;if(!data)return;
  delete data.mount673;
  for(const s of Object.values(states))if((s.id===a.id||s.guest===a.id)&&(s.side!==0||flight?.active)){
   data.mount673=s.side?{side:s.side}:{side:0,lift:flight.inflate,bank:flight.rider.bank};
   break
  }
 }
 function place(cam,inside){
  if(inside)return false;
  for(const s of Object.values(states))for(const id of (s.guest?[s.id,s.guest]:[s.id])){
   const a=id===meId?player:others.get(id);
   if(!a||a.removed||a.punchRecoil669||!s.side&&!flight?.active)continue;
   // Restoring a quaternion can re-express XYZ yaw using π on X and Z.
   // Ordinary locomotion only updates Y, so preserve the exact Euler frame.
   const p=a.pivot,old=p.position.clone(),rotation=p.rotation.clone(),vis=p.visible,shadow=a.spot.visible;
   undo.push(()=>{p.position.copy(old);p.rotation.copy(rotation);p.visible=vis;a.spot.visible=shadow});
   p.visible=true;
   if(!s.side){
    const r=flight.rider;
    const off=id===s.id?flight.seat:-flight.seat,span=off*Math.cos(r.bank);
    p.position.set(r.x+span*Math.cos(r.yaw),r.y+off*Math.sin(r.bank),r.z-span*Math.sin(r.yaw));
    p.rotation.set(0,r.yaw,r.bank,'YXZ');a.spot.visible=r.y<.16;
    if(local===0&&id===meId){
     frameSail673(cam,flight,orbit,pitch)
    }
   }else{
    const {side,target:t}=s,dx=t.x-2.4*side,dz=t.z-29,d=Math.hypot(dx,dz),u=dx/d,v=dz/d;
    p.position.set(2.4*side-.93*u,3.15,29-.93*v);p.rotation.set(0,Math.atan2(dx,dz),0);
    if(local===side){
     const offset=cam.aspect<.9?.45+.3*Math.max(0,1-(d-2.6)/5):.72;
     cam.position.set(2.4*side-1.99*u-offset*v,5.48+Math.max(0,10-d)*.345,29-1.99*v+offset*u);
     cam.lookAt(t.x,.85,t.z);cam.updateMatrixWorld()
    }
   }
  }
  art.view?.(cam,local);return active()
 }
 function restore(){while(undo.length)undo.pop()()}
 on(signal,'abort',()=>{if(local===0)audio.tour674?.(false,0);restore();div.remove();style.remove()});
 return {update,receive,pose,place,restore,ask,active,flying:()=>local===0,reset:()=>{syncAt=0;if(invitation||requested)clearOffer()},invitable,inviteTour:guest=>start(0,guest),bookTour:()=>start(0),busy:()=>pending!=null||active()}
}
