import {prepareRig} from './guest-rig17.js';
import * as T from './three.js?v=18a1fb25';
import {InstancedMesh} from './coast-instances.js';
import {coastAtlas} from './coast-atlas.js';
import {coastalKit} from './coast-kit.js';
import {itineraries,benches,courts,courtBenches,onCourt,motionAt,rally,rallyPlayer} from './crowd16.js';
import {surface,valid} from './land.js?v=2612271115';
import {between} from './traffic5165.js?v=2612271115';
import {roomTime518} from './waves518.js';
const pi=Math.PI,cos=Math.cos,sin=Math.sin;
const white='fabric:#fff7df';
const count=itineraries.length+benches.length+4*courts.length;
const choices=[0,1,2,4,5,6];
const capacity=Math.ceil(count/choices.length);
function volleyball(b){
 b.ball(0,0,0,.128,.128,.128,white,14);
 for(let j=0;j<3;j++){
  const a=2*pi*j/3;
  const p=t=>[.129*sin(t)*cos(a+.76*sin(t)),.129*cos(t),.129*sin(t)*sin(a+.76*sin(t))];
  for(let i=0;i<12;i++)b.tube(...p(i*pi/12),...p((i+1)*pi/12),.013,.013,j===1?'paint:#115d85':'paint:#ffb726',6)
 }
}
export function visitors16(scene,signal,speech){
 const kit=scene[Symbol.for('boardwalk.shoreKit')]||coastalKit(scene);
 const atlas=coastAtlas(),draws=[],all=[],model=new T.Group();
 const styles=new Map();
 function pool(name,geo,mat,total=count){
  const obj=new InstancedMesh(geo,mat,total);
  obj.name=name;obj.frustumCulled=false;obj.castShadow=false;obj.receiveShadow=true;
  obj.visible=false;scene.add(obj);draws.push(obj);return obj
 }
 const ball=kit.build('',0,0,0,true);volleyball(ball);
 const balls=pool('Day visitors • beach volleyballs',ball.finish(),atlas.material,courts.length);
 const contact=new T.ShaderMaterial({transparent:true,depthWrite:false,
  vertexShader:'varying vec2 xy;void main(){xy=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 xy;void main(){gl_FragColor=vec4(.065,.052,.093,.42*(1.-smoothstep(.009,.25,dot(xy,xy))));}'});
 const shades=pool('Day visitors • shadows',new T.PlaneGeometry(1,1),contact,count+courts.length);
 function actor(opts,team){
  const id=all.length;
  const scale=opts.bench||opts.ball?1:.919+.047*(id%4);
  const g={id,style:choices[id%choices.length],slot17:Math.floor(id/choices.length),teamDye:team,s:scale,root:{position:new T.Vector3(),visible:false},sample:new T.Vector3(),
   model:{height:1.82},motion:{},a:{},b:{},side:0,...opts};
  all.push(g);return g
 }
 itineraries.forEach(route=>actor({route,topic:route.topic}));
 benches.forEach(([x,z,yaw],i)=>{
  const m=actor({bench:true,topic:i<benches.length-courtBenches.length?'sit':'volley'}).motion;
  const offset=i%2?.375:-.375;
  m.x=x+offset*cos(yaw)+.057*sin(yaw);m.z=z-offset*sin(yaw)+.057*cos(yaw);m.yaw=yaw;m.seat=1
 });
 const games=courts.map(([x,z],index)=>{
  const ball={};
  for(let i=0;i<4;i++)actor({x,z,ball,team:i,topic:'playBall'},(i<2?0:1)+2*index);
  return {ball,x,z}
 });
 signal.addEventListener('abort',()=>{
  for(const mesh of draws){mesh.removeFromParent();mesh.geometry.dispose();mesh.dispose()}
  contact.dispose();styles.clear()
 },{once:true});
 function submit(mesh,x,y,z,rx,ry,rz,s,w=s,h=s){
  model.position.set(x,y,z);model.rotation.set(rx,ry,rz,'YXZ');model.scale.set(s,w,h);model.updateMatrix();
  mesh.setMatrixAt(mesh.count++,model.matrix)
 }
 function shade(x,y,z,r){
  submit(shades,x,y+.022,z,-pi/2,0,0,r,r*.8,1)
 }
 const v=new T.Vector3(),visible=(sample,cam,reach)=>{
  sample.applyMatrix4(cam.matrixWorldInverse);
  const d=-sample.z;return d>-.2&&d<reach&&Math.abs(sample.x)<d/cam.projectionMatrix.elements[0]+1.27&&Math.abs(sample.y)<d/cam.projectionMatrix.elements[5]+1.74
 };
 // Never add a visitor to the room, player collision or pickup sets.
 // A walker can step aside only on an open spot on the same deck.
 const present=[];
 function avoid(g,x,y,z,dt,locals,other){
  const h=g.motion.yaw,c=cos(h),s=sin(h);
  let lateral=0;
  function yieldTo(p,r){
   if(!p||Math.abs(p.y-y)>1.41)return;
   const a=x-p.x,b=z-p.z,d=a*a+b*b;
   if(d>3.35)return;
   const side=a*c-b*s;
   const gap=r-Math.abs(side);
   if(gap<=0)return;
   const k=(Math.abs(side)<.17?Math.sign(g.side)||1:Math.sign(side))*gap*Math.min(1,(3.35-d)/2.41);
   if(Math.abs(k)>Math.abs(lateral))lateral=k
  }
  for(const p of locals)yieldTo(p,.85);
  for(const a of other)if(a.placed)yieldTo(a.root.position,.73);
  for(const a of present)yieldTo(a.root.position,.73);
  if(!lateral&&!g.side)return;
  g.side+=(lateral-g.side)*(1-Math.exp(-dt*9));
  if(Math.abs(g.side)<.0005){g.side=0;return}
  const u=x+c*g.side,w=z-s*g.side,ground=valid(u,w);
  if(ground&&Math.abs(ground[0]-y)<.08)g.root.position.set(u,ground[0],w)
 }
 function tick(t,dt,cam,locals,other,quiet,seated){
  const now=roomTime518(),range=cam.userData.telescope518?130:52,me=locals[0];
  for(const mesh of draws)mesh.count=0;
  for(const [i,game] of games.entries()){
   const {ball,x,z}=game;onCourt(rally(now,i,ball),x,z);
   if(visible(v.set(ball.x,ball.y,ball.z),cam,range+5)){
    submit(balls,ball.x,ball.y,ball.z,now*3.3,now*2.5,.6,1);
    shade(ball.x,0,ball.z,.35+ball.y*.038)
   }
  }
  present.length=0;
  for(const g of all){
   const {route,root,motion:m,sample,ball}=g;
   root.visible=false;
   if(route)motionAt(route,t,m,g.a,g.b);
   if(ball){
    onCourt(rallyPlayer(ball,g.team,m),g.x,g.z)
   }
   const x=m.x,z=m.z;
   if(cam.userData.activeBooth&&Math.abs(x)<6.4&&z>65&&z<98)continue;
   if(Math.abs(x-cam.position.x)>range+2||Math.abs(z-cam.position.z)>range+2)continue;
   const deck=surface(x,z);if(!deck)continue;
   root.position.set(x,deck[0],z);
   if(!visible(sample.set(x,deck[0]+.93,z),cam,range))continue;
   if(route)avoid(g,x,deck[0],z,dt,locals,other);
   const p=root.position;
   if(g.bench&&seated&&me&&Math.abs(me.x-p.x)<.76&&Math.abs(me.z-p.z)<1.62)continue;
   if(between(cam,me,p,.49,.49,2.12)||locals.some(q=>q&&Math.abs(q.y-p.y)<1.75&&(q.x-p.x)**2+(q.z-p.z)**2<.38))continue;
   const wardrobe=styles.get(g.style);
   if(!wardrobe)continue;
   root.visible=true;present.push(g);
   const jump=m.jump||0;
   const d=cam.position.distanceTo(p)/Math.max(1,.59*cam.projectionMatrix.elements[5]);
   const mesh=wardrobe.dress(g,t,d);
   const size=g.s*(ball?1:wardrobe.rig.scale);
   submit(mesh,p.x,p.y+jump+wardrobe.rig.floorY,p.z,0,m.yaw,0,size);
   if(!g.bench)shade(p.x,p.y,p.z,.87-jump*.23);
   if(!quiet&&me&&Math.abs(p.y-me.y)<1.86&&(p.x-me.x)**2+(p.z-me.z)**2<60){
    g.model.height=(ball?1.8:wardrobe.height)+jump-(m.crouch||0)-(g.bench?.29:0);
    if(!ball||m.tap>-.21&&m.tap<.5)speech.say(g,g.topic)
   }
  }
  for(const mesh of draws){
   mesh.visible=mesh.count>0;
   if(mesh.visible)mesh.instanceMatrix.needsUpdate=true
  }
 }
 tick.share=(id,avatar)=>{
  if(!choices.includes(id)||signal.aborted)return;
  prepareRig(avatar,id,capacity,pool,atlas,signal,value=>styles.set(id,value))
 };
 return tick
}
