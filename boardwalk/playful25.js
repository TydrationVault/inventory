import {BWPad} from './pad.js?v=430d7eecf9';

const key='bw.punch.controls';
const defaults={code:'KeyF',pad:11};
const keyAllowed=code=>/^(?:Key[A-Z]|Digit\d|Numpad(?:\d|Add|Subtract|Multiply|Decimal|Divide)|Bracket(?:Left|Right)|Backquote|Backslash|Comma|Period|Slash|Semicolon|Quote|Equal|Minus|Space)$/.test(code);
const keyName=code=>code.replace(/^Key|^Digit/,'');
export const contactTime658=.29;
export const recoveryTime658=2.24;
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
 const title=document.createElement('h3');title.textContent='Punch a visitor';
 const help=document.createElement('p');help.textContent='Face a nearby adult AI visitor. Each landed punch has a 30-second cooldown.';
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
 keyboard.onclick=()=>{keyboard.setAttribute('aria-pressed','true');keyboard.textContent='Press a key';note.textContent='Press a letter, number, punctuation key or Space. Escape cancels.'};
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
 if(!g.root.visible||!g.model||!g.placed||!g.route||g.s<.87||g.bench||g.ball||g.duck>.15||g.task>0||g.motion?.seat||g.busy25||g.nudge25)return false;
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
export function playful25({root,signal,player,m,meId,others,town,audio,allowed,valid,clock=Date.now}){
 const storage='bw.punch.cooldown:'+meId;
 let deadline=0,walkers=[],active=null,nearby=null,nextCheck=0,reply=null;
 try{deadline=Math.min(Number(localStorage.getItem(storage))||0,clock()+30000)}catch{}
 const button=document.createElement('button');button.type='button';button.className='punch658';button.hidden=true;root.append(button);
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
 function end(){
  if(!active)return;
  const {g,rig}=active;active=null;
  delete rig.nudge25;delete g.nudge25;delete g.punchWindup;
  if(g.motion)delete g.motion.nudge25;
  if(g.model?.group)delete g.model.group.userData.nudge25
 }
 function tick(){
  const now=clock();
  if(now>=nextCheck){
   nextCheck=now+100;
   nearby=active?active.g:target();
   button.hidden=!nearby||!available();
   if(!button.hidden){
    const mode=BWPad.mode(),hint=mode==='pad'?BWPad.prompt(binding.pad,BWPad.current()):mode==='touch'?'':keyName(binding.code);
    const label=now<deadline?'Punch in '+Math.ceil((deadline-now)/1000)+'s':'Punch'+(hint?' · '+hint:'');
    if(button.textContent!==label)button.textContent=label;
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
   delete g.punchWindup;
   const response=g.nudge25={age:0,fall:true,dx:dx/len,dz:dz/len,pushed:0};
   if(g.motion)g.motion.nudge25=response;
   if(g.model.group)g.model.group.userData.nudge25=response;
   active.hit=true;deadline=now+30000;nextCheck=0;
   try{localStorage.setItem(storage,String(deadline))}catch{}
   audio.punch658?.()
  }
  if(active.hit){
   g.nudge25.age=age-contactTime658;
   if(g.nudge25.age>=recoveryTime658){reply=g;end()}
  }
 }
 signal.addEventListener('abort',()=>{end();button.remove()},{once:true});
 return {attach:a=>{walkers=a},tick,draw(){},pad:choose,
  holds:button=>punchPad658(button)&&!!(nearby||active)&&available(),
  reply(){const g=reply;reply=null;return g},
  get reacting(){return !!active?.hit}}
}
