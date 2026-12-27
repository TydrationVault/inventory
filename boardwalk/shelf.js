import {collectible,freeRoom} from './coast-rooms.js';
import {batch} from './tackle.js?v=2612271115';
import * as T from './three.js?v=18a1fb25';
const ink=0x092b44, gold=0xffbb40, light=0xffeda0, cyan=0x51ede6, jade=0x158083, coral=0xff684d, blue=0x398fee, white=0xfff9db;
const tau=Math.PI*2;
export function shelves(parent,X,z){
 const group=new T.Group();group.name='Pier Supply';parent.add(group);
 let last='',motion=[];
 function clear(){
  motion=[];
  freeRoom(group);
  group.clear()
 }
 function make(key,side){
  const part=new T.Group();part.position.set(-X+.327,1.56,z+side*1.29);part.rotation.y=Math.PI/2;
  group.add(part);part.name=key;
  const a=batch(),b=batch();
  const disc=(x,y,z,r,t,c)=>a.tube(x,y,z,x,y,z+t,r,r,c,24);
  const ring=(obj,r,z,t,c,f=p=>[Math.cos(p)*r,Math.sin(p)*r,z])=>{
   for(let i=0;i<32;i++)obj.tube(...f(i*tau/32),...f((i+1)*tau/32),t,t,c,5)
  };
  const dot=(obj,x,y,z,r,c)=>obj.tube(x,y,z-r*.65,x,y,z+r*.65,r,r*.75,c,12);
  a.box(0,-.035,0,.81,.068,.47,ink);a.box(0,-.03,.235,.8,.016,.014,gold);
  for(const i of [-1,1])a.tube(i*.29,-.206,-.2,i*.29,-.065,.146,.02,.017,gold);
  // Laminated front edge, stepped brass feet and mounting rosettes.
  a.box(0,-.011,0,.814,.019,.472,0x98512f);
  a.box(0,-.004,.222,.806,.009,.013,light);
  for(const i of [-1,1]){
   a.box(i*.29,-.157,-.199,.065,.205,.029,ink);
   disc(i*.29,-.214,-.187,.02,.018,gold);
   disc(i*.29,-.105,-.187,.02,.018,gold)
  }
  let lift=0,animate;
  if(key==='radio'){
   a.box(0,.19,0,.68,.35,.255,ink);a.box(0,.19,.131,.657,.317,.02,jade);
   a.box(0,.365,0,.68,.025,.255,gold);a.box(0,.478,0,.36,.04,.064,ink);
   for(const i of [-1,1]){
    a.box(i*.16,.42,0,.039,.12,.06,ink);
    [gold,ink,0x365270,ink,cyan].forEach((color,j)=>disc(i*.197,.19,.14+.012*j,[.124,.113,.093,.071,.047][j],.013,color))
   }
   a.tube(.254,.37,-.04,.37,.65,-.07,.009,.005,white);
   a.box(0,.21,.156,.114,.16,.035,ink);
   for(const x of [-.034,.034])disc(x,.33,.144,.018,.018,gold);
   for(let j=0;j<4;j++)a.box(0,.255+j*.011,.175,.079,.004,.005,white);
   for(let i=-2;i<=2;i++)b.box(i*.019,.029+Math.abs(i)*.008,.179,.012,.058+Math.abs(i)*.016,.012,i?gold:coral);
   lift=.151;animate=(m,t)=>m.scale.y=.87+.26*Math.sin(6*t)
  }else if(key==='wheel'){
   lift=.37;
   for(const i of [-1,1])a.tube(i*.194,.01,-.065,0,lift,-.065,.026,.02,jade);
   a.tube(0,lift,-.084,0,lift,.084,.041,.05,gold);
   ring(b,.268,0,.013,coral);ring(b,.209,0,.008,gold);
   for(let i=0;i<10;i++){
    const p=tau*i/10,x=Math.cos(p)*.265,y=Math.sin(p)*.265;
    b.tube(0,0,0,x,y,0,.006,.006,white);
    dot(b,x,y,.034,.041,[cyan,coral,light,blue,white][i%5])
   }
   animate=(m,t)=>m.rotation.z=t*.62
  }else if(key==='orbit'){
   lift=.323;disc(0,lift,-.1,.079,.078,gold);a.tube(0,0,-.121,0,lift,-.121,.019,.019,ink);
   for(const i of [1,2,3]){
    const r=.04+i*.077;ring(b,r,0,.004,light);dot(b,r*Math.cos(i*4),r*Math.sin(i*4),0,.018+i*.007,[0,cyan,coral,blue][i])
   }
   animate=(m,t)=>{m.rotation.z=-.58*t;m.rotation.x=.42*Math.sin(.2*t)}
  }else if(key==='jelly'||key==='pearl'){
   const pearl=key==='pearl';lift=pearl?.393:.44;
   a.tube(0,0,0,0,.063,0,.198,.18,gold,24);
   if(pearl)a.tube(0,.08,0,0,.18,0,.101,.211,jade,24);
   else a.tube(0,.045,0,0,.46,0,.026,.026,white);
   b.tube(0,-.008,0,0,.11,0,pearl?.121:.176,.095,pearl?white:cyan,24);
   b.tube(0,.108,0,0,.15,0,.096,.038,pearl?light:white,20);
   if(pearl)b.tube(0,-.116,0,0,0,0,.065,.12,0xa8ddff,24);
   for(let i=0;i<8;i++){
    const x=Math.sin(i*tau/8)*.139,z=Math.cos(i*tau/8)*.139;
    if(pearl)dot(b,x,-.112+.06*Math.cos(i),z,.018,cyan);
    else b.tube(x,0,z,x*.73,-.2-.052*Math.sin(i*3),z*.74,.017,.006,i%2?0xf5a3ff:cyan)
   }
   animate=(m,t)=>{m.position.y=lift+.034*Math.sin(2.25*t);m.rotation.y=t*.95}
  }else if(key==='sun'){
   lift=.325;disc(0,lift,-.08,.158,.047,coral);disc(0,lift+.02,-.031,.133,.033,gold);
   for(let i=0;i<3;i++)a.box(0,.124+i*.045,.078,.45-i*.044,.018,.015,cyan);
   for(let i=0;i<16;i++){
    const x=Math.cos(i*tau/16),y=Math.sin(i*tau/16);
    b.tube(x*.187,y*.187,0,x*.27,y*.27,0,.013,.008,light)
   }
   animate=(m,t)=>m.rotation.z=.43*t
  }else if(key==='sail'){
   lift=.152;a.box(0,.07,0,.525,.089,.174,jade);
   b.tube(0,0,0,0,.469,0,.01,.01,gold);
   b.tri([-.015,.435,0],[-.222,.071,0],[-.015,.071,.038],cyan);
   b.tri([.022,.38,0],[.216,.079,0],[.022,.079,.035],white);
   b.tube(0,-.052,0,0,.042,0,.184,.256,blue,8);
   animate=(m,t)=>m.rotation.z=.115*Math.sin(2*t)
  }else if(key==='crown'){
   a.tube(0,0,0,0,.514,0,.023,.024,gold);
   b.tube(0,.03,0,0,.08,0,.218,.217,jade,24);
   b.tube(0,.428,0,0,.601,0,.255,.021,coral,16);dot(b,0,.62,0,.045,gold);
   for(let i=0;i<8;i++){
    const x=.177*Math.sin(i*tau/8),z=.177*Math.cos(i*tau/8);
    b.tube(x,.077,z,x,.439,z,.007,.007,gold);
    dot(b,x,.188+.03*Math.sin(i),z,.052,i%2?cyan:light);
    b.tri([x*1.47,.426,z*1.47],[x*1.32-z*.59,.426,z*1.32+x*.59],[0,.619,0],white)
   }
   animate=(m,t)=>m.rotation.y=.96*t
  }
  a.mesh(part);const moving=b.mesh(part,true);moving.position.y=lift;
  collectible(part,'metal');motion.push(t=>animate?.(moving,t))
 }
 return {set(e){
  const id=[e.art,!!e.radio].join(':');if(last===id)return;
  last=id;clear();if(e.art)make(e.art,-1);if(e.radio)make('radio',1)
 },tick(t){for(const fn of motion)fn(t)},dispose(){clear();group.removeFromParent()}}
}
