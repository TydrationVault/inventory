import {wheelStand} from './layout.js?v=0728212e06';
import * as T from './three.js?v=18a1fb25';
import {batch,signInk} from './tackle.js?v=2612271115';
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
 root.position.set(stand.x,2,stand.z);root.rotation.y=stand.yaw;
 const b=batch(),rim=0xffbb40,oak=0x823529,ink=0x082d46;
 // A riveted navy and brass wheel cabinet with a hand-built plinth.
 const blue=0x12415a,gilt=0xdca446,walnut=0x75412c;
 b.box(0,.07,-.72,3.66,.14,1.70,walnut);
 b.box(0,.165,-.72,3.55,.056,1.61,gilt);
 b.box(0,.31,-.63,3.40,.27,1.36,ink);
 for(let j=-9;j<=9;j++)b.box(j*.172,.31,.058,.148,.21,.026,blue);
 b.box(0,.45,-.62,3.5,.044,1.43,gilt);
 b.box(0,1.88,-.86,3.37,2.94,.28,ink);
 for(let i=-9;i<=9;i++)b.box(i*.17,1.88,-.702,.16,2.85,.033,blue);
 for(const x of [-1.604,1.604]){
  b.box(x,2.08,-.43,.183,3.53,.94,oak);
  b.box(x,2.09,.045,.121,3.16,.045,gilt);
  b.box(x,2.08,.074,.08,3.06,.017,ink);
  for(let k=0;k<12;k++)b.tube(x,.7+k*.245,.08,x,.7+k*.245,.125,.034,.041,0xffe9a0,10);
  for(const y of [.52,3.3,3.94])b.box(x,y,-.4,.269,.088,1.12,gilt)
 }
 b.box(0,4.13,-.45,3.68,.12,1.6,ink);
 b.box(0,4.06,-.45,3.65,.047,1.56,gilt);
 for(let n=0;n<16;n++){
  let x=(n-7.5)*.218;
  b.box(x,4.213,-.48,.215,.057,1.57,n%2?(options.canvas?0x175b76:0x9e3029):0xffe8be)
 }
 for(const x of [-.74,.74]){
  b.box(x,1.72,-.18,.15,3.44,.16,oak);
  for(const y of [.21,.42,2.98,3.42])b.box(x,y,-.18,.195,.094,.21,rim)
 }
 b.tube(0,1.78,-.26,0,1.78,.05,1.31,1.31,ink,64);
 b.tube(0,1.78,-.2,0,1.78,-.13,1.33,1.33,rim,64);
 b.box(0,3.65,-.04,3.08,.81,.28,oak);b.box(0,3.65,.1,3.12,.84,.09,rim);
 b.tri([-.16,3.28,.24],[.16,3.28,.24],[0,2.83,.24],rim);
 b.tri([-.109,3.24,.25],[.109,3.24,.25],[0,2.914,.25],0xe23932);
 b.mesh(root);
 const face=new T.Mesh(new T.PlaneGeometry(2.644,2.644),signInk(options.canvas||wheelFace516(document.createElement('canvas')),{alphaTest:.4}));
 face.position.set(0,1.78,.084);root.add(face);
 const hardware=batch();
 hardware.tube(0,0,.01,0,0,.108,.202,.165,gilt,32);
 hardware.tube(0,0,.108,0,0,.14,.157,.145,blue,32);
 hardware.tube(0,0,.14,0,0,.184,.069,.05,0xffdf90,18);
 const pegs=options.pegs||Array.from({length:12},(_,k)=>k*Math.PI/6);
 for(const a of pegs){
  const x=1.218*Math.sin(a),y=1.218*Math.cos(a);
  hardware.tube(x,y,.005,x,y,.13,.022,.029,gilt,10);
  hardware.tube(x,y,.13,x,y,.148,.03,.028,0xffe59d,10)
 }
 hardware.mesh(face);
 const c=document.createElement('canvas');c.width=1024;c.height=256;
 const g=c.getContext('2d');g.fillStyle='#0b3450';g.fillRect(0,0,1024,256);g.textAlign='center';
 g.font='900 111px Georgia';g.fillStyle='#ffdf8c';g.fillText('PRIZE WHEEL',512,125);
 g.font='bold 68px Arial';g.fillStyle='#affff4';g.fillText('FREE EVERY 3 HOURS',512,218);
 const top=new T.Mesh(new T.PlaneGeometry(3.04,.762),signInk(c));top.position.set(0,3.65,.152);root.add(top);
 if(options.canvas)face.userData.marquee517=top;
 return face
}
