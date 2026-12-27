import * as T from './three.js?v=18a1fb25';
import {InstancedMesh} from './coast-instances.js';
import {coastAtlas} from './coast-atlas.js';
import {coastalKit} from './coast-kit.js';
import {itineraries,benches,courts,motionAt,rally,rallyPlayer} from './crowd16.js';
import {surface,valid} from './land.js?v=2612271115';
import {between} from './traffic5165.js?v=2612271115';
import {roomTime518} from './waves518.js';
const pi=Math.PI,cos=Math.cos,sin=Math.sin;
const white='fabric:#fff7df',skin='skin:#ff0000',jersey='fabric:#00ff00',navy='fabric:#0000ff',hair='fabric:#ff00ff';
const ink='rubber:#27202a',sole='rubber:#fffce9';
const skins=['#8f5236','#cc8561','#edaa78','#945d46','#e7a373','#cb8868'];
const tops=['#159697','#ef6457','#624daa','#ffb834','#00a7cf','#ff8561','#d94d76','#347aca','#965d89','#f7ecd2'];
const shorts=['#173751','#9a344a','#1d645f','#275380','#473462'];
const tints=['#351d1b','#da8752','#572a1f','#282332','#613324','#b86735'];
const color=n=>new T.Color(n);
const dyes=(id,team)=>[color(skins[id%skins.length]),color(tops[team??id%tops.length]),color(shorts[(team??id*3)%5]),color(tints[(id*5)%6])];
const count=itineraries.length+benches.length+4*courts.length;
const row=64,markers=new Map([[0xff0000,0],[0x00ff00,1],[0x0000ff,2],[0xff00ff,3]]);

// Keep every visible body part, its fabric, cap, face and shoes in one
// indexed instanced draw. The four dye texels and fourteen local transforms
// per pose take 52 KiB even when everyone is visible at once.
function outfit(build){
 const pos=[],norm=[],uv=[],rgb=[],indices=[],rig=[];
 function piece(bone,paint){
  const b=build('',0,0,0,true);paint(b);
  const g=b.finish(),a=g.attributes,first=pos.length/3;
  pos.push(...a.position.array);norm.push(...a.normal.array);uv.push(...a.uv.array);
  for(const i of g.index.array)indices.push(first+i);
  for(let i=0;i<a.color.count;i++){
   const r=a.color.getX(i),s=a.color.getY(i),t=a.color.getZ(i);
   const dye=markers.get((r*255<<16)+(s*255<<8)+(t*255));
   rig.push(3*bone,dye??4);
   if(dye===undefined)rgb.push(r,s,t);else rgb.push(1,1,1)
  }
  g.dispose()
 }
 piece(0,b=>{
  b.ball(0,.023,0,.202,.126,.143,navy);
  b.tube(0,.035,0,0,.394,0,.189,.21,jersey,12);
  b.ball(0,.38,0,.232,.143,.157,jersey,12);
  b.tube(0,.067,0,0,.091,0,.193,.194,white,12);
  b.tube(0,.468,0,0,.576,0,.092,.091,skin);
  b.torus(0,.497,0,.092,.014,white,pi/2,0,0,10);
  b.ball(.087,.335,.177,.046,.046,.016,white,8);
  b.ball(.087,.335,.183,.033,.033,.016,navy,8);
  b.tube(.087,.319,.2,.087,.358,.2,.005,.005,white,5)
 });
 piece(1,b=>{
  b.ball(0,.146,0,.153,.188,.156,skin,14);
  b.ball(0,.202,-.046,.169,.164,.154,hair,12);
  b.ball(0,.106,.155,.024,.022,.028,skin,7);
  for(const s of [-1,1]){
   b.ball(s*.149,.122,-.007,.033,.043,.031,skin,7);
   b.ball(s*.061,.146,.143,.022,.028,.011,ink,8);
   b.ball(s*.054,.155,.153,.007,.007,.005,sole,5);
   b.tube(s*.032,.185,.151,s*.087,.187,.129,.008,.006,hair,6);
   b.tube(0,.059,.141,s*.039,.069,.14,.005,.005,ink,5)
  }
 });
 piece(2,b=>{
  b.ball(0,.249,-.01,.177,.128,.187,navy,12);
  b.ball(0,.262,.156,.166,.018,.116,jersey,12);
  b.ball(0,.376,-.012,.023,.013,.023,white,6);
  b.tube(0,.285,.169,0,.33,.141,.016,.014,white,6)
 });
 piece(3,b=>{
  b.ball(0,.187,-.195,.091,.081,.093,hair);
  b.ball(0,.088,-.237,.079,.136,.068,hair);
  b.torus(0,.167,-.216,.08,.013,jersey,pi*.4,0,0,8)
 });
 for(const n of [4,9]){
  piece(n,b=>{
   b.ball(0,0,0,.091,.088,.094,jersey,8);
   b.tube(0,0,0,0,-.176,0,.091,.082,jersey);
   b.tube(0,-.15,0,0,-.17,0,.086,.085,white);
   b.tube(0,-.168,0,0,-.306,0,.069,.059,skin);
   b.ball(0,-.305,0,.06,.059,.06,skin,7)
  });
  piece(n+1,b=>{
   b.tube(0,0,0,0,-.264,0,.061,.044,skin);
   b.tube(0,-.2,0,0,-.246,0,.051,.049,white);
   b.ball(0,-.306,0,.055,.081,.049,skin,8);
   b.ball(0,-.297,.043,.041,.045,.026,skin,6)
  });
  piece(n+2,b=>{
   b.ball(0,-.022,0,.106,.111,.122,navy,8);
   b.tube(0,0,0,0,-.235,0,.115,.097,navy);
   b.tube(0,-.206,0,0,-.227,0,.102,.103,jersey);
   b.tube(0,-.212,0,0,-.406,0,.087,.073,skin);
   b.ball(0,-.399,0,.074,.08,.078,skin,8)
  });
  piece(n+3,b=>{
   b.tube(0,.01,0,0,-.127,0,.075,.084,skin);
   b.tube(0,-.127,0,0,-.399,0,.084,.049,skin);
   b.tube(0,-.262,0,0,-.388,0,.071,.057,white);
   b.tube(0,-.284,0,0,-.311,0,.07,.067,navy)
  });
  piece(n+4,b=>{
   b.ball(0,-.004,.042,.088,.078,.14,jersey,9);
   b.ball(0,-.043,.045,.094,.045,.151,sole,10);
   b.ball(0,.013,.106,.075,.029,.038,white,6)
  })
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.BufferAttribute(new Float32Array(pos),3));
 g.setAttribute('normal',new T.BufferAttribute(new Int8Array(norm),3,true));
 g.setAttribute('uv',new T.BufferAttribute(new Uint16Array(uv),2,true));
 g.setAttribute('color',new T.BufferAttribute(new Float32Array(rgb),3));
 g.setAttribute('guestRig',new T.BufferAttribute(new Uint8Array(rig),2));
 g.setIndex(indices);return g
}

function teamFabric(atlas,pose){
 const m=atlas.material.clone();m.name='Pier visitors • cotton and skin';
 m.side=T.FrontSide;m.bumpScale=.0014;
 m.customProgramCacheKey=()=> 'seaside-visitors-16';
 m.onBeforeCompile=p=>{
  p.uniforms.guestPose={value:pose};
  p.vertexShader='uniform highp sampler2D guestPose;\nattribute vec2 guestRig;\n'+p.vertexShader
   .replace('#include <color_vertex>',`
    #include <color_vertex>
    ivec2 joint=ivec2(int(guestRig.x),gl_InstanceID);
    mat3 basis=mat3(texelFetch(guestPose,joint,0).xyz,texelFetch(guestPose,joint+ivec2(1,0),0).xyz,texelFetch(guestPose,joint+ivec2(2,0),0).xyz);
    vec3 center=vec3(texelFetch(guestPose,joint,0).w,texelFetch(guestPose,joint+ivec2(1,0),0).w,texelFetch(guestPose,joint+ivec2(2,0),0).w);
    vColor.rgb*=texelFetch(guestPose,ivec2(48+int(guestRig.y),gl_InstanceID),0).rgb;
   `)
   .replace('#include <beginnormal_vertex>','vec3 objectNormal=normalize(basis*normal);')
   .replace('#include <begin_vertex>','vec3 transformed=center+basis*position;')
 };
 return m
}
function volleyball(b){
 b.ball(0,0,0,.128,.128,.128,white,14);
 for(let j=0;j<3;j++){
  const a=2*pi*j/3;
  const p=t=>[.129*sin(t)*cos(a+.76*sin(t)),.129*cos(t),.129*sin(t)*sin(a+.76*sin(t))];
  for(let i=0;i<12;i++)b.tube(...p(i*pi/12),...p((i+1)*pi/12),.013,.013,j===1?'paint:#115d85':'paint:#ffb726',6)
 }
}
// Local joints use the Y axis for length and X as the flexion axis.
export function poseGuest(data,slot,g,t){
 const start=slot*4*row;
 function bend(n,x,y,z,r=0,roll=0,s=1){
  const i=start+12*n,c=cos(r),a=sin(r),b=sin(roll),d=cos(roll);
  data[i]=d*s;data[i+1]=b*c*s;data[i+2]=b*a*s;data[i+3]=x;
  data[i+4]=-b*s;data[i+5]=c*d*s;data[i+6]=a*d*s;data[i+7]=y;
  data[i+8]=0;data[i+9]=-a*s;data[i+10]=c*s;data[i+11]=z
 }
 const {jump=0,crouch=0,phase=0,walk=0,seat=0,browse,spike,ready=0}=g.motion;
 const stride=sin(phase)*walk,head=g.style,stretch=spike?ready:0;
 const hips=.876-crouch+.026*stride**2+.006*sin(3*t+slot)-.295*seat;
 const lean=.087*walk+.09*seat+.22*crouch;
 bend(0,0,hips,0,lean,.03*stride);
 const neck=hips+.562;
 bend(1,0,neck,lean*.49,-.037+.034*sin(t*2.7+g.id)-.15*stretch,.061*sin(t*1.81+g.id));
 bend(2,0,neck,lean*.49,0,0,head%3===0?.001:1);
 bend(3,0,neck,lean*.49,.08*stride,.13*sin(t*3),head%2===0?.001:1);
 for(const side of [-1,1]){
  const n=side===1?4:9;
  const swing=side*stride;
  const reach=browse?.68+.14*sin(3*t):0;
  const baseAngle=.08+.44*swing+.19*seat+.046*sin(t*2.8+g.id);
  const attack=side>0?-2.86+.57*Math.max(-.9,Math.min(.92,-(g.motion.tap||0)*3.98)):-1.12;
  const touch=spike?attack:-1.35;
  const upper=baseAngle+ready*(touch-baseAngle)-(side<0?reach:0);
  const lower=upper-.23-.19*walk-.81*seat-.48*reach+.23*ready;
  const roll=side*((.19+.06*cos(t+g.id))*(1-ready)+(spike?0:-.28)*ready);
  const x=side*.214,y=hips+.406,z=lean*.406;
  bend(n,x,y,z,upper,roll);
  bend(n+1,x+.305*sin(roll),y-.305*cos(roll)*cos(upper),z-.305*cos(roll)*sin(upper),lower,roll);
  // Two-link leg with a planted ankle during weight transfer.
  const foot=.203*swing+.403*seat-.126*jump;
  const footY=.088+.136*Math.max(0,side*cos(phase))*walk;
  const axis=Math.atan2(foot,hips-footY);
  const half=Math.acos(Math.min(1,Math.hypot(foot,hips-footY)/.8));
  const thigh=-axis-half;
  bend(n+2,side*.104,hips,0,thigh);
  bend(n+3,side*.104,hips-.4*cos(thigh),-.4*sin(thigh),-axis+half);
  bend(n+4,side*.104,footY,foot,.152*jump)
 }
 for(let i=0;i<g.dyes.length;i++)g.dyes[i].toArray(data,start+192+4*i);
 data.fill(1,start+208,start+212)
}

export function visitors16(scene,signal,speech){
 const kit=scene[Symbol.for('boardwalk.shoreKit')]||coastalKit(scene);
 const atlas=coastAtlas(),draws=[],all=[],model=new T.Group();
 const data=new Float32Array(4*row*count);
 const pose=new T.DataTexture(data,row,count,1023,1015); // RGBA, FloatType, nearest
 pose.name='Doubles and day visitors • joint rows';
 function pool(name,geo,mat,total=count){
  const obj=new InstancedMesh(geo,mat,total);
  obj.name=name;obj.frustumCulled=false;obj.castShadow=false;obj.receiveShadow=true;
  obj.visible=false;scene.add(obj);draws.push(obj);return obj
 }
 const fabric=teamFabric(atlas,pose),batch=pool('Day visitors • outfits',outfit(kit.build),fabric);
 const ball=kit.build('',0,0,0,true);volleyball(ball);
 const balls=pool('Day visitors • beach volleyballs',ball.finish(),atlas.material,courts.length);
 const contact=new T.ShaderMaterial({transparent:true,depthWrite:false,
  vertexShader:'varying vec2 xy;void main(){xy=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 xy;void main(){gl_FragColor=vec4(.065,.052,.093,.42*(1.-smoothstep(.009,.25,dot(xy,xy))));}'});
 const shades=pool('Day visitors • shadows',new T.PlaneGeometry(1,1),contact,count+courts.length);
 function actor(opts,team){
  const id=all.length;
  const scale=opts.bench||opts.ball?1:.919+.047*(id%4);
  const g={id,style:id%6,dyes:dyes(id,team),s:scale,root:{position:new T.Vector3(),visible:false},sample:new T.Vector3(),
   model:{height:1.82},motion:{},a:{},b:{},side:0,...opts};
  all.push(g);return g
 }
 itineraries.forEach(route=>actor({route,topic:route.topic}));
 benches.forEach(([x,z,yaw],i)=>{
  const m=actor({bench:true,topic:i<benches.length-4?'sit':'volley'}).motion;
  m.x=x+(i%2?.375:-.375);m.z=z+.057*cos(yaw);m.yaw=yaw;m.seat=1
 });
 const games=courts.map(([x,z],index)=>{
  const ball={};
  for(let i=0;i<4;i++)actor({x,z,ball,team:i,topic:'playBall'},(i<2?0:1)+2*index);
  return {ball,x,z}
 });
 signal.addEventListener('abort',()=>{
  for(const mesh of draws){mesh.removeFromParent();mesh.geometry.dispose();mesh.dispose()}
  pose.dispose();fabric.dispose();contact.dispose()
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
 return (t,dt,cam,locals,other,quiet,seated)=>{
  const now=roomTime518(),range=cam.userData.telescope518?130:52,me=locals[0];
  for(const mesh of draws)mesh.count=0;
  for(const [i,game] of games.entries()){
   const {ball,x,z}=game;rally(now,i,ball);
   if(visible(v.set(x+ball.x,ball.y,z+ball.z),cam,range+5)){
    submit(balls,x+ball.x,ball.y,z+ball.z,now*3.3,now*2.5,.6,1);
    shade(x+ball.x,0,z+ball.z,.35+ball.y*.038)
   }
  }
  present.length=0;
  for(const g of all){
   const {route,root,motion:m,sample,ball}=g;
   root.visible=false;
   if(route)motionAt(route,t,m,g.a,g.b);
   if(ball){
    rallyPlayer(ball,g.team,m);m.x+=g.x;m.z+=g.z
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
   root.visible=true;present.push(g);
   const jump=m.jump||0;
   poseGuest(data,batch.count,g,t);
   submit(batch,p.x,p.y+jump,p.z,0,m.yaw,0,g.s);
   if(!g.bench)shade(p.x,p.y,p.z,.87-jump*.23);
   if(!quiet&&me&&Math.abs(p.y-me.y)<1.86&&(p.x-me.x)**2+(p.z-me.z)**2<60){
    g.model.height=1.82+jump-(m.crouch||0)-(g.bench?.29:0);
    if(!ball||m.tap>-.21&&m.tap<.5)speech.say(g,g.topic)
   }
  }
  if(batch.count)pose.needsUpdate=true;
  for(const mesh of draws){
   mesh.visible=mesh.count>0;
   if(mesh.visible)mesh.instanceMatrix.needsUpdate=true
  }
 }
}
