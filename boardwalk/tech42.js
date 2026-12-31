import * as T from './three.js';
import {BWPad} from './pad.js';
import {gadget42} from './tech-art42.js';
import {techItems42,techItem42,techIcon42} from './tech-items42.js';
import {nearTech42,techFixtures42} from './tech-layout42.js';

function el(t,c='',label){
 const n=document.createElement(t);n.className=c;if(label!=null)n.textContent=label;return n
}
function button(c,text,action){
 const b=el('button',c,text);b.type='button';b.onclick=action;return b
}
const money=n=>Number(n).toLocaleString('en-US')+' Tickets';
const board='tydal-sovereign',rc='rc-car',bike='volt-bike',sub='sea-scooter';
const now=()=>performance.now()/1000;
// One account, one visit. Tech tools never publish projectiles, sounds,
// collision shapes or input commands to the room.
export function tech42({scene,root,canvas,signal,player,meId,m,cam,audio,town,openWin,notice,valid,fraction,water,blocked,paused,stop}){
 const hand=new T.Vector3(),target=new T.Vector3(),dir=new T.Vector3();
 const hint=button('browse42','',ask),hud=el('div','hand42'),use=button('fire42','',activate),stowBtn=button('pack42','Pack',()=>pack());
 const title=el('span'),glyph=el('kbd'),keyHint=el('small'),bar=el('i');
 const promptKey=el('kbd'),promptName=el('span');
 hint.append(promptKey,promptName);
 use.append(glyph,title,keyHint,bar);hud.append(use,stowBtn);hint.hidden=hud.hidden=true;root.append(hint,hud);
 const storage='bw.tech42.orders.'+meId;
 const active=()=>!signal.aborted&&typeof BWK!=='undefined'&&BWK._?.S?.id===meId;
 let item,held,vehicle,car,rig,expires=0,started=0,readyAt=0,roll=0,wnd,busy=false,recovering=false,restoreAt=now()+2;
 const inventory=new Set(),cooling=new Map(),state={kind:'',use:0,swing:0},chassis={steer:0,crank:0};
 const getKey=()=>item?.key;
 function sync(rows){
  if(!active()||!Array.isArray(rows))return;
  inventory.clear();
  for(const row of rows)if(techItem42(row.key)&&row.qty>0)inventory.add(row.key);
  if(item&&!inventory.has(item.key))pack()
 }
 let pointer=null,padHeld=false,fan=0,power=0,nozzle=0,nextBubble=0,heldByKey=false;
 const release=()=>{pointer=null;padHeld=heldByKey=false};
 function motor(dt){
  if(!canUse())release();
  if(padHeld&&!BWPad.current()?.buttons?.[BWPad.button('zoomout')]?.pressed)padHeld=false;
  const thrust=water()&&(pointer!==null||padHeld||heldByKey);
  power+=((thrust?1:0)-power)*(1-Math.exp(-dt*(thrust?4.5:7.8)));
  if(power<.002)power=0;
  fan=(fan+power*dt*33)%(Math.PI*2);held.turnFan42(fan)
 }
 // Continue in camera heading without requiring the left stick or W.
 // Steering input still takes precedence, and swim collision remains authoritative.
 function towing(){return !!(item?.key===sub&&power>.025&&water()&&canUse())}
 function begin(e){
  if(item?.key!==sub||!canUse()||e.button!==0)return;
  e.preventDefault();e.stopImmediatePropagation();pointer=e.pointerId;
  if(!document.pointerLockElement)try{e.target.setPointerCapture(e.pointerId)}catch{}
 }
 function end(e){if(e.pointerId===pointer)pointer=null}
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
  globalThis.bwReceipts19.record({id:'bw_purchase:'+id,total:paid,detail:money(paid)+' · Backpack → Gear & Outfits',rows:[{name:row.name,art:key,qty:1}]});
  remember(key,null);return true
 }
 async function recover(){
  recovering=true;restoreAt=now()+25;
  try{
   for(const [key,order] of Object.entries(read())){
    if(!active()||busy||paused()||blocked())break;
    if(!techItem42(key)||Date.now()-order.at>48*3600000){remember(key,null);continue}
    const res=await BWBag.rpc('bw_tech_receipt42',{p_key:key,p_req:order.id});
    if(!active()||busy||paused()||blocked()||read()[key]?.id!==order.id)break;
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
 function ask(){
  const at=nearTech42(m.x,m.z);
  if(!at||wnd||paused()||blocked()||Math.abs(m.y)>.8||car)return false;
  const body=el('div','shopTech42'),tabs=el('nav'),balance=el('b'),grid=el('div','catalog42'),status=el('div','status42');
  // Use the same product as the View prompt, or the nearest stand in
  // this fixture when the player is between targets.
  const shelf=techFixtures42.find(t=>t.x===at.x&&t.z===at.z);
  const keys=shelf?.keys;
  const focus=viewed()||techItem42(keys?.[m.z<at.z?keys.length-1:0]);
  const stock=techItems42.slice(),start=stock.indexOf(focus);
  if(start>0)stock.push(...stock.splice(0,start));
  let section='All',scroll=0,owned=new Set(),fresh=false,serial=0;
  const w=openWin({title:'Tyde Tech',cls:'techWin42',node:body,onClose:()=>{if(wnd===w)wnd=null}});
  if(!w)return false;wnd=w;
  const live=()=>active()&&wnd===w;
  status.role='status';balance.textContent='Checking balance…';body.append(balance,tabs,status,grid);
  const img=row=>{const p=el('img');p.decoding='async';p.src=techIcon42(row.key);p.alt=row.name;return p};
  function paint(){
   tabs.hidden=false;tabs.replaceChildren();grid.className='catalog42';grid.replaceChildren();
   for(const key of ['All','Play','Devices','Rides']){
    const b=button('',key,()=>{section=key;paint();tabs.querySelector('[aria-pressed=true]')?.focus()});
    b.setAttribute('aria-pressed',String(section===key));tabs.append(b)
   }
   for(const row of section==='All'?stock:techItems42){
    if(section!=='All'&&row.section!==section)continue;
    const b=button('listing42','',()=>detail(row));b.dataset.sku=row.key;
    b.append(img(row),el('strong','',row.name),el('small','',owned.has(row.key)?'✓ Owned':money(row.tickets)));grid.append(b)
   }
  }
  function detail(row){
   const {key,name,tickets}=row,have=owned.has(key),using=item?.key===key;
   const panel=body.closest('.bw-scroll');
   if(grid.classList.contains('catalog42'))scroll=panel?.scrollTop||0;
   const back=button('','‹ '+section,()=>{
    paint();grid.querySelector('[data-sku="'+key+'"]')?.focus({preventScroll:true});
    if(panel)panel.scrollTop=scroll
   });
   back.dataset.return148="";
   const order=button('buy42',have?(using?'Pack away':key===board?'Ride now':'Equip now'):'Buy for '+money(tickets),async()=>{
    if(!live()||busy||!fresh)return;
    if(have){w.close();equip(key);return}
    if(!order.dataset.confirm){order.dataset.confirm='1';order.textContent='Confirm · '+money(tickets);return}
    busy=true;back.disabled=order.disabled=true;order.textContent='Checking purchase…';
    const req=read()[key]?.id||crypto.randomUUID();remember(key,{id:req,at:Date.now()});
    try{
     await BWBag.rpc('bw_purchase',{p_key:key,p_req:req,p_currency:'tickets',p_packs:1,p_cost:tickets});
     if(live())w.close()
    }catch(e){
     if(!['network','server','signin'].includes(e.why))remember(key,null);
     if(live()){status.textContent=e.message;back.disabled=order.disabled=false;order.textContent='Retry · '+money(tickets);delete order.dataset.confirm}
    }finally{busy=false}
   });
   order.disabled=!fresh||busy;
   const copy=el('div');copy.append(back,el('h3','',name),el('p','',row.description),order);
   if([bike,rc,board].includes(key))copy.append(el('p','','Equip outside from Backpack → Gear & Outfits.'));
   if(have)copy.append(button('','Backpack → Gear & Outfits',()=>{w.close();BWBag.open({tab:'Gear'})}));
   tabs.hidden=true;grid.className='detail42';grid.replaceChildren(img(row),copy);back.focus()
  }
  async function load(){
   const i=++serial;
   try{
    const data=await BWBag.state();if(!live()||i!==serial)return;
    balance.textContent=money(data.tickets);owned=new Set(data.items.filter(x=>x.qty>0).map(x=>x.key));
    fresh=true;status.textContent='';
    if(grid.className==='catalog42'){
     for(const b of grid.children)if(owned.has(b.dataset.sku))b.lastChild.textContent='✓ Owned'
    }else detail(techItem42(grid.querySelector('img').src.split('/').pop().split('.')[0]))
   }catch(e){if(live())status.replaceChildren(el('p','',e.message),button('','Check balance',load))}
  }
  paint();
  if(focus){
   grid.firstElementChild.dataset.primary654='';
   grid.firstElementChild.focus({preventScroll:true})
  }
  load();return true
 }
 // Only the backpack's authenticated snapshot or a confirmed order may equip.
 const canUse=()=>!paused()&&!blocked()&&!town.dogs?.throwing&&!town.dogs?.tugging&&!town.dogs?.aiming22;
 function clearRig(){
  if(!rig)return;
  if(rig.userData.tech42===state)delete rig.userData.tech42;
  if(rig.userData.cycle682===chassis)delete rig.userData.cycle682;
  rig=null
 }
 function pack(message){
  if(!item)return false;
  const drove=!!car||item.key===bike;
  release();fan=power=0;clearRig();held?.dispose42();vehicle?.dispose42();held=vehicle=car=item=null;
  expires=started=readyAt=0;state.kind='';hud.hidden=true;resetFx();
  if(drove)stop();
  if(message)notice(message);return true
 }
 function equip(key){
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
  if((key===bike||key===rc)&&(m.z< -27.33||player.air?.flying))return notice('Outside, open Backpack → Gear & Outfits to use this.');
  const x=m.x+Math.sin(m.yaw)*1.12,z=m.z-Math.cos(m.yaw)*1.12;
  const f=key===rc&&valid(x,z,m.y,.3);
  if(key===rc&&(!f||Math.abs(f[0]-m.y)>.33||f[2]))return notice('Face a clear stretch of ground first.');
  pack();item=next;readyAt=cooling.get(key)||0;state.kind=key;state.swing=state.use=0;
  if(key===rc||key===bike){stop();vehicle=gadget42(key);scene.add(vehicle);roll=0}
  if(key===rc)car={x,z,y:f[0],heading:m.yaw,jump:0,speed:0,homeX:m.x,homeZ:m.z};
  if(key!==bike){held=gadget42(key===rc?'remote':key);scene.add(held);held.visible=false}
  title.textContent=item.action;use.setAttribute('aria-label',item.name+' · '+item.action);
  stowBtn.title='Pack '+item.name;bar.style.transform='scaleX(0)';updateHud()
 }
 function updateHud(){
  if(!item)return;
  const mode=BWPad.mode(),pad=BWPad.prompt('zoomout'),label=mode==='touch'?(item.key===sub?'Hold':'Tap'):mode==='pad'?'Use':'Left click';
  if(glyph.textContent!==pad)glyph.textContent=pad;
  if(keyHint.textContent!==label)keyHint.textContent=label;
  const packLabel=mode==='pad'?BWPad.prompt('back')+' · Pack':mode==='touch'?'Pack away':'Pack · ⌫';
  if(stowBtn.textContent!==packLabel)stowBtn.textContent=packLabel;
  hud.hidden=!canUse()
 }
 function activate(source){
  if(!item||!canUse())return false;
  const t=now(),key=item.key;
  if(key===sub){if(source==='pad')padHeld=true;return true}
  if(t<readyAt)return true;
  readyAt=t+item.cool;cooling.set(key,readyAt);started=t;
  expires=t+({'pulse-saber':.55,'laser-pointer':3.5,'glow-wand':2.2,'volt-bike':1.28,'rc-car':.5,'bubble-jet':.55}[key]||1.08);
  if(key==='pulse-saber'||key==='bubble-jet')audio.launch674?.(key,m,true);
  if(key==='bubble-jet')spray();
  if(car)car.jump=.46;
  return true
 }
 // RC input owns the movement axes exclusively. Steps sample the same solid
 // land mesh as walking. No collision queries against other people.
 function steer(dt,x,z,yaw,jump){
  if(!car)return;
  if(paused())return;
  if(!paused()&&jump)activate();
  const c=car;
  if(Math.hypot(c.homeX-m.x,c.homeZ-m.z)>.76)return pack();
  const magnitude=Math.min(1,Math.hypot(x,z));
  if(magnitude>.03)c.heading=yaw+Math.atan2(x,-z);
  c.speed+=(magnitude*(expires>now()?10:6)-c.speed)*(1-Math.exp(-dt*15));
  c.jump=Math.max(0,c.jump-dt);
  const u=Math.sin(c.heading),v=-Math.cos(c.heading),len=dt*c.speed,n=Math.max(1,Math.ceil(len/.12));
  for(let j=0;j<n;j++){
   const a=c.x+u*len/n,b=c.z+v*len/n;
   if(Math.hypot(a-m.x,b-m.z)>16)return pack('RC packed · out of range');
   const f=valid(a,b,c.y,.26);
   if(!f){if(!water(a,b))break;return pack('RC packed · water ahead')}
   if(f[2]&&water(a,b))return pack('RC packed · water ahead');
   if(f[2]||Math.abs(f[0]-c.y)>.23||b< -27.33)break;
   c.x=a;c.z=b;c.y=f[0]
  }
  vehicle.position.set(c.x,c.y+.008+.43*Math.sin(Math.PI*c.jump/.46),c.z);vehicle.rotation.y=Math.PI-c.heading
 }
 const pool=[],origin=new T.Vector3();let dot,trail=0,fx;
 // One transparent call for the entire bounded pool. The falloff at
 // the centre of each bubble leaves the world visible through it.
 function flakes(){
  const geom=new T.SphereGeometry(1,14,9);
  const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,
   vertexShader:`varying vec3 n;varying vec3 shade;
    void main(){n=normalMatrix*normal;shade=instanceColor;
     gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec3 n;varying vec3 shade;
    void main(){vec3 N=normalize(n);float rim=pow(1.-max(0.,N.z),2.);
     float spec=pow(max(0.,dot(N,normalize(vec3(-.43,.5,.76)))),42.);
     gl_FragColor=vec4(mix(shade,vec3(1.),spec),.21+rim*.71+spec*.55);
     #include <colorspace_fragment>
    }`});
  fx=new T.InstancedMesh(geom,mat,18);fx.count=0;fx.frustumCulled=false;fx.name='Tyde Tech • local bubbles';scene.add(fx)
 }
 function bead(i){
  if(!pool[i]){
   if(!fx)flakes();
   const p=new T.Object3D();p.tint=new T.Color();
   pool.push({p,v:new T.Vector3(),life:0})
  }return pool[i]
 }
 function spray(){
  if(!held)return;
  held.localToWorld(origin.set(0,.086,.18));held.getWorldDirection(dir);
  for(let i=0;i<8;i++){
   const a=bead(i);a.p.position.copy(origin);a.v.copy(dir).multiplyScalar(1.9+Math.random()*1.7);
   a.v.y+=Math.random()*.75;a.v.x+=Math.random()-.5;a.v.z+=Math.random()-.5;
   a.life=1.24+Math.random()*.66;a.p.scale.setScalar(.033+.047*Math.random());
   a.p.tint.set([0x91dbff,0xd8bfff,0xa8ffee][i%3])
  }
 }
 function resetFx(){
  if(dot)dot.visible=false;town.dogs?.laser42?.(null);
  for(const a of pool)a.life=0;
  if(fx)fx.visible=false
 }
 function effects(dt,yaw,pitch){
  const key=item?.key,t=now(),on=t<expires&&canUse();
  if(key==='laser-pointer'&&on){
   if(!dot){dot=new T.Mesh(new T.SphereGeometry(1,15,9),new T.MeshBasicMaterial({color:0xff4265}));dot.scale.set(.082,.021,.082);scene.add(dot)}
   const d=Math.max(1.2,Math.min(6,1.46/Math.tan(Math.max(.18,pitch+.18))));
   target.set(m.x+Math.sin(yaw)*d,m.y,m.z-Math.cos(yaw)*d);
   const f=valid(target.x,target.z,m.y);dot.visible=!!f&&!f[2]&&Math.abs(f[0]-m.y)<.86;
   if(dot.visible){
    target.y=f[0]+.025;dot.position.copy(target);held.lookAt(target);town.dogs?.laser42(target)
   }else town.dogs?.laser42(null)
  }else if(dot?.visible){dot.visible=false;town.dogs?.laser42(null)}
  if(key===sub&&power>.15&&water()&&t>nextBubble){
   nextBubble=t+.042;
   held.getWorldDirection(dir);
   for(const sign of [-1,1]){
    const a=bead(nozzle++%16);
    held.localToWorld(a.p.position.set(.348*sign+(Math.random()-.5)*.074,-.021+(Math.random()-.5)*.094,-.147));
    a.p.scale.setScalar(.006+Math.random()*.013);a.life=.26+Math.random()*.17;
    a.v.copy(dir).multiplyScalar(-.56*power);a.v.y+=.27;a.p.tint.set(0xcdfbff)
   }
  }
  if(key==='glow-wand'&&on&&t>trail){
   trail=t+.117;const a=bead(0);pool.push(pool.shift());if(pool.length<18)bead(pool.length);
   held.localToWorld(a.p.position.set(0,.52,0));a.p.scale.setScalar(.044);a.life=2;a.v.set(0,.028,0);a.p.tint.set(0xff81de)
  }
  if(!fx)return;
  fx.count=0;
  for(const a of pool){
   if(a.life<=0)continue;
   a.life-=dt;
   if(a.life<=0)continue;
   a.p.position.addScaledVector(a.v,dt);
   if(key==='bubble-jet')a.v.y+=dt*.34;
   a.p.updateMatrix();a.p.matrix.scale(dir.setScalar(Math.min(1,a.life*(key===sub?8:2.5))));
   fx.setMatrixAt(fx.count,a.p.matrix);fx.setColorAt(fx.count++,a.p.tint)
  }
  fx.visible=fx.count>0;
  if(fx.visible){fx.instanceMatrix.needsUpdate=true;fx.instanceColor.needsUpdate=true}
 }
 function prepare(){
  const group=player.model?.group;
  if(group!==rig)clearRig();
  if(!item||!group)return;
  rig=group;const t=now();
  if(item.key===bike){rig.userData.cycle682=chassis;return}
  state.use=item.key===sub?power:Math.max(0,Math.min(1,(expires-t)*7,(t-started)*8));
  state.swing=t<expires?(t-started)/(expires-started):0;rig.userData.tech42=state
 }
 function pose(dt,yaw,pitch){
  if(!item||!rig||!player.model?.hand25)return;
  if(item.key===bike){
   roll+=player.speed*dt/.342;chassis.crank=roll*.46;
   vehicle.position.copy(player.position);vehicle.rotation.y=Math.PI-player.face;
   vehicle.animate42({x:0,y:0,z:0,yaw:Math.PI,roll,crank:chassis.crank});return
  }
  player.model.hand25('Right',hand);held.visible=player.pivot.visible;
  held.quaternion.copy(player.pivot.getWorldQuaternion(rigQuat));held.position.copy(hand);
  const k=item.key;
  if(k===sub){held.translateX(.202);held.rotateX(rig.userData.dive517||0)}else if(k===rc)held.translateX(.078);
  else if(k==='slate-tablet')held.translateX(.103);else if(k==='pocket-phone')held.translateX(.026);
  if(k==='pulse-saber'||k==='glow-wand'){
   const phase=Math.PI*state.swing;
   held.rotateX(.25+Math.sin(phase)*1.31);held.rotateZ(.14+Math.sin(phase*2)*.79)
  }
  held.light43?.(dt);
  effects(dt,yaw,pitch)
 }
 const rigQuat=new T.Quaternion();
 function syncHint691(free=!paused()&&!blocked()){
  const near=free&&!car&&nearTech42(m.x,m.z);
  hint.hidden=!near;
  if(near){
   const input=BWPad.hint('interact','E')||'Tap',row=viewed();
   const label=row?'View '+row.name:'Browse '+(near.section==='All'?'Tyde Tech':near.section);
   if(promptKey.textContent!==input)promptKey.textContent=input;
   if(promptName.textContent!==label)promptName.textContent=label
  }
 }
 function tick(dt,x,z,jump,yaw){
  const t=now(),free=!paused()&&!blocked();
  if(t>=restoreAt&&free&&!busy&&!recovering&&active())recover();
  syncHint691(free);
  if(!item)return false;
  const key=item.key;
  if(blocked()||key!==sub&&water()||key===bike&&m.z< -27.33||town.dogs?.throwing||town.dogs?.tugging||town.dogs?.aiming22){pack();return false}
  if(key===sub)motor(dt);
  updateHud();
  if(readyAt>0){bar.style.transform='scaleX('+Math.max(0,Math.min(1,(readyAt-t)/item.cool))+')';if(t>=readyAt)readyAt=0}
  if(car){steer(dt,x,z,yaw,jump);return true}
  return false
 }
 function place(yaw,pitch){
  if(!car||paused())return false;
  const range=3.64,angle=Math.min(.95,Math.max(.29,pitch+.21));
  origin.copy(vehicle.position);origin.y+=.26;
  target.set(-Math.sin(yaw)*range*Math.cos(angle),range*Math.sin(angle),Math.cos(yaw)*range*Math.cos(angle)).add(origin);
  cam.position.copy(origin).lerp(target,Math.min(1,Math.max(.13,fraction(origin,target,.085)-.015)));
  cam.lookAt(origin);cam.updateMatrixWorld();return true
 }
 function speed(base){
  if(!item||paused()||blocked())return base;
  if(item.key===bike)return now()<expires?19:15;
  if(item.key===sub&&water())return base+power*Math.max(0,8.75-base);
  return base
 }
 function down(e){
  if(!item||e.button!==0||e.pointerType==='touch'||e.target!==canvas||!canUse())return;
  if(item.key===sub)return begin(e);
  if(activate()){e.stopImmediatePropagation();e.preventDefault()}
 }
 window.addEventListener('pointerdown',down,{capture:true,signal});
 window.addEventListener('keydown',e=>{
  if(item&&e.code==='Backspace'&&!e.repeat&&canUse()&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!e.target.closest?.('input,textarea,[contenteditable=true]')){
   e.preventDefault();e.stopImmediatePropagation();pack()
  }
 },{capture:true,signal});
 const api={ask,sync,syncHint691,tick,towing,place,prepare,pose,equip,pack,activate,speed,receipt,item:techItem42,icon:techIcon42,
  get key(){return getKey()},get driving(){return !!car},get car(){return car&&{...car}},
  sold:k=>{inventory.delete(k);if(k===getKey())pack()},reserved:b=>!!item&&b===BWPad.button('zoomout')};
 globalThis.BWTech42=api;
 signal.addEventListener('abort',()=>{
  if(globalThis.BWTech42===api)delete globalThis.BWTech42;
  pack();hint.remove();hud.remove();
  for(const a of [fx,dot])if(a){a.removeFromParent();a.dispose?.();a.geometry.dispose();a.material.dispose()}
 },{once:true});
 return api
}
