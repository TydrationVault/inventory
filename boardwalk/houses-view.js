import {listing} from './entry-art24.js';
import {addBeachDeck,house20,basin20} from './beach-house20.js';
import {signCanvas} from './sign-resolution.js';
import {bezel,letter} from './label-art.js';
import {coastalKit} from './coast-kit.js';
import {buildHome,stoops} from './coast-homes.js';
import {coastInk,weather} from './coast-finish.js';
// Boardwalk 5.14 • Survey line z=-27.4. All house and shop geometry sits on
// the land side of the boundary. Entrances and rental boards face the sea.
import * as T from './three.js?v=18a1fb25';
import {batch} from './tackle.js?v=2612271115';
import {dispose} from './person.js?v=18cdd21ccb';

const cream=0xfff5de,pearl=0xe6edf0,slate=0x334f66,ink=0x16324b,
      gold=0xf0b459,wood=0xb37a51,pine=0x865033;
// Offset each sign toward the garden so it never hides the entrance.
// Ground floor of the private Ocean Modern interior.
// Keep the exact social coordinate system used by earlier clients.
// Raise the private deck independently of the vestibule. Its tank bottom
// must remain above the public pavement through the transparent water.
export const penthouseDeck=house20.y;
export const signOffsets=[0,-4.55,4.55,4.55];
const lots=[
 [1,43,'Starter Home',0x168283],
 [2,-43,'Cottage',0x33608c],
 [3,0,'Beach House',0x16314b]
];
function finish(b,parent){
 const m=b.mesh(parent);m.castShadow=m.receiveShadow=true;return m
}
function canvas(w,h,paint){
 const c=signCanvas(w,h);
 const g=c.getContext('2d');g.textAlign='center';g.textBaseline='middle';
 paint(g,w,h);return coastInk(c)
}
function plane(parent,mat,w,h,x,y,z){
 const m=new T.Mesh(new T.PlaneGeometry(w,h),mat);m.position.set(x,y,z);parent.add(m);return m
}
function board(lot,tier,name,tint){
 const parent=new T.Group();parent.position.x=signOffsets[tier];lot.add(parent);
 const b=batch(),{box,tube}=b;
 if(tier===3){
  // The listing remains at the original clickable height, fully in the
  // side garden. Both piers align with the existing planting cutouts.
  parent.name='Beach House · brass listing';
  for(const x of [-1.62,1.62]){
   box(x,1.55,-.307,.196,3.1,.204,pine);
   box(x,1.63,-.2,.131,2.832,.022,wood);
   box(x,.328,-.307,.285,.656,.279,slate);
   for(const h of [.655,.764,1.391,2.974,3.084])box(x,h,-.307,.256,.051,.255,gold);
   box(x,3.102,-.307,.266,.096,.261,cream);
   tube(x,3.15,-.307,x,3.298,-.307,.18,.038,gold,4)
  }
  box(0,2.18,-.268,3.23,1.301,.158,pine);
  for(const k of [-1,1]){
   box(0,2.18+k*.618,-.194,3.23,.028,.076,gold);
   box(k*1.574,2.18,-.193,.041,1.234,.079,gold)
  }
  box(0,2.912,-.294,3.651,.147,.285,ink);
  box(0,2.97,-.292,3.754,.042,.306,gold);
  box(0,2.85,-.236,3.042,.038,.147,cream);
  const face=plane(parent,canvas(864,324,(g,w,h)=>listing(g,w,h,name)),3.09,1.16,0,2.18,-.145);
  face.name='Beach House · FOR SALE';
  weather(finish(b,parent),'wood');return
 }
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
  bezel(g,w,h,8,10,'albedo',false);
  g.fillStyle='#ffdf99';g.font='bold 35px Arial';g.fillText('T I E R   '+tier,w/2,53);
  for(const x of [114,539])g.fillRect(x,51,211,3);
  g.font='900 127px Arial';g.fillStyle='#fff7e4';
  letter(g,tier===1?'FREE HOME':'FOR SALE',w/2,151,746,105,'#fff7e4',4);
  g.font='bold 65px Georgia,serif';letter(g,name,w/2,255,720,57,'#fff4ce',2);
 });
 plane(parent,mat,3.09,1.16,0,2.18,-.145);
 weather(finish(b,parent),'paint')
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
   bezel(g,w,h,6,7);
   g.fillStyle='#fff9df';g.font=['bold 106px Georgia','italic bold 106px Georgia','bold 92px Arial'][i];
   letter(g,['Bay Books','Coral & Co.','SEA GLASS'][i],w*.5,71,w*.78,90,'#fff9df',4);
   g.fillStyle='#ffda97';g.font='bold 35px Arial';letter(g,'O P E N I N G    S O O N',w*.5,149,393,33,g.fillStyle);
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
  planter(b,60.35*side,-.63,10.88)
 }
 finish(b,parent);
 shopRow(parent,-1)
}

// Build locally in both the live world and standalone preview. A delayed
// response from the old signed facade pack can no longer swap the doors,
// replace an active tour, or change a remote balcony occupant's height.
export function housesView(scene,{signal,refresh}={}){
 const root=new T.Group(),groups={},homes={};let dead=false;
 const shared=scene[Symbol.for('boardwalk.shoreKit')];
 const local=shared?null:new AbortController();
 const kit=shared||coastalKit(scene,local.signal);
 root.position.z=-27.4;root.name='Boardwalk · Homes';scene.add(root);
 boulevard(root);
 for(const [tier,x,name,tint] of lots){
  const g=groups[tier]=new T.Group();g.position.x=x;g.name=name;root.add(g);
  homes[tier]=buildHome(kit,tier,g,root.position.z,penthouseDeck,signOffsets[tier]);
  board(g,tier,name,tint)
 }
 refresh?.();
 const ready=Promise.resolve(!signal?.aborted);
 function entrance(tier){
  const {y,z}=stoops[tier];
  return {x:groups[tier].position.x,y,z:root.position.z+z,packed:true}
 }
 // The exterior uses the very same deck. Translate, never flatten or
 // scale, a guest's actual airborne position relative to the ground floor.
 const deck=new T.Group(),dy=penthouseDeck,dz=-43.59,dx=-(basin20.left+basin20.right)/2;
 deck.position.set(dx,dy,dz-root.position.z);groups[3].add(deck);
 const publicDeck20=addBeachDeck(deck,{ox:dx,oy:dy,oz:dz,facade:true});
 function railPoint(p){
  return {x:dx+p.x-house20.x,y:dy+p.y-house20.y,z:dz+p.z-house20.z}
 }
 function release(){
  if(dead)return;dead=true;
  // Atlas materials and instance buffers belong to the shared kit.
  for(const home of Object.values(homes))home.detach();
  publicDeck20.dispose();local?.abort();dispose(root)
 }
 if(local)signal?.addEventListener('abort',release,{once:true});
 return {groups,ready,entrance,railPoint,publicDeck20,panels:tier=>homes[tier].panels,dispose:release}
}

// Walk the actual player rig into a short vestibule on the facade. The
// opening is deeper than the final stride, so the cut happens inside the
// threshold before the actor can touch the solid backing of the model.
export function walkIn(env,block,tier,dogs){
 const {cam,player,root}=env;
 const door=block.entrance(tier),{x,y,z}=door;
 const {h:height,run,rise}=stoops[tier],panels=block.panels(tier);
 const start=tier===3?-25.23:-26.53;
 // Oversized headwear ends the exterior shot just before the porch beam.
 const tall=player.model.clearance+.025>height;
 const end=tall?z+1.56:z+.51,speed=2.85,duration=(start-end)/speed;
 const shade=document.createElement('div');
 shade.style.cssText='position:absolute;inset:0;pointer-events:none;background:#071d2b;opacity:0';
 root.append(shade);
 let clock=0;
 const smooth=t=>t<0?0:t>1?1:t*t*(3-2*t);
 function frame(dt){
  clock+=dt;
  if(clock>=duration||block.entrance(tier).packed!==door.packed)return false;
  const phase=clock/duration,at=start-speed*clock;
  const groundAt=q=>y*smooth((z+run-q)/rise);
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
  dogs.finishEntry();for(const panel of panels)panel.rotation.y=0;shade.remove()
 }}
}
