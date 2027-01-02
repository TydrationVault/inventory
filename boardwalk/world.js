import {summitPlot,summitFront,summitBase} from './summit146.js'
import {phoneHud134} from './phone-hud134.js';
import {guardRide737} from './activity-recovery737.js';
import {colorSource} from './dropper.js';
import {loadAppearance} from './avatars/load702.js';
import {flyover46,speak46} from './flyover46.js';
import {tech42 as buildTech42} from './tech42.js';
import {techFloor42} from './tech-layout42.js';
import {onSea} from './seas.js';
import {sovereign29} from './sovereign29.js';
import {whatsNew20} from './whats-new20.js';
import {shops17,worn124,readGear124} from './shops17.js';
import {entry as products124} from './store-layout6817.js';
import {tidalRush} from './tidal-runtime.js';
import {signBounds32} from './signs32.js';
import {buildSky683,introSky95} from './sky683.js';
import {quadSeats6812} from './quad-seat6812.js';
import {mobility682 as buildMobility682} from './mobility682.js';
import {tandemSeats} from './tandem-kayak.js';
import {launcher674} from './launch674.js';
import { atvPad,atvCommand,atvPrompt,atvKey } from './atv-input655.js';
export { bindAtv655,atvHint655 } from './atv-input655.js';
import {stroke65,waterHeight,roomTime518} from './waves518.js';
import {pierY,rampHeight} from './promenade-layout.js';
import {belowPier30,trimSovereign130} from './sovereign-motion29.js';
import {shoreDepth,shoreSpeed,swimDepth} from './shore-depth20.js';
import {camera123,holdVisitors124,visitorWork124,nearby138} from './visitor-model123.js';
import * as harborUI18 from './harbor-ui18.js';
import {shoreMotion} from './shore-motion14.js';
import {quiet,warmHost,streamFrame124} from './avatars/warm.js';
import {readyWorld134,sooner136} from './ready134.js';
import {stands as promenadeCounters} from './amenity-layout.js';
import {signRenderer} from './sign-resolution.js';
import {bridgeUV,coastRise689} from './terrain518.js';
import {work} from './mission-work.js';
import {coconutClimb} from './coconut64.js';
import {amenities} from './promenade-use.js';
import {sightRange} from './horizon16.js';
import {mobile,pixelRatio} from './coast-performance.js';
import {watchPlayers} from './spectator518.js';
import {shoreTools} from './shoretools173.js?v=173';
import {charterDeck} from './fishing-route5166.js?v=18cdd21ccb';
import {loadInteriors} from './interiors5164.js?v=0728212e06';
import {parcels} from './parcels5164.js?v=2612271115';
import {arenaFacade,speakerBadge} from './arena516.js?v=2612271115';
import {tickets as spinDial6810} from './jackpot6810.js';
export {wheelFace516} from './wheel516.js?v=2612271115';
import {mountWheel516} from './wheel516.js?v=2612271115';
import {mountItemWheel517} from './itemwheel517.js?v=517wheel1';
export {openItemWheel517} from './itemwheel517.js?v=517wheel1';
import {vaultStage} from './vault-stage.js?v=2612271115';
import {race518} from './race518.js';
import {centerZ,radius as hubRadius} from './dock.js?v=7f56554600';
import {openSeaLimit} from './ocean-layout.js';
import {surfRoute,seaFloor,waterPose} from './surf-route.js?v=2612271115';
import {enterCourt} from './court.js?v=c4d75a3f08';
import {stageWalk,wheelMark,leapClock} from './stage-walk.js';
import {newYearGate} from './newyear27-gate.js'; // newyear27
export {previewDog} from './pet-preview.js?v=18cdd21ccb';
export {dogPortrait} from './player-asset.js?v=0728212e06';
export {reelChallenge,fishingTap} from './reeling.js?v=18cdd21ccb';
import {sandBeach} from './sand-beach.js?v=2612271115';
import {tourPanel} from './tour.js?v=a2b5714a53';
export {shoreAction} from './beach.js?v=7f56554600';
export const loadSand=()=>import('./contest.js?v=0728212e06');
export {activity} from './activity.js?v=2612271115';
import {kiosks,nearestGame,wheelStand,itemWheelStand} from './layout.js?v=0728212e06';
export {loadGame} from './fair.js?v=2612271115';
import {onLadder23} from './seas.js?v=2612271115';
import {fairground} from './fair.js?v=2612271115';
import {separate,fishingAccess,castYaw} from './spacing.js?v=18cdd21ccb';
// TYdration Vault • Boardwalk 5.12. Only public appearance and motion belong here.
import {pier,rod,spots,shop,fishingTour} from './tackle.js?v=2612271115';
import {emotes,fishing,has,transition,speak,paintSpeech,clearSpeech,layoutSpeech} from './social.js?v=95408f1d';
import {peerWalk} from './peer-walk.js';
import {icon} from './catch-art.js?v=2612271115';
export {spots,shop,icon,emotes,fishing};
import * as T from './three.js?v=18a1fb25';
import {playful25,bindPunch658,punchKey658,punchPad658} from './playful25.js';
import {flightSeconds} from './visitor-launch667.js';
import {life} from './life.js?v=2612271115';
import {aboveStreet21} from './street-surf21.js';
import {flyGround} from './fly-ground.js';
import {streetTraffic} from './traffic5165.js?v=2612271115';
import boxes516 from './solids.js?v=0728212e06';
import * as street from './land.js?v=2612271115';
import {valid,slots,clamp,surface} from './land.js?v=2612271115';
import {neighborhood,tourHeight} from './neighborhood.js?v=2612271115';
import {clearWardrobe} from './wardrobe.js?v=c4d75a3f08';
import {person,dispose} from './avatars/scene703.js';
import {coast,yieldBuild39} from './scene.js?v=2612271115';
import {controls,anchorTouchActions} from './controls.js?v=2612271115';
import {soundscape} from './audio.js?v=c4d75a3f08';
export {slots,nearestGame};
import {walk121 as WALK_SPEED} from './sovereign-motion29.js';
const WATER_WALK_SPEED=2.65,JOG_SPEED=5.3125,CROUCH_SPEED=1.25;
// Anticipate the lamp and kiosks with a rounded clearance envelope.
// The normal camera sweep still stops the lens at a real collision.
const streetProps=boxes516.filter(street.followSolid131).filter(([l,r,t,b,y,h])=>l<44&&r> -60&&t< -1&&b> -45&&h>1.1);
function plazaReach(a,end,length){
 let reach=length-.05;
 const dx=(end.x-a.x)/length,dy=(end.y-a.y)/length,dz=(end.z-a.z)/length;
 for(const [l,r,t,b,lo,hi] of streetProps){
  const u=a.x-clamp(a.x,l,r),v=a.z-clamp(a.z,t,b);
  const weight=clamp(-(u*dx+v*dz)/.8,0,1);
  if(!weight||u*u+v*v>(reach+2.5)**2)continue;
  for(let d=.25;d<reach;d+=.25){
   const x=a.x+d*dx,y=a.y+d*dy,z=a.z+d*dz;
   const offset=Math.max(l-x,0,x-r)**2+Math.max(t-z,0,z-b)**2+Math.max(lo-y,0,y-hi)**2;
   reach=Math.min(reach,approach(length-.05,d+1.65*offset-.18,weight))
  }
 }
 return Math.max(.06,reach)
}
// The benches share an atlas with entire buildings. Limit the cutaway
// to those specific instanced meshes. Dither only foreground fragments
// on the follow sightline, so the rest of the row stays opaque. No second
// render pass, depth sorting, scene traversal per frame or geometry edits.
function benchFade131(scene,signal,focus){
 let material;
 for(const name of ['Ocean benches','Ocean-facing slatted seat','Arcade benches']){
  const mesh=scene.getObjectByName(name);
  if(!mesh?.isInstancedMesh||!mesh.material?.isMeshStandardMaterial)continue;
  if(!material){
   material=mesh.material.clone();
   material.onBeforeCompile=shader=>{
    shader.uniforms.benchDepth131=focus;
    shader.fragmentShader='uniform float benchDepth131;\n'+shader.fragmentShader.replace(
     '#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
      if (vViewPosition.z < benchDepth131) {
       float fade131=(1.0-smoothstep(.095,.32,length(vViewPosition.xy))) *
        smoothstep(0.0,.22,benchDepth131-vViewPosition.z);
       float grain131=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
       if(grain131<.89*fade131) discard;
      }`);
   };
   material.customProgramCacheKey=()=>'bench-sightline-131';
   signal.addEventListener('abort',()=>material.dispose(),{once:true})
  }
  mesh.material=material
 }
}
const validJump=n=>Number.isInteger(n)&&n>=0&&n<10000;
// Apex is proportional to launch speed squared. Lower the ordinary
// rise by 15% while preserving the boost ratio and shuttle clearance.
const GRAVITY=13.4,TAKEOFF=7.35*Math.sqrt(.85);
const GLIDE=1.524,GLIDE_TIME=2*TAKEOFF/GRAVITY;
const cloth152=name=>['Mastery Cape','Manta Cape','Phoenix Cape','Eclipse Cape','Tidefinder Cape','Tidal Sovereign Cape','Gold Prize Cape','Fishing Mastery Cape','Ring Toss Mastery Cape','Hoop Shot Mastery Cape','Can Knockdown Mastery Cape'].includes(name)?name:false;
function hasCape(wear){return !!cloth152(wear?.back)||wear?.back==='Cape of Stars'}
function jumpState(y){return {y,v:0,lift:0,age:0,flying:false,land:0}}
// A single differentiable response in metres per second. Keep exact
// quarter, half and three-quarter travel speeds and match the two outer
// slopes through the walk/run blend. No change of curve at takeoff.
function footSpeed721(p){
 const walk=2*WALK_SPEED,run=2*(JOG_SPEED-WALK_SPEED);
 if(p<=.25)return walk*p;
 if(p>=.75)return WALK_SPEED+run*(p-.5);
 const middle=2*walk*run/(walk+run);
 if(p<=.5){
  const t=4*p-1;
  return walk*p+.25*(middle-walk)*t*t*(t-1)
 }
 const t=4*p-2;
 return WALK_SPEED+run*(p-.5)+.25*(middle-run)*t*(1-t)*(1-t)
}
const prepTime715=speed=>speed>2.92?.10:speed>.14?.125:.16;
function beginJump(air,up=false,actor){
 if(air.flying)return false;
 // Compress on the ground before pushing off. Leave Classic, rides,
 // ledge falls and water physics on their existing paths.
 // Select the original jump clip from the same speed as the ground gait.
 const speed=actor?.speed??0;
 air.ready704=air.prep704=actor?.model?.group?.userData?.avatar70?
  prepTime715(speed):0;
 air.v=TAKEOFF*(up?Math.sqrt(1.25):1);air.flying=true;air.age=air.land=0;return true
}
function integrateJump(air,dt,floor,ceiling){
 air.land=Math.max(0,air.land-dt);
 if(!air.flying){air.y=floor;air.lift=0;return false}
 if(air.prep704>0){
  const used=Math.min(dt,air.prep704);
  air.prep704-=used;dt-=used;air.y=floor;air.lift=0;
  if(!dt)return false
 }
 air.age+=dt;
 air.y+=air.v*dt-.5*GRAVITY*dt*dt;air.v-=GRAVITY*dt;
 if(air.y>ceiling){air.y=ceiling;air.v=Math.min(0,air.v)}
 air.lift=Math.max(0,air.y-floor);
 // At high frame rates the cap can enter the foot tolerance on ascent.
 // Only settle onto it once the jump is coming back down.
 if(air.lift>0||dt===0||air.v>0&&floor-air.y<.09)return false;
 air.y=floor;air.v=0;air.flying=false;air.land=.055;return true
}
export const defaults=Object.freeze({mouse:50,stick:50,touch:50,invertY:false,deadzone:16,master:100,music:10,ocean:20,effects:65,footsteps:50,muted:false,light:false,showFps:false,limit240:true,saberHits722:true});
const approach=(a,b,k)=>a+(b-a)*k;
const delta=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
// The orbit belongs to this camera, never the networked rider or throttle.
// Remember the angle around the board so a rear view stays rear-facing
// through turns, paddle strokes, takeoff and peeling out of a wave.
export function rideYaw651(view,yaw,heading,dx,dy,patrol,time,dt){
 yaw+=dx;
 if(!patrol.riding)return yaw;
 const step=patrol.state?.boardStep;
 if(patrol.vehicle==='surfboard'){
  if(step==='carry'||step==='land'){view.orbit=0;return yaw}
  if(dx){view.orbit=delta(heading,yaw);return yaw}
  if(step)return yaw;
  heading+=view.orbit
 }else{
  // Keep the existing timed chase camera for the other rentals.
  if(dx||dy)view.until=time+1.02;
  if(time<=view.until||step)return yaw
 }
 return yaw+delta(yaw,heading)*(1-Math.exp(-dt*6.8))
}
// Only the waterfront loungers overlooking the break. Keep indoor beds,
// promenade seats and chairs elsewhere on the beach manually framed.
const surfSeat651=(p,seat)=>seat?.recline&&!seat.flat&&p.x>-30&&p.x< -8&&p.z>53&&p.z<62;
// Keep the viewing camera in front of the hut and the parasol posts.
export const seatRadius651=(p,seat,base)=>surfSeat651(p,seat)?approach(base,2.15,seat.amount):base;
export function recline651(view,p,seat,yaw,pitch,dt,looking){
 if(looking)view.manual=true;
 if(view.manual||!surfSeat651(p,seat)||seat.amount===0||view.elapsed>=.73)return;
 if(!view.elapsed){view.startYaw=yaw;view.startPitch=pitch}
 const u=Math.min(1,(view.elapsed+=dt)/.73),k=u*u*(3-2*u);
 // Look across the break from the chairs nearest the pier. Orient
 // from the headrest, independent of which side the player sat from.
 const sn=Math.sin(seat.angle),cs=Math.cos(seat.angle);
 const x=p.x+seat.dx*cs+seat.dz*sn,z=p.z+seat.dz*cs-seat.dx*sn;
 const focus=x> -21?Math.atan2(-23.6-x,z-76):Math.PI-seat.angle;
 view.yaw=view.startYaw+delta(view.startYaw,focus)*k;
 view.pitch=approach(view.startPitch,.055,k);
 return view
}
const idOf=p=>String(p?.id??'');
const angle=v=>Number.isFinite(v)?v:Math.PI;
export function prizeWheelArrival(slot=0){
 const order=Math.abs(Math.trunc(slot)||0)%13;
 const offset=order>=10?-(order-10)*.59:[0,-.59,.59,-1.18,1.18][order%5];
 const [x,z]=wheelStand.at(offset,1.15+.51*Math.floor(order/5));
 return {x,z,yaw:Math.atan2(wheelStand.x-x,z-wheelStand.z)};
}
function prepare(p){
 p=street.recoverShore150(p);
 const slot=Number.isInteger(p.slot)&&slots[p.slot]?p.slot:0;
 const floor=street.support(p.x,p.z,p.y);
 const [x,z]=floor?[p.x,p.z]:slots[slot];
 return {x,z,y:floor?.[0],yaw:angle(p.yaw),moving:!!p.moving}
}
function shadow(){
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'varying vec2 st; void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 st;void main(){float a=1.-smoothstep(.03,.49,length(st-.5));gl_FragColor=vec4(.075,.052,.055,.55*a);}'});
 const m=new T.Mesh(new T.PlaneGeometry(1.05,.65),mat);m.rotation.x=-Math.PI/2;
 m.position.set(0,.019,0);return m
}
// Small touch previews share the active WebGL context and model cache.
// Draw into a bounded corner immediately before the world clears it. Only
// the 2D copy survives the frame, so no extra context or full-size buffer.
function fittingFrames517(renderer,signal){
 let pending,loading=Promise.resolve();
 const source=renderer.domElement,copy={copy:rect=>rect.clone()};
 let itemJob=null,prepared=null;
 // Keep at most one detached, unchanged menu outfit. Never borrow the
 // in-world actor or hold a preview beyond this renderer's lifetime.
 function discardPrepared(){
  const entry=prepared;
  if(!entry)return;
  prepared=null;entry.discarded=true;clearTimeout(entry.expiry);
  entry.task.then(actor=>{if(actor)dispose(actor.group)})
 }
 signal.addEventListener('abort',discardPrepared,{once:true});
 function prepare(avatar){
  if(signal.aborted)return;
  const key=JSON.stringify(avatar);
  if(prepared?.key===key)return;
  discardPrepared();
  const entry=prepared={key,expiry:setTimeout(discardPrepared,10000)};
  entry.task=loading.then(()=>!signal.aborted&&!entry.discarded&&person(avatar,signal,()=>!entry.discarded&&(!entry.valid||entry.valid()))).catch(()=>null);
  loading=entry.task.then(()=>{})
 }
 function flush(){
  const job=pending||itemJob;
  if(pending)pending=null;else itemJob=null;
  if(!job||signal.aborted||!job.art&&!job.canvas.isConnected)return;
  const {scene,camera,canvas,done}=job;
  let ok=false;
  try{
   const ctx=canvas.getContext('2d');
   if(!ctx||renderer.getContext().isContextLost())throw Error('Preview unavailable');
   const w=job.art?canvas.width:canvas.clientWidth,h=job.art?canvas.height:canvas.clientHeight;
   if(!w||!h)return;
   const density=job.art?Math.min(1,source.width/w,source.height/h):Math.min(1.5,pixelRatio(),source.width/w,source.height/h,Math.sqrt((job.canvas.dataset.closetDesktop?620000:210000)/(w*h)));
   const x=Math.max(1,Math.floor(w*density)),y=Math.max(1,Math.floor(h*density));
   if(canvas.width!==x)canvas.width=x;
   if(canvas.height!==y)canvas.height=y;
   const ratio=renderer.getPixelRatio(),viewport=renderer.getViewport(copy);
   const rect=renderer.getScissor(copy),scissor=renderer.getScissorTest();
   try{
    renderer.setViewport(0,0,x/ratio,y/ratio);
    renderer.setScissor(0,0,x/ratio,y/ratio);renderer.setScissorTest(true);
    renderer.render(scene,camera);
    ctx.drawImage(source,0,source.height-y,x,y,0,0,x,y);ok=true
   }finally{
    renderer.setScissorTest(scissor);renderer.setScissor(rect);renderer.setViewport(viewport)
   }
  }catch{ /* A failed preview must never reach the world error handler. */ }
  done(ok)
 }
 return {
  flush,dispose,prepare,discardPrepared,queued:()=>!!(pending||itemJob),
  // Use the world's signal for shared file reads. Closing a fitting room
  // must not abort the same model being loaded by another player.
  person(avatar,valid,closet=false){
   if(closet&&prepared&&valid()){
    const entry=prepared;
    if(entry.key===JSON.stringify(avatar)){
     prepared=null;entry.valid=valid;clearTimeout(entry.expiry);
     return entry.task.then(actor=>actor||(!signal.aborted&&valid()?person(avatar,signal,valid):null))
    }
    discardPrepared()
   }
   const task=loading.then(()=>!signal.aborted&&valid()?person(avatar,signal,valid):null);
   loading=task.then(()=>{},()=>{});return task
  },
  queue(canvas,scene,camera,done){pending={canvas,scene,camera,done}},
  art(canvas,scene,camera,done){
   if(itemJob){done(false);return}
   itemJob={canvas,scene,camera,done,art:true}
  },
  cancel(canvas){if(pending?.canvas===canvas)pending=null;if(itemJob?.canvas===canvas)itemJob=null}
 }
}

// Retain the fitted wardrobe dyes and embroidery when a prize has only a
// small catalogue icon. Capture one isolated garment on the existing GPU.
function wardrobePrize658(fitting,signal){
 const cache=new Map();
 const focus={bottom:[.61,1.40],top:[1.21,1.15],shoes:[.12,.65],hat:[1.69,.72],glasses:[1.61,.62],
  neck:[1.36,.78],earrings:[1.55,.64],head:[1.68,.73],back:[1.08,1.61],watch:[.87,1.61]};
 const background=new T.Color(0x00f408);
 return (item,slot)=>{
  if(!focus[slot]||signal.aborted)return null;
  if(cache.has(item))return cache.get(item);
  const result=(async()=>{
   const model=await fitting.person({body:'masc',wear:{[slot]:item}},()=>!signal.aborted);
   if(!model)return null;
   try{
    const piece=model.dayRig().pieces.find(p=>p.x.slot===slot&&(p.x.design516||p.x.pierId||p.x.k.startsWith('premium/')));
    if(!piece)return null;
    const photo=new T.Scene(),camera=new T.PerspectiveCamera(30,1,.01,13);
    photo.background=background;
    photo.add(new T.HemisphereLight(0xfff9ec,0xabbde4,2.2));
    for(const [color,power,x,y,z] of [[0xfff2db,3,1,4,3],[0xaac9ff,2.1,-1,3,-2]]){
     const lamp=new T.DirectionalLight(color,power);lamp.position.set(x,y,z);photo.add(lamp)
    }
    photo.add(model.group);
    for(const mesh of model.group.children)mesh.visible=mesh===piece.mesh;
    const [height,size]=focus[slot],behind=slot==='back'?-1:1;
    camera.position.set((slot==='watch'?-.28:0)+.31*size,height+size*.12,behind*2.37*size);
    camera.lookAt(slot==='watch'?-.3:0,height,0);
    const canvas=document.createElement('canvas');canvas.width=canvas.height=1024;
    if(!await new Promise(resolve=>{
     const timer=setTimeout(()=>{fitting.cancel(canvas);resolve(false)},1800);
     fitting.art(canvas,photo,camera,ok=>{clearTimeout(timer);resolve(ok)})
    })||signal.aborted)return null;
    const ctx=canvas.getContext('2d'),frame=ctx.getImageData(0,0,canvas.width,canvas.height);
    const pixels=frame.data;
    const [r,g,b]=pixels;
    for(let i=0;i<pixels.length;i+=4){
     const d=Math.abs(pixels[i]-r)+Math.abs(pixels[i+1]-g)+Math.abs(pixels[i+2]-b);
     if(d<85)pixels[i+3]=Math.round(255*Math.min(1,Math.max(0,(d-6)/70)))
    }
    ctx.putImageData(frame,0,0);
    return canvas.toDataURL('image/png')
   }finally{dispose(model.group)}
  })().catch(()=>null);
  if(cache.size>=4)cache.delete(cache.keys().next().value);
  cache.set(item,result);
  result.then(art=>{if(!art&&cache.get(item)===result)cache.delete(item)});
  return result
 }
}

// Wait for Three.js to restore the context before offering a retry.
function watchGraphics517(canvas,signal,fault,resume,shop,gl,timeout=10000){
 let pending=false,timer=0,resizeTimer=0;
 // Three retains disposal callbacks on cached geometries after a context
 // loss. Those callbacks can outlive the room. A restored WebGL context
 // rejects deletion of handles from the previous one. Limit the guard to
 // this renderer after its first loss, never the WebGL prototype.
 let handles136=null;
 function resetHandles136(){
  if(handles136){handles136=new WeakSet();return}
  handles136=new WeakSet();
  for(const kind of ['Buffer','VertexArray','Texture','Program','Shader','Framebuffer','Renderbuffer','Sync']){
   const make=kind==='Sync'?'fenceSync':'create'+kind,drop='delete'+kind;
   const create=gl[make],destroy=gl[drop];
   if(!create||!destroy)continue;
   try{
    gl[make]=function(...args){
     const handle=create.apply(this,args);
     if(handle)handles136.add(handle);
     return handle
    };
    gl[drop]=function(handle){
     if(!handle||handles136.has(handle))return destroy.call(this,handle)
    }
   }catch{}
  }
 }
 const note=document.createElement('div');
 note.setAttribute('role','status');note.textContent='Restoring graphics…';
 note.style.cssText='position:absolute;inset:0;z-index:55;display:grid;place-items:center;align-content:center;text-align:center;padding:20px;gap:12px;background:#0d2035;color:white;font-size:var(--button691,16px)';
 function clear(){
  clearTimeout(timer);clearTimeout(resizeTimer);pending=false;note.remove();note.textContent='Restoring graphics…'
 }
 function arm(){
  clearTimeout(timer);
  if(pending&&!document.hidden&&gl.isContextLost())timer=setTimeout(()=>{
   if(!pending||!gl.isContextLost())return;
   // Keep the world and live socket intact. Losing a context is not
   // proof of a failed session. Only the browser can grant restoration.
   note.textContent='Waiting for graphics to recover. Your game is still open.';
   const retry=document.createElement('button');
   retry.type='button';retry.className='bw-b';retry.textContent='Retry graphics';
   retry.onclick=()=>{if(pending){try{extension?.restoreContext()}catch{}arm()}};
   note.append(retry)
  },timeout)
 }
 let attempt134=0;
 const extension=gl.getExtension('WEBGL_lose_context');
 canvas.addEventListener('webglcontextlost',e=>{
  e.preventDefault();if(pending){arm();return}
  resetHandles136();
  pending=true;attempt134=0;clearTimeout(resizeTimer);
  fault(new Error('Graphics context interrupted'),'graphics_lost');
  if(shop()?.drawingCity691()){
   try{shop().recoverCity691()}catch(e){console.warn('City N Surf recovery',e)}
   console.warn('City N Surf: graphics context lost')
  }
  canvas.parentNode?.append(note);arm()
 },{signal});
 canvas.addEventListener('webglcontextrestored',()=>{
  if(!pending)return;
  clearTimeout(timer);clearTimeout(resizeTimer);
  function resize(){
   if(signal.aborted||!pending||gl.isContextLost())return;
   try{resume();clear()}
   catch(error){
    fault(error,'graphics_resume');
    clearTimeout(resizeTimer);resizeTimer=setTimeout(resize,Math.min(3000,125*2**Math.min(attempt134++,5)))
   }
  }
  resize()
 },{signal});
 document.addEventListener('visibilitychange',arm,{signal});
 signal.addEventListener('abort',clear,{once:true});
 return ()=>pending
}

import {waterSports673} from './water-sports673.js';
// A retry during loading must relinquish the old context and callbacks first.
const mounts23=new WeakMap();
export async function mountWorld({container,me,golf142=null,waitForEntry138=false,openWater673=()=>null,safeWindow676=()=>null,players=[],shopRpc17=async()=>({data:[]}),settings={},onMove=()=>{},send518=()=>false,onLaserBoard=()=>{},onProgress=()=>{},onError=()=>{},onMenu=()=>{},onCancel=()=>{},showOwner518=()=>false,owner173=async()=>false,notice173=()=>{},signal:outside,audioContext}={}){
 if(!container||!idOf(me))throw Error('A container and player ID are required');
 outside?.throwIfAborted();
 mounts23.get(container)?.();
 const ac=new AbortController(),{signal}=ac,prefs={...defaults};
 let sent722="",retry722=0,retryWait722=750,watch518,chatOnly44=false,hostPaused=false,tools173,refreshQuality,applyMeter,fitting517,previewFrames,recovering517;
 function configure(patch){
  const wasLight=prefs.light,wasMeter=prefs.showFps;
  for(const k of Object.keys(defaults)){
   const v=patch?.[k];
   if(typeof defaults[k]==='boolean'){if(typeof v==='boolean')prefs[k]=v}
   else if(Number.isFinite(v))prefs[k]=clamp(v,0,k==='deadzone'?40:100)
  }
  if(wasLight!==prefs.light)refreshQuality?.();
  if(wasMeter!==prefs.showFps)applyMeter?.()
 }
 configure(settings);
 const root=document.createElement('div');root.style.cssText='position:absolute;inset:0;overflow:hidden;touch-action:none;user-select:none;background:#92d7f2';
 const scene=new T.Scene(),shoreline=shoreMotion(scene,signal),cam=new T.PerspectiveCamera(56,1,.045,sightRange(mobile())),others=new Map();
 scene.userData.lightGraphics=()=>prefs.light;
 camera123(cam,signal);
 const startVisitors124=holdVisitors124(signal);
 let current=null,tour=null,beach=null,arcade=false,fair,renderer,frame,resize,audio,input,player,water,ambient,stall,course,dead=false,time=0,prev=0,paused=false,delay=0;
 let town,surf,race,facade516,vaultStation,room=null,adaptive=1,lag=0,easy=0;
 let mobileDisplay=false;
 const surface=(...p)=>(room||street).surface(...p);
 const valid=(...p)=>(room||street).valid(...p);
 const headroom=(...p)=>(room||street).headroom(...p);
 const fraction=(...p)=>(room||street).fraction(...p);
 const benchDepth131={value:0};
 const advance=(...p)=>(room||street).advance(...p);
 const support=(x,z,y)=>room?room.valid(x,z,y):street.support(x,z,y);
 const meId=idOf(me),m=prepare(me);m.moving=false;
 const initialGear124=readGear124(meId,shopRpc17,signal);
 m.jump=validJump(me.jump)?me.jump:0;
 m.y=support(m.x,m.z,m.y)[0];
 let drive=0,yaw=m.yaw,pitch=.158,boom=0,radius=0,desired=0,width=1,height=1;
 const baseRadius=()=>cam.aspect<.9?4.35:3.95;
 function zoom(amount){
  if(tidal?.zoom(amount)||town?.amenities?.zoom(amount)||tools173?.zoom(amount))return;
  const from=!room&&surfSeat651(m,player.model?.group.userData.bench)?radius:0;
  desired=clamp((desired||from||baseRadius())*Math.exp(amount),1.65,9)
 }
 const meter=document.createElement('div');
 meter.className='fps652';
 meter.style.cssText='position:absolute;right:14px;bottom:calc(14px + env(safe-area-inset-bottom));border:1px solid #ffffff45;border-radius:9px;padding:6px 9px;background:#071f39dd;color:#acefda;pointer-events:none;font:bold 13px/16px monospace';
 let meterStart=-Infinity,frames=0,callbacks132=0,meterWindow=250;
 applyMeter=()=>{
  meterStart=-Infinity;meter.textContent='… FPS';
  if(prefs.showFps)root.append(meter);else meter.remove()
 };
 function countFrame(now){
  // Keep samples on their own side of a menu or cap change. Show a
  // fresh reading promptly, then smooth the counter over a full second.
  if(now-meterStart>2500){
   meterStart=now;frames=callbacks132=0;meterWindow=250;
   meter.dataset.limit=lastInterval124?String(Math.round(1000/lastInterval124)):'off';
   meter.dataset.limitReason=lastMenuOpen132?'menu':phonePacing132?(lastInterval124===1000/120?'phone-course':'phone'):'desktop';
   delete meter.dataset.callbackFps;
   return
  }
  frames++;
  if(now-meterStart>=meterWindow){
   meter.dataset.callbackFps=String(Math.round(callbacks132*1000/(now-meterStart)));
   meter.textContent=Math.round(frames*1000/(now-meterStart))+' FPS';meterStart=now;frames=callbacks132=0;meterWindow=1000
  }
 }
 let rodTier=1;const peerRods=new Map();
 const deck=sovereign29(T,scene,root,signal,{available:()=>!tools42?.key&&canRide29(),paused:()=>paused||dead,
  toggle:toggleSovereign,preflight:()=>send518({t:'hover29'})});
 const board=deck.motion;
 function canRide29(){return !shores?.playing&&!techFloor42(m.x,m.z)&&onFoot737()}
 function onFoot737(){
  return !dead&&!room&&!arcade&&!current&&!tour&&!job&&!spin&&!tidal?.busy()&&!race?.competing&&
   !water673?.busy()&&!launch674?.busy()&&!mobility682?.busy()&&!tools173?.flying&&!tools173?.scanning&&
   !watch518?.active&&!window.hall516?.inside&&!town?.entering&&!town?.amenities?.observing&&
   !town?.dogs?.aiming22&&!town?.dogs?.tugging&&!vaultStation?.viewing22&&!town?.training&&
   !!player?.model&&!player.kind&&!player.punchCatch672&&!player.punchRecoil669&&
   !!surf&&!surf.sea.diving&&!surf.sea.climbing&&!surf.patrol.riding&&!surf.voyage?.riding&&
   (surf.pose==='idle'||surf.sea.wet&&surf.sea.depth<.08)
 }
 function settleBoard30(){
  // Use the same lower passage for standing up as for getting off
  // a rental. The upper deck can occupy this exact x/z as well.
  if(board.under&&!board.wet&&!surf.sea.passage(m.x,m.z)){
   // Beside the side stairs the lower passage has no standing room.
   // Step off at the nearest clear spot instead.
   let best=null,near=1.3;
   for(let a=0;a<16;a++)for(let r=.1;r<1.25;r+=.1){
    const x=m.x+r*Math.sin(a*Math.PI/8),z=m.z+r*Math.cos(a*Math.PI/8);
    if(r<near&&surf.sea.passage(x,z)){best=[x,z];near=r}
   }
   if(best)[m.x,m.z]=best
  }
  if(board.wet||board.under)surf.sea.dismount(board.wet)
 }
 function toggleSovereign(force=false){
  if(dead||!player||!force&&(paused||!deck.owned))return false;
  if(board.active){
   drive=board.dismount(m,player.air);
   if(!board.coasting)settleBoard30()
  }else{
   if(force||!canRide29()||!board.mount(m,player.air,drive,player.model.clearance))return false;
   tools42?.pack();streetTraffic.get(scene)?.ride.clear();surf.sea.clear()
  }
  deck.clear();input.stand();input.cancelRun();m.crouching=false;
  player.position.y=m.y;delay=0;broadcast();return true
 }
 function denySovereign(msg){
  if(dead||!board.active&&!board.coasting)return;
  if(board.active)toggleSovereign(true);
  deck.setOwned(false);
  if(!room&&Number.isFinite(msg.x)&&Number.isFinite(msg.z))relocate({x:msg.x,z:msg.z,y:msg.y,yaw:msg.r});
  notice173(msg.why==='retry'?'Could not confirm your board. Reopen your Bag to retry.':'Check your Bag for The Tydal Sovereign.')
 }
 const snapshot=()=>({...m,inside:!!room,h29:room?undefined:deck.packet()});
 // Signed heights identify the animation on the existing wire. Only a
 // real pickup, gate reset or dismount should snap a remote interpolator.
 const isRide12=pose=>pose==='atv'||pose==='ski'||pose==='surfboard'||pose==='kayak'||pose==='rescue';
 const inMap518=p=>summitPlot(p.x,p.z)||summitFront(p.x,p.z)||p.x>=(p.z>=0?-260.01:p.z>=-8.21?-259.51:-124.01)&&p.x<=(p.z>=-8.21?(p.z<=60.15?184.01:110.01):90.01)&&(p.z>=-27.35||techFloor42(p.x,p.z)||p.x>=-32.7&&p.x<=-12.3&&p.z>=-44.5)&&p.z<=openSeaLimit+.01;
 let sentReset=0,spawning14=false,summon26;
 const broadcast=()=>{if(room){if(!room.preview)town.sendPosition?.(snapshot())}else{
   const packet=snapshot();
   // The server echoes a signed height. Only pose hints travel on this
   // channel. Ground height, inventory, progress and rewards are independent.
   // Reserved pose bands carry the actual interpolated height through
   // a mantle or a ballistic transition, including jumps onto dry sand.
   const code=surf?.sea?.climbing?-2-.1*clamp(m.y,-1,6):
    surf?.sea?.diving?-1.65-.03*clamp(m.y,0,6):surf?.sea?.wet?(surf.sea.lower?-.61:surf.sea.wading?-.62:surf.sea.depth>.01?-4.1-surf.sea.depth/10:-3.5):surf?.stage==='saved'?-.64:{carry:-1,sail:-2.75,paddle:-3,swim:-3.5,atv:surf?.patrol?.stage==='drive'?-1.5:-1.25,ski:-3.25,surfboard:-3.15,kayak:-3.1,rescue:-3.75}[surf?.pose];
   if(code&&!packet.h29){packet.y=code;packet.crouching=false}
   const patrol=surf?.patrol;
   if(patrol?.riding){
    if(!inMap518(packet))return;
    packet.ride518=patrol.packet()
   }
   if(patrol&&sentReset!==patrol.resetNumber){
    packet.reset518=1;
    sentReset=patrol.resetNumber
   }
   if(spawning14)packet.reset518=1;
   if(summon26)packet.summon26=summon26;
   onMove(packet)
  }};
 function changeRoom(next,at){
  // Resolve the spawn before mutating world state. No interior coordinate
  // goes to the legacy outdoor movement channel.
  if(next&&surf?.wet||!(next||street).valid(at.x,at.z))return false;
  streetTraffic.get(scene)?.ride.clear();
  room=next;input.cancelRun?.();pitch=.16;desired=radius=0;
  if(!relocate(at))return false;
  for(const a of others.values()){a.pivot.visible=false;if(a.tag)a.tag.style.display='none';clearSpeech(a)}
  if(!room)broadcast();
  return true
 }
 function present(a){return town?.present(a.id)??true}
 let progress=0;
 function report(amount,stage){
  if(dead)return;
  progress=Math.min(1,progress+amount);
  onProgress(progress*.52,stage||'Loading the beach and pier')
 }
 // End owner flight only after the room authorizes this exact destination.
 // Dismount publishes its own signed swimming or underpass pose immediately.
 function landAvatar14({x,z,y,layer,summon26:request},heading){
  streetTraffic.get(scene)?.ride.clear();
  deck.reset();
  const facing=Math.atan2(Math.sin(heading),Math.cos(heading));
  surf.sea.clear();input.cancelRun?.();input.stand();cancelAction();
  Object.assign(m,{x,z,y,yaw:facing,crouching:false,moving:false});
  player.air=jumpState(y);player.position.set(x,y,z);player.lastX=x;player.lastZ=z;
  player.face=yaw=facing;pitch=.158;
  drive=player.speed=delay=desired=radius=boom=eye518=view651.until=view651.orbit=velocityZoom12=0;
  spawning14=true;summon26=request;
  try{if(layer==='land')broadcast();else surf.sea.dismount(layer==='water')}
  finally{spawning14=false;summon26=undefined}
 }
 // Owner menus pause movement. A guest has to be in ordinary free roam
 // before an owner summon can interrupt it, never in an activity or a home.
 function canSummon26(){
  return !tidal?.busy()&&!water673?.busy()&&!launch674?.busy()&&!mobility682?.busy()&&!dead&&!room&&!current&&!tour&&!arcade&&!job&&!tools173.flying&&!tools173.scanning&&
   !player.air.flying&&!player.kind&&!surf.wet&&surf.pose==='idle'&&!surf.patrol.riding&&!surf.voyage?.riding&&
   !town.entering&&!window.hall516?.inside&&!watch518?.active&&!town?.amenities?.observing&&!window.bwActionPose
 }
 function arrival26({x,y,z,r,request}){
  if(!canSummon26()||paused||hostPaused||document.hidden||![x,y,z,r].every(Number.isFinite)||!Number.isSafeInteger(request))return false;
  // Search both shoulders, then behind/in front. Reject water, roofs,
  // obstructed exits and other decks even when they share map coordinates.
  for(const radius of [1.35,.92])for(const step of [2,-2,4,0,3,-3,1,-1]){
   const a=r+step*Math.PI/4;
   const to=flyGround({x:x+radius*Math.sin(a),z:z+radius*Math.cos(a),y:y+.36},player.model?.clearance||2.1);
   if(!to||to.layer!=='land'||Math.abs(to.y-y)>.35)continue;
   landAvatar14({...to,summon26:request},-a);
   return true
  }
  return false
 }
 // A resume is a fresh placement on the public walking mesh. Never use a
 // saved transform as authority for a prop, a room, a rail or a vehicle.
 function returnSpot737(p){
  if(!p||dead||signal.aborted||room||town?.entering||window.hall516?.inside)return null;
  const {x,y,z,yaw}=p;
  if(![x,z,yaw].every(Number.isFinite)||Math.abs(yaw)>1e5||
     y!==undefined&&!Number.isFinite(y))return null;
  const ground=street.surface(x,z);
  if(!ground||!['wood','sand','street'].includes(ground[1])&&!(summitPlot(x,z)&&ground[1]==='stone')||
     y!==undefined&&Math.abs(y-ground[0])>.15)return null;
  // The three open shops have adjoining walls. Search only on the saved
  // side of a doorway and in that same shop, never through a dividing wall.
  const section=(x,z)=>z>=-27.33||summitPlot(x,z)?0:techFloor42(x,z)?1:x< -22.5?2:3;
  const area=section(x,z),height=Math.max(2.15,player?.model?.clearance||0);
  const clear=(u,v,h)=>{
   if(section(u,v)!==area)return null;
   const f=street.valid(u,v,undefined,height);
   if(!f||f[2]||f[1]!==ground[1]||Math.abs(f[0]-h)>.17)return null;
   const foot=street.support(u,v,f[0]),standing=street.valid(u,v,f[0],height);
   if(!foot||!standing||foot[2]||standing[2]||foot[1]!==f[1]||standing[1]!==f[1]||
      Math.abs(foot[0]-f[0])>.02||Math.abs(standing[0]-f[0])>.02||
      !(street.headroom(u,v,f[0])>=height))return null;
   return f
  };
  function probe(u,v){
   const f=clear(u,v,ground[0]);if(!f)return null;
   // A little room on all sides for a tall avatar and its equipment.
   for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    if(!clear(u+.18*Math.cos(a),v+.18*Math.sin(a),f[0]))return null
   }
   for(const peer of others.values()){
    if(peer.removed)continue;
    for(const q of [peer.position,peer.target])
     if(!q||!(Math.hypot(q.x-u,q.z-v)>1.12))return null
   }
   return {x:u,y:f[0],z:v,yaw}
  }
  const exact=probe(x,z);if(exact)return exact;
  // Keep the search small and deterministic. A moved stall or another
  // player can occupy a once-safe point between saving and reconnecting.
  for(let ring=1;ring<=10;ring++)for(let k=0;k<16;k++){
   const a=k*Math.PI/8;
   const at=probe(x+.25*ring*Math.cos(a),z+.25*ring*Math.sin(a));
   if(at)return at
  }
  return null
 }
 function freePosition737(){
  if(!onFoot737()||paused||hostPaused||m.crouching||player.air.flying||
     player.car21?.carrier||player.car21?.exiting||player.model.group.userData.missionPose||
     board.active||board.coasting||surf.wet||surf.pose!=='idle'||surf.patrol.rented||
     surf.voyage?.cinematic25||mobility682?.parked()||tools42?.key||itemStage517?.packet()||
     window.bwActionPose||facade516?.entrySpeed)return false;
  return true
 }
 function checkpoint737(){
  return freePosition737()?returnSpot737(m):null
 }
 function relocate(at){
  if(!room)at=street.recoverShore150(at);
  if(dead||!support(at?.x,at?.z,at?.y))return false;
  streetTraffic.get(scene)?.ride.clear();
  deck.reset();surf?.sea?.clear();input?.cancelRun?.();
  Object.assign(m,{x:at.x,z:at.z,y:support(at.x,at.z,at.y)[0],moving:false});
  if(validJump(at.jump))m.jump=at.jump;
  player.position.y=m.y;player.air=jumpState(m.y);cancelAction();
  if(Number.isFinite(at.yaw))yaw=m.yaw=at.yaw;
  player.lastX=m.x;player.lastZ=m.z;player.face=m.yaw;drive=player.speed=0;boom=0;delay=0;return true
 }
 function destroy(){
  if(dead)return;dead=true;
  if(mounts23.get(container)===destroy)mounts23.delete(container);
  cancelAnimationFrame(frame);frame=null;outside?.removeEventListener('abort',destroy);
  resize?.disconnect();
  // Never let a failed optional subsystem strand a world context on retry.
  const release=fn=>{try{fn()}catch(e){console.warn('Boardwalk teardown',e.message)}};
  for(const subsystem of [facade516,race,surf,town,current])release(()=>subsystem?.dispose?.());
  release(()=>tour?.cancel());ac.abort();
  release(()=>audio?.destroy());release(()=>fair?.dispose?.());
  release(()=>dispose(scene));scene.clear();
  release(()=>renderer?.dispose());release(()=>renderer?.forceContextLoss());
  root.remove();others.clear();clearWardrobe()
 }

 mounts23.set(container,destroy);
 outside?.addEventListener('abort',destroy,{once:true});
 function label(){
  const tag=document.createElement('div');
  tag.dir='auto';
  tag.style.cssText='position:absolute;top:0;left:0;pointer-events:none;display:none;text-align:center;white-space:nowrap;max-width:46%;overflow:hidden;text-overflow:ellipsis;padding:4px 9px 5px;border-radius:10px;border:1px solid #d8faff66;box-shadow:0 2px 6px #02183136;background:#031b36ed;color:white;font:650 13px/16px Arial,sans-serif';
  const ribbon=document.createElement('div');
  ribbon.style.cssText='color:#ffdc81;font:bold 11px/14px Arial,sans-serif;letter-spacing:.08px;margin-bottom:1px';
  ribbon.hidden=true;
  tag.append(ribbon,document.createElement('bdi'));
  root.append(tag);return tag
 }
 function nameplate(a){
  const badge=a.wear?.title,champion=!!badge;
  if(a.id===meId&&!champion&&!a.talking){a.tag?.remove();a.tag=null;return}
  const tag=a.tag??=label();
  tag.firstElementChild.hidden=!champion;
  tag.firstElementChild.textContent=champion?badge:'';
  const solo=a.id===meId&&!champion;
  if(a.talking){
   const badge=tag.querySelector('.talking5166')||speakerBadge(true);
   badge.style.marginInlineEnd=solo?'0':'5px';
   tag.insertBefore(badge,tag.lastElementChild)
  }else tag.querySelector('.talking5166')?.remove();
  tag.style.padding=solo?'2px':'4px 9px 5px';tag.style.borderRadius=solo?'50%':'10px';
  tag.lastElementChild.textContent=solo?'':a.username;
  tag.style.borderColor=champion?'#ffc954':'#d8faff66';a.mid=0
 }
 function distant70(rec){
  if(rec.self70||!rec.avatar?.island70)return false;
  const threshold=(prefs.light?9:mobile()?12:20)+(rec.far70?-1.5:1.5);
  return Math.hypot(rec.position.x-m.x,rec.position.z-m.z)>threshold
 }
 function attach(rec,p){
  // Appearance-only room messages may arrive while a character is walking,
  // casting or speaking. Swap the rig only if model-bearing slots changed.
  if(p.avatar)rec.avatar={...p.avatar};
  const wear=rec.wear={...(p.wear??p.avatar?.wear??rec.wear??{})};
  rec.bubble=wear.bubble;rec.striped=wear.rodskin==='Striped Rod';
  nameplate(rec);paintSpeech(rec);
  // Joins, latest appearance packets and updated dyes can cross. Keep the
  // newest look on the record and build only after the owner has real rows.
  if(rec.self70&&!streetShop17||rec.view){
   if(!rec.entry124){
    if(rec.waitGear124)return rec.waitGear124;
    const read=rec.self70?initialGear124:readGear124(rec.id,shopRpc17,signal);
    return rec.load=rec.waitGear124=read.then(list=>{
     rec.waitGear124=null;
     if(dead||signal.aborted||rec.removed)return;
     if(!list){
      if(rec.self70)throw Error('Wardrobe unavailable');
      rec.retryGear124=true;return
     }
     rec.entry124=list;
     return attach(rec,{})
    })
   }
  }else if(!rec.self70&&rec.id.length===36&&!streetShop17?.hasGear124(rec.id)){
   // Shop refresh batches every new peer. Its first response re-enters
   // attach even for players who have no equipped City N Surf items.
   streetShop17?.require124(rec.id);
   return rec.load??=Promise.resolve()
  }
  const worn=rec.view||!streetShop17?worn124(rec.id,rec.entry124):streetShop17.gear(rec.id);
  const city17=worn.filter(item=>item.shop==='city').map(({sku,color,trim115,sole115})=>({sku,color,trim115,sole115}));
  const modelWear={...wear};rec.pack17=city17.some(i=>products124[i.sku]?.slot==='back');
  if(rec.pack17)delete modelWear.back;
  // Classic renders the star cape as a regular wearable. Only the new
  // bodies anchor its cloth to their fitted shoulder seams.
  const capeFor=model=>rec.pack17?null:rec.wear.back==='Cape of Stars'&&model?.group?.userData?.avatar70?rec.wear.back:cloth152(rec.wear.back);
  rec.model?.setMastery?.(capeFor(rec.model));
  if(cloth152(modelWear.back))delete modelWear.back;
  for(const k of ['bubble','title','rodskin'])delete modelWear[k];
  rec.far70=distant70(rec);
  const avatar={...rec.avatar,wear:modelWear,city17,far70:rec.far70,light70:prefs.light};
  const serial=JSON.stringify(avatar);if(serial===rec.serial)return rec.load;
  rec.lookJob702?.stop();rec.lookJob702=null;
  rec.serial=serial;
  const install=obj=>{
   if(dead||rec.removed||serial!==rec.serial){dispose(obj.group);return}
   const prior=rec.model;
   if(prior?.group.userData.avatar70&&obj.group.userData.avatar70)obj.resume702?.(prior.state702?.());
   obj.setMastery?.(capeFor(obj));
   rec.pivot.add(obj.group);rec.model=obj;
   if(prior)dispose(prior.group)
  };
  if(['male','female'].includes(avatar.island70?.body)){
   rec.lookJob702=loadAppearance({avatar,signal,install,local:rec.self70,completeOnly124:true,hasModel:()=>!!rec.model,notice:notice173});
   return rec.load=rec.lookJob702.ready
  }
  return rec.load=person(avatar,signal).then(install).catch(err=>{
   if(serial===rec.serial)rec.serial=null;
   throw err
  })
 }
 function actor(p,self=false,view=false){
  const target=self?m:view?{...p}:room&&!room.preview?{...(valid(p.x,p.z,p.y)?p:room.spawn),moving:!!p.moving,yaw:angle(p.yaw)}:prepare(p),pivot=new T.Group(),spot=shadow();
  scene.add(pivot);pivot.add(spot);
  const a={self70:self,view,id:idOf(p),position:pivot.position,target,pivot,spot,username:String(p.username||'').slice(0,36),seq:-1,speed:0,received:-1,travel:0,face:target.yaw,lastX:target.x,lastZ:target.z};
  pivot.position.set(target.x,(support(target.x,target.z,target.y)||street.surface(target.x,target.z)||[0])[0],target.z);
  a.air=jumpState(pivot.position.y);
  a.counter=validJump(p.jump)?p.jump:null;
  if(!self)pivot.visible=false;
  attach(a,p);return a
 }
 // Secondary figures are visual only. Keep them away from collision, nearby
 // actions, house permissions, dog handlers and the private room roster.
 const views=new Map();
 function dropView(id){
  const a=views.get(id);if(!a)return;
  a.removed=true;a.lookJob702?.stop();views.delete(id);a.tag?.remove();dispose(a.pivot)
 }
 function viewLook(p){const a=views.get(p.id);if(a&&!dead)attach(a,p).catch(()=>{})}
 function viewPeer(p){
  if(dead||p.id===meId||!['rail','street'].includes(p.zone))return;
  if(p.zone==='rail'&&!town?.validTerrace20(p))return dropView(p.id);
  if(p.zone==='street'&&(!room||room.preview||room.tier!==3))return dropView(p.id);
  if(others.has(p.id)&&!others.get(p.id).touring)return dropView(p.id);
  let a=views.get(p.id);
  if(!a){
   if(views.size>=slots.length-1)return;
   a=actor(p,false,true);a.load.catch(()=>{});views.set(p.id,a);
   a.view=true;a.pivot.visible=false
  }
  if(a.retryGear124){a.retryGear124=false;attach(a,p).catch(()=>{})}
  a.target={...p};a.timeLeft=p.zone==='rail'?.10:.24;
 }
 function projectViews(dt){
  for(const [id,a] of views){
   const t=a.target,p=a.position,rail=t.zone==='rail';
   if(!a.model||town?.entering||room&&room.tier!==3||others.has(id)&&!others.get(id).touring||
       !rail&&(!room||room.preview)||current||tour){a.pivot.visible=false;a.tag.style.display='none';continue}
   const foot=rail?null:street.support(t.x,t.z);
   if(!rail&&!foot){a.pivot.visible=false;a.tag.style.display='none';continue}
   const {x,y,z}=rail?town.railPoint(t):{x:t.x,y:foot[0],z:t.z};
   const distance=Math.hypot(x-p.x,z-p.z);
   const k=distance>2.5||Math.abs(p.y-y)>2||a.timeLeft<=0?1:Math.min(1,dt/a.timeLeft);
   a.timeLeft=Math.max(0,a.timeLeft-dt);
   const prevY=p.y;
   p.set(approach(p.x,x,k),approach(p.y,y,k),approach(p.z,z,k));
   a.face+=delta(a.face,t.yaw)*(1-Math.exp(-16*dt));a.pivot.rotation.y=Math.PI-a.face;
   const step=distance>2.5?0:distance*k;
   a.speed=approach(a.speed,Math.min(JOG_SPEED,step/Math.max(.001,dt)),1-Math.exp(-dt*13));
   const pool=rail&&(room?.deck20||town.publicDeck20);
   if(pool){
    const ground=pool.surface(p.x-pool.ox,p.z-pool.oz,p.y)||[pool.oy,'wood'];
    const lift=Math.max(0,p.y-ground[0]),movingUp=p.y>prevY+.001;
    const landing=a.air.flying&&lift<.07;
    a.air.flying=lift>.07;
    a.air.age=a.air.flying?(a.air.age||0)+dt:0;a.air.lift=lift;
    a.air.v=movingUp?3:-3;
    a.sea=pool.wet(p)?'swim':'idle';
    if(a.model){
     shoreline.pose(a,dt,a.sea,landing,false,true,ground,step,pool);
     a.model.surf?.(a.sea,time)
    }
   }else{a.air.flying=false;a.air.lift=0;a.sea='idle';a.model?.surf?.('idle',time)}
   a.air.y=p.y;a.model?.update(dt,step,a.speed,a.air,0);
   a.spot.visible=(!rail||!!room)&&!a.air.flying&&a.sea!=='swim';crowd.push(a)
  }
 }
 // Wading and swimming are paced like walking. Ladders, falls and rides
 // carry their own heights and speeds.
 const paced=a=>!a.h29&&(a.sea==='idle'||a.edgeY==null&&!a.fall23&&(a.sea==='wade'||a.sea==='swim'));
 function upsert(p){
  if(p.crouching&&p.y===-2)p={...p,y:undefined};
  const id=idOf(p);if(!id||dead||id===meId)return;
  let rec=others.get(id);
  if(!rec){
   // Position and wear events can precede the first saved appearance.
   // The join callback sends the latest position with that first appearance.
   if(!Object.hasOwn(p,'avatar')||others.size>=slots.length-1)return;
   rec=actor(p);others.set(id,rec);
   rec.load.catch(e=>{if(!rec.removed&&!dead)console.warn('Boardwalk appearance',e.message)});
  }
  if(Number.isFinite(p.seq)){if(p.seq<=rec.seq)return;rec.seq=p.seq}
  let resetRide=false;
  if(Number.isFinite(p.x)&&Number.isFinite(p.z)){
   const open=!room||room.preview;
   resetRide=!!(rec.touring||p.reset518===1);
   if(resetRide){
    rec.counter=null;rec.speed=0;rec.air=jumpState(0);
    rec.face=angle(p.yaw);rec.snap518=true
   }
   rec.h29=open&&inMap518(p)&&Array.isArray(p.h29)&&p.h29.length===4?p.h29:null;
   // A newly streamed rider might be below the default walking deck.
   if(rec.h29&&(rec.received<0||resetRide)&&Number.isFinite(p.y)){
    rec.position.set(p.x,p.y,p.z);rec.air.y=p.y;rec.lastX=p.x;rec.lastZ=p.z
   }
   rec.touring=open&&p.y===tourHeight;
   rec.medic515=open&&p.y===-1.5;
   rec.deep517=open&&p.y< -4.09&&seaFloor(p.x,p.z)?Math.min(8.35,(-p.y-4.1)*10):0;
   const climb=open&&p.y>=-2.6&&p.y<=-1.90;
   rec.climbStart=climb?(rec.climbStart??time):null;
   rec.edgeY=climb?(-p.y-2)*10:open&&p.y>=-1.83&&p.y<=-1.65?(-p.y-1.65)/.03:null;
   rec.sea=open?(rec.edgeY!=null||p.y===-.61||p.y===-.62?'wade':p.y===-.64?'rescueCarry':rec.deep517?'swim':p.y===-1?'carry':p.y===-1.25||p.y===-1.5?'atv':(p.y===-3.25?skiFloor:seaFloor)(p.x,p.z)?(p.y===-2.75?'sail':p.y===-3.25?'ski':p.y===-3.15?'surfboard':p.y===-3.1?'kayak':p.y===-3.75?'rescue':p.y===-3?'paddle':p.y===-3.5?'swim':'idle'):'idle'):'idle';
   if(open&&p.y===-3.15&&inMap518(p)&&p.ride518?.[8]<0)rec.sea='surfboard';
   rec.fall23=open&&p.y>=-1.83&&p.y<=-1.65;
   if(rec.sea==='wade'||rec.sea==='swim')rec.shore23=time;
   rec.under19=open&&p.y===-.61;
   rec.atSea19=open&&p.y<-.6&&p.y!==-.61&&p.y!==-1&&p.y!==-.64;
   rec.ride518=open&&isRide12(rec.sea)&&Array.isArray(p.ride518)?p.ride518:null;
  }
  let hop=false,queued=false;
  if(!rec.h29&&!isRide12(rec.sea)&&validJump(p.jump)){
   // First sample is only a baseline. Repeated packets cannot restart a jump.
   hop=rec.counter!==null&&rec.counter!==p.jump;
   rec.counter=p.jump
  }
  if(p.username&&rec.username!==String(p.username).slice(0,36)){
   rec.username=String(p.username).slice(0,36);nameplate(rec)
  }
  if(p.avatar||p.wear!==undefined)attach(rec,p).catch(()=>{});
  if(rec.h29||(rec.sea==='wade'||rec.sea==='surfboard')&&inMap518(p)||(room&&!room.preview?valid:rec.sea==='atv'?quadRideFloor:street.support)(p.x,p.z,Number.isFinite(p.y)?p.y:p.crouching?(rec.deckY518??rec.position.y):0)||waterPose(rec.sea)&&(rec.sea==='ski'?skiFloor:seaFloor)(p.x,p.z)){
   // Spread moves over one measured packet interval. Using an exponential
   // approach for each packet made arms surge and stop at the room tick rate.
   const elapsed=time-rec.received;
   const distance=Math.hypot(rec.pivot.position.x-p.x,rec.pivot.position.z-p.z);
   const fast=!!rec.h29||isRide12(rec.sea);
   const jump=resetRide||distance>(fast?6.5:2.4);
   // A change of pose sends its packet early. Walk the distance still owed
   // near the current pace instead of covering all of it in two frames.
   // The spare tenth keeps a stride from stalling before the next packet.
   rec.travel=jump?0:rec.received<0?.15:Math.max(clamp(elapsed*1.12+.01,.03,.29),Math.min(.29,distance/clamp(1.25*rec.speed,1.9,6.6)));
   if(fast&&!jump){
    // Smooth bursty packets and preserve momentum through short bends.
    const cadence=clamp(elapsed,.063,.24);
    rec.interval518=approach(rec.interval518||cadence,cadence,.22);
    rec.travel=Math.max(rec.interval518,Math.min(.31,distance/(rec.h29?21:14)))
   }
   // On foot, walk the line of packets at an even pace. The turn, the
   // jump and the floor height all happen where the player did them.
   const walk=rec.walk??=peerWalk(),from=walk.last||rec.target;
   if(paced(rec)&&!resetRide&&rec.received>=0&&Math.hypot(from.x-p.x,from.z-p.z)<=2.4&&distance<6){
    queued=walk.add(from,p.x,p.z,elapsed,typeof p.moving==='boolean'?p.moving:!!rec.target.moving,Number.isFinite(p.yaw)?angle(p.yaw):null,hop||null);
    if(queued){walk.last.y=Number.isFinite(p.y)?p.y:null;rec.deckY518??=walk.last.y??undefined;hop=false}
   }else walk.clear();
   if(!queued&&Number.isFinite(p.y))rec.deckY518=p.y;
   rec.received=time;rec.target.x=p.x;rec.target.z=p.z
  }
  if(hop)beginJump(rec.air,town?.bar?.jump(rec.id),rec);
  if(has(fishing,rec.kind)&&!p.moving)rec.target.yaw=castYaw(rec.target,spots);
  else if(!queued&&Number.isFinite(p.yaw))rec.target.yaw=p.yaw;
  if(typeof p.moving==='boolean')rec.target.moving=p.moving;
  if(typeof p.crouching==='boolean')rec.target.crouching=p.crouching;
 }
 function remove(id){
  peerRods.delete(String(id));const a=others.get(String(id));if(!a)return;
  if(watch518?.target===a)watch518.end('That player left the Boardwalk.');
  tools42?.drop722(a);deck.remove(a);surf?.remove(a);clearSpeech(a);a.removed=true;a.lookJob702?.stop();a.tag.remove();dispose(a.pivot);others.delete(String(id))
 }
 const actorFor=id=>id!=null&&String(id)===meId?player:others.get(String(id));
 // What a visitor on this screen can see of the player.
 let tools42,newBadges20,streetShop17,tidal,nudge25,water673,launch674,mobility682,sky683,sailSky21,newyear27;
 // Send only the activity category. A shooter never receives the player's
 // dialog, inventory, score or quest progress. Local protection takes effect
 // synchronously, even when a burst and opening a dialog cross in flight.
 const protected676=()=>shores?.playing||current||arcade||spin||isFishing(player?.kind)||town?.training||town?.petLesson?'game':safeWindow676();
 let lastSafe676=null,refreshSafe676=0;
 function syncSafety676(now){
  const safe=protected676();
  if(safe===lastSafe676&&(!safe||now<refreshSafe676))return;
  if(send518({t:'water673',op:'safe',safe})){
   lastSafe676=safe;refreshSafe676=now+2000
  }
 }
 const self517={celebration658:()=>vaultStation?.legendaryNear?.(m),get nudge25(){return nudge25},get kind(){return player?.kind},get wet(){return !!surf?.wet},get cape(){return (!player?.pack17&&hasCape(player?.wear))},
  get dog(){const g=town?.dogs?.mine;return !!g?.visible&&!!g.position&&Math.hypot(g.position.x-m.x,g.position.z-m.z)<4},
  get busy(){return !!(room||current||tour||paused||arcade||town?.entering||window.hall516?.inside)},demo:request=>vaultStation?.demo(request)??false,rare:q=>vaultStation?.dance(q,false)??-1};
 function say(id,text){
  const a=actorFor(id);
  return !!(!dead&&a&&present(a)&&speak(root,a,text))
 }
 const isFishing=kind=>has(fishing,kind);
 // Keep room equipment outside the movement stream. A failed ownership
 // lookup never changes the local bag, settings or current activity.
 function emit722(d){return send518({...d,t:'tech722'})}
 function prefs722(){
  const h=Number.isFinite(player?.model?.height)?Math.round(100*player.model.height)/100:1.76;
  const code=prefs.saberHits722?h:-h;
  if(sent722!==code&&emit722({op:'prefs',hits:prefs.saberHits722,height:h}))sent722=code
 }
 function syncTech722(){
  clearTimeout(retry722);retry722=0;sent722='';prefs722();
  const s=tools42?.snapshot722();if(s&&!room)emit722(s)
 }
 function tech722(d){
  if(dead||!tools42||!d)return;
  if(d.op==='retry'){
   if(!retry722&&tools42.key===d.key){
    retry722=setTimeout(()=>{retry722=0;if(!dead&&tools42?.key===d.key)syncTech722()},retryWait722);
    retryWait722=Math.min(10000,retryWait722*2)
   }
   return
  }
  const a=d.id===meId?player:others.get(String(d.id));
  if(!a||a.removed)return;
  if(d.op==='hit'){
   if(a!==player||prefs.saberHits722)tools42.impact722(a,d)
  }else if(a!==player)tools42.peer722(a,d)
 }
 signal.addEventListener('abort',()=>clearTimeout(retry722),{once:true});
 function nearby(){return room||surf?.wet||player?.air?.flying?{spot:-1}:fishingAccess(m,meId,others,spots,shop,isFishing,course?.id)}
 function act(id,kind,elapsed=0){
  const a=actorFor(id);
  if(!a||dead||kind!=null&&(typeof kind!=='string'||!has(emotes,kind)&&!has(fishing,kind)))return false;
  if(kind&&a===player&&(a.air.flying||surf?.wet))return false;
  if(a===player&&kind==='equip'&&nearby().spot<0)return false;
  if(a===player&&kind)input?.cancelRun?.();
  a.kind=kind||null;a.elapsed=Number.isFinite(elapsed)?clamp(elapsed,0,3600):0;
  if(has(fishing,kind)){
   // Face the rod toward the bay, leaving the player's camera alone
   // through equip, cast, wait, hook, reel and the next cast.
   a.target.yaw=castYaw(a.target,spots);
   if(a!==player){a.target.moving=false;a.walk?.face()}
   if(a===player){
    if(a.elapsed<.15)audio.cue?.(kind);
   }
  }
  return true
 }
 function cancelAction(){
  if(!player?.kind)return;
  const kind=player.kind;
  act(meId,null);onCancel(kind)
 }
 function stop(){drive=0;if(m.moving){m.moving=false;broadcast()}}
 function freeze518(watching){
  paused=hostPaused||watching;input.pause(paused||!!water673?.busy()||!!launch674?.busy());if(paused)stop()
 }
 function pauseInput(b=true,chatOnly=false){
  chatOnly44=b&&chatOnly;
  hostPaused=!!b;
  if(hostPaused&&watch518?.active)watch518.end();
  else freeze518(!!watch518?.active)
 }
 // Cosmetic pickup receipts wait until a free hand is visible. A menu,
 // fishing or an active mission takes priority and cannot consume the cue.
 const pickups25=[];let twine25=false;
 function supplies25(kind){
  if(kind==='clear'){scene.userData.transfer25=null;return}
  if(kind==='twine'||kind==='delivered'){twine25=kind==='twine';return}
  if(['fishingKit','bait','treasure','mealPack','treatPack'].includes(kind)&&pickups25.length<8)pickups25.push({kind,t:0,progress:0})
 }
 const swatch25={kind:'patch',carry:true,progress:.5,t:0};
 const coil25={kind:'twine',carry:true,progress:.5,t:0};
 function prop25(pose,dt,time){
  const active=window.bwActionPose||scene.userData.transfer25,pickup25=pickups25[0];
  if(active||job||pose!=='idle'||current||tour||room||player.kind||spin||arcade||(tools173.scanning&&pickup25?.kind!=='treasure')||town?.entering||player.air.flying||player.model?.group.userData.cup149)return active;
  if(surf?.stage==='mend'&&!surf?.voyage?.cinematic25){swatch25.t=time;return swatch25}
  if(pickup25){
   if(!paused&&!hostPaused)pickup25.t+=dt;
   pickup25.progress=Math.min(1,pickup25.t/2.5);
   if(pickup25.progress<1)return pickup25;
   pickups25.shift()
  }
  if(twine25){coil25.t=time;return coil25}
 }
 let restore517=null,wheel516,job=null,spin=null,spinQueue=[],itemStage517;
 function palm64(valid,settled){
  if(dead||signal.aborted||document.hidden||room||paused||current||tour||job||arcade||spin||
    player.air.flying||!player.model||surf.pose!=='idle'||tools173.scanning||tools173.flying||!valid())return;
  input.cancelRun?.();input.stand();stop();
  return job=coconutClimb({scene,player,m,signal,audio,paused:()=>paused,
   valid:()=>!dead&&!room&&!tour&&!current&&!arcade&&surf.pose==='idle'&&valid(),
   settled:ok=>{job=null;settled(ok)}})
 }
 function job517(action,ms,title,valid,point){
  // The launch is a boarding waypoint. These two staged poses have
  // no authorized story step and must never start as player actions.
  if(action==='open_case'||action==='repair_engine')return Promise.resolve(false);
  if(dead||job||signal.aborted||document.hidden||!player?.model||valid&&!valid())return Promise.resolve(false);
  const dive=action==='equip_scuba'?surf.voyage.startDive():null;
  if(action==='equip_scuba'&&!dive)return Promise.resolve(false);
  return new Promise((resolve,reject)=>{
   try{job=work({action,ms,title,valid,point,scene,course,root,player,audio,m,dive,signal,
    settled:ok=>{job=null;resolve(ok)}})}
   catch(e){dive?.end(false);reject(e)}
  })
 }
 let clearAt688=0,launchGlyph688;
 // Keep the catapult marker out of the close-up only, including on tall screens.
 function focus688(){
  launchGlyph688??=scene.getObjectByName('Catapult • launch hologram');
  if(!launchGlyph688?.visible)return;
  launchGlyph688.visible=false;
  const prior=restore517;
  restore517=()=>{launchGlyph688.visible=true;prior?.()}
 }
 signal.addEventListener('abort',()=>{
  spin?.done();spin=null;
  for(const event of spinQueue.splice(0))event.done()
 },{once:true});
 function nearWheel11(){
  return !dead&&!room&&Math.hypot(m.x-wheelStand.x,m.z-wheelStand.z)<29
 }
 function wheelPacket11(){
  if(!spin||spin.a!==player||dead||room)return null;
  const age=Math.round(performance.now()-spin.start);
  return age>=0&&age<=7700?{slot:spin.slot,age}:null
 }
 function spin517(id,slot,age=0){
  if(dead||!Number.isInteger(slot)||slot<0||slot>12||!Number.isInteger(age)||age<0||age>7700)return;
  const local=id==null,a=local?player:others.get(String(id)),now=performance.now();
  if(!a||spin?.a===a||spinQueue.some(v=>v.a===a))return;
  if(!local){
   // Require the room's latest position at the wheel. A repeated snapshot
   // lets us recover if the actor or its movement arrived out of order.
   if(room||spinQueue.length>=9||!present(a)||a.touring||now<a.nextWheel11||
      !(Math.hypot(a.target.x-wheelStand.x,a.target.z-wheelStand.z)<5))return;
   a.nextWheel11=now+20000
  }
  const event={a,slot,start:now-age,last:0,quiet140:matchMedia('(prefers-reduced-motion: reduce)').matches};
  return new Promise(resolve=>{event.done=resolve;if(!spin)spin=event;else if(local)spinQueue.unshift(event);else spinQueue.push(event)})
 }
 function perform517(){
  if(wheel516){wheel516.userData.spinning=!!spin;wheel516.userData.finale.frame(performance.now())}

  if(!spin){
   if(clearAt688&&performance.now()>=clearAt688){clearAt688=0;wheel516.userData.announce688()}
   return false
  }
  const {a,slot,start}=spin,local=a===player;
  if(!spin.announced688){
   spin.announced688=true;spin.last=spin.from=(-wheel516.rotation.z)%(Math.PI*2);
   wheel516.userData.announce688(a.username||'Player',slot);
   if(local)send518({t:'spin517',slot})
  }
  const seconds=(performance.now()-start)*.001;
  const f=clamp((seconds-1.12)/6.5,0,1),pull=clamp((seconds-.78)/.34,0,1);
  const tau=Math.PI*2,delta=(-spinDial6810.middle(slot)-spin.from)%tau;
  const end=tau*6+(delta+tau)%tau;
  const angle=spin.quiet140?spin.from+(tau+(delta+tau)%tau)*Math.floor(f*8)/8:
   spin.from+.81*pull*pull+(end-.81)*(1-(1-f)**3);
  wheel516.userData.turn(angle);
  if(!room&&Math.hypot(m.x-wheelStand.x,m.z-wheelStand.z)<9&&
      spinDial6810.edges.some(e=>Math.floor((angle+e)/tau)!==Math.floor((spin.last+e)/tau)))audio.wheel516(0);
  spin.last=angle;
  if(seconds>7.75){
   if(!spin.landed){
    spin.landed=true;
    wheel516.userData.announce688(a.username||'Player',slot,true);
    if(slot===12&&!room&&wheel516.userData.finale.pop()&&local)spin.salute=performance.now()
   }
   // Let the winner see the finale before the ticket receipt covers the view.
   if(spin.salute&&performance.now()-spin.salute<3600)return local;
   clearAt688=performance.now()+4800;
   spin.done();spin=spinQueue.shift()||null;if(spin)spin.start=performance.now();
   return false
  }
  return local
 }
 function wheelActor(a,dt){
  const info=a.model?.group?.userData;if(!info)return;
  info.work517=a===player?job?.action:null;
  info.pull517=null;
  if(a===player&&job?.dive){job.dive.pose(job.age);return}
  // A mark on the deck, a direction to face and the time left to get there.
  let mark=itemStage517?.pose(a,info);
  if(!mark&&spin?.a===a&&!room&&(a===player||Math.hypot(a.target.x-wheelStand.x,a.target.z-wheelStand.z)<=5)){
   const age=(performance.now()-spin.start)/1000;
   if(age<7.75){
    mark=wheelMark(wheelStand,age>1.32);
    if(age>.30&&age<1.42)info.pull517={age,side:0,pull:clamp((age-.78)/.34,0,1)};
    mark.within=.62-age
   }
  }
  a.mark14=mark||null
 }
 function stage14(a,dt){
  const info=a.model?.group?.userData;if(!info||a===player&&job?.dive)return;
  let mark=a.mark14;a.mark14=null;
  const gun=!mark&&info.mount673?.at?info.mount673:null;
  if(gun)mark=gun;
  // The climb takes the limbs once the player has walked up to the palm.
  if(a===player&&job?.palm&&!job.palm.begun)info.missionPose=null;
  if(!mark&&!a.stage14)return;
  if(a.air.flying||room||info.bench||info.cycle682||!mark&&(a===player?surf.wet||surf.pose!=='idle':a.sea!=='idle')){a.stage14=null;return}
  // Offsets only affect the rendered pose. The room coordinates remain authoritative.
  const b=a.position,x=b.x,z=b.z,y=b.y,angle=a.pivot.rotation.y,prior=restore517,old=a.stage14;
  const hurry=mark?.within>0?Math.min(4.2,1.25*Math.hypot(mark.at[0]-(old?.x??x),mark.at[1]-(old?.z??z))/mark.within):0;
  stageWalk(a,dt,mark?.at,mark?.yaw,hurry);
  restore517=()=>{b.set(x,y,z);a.pivot.rotation.y=angle;prior?.()};
  // Take the grips once the player is behind them.
  if(gun&&!a.stage14?.there)delete info.mount673
 }

 // Accept remote motion across the narrow landing strip. Otherwise the
 // peer loses its mounted pose at the waterline while the rider skids.
 const skiFloor=(x,z)=>seaFloor(x,z)||z>=46&&street.quadFloor(x,z)||z>=59.75&&z<60&&x>=-123&&x<=89;
 const quadRideFloor=(x,z)=>street.quadFloor(x,z,true)||z>=59.75&&z<=65&&x>=-123&&x<=89;
 const D=new T.Vector3(),B=new T.Vector3();
 const crowd=[];
 let aboard25=false,veil25=null;
 function blink25(){
  if(!veil25){
   veil25=document.createElement('div');veil25.setAttribute('aria-hidden','true');
   veil25.style.cssText='position:absolute;inset:0;background:#06131f;opacity:0;pointer-events:none;z-index:3';
   root.append(veil25)
  }
  veil25.animate?.([{opacity:1},{opacity:1,offset:.22},{opacity:0}],{duration:520,easing:'ease-out'})
 }
 function separateWalkers(){
  // Riders and swimmers have no player collision. The ladder landing is
  // open to everyone even when another player is standing in its centre.
  const walkers=crowd.filter(a=>{
   if(!room&&(aboveStreet21(a.position)||a===player&&a.car21?.exiting))return false;
   if((a===player?board.active||board.coasting:a.h29)||mobility682?.riding(a)||launch674?.riding(a)||a.model?.group?.userData.mount673||a.air.flying||room?.deck20?.wet(a.position)||a.punchCatch672||a.punchRecoil669)return false;
   if(a===player?surf?.wet||room?.preview:a.sea==='wade'||a.sea==='atv'||waterPose(a.sea))return false;
   return room&&!room.preview||!street.ladderLane(a.position.x,a.position.z)
  });
  if(walkers.length>1)separate(walkers,room?.preview?street.valid:valid,room?.tier===3&&!room.preview)
 }
 function position(a,dt,self,intent){
  const p=a.position,t=a.target;
  // A tourer is on the indoor floor. Public peers are still on the street,
  // below the balcony. Keep their collision and interpolation on that map.
  const footing=!self&&a.h29&&!room?(x,z)=>inMap518({x,z}):room?.deck20&&!room.preview?support:a.sea==='wade'?()=>true:a.sea==='surfboard'&&a.ride518?.[8]<0?(x,z)=>inMap518({x,z}):a.sea==='atv'?quadRideFloor:a.sea==='ski'?skiFloor:waterPose(a.sea)?seaFloor:!self&&room?.preview?street.support:
   // The last metres of a wade arrive after the dry packet does.
   !self&&!room&&time-a.shore23<.8?(x,z,y)=>support(x,z,y)||seaFloor(x,z):support;
  if(!self){
   if(!a.model){a.pivot.visible=false;if(a.tag)a.tag.style.display='none';return}
   if(!present(a)){deck.remove(a);a.pivot.visible=false;if(a.tag)a.tag.style.display='none';if(a.speech)clearSpeech(a);return}
   if(!footing(p.x,p.z,p.y)&&!(a.walk?.busy&&a.sea==='swim'&&support(p.x,p.z,p.y))){p.x=t.x;p.z=t.z}
   if(!footing(t.x,t.z,a.deckY518)){deck.remove(a);a.pivot.visible=false;if(a.tag)a.tag.style.display='none';return}
  }
  // A late visitor packet must never shove the local capsule (and its
  // camera) away from the stairs or through a bedroom doorway. Only the
  // visitor's interpolated visual yields. Its raw network target is intact.
  a.priority=self&&room?.tier===3&&!room.preview?-1:isFishing(a.kind)?0:(self?intent:t.moving)?2:1;
  crowd.push(a);
  if(self){
   // Handing back a jet ski or a boat far from its berth puts the rider on
   // the dock. Cover that cut with a short fade.
   const craft=!room&&(surf?.pose==='ski'||surf?.pose==='sail'||surf?.pose==='rescue');
   if(aboard25&&!craft&&!room&&!tour&&(p.x-m.x)**2+(p.z-m.z)**2>12)blink25();
   aboard25=craft;
   p.x=m.x;p.z=m.z
  }
  else if(a.walk?.busy&&paced(a)){
   a.reached??=n=>{
    if(n.y!=null)a.deckY518=n.y;
    if(n.jump)beginJump(a.air,town?.bar?.jump(a.id),a)
   };
   const heading=a.walk.step(p,dt,a.reached);
   if(heading!=null)t.yaw=heading;
   a.travel=Math.max(0,a.travel-dt);
   if(!footing(p.x,p.z,p.y)&&!(a.sea!=='idle'&&(seaFloor(p.x,p.z)||support(p.x,p.z,p.y)))){a.walk.clear();p.x=t.x;p.z=t.z}
  }else{
   if(!paced(a))a.walk?.clear();
   const w=a.travel>0?Math.min(1,dt/a.travel):1;
   a.travel=Math.max(0,a.travel-dt);
   const nx=approach(p.x,t.x,w),nz=approach(p.z,t.z,w);
   if(footing(nx,nz,p.y)){p.x=nx;p.z=nz}else{p.x=t.x;p.z=t.z}
  }
 }
 // Rungs pass at an even rate, however unevenly the heights arrive.
 const climbRate=(a,gap,dt)=>{
  const v=clamp(gap*11,-4.6,4.6);
  a.climbV=approach(a.climbV||0,v,1-Math.exp(-dt*16));
  return gap>0?clamp(a.climbV*dt,0,gap):clamp(a.climbV*dt,gap,0)
 };
 let retrySound136=0;
 function body(a,dt,self){
  if(self&&a.model?.group?.userData?.arenaLocal124)return false;
  const p=a.position,t=a.target;
  const on29=!room&&(self?board.active:a.h29?.[0]===1);
  const motion29=on29||!room&&(self?board.coasting:a.h29?.[0]===2);
  const outside=!self&&room?.preview;
  const pool=!outside&&room?.deck20,arrival=pool&&pool.wet(p);
  let pose=arrival?'swim':pool?'idle':(self?surf?.pose:a.sea)||'idle',wet=waterPose(pose);
  // The change to swimming arrives ahead of the paced position. Keep
  // wading until the figure is in water deep enough to lie down in.
  if(!self&&!pool&&pose==='swim'&&a.waded&&a.walk?.busy&&!a.deep517&&shoreDepth(p.z-coastRise689(p.x))<.9){pose='wade';wet=false}
  if(!self)a.waded=pose==='wade'&&a.edgeY==null;
  // Depth arrives with each packet. Sink over the same interval as x and z.
  if(!self)a.sink517=pose==='swim'?approach(a.sink517??(a.received<0?a.deep517||0:-Math.max(0,p.y)),a.deep517||0,Math.min(1,dt/Math.max(.001,a.travel+dt))):null;
  const arc=self&&surf?.sea.diving,edgeY=!self&&a.edgeY!=null;
  // The signed band says whether a peer on the edge is climbing or falling.
  const falling=edgeY&&a.fall23;
  // A swimmer's datum moves from the hips to the feet as the climb starts.
  if(edgeY){a.air.flying=falling;a.air.prep704=a.air.ready704=0;a.air.onProp=false}
  // Use the vehicle's real support plane. On other screens use the height
  // from the movement sample, since decorative traffic runs on local clocks.
  const riding=self&&a.car21?.onTop;
  const passenger=!self&&!room&&p.z< -17.95&&p.z> -27.15&&
   a.deckY518>.61&&a.deckY518<1.85&&!t.moving&&!(a.air.flying&&a.air.v>0);
  const floor=motion29?[self?m.y:a.deckY518,'deck']:riding? a.car21.onTop:passenger?[a.deckY518,'street',true]:pool&&self&&pool.climbing?[pool.level(m),'wood']:pool&&self&&arrival?[pool.level(p),'water']:pool?(room.surface(p.x,p.z,self?p.y:a.deckY518)??[p.y,'wood']):edgeY?[a.edge23===false&&!falling?a.edgeY:falling?approach(p.y,a.edgeY,a.travel>0?dt/(a.travel+dt):1):p.y+climbRate(a,a.edgeY-p.y,dt),'wood']:
   arc?[surf.sea.flightBed??0,wet?'water':'sand']:self&&surf?.sea.wet?[surf.sea.level,'sand']:
   pose==='wade'?[-Math.min(swimDepth,shoreDepth(p.z-coastRise689(p.x))),'sand']:
   pose==='swim'?[-(a.sink517||0),'water']:pose==='atv'?[0,'sand']:
   wet?[0,'water']:outside?street.support(p.x,p.z,a.deckY518??p.y):support(p.x,p.z,a.deckY518??p.y)||surface(p.x,p.z,p.y)||[p.y,'sand'];
  a.edge23=edgeY&&!falling;if(!a.edge23)a.climbV=0;
  const dist=passenger?0:Math.hypot(p.x-a.lastX,p.z-a.lastZ);
  // Leaving a bench or low rail is a short fall. Stairs keep their
  // continuous ramp, and the airborne capsule never snaps to a lower top.
  if(!motion29&&!riding&&!passenger&&!a.air.flying&&(a.air.onProp?a.air.y>floor[0]+.12:a.air.y>floor[0]+.28)&&!wet&&!arc&&!pool&&!edgeY){
   a.air.flying=true;a.air.prep704=a.air.ready704=a.air.v=a.air.age=a.air.land=0
  }
  a.air.onProp=!!floor[2];
  const overhead=floor[2]?floor[0]-((outside?street.surface:surface)(p.x,p.z,p.y)?.[0]??floor[0]):0;
  // Once the jumper has cleared the top guard, the pool is the next
  // floor. The balcony lip underfoot must never become a low ceiling.
  const space=a.air.flying&&!wet&&!arc&&!(self&&pool?.carrying)?(outside?street.headroom:headroom)(p.x,p.z,p.y)-overhead:Infinity;
  const available=Math.max(0,space-(a.model?.clearance||2.22));
  let landed;
  if(motion29){
   if(!self){
    a.air.y=approach(p.y,a.deckY518,Math.min(1,dt/Math.max(.001,a.travel+dt)));
    a.air.flying=!on29;a.air.land=a.air.lift=a.air.v=0
   }
   landed=self&&board.landed
  }else if(pool&&!self&&Number.isFinite(a.deckY518)&&town.validTerrace20({x:p.x,z:p.z,y:a.deckY518})){
   // House visitors receive the actual pool depth and jump height.
   const y=approach(p.y,a.deckY518,Math.min(1,dt/Math.max(.001,a.travel+dt)));
   const lift=Math.max(0,y-floor[0]);
   landed=a.air.flying&&lift<.07;a.air.flying=lift>.07;
   // The packets already contain the sender's crouch. Nothing counts
   // down a local one here, which would hold the body still in the air.
   a.air.prep704=a.air.ready704=0;
   a.air.v=dt?(y-p.y)/dt:0;a.air.lift=lift;a.air.y=y;a.air.age=a.air.flying?a.air.age+dt:0
  }else if(falling){
   const step=floor[0]-p.y,v=dt?step/dt:0;
   a.air.v=approach(a.air.v||0,v,1-Math.exp(-dt*14));a.air.y=floor[0];a.air.lift=Math.max(.2,floor[0]);a.air.age=(a.air.age||0)+dt;landed=false
  }else landed=integrateJump(a.air,dt,floor[0],floor[0]+available);
  if(pool){
   const immersed=floor[1]==='water'&&a.air.y<=pool.oy-.035;
   pose=immersed?'swim':self&&pool.climbing?'wade':'idle';wet=immersed||pose==='wade';
   if(!self)a.sea=pose;
   if(immersed)a.kind=null
  }
  if(landed&&a.air.glide){a.air.land=0;a.air.glide=false}
  p.y=a.air.y;a.lastX=p.x;a.lastZ=p.z;
  const turn23=delta(a.face,t.yaw)*(1-Math.exp(-dt*(self&&tools173.scanning?7.5:15)));
  // A swimmer rolls through a turn. The heading of travel is immediate.
  a.face+=pose==='swim'&&!a.air.flying?clamp(turn23,-7.2*dt,7.2*dt):turn23;a.pivot.rotation.y=Math.PI-a.face;
  const step=self&&town?.entering?town.entrySpeed*dt:self&&facade516?.entrySpeed?facade516.entrySpeed*dt:dist>(motion29||isRide12(pose)?11:.75)?0:dist;
  const speed=dt>0?Math.min(step/dt,motion29?21:isRide12(pose)?13.4:JOG_SPEED*1.2):0;
  a.speed=approach(a.speed,speed,1-Math.exp(-dt*(self?22:12)));
  // Ignore the tail of peer interpolation. Require both their movement
  // flag and perceptible travel before cancelling a standing gesture.
  const stepping132=self?speed>.001:t.moving&&speed>.015;
  if(!self&&a.kind&&(a.air.flying||stepping132))a.kind=null;
  if(self&&a.kind==='cast'&&a.elapsed<.87&&a.elapsed+dt>=.87)audio.cue?.('land');
  transition(a,dt);
  // Remote 'moving' can lag its final movement packet. Judge the
  // avatar by its actual displacement. A standing emote can yield to a
  // celebration without cancelling another person's game or fishing.
  const dancing=!motion29&&pose==='idle'&&!isFishing(a.kind)&&!a.air.flying&&!stepping132&&a.speed<.30&&step<.018;
  const dance=dancing?vaultStation.dance(self?p:t,self):-1;
  if(a.avatar?.island70){
   if(a.model?.group.userData.avatar70){
    a.model.group.userData.pet70=null;delete a.model.group.userData.paw153;
   }
   if(!self&&distant70(a)!==a.far70)attach(a,{}).catch(()=>{})
  }
  const lessonTime=dancing&&!a.kind&&!current&&dance<0?town?.dogs.gesture?.(a,time):undefined;
  if(lessonTime!=null)a.model?.act('train',lessonTime);
  else a.model?.act(self&&current?current.state:dance>=0?'dance':!self&&a.walk?.busy?null:a.kind||null,dance>=0?dance:a.elapsed||0);
  const low=dance<0&&pose==='idle'&&t.crouching&&!a.air.flying&&!a.kind&&!(self&&(current||town?.entering));
  a.low=approach(a.low||0,+!!low,1-Math.exp(-dt*13));
  if(a.low<.001)a.low=0;
  if(a.model?.group)a.model.group.userData.under516=pose==='atv'?clamp((street.entranceWidth(p.z)+3.5-Math.abs(p.x))*.4,0,1):0;
  // Pitch the rig about its centre, not the collision capsule. Measure depth
  // per second so the dive looks the same on a phone and at 144 Hz.
  if(a.model?.group){
   const data=a.model.group.userData;
   const recoil=a.punchRecoil669?.place===1?null:a.punchRecoil669,recoilAge=recoil&&(Date.now()-recoil.at)/1000;
   if(recoil&&recoilAge<(recoil.wet?2.27:4.02)&&!wet&&!recoil.wet&&!a.air.flying){
    const y=a.pivot.rotation.y;
    data.recoil669={age:recoilAge,retaliation:true,
     forward:recoil.dx*Math.sin(y)+recoil.dz*Math.cos(y),
     side:recoil.dx*Math.cos(y)-recoil.dz*Math.sin(y)}
   }else if(recoil){
    delete data.recoil669;
    if(recoilAge>=(recoil.wet?2.27:4.02))delete a.punchRecoil669
   }
   if(!self){
    const punch=a.punchPose667;
    if(punch&&punch.age<.66&&!wet&&!a.air.flying){
     data.nudge25=punch;
     a.pivot.rotation.y=punch.facing
    }else if(data.nudge25?.punch)delete data.nudge25
   }
   // A new rider or a swapped rig has no board state until surf.peer runs.
   if(!self&&isRide12(pose)&&!data.ride518){try{surf?.peer(a,pose,time)}catch{}}
   data.climbProgress=self?pool?.progress||surf?.sea.progress||0:a.climbStart!=null?clamp((time-a.climbStart)/.93,.01,.90):0;
   data.ladder23=data.climbProgress&&!pool?onLadder23(p.x,p.y,p.z,a.ladder23??={}):null;
   data.missionPose=self&&!motion29?job?.palm||prop25(pose,dt,time):null;
   shoreline.pose(a,dt,pose,landed,arc,(room&&!outside)||(self&&job?.dive),floor,dist,pool,outside?null:room);
   if(pose!=='atv'&&pose!=='ski'&&pose!=='rescue'&&pose!=='sail'&&Number.isFinite(data.missionPose?.angle)){
    // Turn to the work, and turn back from wherever it left us.
    a.job23??=a.face;
    a.job23+=clamp(delta(a.job23,Math.PI-data.missionPose.angle)*(1-Math.exp(-dt*11)),-7*dt,7*dt);
    a.pivot.rotation.y=Math.PI-a.job23
   }else if(a.job23!=null){a.face=a.job23;a.job23=null;a.pivot.rotation.y=Math.PI-a.face}
   if(pose!=='swim'||a.air.flying){
    a.swimSample=null;data.dive517=0;
   }else{
    const d=pool?Math.max(0,pool.waterY-p.y):self?surf.sea.depth:a.sink517||0;
    const last=a.swimSample??(self?0:d);
    const smoothed=self?d:approach(last,d,1-Math.exp(-12*dt));
    a.swimSample=smoothed;
    const vertical=dt>0?clamp((smoothed-last)/dt,-3.5,3.5):0;
    const move=Math.atan2(vertical,Math.max(1.2,a.speed));
    // Face up a little when treading at the surface. Keep the head
    // clear of the seabed as a dive flattens out.
    const tread=d<.35?-.17*(1-clamp(d/.35,0,1))*(1-clamp(a.speed/2,0,1)):0;
    const bottom=(pool?1.71:shoreDepth(p.z-coastRise689(p.x)))-d;
    const limit=clamp((bottom-.40)*1.4,.19,1.22);
    const target=clamp(move+tread,-1.22,limit);
    data.dive517=approach(data.dive517||0,target,1-Math.exp(-dt*11))
   }
  }
  // The hover deck and rider use the same gradient on both clients.
  const rig29=a.model?.group?.userData;
  if(rig29&&on29){
   const stance=a.stance29??={mode:1,stance:1,sovereign130:true,pitch:0,bank:0};
   trimSovereign130(stance,p,a.pivot.rotation.y,dt,a.air.flying);
   stance.speed=self?board.speed:a.speed;
   stance.steer=clamp(delta(a.face,t.yaw),-.8,.8);
   stance.lean=stance.steer*.4;
   const low=self?board.under:belowPier30(p.x,p.z,p.y);
   stance.duck30=low?1:(stance.duck30||0)*Math.exp(-dt*11);
   rig29.ride518=stance
  }else if(rig29&&a.stance29&&rig29.ride518===a.stance29)delete rig29.ride518;
  a.model?.surf?.(on29?'surfboard':(self&&job?.dive)||wet&&a.air.flying?'idle':pose==='sail'?'ski':pose,time);
  // A tiny interpolation correction should not reset the dance rig.
  tools173.pose(a);wheelActor(a,dt);town?.amenities?.pose(a,dt);
  try{surf?.voyage?.pose25?.(a,pose,time,dt)}catch(e){reportFault713('mission',e,'voyage_pose')}
  water673?.pose(a);
  stage14(a,dt);
  const runner6812=tidal?.pre(a);
  const flight674=runner6812||mobility682?.pre(a)||launch674?.pose(a);
  if(self)tools42?.prepare();else tools42?.pre722(a,dt);
  const mark14=a.stage14,staged14=mark14?.pace||self&&job?.palm?.pace||0;
  // The laser gallery steers its own runner, here and on other screens.
  const lane14=self?current?.gait14:a.lane14;
  const contact=lane14?a.model?.update(dt,lane14.walk*dt,lane14.walk,lane14.air,lane14.low):a.model?.update(dt,flight674?flight674.walk*dt:mark14?.pace?mark14.step:staged14?staged14*dt:dance>=0?0:step,flight674?flight674.walk:pose==='swim'?Math.max(a.speed,2.6*Math.abs(a.model?.group?.userData?.dive517||0)):staged14||a.speed,runner6812?.air||(flight674?.deck52&&flight674.air)||a.air,a.low);
  tools173.visual(a);
  if(a.model){
   if(has(fishing,a.kind)&&!a.line)a.line=rod(a.pivot);
   if(a.line){
    const rank=self?rodTier:peerRods.get(a.id)||1;
    a.line(a.kind,a.elapsed,a.model,a.striped?-rank:rank)
   }
  }
  if(self)tools42?.pose(dt,yaw,pitch);else tools42?.pose722(a,dt);
  deck.pose(a,self,a.h29,dt,!room&&!current&&!tour&&!arcade&&a.pivot.visible);
  a.spot.visible=!motion29&&!wet&&(!!room||floor[0]===0||floor[0]===3.15||charterDeck(p.x,p.z));
  a.spot.rotation.x=-Math.PI/2;a.spot.position.set(0,.019-a.air.lift+(a.tide14?.ground||0),0);
  a.spot.scale.setScalar(1-.18*Math.min(1,a.air.lift));
  if(self){
   m.y=p.y;
   if(landed&&a.car21?.carrier)input.cancelRun?.();
   // A temporary audio allocation failure is local to the mixer. In
   // particular, it must not restart a ride or block the next input frame.
   if(time>=retrySound136)try{
    if(landed&&wet)audio.splash?.();
    if(!motion29&&!tidal?.running()&&!wet&&(landed||contact&&!a.air.flying&&!a.air.land))audio.step(floor[1],a.speed,landed);
    const ride=surf?.patrol;
    const activity=!room&&!tour&&(ride?.vehicle==='atv'||ride?.vehicle==='surfboard'&&!ride.state?.boardStep)?ride.vehicle:null;
    audio.tick(p.x,p.z,current?.state?.id,isFishing(a.kind),!room&&!tour&&!wet,!town?.offPets,!room&&surf?.sea.swim()?surf.sea.depth:0,surf?.voyage.gear,tidal?.busy()?'tidal':shores?.playing?'golf':activity,tools42?.towPower||0);
   }catch(error){retrySound136=time+1;reportFault713('mission',error,'sound_mix')}
  }
  return landed
 }
 // Full opacity from the Boardwalk arch to the far dock, including
 // the camera boom. Private rooms and balcony projections keep their limits.
 const labels=[],tagOrder11=[],reserveSigns32=signBounds32();
 function tags(onlyLaser=false){
  const w=width,h=height;labels.length=0;tagOrder11.length=0;
  const sign=beach?.signBounds(cam,w,h);if(sign)labels.push(sign);
  // A single conservative bound for each remote rig including equipped pieces.
  const sx=1/cam.projectionMatrix.elements[0],sy=1/cam.projectionMatrix.elements[5];
  const padX=1.9*Math.hypot(1,sx),padY=1.9*Math.hypot(1,sy);
  for(const a of crowd){
   if(onlyLaser&&!a.laserVisible)continue;
   // Include the badge in label measurement and bubble collision handling.
   const talking=!a.view&&!window.hall516?.inside&&!!window.vSpeaking66?.(a===player?'local':a.id);
   if(talking!==!!a.talking){a.talking=talking;nameplate(a)}
   a.anchor=null;const tag=a.tag,p=a.pivot.position;
   if(!tag)continue;
   if(!a.model||window.hall516?.inside){tag.style.display='none';continue}
   B.copy(p);B.y+=1.1;B.applyMatrix4(cam.matrixWorldInverse);
   if(a!==player)a.pivot.visible=B.z<1.9&&Math.abs(B.x)<padX-B.z*sx&&Math.abs(B.y)<padY-B.z*sy;
   if(!a.pivot.visible){tag.style.display='none';continue}
   B.copy(p);B.y+=a.sea==='kayak'||a.model?.group?.userData.ride518?.tandem?1.48:a.sea==='ski'||a.sea==='surfboard'||a.sea==='rescue'||a.sea==='sail'?1.96:waterPose(a.sea)&&!a.air.flying?(a.sea==='paddle'?1.13:.8):(a.model?.height||1.8)*(a.sit14?1-.44*a.sit14.amount:a.model?.action70==='sit'?1-.44*Math.min(1,a.model.progress70/.8):a.kind==='sit'?1-.44*Math.min(1,a.elapsed/.73):1)+.22-.38*(a.low||0);
   const cycle=a.model?.group?.userData.cycle682;
   if(cycle){
    B.y=p.y+(cycle.passenger?2.15:2.02);
    if(cycle.passenger){B.x-=.64*Math.sin(cycle.yaw);B.z+=.64*Math.cos(cycle.yaw)}
   }
   const d=cam.position.distanceTo(B),publicPeer=a!==player&&!room&&!a.view;
   const sail=a.model?.group?.userData.mount673?.side===0;
   const opacity=sail&&(d<126||water673?.parasailing())?1:publicPeer?clamp((108-d)/18,0,1):clamp((36-d)/9,0,1);
   const blocked=!opacity||!sail&&(!a.view||room)&&fraction(cam.position,B,0)<.995;
   B.project(cam);
   if(blocked||!a.model||B.z>1||B.z< -1||Math.abs(B.x)>1||Math.abs(B.y)>1){tag.style.display='none';continue}
   if(a!==player&&!a.view)watch518.label(a,watch518.can(a.id)&&!watch518.active);
   a.labelDistance11=d;a.labelX11=w*.5*(1+B.x);a.labelY11=h*.5*(1-B.y);
   tag.style.display='block';tag.style.opacity=String(opacity);
   tagOrder11.push(a)
  }
  // Reserve space for nearby names and speakers before the distant dock.
  // Use a separate ordering so label overlap never changes simulation order.
  tagOrder11.sort((a,b)=>Number(!!b.talking)-Number(!!a.talking)||a.labelDistance11-b.labelDistance11);
  for(const a of tagOrder11){
   const tag=a.tag,d=a.labelDistance11;
   if(!a.mid||a.screenWidth11!==w){a.screenWidth11=w;a.mid=tag.offsetWidth/2;a.labelHeight=tag.offsetHeight}
   const mid=a.mid;
   const x=clamp(a.labelX11,mid+5,w-mid-5),l=x-mid,r=x+mid;
   let b=a.labelY11,t=b-a.labelHeight;
   for(let j=0;j<labels.length;j++){
    const hit=labels.find(q=>l<q.r+4&&r>q.l-4&&b>q.t-4&&t<q.b+4);
    if(!hit)break;
    b=hit.t-5;t=b-a.labelHeight
   }
   if(t<2||b>h){tag.style.display='none';continue}
   if(a.speech)a.anchor=[x,t,d];
   labels.push({l,r,t,b});tag.style.transform='translate3d('+Math.round(l)+'px,'+Math.round(t)+'px,0)' 
  }
 }
 function laserPeer661(id,v){
  const a=others.get(String(id));
  if(!a)return;
  if(!v){a.laser661=null;return}
  if(!Array.isArray(v)||v.length!==10||!v.every(Number.isInteger))return;
  const old=a.laser661;
  a.laser661={v,since:time,previous:old&&time-old.since<=.25?old.v:null,
   duration:old?clamp(time-old.since,.065,.15):.106,p:old?.p??null};
 }
 let nextLaserBoard=0;
 function projectLaser661(dt){
  const stand=fair?.stand('laser');if(!stand)return;
  const near=!room&&Math.hypot(m.x-stand.position.x,m.z-stand.position.z)<28;
  if(near&&time>=nextLaserBoard)nextLaserBoard=time+(onLaserBoard()===false?1:35);
  let beam=null;
  for(const a of others.values()){
   a.laserVisible=false;
   const sample=a.laser661;
   if(!near||!sample||time-sample.since>.8||!a.model||!present(a)){if(a.lane14)a.lane14=null;continue}
   const [x,z,lift,face,low,moving,wave,beamZ,type,lane]=sample.v;
   const prevPose=sample.previous||sample.v;
   const phase=clamp((time-sample.since)/sample.duration,0,1);
   const px=approach(prevPose[0],x,phase)/1000,pz=approach(prevPose[1],z,phase)/1000;
   const py=approach(prevPose[2],lift,phase)/1000;
   const p=sample.p??=new T.Vector3(px,.143+py,pz);
   p.x=approach(p.x,px,1-Math.exp(-dt*49));
   p.y=approach(p.y,.143+py,1-Math.exp(-dt*49));
   p.z=approach(p.z,pz,1-Math.exp(-dt*49));
   const pos=a.pivot.position,prev=pos.clone(),rot=a.pivot.rotation.y,visible=a.pivot.visible,shadow=a.spot.visible,previous=restore517;
   restore517=()=>{pos.copy(prev);a.pivot.rotation.y=rot;a.pivot.visible=visible;a.spot.visible=shadow;previous?.()};
   stand.localToWorld(pos.copy(p));a.pivot.rotation.y=stand.rotation.y+face/100;
   a.spot.visible=lift<24;a.pivot.visible=true;a.laserVisible=true;
   const run14=a.lane14??={walk:0,air:null,low:0,age:0};
   run14.age=lift>0?run14.age+dt:0;run14.walk=moving?2.9:0;run14.low=low/100;
   run14.air=lift>0?{age:run14.age,lift:lift/1000,v:4.247-10.486*run14.age,land:0,flying:true}:null;
   if(run14.air&&a.model.group.userData.avatar70)leapClock(a,run14.air,moving?2.9:0,10.486);
   if(!crowd.includes(a))crowd.push(a);
   if(!beam&&wave)beam=[x,z,lift,face,low,moving,wave,Math.min(-90,beamZ+Math.round((time-sample.since)*3300)),type,lane]
  }
  stand.userData.laser.watch(beam)
 }
 const touchPrompt=window.matchMedia?.('(pointer:coarse)');
 function bubbles(){
  if(player.speech&&!player.tag){
   const p=player.pivot.position;
   B.copy(p);B.y+=(player.model?.height||1.8)+.22;B.project(cam);
   player.anchor=player.pivot.visible?[width*.5*(1+B.x),height*.5*(1-B.y),0]:null
  }
  // A passenger can be far outside the ordinary chat radius or have
  // no nameplate. Project the *posed* seat, never the launch location.
  for(const a of crowd){
   if(!a.speech||a.model?.group?.userData.mount673?.side!==0||!a.pivot.visible)continue;
   B.copy(a.pivot.position);B.y+=(a.model.height||1.8)+.22;
   if(!water673?.parasailing()&&cam.position.distanceTo(B)>126)continue;
   B.project(cam);
   if(Math.abs(B.x)>1||Math.abs(B.y)>1||Math.abs(B.z)>1){a.anchor=null;continue}
   a.anchor=[a.anchor?.[0]??width*.5*(1+B.x),a.anchor?.[1]??height*.5*(1-B.y),0,true]
  }
  layoutSpeech(crowd,width,height,labels)
 }
 let offset=0,resizeDisplay,hallBuffer517=false;
 let punchTilt=0,punchLookUntil=0,jumpFraming672=0;
 const sideView=new T.Vector3(),peerChest=new T.Vector3();
 // The Beach House camera follows this client's rendered controller only.
 // Dampen the target before tracing the boom so a shortened boom still
 // obeys walls and ceilings. Never interpolate across an entry or warp.
 const houseFocus23=new T.Vector3();
 function easeHouseFocus23(dt){
  if(!boom||town.entering||houseFocus23.distanceToSquared(D)>.81)houseFocus23.copy(D);
  else houseFocus23.lerp(D,1-Math.exp(-dt*27));
  D.copy(houseFocus23)
 }
 // Glide from the walking view to the chase view, and back, while the
 // rider gets on or off. Steering and look input stay live throughout.
 const lastEye=new T.Vector3(),mountEye=new T.Vector3(),lastAim=new T.Quaternion(),mountAim=new T.Quaternion();
 let mountCut=1,mountRide=false;
 function mountView(dt){
  const aboard=!!mobility682?.riding(player);
  // A room correction can turn the rider around in one frame. Ease that too.
  const turned=aboard!==mountRide||aboard&&cam.position.distanceTo(lastEye)>.7+25*dt;
  mountRide=aboard;
  if(turned||player.model?.mounting?.fresh){mountEye.copy(lastEye);mountAim.copy(lastAim);mountCut=0}
  if(mountCut>=1)return;
  mountCut=Math.min(1,mountCut+dt/.7);
  const k=1-mountCut*mountCut*(3-2*mountCut);
  if(cam.position.distanceToSquared(mountEye)>196){mountCut=1;return}
  // Orbit the rider. A straight line could pass through their head.
  const p=player.position,ax=mountEye.x-p.x,az=mountEye.z-p.z,bx=cam.position.x-p.x,bz=cam.position.z-p.z;
  const from=Math.atan2(bx,bz),angle=from+delta(from,Math.atan2(ax,az))*k,reach=approach(Math.hypot(bx,bz),Math.hypot(ax,az),k);
  cam.position.set(p.x+reach*Math.sin(angle),approach(cam.position.y,mountEye.y,k),p.z+reach*Math.cos(angle));
  cam.quaternion.slerp(mountAim,k);cam.updateMatrixWorld()
 }
 // mobile() selects a compact layout even in a narrow desktop window
 // or on a touchscreen PC. Only mobile devices use phone frame pacing.
 const phonePacing132=!!(navigator.userAgentData?.mobile||navigator.userAgentData?.platform==='Android'||
  /iPhone|iPad|iPod|Android|Mobile/i.test(navigator.userAgent)||
  navigator.maxTouchPoints>0&&(/Mac/.test(navigator.platform)||/Macintosh/.test(navigator.userAgent)));
 let nextPaint=-Infinity,lastInterval124=-1,lastMenuTick124=-Infinity,lastMenuOpen132=false;
 // Avoid submitting a full boardwalk scene on every refresh behind an
 // idle dialog. Input, catalog thumbnails and UI use independent loops.
 function idleMenu39(){
  if(!hostPaused||watch518?.active||current||tour||arcade||job||spin||itemStage517?.active140()||
     vaultStation.viewing22||player.air.flying||player.kind||town.entering||tools173.flying||tools173.scanning||
     race.competing||tidal.busy()||water673.busy()||launch674.busy()||mobility682.busy()||
     board.active||board.coasting||surf.wet||surf.patrol.riding||surf.voyage.riding||
     window.hall516?.inside||previewFrames.queued())return false;
  return !room
 }
 let latestPickup12=0,velocityZoom12=0,eye518=0;
 const view651={until:0,orbit:0};
 const rest651={elapsed:0,manual:false};let seatMoved14=false;
 function schedule23(){
  if(frame==null&&!dead&&!signal.aborted)frame=requestAnimationFrame(tick)
 }
 // Report only the error and module locations. Never send a URL, input
 // object, player name, stack arguments, browser fingerprint or auth data.
 const lastFault713=new Map();
 function reportFault713(activity,error,phase='frame'){
  try{
   const now=Date.now(),key=activity+'/'+phase;
   if(now-(lastFault713.get(key)||0)<10000)return;
   lastFault713.set(key,now);
   const message=String(error?.message||'Activity failed')
    .replace(/(?:https?|wss?|blob|data):\S+|\S+@\S+|[\w-]{24,}|(?:bearer|token|password|secret|key)\b.*$/gi,'[redacted]')
    .replace(/[^\x20-\x7e]/g,' ').slice(0,180);
   const stack=Array.from(String(error?.stack||'').matchAll(/(?:^|\/)([\w.-]+\.(?:js|html))(?:\?[^:\s)]*)?:(\d+):(\d+)/gm),
    x=>x[1]+':'+x[2]+':'+x[3]).slice(0,5).join(' ');
   const name=['RangeError','TypeError','ReferenceError','SyntaxError','Error'].includes(error?.name)?error.name:'Error';
   const ua=navigator.userAgent,device=/iPhone|iPad|iPod/.test(ua)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1?'ios':/Android/i.test(ua)?'android':'desktop';
   const body=player.avatar?.island70;
   const info={p_event:crypto.randomUUID(),p_build:typeof TYD_BUILD==='string'?TYD_BUILD:'202612310432',
    p_device:device,p_activity:activity,p_phase:phase,p_avatar:body?(body.body==='female'?'female':'male'):'classic',
    p_message:name+': '+message,p_stack:stack};
   console.error('[Boardwalk] '+activity,info.p_message,stack);
   const sendReport=async()=>{
    for(let n=0;n<2;n++){
     if(n)await new Promise(resolve=>setTimeout(resolve,1500));
     if(signal.aborted)return;
     try{const res=await shopRpc17('bw_activity_fault713',info);if(!res?.error)return}catch{}
    }
    console.warn('Activity report unavailable')
   };
   void sendReport()
  }catch{console.warn('Activity report unavailable')}
 }
 // Catch only the active owner's callback. A failed visit, renderer or
 // unrelated world subsystem must not be mistaken for a failed activity.
 function activityFault712(name,error,exit){
  const activity=name==='Tour'?'tour':name==='Spectating'?'spectator':current?'arcade':'mission';
  reportFault713(activity,error,activity==='arcade'?String(name).replace(/[^a-z0-9_-]/gi,'').slice(0,24)||'court':'frame');
  try{exit()}catch(e){reportFault713(activity,e,'exit')}
  if(!dead&&!signal.aborted){
   try{notice173('Activity interrupted. Please try again.')}catch(e){reportFault713(activity,e,'notice')}
  }
 }
 let nextPickup737=0;
 function restoreFrame712(){
  try{tidal?.restore()}catch(e){reportFault713('rush',e,'restore')}
  try{mobility682?.restore()}catch(e){reportFault713('mission',e,'mobility_restore')}
  try{launch674?.restore()}catch(e){reportFault713('mission',e,'launch_restore')}
  try{water673?.restore()}catch(e){reportFault713('mission',e,'water_restore')}
  const undo=restore517;restore517=null;
  try{undo?.()}catch(e){reportFault713('mission',e,'activity_restore')}
 }
 let ready134=null,drawn134=0,waterView136=false,travelAt136=-Infinity,eyeX136=0,eyeZ136=0;
 function travel136(){
  if(!mobileDisplay||!ready134||performance.now()-travelAt136<5000)return;
  travelAt136=performance.now();eyeX136=cam.position.x;eyeZ136=cam.position.z;
  try{previewFrames.discardPrepared();ready134.travel()}
  catch(error){reportFault713('mission',error,'prepare_view')}
 }
 let shores=null,loadingShores=false,afterRetry=0,golfBuild143
 function golfFrame(preload=false){
  if(!golf142||signal.aborted)return
  if(shores){try{shores.frame()}catch(e){shores.dispose();shores=null;afterRetry=performance.now()+5000;console.warn('Golf paused',e.message)}return}
  if(loadingShores||performance.now()<afterRetry||!preload&&!golf142.pending?.()&&Math.hypot(Math.max(0,Math.abs(m.x-82)-28.1),Math.max(0,Math.abs(m.z+72.5)-45.17))>74)return
  loadingShores=true
  const canOpen=()=>!dead&&!room&&!current&&!arcade&&!safeWindow676()&&!job&&!spin&&!tour&&!race?.competing&&!isFishing(player.kind)&&!town.training&&!town.petLesson&&!mobility682?.busy()&&!tidal?.busy()&&!launch674?.busy()&&!board.active&&!surf.patrol.riding&&!surf.voyage?.riding&&!tools173.flying&&!tools42?.towing()
  const enter=async()=>{
   if(!canOpen()||golf142.protected?.())return false
   if(water673?.busy()&&!water673.leaveForGolf())return false
   if(!canOpen())return false
   input.cancelRun?.();input.stand();return true
  }
  // Share one position with the movement controller and the room. The tee
  // placement must be sent ahead of readiness on the same ordered socket.
  const place=(x,z,heading)=>{
   if(!relocate({x,z,y:summitBase(z)}))return false
   if(Number.isFinite(heading)){m.yaw=player.face=heading;player.pivot.rotation.y=Math.PI-heading}
   player.position.set(m.x,m.y,m.z);player.pivot.position.copy(player.position)
   onMove(snapshot(),true);return true
  }
  // A course spawn is initially supported by the coarse hill. Once the
  // survey arrives, validate the original contact before the first step.
  // A late download must never rewind someone who has already moved.
  const settleCourse=()=>{
   if(signal.aborted||dead||room||!summitPlot(m.x,m.z)||player.air.flying||
      shores?.playing||board.active)return;
   const initial=preload&&m.x===me.x&&m.z===me.z&&Number.isFinite(me.y);
   const y=initial?me.y:m.y;
   const g=street.support(m.x,m.z,y);
   if(g&&Math.abs(g[0]-m.y)<.001&&street.valid(m.x,m.z,g[0],player.model?.clearance))return;
   if(!initial&&street.valid(m.x,m.z,m.y,player.model?.clearance))return;
   if(relocate({x:m.x,z:m.z,y})){
    player.position.set(m.x,m.y,m.z);player.pivot.position.copy(player.position)
   }
  };
  golfBuild143=import('./golf/boardwalk.js').then(({dock})=>dock({scene,cam,renderer,me,m,player,signal,prefs,others,afterGolfCamera:()=>{tags();bubbles()},watching:()=>!!watch518?.active,remoteGolf:id=>others.get(id),adapter:golf142,enter,place,canOpen,deadzone:()=>prefs.deadzone/100,lite:prefs.light}))
   .then(value=>{shores=value;settleCourse()}).catch(e=>{afterRetry=performance.now()+6500;console.warn('Golf will retry',e.message)}).finally(()=>loadingShores=false)
 }
 function draw124(){
    const releaseBuffers=streamFrame124(scene);
    let releaseReady;
    try{
     const at134=performance.now();
     if(ready134!==false&&!releaseBuffers&&!current)try{
      ready134??=player?.model&&streetShop17?readyWorld134({renderer,scene,cam,signal,at:()=>m,extra:(me,range)=>room?[]:streetShop17?.rooms134(me,range)||[]}):null;
      releaseReady=ready134?.frame((at134-drawn134)/1000)
     }catch(e){ready134=false;reportFault713('mission',e,'prepare_view')}
     drawn134=at134;
     try{tools42?.capture133(renderer)}catch(e){reportFault713('mission',e,'photo');renderer.resetState()}
     golfFrame();renderer.render(scene,cam)
    }
    catch(error){
     if(!streetShop17?.drawingCity691())throw error;
     console.warn('City N Surf frame',error);
     try{renderer.resetState()}catch{}
     streetShop17.recoverCity691()
    }finally{try{releaseReady?.()}finally{releaseBuffers?.()}}
 }
 // A temporary frame failure must not tear down the room, account, or
 // inventory. Isolate the active gadget before retrying a repeated failure.
 let misses134=0,retry134=0,screen134=null,shopRetry134=0;
 function clearRetry134(){
  clearTimeout(retry134);retry134=0;screen134?.remove();screen134=null;misses134=0
 }
 signal.addEventListener('abort',clearRetry134,{once:true});
 function retryFrame134(error){
  if(dead||signal.aborted)return;
  if(recovering517?.())return schedule23();
  misses134++;
  reportFault713('mission',error,'world_frame');
  try{renderer.resetState()}catch{}
  const equipmentFault=/\b(?:tech42|peer-tech722|tech-art42|tech-tricks133|jetty-motion130|grips|jetty-130)\.js\b/.test(String(error?.stack||''));
  if(misses134===2&&equipmentFault&&tools42?.key){
   try{tools42.pack('Equipment put away. You can use it again from Items.',true)}
   catch(e){reportFault713('mission',e,'equipment_reset')}
  }
  if(misses134>2&&!screen134){
   const panel=screen134=document.createElement('div');
   panel.style.cssText='position:absolute;inset:0;z-index:55;pointer-events:auto;display:grid;place-items:center;align-content:center;gap:14px;background:#0c1c2f;color:#fff;font:600 var(--button691,16px) system-ui';
   panel.setAttribute('role','status');panel.textContent='Resuming your game…';
   const retry=document.createElement('button');retry.className='bw-b';retry.type='button';
   retry.textContent='Retry now';retry.onclick=()=>{clearTimeout(retry134);retry134=0;prev=0;schedule23()};
   panel.append(retry);root.append(panel)
  }
  const delay=misses134<=2?0:Math.min(4000,200*2**Math.min(5,misses134-3));
  clearTimeout(retry134);retry134=setTimeout(()=>{retry134=0;prev=0;schedule23()},delay)
 }
 function tick(now){
  frame=null;
  if(dead||signal.aborted)return;
  try{
  // Allow high-refresh phones to draw every active course frame. The
  // fixed-step runner still advances at 120 Hz on slower displays.
  // Live pier rounds and tours use the window host but draw the world
  // as their foreground. Settings on top of either is still a menu.
  const menuOpen124=hostPaused&&(chatOnly44||!!container.parentNode?.querySelector(
   current||tour?':is(.bw-pan,.bw-win,.bw-modal):not([hidden],.bw513-live,.bw512-tour)':
    ':is(.bw-pan,.bw-win,.bw-modal):not([hidden])'));
  const menu39=menuOpen124&&idleMenu39();
  const paintInterval=menuOpen124?1000/60:phonePacing132?1000/(tidal?.running()||mobility682?.cycling22()?120:60):prefs.limit240?1000/240:0;
  // Keep the fractional remainder across refreshes (including 144/165 Hz).
  // A menu transition must never delay the first gameplay frame.
  if(lastInterval124!==paintInterval){lastInterval124=paintInterval;nextPaint=now;meterStart=-Infinity}
  if(lastMenuOpen132!==menuOpen124){lastMenuOpen132=menuOpen124;meterStart=-Infinity}
  if(prefs.showFps)callbacks132++;
  if(paintInterval&&now+.35<nextPaint)return schedule23();
  nextPaint=(now-nextPaint>paintInterval?now:nextPaint)+paintInterval;
  if(recovering517?.()){prev=now;return schedule23()}
  if(misses134)prev=now-1000/60;
  try{
   // Mouse, keyboard, controller and chat stay on their own input clocks.
   // Keep water and timed effects at 60 Hz. A paused, stationary view can
   // reuse the previous transforms between full simulation updates.
   if(menu39&&now+.35<lastMenuTick124+1000/30){
    water(time+(now-prev)/1000,false);
    newyear27?.(cam,height*(renderer.getPixelRatio?.()||1),{inside:false});
    draw124();
    if(prefs.showFps)countFrame(now);
    return schedule23()
   }
   lastMenuTick124=menu39?now:-Infinity;
   benchDepth131.value=0;
   const sceneDelta=prev?Math.max(0,(now-prev)/1000):0,dt=Math.min(sceneDelta,.09);prev=now;time+=dt;
   if(fitting517&&hallBuffer517!==!!window.hall516?.inside)resizeDisplay();
   if(town?.dogs?.mine&&town.petActivity117?.())town.dismiss117?.();
   vaultStation.begin();
   // Sample the dive clock before positioning the actor. On landing
   // the normal swim controller takes over on this same frame.
   if(job){
    const active=job;
    try{active.frame()}catch(error){
     activityFault712(active.action,error,()=>active.cancel());
     return schedule23()
    }
   }
   if(latestPickup12!==surf.patrol.resetNumber){
    deck.reset();
    latestPickup12=surf.patrol.resetNumber;
    input.resetRide();eye518=view651.until=view651.orbit=velocityZoom12=drive=boom=radius=desired=0;
    yaw=player.face=m.yaw;pitch=.255;player.air=jumpState(0);
    player.lastX=m.x;player.lastZ=m.z;player.speed=0
   }
   syncSafety676(now);water673?.update(dt);launch674?.update(dt);
   const free721=!paused&&!surf.wet&&!surf.sea.wading&&!surf.voyage?.riding&&!surf.patrol.riding&&
    !board.active&&!board.coasting&&!tools173.scanning&&!tools173.flying&&!tools42?.towing()&&
    !room?.deck20?.wet(m)&&!mobility682?.busy()&&!tidal?.busy()&&surf.stage!=='saved';
   let [x,z,dx,dy,jog,jump]=input.poll(dt,mobility682?.driving()?'road682':surf.patrol.vehicle,surf.patrol.state?.boardStep,free721);

   if(shores?.grab)x=z=jump=jog=dx=dy=drive=0;
   tidal?.update(dt,x,z,jump,dx,dy);
   prefs722();
   if(tools42?.tick(dt,x,z,jump,yaw)){x=z=jump=jog=drive=0;input.cancelSprint();input.stand()}
   if(tidal?.busy())x=z=dx=dy=jump=jog=drive=0;
   if(mobility682)yaw=mobility682.step(dt,x,z,jump,yaw);
   const grab=player.punchCatch672,fall=player.punchRecoil669;
   const held=!!(shores?.grab||tidal?.busy()||mobility682?.busy()||launch674?.busy()||water673?.busy()||grab&&Date.now()-grab.at<800||fall&&Date.now()-fall.at<(fall.wet?2220:4020));
   if(held){
    x=z=jog=jump=drive=0;if(!tidal?.busy()&&!mobility682?.busy())input.cancelRun?.();input.stand();player.air.glide=false;
    if(grab&&player.kind)cancelAction()
   }
   if(job?.palm){
    if(jump)job.cancel();
    input.stand();x=z=dx=dy=jog=jump=drive=0
   }else if(job&&(jump||Math.hypot(x,z)>.3))job.cancel();
   // Rise from a seat before the stick or a jump moves the capsule.
   if(town.amenities.brace(x,z,jump)){cancelAction();x=z=jog=jump=drive=0}
   if(town.amenities.look(x,z,dx,dy,jump,dt)){x=z=dx=dy=jog=jump=drive=0}
   tools173.step(dt,x,z,dx,dy,jog,jump);
   if(tools173.flying||tools173.scanning){
    input.stand();jog=jump=0;
    if(tools173.flying)x=z=dx=dy=0;
    else {if(!tools173.looking)dx=dy=0;drive=Math.min(drive,1.7)}
   }
   if((board.active||board.coasting)&&!canRide29()){
    if(board.active)toggleSovereign(true);
    deck.reset()
   }
   const hover29=board.active||board.coasting,wasBoosting29=board.boost;
   if(hover29||player.air.flying||player.kind||town?.entering||current||tour||surf.pose!=='idle')input.stand();
   const changedPose=!!m.crouching!==input.crouching;
   m.crouching=input.crouching;
   if(town?.entering&&(x||z||jump||dx||dy||paused))town.skipEntry();
   const tow727=tools42?.towing();
   if(tow727)dx*=.5;
   yaw=rideYaw651(view651,yaw,m.yaw,dx,dy,surf.patrol,time,dt);
   if(player.kind!=='sit'||room){rest651.elapsed=0;rest651.manual=false}
   else if(!paused&&recline651(rest651,m,player.model?.group.userData.bench,yaw,pitch,dt,dx||dy)){
    yaw=rest651.yaw;pitch=rest651.pitch
   }
   // At the villa railing, looking down eases the camera toward eye level
   // so even a friend standing at the foot of the building can be seen.
   const rail=room?.overlook!=null?
    clamp((m.z-room.overlook+1.32)/.72,0,1)*clamp((-Math.cos(yaw)-.48)/.4,0,1):0;
   // The promenade, beach path, steps and pier form one open sightline.
   // Allow either heading, and carry a raised gaze through a sidestep.
   const plaza516=!room&&m.x>-55&&m.x<-11&&m.z< -11;
   const centralWalk=!surf.wet&&Math.abs(m.x)<23;
   const outerPier674=centralWalk&&m.z>91;
   const lookUp=!surf.patrol.riding&&!room&&(water673?.normal140()||centralWalk||plaza516||newyear27?.live||!surf.wet&&pitch<-.14);
   const arcadeView=!room&&!surf.wet&&m.z>=65.9&&m.z<=96&&Math.abs(m.x)<8.5;
   pitch=clamp(pitch+dy,surf.sea.depth>.1?-1.1:lookUp?(outerPier674?-1.45:-1.21):-.14,arcadeView?1.32:.96+.44*rail);
   const s=Math.sin(yaw),c=Math.cos(yaw);let ax=x*c-z*s,az=x*s+z*c;
   if(tow727){
    // Bend actual travel through the turn, including camera-only towing.
    // One radian takes about 0.87 s. At full thrust this gives a 3.8 m arc radius.
    const n=Math.hypot(x,z),desired=n<.08?yaw:Math.atan2(ax,-az);
    const err=delta(m.yaw,desired),limit=dt*1.15;
    const heading=m.yaw+clamp(err*(1-Math.exp(-7.5*dt)),-limit,limit);
    ax=Math.sin(heading);az=-Math.cos(heading);
    if(n<.08)z=-1
   }
   const streetScene=streetTraffic.get(scene);
   const traffic=!hover29&&!room&&!surf.wet&&streetScene;
   streetScene?.drive(dt,room?null:m,room?null:others,time);
   const car21=player.car21=traffic?.ride;
   if(!car21)streetScene?.ride.clear();
   if(car21?.carrier||car21?.exiting){
    const startX=m.x,startZ=m.z;
    car21.carry(m,player.air,dt,GRAVITY,valid);
    // Only footsteps relative to the platform should drive gait or yaw.
    player.lastX+=m.x-startX;player.lastZ+=m.z-startZ;
    if(car21.exiting){ax=az=jump=drive=0;input.cancelRun?.()}
   }
   const oldX=m.x,oldZ=m.z;
   const pool=room?.deck20,swimming=!!pool?.wet(m),climbing=!!pool?.climbing,poolY=m.y;
   const tookOff=!hover29&&!swimming&&!climbing&&!surf.wet&&surf.pose==='idle'&&!paused&&jump&&!player.air.land&&headroom(m.x,m.z,m.y)+(surface(m.x,m.z,m.y)?.[0]??m.y)>m.y+player.model.clearance+.08&&beginJump(player.air,town?.bar?.active()==='sunset',player);
   // A normal street hop needs enough clearance for the high shuttle
   // roof. Leave jumps over props, arena seats, decks and water unchanged.
   if(tookOff&&car21&&m.z< -17.95&&m.z> -27.15&&m.y<.1)
    player.air.v=Math.max(player.air.v,7.54);
   if(tookOff||ax||az)cancelAction();
   // Spend the five-foot boost over one normal jump. A low ceiling,
   // a landing, water, or a solid wall consumes any blocked distance.
   const air=player.air;
   const ready=(!player.pack17&&hasCape(player.wear))&&!paused&&!current&&!tour&&!arcade&&!town?.entering&&surf.pose==='idle';
   if(tookOff){
    m.jump=(m.jump+1)%10000;
    air.glide=ready
   }
   if(!air.flying||!ready)air.glide=false;
   const boost=air.glide?GLIDE*Math.min(Math.max(0,dt-(air.prep704||0)),Math.max(0,GLIDE_TIME-air.age))/GLIDE_TIME:0;
   const beforeDepth=surf.sea.depth;
   let strokeSpeed65=0;
   if(surf.pose==='paddle'&&!surf.patrol.riding&&player.model?.group){
    const st=player.model.group.userData.missionStroke65??={};
    const effort=paused?0:Math.min(1,Math.hypot(ax,az));
    const pulse=stroke65(st,dt,effort,jog);
    const speed=st.speed65||0;
    strokeSpeed65=st.speed65=speed+((jog?3.16:2.42)*pulse-speed)*(1-Math.exp(-dt*2.35))
   }
   const sprint12=input.takeBoost()&&!held;
   surf.patrol.boost(!paused&&!race.holding19&&sprint12);
   const canClimb=!hover29&&!paused&&(pool?.ladder(m)?'ladder':surf.sea.climbKind);
   if(canClimb&&jump){cancelAction();if(pool)pool.pullUp();else surf.sea.pullUp(ax,az)}
   const vertical=input.swim(!hover29&&!mobility682?.busy()&&(swimming||surf.sea.swim())&&!player.air.flying,surf.patrol.boostLabel,surf.patrol.riding||mobility682?.driving(),!mobility682?.busy()&&!surf.sea.climbing&&canClimb,pool?.climbing||surf.sea.climbing);
   if(pool)pool.vertical(m,paused?0:dt,held?0:jump&&swimming?1:vertical);
   if(!hover29)surf.sea.vertical(paused?0:dt,held?0:jump&&surf.sea.swim()?1:vertical,pitch,paused?0:-z);
   if(!hover29&&board.rechargeLeft)board.pause(sceneDelta);
   if(hover29){
    const command=deck.controls();
    if(sceneDelta>dt&&(board.boost||board.rechargeLeft))board.pause(sceneDelta-dt);
    if(paused||document.hidden){board.pause(dt);drive=0}
    else if(board.active){
     board.step(dt,m,air,{ax,az,jump,clearance:player.model.clearance,...command});
     if(board.boostStarted)audio.launch674?.('boom',m,true);
     drive=board.speed
    }else{
     board.coast(dt,m,air,ax,az);drive=board.speed;
     if(board.landed)settleBoard30()
    }
   }else if(surf.patrol.riding){
    try{
    if((race.holding19||held)&&surf.patrol.state){
     const v=surf.patrol.state;
     v.speed=v.vx=v.vz=v.rate=v.slip=v.throttle=0;
     surf.patrol.boost(false);
     if(!held||v.mode===2)surf.patrol.drive(dt,0,0)
    }else surf.patrol.drive(dt,paused?0:x,paused?0:-z,input.padCarve,paused?0:ax,paused?0:az,paused?0:input.weightAxis);
    drive=surf.patrol.velocity
    }catch(error){
     drive=0;
     const category=surf.patrol.vehicle==='atv'?'atv':'mission';
     reportFault713(category,error,'patrol_drive');
     const at=performance.now();
     if(at>=nextPickup737){
      nextPickup737=at+5500;
      try{if(race.competing)race.leave()}catch(e){reportFault713(category,e,'patrol_release')}
      try{
       if(surf.patrol.rented&&surf.patrol.timeLeft()>0&&surf.patrol.respawn())
        notice173('Ride interrupted. Back at pickup.')
      }catch(e){reportFault713(category,e,'patrol_pickup')}
     }
    }
   }else if(pool?.climbing)pool.ascend(m,air,paused?0:dt);
   else if(surf.sea.climbing)surf.sea.ascend(dt);
   else if(surf.sea.diving)surf.sea.fly(dt,paused?0:ax,paused?0:az,jog);
   else if(!paused&&(ax||az||boost||tookOff)){
    const perk=town?.bar.active(),scale=perk==='lime'?1.20:1;
    const stick=Math.hypot(ax,az);
    const onFoot=!swimming&&!m.crouching&&!surf.wet&&!surf.sea.wading&&
     !surf.voyage?.riding&&!tools173.scanning&&surf.stage!=='saved';
    const stride=m.crouching?CROUCH_SPEED:(jog?JOG_SPEED:onFoot?WALK_SPEED:WATER_WALK_SPEED)*scale;
    const stroke=2.85*(perk==='mango'?1.35:1);
    const base42=swimming?2.64:tools173.scanning?1.7:surf.stage==='saved'?2.18:surf.voyage?.riding?6.25:
     surf.sea.wading?shoreSpeed(m.z-coastRise689(m.x),stride,stroke):surf.wet&&!surf.sea.lower?(surf.pose==='paddle'?strokeSpeed65:stroke):stride;
    const target=tools42?.speed(base42)??base42;
    const ordinary=onFoot&&target===stride;
    const pressure=ordinary?input.walkPressure:null;
    const direct=input.padMove&&(!surf.wet||surf.sea.wading)&&!swimming&&!surf.voyage?.riding;
    if(stick){ax/=stick;az/=stick}else{ax=Math.sin(m.yaw);az=-Math.cos(m.yaw)}
    let speed;
    // Read the current camera-relative vector throughout flight. Carry
    // from moving surfaces and cape boosts remain separate from steering.
    if(pressure!=null&&stick){
     speed=drive=scale*footSpeed721(pressure)
    }else{
     const turn=Math.cos(delta(player.face,Math.atan2(ax,-az)));
     drive=stick?(direct?target:approach(drive,target,1-Math.exp(-dt*17))):0;
     speed=drive*stick*(direct||(!ordinary&&air.flying)?1:.24+.76*clamp((turn+.2)/1.2,0,1))
    }
    if(tookOff&&ordinary&&air.ready704)air.ready704=air.prep704=prepTime715(pressure==null&&stick&&drive?target:speed);
    if(tow727){const most=tools42.towLimit133;drive=Math.min(drive,most);speed=Math.min(speed,most)}
    const distance=dt*speed+boost;
    if(pool)pool.move(room,m,ax*distance,az*distance,air);
    else if(surf.wet)surf.advance(m,ax*distance,az*distance);
    else if(!surf.sea.tryWater(ax*distance,az*distance,dt))advance(m,ax*distance,az*distance,player.air.y,player.model.clearance)
   }else drive=0;
   if(wasBoosting29&&!board.boost)delay=0;
   deck.frame(dt,air);
   if(pool&&!paused)pool.follow(room,m,air,dt);
   race.tick(dt,!!(paused||room||current||tour||arcade));
   // Even a light stick tilt needs heading and movement packets. A fixed
   // distance per frame misses slow steps at high refresh rates.
   const motionEpsilon132=free721&&input.walkPressure!=null ? .001*dt : .0001;
   const walking=Math.hypot(m.x-oldX,m.z-oldZ)>motionEpsilon132;
   tools173.resetVisual();itemStage517.frame();
   nudge25?.tick();
   crowd.length=0;position(player,dt,true,walking);
   for(const a of others.values())position(a,dt,false);
   separateWalkers();
   if(!room&&launch674)for(const a of crowd)if(!launch674.riding(a))launch674.guard(a.position);
   if(traffic)traffic.slide(player.position,valid,oldX,oldZ,player.air,dt,GRAVITY);
   if(tools173.flying||watch518.active){player.position.x=oldX;player.position.z=oldZ}
   m.x=player.position.x;m.z=player.position.z;
   const displaced=Math.hypot(m.x-oldX,m.z-oldZ)>motionEpsilon132;
   const moved=walking&&displaced;
   const aiming22=!hover29&&town?.dogs?.aiming22&&!paused&&!held&&!player.air.flying&&!surf.patrol.riding&&!tools173.scanning&&!tools173.flying;
   if(aiming22){m.yaw=Math.atan2(Math.sin(yaw),Math.cos(yaw));town.dogs.aimView22(pitch)}
   else if(moved&&!surf.patrol.riding&&!surf.sea.climbing&&!climbing)m.yaw=Math.atan2(m.x-oldX,oldZ-m.z);
   const landed=body(player,dt,true);for(const a of crowd)if(a!==player){body(a,dt,false);try{surf.peer(a,a.sea||'idle',time)}catch(e){reportFault713('mission',e,'surf_peer')}}
   if(!room&&mobility682)for(const a of crowd)mobility682.pose(a);
   projectLaser661(dt);
   shoreline.step(dt);
   try{surf.tick(time,dt)}catch(e){reportFault713('mission',e,'surf_tick')}
   if(!room)mobility682?.seatFrame();
   for(const a of crowd)a.model?.mounting?.place();
   if(!pool)town.publicDeck20.tick(time);
   delay-=dt;
   seatMoved14=town.amenities.shifted()||seatMoved14;
   if(changedPose||tookOff||hover29&&(board.tookOff||board.landed||board.boostStarted)||landed||swimming!==!!pool?.wet(m)||climbing!==!!pool?.climbing||displaced&&!walking||seatMoved14&&delay<=0||moved!==m.moving||((moved||hover29||aiming22||car21?.carrier||pool&&poolY!==m.y||surf.patrol.riding||surf.sea.climbing||beforeDepth!==surf.sea.depth||player.air.flying)&&delay<=0)){
    m.moving=moved;delay=.10;seatMoved14=false;broadcast()
   }
   const p=player.pivot.position;
   // Resolve elevated riders before taking the spectator camera target.
   if(watch518.active&&!room&&!window.hall516?.inside){
    water673?.place(cam,false,radius);launch674?.place(cam,false);tidal?.place(cam,dt)
   }
   let watching;
   if(watch518.active){
    try{watching=watch518.frame(dt)}catch(error){
     activityFault712('Spectating',error,()=>watch518.end());
     return schedule23()
    }
   }else watching=watch518.frame(dt);
   let regularView22=false;labels.length=0;
   const aboard=surf.patrol.vehicle==='surfboard'&&!surf.patrol.state?.boardStep;
   water.boardView652(aboard&&!watching?p:null);
   for(const a of views.values()){a.pivot.visible=false;a.tag.style.display="none"}
   if(watching){
    player.pivot.visible=true;tags();bubbles()
   }else if(town.amenities.view()){
    for(const a of crowd){if(a.tag)a.tag.style.display='none';a.anchor=null}
    layoutSpeech(crowd,width,height,[])
   }else if(current){
    const active=current;
    try{active.frame(dt)}catch(error){
     active.fault712(error);
     return schedule23()
    }
    for(const a of crowd){
     // Do not let a passing player or chat bubble cover the throwing lane.
     if(a!==player)a.pivot.visible=!!a.laserVisible||Math.hypot(a.position.x-cam.position.x,a.position.z-cam.position.z)>6;
     if(a.tag)a.tag.style.display='none';
     a.anchor=null
    }
    layoutSpeech(crowd,width,height,[])
    if(cam.userData.activeBooth==='laser')tags(true);
   }else{
   // Install the real rider before tracing the ordinary camera boom.
   // This moves the rendered pose only. Multiplayer and the landing
   // point stay under the existing ride controller.
   const rideView140=water673?.normal140()&&!room&&!window.hall516?.inside;
   if(rideView140){
    water673.target140(yaw,pitch);
    water673.place(cam,false,radius)
   }
   D.copy(p);
   const seated=player.model?.group.userData.bench;
   if(seated){
    const {dx,dz,angle,amount}=seated,cs=Math.cos(angle),sn=Math.sin(angle);
    // Frame the rendered torso, not the unchanged multiplayer capsule.
    D.x+=amount*(dx*cs+dz*sn);D.z+=amount*(dz*cs-dx*sn);
    // Look over reclining avatars' heads, under the parasol edge.
    const above=!room&&surfSeat651(p,seated);
    D.y+=amount*(above?.26:seated.flat?-.34:seated.recline?-.18:-.08)
   }
   if(surf.patrol.riding){
    // Separate the chase boom from tire travel and short-period chop.
    eye518=approach(eye518,surf.patrol.level518,1-Math.exp(-dt*(surf.patrol.vehicle==='atv'?7:3.9)));
    D.y=eye518
   }
   // Blend the vertical framing over a change of support under the jumper.
   // A deck-to-sand drop must not aim the camera into the fascia.
   jumpFraming672=approach(jumpFraming672,Math.min(.72,player.air.lift*.42),1-Math.exp(-dt*12));
   D.y+=surf.sea.wading?1.1:surf.sea.depth>.3?.16:surf.voyage.riding?2.1:surf.patrol.riding?(aboard ? .85+.21*surf.patrol.state.stance : 1.32):surf.wet?.68:1.23-jumpFraming672-.34*player.low;
   if(player.tide14?.active&&!surf.patrol.riding&&!surf.voyage.riding)D.y=player.tide14.eye;
   // Keep the same framing on earlier saved bodies. Explicit inch sizes
   // track the visible body. Mount, swimming and seat anchors stay fixed
   // in their own spaces and take over smoothly during immersion.
   const rider716=surf.patrol.riding||surf.voyage.riding||mobility682?.riding(player)||player.model?.group.userData.mount673;
   const sized716=player.avatar?.island70?.stature&&player.model?.height&&!rider716&&!seated&&!hover29;
   const frame716=sized716?clamp(player.model.height/1.80,.67,1.09):1;
   if(sized716&&!swimming)D.y+=(frame716-1)*(1.23-.34*player.low)*(1-(player.tide14?.weight||0));
   if(room?.tier===3&&!room.preview)easeHouseFocus23(dt);
   if(!radius)radius=baseRadius();
   // Preserve explicit pinch zoom, add camera distance while accelerating.
   const extra12=surf.patrol.riding?clamp(drive/13,0,1):0;
   velocityZoom12=approach(velocityZoom12,extra12,1-Math.exp(-dt*6));
   // Frame the full parlor and gift headers on portrait displays. Blend
   // gently at the edges of each counter and leave manual zoom in charge.
   let shopView=0;
   if(cam.aspect<.69&&!desired&&!room&&c>.48&&p.z< -1&&p.z> -6){
    for(const q of promenadeCounters)shopView=Math.max(shopView,
     clamp((.69-cam.aspect)*7,0,1)*clamp((c-.48)*2.6,0,1)*clamp(3.28-Math.abs(q.x-p.x),0,1)*clamp(3.92+q.z-p.z,0,1))
   }
   const normal=room?baseRadius():seatRadius651(p,seated,baseRadius());
   if(!paused)radius=approach(radius,desired||normal+1.095*shopView+(surf.voyage.riding?4.32:surf.patrol.riding?aboard ? .51+velocityZoom12*1.04:1.55+velocityZoom12*1.9:0),1-Math.exp(-dt*14));
   // At full pinch zoom leave room for the phone cutout, prompts and tall hats.
   if(touchPrompt?.matches&&!room&&!surf.wet)D.y+=.14*clamp((2.25-radius)/.6,0,1);
   // Keep the desired distance while a wall shortens the actual boom.
   let tilt=surf.sea.depth>.42?pitch:Math.max(pitch,-Math.asin((surf.wet?.42:1)/radius));
   // Keep the board visible over the wave face. Only adjust the boom's
   // elevation, leaving free-look yaw, stored pitch and zoom untouched.
   if(aboard){
    const clock=roomTime518()%86400;
    tilt+=.208*surf.patrol.state.stance*Math.max(0,c)*clamp((.68-pitch)*2.5,0,1);
    let grade=0;
    for(let d=.48;d<radius;d+=.42){
     const h=waterHeight(p.x-s*d,p.z+c*d,clock);
     grade=Math.max(grade,(h-p.y)/d)
    }
    // The sightline from the tail to the eye starts lower than the
    // torso pivot. Reserve clearance for the rail, not just the camera.
    if(grade>.04){
     const a=Math.atan(grade+.095);
     tilt=Math.max(tilt,a-Math.asin(clamp((D.y-p.y)*Math.cos(a)/radius,0,1)))
    }
   }
   if(traffic)tilt+=traffic.tilt(D,-s,c,radius,tilt,dt);
   if(hover29&&board.under){
    // Keep the camera and target below the fascia while preserving
    // manual zoom and pitch outside. Still sweep against the piles.
    const limit=rampHeight(p.z)-.76;
    D.y=Math.min(limit-.12,D.y);
    tilt=Math.min(tilt,Math.asin(clamp((limit-D.y)/radius,0,1)))
   }
   B.set(-s*Math.cos(tilt),Math.sin(tilt),c*Math.cos(tilt)).multiplyScalar(radius).add(D);
   if(aboard&&B.z>60.1)B.y=Math.max(B.y,waterHeight(B.x,B.z,roomTime518()%86400)+.29);
   if(surf.voyage.riding){B.x-=c*1.45;B.z-=s*1.45}
   // Prefer the shoulder away from the Bait & Tackle sign. A nearby
   // tent or lamp can occupy that lane at the outside marks. Compare
   // camera clearance before shifting the focus, never move the player.
   let shoulder516=rideView140&&!water673.parasailing()?Math.min(.62,radius*cam.aspect*.32):0;
   if(has(fishing,player.kind)){
    const reach=Math.min(1.12,radius*cam.aspect*.28);
    const preferred=Math.abs(p.z-shop.z)<5&&(p.z-shop.z)*s<0?-reach:reach;
    let score=-1;
    for(const shift of [preferred,-preferred,0]){
     sideView.copy(D);peerChest.copy(B);
     sideView.x+=c*shift;sideView.z+=s*shift;
     peerChest.x+=c*shift;peerChest.z+=s*shift;
     const free=radius*fraction(sideView,peerChest);
     const clearance=free-Math.max(0,Math.abs(shift)-free*cam.aspect*.32)*3;
     if(clearance>score+.08){score=clearance;shoulder516=shift}
     if(clearance>=radius-.01)break
    }
   }
   offset=approach(offset,shoulder516,1-Math.exp(-dt*9));
   if(Math.abs(offset)>.001){
    B.x+=c*offset;B.z+=s*offset;D.x+=c*offset;D.z+=s*offset
   }
   if(!room&&!surf.wet){street.gateEye688(D,B,radius);street.shopEye6817(D,B)}
   // The ATV overpass has a second, lower camera clearance.
   if(!room&&p.x< -64&&p.z<48&&D.y<3.32){
    const [u,v]=bridgeUV(p.x,p.z);
    const fade=clamp((14-Math.max(Math.abs(u),Math.abs(v)))/7,0,1);
    B.y=approach(B.y,Math.min(B.y,2.42),fade)
   }
   let hit516;
   if(swimming&&pool){
    D.y=Math.max(pool.oy+.31,D.y);B.y=Math.max(pool.oy+1.24,B.y);
    hit516=fraction(D,B)
   }else if(surf.sea.wet&&!surf.sea.diving){
    const low=surf.sea.lower;
    if(!surf.sea.climbing){
     if(low||Math.abs(p.x)<8&&p.z<61)B.y=Math.min(B.y,1.46);
     else if(surf.sea.depth>.42)B.y=clamp(B.y,Math.max(-8.78,-shoreDepth(B.z-coastRise689(B.x))+.16),-.18);
     else if(Math.abs(p.x)<9||Math.hypot(p.x,p.z-centerZ)<hubRadius+5)B.y=Math.min(B.y,1.31)
    }
    hit516=low?street.fraction(D,B,.1,true):1
   }else hit516=room?fraction(D,B):street.fraction(D,B,.13,false,true);
   const limit=Math.max(.06,radius*hit516-.05);
   if(plaza516){
    const early=Math.min(limit,plazaReach(D,B,radius));
    boom=boom?Math.min(limit,approach(boom,early,1-Math.exp(-dt*(early<boom?22:9)))):early
   }else boom=boom?Math.min(limit,approach(boom,radius-.05,1-Math.exp(-dt*18))):limit;
   const distance=boom;
   // A little optical zoom keeps the first notch visible even if the
   // boom is blocked by a kiosk at a previously saved spawn position.
   const optical=tidal?.running()?1:clamp(Math.pow(baseRadius()/radius,.26),.855,1.095)*(1-.09*velocityZoom12)*deck.optics;
   if(!tools173.flying&&Math.abs(cam.zoom-optical)>.0001){cam.zoom=optical;cam.updateProjectionMatrix()}
   cam.position.copy(D).lerp(B,distance/radius);
   const lean=rail*clamp((pitch-.67)/.46,0,1);
   if(lean){
    D.sub(cam.position).normalize();
    cam.position.lerp(B.set(p.x,p.y+1.62*frame716,room.overlook+.12),lean*lean*(3-2*lean));
    D.add(cam.position)
   }
   if(lookUp&&pitch<tilt){
    const lift=clamp((tilt-pitch)/.42,0,1);
    cam.position.lerp(B.set(p.x,p.y+1.64*frame716,p.z),lift);
    D.copy(cam.position).add(B.set(s*Math.cos(pitch),-Math.sin(pitch),-c*Math.cos(pitch)))
   }
   // Give bystanders looking into the lift a clear sightline past their
   // own shoulders. The saved camera and input angles remain untouched.
   if(launch674?.opening&&outerPier674&&lookUp&&!watching&&!current&&!tour&&!job&&distance>1&&pitch>-.18){
    const front=-s*p.x-c*(109-p.z),side=-c*p.x+s*(109-p.z);
    const weight=launch674.opening*clamp((1.55-Math.abs(side))/.93,0,1)*clamp((front-1.8)/1.6,0,1)*clamp((10-front)/3,0,1)*clamp((pitch+.18)*5,0,1);
    if(weight>0){
     const shift=weight*Math.min(1.78,distance*.52,distance*cam.aspect*.78);
     sideView.copy(cam.position);
     sideView.x+=c*shift;sideView.z+=s*shift;sideView.y+=weight*1.8;
     if(fraction(D,sideView)>.998&&fraction(cam.position,sideView)>.998){
      cam.position.copy(sideView);D.x+=c*shift*.42;D.z+=s*shift*.42;D.y+=weight*.48
     }
    }
   }
   // Keep the arc inside the ordinary follow view. A manual camera
   // movement immediately takes over, and stored pitch is unaffected.
   const flight=nudge25?.flight;
   if(dx||dy)punchLookUntil=time+.85;
   let lift=0;
   if(flight&&time>punchLookUntil&&!paused&&!room&&!current&&!tour&&!surf.wet){
    const u=clamp(flight.age/flightSeconds,0,1),a=flight.from,b=flight.launch,eye=cam.position;
    const x=approach(a.x,b.x,u)-eye.x,z=approach(a.z,b.z,u)-eye.z;
    const ahead=x*s-z*c;
    if(ahead>1.4&&Math.hypot(x,z)<ahead*1.30){
     const base=Math.atan2(D.y-eye.y,Math.hypot(D.x-eye.x,D.z-eye.z));
     const angle=Math.atan2(approach(a.y,b.y,u)+(flight.lift||0)+1-eye.y,Math.hypot(x,z));
     lift=clamp(angle-base-cam.fov*Math.PI/180*.27,0,.45)
    }
   }
   punchTilt=dx||dy?0:approach(punchTilt,lift,1-Math.exp(-dt*(lift>punchTilt?18:9)));
   D.y+=Math.tan(punchTilt)*Math.hypot(D.x-cam.position.x,D.z-cam.position.z);
   cam.lookAt(D);cam.updateMatrixWorld();
   if(!room&&!current&&!tour&&!watching)benchDepth131.value=cam.position.distanceTo(D);
   // Ease into the close view earlier when the stairwell shortens the
   // boom. Otherwise our own back covers the guest ahead at the landing.
   const nearRig=room?.tier===3&&p.x>7.5?(player.pivot.visible?1.89:2.02):.78;
   player.pivot.visible=distance>nearRig&&lean<.7&&!(lookUp&&pitch<tilt-.24);
   const show517=perform517(time);
   if(!room&&town?.dogs?.spaView19?.(cam)){
    for(const a of crowd)if(a.tag)a.tag.style.display='none'
   }else if(job?.dive||job?.palm||surf?.voyage?.cinematic25){
    // Render the cinematic on the real avatar. Keep the saved swim
    // position intact until the landing, even if the scene is closed.
    // Keep the Euler angles. Going through the quaternion can return them
    // as a half turn on all three axes, and the next heading then faces
    // the player backwards.
    const pivot=player.pivot,old=pivot.position.clone(),rotation=pivot.rotation.clone();
    const restoreOther=restore517;
    restore517=()=>{pivot.position.copy(old);pivot.rotation.copy(rotation);restoreOther?.()};
    if(job?.palm||job?.dive){
     const active=job;
     try{if(active.palm)active.cinematic(cam);else active.dive.frame(active.age)}
     catch(error){
      activityFault712(active.action,error,()=>active.cancel());
      return schedule23()
     }
    }else surf.voyage.frame25(cam);
    pivot.visible=true;cam.updateMatrixWorld();
    for(const a of crowd)if(a.tag)a.tag.style.display='none'
   }else if(!room&&tools42?.place(yaw,pitch)){
    player.pivot.visible=true;tags();bubbles()
   }else if(!room&&tidal?.place(cam,dt)){
    for(const a of crowd)if(a.tag)a.tag.style.display='none'
   }else if(!room&&mobility682?.place(cam,yaw,pitch,radius)){
    mountView(dt);player.pivot.visible=true;tags();bubbles();regularView22=true
   }else if(rideView140){
    water673.project140(cam);tags();bubbles();regularView22=true
   }else if((water673?.place(cam,!!room||!!window.hall516?.inside,radius)|launch674?.place(cam,!!room||!!window.hall516?.inside))){
    player.pivot.visible=true;tags();bubbles()
   }else if(tools173.camera()){
    player.pivot.visible=true;projectViews(dt);tags();bubbles()
   }else if(!tour&&!room&&!current&&itemStage517.camera()){
    focus688();
    player.pivot.visible=true;
    for(const a of crowd)if(a.tag)a.tag.style.display='none'
   }else if(show517&&!tour&&!room&&!current){
    focus688();
    const range=Math.max(5.87,2.50*cam.zoom/(Math.tan(cam.fov*Math.PI/360)*Math.min(1,cam.aspect))+.72);
    const arc=spin?.salute?clamp((performance.now()-spin.salute)/1550,0,1):0;
    const sky=arc*arc*(3-2*arc);
    const [wx,wz]=wheelStand.at(.18,range+sky*2.5);
    cam.position.set(wx,pierY+3.05+sky*.74,wz);cam.lookAt(wheelStand.x,pierY+2.14+sky*1.68,wheelStand.z);cam.updateMatrixWorld();player.pivot.visible=true;
    for(const a of crowd)if(a.tag)a.tag.style.display='none'
   }else if(!tour&&vaultStation.camera(dt)){
    focus688();
    for(const a of crowd){if(a.tag)a.tag.style.display='none';a.anchor=null;a.pivot.visible=true}
    layoutSpeech(crowd,width,height,[])
   }else if(tour){
    const active=tour;
    try{active.move(Math.min(.24,sceneDelta),cam,D,cam.aspect<.9)}catch(error){
     active.fault712(error);
     return schedule23()
    }
    for(const a of crowd){if(a.tag)a.tag.style.display='none';a.anchor=null;a.pivot.visible=true}
    layoutSpeech(crowd,width,height,[])
   }else{mountView(dt);projectViews(dt);tags();bubbles();regularView22=true}
   }
   lastEye.copy(cam.position);lastAim.copy(cam.quaternion);
   // Hysteresis avoids repeated allocation on phones during short stalls.
   if(!menu39&&!prefs.light&&(width<850||mobileDisplay)&&!document.hidden&&sceneDelta>0&&sceneDelta<.25){
    lag=sceneDelta>.037?lag+sceneDelta:Math.max(0,lag-2*sceneDelta);
    easy=sceneDelta<.023?easy+sceneDelta:0;
    if((lag>3&&adaptive>.62)||(easy>18&&adaptive<1)){
     adaptive=lag>3?Math.max(.62,adaptive-.14):Math.min(1,adaptive+.07);
     easy=lag=0;resizeDisplay()
    }
   }
   town?.tick(time,dt,!!current||!!tour||paused||!!player.kind);town.amenities.hold();
   if(!current&&!tour&&!paused)audio.greet?.(m,shop);
   course?.tick(time,cam,p,!tidal?.busy()&&!town?.guideOff17&&!watching&&!room&&!current&&!tour&&!arcade&&!isFishing(player.kind));
   stall(dt,time,watching||p,cam);fair?.update?.(dt,time,m,cam,root,width,height,labels,audio,!!(room||tour||window.hall516?.inside));water(time,!!room);newyear27?.(cam,height*(renderer.getPixelRatio?.()||1),{inside:!!room||!!window.hall516?.inside}); // newyear27
   water.depth517(cam,time,tools173.flying||water673?.flying()||launch674?.active());race.prepareView();const quiet=!!(tidal?.busy()||room||current||tour||paused||arcade||player.kind||surf?.wet||surf?.pose!=='idle'||town?.entering||window.hall516?.inside);
   const sailing=water673?.parasailing();
   // Chat takes input focus during a flight, but the tour keeps running.
   const skyView=!room&&!current&&!tour&&(!paused||sailing||chatOnly44)&&!arcade&&!watching&&!job&&!tools173.flying&&!window.hall516?.inside;
   if(skyView){
    cam.updateMatrixWorld();
    reserveSigns32(cam,width,height,labels)
   }
   const waterView=!!(sailing||water673?.flying()||launch674?.active()||surf?.sea.swim());
   if(mobileDisplay&&skyView){
    // A tour can cross the entire map before it lands. Retire cold
    // scenery after a long leg, never on every turn of the camera.
    if(waterView!==waterView136||waterView&&performance.now()-travelAt136>12000&&
       Math.hypot(cam.position.x-eyeX136,cam.position.z-eyeZ136)>90)travel136();
   }
   waterView136=waterView;
   // Use this frame's camera to evict the previous view and resolve products.
   const focus691=cam.userData.techFocus691;
   // A failed display must not stall movement, a running checkout or
   // another attraction. Give the display time to retry between frames.
   if(now>=shopRetry134)try{streetShop17?.tick(dt);shopRetry134=0}
   catch(error){
    reportFault713('mission',error,'shop_display');
    cam.userData.techFocus691=null;
    shopRetry134=now+(shopRetry134?2000:250);
    if(streetShop17?.drawingCity691())streetShop17.recoverCity691()
   }
   if(cam.userData.techFocus691!==focus691)tools42?.syncHint691();
   if(sky683&&!sky683(cam,width,height,skyView&&!sailing,!!launch674?.active(),labels))sky683=null;
   // Flights are independent of the new player's ten-minute guide.
   if(sailing){
    sailSky21??=buildSky683(root,signal,scene,true);
    sailSky21(cam,width,height,skyView,false,labels)
   }else if(sailSky21){sailSky21.dispose();sailSky21=null}
   ambient?.(time,dt,cam,watching||p,others,quiet?null:town?.aim148,quiet,self517);
   if(touchPrompt?.matches&&!tour&&!current&&!arcade&&!watching&&!window.hall516?.inside&&!paused)
    anchorTouchActions(container.parentElement,player,cam,B);
   if(!room)launch674?.guardCrowd();
   // Only the local avatar can discover a place. Spectating, free flight
   // and remote dog or guest movement never count as visiting.
   const public22=!room&&!current&&!tour&&!arcade&&!watching&&!window.hall516?.inside&&!tools173.flying;
   const tow22=water673?.flying(),launch22=launch674?.active();
   if(public22){
    if(tow22)newBadges20?.visit(sailing?'parasail':'tube');
    if(launch22)newBadges20?.visit('launch');
    if(tidal?.active())newBadges20?.visit('tidal')
   }
   const local22=public22&&!tow22&&!launch22&&!tidal?.active();
   const allow22=local22&&skyView&&regularView22&&!tidal?.busy()&&!water673?.active()&&
    !town?.entering&&!town?.amenities?.observing&&!isFishing(player.kind)&&!surf?.voyage?.cinematic25&&!race.competing;
   newBadges20?.(cam,time,allow22,local22?m:null,width,height,labels,sky683?.bounds22);
   audio.listenerView674?.(cam);
   if(!arcade){previewFrames.flush();vaultStation.frame();nudge25?.draw(cam);beach?.face(cam);if(!facade516?.tick?.(time,dt)){
    draw124()
   }}
  }finally{restoreFrame712();if(misses134&&frame!==null)clearRetry134()}
   if(prefs.showFps)countFrame(now);
   if(misses134)clearRetry134();
   schedule23()
  }catch(e){retryFrame134(e)}
 }
 try{
  container.append(root);report(.03,"Loading your outfit and the coast");signal.throwIfAborted();
  // Native MSAA covers cables, railings and rooflines in the default
  // framebuffer without a second full-resolution colour/depth target.
  renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance',alpha:false});
  quiet(renderer);warmHost({renderer,scene,camera:cam,signal,streamBuffers124:true});
  signRenderer(renderer);
  previewFrames=fittingFrames517(renderer,signal);
  if(matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0&&/iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent))
   fitting517=previewFrames;
  const canvas=renderer.domElement;canvas.style.cssText='display:block;width:100%;height:100%;touch-action:none';root.append(canvas);
  colorSource(renderer,scene,cam,'Around me');
  phoneHud134(container.closest('#bw'),signal);
  recovering517=watchGraphics517(canvas,signal,(e,phase)=>reportFault713('mission',e,phase),
   ()=>{renderer.resetState();ready134?.lost?.();size(true);prev=performance.now()},()=>streetShop17,renderer.getContext());
  const size=resizeDisplay=(restored=false)=>{
   const w=Math.max(1,root.clientWidth),h=Math.max(1,root.clientHeight);
   // Native resolution through 1440p and bounded supersampling on high-DPI
   // screens. One MSAA scene pass, no full-screen postprocessing chain.
   mobileDisplay=mobile();
   cam.far=tools173?.range(sightRange(mobileDisplay))??sightRange(mobileDisplay);
   const compact=mobileDisplay||w<760;
   // Reserve space for the second WebGL context before the invitation,
   // including while the phone keyboard changes the visual viewport.
   hallBuffer517=!!window.hall516?.inside;
   const duel=hallBuffer517&&!!fitting517;
   const budget=duel?850000:prefs.light?1100000:compact?2350000:5184000;
   const dpr=Math.min(pixelRatio(),prefs.light?1.15:compact?1.5:1.35,
     Math.sqrt(budget/(w*h)),renderer.capabilities.maxTextureSize/Math.max(w,h));
   const ratio=prefs.light?dpr:Math.min(dpr,Math.max(.7,dpr*adaptive));
   if(restored===true||width!==w||height!==h||renderer.getPixelRatio()!==ratio)
    renderer.setDrawingBufferSize(w,h,ratio);
   width=w;height=h;cam.userData.viewportHeight18=h;
   if(player)player.mid=0;for(const a of others.values())a.mid=0;
   cam.aspect=w/h;if(!current)cam.fov=w<h?64:54;cam.updateProjectionMatrix();
  };
  resize=new ResizeObserver(size);resize.observe(root);size();
  // A monitor change can alter devicePixelRatio without changing CSS size.
  window.addEventListener('resize',size,{signal});
  applyMeter();
  refreshQuality=()=>{if(!dead){size();water?.setLight(prefs.light)}};
  input=controls(canvas,root,signal,prefs,onMenu,zoom,button=>tools42?.reserved(button)||board.active&&button===6||!tidal?.canZoom()&&(nudge25?.holds(button)||
    button===(window.BWPad?.button("zoomout")??7)&&!!(town?.dogs?.canToss()||town?.dogs?.throwing||town?.dogs?.tugging)),
    ()=>!paused&&(water673?.normal140()||tidal?.canZoom()),()=>town?.tug20?.(),()=>!paused&&!!water673?.normal140(),()=>shores);audio=soundscape(signal,prefs,audioContext,{shop,spots,kiosks});
   // Before the spawn is confirmed the camera can paint, but movement
   // must not run invisibly behind the loading overlay.
   if(waitForEntry138)input.pause(true);
   const praise22=()=>{
    if(dead||signal.aborted)return;
    say(meId,"Good boy!");
    audio.command153?.("fetch22",player.model?.voice153)
   };
   window.bwPraise22=praise22;
   signal.addEventListener("abort",()=>{if(window.bwPraise22===praise22)delete window.bwPraise22},{once:true});
  window.addEventListener('blur',stop,{signal});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()},{signal});
  player=actor(me,true);
  player.load.catch(()=>{}); // firstBody702 checks the current job below
  await yieldBuild39(signal);
  wheel516=mountWheel516(scene,{signal});
  fair=fairground(scene,prefs);
  scene.userData.find25=()=>supplies25('treasure');
  tools173=shoreTools({job517,scene,cam,root,canvas,signal,player,others,m,input,audio,surface,report:notice173,owner173,send518,landAvatar14,
   available:flying=>!dead&&!mobility682?.busy()&&!tidal?.busy()&&!water673?.busy()&&!launch674?.busy()&&!watch518?.active&&!town?.amenities?.observing&&!paused&&!current&&!tour&&!room&&(!job||job.action==="dig")&&!arcade&&!player.air.flying&&!player.kind&&(surf?.sea.lower||!surf?.wet&&surf?.pose==='idle'||flying&&surf?.sea.wet&&!surf.sea.diving&&!surf.sea.climbing&&surf.sea.depth<.05)&&!town?.entering&&!window.hall516?.inside});
  itemStage517=mountItemWheel517({scene,signal,player,others,m,audio,cam,send688:send518,onPier:()=>!dead&&!room&&!window.hall516?.inside});
  for(const p of players)upsert(p);
  // Progress reports completed stages. No timer is used to guess bytes transferred.
  const task=(promise,weight)=>promise.then(result=>{signal.throwIfAborted();report(weight);return result});
  // A second appearance can supersede the initial load during entry.
  async function firstBody702(){
   while(!player.model&&!dead&&!signal.aborted){
    const task=player.load;
    await task;
    if(player.load===task)break
   }
   signal.throwIfAborted();
   if(!player.model)throw Error('Character entry cancelled')
  }
  // The counter and shop signs mount synchronously. The keeper's rig is
  // scenery, never a dependency of the local player's first walkable frame.
  let keeper124;
  stall=(...args)=>keeper124?.(...args);
  pier(scene,signal).then(tick=>{if(!signal.aborted)keeper124=tick},e=>{
   if(!signal.aborted)console.warn('Pier keeper',e.message)
  });
  [water,ambient]=await Promise.all([task(coast(scene,renderer,signal),.31),
   task(life(scene,signal,audio).catch(e=>{signal.throwIfAborted();console.warn('Boardwalk scenery',e.message);return null}),.08),task(firstBody702(),.40),
   (async()=>{
    // The protected room bundle is shared by every interior. A transient
    // request or decode error should retry here, while the same join is live.
    for(const delay of [0,350,1200]){
     if(delay)await new Promise(resolve=>setTimeout(resolve,delay));
     signal.throwIfAborted();
     try{await loadInteriors(signal);return}
     catch(error){
      signal.throwIfAborted();
      if(delay===1200)throw error
     }
    }
   })()]);
  signal.throwIfAborted();water.setLight(prefs.light);
  const early136=new WeakSet(),sooner=()=>sooner136({renderer,scene,cam,yaw,done:early136,at:()=>m});
  sooner();
  benchFade131(scene,signal,benchDepth131);
  startVisitors124();report(0,"Building shops and attractions");
  water.setSky15(window.bwSky15||'auto');
  let skyMode27=null; // newyear27
  window.addEventListener('boardwalk-sky15',e=>{skyMode27=e.detail;water.setSky15(e.detail)},{signal});
  const lamps27=[];scene.traverse(l=>{if(l.isHemisphereLight||l.isDirectionalLight)lamps27.push(l)}); // newyear27
  newyear27=newYearGate({scene,signal,owner:showOwner518,light:prefs.light,phone:mobile(),lamps:lamps27,notice:notice173,audio:(t,inside)=>audio.newyear27?.(t,inside),sky:v=>water.setSky15(v),resumeSky:()=>water.setSky15(skyMode27)}); // newyear27
  await yieldBuild39(signal);
  beach=sandBeach(scene);course=fishingTour(scene);
  town=neighborhood({scene,cam,signal,root,me:meId,m,others,views,player,changeRoom,street,audio,prefs,
    renderer,refresh(){renderer.shadowMap.needsUpdate=true},valid,surface});
  surf=surfRoute({scene,cam,signal,touring:()=>!!tour,root,m,player,audio,prefs,others,
   guideKey:()=>town.aim148&&town.guideKey18,
   refresh(){renderer.shadowMap.needsUpdate=true},
   inside:()=>!!room,blocked:()=>!!(paused||current||tour||arcade||player.air.flying),
   face(heading){yaw=heading;pitch=.255;input.cancelRun?.();input.stand();drive=0;player.air=jumpState(0)},
   changed(){if(!dead){delay=0;broadcast()}}
  });
  town.surf=surf;
  nudge25=playful25({root,scene,signal,player,m,meId,others,town,audio,valid,send:send518,
   movement:a=>{
    if(a===player){
     if(surf.sea.diving||surf.sea.climbing||a.air.flying)return 'air';
     if(surf.sea.swim()||waterPose(surf.pose)&&surf.patrol.state?.boardStep!=='carry'&&surf.patrol.state?.boardStep!=='land')return 'wet';
    }else if(waterPose(a.sea))return 'wet';
    else if(a.air?.flying||a.edgeY!=null)return 'air';
    return 'land'
   },
   wetCounter:a=>{
    if(a===player&&!surf.patrol.visitorWipe671()&&surf.sea.swim())surf.sea.dismount(true)
   },
   location:a=>{
    const hall=facade516?.pursuit(a===player?null:a.id);
    if(hall)return hall;
    if(!room)return null;
    return {kind:2,point:a===player?m:a.position,entrance:room.spawn,valid:room.valid,
     air:!!a.air?.flying,blocked:!!town.entering,
     airClear:(x,z,y)=>!!room.valid(x,z,y)&&room.headroom(x,z,y)>.85,
     pack:town.local,unpack:town.world}
   },
   canWatch:()=>!dead,
   allowed:()=>!tools42?.key&&!board.active&&!board.coasting&&!tidal?.busy()&&!mobility682?.busy()&&!launch674?.busy()&&!water673?.busy()&&!dead&&!paused&&!hostPaused&&!room&&!current&&!tour&&!arcade&&!job&&!tools173.flying&&!tools173.scanning&&
    !watch518?.active&&!town.amenities?.observing&&!town.entering&&!window.hall516?.inside&&!window.bwActionPose&&
    !player.air.flying&&!player.car21?.onTop&&!player.car21?.exiting&&!player.kind&&!m.crouching&&
    !player.model?.group?.userData?.missionPose&&
    !surf.wet&&surf.pose==='idle'&&!surf.patrol.riding&&!surf.voyage?.riding&&!surf.sea.climbing});
  town.amenities=amenities({root,scene,cam,m,player,input,signal,act,valid,indoor:()=>room,
   ready:()=>!board.active&&!board.coasting&&!dead&&!paused&&(!room||room.deck20)&&!tour&&!job&&!current&&!arcade&&!player.air.flying&&
    !tools173.flying&&!tools173.scanning&&!town.entering&&!window.hall516?.inside&&
    surf.pose==='idle'&&!surf.wet&&!window.bwActionPose});
  const sports674={onFault:reportFault713,scene,root,signal,m,meId,player,others,ambient,cancelAction,audio,send:send518,openWin:openWater673,notice:notice173,prefs,
   relocate:at=>{if(relocate(at))broadcast()},
   lock:b=>{stop();input.cancelRun?.();input.stand();input.pause(b||paused);boom=0;
    if(!b){player.pivot.rotation.set(0,Math.PI-player.face,0,'XYZ');player.lastX=m.x;player.lastZ=m.z;player.speed=0}
   },
   ready:mounted=>!board.active&&!board.coasting&&!tidal?.busy()&&!mobility682?.busy()&&!dead&&!paused&&!room&&!tour&&!arcade&&!current&&!watch518?.active&&!job&&!tools173.flying&&!tools173.scanning&&
    !window.hall516?.inside&&!town.entering&&!town.amenities?.observing&&!player.air.flying&&!player.punchCatch672&&!player.punchRecoil669&&
    !surf.wet&&!surf.patrol.riding&&!surf.voyage?.riding&&(mounted||!m.crouching&&!player.kind&&!window.bwActionPose&&!player.model?.group?.userData?.missionPose)
  };
  water673=guardRide737(waterSports673({...sports674,canvas,
   align140:(heading,angle)=>{yaw=heading;pitch=angle},
   pan140:(horizontal,vertical)=>{yaw+=horizontal;pitch+=vertical},
   safe676:()=>!!protected676(),ready:mounted=>!launch674?.busy()&&sports674.ready(mounted)}),'water',sports674);
  launch674=guardRide737(launcher674({...sports674,blocked22:()=>paused,ready:()=>!water673.busy()&&sports674.ready(false),land:landRide682}),'launch',sports674);
  function landRide682(at){
   if(at.wet){
    Object.assign(m,{x:at.x,y:0,z:at.z,yaw:at.yaw,moving:false});
    player.air=jumpState(0);surf.sea.dismount(true);
   }else relocate(at);
   player.position.set(m.x,m.y,m.z);yaw=player.face=m.yaw;pitch=.28;drive=player.speed=boom=0;
   player.lastX=m.x;player.lastZ=m.z;broadcast()
  }
  const roadOptions6812={...sports674,splash52:(x,z)=>shoreline.splash52(x,z),fraction,land:landRide682,patrol:surf.patrol,support,
   outside:()=>!dead&&!room&&!paused&&!window.hall516?.inside&&!tools173?.flying&&!watch518?.active,
   swimming:()=>!!surf.sea.wet&&!surf.patrol.riding&&!surf.voyage?.riding,
   pad:()=>!!root.closest('[data-pad-nav]'),
   ready:()=>!water673.busy()&&!launch674.busy()&&sports674.ready(false),
   transition:()=>{input.cancelRun();input.stand();drive=0;boom=0;cancelAction()}
  };
  await yieldBuild39(signal);
  mobility682=guardRide737(tandemSeats(roadOptions6812,quadSeats6812(roadOptions6812,buildMobility682(roadOptions6812))),'mobility',sports674);
  tidal=tidalRush({...sports674,onFault:reportFault713,rushInput:input.rushInput,ready:()=>!water673.busy()&&!launch674.busy()&&sports674.ready(false)});
  town.petBike22=id=>!room&&mobility682?.petBike22?.(id);
  town.petActivity117=()=>{
   const pose=player?.model?.group?.userData;
   return !!(town.petStow22?.()||town.petHold22?.()||player?.kind==='sit'||pose?.bench||
    player?.ride518||player?.car21?.carrier||player?.car21?.onTop||player?.touring||
    mobility682?.busy()||town.petBike22?.(meId)||pose?.mount673||pose?.cycle682||pose?.ride518||
    pose?.sail25||pose?.divePrep!=null||pose?.tidalDoll||pose?.rushPose6816||pose?.detector22||
    pose?.scan173||pose?.missionPose||pose?.tasting||pose?.cup149||tools173.flying||
    tools42?.key&&tools42.key!=='laser-pointer'||tools42?.towing()||watch518?.active||room?.deck20?.wet?.(m)||room?.deck20?.climbing||
    surf?.wet&&!surf.sea?.lower||surf?.sea?.climbing||surf?.pose&&surf.pose!=='idle'&&!surf.sea?.lower)
  };
  town.petStow22=()=>!!(board.active||board.coasting||current||tour||arcade||job||race?.competing||spin?.a===player||itemStage517?.packet()||
   tidal?.busy()||water673?.busy()||launch674?.busy()||vaultStation?.viewing22||town.amenities?.observing||
   isFishing(player?.kind)||tools173.scanning||surf?.voyage?.riding||surf?.patrol?.riding||
   window.hall516?.inside||facade516?.entrySpeed||mobility682?.riding(player)&&!town.petBike22(meId));
  report(.03,"Setting up attractions");await yieldBuild39(signal);
  streetShop17=shops17({...sports674,entry124:player.entry124,town,attach,canvas,cam,beforeCity691:previewFrames.discardPrepared,rpc:shopRpc17,ready:()=>!room&&!window.hall516?.inside&&!hostPaused&&!tidal?.busy()&&!mobility682?.busy()&&!water673.busy()&&!launch674.busy()&&sports674.ready(false)});
  report(.03,"Setting up attractions");await yieldBuild39(signal);
  tools42=buildTech42({...sports674,emit722,town,canvas,cam,valid,fraction,stop:()=>{stop();input.stand();input.cancelRun?.()},
   water:(x,z)=>x==null?!!(surf.sea.swim()||surf.sea.diving):z>59.9+coastRise689(x),
   paused:()=>paused||hostPaused||document.hidden||typeof BWK!=="undefined"&&!!(BWK._?.S?.win||BWK._?.S?.menu||BWK._?.S?.hold?.size),
   blocked:()=>!!(dead||room||current||arcade||tour||spin||job||board.active||board.coasting||race?.competing||tidal?.busy()||mobility682?.busy()||water673?.busy()||launch674?.busy()||
    tools173.scanning||tools173.flying||watch518.active||window.hall516?.inside||town.entering||town.training||town.amenities?.observing||player.kind||
    surf.sea.climbing||surf.patrol.riding||surf.voyage?.riding||player.punchCatch672||player.punchRecoil669||vaultStation?.viewing22)
  });
  newBadges20=whatsNew20(scene,signal,root,meId);
  sky683=introSky95(root,signal,scene,meId);
  race=race518({scene,cam,root,signal,m,patrol:surf.patrol,send:send518,
   onRaceError(error,back){
    reportFault713('atv',error,'race');
    notice173(back?'Race interrupted. Back at pickup with the same rental.':'Race interrupted. Try again at the start.')
   },onRaceSync:(error,phase='resync')=>reportFault713('atv',error,phase)});
  facade516=arenaFacade({scene,cam,m,player,others,me,signal,renderer,root,audio,prefs,town,pauseInput,travel136,
   onFault:reportFault713,notice:notice173,endObserver737:()=>watch518?.end(),drawChase:nudge25.drawArena,discover22:newBadges20.indoor,viewport22:()=>[width,height]});
  vaultStation=vaultStage({scene,cam,m,prefs,signal,onFault:reportFault713,outdoors:()=>!room,allowed:()=>!room&&!surf.wet&&!current&&!tour&&!arcade});
  watch518=watchPlayers({root,cam,others,signal,owner:showOwner518,authorize:owner173,freeze:freeze518,notice:notice173,
   arena:facade516,publicActor:a=>!room&&present(a)&&(!window.hall516?.inside||facade516.hasVisitor(a.id)),
   available:ringside=>!dead&&(window.hall516?.inside?ringside:!hostPaused)&&!room&&!current&&!tour&&!arcade&&!job&&!tools173.flying&&!tools173.scanning&&
     !player.air.flying&&!player.kind&&!surf.wet&&surf.pose==='idle'&&!town.entering});
  position(player,0,true,false);for(const a of others.values())position(a,0,false);
  separateWalkers();m.x=player.position.x;m.z=player.position.z;m.y=support(m.x,m.z,m.y)?.[0]??m.y;
  sooner();
  await yieldBuild39(signal);
  // Keep the entry screen up during the costly initial fits. The loader
  // uploads the same meshes used in play. No hidden game clock, duplicate
  // simulation, synthetic progress, or second copy of the world.
  let part138=.49,lastLabel138,lastPercent138;
  const showShop138=performance.now()+650;
  const status138=(value,label)=>{
   part138=Math.max(part138,value);
   const pct=Math.round(1000*part138);
   if(pct!==lastPercent138||lastLabel138!==label){
    lastPercent138=pct;lastLabel138=label;onProgress(part138,label)
   }
  };
  async function loadDisplays138(){
   const gl=renderer.getContext(),transfer=new T.Scene();
   const wait=()=>new Promise(resolve=>setTimeout(resolve,8));
   let details=1,detailed=false,performers=0,last=-1,progressAt=performance.now(),idle=0,start=performance.now();
   status138(.5,'Opening Salty Paws and City N Surf');
   ready134=readyWorld134({renderer,scene,cam,signal,at:()=>m,extra:(me,range)=>room?[]:streetShop17?.rooms134(me,range)||[]});
   const total=Math.max(1,ready134.begin138());
   scene.traverse(node=>{
    const stand=node.userData.dunk;
    if(!stand?.prepare138)return;
    performers++;
    stand.prepare138(!mobile()).catch(()=>{}).finally(()=>{performers--})
   });
   while(!signal.aborted&&!gl.isContextLost()&&!document.hidden){
    const pop=streamFrame124(transfer,scene);
    const clear=renderer.autoClear;
    try{
     if(ready134.left)ready134.batch138(transfer);
     if(transfer.children.length){renderer.autoClear=false;renderer.render(transfer,cam)}
    }finally{renderer.autoClear=clear;pop?.();transfer.clear()}
    const v=visitorWork124(),left=ready134.left;
    const busy=v.pending+v.queued+v.steps+left+performers;
    const now=performance.now();
    if(busy!==last){last=busy;progressAt=now}
    const display=Math.max(0,1-left/total),people=v.complete/Math.max(1,v.total);
    const label=performance.now()<showShop138?'Opening Salty Paws and City N Surf':detailed?'Preparing nearby visitors':left?'Loading shops and scenery':v.complete<v.total?'Visitor outfits ready · '+v.complete:'Finishing crowd animations';
    status138(detailed?.85+.08*Math.max(0,1-(v.total-v.complete)/details):.5+.17*display+.18*people,label);
    idle=busy===0?idle+1:0;
    if(idle>=3){
     if(detailed)break;
     detailed=true;idle=0;details=Math.max(1,nearby138(m));
    }
    // A stalled optional fetch should retry in the live renderer. These
    // bounds never turn a blocked download into a disconnect or a reload.
    if(now-progressAt>5500||now-start>55000)break;
    if(left||pop)await yieldBuild39(signal);else await wait()
   }
   signal.throwIfAborted()
  }
  // Share the normal preflight. The course contributes its buffers and
  // shaders to readyWorld before players can encounter them on the beach.
  if(golf142){
   status138(.495,'Preparing Shipwreck Shores')
   golfFrame(true)
   await Promise.race([golfBuild143,new Promise(resolve=>setTimeout(resolve,8500))])
   signal.throwIfAborted()
  }
  try{await loadDisplays138()}catch(error){
   signal.throwIfAborted();
   console.warn('[Boardwalk] Resuming preparation during play',error?.message);
   ready134=null
  }
  status138(.94,'Preparing your first view');
  onMove(snapshot());tick(performance.now());signal.throwIfAborted();
  // Let the first visible materials upload and present before releasing the
  // loading overlay. Bound the wait even on a consistently slow device.
  const presented124=performance.now();
  let stamp124=presented124,stable124=0;
  while(stable124<4&&performance.now()-presented124<6500&&!document.hidden){
   await new Promise(resolve=>requestAnimationFrame(resolve));
   signal.throwIfAborted();
   const now=performance.now();
   const work138=visitorWork124();
   stable124=now-stamp124<45&&!(work138.pending+work138.queued+work138.steps)?stable124+1:0;
   if(stable124)status138(.94+.01*stable124,"Checking movement and controls");
   stamp124=now
  }
  status138(1,"Joining the Boardwalk");signal.throwIfAborted();
  return {
   entryWalk138:input.entryWalk138,
   newYearPreview:newyear27.preview,
   displayFault737:error=>reportFault713('mission',error,'receipt_display'),
   joinFault135:error=>reportFault713('mission',error,'join_display'),
   tech722,syncTech722,tools42,streetShop17,tidal,mobility682,launch674,water673,canSummon26,arrival26,play25:nudge25.pad,punchPad658,punchKey658,watch518,race518:race,tools173,fitting517,questSpot:id=>dead?-1:course.set(id),
   setParcels:parcels(scene,signal),
   checkpoint737,
   restorePosition737(p,refresh=false){
    if(refresh&&(!Number.isFinite(p?.y)||!freePosition737()))return false;
    const at=returnSpot737(p);return !!at&&relocate(at)
   },
   dropPoint(){
    if(dead||current||tour||room||arcade||player.kind||player.air.flying||surf?.wet||town?.entering||window.hall516?.inside)return null;
    const floor=street.support(m.x,m.z);
    return floor&&Math.abs(floor[0]-m.y)<.30?{x:m.x,y:floor[0],z:m.z}:null
   },
   voiceRange(id){
    if(dead||room?.preview||town?.entering)return Infinity;
    const peer=others.get(id),hall=window.hall516;
    if(!peer||peer.touring||peer.removed)return Infinity;
    if(hall?.inside)return hall.voiceRange?.(id)??Infinity;
    if(!present(peer)||!crowd.includes(peer)||facade516?.hasVisitor(id))return Infinity;
    return player.pivot.position.distanceTo(peer.pivot.position)
   },
   canShowTip:()=>!tidal?.busy()&&!dead&&!paused&&!current&&!tour&&!arcade&&!player.kind&&!player.air.flying&&!player.air.land&&!m.moving&&!m.crouching&&!room&&!town?.entering&&!surf.wet&&surf.pose==='idle',
   resendRide12(){broadcast()},
   forgetCup150:id=>town?.bar.forget(id),
   refreshCups150(ids){
    if(dead||!Array.isArray(ids))return;
    if(ids.includes(meId))town.syncDrink150?.();
    return town.bar.sync(ids)
   },
   setPeerRod:(id,n)=>{
    if(id===meId)return;
    if(Number.isInteger(n)&&n>=1&&n<=9)peerRods.set(id,n);else peerRods.delete(id)
   },
   previewFrames,setSovereignOwned:deck.setOwned,sovereignOwned:()=>deck.owned,toggleSovereign:()=>toggleSovereign(),
   golfKey:code=>!!shores?.owns(code),
   golfPad:south=>!!(shores?.grab||south&&shores?.prompt),
   denySovereign,sovereignInput:deck.handle,sovereignActive:()=>board.active,
   town,surf,vaultStation,wardrobePrize658:wardrobePrize658(previewFrames,signal),harborUI18,setRodLevel:n=>{rodTier=Math.max(1,Math.min(9,Math.trunc(Number(n))||1))},
   speak46:i=>speak46(i,()=>prefs),
   tour(host,close,guide46=false){
    if(dead||tour||room||surf.wet)return;
    const ended=()=>{tour=null};
    const current=tour=guide46?flyover46(host,close,ended,{prefs,shop:root.querySelector('.bw6-shop')}):tourPanel(host,close,ended);
    current.fault712=error=>activityFault712('Tour',error,()=>{
     if(tour!==current)return;
     tour=null;
     try{close()}finally{current.cancel()}
    });
    return ()=>current.cancel()
   },
   laserPeer661,punchPeer667:nudge25.receive,chasePeer671:nudge25.receiveChase,syncSuper670:nudge25.syncCooldown,
   laserLeader662:leader=>fair.stand('laser').userData.laser.leader(leader),
   court(id,close){
    if(dead||tour||current||arcade||surf.wet)throw Error('Station busy');
    const match=current=enterCourt(id,fair.stand(id),player,cam,()=>{current=null;boom=0},v=>send518({t:'laser661',v}));
    match.fault712=error=>activityFault712(id,error,()=>{
     if(current!==match)return;
     try{close?.()}finally{
      if(current===match){current=null;boom=0;match.dispose()}
     }
    });
    return match
   },
   itemSpin517(id,slot,age,name,view){
    if(id!=null){
     const peer=others.get(String(id));
     if(!peer||!present(peer)||peer.touring||!(Math.hypot(peer.target.x-itemWheelStand.x,peer.target.z-itemWheelStand.z)<5))return
    }
    return itemStage517.play(id,slot,age,name,id==null?view:null)
   },itemWheelPacket517:itemStage517.packet,nearItemWheel517:itemStage517.near,
   spin517,nearWheel11,wheelPacket11,job517,palm64,supplies25,wheelAngle516:a=>{if(!dead&&!spin)wheel516.userData.turn(a)},
   pullLine:count=>{if(!dead&&player?.kind==='bite'){player.line?.pull?.(count);audio.cue?.('reel')}},
   displaySand:data=>{if(!dead)beach?.update(data,prefs.light)},
   usesAtvPad655:button=>surf.patrol.vehicle==='atv'&&atvPad(button),
   usesAtvKey656:code=>surf.patrol.vehicle==='atv'&&atvKey(code),
   atvCommand656:button=>surf.patrol.vehicle==='atv'?atvCommand('pad',button):null,atvPrompt656:atvPrompt,
   vaultCheer654:tier=>ambient?.vaultCheer654?.(player.pivot.position,tier,prefs),
   wheel516:n=>audio.wheel516?.(n),sayPet153:cmd=>audio.command153?.(cmd,player.model?.voice153),radioMuted147:()=>prefs.muted||!prefs.music||!prefs.master,radio147:b=>audio.radio147?.(b),menuMusic:id=>audio.menuMusic?.(id),endLesson148:()=>audio.endLesson148?.(),unlock148:valid=>audio.unlock148?.(valid),setArcade:on=>{arcade=!!on},fairCue:key=>audio.fairCue?.(key),catchAccent:()=>audio.cue?.('accent'),refreshWear:(wear,avatar)=>{if(dead)return false;if(avatar)me.avatar={...avatar};return attach(player,{avatar:me.avatar,wear:wear??player.wear??{}})},act,say,nearby,icon,upsert,remove,viewPeer,viewLook,dropView,configure,pauseInput,destroy,snapshot,
   correctHome:at=>!!room&&!room.preview&&Number.isFinite(at.x)&&Number.isFinite(at.z)&&relocate(town.world({x:at.x,y:at.y,z:at.z,yaw:at.r})),
   // A network correction moves the board. It does not take it away, and
   // it works above water, where there is no ground to stand on.
   correctBoard31:at=>{
    const swim=!board.active&&surf?.sea?.wet&&!surf.sea.lower&&!surf.sea.climbing&&!surf.patrol.riding&&onSea(at.x,at.z);
    if(dead||room||!board.active&&!swim||![at.x,at.z].every(Number.isFinite)||Math.hypot(at.x-m.x,at.z-m.z)>40)return false;
    m.x=at.x;m.z=at.z;if(!swim&&Number.isFinite(at.y)&&Math.abs(at.y-m.y)<8)m.y=at.y;
    player.position.y=m.y;player.lastX=m.x;player.lastZ=m.z;delay=0;return true
   },
   relocate:at=>!room&&relocate(at)}
 }catch(e){destroy();throw e}
}

export {bindPunch658};
