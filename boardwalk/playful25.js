import {BWPad} from './pad.js?v=430d7eecf9';
import {CanvasTexture,Group,Mesh,MeshBasicMaterial,PlaneGeometry} from './three.js?v=18a1fb25';
import {escapePoint670,findLaunch,flightSeconds,landing,returnPath} from './visitor-launch667.js';
import {visitorFlame670} from './visitor-flame670.js';

const key='bw.punch.controls';
const defaults={code:'KeyF',pad:11};
const reservedKeys=new Set(['Escape','Tab','Unidentified','Process','MetaLeft','MetaRight','ControlLeft','ControlRight','AltLeft','AltRight']);
const keyAllowed=code=>typeof code==='string'&&/^[A-Za-z][A-Za-z0-9]{0,24}$/.test(code)&&!reservedKeys.has(code);
const keyName=code=>code.replace(/^Key|^Digit/,'').replace(/^Numpad/,'Num ').replace(/^Arrow/,'')
 .replace(/([a-z])([A-Z])/g,'$1 $2');
export const contactTime658=.29;
export const recoveryTime658=2.34;
const cooldown=120000;
const tumbleDuration=event=>event.launch.swim?flightSeconds+.19:recoveryTime658+flightSeconds-.78;
let binding={...defaults};
try{
 const saved=JSON.parse(localStorage.getItem(key));
 if(keyAllowed(saved?.code))binding.code=saved.code;
 if(Number.isInteger(saved?.pad)&&saved.pad>=0&&saved.pad<16)binding.pad=saved.pad;
}catch{}
export const punchKey658=code=>code===binding.code;
export const punchPad658=button=>button===binding.pad;
function save(){
 try{localStorage.setItem(key,JSON.stringify(binding))}catch{}
 window.dispatchEvent(new Event('bwinputchange'))
}
export function bindPunch658(panel){
 const section=document.createElement('section');section.className='vc5164';
 const title=document.createElement('h3');title.textContent='Super Punch';
 const help=document.createElement('p');help.textContent='Face a nearby adult visitor to Super Punch. A landed hit takes two minutes to recharge. Quest characters are protected.';
 const row=document.createElement('div');row.className='atvBindRow655';
 const name=document.createElement('strong');name.textContent='Punch';
 const keyboard=document.createElement('button');keyboard.type='button';keyboard.className='bw-b';keyboard.setAttribute('aria-label','Punch keyboard');
 const pad=document.createElement('select');pad.className='bw-b';pad.setAttribute('aria-label','Punch controller');
 const note=document.createElement('p');note.setAttribute('role','status');
 row.append(name,keyboard,pad);section.append(title,help,row,note);panel.prepend(section);
 const paint=()=>{
  keyboard.textContent=keyName(binding.code);keyboard.removeAttribute('aria-pressed');
  pad.replaceChildren(...Array.from({length:16},(_,i)=>new Option(BWPad.prompt(i,BWPad.current()),i)));
  pad.value=binding.pad
 };
 keyboard.onclick=()=>{keyboard.setAttribute('aria-pressed','true');keyboard.textContent='Press a key';note.textContent='Press a key to bind it. Escape cancels. Browser and system shortcuts stay reserved.'};
 keyboard.onblur=()=>{keyboard.textContent=keyName(binding.code);keyboard.removeAttribute('aria-pressed');note.textContent=''};
 keyboard.onkeydown=e=>{
  if(!keyboard.hasAttribute('aria-pressed')||e.key==='Tab')return;
  e.preventDefault();e.stopImmediatePropagation();
  if(e.code==='Escape')return keyboard.onblur();
  if(e.repeat||e.metaKey||e.ctrlKey||e.altKey||!keyAllowed(e.code))return;
  binding.code=e.code;save();paint();note.textContent='Punch keyboard binding saved.'
 };
 pad.onchange=()=>{binding.pad=Number(pad.value);save();note.textContent='Punch controller binding saved.'};
 paint();
 return ()=>{binding={...defaults};save();paint();note.textContent=''}
}

export function playableTarget658(g,m,yaw,valid,peers,reach=1.22){
 if(g.superPunch668!==true||!g.root.visible||!g.model||!g.placed||!g.route||g.s<.87||g.bench||g.ball||g.duck>.15||g.task>0||g.motion?.seat||g.busy25||g.nudge25||g.punchReturn667)return false;
 const p=g.root.position,dx=p.x-m.x,dz=p.z-m.z,d2=dx*dx+dz*dz;
 if(Math.abs(p.y-m.y)>.39||d2<.25*.25||d2>reach*reach||(dx*Math.sin(yaw)+dz*Math.cos(yaw))<.71*Math.sqrt(d2))return false;
 for(let i=1;i<=7;i++){
  const deck=valid(m.x+dx*i/8,m.z+dz*i/8,m.y);
  if(!deck||Math.abs(deck[0]-m.y)>.34)return false
 }
 for(const a of peers.values()){
  const q=a.pivot?.position;
  if(!q||!a.pivot.visible||Math.abs(q.y-p.y)>1.1)continue;
  const u=((q.x-m.x)*dx+(q.z-m.z)*dz)/d2;
  if(u>0&&u<1.16&&Math.hypot(q.x-m.x-u*dx,q.z-m.z-u*dz)<.42)return false
 }
 return true
}
function punchDust(scene){
 if(!scene)return;
 const canvas=document.createElement('canvas');canvas.width=canvas.height=64;
 const ctx=canvas.getContext('2d');
 if(!ctx)return;
 const gradient=ctx.createRadialGradient(32,32,2,32,32,30);
 gradient.addColorStop(0,'rgba(255,255,255,.97)');
 gradient.addColorStop(.43,'rgba(255,255,255,.83)');
 gradient.addColorStop(.75,'rgba(255,255,255,.32)');
 gradient.addColorStop(1,'rgba(255,255,255,0)');
 ctx.fillStyle=gradient;ctx.fillRect(0,0,64,64);
 const map=new CanvasTexture(canvas);
 const geometry=new PlaneGeometry(1,1);
 const bursts=[];
 function createBurst(){
  const group=new Group();
  group.name='Visitor punch dust';group.visible=false;scene.add(group);
  const material=new MeshBasicMaterial({map,transparent:true,depthWrite:false,toneMapped:false});
  const puffs=Array.from({length:9},(_,i)=>{
   const a=i*2.39996,puff=new Mesh(geometry,material);
   group.add(puff);
   return {puff,x:Math.cos(a),y:Math.sin(a),speed:.32+.16*(i%4),size:.19+.045*(i%3)}
  });
  const burst={group,material,puffs,start:-Infinity,dx:0,dz:0};
  bursts.push(burst);
  return burst
 }
 createBurst();
 return {
  play(now,p,scale,x,z){
   const b=bursts.find(b=>now-b.start>=420)??(bursts.length<5?createBurst():null);
   if(!b)return;
   b.start=now;b.dx=x;b.dz=z;
   b.group.position.set(p.x-x*.16,p.y+1.27*scale,p.z-z*.16)
  },
  draw(now,cam,visible){
   for(const {group,material,puffs,start,dx,dz} of bursts){
   const age=(now-start)/420;
   group.visible=visible&&age<1;
   if(!group.visible)continue;
   const travel=1-(1-age)**2;
   material.opacity=.94*(1-age)**1.28;
   for(const {puff,x,y,speed,size} of puffs){
    const sideways=x*(.10+speed*travel);
    puff.position.set(dz*sideways+dx*age*.14,y*(.10+speed*travel)*.75+age*.12,-dx*sideways+dz*age*.14);
    puff.quaternion.copy(cam.quaternion);
    puff.scale.setScalar(size*(.65+1.18*travel))
   }
   }
  },
  dispose(){
   for(const {group,material} of bursts){group.removeFromParent();material.dispose()}
   geometry.dispose();map.dispose()
  }
 }
}
function savedDeadline(storage,now,max){
 try{
  const saved=Number(localStorage.getItem(storage))||0;
  const until=Math.min(saved,now+max);
  if(until<saved)localStorage.setItem(storage,String(until));
  return until
 }catch{return 0}
}
export function playful25({root,scene,signal,player,m,meId,others,town,audio,allowed,valid,send,canWatch=()=>true,clock=Date.now}){
 const storage='bw.punch.superCooldown:'+meId;
 let deadline=savedDeadline(storage,clock(),cooldown);
 let walkers=[],active=null,nearby=null,nextCheck=0;
 const dust=punchDust(scene);
 const fire=visitorFlame670(scene);
 const remote=new Map(),returning=new Map();
 const button=document.createElement('button');button.type='button';button.className='punch658';button.hidden=true;root.append(button);
 const title=document.createElement('span'),bindHint=document.createElement('kbd');
 button.append(title,bindHint);
 window.addEventListener('bwinputchange',()=>{nextCheck=0},{signal});
 function saveCooldown(until){
  deadline=Math.max(deadline,until);nextCheck=0;
  try{localStorage.setItem(storage,String(deadline))}catch{}
 }
 function syncCooldown(remain,rejected=false){
  if(!Number.isFinite(remain)||remain<=0)return;
  // The room shares the same cooldown across reconnects and devices.
  if(rejected&&active?.hit){
   const {g}=active,p=g.nudge25.from;
   for(const v of [g.root.position,g.position,g.previous,g.src,g.dest,g.last])v?.copy(p);
   end();deadline=0
  }
  saveCooldown(clock()+Math.min(cooldown,remain))
 }
 function available(){
  return !signal.aborted&&!document.hidden&&allowed()&&player.model?.group&&
   !document.activeElement?.closest?.('input,textarea,select,[contenteditable=true],[role=dialog]')&&
   !town.petLesson&&!town.training&&!town.demo&&!town.people517?.near?.()
 }
 const eligible=(g,reach)=>playableTarget658(g,m,player.pivot.rotation.y,valid,others,reach);
 function target(){
  let best=Infinity,which=null;
  if(!available())return null;
  const a=player.pivot.rotation.y;
  for(const g of walkers)if(eligible(g)){
   const dx=g.root.position.x-m.x,dz=g.root.position.z-m.z;
   const score=Math.hypot(dx,dz)+1.6*Math.abs(dx*Math.cos(a)-dz*Math.sin(a));
   if(score<best){best=score;which=g}
  }
  return which
 }
 function choose(){
  if(active)return available()?true:false;
  const g=available()&&nearby&&eligible(nearby,1.34)?nearby:target();
  if(!g)return false;
  const now=clock();nextCheck=0;
  deadline=Math.max(deadline,savedDeadline(storage,now,cooldown));
  if(now<deadline)return true;
  const rig=player.model.group.userData;
  const p=g.root.position,a=player.pivot.rotation.y;
  rig.nudge25={age:0,punch:true,side:Math.sin(Math.atan2(p.x-m.x,p.z-m.z)-a)};
  g.punchWindup=true;
  active={g,rig,time:now,hit:false};
  return true
 }
 button.addEventListener('pointerdown',e=>{
  e.stopPropagation();
  if(e.pointerType==='touch'&&e.isPrimary){e.preventDefault();button.blur();choose()}
 },{signal});
 button.onclick=()=>{button.blur();choose()};
 function clearFall(g){
  delete g.nudge25;delete g.punchWindup;
  if(g.motion)delete g.motion.nudge25;
  if(g.model?.group)delete g.model.group.userData.nudge25
 }
 function end(){
  if(!active)return;
  const {g,rig}=active;active=null;
  delete rig.nudge25;
  clearFall(g)
 }
 function hit(event,now,dx,dz,volume=1){
  const {g}=event;
  delete g.punchWindup;
  const response=g.nudge25={age:0,fall:true,dx,dz,pushed:0};
  response.from=g.root.position.clone();response.launch=event.launch;
  response.lift=0;
  if(g.motion)g.motion.nudge25=response;
  if(g.model.group)g.model.group.userData.nudge25=response;
  event.hit=true;
  dust?.play(now,g.root.position,g.s,dx,dz);
  if(volume>0){
   audio.punch658?.(volume);
   audio.punchLine667?.('launch',g,volume);
  }
 }
 function fall(event,age){
  event.g.nudge25.age=age;
  if(event.launch?.swim&&!event.splashed&&age>=flightSeconds){
   event.splashed=true;
   if(Math.hypot(event.launch.x-m.x,event.launch.z-m.z)<17)audio.splash?.()
  }
  return age>=tumbleDuration(event)
 }
 function startReturn(event,victim){
  const {g}=event,from=g.nudge25.from;
  const route=g.punchReturn667={goal:null,swim:!!event.launch.swim};
  returning.set(g,{victim,from,route,plan:returnPath(),path:[],recheck:0,nextYell:0})
 }
 function canReach(p,q,distance){
  if(distance<.28||distance>1.31||Math.abs(p.y-q.y)>.43)return false;
  for(let i=1;i<5;i++){
   const u=i/5,foot=valid(p.x+(q.x-p.x)*u,p.z+(q.z-p.z)*u,p.y);
   if(!foot||Math.abs(foot[0]-p.y)>.32)return false
  }
  return true
 }
 function retaliation(g,entry,p,q,now){
  const {victim,attack}=entry,age=(now-attack.at)/1000;
  const anim=g.nudge25;
  if(age>.71&&(!attack.hit||age>2.08))return false;
  anim.age=Math.min(age,.71);
  if(attack.hit&&!attack.spoke&&age>=contactTime658+.12){
   attack.spoke=true;
   const distance=Math.hypot(m.x-p.x,m.y-p.y,m.z-p.z);
   if(distance<22)audio.punchLine667?.('counter',g,Math.max(.18,1-distance/23))
  }
  if(attack.checked||age<contactTime658)return true;
  attack.checked=true;
  const dx=q.x-p.x,dz=q.z-p.z,gap=Math.hypot(dx,dz);
  if(victim.air?.flying||!canReach(p,q,gap)||dx*Math.sin(attack.heading)+dz*Math.cos(attack.heading)<gap*.71)return true;
  attack.hit=true;
  victim.punchRecoil669={at:now,dx:dx/gap,dz:dz/gap};
  dust?.play(now,q,1,dx/gap,dz/gap);
  const ear=Math.hypot(m.x-q.x,m.y-q.y,m.z-q.z);
  if(ear<22)audio.punch658?.(Math.max(.18,1-ear/24));
  return true
 }
 function advanceReturns(now){
  for(const [g,entry] of returning){
   const {victim,route}=entry;
   const p=g.root.position,q=victim.removed?null:victim===player?m:victim.position;
   if(canWatch()&&q){
    const gap=Math.hypot(p.x-q.x,p.z-q.z);
    const ear=Math.hypot(m.x-p.x,m.y-p.y,m.z-p.z);
    if(entry.depart){
     while(entry.path[0]&&Math.hypot(p.x-entry.path[0].x,p.z-entry.path[0].z)<.25)entry.path.shift();
     route.goal=entry.path[0]||null;
     if(route.goal&&now<entry.depart)continue
    }else if(entry.attack){
     if(retaliation(g,entry,p,q,now))continue;
     const away=Math.atan2(q.x-p.x,q.z-p.z)+Math.PI;
     clearFall(g);entry.attack=null;entry.depart=now+2600;
     const exit=escapePoint670(p,away,valid);
     entry.path=exit?entry.plan(p,exit,false):[];
     if(entry.path.length){route.goal=entry.path[0];continue}
    }else if(!route.swim&&!victim.air?.flying&&canReach(p,q,gap)){
     const heading=Math.atan2(q.x-p.x,q.z-p.z);
     g.heading=g.before=g.py=g.ry=heading;
     if(g.root.rotation)g.root.rotation.y=heading;
     entry.attack={at:now,heading,checked:false};
     g.punchWindup=true;route.goal=null;
     const pose=g.nudge25={age:0,punch:true,side:0};
     if(g.motion)g.motion.nudge25=pose;
     if(g.model.group)g.model.group.userData.nudge25=pose;
     continue
    }else{
     while(entry.path[0]&&Math.hypot(p.x-entry.path[0].x,p.z-entry.path[0].z)<.18)entry.path.shift();
     if(now>=entry.recheck&&(!entry.path.length||!entry.last||Math.hypot(q.x-entry.last.x,q.z-entry.last.z)>.7)){
      entry.recheck=now+440;entry.last={x:q.x,z:q.z};
      entry.path=entry.plan(p,q,route.swim);
      if(!entry.path.length)entry.path=entry.plan(p,entry.from,route.swim);
     }
     route.goal=entry.path[0]||null;
     if(route.goal&&!route.swim&&ear<19&&now>=entry.nextYell){
      entry.nextYell=now+3850;
      audio.punchLine667?.('chase',g,Math.max(.16,1-ear/21))
     }
     continue
    }
   }
   if(entry.attack)clearFall(g);
   delete g.punchReturn667;returning.delete(g)
  }
 }
 function receive(id,v){
  const actor=others.get(String(id));
  if(!canWatch()||!actor||actor.removed||remote.has(actor)||!Array.isArray(v)||v.length!==9||!v.every(Number.isFinite)||!Number.isInteger(v[0]))return;
  const [slot,x,y,z,dx,dz]=v,g=walkers[slot];
  if(g?.superPunch668!==true||!g.model||!g.placed||!g.route||g.s<.87||g.nudge25||g.punchReturn667||g===active?.g)return;
  const floor=valid(x,z,y);
  if(!floor||Math.abs(floor[0]-y)>.20)return;
  const span=Math.hypot(dx,dz);
  if(span<.94||span>1.06)return;
  const p=actor.target;
  if(!p||Math.hypot(p.x-x,p.z-z)>3.1)return;
  const facing=Math.atan2(dx,dz),view={punch:true,age:0,side:0,facing};
  const launch=landing(v[6],v[8]);if(!launch)return;
  actor.punchPose667=view;
  remote.set(actor,{g,time:clock(),view,x,y:floor[0],z,dx:dx/span,dz:dz/span,hit:false,launch})
 }
 function advanceRemote(now){
  for(const [actor,event] of remote){
   const {g,view,time,x,y,z,dx,dz}=event,age=(now-time)/1000;
   const volume=Math.max(0,1-Math.hypot(x-m.x,y-m.y,z-m.z)/24);
   if(canWatch()&&!actor.removed&&age<contactTime658+tumbleDuration(event)){
    view.age=age;
    if(age>=contactTime658){
     if(!event.hit&&age<.57&&!g.nudge25&&g!==active?.g){
      const p=g.root.position;
      p.set(x,y,z);
      for(const q of [g.position,g.previous,g.src,g.dest,g.last])q?.copy(p);
      g.heading=g.before=g.ry=g.py=Math.atan2(-dx,-dz);
      hit(event,now,dx,dz,volume)
     }
     if(event.hit)fall(event,age-contactTime658)
    }
    continue
   }
   delete actor.punchPose667;
   if(event.hit){
    if(canWatch()&&!actor.removed)startReturn(event,actor);
    clearFall(g)
   }
   remote.delete(actor)
  }
 }
 function tick(){
  const now=clock();
  advanceRemote(now);
  advanceReturns(now);
  if(now>=nextCheck){
   nextCheck=now+100;
   nearby=active?active.g:target();
   button.hidden=!nearby||!available();
   if(!button.hidden){
    const mode=BWPad.mode(),hint=mode==='pad'?BWPad.prompt(binding.pad,BWPad.current()):mode==='touch'?'':keyName(binding.code);
    const left=Math.ceil((deadline-now)/1000);
    const label=left>0?'Super Punch in '+Math.floor(left/60)+':'+String(left%60).padStart(2,'0'):'Super Punch';
    if(title.textContent!==label)title.textContent=label;
    if(bindHint.textContent!==hint)bindHint.textContent=hint;
    bindHint.hidden=!hint;
    button.disabled=now<deadline||!!active
   }
  }
  if(!active)return;
  const {g,rig,time}=active,age=(now-time)/1000;
  if(!active.hit&&!available())return end();
  if(rig.nudge25){if(age>.66)delete rig.nudge25;else rig.nudge25.age=age}
  if(!active.hit&&age>=contactTime658){
   if(age>.46||!eligible(g,1.34)||now<deadline)return end();
   const p=g.root.position,dx=p.x-m.x,dz=p.z-m.z,len=Math.hypot(dx,dz);
   const slot=walkers.indexOf(g);
   const launch=findLaunch(p,player.pivot.rotation.y);
   if(slot<0||!launch)return end();
   active.launch=launch;
   send?.({t:'punch667',v:[slot,p.x,p.y,p.z,launch.x,launch.y,launch.z]});
   hit(active,now,dx/len,dz/len);
   saveCooldown(now+cooldown)
  }
  if(active.hit&&fall(active,age-contactTime658)){
   if(canWatch())startReturn(active,player);
   end()
  }
 }
 signal.addEventListener('abort',()=>{
  end();
  for(const [actor,event] of remote){delete actor.punchPose667;if(event.hit)clearFall(event.g)}
  for(const [g,entry] of returning){if(entry.attack)clearFall(g);delete g.punchReturn667}
  returning.clear();remote.clear();button.remove();dust?.dispose();fire?.dispose()
 },{once:true});
 return {attach:a=>{walkers=a},tick,draw(cam){
  const now=clock(),shown=canWatch();
  dust?.draw(now,cam,shown);fire?.draw(now,cam,returning,shown)
 },pad:choose,receive,syncCooldown,
  holds:button=>punchPad658(button)&&!!(nearby||active)&&available(),
  get flight(){
   const n=active?.g.nudge25;
   return n?.launch&&n.age<flightSeconds?n:null
  },
  get reacting(){return !!active?.hit}}
}
