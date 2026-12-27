// A single visible pass per pull. Read the last painted line on input, even
// when a touch event lands between animation frames. No hidden return trip.
const duration=8900;
export function sweep516(earned,bonus){
 // Rate, not elapsed time. No scaling from purchased rod or bait levels.
 const level=Number.isInteger(earned)?Math.min(9,Math.max(1,earned)):1;
 const rarity=[225,450,675,900,1125].includes(bonus)?bonus:0;
 return 1200/(1+(125+(level-1)*150+rarity)/10000)
}
// Only genuine taps on the playfield qualify. Pointer capture on the
// camera canvas still receives the entire drag or pinch gesture.
export function fishingTap(host,active,begin,end){
 const root=host.closest('#bw')||host,abort=new AbortController();
 const opts={capture:true,signal:abort.signal};
 let tap=null;
 const cancel=()=>{tap=null};
 function free(e){
  if(document.hidden||document.pointerLockElement||!root.isConnected||!active())return false;
  if(!root.contains(e.target)||e.target.closest?.('button,input,textarea,select,a,[role=button],[role=dialog],[contenteditable=true],.bw-top,.bw-tools,.bw-left,.bw-win,.bw-card,.bw-low,.bw-bag,.mic5164'))return false;
  if(e.pointerType!=='mouse'){
   const stick=root.querySelector('[data-bw-stick]')?.getBoundingClientRect();
   if(stick?.width&&Math.hypot(e.clientX-stick.left-stick.width/2,e.clientY-stick.top-stick.height/2)<=stick.width/2)return false
  }
  return true
 }
 function moved(e){
  return tap&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)>tap.threshold
 }
 window.addEventListener('pointerdown',e=>{
  cancel();
  if(e.button!==0||e.isPrimary===false||!free(e))return;
  tap={id:e.pointerId,x:e.clientX,y:e.clientY,threshold:e.pointerType==='mouse'?5:10,at:performance.now(),state:begin()}
 },opts);
 window.addEventListener('pointermove',e=>{if(tap?.id===e.pointerId&&moved(e))cancel()},opts);
 window.addEventListener('pointerup',e=>{
  if(tap?.id!==e.pointerId)return;
  const value=tap,ok=!moved(e)&&performance.now()-tap.at<=300&&free(e);cancel();
  if(ok){e.preventDefault();end(value.state)}
 },opts);
 for(const event of ['pointercancel','lostpointercapture','blur','wheel','visibilitychange'])window.addEventListener(event,cancel,opts);
 return {cancel,pending:()=>!!tap&&performance.now()-tap.at<=300,destroy(){cancel();abort.abort()}}
}
export function reelChallenge({host,use,onPull,finish,earned=1,bonus=0,keyboard='E',active=()=>true}){
 let sweep=sweep516(earned,bonus),waiting=typeof bonus?.then==='function';
 const panel=document.createElement('div');
 panel.className='bw-reeling';
 panel.style.pointerEvents='auto';
 panel.innerHTML=`
    <div class="br-header"><strong>Reel in · 0 of 3</strong><span class="br-time"></span></div>
    <div class="br-steps" aria-hidden="true"><i></i><i></i><i></i></div>
    <div class="br-status" role="status">Pull once in gold</div>
    <div class="br-rule">Tap or click anywhere in the scene while the line is gold.</div>
    <div class="br-rail" aria-hidden="true"><div class="br-target"></div><div class="br-line"></div></div>
    <button type="button" class="br-button"><span>Pull</span> <small hidden></small></button>`;
 const key=panel.querySelector('.br-button small');
 function showKey(){
  key.textContent=window.BWPad?.hint('interact',typeof keyboard==='function'?keyboard():keyboard)||'';
  key.hidden=!key.textContent
 }
 showKey();
 window.addEventListener('bwinputchange',showKey);
 host.append(panel);
 const q=cls=>panel.querySelector('.br-'+cls),timer=q('time'),target=q('target'),marker=q('line'),
       status=q('status'),button=q('button'),label=button.querySelector('span'),steps=q('steps').children;
 const started=performance.now();
 let frame,done=false,landed=0,ready=false,begin,end,previous=started,elapsed=0;
 // The hook window and the existing 350ms lead-in normally cover
 // the lookup. Fix speed before motion, never change a moving target.
 if(waiting)Promise.resolve(bonus).then(bps=>{
  if(!done&&waiting)sweep=sweep516(earned,bps);
  waiting=false
 },()=>{waiting=false});
 function zone(){
  // Alternate directions at twice the original speed. The narrowest band
  // still lasts over 240 ms at maximum level and rarity. Keep every lead-in.
  const width=[.31,.28,.25][landed];
  begin=.50+Math.random()*.12;
  end=begin+width;
  target.style.left=(landed===1?1-end:begin)*100+'%';
  target.style.width=width*100+'%';
  marker.style.left=landed===1?'100%':'0%';
  ready=false;
  elapsed=landed?-210:-350;
  previous=performance.now();
  panel.classList.remove('br-ready');
  label.textContent='Pull';
  status.textContent=['Pull once in gold','Good! Two to go','One last pull'][landed];
 }
 function destroy(){
  if(done)return;
  done=true;
  water.destroy();
  window.removeEventListener('bwinputchange',showKey);
  cancelAnimationFrame(frame);clearTimeout(deadline);panel.remove()
 }
 function resolveFight(caught,reason){
  if(done)return;
  destroy();
  // A pending update owns the cast, including any applicable bait refund.
  if(!window.__VCHK?.pending)finish(caught,reason)
 }
 function update(){
  if(done)return;
  const now=performance.now(),age=now-started;
  if(age>=duration||document.hidden)return resolveFight(false,'timeout');
  // A dropped frame must not skip across an entire gold band on a slow phone.
  elapsed+=Math.min(72,Math.max(0,now-previous));previous=now;
  if(waiting&&elapsed>=0){
   if(age<750)elapsed=0;
   else waiting=false
  }
  const x=Math.max(0,elapsed)/sweep;
  if(x>end){
   // Score the line as painted at contact, never a later animation frame.
   if(ready&&water.pending()){frame=requestAnimationFrame(update);return}
   return resolveFight(false,'passed')
  }
  marker.style.left=(landed===1?1-x:x)*100+'%';
  if(!ready&&x>=begin){
   ready=true;
   panel.classList.add('br-ready');
   label.textContent='Pull now!';
   status.textContent='In gold · Pull now!';
  }
  const remaining=Math.min(duration-age,end*sweep-elapsed);
  const seconds=(Math.ceil(remaining/100)/10).toFixed(1)+'s';
  if(timer.textContent!==seconds)timer.textContent=seconds;
  frame=requestAnimationFrame(update)
 }
 function press(){
  if(done)return;
  water.cancel();
  if(performance.now()-started>=duration||document.hidden)return resolveFight(false,'timeout');
  if(!ready)return resolveFight(false,'miss');
  steps[landed++].className='br-ok';
  if(landed===3)return resolveFight(true);
  panel.querySelector('strong').textContent='Reel in · '+landed+' of 3';
  zone();onPull(landed)
 }
 // Pointer-down is the attempt. A synthetic click after touch release must
 // never become a second pull, even when the next band is already visible.
 button.onpointerdown=e=>{if(e.button===0&&e.isPrimary!==false){e.preventDefault();use()}};
 button.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)use()}};
 button.onclick=e=>{if(!e.detail&&!e.pointerType)use()};
 button.addEventListener('touchend',e=>{if(e.cancelable)e.preventDefault()},{passive:false});
 const water=fishingTap(host,active,()=>ready,wasReady=>{
  if(wasReady)use();else resolveFight(false,'miss')
 });
 const deadline=setTimeout(()=>resolveFight(false,'timeout'),duration);
 zone();update();
 return {press,destroy}
}
