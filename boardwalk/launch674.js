import {attempt737,protect737,report737,unwind737,refresh737} from './activity-recovery737.js';
import {atLaunchPost} from './layout.js?v=0728212e06';
import {compassArt674} from './compass-art674.js';
import {BWPad} from './pad.js?v=430d7eecf9';
import {script674,glide674,clearance684,landing674,peak674,close674,switch674 as post,limit674 as clamp,smooth674 as smooth,turn674 as turn} from './glide674.js';
const pi=Math.PI;
const actions=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown']);
const css=`
.ws673.lift674 .open {font-size:clamp(14px,1.34vw,18px);padding:12px 18px;max-width:96vw}
.ws673.lift674 .cluster {width:max-content;max-width:94vw;min-width:min(244px,94vw);pointer-events:none}
.ws673.lift674 .detail {display:block;font-size:13px;white-space:normal}
.lift674 .steer{position:absolute;pointer-events:auto;bottom:max(108px,calc(85px + env(safe-area-inset-bottom)));left:26px;width:114px;height:114px;border-radius:50%;background:#021e39a6;box-shadow:inset 0 0 0 2px #b8eafb99,0 3px 15px #01142442;touch-action:none}
.lift674 .steer b{display:block;width:46px;height:46px;border-radius:50%;margin:34px;background:#effdffdb;border:2px solid white;box-shadow:0 3px 8px #01274555}
.lift674 .steer:before{content:"";position:absolute;top:9px;left:51px;border:6px solid transparent;border-top-width:0;border-bottom:9px solid #ffe399}
@media(max-width:650px){.ws673.lift674 .cluster{top:max(14px,env(safe-area-inset-top))}.ws673.lift674 .open{bottom:32%}}
`;
export function launcher674(opts){
 const {scene,root,signal,m,meId,player,others,ambient,audio,notice,send,lock,ready,openWin,land,prefs}=opts;
 const rig=compassArt674(scene,signal),flights=new Map(),undo=[],keys=new Set();
 const div=document.createElement('div'),style=document.createElement('style');
 style.textContent=css;document.head.appendChild(style);
 div.className='ws673 lift674';
 div.innerHTML='<button class="gold open" hidden>Catapult Me (50 Tickets)<kbd></kbd></button><div class="live" hidden><div class="cluster" role="status"><strong></strong><time></time><div class="detail"></div></div><div class="steer" hidden><b></b></div></div>';
 root.append(div);
 const get=s=>div.querySelector(s),go=get('.open'),live=get('.live'),stick=get('.steer');
 const events=(e,k,fn)=>e.addEventListener(k,fn,{signal});
 let seq=null,pending=0,synced=false,retryAt737=0,joy=null,px=0,py=0,rx=0,ry=0,lastUI='',lastStick=false;
 const mine=()=>flights.get(meId),busy=()=>!!(mine()||pending),active=()=>!!mine();
 const packet=(op,more)=>send({t:'launch674',op,...more});
 const near=()=>!busy()&&ready()&&atLaunchPost(m);
 function ask(){
  if(!near())return false;
  if(globalThis.BWActivities?.deny('launch',notice))return true;
  if(seq){notice('The compass is closing. Try again in a moment.');return true}
  const node=document.createElement('div');node.className='rent673';
  node.innerHTML='<div class="price">Compass catapult · 50 · Day pass first</div><div>Walk to the compass automatically, launch above the pier and steer your glider back down. The glider opens and lands for you.</div><button class="gold" data-primary654>Pay 50 Tickets · Launch</button><button>Cancel</button>';
  const win=openWin({node,title:'Pier catapult'});if(!win)return false;
  const [yes,no]=node.querySelectorAll('button');
  yes.onclick=protect737(async()=>{
   if(!node.isConnected||yes.disabled)return;
   if(globalThis.BWActivities?.deny('launch',notice))return;
   const valid=()=>node.isConnected&&!signal.aborted&&!seq&&!busy()&&atLaunchPost(m);
   if(!await window.bwFare38('launch',50,'Compass catapult',notice,{button:yes,valid})||!valid())return;
   win.close();
   if(!near())return notice('Return to the red switch when the compass is clear.');
   pending=Date.now();lock(true);
   if(!packet('buy')){pending=0;lock(false);notice('Reconnect to use the catapult.')}
  },error=>{
   report737(opts,'launch','request',error);
   if(signal.aborted||active())return;
   if(pending)recover737();
   yes.disabled=false;notice('Could not start the launch. Please try again.')
  });
  no.onclick=()=>win.close();return true
 }
 events(go,'click',ask);
 function resetStick(){px=py=0;joy=null;stick.firstChild.style.transform=''}
 function drag(e){
  if(e.pointerId!==joy)return;
  const b=stick.getBoundingClientRect(),x=e.clientX-b.left-57,y=e.clientY-b.top-57;
  const d=Math.max(36,Math.hypot(x,y));px=x/d;py=-y/d;
  stick.firstChild.style.transform='translate('+36*px+'px,'+(-36*py)+'px)'
 }
 events(stick,'pointerdown',e=>{if(joy!=null)return;e.preventDefault();joy=e.pointerId;stick.setPointerCapture(joy);drag(e)});
 events(stick,'pointermove',drag);
 for(const k of ['pointerup','pointercancel','lostpointercapture'])events(stick,k,e=>{if(joy===e.pointerId)resetStick()});
 events(window,'blur',()=>{keys.clear();resetStick()});
 events(window,'keydown',e=>{
  if(!mine()||opts.blocked22?.()||!actions.has(e.code)||e.altKey||e.metaKey||e.ctrlKey||e.target.closest?.('input,textarea,[contenteditable=true]'))return;
  e.preventDefault();keys.add(e.code)
 });
 events(window,'keyup',e=>keys.delete(e.code));
 function finish(r,target){
  const yaw=pi-r.yaw;
  packet('land',{x:target.x,y:target.y,z:target.z,yaw,bank:0});
  flights.delete(meId);r.open=0;
  live.hidden=true;keys.clear();resetStick();lock(false);
  BWPad.finishWheel(prefs.deadzone/100);
  land({...target,yaw});audio.wind674?.(0,0);audio.wing684?.(0,0);
  notice(target.wet?'Splashdown!':'Smooth landing!')
 }
 function receive(msg){
  const {id,op,age}=msg;
  if(op==='error'){
   if(pending&&!active()){pending=0;lock(false)}
   notice(msg.message);return
  }
  if(!id||!Number.isFinite(age))return;
  const old=flights.get(id);
  if(op==='land'){if(id!==meId)flights.delete(id);return}
  if(op==='pose'&&![msg.x,msg.y,msg.z,msg.yaw,msg.bank,msg.pitch??0].every(Number.isFinite))throw new TypeError('Invalid glider pose');
  if(op==='pose'&&old){
   if(id!==meId)old.to=msg;
   return
  }
  if(!['state','launch','pose'].includes(op)||age>45)return;
  if(old&&old.started===msg.started)return;
  const r={...msg,at:Date.now()-1000*age,prev:age<.48?-.01:age,age,open:0,walk:0,last:0,speed:0,pitch:msg.pitch||0,bank:msg.bank||0};
  if(age<peak674||msg.at<=msg.started+9200)script674(r,Math.min(age,peak674));
  if(age>=peak674)r.open=1;
  flights.set(id,r);
  if(id===meId){
   pending=0;lock(true);live.hidden=false;go.hidden=true;lastUI='';keys.clear();resetStick();
   document.activeElement?.blur?.();lastStick=true;
   if(Number.isInteger(msg.tickets)){refresh737(opts,'launch');notice(msg.tickets.toLocaleString()+' tickets left')}
  }
 }
 function control(){
  if(opts.blocked22?.()){keys.clear();resetStick();rx=ry=0;return}
  const pad=BWPad.current(),d=clamp((prefs.deadzone??15)/100,.03,.82);
  const axis=i=>{const n=pad?.axes?.[i]||0;return Math.sign(n)*Math.max(0,Math.abs(n)-d)/(1-d)};
  const key=(a,b)=>+(keys.has('Key'+a)||keys.has('Arrow'+b));
  if(lastStick&&!axis(0)&&!axis(1))lastStick=false;
  rx=clamp(px+key('D','Right')-key('A','Left')+(lastStick?0:axis(0)),-1,1);
  ry=clamp(py+key('W','Up')-key('S','Down')-(lastStick?0:axis(1)),-1,1)
 }
 function hud(r){
  const pad=BWPad.mode()==='pad',touch=!pad&&(BWPad.mode()==='touch'||matchMedia('(pointer:coarse)').matches);
  if(!r){
   live.hidden=true;go.hidden=!near();
   if(!go.hidden){
    const k=go.querySelector('kbd');k.hidden=touch;k.textContent=pad?BWPad.prompt('interact'):'E';go.disabled=!!seq;
    go.firstChild.nodeValue=seq?'Compass in use':'Catapult Me (50 Tickets)'
   }
   return
  }
  const t=r.age,air=t>=peak674,landing=r.approach&&r.y-r.approach.to.y<2.25,title=t<.9?'Pressing the button':t<2.8?'To the compass':t<4.1?'Opening hatch':t<5.25?'Lowering platform':t<6.2?'Charging':!air?'Liftoff':landing?'Landing':r.approach?'Flaring':r.pitch>.11?'Diving':r.pitch<-.05?'Flaring':'Gliding';
  const meters=Math.max(0,Math.round(r.y-(r.approach?.to.y||0)));
  const label=[title,meters,pad,touch,!!r.approach].join();
  if(lastUI===label)return;
  lastUI=label;go.hidden=true;live.hidden=false;stick.hidden=!(touch&&air&&!r.approach);
  get('strong').textContent=title;get('time').textContent=t<6.2?'':meters+' m';
  get('.detail').textContent=t<6.2?'Automatic launch sequence':!air?'Glider opens at the top':landing?'Automatic landing':r.approach?'Final approach':touch?'Stick ↑ dive · ↓ flare · ← → turn':pad?'Left stick ↑ dive · ↓ flare · ← → turn':'A / D turn · W dive · S flare'
 }
 function update(dt){
  const now=Date.now();
  if(!synced&&now>=retryAt737&&packet('sync'))synced=true;
  if(pending&&now-pending>15000){pending=0;lock(false);synced=false;notice('Rechecking your launch.')}
  seq=null;let wind=0,pan=0,wing=0,bank=0;
  for(const r of flights.values()){
   const self=r.id===meId,t=r.age=Math.max(0,(now-r.at)*.001);
   if(!self&&t>45){flights.delete(r.id);continue}
   if(t<close674)seq=r;
   if(t<peak674)script674(r,t);
   else if(self){
    if(r.prev<peak674)script674(r,peak674);
    control();
    const end=glide674(r,t,Math.min(dt,t-peak674),rx,ry);
    if(end||t>=43){finish(r,end||landing674(r.x,r.z));continue}
    if(now-r.last>=125){r.last=now;packet('pose',{x:r.x,y:r.y,z:r.z,yaw:r.yaw,bank:r.bank,pitch:r.pitch})}
   }else{
    if(r.prev<peak674)script674(r,peak674);
    const v=r.to,k=1-Math.exp(-16*dt);
    if(v){for(const name of ['x','y','z','bank'])r[name]+=(v[name]-r[name])*k;r.pitch+=((v.pitch||0)-r.pitch)*k;r.yaw+=turn(r.yaw,v.yaw)*k}
    const clearance=clearance684(r);
    r.walk=0;r.open=smooth(peak674,peak674+.68,t)*smooth(0,.27,clearance);
    r.settle=1-smooth(.03,.79,clearance)
   }
   for(const [when,cue] of [[.595,'press'],[.735,'paid'],[2.8,'open'],[4.1,'down'],[5.25,'charge'],[6.2,'boom'],[6.55,'close'],[peak674,'snap']]){
    if(r.prev<when&&t>=when&&t-when<.65)audio.launch674?.(cue,when<1?post:when===peak674?r:{x:0,z:109,y:3.15},self)
   }
   r.prev=t;
   if(t>=6.2){
    const distance=Math.hypot(r.x-m.x,r.z-m.z,.36*(r.y-m.y));
    const power=(self?1:Math.max(0,1-distance/41))*(t<peak674?.78:.46+Math.min(1,r.speed/13)*.29)*smooth(6.2,6.58,t);
    const direction=self?r.bank:clamp((r.x-m.x)/14,-1,1);
    if(t<peak674){
     if(power>wind){wind=power;pan=direction}
    }else if(power>wing){wing=power;bank=direction}
   }
  }
  audio.wind674?.(wind,pan);audio.wing684?.(wing,bank);hud(mine());rig.tick(dt,seq,flights.values())
 }
 // Push from the centre along a normal and preserve tangential motion.
 // The solid deck in land.js stays intact for all non-riding actors.
 function guard(p){
  if(!seq||p.y<2.6)return;
  const dx=p.x,dz=p.z-109,d=Math.hypot(dx,dz);
  const radius=3.83*smooth(0,.85,seq.age);
  if(d>=radius)return;
  const a=d?dx/d:0,b=d?dz/d:-1;
  p.x=a*radius;p.z=109+b*radius;
  // Slide around the switch instead of wedging a spectator against
  // its foot when the safety disc expands.
  if(Math.hypot(p.x-post.x,p.z-post.z)<.88){
   const dir=(dx*(post.z-109)-dz*post.x)>0?-1:1;
   const angle=Math.atan2(post.z-109,post.x)+dir*.25;
   p.x=radius*Math.cos(angle);p.z=109+radius*Math.sin(angle)
  }
 }
 function guardCrowd(){
  if(!seq)return;
  for(const a of ambient.sprayWalkers673||[]){
   if(!a.root?.visible)continue;
   guard(a.root.position)
  }
 }
 function pose(a){
  const r=flights.get(a.id),data=a.model?.group?.userData;
  if(data&&r){
   if(!r.walk)data.mount673={launch:r.age,press:r.press,bank:r.bank,open:r.open,settle:r.settle};
   return r
  }
 }
 function place(cam,inside){
  if(inside)return false;
  rig.face(cam);
  for(const r of flights.values()){
   const a=r.id===meId?player:others.get(r.id);
   if(!a||a.removed)continue;
   const p=a.pivot,pos=p.position.clone(),rot=p.rotation.clone(),vis=p.visible,shadow=a.spot.visible;
   undo.push(()=>{p.position.copy(pos);p.rotation.copy(rot);p.visible=vis;a.spot.visible=shadow});
   p.position.set(r.x,r.y,r.z);p.rotation.set(r.pitch||0,r.yaw,r.bank,'YXZ');p.visible=true;a.spot.visible=r.age<6.23;
   if(a!==player)continue;
   const t=r.age,high=smooth(6.1,7.55,t),follow=smooth(7.45,9.55,t);
   const d=cam.aspect<.93?Math.max(9,3.2/(Math.tan(cam.fov*pi/360)*cam.aspect)):8.5;
   const facing=pi+turn(pi,r.yaw),yaw=1.98+(facing-1.98)*follow;
   const w=smooth(0,2.55,t);
   const back=(4.5+1.1*w)*(1-high)+d*high;
   const height=3.7+w*2.35-2.65*high+1.75*follow+back*.78*(r.pitch||0);
   cam.position.set(r.x-Math.sin(yaw)*back,r.y+height+2*Math.max(0,3.15-r.y)*(1-high),r.z-Math.cos(yaw)*back);
   const shift=cam.aspect<.93?-2.60*Math.sin(r.bank)*follow:0;
   cam.lookAt(r.x+shift*Math.cos(r.yaw),r.y+1.07+.45*high-.96*(r.pitch||0),r.z-shift*Math.sin(r.yaw));cam.updateMatrixWorld()
  }
  return active()
 }
 const restore=()=>unwind737(undo,opts,'launch');
 function recover737(){
  if(!busy())return;
  // The pedestrian capsule is still at the switch. Only the temporary
  // flight pose belongs to this client. Sync to resume a paid flight.
  flights.delete(meId);pending=0;synced=false;retryAt737=Date.now()+2000;
  if(seq?.id===meId)seq=null;
  live.hidden=go.hidden=true;keys.clear();rx=ry=0;
  const fail=e=>report737(opts,'launch','recover',e);
  attempt737(()=>lock(false),fail);
  attempt737(resetStick,fail);
  attempt737(()=>{delete player.model?.group?.userData?.mount673},fail);
  attempt737(()=>BWPad.finishWheel((prefs.deadzone||0)/100),fail);
  attempt737(()=>audio.wind674?.(0,0),fail);
  attempt737(()=>audio.wing684?.(0,0),fail);
  notice('Launch interrupted. Checking your flight.')
 }
 events(signal,'abort',()=>{restore();keys.clear();div.remove();style.remove()});
 return {recover737,receive,pose,guard,guardCrowd,update,place,restore,active,busy,ask,riding:a=>flights.has(a.id),reset:()=>{synced=false},
  get opening(){return !active()&&seq?smooth(1.6,2.8,seq.age)*(1-smooth(6.12,6.68,seq.age)):0}
 }
}
