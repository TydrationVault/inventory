// Opt-in UI. The room owns the bite schedule, membership, equipment and all rewards.
import {icon} from './catch-art.js?v=2612271115';
import {emotes} from './social.js?v=95408f1d';

const names=['Wave','Dance','Laugh','Clap','Cheer','Point','Thumbs up','Sit'];
const symbols=['👋','🕺','😄','👏','🙌','👉','👍','🧘'];
const actions=Object.keys(emotes);
export function activity({container,world,id,send,signal}){
 const host=document.createElement('div'),root=host.attachShadow({mode:'open'});
 host.style.cssText='position:absolute;inset:0;pointer-events:none;z-index:4';
 container.append(host);
 root.innerHTML=`<style>
 *{box-sizing:border-box;font:600 14px/1.25 Arial,sans-serif;color:white}
 [hidden]{display:none!important}
 button{border:1px solid #8adcfc78;background:#0b2947f7;cursor:pointer;pointer-events:auto;touch-action:manipulation}
 button:focus-visible,button.hot,button:hover{outline:2px solid #ffe08c;background:#1a5478}
 #wheel,#card{position:absolute;top:46%;left:50%;transform:translate(-50%,-50%);box-shadow:0 9px 32px #041b3755}
 #wheel{width:min(344px,94vw,78vh);aspect-ratio:1;border-radius:50%;background:#061a32c9;border:1px solid #ffffff40;pointer-events:auto}
 #wheel button{position:absolute;transform:translate(-50%,-50%);border-radius:50%;width:22%;aspect-ratio:1;padding:0;font-size:12px}
 #wheel span{display:block;font-size:clamp(17px,6vw,25px)}
 #wheel .center{left:50%;top:50%;color:#ffe09b}
 #card{text-align:center;padding:14px 20px 18px;border:1px solid #bad9ef9c;background:linear-gradient(#103a58fa,#061b34fa);border-radius:20px;width:min(282px,86vw)}
 #card img{display:block;width:138px;height:123px;object-fit:contain;margin:auto}
 #card b{font-size:20px;display:block;margin:0 0 7px}
 #card strong{display:block;text-transform:uppercase;font-size:12px;letter-spacing:2px;color:#aad8f9}
 #card.green{border-color:#66edbc;box-shadow:0 0 30px #28ea9575}
 #card.green strong{color:#84ffd2}
 #card small{font-size:13px;color:#bce1f3}
 #prompt{position:absolute;bottom:calc(162px + env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);border-radius:24px;min-height:46px;white-space:nowrap;padding:10px 20px}
 #prompt.bite{background:#ffda75;color:#082444;border-color:white}
 #prompt:disabled{opacity:.92;cursor:default}

 #prompt{bottom:30%;max-width:92vw;white-space:normal;min-height:var(--hit691,46px);font-size:var(--action691,18px)}
 #wheel{width:min(94vw,78vh,calc(344px * var(--panel691,1)))}
 #wheel button{font-size:var(--caption691,12px);line-height:1.1;overflow-wrap:anywhere}
 #card small{font-size:var(--caption691,13px)}
</style>
 <div id="wheel" hidden role="dialog" aria-label="Emotes"><button class="center">Close</button></div>
 <button id="prompt" hidden></button>
 <div id="card" role="status" hidden><strong></strong><img alt=""><b></b><small></small></div>`;
 const q=s=>root.querySelector(s),wheel=q('#wheel'),prompt=q('#prompt'),card=q('#card');
 const ctrl=new AbortController(),on=(el,k,f)=>el.addEventListener(k,f,{signal:ctrl.signal});
 let closed=false,selected=0,padHeld=true,frame,returnFocus,hideCard,finish,phase='',until=0,nonce;
 const buttons=names.map((name,i)=>{
  const b=document.createElement('button'),s=document.createElement('span');
  s.textContent=symbols[i];s.setAttribute('aria-hidden','true');b.append(s,name);
  b.style.left=(50+37*Math.sin(i*Math.PI/4))+'%';b.style.top=(50-37*Math.cos(i*Math.PI/4))+'%';
  b.onclick=()=>choose(i);wheel.append(b);return b
 });
 function select(i){buttons[selected].classList.remove('hot');selected=(i+8)%8;buttons[selected].classList.add('hot');buttons[selected].focus({preventScroll:true})}
 function close(){
  if(wheel.hidden)return;
  wheel.hidden=true;world.pauseInput(false);returnFocus?.focus?.({preventScroll:true})
 }
 function choose(i){if(!wheel.hidden){close();send('emote',actions[i])}}
 q('.center').onclick=close;
 function open(){
  if(closed||phase||!wheel.hidden)return false;
  returnFocus=document.activeElement;world.pauseInput(true);wheel.hidden=false;padHeld=true;select(0);poll();return true
 }
 function poll(){
  cancelAnimationFrame(frame);
  if(closed||wheel.hidden&&phase!=='bite')return;
  const pad=window.BWPad,p=pad?.current();
  const a=wheel.hidden?pad?.pressed('interact',p):!!p?.buttons[0]?.pressed,b=!wheel.hidden&&!!p?.buttons[1]?.pressed;
  if(wheel.hidden){
   const key=pad?.hint('interact','E'),msg=key?'Reel in! · '+key:'Reel in!';
   if(prompt.textContent!==msg)prompt.textContent=msg
  }
  if(!wheel.hidden&&p){
   const [x,y]=p.axes;
   if(Math.hypot(x,y)>.57){const i=(Math.round(Math.atan2(x,-y)*4/Math.PI)+8)%8;if(i!==selected)select(i)}
   if(!padHeld){if(b)close();else if(a)choose(selected)}
  }else if(a&&!padHeld)hook();
  padHeld=a||b;
  frame=requestAnimationFrame(poll)
 }
 function hook(){
  if(phase!=='bite'||performance.now()>until||document.hidden)return;
  phase='hook';prompt.disabled=true;prompt.textContent='Reeling…';send('hook',nonce)
 }
 on(window,'keydown',e=>{
  if(e.isComposing||e.altKey||e.ctrlKey||e.metaKey||e.target.closest?.('input,textarea,select,[contenteditable=true]'))return;
  if(wheel.hidden){
   if(phase==='bite'&&e.code==='KeyE'){e.preventDefault();if(!e.repeat)hook()}
   return
  }
  if(['Escape','ArrowLeft','ArrowUp','ArrowRight','ArrowDown','Tab'].includes(e.key)){
   e.preventDefault();if(e.key==='Escape')close();else select(selected+(['ArrowLeft','ArrowUp'].includes(e.key)||e.shiftKey?-1:1))
  }
 });
 on(prompt,'pointerdown',e=>{if(e.button===0){e.preventDefault();hook()}});
 on(prompt,'click',e=>{if(!e.detail)hook()});
 function reveal(fish){
  const src=icon(fish.key);if(!src)return;
  const green=String(fish.rarity).toLowerCase()==='uncommon';
  card.classList.toggle('green',green);q('#card strong').textContent=green?'Uncommon':'Common';
  q('#card img').src=src;q('#card b').textContent=fish.name;
  q('#card small').textContent=[fish.weight,fish.length,fish.value].filter(v=>v!=null).join('  ·  ');
  card.hidden=false;clearTimeout(hideCard);hideCard=setTimeout(()=>card.hidden=true,green?2300:1800)
 }
 function show(kind,data={}){
  if(closed)return;
  close();clearTimeout(finish);phase=kind||'';world.act(id,kind);
  prompt.hidden=!['cast','wait','bite','miss','reel'].includes(kind);
  prompt.classList.toggle('bite',kind==='bite');prompt.disabled=kind!=='bite';
  prompt.textContent=({cast:'Casting…',wait:'Watch the bobber',bite:'Reel in!',miss:'It got away',reel:'Reeling…'})[kind]||'';
  if(kind==='bite'){
   nonce=data.token;padHeld=true;until=performance.now()+Math.max(0,Math.min(1500,data.remainingMs??1500));
   finish=setTimeout(()=>{if(phase==='bite')show('miss')},Math.max(0,until-performance.now()));
   poll()
  }
  if(kind==='catch'&&data.key)reveal(data);
  if(['catch','miss','unequip'].includes(kind))finish=setTimeout(()=>show(null),kind==='catch'?900:650)
 }
 function destroy(){
  closed=true;close();ctrl.abort();clearTimeout(hideCard);clearTimeout(finish);cancelAnimationFrame(frame);host.remove()
 }
 if(signal?.aborted)destroy();else signal?.addEventListener('abort',destroy,{once:true});
 return {open,close,show,reveal,destroy}
}
