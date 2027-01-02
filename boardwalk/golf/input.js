import {radial,amount as sensitivity} from '../controls.js'
import {cap} from './greens.js'
import {rollDistance} from './shot.js'

// Round the total first so a foot boundary never reads twelve inches.
function feet(metres){
 const inches=Math.max(0,Math.round(metres/.0254))
 return Math.floor(inches/12)+'′ '+inches%12+'″'
}
const rad=Math.PI/180
const fullDrawSeconds=1.5,repeatDelay=.16
const keys={KeyA:'left',KeyD:'right',KeyW:'less',KeyS:'more',KeyQ:'reset',ShiftLeft:'fine',ShiftRight:'fine'}
// E, Space and arrows are reserved so that the world cannot act on a putt.
export const golfKey=code=>Object.hasOwn(keys,code)||['KeyE','Space','ArrowLeft','ArrowRight','ArrowDown','ArrowUp'].includes(code)
export const padMode=p=>/054c|dualsense|dualshock|playstation|wireless controller/i.test(p.id)&&!/xbox/i.test(p.id)?'ps':'xbox'
const editable=el=>!!el?.closest?.('input,textarea,select,[contenteditable=true],[role=textbox]')
const prompts={
 keys:['A or D to aim','Hold Shift and tap A or D for fine aim','Hold S to draw back','On flat turf, 1% rolls about an inch.','Left-click the course to hit','Right-drag to orbit · Scroll to zoom','Q resets power. W eases it back.'],
 xbox:['Aim with the left stick','Hold LT and aim with the left stick','Pull the right stick down to draw','On flat turf, 1% rolls about an inch.','A to hit','Y for camera · Right stick to orbit · LT / RT zoom','X resets power. Push the right stick up to reduce it.'],
 ps:['Aim with the left stick','Hold L2 and aim with the left stick','Pull the right stick down to draw','On flat turf, 1% rolls about an inch.','Cross to hit','Triangle for camera · Right stick to orbit · L2 / R2 zoom','Square resets power. Push the right stick up to reduce it.'],
 touch:['Swipe sideways to aim','Make a short, slow swipe for fine aim','Pull the left slider down to draw','On flat turf, 1% rolls about an inch.','Tap Hit to putt','Drag with two fingers to look around · Pinch to zoom','Tap Reset to clear power or slide up to reduce it']
}
export function controls(host,fire,changed=()=>{},available=()=>true,deadzone=()=>.16,canvas,prefs={}){
 const abort=new AbortController(),ui=document.createElement('section')
 ui.className='ss-shot';ui.hidden=true;host.append(ui)
 ui.innerHTML=`<div class="ss-meter" role="meter" aria-label="Shot power" aria-valuemin="0" aria-valuemax="100"><div><i></i></div><b>0%</b>
   <span class="ss-distance"><span>Cup<strong></strong></span><span>Roll<strong></strong></span></span></div>
  <div class="ss-draw" role="slider" aria-label="Draw down for more power" tabindex="0" aria-orientation="vertical" aria-valuemin="0" aria-valuemax="100"><div><i></i></div></div>
  <div class="ss-tools"><button type="button" data-k="reset"><kbd></kbd>Reset</button><button type="button" data-k="hit"><kbd></kbd>Hit</button></div>
  <small aria-live="polite"></small>`
 const $=s=>ui.querySelector(s),meter=$('.ss-meter'),count=$('b'),slider=$('.ss-draw'),hint=$('small')
 const [cup,roll]=ui.querySelectorAll('.ss-distance strong')
 const held=new Map,prior=new Set,steps=new Map
 let enabled=false,power=0,angle=0,drag=null,second=null,mode='',padId='',neutral=false,paused=true,camera=false
 let step=0,meterTime=0,cue='',cueTime=0,frameAge=0,context=false
 const touch=matchMedia('(pointer:coarse)').matches
 const canLook=()=>!!viewKey&&!document.hidden&&!editable(document.activeElement)&&available()
 const active=()=>enabled&&canLook()
 const amount=k=>sensitivity(prefs[k]??50)
 const fresh=()=>({yaw:0,pitch:.28,zoom:1,manual:false})
 let view=fresh(),viewKey=''
 function watch(key){
  if(key===viewKey)return
  viewKey=key;view=fresh();suspend();camera=false
 }
 function orbit(dx,dy,zoom=0){
  if(!canLook()||!(dx||dy||zoom))return
  view.yaw+=dx
  view.pitch=cap(view.pitch+(prefs.invertY?-dy:dy),0,Math.PI/2)
  view.zoom=cap(view.zoom*Math.exp(zoom),.4,2.5)
  view.manual=true
  if(enabled&&step===5)progress('tilt')
 }
 const device=()=>mode==='ps'||mode==='xbox'?'pad':mode
 const slot=()=> 'boardwalk.putt.145.'+mode
 function save(v){
  step=v;steps.set(mode,v)
  try{localStorage.setItem(slot(),String(v))}catch{}
 }
 function teach(){
  const tilting=camera&&device()==='pad'
  const text=tilting?(mode==='ps'?'Orbit · L2 / R2 zoom · Triangle for power':'Orbit · LT / RT zoom · Y for power'):cue||(step<5?prompts[mode][step]:'')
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
  if(count.textContent!==value||!roll.textContent){
   roll.textContent=feet(rollDistance(n))
   meter.toggleAttribute('data-charged',n>0)
   count.textContent=value;ui.style.setProperty('--power',value)
   for(const el of [meter,slider]){
    el.setAttribute('aria-valuenow',String(n))
    el.setAttribute('aria-valuetext',value+' · Cup '+cup.textContent+' · Estimated flat roll '+roll.textContent)
   }
  }
  if(action)progress(action)
  changed(angle,n)
 }
 function release(){
  held.clear()
  const contacts=[drag,second];drag=second=null
  for(const d of contacts)if(d)try{d.node.releasePointerCapture(d.id)}catch{}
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
   orbit(0,n)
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
  const ready=canLook()
  if(!ready&&!paused)suspend()
  const dz=cap(deadzone()??.16,0,.4)
  const axis=i=>{
   const v=pad?.axes?.[i]||0
   return Math.sign(v)*cap((Math.abs(v)-dz)/(1-dz))**1.55
  }
  const coarse=axis(0),vertical=axis(3)
  const resting=!vertical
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
  if(!ready)return
  paused=false
  if(resting)neutral=true
  // Viewing has its own controls for the entire swing, flight and replay.
  // A trigger used for fine aim never alters power or aim in camera mode.
  if(camera||!enabled){
   const trigger=i=>pad?.buttons?.[i]?.value??+pressed(i)
   const zoom=trigger(6)-trigger(7),k=amount('stick')*dt
   const [x,y]=radial(pad?.axes?.[2]||0,pad?.axes?.[3]||0,dz)
   orbit(x*k*2.3,y*k*1.5,Math.abs(zoom)>.06?zoom*dt*1.3:0)
  }else if(neutral&&(coarse||vertical)){
   label(padMode(pad))
   if(coarse){
    const slow=pressed(6)
    angle+=rad*dt*coarse*(slow?.95:24)
    update(slow?'fine':'aim')
   }
   if(vertical){
    // Only accelerate a firm pull. Fine changes and easing off retain their sensitivity.
    const rate=37+(100/fullDrawSeconds-37)*cap(2*vertical-1)
    power+=vertical*dt*rate;update('draw')
   }
  }
  orbit((held.has('ArrowRight')-held.has('ArrowLeft'))*dt*1.85,(held.has('ArrowDown')-held.has('ArrowUp'))*dt)
  if(!enabled)return
  let turn=0,delta=0
  for(const h of held.values()){
   const t=h.t;h.t+=dt
   if(h.k==='right'||h.k==='left'){
    const move=Math.max(0,h.t-.075)-Math.max(0,t-.075)
    turn+=(h.k==='right'?1:-1)*move
   }else if(h.k==='more'||h.k==='less'){
    // Keydown gives one point. Repeat the remaining 99 after the tap delay.
    const rate=h.k==='more'?99/(fullDrawSeconds-repeatDelay):35
    const repeats=x=>Math.floor(Math.max(0,x-repeatDelay)*rate+1e-7)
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
  if(!canLook()||editable(e.target)||e.isComposing||e.altKey||e.metaKey||e.ctrlKey)return
  e.preventDefault();e.stopImmediatePropagation()
  if(type!=='keydown'||e.repeat||held.has(e.code))return
  if(e.target===slider&&e.code.startsWith('Arrow')){
   label('touch');action(e.code==='ArrowDown'||e.code==='ArrowRight'?'more':'less');return
  }
  if(e.code.startsWith('Arrow')){held.set(e.code,{k:'look',t:0});return}
  if(!enabled)return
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
 const separation=()=>Math.max(8,Math.hypot(drag.x-second.x,drag.y-second.y))
 on(window,'wheel',e=>{
  if(!canLook()||(!world(e.target)&&!meter.contains(e.target))||e.ctrlKey||e.metaKey)return
  e.preventDefault();e.stopImmediatePropagation()
  orbit(0,0,-cap(e.deltaY*(e.deltaMode===1?.045:e.deltaMode===2?.48:.0016),-.5,.5))
 },{passive:false})
 on(window,'pointerdown',e=>{
  if(!canLook())return
  const draw=enabled&&slider.contains(e.target)
  if(ui.contains(e.target)&&!draw){e.stopImmediatePropagation();return}
  if(!draw&&!world(e.target))return
  e.preventDefault();e.stopImmediatePropagation()
  const mouse=e.pointerType==='mouse'
  if(e.button!==0&&!(mouse&&e.button===2))return
  const k=draw?'draw':!enabled||e.button===2?'orbit':mouse?'hit':'swipe'
  const d={id:e.pointerId,k,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,time:e.timeStamp,node:e.target,mouse}
  if(drag&&(mouse||drag.mouse||second||draw||drag.k==='draw'))return
  try{e.target.setPointerCapture?.(e.pointerId)}catch{}
  if(drag){second=d;drag.k='orbit';return}
  if(enabled)label(mouse&&!draw?'keys':'touch')
  drag=d
  if(draw){drag.rect=slider.firstElementChild.getBoundingClientRect();drawTo(e.clientY,drag)}
 })
 for(const type of ['pointerup','pointercancel','lostpointercapture'])on(window,type,e=>{
  if(second?.id===e.pointerId){second=null;e.stopImmediatePropagation();return}
  const d=drag
  if(!d||d.id!==e.pointerId)return
  drag=second;second=null
  if(drag)drag.k='orbit'
  e.stopImmediatePropagation()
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
  const d=second?.id===e.pointerId?second:drag
  if(!canLook()||!d||d.id!==e.pointerId)return
  e.preventDefault();e.stopImmediatePropagation()
  if(d.k==='draw'){drawTo(e.clientY,d);return}
  const x=e.clientX,y=e.clientY,dx=x-d.x,dy=y-d.y
  const k=d.mouse?.004*amount('mouse'):.005*amount('touch')
  if(second){
   const r=separation();d.x=x;d.y=y
   orbit(dx*k*.5,dy*k*.5,Math.log(separation()/r));return
  }
  if(d.k==='swipe'){
   if(Math.max(Math.abs(dx),Math.abs(dy))<2)return
   d.k=Math.abs(dx)>Math.abs(dy)?'aim':'tilt'
  }
  if(d.k==='aim'&&dx){
   const precise=Math.abs(x-d.x0)<46&&Math.abs(dx)/Math.max(1,e.timeStamp-d.time)<.42
   angle+=dx*(precise?.00026:.0019);update(precise?'fine':'aim')
  }else if(d.k==='tilt')orbit(0,dy*k)
  else if(d.k==='orbit')orbit(dx*k,dy*k)
  d.x=x;d.y=y;d.time=e.timeStamp
 },{passive:false})
 on(window,'contextmenu',e=>{if(viewKey&&(world(e.target)||ui.contains(e.target)))e.preventDefault()})
 function enable(value,a=0,toCup=0){
  release();enabled=value;ui.hidden=!value;angle=a;power=0;paused=true;neutral=false;camera=false
  if(value){
   // Use the settled ball's position throughout this putt, independent
   // of camera movement, draw animation and aim direction.
   cup.textContent=feet(toCup)
   roll.textContent=''
   mode='';label(padId&&window.BWPad?.mode?.()==='pad'?padMode({id:padId}):touch?'touch':'keys')
   if(step===3||step===4)save(2)
   teach()
   update()
  }
 }
 label(touch?'touch':'keys');update()
 return {enable,watch,tick,action,suspend,get active(){return enabled},get state(){return {angle,power:Math.round(power),camera:view}},dispose(){release();abort.abort();ui.remove()}}
}
