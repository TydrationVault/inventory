import {launch,ripples} from './coast-boats.js';
import {coastalKit} from './coast-kit.js';
import {tourStops,moor,hullWidth} from './fishing-route5166.js?v=18cdd21ccb';
import {shopMark} from './signcraft.js?v=2612271115';
// All six casting bays face the water along the outer rail.
import * as T from './three.js?v=18a1fb25';
import {person} from './person.js?v=18cdd21ccb';
import {counter,bayPoints,activeBays} from './dock.js?v=7f56554600';
export const spots=[
 ...bayPoints,...tourStops
];
export const shop=counter;
const tau=2*Math.PI,navy=0x112f45,teal=0x167470,amber=0xffba40,white=0xfff6db,red=0xfa432e;
const sat=x=>Math.min(1,Math.max(0,x)),ease=x=>(x=sat(x),x*x*(3-2*x));
const V=T.Vector3;
// A box entirely outside any one clip plane is invisible. Work with the
// existing camera matrices and box extents, with no temporary objects per frame.
export function boxVisible(cam,x,y,z,rx,ry,rz){
 const e=cam.matrixWorldInverse.elements,p=cam.projectionMatrix.elements;
 const depth=-(e[2]*x+e[6]*y+e[10]*z+e[14]);
 const long=Math.abs(e[2])*rx+Math.abs(e[6])*ry+Math.abs(e[10])*rz;
 if(depth+long<cam.near||depth-long>cam.far)return false;
 for(let j=0;j<2;j++){
  const u=p[j*5],c=u*(e[j]*x+e[4+j]*y+e[8+j]*z+e[12+j])-depth*p[8+j];
  const r=u*(Math.abs(e[j])*rx+Math.abs(e[4+j])*ry+Math.abs(e[8+j])*rz);
  if(Math.abs(c)>depth+long+r)return false
 }
 return true
}

// Bake the small fittings into vertex-coloured batches, one per moving part.
export function batch(){
 const pts=[],colors=[];
 function tri(a,b,c,tint){
  pts.push(...a,...b,...c);
  const {r,g,b:k}=new T.Color(tint);
  for(let i=0;i<3;i++)colors.push(r,g,k)
 }
 function panel(a,b,c,d,tint){tri(a,b,c,tint);tri(a,c,d,tint)}
 function box(x,y,z,w,h,d,color){
  const p=Array.from({length:8},(_,i)=>[x+(i&1?w:-w)/2,y+(i&2?h:-h)/2,z+(i&4?d:-d)/2]);
  for(const s of ['0132','4576','0264','1573','0451','2376']){
   const [a,b,c,d]=s;panel(p[a],p[b],p[c],p[d],color)
  }
 }
 function tube(x,y,z,X,Y,Z,r,s,tint,n=8){
  const axis=new V(X-x,Y-y,Z-z).normalize(),u=new V().crossVectors(axis,Math.abs(axis.y)<.9?new V(0,1,0):new V(1,0,0)).normalize(),v=new V().crossVectors(axis,u);
  const point=(a,b,c,w,i)=>new V(a,b,c).addScaledVector(u,w*Math.cos(i*tau/n)).addScaledVector(v,w*Math.sin(i*tau/n)).toArray();
  let a=point(x,y,z,r,0),b=point(X,Y,Z,s,0);
  for(let i=1;i<=n;i++){
   const c=point(x,y,z,r,i),d=point(X,Y,Z,s,i);
   panel(a,c,d,b,tint);tri([x,y,z],c,a,tint);tri([X,Y,Z],b,d,tint);a=c;b=d
  }
 }
 function mesh(parent,flat=false,compact=false){
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(new Float32Array(pts),3));
  // Immutable scenery uses normalized vertex colours and normals. Keep
  // float arrays for all editable and animated batches.
  if(compact){
   const rgb=new Uint16Array(colors.length);
   for(let i=0;i<rgb.length;i++)rgb[i]=Math.round(colors[i]*65535);
   geo.setAttribute('color',new T.BufferAttribute(rgb,3,true));
   if(!flat){
    geo.computeVertexNormals();
    const n=geo.attributes.normal.array,packed=new Int8Array(n.length);
    for(let i=0;i<n.length;i++)packed[i]=Math.round(n[i]*127);
    geo.setAttribute('normal',new T.BufferAttribute(packed,3,true))
   }
  }else{
   geo.setAttribute('color',new T.BufferAttribute(new Float32Array(colors),3));
   geo.computeVertexNormals()
  }
  const M=flat?T.MeshBasicMaterial:T.MeshLambertMaterial;
  const m=new T.Mesh(geo,new M({side:T.DoubleSide,vertexColors:true}));parent.add(m);return m
 }
 return {box,tube,panel,tri,mesh,staticMesh:(parent,flat)=>mesh(parent,flat,true)}
}
// Keep mipmaps for stability when moving down the pier. Anisotropy
// preserves fine lettering on boards approached at an oblique angle.
export function signInk(canvas,settings={}){
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
 const ink=new T.MeshBasicMaterial({map,...settings});
 ink.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',
   'diffuseColor *= texture2D(map, vMapUv, -0.48);');
 };
 return ink
}
export function sign(parent,w,h,x,y,z,label){
 const c=shopMark(label,w,h);
 const frame=new T.Group();frame.name='Sign • '+label;frame.position.set(x,y,z);frame.rotation.y=Math.PI;parent.add(frame);
 const m=new T.Mesh(new T.PlaneGeometry(w,h),signInk(c));
 m.position.z=.014;frame.add(m);
 const rim=batch(),lip=Math.min(.033,h*.058);
 rim.box(0,0,-.027,w+.045,h+.048,.074,0x6a3623);
 for(const v of [-1,1]){
  rim.box(0,v*(h*.5+.008),.007,w+.042,lip,.04,0xcc914c);
  rim.box(v*(w*.5+.008),0,.007,lip,h+.01,.04,0x89512a)
 }
 rim.mesh(frame)
}
// Put the direction markers on the counter. Both are within its
// solid footprint, away from the adjacent casting marks and camera.
function entries(stand,b){
 for(const side of [-1,1]){
  const board=new T.Group();
  board.position.set(side*1.33,.61,.70);board.rotation.y=-side*Math.PI/2;stand.add(board);
  b.box(side*1.316,.61,.71,.04,.43,1.38,navy);
  sign(board,1.31,.38,0,0,-.012,'FISHING')
 }
}
// One etched brass plate design. All six bays share its texture and a
// single draw call, with the point of the crest facing open water.
function fishingPlates(scene){
 const tile=document.createElement('canvas');tile.width=tile.height=256;
 const g=tile.getContext('2d'),ink='#0a2533';
 const ramp=(a,b,...stops)=>{
  const grad=g.createLinearGradient(0,a,0,b);
  stops.forEach((c,i)=>grad.addColorStop(i/(stops.length-1),c));
  return grad
 };
 const brass=ramp(6,246,'#ffebac','#be802e','#fff1b7','#dd993f','#8a501d');
 const enamel=ramp(25,234,'#16857d','#0b5363','#082c42','#081d2b');
 const silver=ramp(76,182,'#e9fffc','#6bcac3','#effef1','#a4dbd0');
 const path=(d,fill,stroke,w)=>{
  const p=new Path2D(d);
  if(fill){g.fillStyle=fill;g.fill(p)}
  if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke(p)}
 };
 g.lineJoin='round';g.lineCap='round';
 const crest='M128 8 L155 33 Q225 46 242 128 Q217 206 128 236 Q39 206 14 128 Q31 46 101 33Z';
 path(crest,brass,ink,8);
 g.translate(128,126);g.scale(.89,.89);g.translate(-128,-126);
 path(crest,enamel,ink,3);
 path('M40 104 Q60 55 106 52 M150 52 Q196 55 216 104 M53 167 Q84 204 128 215 Q172 204 203 167',null,'#d9aa58',3.4);
 path('M112 52 L128 28 L144 52 L128 46Z',brass);
 path('M39 126 L44 133 L39 140 L34 133Z M217 126 L222 133 L217 140 L212 133Z',brass);
 // A leaping bonito with a deeply forked tail, raised fin and silver flank.
 path('M58 104 Q75 121 91 119 Q111 98 126 96 L110 78 Q142 79 155 91 Q181 89 204 104 Q183 150 139 154 L118 171 L125 152 Q109 151 93 139 Q79 142 66 166 L68 134Z',silver,ink,4);
 path('M89 128 Q148 78 203 105 Q156 97 118 130Z','#177681');
 path('M156 123 Q127 124 114 144 Q143 138 156 123 M111 80 Q131 82 144 94 L126 99Z',brass);
 path('M166 107 Q155 120 169 141 M202 108 L187 117',null,ink,3);
 g.beginPath();g.arc(180,108,4.4,0,tau);g.fillStyle=ink;g.fill();
 path('M80 173 Q95 162 109 173 T138 173 T167 173 L176 171 M104 188 Q114 181 126 188 T151 188',null,'#76ede3',5);
 // Nine atlas cells keep the shop badge separate from the bay numbers.
 const atlas=document.createElement('canvas');atlas.width=atlas.height=768;
 const pen=atlas.getContext('2d');
 for(let n=0;n<9;n++){
  pen.save();pen.translate(256*(n%3),256*Math.floor(n/3));
  pen.drawImage(tile,0,0);
  if(n){
   pen.beginPath();pen.arc(128,175,39,0,tau);
   pen.fillStyle=ink;pen.fill();pen.lineWidth=4;pen.strokeStyle='#dcad5a';pen.stroke();
   pen.font='900 63px system-ui,sans-serif';pen.fillStyle='#fff1be';pen.textAlign='center';
   pen.fillText(String(n),128,197)
  }
  pen.restore()
 }
 const pos=[],uv=[],idx=[];
 const cell=(n,a,b)=>uv.push((n%3+a)/3,(2-Math.floor(n/3)+b)/3);
 for(const [index,{x,z,yaw}] of activeBays.map(i=>spots[i]).entries()){
  const u=Math.sin(yaw),v=-Math.cos(yaw),i=pos.length/3;
  for(const [a,b] of [[0,0],[1,0],[1,1],[0,1]]){
   const w=(a-.5)*1.33,h=(b-.5)*1.33;
   pos.push(x-v*w+u*h,2.027,z+u*w+v*h);cell(index+1,a,b)
  }
  idx.push(i,i+1,i+2,i,i+2,i+3)
 }
 // Repeat the insignia on the front of the bait counter.
 const i=pos.length/3;
 for(const [a,b] of [[0,0],[1,0],[1,1],[0,1]]){
  pos.push(shop.x-.044,2.54+(b-.5)*.77,shop.z+(a-.5)*.77);cell(0,a,b)
 }
 idx.push(i,i+1,i+2,i,i+2,i+3);
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.BufferAttribute(new Float32Array(pos),3));
 geo.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2));
 geo.setIndex(idx);
 const mesh=new T.Mesh(geo,signInk(atlas,{alphaTest:.48,toneMapped:false}));
 mesh.name='Casting marks';scene.add(mesh)
}
export async function pier(scene,signal){
 const stand=new T.Group();stand.position.set(shop.x,2,shop.z);stand.rotation.y=Math.PI/2;scene.add(stand);stand.name='Bait and tackle';
 const b=batch(),wood=0x9d5331;
 b.box(0,.49,.28,2.7,.98,.55,teal);
 for(let i=-5;i<=5;i++)b.box(i*.24,.5,0,.225,.89,.025,i%2?0x1f7770:0x23817c);
 b.box(0,.13,-.03,2.71,.1,.07,navy);
 b.box(0,.98,.26,2.8,.12,.66,wood);
 for(const x of [-1.27,1.27]){
  for(const z of [.1,2.42])b.box(x,1.28,z,.1,2.56,.1,wood);
  b.box(x,.5,1.44,.09,1,1.82,teal);
  b.box(x,1,1.44,.14,.08,1.94,wood);
 }
 b.box(0,.54,2.45,2.62,1.08,.1,teal);
 for(let i=0;i<11;i++){
  const l=-1.54+i*.28,r=l+.28,c=i%2?white:0x167a82;
  b.panel([l,2.43,-.26],[l,2.89,2.62],[r,2.89,2.62],[r,2.43,-.26],c);
  b.box(l+.14,2.36,-.26,.28,.17,.055,c)
 }
 b.box(0,2.81,-.06,3.07,.66,.1,wood);
 sign(stand,3.03,.62,0,2.81,-.124,'‹ Bait & Tackle ›');
 entries(stand,b);
 for(const side of [-1,1]){
  for(const k of [-1,0,1])b.box(side*.71,.54+k*.073,-.025,k?.46:.61,k?.014:.023,.025,0xe7b15d);
  b.tube(side*1.116,.54,-.012,side*1.116,.54,-.044,.059,.048,0xffdc82,10)
 }
 for(const x of [-.92,.88]){
  b.tube(x,1.04,.22,x,1.32,.22,.116,.15,navy,12);
  b.tube(x,1.3,.22,x,1.35,.22,.16,.16,amber,12);
  for(let i=-1;i<=1;i++){
   const X=x+i*.13,Y=1.56+.14*Math.cos(i*3+x);
   b.tube(x,1.1,.22,X,Y,.22,.011,.007,wood);
   b.tube(X,Y-.09,.22,X,Y,.22,.041,.005,i?red:white)
  }
 }
 // Latched bait box on the counter
 b.box(.46,1.125,.14,.34,.17,.25,navy);
 b.box(.46,1.215,.14,.36,.05,.26,white);
 b.box(.46,1.18,.004,.055,.08,.025,amber);
 b.box(0,.135,1.49,2.41,.27,1.78,wood); // raised service floor
 b.staticMesh(stand).castShadow=true;
 fishingPlates(scene);
 const npc=await person({body:'masc',hat:'cap',hatColor:'#e18d33',hair:'short',facial:'none',hairColor:'#463122',skin:'#ca8e67',top:'hoodie',topColor:'#136779',bottom:'jeans',shoes:'sneakers'},signal);
 signal.throwIfAborted();
 const keeper=new T.Group();keeper.position.set(-.45,.27,1);keeper.rotation.y=Math.PI;
 stand.add(keeper);keeper.add(npc.group);
 let age=0;
 return (dt,time,player,cam)=>{
  // The animated outfit parts skip per-mesh culling. Cull the whole
  // keeper at once against his fixed space inside the stall.
  if(cam){
   keeper.visible=boxVisible(cam,shop.x+1,3.22,shop.z+.45,1.1,1.36,1.1);
   if(!keeper.visible)return
  }
  age+=dt;if(age<.05)return;
  const close=player&&player.x<=shop.x+.1&&Math.hypot(player.x-shop.x,player.z-shop.z)<3.8;
  const turn=close?Math.max(-.65,Math.min(.65,Math.atan2(player.z-shop.z-.45,shop.x+1-player.x))):0;
  keeper.rotation.y+=(Math.PI+turn-keeper.rotation.y)*(1-Math.exp(-age*6));
  npc.update(age,0,0);age=0
 }
}
// Poses drive the handle. A tapered, deformable shaft and thin line share
// one dynamic buffer. All positions below are relative to the player.
function build(pivot){
 const all=new T.Group();pivot.add(all);all.name='Fishing gear';
 const h=batch();
 h.tube(0,0,-.32,0,0,.32,.032,.025,0xcf8847,10);
 for(const z of [-.32,-.18,.06,.25])h.tube(0,0,z,0,0,z+.043,.034,.034,navy,10);
 const handle=h.mesh(all);
 const spool=batch();
 spool.tube(0,0,0,0,-.1,.08,.014,.016,navy);
 spool.tube(-.046,-.108,.08,.063,-.108,.08,.055,.055,amber,12);
 spool.tube(-.058,-.108,.08,-.04,-.108,.08,.069,.069,navy,12);
 spool.tube(.06,-.108,.08,.083,-.108,.08,.069,.069,navy,12);
 const reel=spool.mesh(all),arm=batch();
 arm.box(0,.02,0,.015,.062,.012,amber);
 arm.tube(0,.04,0,.065,.04,0,.014,.014,navy);
 const crank=arm.mesh(all);
 const f=batch();
 f.tube(0,-.117,0,0,.048,0,.041,.122,white,12);
 f.tube(0,.048,0,0,.14,0,.122,.06,red,12);
 f.tube(0,.14,0,0,.247,0,.021,.02,amber);
 f.tube(0,.247,0,0,.31,0,.031,.031,red);
 const float=f.mesh(all,true);
 const catchModel=batch();
 catchModel.tube(0,0,0,0,-.16,0,.015,.092,0x75afb4);
 catchModel.tube(0,-.16,0,0,-.38,0,.092,.023,0xc6dbd7);
 catchModel.tube(0,-.38,0,0,-.50,0,.018,.1,0x278091,4);
 catchModel.tube(-.08,-.095,0,.08,-.095,0,.016,.016,navy);
 catchModel.tri([0,-.12,0],[0,-.22,.142],[0,-.27,0],teal);
 const fish=catchModel.mesh(all);
 const splash=batch();
 for(let i=0;i<28;i++){
  const a=tau*i/28,b=tau*(i+1)/28;
  const p=(x,r)=>[Math.sin(x)*r,0,Math.cos(x)*r];
  splash.panel(p(a,.93),p(b,.93),p(b,1),p(a,1),0xe1fffb);
  if(i%2===0)splash.tube(...p(a,.57),Math.sin(a)*.65,.12+.22*Math.sin(i*2)**2,Math.cos(a)*.65,.038,.009,white,5)
 }
 const spray=splash.mesh(all,true);
 // Double the shaft rings at lacquer boundaries for crisp enamel bands even
 // when the rod bends. The fine fishing line keeps its own 16 smooth rings.
 const geo=new T.BufferGeometry(),attr=new T.BufferAttribute(new Float32Array(50*12),3);
 const normal=[],striped=[],idx=[];
 const bands=[navy,amber,red,white,red,white,red,white,navy,amber,red,white,red,white,red,amber];
 for(let i=0;i<50;i++){
  const c=new T.Color(i>=34?0xd4f7fd:(i>>1)%4===0?amber:navy);
  const d=i<34?new T.Color(bands[Math.max(0,(i-1)>>1)]):c;
  for(let j=0;j<4;j++){
   normal.push(c.r,c.g,c.b);striped.push(d.r,d.g,d.b);
   if(i>34||i>0&&i<34&&i%2===0){const a=i*4+j,b=i*4+(j+1)%4;idx.push(a-4,b-4,a,b-4,b,a)}
  }
 }
 const color=new T.BufferAttribute(new Float32Array(normal),3);
 geo.setAttribute('position',attr);geo.setAttribute('color',color);geo.setIndex(idx);
 const shaft=new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}));
 shaft.frustumCulled=false;all.add(shaft);
 const grip=new V(),tip=new V(),end=new V(),tmp=new V();
 // The same shaft, line and grip underlie all nine rods. Each level has
 // its own lacquer, ferrule, reel rim, finial and marking on the foregrip.
 let painted=0,level=1,trim,gem;
 const styles=[
  null,['Common',navy,amber,0xeeeecc],['Tide',0x0cab82,0x98ffbc,0x096f65],
  ['Coral',0xe64354,0xffb352,0xffedba],['Storm',0x6743bb,0x80f1ff,0xeabaff],
  ['Abyss',0x17396a,0xffa82b,0xffec87],['Aurora',0xe244c7,0x68ffe6,0x775bff],
  ['Leviathan',0xffae28,0x0f365f,0x70faff],['Sunflare',0xd62b13,0xff851b,0xffff71],
  ['Starfall',0x5125a4,0xe0aaff,0x89ffff]
 ];
 function upgrade(special){
  const skin=special===true||special<0;
  level=Number.isInteger(special)?Math.max(1,Math.min(Math.abs(special),9)):1;
  const [label,pole,band,edge]=styles[level];
  painted=special;
  all.userData.rod=label;all.userData.striped=skin;
  color.array.set(skin?striped:normal);
  if(level>1){
   const core=new T.Color(pole),wrap=new T.Color(band),shine=new T.Color(edge);
   for(let i=0;i<34;i++){
    const segment=Math.max(0,(i-1)>>1);
    if(skin&&segment>=7&&segment<14)continue;
    const tone=segment===15||segment===4?shine:segment%5===0?wrap:core;
    for(let j=0;j<4;j++)color.setXYZ(4*i+j,tone.r,tone.g,tone.b)
   }
  }
  color.needsUpdate=true;
  for(const m of [trim,gem])if(m){all.remove(m);m.material.dispose();m.geometry.dispose()}
  trim=gem=null;
  if(level===1)return;
  const b=batch(),jewel=batch(),z=.39;
  b.tube(0,0,.22,0,0,.38,.045,.052,pole,10);
  b.tube(0,0,.36,0,0,.43,.054,.035,band,10);
  b.tube(0,0,-.32,0,0,-.23,.055,.035,band,10);
  b.tube(0,0,-.33,0,0,-.35,.049,.012,edge,10);
  for(const side of [-1,1]){
   const X=side*.095;
   b.tube(side*.061,-.125,.015,X,-.125,.015,.081,.081,pole,12);
   b.tube(X,-.125,.015,side*.108,-.125,.015,.061,.051,band,10);
   b.tube(side*.108,-.125,.015,side*.118,-.125,.015,.036,.016,edge,6);
  }
  const spike=(x,y,Z,X,Y,E,r,col)=>b.tube(x,y,Z,X,Y,E,r,.002,col,5);
  const barb=(p,q,r,col)=>b.tri([0,...p],[0,...q],[0,...r],col);
  if(level===2){
   for(let i=0;i<2;i++)barb([.02,z+i*.057],[.114,z-.04+i*.057],[.015,z+.095+i*.057],i?edge:band);
  }else if(level===3){
   for(const s of [-1,1]){
    spike(0,0,z,0,s*.122,z+.10,.045,pole);
    spike(0,s*.073,z+.06,0,s*.12,z+.016,.029,band);
    spike(0,s*.08,z+.06,0,s*.047,z+.17,.028,edge)
   }
  }else if(level===4){
   for(const s of [-1,1]){
    const a=[0,s*.019,.31],c=[0,s*.116,.46],d=[0,s*.052,.46],e=[0,s*.128,.61];
    b.tri(a,c,d,edge);b.tri(c,d,e,band)
   }
  }else if(level===5){
   for(const s of [-1,1])for(let i=0;i<3;i++)barb([0,z+i*.084],[s*(.188-i*.039),z-.089+i*.105],[0,z+.112+i*.084],i===1?edge:band)
  }else if(level===8){
   for(let i=0;i<12;i++){
    const a=i*tau/12,x=Math.sin(a),y=Math.cos(a);
    spike(.05*x,.05*y,z,.18*x,.18*y,z+(i%2?.19:.055),.035,i%2?band:edge)
   }
   for(const j of [1,2,3])b.tube(0,0,z+.072*j,0,0,z+.072*j+.022,.055,.061,edge,12)
  }else if(level===9){
   for(let i=0;i<8;i++){
    const a=i*tau/8,x=Math.sin(a),y=Math.cos(a),r=i%2?.13:.22;
    spike(0,0,z+.12,x*r,y*r,z+.11,.046,i%2?band:edge);
    spike(x*r,y*r,z+.11,0,0,z+.39,.022,i%2?edge:band)
   }
   b.tube(0,0,z,0,0,z+.25,.06,.073,pole,6);
   spike(0,0,z+.25,0,0,z+.47,.073,edge)
  }else if(level===6){
   for(let i=0;i<9;i++){
    const a=i*tau/9;
    spike(0,0,z,.106*Math.sin(a),.151*Math.cos(a),z+.193+.049*Math.sin(3*a),.038,[edge,band,pole][i%3])
   }
  }else{
   for(const s of [-1,1]){
    b.tube(0,0,z,0,s*.12,z+.12,.058,.034,pole,7);
    spike(0,s*.12,z+.12,0,s*.119,z+.35,.037,edge);
    for(let i=0;i<3;i++)barb([0,z+.093+i*.064],[s*(.202-i*.038),z-.039+i*.112],[0,z+.205+i*.064],i===1?edge:pole)
   }
   b.tube(0,0,.39,0,0,.75,.05,.032,band,8);
   spike(0,0,.68,0,0,.86,.046,pole)
  }
  trim=b.mesh(all,true);trim.name=label+' fittings';
  for(const s of [-1,1]){
   const r=.032+.005*level;
   jewel.tube(0,0,0,0,0,s*r*1.66,r,.001,s===1?edge:band,6);
   if(level>=5)jewel.tube(0,0,0,0,s*r*1.82,0,r*.32,.001,pole,4)
  }
  gem=jewel.mesh(all,true);gem.name=label+' tip'
 }

 function quad(i,p,r){
  attr.setXYZ(4*i,p.x-r,p.y,p.z);attr.setXYZ(4*i+1,p.x,p.y+r,p.z);
  attr.setXYZ(4*i+2,p.x+r,p.y,p.z);attr.setXYZ(4*i+3,p.x,p.y-r,p.z)
 }
 function ring(i,p,r){
  if(i>=17)return quad(i+17,p,r);
  if(level>1||painted<0||painted===true)r*=1.42+level*.083;
  quad(i*2,p,r);quad(i*2+1,p,r)
 }
 return (kind,t,model,special=false,haul=0,stroke=1)=>{
  const beat=stroke<1?Math.sin(stroke*Math.PI):0;
  all.visible=!!kind&&!!model?.grip;if(!all.visible)return;
  if(painted!==special)upgrade(special);
  model.grip(grip);pivot.worldToLocal(grip);
  const cast=kind==='cast',reeling=kind==='reel',caught=kind==='catch',bite=kind==='bite',miss=kind==='miss';
  const swing=cast?ease((t-.25)/.19):0;
  const phase=kind==='equip'?ease(t/.45):kind==='unequip'?1-ease(t/.4):1;
  all.scale.setScalar(Math.max(.001,phase));all.position.copy(grip).multiplyScalar(1-phase);
  const pump=Math.sin(t*10);
  let degrees=30,bend=.09;
  if(cast){degrees+=80*ease(t/.25)-95*swing+15*ease((t-.44)/.44);bend+=.32*Math.sin(swing*Math.PI)}
  if(bite){degrees=30-18*ease(t/.15)+2*pump+19*beat;bend=.09+.28*ease(t/.135)+.22*beat}
  if(reeling){degrees=12+48*ease(t/.22)+6*pump*Math.sin(Math.PI*sat(t));bend=.37+.29*Math.sin(Math.PI*sat(t))}
  if(caught){degrees=60+15*ease(t/.17);bend=.37-.26*ease(t/.4)}
  if(miss)degrees=12+18*ease(t/.42);
  const angle=degrees*Math.PI/180;
  handle.position.copy(grip);handle.rotation.x=-angle;
  reel.position.copy(grip);crank.position.set(grip.x+.084,grip.y-.108,grip.z+.08);crank.rotation.x=reeling?10*t:0;
  if(trim){trim.position.copy(grip);trim.rotation.x=-angle}
  tip.copy(grip);
  for(let i=0;i<=16;i++){
   const a=angle-bend*(i/16)**2,d=i?.117:.28;
   tip.y+=Math.sin(a)*d;tip.z+=Math.cos(a)*d;
   ring(i,tip,.023-i*.00089)
  }
  if(gem){
   gem.position.copy(tip);gem.rotation.x=bend-angle;gem.rotation.z=t*1.8;
   gem.scale.setScalar(level>4?1.12+.2*Math.sin(t*5):1)
  }
  const flying=cast?ease((t-.44)/.44):1,pull=reeling?ease(t):caught?1:0;
  const tucked=kind==='equip'||kind==='unequip'||miss;
  const sink=bite?ease(t/.13):reeling?1-ease(t/.12):0;
  // Each timed pull draws the float closer without lifting the fish out of the
  // water until the final pull. Its position is retained at the hand-off to reel.
  const reach=7.4-1.48*haul;
  // One sea level for the elevated pier, open sand and the charter deck.
  const seaY=-pivot.position.y;
  end.set(-.36,seaY+.065+.033*Math.sin(t*4)-.5*sink+.49*beat,reach);
  if(cast){
   tmp.copy(tip);tmp.y-=.46;
   end.lerp(tmp,1-flying);end.y+=1.35*Math.sin(flying*Math.PI)
  }
  if(tucked||pull){
   tmp.copy(tip);tmp.y-=pull?1.22:.46;
   tmp.x+=.1*Math.sin(t*6);
   end.lerp(tmp,miss?ease(t/.52):tucked?1:pull)
  }
  const slack=.14*(1-sink)*(1-pull);
  for(let i=0;i<=15;i++){
   tmp.copy(tip).lerp(end,i/15);tmp.y-=slack*Math.sin(i*Math.PI/15);ring(i+17,tmp,.007)
  }
  attr.needsUpdate=true;
  float.position.copy(end);float.rotation.z=.12*Math.sin(t*6);float.visible=!caught&&pull<.45;
  fish.position.copy(end);fish.visible=reeling||caught;
  fish.rotation.set(.28*Math.sin(t*19),t*6,.35*Math.cos(t*17));
  const ripple=kind==='wait'?t/.44:bite?(stroke<1?stroke:t/.55):reeling?(t-.35)/.35:-1;
  spray.visible=ripple>=0&&ripple<1;
  if(spray.visible){spray.position.set(-.36,seaY+.047,reach);spray.scale.set(.16+ripple,Math.sin(Math.PI*ripple),.16+ripple)}
 }
}
const phases=new Set(['equip','cast','wait','bite','reel','catch','miss','unequip']);
export function rod(pivot){
 let animate,age=0,at=0,count=0;
 const update=(kind,seconds,model,striped=false)=>{
  const state=phases.has(kind)?kind:null;
  if(state&&!animate)animate=build(pivot);
  if(state!=='bite'&&state!=='reel'&&state!=='miss')count=0;
  age=Number.isFinite(seconds)?Math.max(0,seconds):0;
  const phase=count&&state==='bite'?sat((age-at)/.55):1;
  const haul=count?count-1+ease(phase):0;
  animate?.(state,age,model,striped,haul,phase)
 };
 update.pull=n=>{if(n===1||n===2){count=n;at=age}};
 return update
}

// Hand-built open fishing launch. Ring stations follow the same taper and
// waterline used by walking and swimming. All static fittings share one mesh.
function charterBoat(scene){
 const {stern,bow,x,height:H}=moor,boat=new T.Group();
 boat.name='Fishing launch · Starling';boat.position.x=x;scene.add(boat);
 const b=coastalKit(boat).build('Marina double-chine launch');
 const sea='paint:#15868d',ink='paint:#15384e',cream='paint:#fff3ce',brass='metal:#de9e45',
  steel='metal:#bdccd0',signal='paint:#f16939';
 const pole=(a,c,r,tint,n=8)=>b.tube(...a,...c,r,r,tint,n);
 function rope(a,c,sag,r=.023){
  let last=a;
  for(let i=1;i<=7;i++){
   const t=i/7,next=a.map((v,k)=>v+(c[k]-v)*t-(k===1?sag*4*t*(1-t):0));
   pole(last,next,r,'rope:#e5c994',5);last=next
  }
 }
 b.caster(false);
 // The transom meets the marina finger directly. Two bollards flank
 // the central boarding gap without blocking the tour approach.
 for(const side of [-1.126,1.126]){
  pole([side,H,stern-.04],[side,1.52,stern-.04],.073,ink);
  pole([side,1.45,stern-.04],[side,1.54,stern-.04],.088,brass)
 }
 // Marine stripe, rub rail, flared topside, chine and keel.
 const sections=[0,.68,2.08,3.08,3.51,3.94,4.31,4.64,4.94,5.21,5.4].map(t=>stern+t);
 for(const s of [-1,1]){
  const ring=z=>{
   const w=s*hullWidth(z),rise=Math.max(0,z-(bow-2.32))*.076;
   return [[0,-.62,z],[w*.74,-.37,z],[w*.91,.028,z],[w*.918,.12,z],[w*.978,.47,z],[w*.99,.594,z],
    [w,.72,z],[w*1.02,H+.055+rise,z],[w*1.02,H+.143+rise,z],[w*.93,H+.143+rise,z],[w*.93,H,z]]
  };
  for(let i=1;i<sections.length;i++){
   const z=sections[i-1],Z=sections[i],a=ring(z),c=ring(Z);
   b.caster(true);
   [ink,ink,signal,sea,cream,sea,cream,ink,brass,cream].forEach((color,k)=>b.quad(a[k],c[k],c[k+1],a[k+1],color));
   b.caster(false);
   // Thin stanchions and handrail leave the bow open for the cast.
   for(const lift of [.35,.664]){
    const point=(p)=>[p[0]*.982,p[1]+lift,p[2]];
    const p=point(a[8]),q=point(c[8]);
    pole(p,q,lift>.4?.032:.018,steel);
    if(lift>.4&&(i<5||i%2===0))pole(a[8],p,.035,steel)
   }
  }
  for(const z of [stern,bow]){
   const pts=ring(z);
   for(let k=0;k<7;k++)b.quad([0,pts[k][1],z],pts[k],pts[k+1],[0,pts[k+1][1],z],k===2?signal:k===4?cream:sea)
  }
 }
 b.caster(true);
 // Cambers cut to the hull stations, with narrow dark caulk seams.
 for(let i=0;i<28;i++){
  const z=stern+(bow-stern)*i/28,q=z+(bow-stern)/28;
  for(const [a,c,tint] of [[z,q-.011,['wood:#d59a64','wood:#e1ad73','wood:#daa36b'][i%3]],[q-.011,q,'wood:#714222']]){
   const u=hullWidth(a)*.956,v=hullWidth(c)*.956;
   b.quad([-u,H,a],[-v,H,c],[v,H,c],[u,H,a],tint)
  }
 }
 b.caster(false);
 for(const s of [-1,1]){
  // Cleats, mooring ropes, paired cylindrical fenders and stern bench boxes.
  const u=1.33*s;
  b.box(u,H+.24,stern+.8,.52,.48,1.01,cream);
  b.box(u,H+.466,stern+.8,.552,.076,1.043,ink);
  b.box(u,H+.54,stern+.8,.54,.081,1.017,s>0?sea:signal);
  for(const z of [stern+.53,stern+1.07])b.box(u-.276*s,H+.385,z,.027,.117,.085,steel);
  for(const z of [stern+1.45,stern+2.92]){
   const h=1.78*s;
   pole([h,.942,z],[h,1.09,z],.04,steel);
   pole([h,1.09,z-.16],[h,1.09,z+.16],.038,steel);
   rope([h,1.09,z],[1.881*s,.725,z],.036,.015);
   b.repeat('Charter fenders',1.881*s,.102,z,0,f=>{
    f.tube(0,.068,0,0,.57,0,.107,.107,cream);
    for(const y of [.053,.571]){
     f.tube(0,y-.031,0,0,y+.031,0,.11,.11,ink);
     f.ball(0,y,0,.092,.055,.092,cream,8)
    }
   })
  }
  rope([1.78*s,1.09,stern+1.45],[1.126*s,1.52,stern-.04],.25,.033);
  // A ring buoy fixed to each aft quarter.
  b.repeat('Charter life rings',1.793*s,1.133,stern+.6,0,f=>{
   f.torus(0,0,0,.345,.068,signal,0,Math.PI/2,0,20);
   for(let j=0;j<4;j++){
    const a=tau*j/4+.71;
    f.box(0,.345*Math.cos(a),.345*Math.sin(a),.141,.145,.114,cream,a)
   }
  })
 }
 // Centered bow roller and outboard fairleads.
 for(const s of [-1,1])pole([.134*s,H+.165,bow],[.134*s,H+.211,bow+.135],.039,steel);
 pole([-.134,H+.211,bow+.135],[.134,H+.211,bow+.135],.069,ink);
 launch(b);
 ripples(boat,sections.map(z=>[z,hullWidth(z)*.916]));
}

// One reusable tour pennant and a flush deck inlay. No extra numbered bays
// in the standard pier atlas and no icon or casting action on inactive sand.
export function fishingTour(scene){
 charterBoat(scene);
 const group=new T.Group();group.name='Fishing tour · active stop';scene.add(group);group.visible=false;
 const b=batch(),mark=new T.Group();group.add(mark);
 for(let i=0;i<64;i++){
  const point=(angle,r)=>[r*Math.cos(angle),.003,r*Math.sin(angle)],a=i*tau/64,c=(i+1)*tau/64;
  for(const [r,w,tint] of [[.73,.11,0x173752],[.75,.051,0xffcd6c],[.854,.015,0xfff1a4]]){
   b.panel(point(a,r),point(c,r),point(c,r+w),point(a,r+w),tint)
  }
 }
 for(let i=0;i<4;i++){
  const a=i*tau/4,c=Math.cos(a),s=Math.sin(a);
  b.tri([.651*c,.014,.651*s],[.789*c-.089*s,.014,.789*s+.089*c],[.789*c+.089*s,.014,.789*s-.089*c],0xfff5b6)
 }
 b.mesh(mark,true);
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=172;
 const g=canvas.getContext('2d'),ink=signInk(canvas,{transparent:true,depthWrite:false,toneMapped:false});
 const flag=new T.Mesh(new T.PlaneGeometry(2.07,.695),ink);group.add(flag);
 let active=-1;
 function set(id){
  const n=[1,6,8,9].indexOf(id);if(n<0)id=-1;
  if(id===active)return active;
  active=id;group.visible=id>=0;if(id<0)return active;
  const p=spots[id];
  group.position.set(p.x,(p.height??2)+.036,p.z);
  g.clearRect(0,0,512,172);
  g.fillStyle='#ffce6e';g.beginPath();g.moveTo(229,130);g.lineTo(256,167);g.lineTo(283,130);g.fill();
  g.beginPath();g.roundRect(5,5,502,133,28);g.fillStyle='#102941';g.fill();g.lineWidth=6;g.strokeStyle='#ffce6e';g.stroke();
  g.textAlign='center';g.fillStyle='#ffdd90';g.font='bold 27px system-ui';g.fillText('FISHING TOUR   ·   '+(n+1)+' / 4',256,46);
  g.fillStyle='#fff9e7';g.font='bold 56px Georgia,serif';g.fillText(p.name||'Bay '+p.number,256,108,464);
  ink.map.needsUpdate=true;return active
 }
 return {set,get id(){return active},tick(t,cam,p,show){
  group.visible=active>=0&&show;
  if(!group.visible)return;
  const d=Math.hypot(p.x-group.position.x,p.z-group.position.z);
  flag.visible=d>2.13&&d<52;
  if(flag.visible){
   const size=Math.min(2.5,Math.max(.76,d/10));
   flag.quaternion.copy(cam.quaternion);flag.position.y=1.95+.092*Math.sin(2.5*t)+size*.59;flag.scale.setScalar(size)
  }
 }}
}
