import {framing} from './framing.js'
import {readGarden} from './grounds.js'
import {loadSurvey,clear143} from './terrain143.js'
import {createPark} from './park.js'
import {preloadTiles,V,T} from './craft.js'
import {walkway} from './walk.js'
import {install,initialAim} from './game.js'
import {makeAudio} from './audio.js'
import {center,location,desk,greens,kiosk} from './holes.js'

export async function dock({scene,cam,renderer,me,m,player,signal,adapter,enter,place,canOpen,deadzone,lite,prefs,others,afterGolfCamera,watching,remoteGolf}){
 const html=document.createElement('div'),style=document.createElement('link')
 style.rel='stylesheet';style.href=new URL('./course153.css',import.meta.url).href
 html.id='ss-stage';html.style.cssText='z-index:2147483634;color:#fff;font:15px/1.4 system-ui,sans-serif;--hud-scale:1'
 let turnPeer,ownShot=true,hiddenPeer,round,base,disposed=false,prior=null,inGame=false,menu=false,dt0=0,park,timer,dt=0,lastScale
 const fit=framing(cam,html)
 const local=()=>[center[1]-m.z,m.x-center[0]]
 const distance=()=>Math.hypot(m.x-center[0],m.z-center[1])
 const nearDesk=()=>Math.hypot(m.x-desk[0],m.z-desk[2])
 function restorePeer(){
  if(!hiddenPeer)return
  hiddenPeer.pivot.visible=true;hiddenPeer=null
 }
 function normal(){
  restorePeer()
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
  const styled=new Promise((resolve,reject)=>{
   style.onload=resolve
   style.onerror=()=>reject(Error('Retrying golf controls'))
   document.head.append(style)
  })
  const [prebuilt]=await Promise.all([readGarden(signal),preloadTiles(),loadSurvey(signal),styled])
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
  const ember={value:1},[vx,vy,vz]=greens[12].world(5.38,.52,1.66)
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
  const eye=V(),aim=V(),screen=V(),head=V()
  let meter,mx,my
  base=await walkway({cam,renderer,park,scene,signal,player,prefs,others,m,lite,render(eyes,target,fov,ball,t,crown,manual){
   if(!inGame||watching?.()){normal();return}
   if(!prior){
    prior={near:cam.near,fov:cam.fov,zoom:cam.zoom}
    html.classList.add('ss-putting')
   }
   restorePeer()
   // Only replace the active rig, never the rest of the group or passers-by.
   player.pivot.visible=!ownShot
   if(ownShot)player.spot.visible=false
   cam.fov=fov;cam.near=.025;cam.zoom=1;eye.set(...location(eyes));aim.set(...location(target))
   cam.position.copy(eye);cam.lookAt(aim);cam.updateProjectionMatrix();fit.frame(location(ball),t,ownShot||turnPeer?.posed?crown:null,manual)
   cam.updateMatrixWorld(true)
   // Anchor next to the ball in screen space, outside the aim stripe.
   // Keep these properties off the host so they never invalidate HUD layout.
   if(ownShot&&t<0){
    meter??=html.querySelector('.ss-meter')
    screen.set(...location(ball)).project(cam)
    const x=Math.round((1+screen.x)*innerWidth/2),y=Math.round((1-screen.y)*innerHeight/2)
    if(mx!==x){meter.style.setProperty('--ball-x',x+'px');mx=x}
    if(my!==y){meter.style.setProperty('--ball-y',y+'px');my=y}
   }
   afterGolfCamera?.()
   if(turnPeer?.posed){
    hiddenPeer=turnPeer.rec
    hiddenPeer.pivot.visible=false
    if(hiddenPeer.tag)hiddenPeer.tag.style.display='none'
   }
  }},()=>{},player.serial?JSON.parse(player.serial):{...me.avatar,light70:lite})
  if(signal.aborted){base.dispose();return}
  document.body.append(html)
  const sound=makeAudio(prefs,signal,{park,cam,player,m})
  const staged={...base,near:()=>!inGame&&canOpen()&&nearDesk()<=2.12,
   pos:local,
   arrive(g){
    document.body.classList.add('ss-playing');inGame=true
    if(g.status==='inviting'||g.status==='walking'&&g.round===1){
     const [x,,z]=location([kiosk[0]-1.02,0,kiosk[1]-.211])
     place(x,z,0)
    }
    base.arrive()
   },
   resume(g){
    const [x,,z]=greens[g.round-1].marker
    place(x,z);base.resume()
   },
   ready(h,g,id){
    const [x,,z]=h.marker,heading=h.a+initialAim(h)
    if(!g.solo){
     // Leave the centre line clear of the waiting party. Each slot is
     // near enough to keep the tee's authoritative proximity check intact.
     const slot=Math.max(0,g.original.indexOf(id)),side=slot%2?1:-1
     const depth=1.08+.79*Math.floor(slot/2)
     for(const [d,v] of [[depth,side*1.38],[depth,side*1.02],[1.34,side*.94]]){
      const [u,y,w]=h.world(-d,h.start[1]+v)
      if(clear143(u,w,y,1.9)&&place(u,w,heading))return true
     }
    }
    return place(x,z,heading)
   },
   stroke(h,from,a,power,shot,t,dt,turn,pitch,own){
    ownShot=own
    const rec=!own&&remoteGolf?.(turn)
    turnPeer=rec?{rec,posed:false}:null
    base.stroke(h,from,a,power,shot,t,dt,turn,pitch,own,turnPeer)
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
    let y=screen.z>1?0:Math.max(-.18,Math.min(narrow?.17:.40,screen.y))
    if(ready&&screen.z<=1){
     // On a straight approach the player can stand directly in front of
     // the marker. Lift its button just above the head and clear of the lower panel.
     head.set(m.x,m.y+(player.model?.height||1.8),m.z).project(cam)
     const unit=Math.min(66,Math.max(44,47*(lastScale||1)))
     if(head.z<=1&&Math.abs(head.x-x)*innerWidth<4*unit)
      y=Math.max(y,head.y+(unit+30)/innerHeight)
    }
    node.style.left='clamp(calc(var(--side) + 12%),'+(50+x*50)+'%,calc(88% - var(--side)))'
    node.style.top='clamp(calc(var(--gutter,0px) + .66 * var(--unit)),'+(50-y*50)+'%,calc(100% - var(--bar-top) - 1.1 * var(--unit)))'
    node.dataset.side=screen.z>1||Math.abs(side)>.78?(side>0?'right':'left'):'ahead'
   },
   tick(t,id,phase){ember.value=.96+.15*Math.sin(t*4);base.tick(t,id,phase,inGame?0:distance(),dt)}
  }
  round=install({host:html,stage:staged,deadzone,prefs,canvas:renderer.domElement,
   available:()=>!disposed&&!adapter.protected?.()&&!watching?.(),transport:async q=>{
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
  return {get grab(){return menu&&!round.data.invite&&!watching?.()},get prompt(){return round.prompt},owns:round.owns,get playing(){return inGame},frame(){
   const now=performance.now(),scale=adapter.scale?.()||1
   // A pending invitation remains reachable during another activity. Only
   // enter() can move the player into golf, once it is safe to do so.
   html.hidden=!round.data.invite&&!!(adapter.protected?.()||watching?.())
   if(scale!==lastScale){lastScale=scale;html.style.setProperty('--hud-scale',String(scale))}
   dt=Math.min(.15,(now-dt0)/1000);round.draw(dt);dt0=now
  },dispose:clean}
 }catch(error){clean();throw error}
}
