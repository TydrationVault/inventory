import * as T from './three.js?v=cfe07e33';
import {dress,pose,joints,seat,visibleIndices,rig,at,turn,aim,LAYER} from './wardrobe.js?v=cfe07e33';

// Gait is driven by ground distance. One full cycle is two contacts.
// Coordinates are in the undressed rig's metre scale, facing local +Z.
const cycle=1.56, tau=2*Math.PI;
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1];
const ease=x=>(x=Math.max(0,Math.min(1,x)),x*x*(3-2*x));
function stride(v,phase,k){
 if(k<.0001)return;
 const W=v.W,r=rig(v.body),a=phase*tau,lead=Math.cos(a),transfer=Math.sin(a-.12);
 const rotate=(bone,axis,angle)=>{
  const j=r.i[bone];if(j>=0)turn(W,r.kids[j],at(W,j),axis,angle*k)
 };
 // The pelvis leads, shoulders counter-rotate, and the gaze stays level.
 rotate('Hips',Y,-.092*lead);
 rotate('Hips',Z,-.036*transfer);
 rotate('Spine',Y,.115*lead);
 rotate('Spine',Z,.057*transfer);
 rotate('Spine',X,.05);
 rotate('Spine2',Y,.060*Math.cos(a-.19));
 rotate('Neck',Y,-.078*lead);
 rotate('Neck',X,-.043);
 const drop=.047+.026*Math.cos(2*a-.45);
 const sway=.028*transfer;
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
  // The heel strikes ahead of the hip. The sole stays fixed in world
  // space until the ankle rolls over the ball of the trailing foot.
  const rise=ease((p-.34)/.22)*(1-ease((p-.56)/.27));
  const heel=(1-ease(p/.09))+ease((p-.87)/.13);
  const toeOff=.67*rise, pitch=toeOff-.19*heel;
  const flight=Math.max(0,(p-.555)/.445);
  const reachZ=.349+cycle*(ease(flight)-p);
  const lift=.18*Math.sin(toeOff)-.103*(1-Math.cos(toeOff))+.014*heel+
             .044*Math.sin(Math.PI*flight)**2;
  const push=.18*(1-Math.cos(toeOff))+.103*Math.sin(toeOff);
  const goalZ=reachZ+push;
  const goalY=.107+lift;
  // Two-bone IK, blended back to the original rig instead of snapping
  // the knee and ankle to the resting pose on the first stationary frame.
  const x=(f[0]-h[0])*(1-k)+(.015*sign-sway)*k;
  const z=(f[2]-h[2])*(1-k)+(goalZ-h[2])*k;
  const d=h[1]-((1-k)*f[1]+k*goalY);
  const angle=Math.atan2(z,d);
  const reach=Math.max(.01,Math.min(l1+l2-.0002,Math.hypot(d,z,x)));
  const bend=(u,w)=>Math.acos(Math.max(-1,Math.min(1,(u*u+reach*reach-w*w)/(2*u*reach))));
  const upper=angle+bend(l1,l2),lower=angle-bend(l2,l1);
  const side=x/reach;
  aim(W,r,hip,knee,[side+.010*sign,-Math.cos(upper),Math.sin(upper)]);
  aim(W,r,knee,ankle,[side-.010*sign,-Math.cos(lower),Math.sin(lower)]);
  const tilt=.529+pitch*k;
  aim(W,r,ankle,toe,[.058*sign,-Math.sin(tilt),Math.cos(tilt)]);
  rotate(toe,X,-.85*toeOff);
  // Relaxed elbows with a small delay behind the shoulders.
  const swing=sign*Math.cos(a-.10);
  rotate(s+'Arm',X,.35*swing+.047);
  rotate(s+'ForeArm',X,-.158+.088*sign*Math.cos(a-.46));
  rotate(s+'Hand',X,.05*sign*Math.sin(a-.3));
 }
}
const vs=`
 varying vec2 tex;
 varying vec3 N;
 uniform float bias;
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
 N=mat3(modelMatrix*m)*normal;
 tex=uv;
 gl_Position=projectionMatrix*modelViewMatrix*m*vec4(position,1.);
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
 const v={name:'idle',life:0,t:0},group=new T.Group(),pieces=[];
 await dress(v,avatar||{},9,signal);signal?.throwIfAborted();const cfg=v.cfg,r=rig(v.body);
 if(!cfg.parts.find(x=>x.slot==='top')||!cfg.parts.find(x=>x.slot==='bottom'))throw Error('Outfit unavailable');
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
  tex.flipY=false;tex.needsUpdate=true;
  const mat=new T.ShaderMaterial({vertexShader:vs,fragmentShader:fs,defines:A.skin?{FLEX:1}:{},side:e.twoSided?T.DoubleSide:T.FrontSide,uniforms:{
    map:{value:tex},bones:{value:new Float32Array(336)},base:{value:new T.Vector3(...t[0])},accent:{value:new T.Vector3(...t[1])},bias:{value:.23*(LAYER[slot]||0)}
  }});
  const mesh=new T.Mesh(g,mat); mesh.frustumCulled=false;mesh.matrixAutoUpdate=false;
  group.add(mesh);pieces.push({mesh,x})
 }
 part({A:v.body,e:cfg.eb,t:[cfg.skin,cfg.skin],slot:'body'},cfg.cover);
 for(const x of cfg.parts)if(!cfg.hide.includes(x.slot))part(x,cfg.hide);
 const blink=pieces.some(p=>p.x.slot==='face/closed');
 const capeTilt=group.matrix.clone();
 let phase=.25,weight=0;
 function update(dt,distance){
  v.life+=dt;v.t=v.life;pose(v);
  const oldHalf=Math.floor(phase*2);
  phase=(phase+distance/(cycle*scale))%1;
  const contact=Math.floor(phase*2)!==oldHalf;
  const moving=distance>.0001;
  weight+=((moving?1:0)-weight)*(1-Math.exp(-dt*(moving?20:16)));
  if(!moving&&weight<.003){weight=0;phase=.25}
  stride(v,phase,weight);
  for(const s of ['Left','Right']){const j=r.i[s+'UpLeg']*3;v.KB[j]*=.87;v.KB[j+2]*=.85}
  const shut=blink&&v.life%4.2>4.06;
  for(const {mesh,x} of pieces){
   mesh.visible=x.slot==='face/closed'?shut:x.slot==='face/eyes'?!shut:true;
   if(x.A.skin)mesh.material.uniforms.bones.value.set(joints(v,x.A));
   else {
    const a=seat(v,x);
    if(!a){mesh.visible=false;continue}
    mesh.matrix.fromArray(a);
    // Let the hem clear the trailing boot during push-off.
    if(x.k==='premium/cape-of-stars')mesh.matrix.multiply(capeTilt.makeRotationX(.20*weight));
    mesh.matrixWorldNeedsUpdate=true
   }
  }
  return contact;
 }
 update(0,0);
 return {group,update,height:1.83*cfg.h};
}
