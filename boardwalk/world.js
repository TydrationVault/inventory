// TYdration Vault • Boardwalk 5.9.0. Only public appearance and motion belong here.
import * as T from './three.js?v=a3244d03';
import {advance,valid,slots,clamp,fraction,surface} from './land.js?v=a3244d03';
import {clearWardrobe} from './wardrobe.js?v=a3244d03';
import {person,dispose} from './person.js?v=a3244d03';
import {coast} from './scene.js?v=a3244d03';
import {controls} from './controls.js?v=a3244d03';
import {soundscape} from './audio.js?v=a3244d03';
export {slots};
export const defaults=Object.freeze({mouse:50,stick:50,touch:50,invertY:false,deadzone:16,master:80,music:15,ocean:70,effects:55,muted:false});
const approach=(a,b,k)=>a+(b-a)*k;
const delta=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
const idOf=p=>String(p?.id??'');
const angle=v=>Number.isFinite(v)?v:Math.PI;
function prepare(p){
 const slot=Number.isInteger(p.slot)&&slots[p.slot]?p.slot:0;
 const [x,z]=valid(p.x,p.z)?[p.x,p.z]:slots[slot];
 return {x,z,yaw:angle(p.yaw),moving:!!p.moving}
}
function shadow(){
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'varying vec2 st; void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 st;void main(){float a=1.-smoothstep(.03,.49,length(st-.5));gl_FragColor=vec4(.075,.052,.055,.55*a);}'});
 const m=new T.Mesh(new T.PlaneGeometry(1.05,.65),mat);m.rotation.x=-Math.PI/2;
 m.position.set(0,.019,0);return m
}
export async function mountWorld({container,me,players=[],settings={},onMove=()=>{},onProgress=()=>{},onError=()=>{},onMenu=()=>{},signal:outside,audioContext}={}){
 if(!container||!idOf(me))throw Error('A container and player ID are required');
 outside?.throwIfAborted();
 const ac=new AbortController(),{signal}=ac,prefs={...defaults};
 function configure(patch){
  for(const k of Object.keys(defaults)){
   const v=patch?.[k];
   if(typeof defaults[k]==='boolean'){if(typeof v==='boolean')prefs[k]=v}
   else if(Number.isFinite(v))prefs[k]=clamp(v,0,k==='deadzone'?40:100)
  }
 }
 configure(settings);
 const root=document.createElement('div');root.style.cssText='position:absolute;inset:0;overflow:hidden;touch-action:none;user-select:none;background:#92d7f2';
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(56,1,.045,370),others=new Map();
 let renderer,frame,resize,audio,input,player,water,dead=false,time=0,prev=0,paused=false,delay=0,step=.27;
 const meId=idOf(me),m=prepare(me);m.moving=false;
 let yaw=m.yaw,pitch=.158;
 const snapshot=()=>({...m});
 let progress=0;
 function report(amount){if(!dead){progress=Math.min(1,progress+amount);onProgress(progress)}}
 function relocate(at){
  if(dead||!valid(at?.x,at?.z))return false;
  Object.assign(m,{x:at.x,z:at.z,moving:false});
  if(Number.isFinite(at.yaw))yaw=m.yaw=at.yaw;
  player.lastX=m.x;player.lastZ=m.z;player.face=m.yaw;delay=0;return true
 }
 function destroy(){
  if(dead)return;dead=true;
  cancelAnimationFrame(frame);outside?.removeEventListener('abort',destroy);
  ac.abort();resize?.disconnect();audio?.destroy();dispose(scene);
  renderer?.dispose();renderer?.forceContextLoss();root.remove();others.clear();clearWardrobe()
 }
 function fail(e){if(dead)return;destroy();onError(e)}
 outside?.addEventListener('abort',destroy,{once:true});
 function label(name){
  const tag=document.createElement('div');
  tag.textContent=String(name||'').slice(0,36);tag.dir='auto';
  tag.style.cssText='position:absolute;top:0;left:0;pointer-events:none;display:none;white-space:nowrap;max-width:42%;overflow:hidden;text-overflow:ellipsis;padding:4px 10px 5px;border-radius:10px;border:1px solid #d8faff66;box-shadow:0 2px 6px #02183136;background:#031b36df;color:white;font:650 13px/16px Arial,sans-serif';
  root.append(tag);return tag
 }
 function attach(rec,p){
  const avatar={...(p.avatar||{})};
  if(p.wear)avatar.wear=p.wear;
  const serial=JSON.stringify(avatar);if(serial===rec.serial)return rec.load;
  rec.serial=serial;
  return rec.load=person(avatar,signal).then(obj=>{
   if(dead||rec.removed||serial!==rec.serial){dispose(obj.group);return}
   if(rec.model)dispose(rec.model.group);
   rec.model=obj;rec.pivot.add(obj.group)
  })
 }
 function actor(p,self=false){
  const target=self?m:prepare(p),pivot=new T.Group(),spot=shadow();
  scene.add(pivot);pivot.add(spot);
  const a={target,pivot,spot,tag:self?null:label(p.username),seq:-1,face:target.yaw,lastX:target.x,lastZ:target.z};
  pivot.position.set(target.x,surface(target.x,target.z)[0],target.z);
  attach(a,p);return a
 }
 function upsert(p){
  const id=idOf(p);if(!id||dead||id===meId)return;
  let rec=others.get(id);
  if(!rec){
   if(others.size>=5)return;
   rec=actor(p);others.set(id,rec);
   rec.load.catch(e=>{if(!rec.removed&&!dead)console.warn('Boardwalk appearance',e.message)});
  }
  if(Number.isFinite(p.seq)){if(p.seq<=rec.seq)return;rec.seq=p.seq}
  if(p.username)rec.tag.textContent=String(p.username).slice(0,36);
  if(p.avatar)attach(rec,p).catch(()=>{});
  if(valid(p.x,p.z)){rec.target.x=p.x;rec.target.z=p.z}
  if(Number.isFinite(p.yaw))rec.target.yaw=p.yaw;
  if(typeof p.moving==='boolean')rec.target.moving=p.moving;
 }
 function remove(id){
  const a=others.get(String(id));if(!a)return;
  a.removed=true;a.tag.remove();dispose(a.pivot);others.delete(String(id))
 }
 function stop(){if(m.moving){m.moving=false;onMove(snapshot())}}
 function pauseInput(b=true){paused=!!b;input.pause(paused);if(paused)stop()}
 const D=new T.Vector3(),B=new T.Vector3();
 function body(a,dt,self){
  const p=a.pivot.position,t=a.target;
  if(self){p.x=m.x;p.z=m.z}
  else{
   const w=Math.hypot(p.x-t.x,p.z-t.z)>2?1:1-Math.exp(-dt*12);
   const nx=approach(p.x,t.x,w),nz=approach(p.z,t.z,w);
   if(valid(nx,nz)){p.x=nx;p.z=nz}else{p.x=t.x;p.z=t.z}
  }
  const floor=surface(p.x,p.z),dist=Math.hypot(p.x-a.lastX,p.z-a.lastZ);
  p.y=floor[0];a.lastX=p.x;a.lastZ=p.z;
  a.face+=delta(a.face,t.yaw)*(1-Math.exp(-dt*15));a.pivot.rotation.y=Math.PI-a.face;
  a.model?.update(dt,Math.min(dist,dt*2.2));
  a.spot.visible=p.y===0||p.y===2;
  if(self){
   step+=dist;
   if(step>=.62){audio.step(floor[1]);step%=.62}
   audio.tick(p.x,p.z);
  }
 }
 function tags(){
  const w=root.clientWidth,h=root.clientHeight,used=[];
  for(const a of others.values()){
   const tag=a.tag,p=a.pivot.position;
   B.copy(p);B.y+=(a.model?.height||1.8)+.22;
   const d=cam.position.distanceTo(B),blocked=d>=36||fraction(cam.position,B,0)<.995;
   B.project(cam);
   if(blocked||!a.model||B.z>1||B.z< -1||Math.abs(B.x)>1||Math.abs(B.y)>1){tag.style.display='none';continue}
   tag.style.display='block';tag.style.opacity=String(clamp((36-d)/9,0,1));
   const mid=tag.offsetWidth/2;
   const x=clamp(w*.5*(1+B.x),mid+5,w-mid-5);let y=h*.5*(1-B.y)-tag.offsetHeight;
   while(used.some(q=>Math.abs(x-q.x)<mid+q.mid+3&&Math.abs(y-q.y)<29))y-=30;
   used.push({x,y,mid});tag.style.transform='translate3d('+Math.round(x-mid)+'px,'+Math.round(y)+'px,0)'
  }
 }
 function tick(now){
  if(dead)return;
  try{
   const dt=prev?clamp((now-prev)/1000,0,.09):0;prev=now;time+=dt;
   const [x,z,dx,dy]=input.poll(dt);yaw+=dx;pitch=clamp(pitch+dy,-.14,.96);
   const s=Math.sin(yaw),c=Math.cos(yaw),ax=x*c-z*s,az=x*s+z*c;
   const oldX=m.x,oldZ=m.z;
   if(!paused)advance(m,ax*dt*1.85,az*dt*1.85);
   const moved=Math.hypot(m.x-oldX,m.z-oldZ)>.0001;
   if(moved)m.yaw=Math.atan2(ax,-az);
   delay-=dt;
   if(moved!==m.moving||(moved&&delay<=0)){m.moving=moved;delay=.10;onMove(snapshot())}
   body(player,dt,true);for(const a of others.values())body(a,dt,false);
   const p=player.pivot.position;
   D.copy(p);D.y+=1.23;
   const radius=cam.aspect<.9?4.35:3.95;
   B.set(-s*Math.cos(pitch),Math.sin(pitch),c*Math.cos(pitch)).multiplyScalar(radius).add(D);
   const f=fraction(D,B);
   cam.position.copy(D).lerp(B,Math.max(.035,f-.014));cam.lookAt(D);cam.updateMatrixWorld();
   player.pivot.visible=f>.22;
   tags();water(time);renderer.render(scene,cam);frame=requestAnimationFrame(tick)
  }catch(e){fail(e)}
 }
 try{
  container.append(root);report(.03);signal.throwIfAborted();
  renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance',alpha:false});
  const canvas=renderer.domElement;canvas.style.cssText='display:block;width:100%;height:100%;touch-action:none';root.append(canvas);
  canvas.addEventListener('webglcontextlost',()=>fail(Error('Graphics context lost. Please retry.')),{signal});
  const size=()=>{
   const w=Math.max(1,root.clientWidth),h=Math.max(1,root.clientHeight);
   renderer.setPixelRatio(Math.min(devicePixelRatio,1.65,Math.sqrt(1850000/(w*h))));
   renderer.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<h?64:54;cam.updateProjectionMatrix();
  };
  resize=new ResizeObserver(size);resize.observe(root);size();
  input=controls(canvas,root,signal,prefs,onMenu);audio=soundscape(signal,prefs,audioContext);
  window.addEventListener('blur',stop,{signal});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()},{signal});
  player=actor(me,true);
  for(const p of players)upsert(p);
  // Progress reports completed stages. No timer is used to guess bytes transferred.
  const task=(promise,weight)=>promise.then(result=>{signal.throwIfAborted();report(weight);return result});
  const all=Array.from(others.values());
  [water]=await Promise.all([task(coast(scene,renderer,signal),.44),task(player.load,all.length ? .26 : .46),
   ...all.map(a=>task(a.load.catch(()=>null),.20/all.length))]);
  signal.throwIfAborted();onMove(snapshot());tick(performance.now());signal.throwIfAborted();report(1);signal.throwIfAborted();
  return {upsert,remove,configure,pauseInput,destroy,snapshot,relocate}
 }catch(e){destroy();throw e}
}
