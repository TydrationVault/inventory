import {deckWidth} from "./cruiser-arc52.js";
// Four-seat, walk-through launch. Local v points toward the bow, u to port.
// The same metre-based hull frame drives the model, hands, seats and swimming.
import * as T from './three.js?v=18a1fb25';
import {batch} from './tackle.js?v=2612271115';
import {crossWake683} from './impact683.js';
import {wakeAt683} from './tube-path675.js';
import {waterHeight,surfFace,roomTime518} from './waves518.js';
import {rideWater,clearWater,swimLane24} from './seas.js';

export const berths682=[
 {x:-35.8,z:75.525,yaw:Math.PI/2,dock:{x:-35.8,z:72.35,y:.86}},
 {x:-50,z:94.575,yaw:-Math.PI/2,dock:{x:-50,z:91.4,y:.86}}
];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),sat=x=>clamp(x,0,1);
const {abs,sin,cos,hypot,PI}=Math,deckY=.595;
const chairs=[[-.793,.018],[.793,.018],[-.793,-1.92],[.793,-1.92]];
function local(b,x,z){
 const c=cos(b.yaw),s=sin(b.yaw);
 return {u:(x-b.x)*c-(z-b.z)*s,v:(x-b.x)*s+(z-b.z)*c}
}
function globalPoint(b,u,v){
 const c=cos(b.yaw),s=sin(b.yaw);
 return {x:b.x+u*c+v*s,z:b.z-u*s+v*c}
}
// Probe the chines and keel at the waterline. rideWater already reserves
// 78 cm around the low docks. The slender bow clears corners first.
const hull=[[-2.82,.62],[-1.61,.68],[-.34,.68],[.93,.67],[2.1,.5],[2.85,.21],[3.23,0]];
function fits(x,z,yaw,others,b){
 const c=cos(yaw),s=sin(yaw);
 for(const [v,width] of hull){
  const X=x+v*s,Z=z+v*c;
  if(!rideWater(X-width*c,Z+width*s,'boat')||width&&!rideWater(X+width*c,Z-width*s,'boat'))return false;
  for(const o of others){
   if(!o||o===b||b.berth!=null&&b.berth===o.berth||abs(X-o.x)>5||abs(Z-o.z)>5)continue;
   const p=local(o,X,Z);
   if(hypot(p.u,p.v-clamp(p.v,-2.35,2.6))<width+1.91)return false
  }
 }
 return true
}
const toward=(x,target,amount)=>x+clamp(target-x,-amount,amount);
const breaker683={};
function heave683(b,h,dx,dz,t){
 const vx=dx/h,vz=dz/h;
 crossWake683(b,vx,vz,h);
 const lip=surfFace(b.x,b.z,t,breaker683),across=vz-lip.slope*vx;
 let release=0;
 if(lip.height>.5&&b.previous683<0&&lip.offset>=0&&lip.offset<1&&across>4)
  release=across*.24*Math.min(1,lip.height/1.35);
 b.previous683=lip.offset;
 if(b.kick683>3)release=Math.max(release,.295*b.kick683);
 const f=frame(b,t),floor=f.floor;
 // Ballistic motion is in world metres, independent of the falling wave.
 // Blend out the water slope as the last chine leaves the crest.
 b.cool6812=Math.max(0,(b.cool6812||0)-h);
 if(release&&!b.cool6812&&!b.lift){
  b.up683=Math.min(4.65,release);
  b.alt683=floor;b.cool6812=.55
 }
 if(b.lift||b.up683){
  const vy=b.up683||0;
  b.alt683=(b.alt683??floor+(b.lift||0))+(vy-4.905*h)*h;
  b.lift=Math.max(0,b.alt683-floor);
  b.up683=vy-9.81*h;
  if(!b.lift){
   // Absorb downward velocity over a short, damped settling stroke.
   f.entry=clamp(b.up683,-5,0);f.since=0;
   b.up683=0;b.cool6812=.28
  }
 }
 const tilt=-Math.atan2(b.up683||0,abs(b.speed)+3)*.76;
 b.trim=(b.trim||0)+(tilt-(b.trim||0))*(-Math.expm1(-h*10));
 if(!tilt&&abs(b.trim)<.0001)b.trim=0
}
export function drive682(b,dt,steer,gas,brake,others=[]){
 // Fixed maximum distance per substep even on a slow mobile frame.
 let remain=clamp(dt,0,.2);
 steer=clamp(+steer||0,-1,1);
 gas=sat(+gas||0);brake=sat(+brake||0);
 const epoch=roomTime518()%86400;
 while(remain>1e-8){
  const h=Math.min(remain,1/120);remain-=h;
  const ox=b.x,oz=b.z,old=b.speed||0;
  const target=brake?gas?0:-4.5*brake:17*gas;
  const accel=old*target<0||brake&&old>0?12.5:target===0?5.9:target<0?3.25:6.8;
  const grip=1-.88*sat((b.lift||0)/.27);
  const speed=b.speed=toward(old,target,accel*h*grip);
  b.steer=(b.steer||0)+(steer-(b.steer||0))*(-Math.expm1(-h*(steer?8:10)));
  if(!steer&&abs(b.steer)<.001)b.steer=0;
  const rate=(.55+.64*sat(abs(speed)/4))*(1-.22*sat(abs(speed)/17));
  const turn=rate*b.steer*h*grip*(speed<-.03?1:-1);
  const next=b.yaw+turn;
  const mid=b.yaw+turn*.5,travel=(old+speed)*.5*h;
  let dx=sin(mid)*travel,dz=cos(mid)*travel;
  if(fits(b.x+dx,b.z+dz,next,others,b)){
   b.yaw=next;b.x+=dx;b.z+=dz;heave683(b,h,dx,dz,epoch-remain);continue
  }
  // Glide along a quay and keep the rudder alive in a tight slip.
  if(turn&&fits(b.x,b.z,next,others,b))b.yaw=next;
  dx=sin(b.yaw)*speed*h;dz=cos(b.yaw)*speed*h;
  if(fits(b.x+dx,b.z+dz,b.yaw,others,b)){b.x+=dx;b.z+=dz;heave683(b,h,dx,dz,epoch-remain);continue}
  const slideX=abs(dx)>.00001&&fits(b.x+dx,b.z,b.yaw,others,b);
  const slideZ=abs(dz)>.00001&&fits(b.x,b.z+dz,b.yaw,others,b);
  if(slideX&&(!slideZ||abs(dx)>=abs(dz)))b.x+=dx;
  else if(slideZ)b.z+=dz;
  b.speed=slideX||slideZ?speed*Math.exp(-4.9*h):0;
  heave683(b,h,b.x-ox,b.z-oz,epoch-remain)
 }
}
// Average wave samples along the keel for heave and pitch. All the riders
// get the same local-to-world transform as the deck, including banking.
// The driver, passengers and hull reuse one sample of the same deck.
const frames683=new WeakMap();
// Keep the same spring history when a network snapshot replaces a hull.
export function carryHull6812(from,to){
 const f=frames683.get(from);
 if(f)frames683.set(to,f)
}
const sea683=(x,z,t)=>waterHeight(x,z,t)+wakeAt683(x,z);
function frame(b,t=roomTime518()%86400){
 const c=cos(b.yaw),s=sin(b.yaw);
 let f=frames683.get(b);
 if(!f){f={attitude:new T.Group()};frames683.set(b,f)}
 if(f.x===b.x&&f.z===b.z&&f.yaw===b.yaw&&f.speed===b.speed&&f.steer===b.steer&&f.lift===b.lift&&f.trim===b.trim&&Math.abs(f.t-t)<1/300)return f;
 const dt=t-f.t;
 f.x=b.x;f.z=b.z;f.t=t;f.yaw=b.yaw;f.speed=b.speed;f.steer=b.steer;f.lift=b.lift;f.trim=b.trim;
 const h=(u,v)=>sea683(b.x+c*u+s*v,b.z-s*u+c*v,t);
 const bow=h(0,2.35),aft=h(0,-2.35),centre=h(0,0);
 const plane=sat((b.speed||0)/12),pitch=clamp(Math.atan2(aft-bow,4.7),-.31,.31)-.065*plane;
 const roll=clamp(Math.atan2(h(1,0)-h(-1,0),2)*.6,-.19,.19)+.154*(b.steer||0)*plane;
 const floor=Math.max(.50*centre+.25*(bow+aft),centre-.32)+plane*.10;
 // A low pass over the keel samples attenuates short chop without
 // filtering the ballistic trajectory or evaluating it once per rider.
 const k=dt>=0&&dt<.4?-Math.expm1(-dt*17):1;
 f.floor=k===1?floor:f.floor+(floor-f.floor)*k;
 f.pitch=k===1?pitch:f.pitch+(pitch-f.pitch)*k;
 f.roll=k===1?roll:f.roll+(roll-f.roll)*k;
 const contact=1-sat((b.lift||0)/.63);
 f.attitude.rotation.set(f.pitch*contact+(b.trim||0),b.yaw,f.roll*contact,'YXZ');
 f.rot=f.attitude.quaternion;
 if(f.entry){
  f.since+=clamp(dt,0,.5);if(f.since>.48)f.entry=0
 }
 const sink=f.entry?f.entry*f.since*Math.exp(-f.since*12):0;
 f.y=f.floor+(b.lift||0)+sink;
 return f
}
export function deck682(b,u,v){return hullPoint682(b,u,deckY,v)}
export function alignHull682(pivot,b,yaw){
 pivot.quaternion.copy(frame(b).rot);pivot.rotateY(yaw)
}
export function hullPoint682(b,u,y,v){
 const f=frame(b);
 const p=new T.Vector3(u,y,v).applyQuaternion(f.rot);
 return {x:b.x+p.x,y:f.y+p.y,z:b.z+p.z,yaw:b.yaw}
}
export function seat682(b,i){
 return deck682(b,...chairs[i])
}
export function poseBoat682(a,b,i){
 const f=frame(b),[u,v]=chairs[i];
 // Parent restores the actor transform after the frame. Bank shoulders,
 // hands and shoes with the hull so none of them trail behind on a turn.
 a.pivot.quaternion.copy(f.rot);
 a.position.set(u,deckY,v).applyQuaternion(f.rot);
 a.position.x+=b.x;a.position.y+=f.y;a.position.z+=b.z;
 a.face=PI-b.yaw;
 if(a.spot)a.spot.visible=false;
 if(!a.model?.group)return;
 const model=a.model,data=model.group.userData,old=data.mount673;
 data.mount673={tubeDrive:true,wheel23:i===0,bank:i===0?(b.steer||0)*.083:0};
 try{
  model.surf?.('idle',0);model.update(0,0,0);
 }finally{
  if(old===undefined)delete data.mount673;
  else data.mount673=old
 }
}
// Open aft and forward decks, with a clear centre aisle between the seats.
// Keep the collision envelopes and the visible pedestal/console pairs together.
export function deckMove682(b,p,dt,dx,dz){
 const c=cos(b.yaw),s=sin(b.yaw);
 const du=(c*dx-s*dz)*dt,dv=(s*dx+c*dz)*dt;
 const count=Math.max(1,Math.ceil(hypot(du,dv)/.078));
 for(let j=0;j<count;j++){
  const w=deckWidth(p.v),v=clamp(p.v+dv/count,-3.235,2.889);
  p.u=clamp(p.u+du/count,-w,w);
  const width=deckWidth(v);
  if(abs(p.u)<=width+.001||width>.25){
   p.u=clamp(p.u,-width,width);p.v=v
  }
 }
 return deck682(b,p.u,p.v)
}
export function board682(b,x,z){
 const {u,v}=local(b,x,z);
 if(abs(b.speed||0)>.8||!Number.isFinite(u+v))return null;
 const w=1.34-.27*Math.max(0,v-1.38)-.45*Math.max(0,v-2.52);
 if(hypot(Math.max(0,abs(u)-Math.max(.13,w)),v-clamp(v,-3.32,3.46))>2.12)return null;
 return {u:0,v:v>1.19?1.57:v< -2.3?-2.713:-.875}
}
// Sea side of the swim platform in the same local frame as the hull.
// Rung heights mark the rubber tread surfaces, not the metal cores.
export const stern682={u:-.657,v:-3.54,platform:-3.16,water:-4.07,railU:-.964,
 grip:[[.728,-3.585],[1.280,-3.528],[1.335,-3.467],[1.335,-3.082]],
 rungs:[.510,.272,.034,-.204]};
export function ladderNear682(b,x,z){
 if(!board682(b,x,z))return false;
 const {u,v}=local(b,x,z),l=stern682;
 return v<l.v-.06&&hypot(u-l.u,v-l.water)<=.96
}
export function swimExit682(b,u,v,others=[]){
 if(!Number.isFinite(b.x+b.z+b.yaw)||abs(b.speed||0)>.8||b.lift>.01)return null;
 const l=stern682;
 // Test the path as well as the endpoint. Never release a swimmer into
 // a pier edge, a moored hull, or beyond the room's reboarding envelope.
 function clear(x,z){
  if(z<=62||!clearWater(x,z)||!swimLane24(x,z))return false;
  return !others.some(o=>{
   if(!o||b===o||b.berth!=null&&b.berth===o.berth)return false;
   const q=local(o,x,z);
   return abs(q.u)<1.79&&q.v> -3.97&&q.v<4.04
  })
 }
 for(const offset of [0,-.21,.21,-.38,.38]){
  let p;
  for(let j=0;j<=4;j++){
   p=globalPoint(b,l.u+offset*j/4,l.v-.19+(l.water-l.v+.19)*j/4);
   if(!clear(p.x,p.z)){p=null;break}
  }
  if(p)return p
 }
 return null
}
// Layered deep-V hull. Stations describe the flared sheer, broad waterline
// aft, and the narrower bow knuckle, from transom to stem.
const stations=[
 [-2.91,1.19,.91],[-2.61,1.316,.922],[-1.64,1.382,.938],[-.42,1.414,.959],
 [.84,1.413,.982],[1.59,1.338,1.018],[2.19,1.194,1.052],[2.75,.956,1.106],
 [3.13,.714,1.143],[3.44,.395,1.164],[3.66,.026,1.175]
];
const gel=0xfff7e5,white=0xfffefb,navy=0x0b233b,dark=0x081422,
 chrome=0xc8e2e7,steel=0x6e9ba8,wood=0x9e5633,leather=0xd89f67;
function bar(g,p,q,r,color=chrome,n=6){
 g.tube(...p,...q,r,r,color,n)
}
function ring(g,x,y,z,r,d,tint,parts=20){
 const p=a=>[x+r*sin(a),y+r*cos(a),z];
 for(let i=0;i<parts;i++)bar(g,p(i*2*PI/parts),p((i+1)*2*PI/parts),d,Array.isArray(tint)?tint[i%tint.length]:tint)
}
// Chamfered bolsters. The piping and contrasting welt follow the cushion.
function cushion(g,x,y,z,w,h,d,col,trim,vertical=false){
 const section=(t,shrink)=>{
  const a=w/2-shrink,b=(vertical?h:d)/2-shrink,s=Math.min(.081,a*.5,b*.5);
  return [[-a,-b+s],[-a+s,-b],[a-s,-b],[a,-b+s],[a,b-s],[a-s,b],[-a+s,b],[-a,b-s]]
   .map(([u,v])=>vertical?[x+u,y+v,z+t]:[x+u,y+t,z+v])
 };
 const span=(vertical?d:h)*.5;
 const layers=[[-span,.038],[-span*.48,0],[span*.32,0],[span*.54,0],[span,.043]];
 let prev;
 for(const [j,[t,s]] of layers.entries()){
  const row=section(t,s);
  for(let i=0;i<8;i++){
   const k=(i+1)%8;
   if(prev)g.panel(prev[i],prev[k],row[k],row[i],j===3?trim:col);
   if(!j||j===4)g.tri(row[i],row[k],vertical?[x,y,z+t]:[x,y+t,z],col)
  }
  prev=row
 }
}
function hullArt(g,trim){
 const section=([v,w,y],side)=>{
  const edge=w*side;
  return [[0,-.53,v-.135],[edge*.716,-.26,v-.085],[edge*.91,.018,v-.047],
   [edge*.954,.256,v-.019],[edge*.98,y-.384,v],[edge*.983,y-.341,v],
   [edge*.987,y-.268,v],[edge*.99,y-.248,v],[edge*.993,y-.139,v],
   [edge*1.012,y-.119,v],[edge*1.012,y-.057,v],[edge,y,v],
   [side*Math.max(0,w-.147),y-.009,v],[side*Math.max(0,w-.17),deckY-.01,v],[0,deckY-.01,v]]
 };
 const shades=[dark,navy,trim,trim,white,navy,leather,gel,chrome,navy,white,gel,gel,wood];
 for(const side of [-1,1]){
  let prev;
  for(const [idx,S] of stations.entries()){
   const row=section(S,side);
   for(let k=0;k<shades.length;k++){
    if(prev)g.panel(prev[k],prev[k+1],row[k+1],row[k],shades[k]);
    if(!idx||idx===stations.length-1){
     const a=row[k],b=row[k+1];
     g.panel(a,b,[0,b[1],b[2]],[0,a[1],a[2]],shades[k])
    }
   }
   prev=row
  }
 }
 // Edge-to-edge teak planks, cut to the hull rather than painted on a box.
 const width=v=>{
  const i=stations.findIndex(p=>p[0]>=v);
  if(i<1)return 1.08;
  const [z,w]=stations[i-1],[end,cap]=stations[i];
  return Math.max(.018,w-.156+(cap-w)*(v-z)/(end-z))
 };
 for(let i=0;i<48;i++){
  const a=-2.909+i*.133,b=a+.126,w=width(a),f=width(b);
  g.panel([-w,deckY,a],[w,deckY,a],[f,deckY,b],[-f,deckY,b],[0xcf9358,0xc48247,0xd39b63,0xbf7f49,0xc98b54][i%5])
 }
 for(const s of [-1,1]){
  // Recessed gunwale, inset step lights and polished deck cleats.
  g.box(s*1.248,.741,-.537,.056,.211,2.8,navy);
  g.box(s*1.213,.773,-.537,.021,.026,2.73,trim);
  for(const v of [-2.47,-.755,1.46]){
   const h=v>0?1.015:v< -1?.93:.957;
   const u=s*(v>0?1.251:v< -1?1.23:1.323);
   g.box(u,h+.015,v,.107,.024,.282,steel);
   g.box(u,h+.063,v,.065,.034,.292,chrome);
   for(const t of [-.067,.067])g.box(u,h+.043,v+t,.046,.057,.042,chrome)
  }
  // Guard rails follow the rising sheer and leave a step-in boarding gap.
  let prev;
  for(const [v,w,h] of stations.slice(4)){
   const u=Math.max(.018,w-.078)*s,P=[u,h+.21,v];
   if(prev)bar(g,prev,P,.021);
   if(v!==3.44&&v!==1.59)bar(g,[u,h-.012,v],P,.018,steel);
   prev=P
  }
  bar(g,[s*1.233,.91,-2.583],[s*1.278,1.094,-2.468],.021);
  bar(g,[s*1.278,1.094,-2.468],[s*1.31,1.094,-1.649],.021);
  bar(g,[s*1.31,1.094,-1.649],[s*1.297,.929,-1.489],.021);
  g.box(s*1.329,1.023,.837,.153,.058,.188,navy);
  g.box(s*1.34,1.068,.837,.123,.046,.121,s===1?0xf02d33:0x33eb9c)
 }
 g.box(0,.861,3.151,1.124,.546,.232,gel);
 g.box(0,1.136,3.151,.89,.032,.197,leather);
 g.box(0,.476,-3.161,2.204,.222,.65,gel);
 g.box(0,.476,-3.161,2.224,.053,.666,trim);
 for(let i=-9;i<=9;i++)g.box(i*.11,.591,-3.149,.103,.024,.589,i%2?leather:0xc07b43);
 // Closed stern lockers and a central swim step.
 for(const s of [-1,1]){
  g.box(s*.79,.735,-2.798,.697,.276,.248,gel);
  g.box(s*.79,.883,-2.798,.689,.045,.246,wood);
  bar(g,[s*.831,.694,-2.921],[s*.831,.694,-2.951],.061,steel,10)
 }
 ring(g,.747,.85,-2.973,.22,.058,[0xff5924,0xff5924,0xff5924,white,white]);
 for(const u of [-.25,.25]){
  bar(g,[u,-.136,-2.977],[u,-.136,-3.169],.079,steel);
  bar(g,[u,-.136,-3.169],[u,-.136,-3.179],.061,dark)
 }
}
// The outboard return bends back onto the swim step. Keep the other
// side clear so passengers can step off toward the centre aisle.
function swimLadder682(hull){
 const {u,v,rungs,grip,railU}=stern682;
 const p=[],rgb=[],index=[],ring=14;
 const add=(xyz,c)=>{p.push(...xyz);rgb.push(c.r,c.g,c.b)};
 function strip(base,n){
  for(let i=0;i<n;i++){
   const a=base+i,b=base+(i+1)%n;
   index.push(a,b,a+n,b,b+n,a+n)
  }
 }
 // Sweep continuous rounded bends and flared bases. The collar profile
 // seats against the planking instead of terminating above the deck.
 function rail(x,stations){
  const finish=new T.Color(0xd8e4ea),gasket=new T.Color(0x20313c);
  for(let j=0;j<stations.length;j++){
   const [y,z,r,seam]=stations[j],a=stations[Math.max(0,j-1)],b=stations[Math.min(stations.length-1,j+1)];
   const dir=Math.atan2(b[0]-a[0],b[1]-a[1]),start=p.length/3;
   for(let i=0;i<ring;i++){
    const s=r*sin(i*2*PI/ring);
    add([x+r*cos(i*2*PI/ring),y+s*cos(dir),z-s*sin(dir)],seam?gasket:finish)
   }
   if(j)strip(start-ring,ring)
  }
 }
 const flange=z=>[[.598,z,.038,1],[.605,z,.038,1],[.606,z,.037],[.609,z,.036],[.612,z,.021],[.617,z,.016]];
 function bend(a,b,c,n=6){
  return Array.from({length:n+1},(_,i)=>{
   const t=i/n,f=1-t;
   return [0,1].map(k=>a[k]*f*f+b[k]*2*t*f+c[k]*t*t).concat(.016)
  })
 }
 rail(railU,[...flange(-3.405),...bend([.651,-3.405],[.649,-3.598],grip[0]),
  ...bend(grip[1],[1.335,-3.520],grip[2]),...bend(grip[3],[1.335,-3.009],[1.262,-3.009]),...flange(-3.009).reverse()]);
 for(const s of [-1,1]){
  const x=u+s*.2185;
  rail(x,[...flange(-3.188),...bend([.619,-3.188],[.631,-3.188],[.631,-3.206],3),
   ...bend([.631,v+.051],[.631,v],[.58,v]),[.16,v,.016],[.157,v,.016],[.155,v,.014],
   [-.233,v,.014],[-.247,v,.012,1],[-.251,v,.003,1]])
 }
 // Rounded fluted extrusion with a recessed dark non-skid pad. The
 // highlighted edges remain visible through the water at an angle.
 function tread(y,detail){
  const n=detail?21:9;
  const section=detail?[[0,-.046],[0,-.041],[-.004,-.039],[-.004,-.034],[0,-.032],
   [0,-.022],[-.004,-.020],[-.004,-.015],[0,-.013],[0,-.003],[-.004,0],[-.004,.005],
   [0,.007],[0,.017],[-.004,.019],[-.004,.024],[0,.026],[0,.036],[-.004,.039],[-.004,.043],[0,.046]]:
   [[-.004,-.052],[-.001,-.05],[0,-.046],[0,.046],[-.004,.052],[-.014,.054],[-.024,.046],[-.024,-.046],[-.016,-.054]];
  const start=p.length/3,col=new T.Color(detail?0x283b46:0x99afb7);
  for(const sign of [-1,1])for(const [a,z] of section)add([u+sign*(detail?.19:.219),y+a+(detail?0:-.005),v+z],col);
  for(let i=0;i<n-(detail?1:0);i++){
   const a=start+i,b=start+(i+1)%n;
   index.push(a,b,a+n,b,b+n,a+n)
  }
  if(!detail)for(let i=1;i<n-1;i++)index.push(start,start+i+1,start+i,start+n,start+n+i,start+n+i+1)
 }
 for(const y of rungs)tread(y,false);
 const basic=index.length;
 for(const y of rungs)tread(y,true);
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
 geo.setAttribute('color',new T.BufferAttribute(Uint8Array.from(rgb,c=>Math.round(c*255)),3,true));
 geo.setIndex(index);geo.computeVertexNormals();geo.computeBoundingSphere();
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.28,metalness:.48,side:T.DoubleSide});
 const ladder=new T.Mesh(geo,mat);ladder.name='Stern ladder and boarding rail';hull.add(ladder);
 return close=>geo.setDrawRange(0,close?index.length:basic)
}

function cockpit(g,glass,trim,wheel){
 for(const [i,[x,v]] of chairs.entries()){
  // Deep bucket seats, contrast panels, sewn bolsters and polished pedestals.
  bar(g,[x,.589,v],[x,.636,v],.233,steel,12);
  bar(g,[x,.63,v],[x,.946,v],.082,chrome,10);
  cushion(g,x,.971,v,.728,.166,.602,white,trim);
  cushion(g,x,1.235,v-.277,.761,.646,.165,gel,trim,true);
  cushion(g,x,1.273,v-.367,.555,.392,.073,navy,leather,true);
  g.box(x,1.309,v-.409,.464,.028,.013,trim);
  g.box(x,1.225,v-.188,.431,.444,.016,leather);
  for(let j=0;j<5;j++)g.box(x,1.093+j*.063,v-.176,.421,.006,.01,wood);
  for(const sign of [-1,1])cushion(g,x+sign*.305,1.064,v,.118,.146,.528,leather,wood);
  if(i!==0){
   // Passenger grab bar sits at the same wrist targets as the steering wheel.
   for(const s of [-1,1])bar(g,[x+s*.253,.597,v+.44],[x+s*.253,1.438,v+.43],.019,chrome);
   bar(g,[x-.272,1.438,v+.43],[x+.272,1.438,v+.43],.026,navy)
  }
 }
 for(const s of [-1,1]){
  // Split console and a raked, lightly smoked walk-through windscreen.
  const x=s*.813;
  g.box(x,1.058,.966,.81,.927,.346,gel);
  g.box(x,1.17,1.148,.662,.51,.036,navy);
  g.box(x,1.17,1.169,.608,.454,.021,gel);
  g.box(x,1.315,1.19,.14,.031,.031,chrome);
  g.box(x,1.398,.84,.849,.287,.315,navy);
  g.box(x,1.542,.84,.872,.039,.344,trim);
  g.box(x,1.57,.84,.85,.033,.338,navy);
  const a=[s*.434,1.548,1.026],b=[s*1.233,1.548,1.026],c=[s*1.17,1.902,.697],d=[s*.434,1.902,.697],e=[s*1.278,1.04,.019];
  glass.panel(a,b,c,d,0x8ee6fa);glass.tri(b,e,c,0x6bbfd3);
  for(const [p,q] of [[a,d],[c,d],[b,c],[c,e],[e,b]])bar(g,p,q,.019,chrome);
  if(s<0){
   g.box(x,1.436,.662,.331,.192,.044,dark);
   g.box(x,1.436,.637,.294,.147,.012,0x10989d);
   for(let i=0;i<6;i++)g.box(x-.117+i*.046,1.398+.008*i,.628,.023,.026+i*.012,.008,white);
   for(const k of [-.277,.277]){
    bar(g,[x+k,1.437,.683],[x+k,1.437,.648],.086,steel,14);
    bar(g,[x+k,1.437,.648],[x+k,1.437,.643],.07,dark,14);
    bar(g,[x+k,1.437,.64],[x+k+.026,1.489,.64],.006,0xff7331);
   }
   bar(g,[-.793,1.436,.684],[-.793,1.436,.446],.044,steel);
   ring(wheel,0,0,0,.189,.024,navy,24);
   for(const a of [0,2.094,4.189])bar(wheel,[0,0,0],[.185*sin(a),-.185*cos(a),0],.014,chrome);
   bar(wheel,[0,0,-.027],[0,0,.027],.059,chrome,12);
   bar(wheel,[0,0,-.036],[0,0,-.027],.033,trim,12)
  }else{
   g.box(x,1.396,.671,.626,.191,.033,gel);
   g.box(x,1.424,.643,.131,.033,.022,steel)
  }
 }
}
// The trail is a history of the actual transom, including tight turns.
// Its foam evaporates in place once the propeller stops turning.
function makeTrail(parent){
 const W=17,L=31,geo=new T.BufferGeometry(),indices=[];
 const pos=new T.BufferAttribute(new Float32Array(W*L*3),3);
 const uv=new T.BufferAttribute(new Float32Array(W*L*2),2);
 for(let j=0;j<L;j++)for(let i=0;i<W;i++){
  const k=j*W+i;
  if(i&&j)indices.push(k-1,k-W,k,k-W-1,k-W,k-1)
 }
 geo.setIndex(indices);geo.setAttribute('position',pos);geo.setAttribute('uv',uv);
 const clock={value:0},power={value:0};
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{clock,power},
  vertexShader:`
   varying vec2 p;
   void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
  `,fragmentShader:`
   varying vec2 p;
   uniform float clock,power;
   float n(vec2 q){return fract(sin(dot(q,vec2(34.7,77.3)))*18341.529);}
   float foam(vec2 q){
    vec2 i=floor(q),f=fract(q);
    f=f*f*(3.-2.*f);
    return mix(mix(n(i),n(i+vec2(1,0)),f.x),mix(n(i+vec2(0,1)),n(i+1.),f.x),f.y);
   }
   void main(){
    vec2 ij=p*vec2(7.,3.)-vec2(0.,clock*12.);
    float noise=foam(ij)*.51+foam(ij*2.2)*.24+foam(ij*.37)*.25;
    float x=abs(p.x),y=p.y;
    float edge=abs(x-(1.15+.18*y)+.72*(noise-.5));
    float lip=1.-smoothstep(.065,.31+.036*y,edge);
    float prop=(1.-smoothstep(.22,.78+.069*y,x))*(1.-smoothstep(2.,10.,y));
    float bubble=power*smoothstep(0.,.28,y)*(1.-smoothstep(4.,17.3,y))*max(lip,prop);
    gl_FragColor=vec4(mix(vec3(.045,.56,.7),vec3(.98,1.,1.),smoothstep(.3,.64,noise)),bubble*smoothstep(.14,.68,noise));
    #include <colorspace_fragment>
   }`});
 const mesh=new T.Mesh(geo,mat);mesh.frustumCulled=false;mesh.visible=false;
 mesh.name='Cruiser · prop wash';parent.add(mesh);
 const history=[];
 return (b,t)=>{
  if(!history.length&&!(b.speed>.84))return;
  const stern=globalPoint(b,0,-2.47),s=sin(b.yaw),c=cos(b.yaw);
  const p={...stern,s,c,t};
  const d=history.length?hypot(stern.x-history[0].x,stern.z-history[0].z):0;
  if(d>4||history.length&&history[0].t>t)history.length=0;
  while(history.length&&t-history.at(-1).t>2.24)history.pop();
  if((b.speed||0)>.84&&(!history.length||d>.59)){
   history.unshift(p);if(history.length>=L)history.pop()
  }
  mesh.visible=history.length>=2&&d<4;
  if(!mesh.visible)return;
  power.value=sat(.18+(b.speed||0)/9)*(1-sat((t-history[0].t)/1.05));
  clock.value=t%128;
  let dist=0,prev=p;
  for(let j=0;j<=history.length;j++){
   const row=j?history[j-1]:p;
   dist+=hypot(row.x-prev.x,row.z-prev.z);prev=row;
   for(let i=0;i<W;i++){
    const u=(2*i/(W-1)-1)*(1.9+.216*dist);
    const x=row.x+row.c*u,z=row.z-row.s*u;
    const lift=.144*power.value*Math.exp(-((abs(u)-1.15-.18*dist)**2)/.29);
    const k=j*W+i;pos.setXYZ(k,x,waterHeight(x,z,t)+.061+lift,z);uv.setXY(k,u,dist)
   }
  }
  pos.needsUpdate=uv.needsUpdate=true;
  geo.setDrawRange(0,history.length*(W-1)*6)
 }
}

export function cruiser682(scene,signal){
 const group=new T.Group(),hull=new T.Group(),wheel=new T.Group();
 group.name='Marina • Coast launch';scene.add(group);group.add(hull);
 const g=batch(),glass=batch(),steering=batch(),trim=0x008f94;
 hullArt(g,trim);cockpit(g,glass,trim,steering);
 const body=g.staticMesh(hull);body.castShadow=body.receiveShadow=true;
 const wind=glass.staticMesh(hull);
 Object.assign(wind.material,{transparent:true,opacity:.29,depthWrite:false});
 hull.add(wheel);wheel.position.set(-.793,1.436,.444);steering.staticMesh(wheel);
 const trail=makeTrail(group),ladder=swimLadder682(hull);
 let gone=false;
 function update(b,player,light){
  if(gone)return;
  ladder(!player||hypot(player.x-b.x,player.z-b.z)<(light?10:18));
  const t=roomTime518()%86400,f=frame(b,t);
  hull.position.set(b.x,f.y,b.z);hull.quaternion.copy(f.rot);
  wheel.rotation.z=-(b.steer||0)*1.04;
  trail(b,t)
 }
 function dispose(){
  if(gone)return;
  gone=true;signal?.removeEventListener('abort',dispose);
  group.removeFromParent();
  group.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})
 }
 if(signal?.aborted)dispose();else signal?.addEventListener('abort',dispose,{once:true});
 return {update,dispose}
}
