import {cap} from './greens.js'
const rad=Math.PI/180
const keys={KeyA:'left',KeyD:'right',KeyW:'less',KeyS:'more',KeyQ:'reset',ShiftLeft:'fine',ShiftRight:'fine'}
// E, Space and arrows are reserved so that the world cannot act on a putt.
export const golfKey=code=>Object.hasOwn(keys,code)||['KeyE','Space','ArrowLeft','ArrowRight','ArrowDown','ArrowUp'].includes(code)
const padMode=p=>/054c|dualsense|dualshock|playstation|wireless controller/i.test(p.id)&&!/xbox/i.test(p.id)?'ps':'xbox'
const editable=el=>!!el?.closest?.('input,textarea,select,[contenteditable=true],[role=textbox]')
const prompts={
 keys:['A or D to aim','Hold Shift and tap A or D for fine aim','Hold S to draw back','Watch the meter. More power means a faster ball.','Left-click the course to hit','Right-drag up or down to tilt','Q resets power. W eases it back.'],
 xbox:['Aim with the left stick','Hold LT and aim with the left stick','Pull the right stick down to draw','Watch the meter. More power means a faster ball.','A to hit','Y switches the right stick to camera tilt','X resets power. Push the right stick up to reduce it.'],
 ps:['Aim with the left stick','Hold L2 and aim with the left stick','Pull the right stick down to draw','Watch the meter. More power means a faster ball.','Cross to hit','Triangle switches the right stick to camera tilt','Square resets power. Push the right stick up to reduce it.'],
 touch:['Swipe sideways to aim','Make a short, slow swipe for fine aim','Pull the left slider down to draw','Watch the meter. More power means a faster ball.','Tap Hit to putt','Swipe up or down to tilt the camera','Tap Reset to clear power or slide up to reduce it']
}
export function controls(host,fire,changed=()=>{},available=()=>true,deadzone=()=>.16,canvas){
 const abort=new AbortController(),ui=document.createElement('section')
 ui.className='ss-shot';ui.hidden=true;host.append(ui)
 ui.innerHTML=`<div class="ss-meter" role="meter" aria-label="Shot power" aria-valuemin="0" aria-valuemax="100"><div><i></i></div><b>0%</b></div>
  <div class="ss-draw" role="slider" aria-label="Draw down for more power" tabindex="0" aria-orientation="vertical" aria-valuemin="0" aria-valuemax="100"><div><i></i></div></div>
  <div class="ss-tools"><button type="button" data-k="reset"><kbd></kbd>Reset</button><button type="button" data-k="hit"><kbd></kbd>Hit</button></div>
  <small aria-live="polite"></small>`
 const $=s=>ui.querySelector(s),meter=$('.ss-meter'),count=$('b'),slider=$('.ss-draw'),hint=$('small')
 const held=new Map,prior=new Set,steps=new Map
 let enabled=false,power=0,angle=0,pitch=0,drag=null,mode='',padId='',neutral=false,paused=true,camera=false
 let step=0,meterTime=0,cue='',cueTime=0,frameAge=0,context=false
 const touch=matchMedia('(pointer:coarse)').matches
 const active=()=>enabled&&!document.hidden&&!editable(document.activeElement)&&available()
 const device=()=>mode==='ps'||mode==='xbox'?'pad':mode
 const slot=()=> 'boardwalk.putt.145.'+mode
 function save(v){
  step=v;steps.set(mode,v)
  try{localStorage.setItem(slot(),String(v))}catch{}
 }
 function teach(){
  const tilting=camera&&device()==='pad'
  const text=tilting?'Camera tilt · '+(mode==='ps'?'Triangle':'Y')+' for power':cue||(step<5?prompts[mode][step]:'')
  if(hint.textContent!==text)hint.textContent=text
  hint.hidden=!text
  meter.classList.toggle('teach',step===3&&!tilting)
 }
 function label(m){
  if(m===mode)return
  mode=ui.dataset.mode=m;hint.dataset.mode=device()
  const [reset,hit]=m==='ps'?['Square','Cross']:m==='xbox'?['X','A']:m==='keys'?['Q','Click']:['','']
  $('[data-k=reset] kbd').textContent=reset
  $('[data-k=hit] kbd').textContent=hit
  slider.hidden=m!=='touch'
  step=steps.get(mode)||0
  try{step=cap(Number(localStorage.getItem(slot()))||step,0,7)}catch{}
  cue='';context=false;frameAge=0;meterTime=0
  teach()
 }
 function progress(action){
  if(action==='draw'&&power>=.5&&cue===prompts[mode][2])cue=''
  if((step===5&&action==='tilt')||(step===6&&action==='reset')){
   save(step+1);context=false;cue=''
  }else if(action==='hit'&&step>=3&&step<5)save(5)
  else if((step===0&&(action==='aim'||action==='fine'))||(step===1&&action==='fine')||(step===2&&action==='draw'&&power>=.5)){
   save(step+1);meterTime=0
  }
  teach()
 }
 function coach(dt){
  if(camera&&device()==='pad')return
  frameAge+=dt
  if(cue){
   cueTime-=dt
   if(cueTime<=0){
    if(cue===prompts[mode][step]&&step>=5)save(step+1)
    cue='';teach()
   }
   return
  }
  if(step===3){meterTime+=dt;if(meterTime>=2.65){save(4);teach()}}
  else if(step===4&&!power){save(2);teach()}
  else if(!context&&(step===5&&frameAge>1||step===6&&power>8)){
   context=true;cue=prompts[mode][step];cueTime=4;teach()
  }
 }
 function update(action){
  power=cap(power,0,100)
  if(!Number.isFinite(angle))angle=0
  if(Math.abs(angle)>Math.PI)angle=Math.atan2(Math.sin(angle),Math.cos(angle))
  const n=Math.round(power),value=n+'%'
  if(count.textContent!==value){
   count.textContent=value;ui.style.setProperty('--power',value)
   for(const el of [meter,slider])el.setAttribute('aria-valuenow',String(n))
  }
  if(action)progress(action)
  changed(angle,n)
 }
 function release(){
  held.clear()
  const d=drag;drag=null
  if(d)try{d.node.releasePointerCapture(d.id)}catch{}
 }
 function suspend(){release();paused=true;neutral=false}
 function action(k,n=1,fine=false){
  if(!active())return
  if(k==='hit'){
   const p=Math.round(power)
   if(!p){
    if(step===3||step===4)save(2)
    if(step>4){cue=prompts[mode][2];cueTime=2.5}
    teach();return
   }
   progress(k);release();enabled=false;ui.hidden=true
   fire(angle,p);return
  }
  if(k==='reset'){
   power=0;neutral=false;release()
  }else if(k==='more'||k==='less'){
   power+=(k==='less'?-1:1)*n;k='draw'
  }else if(k==='left'||k==='right'){
   angle+=(k==='left'?-1:1)*n*rad*(fine?.018:.12);k=fine?'fine':'aim'
  }else if(k==='tilt'){
   pitch=cap(pitch+n,-1,1)
  }else return
  update(k)
 }
 const fine=()=>held.has('ShiftLeft')||held.has('ShiftRight')
 function tick(dt,pad){
  dt=cap(dt,0,.1)
  const id=pad?String(pad.index??0)+'/'+pad.id:'',swapped=id!==padId
  if(swapped){
   prior.clear();padId=id;camera=false;neutral=false
   if(enabled)label(pad?padMode(pad):touch?'touch':'keys')
  }
  const ready=active()
  if(!ready&&!paused)suspend()
  const dz=cap(deadzone()||.16,.12,.4)
  const axis=i=>{
   const v=pad?.axes?.[i]||0
   return Math.sign(v)*cap((Math.abs(v)-dz)/(1-dz))**1.55
  }
  const coarse=axis(0),vertical=axis(3)
  const resting=!(axis(1)||axis(2)||coarse||vertical)
  if(paused||swapped)neutral=false
  const pressed=i=>!!(pad?.buttons?.[i]?.pressed||pad?.buttons?.[i]?.value>.4)
  for(const i of [3,2,0]){
   if(!pressed(i)){prior.delete(i);continue}
   const edge=ready&&enabled&&!swapped&&!paused&&!prior.has(i)
   prior.add(i)
   if(!edge)continue
   label(padMode(pad))
   if(i===3){
    camera=!camera;neutral=false
    cue=camera?'':'Power · release the stick to hold'
    cueTime=2.8;teach()
   }else action(i===2?'reset':'hit')
  }
  if(!ready||!enabled)return
  paused=false
  if(resting)neutral=true
  if(neutral&&(coarse||vertical)){
   label(padMode(pad))
   if(coarse){
    const slow=pressed(6)
    angle+=rad*dt*coarse*(slow?.95:24)
    update(slow?'fine':'aim')
   }
   if(vertical){
    if(camera)action('tilt',-vertical*dt*1.3)
    else{power+=vertical*dt*37;update('draw')}
   }
  }
  let turn=0,delta=0
  for(const h of held.values()){
   const t=h.t;h.t+=dt
   if(h.k==='right'||h.k==='left'){
    const move=Math.max(0,h.t-.075)-Math.max(0,t-.075)
    turn+=(h.k==='right'?1:-1)*move
   }else if(h.k==='more'||h.k==='less'){
    const repeats=x=>Math.floor(Math.max(0,x-.16)*35+1e-7)
    delta+=(h.k==='less'?-1:1)*(repeats(h.t)-repeats(t))
   }
  }
  if(turn){angle+=turn*rad*(fine()?.95:24);update(fine()?'fine':'aim')}
  if(delta){power+=delta;update('draw')}
  coach(dt)
 }
 const on=(target,k,cb,opts={})=>target.addEventListener(k,cb,{signal:abort.signal,capture:true,...opts})
 for(const type of ['keydown','keyup'])on(window,type,e=>{
  if(!golfKey(e.code))return
  if(type==='keyup')held.delete(e.code)
  if(!active()||editable(e.target)||e.isComposing||e.altKey||e.metaKey||e.ctrlKey)return
  e.preventDefault();e.stopImmediatePropagation()
  if(type!=='keydown'||e.repeat||held.has(e.code))return
  if(e.target===slider&&e.code.startsWith('Arrow')){
   label('touch');action(e.code==='ArrowDown'||e.code==='ArrowRight'?'more':'less');return
  }
  const k=keys[e.code]
  if(!k)return
  label('keys');held.set(e.code,{k,t:0})
  action(k,1,e.shiftKey||fine())
 })
 on(window,'blur',suspend);on(document,'visibilitychange',suspend)
 on(document,'focusin',e=>{if(editable(e.target))suspend()})
 const world=el=>canvas?el===canvas:el?.nodeName==='CANVAS'
 function drawTo(y,d){
  power=cap((y-d.rect.top)*100/d.rect.height,0,100);update('draw')
 }
 on(window,'pointerdown',e=>{
  if(!active())return
  const draw=slider.contains(e.target)
  if(ui.contains(e.target)&&!draw){e.stopImmediatePropagation();return}
  if(!draw&&!world(e.target))return
  e.preventDefault();e.stopImmediatePropagation()
  if(drag||e.button!==0&&!(e.pointerType==='mouse'&&e.button===2))return
  const mouse=e.pointerType==='mouse'
  label(mouse&&!draw?'keys':'touch')
  const k=draw?'draw':mouse?(e.button===2?'tilt':'hit'):'swipe'
  try{e.target.setPointerCapture?.(e.pointerId)}catch{}
  drag={id:e.pointerId,k,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,time:e.timeStamp,node:e.target}
  if(draw){drag.rect=slider.firstElementChild.getBoundingClientRect();drawTo(e.clientY,drag)}
 })
 for(const type of ['pointerup','pointercancel','lostpointercapture'])on(window,type,e=>{
  const d=drag
  if(!d||d.id!==e.pointerId)return
  drag=null;e.stopImmediatePropagation()
  if(!active()||type!=='pointerup')return
  if(d.k==='draw')drawTo(e.clientY,d)
  if(d.k==='hit'&&e.button===0&&Math.hypot(e.clientX-d.x0,e.clientY-d.y0)<5&&world(document.elementFromPoint(e.clientX,e.clientY)))action('hit')
 })
 for(const b of ui.querySelectorAll('[data-k]'))on(b,'click',e=>{
  e.preventDefault();e.stopImmediatePropagation()
  if(!active()||e.button>0)return
  const box=b.getBoundingClientRect()
  if(!e.detail||e.clientX>=box.left&&e.clientX<box.right&&e.clientY>=box.top&&e.clientY<box.bottom)action(b.dataset.k)
 })
 on(window,'pointermove',e=>{
  const d=drag
  if(!active()||!d||d.id!==e.pointerId)return
  e.preventDefault();e.stopImmediatePropagation()
  if(d.k==='draw'){drawTo(e.clientY,d);return}
  const x=e.clientX,y=e.clientY,dx=x-d.x,dy=y-d.y
  if(d.k==='swipe'){
   if(Math.max(Math.abs(dx),Math.abs(dy))<2)return
   d.k=Math.abs(dx)>Math.abs(dy)?'aim':'tilt'
  }
  if(d.k==='aim'&&dx){
   const precise=Math.abs(x-d.x0)<46&&Math.abs(dx)/Math.max(1,e.timeStamp-d.time)<.42
   angle+=dx*(precise?.00026:.0019);update(precise?'fine':'aim')
  }else if(d.k==='tilt'&&dy)action('tilt',-dy/175)
  d.x=x;d.y=y;d.time=e.timeStamp
 },{passive:false})
 on(window,'contextmenu',e=>{if(enabled&&(world(e.target)||ui.contains(e.target)))e.preventDefault()})
 function enable(value,a=0){
  release();enabled=value;ui.hidden=!value;angle=a;power=0;pitch=0;paused=true;neutral=false;camera=false
  if(value){
   mode='';label(padId&&window.BWPad?.mode?.()==='pad'?padMode({id:padId}):touch?'touch':'keys')
   if(step===3||step===4)save(2)
   teach()
   update()
  }
 }
 label(touch?'touch':'keys');update()
 return {enable,tick,action,suspend,get active(){return enabled},get state(){return {angle,power:Math.round(power),pitch}},dispose(){release();abort.abort();ui.remove()}}
}
