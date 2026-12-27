import {etch} from './signcraft.js?v=2612271115';
// Four timber kiosks around the outside of the pier. The open middle belongs to players.
import * as T from './three.js?v=18a1fb25';
import {kiosks,laserStand} from './layout.js?v=0728212e06';
import {laserStand517} from './laser517.js?v=laser517';
import {batch,shop,signInk,sign as plaque} from './tackle.js?v=2612271115';
import {lampPositions,centerZ} from './dock.js?v=7f56554600';
import {metalType} from './metal-type.js?v=7f56554600';
import {bulbs,dressCounter} from './fair-stage.js?v=0728212e06';
export const loadGame=()=>import('./games.js?v=c4d75a3f08');

const ivory=0xfff0ce,gold=0xffb744,pale=0xffea88,navy=0x12364c,wood=0x985036,cedar=0xd58448,red=0xdb4338,blue=0x3194b8,mint=0x42b9ab;
const tau=Math.PI*2;
function ring(b,x,y,z,r,w,color,vertical=false,n=20){
 const at=a=>[x+r*Math.sin(a),y+(vertical?r*Math.cos(a):0),z+(vertical?0:r*Math.cos(a))];
 for(let i=0;i<n;i++)b.tube(...at(i*tau/n),...at((i+1)*tau/n),w,w,color,5)
}
function ball(b,x,y,z,r,color,n=9){
 let Y=y-r,R=.001;
 for(let i=1;i<=6;i++){
  const t=i*Math.PI/6,ny=y-r*Math.cos(t),nr=Math.max(.001,r*Math.sin(t));
  b.tube(x,Y,z,x,ny,z,R,nr,color,n);Y=ny;R=nr
 }
}
function prizes(b){
 // Show the actual hat, sunglasses and balloon pin at the counter.
 for(const x of [-1.34,0,1.34]){
  b.tube(x,1.03,-1.35,x,1.45,-1.35,.061,.05,cedar);
  b.tube(x,1.06,-1.35,x,1.12,-1.35,.28,.24,wood);
  b.tube(x,1.43,-1.35,x,1.49,-1.35,.33,.35,gold,16)
 }
 b.tube(0,1.49,-1.35,0,1.55,-1.35,.53,.52,navy,20);
 b.tube(0,1.55,-1.35,0,2.22,-1.35,.32,.408,navy,20);
 b.tube(0,1.565,-1.35,0,1.76,-1.35,.336,.36,red,20);
 for(const [y,r] of [[1.56,.34],[1.76,.36],[2.21,.41]])b.tube(0,y,-1.35,0,y+.024,-1.35,r,r,gold,20);
 b.tube(0,1.66,-1,0,1.66,-.93,.09,.092,gold,10);
 b.tube(.22,1.68,-1.18,.48,2.29,-1.24,.025,.08,red,7);
 for(const side of [-1,1]){
  const x=-1.34+.22*side;
  b.tube(x,1.72,-1.42,x,1.72,-1.29,.192,.192,blue,14);
  ring(b,x,1.72,-1.28,.192,.032,red,true,14);
  b.tube(x-.085,1.74,-1.24,x,1.835,-1.24,.015,.017,ivory);
  const bx=1.34+.145*side,by=1.99-.055*side;
  b.tube(1.34,1.45,-1.35,bx,by,-1.35,.014,.014,gold);
  ball(b,bx,by,-1.35,.184,side===1?mint:red,10);
  ball(b,bx-.055,by+.08,-1.2,.027,ivory,6)
 }
 b.box(-1.34,1.8,-1.29,.138,.04,.025,gold);
 for(const x of [-1.57,-1.16,1.16,1.57]){
  const h=Math.abs(x)>1.2?.31:.24;
  b.box(x,1+h/2,-.27,h,h,h,Math.abs(x)>1.2?mint:red);b.box(x,1+h/2,-.27,.05,h+.012,h+.015,gold);b.box(x,1+h,-.27,h+.02,.04,h+.02,gold)
 }
}
const themes={
 rings:['#821f38','#cd4f40','#2d1224','ring','Find the gold bottle'],
 cans:['#005045','#169681','#082e35','cans','Clear the stack'],
 hoops:['#173e6b','#2773b4','#0c1938','ball','Sink the shot'],
 prizes:['#702850','#b14e6f','#32122d','star','Redeem your tickets']
};
const enamel='#fff1d0',brass='#fbc778';
function art(group,w,h,y,z,draw,horizontal=false){
 const c=document.createElement('canvas');c.width=960;c.height=Math.round(960*h/w);
 const g=c.getContext('2d');g.textAlign='center';g.textBaseline='middle';draw(g,c.width,c.height);
 const ink=signInk(c),material=horizontal?new T.MeshLambertMaterial({map:ink.map}):ink;
 if(horizontal)ink.dispose();
 const m=new T.Mesh(new T.PlaneGeometry(w,h),material);
 m.position.set(0,y,z);if(horizontal)m.rotation.x=-Math.PI/2;group.add(m);return m
}
function border(g,w,h,x,r){
 g.strokeStyle=brass;
 g.beginPath();g.roundRect(x,x,w-2*x,h-2*x,r);g.stroke()
}
function medallion(g,x,y,r,ink,glyph){
 for(const [k,c] of [[1,brass],[.92,ink],[.82,brass],[.79,ink]]){
  g.fillStyle=c;g.beginPath();g.arc(x,y,k*r,0,tau);g.fill()
 }
 etch(g,glyph,x,y,r*.61,enamel)
}
function fascia(group,k){
 const b=batch(),display=group.userData.display;
 const [base,accent,ink,glyph,motto]=themes[k.id];
 art(display,4.18,.65,3.29,-.125,(g,w,h)=>{
  const color=g.createLinearGradient(0,0,0,h);color.addColorStop(0,base);color.addColorStop(1,ink);
  g.fillStyle=color;g.fillRect(0,0,w,h);
  g.fillStyle='#ffdc8e0e';for(let i=-9;i<=9;i++){
   g.beginPath();g.moveTo(480,h);g.lineTo(480+62*i,0);g.lineTo(506+62*i,0);g.fill()
  }
  g.lineWidth=3;border(g,w,h,6,15);g.lineWidth=1.4;border(g,w,h,12,11);
  for(const x of [75,w-75])medallion(g,x,h/2,51,ink,glyph);
  if(k.id==='prizes'){
   g.fillStyle=enamel;g.font='bold 83px Georgia';g.fillText(k.name,w/2,h/2,636)
  }
 });
 if(k.id!=='prizes')metalType(b,k.name.toUpperCase(),0,3.29,-.121,k.id==='cans'?2.92:2.65,.34,.053,.108,true);
 if(k.id!=='prizes')b.mesh(display,true);
 // Brass-framed fluted cabinet inset with the game insignia.
 art(k.id==='rings'?display:group,3.87,.612,.524,-.057,(g,w,h)=>{
  g.fillStyle=ink;g.fillRect(0,0,w,h);
  g.lineWidth=3;border(g,w,h,6,11);
  for(const x of [10,665]){
   g.fillStyle=base;g.fillRect(x,10,285,h-20);
   for(let i=0;i<7;i++){
    g.fillStyle=accent;g.fillRect(x+7+i*39,20,33,h-40);
    g.fillStyle=base;g.fillRect(x+10+i*39,23,27,h-46)
   }
  }
  g.strokeStyle=brass;g.lineWidth=2;
  for(const d of [-1,1])for(let i=-1;i<=1;i++){
   const r=55-Math.abs(i)*16;g.fillStyle=brass;
   g.fillRect(w/2+d*(87+r/2)-r/2,h/2+i*12,r,3)
  }
  medallion(g,w/2,h/2,73,ink,glyph)
 });
 art(group,4.04,1.878,1.999,-2.348,(g,w,h)=>{
  const bg=g.createLinearGradient(0,0,0,h);
  bg.addColorStop(0,ink);bg.addColorStop(.55,base);bg.addColorStop(1,ink);g.fillStyle=bg;g.fillRect(0,0,w,h);
  if(k.id==='hoops'){
   // Rebound mesh and padded rails.
   g.lineWidth=2;g.strokeStyle='#abcde939';
   for(let x=-h;x<w+h;x+=35)for(const d of [-1,1]){
    g.beginPath();g.moveTo(x,0);g.lineTo(x+d*h,h);g.stroke()
   }
   for(const x of [0,w-115]){g.fillStyle='#10264f';g.fillRect(x,0,115,h)}
  }else{
   g.fillStyle='#ffe7b410';
   for(let i=-16;i<16;i++){
    const p=j=>[w/2+800*Math.sin(j*tau/32),h*.9-800*Math.cos(j*tau/32)];
    g.beginPath();g.moveTo(w/2,h*.9);g.lineTo(...p(i));g.lineTo(...p(i+.5));g.fill()
   }
   g.lineWidth=3;border(g,w,h,16,20);
   g.lineWidth=1.5;border(g,w,h,25,13);
  }
  for(const x of [102,858]){
   if(k.id==='hoops'){
    g.fillStyle=brass;
    for(let i=0;i<4;i++){const y=i*82+43,X=x===102?56:904;
     g.beginPath();g.moveTo(X-33,y+27);g.lineTo(X,y);g.lineTo(X+33,y+27);g.lineTo(X+33,y+47);g.lineTo(X,y+20);g.lineTo(X-33,y+47);g.fill()}
   }else{
    medallion(g,x,h*.55,56,ink,glyph);
    for(const d of [-1,1])etch(g,'star',x,h*.55+d*99,15,brass)
   }
  }
 });
 if(k.id!=='hoops'){
  const text=art(display,2.65,.295,2.582,-2.335,(g,w,h)=>{
   g.font='bold italic 72px Georgia';g.fillStyle=enamel;g.fillText(motto,w/2,h/2,w-24)
  });
  text.material.alphaTest=.35
 }
}
function countertop(group,k){
 art(group,4.385,2.34,1.046,-1.247,(g,w,h)=>{
  let seed=247;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  // Alternating lengths of oiled oak, end joints and individual growth lines.
  for(let row=0;row<h;row+=42){
   for(let x=-random()*344;x<w;){
    const width=199+random()*260;
    g.fillStyle=['#c07d45','#c58b53','#c38756','#d79a5a','#c38349'][Math.floor(random()*5)];
    g.fillRect(x,row,width+1,42);g.strokeStyle='#6135136b';g.lineWidth=1;g.strokeRect(x,row,width,42);
    for(let i=0;i<13;i++){
     const y=row+random()*41;
     g.strokeStyle=i%2?'#61331026':'#fbd8804d';g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+width*random(),y+random()*9-5,x+width,y);g.stroke()
    }
    x+=width
   }
  }
  const [base,accent,ink]=themes[k.id];
  g.lineWidth=5;
  if(k.id==='cans'){
   g.fillStyle=base;g.strokeStyle=brass;
   g.beginPath();g.roundRect(226,46,508,420,87);g.fill();g.stroke();
   g.save();g.translate(480,256);g.rotate(Math.PI/4);
   g.strokeStyle='#fff4d6ac';g.lineWidth=3;g.strokeRect(-121,-121,242,242);
   g.fillStyle=enamel;for(const x of [-121,121])for(const y of [-121,121])g.fillRect(x-12,y-12,24,24);
   g.restore()
  }else if(k.id==='hoops'){
   g.fillStyle='#113e75d8';g.fillRect(353,27,254,303);
   g.strokeStyle=enamel;g.strokeRect(44,27,872,475);g.strokeRect(353,27,254,303);
   g.beginPath();g.arc(480,330,127,0,tau);g.stroke();
   g.beginPath();g.arc(480,54,426,0,tau);g.stroke()
  }
  g.lineWidth=3;border(g,w,h,11,7)
 },true);
 if(k.id==='rings'){
  // Align every painted landing circle with the server's lateral offset.
  const plate=art(group,2.1,2.07,1.047,-1.247,(g,w,h)=>{
   const [base,,ink]=themes[k.id];
   g.scale(2,2);g.translate(-240,-19);w=960;h=512;g.lineWidth=5;
   g.fillStyle=ink;
   g.beginPath();g.roundRect(255,35,450,h-70,32);g.fill();
   g.strokeStyle=brass;g.stroke();g.lineWidth=1;
   g.beginPath();g.roundRect(263,43,434,h-86,25);g.stroke();
   for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
    const x=w/2+118*i,y=h/2+120.4*j;
    for(const [r,col] of [[51,brass],[49,i||j?base:'#d79120'],[35,ink]]){
     g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,tau);g.fill()
    }
   }

  },true);
  plate.material.alphaTest=.4;group.userData.plate=plate
 }
}
function build(scene,k,lamps){
 const group=new T.Group();group.name=k.name;group.position.set(k.x,2,k.z);group.rotation.y=k.yaw;scene.add(group);
 const display=new T.Group(),canopy=k.id==='rings'?display:group,roofLights=[];
 let b=batch(),lit=batch();
 group.userData.display=display;display.name='Display';group.add(display);
 const lamp=(x,y,z,r,phase,roof=false)=>{
  b.tube(x,y,z-.028,x,y,z,.048,.046,gold,10);
  lit.tube(x,y,z,x,y,z+.023,.036,.027,0xffefab,8);
  if(roof&&canopy===display)roofLights.push([x,y,z+.025,r,phase,0xffbf56]);
  else lamps.push([k.x+x*k.c+(z+.025)*k.s,2+y,k.z-x*k.s+(z+.025)*k.c,r,phase,0xffbf56])
 };
 // Front edge is the approach line, never extend into the pier walkway.
 b.box(0,.48,-1.28,4.37,.91,2.40,k.paint);
 b.box(0,.08,-1.25,4.46,.16,2.46,navy);
 for(const y of [.176,.868]){
  b.box(0,y,-1.25,4.42,.057,2.429,wood);b.box(0,y+.019,-1.25,4.445,.027,2.444,gold)
 }
 b.box(0,.974,-1.25,4.49,.142,2.49,wood);
 b.box(0,.96,-1.25,4.5,.021,2.50,gold);
 b.box(0,1.025,-1.25,4.487,.04,2.48,cedar);
 b.box(0,2.02,-2.416,4.31,2.03,.114,k.paint);
 for(const s of [-1,1]){
  const x=s*2.086;
  b.box(x,.515,-.071,.213,.69,.093,navy);
  b.box(x,.515,-.018,.107,.568,.024,k.trim);
  for(const z of [-2.351,-.214]){
   b.box(x,2,z,.17,1.929,.17,navy);
   b.box(x,2,z+.09,.101,1.929,.022,k.trim);
   for(const y of [1.173,2.8]){
    b.box(x,y,z,.234,.172,.234,k.paint);for(const l of [-.094,.094])b.box(x,y+l,z,.253,.041,.253,gold)
   }
   b.tube(x,2.491,z,x-s*.38,2.91,z,.043,.071,cedar);
   b.tube(x,2.491,z,x,2.91,z+(z<-1?.38:-.38),.043,.071,cedar);
  }
  for(let i=0;i<5;i++)lamp(x,1.408+i*.27,-.097,.139,i*.82);
  // Rebound panels at both ends of the desk and an actual return cup.
  if(k.id!=='prizes'){
   b.box(x,1.195,-1.26,.089,.30,2.1,k.paint);b.box(x,1.356,-1.26,.109,.038,2.1,gold);
   const r=k.id==='rings'?.224:k.id==='hoops'?.145:.103;
   b.tube(s*1.605,1.045,-.47,s*1.605,1.108,-.47,r+.065,r+.025,navy,24);
   ring(b,s*1.605,1.115,-.47,r,.017,gold)
  }
 }
 fascia(group,k);countertop(group,k);
 if(k.id==='hoops'){
  // The goal slides on a pair of rails spanning the back of the hardwood.
  for(const x of [-1.18,1.18])b.box(x,1.143,-1.63,.12,.198,.42,navy);
  for(const z of [-1.76,-1.50])b.tube(-1.18,1.143,z,1.18,1.143,z,.032,.032,ivory,10)
 }
 // During Ring Toss, hide the overhead marquee with the idle props.
 // Its canvas and lights would otherwise cut across the back row.
 function bake(parent){
  const booth=b.mesh(parent);booth.castShadow=true;booth.receiveShadow=true;lit.mesh(parent,true)
 }
 if(canopy===display){bake(group);b=batch();lit=batch()}
 const awning=k.id==='rings'||k.id==='prizes';
 // Stretched canvas with a rolled valance on the ring toss, peaked
 // competition canopies and square hems on the sporting stands.
 for(let i=0;i<13;i++){
  const w=4.48/13,x=-2.24+w*i,X=x+w,col=i%2?(awning?ivory:k.paint):k.trim;
  const roof=t=>[2.958+(awning?.79*Math.sin(t*Math.PI):.545*(1-Math.abs(t*2-1))),-.146-2.348*t];
  const steps=awning?10:2;
  for(let j=0;j<steps;j++){
   const a=roof(j/steps),c=roof((j+1)/steps);
   b.panel([x,...a],[x,...c],[X,...c],[X,...a],col);
   if(!i||i===12){
    const xx=i?X:x;
    b.tri([xx,2.95,-1.311],[xx,...a],[xx,...c],k.paint)
   }
  }
  b.box(x+w/2,2.906,-.132,w,.126,.04,col);
  if(awning)for(let j=0;j<8;j++){
   const p=m=>[x+w/2+w/2*Math.cos(m*Math.PI/8),2.844-.103*Math.sin(m*Math.PI/8),-.116];
   b.tri([x+w/2,2.844,-.116],p(j),p(j+1),col)
  }
 }
 b.box(0,3.29,-.245,4.33,.82,.227,navy);
 for(const y of [2.935,3.668])b.box(0,y,-.184,4.36,.038,.155,gold);
 for(let i=0;i<19;i++)lamp((i-9)*.228,3.66,-.063,.168,.75*i,true);
 for(const s of [-1,1]){
  b.box(s*2.089,2.947,-1.293,.19,.152,2.38,navy);
  b.box(s*2.086,2.863,-1.293,.2,.033,2.38,gold);
  // Side panels can be read from either path around the booths.
  const side=new T.Group();side.position.set(s*2.161,3.119,-1.32);side.rotation.y=-s*Math.PI/2;canopy.add(side);
  plaque(side,1.26,.247,0,0,0,k.name);
  b.tube(s*1.89,3.4,-1.32,s*1.89,4.23,-1.32,.022,.016,gold);
  b.tri([s*1.89,4.196,-1.32],[s*1.89,3.85,-1.32],[s*1.26,4.022,-1.32],k.trim);
  b.tri([s*1.89,4.133,-1.315],[s*1.89,3.916,-1.315],[s*1.52,4.022,-1.315],ivory);
  ball(lit,s*1.89,4.24,-1.32,.038,pale,7)
 }
 if(k.id==='prizes'){const merch=batch();prizes(merch);merch.mesh(display).castShadow=false}
 else dressCounter(display,k.id);
 bake(canopy);
 if(roofLights.length)group.userData.updateRoof=bulbs(canopy,roofLights);
 return group
}
// Catenaries between dock lamps leave the Vault stage and boardwalk
// entrance open. They share one mesh and one animated light pass.
function festoons(scene,lamps){
 const wire=batch();
 const glass=batch();
 for(const [i,[x,y,z]] of lampPositions.entries()){

  if(!i||i===5)continue;
  const [X,,Z]=lampPositions[i-1],count=Math.ceil(Math.hypot(x-X,z-Z)/.72);
  // Carry the string around the outside of the booths. A straight chord
  // through a long section of the circle would run through the new roofs.
  const at=t=>{
   const u=x+t*(X-x),v=z-centerZ+t*(Z-z);
   const r=(Math.hypot(x,z-centerZ)+1.45*t*(1-t))/Math.hypot(u,v);
   return [u*r,y-.22-1.96*t*(1-t),centerZ+v*r]
  };
  for(let j=1;j<=count;j++){
   const a=at((j-1)/count),b=at(j/count);
   wire.tube(...a,...b,.012,.012,navy,4);
   if(j===count)continue;
   const [u,v,w]=b;
   wire.tube(...b,u,v-.089,w,.023,.029,navy,5);
   glass.tube(u,v-.215,w,u,v-.083,w,.043,.053,j%3?0xffdf89:0xff9754,6);
   wire.tube(u,v-.226,w,u,v-.204,w,.05,.05,navy,6)
  }
 }
 wire.mesh(scene);glass.mesh(scene,true);
 for(let i=0;i<11;i++)lamps.push([shop.x-.31,4.36,shop.z+1.4-.28*i,.16,i*.75,0xffbc49]);
 for(let i=0;i<32;i++){
  const a=i*2.39996,r=6+(i*7%13)*.64;
  lamps.push([r*Math.sin(a),2.65+1.67*Math.sin(i*4)**2,centerZ+r*Math.cos(a),.099,i*5.6,0xffdc60,1])
 }
}
export function fairground(scene,prefs={}){
 const lamps=[];
 const stands=new Map();
 for(const k of kiosks)stands.set(k.id,build(scene,k,lamps));
 const laser=laserStand517(scene,laserStand,batch,signInk);stands.set('laser',laser);
 festoons(scene,lamps);
 const updateLights=bulbs(scene,lamps),updateRoof=stands.get('rings')?.userData.updateRoof;
 // The welcome tour can be at the games while the player is still at spawn.
 // Let the camera frustum determine visibility.
 return {stand:id=>stands.get(id),update(dt,t){laser.userData.laser.idle(t);updateLights(t,prefs.light);updateRoof?.(t,prefs.light)},dispose(){/* Released by the scene. */}}
}
