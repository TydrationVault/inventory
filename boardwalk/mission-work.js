import {missionSea} from './ocean-layout.js';
import {instructor,loanBoard} from './school-layout.js';
// Active interactions hold no reward state. The caller rechecks its stage
// and proximity after success and only then sends the original transaction.
import * as T from './three.js?v=18a1fb25';
import {InstancedMesh} from './coast-instances.js';
import {coastalKit} from './coast-kit.js';
import {avatarFinish} from './coast-atlas.js';
export const jobs25=Object.freeze({
 accept:'map',accept_sail:'patch',accept_voyage:'map',accept_lights:'map',accept_ski:'map',accept_dive:'map',accept_atv:'map',
 launch:'boardLaunch',launch_lights:'boardLaunch',take:'boardGrab',take_lights:'boardGrab',grab:'compass',land:'boardLand',beach:'boardLand',
 patch_sail:'rigging',launch_sail:'shove',dock_sail:'helm',pass_port:'helm',round_beacon:'helm',mark_cargo:'helm',
 take_atv:'key',take_ski:'key',grab_kit:'transfer',light1:'beacon',light2:'beacon',light3:'beacon',
 rescue_swimmer:'rescue',return_ski:'rescue',equip_scuba:'scuba',lift_case:'recovery',lift_reel:'recovery',lift_recorder:'recovery',stow_gear:'stow',
 finish_sail:'repairLog',finish_dive:'map',finish_voyage:'map',finish_lights:'lightsReport',finish_ski:'patient',finish_atv:'transfer',
 give:'returnCompass',deliver:'twine',dig:'dig',tour_cast:'fish',story_start:'map',story_finish:'tickets'
});
const kaiPoint=[instructor.x,instructor.z],boardPoint=[loanBoard.x,loanBoard.z];
const targets={patch_sail:[75,60],...Object.fromEntries(missionSea.lights.map(({x,z},i)=>['light'+(i+1),[x,z]])),lift_case:missionSea.gearEast,lift_reel:missionSea.gearMid,lift_recorder:missionSea.gearFar,stow_gear:missionSea.tanks,take:boardPoint,take_lights:boardPoint,take_ski:[-51,64],give:kaiPoint,deliver:kaiPoint,grab_kit:kaiPoint};
const cap=x=>Math.min(1,Math.max(0,x));
export function work({action,ms,title,root,m,scene,course,player,audio,dive,signal,settled,valid,point}){
 const kind=jobs25[action],aim=point||targets[action];
 if(!Object.hasOwn(jobs25,action))throw Error('No authored animation for '+action);
 const start=performance.now(),x=m.x,z=m.z,dx=aim?aim[0]-x:0,dz=aim?aim[1]-z:0;
 const angle=Math.hypot(dx,dz)>.08?Math.atan2(dx,dz):Math.PI-m.yaw;
 ms=Math.min(5000,Math.max(3000,ms||3450));
 const pose={key:action,kind,progress:0,t:0,x,z,angle};
 const box=document.createElement('div'),bar=document.createElement('progress'),label=document.createElement('div');
 box.setAttribute('role','status');box.setAttribute('aria-live','polite');box.dataset.mission=action;
 box.style.cssText='position:absolute;left:50%;transform:translate(-50%,-50%);top:33%;width:min(85%,308px);box-sizing:border-box;z-index:90;text-align:center;padding:10px 14px;color:#ffe7ac;background:#071d36f7;border:1px solid #efba56a6;box-shadow:0 6px 30px #07182c55;border-radius:15px;font:700 clamp(13px,3.7vw,16px)/1.26 system-ui;pointer-events:none';
 bar.setAttribute('aria-label',title);bar.style.cssText='display:block;margin-top:6px;width:100%;height:10px;accent-color:#ffbf42';bar.max=1;bar.value=0;box.append(label,bar);
 if(kind==='rigging'||kind==='shove')box.style.top='83%';
 const wet=['recovery','rescue','scuba','fish','compass','beacon','boardLaunch'].includes(kind),hot=kind==='key';
 const builder=coastalKit(new T.Group()).build('Action spray',0,0,0,true);
 builder.ball(0,0,0,1,1,1,wet?'glass:#a6f6ff':hot?'glow:#ffba46':'glow:#ffe6ac',6,4);
 const mat=avatarFinish().material.clone();mat.userData.coastShared=true;mat.emissiveIntensity=wet?.64:1.35;
 const fx=new InstancedMesh(builder.finish(),mat,12),orb=new T.Group();
 fx.name='Mission • '+action;fx.frustumCulled=false;fx.castShadow=false;fx.receiveShadow=false;scene.add(fx);
 try{root.append(box)}catch(error){
  fx.removeFromParent();fx.dispose();fx.geometry.dispose();mat.dispose();
  throw error
 }
 if(!dive)window.bwActionPose=pose;

 const nautical=['rigging','shove','helm'].includes(kind);
 const cue=hot?'metal':wet?'swish':kind==='dig'?'woodHit':'toss';
 let done=false,beat=-1;
 function finish(ok){
  if(done)return;done=true;
  signal.removeEventListener('abort',cancel);document.removeEventListener('visibilitychange',changed);
  if(ok&&['recovery','rescue','transfer','stow','patient'].includes(kind)){
   pose.progress=1;scene.userData.transfer25=pose
  }
  if(window.bwActionPose===pose)window.bwActionPose=null;
  if(player.model?.group)player.model.group.userData.missionPose=null;
  try{
   try{
    box.remove();fx.removeFromParent();fx.dispose();fx.geometry.dispose();mat.dispose()
   }finally{
    try{scene.userData.sail25?.finish(action,ok)}finally{dive?.end(ok)}
   }
  }catch(error){settled(false);throw error}
  settled(ok)
 }
 const cancel=()=>finish(false),changed=()=>{if(document.hidden)cancel()};
 signal.addEventListener('abort',cancel,{once:true});document.addEventListener('visibilitychange',changed);
 const job={action,age:0,dive,cancel,frame(){
  if(done)return;
  if(signal.aborted||document.hidden||(!dive&&Math.hypot(m.x-x,m.z-z)>.67)||valid&&!valid())return cancel();
  const elapsed=Math.max(0,performance.now()-start),u=cap(elapsed/ms),t=elapsed*.001;
  this.age=dive?7.25*u:t;pose.progress=u;pose.t=t;
  bar.value=u;
  const text=(dive?dive.title(this.age):title)+' · '+Math.max(0,Math.ceil((ms-elapsed)*.001))+'s';
  if(label.textContent!==text)label.textContent=text;
  const phase=Math.floor(t*(hot?1.85:1.25));
  if(!nautical&&phase!==beat&&u>.11&&u<.9){audio.fairCue(cue);beat=phase}
  const p=player.pivot.position,px=p.x+.54*Math.sin(angle),pz=p.z+.54*Math.cos(angle);
  fx.visible=!nautical&&u>.11&&u<.96&&!dive;
  for(let i=0;i<12;i++){
   const k=(t*(wet?.91:1.73)+i*.38197)%1,a=i*2.4,d=k*(wet?.24:.38),size=Math.sin(Math.PI*k)*(wet?.032:.018);
   orb.position.set(px+Math.cos(a)*d,p.y+(kind==='dig'?.08:hot?.53:.78)+(wet?k*.73:k*(.67-.86*k)),pz+Math.sin(a)*d);
   orb.scale.set(size,size*(hot?2.56:1),size);orb.rotation.z=a;orb.updateMatrix();fx.setMatrixAt(i,orb.matrix)
  }
  fx.instanceMatrix.needsUpdate=true;
  if(u>=1){audio.fairCue('point');finish(true)}
 }};
 return job
}
