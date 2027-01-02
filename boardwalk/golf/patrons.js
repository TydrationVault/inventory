import {greens} from './holes.js'
import {sample} from './shot.js'
import {cap} from './greens.js'
import {address,swing,ballAt,golfball,newActor} from './golfer.js'

// Practice rounds are render-only. Their trajectories are captures from
// shoot(), including slip and spin. Never insert them in the player or
// collision registries, consume turns, send messages, or award points.
const looks=[
 {body:'male',hair:1,facial:'stubble'},
 {body:'female',hair:2,facial:null},
 {body:'male',hair:3,facial:null}
]
const ease=x=>{const q=cap(x);return q*q*(3-2*q)}
export function patrons({park,signal,m,others,lite},visits){
 const jobs=visits.map((v,i)=>{
  const h=greens[v.id-1],frames=[]
  for(let j=0;j<v.frames.length;j+=7)frames.push(v.frames.subarray(j,j+7))
  return {...v,h,frames,i,until:0}
 })
 let dead=false,loading=false,readyAfter=0
 const pause=()=>new Promise(resolve=>setTimeout(resolve,0))
 async function fit(job){
  loading=true
  let actor
  try{
   actor=await newActor({island70:looks[job.i],light70:lite},signal)
   await pause()
   if(dead||signal?.aborted){actor.dispose();return}
   const rig=address(park.root,actor)
   rig.base.visible=false
   await pause()
   if(dead||signal?.aborted){actor.dispose();return}
   const ball=golfball(park.root,['#ffe274','#f09043','#77dfcb'][job.i])
   ball.visible=false
   Object.assign(job,{rig,ball,first:true})
  }catch{
   actor?.dispose()
   job.until=performance.now()+12000
  }finally{loading=false;readyAfter=performance.now()+1300}
 }
 function advance(t,id){
  if(dead||!m)return
  let nearest=Infinity,guest
  const now=performance.now()
  for(const job of jobs){
   const {h,i,rig,ball}=job,[x,,z]=h.marker
   const distance=Math.hypot(m.x-x,m.z-z)
   const near=p=>p&&Math.abs(p.x-x)<2.5&&Math.abs(p.z-z)<2.5
   let clear=id!==h.id&&distance<39&&distance>2.75
   if(clear&&others)for(const rec of others.values())if(near(rec.position)){clear=false;break}
   if(!rig){
    if(clear&&distance<nearest&&now>=job.until){nearest=distance;guest=job}
    continue
   }
   rig.base.visible=clear
   if(!clear){ball.visible=false;continue}
   // Stagger the visitors. Pause at address, take the putter back, hold,
   // stroke, watch the run-out and re-tee after the previous ball drops.
   const sec=(t+i*5.68)%(job.time+7.32)-4.47
   const draw=ease((sec+1.4)/.91),rad=swing(sec,job.power*draw)
   rig.place(h,h.start,job.angle,rad)
   const head=rig.actor.bones.Head,watch=ease((sec-.12)/.98)*(1-ease((sec-job.time-.48)/.86))
   if(job.first||job.radian!==rad){
    job.first=false;job.radian=rad;job.head=head.quaternion.clone()
   }
   head.quaternion.copy(job.head);head.rotateY(.59*watch);head.rotateX(-.34*watch)
   ball.visible=sec<job.time
   if(ball.visible)ballAt(ball,h,sample(job.frames,Math.max(0,sec)),job.frames)
  }
  if(guest&&!loading&&now>=readyAfter&&!id)fit(guest)
 }
 return {advance,dispose(){dead=true;for(const job of jobs)job.rig?.actor.dispose()}}
}
