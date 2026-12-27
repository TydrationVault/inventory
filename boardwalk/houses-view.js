import {loadVillaSurfaces,finishFacade,finishRoof,penthouse,glassGuard,terraceScreen} from './villa-materials.js?v=0728212e06';
import {playerAsset} from './player-asset.js?v=0728212e06';
// Boardwalk 5.14 • Survey line z=-27.4. All house and shop geometry sits on
// the land side of the boundary. Entrances and rental boards face the sea.
import * as T from './three.js?v=18a1fb25';
import {batch,signInk} from './tackle.js?v=2612271115';
import {dispose} from './person.js?v=18cdd21ccb';

const cream=0xfff5de,pearl=0xe6edf0,slate=0x334f66,ink=0x16324b,
      gold=0xf0b459,wood=0xb37a51,pine=0x865033,blue=0x347197;
// Offset each sign toward the garden so it never hides the entrance.
// Top of the Bay Villa terrace (1/512 m).
// Keep the exact social coordinate system used by earlier clients.
export const penthouseDeck=5174/512;
export const signOffsets=[0,-4.55,4.55,4.55];
const lots=[
 [1,43,'Free Studio',0x168283],
 [2,-43,'Cottage',0x33608c],
 [3,0,'Beach House',0x16314b]
];
function finish(b,parent){
 const m=b.mesh(parent);m.castShadow=m.receiveShadow=true;return m
}
function canvas(w,h,paint){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 const g=c.getContext('2d');g.textAlign='center';g.textBaseline='middle';
 paint(g,w,h);return signInk(c)
}
function plane(parent,mat,w,h,x,y,z){
 const m=new T.Mesh(new T.PlaneGeometry(w,h),mat);m.position.set(x,y,z);parent.add(m);return m
}
function board(lot,tier,name,tint){
 const parent=new T.Group();parent.position.x=signOffsets[tier];lot.add(parent);
 const b=batch(),{box,tube}=b;
 for(const x of [-1.62,1.62]){
  box(x,1.52,-.29,.15,3.04,.15,cream);
  box(x,.26,-.29,.23,.52,.23,slate);
  box(x,.55,-.29,.25,.07,.25,gold);
  box(x,3.06,-.29,.21,.11,.21,gold);
  tube(x,3.11,-.29,x,3.26,-.29,.135,0,cream,4);
 }
 box(0,2.18,-.213,3.10,1.19,.13,ink);
 box(0,2.88,-.245,3.66,.14,.25,cream);
 for(const x of [-1.18,1.18])box(x,2.81,-.20,.07,.14,.08,gold);
 const mat=canvas(864,324,(g,w,h)=>{
  g.fillStyle='#'+tint.toString(16).padStart(6,'0');g.fillRect(0,0,w,h);
  g.lineWidth=5;g.strokeStyle='#ffd683';g.strokeRect(10,10,w-20,h-20);
  g.fillStyle='#ffdf99';g.font='bold 35px Arial';g.fillText('T I E R   '+tier,w/2,53);
  for(const x of [114,539])g.fillRect(x,51,211,3);
  g.font='900 127px Arial';g.fillStyle='#fff7e4';
  g.fillText(tier===1?'FREE HOME':'FOR SALE',w/2,156,752);
  g.font='bold 59px Georgia,serif';g.fillText(name,w/2,258,760);
 });
 plane(parent,mat,3.09,1.16,0,2.18,-.145);
 finish(b,parent)
}
// Vertical glazing with a strip of reflected sky and a warm sill. Keep the
// glass opaque to avoid sorting across adjacent lots and the indoor scenes.
function windowBay(b,x,y,z,w,h,splits=2,trim=cream){
 const {box,panel}=b,l=x-w/2,r=x+w/2,t=y+h/2,s=y-h/2;
 box(x,y,z,w+.17,h+.17,.15,trim);
 box(x,y,z+.082,w,h,.036,0x275670);
 panel([l,y,z+.102],[r,y-h*.23,z+.102],[r,t,z+.102],[l,t,z+.102],0x457b92);
 panel([l,y-.12,z+.103],[r,y-h*.23-.12,z+.103],[r,y-h*.23,z+.103],[l,y,z+.103],0x6694a6);
 for(let j=1;j<splits;j++)box(l+j*w/splits,y,z+.115,.045,h,.045,trim);
 box(x,y+h*.24,z+.115,w,.05,.05,trim);
 box(x,s-.10,z+.05,w+.32,.115,.31,cream)
}
function door(b,x,y,z,tint,w=1.16){
 const {box}=b;
 box(x,y+1.19,z,w+.22,2.38,.15,cream);
 box(x,y+1.12,z+.09,w,2.24,.07,tint);
 box(x,y+1.58,z+.14,w-.28,.88,.04,0x25506a);
 box(x,y+1.58,z+.16,w-.28,.038,.035,cream);
 box(x,y+1.58,z+.16,.04,.88,.035,cream);
 box(x+w*.39,y+.98,z+.20,.063,.26,.08,gold);
 for(const k of [-1,1]){
  const a=x+k*(w/2+.36);
  box(a,y+1.92,z+.11,.18,.44,.15,ink);
  box(a,y+1.92,z+.19,.14,.33,.07,0xffdc87)
 }
}
function rail(b,x,y,z,w,tint=cream,classic=false){
 const {box}=b,n=Math.ceil(w/(classic?.27:1.55));
 for(let j=0;j<=n;j++){
  const r=j===0||j===n?.12:classic?.05:.075;
  box(x-w/2+j*w/n,y+.51,z,r,1.02,r,tint)
 }
 for(const v of classic?[.13,1]:[.21,.47,.73,1])box(x,y+v,z,w+.1,v===1?.09:.037,v===1?.15:.05,v===1?wood:tint)
}
function crown(b,x,y,z,w,d,h,tint=slate){
 const {box,tri,panel}=b;
 const l=x-w/2,r=x+w/2,k=y+h,back=z-d;
 const p=[l,y,z],q=[r,y,z],P=[l,y,back],Q=[r,y,back];
 const a=[x-w*.18,k,z-d*.5],c=[x+w*.18,k,z-d*.5];
 panel(p,q,c,a,tint);panel(Q,P,a,c,tint);tri(P,p,a,tint);tri(q,Q,c,tint);
 box(x,y-.11,z-d*.5,w,.26,d,cream);box(x,y+.016,z-d*.5,w+.1,.088,d+.1,tint)
}
function gable(b,x,y,z,w,h,tint){
 const {panel,tri,tube,box}=b,l=x-w/2,r=x+w/2;
 tri([l,y,z],[r,y,z],[x,y+h,z],tint);
 for(const a of [l,r]){
  panel([a,y,z+.18],[x,y+h,z+.18],[x,y+h,z-3.3],[a,y,z-3.3],slate);
  tube(a,y,z+.15,x,y+h,z+.15,.122,.122,cream,4)
 }
 for(let i=0;i<4;i++)box(x,y+.38+i*.14,z+.05,w*.25-i*.16,.07,.085,cream)
}
function bungalow(root){
 const b=batch(),{box}=b;
 box(0,1.57,-6.58,7.4,2.92,7.7,0x49a5a5);
 for(let j=0;j<14;j++)box(0,.3+j*.19,-2.72,7.37,.019,.034,0x348687);
 box(0,.08,-5.93,7.68,.2,9.2,wood);box(0,.04,-1.15,2.4,.1,.38,pine);
 for(const x of [-3.63,3.63]){
  box(x,1.45,-1.45,.17,2.8,.17,cream);
  box(x,1.45,-2.69,.14,2.8,.14,cream);
  box(x,.53,-1.45,.3,.96,.3,cream)
 }
 windowBay(b,1.16,1.58,-2.68,2.6,1.52,3);door(b,-1.64,.18,-2.68,0xda5d48);
 rail(b,1.72,.18,-1.42,3.72,cream,true);
 box(0,2.87,-2.17,7.95,.16,2.15,cream);box(0,3,-2.17,8,.14,2.21,slate);
 crown(b,0,3.11,-2.25,8.28,8.63,1.87);
 gable(b,-1.35,3.03,-1.18,3.88,1.22,0x3c9197);
 return finish(b,root)
}
function cottage(root){
 const b=batch(),{box,tube}=b;
 box(0,.12,-6,13.2,.26,9.6,wood);
 for(const y of [1.64,4.79]){
  box(0,y,-6.84,12.3,3.16,8.2,y>3?blue:0x518fae);
  for(let j=0;j<15;j++)box(0,y-1.47+j*.207,-2.73,12.28,.02,.028,0x305e76);
  for(const x of [-4.67,-2.4,2.4,4.67]){
   windowBay(b,x,y+.03,-2.67,1.46,1.93,2);
   for(const k of [-1,1])box(x+k*.95,y+.03,-2.64,.23,2,.09,ink)
  }
  door(b,0,y-1.36,-2.67,0x136971);
  for(const k of [-6.07,6.07])box(k,y,-2.69,.19,3.2,.19,cream)
 }
 for(const x of [-5.99,-3.35,-1.42,1.42,3.35,5.99]){
  box(x,1.72,-1.4,.19,3.12,.19,cream);box(x,.65,-1.4,.35,.91,.35,pearl);
  for(const side of [-1,1])tube(x,2.64,-1.4,x+side*.51,3.2,-1.4,.08,.08,cream,4)
 }
 box(0,3.22,-2,13.55,.18,2.21,cream);box(0,3.36,-2,13.65,.12,2.29,slate);
 box(0,3.39,-1.8,6.85,.17,2.3,cream);rail(b,0,3.48,-.79,6.64,cream,true);
 for(const x of [-3.29,3.29]) box(x,3.47+.98,-1.72,.12,.11,1.96,wood);
 for(const x of [-3.73,3.73])rail(b,x,.25,-1.37,4.49,cream,true);
 crown(b,0,6.4,-2.21,13.43,9.46,2.27);
 gable(b,0,6.31,-2.08,5.86,2.04,0x5085aa);
 box(0,8.91,-6.95,1.27,1.02,1.24,cream);box(0,8.97,-6.31,.88,.54,.055,blue);
 crown(b,0,9.46,-6.12,1.72,1.67,.65);
 return finish(b,root)
}
// The villa’s two street levels form an arcade underneath a broad terrace.
function podium(b){
 const {box}=b;
 box(0,.24,-8.38,19.13,.49,13.85,0xcca67b);
 for(let i=0;i<3;i++)box(0,.075+i*.15,-.87-i*.24,4.2,.15,.31,cream);
 for(const y of [2,5.09]){
  box(0,y,-8.95,18,3.08,11.9,0xf2dac0);
  for(const x of [-6.78,-2.51,2.51,6.78])windowBay(b,x,y,-2.96,3.7,2.29,3,ink);
  for(const x of [-8.72,-4.6,4.6,8.72])box(x,y,-2.84,.37,3.1,.45,cream);
  box(0,y+1.55,-8.21,19.35,.31,14.5,cream);
  box(0,y+1.43,-8.18,19.39,.075,14.53,0xbb845b)
 }
 for(const x of [-7.87,-5.02,5.02,7.87])box(x,3.55,-1.51,.61,6.27,.61,0xe4d4be);
 box(0,3.57,-2.28,3.25,6.26,1.73,ink);
 for(const x of [-1.51,1.51])box(x,3.57,-1.41,.13,6.25,.12,gold);
 door(b,0,.48,-1.38,wood,1.73);windowBay(b,0,4.99,-1.39,2.15,2.25,3,ink);
 for(const k of [-1,1])rail(b,k*5.34,3.72,-1.21,7.14,ink)
}
function villa(root){
 const b=batch(),{box}=b;podium(b);
 for(const y of [8.08,10.96]){
  box(0,y,-9.78,18,2.86,11.9,cream);
  for(const x of [-6.56,-2.18,2.18,6.56])windowBay(b,x,y,-3.79,4.15,2.38,3,ink);
  for(const x of [-8.86,8.86,-6.9,6.9])box(x,y,-2.74,.33,2.91,2.48,cream);
  box(0,y+1.45,-8.73,19.4,.28,14.65,cream);
  box(0,y+1.29,-8.73,19.32,.1,14.65,wood);
  rail(b,0,y-1.28,-1.92,13.6,ink)
 }
 crown(b,0,12.7,-1.11,20.06,15.33,1.24,slate);
 for(const side of [-1,1]){
  for(const x of [7.22,8.1,8.98])box(x*side,9.55,-1.48,.17,5.53,.27,wood);
  box(side*4.73,9.99,-3.29,2.55,.63,.86,0x127c87);
  box(side*4.73,10.39,-3.68,2.55,.63,.17,0xf3c578);
 }
 return finish(b,root)
}
function shopRow(parent,side){
 const b=batch(),{box,panel,tri}=b;
 for(const [i,tint] of (side<0?[0xb66144,0x227677,0x375f92]:[0x368686,0xc55744,0xc77732]).entries()){
  const x=side*(16.15+i*6.45),h=i===1?8.33:6.94;
  const plaster=(side<0?[0xeeb48b,0xc4e7da,0xabcae0]:[0x93d2c8,0xf5b9a5,0xf6ce93])[i];
  box(x,h/2,-6.24,6.45,h,8.4,plaster);
  for(const level of [h,h-.36,3.42])box(x,level,-6.21,6.47,.19,8.96,cream);
  box(x,h-.16,-2.01,6.44,.18,.32,tint);
  if(i!==1){
   const edge=x+3.24*side*(i===0?-1:1);
   for(const z of [-3.46,-5.53,-7.6,-9.54]){
    box(edge,4.96,z,.09,1.85,1.24,cream);
    box(edge,4.96,z,.13,1.67,1.09,0x457890);
    box(edge,5.33,z,.15,.05,1.13,cream)
   }
  }
  for(const a of [-1.96,0,1.96])windowBay(b,x+a,(h+3.2)*.5,-1.99,1.27,1.72);
  if(i===1){
   box(x,4.02,-1.59,5.82,.19,1.34,cream);
   rail(b,x,4.15,-1.05,5.58,ink)
  }
  for(const a of [-1.82,1.82])windowBay(b,x+a,1.56,-1.985,2.1,2.06);
  door(b,x,.1,-1.985,tint);
  for(const k of [-3.04,3.04])box(x+k,1.67,-1.87,.26,3.34,.37,cream);
  for(let j=0;j<15;j++){
   const u=x-3+.4*j,v=u+.4,color=j%2?cream:tint;
   panel([u,2.66,-.66],[v,2.66,-.66],[v,3.29,-2.08],[u,3.29,-2.08],color);
   panel([u,2.47,-.66],[v,2.47,-.66],[v,2.66,-.66],[u,2.66,-.66],color);
   panel([u,2.47,-.66],[v,2.47,-.66],[v-.09,2.39,-.66],[u+.09,2.39,-.66],color);
   if(!j||j===14){
    const a=j?v:u;
    tri([a,2.66,-.66],[a,3.29,-2.08],[a,2.66,-2.08],tint)
   }
  }
  // Fascias belong over the canopy. Keep the full door and the
  // pavement clear and identify the closed storefronts from both lanes.
  const paint=canvas(960,192,(g,w,h)=>{
   g.fillStyle=['#743426','#105450','#1c3862'][i];g.fillRect(0,0,w,h);
   g.strokeStyle='#ffc582';g.lineWidth=4;g.strokeRect(10,10,w-20,h-20);
   g.fillStyle='#fff9df';g.font=['bold 106px Georgia','italic bold 106px Georgia','bold 92px Arial'][i];
   g.fillText(['Bay Books','Coral & Co.','SEA GLASS'][i],w*.5,78,w*.78);
   g.fillStyle='#ffda97';g.font='bold 35px Arial';g.fillText('O P E N I N G    S O O N',w*.5,151,w*.62);
   for(const k of [-1,1])g.fillRect(w*.5+221*k-(k<0?135:0),149,135,4)
  });
  box(x,3.619,-1.57,4.17,.898,.178,wood);
  plane(parent,paint,4.084,.817,x,3.619,-1.473);
  // Display windows have shallow internal shelves behind a reflected
  // strip of sky. Books, glazed pots and shells use separate profiles.
  for(const v of [-1,1]){
   const X=x+v*1.82;
   box(X,.694,-1.839,2.12,.071,.143,wood);
   for(let j=0;j<6;j++){
    const a=X-.826+.303*j,h=.152+.155*(1.12+Math.sin(4.2*j+v));
    const paint=[0xd2704e,0xf4ce87,0x1b7178,0xefdfba,0x528c87,0xffaf65][(j+v+6)%6];
    if(!i){
     box(a,.73+h*.5,-1.838,.225,h,.087,paint);
     box(a,.73+h*.7,-1.788,.163,.024,.014,cream)
    }else if(i===1){
     b.tube(a,.73,-1.818,a,.79+h*.31,-1.818,.064,.117,paint,8);
     b.tube(a,.79+h*.31,-1.818,a,.78+h,-1.818,.117,.042,paint,8);
     b.tube(a,.773+h,-1.818,a,.794+h,-1.818,.061,.061,cream,8)
    }else for(let r=0;r<6;r++){
     const p=k=>[a+.12*Math.cos(k*Math.PI/6),.815+.55*h*Math.sin(k*Math.PI/6),-1.79];
     tri([a,.73,-1.79],p(r),p(r+1),r%2?cream:paint)
    }
   }
  }
 }
 finish(b,parent)
}
// Sculpted fan palms break up the roofline. Raised planters mark the edge
// of the public pavement without introducing obstacles on the crossing.
function palm(b,x,z,h){
 const {tube,panel,tri}=b,dx=.42*Math.sin(x*3),c=x+dx;
 tube(x,.1,z,x+dx*.66,h*.64,z,.23,.162,0x945f3c,7);
 tube(x+dx*.66,h*.64,z,c,h,z,.162,.15,0xb48a57,7);
 for(let i=0;i<11;i++){
  const ang=i*2.399+x,r=1.72+(i%3)*.49,px=Math.cos(ang),pz=Math.sin(ang);
  const at=(t,w=0)=>[c+r*px*t-w*pz,h+Math.sin(t*2.89)*1.05+t*((i%4)*.57-1.57)-Math.abs(w)*.44,z+r*pz*t+w*px];
  for(const s of [-1,1]){
   const tint=(s<0?[0x227257,0x2b8961,0x257862]:[0x4e9b5b,0x78aa58,0x65ae6e])[i%3];
   tri(at(0),at(.38),at(.38,s*.34),tint);
   panel(at(.38),at(.70),at(.68,s*.27),at(.38,s*.34),tint);
   tri(at(.70),at(1),at(.68,s*.27),tint)
  }
 }
}
function planter(b,x,z,w){
 const {box,tri}=b;
 box(x,.2,z,w,.41,.92,pearl);box(x,.41,z,w+.1,.08,1,cream);box(x,.455,z,w-.13,.025,.82,pine);
 const count=Math.floor(5*w);
 for(let i=0;i<count;i++){
  const a=x+(i+.5-count/2)*.19,u=z+.19*Math.cos(4*i);
  for(const s of [-1,1]){
   const h=.84+.33*Math.cos(i*3+s*1.6),y=u+.24*s;
   tri([a-.16,.46,u],[a+.16,.46,u],[a+.27*s,h,y],s<0?0x258257:0x609a57);
   if(i%3===1)tri([a+.27*s-.065,h-.13,y],[a+.27*s+.065,h-.13,y],[a+.27*s,h+.07,y],i%2?0xff985e:0xe3655a)
  }
 }
}
function boulevard(parent){
 const b=batch(),{box,panel}=b;
 box(0,-.24,-23.875,159,.44,47.75,0xc7b797);
 // Shore Street paving continues to the garden border.
 // A low planted bank behind the roofs screens the edge of the map.
 box(0,.75,-20,154,1.51,.42,0xe3d6c5);
 let prev;
 for(let x=-77;x<=77;x+=1.75){
  const h=4.65+1.1*Math.sin(x*1.50)+.92*Math.sin(x*.41),z=-23+Math.cos(1.1*x);
  const p=[[x,0,z+2.2],[x,h*.74,z+1.9],[x,h,z],[x,.02,z-3.3]];
  if(prev){
   panel(prev[0],p[0],p[1],prev[1],0x326b58);
   panel(prev[1],p[1],p[2],prev[2],Math.sin(x)>0?0x598954:0x448357);
   panel(prev[2],p[2],p[3],prev[3],0x35694e)
  }
  prev=p
 }
 // Side gardens and low boundary walls frame each end of the road.
 for(const side of [-1,1]){
  for(const i of [0,1,2,3]){
   const x=side*(56.35+i*3.16);
   box(x,.69,-3.85,3.27,1.38,.46,0xe3d6c5);
   box(x,1.42,-3.85,3.29,.17,.54,cream);
   box(x,1.34,-5.85,3.32,2.68+Math.sin(i)*.24,3.33,i%2?0x528060:0x497c57);
   palm(b,x,-6.72+i*.29,4.8+2*Math.sin(i*2))
  }
  for(const [x,z,h] of [[11.5,-2.75,7.6],[32.12,-1.69,6.29],[54.95,-2.68,7.18],[15.88,-14,10.4],[48,-15.1,11.35]])if(side<0||x!==15.88)palm(b,x*side,z,h);
  for(const [x,w] of [[7.3,6.33],[12.03,1.74],[33.02,2.61],[38.35,4.5],[48.12,3.58],[51.24,1.79],[60.35,10.88]])planter(b,x*side,-.63,w)
 }
 finish(b,parent);
 shopRow(parent,-1)
}

// Baked streetscape replaces the fallback without changing door anchors,
// collision, visibility or the active room if someone enters during loading.
async function replaceFacades(url,signal,originals,groups,refresh,closed){
 // Fetch in parallel. Texture decode failure must never take the geometry
 // or walk-in coordinates away from the player.
 const [res]=await Promise.all([playerAsset('villas-5164.bin',url,signal),loadVillaSurfaces(signal).catch(()=>null)]);
 if(!res.ok)throw Error('House scenery unavailable');
 const data=await new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
 if(closed()||signal?.aborted)return;
 const header=new Uint32Array(data,0,4);
 if(header[0]!==0x31565742)throw Error('Unexpected house format');
 let offset=16;
 const parts=lots.map(([tier])=>{
  const n=header[tier];
  if(!n||n%3||n>165000||offset+n*9>data.byteLength)throw Error('Invalid house geometry');
  const packed=new Int16Array(data,offset,3*n);
  const pos=Float32Array.from(packed,x=>x/512);
  offset+=6*n;
  const rgb=new Uint8Array(data,offset,3*n);
  const color=Float32Array.from(rgb,x=>(x/255)**2.2);
  offset+=n*3+(n%2);
  return {tier,pos,color}
 });
 if(offset!==data.byteLength)throw Error('Unexpected house payload');
 for(const {tier,pos,color} of parts){
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(pos,3));
  geo.setAttribute('color',new T.BufferAttribute(color,3));
  geo.computeVertexNormals();
  const m=new T.Mesh(geo,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}));
  m.name=['','Shore Street · Studio','Shore Street · Cottage','Shore Street · Beach House'][tier];
  finishFacade(m,tier);
  m.castShadow=m.receiveShadow=true;
  // Keep the villa itself under its active rooftop apartment. Only the
  // simplified distant terrace is swapped out for the playable one.
  (tier===3?groups[tier].parent:groups[tier]).add(m);
  dispose(originals[tier]);
  if(tier===2){
   const clips=batch();
   glassGuard(clips,groups[tier],-11.25,1.65,7.92,-1.17,-13.57);
   finish(clips,groups[tier])
  }
  if(tier===3){
   const b=batch(),y=penthouseDeck;
   // A full-depth service wing carries the upstairs lounge to the right
   // of the original roof. Keep this structure in the balcony camera too.
   const base=batch(),pillar=0xe9d6b6;
   glassGuard(base,groups[tier].parent,-2.45,2.45,4.42,-.59,-2.90);
   base.box(11.19,4.88,-8.88,4.38,9.76,11.68,pillar);
   for(const h of [.16,4.296,7.52,9.6])base.box(11.19,h,-8.88,4.54,.197,11.87,cream);
   for(const h of [2.192,5.951,8.641]){
    for(const x of [10.275,12.107]){
     base.box(x,h,-2.958,1.67,h>8?1.64:2.61,.112,ink);
     for(let j=0;j<(h>8?8:13);j++)base.box(x,h+(.5+j-(h>8?4:6.5))*.19,-2.866,1.51,.131,.153,wood)
    }
   }
   base.box(10.345,9.80,-8.774,5.998,.272,11.59,cream);
   base.box(0,y-.68,-8.95,16.112,1.16,11.42,0xe4d8c3);
   base.box(0,y-.354,-1.775,16.85,.151,3.239,cream);
   for(const x of [-7.4,-3.8,3.8,7.4])base.box(x,y-1.457,-2.216,.326,2.142,2.04,cream);
   terraceScreen(base,y);
   finishRoof(finish(base,groups[tier].parent));
   b.box(11.09,y+1.776,-8.63,5.05,3.66,11.59,pillar);
   b.box(11.09,y+3.632,-8.63,5.24,.23,11.92,cream);
   for(const x of [9.66,11.08,12.51]){
    b.box(x,y+1.77,-2.78,1.28,2.76,.141,ink);
    for(let j=0;j<13;j++)b.box(x,y+.62+.19*j,-2.68,1.164,.128,.128,wood)
   }
   b.box(0,y-.223,-8.59,17.28,.423,11.77,cream);
   b.box(0,y-.17,-1.775,16.82,.317,3.239,cream);
   b.box(0,y-.042,-1.775,16.83,.082,3.208,wood);
   b.box(0,y-.063,-.155,16.92,.119,.14,wood);
   penthouse(b,groups[tier],y);
   b.box(0,y+4.31,-8.63,17.72,.28,11.83,cream);
   for(let i=-3;i<=3;i++)b.box(i*2.32,y+4.091,-8.56,.139,.204,11.91,wood);
   rail(b,0,y,-.219,16.71,ink);
   for(const side of [-1,1]){
    for(const z of [-1.756,-3.12])b.box(8.355*side,y+.515,z,.079,1.03,.079,ink);
    for(const h of [.21,.47,.73,1])b.box(8.355*side,y+h,-1.669,.087,.056,2.899,h===1?wood:ink)
   }
   // The cornice meets the existing roof with no gap under the slab.
   
   b.box(0,y-1.199,-8.924,16.53,.12,11.31,wood);

   finishRoof(finish(b,groups[tier]))
  }
 }
 refresh?.()
}
export function housesView(scene,{signal,refresh,modelURL=new URL('villas5164.bin',import.meta.url)}={}){
 const root=new T.Group(),groups={},originals={};let dead=false;
 root.position.z=-27.4;root.name='Boardwalk · Homes';scene.add(root);
 boulevard(root);
 for(const [tier,x,name,tint] of lots){
  const g=groups[tier]=new T.Group();g.position.x=x;g.name=name;root.add(g);
  originals[tier]=[null,bungalow,cottage,villa][tier](g);
  board(g,tier,name,tint)
 }
 const ready=modelURL?replaceFacades(modelURL,signal,originals,groups,refresh,()=>dead)
  .then(()=>!dead&&!signal?.aborted,()=>false):Promise.resolve(false);
 // The fallback shells have different stoops from the licensed houses.
 // Coordinates refer to the centre of the actual entrance on each model.
 function entrance(tier){
  const packed=!originals[tier].parent;
  const [x,y,z]=packed?[[0,0,0],[0,.5,-2.411],[0,.5,-2.64],[0,.6,-3.052]][tier]:
   tier===1?[-1.64,.18,-2.39]:tier===2?[0,.26,-2.39]:[0,.48,-1.12];
  return {x:groups[tier].position.x+x,y,z:root.position.z+z,packed}
 }
 // The public wire only carries x/z and facing. Interpret those coordinates
 // using the actual upper balcony in the model loaded on this client.
 function railPoint(p){
  const depth=Math.max(0,Math.min(1,(-27.18-p.z)/3.17));
  const x=Math.max(-8.41,Math.min(8.41,p.x))*.735;
  return !originals[3].parent?
   {x:p.x*.96,y:penthouseDeck,z:root.position.z-.56-1.97*depth}:
   {x,y:9.67,z:root.position.z-2.28-.22*depth}
 }
 return {groups,ready,entrance,railPoint,dispose(){if(dead)return;dead=true;dispose(root)}}
}


// Walk the actual player rig into a short vestibule on the facade. The
// opening is deeper than the final stride, so the cut happens inside the
// threshold before the actor can touch the solid backing of the model.
export function walkIn(env,block,tier,dogs){
 const {cam,player,root,scene}=env;
 const door=block.entrance(tier),{x,y,z}=door;
 const start=tier===3?-25.23:-26.53,depth=door.packed?.58:tier===3?.83:1.06;
 const step=door.packed?(tier===1?-28.9:-28.64):(tier===1?-28.64:-28.58);
 const rise=door.packed?z+depth+.48:tier===3?-.69-27.4:step;
 const height=tier===2&&door.packed?2.32:tier===3?2.54:2.42;
 // Oversized headwear ends the exterior shot just before the porch beam.
 const tall=player.model.clearance+.025>height;
 const end=tall?rise+.5:z+.51,speed=2.85,duration=(start-end)/speed;
 const vestibule=new T.Group(),fixed=batch(),panels=[];
 vestibule.name='Front door';vestibule.position.set(x,y,z);scene.add(vestibule);
 const w=tier===3?.92:tier===2&&door.packed?.585:.703;
 const paint=tier===2?0x136971:0x8b4427;
 fixed.box(0,height/2,0,w*2,height,.044,0x0a1a28);
 fixed.box(0,height+.054,depth/2,w*2+.18,.108,depth+.12,cream);
 fixed.box(0,0,depth/2,w*2+.1,.025,depth,wood);
 if(tier===3&&!door.packed)for(let j=0;j<3;j++)fixed.box(0,-.08-j*.16,depth+.135+.25*j,2.4,.16,.3,cream);
 for(const side of [-1,1]){
  fixed.box(side*(w+.038),height/2,depth*.5,.076,height,depth,slate);
  fixed.box(side*(w+.046),height/2,depth,.096,height,.092,cream);
  const panel=new T.Group(),b=batch(),X=-side*w/2;
  vestibule.add(panel);panels.push(panel);
  panel.position.set(side*w,0,depth+.052);
  b.box(X,height/2,0,w-.006,height,.072,paint);
  b.box(X,height*.715,.042,w*.82,height*.46,.011,gold);
  for(const j of [-1,1])for(const k of [-1,1])
   b.box(X+j*w*.194,height*(.716+.108*k),.053,w*.351,height*.202,.014,0x2b5063);
  b.box(X,height*.235,.047,w*.77,height*.36,.034,0xb16b44);
  b.box(X,height*.235,.068,w*.685,height*.328,.018,paint);
  b.box(-side*(w-.097),1.08,.105,.055,.33,.069,gold);
  b.mesh(panel)
 }
 fixed.mesh(vestibule);
 const shade=document.createElement('div');
 shade.style.cssText='position:absolute;inset:0;pointer-events:none;background:#071d2b;opacity:0';
 root.append(shade);
 let clock=0;
 const smooth=t=>t<0?0:t>1?1:t*t*(3-2*t);
 function frame(dt){
  clock+=dt;
  if(clock>=duration||block.entrance(tier).packed!==door.packed)return false;
  const phase=clock/duration,at=start-speed*clock;
  const groundAt=q=>y*(door.packed?smooth((z+(tier===3?2.6:1.6)-q)/(tier===3?1.32:1)):tier===3?smooth((z+depth+.9-q)/.85):smooth((step+.26-q)/.42));
  const ground=groundAt(at);
  const swing=smooth((phase-.12)/.42)*1.5;
  panels[0].rotation.y=-swing;panels[1].rotation.y=swing;
  player.pivot.visible=true;player.pivot.position.set(x,ground,at);player.pivot.rotation.y=Math.PI;
  player.spot.position.y=.024;
  // Approach single file through narrow posts. The dog follows the same
  // ground profile half a stride behind its owner, including villa steps.
  const tail=at+1.02;
  dogs.walkIn(dt,x-.47*(1-smooth((phase-.36)/.39)),groundAt(tail),tail,speed);
  const lean=cam.aspect<.9?.36:.83;
  cam.position.set(x-lean*(1-.54*phase),1.64+.17*ground,at+3.2+.68*phase);
  cam.lookAt(x,1.18+.65*ground,at-.65);cam.updateMatrixWorld();
  shade.style.opacity=String(smooth((phase-.85)/.15));
  return true
 }
 return {frame,speed,dispose(){
  dogs.finishEntry();dispose(vestibule);shade.remove()
 }}
}
