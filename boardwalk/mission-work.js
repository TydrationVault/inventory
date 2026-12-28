import {instructor,loanBoard} from './school-layout.js';
import {repairPoint} from './fishing-route5166.js?v=18cdd21ccb';
// Active interactions hold no reward state. The caller rechecks its stage
// and proximity after success and only then sends the original transaction.
import * as T from './three.js?v=18a1fb25';
import {InstancedMesh} from './coast-instances.js';
import {coastalKit} from './coast-kit.js';
import {avatarFinish} from './coast-atlas.js';
const jobs={
 accept:'map',accept_sail:'inspect',accept_voyage:'map',accept_lights:'map',accept_ski:'map',accept_dive:'map',accept_atv:'map',
 launch:'pickup',launch_lights:'pickup',take:'pickup',take_lights:'pickup',grab:'dive',land:'pickup',beach:'pickup',
 patch_sail:'hammer',launch_sail:'controls',dock_sail:'wrench',pass_port:'controls',round_beacon:'controls',mark_cargo:'inspect',
 take_atv:'wrench',take_ski:'controls',grab_kit:'toolbox',light1:'wrench',light2:'wrench',light3:'wrench',
 rescue_swimmer:'pickup',return_ski:'handoff',equip_scuba:'dive',lift_case:'dive',lift_reel:'dive',lift_recorder:'dive',stow_gear:'toolbox',
 finish_sail:'handoff',finish_dive:'map',finish_voyage:'map',finish_lights:'handoff',finish_ski:'handoff',finish_atv:'handoff',
 give:'handoff',deliver:'handoff',dig:'dig',tour_cast:'fish',open_case:'toolbox',repair_engine:'wrench',
 story_start:'map',story_finish:'handoff'
};
const kaiPoint=[instructor.x,instructor.z],boardPoint=[loanBoard.x,loanBoard.z];
const targets={patch_sail:[75,60],light1:[47.5,85],light2:[41,95],light3:[38,105],lift_case:[42,121],lift_reel:[48,126],lift_recorder:[54,131],stow_gear:[55.7,104.6],take:boardPoint,take_lights:boardPoint,open_case:[repairPoint.x,repairPoint.z],repair_engine:[repairPoint.x,repairPoint.z],take_ski:[-54,64],give:kaiPoint,deliver:kaiPoint,grab_kit:kaiPoint};
const cap=x=>Math.min(1,Math.max(0,x));
export function work({action,ms,title,root,m,scene,course,player,audio,dive,signal,settled,valid,point}){
 const kind=jobs[action]||'inspect',aim=point||targets[action];
 const start=performance.now(),x=m.x,z=m.z,dx=aim?aim[0]-x:0,dz=aim?aim[1]-z:0;
 const angle=Math.hypot(dx,dz)>.08?Math.atan2(dx,dz):Math.PI-m.yaw;
 ms=Math.min(5000,Math.max(3000,ms||3450));
 const pose={key:action,kind,progress:0,t:0,x,z,angle};
 if(!dive)window.bwActionPose=pose;
 const box=document.createElement('div'),bar=document.createElement('progress'),label=document.createElement('div');
 box.setAttribute('role','status');box.setAttribute('aria-live','polite');box.dataset.mission=action;
 box.style.cssText='position:absolute;left:50%;transform:translate(-50%,-50%);top:33%;width:min(85%,308px);box-sizing:border-box;z-index:90;text-align:center;padding:10px 14px;color:#ffe7ac;background:#071d36f7;border:1px solid #efba56a6;box-shadow:0 6px 30px #07182c55;border-radius:15px;font:700 clamp(13px,3.7vw,16px)/1.26 system-ui;pointer-events:none';
 bar.setAttribute('aria-label',title);bar.style.cssText='display:block;margin-top:6px;width:100%;height:10px;accent-color:#ffbf42';bar.max=1;bar.value=0;box.append(label,bar);root.append(box);
 const wet=kind==='dive'||kind==='fish'||action.includes('swimmer'),hot=kind==='wrench'||kind==='hammer';
 const builder=coastalKit(new T.Group()).build('Action spray',0,0,0,true);
 builder.ball(0,0,0,1,1,1,wet?'glass:#a6f6ff':hot?'glow:#ffba46':'glow:#ffe6ac',6,4);
 const mat=avatarFinish().material.clone();mat.userData.coastShared=true;mat.emissiveIntensity=wet?.64:1.35;
 const fx=new InstancedMesh(builder.finish(),mat,12),orb=new T.Group();
 fx.name='Mission • '+action;fx.frustumCulled=false;fx.castShadow=false;fx.receiveShadow=false;scene.add(fx);
 const lid=course?.lid,tools=lid&&(action==='open_case'||action==='repair_engine'),prior=lid?.rotation.x;
 const cue=hot?'metal':wet?'swish':kind==='dig'?'woodHit':'toss';
 let done=false,beat=-1;
 function finish(ok){
  if(done)return;done=true;
  signal.removeEventListener('abort',cancel);document.removeEventListener('visibilitychange',changed);
  if(window.bwActionPose===pose)window.bwActionPose=null;
  if(player.model?.group)player.model.group.userData.missionPose=null;
  if(tools)lid.rotation.x=ok?(action==='open_case'?-1.83:0):prior;
  fx.removeFromParent();fx.dispose();fx.geometry.dispose();mat.dispose();box.remove();
  dive?.end(ok);settled(ok)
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
  if(tools)lid.rotation.x=-1.83*(action==='open_case'?cap((u-.22)*2):cap((1-u)*4));
  const phase=Math.floor(t*(hot?1.85:1.25));
  if(phase!==beat&&u>.11&&u<.9){audio.fairCue(cue);beat=phase}
  const p=player.pivot.position,px=p.x+.54*Math.sin(angle),pz=p.z+.54*Math.cos(angle);
  fx.visible=u>.11&&u<.96&&!dive;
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
