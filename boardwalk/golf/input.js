import {cap} from './greens.js'
const radians=Math.PI/180
const keys={KeyA:'left',KeyD:'right',KeyW:'more',KeyS:'less',KeyQ:'reset',KeyE:'hit',Space:'hit',ShiftLeft:'fine',ShiftRight:'fine',ArrowLeft:'left',ArrowRight:'right',ArrowDown:'less',ArrowUp:'more'}
const padButtons=[[3,'reset'],[4,'less'],[5,'more'],[0,'hit']]
const editor='input,textarea,select,[contenteditable=true],[role=textbox]'
export const golfKey=code=>Object.hasOwn(keys,code)
export function controls(host,fire,changed=()=>{},available=()=>true,deadzone=()=>.16){
 const abort=new AbortController(),ui=document.createElement('section')
 ui.className='ss-shot';ui.hidden=true;host.append(ui)
 ui.innerHTML='<div class="ss-meter"><b>0%</b><div><i></i></div></div><div class="ss-tools"><button aria-label="Aim left" data-k="left">↶</button><button aria-label="Aim right" data-k="right">↷</button><button aria-label="Decrease power" data-k="less">−</button><button aria-label="Increase power" data-k="more">+</button><button data-k="fill">Power</button><button data-k="reset">Reset</button><button data-k="hit">HIT</button></div><small></small>'
 const meter=ui.querySelector('b'),fill=ui.querySelector('i'),hint=ui.querySelector('small')
 const held=new Map,prior=new Set
 let enabled=false,power=0,angle=0,drag=null,mode='',padId='',center=true,paused=false
 const touch=matchMedia('(pointer:coarse)').matches
 const editable=el=>!!el?.closest?.(editor)
 const active=()=>enabled&&!document.hidden&&!editable(document.activeElement)&&available()
 function label(m){
  if(m===mode)return
  mode=m;hint.dataset.mode=m==='ps'||m==='xbox'?'pad':m
  hint.textContent=m==='ps'?'Left stick aim · Right stick fine · R1 + / L1 − · △ Reset · × HIT':
    m==='xbox'?'Left stick aim · Right stick fine · RB + / LB − · Y Reset · A HIT':
    m==='touch'?'Drag to aim · Tap to adjust · Hold Power':'A / D aim · Shift fine · W / S power · Q reset · E / Space hit'
 }
 const padMode=p=>/054c|dualsense|dualshock|playstation|wireless controller/i.test(p.id)&&!/xbox/i.test(p.id)?'ps':'xbox'
 function update(){
  power=cap(Math.round(power),0,100)
  if(!Number.isFinite(angle))angle=0
  if(Math.abs(angle)>Math.PI)angle=Math.atan2(Math.sin(angle),Math.cos(angle))
  const value=power+'%'
  if(meter.textContent!==value){meter.textContent=value;fill.style.width=value}
  changed(angle,power)
 }
 function release(){
  held.clear()
  const d=drag;drag=null
  if(d)try{d.node.releasePointerCapture(d.id)}catch{}
 }
 function suspend(){release();paused=true;center=false}
 function action(k,n=1,fine=false){
  if(!active())return
  if(k==='hit'){
   if(!power)return
   const a=angle,p=power
   enable(false);angle=a;power=p;fire(a,p);return
  }
  if(k==='reset'){
   power=0
   for(const [id,h] of held)if(['more','less','fill'].includes(h.k))held.delete(id)
  }else if(k==='more'||k==='fill'||k==='less')power+=(k==='less'?-1:1)*n
  else if(k==='left'||k==='right')angle+=(k==='left'?-1:1)*n*radians*(fine?.02:.1)
  else return
  update()
 }
 const fine=()=>held.has('ShiftLeft')||held.has('ShiftRight')
 function down(id,k,shift=false,priorFrame=0){
  if(!active()||held.has(id))return
  // A newly sampled button was up at the last poll. Do not charge it
  // the elapsed time before its first down sample, even on a slow frame.
  held.set(id,{k,t:-priorFrame})
  action(k,1,shift||fine())
 }
 function tick(dt,pad){
  dt=cap(dt,0,.1)
  const id=pad?String(pad.index??0)+'/'+pad.id:''
  const swapped=id!==padId
  if(swapped){
   for(const key of held.keys())if(key.startsWith('pad:'))held.delete(key)
   prior.clear();padId=id
   if(pad&&enabled)label(padMode(pad))
  }
  const ready=active()
  if(!ready){if(!paused)suspend()}
  const dz=cap(deadzone()||.16,.12,.4)
  const axis=i=>{
   const v=pad?.axes?.[i]||0
   return Math.sign(v)*cap((Math.abs(v)-dz)/(1-dz))**1.72
  }
  const coarse=axis(0),precise=axis(2)
  if(paused||swapped)center=!(coarse||precise)
  // Latch already-held buttons at turn entry, focus changes and reconnects.
  for(const [i,k] of padButtons){
   const hit=pad?.buttons?.[i],on=hit?.pressed||hit?.value>.45,src='pad:'+i
   if(on){
    if(ready&&!swapped&&!paused&&!prior.has(i)){label(padMode(pad));down(src,k,false,dt)}
    prior.add(i)
   }else{prior.delete(i);held.delete(src)}
  }
  if(!ready||!enabled)return
  paused=false
  if(!coarse&&!precise)center=true
  if(center&&(coarse||precise)){
   label(padMode(pad))
   // Right stick has priority so left-stick drift cannot add a coarse turn.
   angle+=radians*dt*(precise?precise*1.5:coarse*18)
   update()
  }
  let turn=0,delta=0
  for(const h of held.values()){
   const t=h.t;h.t+=dt
   if(h.k==='right'||h.k==='left'){
    const move=Math.max(0,h.t-.065)-Math.max(0,t-.065)
    turn+=(h.k==='right'?1:-1)*move
   }else if(['more','less','fill'].includes(h.k)){
    const repeats=x=>Math.floor(Math.max(0,x-.20)*25+1e-7)
    delta+=(h.k==='less'?-1:1)*(repeats(h.t)-repeats(t))
   }
  }
  if(turn||delta){angle+=turn*radians*(fine()?1.5:18);power+=delta;update()}
 }
 const on=(target,k,cb,opts={})=>target.addEventListener(k,cb,{signal:abort.signal,capture:true,...opts})
 for(const type of ['keydown','keyup'])on(window,type,e=>{
  if(!golfKey(e.code))return
  if(type==='keyup')held.delete(e.code)
  if(!active()||editable(e.target)||e.isComposing||e.altKey||e.metaKey||e.ctrlKey)return
  e.preventDefault();e.stopImmediatePropagation()
  if(type==='keydown'&&!e.repeat){label('keys');down(e.code,keys[e.code],e.shiftKey)}
 })
 on(window,'blur',suspend);on(document,'visibilitychange',suspend)
 on(document,'focusin',e=>{if(editable(e.target))suspend()})
 on(window,'pointerdown',e=>{
  if(!active())return
  const button=e.target.closest?.('#ss-stage [data-k]')
  if(!button&&e.target.nodeName!=='CANVAS'&&e.target!==host)return
  if(button?.dataset.k==='hit'){e.stopImmediatePropagation();return}
  e.preventDefault();e.stopImmediatePropagation()
  if(drag||e.button!==0)return
  const mouse=e.pointerType==='mouse'
  label(mouse?'keys':'touch')
  const k=button?.dataset.k||(mouse?'fill':'aim')
  // Keep HIT in place until the browser delivers its click. Removing it
  // on pointerdown/up could send the click through to the world canvas.
  try{e.target.setPointerCapture?.(e.pointerId)}catch{}
  drag={id:e.pointerId,k,x:e.clientX,node:e.target}
  down('pointer',k)
 })
 for(const type of ['pointerup','pointercancel','lostpointercapture'])on(window,type,e=>{
  if(drag?.id!==e.pointerId)return
  held.delete('pointer');drag=null
 })
 on(ui.querySelector('[data-k=hit]'),'click',e=>{
  if(!active())return
  e.preventDefault();e.stopImmediatePropagation()
  const b=e.currentTarget.getBoundingClientRect()
  if(!e.detail||e.clientX>=b.left&&e.clientX<b.right&&e.clientY>=b.top&&e.clientY<b.bottom)action('hit')
 })
 on(window,'pointermove',e=>{
  if(!active()||drag?.k!=='aim'||drag.id!==e.pointerId||e.pointerType==='mouse')return
  angle+=(e.clientX-drag.x)*.00060;drag.x=e.clientX;update()
 })
 on(window,'wheel',e=>{
  if(!active()||e.ctrlKey||e.metaKey||!e.deltaY||!(e.target.nodeName==='CANVAS'||ui.contains(e.target)))return
  e.preventDefault();e.stopImmediatePropagation();action(e.deltaY<0?'more':'less')
 },{passive:false})
 on(window,'contextmenu',e=>{if(enabled&&(e.target.nodeName==='CANVAS'||ui.contains(e.target)))e.preventDefault()})
 function enable(value,a=0){
  release();enabled=value;ui.hidden=!value;angle=a;power=0;paused=true
  if(value){label(padId&&window.BWPad?.mode?.()==='pad'?padMode({id:padId}):touch?'touch':'keys');update()}
 }
 label(touch?'touch':'keys')
 return {enable,tick,action,suspend,get active(){return enabled},get state(){return {angle,power}},dispose(){release();abort.abort();ui.remove()}}
}
