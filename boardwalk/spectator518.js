// Owner camera. Use only actors the current public room already sends.
// Never subscribe to other rooms, move the owner, or change voice proximity.
import * as T from './three.js?v=18a1fb25';
import {fraction,entranceWidth} from './land.js?v=2612271115';

const clamp=(v,lo,hi)=>Math.max(lo,Math.min(v,hi));
const turns=[0,.78,-.78,1.56,-1.56,2.35,-2.35,Math.PI];
export function watchPlayers({root,cam,others,signal,owner,authorize,publicActor,available,freeze,notice,arena}){
 let who=null,ringside=false,serial=0,yaw=0,height=0,reach=0,offset=0,priorX=0,priorZ=0;
 const bw=root.closest('#bw'),focus=new T.Vector3(),eye=new T.Vector3(),trial=new T.Vector3();
 const cover=document.createElement('div'),bar=document.createElement('div');
 const caption=document.createElement('span'),name=document.createElement('bdi'),stop=document.createElement('button');
 cover.className='watch518';stop.type='button';stop.textContent='Stop watching';
 caption.append('Watching ',name);caption.setAttribute('role','status');
 bar.append(caption,stop);cover.append(bar);
 const peer=id=>{
  if(!owner()||signal.aborted)return null;
  const a=others.get(String(id));
  if(!a||a.removed||a.touring||!publicActor(a))return null;
  return arena?.hasVisitor(a.id)&&!arena.canObserve(a.id)?null:a
 };
 function end(message){
  ++serial;
  if(!who)return;
  who=null;cover.remove();bw?.classList.remove('spectating518','ringside652');
  if(ringside){ringside=false;arena.stopObserving()}
  if(!signal.aborted){freeze(false);if(message)notice(message)}
 }
 const stopHint=()=>{stop.textContent='Stop watching'+(window.BWPad?.active()?' · '+window.BWPad.prompt(1):'')};
 window.addEventListener('bwinputchange',stopHint,{signal});stopHint();
 stop.onclick=()=>end();
 signal.addEventListener('abort',()=>end(),{once:true});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)end()},{signal});
 window.addEventListener('keydown',e=>{
  if(!who||e.code!=='Escape')return;
  e.preventDefault();e.stopImmediatePropagation();end()
 },{signal,capture:true});
 async function start(id){
  if(who||signal.aborted||!owner())return false;
  const a=peer(id);
  if(!a){notice('That player is no longer on this Boardwalk.');return false}
  const hall=!!arena?.hasVisitor(a.id);
  if(!available(hall)){notice('Finish your current activity before watching.');return false}
  const n=++serial;
  let ok=false;
  try{ok=await authorize(hall?'ringside652':undefined)}catch{}
  if(n!==serial||signal.aborted)return false;
  if(ok!==true||!owner()){notice('Could not confirm owner access.');return false}
  if(a!==peer(id)||hall!==!!arena?.hasVisitor(a.id)||!available(hall)||document.hidden){
   notice('This player is no longer available to watch.');return false
  }
  if(hall){
   if(!arena.observe(a.id)){notice('Arena view unavailable. Try again in a moment.');return false}
   ringside=true;bw?.classList.add('ringside652')
  }
  who=a;reach=offset=0;name.textContent=who.username||'Player';
  freeze(true);bw?.classList.add('spectating518');root.append(cover);
  stop.focus({preventScroll:true});return true
 }
 // Names remain inert for all other players and for private projections.
 function label(a,enabled){
  const tag=a.tag;
  if(!tag||!!a.watch518===enabled)return;
  a.watch518=enabled;
  if(enabled){
   tag.classList.add('watchName518');tag.style.pointerEvents='auto';tag.tabIndex=0;
   tag.title='Spectate '+a.username;tag.setAttribute('aria-label',tag.title);tag.setAttribute('role','button');
   tag.onclick=event=>{event.stopPropagation();start(a.id)};
   tag.onkeydown=event=>{
    if(!event.repeat&&(event.code==='Space'||event.code==='Enter')){
     event.preventDefault();event.stopPropagation();start(a.id)
    }
   }
  }else{
   tag.classList.remove('watchName518');tag.style.pointerEvents='none';
   for(const attr of ['tabindex','role','title','aria-label'])tag.removeAttribute(attr);
   tag.onclick=tag.onkeydown=null
  }
 }
 function frame(dt){
  if(!who)return null;
  if(!available(ringside)||peer(who.id)!==who||ringside!==!!arena?.hasVisitor(who.id)){
   end('Stopped watching.');return null
  }
  // The Arena renders its own camera. Keep the exterior viewpoint intact.
  if(ringside)return who.position;
  const p=who.position,pose=who.sea;
  const vehicle=pose==='ski'||pose==='atv'||pose==='rescue'||pose==='sail'||pose==='surfboard'||pose==='kayak';
  const swim=pose==='swim'||pose==='paddle';
  // The pose code travels separately from the wheels' actual height.
  // At the figure-eight crossing both levels have the same horizontal
  // coordinates, so a gate reset can also be a purely vertical snap.
  const feet=pose==='atv'?who.pivot.position.y:p.y;
  const level=feet+(swim?.36:pose==='sail'?2:pose==='kayak'?.89:vehicle?1.24:1.12-.3*(who.low||0));
  const snap=!reach||Math.hypot(p.x-priorX,p.z-priorZ)>5||Math.abs(level-height)>2.8;
  priorX=p.x;priorZ=p.z;
  if(snap){yaw=who.face;height=level;offset=0}
  yaw+=Math.atan2(Math.sin(who.face-yaw),Math.cos(who.face-yaw))*(1-Math.exp(-8*dt));
  height+=(level-height)*(1-Math.exp(-(vehicle?6:13)*dt));
  focus.set(p.x,height,p.z);
  const radius=(cam.aspect<.9?4.65:4.12)+(vehicle?1.3+clamp(who.speed/9,0,1.45):0);
  const lower=feet<.72&&p.z>3&&p.z<60.2;
  const below=swim&&p.y<-.55;
  const clearance=(shift,target)=>{
   const s=yaw+shift;
   target.set(p.x-Math.sin(s)*radius,height+(vehicle?1.88:1.36),p.z+Math.cos(s)*radius);
   const under=lower&&Math.min(Math.abs(p.x),Math.sign(p.x)*target.x)<entranceWidth(p.z)+1.1;
   if(under)target.y=Math.min(target.y,1.58);
   else if(below)target.y=clamp(target.y,Math.min(-.2,.16-.39*(target.z-60.1)),-.19);
   const t=fraction(focus,target,.13,under);
   return Math.max(.08,t-.05/radius)
  };
  // When backing against a kiosk, keep a clear shoulder instead of
  // squeezing the camera into the watched avatar.
  let best=clearance(0,eye),chosen=0;
  if(best*radius<2.15){
   for(const side of turns){
    if(!side)continue;
    const t=clearance(side,trial);
    if(t>best+(offset===side?0:.075)){best=t;chosen=side;eye.copy(trial)}
    if(best*radius>=3.3)break
   }
  }
  offset=chosen;
  reach=snap?best:Math.min(best,reach+(best-reach)*(1-Math.exp(-9*dt)));
  cam.position.copy(focus).lerp(eye,reach);cam.lookAt(focus);cam.updateMatrixWorld();
  return p
 }
 return {start,end,frame,label,can:id=>!!peer(id),get active(){return !!who},get target(){return who}}
}
