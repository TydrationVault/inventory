// The guide's tour only borrows the current camera. Neither a destination
// nor an action is sent to the room as the camera crosses the island.
import * as T from './three.js?v=18a1fb25';
import {kiosks,vaultCenter,wheelStand} from './layout.js?v=0728212e06';
import {pierY} from './promenade-layout.js';
import {rentals} from './beach.js?v=7f56554600';
import {schoolSpot} from './school-layout.js';

const stops=[
 ['vaultlive','The Vault',"That's the vault. You can get items and clothing by opening free vaults or the vaults in the shop. You can use these items in game!",10.67],
 ['wheel516','Ticket Wheel',"Hey, collect your free spins here. Trust me, you'll need those for the boardwalk—you can also buy them here in the shop.",9.55],
 ['rings','Ring Toss & Basketball',"This is just one of many ways to earn tickets. Let me show you the beach rentals and surf school.",8.27],
 ['rentals','Beach Rentals & Surf School',"Here at Beach Rentals and Surf School, you can grab a surfboard, rent rides to explore the island, or hit the waves!",9.32],
 ['welcome','Back to the Boardwalk',"Now you've seen it, go enjoy it!",3.38]
];
const {sin,cos,min,max,PI}=Math;
const mix=(a,b,u)=>a+(b-a)*u;
const ease=v=>{const t=min(1,max(0,v));return t*t*(3-2*t)};
const volume=prefs=>{
 const p=(typeof prefs==='function'?prefs():prefs)||{};
 return p.muted||document.hidden?0:min(1,max(0,(p.master??100)*(p.effects??55)*.00008))
};
// Keep the media element unlocked between stops on phones. Replacing a
// source cannot revive a previous line after its play promise settles.
let player,stopVoice;
export function speak46(i,prefs){
 stopVoice?.();
 if(!volume(prefs)||!Number.isInteger(i)||i<0||i>6||!window.Audio)return ()=>{};
 const media=player??=new Audio();
 const stop=()=>{
  if(stopVoice!==stop)return;
  stopVoice=null;media.pause();media.removeAttribute('src');media.load();
  document.removeEventListener('visibilitychange',visibility)
 };
 const visibility=()=>{if(document.hidden)stop()};
 stopVoice=stop;
 media.volume=volume(prefs);media.muted=false;
 media.src=new URL('./guide46-'+i+'.mp3',import.meta.url).href;
 document.addEventListener('visibilitychange',visibility);
 media.play()?.catch(()=>{if(stopVoice===stop)stop()});
 return stop
}
const ring=kiosks.find(k=>k.id==='rings'),hoop=kiosks.find(k=>k.id==='hoops');
function shot(i,t,cam,narrow){
 const scale=1/max(.37,cam.aspect*2*Math.tan(cam.fov*PI/360)/(cam.zoom||1));
 let x,z,y,angle,rise,range;
 if(i<2){
  const o=i===0?vaultCenter:wheelStand;
  x=o.x;z=o.z;y=pierY+(i?2.14:2.44);
  angle=o.yaw+mix(-.19,.17,t);
  range=min(11.3,max(i?7.6:9.4,(i?5.5:7.7)*scale));
  rise=(i?2.35:2.69)+.12*range
 }else if(i===2){
  x=ring.x-.42;z=mix(ring.z,hoop.z,ease((t-.12)/.76));
  y=pierY+1.98;angle=ring.yaw+mix(-.16,.16,t);
  range=min(9.32,max(7.45,5.9*scale));rise=2.21
 }else{
  x=mix(rentals.x,schoolSpot.x,ease((t-.13)/.72));
  z=mix(rentals.z,schoolSpot.z,t);y=2.01;
  angle=PI+mix(-.21,.21,t);range=max(12.2,9.1*scale);rise=5.46
 }
 const p=new T.Vector3(x+range*sin(angle),y+rise,z+range*cos(angle));
 // Compose above the caption and controls, without changing player FOV.
 const pitch=Math.atan2(rise,range)+(narrow?.142:.105);
 return [p,new T.Quaternion().setFromEuler(new T.Euler(-pitch,angle,0,'YXZ'))]
}
const html=`<style>
:host{display:block;isolation:isolate;color:#f8fcff;font:600 16px/1.4 system-ui,sans-serif;background:linear-gradient(transparent 52%,#0413235c);touch-action:manipulation;user-select:none;-webkit-user-select:none}
*{box-sizing:border-box}
section{position:absolute;left:50%;transform:translateX(-50%);bottom:max(env(safe-area-inset-bottom),14px);width:min(calc(100% - 24px),630px);border:1px solid #82b8cc88;background:linear-gradient(120deg,#133d54f7,#071934f7);box-shadow:0 8px 32px #01132344;border-radius:20px;padding:16px 19px}
header,footer,button,.marks{display:flex;align-items:center;gap:9px}
header{color:#9eeee3;font-size:13px;justify-content:space-between}
.marks{gap:4px}
i{display:block;width:17px;height:4px;background:#668597;border-radius:6px}
i.on{background:#ffda75}
h2{font:bold clamp(19px,4.6vw,25px)/1.2 Georgia,serif;color:#ffe396;margin:5px 0}
p{font-size:clamp(14px,3.45vw,16px);margin:0 0 13px;font-weight:520;text-wrap:pretty}
footer{justify-content:flex-end}
button{cursor:pointer;border:1px solid #7598b6;color:#fff;border-radius:12px;min-height:46px;justify-content:center;min-width:115px;background:#1b3e5e;font:750 15px/1.2 system-ui;padding:9px 15px;touch-action:manipulation}
button:focus-visible{outline:3px solid #cbf8ff;outline-offset:3px}
button:hover{filter:brightness(1.12)}
.next{color:#09223b;background:linear-gradient(#ffe6a2,#ffc353);border-color:#ffe092}
kbd{font:inherit;font-size:12px;min-width:23px;padding:3px;border:1px solid currentColor;border-radius:8px}
kbd:empty,svg[hidden]{display:none}
svg{position:absolute;width:58px;height:42px;filter:drop-shadow(0 2px 5px #021831aa);pointer-events:none;transform-origin:center}
@media(max-width:500px){section{padding:13px 14px}button{flex:1;min-width:0;padding:6px 4px;font-size:14px}}
@media(max-height:500px) and (min-width:500px){section{display:grid;grid-template-columns:minmax(0,1fr) auto;column-gap:15px;width:min(830px,calc(100% - 50px));padding:10px 16px;bottom:max(7px,env(safe-area-inset-bottom))}header{font-size:11px}h2{font-size:18px;margin:3px 0}p{font-size:13px;line-height:1.24;margin:0}footer{grid-area:1/2/4;flex-direction:column;gap:5px;align-items:stretch}button{min-height:42px;padding:7px 10px;font-size:13px}}

section footer button{font-size:var(--copy691,15px);min-height:var(--row691,46px);min-width:0;white-space:normal;overflow-wrap:anywhere}
section p{font-size:var(--copy691,15px)}
section kbd{font-size:var(--caption691,12px)}
section{max-height:calc(100% - 28px - env(safe-area-inset-top) - env(safe-area-inset-bottom));overflow:auto;touch-action:pan-y}
</style>
<svg hidden aria-hidden="true" viewBox="0 0 58 42"><path fill="#ffdc46" stroke="#7c4b08" stroke-width="1.8" stroke-linejoin="round" d="M3 13H29V3L55 21L29 39V29H3Z"/></svg>
<section aria-label="Boardwalk tour"><header><span></span><div class="marks" aria-hidden="true">${'<i></i>'.repeat(5)}</div></header>
<h2></h2><p aria-live="polite" aria-atomic="true"></p>
<footer><button type="button" class="skip"><kbd></kbd>Skip Flyover</button><button type="button" class="next"><kbd></kbd>Next <b aria-hidden="true">→</b></button></footer></section>`;
export function flyover46(host,close,ended,opts={}){
 const root=host.shadowRoot||host.attachShadow({mode:'open'});
 root.innerHTML=html;
 const get=s=>root.querySelector(s),next=get('.next'),skip=get('.skip'),arrow=get('svg');
 const ac=new AbortController(),quiet=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let page=-1,elapsed=0,travel=0,depart,last,home,activeCam,done=false,line,device='',padIndex=null,was=[];
 let pointerQueued=0;
 const place=()=>{
  if(done||page!==1)return;
  const target=opts.shop||document.querySelector('#bw .bw6-shop');
  const b=target?.getBoundingClientRect(),h=host.getBoundingClientRect();
  if(!b?.width||!h.width){arrow.setAttribute('hidden','');return}
  const left=b.left+b.width*.5<h.left+h.width*.5;
  arrow.style.left=(left?b.right+7:b.left-65)-h.left+'px';
  arrow.style.top=b.top+b.height*.5-h.top-21+'px';
  arrow.style.transform=left?'rotate(180deg)':'';
  arrow.removeAttribute('hidden')
 };
 const layout=()=>{cancelAnimationFrame(pointerQueued);pointerQueued=requestAnimationFrame(place)};
 const observer=window.ResizeObserver&&new ResizeObserver(layout);
 observer?.observe(host);if(opts.shop)observer?.observe(opts.shop);
 window.addEventListener('resize',layout,{signal:ac.signal});
 const remember=c=>[c.position.clone(),c.quaternion.clone()];
 function cancel(){
  if(done)return;
  done=true;line?.();ac.abort();observer?.disconnect();cancelAnimationFrame(pointerQueued);
  if(home){activeCam.position.copy(home[0]);activeCam.quaternion.copy(home[1]);activeCam.updateMatrixWorld()}
  delete host.dataset.page;root.replaceChildren();ended()
 }
 function exit(){
  if(done)return;
  host.dataset.route='kai';cancel();close()
 }
 function advance(){
  if(done)return;
  line?.();
  if(++page===stops.length)return exit();
  const [id,title,words]=stops[page];
  host.dataset.stop=id;host.dataset.page=String(page);
  get('header span').textContent='Isla   ·   '+(page+1)+' of '+stops.length;
  get('h2').textContent=title;get('p').textContent=words;
  root.querySelectorAll('i').forEach((bar,i)=>bar.classList.toggle('on',i<=page));
  arrow.setAttribute('hidden','');if(page===1)layout();
  elapsed=0;depart=null;
  line=speak46(page+2,opts.prefs)
 }
 next.onclick=advance;skip.onclick=exit;
 window.addEventListener('keydown',e=>{
  if(done||host.parentElement?.inert||e.altKey||e.ctrlKey||e.metaKey||e.isComposing||window.__VCHK?.pending)return;
  if(!['Space','Enter','Escape','Tab','ArrowRight'].includes(e.code))return;
  e.preventDefault();e.stopImmediatePropagation();
  if(e.repeat)return;
  if(e.code==='Tab')return (root.activeElement===next?skip:next).focus({preventScroll:true});
  if(e.code==='Escape'||(e.code!=='ArrowRight'&&root.activeElement===skip))exit();else advance()
 },{capture:true,signal:ac.signal});
 function input(){
  const pad=window.BWPad?.current?.()||null;
  const signature=[pad?.id,window.BWPad?.mode?.(),window.BWPad?.revision].join('/');
  if(signature!==device){
   device=signature;
   const padHint=k=>pad&&window.BWPad.mode?.()==='pad'?window.BWPad.prompt(k,pad):'';
   get('.next kbd').textContent=padHint(0);get('.skip kbd').textContent=padHint(1)
  }
  if(!pad){padIndex=null;return}
  const buttons=[!!pad.buttons[0]?.pressed,!!pad.buttons[1]?.pressed];
  if(padIndex===pad.index){
   if(buttons[1]&&!was[1])exit();else if(buttons[0]&&!was[0])advance()
  }
  padIndex=pad.index;was=buttons
 }
 function move(dt,cam,D,narrow){
  if(done||host.parentElement?.inert||window.__VCHK?.pending||document.hidden){padIndex=null;return}
  // world.js recomputes the follow camera before calling move() on every
  // frame. Rebase the next shot on the last *rendered* flyover pose.
  if(!home){home=remember(cam);activeCam=cam;last=remember(cam)}
  input();if(done)return;
  if(stopVoice===line&&player){
   const level=volume(opts.prefs);if(player.volume!==level)player.volume=level
  }
  if(!depart){
   depart=[last[0].clone(),last[1].clone()];
   travel=quiet?0:[2.24,1.31,1.73,1.92,2.94][page]
  }
  elapsed+=min(.24,max(0,dt));
  const duration=stops[page][3],progress=quiet?.5:ease((elapsed-travel)/(duration-travel));
  const dest=page===4?home:shot(page,progress,cam,narrow);
  const u=travel?ease(elapsed/travel):1;
  cam.position.lerpVectors(depart[0],dest[0],u);
  // Lift above the entrance arch and trees on long routes. Rebase on
  // the current frame if the player advances before a glide has ended.
  if(u<1){
   const span=Math.hypot(dest[0].x-depart[0].x,dest[0].z-depart[0].z);
   cam.position.y+=Math.sin(PI*u)*min(25,.24*span+1.8)
  }
  cam.quaternion.copy(depart[1]).slerp(dest[1],u);
  cam.updateMatrixWorld();
  last[0].copy(cam.position);last[1].copy(cam.quaternion);
  if(elapsed>=duration+.45&&(!player||stopVoice!==line||player.ended||player.paused||elapsed>=duration+3))advance()
 }
 advance();next.focus({preventScroll:true});
 return {move,cancel,dispose:cancel}
}
