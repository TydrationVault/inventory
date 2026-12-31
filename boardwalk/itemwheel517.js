import {pierY} from './promenade-layout.js';
import {letter} from './label-art.js';
// Prize Wheel · the server selects the award. Every surface uses the same
// angular boundaries, including the narrow gold grand-prize sector.
import {mountWheel516,board688} from './wheel516.js?v=2612271115';
import {itemWheelStand as stand} from './layout.js?v=0728212e06';
import {itemWheelRewards517 as prizes} from './wheelrewards517.js?v=517wheel1';

import {goldChance as grandChance,sectors} from './jackpot6810.js';
const duration=5000,grand=prizes.length-1,tau=Math.PI*2;
const {edges,gap,step,middle}=sectors(grand);
const odds=slot=>Number((100*(slot===grand?grandChance:(1-grandChance)/grand)).toFixed(3))+'%';
const slotOK=n=>Number.isInteger(n)&&n>=0&&n<=grand;
const unit=n=>Math.max(0,Math.min(n,1)),smooth=n=>{n=unit(n);return n*n*(3-2*n)};
const wrap=a=>(a%tau+tau)%tau;
// Cabinet and menu always land on the same wedge. With reduced motion
// use eight distinct, spaced-out poses, without rapid turns or a camera cut.
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
function rotation173(t,distance,quiet){
 if(quiet)return (tau+wrap(distance))*Math.floor(8*t)/8;
 const tug=unit((t-.10)/.07),p=unit((t-.17)/.83);
 return .81*tug*tug+(distance-.81)*(1-(1-p)**2.7)
}
const palette=[
  ...Array.from({length:grand/4},()=>[['#09dabc','#005078'],['#a255ff','#36218c'],['#21b2ff','#142270'],['#ff41b1','#7a114d']]).flat(),
 ['#ffed49','#ffb509']
];
const labels=['CAP','JACKET','JOGGERS','SHOES','VISOR','HOODIE','SKIRT','AUDIO','CROWN','EARS','HALO','HEART','ICE','CARGO','LED','TEAM','STAR','FLARE','LOTUS','KOI'];
const icons=prizes.map(prize=>{
 const img=new Image();img.src=prize.icon;return img
});
const ready=Promise.all(icons.map(img=>img.decode().catch(()=>null)));
function faceArt(canvas){
 canvas.width=canvas.height=768;
 const g=canvas.getContext('2d');
 g.translate(384,384);
 function disk(r,fill,x=0,y=0){
  g.fillStyle=fill;g.beginPath();g.arc(x,y,r,0,tau);g.fill()
 }
 function gold(a,b){
  const f=g.createLinearGradient(0,a,0,b);
  ['#fffcce','#ffba42','#fff19e','#b96122','#ffe694'].forEach((k,i)=>f.addColorStop(i/4,k));return f
 }
 function star(r,x,y){
  g.beginPath();
  for(let i=0;i<8;i++){
   const d=i%2?r*.3:r;
   g.lineTo(x+d*Math.sin(i*tau/8),y-d*Math.cos(i*tau/8))
  }
  g.closePath();g.fillStyle='#fff7cf';g.fill()
 }
 disk(382,'#71381e');disk(378,gold(-380,380));disk(367,'#092a44');disk(339,'#ffd570');
 for(const [i,item] of icons.entries()){
  const special=i===grand,w=(special?gap:step)/2;
  g.save();g.rotate(middle(i));
  const f=g.createLinearGradient(0,-334,0,-86);
  f.addColorStop(0,palette[i][0]);f.addColorStop(1,palette[i][1]);
  g.beginPath();g.moveTo(0,0);g.arc(0,0,334,-tau/4-w,-tau/4+w);g.closePath();
  g.fillStyle=f;g.fill();g.strokeStyle='#ffe2a1';g.lineWidth=2;g.stroke();
  if(special){
   g.fillStyle='#fff9a4';g.fillRect(-2,-333,4,203);
  }else{
   g.fillStyle='#ffffff20';g.beginPath();g.moveTo(0,-108);g.lineTo(-42,-308);g.lineTo(42,-308);g.fill();
   if(item.complete&&item.naturalWidth){
    g.save();g.shadowBlur=8;g.shadowOffsetY=6;g.shadowColor='#061634bb';
    g.drawImage(item,-39,-303,78,78);g.restore()
   }else star(18,0,-252);
   g.textAlign='center';g.textBaseline='middle';g.font='900 15px Arial';
   g.fillStyle='#051d3a';g.fillText(labels[i],0,-193,48);
   g.fillStyle='#fffadd';g.fillText(labels[i],0,-195,48);
  }
  g.rotate(-w);
  if(i===0||special)disk(5,'#fffce5',0,-352);
  else{disk(15,'#68321a',0,-347);disk(13,'#ffbd48',0,-351);disk(8,'#fff9ca',0,-355)}
  if(!special)for(let j=0;j<4;j++){g.rotate(step/5);disk(6,'#fff6ac',0,-354)}
  g.restore()
 }
 disk(104,'#6a3824');disk(99,gold(-100,100));disk(86,'#0b2943');disk(76,'#116179');disk(71,'#0c3951');
 g.beginPath();
 for(let i=0;i<16;i++){
  const r=i%2?22:i%4?44:64;
  g.lineTo(r*Math.sin(i*tau/16),-r*Math.cos(i*tau/16))
 }
 g.fillStyle=gold(-64,64);g.fill();disk(16,'#9e4623');disk(13,'#fff99c');
 return canvas
}
function marquee(canvas,event,landed){
 const special=landed&&event.slot===grand,g=board688(canvas,true,landed);
 const name=event?.name||'Player',img=landed&&icons[event.slot];
 const hasIcon=img?.complete&&img.naturalWidth;
 if(hasIcon){
  g.fillStyle='#071c35';g.beginPath();g.arc(172,128,92,0,tau);g.fill();
  g.strokeStyle='#ffdb83';g.lineWidth=5;g.stroke();
  g.drawImage(img,88,44,168,168)
 }
 const x=hasIcon?637:512,w=hasIcon?615:843;
 g.font=landed?'bold 70px Arial':'900 108px Arial';g.fillStyle='#f3dcff';
 letter(g,landed?(special?'★ '+name+' WON ★':name+' won'):event?name:'PRIZE WHEEL',x,80,w,84,g.fillStyle,4);
 g.font=landed?'900 82px Arial':'900 66px Arial';g.fillStyle=special?'#ffffeb':'#affff4';
 letter(g,landed?prizes[event.slot].name:event?'SPINNING…':'FREE EVERY 3 HOURS',x,177,w,63,g.fillStyle)
}
// A five-second spin starts with the same reach, tug and sidestep used
// by the ticket cabinet. Use real elapsed time, including late joins.
export function mountItemWheel517({scene,signal,player,others,m,audio,cam,onPier,send688}){
 const canvas=faceArt(document.createElement('canvas'));
 const face=mountWheel516(scene,{stand,canvas,signal,pegs:edges,title:'Prize Wheel'});
 const top=face.userData.marquee517.material.map;
 function show(event,landed=false){marquee(top.image,event,landed);top.needsUpdate=true}
 show();
 ready.then(()=>{if(!signal.aborted){faceArt(canvas);face.material.map.needsUpdate=true}});
 const closeTo=limit=>onPier()&&Math.hypot(m.x-stand.x,m.z-stand.z)<limit;
 const near=()=>closeTo(29);
 let spin=null,resetAt=0,nextAt=0,lastFrame=performance.now();
 const queue=[],seen=new Map();
 function start(event){
  spin=event;face.userData.spinning=true;
  if(event.view)Object.assign(event.view,{queued:false,start:event.start});
  spin.quiet=reduced.matches;
  const from=wrap(-face.rotation.z),land=wrap(-middle(event.slot));
  // As the player approaches, index the nearest metal peg to a
  // reachable pull height. Preserve the server's landing angle and
  // duration even when the previous prize was the narrow gold wedge.
  const home=7*Math.PI/12;
  const pin=edges.map(e=>wrap(from+e)).reduce((a,b)=>Math.abs(b-home)<Math.abs(a-home)?b:a);
  spin.index=home-pin;
  spin.from=from;spin.distance=tau*5+wrap(land-from)-spin.index;spin.previous=from;
  show(spin);
  if(event.local)send688?.({t:'itemSpin688',slot:event.slot})
 }
 function end(){
  const current=spin;
  spin=null;face.userData.spinning=false;resetAt=performance.now()+4800;
  current.view?.finish?.();current.done();nextAt=performance.now()+1650
 }
 signal.addEventListener('abort',()=>{
  spin?.done();spin=null;for(const p of queue.splice(0))p.done();seen.clear()
 },{once:true});
 function play(id,slot,age=0,display='',view=null){
  if(signal.aborted||!slotOK(slot)||!Number.isFinite(age)||age<0||age>duration)return;
  const local=id==null,a=local?player:others.get(String(id)),uid=local?player.id:String(id);
  if(!uid||(!local&&uid===player.id))return;
  const now=performance.now();
  if(spin?.uid===uid||queue.some(p=>p.uid===uid))return;
  if(!local){
   if(!onPier()||seen.get(uid)>now||queue.length>=9)return;
   for(const [key,t] of seen)if(t<=now)seen.delete(key);
   seen.set(uid,now+12000)
  }
  const name=String(a?.username||display||'Player').slice(0,36);
  return new Promise(done=>{
   const event={uid,name,slot,start:now-age,local,done,view:local?view:null};
   if(spin||queue.length||now<nextAt){
    if(event.view)event.view.queued=true;
    if(local)queue.unshift(event);else queue.push(event)
   }
   else start(event)
  })
 }
 function packet(){
  if(!spin?.local||spin.landed||!onPier())return null;
  return {slot:spin.slot,age:Math.min(duration,Math.max(0,Math.round(performance.now()-spin.start)))}
 }
 function frame(){
  const now=performance.now(),dt=Math.min(.1,Math.max(0,now-lastFrame)*.001);
  lastFrame=now;face.userData.finale.frame(now);
  if(!spin){
   if(queue.length&&now>=nextAt){
    const event=queue.shift();event.start=now;start(event)
   }else if(resetAt&&now>=resetAt){resetAt=0;show()}
   else if(!resetAt&&near()&&!reduced.matches){
    // Quiet 100-second idle turn. Nothing is sent or awarded.
    face.userData.turn(wrap(-face.rotation.z+dt*tau/100),true)
   }
   return
  }
  const t=unit((now-spin.start)/duration);
  const angle=spin.from+spin.index*(spin.quiet?1:smooth(t/.083))+rotation173(t,spin.distance,spin.quiet);
  face.userData.turn(angle,spin.quiet);
  if(spin.view)spin.view.frameAt=now;
  // Peg boundaries, including the two sides of the thin gold slice.
  // A dropped frame emits at most one tick instead of a burst.
  if(angle>spin.previous&&closeTo(9)){
   const crossed=edges.some(edge=>Math.floor((spin.previous+edge)/tau)!==Math.floor((angle+edge)/tau));
   if(crossed&&t<1)audio.wheel516(0)
  }
  spin.previous=angle;spin.t=t;
  if(t===1){
   if(!spin.landed){
    spin.landed=true;
    show(spin,true);
    if(spin.slot===grand&&onPier()&&face.userData.finale.pop()&&spin.local)spin.salute=now;
    if(closeTo(9))audio.wheel516(spin.slot===grand?100:50)
   }
   if(!spin.salute||now-spin.salute>=3600)end()
  }
 }
 function pose(a,info){
  if(!spin||spin.landed||!onPier()||spin.uid!==a.id||a.removed||a.touring||a.view)return;
  const b=a.position;
  // Never drag an avatar back from a different station on a delayed event.
  if(Math.hypot(b.x-stand.x,b.z-stand.z)>5)return;
  const t=spin.t||0,age=t*duration/1000;
  const side=smooth((age-.85)/.70),back=smooth((age-4.55)/.45);
  const to=smooth(age/.42)*(1-back),old=b.clone(),yaw=a.pivot.rotation.y;
  const [x,z]=stand.at(.88+.91*side,.50+.70*side);
  b.x+=(x-b.x)*to;b.z+=(z-b.z)*to;b.y=pierY;
  a.pivot.rotation.y=stand.yaw-Math.PI;
  const pull=unit((age-.50)/.35);
  // Reduced motion releases before the first discrete jump at 625 ms.
  const poseAge=age<.50?age*1.56:spin.quiet?1.12+(age-.50)*2.2:age<.85?.78+.34*pull:age+.27;
  info.pull517={age:poseAge,side,pull:spin.quiet?0:pull,walking:age<.42||side>0&&side<1||back>0};
  return ()=>{b.copy(old);a.pivot.rotation.y=yaw}
 }
 function camera(){
  if(!onPier()||!spin?.local||spin.quiet)return false;
  if(spin.view)spin.view.cameraAt=performance.now();
  const range=2.50*cam.zoom/(Math.tan(cam.fov*Math.PI/360)*Math.min(1,cam.aspect))+.72;
  const sky=spin.salute?smooth((performance.now()-spin.salute)/1550):0;
  const [wx,wz]=stand.at(.52,range+sky*2.5),[tx,tz]=stand.at(.16,0);
  cam.position.set(wx,pierY+3.05+sky*.74,wz);cam.lookAt(tx,pierY+2.14+sky*1.68,tz);cam.updateMatrixWorld();
  return true
 }
 return {play,frame,pose,camera,packet,near}
}

// The same art, slot order and odds are shown before spending a spin.
// Read status with a null id. Only a player's explicit press creates a claim.
export function openItemWheel517(A,bag,closed){
 const w=A.world(),owner=A.me();
 function node(tag,cls,text){
  const el=document.createElement(tag);if(cls)el.className=cls;if(text!=null)el.textContent=text;return el
 }
 function button(text,action,cls='bw-b'){
  const b=node('button',cls,text);b.type='button';b.onclick=action;return b
 }
 function image(item){
  const img=node('img');img.alt='';img.src=item.icon;return img
 }
 const root=node('div','wh516 iw517'),art=node('div','wh516-art'),canvas=faceArt(node('canvas'));
 const pin=node('span','wh516-pin'),intro=node('div','wh516-intro','One free spin every 3 hours');
 const result=node('div','wh516-note','Checking your spin…'),detail=node('div','wh516-info','Only available at this wheel');
 const spin=button('Checking…',action,'bw-b wh516-btn'),view=button('View all 21 prizes and odds',toggle,'bw-b iw517-more');
 const replay=button('Replay last spin',replayLast,'bw-b iw517-more');
 replay.hidden=true;
 const ribbon=node('div','iw517-ribbon'),crown=prizes[grand],caption=node('div');
 caption.append(node('small','','GRAND PRIZE  ·  '+odds(grand)),node('strong','',crown.name));
 if(window.bw70?.blocked(crown))caption.append(node('small','fit728',window.bw70.notice));
 ribbon.append(image(crown),caption);
 const list=node('div','iw517-list');list.hidden=true;
 for(const [i,item] of prizes.entries()){
  const row=node('div','iw517-row'),label=node('div');
  label.append(node('strong','',item.name),node('small','',odds(i)));
  if(window.bw70?.blocked(item))label.append(node('small','fit728',window.bw70.notice));
  row.append(image(item),label);row.style.borderLeftColor=palette[i][0];
  if(i===grand)row.classList.add('iw517-crown');list.append(row)
 }
 let lastSlot=null,angle=0,clock,busy=false,mode='check',due=0,current=true,award=null,duplicate=false;
 const win=A.win({title:'Prize Wheel',node:root,cls:'wh516-win iw517-win',onClose(){
  current=false;clearInterval(clock);closed();if(award)receipt()
 }});
 if(!win)return null;
 const valid=()=>current&&A.world()===w&&A.me()===owner;
 canvas.setAttribute('aria-label','Twenty wheel exclusives at '+odds(0)+' each and the '+crown.name+' at '+odds(grand)+'.');
 canvas.setAttribute('role','img');result.setAttribute('role','status');
 view.setAttribute('aria-expanded','false');
 spin.disabled=true;
 const crop=node('div','wheel6810-crop');crop.append(canvas);art.append(crop,pin);root.append(intro,art,ribbon,list,result,detail,spin,view,replay);
 // The wheel itself is also a touch target. Keep the labelled button for
 // keyboard and controller users and guard both paths with the same lock.
 art.onclick=()=>{if(mode==='spin'&&!busy)action()};
 ready.then(()=>{if(valid())faceArt(canvas)});
 win.el.addEventListener('click',e=>{
  if(win.el.classList.contains('rolling517'))e.stopImmediatePropagation()
 },{capture:true});
 function toggle(){
  const open=list.hidden;
  art.hidden=ribbon.hidden=open;list.hidden=!open;
  view.textContent=open?'Back to the wheel':'View all 21 prizes and odds';
  view.setAttribute('aria-expanded',String(open));
  if(open)view.setAttribute('data-return148','');else view.removeAttribute('data-return148');
  win.body.scrollTop=0
 }
 function receipt(){
  const item=award;award=null;
  if(!item||w!==A.world()||owner!==A.me())return;
  bag.celebrate10({kind:item===crown?'Prize Wheel · Grand prize':'Prize Wheel exclusive',title:item.name,art:item.key,tryOn:item.key,
    detail:duplicate?'Another copy was added to your bag.':'Saved to your bag. You can try it on now.',
    next:item===crown?{key:prizes[1].key,name:prizes[1].name,goal:'Return for another chance at wheel exclusives.'}:
      {key:crown.key,name:crown.name,goal:'Land on the gold sliver to win the grand prize.'}})
 }
 function tick(){
  if(busy||!valid()||mode!=='wait')return;
  const seconds=Math.max(0,Math.ceil((due-Date.now())/1000));
  if(!seconds){mode='check';action();return}
  const txt='Free in '+[Math.floor(seconds/3600),Math.floor(seconds/60)%60,seconds%60].map((n,i)=>String(n).padStart(2,'0')+'hms'[i]).join(' ');
  if(spin.textContent!==txt)spin.textContent=txt
 }
 function present173(slot,preview=false){
  if(!list.hidden)toggle();
  win.body.scrollTop=0;view.hidden=replay.hidden=true;
  art.style.cursor='';
  const from=angle,travel=tau*5+wrap(-middle(slot)-from),quiet=reduced.matches;
  const begin=performance.now();
  return new Promise(resolve=>{
   let raf,ended=false,prior=-1;
   const state={start:begin,cameraAt:-Infinity,frameAt:-Infinity,queued:false,finish};
   function finish(){
    if(ended)return;
    ended=true;cancelAnimationFrame(raf);
    win.el.classList.remove('rolling517');
    view.hidden=false;
    angle=wrap(-middle(slot));canvas.style.transform='rotate('+angle+'rad)';
    resolve()
   }
   // Do not hide the menu unless a 3D frame actually used the cabinet
   // camera. A stalled or unavailable world keeps its own visible dial.
   function draw(){
    if(ended)return;
    if(!valid())return finish();
    const now=performance.now();
    if(state.queued){
     if(now-begin<7350){
      result.textContent='Your spin is up next';
      raf=requestAnimationFrame(draw);return
     }
     state.queued=false;state.start=now
    }
    const t=unit((now-state.start)/duration);
    const onStage=now-state.cameraAt<350&&now-state.frameAt<350;
    win.el.classList.toggle('rolling517',onStage);
    if(!onStage){
     const n=rotation173(t,travel,quiet);
     canvas.style.transform='rotate('+(from+n)+'rad)';
     const beat=Math.floor(n/step);
     if(now-state.frameAt>350&&beat>0&&beat!==prior&&t<1)w.wheel516?.(0);
     prior=beat;
     const status=preview?'Replay · No new prize':'Spinning…';
     if(result.textContent!==status)result.textContent=status
    }
    if(t>=1&&(!onStage||slot!==grand||now-state.start>=duration+3950)){
     if(now-state.frameAt>350)w.wheel516?.(slot===grand?100:50);
     return finish()
    }
    raf=requestAnimationFrame(draw)
   }
   if(!preview){
    try{w.itemSpin517?.(null,slot,0,'',state)?.catch?.(()=>{})}
    catch(_){/* The award is settled. Finish on the menu dial. */}
   }
   draw()
  })
 }
 async function replayLast(){
  if(busy||!valid()||mode!=='wait'||!slotOK(lastSlot))return;
  busy=true;result.classList.remove('wh516-wintext');
  detail.textContent='Replaying your last result.';
  await present173(lastSlot,true);
  if(!valid())return;
  result.textContent='Last spin · '+prizes[lastSlot].name;
  detail.textContent='Replay only · No new prize.';
  replay.hidden=false;busy=false;tick()
 }
 async function action(){
  if(busy||!valid()||mode==='wait')return;
  if(mode==='spin'&&globalThis.BWActivities?.deny('itemwheel517',A.say))return;
  const claim=mode==='spin';busy=spin.disabled=true;
  art.style.cursor='';replay.hidden=true;
  spin.textContent=claim?'Spinning…':'Checking…';
  result.classList.remove('wh516-wintext');
  result.textContent=claim?'Here we go!':'Checking your spin…';
  let d;
  try{
   d=await bag.rpc('bw_item_wheel517',{p_req:claim?crypto.randomUUID():null});
   if(!Number.isFinite(d.remaining)||d.remaining<0||d.slot!=null&&!slotOK(d.slot)||
      d.paid&&prizes[d.slot]?.name!==d.paid)throw Error('Unexpected wheel receipt.')
  }catch(e){
   busy=false;if(!valid())return;
   mode='check';result.textContent='Couldn’t check the wheel.';
   detail.textContent=e?.message||'Reconnect to check your last spin.';
   spin.disabled=false;spin.textContent='Check again';return
  }
  due=Date.now()+d.remaining;
  const item=prizes[d.slot];
  // The bag may resend this same UUID when its first response is lost.
  // A paid retry confirms that exact spin. A cooldown check never pays.
  if(claim&&d.paid){award=item;duplicate=!!d.duplicate}
  if(!valid()){if(award)receipt();return}
  if(award){
   await present173(d.slot);
   if(!valid())return;
   result.classList.add('wh516-wintext')
  }
  lastSlot=item?d.slot:null;
  angle=wrap(-middle(lastSlot??0));
  canvas.style.transform='rotate('+angle+'rad)';
  result.textContent=award?'You won '+item.name+'!':item&&d.remaining?'Last spin · '+item.name:'21 wheel exclusives';
  detail.textContent=award?window.bw70?.blocked(item)?window.bw70.notice+'. Saved in Backpack.':'Added to your bag.':'Each spin is random. Repeats add another copy.';
  busy=false;
  if(d.remaining){mode='wait';replay.hidden=!item;tick()}
  else{
   mode='spin';spin.disabled=false;spin.textContent='Spin for free';art.style.cursor='pointer';
   if(win.el.contains(document.activeElement)&&document.activeElement?.matches('[data-x]'))spin.focus({preventScroll:true})
  }
  if(award)receipt()
 }
 clock=setInterval(tick,500);action();
 return win
}
