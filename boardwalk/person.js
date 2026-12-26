import {mastery} from './mastery.js?v=d4719300';
import {actions} from './poses.js?v=f4b22521';
import * as T from './three.js?v=18a1fb25';
import {dress,pose,joints,seat,visibleIndices,rig,at,turn,aim,LAYER} from './wardrobe.js?v=f4b22521';

// One cycle is two ground contacts. Local +Z is forward, +X is left.
// Foot travel and the upper body share a phase even through speed changes.
const tau=2*Math.PI;
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1];
const ease=x=>(x=Math.max(0,Math.min(1,x)),x*x*(3-2*x));
const mix=(a,b,t)=>a+(b-a)*t;
function stride(v,phase,k,run,span,pace){
 if(k<.0001)return;
 const W=v.W,r=rig(v.body),a=phase*tau;
 const rotate=(bone,axis,angle)=>{
  const j=r.i[bone];if(j>=0)turn(W,r.kids[j],at(W,j),axis,angle*k)
 };
 // Lead with the pelvis, pass body weight over the planted foot, then
 // counter-rotate through the ribs and shoulders. Keep the head steady.
 const drive=.35+.65*pace,armBeat=a+run*.54;
 const lead=Math.cos(a+.04),transfer=Math.sin(a+.08+run*.38);
 const roll=(.052-.016*run)*transfer;
 const twist=(.15-.02*run)*lead*drive, chest=(.176+.04*run)*Math.cos(armBeat-.07)*drive;
 const lean=(.115+.09*run+.022*Math.cos(2*a-.36))*drive;
 rotate('Hips',Y,-twist);rotate('Hips',Z,roll);
 rotate('Spine',Y,twist+.4*chest);rotate('Spine',Z,-roll-.046*transfer);
 rotate('Spine',X,.68*lean);
 rotate('Spine1',X,.32*lean);rotate('Spine2',Y,.6*chest);
 rotate('Neck',Y,-.92*chest);rotate('Neck',Z,.036*transfer);
 rotate('Neck',X,-.84*lean);
 const low=.04+.098*run;
 const drop=.015+(.047+.013*run+(.032+.018*run)*Math.cos(2*(a-tau*low)))*drive;
 const sway=(.045-.025*run)*transfer*(.6+.4*pace);
 for(let i=0;i<v.body.n;i++){
  W[i*16+12]+=sway*k;
  W[i*16+13]-=drop*k;
 }
 for(const [s,sign] of [['Left',1],['Right',-1]]){
  const p=(phase+(sign===1?0:.5))%1;
  const hip=s+'UpLeg',knee=s+'Leg',ankle=s+'Foot',toe=s+'ToeBase';
  const h=at(W,r.i[hip]),j=at(W,r.i[knee]),f=at(W,r.i[ankle]);
  const l1=Math.hypot(h[0]-j[0],h[1]-j[1],h[2]-j[2]);
  const l2=Math.hypot(j[0]-f[0],j[1]-f[1],j[2]-f[2]);
  // Walk uses double support. The jog leaves the ground before the
  // opposite foot strikes, with a higher heel recovery and knee drive.
  const stance=.535-.235*run-.036*run*ease((span-2.75)/.46),rock=.30-.19*run;
  const flight=Math.max(0,(p-stance)/(1-stance));
  const rise=ease((p-rock)/(stance-rock))*(1-ease((p-.59+.1*run)/(.21+.07*run)));
  const heel=1-ease(p/.09)+ease((p-.87)/.13);
  const toeOff=(.85+.15*run)*rise*drive, pitch=toeOff-(.22-.06*run)*heel*drive;
  const recovery=Math.sin(Math.PI*flight);
  const lateLift=ease((p-.775+.045*run)/.135)*(1-ease((p-.915+.035*run)/(.085+.035*run)));
  // Ground velocity cancels during support. Roll the foot around the
  // metatarsals rather than letting the shoe sink at push-off.
  const reachZ=(.396-.111*run)*drive+span*(ease(flight)-p);
  const lift=.18*Math.sin(toeOff)-.103*(1-Math.cos(toeOff))+.014*heel*drive+
             (.062+.228*run)*recovery*recovery*drive+.10*run*Math.sin(tau*flight)*recovery+
             (.045+.032*run)*lateLift*drive;
  const push=.18*(1-Math.cos(toeOff))+.103*Math.sin(toeOff);
  // Solve the knee on the sagittal plane of the moving hip and foot.
  // The foot lands near the body's centerline, then tracks straight back.
  const x=mix(f[0],sign*(.082-.023*run+.021*recovery),k)-h[0];
  const z=mix(f[2],reachZ+push,k)-h[2];
  const d=h[1]-mix(f[1],.107+lift,k);
  // Soften terminal extension to avoid snapping through a straight knee.
  const len=Math.hypot(d,z,x),limit=l1+l2-.018;
  const reach=len<=limit?len:limit+.018*(1-Math.exp((limit-len)/.018));
  const angle=Math.atan2(z,d);
  const bend=(u,w)=>Math.acos(Math.max(-1,Math.min(1,(u*u+reach*reach-w*w)/(2*u*reach))));
  const upper=angle+bend(l1,l2),lower=angle-bend(l2,l1);
  const side=Math.atan2(x,d);
  const axis=t=>[Math.sin(side)*Math.cos(t),-Math.cos(side)*Math.cos(t),Math.sin(t)];
  // Fade out the knee bend too, so the final frame matches the idle rig.
  const uLeg=axis(upper),lLeg=axis(lower);
  if(k<.33){
   const t=ease(k/.33);
   for(let i=0;i<3;i++){
    uLeg[i]=mix((j[i]-h[i])/l1,uLeg[i],t);
    lLeg[i]=mix((f[i]-j[i])/l2,lLeg[i],t)
   }
  }
  aim(W,r,hip,knee,uLeg);
  aim(W,r,knee,ankle,lLeg);
  const tilt=.529+pitch*k;
  aim(W,r,ankle,toe,[.058*sign,-Math.sin(tilt),Math.cos(tilt)]);
  rotate(toe,X,-.85*toeOff);

  // The opposite arm leads each step. Arc the elbows away from the
  // ribs and bring each wrist back inward on the forward swing.
  const swing=sign*Math.cos(armBeat+.07);
  const forward=.5-.5*swing;
  const u=(.12+.22*run+(.52+.21*run)*swing)*drive;
  const flex=.25+(.23+1.07*run-(.15-.145*run)*sign*Math.cos(armBeat-.29))*drive;
  const arm=(from,to,side,theta)=>{
   const b=at(W,r.i[s+from]),c=at(W,r.i[s+to]);
   const dx=c[0]-b[0],dy=c[1]-b[1],dz=c[2]-b[2],n=Math.hypot(dx,dy,dz)||1;
   aim(W,r,s+from,s+to,[mix(dx/n,sign*side,k),mix(dy/n,-Math.cos(theta),k),mix(dz/n,-Math.sin(theta),k)])
  };
  rotate(s+'Shoulder',Z,sign*(.10+.045*run)*forward*drive);
  arm('Arm','ForeArm',.26+.12*run+.07*swing,u);
  arm('ForeArm','Hand',.102-(.305+.15*run)*forward,u-flex);
  arm('Hand','HandMiddle4',.042-.22*forward,u-flex+.07+.108*sign*Math.sin(armBeat-.22));
 }
}
// Preserve a planted landing and give the leading leg a knee lift. This
// pose runs on the same rig and clothing as the distance-driven walk.
function jumpPose(v,air,k,lead){
 if(!air)return;
 const r=rig(v.body),W=v.W;
 const bend=air.land>0?.42*Math.sin(Math.PI*air.land/.17):0;
 if(!bend&&!k)return;
 const rotate=(bone,axis,a)=>{
  const i=r.i[bone];if(i>=0)turn(W,r.kids[i],at(W,i),axis,a)
 };
 const drop=.845*(1-Math.cos(bend));
 if(drop)for(let i=0;i<v.body.n;i++)W[16*i+13]-=drop;
 rotate('Spine',X,.12*k+.33*bend);
 rotate('Neck',X,-.11*k-.25*bend);
 const rise=Math.max(-1,Math.min(1,air.v/6.15));
 for(const [s,sign] of [['Left',1],['Right',-1]]){
  const front=sign===lead;
  rotate(s+'UpLeg',X,-bend-(front?.80:.22)*k);
  rotate(s+'Leg',X,2*bend+(front?.99:1.03)*k);
  rotate(s+'Foot',X,-bend-(front?.04:.46)*k);
  rotate(s+'Arm',Z,sign*(.49-.14*rise)*k);
  rotate(s+'Arm',X,(front?.42:-.60)*k+.2*bend);
  rotate(s+'ForeArm',X,-(.30+(front?0:.46))*k)
 }
}
const vs=`
 varying vec2 tex;
 varying vec3 N;
 uniform float bias;
 #ifdef HANDS
 // Both starter bodies share the same bind mesh. The rig supplies one
 // knuckle bone per hand. Bend distal joints in bind space before skinning.
 uniform vec4 fingers;
 void curl(inout vec3 point,inout vec3 normal0,float pivot,float radians0){
   float c=cos(radians0),s=sin(radians0);
   mat2 bend=mat2(c,s,-s,c);
   vec2 origin=vec2(.30*sign(point.x),pivot);
   point.xy=origin+bend*(point.xy-origin);
   normal0.xy=bend*normal0.xy;
 }
 #endif
 #ifdef FLEX
 attribute vec4 ids,weights;
 uniform vec4 bones[84];
 mat4 skin(float id){
  int i=int(id)*3;
  return transpose(mat4(bones[i],bones[i+1],bones[i+2],vec4(0.,0.,0.,1.)));
 }
 #endif
 void main(){
 mat4 m=mat4(1.);
 #ifdef FLEX
 m=skin(ids.x)*weights.x+skin(ids.y)*weights.y+skin(ids.z)*weights.z+skin(ids.w)*weights.w;
 #endif
 vec3 local=position,n=normal;
 #ifdef HANDS
 float grip=position.x<0.?fingers.x:fingers.y;
 if(grip>0. && abs(position.x)>.24 && abs(position.x)<.34 && position.y>.77 && position.y<.92){
   if(position.y<.874){
     bool indexFinger=position.z+.25*position.y>.305;
     float bend=-sign(position.x)*grip;
     if(indexFinger&&position.x<0.)bend*=1.-fingers.z;
     if(position.y<.826)curl(local,n,.826,.88*bend);
     if(position.y<.846)curl(local,n,.846,1.31*bend);
     if(fingers.z>0.)curl(local,n,.873,1.34*bend);
   }else if(position.x<0.&&fingers.w>0.){
     float thumb=smoothstep(.104,.135,position.z)*fingers.w;
     local.zy+=vec2(.046,.033)*thumb;
   }
 }
 #endif
 N=mat3(modelMatrix*m)*n;
 tex=uv;
 gl_Position=projectionMatrix*modelViewMatrix*m*vec4(local,1.);
 gl_Position.z-=bias/gl_Position.w;
 }`;
const fs=`
 varying vec2 tex;
 varying vec3 N;
 uniform sampler2D map;
 uniform vec3 base,accent;
 void main(){
 vec4 c=texture2D(map,tex);
 vec3 tint=c.a>.74?base:(c.a>.37?accent:vec3(1.));
 float sun=max(dot(normalize(N),normalize(vec3(-.73,.91,.62))),0.);
 vec3 lit=vec3(.82,.84,.9)+sun*vec3(.39,.32,.21);
 gl_FragColor=vec4(c.rgb*tint*lit,1.);
 }`;
export function dispose(root){
 root.traverse(o=>{o.geometry?.dispose();const m=o.material;if(m){m.uniforms?.map?.value.dispose();m.map?.dispose();m.dispose()}o.shadow?.dispose()});
 root.removeFromParent();
}
export async function person(avatar,signal){
 const v={name:'idle',life:0,t:0,fingers:new Float32Array(4)},group=new T.Group(),pieces=[];
 await dress(v,avatar||{},9,signal);signal?.throwIfAborted();const cfg=v.cfg,r=rig(v.body);
 if(!cfg.parts.find(x=>x.slot==='top')||!cfg.parts.find(x=>x.slot==='bottom'))throw Error('Outfit unavailable');
 if(avatar?.guard517){
  cfg.hide.push('top');
  cfg.cover=cfg.parts.filter(x=>!cfg.hide.includes(x.slot)).flatMap(x=>x.e.covers||[]);
 }
 const scale=1.83*cfg.h/(r.hi-r.lo);group.scale.setScalar(scale);
 group.position.y=.016-r.lo*scale;
 function part(x,hide){
  const {A,e,t,slot}=x;
  const indices=visibleIndices(A,e,hide);if(!indices.length)return;
  const g=new T.BufferGeometry();
  const attribute=(name,data,n)=>g.setAttribute(name,new T.BufferAttribute(data,n));
  attribute('position',A.pos,3);attribute('normal',A.nrm,3);attribute('uv',A.uv,2);
  if(A.skin){attribute('ids',A.jidx,4);attribute('weights',A.wts,4)}
  g.setIndex(new T.BufferAttribute(indices,1));
  const tex=A.img?new T.Texture(A.img):new T.DataTexture(new Uint8Array([238,238,238,255]),1,1);
  tex.flipY=false;tex.anisotropy=4;tex.needsUpdate=true;
  const mat=new T.ShaderMaterial({vertexShader:vs,fragmentShader:fs,defines:slot==='body'?{FLEX:1,HANDS:1}:A.skin?{FLEX:1}:{},side:e.twoSided?T.DoubleSide:T.FrontSide,uniforms:{
    map:{value:tex},bones:{value:new Float32Array(336)},base:{value:new T.Vector3(...t[0])},accent:{value:new T.Vector3(...t[1])},bias:{value:.23*(LAYER[slot]||0)}
  }});
  if(slot==='body')mat.uniforms.fingers={value:v.fingers};
  const mesh=new T.Mesh(g,mat); mesh.frustumCulled=false;mesh.matrixAutoUpdate=false;
  group.add(mesh);pieces.push({mesh,x})
 }
 part({A:v.body,e:cfg.eb,t:[cfg.skin,cfg.skin],slot:'body'},cfg.cover);
 for(const x of cfg.parts)if(!cfg.hide.includes(x.slot))part(x,cfg.hide);
 const blink=pieces.some(p=>p.x.slot==='face/closed');
 const capeTilt=group.matrix.clone();
 // The Mastery Cape is a separate procedural mesh. Toggle it on this
 // rig immediately, even if the rest of a new outfit is still loading.
 let cloth=null,wearingMastery=['Mastery Cape','Manta Cape','Phoenix Cape','Eclipse Cape','Fishing Mastery Cape','Ring Toss Mastery Cape','Hoop Shot Mastery Cape','Can Knockdown Mastery Cape'].includes(avatar?.wear?.back)?avatar.wear.back:false;
 function setMastery(on){
  wearingMastery=on===true?"Mastery Cape":on;
  if(!on&&cloth)cloth(null)
 }
 const anchor={slot:'back',e:{bone:'Spine2'}};
 const gestures=actions(v,r,group);
 const boots=cfg.parts.find(x=>x.slot==='shoes'&&/sneaker|runner|hightop|high-top|boot|walker|skate|lightup/.test(x.k));
 const cuffs=boots?['Left','Right'].map(side=>{
  const ankle=new T.Mesh(new T.SphereGeometry(1,12,10),new T.MeshLambertMaterial({color:boots.k.includes('holo')?0x554194:cfg.c.shoeColor||0x343547}));
  group.add(ankle);
  const axis=new T.Vector3(0,1,0),dir=new T.Vector3();
  return ()=>{
   const f=at(v.W,r.i[side+'Foot']),leg=at(v.W,r.i[side+'Leg']);
   dir.fromArray(leg).sub(ankle.position.fromArray(f)).normalize();
   ankle.position.addScaledVector(dir,.026);ankle.scale.set(.059,.084,.061);ankle.quaternion.setFromUnitVectors(axis,dir)
  }
 }):[];
 const floorY=group.position.y;
 let surfStage='',surfTime=0,prone=false;
 // The actor's pivot stays at the waterline. Roll only the rig into the
 // prone pose so its heading, follow camera and board share one origin.
 function surf(stage,time){
  surfStage=stage;surfTime=time;
 }
 let phase=.25,blend=0,run=0,pace=1,lead=1,wasFlying=false;
 function update(dt,distance,speed=dt>0?distance/dt:0,air,low=0){
  v.life+=dt;v.t=v.life;pose(v);
  const mounted515=['atv','ski','rescue'].includes(surfStage);
  if(mounted515){distance=blend=0;air=null}
  const water=surfStage==='paddle'||surfStage==='swim';
  if(water){
   distance=blend=0;air=null;
   group.rotation.x=Math.PI/2+(group.userData.dive517||0);
   group.position.y=(surfStage==='paddle'?.092+.157*scale:.01)+.016*Math.sin(surfTime*2.6);
   group.position.y-=.94*scale*Math.cos(group.rotation.x);group.position.z=-.94*scale*Math.sin(group.rotation.x);
  }else if(prone){
   group.rotation.x=0;group.position.y=floorY;group.position.z=0
  }
  prone=water;
  const moving=distance>.0001;
  if(moving){
   run=mix(run,ease((speed-2.75)/1.35),1-Math.exp(-dt*13));
   pace=mix(pace,ease(speed/1.95),blend===0?1:1-Math.exp(-dt*12))
  }
  // Lengthen the stride at top jog speed so the faster pace still
  // tracks each foot's support phase instead of spinning the legs.
  const span=1.84*(.35+.65*pace)+(.91+.46*ease((speed-4.1)/1.21))*run;
  const oldHalf=Math.floor(phase*2);
  phase=(phase+distance/(span*scale))%1;
  const contact=Math.floor(phase*2)!==oldHalf;
  blend=Math.max(0,Math.min(1,blend+dt*(moving?7:-5.5)));
  const weight=ease(blend);
  if(!blend){run=0;phase=.25}
  if(air?.flying&&!wasFlying)lead=phase<.5?1:-1;
  wasFlying=!!air?.flying;
  const lift=wasFlying?ease(Math.min(air.age/.145,air.lift/.38)):0;
  stride(v,phase,weight*(1-lift),run,span,pace);
  jumpPose(v,air,lift,lead);
  gestures.apply(dt,moving||wasFlying,low,surfStage,surfTime,speed);for(const fit of cuffs)fit();
  for(const s of ['Left','Right']){const j=r.i[s+'UpLeg']*3;v.KB[j]*=.87;v.KB[j+2]*=.85}
  if(avatar?.guard517){
   for(const side of ['Left','Right'])for(const name of ['Arm','ForeArm']){
    const i=r.i[side+name]*3;v.KB[i]*=1.33;v.KB[i+2]*=1.33
   }
   group.scale.set(scale*1.19,scale*1.07,scale*1.16)
  }
  if(wearingMastery)(cloth??=mastery(group))(seat(v,anchor),v.life,weight,run,lift,low,water||mounted515,wearingMastery);
  const shut=blink&&v.life%4.2>4.06;
  for(const {mesh,x} of pieces){
   mesh.visible=x.slot==='face/closed'?shut:x.slot==='face/eyes'?!shut:true;
   if(x.A.skin)mesh.material.uniforms.bones.value.set(joints(v,x.A));
   else {
    const a=seat(v,x);
    if(!a){mesh.visible=false;continue}
    mesh.matrix.fromArray(a);
    // Let the hem clear the trailing boot during push-off.
    if(x.k==='premium/cape-of-stars')mesh.matrix.multiply(capeTilt.makeRotationX((.19+.16*run)*weight+.22*lift));
    mesh.matrixWorldNeedsUpdate=true
   }
  }
  return contact;
 }
 update(0,0);
 const height=1.83*cfg.h;
 let clearance=height+.075;
 // Include rigid hats, crowns and high hairstyles in the ceiling check.
 for(const {mesh,x} of pieces){
  if(!['hair','hat','head'].includes(x.slot))continue;
  if(x.A.skin){clearance=Math.max(clearance,height+.24);continue}
  const M=mesh.matrix.elements,pos=x.A.pos;
  for(let i=0;i<pos.length;i+=3){
   const top=M[1]*pos[i]+M[5]*pos[i+1]+M[9]*pos[i+2]+M[13];
   clearance=Math.max(clearance,group.position.y+scale*top+.06)
  }
 }
 return {group,voice153:cfg.c.body==="fem"?"female":"male",update,setMastery,height,clearance,act:gestures.act,grip:gestures.grip,surf};
}
