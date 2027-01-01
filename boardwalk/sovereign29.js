import {createSovereignMotion} from './sovereign-motion29.js';
import {createSovereignArt} from './sovereign-art29.js';
import {BWPad} from './pad.js?v=430d7eecf9';

// h29 is a visual sample on the existing movement stream. A trick never
// rotates the rider, the collision volume, the camera or the steering axes.
const tricks=[null,'ollie','kickflip'];
export function sovereign29(T,scene,root,signal,{available,paused,toggle,preflight}){
 const motion=createSovereignMotion(),actors=new Map();
 let owned=false,pulse=false,move=null,warp=0;
 const touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const keys=document.createElement('div'),lines=document.createElement('div');
 keys.dataset.sovereign29='';keys.hidden=lines.hidden=true;
 keys.style.cssText='position:absolute;right:max(15px,calc(var(--right65,14px) + (var(--tile65,72px) + 6px) * var(--ui63,1)));bottom:calc(146px + env(safe-area-inset-bottom));width:126px;pointer-events:none;text-align:right;z-index:4';
 const labels=['Board','Boost','Ollie','Kickflip'],actions=['toggle','boost','ollie','kickflip'];
 const buttons=actions.map((name,i)=>{
  const b=document.createElement('button');b.type='button';b.textContent=labels[i];b.dataset.deck=name;
  b.style.cssText='margin:2px;padding:0 5px;min-width:0;min-height:0;width:'+(i>1?59:78)+'px;height:44px;border-radius:17px;font:800 12px system-ui;border:1px solid #74eaff;background:#062441e8;color:#fff;touch-action:none;pointer-events:auto;box-shadow:0 2px 9px #02162255';
  if(i===1){b.style.color='#152440';b.style.background='linear-gradient(120deg,#fff1a8,#ffbd39)';b.style.borderColor='#ffe998'}
  // Touch browsers can synthesize a second click with detail=0 after
  // pointerdown, even if default behavior was canceled. Act once on press.
  let pointerAt=-Infinity;
  b.onpointerdown=e=>{
   if(e.button!==0)return;
   e.stopPropagation();e.preventDefault();pointerAt=performance.now();handle(name)
  };
  b.onpointerup=b.onpointercancel=()=>{pointerAt=performance.now()};
  b.onkeydown=()=>{pointerAt=-Infinity};
  b.onclick=e=>{
   e.stopPropagation();
   if(!e.pointerType&&!e.detail&&performance.now()-pointerAt>500)handle(name)
  };
  keys.append(b);return b
 });
 lines.setAttribute('aria-hidden','true');
 lines.style.cssText='position:absolute;inset:0;overflow:hidden;pointer-events:none;mask-image:radial-gradient(ellipse,transparent 45%,#000 82%);z-index:1';
 // Animate only composited transforms, without a second frame loop.
 const rays=document.createElement('div');
 rays.style.cssText='position:absolute;inset:-25%;background:repeating-conic-gradient(from 7deg,#9efaffb5 0deg,transparent .24deg 8deg,#ffe9a59e 8.16deg,transparent 8.35deg 19deg)';
 lines.append(rays);
 const boostButton=buttons[1],ring=document.createElement('span'),caption=document.createElement('span');
 ring.setAttribute('aria-hidden','true');
 ring.style.cssText='display:inline-block;vertical-align:middle;width:21px;height:21px;margin-right:6px;border-radius:50%;background:conic-gradient(#102942 var(--boost121,100%),#10294230 0);-webkit-mask:radial-gradient(closest-side,transparent 63%,black 69%);mask:radial-gradient(closest-side,transparent 63%,black 69%)';
 boostButton.replaceChildren(ring,caption);
 boostButton.style.width='96px';boostButton.style.fontVariantNumeric='tabular-nums';
 root.append(lines,keys);
 function handle(name){
  if(paused()||document.hidden)return false;
  if(name==='toggle')return toggle();
  if(!motion.active)return false;
  if(name==='boost'){if(!motion.boost&&!motion.rechargeLeft)pulse=true}else move=name;
  return true
 }
 function clear(){pulse=false;move=null}
 function reset(){motion.reset();clear();warp=0;lines.hidden=true}
 function controls(){
  const result={boost:pulse,trick:move};clear();return result
 }
 function frame(dt,air){
  const on=motion.active,blur=paused()||document.hidden;
  if(blur)clear();
  const interactive=touch&&BWPad.mode()!=='pad';
  const show=owned&&!blur&&(on||interactive&&available());
  if(keys.hidden===show)keys.hidden=!show;
  if(show){
   // Stay above Dive or Punch on the shoreline. The trick pair only
   // expands into the spare space while airborne.
   const floor=!on&&root.querySelector('[data-dive517]:not([style*="display: none"]),.punch658:not([hidden])')?230:146;
   if(keys.dataset.floor!==String(floor)){
    keys.dataset.floor=floor;keys.style.bottom='calc('+floor+'px + env(safe-area-inset-bottom))'
   }
   const label=on?'Stow':'Board';
   if(buttons[0].textContent!==label)buttons[0].textContent=label;
   if(buttons[1].hidden===on)buttons[1].hidden=!on;
   if(buttons[0].hidden===interactive)buttons[0].hidden=!interactive;
   const charging=motion.rechargeLeft>0,locked=charging||motion.boost;
   const pct=Math.round((motion.boost?motion.boostLeft:3-motion.rechargeLeft)*100/3);
   if(boostButton.dataset.level!==String(pct)){
    boostButton.dataset.level=pct;ring.style.setProperty('--boost121',pct+'%')
   }
   const value=charging?'Refill':motion.boost?motion.boostLeft.toFixed(1)+' s':'Boost';
   if(caption.textContent!==value)caption.textContent=value;
   const mode=(interactive?'touch':'read')+(locked?'locked':'ready')+(charging?'charging':'');
   if(boostButton.dataset.mode!==mode){
    boostButton.dataset.mode=mode;boostButton.disabled=!interactive||locked;
    boostButton.style.pointerEvents=interactive?'auto':'none';
    boostButton.style.opacity='1';boostButton.style.webkitTextFillColor='#152440';
    boostButton.style.background=charging?'#c1dfed':'linear-gradient(120deg,#fff1a8,#ffbd39)';
    boostButton.setAttribute('aria-label',charging?'Boost recharging':motion.boost?'Boost active':'Boost ready')
   }
   const tricksOn=interactive&&on&&air.flying;
   if(buttons[2].hidden===tricksOn)buttons[2].hidden=buttons[3].hidden=!tricksOn;
  }
  const surge=on&&!blur&&motion.boost&&!reduce.matches;
  warp=on&&!blur&&!reduce.matches?warp+((surge?1:0)-warp)*(1-Math.exp(-(surge?12:6)*dt)):0;
  if(!surge&&warp<.002)warp=0;
  if(warp){
   lines.hidden=false;lines.style.opacity=String(.61*warp);
   rays.style.transform='scale('+(1+(motion.boostLeft*4%1)*.22)+') rotate('+(-motion.boostLeft*7)+'deg)'
  }else if(!lines.hidden)lines.hidden=true
 }
 function setOwned(value){
  value=value===true;if(value===owned)return;
  owned=value;
  if(owned)preflight();else if(motion.active)toggle(true);
  window.dispatchEvent(new Event('bwinputchange'))
 }
 function packet(){
  return motion.active?[1,+motion.boost,tricks.indexOf(motion.trick),Math.round(1000*motion.progress)]:
   motion.coasting?[2,0,0,0]:undefined
 }
 function pose(a,self,sample,dt,visible){
  const on=visible&&(self?motion.active:sample?.[0]===1);
  let art=actors.get(a);
  if(!on&&!art?.root.visible)return;
  if(!art){art=createSovereignArt(T,scene);actors.set(a,art)}
  const p=a.position;
  art.update(dt,{active:on,x:p.x,y:p.y+.105,z:p.z,yaw:a.pivot.rotation.y,
   boost:self?motion.boost:!!sample?.[1],speed:self?motion.speed:a.speed,
   trick:self?motion.trick:tricks[sample?.[2]],progress:self?motion.progress:(sample?.[3]||0)/1000});
  if(!visible)art.root.visible=false
 }
 function remove(a){actors.get(a)?.dispose();actors.delete(a)}
 signal.addEventListener('abort',()=>{for(const a of actors.keys())remove(a);keys.remove();lines.remove()},{once:true});
 window.addEventListener('blur',clear,{signal});
 return {motion,packet,controls,clear,pose,frame,reset,remove,setOwned,handle,
  get owned(){return owned},get optics(){return 1-warp*.18}}
}
