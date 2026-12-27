import {mastery} from './mastery.js?v=d4719300';
import {actions} from './poses.js?v=18cdd21ccb';
import * as T from './three.js?v=18a1fb25';
import {dress,pose,joints,seat,visibleIndices,rig,at,turn,aim,LAYER} from './wardrobe.js?v=18cdd21ccb';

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
 const drive=.35+.65*pace,armBeat=a-.13+run*.38;
 const lead=Math.cos(a+.04),transfer=Math.sin(a+.08+run*.38);
 const roll=(.052-.016*run)*transfer;
 const twist=(.106+.039*run)*lead*drive, chest=(.129+.094*run)*Math.cos(armBeat-.07)*drive;
 const lean=(.065+.134*run+.022*Math.cos(2*a-.36))*drive;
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
  const u=(.107+.288*run+(.383+.31*run)*swing)*drive;
  // The clavicle glides slightly forward on reach. Flex the wrist late
  // and retain daylight between a broad chest and the inside of the elbow.
  const girth=v.cfg.c.build==='broad'?.07:v.cfg.c.build==='curvy'?.065:v.cfg.c.build==='slim'?-.019:.015;
  rotate(s+'Shoulder',Y,.077*sign*swing*drive);
  rotate(s+'Hand',Y,.135*sign*forward*drive);
  const flex=.25+(.23+1.07*run-(.15-.145*run)*sign*Math.cos(armBeat-.29))*drive;
  const arm=(from,to,side,theta)=>{
   const b=at(W,r.i[s+from]),c=at(W,r.i[s+to]);
   const dx=c[0]-b[0],dy=c[1]-b[1],dz=c[2]-b[2],n=Math.hypot(dx,dy,dz)||1;
   aim(W,r,s+from,s+to,[mix(dx/n,sign*side,k),mix(dy/n,-Math.cos(theta),k),mix(dz/n,-Math.sin(theta),k)])
  };
  rotate(s+'Shoulder',Z,sign*(.10+.045*run)*forward*drive);
  arm('Arm','ForeArm',.226+girth+.089*run+.045*swing,u);
  arm('ForeArm','Hand',.06+girth-(.181+.185*run)*forward,u-flex);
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
/* FIT516 */
const vs=`
// Shared by the two renderers. motion516.xyz offsets are relative to
// the attachment's pivot in bind space, upstream of joint transforms.
uniform vec4 time516;
uniform vec4 event516;
attribute vec4 motion516;
mat2 spin516(float a) { return mat2(cos(a),sin(a),-sin(a),cos(a)); }
vec3 move516(vec3 p) {
 float m=motion516.x;
 if(m<.5)return p;
 float t=time516.x,run=time516.y,lift=time516.z,beat=time516.w;
 vec3 a=motion516.yzw,v=p-a;
 float phase=t*1.7+run*.6;
 if(m<1.5)v.xy=spin516(-phase)*v.xy;
 else if(m<2.5)v.xy=spin516((.15+.23*run)*sin(2.*phase+a.x*31.))*v.xy;
 else if(m<3.5)v.x+=a.x*sin(1.9*t+run*sin(beat*6.283));
 else if(m<4.5)v.xy=spin516((-.44-.55*cos(2.*t))*(1.-run))*v.xy;
 else if(m<5.5){
   float h=max(lift,event516.x);
   v.y+=h*(.043+.016*sin(189.*v.z));
   v.xz*=1.+.51*h;
 }
 else if(m<6.5)v.xz=spin516(phase*1.45)*v.xz;
 else if(m<7.5)v.y*=.95+.05*sin(phase+a.x*16.)+run*.12;
 else if(m<8.5)v*=.86+.19*sin(5.5*t+72.*a.x)+.13*lift;
 else if(m<9.5)v.y+=a.y*max(run,event516.x);
 else if(m<10.5)v.y+=.02*sin(2.*t)+run*.016;
 else if(m<11.5)v.xy+=vec2(.072*sin(4.*t),.077*cos(6.*t));
 else if(m<12.5)v.xz*=.68+.43*lift+.18*run;
 else if(m<13.5)v.y-=.073*fract(.61*t);
 else if(m<14.5)v.yz=spin516(-max(event516.x,event516.w)*1.2)*v.yz;
 return v+a;
}

 varying vec2 tex;
 varying vec3 N;
 varying vec3 bind66; varying vec3 toEye;
 uniform float bias;
 #ifdef HANDS
 attribute vec4 grasp;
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
 vec3 local=move516(position),n=normal;
 #ifdef HANDS
 float signHand=sign(position.x);
 float grip=signHand<0.?fingers.x:fingers.y;
 if(grasp.x>.5){
  float f=grasp.w,len=grasp.z;
  if(grasp.x<4.5){
   float press=grip*(1.-(grasp.x<1.5&&signHand<0.?fingers.z:0.));
   float bend=-signHand*press;
   if(f>.75)curl(local,n,grasp.y-len*.75,.76*bend);
   if(f>.5)curl(local,n,grasp.y-len*.5,1.18*bend);
   if(f>.22)curl(local,n,grasp.y-len*.22,.96*bend);
  }else{
   local.x-=signHand*.022*grip*f;
   local.z-=.045*grip*f*f;
   if(signHand<0.)local.zy+=vec2(.036,.031)*f*fingers.w;
  }
 }
 #endif
 bind66=position;N=mat3(modelMatrix*m)*n;
 toEye=cameraPosition-(modelMatrix*m*vec4(local,1.)).xyz;
 tex=uv;
 gl_Position=projectionMatrix*modelViewMatrix*m*vec4(local,1.);
 // Convert the clothing layer (metres) to the camera's depth range.
 // A fixed clip-space offset pulled shirts over the arms in profile.
 gl_Position.z+=projectionMatrix[3][2]*bias/gl_Position.w;
 }`;
const fs=`
uniform vec3 lining516;
uniform vec4 glow516;
vec3 enamel516(vec3 lit,vec3 raw,vec2 uv,vec3 n){
 if(glow516.x<=0.)return lit;
 float level=glow516.x;
 float light=max(raw.r,max(raw.g,raw.b));
 float strength=smoothstep(.55,.96,light);
 float t=glow516.y+glow516.z*(1.6+level);
 float edge=pow(clamp(1.-abs(n.z),0.,1.),3.);
 float pulse=.5+.5*sin((uv.x+.62*uv.y)*19.-t*3.);
 float flash=.5+.5*cos(uv.y*71.+uv.x*23.-t*4.);
 float twinkle=pow(flash,8.)*smoothstep(.70,.99,pulse);
 vec3 halo=mix(raw,vec3(1.),.19);
 float detail=.12+.18*pulse+.29*twinkle+.24*glow516.w;
 vec3 pearl=.035*(.5+.5*cos(t+vec3(.0,2.1,4.2)+uv.x*8.));
 return lit+halo*strength*(detail*(.7+level*.23))+(pearl+halo*(.24+.12*pulse))*edge*(.5+.19*level);
}

 varying vec2 tex;
 varying vec3 N;
 varying vec3 bind66; varying vec3 toEye;
 uniform sampler2D map;
vec3 tailor66(vec3 base66,vec3 pt,vec3 N66){
float ax=abs(pt.x);
float v=pt.y;
float edge=smoothstep(.85,.992,1.-abs(N66.z));
float grain=sin(1437.*v+pt.x*96.)*sin(1385.*(pt.x+pt.z));
float f=smoothstep(.975,1.052,v)*(1.-smoothstep(1.24,1.435,v));
float folds=sin(91.*v+ax*39.+.8*sin(ax*39.))*sin(35.*v-ax*27.);
float seam=smoothstep(.135,.18,ax)*(1.-smoothstep(.182,.217,ax));
float press=sin(1.4+51.*ax+pt.z*9.);
float shade=1.-seam*.14*smoothstep(1.09,1.24,v)*(1.-smoothstep(1.345,1.43,v))+.045*f*folds+.024*press+.019*grain;
return base66*shade+vec3(.028,.024,.021)*edge;
}
 uniform vec3 base,accent;
 void main(){
 vec2 coord=vec2(tex.x>1.5?tex.x-2.:tex.x,tex.y); vec4 c=texture2D(map,coord);
 vec3 tint=c.a>.74?base:(c.a>.37?accent:vec3(1.));
 vec3 n=normalize(N),eye=normalize(toEye);
 vec3 key=normalize(vec3(-.64,.92,.68));
 float d=max(dot(n,key)*.74+.26,0.);
 float up=.5+.5*n.y;
 vec3 sky=mix(vec3(.445,.427,.464),vec3(.62,.67,.735),up);
 vec3 light=sky+vec3(.595,.529,.446)*d*(.81+.19*d);
 float f=1.-clamp(abs(dot(eye,n)),0.,1.);
 vec3 rim=f*f*f*(.29+.71*up)*mix(vec3(.43,.55,.72),vec3(.88,.7,.43),.5+.5*n.x);
 vec3 b=tex.x>1.5?lining516:c.rgb*tint;
 #ifdef WEAVE
 b=tailor66(b,bind66,n);
 #endif
 vec3 lit=b*light+(.079+.33*b)*rim;
 float gloss=pow(max(dot(n,normalize(eye+key)),0.),24.);
 #ifdef WEAVE
 lit+=.021*gloss;
 #else
 lit+=.04*gloss;
 #endif
 vec3 high=max(lit-.83,0.);lit-=high*high/(high+.23);
 gl_FragColor=vec4(enamel516(lit,b,coord,n),1.);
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
 // Align the sole or wheel tread to the floor. Moving ornaments
 // do not count as part of the contact surface.
 const shoe=cfg.parts.find(p=>p.slot==='shoes')?.A;
 let sole=shoe?0:r.lo;
 if(shoe)for(let i=1,j=0;i<shoe.pos.length;i+=3,j+=4){
  if(!shoe.motion516?.[j])sole=Math.min(sole,shoe.pos[i])
 }
 group.position.y=.001-sole*scale;
 function part(x,hide){
  const {A,e,t,slot}=x;
  const indices=visibleIndices(A,e,hide);if(!indices.length)return;
  const g=new T.BufferGeometry();
  const attribute=(name,data,n)=>g.setAttribute(name,new T.BufferAttribute(data,n));
  if(A.grasp)attribute('grasp',A.grasp,4);attribute('position',A.pos,3);attribute('normal',A.nrm,3);attribute('uv',A.uv,2);if(A.motion516)attribute('motion516',A.motion516,4);
  if(A.skin){attribute('ids',A.jidx,4);attribute('weights',A.wts,4)}
  g.setIndex(new T.BufferAttribute(indices,1));
  const tex=A.img?new T.Texture(A.img):new T.DataTexture(new Uint8Array([238,238,238,255]),1,1);
  tex.flipY=false;tex.anisotropy=4;tex.needsUpdate=true;
  const mat=new T.ShaderMaterial({vertexShader:vs,fragmentShader:fs,defines:{...(slot==='body'?{FLEX:1,HANDS:1}:A.skin?{FLEX:1}:{}),...(['top','bottom','hat','shoes'].includes(slot)?{WEAVE:1}:{})},side:e.twoSided?T.DoubleSide:T.FrontSide,uniforms:{
    lining516:{value:new T.Vector3(...cfg.c.shirtColor.slice(1).match(/../g).map(s=>parseInt(s,16)/255))},
    time516:{value:new Float32Array(4)},event516:{value:new Float32Array(4)},glow516:{value:new Float32Array(4)},
    map:{value:tex},bones:{value:new Float32Array(336)},base:{value:new T.Vector3(...t[0])},accent:{value:new T.Vector3(...t[1])},bias:{value:LAYER[slot]||0}
  }});
  mat.defaultAttributeValues.motion516=[0,0,0,0];
  if(slot==='body')mat.uniforms.fingers={value:v.fingers};
  const mesh=new T.Mesh(g,mat); mesh.frustumCulled=false;mesh.matrixAutoUpdate=false;
  mesh.userData.design516=x.design516;group.add(mesh);pieces.push({mesh,x})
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
 const floorY=group.position.y;
 let landed516=0,aloft516=0,signal516=null,lastYaw516=0,turn516=0;
 const calm516=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
 let surfStage='',surfTime=0,prone=false;
 // The actor's pivot stays at the waterline. Roll only the rig into the
 // prone pose so its heading, follow camera and board share one origin.
 function surf(stage,time){
  surfStage=stage;surfTime=time;
 }
 let phase=.25,blend=0,run=0,pace=1,lead=1,wasFlying=false;
 function update(dt,distance,speed=dt>0?distance/dt:0,air,low=0){
  v.life+=dt;v.t=v.life;v.locomotion=blend;pose(v);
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
  gestures.apply(dt,moving||wasFlying,low,surfStage,surfTime,speed);

  if(!surfStage&&!signal516){for(let j=0;j<2;j++)v.fingers[j]=Math.max(v.fingers[j],(.033+.06*weight+.405*run*weight)*(1-.05*Math.cos(phase*tau+j*Math.PI)))}
  if(avatar?.guard517){
   group.scale.set(scale*1.095,scale*1.07,scale*1.08)
  }
  if(wearingMastery)(cloth??=mastery(group))(seat(v,anchor),v.life,weight,run,lift,low,water||mounted515,wearingMastery);
  const yaw516=group.parent?.rotation?.y||0;
  turn516=Math.min(1,turn516*Math.exp(-dt*7)+Math.abs(Math.sin(yaw516-lastYaw516))*1.8);
  lastYaw516=yaw516;
  landed516=air?.land>0?1:Math.max(0,landed516-dt*2.7);
  aloft516=mix(aloft516,(air?.lift||0)>.055?1:0,1-Math.exp(-dt*15));
  const shut=blink&&v.life%4.2>4.06;
  for(const {mesh,x} of pieces){
   if(x.fx516||x.A.motion516){
    const U=mesh.material.uniforms,t=calm516?0:v.life+(x.code516||0)*.041;
    U.time516.value.set([t,calm516?0:weight,calm516?0:aloft516,phase]);
    U.event516.value.set([calm516?0:landed516,turn516,water?1:0,signal516==='sit'?1:0]);
    U.glow516.value.set([x.fx516||0,t,calm516?0:weight*.62+turn516*.41,calm516?0:Math.max(landed516,aloft516,turn516,weight*.4)])
   }
   mesh.visible=x.slot==='face/closed' ?shut:x.slot==='face/eyes'?!shut:true;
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
 return {group,voice153:cfg.c.body==="fem"?"female":"male",update,setMastery,height,clearance,act:(name,t)=>{signal516=name;return gestures.act(name,t)},mount:bone=>seat(v,{slot:'back',e:{bone}}),grip:gestures.grip,surf};
}
