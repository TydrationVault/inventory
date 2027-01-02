import {framing} from './framing.js'
import {readGarden} from './grounds.js'
import {loadSurvey} from './terrain143.js'
import {createPark} from './park.js'
import {preloadTiles,V,T} from './craft.js'
import {walkway} from './walk.js'
import {install} from './game.js'
import {makeAudio} from './audio.js'
import {center,location,desk,greens} from './holes.js'

export async function dock({scene,cam,renderer,me,m,player,signal,adapter,enter,place,canOpen,deadzone,lite}){
 const html=document.createElement('div'),style=document.createElement('link')
 style.rel='stylesheet';style.href=new URL('./course144.css',import.meta.url).href
 html.id='ss-stage';html.style.cssText='z-index:2147483634;color:#fff;font:15px/1.4 system-ui,sans-serif;--hud-scale:1'
 let round,base,disposed=false,prior=null,inGame=false,menu=false,dt0=0,park,timer,dt=0,lastScale
 const fit=framing(cam,html)
 const local=()=>[center[1]-m.z,m.x-center[0]]
 const distance=()=>Math.hypot(m.x-center[0],m.z-center[1])
 const nearDesk=()=>Math.hypot(m.x-desk[0],m.z-desk[2])
 function normal(){
  if(!prior)return
  fit.reset();player.pivot.visible=true;cam.fov=prior.fov;cam.near=prior.near;cam.zoom=prior.zoom
  cam.updateProjectionMatrix();prior=null;html.classList.remove('ss-putting')
 }
 function restore(){
  normal();document.body.classList.remove('ss-playing');inGame=menu=false
 }
 function clean(){
  if(disposed)return
  disposed=true;clearTimeout(timer);restore();fit.dispose();round?.dispose();base?.dispose();park?.dispose();style.remove();html.remove()
 }
 signal.addEventListener('abort',clean,{once:true})
 try{
  const [prebuilt]=await Promise.all([readGarden(signal),preloadTiles(),loadSurvey(signal)])
  signal.throwIfAborted()
  if(!prebuilt)throw Error('Retrying course scenery')
  park=createPark(scene,{prebuilt,world:true,progressive:true,lite})
  // Bound each piece of scene assembly. Never recreate missing scenery synchronously.
  while(!park.holes[18]){
   const start=performance.now()
   do{park.tick(start/1000)}while(!park.holes[18]&&performance.now()-start<3)
   await new Promise(resolve=>setTimeout(resolve,0));signal.throwIfAborted()
  }
  const illuminate=scene[Symbol.for('boardwalk.harborLights')]
  const ember={value:1},[vx,vy,vz]=greens[12].world(3,.52,1.66)
  const seen=new Set
  park.root.traverse(o=>{
   const mat=o.material
   if(!mat?.isMeshStandardMaterial||seen.has(mat)||!illuminate)return
   seen.add(mat);illuminate(mat)
   const prev=mat.onBeforeCompile,program=mat.customProgramCacheKey()
   mat.customProgramCacheKey=()=>program+'-volcanic143'
   mat.onBeforeCompile=(s,renderer)=>{
    prev.call(mat,s,renderer)
    s.uniforms.ember143=ember
    s.fragmentShader='uniform float ember143;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 lavaVector=vec3(${vx.toFixed(4)},${vy.toFixed(4)},${vz.toFixed(4)})-harborPoint;
     float strength=pow(max(0.0,1.0-dot(lavaVector,lavaVector)/14.44),3.0);
     outgoingLight+=diffuseColor.rgb*vec3(1.0,.18,.032)*strength*ember143;
     #include <opaque_fragment>`)
   }
  })
  const eye=V(),aim=V(),screen=V()
  base=await walkway({cam,renderer,park,scene,signal,player,render(eyes,target,fov,ball,t,crown){
   if(!inGame)return
   if(!prior){
    prior={near:cam.near,fov:cam.fov,zoom:cam.zoom}
    html.classList.add('ss-putting')
   }
   player.pivot.visible=false;player.spot.visible=false
   cam.fov=fov;cam.near=.025;cam.zoom=1;eye.set(...location(eyes));aim.set(...location(target))
   cam.position.copy(eye);cam.lookAt(aim);cam.updateProjectionMatrix();fit.frame(location(ball),t,crown)
  }},()=>{},me.avatar)
  if(signal.aborted){base.dispose();return}
  document.head.append(style);document.body.append(html)
  const sound=makeAudio()
  const staged={...base,near:()=>!inGame&&canOpen()&&nearDesk()<=2.12,
   pos:local,
   arrive(){
    document.body.classList.add('ss-playing');inGame=true
    place(-61.98,32.211,-Math.PI/2);base.arrive()
   },
   resume(g){
    const [x,,z]=greens[g.round-1].marker
    place(x,z);base.resume()
   },
   ready(h){
    const [x,,z]=h.marker
    return place(x,z,Math.atan2(Math.sin(h.a),Math.cos(h.a)))
   },
   hold(k){
    if(k&&!menu&&document.pointerLockElement===renderer.domElement)document.exitPointerLock?.()
    menu=k
   },
   idle(delta,p){normal();if(inGame)base.idle(delta,p)},
   guide(h,age,node,ready){
    base.highlight(h?.id||0,age)
    if(!h)return
    cam.updateMatrixWorld(true);screen.set(...h.marker);screen.y+=1.18;screen.project(cam)
    const side=screen.z>1?-Math.sign(screen.x||1):screen.x
    const narrow=innerWidth<761||cam.aspect<1
    const extent=narrow?(ready?.08:.18):.66
    const x=Math.max(-extent,Math.min(extent,side))
    const y=screen.z>1?0:Math.max(-.18,Math.min(narrow?.17:.40,screen.y))
    node.style.left=50+x*50+'%';node.style.top=50-y*50+'%'
    node.dataset.side=screen.z>1||Math.abs(side)>.78?(side>0?'right':'left'):'ahead'
   },
   tick(t,id,phase){ember.value=.96+.15*Math.sin(t*4);base.tick(t,id,phase,inGame?0:distance(),dt)}
  }
  round=install({host:html,stage:staged,deadzone,
   available:()=>!disposed&&!adapter.protected?.(),transport:async q=>{
   const s=await adapter.request(q)
   if(!inGame&&s.match&&['join','poll'].includes(q.action)&&!await enter())throw Error('Finish your activity to resume golf')
   return s
  },automatic:false,sound,enter,restore})
  const poll=async()=>{
   if(disposed)return
   const near=nearDesk()<5
   if(near||round.data.match||round.data.invite||adapter.pending?.())await round.send(round.data.id?'poll':'join')
   if(!disposed)timer=setTimeout(poll,round.data.match?245:round.data.invite||near?450:850)
  }
  poll()
  return {get grab(){return menu&&!round.data.invite},get prompt(){return round.prompt},owns:round.owns,get playing(){return inGame},frame(){
   const now=performance.now(),scale=adapter.scale?.()||1
   if(scale!==lastScale){lastScale=scale;html.style.setProperty('--hud-scale',String(scale))}
   dt=Math.min(.15,(now-dt0)/1000);round.draw(dt);dt0=now
  },dispose:clean}
 }catch(error){clean();throw error}
}
