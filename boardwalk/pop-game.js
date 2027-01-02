import {bindLook140} from './booth-look140.js';
// Balloon Pop: three 30-second rounds with 30 BBs each, from the counter.
// FREE PLAY ONLY for now. Tickets must come from the server; see SERVER.md.
// Turn this on once the server knows game "balloons". With it off, nothing is
// sent and the score never claims a ticket.
export const POP_TICKETS_LIVE=false;
import {court737} from './activity-recovery737.js';
import {ROUNDS,ROUND_MS,BBS,FLIGHT,DROP,BLACK,GOLD,names,begin,shoot,canFire,ends,cleared,spare,stars,place} from './pop-sim.js';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),bestKey='bw_pop_best_v1';
const css=`
:host{position:absolute;inset:0;display:block;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;touch-action:none;pointer-events:auto;font:600 16px/1.3 Arial,sans-serif;color:#fff;overflow:hidden}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}[hidden]{display:none!important}
main{position:absolute;inset:0;overflow:hidden;container-type:size;--top:max(10px,env(safe-area-inset-top,0px));--bottom:max(14px,env(safe-area-inset-bottom,0px));--panel:linear-gradient(155deg,#143c54f5,#061f36f5)}
#stage{position:absolute;inset:0;touch-action:none;outline:none}.play #stage{cursor:none}
#hud{position:absolute;top:var(--top);left:50%;transform:translateX(-50%);width:min(96%,560px);display:grid;gap:6px;pointer-events:none;justify-items:center}
header{width:100%;display:grid;grid-template-columns:minmax(0,1fr) auto auto 46px;align-items:center;gap:12px;padding:8px 9px 8px 16px;background:var(--panel);border:1px solid #fff3ce66;border-radius:20px;box-shadow:0 6px 20px #04223f3d;font-variant-numeric:tabular-nums}
h1,h2,p{margin:0}h1,h2{font:800 clamp(17px,4.9cqw,25px)/1.15 Georgia,serif;letter-spacing:-.02em}
small{display:block;color:#ffdd94;font:800 11px/1.4 Arial,sans-serif;letter-spacing:.09em;text-transform:uppercase}
header>div{text-align:center;white-space:nowrap}header>div:first-child{text-align:left;overflow:hidden}
header b{font-size:23px;line-height:1.1}#time.low{color:#ff9c7d}
#phase{font-size:13px;color:#c0dfeb;overflow:hidden;text-overflow:ellipsis}
button{border:0;color:#11283c;background:linear-gradient(170deg,#ffe39a,#ffbe44);font:800 17px/1.1 Arial,sans-serif;border-radius:13px;min-height:48px;cursor:pointer;pointer-events:auto;touch-action:manipulation;box-shadow:0 4px 0 #cb7c21,inset 0 2px 0 #ffe6a8}
button:active{transform:translateY(2px);box-shadow:0 2px 0 #b46719}button:focus-visible,.pad button:focus{outline:3px solid #fff;outline-offset:3px}
#close{width:46px;min-height:46px;box-shadow:none;background:#062039;color:#fff;border:1px solid #6b97ac;border-radius:50%;display:grid;place-items:center;padding:0}
#ammo{display:flex;align-items:center;gap:9px;padding:5px 13px;border-radius:14px;background:#061f36e8;border:1px solid #fff3ce4d;font-size:14px;font-variant-numeric:tabular-nums}
#pips{display:flex;gap:2px}#pips i{width:6px;height:6px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff6b8,#ffd129 55%,#c98a05)}#pips i.used{background:#31506a}
#combo{color:#ffe27b;font-weight:800;min-width:4.6em;text-align:right}
#aim{position:absolute;left:0;top:0;width:44px;height:44px;margin:-22px 0 0 -22px;pointer-events:none;filter:drop-shadow(0 0 1.5px #06182b) drop-shadow(0 0 1px #06182b);will-change:transform}
#aim svg{display:block;width:100%;height:100%;fill:none;stroke:#fffdf0;stroke-width:2.4;stroke-linecap:round}#aim.wait svg{opacity:.55}
#banner{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);text-align:center;pointer-events:none;width:92%;font:800 clamp(34px,10cqw,64px)/1.05 Georgia,serif;color:#fff2c4;text-shadow:0 3px 0 #a3342b,0 0 22px #04182ed0}
#banner span{display:block;font:800 clamp(15px,4.2cqw,21px)/1.35 Arial,sans-serif;color:#fff;margin-top:8px;text-shadow:0 1px 3px #04182e,0 0 10px #04182e}
.gain{position:absolute;left:0;top:0;pointer-events:none;font:900 24px/1 Arial,sans-serif;color:#fff3b0;text-shadow:0 2px 0 #6a2a12,0 0 6px #04182e;opacity:0}
.gain.bad{color:#ffb3a0}.gain.gold{color:#ffd84d;font-size:30px}
#touch{position:absolute;inset:auto 0 0;height:0;display:none}.touch.play #touch{display:block}
#fire{position:absolute;right:max(20px,env(safe-area-inset-right,0px),5cqw);bottom:calc(var(--bottom) + 22px);width:104px;height:104px;border-radius:50%;padding:0;font-size:19px;touch-action:none;border:3px solid #ffedb1;box-shadow:0 5px 0 #ac5620,0 7px 16px #04223966}
#fire.on{transform:translateY(3px);box-shadow:0 2px 0 #ac5620}
#tip{position:absolute;left:max(14px,4cqw);bottom:calc(var(--bottom) + 34px);max-width:calc(100% - 158px);padding:9px 14px;border-radius:15px;background:#061f36e8;border:1px solid #fff3ce4d;font-size:14px;text-wrap:balance}
main:not(.touch) #tip{left:50%;transform:translateX(-50%);bottom:var(--bottom);width:max-content;max-width:94%;text-align:center}
#card{position:absolute;inset:0;display:grid;place-items:center;padding:calc(var(--top) + 6px) 14px var(--bottom);background:#02132470}
article{width:min(100%,372px);max-height:100%;overflow:auto;overscroll-behavior:contain;touch-action:pan-y;padding:20px 18px;border-radius:24px;text-align:center;background:linear-gradient(140deg,#123c55,#071a35);border:1px solid #90acc0;box-shadow:0 22px 44px #02152d88}
h2{font-size:29px;margin:4px 0 10px}#card ul{list-style:none;margin:0 0 12px;padding:0;display:grid;gap:9px;text-align:left}
#card li{display:grid;grid-template-columns:34px 1fr;gap:11px;align-items:center;font-size:15px;line-height:1.28;color:#e0ebf3}#card li b{color:#ffe49a}
#card svg{width:34px;height:38px}#stars svg{width:42px;height:42px;fill:#294a67;stroke:#567a92}#stars svg.won{fill:#ffce57;stroke:#fff1a6}
#total{font:900 50px/1 Georgia,serif;color:#ffe49a;margin:6px 0}#facts{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;margin:12px 0}
#facts div{background:#0a2c46;border-radius:12px;padding:8px 3px;font-weight:800;font-size:18px;font-variant-numeric:tabular-nums}
#record{color:#83ffc4;font-weight:800;min-height:1.3em}#free{font-size:14px;color:#bce3ee;margin:4px 0 12px}
#go,#back{display:block;width:100%;margin-top:9px}#back{color:#fff;background:transparent;box-shadow:none}
@container(max-width:380px){header{gap:8px;padding-left:12px}header b{font-size:20px}#pips i{width:5px;height:5px}#pips{gap:1.5px}}
@container(max-height:600px){article{padding:12px 16px}h2{font-size:23px;margin:2px 0 6px}#card ul{gap:4px;margin-bottom:6px}#fire{width:84px;height:84px}#total{font-size:38px}}
@media(prefers-reduced-motion:reduce){.gain{transition:none}}
main #go,main #back{min-height:var(--row691,48px);font-size:var(--copy691,17px)}main #tip,main #card li{font-size:var(--copy691,15px)}
`;
const star='<svg viewBox="0 0 36 36" aria-hidden="true"><path d="M18 2 23 12 34 14 26 22 28 33 18 27 8 33 10 22 2 14 13 12Z"/></svg>';
const icon=(a,b,mark='')=>'<svg viewBox="0 0 34 38" aria-hidden="true"><defs><radialGradient id="'+a.slice(1)+'" cx=".35" cy=".3" r=".8"><stop stop-color="'+b+'"/><stop offset="1" stop-color="'+a+'"/></radialGradient></defs><path d="M17 5C26 5 30 12 30 19s-5 15-13 15S4 26 4 19 8 5 17 5Z" fill="url(#'+a.slice(1)+')"/><path d="M14 1h6l-2 4h-2Z" fill="'+a+'"/><ellipse cx="11.5" cy="13.500" rx="2.600" ry="4.200" fill="#fff" opacity=".75" transform="rotate(24 11.500 13.500)"/>'+mark+'</svg>';
export function playPop({container,close,cue,court,setting}){
 const host=document.createElement('div'),root=host.attachShadow({mode:'open'}),ac=new AbortController();
 host.style.cssText='position:absolute;inset:0;pointer-events:auto';container.append(host);
 root.innerHTML='<style>'+css+`main.play #hud{top:calc(env(safe-area-inset-top) + max(64px, 68px * var(--panel691,1)));max-width:calc(100% - 146px * var(--panel691,1))}
@container(max-width:600px){
 main.play header>div:first-child{display:none}
 main.play header{grid-template-columns:1fr 1fr auto;gap:4px;padding:5px}
 main.play header small{font-size:10px}
 main.play #ammo{flex-wrap:wrap;justify-content:center}
 main.play #pips{display:none}
}
</style><main role="application" aria-label="Balloon Pop"><div id="stage" tabindex="-1"></div>
 <div id="aim" hidden><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="13"/><path d="M22 3v8M22 33v8M3 22h8M33 22h8"/><circle cx="22" cy="22" r="1.700" fill="#ff5a2c" stroke="none"/></svg></div>
 <div id="hud"><header><div><h1>Balloon Pop</h1><div id="phase">Free play</div></div><div><small>Time</small><b id="time">30</b></div><div><small>Score</small><b id="score">0</b></div>
 <button id="close" aria-label="Leave game"><svg viewBox="0 0 24 24" width="22" height="22"><path fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" d="m6 6 12 12M6 18 18 6"/></svg></button></header>
 <div id="ammo" hidden><div id="pips" aria-hidden="true">${'<i></i>'.repeat(BBS)}</div><span id="combo"></span></div></div>
 <div id="banner" role="status" hidden></div>${'<div class="gain" aria-hidden="true"></div>'.repeat(5)}
 <p id="tip" hidden></p><div id="touch"><button id="fire" aria-label="Fire">FIRE</button></div>
 <div id="card"><article><div id="intro"><small>Pier games · Free play</small><h2>Balloon Pop</h2><ul>
 <li>${icon('#c21d2a','#ff7d76')}<span><b>10 to 30 points.</b> Moving and spinning balloons are worth more.</span></li>
 <li>${icon('#d18a00','#fff0a0')}<span><b>Small gold: 50.</b> Five in a row starts a score multiplier.</span></li>
 <li>${icon('#14161b','#5b626e','<path d="m11 13 12 12M23 13 11 25" stroke="#f3efe2" stroke-width="3" stroke-linecap="round"/>')}<span><b>Spare the black ones.</b> They cost 25 and end your streak.</span></li></ul><p id="free"></p></div>
 <div id="done" hidden><small>All three rounds done</small><div id="stars">${star.repeat(3)}</div><div id="total"></div><div id="record"></div><div id="facts"><div><small>Accuracy</small><span id="acc"></span></div><div><small>Popped</small><span id="popped"></span></div><div><small>Best streak</small><span id="streak"></span></div></div><p id="free2">Free play · No tickets</p></div>
 <button id="go">Pick up the rifle</button><button id="back">Back to the pier</button></article></div></main>`;
 const $=s=>root.querySelector(s),main=$('main'),stage=$('#stage'),aimEl=$('#aim'),banner=$('#banner'),card=$('#card'),go=$('#go'),pips=[...root.querySelectorAll('#pips i')],gains=[...root.querySelectorAll('.gain')];
 const dead=()=>ac.signal.aborted,guard=court737(court,dead),on=(el,type,fn,extra={})=>el.addEventListener(type,guard(fn),{...extra,signal:ac.signal});
 const sound=k=>{try{cue?.(k)}catch{}},put=(el,s)=>{s=String(s);if(el.textContent!==s)el.textContent=s};
 let best=0;try{best=clamp(Math.trunc(Number(localStorage.getItem(bestKey)))||0,0,99999)}catch{}
 let mode='intro',round=0,seed=1,state=null,ms=0,hold=0,total=0,hits=0,shotCount=0,streak=0,shown=0,log=[],lastTick=99,nextGain=0,bounces=0;
 const aim={x:0,y:2000},p={x:0,y:0},q={x:0,y:0},keys=new Set();
 let drag=null,W=1,H=1,padHeld=true,backHeld=true,fired=0;
 const size=()=>{W=stage.clientWidth||1;H=stage.clientHeight||1};size();
 const touch=v=>main.classList.toggle('touch',v);touch(matchMedia('(pointer:coarse)').matches);
 put($('#free'),best?'Your best: '+best.toLocaleString('en-US'):'Free play · No tickets needed');
 const hint=()=>put($('#tip'),main.classList.contains('touch')?'Tap a balloon to shoot it, or drag to aim and press FIRE.':window.BWPad?.mode?.()==='pad'?'Left stick aims · '+(window.BWPad.prompt?.(0)||'A')+' fires':'Move the mouse to aim, click to fire · Arrow keys and Space work too');
 const inert=()=>document.hidden||container.parentElement?.inert;
 function cleanup(){if(dead())return;ac.abort();if(court){court.tick=court.rested=null}host.remove()}
 function leave(){if(dead())return;cleanup();close?.()}
 function aimAt(x,y){aim.x=clamp(Math.round(x),-1500,1500);aim.y=clamp(Math.round(y),1100,2960);court.aim(aim.x,aim.y)}
 function say(title,sub=''){banner.replaceChildren(title);if(sub){const s=document.createElement('span');s.textContent=sub;banner.append(s)}banner.hidden=false}
 function pop(x,y,text,kind){
  const el=gains[nextGain];nextGain=(nextGain+1)%gains.length;court.project(x,y,p);
  el.className='gain '+kind;el.textContent=text;const X=clamp((p.x+1)*W/2,34,W-60),Y=(1-p.y)*H/2;
  el.getAnimations?.().forEach(a=>a.cancel());
  el.animate?.([{opacity:1,transform:'translate('+X+'px,'+(Y-14)+'px) translateX(-50%) scale(.7)'},{opacity:1,transform:'translate('+X+'px,'+(Y-34)+'px) translateX(-50%) scale(1.08)',offset:.25},{opacity:0,transform:'translate('+X+'px,'+(Y-70)+'px) translateX(-50%) scale(1)'}],{duration:820,easing:'ease-out'})
 }
 function hud(){
  put($('#score'),shown.toLocaleString('en-US'));
  if(!state)return;
  for(let i=0;i<BBS;i++)pips[i].classList.toggle('used',i>=state.bbs);
  put($('#combo'),state.combo>=5?'×'+Math.min(4,1+Math.floor(state.combo/5))+' streak':state.combo>1?state.combo+' in a row':state.bbs+' BBs')
 }
 function newRound(n){
  round=n;state=begin(n,seed);ms=0;lastTick=99;log[n]=[];court.rig.show(state.balloons);court.rig.pose(n,0,sway);
  put($('#phase'),'Round '+(n+1)+' of '+ROUNDS+' · '+names[n]);put($('#time'),30);$('#time').classList.remove('low');
  mode='ready';hold=n?2.3:1.9;main.classList.add('play');aimEl.hidden=false;$('#ammo').hidden=$('#tip').hidden=false;hint();hud();
  say('Round '+(n+1),['Balloons hold still','The rails move · Spare the black ones','Wheels spin · Small gold pays 50'][n])
 }
 function start(){
  if(dead()||mode!=='intro'&&mode!=='over')return;
  seed=1+Math.floor(Math.random()*2147483000);total=shown=hits=shotCount=streak=0;log=[];card.hidden=true;container.closest('.bw513-live')?.setAttribute('data-playing140','');
  court.take();aimAt(0,2015);newRound(0);sound('woodHit');stage.focus({preventScroll:true})
 }
 function trigger(snap){
  if(mode!=='play'||!court.ready||!canFire(state,ms))return;
  if(snap){
   // A fingertip hides its target. Help a tap that lands beside a balloon.
   let near=1;for(const b of state.balloons)if(b.live&&b.kind!==BLACK){place(b,round,ms+FLIGHT,q);const d=Math.hypot(aim.x-q.x,aim.y-DROP-q.y)/(b.r+48);if(d<near){near=d;p.x=q.x;p.y=q.y+DROP}}
   if(near<1)aimAt(p.x,p.y)
  }
  const t=ms,r=shoot(state,t,aim.x,aim.y);if(!r)return;
  log[round].push([t,aim.x,aim.y]);fired=performance.now();
  sound('airgun');if(r.hit)r.hit.hold=true;hud();
  const at=round,combo=state.combo;
  court.fire(aim.x,aim.y,()=>{
   if(dead()||at!==round)return;
   if(r.hit){
    r.hit.hold=false;place(r.hit,round,t+FLIGHT,q);court.rig.burst(r.hit,q.x,q.y,t);sound('pop');
    shown=total+state.score;hud();
    if(r.hit.kind===BLACK){sound('buzz');pop(q.x,q.y,r.gain?String(r.gain).replace('-','−'):'Miss!','bad')}
    else{pop(q.x,q.y,'+'+r.gain,r.hit.kind===GOLD?'gold':'');if(r.hit.kind===GOLD||combo%5===0)sound('point')}
   }else{court.rig.bounce(r.x,r.y,++bounces);sound(Math.abs(r.x)<1360&&r.y>1180&&r.y<2860?'tick':'thud')}
  })
 }
 function endRound(){
  const bonus=spare(state);total+=state.score+bonus;shown=total;hits+=state.hits;shotCount+=state.shots;streak=Math.max(streak,state.best);hud();
  main.classList.remove('play');aimEl.hidden=true;drag=null;
  if(round+1<ROUNDS){
   mode='between';hold=2.2;sound('finish');say(cleared(state)?'All popped!':ms>=ROUND_MS?'Time!':'Out of BBs',bonus?'+'+bonus+' for '+state.bbs+' BBs left':total.toLocaleString('en-US')+' points so far');return
  }
  mode='return';hold=1.1;sound('finish');banner.hidden=true;$('#tip').hidden=$('#ammo').hidden=true;court.putBack();put($('#phase'),'Rifle back on the counter')
 }
 function results(){
  mode='over';const n=stars(total),old=best;if(shotCount)window.quests517?.did?.('pop');
  if(total>best){best=total;try{localStorage.setItem(bestKey,String(best))}catch{}}
  $('#intro').hidden=true;$('#done').hidden=false;card.hidden=false;container.closest('.bw513-live')?.removeAttribute('data-playing140');
  [...$('#stars').children].forEach((el,i)=>el.classList.toggle('won',i<n));$('#stars').setAttribute('role','img');$('#stars').setAttribute('aria-label',n+' of 3 stars');
  put($('#total'),total.toLocaleString('en-US'));put($('#record'),total>old?'New personal best!':'Your best: '+best.toLocaleString('en-US'));
  put($('#acc'),(shotCount?Math.round(100*hits/shotCount):0)+'%');put($('#popped'),hits);put($('#streak'),streak);put($('#phase'),'Free play');put(go,'Play again');go.focus({preventScroll:true})
 }
 const camera140=bindLook140(stage,court,ac.signal,setting,()=>card.hidden,()=>{drag=null});
 let sway=0;
 function pad(dt){
  const g=window.BWPad?.current?.(),down=i=>!!g?.buttons[i]?.pressed,axis=i=>{const v=g?.axes[i]||0;return Math.abs(v)>.16?v*Math.abs(v):0};
  camera140(g,dt);
  const a=down(0)||down(7),b=down(1);main.classList.toggle('pad',!!g&&window.BWPad?.mode?.()==='pad');
  if(g&&b&&!backHeld){backHeld=true;leave();return}
  if(g&&a&&!padHeld){if(!card.hidden){if(root.activeElement===$('#back')){padHeld=true;leave();return}start()}else trigger()}
  if(g&&!card.hidden&&Math.abs(g.axes[1]||0)>.6)(g.axes[1]>0?$('#back'):go).focus();
  padHeld=a;backHeld=b;
  const k=(m,n)=>keys.has(m)||keys.has(n)?1:0;
  const dx=axis(0)+Number(down(15))-Number(down(14))+k('KeyD','ArrowRight')-k('KeyA','ArrowLeft'),dy=axis(1)+Number(down(13))-Number(down(12))+k('KeyS','ArrowDown')-k('KeyW','ArrowUp');
  if((dx||dy)&&card.hidden){carry.x+=clamp(dx,-1,1)*dt*1500;carry.y-=clamp(dy,-1,1)*dt*1500;const X=Math.trunc(carry.x),Y=Math.trunc(carry.y);carry.x-=X;carry.y-=Y;aimAt(aim.x+X,aim.y+Y)}
 }
 const carry={x:0,y:0};
 court.tick=guard(dt=>{
  if(dead())return;
  if(inert()){keys.clear();drag=null;padHeld=backHeld=true;return}
  sway+=dt;pad(dt);if(dead())return;
  if(mode==='ready'){hold-=dt;if(hold<=0&&court.ready){mode='play';banner.hidden=true;sound('ring')}}
  else if(mode==='play'){
   ms+=Math.round(dt*1000);const left=Math.max(0,Math.ceil((ROUND_MS-ms)/1000));put($('#time'),left);
   if(left<=5&&left<lastTick&&left>0){$('#time').classList.add('low');sound('woodHit')}lastTick=left;
   if(ends(state,ms))endRound()
  }else if(mode==='between'){hold-=dt;if(hold<=0)newRound(round+1)}
  else if(mode==='return'){hold-=dt;if(hold<=0)results()}
  if(state)court.rig.pose(round,mode==='ready'?0:ms,sway);else court.rig.pose(1,sway*1000,sway);
  if(!aimEl.hidden){
   court.project(aim.x,aim.y,p);aimEl.style.transform='translate('+((p.x+1)*W/2).toFixed(1)+'px,'+((1-p.y)*H/2).toFixed(1)+'px)';
   aimEl.classList.toggle('wait',mode!=='play'||performance.now()-fired<200)
  }
 });
 const local=(e,out)=>{const r=stage.getBoundingClientRect();court.pick((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2,out);return out};
 on(stage,'pointerdown',e=>{
  if(e.button>0||!card.hidden)return;e.preventDefault();
  if(e.pointerType==='touch'){
   if(!main.classList.contains('touch')){touch(true);hint()}
   if(drag)return;local(e,q);drag={id:e.pointerId,x:e.clientX,y:e.clientY,at:performance.now(),ax:aim.x-q.x,ay:aim.y-q.y,sx:q.x,sy:q.y,moved:false};try{stage.setPointerCapture(e.pointerId)}catch{}
  }else{if(main.classList.contains('touch')){touch(false);hint()}local(e,q);aimAt(q.x,q.y);trigger()}
 });
 on(stage,'pointermove',e=>{
  if(!card.hidden)return;
  if(e.pointerType!=='touch'){local(e,q);aimAt(q.x,q.y);return}
  if(drag?.id!==e.pointerId)return;
  if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<9)return;drag.moved=true;
  // The sight follows the finger from where it was, never under it.
  local(e,q);aimAt(q.x+drag.ax,q.y+drag.ay)
 });
 const lift=e=>{
  if(drag?.id!==e.pointerId)return;const d=drag;drag=null;
  if(e.type==='pointerup'&&!d.moved&&performance.now()-d.at<320){aimAt(d.sx,d.sy);trigger(true)}
 };
 on(stage,'pointerup',lift);on(stage,'pointercancel',lift);on(stage,'contextmenu',e=>e.preventDefault());
 const fire=$('#fire');on(fire,'pointerdown',e=>{e.preventDefault();fire.classList.add('on');trigger()});for(const t of ['pointerup','pointercancel','pointerleave'])on(fire,t,()=>fire.classList.remove('on'));
 on(window,'keydown',e=>{
  if(inert()||e.altKey||e.ctrlKey||e.metaKey)return;
  if(e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();leave();return}
  if(!/^(Arrow(Up|Down|Left|Right)|Key[WASD]|Space|Enter)$/.test(e.code))return;
  if(!card.hidden){if(/^(Space|Enter)$/.test(e.code)){if(root.activeElement?.matches('button'))return;e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)start()}else e.stopImmediatePropagation();return}
  e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;keys.add(e.code);if(e.code==='Space'||e.code==='Enter')trigger()
 },{capture:true});
 on(window,'keyup',e=>keys.delete(e.code),{capture:true});on(window,'blur',()=>{keys.clear();drag=null});on(window,'resize',size);
 on($('#close'),'click',leave);on($('#back'),'click',leave);on(go,'click',start);
 on(host,'keydown',e=>{
  if(e.key!=='Tab')return;e.preventDefault();const list=[...root.querySelectorAll('button')].filter(b=>b.offsetWidth&&(card.hidden||card.contains(b)||b.id==='close')),i=list.indexOf(root.activeElement);
  list[(i+(e.shiftKey?-1:1)+list.length)%list.length]?.focus()
 });
 if(typeof ResizeObserver==='function'){const ro=new ResizeObserver(size);ro.observe(stage);ac.signal.addEventListener('abort',()=>ro.disconnect(),{once:true})}
 court.rested=null;go.focus({preventScroll:true});
 // For the release tests and the server's recorded round. No account data.
 host.popLog=()=>({seed,rounds:log.map(r=>r.map(s=>[...s])),score:total,mode});
 return cleanup
}
