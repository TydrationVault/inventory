// Measure the live shell, including its zoom and safe-area insets. The wallet,
// tracker and side docks are mounted at different times in different sessions.
import {V} from './craft.js'
export function hudSpace(host){
 const bar=host.querySelector('header'),tools=host.querySelector('.ss-tools')
 let dirty=true,key='',next=0,nodes=[],prev=''
 const resize=typeof ResizeObserver==='undefined'?null:new ResizeObserver(()=>{dirty=true})
 const observe=n=>{if(n)resize?.observe(n)}
 const set=(k,v)=>{const name='--'+k,value=Math.ceil(v)+'px';if(host.style.getPropertyValue(name)!==value)host.style.setProperty(name,value)}
 const rect=n=>n.getBoundingClientRect()
 function fit(){
  const now=performance.now()
  const k=host.classList.contains('ss-focus')+'/'+innerWidth+'/'+innerHeight+'/'+host.style.getPropertyValue('--hud-scale')+'/'+bar.hidden+'/'+tools.parentNode.hidden
  if(!dirty&&k===key&&now<next)return
  dirty=false;key=k;next=now+500
  const all=Array.from(document.querySelectorAll('#bw :is(.funds43,.tracker18,.quick63,.tools65,.shell18,.crew20,.mic5164,.chat515,.fps652)'))
  if(all.length!==nodes.length||all.some((el,i)=>nodes[i]!==el)){
   resize?.disconnect();nodes=all;[host,bar,tools,...all].forEach(observe)
  }
  let side=0,top=0,foot=0,rail=0
  for(const n of all){
   const b=rect(n)
   if(!b.width||!b.height||getComputedStyle(n).visibility==='hidden')continue
   if(n.matches('.mic5164,.chat515,.fps652')&&b.top>innerHeight/2){foot=Math.max(foot,innerHeight-b.top+10);continue}
   if(n.matches('.quick63,.tools65,.shell18,.crew20')){
    const edge=Math.min(b.right,innerWidth-b.left)
    if(edge<innerWidth*.32){side=Math.max(side,edge+9);rail=Math.max(rail,b.bottom+9)}
   }else if(b.bottom<innerHeight*.54)top=Math.max(top,b.bottom+14)
  }
  set('obstacle-top',top);set('obstacle-side',side);set('obstacle-foot',foot)
  const gutter=bar.hidden?0:rect(bar).bottom+10
  set('gutter',gutter)
  // Aim aids sit below the shortcut rails on phones. Wide displays have
  // enough room beside the rail to leave a tall, uninterrupted meter.
  const mobile=innerWidth<=650
  set('meter-rail',mobile?rail:0)
  set('meter-side',mobile?Math.max(7,innerWidth*.028):Math.max(side,innerWidth*.077))
  if(!tools.parentNode.hidden){
   const small=mobile&&rect(tools).top-rail<154
   if(prev!==small){host.classList.toggle('ss-tight',small);prev=small}
  }
 }
 observe(host);observe(bar);observe(tools)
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
  if(!manual&&aiming&&!header.hidden&&!releasing){
   const key=host.style.cssText+'/'+innerHeight+'/'+innerWidth+'/'+tools.parentNode.hidden+'/'+hint.hidden
   if(dirty||key!==lastMode||!resize){
    const buttons=tools.parentNode.hidden?innerHeight*.93:tools.getBoundingClientRect().top
    const tip=hint.hidden||tools.parentNode.hidden?buttons:hint.getBoundingClientRect().top
    low=Math.min(tip,buttons)-Math.min(40,.04*innerHeight)-innerHeight/2
    high=header.getBoundingClientRect().bottom+11-innerHeight/2
    lastMode=key;dirty=false
   }
   cam.updateMatrixWorld()
   const y=-point.set(...xyz).project(cam).y*innerHeight/2
   // The avatar's attachment is relative to its tilted head bone. Reserve
   // room above it for the hair, and below the ball for a fully drawn club.
   if(crown){point.copy(crown);point.y+=.207}
   const top=crown?-point.project(cam).y*innerHeight/2:Math.min(-.18*innerHeight,y-.28*innerHeight)
   zoom=Math.max(.32,Math.min(1,(low-high)/Math.max(1,y-top)))
   offset=Math.max(y*zoom-low,Math.min(0,top*zoom-high))
  }else dirty=true
  const handoff=manual?(performance.now()-manualSince)/180:0
  const u=Math.max(0,Math.min(1,Math.max(t/.7,handoff))),weight=1-u*u*(3-2*u)
  if(manual&&!weight){offset=0;zoom=1}
  if(!weight||Math.abs(offset)<.01&&zoom===1)return
  prior={view:cam.view,zoom:cam.zoom}
  cam.view=null
  cam.zoom=1+(zoom-1)*weight
  const w=innerHeight*cam.aspect
  cam.setViewOffset(w,innerHeight,0,offset*weight,w,innerHeight)
 }
 return {frame,reset(){restore();offset=0;zoom=1;dirty=true;manualSince=null},dispose(){restore();resize?.disconnect()}}
}
