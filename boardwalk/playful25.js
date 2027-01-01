import {BWPad} from './pad.js?v=430d7eecf9';
import {CanvasTexture,Group,Mesh,MeshBasicMaterial,PlaneGeometry} from './three.js?v=18a1fb25';
import {findLaunch,flightSeconds,landing,corridor130} from './visitor-launch667.js';

const key='bw.punch.controls';
const defaults={code:'KeyF',pad:11};
const reservedKeys=new Set(['Escape','Tab','Unidentified','Process','MetaLeft','MetaRight','ControlLeft','ControlRight','AltLeft','AltRight']);
const keyAllowed=code=>typeof code==='string'&&/^[A-Za-z][A-Za-z0-9]{0,24}$/.test(code)&&!reservedKeys.has(code);
const keyName=code=>code.replace(/^Key|^Digit/,'').replace(/^Numpad/,'Num ').replace(/^Arrow/,'')
 .replace(/([a-z])([A-Z])/g,'$1 $2');
export const contactTime658=.29;
export const recoveryTime658=2.34;
const cooldown=60000;
const tumbleDuration=recoveryTime658+flightSeconds-.78;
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
 const help=document.createElement('p');help.textContent='Face a nearby adult visitor to Super Punch. A landed hit takes one minute to recharge. Quest characters are protected.';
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
 if(g.superPunch668!==true||!g.root.visible||!g.model||!g.placed||!g.route||g.s<.87||g.bench||g.ball||g.duck>.15||g.task>0||g.motion?.seat||g.busy25||g.nudge25)return false;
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
export function playful25({root,scene,signal,player,m,meId,others,town,audio,allowed,valid,send,
  location=()=>null,canWatch=()=>true,clock=Date.now}){
 const storage='bw.punch.superCooldown:'+meId;
 let deadline=savedDeadline(storage,clock(),cooldown);
 let walkers=[],active=null,nearby=null,nextCheck=0;
 const dust=punchDust(scene);
 const remote=new Map();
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
  return !signal.aborted&&!document.hidden&&globalThis.BWActivities?.open('punch')!==false&&allowed()&&player.model?.group&&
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
 // Hearing follows the listener's avatar, never a zoomed-out or spectator
 // camera. Both the original player and the cue must be nearby in this room.
 function localSound(actor,source,place=0){
  const sample=()=>{
   if(signal.aborted||!canWatch()||actor.removed||document.hidden)return;
   const space=location(player),other=actor===player?space:location(actor);
   if((space?.kind||0)!==place||(other?.kind||0)!==place)return;
   const ear=space?.point||m,owner=actor===player?ear:other?.point||actor.position||actor.target;
   if(!owner||!source)return;
   const x=source.x-ear.x,z=source.z-ear.z;
   const d=Math.max(Math.hypot(x,source.y-ear.y,z),Math.hypot(owner.x-ear.x,owner.y-ear.y,owner.z-ear.z));
   if(!(d<11.5))return;
   const u=Math.min(1,(11.5-d)/10);
   return {x,z,level:u*u*(3-2*u)}
  };
  return sample()?sample:null
 }
 function hit(event,now,dx,dz,actor=player){
  const {g}=event;
  delete g.punchWindup;
  const response=g.nudge25={age:0,fall:true,dx,dz,pushed:0};
  response.from=g.root.position.clone();response.launch=event.launch;
  response.lift=0;
  if(g.motion)g.motion.nudge25=response;
  if(g.model.group)g.model.group.userData.nudge25=response;
  event.hit=true;
  dust?.play(now,g.root.position,g.s,dx,dz);
  const at=localSound(actor,response.from);
  if(at){
   audio.punch658?.(at);
   audio.punchLine667?.('launch',g,at)
  }
 }
 function fall(event,age){
  event.g.nudge25.age=age;
  return age>=tumbleDuration
 }
 function receive(id,v){
  const actor=others.get(String(id));
  if(!canWatch()||location(player)||!actor||actor.removed||remote.has(actor)||!Array.isArray(v)||v.length!==9||!v.every(Number.isFinite)||!Number.isInteger(v[0]))return;
  const [slot,x,y,z,dx,dz]=v,g=walkers[slot];
  if(g?.superPunch668!==true||!g.model||!g.placed||!g.route||g.s<.87||g.nudge25||g===active?.g)return;
  const floor=valid(x,z);
  if(!floor||Math.abs(floor[0]-y)>.20)return;
  const span=Math.hypot(dx,dz);
  if(span<.94||span>1.06)return;
  const p=actor.target;
  if(!p||Math.hypot(p.x-x,p.z-z)>3.1)return;
  const facing=Math.atan2(dx,dz),view={punch:true,age:0,side:0,facing};
  const launch=landing(v[6],v[8]);if(!launch||launch.swim||!corridor130(launch,{x,z,y:floor[0]}))return;
  actor.punchPose667=view;
  remote.set(actor,{g,slot,time:clock(),view,x,y:floor[0],z,dx:dx/span,dz:dz/span,hit:false,launch})
 }
 function advanceRemote(now){
  for(const [actor,event] of remote){
   const {g,view,time,x,y,z,dx,dz}=event,age=(now-time)/1000;
   if(canWatch()&&!actor.removed&&age<contactTime658+tumbleDuration){
    view.age=age;
    if(age>=contactTime658){
     // A late frame can skip contact completely. Join the current point
     // in the flight, without replaying a finished hit or taking another
     // player's reaction away from a visitor already in recovery.
     if(!event.hit&&!event.skipped){
      if(age>=contactTime658+flightSeconds||g.nudge25||g===active?.g||g.punchReturn667||!g.model||!g.placed){
       event.skipped=true;
       continue
      }
      const p=g.root.position;
      p.set(x,y,z);
      for(const q of [g.position,g.previous,g.src,g.dest,g.last])q?.copy(p);
      g.heading=g.before=g.ry=g.py=Math.atan2(-dx,-dz);
      hit(event,now,dx,dz,actor)
     }
     if(event.hit)fall(event,age-contactTime658)
    }
    continue
   }
   delete actor.punchPose667;
   if(event.hit)clearFall(g)
   remote.delete(actor)
  }
 }
 function tick(){
  const now=clock();
  advanceRemote(now);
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
   active.launch=launch;active.slot=slot;
   send?.({t:'punch667',v:[slot,p.x,p.y,p.z,launch.x,launch.y,launch.z]});
   hit(active,now,dx/len,dz/len);
   saveCooldown(now+cooldown)
  }
  if(active.hit&&fall(active,age-contactTime658)){
   end()
  }
 }
 signal.addEventListener('abort',()=>{
  end();
  for(const [actor,event] of remote){delete actor.punchPose667;if(event.hit)clearFall(event.g)}
  remote.clear();button.remove();dust?.dispose()
 },{once:true});
 return {attach:a=>{walkers=a},tick,draw(cam){
  const now=clock(),shown=canWatch();
  const place=location(player)?.kind||0;
  dust?.draw(now,cam,shown&&!place);
 },drawArena(){},pad:choose,receive,receiveChase(){},syncCooldown,
  holds:button=>punchPad658(button)&&!!(nearby||active)&&available(),
  get flight(){
   const n=active?.g.nudge25;
   return n?.launch&&n.age<flightSeconds?n:null
  },
  get reacting(){return !!active?.hit||remote.size>0}}
}
