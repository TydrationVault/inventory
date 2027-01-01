import {T,group,V,PI} from './craft.js'
import {greens} from './holes.js'
import {view} from './round.js'
import {newActor,putter,handover} from './golfer.js'
import {route,tee,open} from './trail.js'
export async function walkway(d,onProgress,look={}){
 const {scene,cam,park,renderer}=d
 onProgress('Meeting the attendant…')
 const [clerk,walker,player]=await Promise.all([newActor({island70:{body:'female',hair:1}}),newActor(look),newActor(look)])
 const base=park.root,golfer=view(base,player)
 const clerkPos=clerk.group,figure=walker.group,club=putter(base)
 base.add(figure,clerkPos)
 clerkPos.position.set(.213,.108,14.87)
 const keys=new Set(),abort=new AbortController(),options={signal:abort.signal}
 const on=(e,f)=>window.addEventListener(e,f,options)
 on('keydown',e=>{if(!e.target?.closest?.('input,textarea,[contenteditable=true]'))keys.add(e.code)});on('keyup',e=>keys.delete(e.code));on('blur',()=>keys.clear())
 let goal=[],freeze=false,held=false,won=false,camPos,aim,zoom,mode,drag,move=[0,0],guide=null
 const pos=()=>[figure.position.x,figure.position.z]
 const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
 function set(x=0,z=19.5){figure.position.set(x,.097,z);figure.rotation.y=PI}
 set()
 function show(yes){figure.visible=!yes;golfer.show(yes);club.visible=!yes&&held}
 function deck(eye,to,fov=47){camPos=eye;aim=to;zoom=fov}
 const canvas=renderer.domElement
 canvas.addEventListener('pointerdown',e=>{
  if(freeze||!held)return;drag=[e.clientX,e.clientY,e.pointerId];canvas.setPointerCapture(e.pointerId)
 },options)
 canvas.addEventListener('pointermove',e=>{
  if(drag&&e.pointerId===drag[2])move=[(e.clientX-drag[0])/48,(e.clientY-drag[1])/48]
 },options)
 for(let k of ['lostpointercapture','pointercancel','pointerup'])canvas.addEventListener(k,e=>{drag=null;move=[0,0]},options)
 function idle(dt,pad){
  mode='walking';show(false)
  let [x,z]=pos(),dx=0,dz=0,speed=0
  if(!freeze){
   dx=Number(keys.has('KeyD'))-Number(keys.has('KeyA'))+move[0]+(pad?.axes[0]||0)
   dz=Number(keys.has('KeyS'))-Number(keys.has('KeyW'))+move[1]+(pad?.axes[1]||0)
   if(Math.hypot(dx,dz)<.14)dx=dz=0;else goal=[]
   const auto=goal.length>0
   if(auto){dx=goal[0][0]-x;dz=goal[0][1]-z}
   const len=Math.hypot(dx,dz),step=Math.min(dt*3.15,auto?len:Infinity)
   if(len>.002){
    const angle=Math.atan2(dx,dz);figure.rotation.y+=wrap(angle-figure.rotation.y)*Math.min(1,dt*12)
    let nx=x+step*dx/len,nz=z+step*dz/len
    if(auto||open(nx,z))x=nx
    if(auto||open(x,nz))z=nz
    speed=step/Math.max(dt,.001)
    if(auto&&step>=len-.002)goal.shift()
   }else if(auto)goal.shift()
  }
  if(won)figure.rotation.y=0
  figure.position.set(x,z>=18.8?.11:.085,z);walker.update(dt,speed*dt,speed,null);clerk.update(dt,0,0,null)
  if(held){
   const hand=walker.bones.RightHand
   if(hand){
    const spot=base.worldToLocal(hand.getWorldPosition(V()))
    club.position.copy(spot).add(V(0,-.79,.21))
    club.rotation.set(0,0,0)
   }
  }
  let behind=cam.aspect<.81?5.34:3.96
  let eye=[x,3.5,z+behind]
  if(Math.abs(x)<3.45&&z<=12.8&&z+behind>=11.73)eye=[x,6.4,z+1.6]
  deck(eye,[x,.84,z-.92],cam.aspect<.81?61:52)
 }
 
 const dots=new T.BufferGeometry(),arr=new Float32Array(45*3)
 dots.setAttribute('position',new T.BufferAttribute(arr,3))
 const spray=new T.Points(dots,new T.PointsMaterial({size:.028,color:0x9eeaff}));spray.frustumCulled=false;visible(false);base.add(spray)
 function visible(v){spray.visible=v}
 function stroke(h,from,a,power,shot,t,dt){
  mode='action';show(true);visible(false)
  const [eye,target,f]=golfer.frame(h,from,a,power,shot,t,dt)
  if(cam.aspect<.95&&t<.92){
   const k=1-Math.max(0,t/.92)
   eye[1]+=.18*k;target[1]+=.22*k
   const dx=eye[0]-target[0],dz=eye[2]-target[2]
   eye[0]+=dx*.21*k;eye[2]+=dz*.21*k
  }
  if(shot?.fail){
   const event=shot.events.find(e=>e.type===shot.fail)
   if(event&&t>=event.t&&t-event.t<.75&&['water','lava'].includes(event.type)){
    const u=t-event.t;visible(true);spray.material.color.set(event.type==='lava'?0xff9821:0xb9fcff)
    for(let j=0;j<45;j++){
     const speed=.45+.53*(j%8)/8
     arr.set(h.pos(event.x+Math.cos(j*2.4)*u*speed,event.z+Math.sin(j*2.4)*u*speed,Math.max(-.5,(2.1+Math.cos(j*3.3))*u-4.9*u*u)),j*3)
    }dots.attributes.position.needsUpdate=true
   }
  }
  deck(eye,target,Math.min(78,f+Math.max(0,1-cam.aspect)*37))
 }
 return {figure,clerkPos,pos,walk(v){goal=v?route(pos(),v):[]},moving:()=>goal.length>0,hold(b){freeze=b;if(b)move=[0,0]},idle,stroke,
  hand(u,dt){mode='hand';held=true;show(false);
  const t=Math.min(1,Math.max(0,(u-.58)/.42)),a=t*t*(3-2*t)
  figure.position.set(-.211+.211*a,.098,15.98+1.04*a)
  walker.update(dt,dt*2.15*(t>0&&t<1?1:0),t>0&&t<1?2.15:0,null);clerk.update(dt,0,0,null);handover(walker,clerk,club,u);deck([1.34,1.48,17.68],[0,1.32,15.83],cam.aspect<1?76:43)},
  arrive(){set(0,17.02);goal=[];won=false},
  release(){won=false;held=false;set(0,18.12);show(false);goal=[];walker.act(null,0)},
  resume(g){let p=route(pos(),tee(greens[g.round-1])).at(-1);if(p)set(...p);held=true},
  next(){goal=[];visible(false)},
  win(did){won=did;held=false;if(did)walker.act('cheer',0)},
  tick(t,id,phase){park.tick(t,0,id,phase);if(camPos)d.render(camPos,aim,zoom)},
  dispose(){abort.abort();for(const a of [player,walker,clerk])a.dispose?.()}
 }
}
