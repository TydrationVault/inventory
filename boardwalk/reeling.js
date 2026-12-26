// A single visible pass per pull. Read the last painted line on input, even
// when a touch event lands between animation frames. No hidden return trip.
const duration=8900, sweep=2400;
export function reelChallenge({host,use,onPull,finish}){
 const panel=document.createElement('div');
 panel.className='bw-reeling';
 panel.style.pointerEvents='auto';
 panel.innerHTML=`
    <div class="br-header"><strong>Reel in · 0 of 3</strong><span class="br-time"></span></div>
    <div class="br-steps" aria-hidden="true"><i></i><i></i><i></i></div>
    <div class="br-status" role="status">Pull once in gold</div>
    <div class="br-rule">One pass per pull. Miss it and the fish escapes.</div>
    <div class="br-rail" aria-hidden="true"><div class="br-target"></div><div class="br-line"></div></div>
    <button type="button" class="br-button"><span>Pull</span> <small>E / X</small></button>`;
 panel.querySelector(".br-button small").textContent="E / "+(window.BWPad?.prompt("interact")||"X");
 host.append(panel);
 const q=cls=>panel.querySelector('.br-'+cls),timer=q('time'),target=q('target'),marker=q('line'),
       status=q('status'),button=q('button'),label=button.querySelector('span'),steps=q('steps').children;
 const started=performance.now();
 let frame,done=false,landed=0,ready=false,begin,end,previous=started,elapsed=0;
 function zone(){
  // Alternate directions. Even at the earliest positions these passes take
  // over 4.3 seconds, inside the server's 2.9–20 second delivery window.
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
  elapsed+=Math.min(90,Math.max(0,now-previous));previous=now;
  const x=Math.max(0,elapsed)/sweep;
  if(x>end)return resolveFight(false,'passed');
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
 const deadline=setTimeout(()=>resolveFight(false,'timeout'),duration);
 zone();update();
 return {press,destroy}
}
