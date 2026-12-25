import * as T from './three.js?v=a3244d03';
import {dress,pose,joints,seat,visibleIndices,rig,at,turn,aim,LAYER} from './wardrobe.js?v=a3244d03';

function stride(v,phase,k){
 if(k<.001)return;
 const W=v.W,r=rig(v.body),tau=Math.PI*2;
 const rotate=(bone,axis,a)=>{const j=r.i[bone];if(j>=0)turn(W,r.kids[j],at(W,j),axis,a*k)};
 const side=Math.cos(phase*tau), swing=Math.sin(phase*tau);
 rotate('Spine',[0,1,0],.115*side);rotate('Spine2',[0,0,1],.042*swing);
 rotate('Neck',[0,1,0],-.10*side);
 const drop=.013+.065*side*side;
 for(let i=0;i<v.body.n;i++){
  W[i*16+12]+=.022*swing*k;
  W[i*16+13]-=drop*k;
 }
 for(const [s,sign] of [['Left',1],['Right',-1]]){
  const ph=(phase+(sign===1?0:.5))%1;
  const u=2*ph-1,travel=u<0?-1-2*u:-Math.cos(Math.PI*u);
  const lift=u<0?0:Math.sin(Math.PI*u);
  // Solve each leg from a planted heel through toe-off, with the knee bending forward.
  const hip=s+'UpLeg',knee=s+'Leg',ankle=s+'Foot';
  const h=at(W,r.i[hip]),j=at(W,r.i[knee]),a=at(W,r.i[ankle]);
  const l1=Math.hypot(...h.map((x,i)=>x-j[i])),l2=Math.hypot(...j.map((x,i)=>x-a[i]));
  const z=.306*travel*k,d=(h[1]-.106-.113*lift*k);
  const angle=Math.atan2(z,d), reach=Math.min(l1+l2,Math.hypot(d,z));
  const bend=(x,y)=>Math.acos(Math.max(-1,Math.min(1,(x*x+reach*reach-y*y)/(2*x*reach))));
  const upper=angle+bend(l1,l2),lower=angle-bend(l2,l1);
  aim(W,r,hip,knee,[.034*sign,-Math.cos(upper),Math.sin(upper)]);
  aim(W,r,knee,ankle,[.018*sign,-Math.cos(lower),Math.sin(lower)]);
  aim(W,r,ankle,s+'ToeBase',[.07*sign,-.59-.46*lift*k,1]);
  rotate(s+'Arm',[1,0,0],.34*sign*side);
  rotate(s+'ForeArm',[1,0,0],-.13+.10*sign*side);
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
 group.position.y=.033-r.lo*scale;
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
 let phase=0,weight=0;
 function update(dt,distance){
  v.life+=dt;v.t=v.life;pose(v);
  phase=(phase+distance/(1.24*scale))%1;
  weight+=((distance>.0001?1:0)-weight)*(1-Math.exp(-dt*17));
  stride(v,phase,weight);
  for(const s of ['Left','Right']){const j=r.i[s+'UpLeg']*3;v.KB[j]*=.87;v.KB[j+2]*=.85}
  const shut=blink&&v.life%4.2>4.06;
  for(const {mesh,x} of pieces){
   mesh.visible=x.slot==='face/closed'?shut:x.slot==='face/eyes'?!shut:true;
   if(x.A.skin)mesh.material.uniforms.bones.value.set(joints(v,x.A));
   else {const a=seat(v,x);if(a){mesh.matrix.fromArray(a);mesh.matrixWorldNeedsUpdate=true}else mesh.visible=false}
  }
 }
 update(0,0);
 return {group,update,height:1.83*cfg.h};
}
