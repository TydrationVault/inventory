import {readGarden} from './grounds.js'
// Optional host adapter. The live shell must supply an authenticated transport.
import {createPark} from './park.js'
import {preloadTiles} from './craft.js'
import {walkway} from './walk.js'
import {install} from './game.js'
import {makeAudio} from './audio.js'
import {center,location,desk} from './holes.js'
export async function dock({scene,cam,renderer,me,m,player,signal,adapter,enter,relocate,canOpen,lite}){
 const html=document.createElement('div'),style=document.createElement('link')
 style.rel='stylesheet';style.href=new URL('./course.css',import.meta.url).href
 html.id='ss-stage';html.style.cssText='z-index:2147483634;color:#fff;font:15px/1.4 system-ui,sans-serif;--hud-scale:1'
 let round=null,base=null,disposed=false,prior=null,inGame=false,menu=false,dt0=0
 const clean=()=>{if(disposed)return;disposed=true;round?.dispose();base?.dispose();park?.dispose();style.remove();html.remove();if(inGame)restore()}
 function restore(){
  document.body.classList.remove('ss-playing');player.pivot.visible=true;player.spot.visible=true
  if(prior){cam.fov=prior.fov;cam.near=prior.near;cam.updateProjectionMatrix();prior=null}
  if(inGame)relocate({x:desk[0]+.66,y:0,z:desk[2],yaw:Math.PI/2})
  inGame=false;menu=false
 }
 function local(){return [center[1]-m.z,m.x-center[0]]}
 function distance(){return Math.hypot(m.x-center[0],m.z-center[1])}
 let park=null
 signal.addEventListener('abort',clean,{once:true})
 try{
  const [prebuilt]=await Promise.all([readGarden(signal),preloadTiles()])
  if(signal.aborted)return clean()
  park=createPark(scene,{prebuilt,world:true,progressive:true,lite})
  while(!park.holes[18]){
   await new Promise(resolve=>requestAnimationFrame(resolve));if(signal.aborted)return
   park.tick(performance.now()/1000)
  }
  base=await walkway({cam,renderer,park,scene,render(eyes,target,fov){
   if(!inGame)return
   const [x,z]=base.pos();m.x=center[0]+z;m.z=center[1]-x;player.position.set(m.x,m.y,m.z)
   player.pivot.visible=false;player.spot.visible=false
   cam.fov=fov;cam.near=.025;cam.position.set(...location(eyes));cam.lookAt(...location(target));cam.updateProjectionMatrix()
  }},()=>{},me.avatar)
  if(signal.aborted){base.dispose();return}
  document.head.append(style);document.body.append(html);base.release();base.figure.visible=false
  const sound=makeAudio()
  html.addEventListener('pointerdown',()=>sound.resume(),{once:true,signal})
  const staged={...base,near:()=>inGame||canOpen()&&Math.hypot(m.x-desk[0],m.z-desk[2])<1.49,
   pos:()=>inGame?base.pos():canOpen()?local():[100,100],
   arrive(k){
    document.body.classList.add('ss-playing');prior={near:cam.near,fov:cam.fov};inGame=true;relocate({x:desk[0],y:0,z:desk[2],yaw:Math.PI/2});base.arrive(k)
   },
   hold(k){if(k&&!menu&&document.pointerLockElement===renderer.domElement)document.exitPointerLock?.();base.hold(k);menu=k},
   idle(dt,p){if(inGame)base.idle(dt,p);else base.figure.visible=false},
   tick(t,id,phase){if(inGame)base.tick(t,id,phase);else {base.figure.visible=false;park.tick(t,distance())}}
  }
  round=install({host:html,stage:staged,transport:async q=>{const s=await adapter.request(q);if(!inGame&&s.match&&['join','poll'].includes(q.action)&&!await enter())throw Error('Finish your activity to resume golf');return s},automatic:false,sound,enter,restore})
  let timer
  const poll=async()=>{if(disposed)return
   const near=Math.hypot(m.x-desk[0],m.z-desk[2])<5
   if(near||round.data.match||round.data.invite||adapter.pending?.())await round.send(round.data.id?'poll':'join')
   if(!disposed)timer=setTimeout(poll,round.data.match?245:round.data.invite||near?650:1050)
  }
  signal.addEventListener('abort',()=>clearTimeout(timer),{once:true});poll()
  return {get grab(){return inGame||menu&&!round.data.invite},get playing(){return inGame},frame(){
   const now=performance.now();html.style.setProperty('--hud-scale',String(adapter.scale?.()||1))
   round.draw(Math.min(.15,(now-dt0)/1000));dt0=now
  },dispose:clean}
 }catch(error){clean();throw error}
}
