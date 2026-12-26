// The first press sets the hook. Only three separately timed pulls can land it.
// Scoring uses the last painted needle, never a position hidden by a dropped frame.
const duration=8900;
export function reelChallenge({host,use,onPull,finish}){
 const panel=document.createElement('div');
 panel.className='bw-reeling';
 panel.style.pointerEvents='auto';
 panel.innerHTML=`
    <div class="br-header"><strong>Reel in · 0 of 3</strong><span class="br-time"></span></div>
    <div class="br-steps" aria-hidden="true"><i></i><i></i><i></i></div>
    <div class="br-status" role="status">Pull when the line is in gold</div>
    <div class="br-rail" aria-hidden="true"><div class="br-target"></div><div class="br-line"></div></div>
    <button type="button" class="br-button">Pull <small>E / X</small></button>`;
 panel.querySelector(".br-button small").textContent="E / "+(window.BWPad?.prompt("interact")||"X");
 host.append(panel);
 const q=cls=>panel.querySelector('.br-'+cls),timer=q('time'),target=q('target'),marker=q('line'),
       status=q('status'),button=q('button'),steps=q('steps').children;
 const started=performance.now(),step=1330;
 let frame,done=false,landed=0,misses=0,center,half;
 let lock=0,messageUntil=0,good=false;
 function zone(){
  // The fish changes direction after a pull. The final window is a little tighter.
  center=(landed===1?.30:.70)+(Math.random()-.5)*.18;
  half=.155-.019*landed;
  target.style.left=(center-half)*100+'%';
  target.style.width=half*200+'%';
 }
 function destroy(){
  if(done)return;
  done=true;
  cancelAnimationFrame(frame);clearTimeout(deadline);panel.remove()
 }
 function end(caught){
  if(done)return;
  destroy();finish(caught)
 }
 function update(){
  if(done)return;
  const now=performance.now(),age=now-started;
  if(age>=duration||document.hidden)return end(false);
  const x=1-Math.abs(1-(age/step)%2);
  marker.style.left=x*100+'%';
  good=now>=lock&&Math.abs(x-center)<=half;
  panel.classList.toggle('br-ready',good);
  const seconds=Math.ceil((duration-age)/1000)+'s';
  if(timer.textContent!==seconds)timer.textContent=seconds;
  if(messageUntil&&now>=messageUntil){
   messageUntil=0;status.textContent='Pull when the line is in gold';
   panel.classList.remove('br-slip')
  }
  frame=requestAnimationFrame(update)
 }
 function press(){
  const now=performance.now();
  if(done||now<lock)return;
  if(now-started>=duration||document.hidden)return end(false);
  lock=now+340;messageUntil=now+610;
  panel.classList.toggle('br-slip',!good);
  panel.classList.remove('br-ready');
  if(good){
   steps[landed].className='br-ok';
   landed++;
   if(landed===3)return end(true);
   panel.querySelector('strong').textContent='Reel in · '+landed+' of 3';
   zone();status.textContent=landed===1?'Good pull! Two to go.':'One more pull!';
   onPull(landed)
  }else{
   misses++;
   if(misses===3)return end(false);
   status.textContent=misses===1?'Slipped! Wait for gold.':'Careful! Last chance.';
   onPull(0)
  }
  good=false
 }
 // Use the same event path as E and controller X. Suppress synthetic release taps.
 button.onpointerdown=e=>{if(e.button===0&&e.isPrimary!==false){e.preventDefault();use()}};
 button.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)use()}};
 button.onclick=e=>{if(!e.detail&&!e.pointerType)use()};
 button.addEventListener('touchend',e=>{if(e.cancelable)e.preventDefault()},{passive:false});
 const deadline=setTimeout(()=>end(false),duration);
 zone();frame=requestAnimationFrame(update);
 return {press,destroy}
}
