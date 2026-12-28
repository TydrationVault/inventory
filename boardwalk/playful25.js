// A local-only sight gag. Targets come exclusively from the two walking
// visitor pools; no social, combat, reward or network action is emitted.
import * as T from './three.js?v=18a1fb25';
import {visitorKey} from './visitor-vault22.js';
const reactions=['Whoa, what the heck, man?!','Hey, watch it!','Bro, I just got here!','Easy there, champ!','There goes my balance!','Is that a new dance?'];
const ease=u=>(u=Math.max(0,Math.min(1,u)),u*u*(3-2*u));
const reach=1.48;
const stamp=()=>performance.timeOrigin+performance.now();
export function chargePool25(saved){
 // A full bucket earns nothing. Regeneration and the rolling quota are
 // independent: a quick three-tap burst cannot buy a fourth hit at 20s.
 let count=3,next=0,hits=[];
 if(saved&&Number.isInteger(saved.count)&&saved.count>=0&&saved.count<=3&&
   Number.isFinite(saved.next)&&Array.isArray(saved.hits)&&saved.hits.every(Number.isFinite)){
  count=saved.count;next=saved.next;hits=saved.hits.slice(-3)
 }
 function read(t){
  while(count<3&&t>=next){count++;next=count===3?0:next+20000}
  while(hits.length&&t-hits[0]>=60000)hits.shift();
  const blocked=hits.length>=3?hits[0]+60000:0;
  const wait=Math.max(blocked,count===0?next:0);
  return {count,ready:wait<=t,seconds:Math.ceil(Math.max(0,(wait||next)-t)/1000)}
 }
 return {read,spend(t){
  if(!read(t).ready)return false;
  if(count===3)next=t+20000;
  count--;hits.push(t);return true
 },snapshot:()=>({count,next,hits:[...hits]})}
}
export function playful25({root,canvas,signal,player,m,meId,others,cam,town,audio,allowed,valid,clock=stamp}){
 const store='bw:visitor25:'+meId;
 let saved;
 try{saved=JSON.parse(localStorage.getItem(store))}catch{}
 const pool=chargePool25(saved);
 const point=new T.Vector3(),ray=new T.Vector3();
 let walkers=[],press,active=null,last=-1,previous='',coolAt=0,promptAt=0;
 const reduce=matchMedia('(prefers-reduced-motion:reduce)');
 const layer=document.createElement('div');
 layer.className='visitor25';
 layer.style.cssText='position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:6;color:white;font:700 14px/1.2 system-ui';
 layer.innerHTML='<div hidden style="position:absolute;right:max(16px,env(safe-area-inset-right));bottom:calc(82px + env(safe-area-inset-bottom));background:#072038e8;border-radius:18px;border:1px solid #adc6d855;padding:7px 11px;font-size:13px;font-variant-numeric:tabular-nums;box-shadow:0 2px 6px #0527422b"><span style="color:#ffdc73;letter-spacing:2px"></span><span></span></div>'+
  '<div hidden style="position:absolute;color:#fff8dc;text-align:center;white-space:nowrap;font-size:clamp(14px,1.3vw,19px);text-shadow:0 2px 3px #092440;-webkit-text-stroke:3px #0a253f;paint-order:stroke fill;transform:translate(-50%,-100%)"></div>'+
  '<svg hidden viewBox="0 0 120 92" width="112" height="86" style="position:absolute;overflow:visible"><path d="M22 40 5 12 37 22 40 2 60 19 79 3 79 23 112 17 93 39 118 54 88 59 99 85 69 69 54 88 47 68 16 83 27 59 2 54Z" stroke="#0d2d4b" stroke-width="4" stroke-linejoin="round" fill="#ffbd28"/><path d="M18 24 48 35 53 17 67 34 95 27 83 45 99 53 75 55 70 70 59 57 35 71 40 54 17 49 34 40Z" fill="#fff6b8"/><text x="60" y="52" fill="#0a2e47" style="font:bold italic 24px system-ui" text-anchor="middle">BOOP!</text></svg>';
 const [pill,line,burst]=layer.children;
 burst.style.display='none';root.append(layer);
 const text=msg=>{if(previous!==msg){pill.lastChild.textContent=msg;previous=msg}};
 function meter(now,force=false){
  if(!force&&now<coolAt)return;
  coolAt=now+160;
  const {count,ready,seconds}=pool.read(now);
  pill.hidden=!allowed()||count===3&&ready&&now>=promptAt;
  if(pill.hidden)return;
  pill.firstChild.textContent='●'.repeat(count)+'○'.repeat(3-count);
  text(!ready?' Wait '+seconds+'s':count<3?' Shove · +1 in '+seconds+'s':' Playful shove')
 }
 function end(){
  if(active){
   const {g,rig}=active;
   if(rig)delete rig.nudge25;
   if(g.motion)delete g.motion.nudge25;
   if(g.model?.group)delete g.model.group.userData.nudge25;
   delete g.nudge25;active=null
  }
  line.hidden=true;burst.style.display='none'
 }
 function available(){
  const target=document.activeElement;
  return !signal.aborted&&!document.hidden&&allowed()&&player.model?.group&&
   !target?.closest?.('input,textarea,select,[contenteditable=true],[role=dialog]')&&
   !town.petLesson&&!town.training&&!town.demo&&!town.people517?.near?.()
 }
 function canSee(g){
  if(!g.root.visible||!g.placed||!g.route||g.bench||g.ball||g.duck>.15||g.task>0||g.motion?.seat||g.busy25)return false;
  const p=g.root.position,dx=p.x-m.x,dz=p.z-m.z,d=Math.hypot(dx,dz);
  if(Math.abs(p.y-m.y)>.46||d<.28||d>reach)return false;
  const angle=player.pivot.rotation.y;
  if((dx*Math.sin(angle)+dz*Math.cos(angle))<.64*d)return false;
  // Only across a continuous walkable lane, not through a wall, rail or
  // another person. No player data is passed to the reaction system.
  for(let i=1;i<8;i++){
   const floor=valid(m.x+dx*i/8,m.z+dz*i/8,m.y);
   if(!floor||Math.abs(floor[0]-m.y)>.47)return false
  }
  for(const other of others.values()){
   const q=other.pivot?.position;
   if(!q||other.pivot.visible===false||Math.abs(q.y-p.y)>1.2)continue;
   const u=((q.x-m.x)*dx+(q.z-m.z)*dz)/(d*d);
   if(u>0&&u<1.18&&Math.hypot(q.x-m.x-u*dx,q.z-m.z-u*dz)<.42)return false
  }
  return true
 }
 function choose(e){
  if(!available()||active)return false;
  const lock=document.pointerLockElement===canvas;
  if(e){
   const rect=canvas.getBoundingClientRect();if(!rect.width||!rect.height)return false;
   if(town.dogs?.pick24(e,rect))return false;
   ray.set(lock?0:(e.clientX-rect.left)*2/rect.width-1,lock?0:1-(e.clientY-rect.top)*2/rect.height,.5).unproject(cam).sub(cam.position).normalize()
  }
  let best=Infinity,pick;
  for(const g of walkers){
   if(!canSee(g))continue;
   const p=g.root.position,h=g.s*(g.model.height||1.8);
   let score;
   if(e){
    // Intersect a vertical body capsule, clamping to both end caps.
    const o=cam.position,x=p.x-o.x,z=p.z-o.z;
    const along=(x*ray.x+z*ray.z)/Math.max(.0001,ray.x*ray.x+ray.z*ray.z);
    const y=Math.max(p.y+h*.21,Math.min(o.y+along*ray.y,p.y+h*.86))-o.y;
    score=x*ray.x+y*ray.y+z*ray.z;
    if(score<=0||x*x+y*y+z*z-score*score>.12*g.s*g.s)continue
   }else{
    const dx=p.x-m.x,dz=p.z-m.z,a=player.pivot.rotation.y;
    score=Math.hypot(dx,dz)+1.45*Math.abs(dx*Math.cos(a)-dz*Math.sin(a))
   }
   if(score<best){best=score;pick=g}
  }
  if(!pick)return false;
  const now=clock();
  if(!pool.read(now).ready){meter(now,true);return true}
  const p=pick.root.position,dx=p.x-m.x,dz=p.z-m.z,len=Math.hypot(dx,dz);
  const rig=player.model.group.userData;
  active={g:pick,rig,time:now,hit:false,dx:dx/len,dz:dz/len};
  rig.nudge25={age:0,shove:true,side:Math.sin(Math.atan2(dx,dz)-player.pivot.rotation.y)};
  return true
 }
 function tick(){
  const now=clock();meter(now);
  if(!active)return;
  const {g,time,rig,dx,dz}=active,age=(now-time)/1000;
  if(age>2.15||signal.aborted||!allowed()||!g.placed)return end();
  if(rig.nudge25){
   if(age>.49)delete rig.nudge25;
   else rig.nudge25.age=age
  }
  if(!active.hit&&age>=.126){
   if(age>.45||!canSee(g)||!pool.spend(now))return end();
   try{localStorage.setItem(store,JSON.stringify(pool.snapshot()))}catch{}
   active.hit=true;
   const response=g.nudge25={age:0,dx,dz,pushed:0};
   if(g.motion)g.motion.nudge25=response;
   if(g.model.group)g.model.group.userData.nudge25=response;
   last=(last+1+Math.floor(Math.random()*(reactions.length-1)))%reactions.length;
   line.textContent=reactions[last];
   audio?.chatter?.(visitorKey(g),1,true,'after');
   promptAt=now+3500;meter(now,true)
  }
  if(g.nudge25){
   g.nudge25.age=age-.126;
   if(age>1.73){
    delete g.nudge25;
    if(g.motion)delete g.motion.nudge25;
    if(g.model.group)delete g.model.group.userData.nudge25
   }
  }
 }
 function draw(){
  if(!active?.hit)return;
  const {g,time}=active,age=(clock()-time)/1000-.126;
  const p=g.root.position,h=g.s*(g.model.height||1.8);
  point.copy(p);point.y+=h+.36;point.project(cam);
  line.hidden=!g.root.visible||Math.abs(point.x)>1.1||Math.abs(point.z)>1||point.y<-.95;
  const pop=!line.hidden&&age<.43;
  burst.style.display=pop?'block':'none';
  if(line.hidden)return;
  const w=canvas.clientWidth,H=canvas.clientHeight;
  const x=(point.x+1)*w*.5,y=(1-point.y)*H*.5;
  const margin=Math.min(148,w/2);
  line.style.left=Math.min(w-margin,Math.max(margin,x))+'px';
  line.style.top=Math.max(96,y)+'px';
  line.style.opacity=1-ease((age-1.64)/.36);
  if(pop){
   point.copy(p);point.y+=h*.62;point.project(cam);
   burst.style.left=(1+point.x)*.5*w+'px';burst.style.top=(1-point.y)*.5*H+'px';
   burst.style.transform='translate(-50%,-50%) rotate(-10deg) scale('+(reduce.matches?1:.6+.53*ease(age/.106)-.2*ease((age-.11)/.26))+')';
   burst.style.opacity=1-ease((age-.23)/.2)
  }
 }
 canvas.addEventListener('pointerdown',e=>{
  press=e.pointerType==='mouse'&&e.button===0&&e.isPrimary!==false&&available()?{id:e.pointerId,x:e.clientX,y:e.clientY,t:e.timeStamp}:null
 },{signal});
 canvas.addEventListener('pointermove',e=>{if(press&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>5)press=null},{signal});
 canvas.addEventListener('pointercancel',()=>press=null,{signal});
 canvas.addEventListener('pointerup',e=>{
  const a=press;press=null;
  if(a&&a.id===e.pointerId&&e.button===0&&e.timeStamp-a.t<475&&Math.hypot(e.clientX-a.x,e.clientY-a.y)<=5)choose(e)
 },{signal});
 signal.addEventListener('abort',()=>{end();layer.remove()},{once:true});
 return {attach:a=>{walkers=a},tick,draw,pad:()=>choose(null),get reacting(){return !!active?.hit}}
}
