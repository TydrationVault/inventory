import {pierY} from './promenade-layout.js';
import {signCanvas} from './sign-resolution.js';
import {letter} from './label-art.js';
import {wheelStand} from './layout.js?v=0728212e06';
import * as T from './three.js?v=18a1fb25';
import {coastInk} from './coast-finish.js';
import {tickets,fireworks6810} from './jackpot6810.js';
import {dressWheel} from './coast-wheels.js';
// Follow the turn state of the cabinet without re-uploading a texture
// each frame. A single annulus draws two running bands and 48 lamps.
function halo688(root,face,item,signal){
 const quiet=matchMedia('(prefers-reduced-motion:reduce)');
 const ring=new T.BufferGeometry(),pos=[],uv=[],index=[];
 for(let i=0;i<=96;i++){
  const a=i*Math.PI/48;
  for(const r of [1.32,1.56]){
   pos.push(r*Math.sin(a),r*Math.cos(a),0);
   uv.push(i/96,(r-1.32)/.24)
  }
  if(i<96){const k=2*i;index.push(k,k+2,k+1,k+1,k+2,k+3)}
 }
 ring.setAttribute('position',new T.BufferAttribute(new Float32Array(pos),3));
 ring.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2));ring.setIndex(index);
 const view=new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false,
  uniforms:{time:{value:0},cold:{value:item?1:0},on:{value:0}},
  vertexShader:'varying vec2 p; void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 p;
  uniform float time,cold,on;
  void main(){
   float theta=p.x*6.2831853;
   float run=pow(.5+.5*cos(4.*theta-time),4.);
   vec3 light=mix(vec3(.12,.8,1.),vec3(.65,.16,1.),cold);
   vec3 flash=mix(vec3(1.,.67,.17),vec3(.15,.97,1.),cold);
   float arcs=smoothstep(.02,.13,abs(sin(theta*6.)));
   float lamp=length(vec2((fract(48.*p.x+.5)-.5)*.81,p.y-.53));
   float track=abs(p.y-.23);
   float center=1.-smoothstep(.048,.084,track);
   float bulb=1.-smoothstep(.065,.105,lamp);
   float rim=1.-smoothstep(.02,.05,abs(p.y-.76));
   vec3 rgb=mix(light,flash,.15+.85*run);
   rgb=mix(rgb,vec3(1.),.66*center+bulb*(.22+.74*run));
   float glow=.24*exp(-5.*track)+(.34+.25*on)*exp(-6.*lamp);
   gl_FragColor=vec4(rgb,min(1.,glow+center+bulb+rim*arcs));
  }`
 });
 const ringMesh=new T.Mesh(ring,view);
 ringMesh.name='Coronal light rail';ringMesh.position.set(0,1.78,.089);
 ringMesh.onBeforeRender=()=>{
  const spin=!!face.userData.spinning;
  view.uniforms.time.value=quiet.matches?0:performance.now()*.0016-face.rotation.z*2;
  view.uniforms.on.value=spin?1:0
 };
 root.add(ringMesh);
 signal?.addEventListener('abort',()=>{ring.dispose();view.dispose()},{once:true})
}
export function board688(canvas,item=false,landed=false){
 const g=canvas.getContext('2d'),accent=landed?'#ffff94':item?'#65edff':'#ffce58';
 const f=g.createLinearGradient(0,0,1024,256);
 f.addColorStop(0,'#041227');f.addColorStop(.47,item?'#391a66':'#093561');f.addColorStop(1,'#041227');
 g.fillStyle=f;g.fillRect(0,0,1024,256);
 for(const sign of [-1,1]){
  g.save();g.translate(512,128);g.scale(sign,1);
  g.lineJoin='round';g.beginPath();g.moveTo(0,-114);g.lineTo(446,-114);g.lineTo(497,-64);g.lineTo(497,65);g.lineTo(446,114);g.lineTo(0,114);
  g.strokeStyle=accent;g.shadowColor=item?'#00c4ff':'#ffa535';g.shadowBlur=12;g.lineWidth=7;g.stroke();
  g.shadowBlur=0;g.fillStyle=accent;
  for(let j=-1;j<=1;j++){g.beginPath();g.arc(464,j*29,7,0,Math.PI*2);g.fill()}
  g.restore()
 }
 return g
}
export function wheelFace516(c){
 c.width=c.height=768;
 const g=c.getContext('2d'),tau=2*Math.PI,{step,gap,middle}=tickets;
 g.translate(384,384);
 function disk(r,fill,x=0,y=0){g.fillStyle=fill;g.beginPath();g.arc(x,y,r,0,tau);g.fill()}
 function gold(a,b){
  const f=g.createLinearGradient(0,a,0,b);
  ['#fffcce','#ffba42','#fff19e','#b96122','#ffe694'].forEach((k,i)=>f.addColorStop(i/4,k));return f
 }
 disk(382,'#71381e');disk(378,gold(-380,380));disk(367,'#092a44');disk(339,'#ffd570');
 for(let i=0;i<=12;i++){
  const n=[110,25,50,35,75,20,250,40,55,30,60,45,100][i];
  g.save();g.rotate(middle(i));
  if(i===12){
   g.fillStyle=gold(-328,-112);
   g.beginPath();g.moveTo(0,0);g.arc(0,0,335,-tau/4-gap/2,-tau/4+gap/2);g.closePath();g.fill();
   g.fillStyle='#502502';g.textAlign='center';g.textBaseline='middle';g.font='900 24px Arial';
   g.fillText('★ GOLD ★',0,-294,119);g.font='900 51px Arial';g.fillText('100',0,-250,96);
   g.font='900 21px Arial';g.fillText('+ TITLE',0,-207,80);g.fillText('0.5%',0,-177,60);
   g.rotate(-gap/2);disk(13,'#ffbd48',0,-351);disk(8,'#fff9ca',0,-355);
   for(let j=0;j<3;j++){g.rotate(step/4);disk(6,'#fff6ac',0,-354)}
   g.restore();continue
  }
  const f=g.createLinearGradient(0,-332,0,-78);
  const [a,b]=n>=100?['#c585ff','#553189']:n===50?['#ff547c','#940842']:i%4===1?['#08baf9','#053285']:['#0cbdb8','#043f64'];
  f.addColorStop(0,a);f.addColorStop(1,b);
  g.beginPath();g.moveTo(0,0);g.arc(0,0,334,-tau/4-step/2,-tau/4+step/2);g.closePath();
  g.fillStyle=f;g.fill();g.strokeStyle='#ffe2a1';g.lineWidth=4;g.stroke();
  g.fillStyle='#ffffff32';g.beginPath();g.moveTo(0,-80);g.lineTo(-37,-193);g.lineTo(37,-193);g.fill();
  g.textAlign='center';g.textBaseline='middle';g.font='900 72px Arial';
  g.fillStyle='#05273f';g.fillText(n,0,-251,96);
  g.fillStyle='#fffcda';g.fillText(n,0,-256,96);
  for(let j=0;j<3;j++){if(j!==1&&n<100)continue;disk(7,n>=100?'#78461c':'#ffe092',26*(j-1),-202)}
  g.rotate(-step/2);
  {disk(15,'#68321a',0,-347);disk(13,'#ffbd48',0,-351);disk(8,'#fff9ca',0,-355)}
  for(let j=0;j<3;j++){g.rotate(step/4);disk(6,'#fff6ac',0,-354)}
  g.restore()
 }
 disk(105,'#6a3824');disk(100,gold(-100,100));disk(86,'#0b2943');disk(76,'#116179');disk(71,'#0c3951');
 g.beginPath();
 for(let i=0;i<16;i++){const r=i%2?22:i%4?44:64;g.lineTo(r*Math.sin(i*tau/16),-r*Math.cos(i*tau/16))}
 g.fillStyle=gold(-64,64);g.fill();disk(16,'#9e4623');disk(13,'#fff99c');
 return c
}

export function mountWheel516(scene,options={}){
 const stand=options.stand||wheelStand;
 const root=new T.Group();root.name=options.title||'Free Ticket Wheel';scene.add(root);
 root.position.set(stand.x,pierY,stand.z);root.rotation.y=stand.yaw;
 const face=new T.Mesh(new T.PlaneGeometry(2.644,2.644),coastInk(options.canvas||wheelFace516(document.createElement('canvas')),{alphaTest:.4,emissiveIntensity:.52,bumpScale:.002}));
 face.position.set(0,1.78,.084);root.add(face);
 // The server stops on wedge centres. Set the physical pegs at the
 // drawn borders so contact matches the existing half-step sound cues.
 const pegs=options.pegs||tickets.edges;
 dressWheel(root,face,pegs,!!options.canvas,options.signal);
 face.userData.finale=fireworks6810(root,options.signal);
 // A visitor can animate the public spindle but has no player, slot,
 // queue, telemetry, reward or sound trigger. Any real turn wins at once.
 const key=options.canvas?'itemWheelDemo20':'prizeWheelDemo20';
 const turn=face.userData.turn;
 let parked=null;
 face.userData.turn=(...rest)=>{parked=null;turn(...rest)};
 scene.userData[key]=phase=>{
  if(options.canvas||face.userData.spinning){parked=null;return}
  if(phase===0)parked=-face.rotation.z;
  if(parked===null)return;
  if(phase>=1||phase<0){turn(parked);parked=null;return}
  turn(parked+4*Math.PI*(1-(1-phase)**3))
 };
 options.signal?.addEventListener('abort',()=>{delete scene.userData[key]},{once:true});
 const c=signCanvas(1024,256);
 halo688(root,face,!!options.canvas,options.signal);
 const top=new T.Mesh(new T.PlaneGeometry(3.04,.762),coastInk(c,{emissiveIntensity:.61,bumpScale:.001}));
 top.position.set(0,3.65,.152);root.add(top);
 if(options.canvas)face.userData.marquee517=top;
 else{
  const show=(name,slot,won=false)=>{
   const g=board688(c,false,won);
   g.font='900 111px Arial';
   letter(g,name||'TICKET WHEEL',512,80,835,84,'#fff3b1',4);
   g.font='900 66px Arial';
   letter(g,won?(slot===12?'★ GOLDEN SPINNER ★':'+'+[110,25,50,35,75,20,250,40,55,30,60,45][slot]+' TICKETS / STAMPS'):name?'SPINNING…':'FREE EVERY 3 HOURS  ·  GOLDEN TITLE',512,177,827,63,won?'#fffaba':'#93f7ff');
   top.material.map.needsUpdate=true
  };
  show();face.userData.announce688=show
 }
 return face
}
