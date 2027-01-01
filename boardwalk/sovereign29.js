import {createSovereignMotion} from './sovereign-motion29.js';
import {createSovereignArt} from './sovereign-art29.js';
import {BWPad} from './pad.js?v=430d7eecf9';

// h29 is a visual sample on the existing movement stream. A trick never
// rotates the rider, the collision volume, the camera or the steering axes.
const tricks=[null,'ollie','kickflip'];
let last133='';
export function sovereign29(T,scene,root,signal,{available,paused,toggle,preflight}){
 const motion=createSovereignMotion(),actors=new Map();
 let owned=false,pulse=false,move=null,warp=0,leap=false,was133='',done133=0,prog133=0;
 const touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const keys=document.createElement('div'),lines=document.createElement('div');
 keys.dataset.sovereign29='';keys.hidden=lines.hidden=true;
 const labels=['Stow','Boost','Ollie','Kickflip','Jump'],actions=['toggle','boost','ollie','kickflip','jump'];
 const buttons=actions.map((name,i)=>{
  const b=document.createElement('button');b.type='button';b.textContent=labels[i];b.dataset.deck=name;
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
 const boostButton=buttons[1],caption=document.createElement('strong'),binding=document.createElement('kbd');
 const tricksBar=document.createElement('div');tricksBar.className='boardTricks128';
 const stow=buttons[0],hint=document.createElement('kbd');
 stow.append(hint);
 for(const i of [2,3]){
  buttons[i].append(document.createElement('kbd'));
  tricksBar.append(buttons[i])
 }
 const hop133=buttons[4];hop133.append(document.createElement('kbd'));tricksBar.append(hop133);
 const stick='<svg aria-hidden="true" width="19" height="20" viewBox="0 0 24 26" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 1v9m-4-4 4 4 4-4M4 15c0-4 16-4 16 0s-16 4-16 0zM7 18v4H4m13-4v4h3M4 24h16"/></svg>';
 binding.setAttribute('aria-hidden','true');
 boostButton.replaceChildren(binding,caption);
 keys.append(tricksBar);
 root.append(lines,keys);
 function handle(name){
  if(paused()||document.hidden)return false;
  if(name==='toggle')return toggle();
  if(!motion.active)return false;
  if(name==='jump'){if(!motion.tookOff)leap=true}
  else if(name==='boost'){if(!motion.boost&&!motion.rechargeLeft)pulse=true}else move=name;
  return true
 }
 function clear(){pulse=leap=false;move=null}
 function reset(){motion.reset();clear();warp=0;lines.hidden=true}
 function controls(){
  const result={boost:pulse,trick:move};if(leap)result.jump=true;clear();return result
 }
 function frame(dt,air){
  const on=motion.active,blur=paused()||document.hidden;
  // Count a trick when the board has come all the way around. Landing banks
  // every trick from that jump into one combo.
  const live=on?motion.trick||'':'';
  if(was133&&live!==was133&&prog133>.8)done133++,last133=was133;
  if(live&&live===was133&&motion.progress<prog133-.5&&prog133>.8)done133++,last133=live;
  prog133=live?motion.progress:0;was133=live;
  if(done133&&on&&!air.flying){
   globalThis.BWTech42?.chain133?.hit('board',(done133>1?'Double ':'')+(done133>1?last133:last133==='ollie'?'Ollie':'Kickflip'),done133);done133=0
  }
  if(!on)done133=0;
  if(blur)clear();
  const show=owned&&!blur&&on;
  if(keys.hidden===show)keys.hidden=!show;
  if(show){
   const mode=BWPad.mode()==='pad'?'pad':touch&&BWPad.mode()!=='keyboard'?'touch':'keyboard';
   const pad=mode==='pad',input=mode+BWPad.revision;
   if(keys.dataset.input!==input){
    keys.dataset.input=input;keys.dataset.device=mode;
    binding.innerHTML=pad&&BWPad.button('jog')===10?stick:'';
    binding.append(pad?BWPad.prompt('jog'):'Shift');
    hint.textContent=pad?BWPad.prompt('bag'):'Q';
    buttons[2].lastChild.textContent=pad?BWPad.prompt('vault'):'Z';
    buttons[3].lastChild.textContent=pad?BWPad.prompt('zoomin'):'X';
    hop133.lastChild.textContent=pad?BWPad.prompt('jump'):'Space';
    hop133.dataset.touch133=mode==='touch'?'1':''
   }
   // On the ground show how to start a trick. In the air show the tricks.
   if(buttons[2].hidden===air.flying){buttons[2].hidden=buttons[3].hidden=!air.flying;hop133.hidden=!!air.flying}
   if(tricksBar.hidden)tricksBar.hidden=false;
   const charging=motion.rechargeLeft>0,locked=charging||motion.boost;
   const pct=Math.round((motion.boost?motion.boostLeft:3-motion.rechargeLeft)*100/3);
   if(boostButton.dataset.level!==String(pct)){
    boostButton.dataset.level=pct;
    boostButton.style.setProperty('--filled128',pct+'%')
   }
   const value=charging?String(Math.ceil(motion.rechargeLeft)):'BOOST';
   if(caption.textContent!==value)caption.textContent=value;
   const state=charging?'charging':motion.boost?'active':'ready';
   if(boostButton.dataset.mode!==state){
    boostButton.dataset.mode=state;boostButton.disabled=!!locked;
    boostButton.setAttribute('aria-label',charging?'Boost recharging':motion.boost?'Boost active':'Boost ready')
   }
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
   pitch:a.stance29?.pitch||0,bank:a.stance29?.bank||0,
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
