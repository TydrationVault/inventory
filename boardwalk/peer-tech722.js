import * as T from './three.js';
import {gadget42} from './tech-art42.js';
import {techItem42} from './tech-items42.js';
import {inkAt133} from './tech-tricks133.js';

const rc='rc-car',bike='volt-bike',sub='sea-scooter',laser='laser-pointer';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),now=()=>performance.now()/1000;
const delta=(x,y)=>Math.atan2(Math.sin(x-y),Math.cos(x-y));
export const span722=k=>({'pulse-saber':.55,'laser-pointer':3.5,'glow-wand':2.2,'volt-bike':1.28,'rc-car':.5,'bubble-jet':.55}[k]||1.08);

// Both clients attach the same catalog mesh to the actor's solved grip.
// Laser targeting and pet AI remain local. Other people only see the dot.
const rigQuat=new T.Quaternion(),hand=new T.Vector3(),support=new T.Vector3(),blade=new T.Vector3(0,1,0);
export function placeHand722(player,held,k,state,dt){
 const rig=player.model.group;
  player.model.hand25('Right',hand);held.visible=player.pivot.visible&&!(k===sub&&rig.userData.seekingTow);
  held.quaternion.copy(player.pivot.getWorldQuaternion(rigQuat));held.position.copy(hand);
  if(k===sub){held.translateX(.202);held.rotateX(rig.userData.dive517||0)}else if(k===rc)held.translateX(.078);
  else if(k==='slate-tablet')held.translateX(.103);else if(k==='pocket-phone')held.translateX(.026);
  if(k==='pulse-saber'&&rig.userData.avatar70){
   // Use the actor-local blade line while drawing, then track the actual
   // palm sockets so hit reactions and both peer views stay aligned.
   player.model.hand25('Left',support);
   support.subVectors(hand,support).applyQuaternion(rigQuat.invert());
   if(player.model.saberAxis){
    if(Math.abs(support.length()-.084)>.0005)support.copy(player.model.saberAxis);
    held.quaternion.multiply(rigQuat.setFromUnitVectors(blade,support.normalize()));
    held.translateY(-.034)
   }else held.rotateX(.43)
  }else if(k==='pulse-saber'||k==='glow-wand'){
   const phase=Math.PI*state.swing;
   held.rotateX(.25+Math.sin(phase)*1.31);held.rotateZ(.14+Math.sin(phase*2)*.79)
  }
  held.light43?.(dt);
}
export function gadgetFX722(scene,spotRoot=scene){
 const dir=new T.Vector3();let nozzle=0,nextBubble=0;
 const pool=[],origin=new T.Vector3(),most=48;let dot,trail=0,fx,puff=0,ink=null;
 // One transparent call for the entire bounded pool. The falloff at
 // the centre of each bubble leaves the world visible through it.
 function flakes(){
  const geom=new T.SphereGeometry(1,14,9);
  const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,
   vertexShader:`varying vec3 n;varying vec3 shade;
    void main(){n=normalMatrix*normal;shade=instanceColor;
     gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec3 n;varying vec3 shade;
    void main(){vec3 N=normalize(n);float rim=pow(1.-max(0.,N.z),2.);
     float spec=pow(max(0.,dot(N,normalize(vec3(-.43,.5,.76)))),42.);
     gl_FragColor=vec4(mix(shade,vec3(1.),spec),.21+rim*.71+spec*.55);
     #include <colorspace_fragment>
    }`});
  fx=new T.InstancedMesh(geom,mat,most);fx.count=0;fx.frustumCulled=false;fx.name='Tyde Tech • bubbles';scene.add(fx)
 }
 function bead(i){
  if(!pool[i]){
   if(!fx)flakes();
   const p=new T.Object3D();p.tint=new T.Color();
   pool.push({p,v:new T.Vector3(),life:0})
  }return pool[i]
 }
 function next133(){while(pool.length<most)bead(pool.length);const a=pool[puff++%most];a.big=0;return a}
 // One slow, wobbling bubble that bursts into a shower of little ones.
 function giant(held){
  if(!held)return;
  held.localToWorld(origin.set(0,.12,.34));held.getWorldDirection(dir);
  const a=next133();a.big=.36;a.born=now();a.life=5.2;a.p.position.copy(origin);a.p.scale.setScalar(.04);
  a.v.copy(dir).multiplyScalar(.95);a.v.y=.34;a.p.tint.set(0xc9e6ff)
 }
 function pop133(a){
  const {x,y,z}=a.p.position;a.big=0;
  for(let i=0;i<14;i++){
   const b=next133();if(b===a)continue;
   const h=(i+.5)/7-1,w=Math.sqrt(1-h*h),q=i*2.4;
   b.p.position.set(x+w*Math.cos(q)*.3,y+h*.3,z+w*Math.sin(q)*.3);
   b.v.set(w*Math.cos(q)*.9,h*.8+.3,w*Math.sin(q)*.9);b.life=.7+.05*(i%8);b.p.scale.setScalar(.03+.008*(i%4));
   b.p.tint.set([0x91dbff,0xd8bfff,0xa8ffee,0xffd9f0][i%4])
  }
 }
 function spray(held){
  if(!held)return;
  held.localToWorld(origin.set(0,.086,.18));held.getWorldDirection(dir);
  for(let i=0;i<8;i++){
   // Walk the ring so a held trigger keeps every earlier bubble afloat.
   const a=next133();a.p.position.copy(origin);a.v.copy(dir).multiplyScalar(1.9+Math.random()*1.7);
   a.v.y+=Math.random()*.75;a.v.x+=Math.random()-.5;a.v.z+=Math.random()-.5;
   a.life=1.24+Math.random()*.66;a.p.scale.setScalar(.033+.047*Math.random());
   a.p.tint.set([0x91dbff,0xd8bfff,0xa8ffee][i%3])
  }
 }
 function resetFx(){
  if(dot)dot.visible=false;
  for(const a of pool)a.life=0;
  if(fx)fx.visible=false
 }
 function effects(dt,key,held,on,power,light){
  const t=now();
  if(key===laser&&on&&light){
   if(!dot){
    dot=new T.Mesh(new T.SphereGeometry(1,15,9),new T.MeshBasicMaterial({color:0xff4265}));
    dot.name='Beacon Laser Pointer • spot';dot.scale.set(.082,.021,.082);spotRoot.add(dot)
   }
   dot.visible=true;dot.position.copy(light);held.lookAt(light)
  }else if(dot)dot.visible=false;
  if(key===sub&&held?.visible&&power>.15&&t>nextBubble){
   nextBubble=t+.042;
   held.getWorldDirection(dir);
   for(const sign of [-1,1]){
    const a=bead(nozzle++%16);a.big=0;
    held.localToWorld(a.p.position.set(.348*sign+(Math.random()-.5)*.074,-.021+(Math.random()-.5)*.094,-.147));
    a.p.scale.setScalar(.006+Math.random()*.013);a.life=.26+Math.random()*.17;
    a.v.copy(dir).multiplyScalar(-.56*power);a.v.y+=.27;a.p.tint.set(0xcdfbff)
   }
  }
  if(key==='glow-wand'&&on&&t>trail){
   trail=t+.085;const a=next133();
   held.localToWorld(a.p.position.set(0,.52,0));a.p.scale.setScalar(.044);a.life=3.8;a.v.set(0,.028,0);a.p.tint.copy(inkAt133(ink,t))
  }
  if(!fx)return;
  fx.count=0;
  for(const a of pool){
   if(a.life<=0)continue;
   a.life-=dt;
   if(a.big){
    const age=now()-a.born,w=1+.05*Math.sin(age*6);
    a.v.x*=1-dt*.7;a.v.z*=1-dt*.7;a.v.y+=(.3-a.v.y)*dt;
    a.p.scale.set(w,2-w,w).multiplyScalar(a.big*Math.min(1,.12+age*1.3));
    if(a.life<.16){a.life=0;pop133(a)}
   }
   if(a.life<=0)continue;
   a.p.position.addScaledVector(a.v,dt);
   if(key==='bubble-jet'&&!a.big)a.v.y+=dt*.34;
   a.p.updateMatrix();a.p.matrix.scale(dir.setScalar(a.big?1:Math.min(1,a.life*(key===sub?8:2.5))));
   fx.setMatrixAt(fx.count,a.p.matrix);fx.setColorAt(fx.count++,a.p.tint)
  }
  fx.visible=fx.count>0;
  if(fx.visible){fx.instanceMatrix.needsUpdate=true;fx.instanceColor.needsUpdate=true}
 }
 return {spray,giant,ink(v){ink=v},effects,resetFx,dispose(){
  for(const a of [fx,dot])if(a){a.removeFromParent();a.dispose?.();a.geometry.dispose();a.material.dispose()}
  fx=dot=null;pool.length=0
 }}
}

// Attach the remote view to the actor for visibility and lifetime. Its
// inverse basis lets the same hand, RC and FX paths use world coordinates.
function install(a,s,scene){
 const root=s.root=new T.Group();
 root.name='Tyde Tech • peer';root.matrixAutoUpdate=false;root.visible=false;
 a.pivot.add(root);
 // Frustum culling is based on the remote avatar's head. An RC model
 // or laser spot may still be on screen when the owner is behind us.
 if(s.key===rc||s.key===laser){
  s.range=new T.Group();s.range.name='Tyde Tech • range';
  s.range.userData.owner722=a.id;s.range.visible=false;scene.add(s.range)
 }
 s.fx=gadgetFX722(root,s.range);
 if(s.key===bike||s.key===rc){
  s.vehicle=gadget42(s.key);(s.range||root).add(s.vehicle);s.vehicle.visible=false
 }
 if(s.key!==bike){
  s.held=gadget42(s.key===rc?'remote':s.key);root.add(s.held);s.held.visible=false
 }
}
function unbind(s){
 const data=s.group?.userData;
 if(data?.tech42===s.state)delete data.tech42;
 if(data?.cycle682===s.chassis)delete data.cycle682;
 s.group=null
}
function release(s){
 unbind(s);
 s.root?.removeFromParent();s.range?.removeFromParent();s.held?.dispose42();s.vehicle?.dispose42();s.fx?.dispose()
}
function positionPacket(d){
 return [d.x,d.y,d.z].every(v=>Number.isFinite(v)&&Math.abs(v)<1000)
}
// A brief additive spark burst at the confirmed contact. No collision
// body, lights added to the scene, gameplay timer or camera displacement.
function burst(a,point){
 const v=[0,0,0];
 for(let i=0;i<22;i++){
  const z=(i+.5)/11-1,angle=i*2.399963,scale=1.03+1.4*(i%7)/6;
  const r=scale*Math.sqrt(1-z*z);
  v.push(r*Math.cos(angle),scale*z+.42,r*Math.sin(angle))
 }
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(v,3));
 const material=new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,
  uniforms:{age:{value:0}},
  vertexShader:`uniform float age;varying float spark;varying float life;
   void main(){
    spark=step(.1,length(position));
    life=max(0.,1.-age*mix(7.9,2.86,spark));
    vec3 p=position*age;
    p.y-=spark*4.35*age*age;
    vec4 center=modelViewMatrix*vec4(p,1.);
    gl_Position=projectionMatrix*center;
    gl_PointSize=clamp(mix(320.,22.,spark)*(.52+.48*life)/max(1.,-center.z),1.,120.);
   }`,
  fragmentShader:`varying float spark;varying float life;
   void main(){
    vec2 p=gl_PointCoord*2.-1.;
    float d=length(p);
    float crossGlow=pow(max(0.,1.-abs(p.x*p.y)*24.),3.)*max(0.,1.-d);
    float glow=(1.-smoothstep(.0,1.,d))*(.60+.4*spark)+crossGlow*.65;
    gl_FragColor=vec4(mix(vec3(.16,.90,1.),vec3(1.,.91,.67),spark),glow*life);
    #include <colorspace_fragment>
   }`
 });
 const flash=new T.Points(geometry,material);
 flash.name='Pulse • impact';flash.frustumCulled=false;flash.renderOrder=3;
 flash.position.copy(a.pivot.worldToLocal(point));a.pivot.add(flash);
 return flash
}
function restoreBend(h){
 if(h.group)delete h.group.userData.flinch722;
 if(h.bone&&h.bone.quaternion.equals(h.bent)){
  h.bone.quaternion.copy(h.before);h.bone.updateWorldMatrix(false,true)
 }
 h.bone=h.group=null
}
function finish(h){
 restoreBend(h);h.flash.removeFromParent();h.flash.geometry.dispose();h.flash.material.dispose()
}
export function peerTech722({scene,player,signal,audio}){
 const peers=new Map(),hits=new Map(),heard=new WeakMap();
 const axis=new T.Vector3(),q=new T.Quaternion();
 function impact722(a,d){
  if(!a?.pivot||!d||signal.aborted||!positionPacket(d))return false;
  const t=now(),seen=heard.get(a);
  if(seen&&seen.by===d.by&&seen.n===d.n&&t-seen.at<2)return false;
  heard.set(a,{by:d.by,n:d.n,at:t});
  if(hits.has(a))finish(hits.get(a));
  const point=new T.Vector3(d.x,d.y,d.z),flash=burst(a,point);
  const sign=flash.position.z<0?1:-1;
  hits.set(a,{flash,sign,at:t,before:new T.Quaternion(),bent:new T.Quaternion()});
  audio.launch674?.('snap',d,a===player||d.by===player.id);
  return true
 }
 function tick722(){
  // Only actors in this frame's validated room roster reach pose722.
  // An avatar culled by the camera still gets a pose. One in a different
  // space does not, so don't leave a remote vehicle in the previous room.
  for(const s of peers.values()){
   s.inView=false;
   if(s.range)s.range.visible=false
  }
  const t=now();
  for(const [a,h] of hits){
   const age=t-h.at;
   if(age>=.36||a.removed){finish(h);hits.delete(a)}
   else h.flash.material.uniforms.age.value=age
  }
 }
 function flinch(a,h){
  restoreBend(h);
  const group=a.model?.group,age=now()-h.at;
  if(!group||age>=.31)return;
  const v=age<.065?age/.065:1-(age-.065)/.245;
  h.group=group;
  group.userData.flinch722=h.sign*.125*v*v*(3-2*v)
 }
 function bend(a,h){
  const b=a.model?.bones?.Spine01,g=h.group;
  if(!b?.parent||!g||!g.userData.flinch722)return;
  // Island uses native joints. Rotate about the body’s left-right axis
  // in the parent’s local basis and leave the feet, capsule and root alone.
  axis.set(1,0,0).applyQuaternion(g.getWorldQuaternion(q)).applyQuaternion(b.parent.getWorldQuaternion(q).invert());
  h.before.copy(b.quaternion);h.bone=b;
  b.quaternion.premultiply(q.setFromAxisAngle(axis,g.userData.flinch722));
  h.bent.copy(b.quaternion);b.updateWorldMatrix(false,true)
 }
 function pack(a){
  const s=peers.get(a);if(!s)return;
  peers.delete(a);release(s)
 }
 function drop722(a){
  pack(a);heard.delete(a);
  const h=hits.get(a);if(h){hits.delete(a);finish(h)}
 }
 function peer722(a,d){
  if(!a||a===player||signal.aborted)return;
  if(!d||d.op==='pack')return pack(a);
  const key=d.key,t=now();
  if(!techItem42(key)||key==='tydal-sovereign')return;
  let s=peers.get(a);
  if(d.op==='equip'){
   if(s?.key!==key){
    pack(a);
    s={key,state:{kind:key,use:0,swing:0},chassis:{steer:0,crank:0},
     roll:0,fan:0,power:0,thrust:0,n:0,started:0,expires:0};
    peers.set(a,s)
   }
   if(!d.n){s.started=s.expires=0;s.light=null}
  }
  if(!s||s.key!==key)return;
  if((d.op==='use'||d.op==='equip')&&Number.isSafeInteger(d.n)&&d.n>0&&s.n!==d.n){
   const age=Number.isFinite(d.age)?clamp(d.age/1000,0,span722(key)):0;
   s.n=d.n;s.started=t-age;s.expires=s.started+span722(key);
   if(key==='bubble-jet')s.spray=true;
   if(d.op==='use'&&(a.pivot?.visible||s.inView))audio.launch674?.(key,key===rc&&s.goal?s.goal:a.position,false)
  }
  if(key===sub&&Number.isFinite(d.p))s.thrust=clamp(d.p,0,1);
  if(key===laser){
   if(d.off)s.light=null;
   else if(positionPacket(d))(s.light??=new T.Vector3()).set(d.x,d.y,d.z)
  }
  if(key===rc&&positionPacket(d)&&Number.isFinite(d.r)){
   // Re-equipping also marks an owner-side rescue. Do not interpolate
   // a recovered truck through walls or put that distance into its springs.
   if(d.op==='equip')s.place131=true;
   (s.goal??=new T.Vector3()).set(d.x,d.y,d.z);s.yaw=d.r
  }
 }
 function pre722(a,dt){
  const h=hits.get(a);if(h)flinch(a,h);
  const s=peers.get(a);if(!s)return;
  const g=a.model?.group;
  if(g!==s.group)unbind(s);
  if(!g||!a.pivot||!g.visible){
   if(s.root)s.root.visible=false;
   return
  }
  if(!s.root){
   try{install(a,s,scene)}catch(error){pack(a);console.warn('Tech display',error);return}
  }
  s.group=g;
  if(s.key===bike){
   if(!g.userData.cycle682||g.userData.cycle682===s.chassis)g.userData.cycle682=s.chassis;
   return
  }
  const t=now();
  if(s.key===sub){
   s.power+=(s.thrust-s.power)*(1-Math.exp(-18*dt));
   if(s.power<.002)s.power=0;
   s.fan=(s.fan+dt*33*s.power)%(Math.PI*2);s.held.turnFan42(s.fan)
  }
  s.state.use=s.key===sub?s.power:Math.max(0,Math.min(1,(s.expires-t)*7,(t-s.started)*8));
  s.state.swing=t<s.expires?clamp((t-s.started)/span722(s.key),0,1):0;
  g.userData.tech42=s.state
 }
 function pose722(a,dt){
  const h=hits.get(a);if(h)bend(a,h);
  const s=peers.get(a);if(!s?.root)return;
  const g=a.model?.group,view=s.root;
  s.inView=!!(g&&s.group===g&&g.visible);
  view.visible=s.inView&&a.pivot.visible;
  const v=s.vehicle;
  // A vehicle is in world space. Its driver can be out of view or
  // swapping avatar meshes. tick722 still clears the range for other rooms.
  if(s.range)s.range.visible=s.key===rc?!!s.goal:s.inView;
  if(s.key===rc&&s.goal){
   const track=v.visible&&!s.place131;
   const mix=track?1-Math.exp(-23*dt):1;
   const {x,y,z}=v.position,turn=delta(Math.PI-s.yaw,v.rotation.y)*mix;
   v.position.lerp(s.goal,mix);
   v.rotation.y+=turn;
   // Animate replicated travel directly from existing aim packets. The
   // first visibility snap must never be mistaken for a huge acceleration.
   if(track&&dt>0){
    const d=(v.position.x-x)*Math.sin(s.yaw)-(v.position.z-z)*Math.cos(s.yaw);
    v.remote130(dt,d/dt,-turn/dt,(v.position.y-y)/dt)
   }
   s.place131=false;v.visible=true
  }
  if(!s.inView)return;
  a.pivot.updateWorldMatrix(true,false);
  view.matrix.copy(a.pivot.matrixWorld).invert();view.matrixWorldNeedsUpdate=true;
  if(s.key===bike){
   v.visible=g.userData.cycle682===s.chassis;
   if(!v.visible)return;
   s.roll+=(a.speed||0)*dt/.342;
   v.position.copy(a.position);v.rotation.y=Math.PI-a.face;
   v.animate42({x:0,y:0,z:0,yaw:Math.PI,roll:s.roll,crank:s.chassis.crank},false,g.userData.stature716);
   s.chassis.crank=s.roll*.46;return
  }
  if(!a.model?.hand25){s.held.visible=false;return}
  placeHand722(a,s.held,s.key,s.state,dt);
  const active=now()<s.expires;
  if(s.spray){s.spray=false;if(active)s.fx.spray(s.held)}
  s.fx.effects(dt,s.key,s.held,active,s.power,s.light)
 }
 signal.addEventListener('abort',()=>{
  for(const a of peers.keys())drop722(a);
  for(const a of hits.keys())drop722(a)
 },{once:true});
 return {peer722,drop722,pre722,pose722,tick722,impact722}
}
