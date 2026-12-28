import {pierY} from './promenade-layout.js';
import {signCanvas} from './sign-resolution.js';
import {bezel,letter} from './label-art.js';
import {wheelStand} from './layout.js?v=0728212e06';
import * as T from './three.js?v=18a1fb25';
import {coastInk} from './coast-finish.js';
import {dressWheel} from './coast-wheels.js';
function wheelFace516(c){
 c.width=c.height=768;
 const g=c.getContext('2d'),tau=2*Math.PI,step=tau/12;
 g.translate(384,384);
 function disk(r,fill,x=0,y=0){g.fillStyle=fill;g.beginPath();g.arc(x,y,r,0,tau);g.fill()}
 function gold(a,b){
  const f=g.createLinearGradient(0,a,0,b);
  ['#fffcce','#ffba42','#fff19e','#b96122','#ffe694'].forEach((k,i)=>f.addColorStop(i/4,k));return f
 }
 disk(382,'#71381e');disk(378,gold(-380,380));disk(367,'#092a44');disk(339,'#ffd570');
 for(let i=0;i<12;i++){
  const n=[100,25,50,25,50,25][i%6];
  g.save();g.rotate(i*step);g.translate(0,0);
  const f=g.createLinearGradient(0,-332,0,-78);
  const [a,b]=n===100?['#fff097','#f79726']:n===50?['#fc7466','#b42542']:i%4===1?['#17bdb0','#056470']:['#1c668d','#0d3558'];
  f.addColorStop(0,a);f.addColorStop(1,b);
  g.beginPath();g.moveTo(0,0);g.arc(0,0,334,-tau/4-step/2,-tau/4+step/2);g.closePath();
  g.fillStyle=f;g.fill();g.strokeStyle='#ffe2a1';g.lineWidth=4;g.stroke();
  g.fillStyle='#ffffff32';g.beginPath();g.moveTo(0,-80);g.lineTo(-37,-193);g.lineTo(37,-193);g.fill();
  g.textAlign='center';g.textBaseline='middle';g.font='900 68px Arial';
  g.fillStyle=n===100?'#8e4922':'#05273f';g.fillText(n,0,-251);
  g.fillStyle=n===100?'#092a44':'#fffcda';g.fillText(n,0,-256);
  for(let j=0;j<3;j++){if(j!==1&&n!==100)continue;disk(7,n===100?'#78461c':'#ffe092',26*(j-1),-202)}
  g.rotate(step/2);
  disk(15,'#68321a',0,-347);disk(13,'#ffbd48',0,-351);disk(8,'#fff9ca',0,-355);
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
 const root=new T.Group();root.name=options.title||'Free Prize Wheel';scene.add(root);
 root.position.set(stand.x,pierY,stand.z);root.rotation.y=stand.yaw;
 const face=new T.Mesh(new T.PlaneGeometry(2.644,2.644),coastInk(options.canvas||wheelFace516(document.createElement('canvas')),{alphaTest:.4,emissiveIntensity:.29,bumpScale:.002}));
 face.position.set(0,1.78,.084);root.add(face);
 // The server stops on wedge centres. Set the physical pegs at the
 // drawn borders so contact matches the existing half-step sound cues.
 const pegs=options.pegs||Array.from({length:12},(_,k)=>(k+.5)*Math.PI/6);
 dressWheel(root,face,pegs,!!options.canvas,options.signal);
 // A visitor can animate the public spindle but has no player, slot,
 // queue, telemetry, reward or sound trigger. Any real turn wins at once.
 const key=options.canvas?'itemWheelDemo20':'prizeWheelDemo20';
 const turn=face.userData.turn;
 let parked=null;
 face.userData.turn=(...rest)=>{parked=null;turn(...rest)};
 scene.userData[key]=phase=>{
  if(face.userData.spinning){parked=null;return}
  if(phase===0)parked=-face.rotation.z;
  if(parked===null)return;
  if(phase>=1||phase<0){turn(parked);parked=null;return}
  turn(parked+4*Math.PI*(1-(1-phase)**3))
 };
 options.signal?.addEventListener('abort',()=>{delete scene.userData[key]},{once:true});
 const c=signCanvas(1024,256);
 const g=c.getContext('2d'),ink=g.createLinearGradient(0,0,0,256);
 ink.addColorStop(0,'#0b2c49');ink.addColorStop(.44,'#135579');ink.addColorStop(1,'#072640');
 g.fillStyle=ink;g.fillRect(0,0,1024,256);g.textAlign='center';
 g.font='900 111px Georgia';g.fillStyle='#ffdf8c';letter(g,'PRIZE WHEEL',512,82,926,89,g.fillStyle,4);
 g.font='bold 68px Arial';g.fillStyle='#affff4';letter(g,'FREE EVERY 3 HOURS',512,183,924,63,g.fillStyle);
 bezel(g,1024,256,7,8,'albedo',false);
 const top=new T.Mesh(new T.PlaneGeometry(3.04,.762),coastInk(c,{emissiveIntensity:.34,bumpScale:.001}));top.position.set(0,3.65,.152);root.add(top);
 if(options.canvas)face.userData.marquee517=top;
 return face
}
