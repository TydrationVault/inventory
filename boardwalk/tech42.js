import {techMarket134} from './tech-market134.js';
import {rampLift} from './sovereign-motion29.js';
import {surface as ground131} from './land.js?v=2612271115';
import * as T from './three.js';
import {warmJetty130} from './jetty-130.js';
import {jettyState130,jettyStep130,jump130,pressure130} from './jetty-motion130.js';
import {BWPad} from './pad.js';
import {tricks133,turbo133,ink133,nextInk133,inkAt133,tintBeam133,spin133,airLeft133,chain133,photo133,photoCard133} from './tech-tricks133.js';
import {gadget42} from './tech-art42.js';
import {peerTech722,placeHand722,gadgetFX722,span722} from './peer-tech722.js';
import {techItems42,techItem42,techIcon42} from './tech-items42.js';
import {nearTech42,tech42 as shop130} from './tech-layout42.js';

function el(t,c='',label){
 const n=document.createElement(t);n.className=c;if(label!=null)n.textContent=label;return n
}
function button(c,text,action){
 const b=el('button',c,text);b.type='button';b.onclick=action;return b
}
const money=n=>Number(n).toLocaleString('en-US')+' Tickets';
const board='tydal-sovereign',rc='rc-car',bike='volt-bike',sub='sea-scooter';
const now=()=>performance.now()/1000;
// Tech ownership, controls and gameplay stay local to this authenticated
// visit. Peers get cosmetic state. The room decides all blade contacts.
export function tech42({scene,root,canvas,signal,player,meId,m,cam,audio,town,openWin,notice,valid,fraction,water,blocked,paused,stop,emit722,onFault}){
 const target=new T.Vector3(),origin=new T.Vector3(),localFX=gadgetFX722(scene);
 const peers=peerTech722({scene,player,signal,audio});
 const hint=button('browse42','',ask),hud=el('div','hand42'),use=button('fire42','',e=>{
  // Pressing already fired a repeating item. Ignore that press's click.
  if(e?.detail&&performance.now()-firedAt133<700)return;
  activate()
 }),stowBtn=button('pack42','Pack',()=>pack());
 const chain=chain133(root,meId,signal),trickKey=el('kbd'),trickName=el('span'),trickBar=el('i'),extraKey=el('kbd'),extraName=el('span');
 const trick=button('trick133','',e=>{if(!tricks133[item?.key]?.held||!e.detail)trick133()}),extra=button('trick133 extra133','',()=>extra133());
 trick.append(trickKey,trickName,trickBar);extra.append(extraKey,extraName);trick.hidden=extra.hidden=true;
 const title=el('span'),glyph=el('kbd'),keyHint=el('small'),bar=el('i');
 const hopKey130=el('kbd'),hop130=button('jump130','',()=>{if(canUse())jump130(car)});
 hop130.append(hopKey130,el('span','','Jump'));hop130.hidden=true;
 const pedals130=el('div','pedals130'),gasKey130=el('kbd'),brakeKey130=el('kbd'),gas130=el('span'),brake130=el('span');
 gas130.append(gasKey130,'Drive');brake130.append(brakeKey130,'Brake / Rev');
 pedals130.append(gas130,brake130);pedals130.hidden=true;
 const promptKey=el('kbd'),promptName=el('span');
 hint.append(promptKey,promptName);
 use.append(glyph,title,keyHint,bar);hud.append(pedals130,use,hop130,trick,extra,stowBtn);hint.hidden=hud.hidden=true;root.append(hint,hud);
 const storage='bw.tech42.orders.'+meId;
 const active=()=>!signal.aborted&&typeof BWK!=='undefined'&&BWK._?.S?.id===meId;
 let warmed130=false,loaded128=false,item,held,vehicle,car,rig,expires=0,started=0,readyAt=0,roll=0,recovering=false,restoreAt=now()+2;
 const inventory=new Set(),cooling=new Map(),state={kind:'',use:0,swing:0},chassis={steer:0,crank:0,portable134:true,speed:0,air:false,wheelie134:0};
 const getKey=()=>item?.key;
 function sync(rows){
  if(!active()||!Array.isArray(rows))return;
  inventory.clear();
  for(const row of rows)if(techItem42(row.key)&&row.qty>0)inventory.add(row.key);
  if(item&&!inventory.has(item.key))pack();
  loaded128=true;
  if(root.closest('#bw')?.hasAttribute('data-items128'))window.dispatchEvent(new Event('bw:gear128'))
 }
 let fxFault134=false,motorOn722=false,motorCue722=0;
 let pointer=null,padHeld=false,fan=0,power=0,heldByKey=false;
 let firedAt133=-1e6,hold133=null,wheel133=null,trickAt133=0,turbo=0,swirl133=0,shutter133=null,tilt133=0,lift133=0,far133=0,spot133=null;
 const beams133=[];
 const release=()=>{pointer=null;padHeld=heldByKey=false;hold133=wheel133=null};
 function motor(dt){
  if(!canUse())release();
  if(padHeld&&!BWPad.current()?.buttons?.[BWPad.button('zoomout')]?.pressed)padHeld=false;
  const thrust=water()&&(pointer!==null||padHeld||heldByKey||now()<turbo);
  // A start cue follows the same action limit as the catalogue. It never
  // gates towing, coasting, the propellers, or a fresh press of the button.
  if(thrust&&!motorOn722&&now()>=motorCue722){
   motorCue722=now()+item.cool;
   use722(sub)
  }
  motorOn722=thrust;
  power+=((thrust?1:0)-power)*(1-Math.exp(-dt*(thrust?4.5:7.8)));
  if(power<.002)power=0;else if(power>.999)power=1;
  fan=(fan+power*dt*33)%(Math.PI*2);held.turnFan42(fan)
 }
 // Continue in camera heading without requiring the left stick or W.
 // Steering input still takes precedence, and swim collision remains authoritative.
 function towing(){return !!(item?.key===sub&&power>.025&&water()&&canUse())}
 function begin(e){
  // A second finger on the screen has no synthetic click on iOS.
  // Use the actual pointer while the other thumb continues steering.
  if(e.pointerType==='touch'&&e.button===0&&(car||item?.key===bike)&&canUse()){
   e.preventDefault();e.stopPropagation();firedAt133=performance.now();
   activate('touch');return
  }
  if(e.button===0&&item&&item.key!==sub&&tricks133[item.key]?.hold&&canUse()){
   // First press acts at once. tick() repeats it after each recovery.
   hold133=e.pointerId;firedAt133=performance.now();activate();return
  }
  if(item?.key!==sub||!canUse()||e.button!==0)return;
  e.preventDefault();e.stopImmediatePropagation();pointer=e.pointerId;
  if(!document.pointerLockElement)try{e.target.setPointerCapture(e.pointerId)}catch{}
 }
 function end(e){
  if(e.pointerId===pointer)pointer=null;
  if(e.pointerId===hold133){hold133=null;firedAt133=performance.now()}
  if(e.pointerId===wheel133)wheel133=null
 }
 trick.addEventListener('pointerdown',e=>{
  if(e.button!==0||!tricks133[item?.key]?.held||!canUse())return;
  e.preventDefault();wheel133=e.pointerId;
  try{trick.setPointerCapture(e.pointerId)}catch{}
 },{signal});
 trick.addEventListener('contextmenu',e=>e.preventDefault(),{signal});
 trick.style.touchAction='none';
 // Holding the movement stick makes a second thumb non-primary. Those
 // touches do not generate click. Let ordinary taps use the normal path.
 for(const [button,run] of [[extra,extra133],[stowBtn,pack],[trick,trick133]]){
  button.style.touchAction='none';
  button.addEventListener('pointerup',e=>{
   if(e.pointerType!=='touch'||e.isPrimary||button.disabled||button.hidden||!canUse())return;
   // Wheelies are continuous (pointerdown above), scooter Turbo is a tap.
   const key=item?.key;
   if(!((key===bike&&button!==trick)||(key===sub&&button!==extra)))return;
   const box=button.getBoundingClientRect();
   if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)return;
   e.preventDefault();e.stopPropagation();run()
  },{signal})
 }
 // A focused hold button should also respond to Space or Enter.
 trick.addEventListener('keydown',e=>{
  if(item?.key!==bike||!['Space','Enter'].includes(e.code)||!canUse())return;
  e.preventDefault();e.stopPropagation();if(!e.repeat)focused134=true
 },{signal});
 const unhold134=()=>{focused134=false};
 trick.addEventListener('keyup',unhold134,{signal});
 trick.addEventListener('blur',unhold134,{signal});
 window.addEventListener('blur',unhold134,{signal});
 document.addEventListener('visibilitychange',()=>{unhold134();keyTrick133=padTrick133=false},{signal});
 use.style.touchAction='none';
 use.addEventListener('pointerdown',begin,{signal});
 for(const type of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(type,end,{capture:true,signal});
 for(const type of ['blur','pagehide'])window.addEventListener(type,release,{signal});
 document.addEventListener('visibilitychange',release,{signal});
 use.addEventListener('keydown',e=>{if(item?.key===sub&&['Enter','Space'].includes(e.code)){heldByKey=true;e.preventDefault();e.stopPropagation()}},{signal});
 use.addEventListener('keyup',()=>heldByKey=false,{signal});use.addEventListener('blur',()=>heldByKey=false,{signal});
 use.addEventListener('contextmenu',e=>e.preventDefault(),{signal});
 const read=()=>{try{return JSON.parse(localStorage.getItem(storage))||{}}catch{return {}}};
 function remember(k,v){
  try{const o=read();if(v)o[k]=v;else delete o[k];localStorage.setItem(storage,JSON.stringify(o))}catch{}
 }
 function receipt(key,id,paid){
  const row=techItem42(key);if(!active()||!row||!globalThis.bwReceipts19)return false;
  if(market134.collect(key,id))return true;
  globalThis.bwReceipts19.record({id:'bw_purchase:'+id,total:paid,detail:money(paid)+' · Backpack → Gear & Outfits',rows:[{name:row.name,art:key,qty:1}]});
  remember(key,null);return true
 }
 async function recover(){
  recovering=true;restoreAt=now()+25;
  try{
   for(const [key,order] of Object.entries(read())){
    if(!active()||market134.busy||paused()||blocked())break;
    if(!techItem42(key)||Date.now()-order.at>48*3600000){remember(key,null);continue}
    const res=await BWBag.rpc('bw_tech_receipt42',{p_key:key,p_req:order.id});
    if(!active()||market134.busy||paused()||blocked()||read()[key]?.id!==order.id)break;
    if(res.order){
     const data=await BWBag.state();
     if(!active()||paused()||blocked())break;
     if(data.items.some(x=>x.key===key&&x.qty>0))receipt(key,order.id,res.order.paid);
     else remember(key,null);
     break
    }
   }
  }catch{}finally{recovering=false}
 }
 const viewed=()=>techItem42(cam?.userData.techFocus691);
 const market134=techMarket134({active,openWin,equip,getKey,notice,remember,read,
  inside:()=>Math.abs(m.y)<=.8&&nearTech42(m.x,m.z)});
 function ask(){
  const at=nearTech42(m.x,m.z);
  if(!at||paused()||blocked()||Math.abs(m.y)>.8||car)return false;
  return market134.open(at.section,viewed())
 }
 // Only the backpack's authenticated snapshot or a confirmed order may equip.
 const canUse=()=>!paused()&&!blocked()&&!town.dogs?.throwing&&!town.dogs?.tugging&&!town.dogs?.aiming22;
 function clearRig(){
  if(!rig)return;
  if(rig.userData.tech42===state)delete rig.userData.tech42;
  if(rig.userData.cycle682===chassis)delete rig.userData.cycle682;
  rig=null
 }
 // A packed Volt ceases to be equipment immediately. Keep its already
 // rendered frame under the rider only until the hands let go. Never
 // keep an inventory entry, an input binding or a second active ride.
 let parked134=null;
 // Three registers GPU-buffer cleanup on each rendered geometry. Drop those
 // handles while the old context is lost. CPU attributes remain available
 // to upload on restore, and packing later cannot delete stale handles.
 canvas.addEventListener('webglcontextlost',()=>{
  const geometry=new Set();
  for(const prop of [held,vehicle,parked134?.bike])prop?.traverse(obj=>{
   if(obj.geometry?.isBufferGeometry)geometry.add(obj.geometry)
  });
  for(const g of geometry)clean134(()=>g.dispose())
 },{signal});
 function clearParked134(){
  if(parked134){
   const {bike}=parked134;parked134=null;
   clean134(()=>{bike.removeFromParent();bike.dispose42()})
  }
 }
 function releaseBike134(dt){
  const held=parked134;if(!held)return;
  const group=player.model?.group;
  if(group!==held.group||group.userData.mounting!=='off'||blocked()||water()||
     (held.age+=dt)>.235){clearParked134();return}
  const frame=held.bike;
  frame.position.copy(player.position);
  frame.rotation.set(0,Math.PI-player.face,0);
  if(held.lift){
   // Match the lowering body and keep the tyre tangent to the ground.
   lean133.setFromAxisAngle(side133,-held.lift*(1-T.MathUtils.smoothstep(held.age-dt,0,.48)));
   frame.position.add(origin.copy(axle133).applyQuaternion(lean133).sub(axle133).negate().applyQuaternion(frame.quaternion));
   frame.quaternion.multiply(lean133)
  }
 }
 function clean134(fn){
  try{fn()}catch(error){onFault?.('mission',error,'tech_cleanup')}
 }
 function pack(message,interrupted=false){
  audio.motor134?.(null);
  clean134(level133);
  clearParked134();
  if(!interrupted&&item?.key===bike&&vehicle&&rig&&!signal.aborted&&!blocked()&&!water()&&!rig.userData.mounting){
   parked134={bike:vehicle,group:rig,lift:tilt133,age:0};vehicle=null
  }
  if(!item)return false;
  const drove=!!car||item.key===bike;
  focused134=false;cadence134=liftRate134=chassis.wheelie134=0;rolling133=-9;
  send722({key:item.key,op:'pack'});light722=null;previous722='';
  touchThrust134=0;release();motorOn722=false;fan=power=0;clean134(clearRig);
  turbo=swirl133=tilt133=far133=trickAt133=0;shutter133=null;keyTrick133=padTrick133=false;
  const old=[held,vehicle];held=vehicle=car=item=null;
  clean134(()=>chain.clear());
  for(const prop of old)if(prop)clean134(()=>{prop.removeFromParent();prop.dispose42()});
  for(const mat of beams133.splice(0))clean134(()=>mat.dispose());
  expires=started=readyAt=0;state.kind='';hud.hidden=true;clean134(()=>localFX.resetFx());clean134(()=>town.dogs?.laser42?.(null));
  if(drove)stop();
  if(message)notice(message);return true
 }
 // Check the whole short approach so the truck cannot be placed on
 // the far side of a wall. Try the forward fan before either shoulder.
 function launch131(){
  for(const angle of [0,-.32,.32,-.68,.68,-1.12,1.12,-1.53,1.53,-2.16,2.16,Math.PI]){
   const heading=m.yaw+angle,dx=Math.sin(heading),dz=-Math.cos(heading);
   let floor=m.y,spot;
   for(let j=1;j<=7;j++){
    const x=m.x+dx*.16*j,z=m.z+dz*.16*j;
    const f=valid(x,z,floor,.26);
    if(!f||f[2]||!Number.isFinite(f[0])||Math.abs(f[0]-floor)>.23)break;
    floor=f[0];
    if(j>=4)spot={x,y:floor,z,heading}
   }
   if(spot)return spot
  }
 }
 function recover131(){
  const p=launch131();
  if(!p){
   car.retry131=now()+.24;car.speed=0;
   return
  }
  car=jettyState130(p.x,p.y,p.z,{...m,yaw:p.heading});
  vehicle.position.set(p.x,p.y+.002,p.z);vehicle.rotation.y=Math.PI-car.heading;
  vehicle.ride130(0,0,0,0,0,0,0,0);vehicle.visible=true;
  expires=0;previous722='';due722=0;
  send722(snapshot722())
 }
 function equip(key){
  try{return equipOwned134(key)}
  catch(error){
   onFault?.('mission',error,'tech_equip');
   pack(null,true);
   notice('Couldn’t load this item. Try again from Items.')
  }
 }
 function equipOwned134(key){
  if(!active())return;
  const next=techItem42(key);if(!next)return;
  if(key===board){BWBag.ride29();return}
  if(!inventory.has(key)){
   // Reloaded pending receipt. Do not grant anything from browser storage.
   BWBag.state().then(()=>{if(active()&&inventory.has(key))equip(key);else if(active())notice('Check your gear in Backpack.')}).catch(()=>{if(active())notice('Open Backpack to check your gear.')});
   return
  }
  if(getKey()===key)return pack();
  if(blocked()||!player.model||town.dogs?.aiming22||town.dogs?.tugging||town.dogs?.throwing)return notice('Finish your activity before equipping gear.');
  if(key!==sub&&water())return notice('Return to dry ground to use this.');
  if(key===bike&&m.z< -27.33||(key===bike||key===rc)&&player.air?.flying)return notice('Stand on solid ground to use this.');
  const start=key===rc&&launch131();
  if(key===rc&&!start)return notice('Move to a clear stretch of ground first.');
  pack();clearParked134();fxFault134=false;item=next;readyAt=cooling.get(key)||0;state.kind=key;state.swing=state.use=0;
  if(key===rc||key===bike){stop();vehicle=gadget42(key);scene.add(vehicle);roll=chassis.crank=0}
  if(key===rc){
   const {x,y,z,heading}=start;
   car=jettyState130(x,y,z,{...m,yaw:heading});
   vehicle.position.set(x,car.y+.002,z);vehicle.rotation.y=Math.PI-car.heading
  }
  if(key!==bike){held=gadget42(key===rc?'remote':key);scene.add(held);held.visible=false;tintBeam133(held,key,beams133);localFX.ink(ink133(key))}
  due722=0;send722(snapshot722());
  const spec=tricks133[key];
  trick.hidden=!spec;extra.hidden=!spec?.extra;
  trickName.textContent=ink133(key)?.name||spec?.label||'';extraName.textContent=spec?.extra||'';trickBar.style.transform='scaleX(0)';
  trick.setAttribute('aria-label',item.name+' · '+(spec?.label||''));extra.setAttribute('aria-label',spec?.extra||'');
  title.textContent=item.action;use.setAttribute('aria-label',item.name+' · '+item.action);
  stowBtn.title='Pack '+item.name;bar.style.transform='scaleX(0)';updateHud()
 }
 function updateHud(){
  if(!item)return;
  const mode133=car&&car.padPressure?'pad':BWPad.mode(),spec133=tricks133[item.key];
  const put=(n,v)=>{if(n.textContent!==v)n.textContent=v};
  put(trickKey,mode133==='pad'?BWPad.prompt(car?4:'zoomin'):mode133==='touch'?'':'X');
  put(extraKey,mode133==='pad'?BWPad.prompt(car?5:'vault'):mode133==='touch'?'':'R');
  if(hud.dataset.kind133!==item.key)hud.dataset.kind133=item.key;
  const wait=spec133?.cool>.5?Math.max(0,Math.min(1,(trickAt133-now())/spec133.cool)):0;
  if(trickBar.dataset.v!==wait.toFixed(2)){trickBar.dataset.v=wait.toFixed(2);trickBar.style.transform='scaleX('+wait+')'}
  if(item.key===sub)trick.disabled=!water();else if(trick.disabled)trick.disabled=false;
  if(car){
   const g=BWPad.current(),mode=car.padPressure&&g?'pad':BWPad.mode();
   const ps=g&&BWPad.prompt(0,g)==='✕';
   const label=i=>ps?['X','○','□'][i]:(['Ⓐ','Ⓑ','Ⓧ'].includes(BWPad.prompt(i,g))?BWPad.label(i):BWPad.prompt(i,g));
   // Update the hints only on a device change, never every animation frame.
   if(hud.dataset.jetty130!==mode||hud.deviceId!==g?.id){
    const pad=mode==='pad',touch=mode==='touch';
    hud.dataset.jetty130=mode;hud.deviceId=g?.id;
    hop130.hidden=pedals130.hidden=touch;
    hopKey130.textContent=pad?label(0):'Space';
    glyph.textContent=pad?label(1):touch?'':'Shift';
    gasKey130.textContent=pad?BWPad.prompt(7,g):'W';
    brakeKey130.textContent=pad?BWPad.prompt(6,g):'S';
    keyHint.textContent='';
    stowBtn.textContent=pad?label(2)+' · Pack':touch?'Pack':'Pack · ⌫'
   }
   hud.hidden=!canUse();return
  }
  if(hud.dataset.jetty130){
   delete hud.dataset.jetty130;hop130.hidden=pedals130.hidden=true
  }
  const mode=BWPad.mode(),pad=BWPad.prompt('zoomout'),label=mode==='touch'?(item.key===sub?'Hold':'Tap'):mode==='pad'?'Use':'Left click';
  put(glyph,mode==='pad'?pad:'');
  if(keyHint.textContent!==label)keyHint.textContent=label;
  const packLabel=mode==='pad'?BWPad.prompt('back')+' · Pack':mode==='touch'?'Pack away':'Pack · ⌫';
  if(stowBtn.textContent!==packLabel)stowBtn.textContent=packLabel;
  hud.hidden=!canUse()
 }
 let touchThrust134=0;
 function activate(source){
  if(!item||!canUse())return false;
  const t=now(),key=item.key;
  if(key===sub){if(source==='pad')padHeld=true;return true}
  if(t<readyAt)return true;
  readyAt=t+item.cool;cooling.set(key,readyAt);started=t;
  expires=t+span722(key);
  if(car)touchThrust134=source==='touch'?expires:0;
  use722(key);
  if(key==='bubble-jet')localFX.spray(held);
  if(key==='pocket-phone')shutter133={at:t+.62,selfie:true};
  if(key==='slate-tablet')openPanel133(()=>root.closest('#bw')?.querySelector('.map516')?.click());
  if(key==='laser-pointer'&&swirl133!==t)swirl133=0;
  return true
 }
 // One press of the second button. Wheelies read the held state instead.
 function trick133(){
  const spec=tricks133[item?.key];if(!spec||!canUse())return false;
  const t=now(),key=item.key;
  if(spec.held)return true;
  if(t<trickAt133)return true;
  if(key===rc)return flip133();
  if(key===sub&&!water())return true;
  trickAt133=t+spec.cool;
  if(key==='glow-wand'||key==='pulse-saber'){
   const ink=nextInk133(key);held.ink133=ink;localFX.ink(ink);trickName.textContent=ink.name;
   audio.launch674?.('laser-pointer',m,true)
  }else if(key==='laser-pointer'){
   // The same light trail a tap sends, walking a flower for the dog to chase.
   swirl133=t;readyAt=0;activate();expires=t+4;readyAt=t+4;cooling.set(key,readyAt)
  }else if(key==='bubble-jet'){localFX.giant(held);audio.launch674?.('bubble-giant133',m,true)}
  else if(key==='pocket-phone')shoot133(false);
  else if(key==='slate-tablet')openPanel133(()=>globalThis.BWPlayers125?.open());
  else if(key===sub){
   turbo=t+turbo133.seconds;
   try{audio.launch674?.('volt-bike',m,true)}catch(error){onFault?.('mission',error,'tech_sound')}
  }
  return true
 }
 function extra133(){
  if(!item||!canUse()||!tricks133[item.key]?.extra)return false;
  const t=now();if(t<extraAt133)return true;
  extraAt133=t+.45;audio.launch674?.(item.key===rc?'jetty-horn134':'dunk-ping',car||m,true);
  return true
 }
 let extraAt133=0;
 // Let the arm finish rising, then leave the world and open the panel.
 function openPanel133(open){setTimeout(()=>{if(active()&&item&&canUse())open()},620)}
 function shoot133(selfie){
  const t=now();started=t;expires=t+1.08;readyAt=t+item.cool;cooling.set(item.key,readyAt);
  if(!selfie)use722(item.key);
  shutter133={at:t+.62,selfie}
 }
 // Called once per drawn frame with the real renderer. Takes at most one photo.
 function capture133(renderer){
  if(!shutter133||now()<shutter133.at)return;
  const {selfie}=shutter133;shutter133=null;
  if(item?.key!=='pocket-phone'||!canUse())return;
  let shot;
  try{shot=photo133(renderer,scene,cam,player,m.yaw,selfie,[held])}catch(error){console.warn('Pocket Phone photo',error);notice('Photo did not save. Try again.');return}
  setTimeout(()=>{
   if(!active()||!canUse())return;
   let w;const card=photoCard133(shot,()=>{w?.close();setTimeout(()=>{if(item?.key==='pocket-phone'&&canUse())shoot133(selfie)},250)});
   w=openWin({title:selfie?'Your selfie':'Your photo',cls:'photoWin133',node:card})
  },60)
 }
 // From the deck this jumps first. In the air it needs room to come around.
 function flip133(){
  const c=car;if(!c||c.flip133)return true;
  if(!c.air&&!c.vy){if(!jump130(c))return true;c.vy=4.5;}
  const left=airLeft133(c);
  if(left<.3)return true;
  const side=Math.abs(c.steer)>.35?-Math.sign(c.steer):0;
  c.flip133={t:0,span:Math.min(.5,left*.9),roll:side};
  audio.launch674?.(rc,c,true);return true
 }
 function flying133(c,dt){
  const f=c.flip133;
  if(f){
   f.t+=dt;
   if(f.t>=f.span){c.flips133=(c.flips133||0)+1;c.last133=f.roll?'Barrel roll':'Backflip';c.flip133=null}
   else if(c.air<=0&&!c.vy){
    c.flip133=null;
    if(f.t>f.span*.8){c.flips133=(c.flips133||0)+1;c.last133=f.roll?'Barrel roll':'Backflip'}
    else{c.flips133=0;chain.miss('Rough landing')}
   }
  }
  if(c.air<=0&&!c.vy&&c.flips133){
   chain.hit('rc',(c.flips133>1?'Double ':'')+c.last133.toLowerCase().replace(/^./,x=>c.flips133>1?x:x.toUpperCase()),c.flips133);
   c.flips133=0
  }
 }
 // Lift rider and bike together about the rear axle, after both are posed.
 function wheelie133(dt){
  const pad=padTrick133&&BWPad.current()?.buttons?.[BWPad.button('zoomin')]?.pressed;
  if(!pad)padTrick133=false;
  // A kerb or one slow frame must not drop the front wheel.
  if(player.speed>3.2)rolling133=now();
  const on=(wheel133!==null||pad||keyTrick133||focused134)&&canUse()&&now()-rolling133<.45&&!player.air?.flying&&!rig.userData.mounting;
  // Analytic critically damped response. A change of input during lift or
  // landing retains angular velocity even at a low frame rate.
  const target=on?Math.PI/3:0,omega=on?10:13,error=tilt133-target;
  const decay=Math.exp(-omega*dt),velocity=liftRate134+omega*error;
  tilt133=target+(error+velocity*dt)*decay;
  liftRate134=(liftRate134-omega*velocity*dt)*decay;
  if(!on&&tilt133<.001&&Math.abs(liftRate134)<.015)tilt133=liftRate134=0;
  chassis.wheelie134=tilt133;
  if(tilt133>.2&&on)far133+=player.speed*dt;
  else if(!on&&far133){if(far133>=5)chain.distance('wheelie','Wheelie',Math.round(far133));far133=0}
  if(!tilt133)return;
  // Only the drawn body and bike turn. The player's own position is what
  // movement, the camera and other players read, so leave it alone.
  const body=player.model?.group;if(!body)return;
  lean133.setFromAxisAngle(side133,-tilt133);
  spot133={body,p:body.position.clone(),q:body.quaternion.clone()};
  body.position.sub(axle133).applyQuaternion(lean133).add(axle133);body.quaternion.premultiply(lean133);
  const shift=origin.copy(axle133).applyQuaternion(lean133).sub(axle133).negate().applyQuaternion(vehicle.quaternion);
  vehicle.position.add(shift);vehicle.quaternion.multiply(lean133);
  body.updateMatrixWorld(true)
 }
 const lean133=new T.Quaternion(),side133=new T.Vector3(1,0,0),axle133=new T.Vector3(0,.342,-.543);
 let cadence134=0,liftRate134=0,focused134=false;
 function level133(){
  if(!spot133)return;
  spot133.body.position.copy(spot133.p);spot133.body.quaternion.copy(spot133.q);spot133=null
 }
 let padTrick133=false,keyTrick133=false,rolling133=-9;
 function padExtra133(edge){
  if(!item||!canUse())return false;
  if(edge(BWPad.button('zoomin'))&&tricks133[item.key]){padTrick133=true;trick133();return true}
  if(tricks133[item.key]?.extra&&edge(BWPad.button('vault')))return extra133();
  return false
 }
 // Physical face buttons are dedicated in drive mode. Consume both
 // triggers before generic back, use and zoom handlers can see them.
 function drivePad130(edge){
  if(!car||!canUse())return false;
  if(edge(2))return pack();
  const jump=edge(0),boost=edge(1);
  if(edge(4)){flip133();return true}
  if(edge(5)){extra133();return true}
  if(jump)jump130(car);
  if(boost)activate('pad');
  return jump||boost||edge(6)||edge(7)||edge(BWPad.button('back'))||edge(BWPad.button('zoomout'))
 }
 function steer(dt,x,z,yaw,jump){
  if(!car||paused())return;
  const c=car;
  if(c.retry131){
   if(now()>=c.retry131)recover131();
   return
  }
  if(jump)jump130(c);
  // Some browsers do not mark a half-pulled trigger as "pressed".
  // Read continuous values even before the first digital press event.
  const g=BWPad.current(),right=pressure130(g?.buttons?.[7]),left=pressure130(g?.buttons?.[6]);
  c.padPressure=!!(right||left);
  const pad=g&&(c.padPressure||BWPad.mode()==='pad');
  let gas=pad?right:Math.max(0,-z),brake=pad?left:Math.max(0,z);
  if(!pad&&BWPad.mode()==='keyboard'){
   gas=+!!gas;brake=+!!brake;x=Math.sign(x)
  }
  const t=now(),boost=expires>t;
  if(brake||pad||c.speed<-.08)touchThrust134=0;
  if(boost&&touchThrust134>t)gas=1;
  audio.motor134?.(rc,c.speed,gas,boost,c.air>0);
  const reason=jettyStep130(c,dt,gas,brake,x,boost,yaw,m,valid,water,rampLift,ground131);
  if(reason)return recover131();
  flying133(c,dt);
  vehicle.position.set(c.x,c.y+.002+c.air,c.z);vehicle.rotation.set(0,Math.PI-c.heading,0);
  vehicle.ride130(c.travel,c.wheelTurn,c.pitch,c.bank,c.lift,c.air,c.slope,c.camber);
  spin133(vehicle,c.flip133)
 }
 // One edge per accepted action. Continuous packets only carry the part
 // that cannot be derived from the peer's normal position and hand pose.
 let due722=0,previous722='',n722=0,light722=null,reported722=false;
 const base722=new T.Vector3(),tip722=new T.Vector3(),mm722=v=>Math.round(1000*v)/1000;
 function send722(payload){
  if(!emit722||!payload||signal.aborted)return false;
  try{return emit722(payload)!==false}catch(error){
   if(!reported722){reported722=true;console.warn('Tech appearance update',error)}
   return false
  }
 }
 function use722(key){
  try{audio.launch674?.(key,m,true)}catch(error){onFault?.('mission',error,'tech_sound')}
  n722=n722%0x3fffffff+1;due722=0;
  send722({key,op:'use',n:n722})
 }
 function axes722(key){
  if(key===rc&&car){
   const {x,y,z,air,heading}=car;
   return {x:mm722(x),y:mm722(y+.002+air),z:mm722(z),r:mm722(Math.atan2(Math.sin(heading),Math.cos(heading)))}
  }
  if(key===sub)return {p:mm722(power)};
  if(key==='laser-pointer')return light722&&now()<expires?
   {x:mm722(light722.x),y:mm722(light722.y),z:mm722(light722.z)}:{off:true}
 }
 function snapshot722(){
  if(!item)return null;
  const t=now(),key=item.key,info={key,op:'equip',...axes722(key)};
  if(n722&&t<expires){info.n=n722;info.age=Math.max(0,Math.floor((t-started)*1000))}
  return info
 }
 function aim722(key,t,on){
  if(!emit722||t<due722)return;
  if(key==='pulse-saber'){
   // A close camera can hide the local mesh, but the solved hand
   // and the blade other players see are still moving normally.
   if(!on||!n722)return;
   // Same transformed cylinder as beam43 in tech-art42. Only the room
   // can intersect this 92 cm segment with an eligible player's body.
   held.updateWorldMatrix(true,false);
   const a=base722.set(0,.133,0).applyMatrix4(held.matrixWorld),b=tip722.set(0,1.053,0).applyMatrix4(held.matrixWorld);
   due722=t+.0499;
   send722({key,op:'aim',n:n722,blade:[a.x,a.y,a.z,b.x,b.y,b.z]});return
  }
  if(key!==sub&&key!==rc&&key!=='laser-pointer')return;
  due722=t+.0999;
  const axes=axes722(key),stamp=JSON.stringify(axes);
  if(stamp!==previous722&&send722({key,op:'aim',...axes}))previous722=stamp
 }
 function effects(dt,yaw,pitch){
  const key=item.key,t=now(),on=t<expires&&canUse();
  if(key==='laser-pointer'&&on){
   const d=Math.max(1.2,Math.min(6,1.46/Math.tan(Math.max(.18,pitch+.18))));
   target.set(m.x+Math.sin(yaw)*d,m.y,m.z-Math.cos(yaw)*d);
   if(swirl133){
    const a=(t-swirl133)*3.4,w=.55+.5*Math.cos(a*1.5);
    target.x+=Math.cos(a)*w;target.z+=Math.sin(a)*w
   }
   const f=valid(target.x,target.z,m.y);
   light722=null;
   if(f&&!f[2]&&Math.abs(f[0]-m.y)<.86){target.y=f[0]+.025;light722=target}
   town.dogs?.laser42?.(light722)
  }else if(light722){light722=null;town.dogs?.laser42?.(null)}
  if(!fxFault134)try{localFX.effects(dt,key,held,on,key===sub&&water()?power:0,light722)}
  catch(error){
   // Particles are cosmetic. Keep the scooter, its input and swimming live.
   fxFault134=true;onFault?.('mission',error,'tech_fx');clean134(()=>localFX.resetFx())
  }
  aim722(key,t,on)
 }
 function prepare(){
  level133();
  peers.pre722(player,0);
  const group=player.model?.group;
  if(group!==rig)clearRig();
  if(!item||!group)return;
  rig=group;const t=now();
  if(item.key===bike){
   chassis.speed=Math.abs(player.speed||0);chassis.air=!!player.air?.flying;
   rig.userData.cycle682=chassis;return
  }
  state.use=item.key===sub?power:Math.max(0,Math.min(1,(expires-t)*7,(t-started)*8));
  state.swing=t<expires?(t-started)/(expires-started):0;rig.userData.tech42=state
 }
 function pose(dt,yaw,pitch){
  peers.pose722(player,dt);
  if(parked134)releaseBike134(dt);
  if(!item||!rig||!player.model?.hand25)return;
  if(item.key===bike){
   // The leg solver already used this crank angle. Draw the same
   // pedal phase and radius, then advance for the next body update.
   roll+=player.speed*dt/.342;
   vehicle.position.copy(player.position);vehicle.rotation.set(0,Math.PI-player.face,0);
   vehicle.animate42({x:0,y:0,z:0,yaw:Math.PI,roll,crank:chassis.crank},false,rig.userData.stature716);
   // Electric assist decouples the crank from wheel RPM. Ease into a
   // comfortable cadence and coast with the front wheel up or in the air.
   const spin=Math.min(8.35,chassis.speed*1.35)*(chassis.air?0:1-Math.min(1,tilt133/.75));
   cadence134+=(spin-cadence134)*(1-Math.exp(-dt*7));
   chassis.crank=(chassis.crank+dt*cadence134)%(2*Math.PI);
   wheelie133(dt);return
  }
  placeHand722(player,held,item.key,state,dt);
  effects(dt,yaw,pitch)
 }
 function syncHint691(free=!paused()&&!blocked()){
  if(!warmed130&&free&&(inventory.has(rc)||Math.abs(m.x-shop130.x)<17&&Math.abs(m.z-shop130.z)<20)){
   warmed130=true;warmJetty130(signal)
  }
  const near=free&&!car&&nearTech42(m.x,m.z);
  if(hint.hidden!==!near)hint.hidden=!near;
  if(near){
   const input=BWPad.hint('interact','E')||'Tap',row=viewed();
   const label=row?'View '+row.name:'Browse '+(near.section==='All'?'Tyde Tech':near.section);
   if(promptKey.textContent!==input)promptKey.textContent=input;
   if(promptName.textContent!==label)promptName.textContent=label
  }
 }
 function tick(dt,x,z,jump,yaw){
  peers.tick722();
  const t=now(),free=!paused()&&!blocked();
  if(t>=restoreAt&&free&&!market134.busy&&!recovering&&active())recover();
  syncHint691(free);
  if(!item)return false;
  const key=item.key;
  if(blocked()||key!==sub&&water()||key===bike&&m.z< -27.33||town.dogs?.throwing||town.dogs?.tugging||town.dogs?.aiming22){pack();return false}
  if(!free){touchThrust134=0;audio.motor134?.(null)}
  else if(key===bike)audio.motor134?.(bike,player.speed,0,t<expires,player.air?.flying);
  if(key===sub)motor(dt);
  if(hold133!==null&&canUse()&&t>=readyAt&&(key!=='laser-pointer'||t>expires-.3))activate();
  updateHud();
  if(readyAt>0){bar.style.transform='scaleX('+Math.max(0,Math.min(1,(readyAt-t)/item.cool))+')';if(t>=readyAt)readyAt=0}
  if(car){steer(dt,x,z,yaw,jump);return true}
  return false
 }
 function place(yaw,pitch){
  if(!car||paused())return false;
  yaw=car.view;
  const narrow=cam.aspect<.78,range=(narrow?2.42:1.79)+.067*Math.abs(car.speed),angle=Math.min(.95,Math.max(.26,pitch+.16));
  origin.set(car.x,car.y+.202+.53*car.air,car.z);
  target.set(-Math.sin(yaw)*range*Math.cos(angle),range*Math.sin(angle),Math.cos(yaw)*range*Math.cos(angle)).add(origin);
  cam.position.copy(origin).lerp(target,Math.min(1,Math.max(.13,fraction(origin,target,.085)-.015)));
  cam.lookAt(origin);cam.updateMatrixWorld();return true
 }
 function speed(base){
  if(!item||paused()||blocked())return base;
  if(item.key===bike)return now()<expires?19:15;
  if(item.key===sub&&water())return base+((now()<turbo?turbo133.speed:4.4)-base)*power;
  return base
 }
 function down(e){
  if(!item||e.button!==0||e.pointerType==='touch'||e.target!==canvas||!canUse())return;
  if(item.key===sub)return begin(e);
  if(tricks133[item.key]?.hold){begin(e);e.stopImmediatePropagation();e.preventDefault();return}
  if(activate()){e.stopImmediatePropagation();e.preventDefault()}
 }
 window.addEventListener('pointerdown',down,{capture:true,signal});
 window.addEventListener('keydown',e=>{
  if(car&&(e.code==='ShiftLeft'||e.code==='ShiftRight')&&!e.repeat&&canUse()&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!e.target.closest?.('input,textarea,[contenteditable=true]')){
   e.stopImmediatePropagation();activate('keyboard');return
  }
  if(item&&(e.code==='KeyX'||e.code==='KeyR')&&canUse()&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!e.target.closest?.('input,textarea,select,[contenteditable=true],[role=dialog]')&&(e.code==='KeyX'?tricks133[item.key]:tricks133[item.key]?.extra)){
   e.preventDefault();e.stopImmediatePropagation();
   if(e.repeat)return;
   if(e.code==='KeyX'){keyTrick133=true;trick133()}else extra133();
   return
  }
  if(item&&e.code==='Backspace'&&!e.repeat&&canUse()&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!e.target.closest?.('input,textarea,[contenteditable=true]')){
   e.preventDefault();e.stopImmediatePropagation();pack()
  }
 },{capture:true,signal});
 window.addEventListener('keyup',e=>{if(e.code==='KeyX')keyTrick133=false},{capture:true,signal});
 window.addEventListener('blur',()=>{keyTrick133=padTrick133=false},{signal});
 const api={capture133,padExtra133,trick133,extra133,chain133:chain,get towLimit133(){return now()<turbo?turbo133.speed:4.4},get loaded128(){return loaded128},available128:()=>techItems42.filter(r=>inventory.has(r.key)),snapshot722,peer722:peers.peer722,pre722:peers.pre722,pose722:peers.pose722,drop722:peers.drop722,impact722:peers.impact722,
  ask,sync,syncHint691,tick,towing,place,drivePad130,prepare,pose,equip,pack,activate,speed,receipt,item:techItem42,icon:techIcon42,
  get towPower(){return item?.key===sub&&water()&&canUse()?power:0},
  get key(){return getKey()},get driving(){return !!car},get car(){return car&&{...car}},
  sold:k=>{inventory.delete(k);if(k===getKey())pack()},reserved:b=>car?(b===0||b===1||b===2||b===4||b===5||b===6||b===7||b===BWPad.button('jump')):!!item&&(b===BWPad.button('zoomout')||b===BWPad.button('zoomin'))};
 globalThis.BWTech42=api;
 signal.addEventListener('abort',()=>{
  if(globalThis.BWTech42===api)delete globalThis.BWTech42;
  pack();hint.remove();hud.remove();
  localFX.dispose()
 },{once:true});
 return api
}
