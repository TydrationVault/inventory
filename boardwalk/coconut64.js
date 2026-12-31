// Coco's final stop. Only the rendered actor follows the palm; the server
// and the local movement controller keep the original, walkable footprint.
import * as T from './three.js?v=18a1fb25';
import {coastalKit} from './coast-kit.js';
import {avatarFinish} from './coast-atlas.js';
import {dunePalms} from './shore-layout.js';
import {sandRise} from './coast-tide.js';

const [x,z,yaw,size]=dunePalms.find(([u,v])=>u===34.88&&v===39.4);
const clamp=t=>Math.max(0,Math.min(1,t)),smooth=t=>(t=clamp(t),t*t*(3-2*t));
const {sin,cos,PI}=Math;
const mix=(a,b,t)=>a+(b-a)*t;
const anchorY=sandRise(x,z);
// Match shore-games.fanPalm's curved trunk and the island instance transform.
function trunk(y){
 const t=clamp((y/size+.057)/4.68),u=(.641*t*t-.149*t)*size,v=.167*t*t*size;
 return [x+u*cos(yaw)+v*sin(yaw),z-u*sin(yaw)+v*cos(yaw),(.231-.119*t)*size]
}
const crown=4.623*size,[cx,cz]=trunk(crown);
const fruitAt=[cx+.269,anchorY+crown-.321,cz+.215];
const landing=[x+.57,sandRise(x+.57,z+1.28)+.15,z+1.28];
const fallTime=Math.sqrt(2*(fruitAt[1]-landing[1])/9.81);
const branch=[fruitAt[0],fruitAt[1]+.169,fruitAt[2]];
const gripAngles=[['Left',1],['Right',-1]];
function props(scene){
 const root=new T.Group(),kit=coastalKit(root),finish=avatarFinish().material.clone();
 root.name='Coco • harvest';finish.userData.coastShared=true;finish.emissiveIntensity=.65;
 const part=(name,paint)=>{
  const b=kit.build(name,0,0,0,true);paint(b);
  const mesh=new T.Mesh(b.finish(),finish);mesh.name=name;root.add(mesh);mesh.receiveShadow=true;
  return mesh
 };
 const fruit=part('Golden coconut',b=>{
  b.ball(0,0,0,.143,.16,.14,'wood:#b56e28',14);
  for(let i=0;i<14;i++){
   const a=i*2*PI/14,px=.137*cos(a),pz=.137*sin(a);
   b.tube(.39*px,-.138,.39*pz,px,.01,pz,.004,.006,'wood:#de9f45',5);
   b.tube(px,.01,pz,.27*px,.153,.27*pz,.006,.005,'wood:#dda34b',5)
  }
  for(let i=0;i<3;i++){
   const a=i*2*PI/3;
   b.ball(.034*cos(a),-.152,.034*sin(a),.016,.012,.016,'wood:#502d19',6);
   b.ball(.037*cos(a),.151,.037*sin(a),.041,.019,.049,'leaf:#97aa3c',7)
  }
 });
 fruit.position.set(...fruitAt);
 const stem=part('Coconut stalk',b=>b.tube(cx+.105,anchorY+crown-.03,cz+.075,...branch,.03,.018,'leaf:#93a536',8));
 const axe=part('Coco’s loaner hatchet',b=>{
  b.tube(0,-.093,0,0,.353,0,.023,.019,'wood:#cc8245',9);
  b.tube(0,-.092,0,0,.078,0,.027,.025,'rubber:#124850',9);
  for(let j=0;j<5;j++)b.torus(0,-.088+.034*j,0,.026,.003,'rope:#f6bd5e');
  b.box(0,.309,.017,.061,.076,.155,'metal:#365b71');
  b.box(0,.309,.105,.041,.112,.081,'metal:#8bb3c2');
  b.box(0,.308,.154,.021,.145,.027,'metal:#edfafc');
  b.box(0,.309,-.06,.065,.07,.018,'metal:#ffc654')
 });
 axe.visible=false;
 const shadow=new T.Mesh(new T.CircleGeometry(.166,22),new T.MeshBasicMaterial({color:0x3d260f,transparent:true,depthWrite:false,opacity:.35}));
 shadow.rotation.x=-PI/2;shadow.visible=false;root.add(shadow);
 scene.add(root);
 return {axe,stem,fruit,shadow,dispose(){
  root.removeFromParent();root.traverse(o=>o.geometry?.dispose());finish.dispose();shadow.material.dispose()
 }}
}
export function coconutClimb({scene,player,m,signal,audio,valid,settled,paused}){
 const model=player.model,group=model.group;
 const {axe,stem,fruit,shadow,dispose}=props(scene);
 const height=model.height||1.83,top=crown-.16-height*.904;
 const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
 const launch=[m.x,m.z],hand=new T.Vector3(),target=new T.Vector3();
 let phase='up',age=0,last=performance.now(),hits=0,done=false,grounded=false;
 let hitTime=Infinity,armed=0,step=0,walked=null,fall=-1,elapsed=0,bodyY=0,frameIn=0,wind=0,impact=0,reachDown=0,raised=0;
 const switchTo=next=>{phase=next;age=0};
 const pose={kind:'coconut64',weight:0,solve};
 const cancel=()=>finish(false),hide=()=>{if(document.hidden)cancel()};
 signal.addEventListener('abort',cancel,{once:true});document.addEventListener('visibilitychange',hide);
 function finish(ok){
  if(done)return;
  done=true;signal.removeEventListener('abort',cancel);document.removeEventListener('visibilitychange',hide);
  if(group.userData.missionPose===pose)group.userData.missionPose=null;
  try{dispose()}catch(error){settled(false);throw error}
  // Walk back from the trunk instead of sliding to the old spot.
  if(walked&&bodyY<.06)player.stage14={x:walked[0],z:walked[1],yaw:walked[2],pace:0,step:0,there:false};
  settled(ok)
 }
 function allowed(){
  return !done&&player.model===model&&!document.hidden&&!signal.aborted&&
   Math.hypot(m.x-launch[0],m.z-launch[1])<.65&&valid()
 }
 function press(){
  if(!allowed()||paused())return;
  // An input counts only in a waiting pose. Repeats during the stroke,
  // descent, or pickup cannot skip a beat or submit a second event.
  if(phase==='ready')switchTo('swing');
  else if(phase==='collect')switchTo('pickup')
 }
 function frame(){
  if(!allowed())return cancel();
  const now=performance.now(),dt=Math.min(.1,Math.max(0,(now-last)/1000));last=now;
  if(paused())return;
  age+=dt;elapsed+=dt;
  if(phase==='up'&&age>=4.32)switchTo('ready');
  if(phase==='swing'){
   if(age-dt<.47&&age>=.47){hits++;hitTime=elapsed;audio.fairCue('woodHit')}
   if(age>=.88)switchTo(hits===2?'down':'ready')
  }
  if(phase==='down'&&age>=3.28)switchTo('collect');
  if(phase==='pickup'&&age>=1.56){audio.fairCue('point');return finish(true)}
  if(age>=90)return cancel();
  const up=phase==='up',down=phase==='down',low=phase==='collect'||phase==='pickup';
  const u=up?smooth((age-1.18)/3.14):down?1-smooth((age-.21)/2.74):low?0:1;
  // Walk up as anyone would. The climb takes over once both feet are down,
  // which is about half a second after the last step.
  pose.begun=!up||age>1.14;
  bodyY=top*u;
  frameIn=up?smooth(age/.54):phase==='pickup'?1-smooth((age-1.18)/.38):1;
  wind=phase==='swing'?smooth(age/.29)*(1-smooth((age-.29)/.18)):0;
  impact=phase==='swing'?smooth((age-.29)/.18)*(1-smooth((age-.52)/.34)):0;
  pose.weight=up?smooth((age-1.15)/.40):down?1-smooth((age-2.71)/.47):phase==='pickup'?smooth(age/.33)*(1-smooth((age-1.15)/.35)):low?0:1;
  reachDown=phase==='pickup'?smooth(age/.54)*(1-smooth((age-.59)/.57)):0;
  raised=phase==='pickup'?smooth((age-.5)/.6):0;
  axe.visible=phase==='ready'||phase==='swing';
  // Let go of the bark to draw the hatchet, and take hold again after.
  armed=clamp(armed+(axe.visible?dt:-dt)/.34);
  step=dt;
  fall=hits===2?elapsed-hitTime:-1;
  if(fall<0){
   const shake=hits?Math.exp(-6*(elapsed-hitTime))*sin((elapsed-hitTime)*32):0;
   fruit.position.x=fruitAt[0]+.061*shake;fruit.rotation.z=.27*shake;
  }else{
   stem.visible=false;
   const f=clamp(fall/fallTime),roll=clamp(fall/(fallTime+.32));
   const bounce=Math.max(0,fall-fallTime);
   const y=fruitAt[1]-4.905*(f*fallTime)**2+Math.max(0,bounce*(1.66-4.905*bounce));
   if(f>=1&&!grounded){grounded=true;audio.fairCue('bounce')}
   const fx=mix(fruitAt[0],landing[0],roll),fz=mix(fruitAt[2],landing[2],roll);
   fruit.position.set(fx,y,fz);fruit.rotation.set(-3.24*roll,2.3*f,1.46*roll);
   shadow.visible=true;shadow.position.set(fx,sandRise(fx,fz)+.013,fz);
   shadow.material.opacity=.38*clamp(1-(y-landing[1])*.54)*(1-raised)
  }
 }
 function solve({crouch,body,arm,reach,direct}){
  if(phase==='pickup'){
   crouch(.52*reachDown,0,.12*reachDown);body(.78*reachDown,.18*reachDown,-.08*reachDown,.12);
   arm('Left',[.34,.91-.35*reachDown,.34],[0,-1,.25],.4);
   arm('Right',[-.15,1.13-.91*reachDown,.37+.25*reachDown],[0,-.7,.62],1.18);
   return
  }
  const s=group.scale.x,cycle=bodyY*2*PI/.71;
  const stride=smooth(bodyY/.36)*smooth((top-bodyY)/.35),sway=sin(cycle)*stride;
  body(.095+.041*Math.abs(sway),.082*sway-.41*wind+.27*impact,.044*sway,-.16+.07*impact);
  for(const [side,g] of gripAngles){
   const lift=sin(cycle+g*PI/2)*stride;
   const release=Math.max(0,-g*sin(cycle))**2*stride;
   const ankle=.23-.167*lift;
   reach(side+'UpLeg',side+'Leg',side+'Foot',[g*.145,ankle,.249-.1*release],[g*.81,.15,1]);
   direct(side+'Foot',side+'ToeBase',[-g*.24,-.36,.89]);
   const draw=g<0?smooth(armed):0;
   const tilt=impact?axe.rotation.x:.02-.89*wind;
   const haft=[-.327-.08*wind+.03*impact,1.38+.391*wind+.149*impact,.104-.27*wind+.065*impact];
   if(draw===1){
    arm(side,haft,[.07,-.06,1],1.66,[0,cos(tilt),sin(tilt)])
   }else{
    // The opposite hand advances as each knee rises. Leave a small arc
    // clear of the bark on recovery, then close the fingers around it.
    const wrist=1.45+.211*lift;
    const [,zy,radius]=trunk(bodyY+wrist*s),[,waist]=trunk(bodyY+.95);
    const bark=[g*(.137+.037*release),wrist,(waist+.545-zy-radius*.6)/s-.097-.077*release];
    // Swing the hand wide of the trunk between the bark and the hatchet.
    arm(side,[mix(bark[0],haft[0],draw)-.09*sin(PI*draw),mix(bark[1],haft[1],draw),mix(bark[2],haft[2],draw)],
      [mix(-g*.58,.07,draw),mix(.28,-.06,draw),1],mix(1.33-release*.87,1.66,draw),draw?[0,cos(tilt*draw),sin(tilt*draw)]:null)
   }
  }
 }
 function cinematic(cam){
  // Called between the regular camera pass and the scene render.
  // world.js restores the player's authoritative pivot immediately after.
  const pivot=player.pivot;
  if(bodyY>.06)player.spot.visible=false;
  const [tx,tz]=trunk(bodyY+.95);
  const collect=phase==='collect'||phase==='pickup'?1:phase==='down'?smooth((age-2.8)/.48):0;
  const angle=PI-2.26*collect;
  const startYaw=pivot.rotation.y;
  const stood=phase==='up'?clamp(age/.62):1;
  const px=mix(launch[0],tx,stood),pz=mix(launch[1],tz+.545,stood);
  // Step up to the trunk with the ordinary walk.
  pose.pace=walked&&step>0&&stood<1?Math.min(4,Math.hypot(px-walked[0],pz-walked[1])/step):0;
  walked=[px,pz];
  const groundOffset=group.userData.tide14?.ground||0;
  pivot.position.set(px,mix(pivot.position.y,anchorY+bodyY-groundOffset,stood),pz);
  pivot.rotation.y=startYaw+Math.atan2(sin(angle-startYaw),cos(angle-startYaw))*stood;
  walked[2]=pivot.rotation.y;
  if(axe.visible){
   model.hand25('Right',hand);axe.position.copy(hand);
   const cutZ=hand.z-branch[2],cutY=branch[1]-hand.y;
   const strike=Math.atan2(cutZ,cutY)-.46;
   axe.rotation.set(mix(.02-.89*wind,strike,impact),PI,.08-.08*impact,'YXZ')
  }
  if(phase==='pickup'&&age>.44){
   model.hand25('Right',hand);hand.y-=.09;
   fruit.position.lerp(hand,smooth((age-.44)/.17));
   fruit.visible=age<1.27
  }
  const follow=clamp(fall<0?0:fall/1.08);
  const reveal=follow*(1-smooth((fall-1.36)/1.69));
  const middle=anchorY+bodyY+height*.54;
  const lookY=mix(middle,mix(middle,landing[1],.45),reveal);
  const needed=(height*.87+2.12*reveal)*cam.zoom/Math.tan(cam.fov*PI/360);
  const range=Math.max(2.78,needed,1.18*cam.zoom/(Math.tan(cam.fov*PI/360)*cam.aspect));
  // On the wide shot, clear the striped umbrella and the cabana roof.
  const turn=1.16+.82*collect+.94*reveal;
  const blend=reduced?1:frameIn;
  target.set(tx+sin(turn)*range,lookY+.41+collect*.27,tz+.34+cos(turn)*range);
  cam.position.lerp(target,blend);
  const before=cam.quaternion.clone();
  cam.lookAt(tx+.092,lookY,tz+.39+.23*collect);
  if(blend<1)cam.quaternion.copy(before.slerp(cam.quaternion,blend))
 }
 return {palm:pose,action:'coconut64',press,cancel,frame,cinematic,
  get label(){
   return phase==='ready'?'Swing hatchet · '+(hits+1)+'/2':phase==='collect'?'Pick up coconut':''
  }}
}
