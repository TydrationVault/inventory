// The existing beach bar mesh is centered on (27.5, 27.5). Local +Z is the ramp.
// Each static batch draws once. Coco uses separate head, bill and wing pivots.
import * as T from './three.js?v=18a1fb25';
import {batch,signInk} from './tackle.js?v=2612271115';

const deep=0x092b43,ink=0x112033,teal=0x007f75,leaf=0x13b984,lime=0x98d83b,cream=0xfff3cb,
      amber=0xffba36,coral=0xf35142,red=0xaf3931,plum=0xa6205a,pink=0xff6681,white=0xfffffe,pi=Math.PI;
const colors={lime:[0x1c9d62,0xcafa53,coral],mango:[0xf05620,0xffc735,teal],sunset:[plum,0xff6663,amber]};

function oval(b,x,y,z,w,h,d,color,n=9,rings=5){
 const p=(i,j)=>{
  const a=i*pi/rings,r=Math.sin(a),t=2*pi*j/n;
  return [x+w*r*Math.sin(t),y+h*Math.cos(a),z+d*r*Math.cos(t)]
 };
 for(let i=0;i<rings;i++)for(let j=0;j<n;j++){
  const a=p(i,j),c=p(i+1,j),d=p(i+1,j+1),e=p(i,j+1);
  if(!i)b.tri(a,c,d,color);else if(i===rings-1)b.tri(a,c,e,color);else b.panel(a,c,d,e,color)
 }
}
function flower(b,x,y,z,size){
 for(let i=0;i<5;i++){
  const a=2*pi*i/5;
  oval(b,x+size*.58*Math.sin(a),y+size*.58*Math.cos(a),z,size*.46,size*.46,.024,coral,6,3)
 }
 oval(b,x,y,z+.023,size*.35,size*.35,.025,amber,7,4)
}
function cup(b,key,x=0,y=0,z=0,s=1){
 const [a,c,d]=colors[key];
 const tube=(u,v,r,R,t)=>b.tube(x,y+u*s,z,x,y+v*s,z,r*s,R*s,t,12);
 tube(-.136,-.121,.071,.069,white);
 tube(-.122,.041,.066,.092,a);
 tube(.041,.132,.092,.108,c);
 tube(-.062,-.039,.077,.079,cream);
 tube(.131,.149,.114,.114,white);
 tube(.147,.156,.106,.105,c);
 b.tube(x,y+.142*s,z,x+.091*s,y+.36*s,z,.009*s,.01*s,d);
 b.tube(x+.091*s,y+.36*s,z,x+.157*s,y+.397*s,z,.01*s,.01*s,d);
 b.tube(x-.07*s,y+.118*s,z,x-.123*s,y+.271*s,z,.005*s,.005*s,cream);
 for(let i=0;i<8;i++){
  const p=j=>[x+(-.123+.11*Math.sin(j*pi/4))*s,y+.263*s,z+.11*s*Math.cos(j*pi/4)];
  b.tri([x-.123*s,y+.325*s,z],p(i),p(i+1),i%2?cream:d)
 }
 oval(b,x-.123*s,y+.328*s,z,.013*s,.013*s,.013*s,d,6,3);
 b.tube(x+.086*s,y+.146*s,z+.073*s,x+.086*s,y+.146*s,z+.09*s,.054*s,.054*s,leaf,10);
 b.tube(x+.086*s,y+.146*s,z+.09*s,x+.086*s,y+.146*s,z+.096*s,.044*s,.044*s,0xdfff86,10)
}
// Three real menu faces. The ocean side has a wide frieze over the
// opening. Suspended chalkboards face the two approaches along the sand.
function barSigns(root){
 const menu=[['Lime Fizz',10,'#ceff84'],['Mango Splash',20,'#ffcf61'],['Sunset Swirl',30,'#ff9085']];
 function paint(front){
  const c=document.createElement('canvas');c.width=front?1664:1152;c.height=front?448:608;
  const g=c.getContext('2d'),w=c.width,h=c.height,mid=w/2;
  const bg=g.createLinearGradient(0,0,w,h);
  bg.addColorStop(0,'#11312e');bg.addColorStop(.51,'#064847');bg.addColorStop(1,'#0b2432');
  g.fillStyle=bg;g.fillRect(0,0,w,h);
  for(let y=4;y<h;y+=12){
   g.fillStyle='rgba(210,255,208,'+(.019+.018*Math.sin(y*17))+')';
   g.fillRect(0,y,w,2)
  }
  g.fillStyle='#062936';g.fillRect(0,0,w,front?213:190);
  const band=(x,y,W,H,k)=>{g.fillStyle=k;g.fillRect(x,y,W,H)};
  band(16,front?211:189,w-32,5,'#f5b665');
  g.textAlign='center';g.textBaseline='middle';
  function text(v,x,y,font,fill,max){
   g.font=font;g.fillStyle='#071c23';g.fillText(v,x,y+5,max);
   g.fillStyle=fill;g.fillText(v,x,y,max)
  }
  for(let a=0;a<2;a++){
   g.save();g.translate(mid+(a?-1:1)*(front?462:392),front?117:96);
   if(a)g.scale(-1,1);
   for(let j=0;j<7;j++){
    g.save();g.translate(73,18);g.rotate(.25*j-.87);
    g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(53,-41,100+(j%2)*29,-10);g.quadraticCurveTo(36,-7,0,0);
    g.fillStyle=j%2?'#28765c':'#4c9978';g.fill();g.restore()
   }
   g.strokeStyle='#ff8770';g.lineWidth=11;g.beginPath();g.moveTo(0,-15);g.lineTo(15,-75);g.lineTo(49,-82);g.stroke();
   g.beginPath();g.arc(-31,-35,36,0,2*pi);g.fillStyle='#baed65';g.fill();g.strokeStyle='#518e47';g.lineWidth=5;g.stroke();
   g.fillStyle='#f49749';g.beginPath();g.moveTo(-55,-29);g.lineTo(55,-29);g.lineTo(38,68);g.lineTo(-38,68);g.closePath();g.fill();
   band(-37,17,74,47,'#ff6a37');band(-58,-34,116,12,'#fff2c6');
   g.restore()
  }
  g.font='bold '+(front?183:154)+'px Georgia,serif';
  g.fillStyle='#a24d21';g.fillText('TIKI BAR',mid,front?126:111,front?760:620);
  g.fillStyle='#ffe39a';g.fillText('TIKI BAR',mid,front?116:102,front?760:620);
  menu.forEach(([drink,price,tint],i)=>{
   if(front){
    const x=mid+(i-1)*525;
    if(i)band(x-262,249,3,134,'#48766b');
    text(drink,x,286,'bold 70px Georgia,serif',tint,480);
    text(price+' tickets',x,370,'bold 56px Arial,sans-serif','#fff3d7',452)
   }else{
    const y=273+121*i;
    if(i)band(65,y-62,w-130,2,'#528078');
    g.textAlign='left';text(drink,76,y,'bold 83px Georgia,serif',tint,610);
    g.textAlign='right';text(price+' tickets',w-76,y,'bold 66px Arial,sans-serif','#ffefc8',352)
   }
  });
  return signInk(c)
 }
 const frontInk=paint(true),sideInk=paint(false);
 for(const dir of [0,-1,1]){
  const front=dir===0,w=front?6.13:4.07,h=front?1.65:2.15;
  const stand=new T.Group(),carve=batch();
  stand.name='Tiki menu • '+(front?'ocean':dir<0?'pier':'beach');
  stand.position.set(dir*4.59,front?3.637:3.18,front?3.665:0);
  stand.rotation.y=dir*pi/2;root.add(stand);
  const face=new T.Mesh(new T.PlaneGeometry(w,h),front?frontInk:sideInk);
  face.position.z=.065;stand.add(face);
  carve.box(0,0,0,w+.156,h+.15,.123,0x6d361f);
  for(const s of [-1,1]){
   carve.box(0,s*(h*.5+.042),.041,w+.21,.088,.154,0xb7672b);
   carve.box(s*(w*.5+.04),0,.044,.092,h,.144,0x964729);
   carve.box(0,s*(h*.5-.012),.092,w,.029,.048,amber);
   carve.box(s*(w*.5-.011),0,.092,.026,h,.048,amber);
   for(const t of [-1,1]){
    const x=t*w*.5,y=s*h*.5;
    carve.tube(x,y,.11,x,y,.142,.05,.044,amber,8)
   }
   const x=s*(w*.5-.24);
   carve.tube(x,h*.5,-.015,x,4.74-stand.position.y,-.29,.033,.033,0xbd8748,7);
   for(let j=0;j<3;j++)carve.tube(x,h*.5+.077+j*.041,-.056,x,h*.5+.111+j*.041,-.07,.048,.05,0xe2be78,7);
   if(front){
    flower(carve,s*(w*.5+.033),.43,.151,.197);
    flower(carve,s*(w*.5+.17),.16,.152,.113)
   }
  }
  carve.mesh(stand).castShadow=true
 }
}
function barArt(root){
 const b=batch(),lit=batch();
 // Timber counter with enamel trim and an engraved wave motif.
 for(let i=-13;i<=13;i++)b.box(i*.224,1.037,2.436,.215,.807,.042,i%2?0x0e7d73:0x0a706e);
 for(const y of [.658,1.44])b.box(0,y,2.47,6.108,.064,.074,amber);
 b.box(0,1.525,2.43,6.16,.104,.121,0xda8833);
 b.box(0,.472,2.5,6.09,.084,.047,deep);
 for(let i=-8;i<8;i++){
  const y=1.04,z=2.463,x=i*.376;
  for(const h of [-.055,.055])for(const k of [0,1])
   b.tube(x+.188*k,y+h+(k?.09:-.09),z,x+.188*(k+1),y+h+(k?-.09:.09),z,.022,.022,h>0?amber:0x60dec4,5)
 }
 for(let i=0;i<3;i++)cup(b,Object.keys(colors)[i],1.16+.4*i,1.73,2.07,1.31);
 // A timber perch keeps Coco grounded when seen around the side.
 b.tube(0,.45,1.19,0,1.028,1.19,.121,.103,0x9b5c31,10);
 b.tube(0,.45,1.19,0,.505,1.19,.322,.269,deep,12);
 b.tube(0,1.018,1.19,0,1.101,1.19,.366,.37,0xce8546,12);
 b.tube(0,1.076,1.19,0,1.117,1.19,.373,.373,amber,12);
 for(const side of [-1,1]){
  oval(b,side*.149,1.146,1.283,.115,.045,.159,amber);
  b.tube(side*.149,1.144,1.193,side*.149,1.316,1.193,.055,.061,0xff9823)
 }
 // Fruit pyramids in two wood crates.
 for(const x of [-2.32,-1.49]){
  b.box(x,1.63,2.02,.768,.174,.57,0xb96a2d);
  for(let j=0;j<3;j++)for(let i=0;i<3-j;i++)
   oval(b,x+(i-1+j*.5)*.235,1.75+j*.184,2.12-j*.06,.136,.13,.129,x< -2?amber:lime,7,4)
 }
 for(const side of [-1,1]){
  // Tapered carved posts and bands of rope, lit from the eaves.
  const x=side*3.85;
  b.tube(x,.44,2.85,x,4.52,2.85,.174,.136,0x975129);
  for(const y of [.58,1.14,1.91,2.44,2.56,3.49,3.61,4.25])b.tube(x,y,2.85,x,y+.072,2.85,.202,.202,y<2?amber:0xd99a54);
  for(const h of [1.35,1.69,2.15,2.88,3.22]){
   b.tri([x-.185,h,3.046],[x+.185,h,3.046],[x,h+.238,3.046],teal);
   b.tri([x-.113,h+.062,3.049],[x+.113,h+.062,3.049],[x,h+.182,3.049],amber)
  }
  for(const [i,c] of [[0,0xffa53f],[1,0xff6a50],[2,0x4feab8]]){
   const X=side*(2.56+.425*i),y=3.265+.157*i;
   b.tube(X,4.48,2.87,X,y,2.87,.017,.017,deep);
   oval(lit,X,y,2.87,.167,.212,.167,c,8,6);
   for(const dy of [-.21,.199])b.tube(X,y+dy-.015,2.87,X,y+dy+.015,2.87,.086,.086,deep);
   for(const dy of [-.085,.085])b.tube(X,y+dy-.01,2.87,X,y+dy+.01,2.87,.16,.16,cream)
  }
  for(let i=0;i<22;i++){
   const x=(i-10.5)*.406,y=4.44-.039*((i+10)%3),z=side*3.45;
   b.tri([x-.23,4.62,z],[x+.23,4.62,z],[x+.02,y-.175,z+side*.1],i%2?0xf2ba57:0xe5a552)
  }
  if(side>0)for(let i=-7;i<=7;i++){
   const y=j=>3.244-.236*Math.abs(Math.sin(j*.71));
   if(i<7)b.tube(i*.546,y(i),2.815,(i+1)*.546,y(i+1),2.815,.012,.012,deep,5);
   oval(lit,i*.546,y(i)-.052,2.815,.053,.07,.053,0xffe298,6,4)
  }
 }
 barSigns(root);
 b.mesh(root).castShadow=true;lit.mesh(root,true)
}
function bartender(root){
 const body=new T.Group(),head=new T.Group();root.add(body);body.add(head);
 const torso=batch(),face=batch();
 oval(torso,0,1.69,0,.412,.534,.318,ink,14,9);
 oval(torso,0,1.705,0,.43,.374,.341,teal,14,9);
 oval(torso,0,1.996,.087,.337,.241,.27,cream);
 for(let i=0;i<4;i++)flower(torso,(i-1.5)*.157,1.815+.037*(i===0||i===3),i===0||i===3?.296:.341,.068);
 torso.mesh(body);
 oval(face,0,.017,0,.454,.436,.388,ink,16,11);
 for(const k of [-1,1]){
  oval(face,k*.192,.022,.266,.213,.23,.144,cream,12,8);
  oval(face,k*.216,.065,.378,.087,.111,.051,deep);
  oval(face,k*.216-.021,.107,.414,.032,.038,.022,white,7,5);
  oval(face,k*.302,-.06,.377,.071,.038,.019,pink,8,4)
 }
 oval(face,0,-.039,.491,.218,.098,.303,amber,12,8);
 oval(face,0,-.074,.698,.146,.083,.142,coral,12,8);
 oval(face,0,-.095,.777,.083,.072,.08,ink);
 face.tube(0,.297,-.04,0,.342,-.04,.549,.545,amber,20);
 face.tube(0,.34,-.04,0,.554,-.04,.343,.302,0xffd369,18);
 face.tube(0,.342,-.04,0,.421,-.04,.35,.341,red,18);
 flower(face,.287,.404,.192,.104);
 face.mesh(head);
 const lower=batch();oval(lower,0,-.005,.149,.171,.062,.225,0xf58028);
 const bill=lower.mesh(head);bill.position.set(0,-.146,.342);
 const wings=[];
 for(const k of [-1,1]){
  const wing=batch();
  oval(wing,k*.127,-.12,-.06,.204,.202,.155,ink);
  for(let i=0;i<3;i++)oval(wing,k*(.095+.109*i),-.256+i*.04,-.029,.088,.172,.125,i===2?0x24689f:0x235380);
  const arm=wing.mesh(body);arm.position.set(k*.335,1.922,.04);wings.push(arm)
 }
 const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let talking=0,near=false;
 return {speak(){talking=2.9},animate(t,dt,m){
  const x=m.x-27.5,z=m.z-28.9,close=z>0&&Math.hypot(x,z)<6;
  if(!near&&close)talking=2.2;
  near=close;talking=Math.max(0,talking-dt);
  const a=calm?0:t;
  body.position.set(0,.024*Math.sin(a*3),1.19);
  head.position.set(0,2.268,0);head.rotation.z=.063*Math.sin(2.36*a);
  const yaw=close&&!calm?Math.max(-.64,Math.min(.64,Math.atan2(x,z))):-.177+.158*Math.sin(a*1.53);
  head.rotation.y+=(yaw-head.rotation.y)*(1-Math.exp(-dt*5));
  const wave=calm?0:Math.min(1,talking*3);
  bill.rotation.x=wave*(.067+.299*Math.abs(Math.sin(a*11)));
  wings[0].rotation.z=-.063-.057*Math.sin(a*1.75);
  wings[1].rotation.z=.061+wave*(1.26+.254*Math.sin(7.32*a))
 }}
}
export function tiki({scene,player,m,me,others,views,audio}){
 const root=new T.Group();root.name="Coco’s Tiki Bar";root.position.set(27.5,0,27.5);scene.add(root);
 barArt(root);const coco=bartender(root);
 let glass=null,until=0,prev=null,held=null;
 // Only the owner receives a receipt. Viewers receive the color of a held cup
 // and the end of a high-jump window. A late response cannot resurrect a cup.
 const peers=new Map(),seen=new Map(),props=new Map();
 let ended=false,effect=null,deadline=0,sipAt=0,sipPose=false;
 const active=()=>deadline>Date.now()?effect:null;
 const jump=id=>(peers.get(id)?.jump||0)>Date.now();
 const ready=()=>!!glass&&!sipPose&&!player.air?.flying&&!player.low&&!player.kind&&player.pivot.visible;
 function sip(){
  if(!glass||sipPose)return;
  sipAt=performance.now();sipPose=true;audio?.slurp150?.()
 }
 function clearHand(record){
  if(record.rig){record.rig.userData.cup149=false;record.rig.userData.sip150=0}
  release(record.glass)
 }
 function clearPeer(id){
  const r=props.get(id);
  if(r){clearHand(r);props.delete(id)}
 }
 function forget(id){
  clearPeer(id);seen.delete(id);peers.delete(id)
 }
 async function sync(ids){
  const players=[...new Set(ids)].filter(id=>id!==me).slice(0,9);
  // Preserve the six-player database request limit and per-player revision checks.
  if(players.length>6)return Promise.all([sync(players.slice(0,6)),sync(players.slice(6))]);
  if(ended||!players.length||!window.BWBag?.rpc)return;
  const token={};
  for(const id of players)seen.set(id,token);
  try{
   const d=await window.BWBag.rpc("bw_cups150",{p_ids:players});
   if(ended||!Array.isArray(d.cups)||!Number.isFinite(d.now_ms))return;
   const stamp=Date.now();
   for(const id of players){
    if(seen.get(id)!==token)continue;
    seen.delete(id);
    const cup=d.cups.find(c=>c.id===id),hop=d.jumps?.find(c=>c.id===id);
    const until=stamp+Math.max(0,Math.min(180000,(cup?.until_ms||0)-d.now_ms));
    const jump=stamp+Math.max(0,Math.min(120000,(hop?.until_ms||0)-d.now_ms));
    const key=until>stamp&&Object.hasOwn(colors,cup?.drink)?cup.drink:null;
    if(props.get(id)?.key!==key)clearPeer(id);
    if(!key&&jump<=stamp)peers.delete(id);else peers.set(id,{key,until,jump})
   }
  }catch{for(const id of players)if(seen.get(id)===token)seen.delete(id)}
 }
 function peersTick(){
  for(const [id,state] of peers){
   if(state.until<=Date.now()){
    clearPeer(id);
    if(state.jump<=Date.now())peers.delete(id);
    continue
   }
   const p=others?.get(id),actor=p?.pivot.visible&&!p.touring?p:views?.get(id);
   const rig=actor?.model?.group;
   let prop=props.get(id);
   if(prop&&prop.rig!==rig){clearPeer(id);prop=null}
   if(!rig||!actor.model.grip||!state.key)continue;
   if(!prop){
    const b=batch();cup(b,state.key);const item=b.mesh(scene);
    item.name="Friend · "+state.key;item.visible=false;
    props.set(id,prop={rig,key:state.key,glass:item})
   }
   const show=actor.pivot.visible&&!actor.kind&&!actor.air?.flying&&!actor.low&&(!actor.sea||actor.sea==='idle');
   rig.userData.cup149=!!show;
   prop.glass.visible=!!(show&&rig.userData.showCup149);
   if(prop.glass.visible){
    actor.model.grip(prop.glass.position);prop.glass.rotation.y=actor.pivot.rotation.y;
    prop.glass.position.y+=.02
   }
  }
 }
 function release(node){
  if(!node)return;
  node.removeFromParent();node.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()})
 }
 function drop(){
  release(glass);glass=null;held=null;sipPose=false;
  if(prev){prev.userData.sip150=0;prev.userData.cup149=false}
 }
 function set(d){
  effect=d?.effect;deadline=d?.effectUntil||0;
  until=Number(d?.until_ms)||0;
  const key=d?.drink;
  if(sipPose&&!key)return;
  if(key===held&&glass&&until>Date.now())return;
  drop();
  if(!Object.hasOwn(colors,key)||until<=Date.now())return;
  const b=batch();cup(b,key);glass=b.mesh(scene);glass.visible=false;glass.name='Coco '+key;held=key
 }
 function tick(t,dt,busy){
  peersTick();
  if(root.position.distanceToSquared(player.pivot.position)<32*32)coco.animate(t,dt,m);
  const rig=player.model?.group;
  if(prev&&rig!==prev){prev.userData.cup149=false;prev.userData.sip150=0}
  prev=rig;
  const age=sipPose?performance.now()-sipAt:0;
  if(sipPose?age>=830:glass&&until<=Date.now())drop();
  if(!glass){if(rig)rig.userData.cup149=false;return}
  glass.visible=!!(rig&&player.pivot.visible&&player.model?.grip&&!busy&&!player.kind&&!player.air?.flying&&!player.low);
  if(!rig)return;
  const h=Math.min(1,age/215,Math.max(0,(830-age)/190));
  const amount=rig.userData.sip150=h*h*(3-2*h);
  rig.userData.cup149=glass.visible;
  if(!glass.visible||!rig.userData.showCup149){glass.visible=false;return}
  player.model.grip(glass.position);glass.rotation.order="YXZ";glass.rotation.y=player.pivot.rotation.y;
  glass.rotation.x=-.32*amount;
  glass.position.y+=.02
 }
 return {tick,set,active,jump,ready,sip,sync,forget,speak:coco.speak,dispose(){
  ended=true;drop();for(const prop of props.values())clearHand(prop);
  peers.clear();props.clear();seen.clear();release(root)
 }}
}
