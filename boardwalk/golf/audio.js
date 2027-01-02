import {location,greens,kiosk} from './holes.js'
import {sample} from './shot.js'
import {pathLamps} from '../hub-layout.js'
// Short, deterministic impact responses. Web Audio and the review capture use the same samples.
const timbre={putt:[.23,1170,2750,4510],brick:[.19,1880,3950,5900],stone:[.17,1220,3510,3875],land:[.093,221,387,681],wood:[.13,480,1200,1820],metal:[.45,1330,3140,6690],rim:[.21,1191,2357,3929],cup:[.52,533,878,1834],loop:[.56,365,600,1144]}
export function sound(...args){
 const job=wave(...args)
 let part
 do part=job.next();while(!part.done)
 return part.value
}
function* wave(k,s=1,rate=44100,sec=0){
 let seed=1110881,rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/2147483648-1)
 let m=timbre[k],dur=sec||m?.[0]||(k==='water'||k==='lava'?.96:2),a=new Float32Array(Math.floor(dur*rate)),lo=0,mid=0
 for(let i=0;i<a.length;i++){
  if((i&2047)===2047)yield
  let n=rnd(),t=i/rate,u=t/dur,p=t*6.283185,env=Math.min(1,t*900,(dur-t)*100)
  lo+=.049*(n-lo);mid+=.31*(n-mid)
  if(m){
   const r=k==='cup'?(t<.091?t:t<.153?t-.091:t-.153):t
   let g=Math.exp(-7*r/dur)*(r===t?1:t<.153?.64:.35)
   a[i]=env*g*Math.min(1,.34+.088*s)*(.348*Math.sin(6.283*r*m[1])+.21*Math.sin(6.283*r*m[2])+.14*Math.sin(6.283*r*m[3])+.24*mid+.33*n*Math.exp(-r*182))
  }else if(k==='roll')a[i]=(.096*lo+.04*mid)*(.75+.23*Math.sin(p*26))*env
  else if(k==='surf'||k==='falls')a[i]=(.13*lo+.021*mid)*(k==='surf'?.83-.3*Math.cos(3*p/dur):1)*env
  else if(k==='stream')a[i]=env*(.086*lo+.041*mid)*(.88+.085*Math.sin(3*p)+.034*Math.sin(11*p))
  else if(k==='turn'||k==='rig'){
   const u=t/dur,stress=Math.sin(Math.PI*u)**8
   const creak=2*Math.PI*(113*t+15*Math.sin(2*Math.PI*u)+.2*Math.sin(27*p))
   a[i]=env*((.022*lo+.006*mid)*(k==='turn'?1:.42)+stress*(.049*lo+.016*mid+.012*Math.sin(creak)+.004*Math.sin(2*creak)))
  }
  else if(k==='lava'||k==='embers')a[i]=env*(.24*lo+.038*n+(rnd()>.996?n*.31:0))*(k==='lava'?1-u:.38)
  else if(k==='water')a[i]=env*(lo*.44+mid*.24+n*.09)*Math.min(1,t*45)*Math.exp(-3*u)
 }
 return a
}
// One mono emitter at each audible object. MaxDistance alone does not silence
// an inverse panner, so taper to zero before it and stop departing loops.
const reaches={turn:5.9,rig:4.6,falls:6.5,surf:4.1,stream:4.3,embers:4.4,torch:3.45}
const clamp=x=>Math.max(0,Math.min(1,x))
function range(d,r){
 const t=clamp((r-d)/(.45*r))
 return t*t*(3-2*t)
}
const place=(node,[x,y,z])=>{
 if(node.positionX){node.positionX.value=x;node.positionY.value=y;node.positionZ.value=z}
 else node.setPosition(x,y,z)
}
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
export function makeAudio(prefs={},signal,{park,cam,m}={}){
 const points=(park?.sources||[]).map(({x,y,z,hole,kind})=>({p:location([x,y,z]),hole,kind}))
 for(const [x,z] of pathLamps)points.push({p:[x,1.93,z],hole:0,kind:'torch'})
 const pool=new Map,effects=new Set,pending=new Map
 const counter=location([kiosk[0]+.213,1.58,kiosk[1]+.012])
 let ctx,master,bed,point,token,round,zero,next=0,roll,greeting,voice,dead=false,warm=0,deadline=0
 let ear=counter,active=0,ready=0
 const volume=()=>prefs?.muted||document.hidden?0:clamp((prefs?.master??80)/100)*clamp((prefs?.effects??70)/100)
 const smooth=(param,v)=>param.setTargetAtTime(v,ctx.currentTime,.017)
 // Split even the longest procedural recordings into small work slices.
 // Neither entering the course nor approaching a feature runs a full loop
 // synthesizer on the rendering thread.
 const queue=['putt','roll','cup','embers','stream','turn','falls','surf','rig','water','lava','loop','metal','land','wood','brick','stone','rim']
 function piece(k){
  if(!pending.has(k))pending.set(k,wave(k,3))
  const step=pending.get(k).next()
  if(!step.done)return
  const a=step.value,b=ctx.createBuffer(1,a.length,44100)
  b.copyToChannel(a,0);pool.set(k,b);pending.delete(k)
  queue.splice(queue.indexOf(k),1)
 }
 function render(){
  if(dead)return
  const end=performance.now()+1.4
  while(queue.length&&performance.now()<end)piece(queue[0])
  if(queue.length)warm=setTimeout(render,0)
 }
 function request(k){
  const i=queue.indexOf(k)
  if(i>0){queue.splice(i,1);queue.unshift(k)}
  return pool.get(k)
 }
 function preload(){
  if(voice||dead||!ctx)return
  voice=fetch(new URL('./welcome145.mp3',import.meta.url),{signal}).then(res=>{
   if(!res.ok)throw Error('Clerk audio unavailable')
   return res.arrayBuffer()
  }).then(bytes=>!dead&&ctx.decodeAudioData(bytes)).catch(()=>{voice=null})
 }
 function resume(){
  if(dead)return
  if(!ctx){
   const Audio=window.AudioContext||window.webkitAudioContext
   if(!Audio)return
   ctx=new Audio();master=ctx.createGain();master.gain.value=volume();master.connect(ctx.destination)
   warm=setTimeout(render,0)
  }
  preload()
  if(ctx.state==='suspended'||ctx.state==='interrupted')ctx.resume().catch(()=>{})
 }
 function source(data,p,r,loop=false,start=0){
  const pan=ctx.createPanner(),gain=ctx.createGain(),src=ctx.createBufferSource()
  pan.panningModel='HRTF';pan.distanceModel='inverse'
  pan.refDistance=loop?.96:1.32;pan.maxDistance=r;pan.rolloffFactor=1.17
  place(pan,p);gain.gain.value=0
  src.buffer=data;src.loop=loop
  src.connect(gain).connect(pan).connect(master)
  const channel={src,gain,pan,p,r}
  src.onended=()=>{
   src.disconnect();gain.disconnect();pan.disconnect();effects.delete(channel)
   if(channel===greeting)greeting=null
  }
  src.start(ctx.currentTime+start)
  return channel
 }
 function stop(c){
  if(c&&!c.stopping){
   c.stopping=true
   const t=ctx.currentTime,value=c.gain.gain.value
   c.gain.gain.cancelScheduledValues(t);c.gain.gain.setValueAtTime(value,t)
   c.gain.gain.linearRampToValueAtTime(0,t+.045)
   try{c.src.stop(t+.05)}catch{}
  }
  return null
 }
 function mute(){
  if(!ctx)return
  bed=stop(bed);point=null;roll=stop(roll);greeting=stop(greeting)
  for(const c of effects)stop(c)
  effects.clear()
 }
 function listen(inShot){
  const l=ctx.listener
  cam?.updateWorldMatrix?.(true,false)
  const e=cam?.matrixWorld?.elements
  // At walking distance the player's ears stay on their avatar when
  // the orbit camera pulls away. On the green they follow the shot camera.
  if(inShot&&e)ear=[e[12],e[13],e[14]]
  else if(m)ear=[m.x,(m.y||0)+1.57,m.z]
  else if(e)ear=[e[12],e[13],e[14]]
  place(l,ear)
  if(!e)return
  if(l.forwardX){
   l.forwardX.value=-e[8];l.forwardY.value=-e[9];l.forwardZ.value=-e[10]
   l.upX.value=e[4];l.upY.value=e[5];l.upZ.value=e[6]
  }else l.setOrientation(-e[8],-e[9],-e[10],e[4],e[5],e[6])
 }
 async function welcome(){
  if(!ctx||dead||!volume())return
  const stamp=++ready,t=performance.now()
  preload()
  const data=await voice
  if(!data||dead||stamp!==ready||!volume()||performance.now()-t>460)return
  listen(false)
  if(distance(counter,ear)>=4.8)return
  clearTimeout(deadline);deadline=setTimeout(mute,650)
  stop(greeting);greeting=source(data,counter,4.8)
  smooth(greeting.gain.gain,.91)
 }
 function ambient(inShot){
  let best,limit=1,amp=0
  for(const o of points){
   // Only the current hole may sound during play. Away from a match,
   // audition one nearby feature, including a single point on the creek.
   if(active&&o.hole&&o.hole!==active||inShot&&!o.hole)continue
   const max=reaches[o.kind]
   if(Math.abs(ear[0]-o.p[0])>=max||Math.abs(ear[2]-o.p[2])>=max)continue
   const d=distance(o.p,ear)
   if(d>=max)continue
   const score=d/max-(point===o?.045:0)-(active&&o.hole===active?.13:0)
   if(score<limit){best=o;limit=score;amp=range(d,max)}
  }
  if(point!==best||best&&!bed){
   if(!best||point?.kind!==best.kind||point?.hole!==best.hole)bed=stop(bed)
   point=best
   if(best){
    clearTimeout(deadline);deadline=setTimeout(mute,650)
    const {kind,p}=best
    if(!bed){
     const data=request(kind==='torch'?'embers':kind)
     if(!data)return
     bed=source(data,p,reaches[kind],true)
     if(kind==='turn')bed.src.playbackRate.value=best.hole===15?1.93:1.35
    }else place(bed.pan,p)
   }
  }
  if(bed)smooth(bed.gain.gain,amp*(greeting?.16:point.kind==='torch'?.57:1.38))
 }
 function play(shot,sec,id){
  if(dead||shot===token)return
  token=shot;round=id;next=0;zero=(performance.now()/1000)-sec
  roll=stop(roll)
  for(const c of effects)stop(c)
  effects.clear()
 }
 function impact(e,h,sec){
  const k=({loopExit:'metal',rollback:'metal',entry:'rim'})[e.type]||e.type
  if(!timbre[k]&&k!=='water'&&k!=='lava')return
  const p=h.world(e.x,e.z,e.y+.009),r=k==='cup'||k==='putt'?8:7
  if(distance(p,ear)>=r)return
  const data=request(k)
  if(!data)return
  const c=source(data,p,r,false,Math.max(0,e.t-sec))
  c.amp=(k==='cup'?1.65:k==='putt'?1.32:k==='land'?.78:1.08)*Math.min(1.19,.67+.12*(e.k||1))
  if(e.type==='entry')c.amp*=.36
  if(e.type==='rollback')c.src.playbackRate.value=.72
  effects.add(c)
 }
 function mix(v,h,sec,inShot=!!token){
  if(!ctx||dead)return
  clearTimeout(deadline)
  if(bed||token||greeting)deadline=setTimeout(mute,650)
  master.gain.value=volume()
  if(!master.gain.value){mute();return}
  active=h||0;listen(inShot)
  ambient(inShot)
  if(greeting){
   const f=range(distance(greeting.p,ear),greeting.r)
   if(!f)greeting=stop(greeting)
   else smooth(greeting.gain.gain,.91*f)
  }
  if(!Number.isFinite(sec))sec=performance.now()/1000-zero
  const lane=greens[(round||active)-1],live=token&&lane&&active===lane.id
  if(live){
   const events=token.events
   while(next<events.length&&events[next].t<=sec+.028){
    const e=events[next++]
    if(e.t>=sec-.095)impact(e,lane,sec)
   }
  }
  for(const c of effects){
   const f=live&&range(distance(ear,c.p),c.r)
   if(!f)stop(c)
   else if(!c.stopping)smooth(c.gain.gain,c.amp*f)
  }
  if(live&&v>.018&&sec>=0&&sec<token.duration){
   const [,x,y,z]=sample(token.frames,sec),p=lane.world(x,z,y+.009),max=6.8
   const a=range(distance(ear,p),max)
   if(a){
    const data=request('roll')
    if(!data)return
    if(!roll)roll=source(data,p,max,true);else place(roll.pan,p)
    const material=lane.materialAt(x,z),pressure={turf:1,rough:1.2,wood:1.38,stone:1.52,sand:.57}[material]||1
    smooth(roll.gain.gain,a*pressure*Math.min(1.38,v*.35))
    smooth(roll.src.playbackRate,.56+Math.min(1.5,v*.22))
    return
   }
  }
  roll=stop(roll)
 }
 function dispose(){
  if(dead)return
  dead=true;clearTimeout(warm);clearTimeout(deadline);mute();pending.clear();pool.clear();ctx?.close().catch(()=>{})
  document.removeEventListener('visibilitychange',obscured)
  signal?.removeEventListener('abort',dispose)
 }
 signal?.addEventListener('abort',dispose,{once:true})
 function obscured(){if(document.hidden){mute();if(master)master.gain.value=0}}
 document.addEventListener('visibilitychange',obscured,{signal})
 return {resume,play,mix,welcome,dispose}
}
