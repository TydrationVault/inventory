import {finish34,tier34} from './pbr34.js';
import {swap34,modelsReady34} from './models34.js';
import {premium26,sparks26,trainNormals26} from './starlight26.js';
import {shoulderRig42} from './city-gear17.js';
import {fingers23} from './grip23.js';
import {coastProfile,coastOutfit,castOutfit,groundContact} from './coast-avatars.js';
import {mastery} from './mastery.js?v=c4d75a3f08';
import {sprintStride671} from './visitor-launch667.js';
import {actions} from './poses.js?v=c4d75a3f08';
import {crowd746} from './crowd-lod746.js';
import * as T from './three.js?v=18a1fb25';
import {dress,pose,joints,seat,visibleIndices,visibleBody659,rig,at,turn,aim,LAYER} from './wardrobe.js?v=c4d75a3f08';

// One cycle is two ground contacts. Local +Z is forward, +X is left.
// Foot travel and the upper body share a phase even through speed changes.
const tau=2*Math.PI;
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1];
const ease=x=>(x=Math.max(0,Math.min(1,x)),x*x*(3-2*x));
const mix=(a,b,t)=>a+(b-a)*t;
function crown671(W,r,out){
 const i=r.i.Head*16;
 return out.set(W[i+12]+.17*W[i+4],W[i+13]+.17*W[i+5],W[i+14]+.17*W[i+6])
}
  // Keep the foot in its own frame when the pelvis rolls or the knee
  // bends. Both preview and world rigs use the original joint lengths.
  function plant67(v,r,s,g,x,y,z,pitch,yaw){
    const W=v.W,H=s+'UpLeg',K=s+'Leg',F=s+'Foot';
    const h=at(W,r.i[H]),j=at(W,r.i[K]),f=at(W,r.i[F]);
    const l1=Math.hypot(h[0]-j[0],h[1]-j[1],h[2]-j[2]);
    const l2=Math.hypot(j[0]-f[0],j[1]-f[1],j[2]-f[2]);
    const dx=x-h[0],dy=y-h[1],dz=z-h[2],length=Math.hypot(dx,dy,dz)||1;
    const a=dx/length,b=dy/length,c=dz/length;
    // Project a slightly outward knee pole onto the normal plane.
    const pole=.109*g,proj=pole*a+c;
    const u=pole-proj*a,w=-proj*b,q=1-proj*c;
    const limit=l1+l2-.008;
    const reach=length>limit?limit+.008*(1-Math.exp((limit-length)/.008)):length;
    const along=(l1*l1-l2*l2+reach*reach)/(2*reach);
    const bend=Math.sqrt(Math.max(0,l1*l1-along*along))/(Math.hypot(u,w,q)||1);
    const px=u*bend,py=w*bend,pz=q*bend,rem=reach-along;
    aim(W,r,H,K,[a*along+px,b*along+py,c*along+pz]);
    aim(W,r,K,F,[a*rem-px,b*rem-py,c*rem-pz]);
    const sx=Math.sin(pitch),cx=Math.cos(pitch),sy=Math.sin(yaw),cy=Math.cos(yaw);
    for(const i of r.kids[r.i[F]]){
      const o=16*i;
      W[o]=cy;W[o+1]=0;W[o+2]=-sy;
      W[o+4]=sy*sx;W[o+5]=cx;W[o+6]=cy*sx;
      W[o+8]=sy*cx;W[o+9]=-sx;W[o+10]=cy*cx;
      if(i!==r.i[F]){
        const p=v.body.parent[i]*16,t=v.body.T,l=3*i;
        for(let n=0;n<3;n++)W[o+12+n]=W[p+12+n]+t[l]*W[p+n]+t[l+1]*W[p+4+n]+t[l+2]*W[p+8+n]
      }
    }
  }
// Precompute the rolling support envelope for each shoe. A tall heel
// or raised toe must keep its own floor contact through the entire roll.
const soles67=new WeakMap();
function profile67(A){
 if(!A)return null;
 if(soles67.has(A))return soles67.get(A);
 const points=[];
 let floor=Infinity;
 for(let i=0;i<A.pos.length;i+=3){
   if(A.pos[i]<0||A.motion516?.[i*4/3])continue;
   points.push([A.pos[i+1]-.1109,A.pos[i+2]]);
   floor=Math.min(floor,A.pos[i+1])
 }
 const stride=.04,profile=[];
 for(let i=-10;i<=30;i++){
   const a=i*stride,c=Math.cos(a),s=Math.sin(a);
   let min=1;
   for(const [y,z] of points)min=Math.min(min,c*y-s*z);
   profile.push(floor-min)
 }
 soles67.set(A,profile);
 return profile
}
// A plane in avatar space, evaluated on the same deformed sole as the
// shader. Pull the plane back through each joint once. This keeps both the
// pivot and the competitive hitbox independent of footwear and body size.
function contact27(mesh){
 const {position,weights,ids,motion516}=mesh.geometry.attributes;
 const points=[],seen=new Uint8Array(position.count);
 for(const i of mesh.geometry.index.array){
  if(seen[i]||motion516?.array[i*4]||(mesh.name==='body'&&position.getY(i)>.2))continue;
  seen[i]=1;points.push(i)
 }
 const b=mesh.material.uniforms.bones.value,plane=new Float32Array(b.length/3);
 const w=weights.array,j=ids.array,p=position.array;
 return ({x,z})=>{
  for(let i=0,k=0;i<b.length;i+=12,k+=4){
   for(let n=0;n<4;n++)plane[k+n]=b[i+n+4]-x*b[i+n]-z*b[i+n+8]
  }
  let low=Infinity;
  for(let k=0;k<points.length;k++){
   const i=points[k],a=i*3;
   let h=0;
   for(let q=i*4;q<i*4+4;q++){
    if(!w[q])continue;
    const m=j[q]*4;
    h+=w[q]*(p[a]*plane[m]+p[a+1]*plane[m+1]+p[a+2]*plane[m+2]+plane[m+3])
   }
   low=Math.min(low,h)
  }
  return low
 }
}
function stride(v,phase,k,run,span,pace,grade){
 if(k<.0001)return;
 const W=v.W,r=rig(v.body),a=phase*tau;
 const rotate=(bone,axis,angle)=>{
  const j=r.i[bone];if(j>=0)turn(W,r.kids[j],at(W,j),axis,angle*k)
 };
 const drive=.24+.76*pace;
 // Move from heel plant, through load acceptance, to push-off. Ribs
 // counter-rotate over the supporting hip, while the gaze stays level.
 const stepPhase=a+.09+.31*run;
 const transfer=Math.sin(stepPhase),lead=Math.cos(a+.08);
 const roll=(.046-.018*run)*transfer*drive;
 const twist=(.087+.054*run)*lead*drive;
 const chest=(.109+.083*run)*Math.cos(a-.073+.27*run)*drive;
 const lean=(.083+.154*run+.023*Math.cos(2*a-.42))*drive;
 rotate('Hips',Y,-twist);rotate('Hips',Z,roll);
 rotate('Spine',Y,twist+.50*chest);rotate('Spine',Z,-roll-.035*transfer*drive);
 rotate('Spine',X,.68*lean);rotate('Spine1',X,.32*lean);
 rotate('Spine2',Y,.50*chest);
 rotate('Neck',Y,-.94*chest);rotate('Neck',Z,.035*transfer*drive);
 rotate('Neck',X,-.85*lean);
 const compression=Math.cos(2*(a-tau*(.027+.101*run)));
 const drop=.011+(.051+.018*run+(.026+.027*run)*compression)*drive;
 const sway=(.036-.021*run)*transfer*(.48+.52*pace);
 for(let i=0;i<v.body.n;i++){
  W[i*16+12]+=sway*k;
  W[i*16+13]-=drop*k;
 }
 for(const [s,g] of [['Left',1],['Right',-1]]){
  const p=(phase+(g===1?0:.5))%1;
  const stance=.55-.26*run-.025*run*ease((span-2.72)/.46);
  const rock=.365-.266*run;
  const flight=Math.max(0,(p-stance)/(1-stance));
  const rise=ease((p-rock)/(stance-rock))*(1-ease((p-.60+.119*run)/(.182+.101*run)));
  const heel=1-ease(p/.093)+ease((p-.887)/.113);
  const toeOff=(.797+.151*run)*rise*drive;
  const pitch=(toeOff-(.242-.141*run)*heel*drive)*k;
  const recovery=Math.sin(Math.PI*flight);
  const lateLift=ease((p-.76+.057*run)/.12)*(1-ease((p-.904+.026*run)/(.096+.026*run)));
  const swingHeight=(.059+.215*run)*recovery*recovery+.073*run*Math.sin(tau*flight)*recovery+
             (.028+.022*run)*lateLift;
  const profile=v.sole67,ix=10+pitch*25,lo=Math.floor(ix);
  const heelY=profile?mix(profile[lo],profile[lo+1],ix-lo):.1109+.17*Math.sin(Math.max(0,pitch));
  const push=(pitch<0?-.074:.182)*(1-Math.cos(pitch))+.111*Math.sin(pitch);
  const strike=mix(.213*span,.276+.028*drive,run);
  const footZ=strike+span*(ease(flight)-p);
  const footX=g*(.073-.015*run+.019*recovery);
  const rest=v.support67[g===1?0:1];
  const x=mix(rest[0],footX,k),z=mix(rest[1],footZ,k)+push;
  // Bend the leading knee into the bank before correcting residual toe contact.
  const bank=grade?Math.max(0,grade.x*x+grade.z*z):0;
  plant67(v,r,s,g,x,heelY+swingHeight*drive*k+bank,z,pitch,mix(rest[2],g*(.049-.044*run),k));
  const swing=g*Math.cos(stepPhase-.136),front=.5-.5*swing;
  const theta=(.121+.298*run+(.323+.391*run)*swing)*drive;
  const flex=.244+(.184+1.031*run-(.116-.072*run)*g*Math.cos(stepPhase-.49))*drive;
  const girth=v.cfg.c.build==='broad'?.075:v.cfg.c.build==='curvy'?.082:v.cfg.c.build==='slim'?-.022:.012;
  rotate(s+'Shoulder',Y,.081*g*swing*drive);
  rotate(s+'Shoulder',Z,g*(-.067+(.101+.065*run)*front)*drive);
  const arm=(from,to,side,angle)=>{
   const b=at(W,r.i[s+from]),c=at(W,r.i[s+to]);
   const dx=c[0]-b[0],dy=c[1]-b[1],dz=c[2]-b[2],n=Math.hypot(dx,dy,dz)||1;
   aim(W,r,s+from,s+to,[mix(dx/n,g*side,k),mix(dy/n,-Math.cos(angle),k),mix(dz/n,-Math.sin(angle),k)])
  };
  arm('Arm','ForeArm',.218+girth+.081*run+.05*swing,theta);
  arm('ForeArm','Hand',.046+girth-(.162+.23*run)*front,theta-flex);
  arm('Hand','HandMiddle4',.021-.244*front,theta-flex+.099+.085*g*Math.sin(stepPhase-.29));
  rotate(s+'Hand',Y,g*(-.101+.172*front)*drive)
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

 uniform float bias;
 #ifdef HANDS
 attribute vec4 grasp;
 uniform vec4 fingers;
 // Repose the fingers in bind space, before the arm and wrist transform.
 // Close the fan at each knuckle and fold distal joints before proximal
 // ones. The thumb opposes the fingers around a different axis.
 void hinge67(inout vec2 p,inout vec2 n,vec2 joint,float angle){
   float c=cos(angle),s=sin(angle);
   mat2 R=mat2(c,s,-s,c);
   p=joint+R*(p-joint);n=R*n;
 }
 uniform vec2 freeHand67;
 void relax67(inout vec3 p,inout vec3 n,float side){
   float f=grasp.w,l=grasp.z,h=grasp.y,k=freeHand67.y,amount=freeHand67.x;
   if(grasp.x<4.5){
     float curl=-side*k*amount;
     float close=grasp.x<1.5?-.022:grasp.x<2.5?-.009:grasp.x<3.5?.002:.007;
     p.z+=close*f*(.58+.47*k)*amount;
     hinge67(p.xy,n.xy,vec2(.271*side,h-.686*l),.55*curl*smoothstep(.57,.79,f));
     hinge67(p.xy,n.xy,vec2(.281*side,h-.381*l),1.29*curl*smoothstep(.25,.52,f));
     hinge67(p.xy,n.xy,vec2(.289*side,h-.023*l),.89*curl*smoothstep(-.04,.22,f));
   }else{
     float m=amount*smoothstep(.089,.115,p.z)*(1.-smoothstep(.266,.292,abs(p.x)));
     hinge67(p.yz,n.yz,vec2(.889,.124),(.35*k+.085)*m*smoothstep(.46,.80,f));
     hinge67(p.yz,n.yz,vec2(.915,.099),(.56*k+.139)*m);
     p.x+=side*(.012+.003*k)*f*m;
     p.y-=(.014+.011*k)*f*m;
     p.z-=(.003+.006*k)*f*m;
   }
 }

 ${fingers23}
 #endif
 #ifdef FLEX
 attribute vec4 ids,weights;
 uniform vec4 bones[84];
 mat4 skin(float id){
  int i=int(id)*3;
  return transpose(mat4(bones[i],bones[i+1],bones[i+2],vec4(0.,0.,0.,1.)));
 }
 #endif
 #ifdef SKIRT
 mat4 mixLeg(mat4 a, mat4 b,float t){return a*(1.-t)+b*t;}
 #endif
 void coastalPose(out vec3 posed,out vec3 bent){
 mat4 m=mat4(1.);
 #ifdef FLEX
 m=skin(ids.x)*weights.x+skin(ids.y)*weights.y+skin(ids.z)*weights.z+skin(ids.w)*weights.w;
 #endif
 vec3 local=move516(position),n=normal;
 #ifdef SKIRT
 // Form a continuous shell around both legs. A weighted average of
 // opposite strides puts the cloth inside the leading thigh. Select
 // the outer leg in the panel's radial direction, easing over the seam.
 float loose=1.-smoothstep(.815,.956,local.y);
 float shin=1.-smoothstep(.34,.59,local.y);
 mat4 leftLeg=mixLeg(skin(float(LTHIGH)),skin(float(LSHIN)),shin);
 mat4 rightLeg=mixLeg(skin(float(RTHIGH)),skin(float(RSHIN)),shin);
 vec3 mid=vec3(.102,local.y,.01);
 vec3 delta=(leftLeg*vec4(mid,1.)-rightLeg*vec4(-mid.x,mid.yz,1.)).xyz;
 mat4 hips=skin(float(PELVIS));
 vec3 outward=normalize(mat3(hips)*vec3(local.x,0.,local.z*1.45));
 float side=smoothstep(-.145,.145,dot(delta,outward));
 mat4 panel=mixLeg(rightLeg,leftLeg,side);
 // Keep a long skirt hanging over a bent knee. Rotate the cloth
 // less than the shin while following the leg centre, so it can't
 // fold back on itself when the foot swings up behind the knee.
 float hang=(1.-smoothstep(.36,.55,local.y));
 vec4 axis=vec4(mix(-.102,.102,side),local.y,.01,1.);
 mat4 fabric=mixLeg(panel,hips,.31*hang);
 fabric[3].xyz+=(panel*axis-fabric*axis).xyz;
 panel=fabric;
 float swing=clamp((length(delta)-.202)*3.4,0.,1.);
 local.z*=1.+loose*(.065+.08*swing-.03*hang);
 local.y-=loose*(1.-hang)*swing*.009;
 local.x*=1.+loose*(.024+.065*swing);
 m=mixLeg(m,panel,loose);
 // Keep the trailing part of the hem lower through the recovery
 // phase and give it enough sweep to clear the rising heel.
 vec3 down=normalize(-hips[1].xyz);
 vec3 diff=(m*vec4(axis.xyz,1.)-hips*vec4(axis.xyz,1.)).xyz;
 m[3].xyz+=down*max(0.,-dot(diff,down))*hang*.065;
 #endif
 #ifdef HANDS
 float signHand=sign(position.x);
 float grip=signHand<0.?fingers.x:fingers.y;
 if(grasp.x>.5){
  if(freeHand67.x>0.&&grip<=.001){
   relax67(local,n,signHand);
  }else if(grip>.001)wrap23(local,n,signHand,grip);
 }
 #endif
 posed=(m*vec4(local,1.)).xyz;
 // Cofactor transform keeps fabric and skin normals perpendicular
 // to the new surface, including nonuniform build and limb scaling.
 mat3 j=mat3(m);
 vec3 normal18=mat3(cross(j[1],j[2]),cross(j[2],j[0]),cross(j[0],j[1]))*n;
 bent=dot(normal18,normal18)>.00000001?normalize(normal18):normalize(j*n+vec3(0.,.000001,0.));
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

`;
export function dispose(root){
 const actors=[];
 root.traverse(o=>{if(o.userData?.dispose70)actors.push(o)});
 for(const o of actors)o.userData.dispose70();
 if(actors.includes(root))return;
 root.traverse(o=>{
  if(!o.geometry?.userData?.shared34)o.geometry?.dispose();
  const m=o.material;
  if(m){
   if(!m.userData?.coastShared){
    const map=m.uniforms?.map?.value;
    if(!map?.userData?.shared34)map?.dispose();
    if(map!==m.map&&!m.map?.userData?.shared34)m.map?.dispose()
   }
   m.dispose()
  }
  o.shadow?.dispose()
 });
 root.removeFromParent();
}
const reach27=()=>new T.Sphere(new T.Vector3(0,1,0),2.4);
import {visitorModel123} from './visitor-model123.js';
export async function person(avatar,signal,visitor=false){
 if(avatar?.visitor123)return visitorModel123(avatar,signal);
 if(!visitor&&['male','female'].includes(avatar?.island70?.body)){
  try{return await (await import('./avatars/actor.js')).createAvatar(avatar,signal)}
  catch(err){if(signal?.aborted)throw err}
  // A temporary art download failure leaves the saved legacy look available.
 }
 const v={name:'idle',life:0,t:0,fingers:new Float32Array(4),visitor},group=new T.Group(),pieces=[];
 await dress(v,avatar||{},9,signal);signal?.throwIfAborted();const cfg=v.cfg,r=rig(v.body);

 if(!cfg.parts.find(x=>x.slot==='top')||!cfg.parts.find(x=>x.slot==='bottom'))throw Error('Outfit unavailable');
 const scale=1.83*cfg.h/(r.hi-r.lo);group.scale.setScalar(scale);
 // Align the sole or wheel tread to the floor. Moving ornaments
 // do not count as part of the contact surface.
 const shoe=cfg.parts.find(p=>p.slot==='shoes')?.A;
 v.sole67=profile67(shoe);
 v.leading67=group.id%2===0?1:-1;
 v.restPhase67=(group.id*2.39996323)%tau;
 v.task67=0;
 v.support67=[1,-1].map(g=>[g*(.112+.006*g*v.leading67),-g*v.leading67*.035+.011,g*.127+.018*v.leading67]);
 let sole=shoe?Infinity:r.lo;
 if(shoe)for(let i=1,j=0;i<shoe.pos.length;i+=3,j+=4){
  if(!shoe.motion516?.[j])sole=Math.min(sole,shoe.pos[i])
 }
 group.position.y=.0004-(Number.isFinite(sole)?sole:0)*scale;
 function part(x,hide){
  const {A,e,t,slot}=x;
  let indices=slot==='body'?visibleBody659(A,e,hide,cfg.parts):visibleIndices(A,e,hide);if(!indices.length)return;
  if(slot==='body'&&hem?.k.startsWith('bottom/longskirt')){
   // Everything above mid-calf is enclosed by the full-length cut.
   // Keep the ankles, footwear and lower legs visible below the hem.
   const exposed=[];
   for(let i=0;i<indices.length;i+=3){
    const a=indices[i],b=indices[i+1],c=indices[i+2];
    const y=A.pos[a*3+1],z=A.pos[b*3+1],w=A.pos[c*3+1];
    if(Math.min(y,z,w)>.26&&Math.max(y,z,w)<.866&&Math.abs(A.pos[a*3])<.226)continue;
    exposed.push(a,b,c)
   }
   indices=new Uint16Array(exposed)
  }
  const g=new T.BufferGeometry();
  const attribute=(name,data,n)=>g.setAttribute(name,new T.BufferAttribute(data,n));
  const shape=slot==='body'?coastProfile(A):A;
  if(A.grasp)attribute('grasp',A.grasp,4);attribute('position',shape.pos,3);attribute('normal',shape.nrm,3);attribute('uv',A.uv,2);if(A.motion516)attribute('motion516',A.motion516,4);
  if(A.dye34)attribute('dye34',A.dye34,1);
  if(A.skin){attribute('ids',A.jidx,4);attribute('weights',A.wts,4)}
  g.setIndex(new T.BufferAttribute(indices,1));
  const tex=A.img?new T.Texture(A.img):new T.DataTexture(new Uint8Array([238,238,238,255]),1,1);
  tex.flipY=false;tex.anisotropy=4;tex.needsUpdate=true;
  const finish=x.design516==='P059'||x.k==='premium/royal-velvet-coat'?{VELVET659:1}:{};
  if(!visitor&&premium26(x)){
   finish.STARS26=1;
   if(x.design516==='P133'&&x.k.startsWith('premium/cape-of-stars')){
    finish.STAR_CAPE26=1;
    attribute('normal',trainNormals26(A),3)
   }
   else if(slot==='top')finish.STAR_COAT26=1;
   else if(slot==='bottom')finish.STAR_LEGS26=1;
   else if(slot==='shoes')finish.STAR_SHOE26=1;
  }
  if(x.city17)finish.CITY17=1;
  if(e.vaultDye21)finish.VAULT_DYE21=1;
  const mat=coastOutfit(slot,tex,{...(slot==='body'?{FLEX:1,HANDS:1}:A.skin?{FLEX:1}:{}),...(['top','bottom','hat','shoes'].includes(slot)?{WEAVE:1}:{}),...finish},e.twoSided?T.DoubleSide:T.FrontSide,{
    lining516:{value:new T.Vector3(...cfg.c.shirtColor.slice(1).match(/../g).map(s=>parseInt(s,16)/255))},
    time516:{value:new Float32Array(4)},event516:{value:new Float32Array(4)},glow516:{value:new Float32Array(4)},
    bones:{value:new Float32Array(336)},base:{value:new T.Vector3(...t[0])},accent:{value:new T.Vector3(...t[1])},bias:{value:LAYER[slot]||0}
  },vs,fs);
  if(e.vaultDye21)mat.uniforms.vaultDye21={value:new T.Vector3(...e.vaultDye21)};
  if(x.city17){
   const d=x.city17;
   Object.assign(mat.uniforms,{cityColor:{value:new T.Vector3(...d.color)},cityContrast:{value:new T.Vector3(...d.trim)},cityCode:{value:new T.Vector2(d.id,d.slot)}})
  }
  if(slot==='bottom'&&A.skin&&/^(?:mini|long)?skirt(?:-|$)/.test(x.k.split('/')[1])){
   const names=Array.from(A.joints,j=>A.names[j].split(':').pop());
   const bones={PELVIS:'Hips',LTHIGH:'LeftUpLeg',RTHIGH:'RightUpLeg',LSHIN:'LeftLeg',RSHIN:'RightLeg'};
   for(const key in bones)bones[key]=names.indexOf(bones[key]);
   if(Object.values(bones).every(n=>n>=0&&n<28)){
    Object.assign(mat.defines,bones,{SKIRT:1});mat.side=T.DoubleSide
   }
  }
  if(slot==='body'){
   mat.uniforms.fingers={value:v.fingers};
   mat.uniforms.contacts23={value:v.contacts23=new Float32Array(8)};
   mat.uniforms.girth23={value:v.girth23=new Float32Array(2)};
   mat.uniforms.freeHand67={value:v.freeHand67=new Float32Array(2)};
  }
  const mesh=new T.Mesh(g,mat);mesh.matrixAutoUpdate=false;
  // The shader poses the vertices, so test one generous sphere around the
  // whole figure. A GLB that replaces this part brings its own bounds.
  if(x.item34)mesh.frustumCulled=false;else g.boundingSphere=reach27();
  castOutfit(mesh,vs);
  mesh.name=slot;
  if(!visitor&&(x.item34||['top','bottom','shoes','hat'].includes(slot))){
   const item=x.item34||{slot,cut:x.k.split('/')[1]?.replace(/-(fem|masc)$/,''),price:0};
   mesh.userData.item34=item;
   finish34(mat,item,'fabric',mesh);
   if(x.item34)swap34(mesh,item,{signal})
  }
  crowd746(mesh);mesh.userData.design516=x.design516;group.add(mesh);pieces.push({mesh,x})
 }
 // An opaque matching lining under the moving hem joins the two
 // thigh openings without drawing bare hip geometry through the waist.
 const hem=cfg.parts.find(x=>x.slot==='bottom'&&/^bottom\/(?:mini|long)?skirt(?:-|$)/.test(x.k));
 if(hem&&!hem.k.startsWith('bottom/longskirt')&&v.body.area){
  const b=v.body,inside=[];
  for(let i=0;i<b.area.length;i++){
   if(b.area[i]!=='hips')continue;
   const a=b.idx[i*3],c=b.idx[i*3+1],d=b.idx[i*3+2];
   if(Math.max(b.pos[a*3+1],b.pos[c*3+1],b.pos[d*3+1])<.95)inside.push(a,c,d)
  }
  if(inside.length){
   const color=(hem.design516?[.23,.23,.28]:hem.t[0]).map(v=>v*.74);
   part({A:{...b,area:null,idx:new Uint16Array(inside)},e:{twoSided:true},t:[color,color],slot:'lining'},[])
  }
 }
 part({A:v.body,e:cfg.eb,t:[cfg.skin,cfg.skin],slot:'body'},cfg.cover);
 for(const x of cfg.parts)if(!cfg.hide.includes(x.slot))part(x,cfg.hide);
 const blink=pieces.some(p=>p.x.slot==='face/closed');
 const capeTilt=group.matrix.clone();
 // The Mastery Cape is a separate procedural mesh. Toggle it on this
 // rig immediately, even if the rest of a new outfit is still loading.
 const packed17=avatar?.city17?.some(p=>p.sku==='spacewalk')||cfg.parts.some(x=>x.slot==='back'&&x.k.startsWith('city/'));
 let cloth=null,wearingMastery=!packed17&&['Mastery Cape','Manta Cape','Phoenix Cape','Eclipse Cape','Tidefinder Cape','Tidal Sovereign Cape','Gold Prize Cape','Fishing Mastery Cape','Ring Toss Mastery Cape','Hoop Shot Mastery Cape','Can Knockdown Mastery Cape'].includes(avatar?.wear?.back)?avatar.wear.back:false;
 function setMastery(on){
  wearingMastery=packed17?false:on===true?"Mastery Cape":on;
  if(!on&&cloth)cloth(null)
 }
 const anchor={mantle10:true,slot:'back',e:{bone:'Spine2'}};
 // Lower strap sockets share the webbing’s Spine2 seat. Face the clips
 // outwards, clear of the shirt and the pack’s rear keychain.
 let carrier42,sockets42;
 function strap42(side){
  if(!carrier42){
   const fallback=cfg.lowerClips42?null:shoulderRig42(cfg);
   const points=cfg.lowerClips42||fallback?.clips;
   if(!points?.Left||!points?.Right)return null;
   carrier42=new T.Group();carrier42.name='Backpack straps';carrier42.matrixAutoUpdate=false;
   group.add(carrier42);
   if(fallback)carrier42.add(fallback.webbing);
   sockets42={};
   for(const key of ['Left','Right']){
    const socket=new T.Group();
    socket.name=key+' lower strap';socket.position.fromArray(points[key]);
    socket.rotation.y=(key==='Left'?1:-1)*Math.PI*.60;
    carrier42.add(socket);sockets42[key]=socket
   }
  }
  return sockets42[side]
 }
 function syncStraps42(){
  if(!carrier42)return;
  carrier42.visible=!group.userData.diveKit&&!!(sockets42.Left.children.length||sockets42.Right.children.length);
  if(!carrier42.visible)return;
  carrier42.matrix.fromArray(seat(v,anchor));carrier42.matrixWorldNeedsUpdate=true
 }
 const gestures=actions(v,r,group);
 const contactShadow=groundContact(group,v,r);
 const floorY=group.position.y;
 let soleProbe27,soleLift27=0;
 v.deckFloor651=floorY+.105;
 let capeFlare=0,landed516=0,aloft516=0,signal516=null,lastYaw516=0,turn516=0;
 const calm516=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
 const starlit26=!visitor&&pieces.some(p=>p.mesh.material.defines.STARS26);
 if(starlit26&&!calm516)sparks26(group,pieces,v);
 let stageInput='',surfTime=0,prone=false,standing173=false,duneOffset=0;
 let seated=0,settling=false,boardStance=0;
 // The actor's pivot stays at the waterline. Roll only the rig into the
 // prone pose so its heading, follow camera and board share one origin.
 function surf(stage,time){
  stageInput=stage;surfTime=time;
 }
 let phase=.25,blend=0,run=0,pace=1,lead=1,wasFlying=false;
 function update(dt,distance,speed=dt>0?distance/dt:0,air,low=0){
  if(soleLift27)group.position.y=floorY;
  v.life+=dt;v.t=v.life;
  // Compass and rescue lessons transmit a paddle action, not a rental.
  // Animate both peers from the same shallow-water crossing, keeping
  // equipment out of the mission ledger and the rental pose packet.
  const data=group.userData,z=group.parent?.position.z;
  let surfStage=stageInput;
  if(surfStage==='paddle'&&z>=59&&z<66){
   const lesson=data.lessonTransfer??={hand61:z<63.5?1:0,boardStep:'lesson',speed:0};
   if(z>64.35)lesson.pickup=false;
   else if(z<63.5)lesson.pickup=true;
   const h=lesson.hand61=Math.min(1,Math.max(0,lesson.hand61+(lesson.pickup?1:-1)*dt/1.32));
   lesson.z=z;lesson.stance=0;
   if(h>0)surfStage='surfboard'
  }else if(data.lessonTransfer)delete data.lessonTransfer;
  const hand61=surfStage==='surfboard'?(data.lessonTransfer||data.ride518)?.hand61||0:0;
  const mounted515=hand61<.96&&['atv','ski','rescue','surfboard','kayak'].includes(surfStage);
  if(mounted515){distance=blend=0;air=null}
  const water=surfStage==='paddle'||surfStage==='swim';
  // A moving ocean can lift a stationary surfer. Use stroke intent and
  // through-water speed, not vertical motion or camera movement, to sit.
  const onBoard=surfStage==='surfboard',lesson=surfStage==='paddle';
  const ride=onBoard?data.lessonTransfer||data.ride518:data.missionStroke65;
  if((onBoard||lesson)&&!hand61&&!ride?.mode&&!ride?.wipe&&!ride?.boardStep){
   const drift=Math.abs(ride?.speed??speed);
   if((ride?.effort65||0)>.055||drift>.29)settling=false;
   else if(drift<.16)settling=true;
  }else settling=false;
  seated=onBoard||lesson?Math.min(1,Math.max(0,seated+dt*(settling?1.58:-2.08))):0;
  const sit=group.userData.straddle651=ease(seated);
  if(surfStage==='surfboard'){
   // The board and rider share the waterline pivot. Rotate about the
   // pelvis when popping up, then keep the soles planted on the deck.
   // A wave can arrive on the first stroke. Let both knees clear the
   // rails, then play the full push-off instead of skipping straight to
   // the current stance. The board and its input stay fully responsive.
   const stance=ride?.stance??1;
   if(!standing173||hand61||ride?.wipe)boardStance=stance;
   else boardStance=sit>.11?0:Math.min(stance,boardStance+dt*1.82);
   v.boardUpright651=Math.max(ease(boardStance),ease(hand61/.29));
   const lowBoard=1-v.boardUpright651,spill=Math.min(1,Math.max(0,Math.min((ride?.wipe||0)*3,(1.57-(ride?.wipe||0))*5)));
   const rock=lowBoard*(1-sit)*Math.PI*.5;
   const hip=.976*scale,seat=.105+.155*scale+.06*Math.sin(Math.PI*sit);
   const off=ease((hand61-.31)/.33);
   const floor=floorY+.105*(1-off)+.037*Math.sin(Math.PI*off);
   group.rotation.set(rock,0,spill*.66);
   group.position.set(.93*spill,mix(floor+hip,seat,lowBoard)-hip*Math.cos(rock)-.29*spill,.045*(1-off)-.15*lowBoard*sit-hip*Math.sin(rock));
   standing173=true
  }else if(standing173){
   standing173=false;group.rotation.set(0,0,0);group.position.set(0,floorY,0);group.userData.boardBank173=0
  }
  const tide=group.userData.tide14;
  const immersion=tide?.active&&(surfStage==='swim'||surfStage==='wade')?tide.weight:0;
  if(immersion>0){
   // Pivot at the hips from the first wading steps to the horizontal
   // crawl. The feet sink and scull when the swimmer stops to tread.
   const hip=.94*scale,drive=tide.drive;
   group.rotation.x=immersion*(.38+1.19*drive+(group.userData.dive517||0));
   const afloat=tide.bed+tide.wave-.245*(1-drive)+.036+.02*Math.sin(surfTime*2.6);
   group.position.y=mix(floorY+hip,afloat,immersion)-hip*Math.cos(group.rotation.x);
   group.position.z=-hip*Math.sin(group.rotation.x);
   distance*=1-immersion;blend*=1-immersion;air=null
  }else if(water){
   distance=blend=0;air=null;
   group.rotation.x=(1-sit)*Math.PI/2+(group.userData.dive517||0);
   // Rider and deck share one sampled ocean transform. Only the
   // unmounted swimmer breathes independently of the water surface.
   const hip=(lesson?.976:.94)*scale;
   group.position.y=lesson?.11+.155*scale+.06*Math.sin(Math.PI*sit):.01+.016*Math.sin(surfTime*2.6);
   group.position.y-=hip*Math.cos(group.rotation.x);group.position.z=-hip*Math.sin(group.rotation.x)-.15*sit;
  }else if(prone&&surfStage!=='surfboard'){
   group.rotation.x=0;group.position.y=floorY;group.position.z=0
  }
  prone=water||immersion>0;
  if(!prone&&!mounted515&&(duneOffset||tide?.ground))group.position.y=floorY+(tide?.ground||0);
  duneOffset=tide?.ground||0;
  const moving=distance>.0001;
  if(moving){
   const now=Math.max(speed,Math.min(5.4,distance/Math.max(dt,.001))*.86);
   const rate=blend===0?1:1-Math.exp(-dt*15);
   run=mix(run,ease((now-1.83)/1.56),rate);
   pace=mix(pace,ease(now/1.94),rate);
   v.speed67=mix(v.speed67||0,now,rate)
  }
 const span=group.userData.chaseRun671?mix(1.54,sprintStride671,ease((speed-2.3)/4.6)):.52+1.25*pace+run*(.57+.87*ease(((v.speed67||0)-2.68)/2.52));
  const oldHalf=Math.floor(phase*2);
  phase=(phase+distance/(span*scale))%1;
  const contact=Math.floor(phase*2)!==oldHalf;
  blend=Math.max(0,Math.min(1,blend+dt*(moving?6.5:-4.65)));
  const weight=ease(blend);
  if(!blend){run=0;phase=v.leading67>0?.25:.75}
  if(air?.flying&&!wasFlying)lead=phase<.5?1:-1;
  wasFlying=!!air?.flying;
  const lift=wasFlying?ease(Math.min(air.age/.145,air.lift/.38)):0;
  const beach=group.userData.beachPose;
  const stage=surfStage&&surfStage!=='idle',task=!!(stage||group.userData.tech42||signal516||low||group.userData.missionPose||wasFlying||group.userData.cup149||group.userData.scan173||(beach&&beach.role!=='talk')||group.userData.rescuePose||group.userData.work517||group.userData.pull517);
  v.task67=mix(v.task67,task?1:0,1-Math.exp(-dt*(task?18:8)));
  if(task&&v.task67>.9999)v.task67=1;
  if(!task&&v.task67<.0001)v.task67=0;
  v.locomotion=blend;pose(v);
  const grade=air?.tidalGround27;
  stride(v,phase,weight*(1-lift),run,span,pace,grade);
  jumpPose(v,air,lift,lead);
  gestures.apply(dt,moving||wasFlying,low,surfStage,surfTime,speed);

  // Preserve authored grips and gestures. On land the surf manager
  // supplies "idle", including during walking and running.
  if(v.freeHand67){
   v.freeHand67[0]=visitor&&beach?1:task?0:1-v.task67;
   v.freeHand67[1]=.171+.092*weight+.636*run*weight
  }
  if(avatar?.guard517){
   group.scale.set(scale*1.095,scale*1.07,scale*1.08)
  }
  if(group.userData.flinch722&&r.i.Spine>=0)turn(v.W,r.kids[r.i.Spine],at(v.W,r.i.Spine),X,group.userData.flinch722);
  group.userData.tidalDoll?.apply(v.W,r,v.body,dt);
  // Keep a short cloth follow-through on touchdown, with no physics offset.
  const flare=air?.tidalFlare;
  capeFlare=flare==null||group.userData.tidalDoll?0:
   mix(capeFlare,flare,1-Math.exp(-dt*(flare>capeFlare?29:16)));
  syncStraps42();
  if(wearingMastery)(cloth??=mastery(group,cfg.fit10))(seat(v,anchor),v.life,weight,run,lift,low,mounted515,wearingMastery,capeFlare);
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
   // The dive kit replaces conflicting accessories for this pose only.
   if(group.userData.diveKit&&(x.slot==='keychain'||(x.slot==='back'&&!/cape/i.test(x.k))||x.slot==='hat'||x.slot==='hair'||x.slot==='glasses')){
    mesh.visible=false;continue
   }
   mesh.visible=x.slot==='face/closed' ?shut:x.slot==='face/eyes'?!shut:true;
   // Open and closed eyes take turns. Pose only the pair being drawn.
   if(!mesh.visible)continue;
   if(x.A.skin)mesh.material.uniforms.bones.value.set(joints(v,x.A));
   else {
    const a=seat(v,x);
    if(!a){mesh.visible=false;continue}
    mesh.matrix.fromArray(a);
    // Let the hem clear the trailing boot during push-off.
    if(x.k==='premium/cape-of-stars')mesh.matrix.multiply(capeTilt.makeRotationX((.19+.16*run)*weight+.22*lift+.48*capeFlare));
    mesh.matrixWorldNeedsUpdate=true
   }
  }
  if(grade){
   soleProbe27??=contact27(shoe?.skin&&group.getObjectByName('shoes')||group.getObjectByName('body'));
   const lift=grade.lift-floorY-scale*soleProbe27(grade);
   soleLift27=Math.max(grade.lift,lift,soleLift27*Math.exp(-dt*30))
  }else soleLift27=air?.tidalFlare!=null&&!data.tidalDoll?Math.max(0,soleLift27-1.8*dt):0;
  if(soleLift27)group.position.y=floorY+soleLift27;
  contactShadow(water||immersion>.1,mounted515,air);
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
 // One isolated pose sampler per borrowed outfit. The garments, rig,
 // shoe profiles and fitted body are shared; all animation state is private.
 function dayRig(){
  const actor={...v};
  for(const key of ['W','K','KB','T','R','S','m','fingers','contacts23','girth23'])actor[key]=v[key]?.slice();
  const root=new T.Group();root.scale.copy(group.scale);root.position.copy(group.position);
  const poses=actions(actor,r,root),request={role:'day',motion:null,age:0};
  root.userData.beachPose=request;
  function sample(g,t){
   const m=g.motion,walk=m.walk||0;
   actor.restPhase67=g.id*2.39996323;
   actor.t=actor.life=t+g.id*.873;
   actor.locomotion=walk;actor.task67=m.seat||m.ready||0;
   pose(actor);
   const run=m.run669||0;
   const pace=ease((run?g.speed:g.route?.pace||1.36)/1.94);
   const phase=m.phase/tau+.25;
   const air=m.chaseAir671,lift=air?ease(air.airAge/.14):0;
   stride(actor,phase-Math.floor(phase),walk*(1-lift),run,mix(1.54,sprintStride671,run)/scale,pace);
   if(air)jumpPose(actor,{v:air.up},lift,g.id%2?1:-1);
   request.motion=m;request.age=actor.life;
   if(m.swim667&&!m.nudge25?.punch){
    root.userData.beachPose=null;root.userData.guestSwim667=true;
    poses.apply(1/60,true,0,'swim',actor.life,2.67);
    root.userData.guestSwim667=false;root.userData.beachPose=request
   }else if(m.celebrate>=0&&!m.nudge25){root.userData.beachPose=null;poses.act(g.celebrate658.kind,m.celebrate);poses.apply(1/60,false);root.userData.beachPose=request}
   else poses.apply(1/60,walk>0);
  }
  function palm(side,out){
   const a=at(actor.W,r.i[side+'Hand']),b=at(actor.W,r.i[side+'HandMiddle4']);
   for(let k=0;k<3;k++)out[k]=mix(a[k],b[k],.63);
   return out
  }
  return {pieces,scale,floorY,sample,palm,crown:out=>crown671(actor.W,r,out),skin:cfg.skin,hair:cfg.c.hairColor.slice(1).match(/../g).map(s=>parseInt(s,16)/255),
   bones:x=>joints(actor,x.A),rigid:x=>seat(actor,x)}
 }
 return {group,starlit26,shimmer34:!visitor&&pieces.some(({x})=>tier34(x.item34)===2),
  models34:!visitor&&pieces.some(({x})=>x.item34?.modelUrl)?modelsReady34(group):null,dayRig,crown:out=>group.localToWorld(crown671(v.W,r,out)),voice153:["male","female"].includes(avatar?.voice22)?avatar.voice22:cfg.c.body==="fem"?"female":"male",update,setMastery,height,clearance,act:(name,t)=>{signal516=name;return gestures.act(name,t)},mount:bone=>seat(v,{slot:'back',e:{bone}}),grip:gestures.grip,toyGrip20:gestures.toyGrip20,hand25:gestures.hand25,strap42,syncStraps42,techGrip42:(out,axis)=>gestures.gripAxis23('Right',out,axis),gripAxis23:gestures.gripAxis23,surf};
}
