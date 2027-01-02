// Measure the live shell, including its zoom and safe-area insets. The wallet,
// tracker and side docks are mounted at different times in different sessions.
import {V} from './craft.js'
export function hudSpace(host){
 const bar=host.querySelector('header'),tools=host.querySelector('.ss-tools'),tip=host.querySelector('.ss-shot small')
 let dirty=true,key='',next=0,nodes=[]
 const resize=typeof ResizeObserver==='undefined'?null:new ResizeObserver(()=>{dirty=true})
 const observe=n=>{if(n)resize?.observe(n)}
 const set=(k,v)=>{const name='--'+k,value=Math.ceil(v)+'px';if(host.style.getPropertyValue(name)!==value)host.style.setProperty(name,value)}
 const rect=n=>n.getBoundingClientRect()
 function fit(){
  const now=performance.now()
  const k=host.classList.contains('ss-focus')+'/'+innerWidth+'/'+innerHeight+'/'+host.style.getPropertyValue('--hud-scale')+'/'+bar.hidden+'/'+tools.parentNode.hidden+'/'+tip.hidden+'/'+host.classList.contains('ss-putting')
  if(!dirty&&k===key&&now<next)return
  dirty=false;key=k;next=now+500
  const all=Array.from(document.querySelectorAll('#bw :is(.funds43,.tracker18,.quick63,.tools65,.shell18,.crew20,.mic5164,.chat515,.fps652,[data-bw-stick],[data-bw-jump])'))
  if(all.length!==nodes.length||all.some((el,i)=>nodes[i]!==el)){
   resize?.disconnect();nodes=all;[host,bar,tools,tip,...all].forEach(observe)
  }
  let side=0,top=0,foot=0,rail=0,railEdge=0
  for(const n of all){
   const b=rect(n)
   if(!b.width||!b.height)continue
   // Read both shortcut rails even while golf temporarily hides them.
   // Otherwise the next measurement would show them again immediately.
   if(innerWidth<=650&&n.matches('.quick63,.tools65')){
    rail=Math.max(rail,b.bottom)
    railEdge=Math.max(railEdge,Math.min(b.right,innerWidth-b.left))
   }
   if(getComputedStyle(n).visibility==='hidden')continue
   if(n.matches('.mic5164,.chat515,.fps652,[data-bw-stick],[data-bw-jump]')&&b.top>innerHeight/2){foot=Math.max(foot,innerHeight-b.top+10);continue}
   if(n.matches('.quick63,.tools65,.shell18,.crew20')){
    const edge=Math.min(b.right,innerWidth-b.left)
    if(edge<innerWidth*.32)side=Math.max(side,edge+9)
   }else if(b.bottom<innerHeight*.54)top=Math.max(top,b.bottom+14)
  }
  set('obstacle-top',top);set('obstacle-side',side);set('obstacle-foot',foot)
  const unit=Math.min(66,Math.max(44,47*(parseFloat(host.style.getPropertyValue('--hud-scale'))||1)))
  host.classList.toggle('ss-wide',innerWidth-2*Math.max(side,10)>=17*unit)
  set('gutter',Math.max(top,1.52*unit+12))
  set('meter-side',Math.max(side,innerWidth*.077))
  const panel=rect(bar)
  const crowded=rail>0&&!bar.hidden&&(rail+8>panel.top||
   !host.classList.contains('ss-putting')&&2*railEdge+4.25*unit>innerWidth&&rail>Math.min(.415*innerHeight-.6*unit,panel.top-1.7*unit))
  host.classList.toggle('ss-crowded',crowded)
  set('bar-h',bar.hidden?0:panel.height)
  set('tip-h',tools.parentNode.hidden||tip.hidden?0:rect(tip).height)
 }
 observe(host);observe(bar);observe(tools);observe(tip)
 return {fit,dispose:()=>resize?.disconnect()}
}

// Fit the measured actor and aim stripe between overlays. Preserve any view
// already applied by the game, including the original camera aspect ratio.
export function framing(cam,host){
 const point=V()
 let offset=0,zoom=1,prior,tools,header,hint,low,high,dirty=true,lastMode='',manualSince=null
 const resize=typeof ResizeObserver==='undefined'?null:new ResizeObserver(()=>{dirty=true})
 function restore(){
  if(!prior)return
  // setViewOffset uses the live aspect below. Keep an intervening resize.
  cam.view=prior.view;cam.zoom=prior.zoom
  prior=null;cam.updateProjectionMatrix()
 }
 function frame(xyz,t,crown,manual=false){
  // An orbit can put the golfer's head behind the eye or directly above
  // it. Camera zoom now belongs to the viewer, never the projected crown.
  if(manual)manualSince??=performance.now()
  else manualSince=null
  if(!tools){
   tools=host.querySelector('.ss-tools')
   if(!tools)return
   header=host.querySelector('header');hint=host.querySelector('.ss-shot small')
   for(const n of [tools,host,header,hint])if(n)resize?.observe(n)
  }
  restore()
  const aiming=t<=0
  // Hit removes the buttons before contact. Retain the exact address view
  // during the forward stroke, then blend it away as the ball starts rolling.
  const releasing=tools.parentNode.hidden&&host.classList.contains('ss-focus')
  const visible=!header.hidden&&!releasing
  if(visible){
   const key=host.style.cssText+'/'+innerHeight+'/'+innerWidth+'/'+tools.parentNode.hidden+'/'+hint.hidden
   if(dirty||key!==lastMode||!resize){
    const barTop=header.getBoundingClientRect().top
    const buttons=tools.parentNode.hidden?barTop:Math.min(barTop,tools.getBoundingClientRect().top)
    const tip=hint.hidden||tools.parentNode.hidden?buttons:hint.getBoundingClientRect().top
    low=Math.min(tip,buttons)-Math.min(40,.04*innerHeight)-innerHeight/2
    high=(parseFloat(host.style.getPropertyValue('--gutter'))||76)+10-innerHeight/2
    lastMode=key;dirty=false
   }
  }else dirty=true
  cam.updateMatrixWorld()
  const y=-point.set(...xyz).project(cam).y*innerHeight/2
  if(visible&&aiming&&!manual){
   // The avatar's attachment is relative to its tilted head bone. Reserve
   // room above it for the hair, and below the ball for a fully drawn club.
   if(crown){point.copy(crown);point.y+=.207}
   const top=crown?-point.project(cam).y*innerHeight/2:Math.min(-.18*innerHeight,y-.28*innerHeight)
   zoom=Math.max(.32,Math.min(1,(low-high)/Math.max(1,y-top)))
   offset=Math.max(y*zoom-low,Math.min(0,top*zoom-high))
  }
  const handoff=manual?(performance.now()-manualSince)/180:0
  const u=Math.max(0,Math.min(1,Math.max(t/.7,handoff))),weight=1-u*u*(3-2*u)
  if(manual&&!weight){offset=0;zoom=1}
  // Respect the viewer's orbit and zoom. Shift the projection only if
  // that would otherwise put the ball behind the controls or wallet.
  const scale=1+(zoom-1)*weight
  let shift=offset*weight
  if(visible)shift=Math.min(y*scale-high,Math.max(y*scale-low,shift))
  if(Math.abs(shift)<.01&&scale===1)return
  prior={view:cam.view,zoom:cam.zoom}
  cam.view=null
  cam.zoom=scale
  const w=innerHeight*cam.aspect
  cam.setViewOffset(w,innerHeight,0,shift,w,innerHeight)
 }
 return {frame,reset(){restore();offset=0;zoom=1;dirty=true;manualSince=null},dispose(){restore();resize?.disconnect()}}
}
