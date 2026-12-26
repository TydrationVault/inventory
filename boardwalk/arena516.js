import {BWPad} from './pad.js?v=430d7eecf9';
import {amount,radial} from './controls.js?v=430d7eecf9';
import * as T from './three.js?v=18a1fb25';
import {batch,signInk} from './tackle.js?v=2d9651e653';
import {person} from './person.js?v=2d9651e653';
const pi=Math.PI,tau=pi*2,V=T.Vector3,midnight=0x11182f,rim=0x384461,metal=0x798398,ice=0x63f6ff,gold=0xffc055;
const accents=[0x2477ff,0xff486a],cut=(x,a,b)=>Math.min(b,Math.max(a,x)),round=x=>Math.round(x*100)/100;
const group=(p,x=0,y=0,z=0)=>{let a=new T.Group();p.add(a);a.position.set(x,y,z);return a};
function free(o){o?.removeFromParent();o?.traverse(n=>{n.geometry?.dispose();n.material?.map?.dispose();n.material?.dispose()})}
function board(p,x,y,z,w,h,title,sub='',yaw=0,color='#ffca67',size=1024){
 const c=document.createElement('canvas');c.width=size;c.height=Math.round(size*h/w);
 const g=c.getContext('2d'),W=c.width,H=c.height;
 const plate=new T.Mesh(new T.PlaneGeometry(w,h),signInk(c));
 plate.position.set(x,y,z);plate.rotation.y=yaw;p.add(plate);
 function draw(t,l){
  const grad=g.createLinearGradient(0,0,W,H);
  grad.addColorStop(0,'#08131e');grad.addColorStop(.48,'#1e364e');grad.addColorStop(1,'#03111d');
  g.fillStyle=grad;g.fillRect(0,0,W,H);
  const main=t==='THE ARENA';
  const gold=g.createLinearGradient(0,H*.08,0,H*.69);
  ['#ffefb7','#fff6dc','#ebc77b','#b88338','#ffeab1'].forEach((v,i)=>gold.addColorStop([0,.18,.52,.85,1][i],v));
  const scale=W/H,edges=scale>2.2;
  for(let i=0;i<2;i++){
   const margin=H*(i?.057:.016);
   g.lineWidth=i?H*.006:H*.022;g.strokeStyle=i?color:gold;
   g.strokeRect(margin,margin,W-margin*2,H-margin*2)
  }
  if(main){
   for(const s of [-1,1]){
    crest(g,W/2+s*(W*.5-.48*H),H*.48,.32*H,gold)
   }
  }else if(edges)for(let s of [-1,1]){
   g.save();g.translate(W/2+s*(W*.5-.13*H),H/2);g.scale(-s*H/100,H/100);
   g.fillStyle=color;g.fill(new Path2D('M0 0L24 -6L33 0L24 6ZM0 -14L18 -17L23 -12ZM0 14L18 17L23 12Z'));g.restore()
  }
  const size=main?.498:l?.444:.544;
  g.textAlign='center';g.textBaseline='middle';
  g.font='bold '+Math.round(H*size)+'px '+(main?'Georgia,serif':'Arial,sans-serif');
  const max=W-(main?1.72:edges?1.11:.28)*H,mid=l?.43:.539;
  g.shadowBlur=6;g.shadowColor='#0009';g.fillStyle='#573720';g.fillText(t,W/2,H*(mid+.027),max);
  g.shadowBlur=0;g.fillStyle=main?gold:'#fff3d4';g.fillText(t,W/2,H*mid,max);
  if(l){
   g.font='bold '+Math.round(H*.162)+'px Arial';g.fillStyle=color;
   g.fillText(l,W/2,H*.766,max)
  }
  plate.material.map.needsUpdate=true
 }
 draw(title,sub);return {plate,g,c,draw}
}
function facade(scene){
 const f=group(scene,22,0,-27.48),b=batch(),e=batch();
 b.box(0,4.64,-8.95,17.1,9.28,17.9,0x102438);
 b.box(0,6.56,.36,14.23,3.5,.5,0x091525);
 for(let i=-35;i<=35;i++){
  b.box(i*.23,6.73,.03,.07,4.94,.1,i%3?0x17374d:0x245066);
  if(i%2===0)for(let h of [4.884,8.214])e.tube(i*.19,h,.64,i*.19,h,.73,.035,.046,0xffdf96,8)
 }
 // Broad cornices, graduated bronze reveals, clerestory and illuminated soffit.
 for(const [w,h,z] of [[17.35,9.24,.22],[15.65,9.51,.26],[10.1,9.78,.3],[8.72,10.05,.33]]){
  b.box(0,h,-9,w,.35,18+2*z,0x23475a);
  e.box(0,h+.108,z+.015,w,.064,.048,0xc79b58)
 }
 for(const s of [-1,1]){
  b.box(s*8.35,4.74,-8.88,.62,9.53,18.15,0x223852);
  for(let x of [3.04,7.94]){
   b.box(s*x,2.3,.28,.596,4.6,.72,0x112635);
   b.box(s*x,.34,.34,.787,.687,.78,0x263d49);
   b.box(s*x,.73,.34,.816,.089,.824,0xbd9148);
   for(let i=-1;i<2;i++)e.box(s*x+i*.154,2.52,.652,.05,3.41,.052,i===0?0xffeab7:0xad813d);
   if(x>7)for(let i=0;i<3;i++){
    b.box(s*(8.26-.29*i),6.61-.2*i,.25,.262,5.74-.52*i,.71,0x325160);
    e.box(s*(8.26-.29*i),6.61-.2*i,.63,.063,5.74-.52*i,.05,0xddac5f)
   }
  }
  b.box(s*1.42,1.992,.139,2.77,3.94,.236,0x313f48);
  for(let j=0;j<2;j++){
   b.tube(s*(.25+j*.061),1.08,.407,s*(.25+j*.061),1.94,.407,.033,.033,0xd7ab60,10);
   for(let h of [1.08,1.94])b.tube(s*(.25+j*.061),h,.307,s*(.25+j*.061),h,.413,.035,.035,0xf0bd75,10)
  }
  b.box(s*5.47,.41,.17,4.2,.82,.27,0x1a3143);
  e.box(s*5.47,.783,.331,4.17,.046,.046,0xb9883b);
  for(let i=-2;i<=2;i++)b.box(s*5.47+i*.963,2.48,.318,.06,3.39,.072,0x815d2e);
  for(const h of [1.21,3.66])b.box(s*5.47,h,.338,4.04,.053,.068,0xab8441);
  board(f,s*5.47,2.44,.432,3.58,1.17,s>0?'RINGSIDE':'TRAINING',s>0?'S P E C T A T O R S':'H E R O E S   /   X P',0,'#7de3ef',768)
 }
 painted(f,[0,2.04,.283],15.24,4.06,0,(g,w,h)=>{
  const glass=g.createLinearGradient(0,0,0,h);
  ['#204369','#624f74','#ffa166','#394055','#121f32'].forEach((v,i)=>glass.addColorStop([0,.38,.45,.53,1][i],v));
  g.fillStyle=glass;g.fillRect(0,0,w,h);
  for(let i=0;i<92;i++){
   const x=(17*i+11)%w,y=110+Math.sin(i*33)*14;
   g.fillStyle='#15243c';g.fillRect(x,y,15,49);
   g.fillStyle='#ffe394';g.fillRect(x+3,y+3,2,2)
  }
  g.fillStyle='#06122475';g.fillRect(0,0,w,h);
  for(let i=0;i<25;i++){
   g.fillStyle=i%3?'#b1dbfa0f':'#b9d9ff1c';g.beginPath();
   const x=i*57-62;g.moveTo(x,0);g.lineTo(x+11,0);g.lineTo(x+112,h);g.lineTo(x+87,h);g.fill()
  }
 });
 b.box(0,2,.31,.062,4.16,.041,0x93703c);
 for(const [w,h,z] of [[16.13,4.49,1.06],[10.15,4.33,1.24],[7.39,4.17,1.54]]){
  b.box(0,h,z*.5,w,.212,z,0x192b3a);e.box(0,h-.051,z,w,.051,.031,0xdeba77)
 }
 for(let i=-9;i<=9;i++){
  e.tube(i*.375,4.08,1.286,i*.375,3.995,1.286,.069,.052,0xffecc4,8)
 }
 board(f,0,6.54,.645,13.4,3.09,'THE ARENA','F I G H T   N I G H T     /     S H O R E   S T R E E T');
 board(f,0,3.42,.39,5.19,.78,'ENTER','',0,'#f0d196',512);
 b.mesh(f);e.mesh(f,true);return f
}
// Arena coordinates are in metres. Separate the fixtures without scaling
// the fighters, the seats or the avatar. Physics and peer bounds use the same plan.
const halfX=28,halfZ=30,stepX=13,stepZ=8.5,stepRun=12*.44,stepHalf=1.82,
 upperX=stepX+stepRun,upperY=12*.265,upperEnd=stepZ+stepHalf,upperStart=upperEnd-21.1,
 seatX=5.15,seatZ=14.85,counterX=7,counterZ=22.3,spawnZ=22.6,
 rowZ=17.5,rowX=11.5,firstSouth=rowZ+3*1.54,
 edgeX=upperX+1.65,north=-rowZ+1.67,south=halfZ-2.45;
const stairs=z=>Math.abs(z-stepZ)<=stepHalf-.28;
function ok(x,z,height){
 const a=Math.abs(x);
 if(a>edgeX||z<north||z>south||a<7.78&&Math.abs(z)<6.95)return false;
 if(a>seatX-.86&&a<seatX+4.9&&z>seatZ-.9&&z<seatZ+.98)return false;
 if(a>rowX-.42&&z>firstSouth-1.26)return false;
 if(Math.abs(a-counterX)<2.87&&z>counterZ-2.15&&z<counterZ+1.01)return false;
 // Enter or leave a flight only from its ends, never from its tall side.
 if(stairs(z))return height>0||a<stepX+.4;
 if(height>0)return a>=upperX+.28&&z>=upperStart+.74&&z<=upperEnd-.29;
 return a<upperX-.42
}
function elevation(x,z,height){
 return stairs(z)?upperY*cut((Math.abs(x)-stepX)/stepRun,0,1):height>0?upperY:0
}
// Cache the actual heights. A rope or a seat below the lens should not
// act like a full-height wall. Collide with the ring platform itself.
function cameraSolids(){
 const solids=[],box=(x,y,z,w,h,d)=>solids.push([x-w/2-.12,x+w/2+.12,y-.12,y+h+.12,z-d/2-.12,z+d/2+.12]);
 box(0,0,0,14.69,.96,13.07);
 box(0,0,halfZ-1,2*halfX,16,1);
 box(0,0,-rowZ-4,2*halfX,6,9.6);
 for(const s of [-1,1]){
  box(s*counterX,0,counterZ-.5,4.9,4.23,2.54);
  box(s*(seatX+2.02),0,seatZ+.08,5.02,1.38,1);
  box(s*(rowX+5.3),0,firstSouth+1.54,10.6,6,4.68);
  box(s*(upperX+3.25),0,(upperStart+upperEnd)/2,6.53,upperY,21.1);
  box(s*(upperX+4.37),upperY,(upperStart+upperEnd)/2-1.1,4.12,4,17.2);
  for(let i=0;i<12;i++)box(s*(stepX+(i+.5)*.44),0,stepZ,.46,(i+1)*.265,2*stepHalf)
 }
 return solids
}
function bowl(){
 const room=new T.Scene();room.background=new T.Color(0x0e1326);
 const light=new T.HemisphereLight(0xd6ecff,0x847e95,1.58),key=new T.DirectionalLight(0xffe5c1,1.39);
 key.position.set(-4,12,6);room.add(light,key);
 const steel=batch(),led=batch(),masks=group(room);
 const ring=group(room,0,.96,0),floor=batch();
 const markAisle=groundPaint(room,ring);
 for(const side of [-1,1]){
  steel.box((halfX-.3)*side,8,0,.42,16,2*halfZ,midnight);steel.box(0,8,(halfZ-.5)*side,2*halfX,16,.4,midnight);
  for(let i=-5;i<=5;i++){
   const x=i*4.86,z=i*5.12;
   steel.box((halfX-1)*side,7.75,z,.75,15.5,.45,rim);
   steel.box(x,7.7,(halfZ-1.05)*side,.57,15.4,.58,rim);
   for(let j=0;j<3;j++){
    steel.box(x,8.8+j*1.15,(halfZ-1)*side,4,1,.07,0x152034);
    led.box(x,8.3+j*1.15,(halfZ-1.18)*side,3.93,.047,.06,0x445e79)
   }
   for(let y of [7.45,12.35]){
    led.box((halfX-1.46)*side,y,z,.11,.07,4.52,side>0?0x4a80af:0xc99e5a);
    led.box(x,y,(halfZ-1.46)*side,4.52,.07,.09,side>0?0xc99e5a:0x4a80af)
   }
  }
  for(let j=0;j<6;j++){
   let z=side*(rowZ+j*1.54),y=j*.76;
   if(side>0&&j<3)continue;
   for(let a of [-1,1]){
    let span=side>0?10.6:16.3,x=a*(side>0?rowX+span/2:8.95);
    steel.box(x,y/2,z,span,y+.13,1.6,0x29344b);
    led.box(x,y+.081,z-side*.73,span,.052,.044,j%2?0x95744c:0x41607d)
   }
  }
  for(let i=0;i<12;i++){
   const x=side*(stepX+(i+.5)*.44),height=(i+1)*.265;
   steel.box(x,height/2,stepZ,.46,height,stepHalf*2,0x39485e);
   led.box(x-side*.215,height,stepZ,.032,.048,stepHalf*2,i%3===0?0xe7bd73:0x638ca1)
  }
  const center=(upperStart+upperEnd)/2;
  steel.box(side*(upperX+3.25),upperY-.25,center,6.53,.5,21.1,rim);
  steel.box(side*(upperX+3.25),1.42,center,5.82,3.1,20.97,midnight);
  for(let y of [2.83,3.13,4.07])led.box(side*(upperX-.08),y,center-stepHalf,.07,.06,21.1-2*stepHalf,y>4?0xc49b5a:0x4c91ab);
  for(let z=upperStart+.27;z<stepZ-stepHalf;z+=1.7)steel.box((upperX-.06)*side,3.66,z,.065,1,.07,metal);
  for(let j=1;j<4;j++){
   const x=side*(upperX+1.65+1.36*j),y=3.36+j*.68;
   steel.box(x,y-.29,center-1.1,1.39,.49,17.2,0x2e3c55);
   led.box(x-side*.65,y-.14,center-1.1,.024,.055,17,0x567a9e)
  }

 }
 for(let z of [-22,-15,-8,0,8,15,22]){
  steel.box(0,13.4,z,2*halfX-.6,.16,.25,metal);steel.box(0,14.7,z,2*halfX-.6,.16,.24,metal);
  for(let i=2-halfX;i<halfX-2;i+=2)steel.tube(i,13.4,z,i+1,14.7,z,.058,.058,rim,5),steel.tube(i+1,14.7,z,i+2,13.4,z,.058,.058,rim,5)
 }
 steel.box(0,15.6,0,2*halfX,.22,2*halfZ,0x0f1323);
 floor.box(0,-.53,0,14.6,1,13,0x141c36);
 // Trim strips follow the apron. A solid luminous slab through the middle
 // of the platform used to appear as a gold block in portrait battles.
 for(const y of [.12,.72,.84])for(const edge of [-1,1]){
  const tint=y<.8?0xc3985d:0xfbd49d;
  led.box(0,y,edge*6.514,14.682,.036,.044,tint);
  led.box(edge*7.318,y,0,.046,.036,13.071,tint)
 }
 floor.box(0,-.043,0,14.6,.084,13,0x36486a);
 corners(room,masks);
 floor.mesh(ring);
 const lamps=lighting(room,steel,led);
 for(let k of [-1,1]){
  if(k>0)board(room,0,10.23,k*(halfZ-1.64),14.8,3.36,'THE ARENA','T Y D R A T I O N     /     S H O R E   S T R E E T',k>0?pi:0);
  board(room,(halfX-1.67)*k,8.95,0,12.6,2.53,k>0?'EAST STAND':'WEST STAND','R I N G S I D E',-k*pi/2);
 }
 furnishing(room,steel,led);
 const rank=board(room,0,7.52,1-rowZ,8.1,2.15,'LEADERS','TODAY');
 for(let i of [-1,1])steel.tube(i*3.43,8.55,.89-rowZ,i*3.43,15.55,.89-rowZ,.051,.051,metal);
 board(room,0,4.15,halfZ-1.5,5.46,1.17,'SHORE STREET','EXIT',pi);
 steel.mesh(room);led.mesh(room,true);
 const fans=seatSections(room);
 let seed=51860;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const fan=(x,y,z,yaw)=>fans.seat(x,y,z,yaw,rnd);
 for(let j=0;j<6;j++)for(let i=-16;i<=16;i++){
  if(Math.abs(i)>1&&rnd()>.08)fan(i*.984,j*.76+.1,-rowZ-.03-j*1.54,0);
  if(j>=3&&Math.abs(i)>=7)fan(Math.sign(i)*(rowX+.68+(Math.abs(i)-7)*.984),j*.76+.1,rowZ+.03+j*1.54,pi)
 }
 for(let s of [-1,1])for(let j=1;j<4;j++)for(let i=-8;i<=6;i++)if(rnd()>.11)fan(s*(upperX+1.65+j*1.36),3.25+j*.68,i-1,-s*pi/2);
 fans.build();
 return {room,rank,masks,anim(t,on,cheer,camera){
  light.intensity=on?.93:1.38;key.intensity=on?1.85:1.43;
  lamps(cheer,on);markAisle(camera?.aspect||1.6);
  fans.animate(t,cheer,camera)
 }}
}
// The crest is hand drawn in local coordinates so signs, the woven entrance
// runner and the screen-printed fight canvas share a crisp club identity.
function crest(g,x,y,r,ink){
 g.save();g.translate(x,y);g.scale(r/100,r/100);
 g.fillStyle=ink;
 const path='M0 -98L18 -53L7 -61L7 19Q45 17 49 -21L36 -16L62 -63L74 -9L61 -21Q60 26 9 34L12 63L0 86L-12 63L-9 34Q-60 26 -61 -21L-74 -9L-62 -63L-36 -16L-49 -21Q-45 17 -7 19L-7 -61L-18 -53Z';
 g.fill(new Path2D(path));
 for(const s of [-1,1]){
  g.save();g.scale(s,1);
  g.fill(new Path2D('M20 52Q48 40 81 16Q65 40 20 59ZM22 69Q58 56 71 42Q56 63 22 75Z'));
  g.restore()
 }
 g.restore()
}
function painted(parent,at,w,h,yaw,bake,dims=[1024,256],flat=false,transparent=false){
 const c=document.createElement('canvas');[c.width,c.height]=dims;
 const g=c.getContext('2d');bake(g,...dims);
 const ink=signInk(c,{transparent,depthWrite:!transparent});
 const mesh=new T.Mesh(new T.PlaneGeometry(w,h),ink);
 mesh.position.set(...at);mesh.rotation.y=yaw;if(flat)mesh.rotateX(-pi/2);
 parent.add(mesh);return mesh
}
function furnishing(room,steel,led){
 for(const side of [-1,1]){
  const desk=side*counterX,accent=side>0?0xf5957c:0x75c8cc,oak=0x704133;
  // Box seats are individual upholstered chairs, with piping, arms and brass feet.
  for(let i=0;i<5;i++){
   const x=side*(seatX+i*1.01);
   steel.box(x,.159,seatZ,.45,.32,.42,rim);
   steel.box(x,.039,seatZ,.61,.051,.58,metal);
   steel.box(x,.392,seatZ,.786,.224,.86,midnight);
   steel.box(x,.558,seatZ,.829,.129,.839,0x3d5165);
   steel.box(x,.88,seatZ+.394,.829,.854,.171,0x344863);
   steel.tube(x-.387,1.301,seatZ+.412,x+.387,1.301,seatZ+.412,.075,.075,0x3c5775);
   for(let j=-1;j<=1;j++){
    steel.tube(x+j*.208,.531,seatZ+.48,x+j*.208,1.262,seatZ+.48,.015,.015,0x607a8c,6)
   }
   steel.tube(x-.372,1.244,seatZ+.487,x+.372,1.244,seatZ+.487,.009,.009,0xdbb576,6);
   for(let s of [-1,1]){
    const X=x+s*.432;
    for(let z of [-.26,.28])steel.tube(X,.372,seatZ+z,X,.825,seatZ+z,.023,.023,0xc49a59);
    steel.box(X,.842,seatZ,.097,.08,.77,oak)
   }
  }
  // A bronze underlit worktop, fluted timber and back bar.
  steel.box(desk,3.68,counterZ+.42,4.88,1.042,.289,midnight);
  for(const front of [-1,1])board(room,desk,3.68,counterZ+(front>0?.573:-1.765),4.77,.98,side>0?'AFTERGLOW':'TRAINER',side>0?'F R U I T   B A R':'H E R O E S   /   X P',front>0?0:pi,side>0?'#ffb39f':'#a9f4ed',768);
  steel.box(desk,2.075,counterZ-1.54,4.78,4.18,.44,0x142839);
  steel.box(desk,.526,counterZ,4.75,1.07,.98,0x2f1e26);
  for(let x=-15;x<=15;x++)steel.box(desk+.147*x,.551,counterZ+.5,.11,.818,.051,[0x734833,0x583629,0x915535][(x+15)%3]);
  for(let s of [-1,1]){
   const x=desk+2.301*s;
   steel.box(x,1.608,counterZ-1.22,.152,3.14,.151,oak);
   steel.tube(x,.08,counterZ+.46,x,3.134,counterZ+.46,.062,.062,0xd8aa61,10);
   steel.box(x,1.9,counterZ-1.115,.033,2.26,.018,accent)
  }
  steel.box(desk,1.098,counterZ,4.88,.129,1.086,0x626874);
  for(let y of [.149,.973,1.057])led.box(desk,y,counterZ+.544,4.771,.028,.019,y===.973?accent:0xbc9459);
  steel.box(desk,3.095,counterZ-.378,4.88,.132,1.877,oak);
  led.box(desk,3.073,counterZ+.564,4.88,.029,.013,0xcaad73);
  for(let j=-2;j<=2;j++)led.tube(desk+j*.914,3.054,counterZ-.133,desk+j*.914,3.009,counterZ-.133,.092,.092,0xffe4b7);
  painted(room,[desk,.556,counterZ+.558],2.55,.584,0,(g,w,h)=>{
   g.fillStyle='#102433';g.fillRect(0,0,w,h);
   g.lineWidth=4;g.strokeStyle='#d8bc86';g.strokeRect(7,7,w-14,h-14);
   g.fillStyle='#f3d9b2';g.font='bold 51px Georgia';g.textAlign='center';g.textBaseline='middle';g.fillText(side>0?'FRUIT BAR':'TRAINING',w/2,h/2+3,303);
   crest(g,57,h/2,46,'#c49865');crest(g,w-57,h/2,46,'#c49865')
  },[512,128]);
  for(let shelf=0;shelf<2;shelf++){
   const y=1.399+shelf*.739,z=counterZ-1.129;
   steel.box(desk,y-.056,z,4.54,.104,.356,oak);
   led.box(desk,y-.029,z+.18,4.47,.014,.018,0xffdfa0);
   for(let i=-3;i<=3;i++){
    const x=desk+i*.565;
    if(side>0){
     const c=[0xd4513f,0xd3ab41,0x6a9657,0xc64672,0xf09c42][(i+shelf+4)%5],h=.351+((i+3)%3)*.047;
     const cylinder=(low,high,a,b,shade=c)=>steel.tube(x,y+low,z,x,y+high,z,a,b,shade,10);
     cylinder(0,.046,.091,.117);cylinder(.046,h-.08,.117,.117);
     cylinder(h-.08,h,.117,.05);cylinder(h,h+.082,.05,.05);
     cylinder(.127,.254,.119,.119,0xf5e7c8);cylinder(.117,.13,.119,.119,0x324043);
     cylinder(h+.082,h+.118,.055,.055,0xecc894)
    }else{
     const c=[0xeab14b,0xaea6ac,0xa5643c][(i+3+shelf)%3];
     steel.box(x,y+.046,z,.212,.092,.171,midnight);
     steel.box(x,y+.047,z+.084,.133,.046,.015,c);
     steel.tube(x,y+.09,z,x,y+.249,z,.087,.032,c,10);
     steel.tube(x,y+.234,z,x,y+.33,z,.046,.128,c,12);
     steel.tube(x,y+.33,z,x,y+.437,z,.128,.151,c,12);
     for(let s of [-1,1]){
      steel.tube(x+.137*s,y+.397,z,x+.199*s,y+.388,z,.016,.016,c,5);
      steel.tube(x+.19*s,y+.388,z,x+.104*s,y+.295,z,.016,.016,c,5)
     }
    }
   }
  }
  // Paneled upper decks, championship pennants and illuminated rail returns.
  for(let i=-5;i<=5;i++){
   const x=(upperX+.396)*side,z=i*1.85;
   steel.box(x,1.416,z,.231,2.67,1.736,0x132838);
   for(const y of [.21,2.565])steel.box(x-side*.137,y,z,.029,.037,1.601,0xaf8b57);
   steel.box(x-side*.13,1.36,z+.822,.057,2.53,.06,0x475865)
  }
  for(const z of [stepZ-stepHalf+.052,stepZ+stepHalf-.052]){
   for(let i=0;i<12;i+=2){
    const x=side*(stepX+(i+.5)*.44),height=(i+1)*.265;
    steel.tube(x,height,z,x,height+.876,z,.034,.034,metal)
   }
   steel.tube(side*(stepX+.15),1.106,z,side*(upperX-.022),4.209,z,.046,.046,0xd3ac6c)
  }
  for(let i=2;i<=4;i++){
   const x=i*4.86*side,z=-28.41,red=side>0;
   painted(room,[x,9.956,z],3.006,5.542,0,(g,w,h)=>{
    g.fillStyle=red?'#711f39':'#0b4862';g.fillRect(0,0,w,h);
    g.lineWidth=6;g.strokeStyle='#cfab61';g.strokeRect(15,15,w-30,h-30);
    for(let r of [72,78]){g.beginPath();g.arc(128,149,r,0,tau);g.lineWidth=2;g.stroke()}
    crest(g,128,154,69,'#e6c57e');
    g.fillStyle='#eed39c';g.font='bold 75px Georgia';g.textAlign='center';
    g.fillText(['I','II','III'][i-2],w/2,344);
    g.font='bold 23px Arial';g.fillText('B O X I N G',w/2,409)
   },[256,476]);
   steel.tube(x-1.648,12.722,z,x+1.648,12.722,z,.042,.042,metal)
  }
 }
 // Street-facing doors provide a physical destination behind the exit marker.
 for(let s of [-1,1]){
  steel.box(s*1.294,1.745,28.663,2.53,3.49,.302,0x284157);
  steel.box(s*1.294,1.79,28.497,2.23,3.07,.041,0x16243b);
  steel.tube(s*.322,1.106,28.383,s*.322,1.951,28.383,.049,.049,0xe3c48d);
  led.box(s*2.572,1.74,28.435,.048,3.456,.06,0xddbe91)
 }
}

function groundPaint(room,ring){
 // An etched floor, low amber light along the aisles and broad pools
 // beneath the downlights. No dynamic shadow map required on mobile.
 const stage=new T.Mesh(new T.PlaneGeometry(56,60),new T.ShaderMaterial({
  vertexShader:`varying vec2 p;void main(){vec4 world=modelMatrix*vec4(position,1.);p=world.xz;gl_Position=projectionMatrix*viewMatrix*world;}`,
  fragmentShader:`
   varying vec2 p;
   float hash(vec2 v){vec3 s=fract(vec3(v.xyx)*.1031);s+=dot(s,s.yzx+33.33);return fract((s.x+s.y)*s.z);}
   float boxShadow(vec2 v,vec2 size){vec2 d=max(abs(v)-size,0.);return exp(-dot(d,d)*2.);}
   void main(){
    vec2 q=abs(p),u=p*vec2(.63,1.27);
    u.x+=mod(floor(u.y),2.)*.5;
    vec2 cell=fract(u),e=min(cell,1.-cell),g=max(vec2(.001),fwidth(u));
    vec2 lines=(1.-smoothstep(vec2(.001),.003+g,e))*min(vec2(1.),.011/g);
    float grain=hash(floor(p*217.));
    vec3 col=vec3(.103,.154,.206)*(.81+.22*hash(floor(u))+.16*grain-.44*max(lines.x,lines.y));
    vec2 pool=q-vec2(8.3,8.2);
    col+=vec3(.14,.21,.265)*exp(-dot(pool,pool)*.05);
    col+=vec3(.091,.126,.15)*exp(-.11*pow(abs(length(p)-9.),2.));
    float aisle=abs(q.x-3.48);
    if(p.y>7.1&&p.y<29.){
     if(q.x<3.56){
      col=vec3(.066,.107,.16)*(.61+.38*grain+.15*sin(p.y*1.7));
      col+=vec3(.055,.089,.12)*exp(-.34*pow(abs(q.x-2.28),2.));
     }
     col+=vec3(.41,.28,.091)*(1.-smoothstep(.0,.036,aisle));
     col+=vec3(.79,.63,.29)*(1.-smoothstep(.001,.012,abs(q.x-3.36)));
     vec2 dotPos=vec2(aisle*2.5,mod(p.y-.5,1.96)-.98);
     col+=vec3(.55,.34,.117)*exp(-dot(dotPos,dotPos)*3.);
    }
    col*=1.-.80*boxShadow(vec2(q.x-7.16,p.y-14.8),vec2(2.25,.56));
    col*=1.-.69*boxShadow(vec2(q.x-7.,p.y-21.7),vec2(2.21,1.04));
    col*=1.-.83*boxShadow(p,vec2(7.25,6.52));
    vec2 reflection=max(q-vec2(7.3,6.46),0.);
    col+=vec3(.44,.31,.12)*exp(-length(reflection)*2.)*(.75+.36*grain);
    float aisleLight=exp(-.3*abs(8.2-q.x)-.46*abs(14.1-p.y));
    col+=vec3(.127,.19,.24)*aisleLight;
    gl_FragColor=vec4(col,1.);
   }`
 }));
 stage.position.y=-.001;stage.rotation.x=-pi/2;room.add(stage);
 const waypoints=[];
 for(let side of [-1,1]){
  const marker=painted(room,[side*1.99,.008,19.2],2.32,2.42,0,(g,w,h)=>{
   g.fillStyle='#eccd8f';g.textAlign='center';
   g.font='bold 100px Arial';g.fillText(side>0?'FRUIT BAR':'TRAINER',256,224,488);
   g.save();g.translate(256,89);g.scale(side,1);
   g.fill(new Path2D('M-180 -11H88L68 -49L192 0L68 49L88 11H-180Z'));g.restore();
  },[512,256],true,true);waypoints.push(marker)
 }
 painted(room,[0,.009,12.55],5.1,4.75,0,(g,w,h)=>{
  crest(g,w/2,230,175,'#b4925b');
  g.fillStyle='#c8ae80';g.textAlign='center';g.font='bold 81px Arial';g.fillText('R I N G S I D E',w/2,497);
 },[1024,512],true,true);
 painted(ring,[0,.005,0],14.59,12.99,0,(g,w,h)=>{
  const gold='#d9bb7f',white='#eee4ca';
  g.translate(w/2,h/2);
  const wash=g.createRadialGradient(0,-90,60,0,0,900);
  wash.addColorStop(0,'#526d82');wash.addColorStop(.54,'#2f475f');wash.addColorStop(1,'#0f2037');
  g.fillStyle=wash;g.fillRect(-w/2,-h/2,w,h);
  function circle(radius,width,style){g.beginPath();g.arc(0,0,radius,0,tau);g.lineWidth=width;g.strokeStyle=style;g.stroke()}
  for(let i=0;i<2;i++){
   g.strokeStyle=['#ba9456','#8193a9'][i];g.lineWidth=i?2:6;
   const d=i?52:24;g.strokeRect(-w/2+d,-h/2+d,w-2*d,h-2*d)
  }
  for(const a of [-1,1])for(const b of [-1,1]){
   g.save();g.translate(a*w/2,b*h/2);g.scale(-a,-b);
   g.fillStyle=a===b?'#a63249':'#1971a3';g.fill(new Path2D('M0 0H292L0 292Z'));
   g.fillStyle=white;g.fill(new Path2D('M0 305L305 0H324L0 324Z'));g.restore()
  }
  circle(315,7,gold);circle(304,2,gold);circle(232,2,gold);
  for(const [txt,sign] of [['B O A R D W A L K',1],['B O X I N G   C L U B',-1]]){
   g.save();g.textAlign='center';g.textBaseline='middle';g.font='bold 52px Arial';g.fillStyle=white;
   let step=.129;
   for(let i=0;i<txt.length;i++){
    g.save();g.rotate(sign*(i-(txt.length-1)/2)*step);g.fillText(txt[i],0,-sign*268);g.restore()
   }
   g.restore()
  }
  crest(g,0,8,204,gold);
  for(const side of [-1,1]){
   g.save();g.scale(side,1);
   g.fillStyle=gold;g.fill(new Path2D('M264 -22L270 -6L293 0L270 6L264 22L258 6L238 0L258 -6Z'));
   for(let k=0;k<3;k++){
    const len=295-k*52,cy=k*31-26;
    g.fill(new Path2D('M344 '+cy+'h'+len+'l-26 11H344Z'))
   }
   g.restore()
  }
  // Canvas weave, hem, slight print wear. All baked once, mip-filtered at distance.
  for(let i=-h/2;i<h/2;i+=3){g.fillStyle='#141e2912';g.fillRect(-w/2,i,w,1)}
  for(let i=-w/2;i<w/2;i+=3){g.fillStyle='#ffffff0a';g.fillRect(i,-h/2,1,h)}
  let seed=615;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  for(let i=0;i<5400;i++){g.fillStyle=i%3?'#ffffff0d':'#14213221';g.fillRect(w*(rand()-.5),h*(rand()-.5),1+8*rand(),.5+2.5*rand())}
 },[1536,1368],true);
 return aspect=>{
  const width=cut(aspect*3.72,1.19,3.16);
  for(const mark of waypoints){
   mark.position.x=Math.sign(mark.position.x)*(.81+width)*.5;
   mark.scale.x=(width-.81)/2.32;
   mark.scale.y=.75+.25*mark.scale.x
  }
 }
}
// Broad lamps use view-facing quads with a soft core. Render the beams
// analytically in one transparent pass, rather than intersecting solid cones.
function lighting(room,steel,led){
 const positions=[],uv=[],colors=[];
 function lamp(x,y,z,r,c){
  for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){
   positions.push(x,y,z);uv.push(u*r,v*r,r);colors.push(c>>16,c>>8&255,c&255)
  }
 }
 const circle=(i,y,r)=>[Math.cos(i*pi/24)*r,y,Math.sin(i*pi/24)*r];
 for(let i=0;i<48;i++){
  // Tensioned circular truss suspended from the roof girders.
  for(const [h,r] of [[9.34,8.08],[9.34,8.66],[10.06,8.39]]){
   steel.tube(...circle(i,h,r),...circle(i+1,h,r),.054,.054,0x657686,6)
  }
  for(const r of [8.08,8.66])steel.tube(...circle(i,9.34,r),...circle(i+1,10.06,8.39),.028,.028,metal,5);
  if(i%6===0)steel.tube(...circle(i,9.34,8.38),...circle(i,15.6,8.38),.048,.048,rim,5);
  const [x,,z]=circle(i,9.16,8.41);
  const c=i%12<6?0xffe6b8:0xbbe8ff;
  steel.tube(x,9.34,z,x*.98,8.91,z*.98,.154,.235,midnight,10);
  led.tube(x*.98,8.91,z*.98,x*.976,8.867,z*.976,.194,.194,c,10);
  lamp(x*.973,8.8,z*.973,1.5,c)
 }
 for(const s of [-1,1]){
  for(let i=-5;i<=5;i++){
   for(const [x,z,h,col] of [[i*4.86,s*27.55,7.05,s>0?0xff9153:0x75dbff],[s*25.68,i*5.12,7.16,s>0?0x64dcfa:0xffb761]]){
    for(let k=-1;k<=1;k++){
     const ax=x+(Math.abs(x)>24.9?0:k*.49),az=z+(Math.abs(x)>24.9?k*.49:0);
     steel.tube(ax,h+.34,az,ax,h-.05,az,.14,.19,midnight);
     led.tube(ax,h+.025,az,ax,h-.064,az,.168,.168,col);
     lamp(ax*.996,h-.13,az*.996,k?1.4:3.2,col)
    }
   }
  }
  for(let i=0;i<11;i++){
   const z=7.36+i*1.96;
   steel.tube(3.48*s,.01,z,3.48*s,.031,z,.108,.108,rim);
   led.tube(3.48*s,.033,z,3.48*s,.038,z,.07,.07,0xffedb7);
   lamp(3.48*s,.052,z,.30,0xffcc77)
  }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.BufferAttribute(new Float32Array(positions),3));
 geo.setAttribute('glow',new T.BufferAttribute(new Float32Array(uv),3));
 geo.setAttribute('hue',new T.BufferAttribute(new Uint8Array(colors),3,true));
 const halos=new T.Mesh(geo,new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms:{pulse:{value:1}},
  vertexShader:`
   attribute vec3 glow,hue;varying vec2 t;varying vec3 c;
   void main(){
    t=glow.xy/glow.z;c=hue;vec4 p=modelViewMatrix*vec4(position,1.);
    p.xy+=glow.xy;gl_Position=projectionMatrix*p;
   }`,
  fragmentShader:`
   varying vec2 t;varying vec3 c;uniform float pulse;
   void main(){
    float q=dot(t,t);
    float flare=.13*exp(-q*4.)+.34*exp(-q*26.)+.68*exp(-q*230.)+.15*exp(-t.y*t.y*720.-t.x*t.x*8.);
    gl_FragColor=vec4(c,min(1.,flare*pulse));
   }`
 }));
 halos.renderOrder=4;room.add(halos);
 const rays=new T.Mesh(new T.SphereGeometry(12,32,18),new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{factor:{value:1}},
  vertexShader:`
   varying vec3 wp;void main(){wp=position;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}
  `,
  fragmentShader:`
   varying vec3 wp;uniform float factor;
   void main(){
    if(!gl_FrontFacing&&length(cameraPosition)>12.)discard;
    vec3 dir=normalize(wp-cameraPosition);
    float r=0.;
    for(int i=0;i<4;i++){
     vec3 source=vec3(i<2?-5.82:5.82,8.75,mod(float(i),2.)==0.?-5.82:5.82);
     vec3 axis=normalize(vec3(-.73*source.x,-7.65,-.85*source.z));
     vec3 off=cameraPosition-source;
     float den=dot(dir,axis);
     float d=dot(off,axis),x=(d*den-dot(off,dir))/max(.001,1.-den*den);
     float t=clamp(d+den*x,0.,9.9);
     float width=.31+.174*t;
     float s=length(off+dir*max(x,0.)-axis*t);
     r+=exp(-s*s/(width*width))*(1.-smoothstep(5.,9.9,t))*(1.-.062*t)*smoothstep(0.,.62,x);
    }
    gl_FragColor=vec4(.72,.86,1.,r*.21*factor);
   }`
 }));
 // Back surfaces only would hide beams behind set dressing. Keep the volume
 // on the entry shell when looking in from the foyer.
 rays.material.forceSinglePass=true;
 rays.visible=true;room.add(rays);
 return (cheer,on)=>{
  halos.material.uniforms.pulse.value=1+.21*cheer;
  rays.material.uniforms.factor.value=on?.76:1
 }
}
function corners(room,masks){
 for(let s of [-1,1]){
  for(let k of [-1,1]){
   const cushion=batch();
   const x=s*6.86,z=k*6.12,c=s===k?0xb32d49:0x177899;
   cushion.tube(x,.96,z,x,2.79,z,.121,.118,rim,12);
   for(let j=0;j<3;j++){
    const y=1.5+j*.449;
    cushion.tube(x,y-.209,z,x,y-.16,z,.151,.202,c,16);
    cushion.tube(x,y-.16,z,x,y+.159,z,.202,.202,c,16);
    cushion.tube(x,y+.159,z,x,y+.207,z,.202,.151,c,16);
    for(let d of [-1,1])cushion.tube(x,y+d*.149,z,x,y+d*.161,z,.204,.204,0xffe8b5,16)
   }
   cushion.tube(x,2.597,z,x,2.732,z,.145,.115,metal,12);
   cushion.tube(x,2.736,z,x,2.778,z,.114,.101,0xffeba7,12);
   cushion.mesh(masks).userData.corner=[s,k]
  }
  for(let axis of [0,1]){
   const weak=batch();
   for(let j=0;j<4;j++){
    const height=1.375+j*.346;
    const p=t=>axis?[s*6.86,height-.097*(1-t*t),6.12*t]:[6.86*t,height-.097*(1-t*t),s*6.12];
    const c=[0x224c82,0xf7ecd9,0xa02c39,0xe1d9ca][j];
    for(let k=-8;k<8;k++)weak.tube(...p(k/8),...p((k+1)/8),.038,.038,c,8);
    for(const k of [-.51,0,.51]){
     weak.tube(...p(k-.014),...p(k+.014),.045,.045,0xf7eaca,8);
     if(j<3){const a=p(k);weak.tube(...a,a[0],a[1]+.346,a[2],.017,.017,0xcdb487,6)}
    }
   }
   const ropes=weak.mesh(masks);
   ropes.userData.normal=axis?new V(s,0,0):new V(0,0,s);
   const at=axis?[s*7.34,.446,0]:[0,.446,s*6.543],angle=axis?s*pi/2:s===1?0:pi;
   painted(room,at,axis?12.99:14.64,.51,angle,(g,w,h)=>{
    g.fillStyle='#111927';g.fillRect(0,0,w,h);
    g.textAlign='center';g.fillStyle='#ffdea0';g.font='bold 44px Arial';
    g.fillText('B O A R D W A L K     •     B O X I N G   C L U B',w/2,53);
    for(const a of [-1,1]){
     crest(g,w/2+a*636,42,37,'#e9c58c');
     g.fillStyle='#bc975d';g.fillRect(w/2+a*781-80,38,160,4)
    }
   },[2048,80])
  }
 }
}

// Seated spectators use indexed, smooth contours in seat-local millimetres.
// A single draw per stand section handles seated posture and both shoulders
// and elbows. No per-spectator skeleton, downloaded textures or frame allocations.


const seatsVertex=`
 attribute vec3 tint;
 attribute vec4 arm;
 attribute vec3 life;
 attribute vec2 look;
 uniform float elapsed, excitement;
 varying vec3 paint;
 varying vec2 portrait;
 mat2 rot(float a){float s=sin(a),c=cos(a);return mat2(c,s,-s,c);}
 void main(){
   vec3 p=position,n=normal;
   float phase=life.x;
   float beat=elapsed*1.65+phase;
   float cheer=smoothstep(.065,.82,excitement*(.85+.19*sin(phase))-.044*sin(beat*2.));
   if(life.z!=0.){
     // Circular arcs about the shoulder, followed by the elbow. Both
     // forearms and hands stay attached through every stage of the lift.
     float lead=sin(beat*3.3+life.z*.46);
     float up=cheer*(2.02+.25*lead)+.028*sin(beat+.3);
     float rest=.14+.165*sin(phase*1.8+life.z*.25);
     float bend=mix(rest+.032*cos(beat),1.52+.24*lead,cheer);
     mat2 a=rot(-up), b=rot(-bend);
     vec2 raised=a*arm.xy+b*arm.zw;
     p.yz+=raised-arm.xy-arm.zw;
     mat2 fan=rot(-sign(life.z)*cheer*(.35+.11*sin(beat)));
     vec2 offset=vec2(look.x,raised.x);
     p.xy+=fan*offset-offset;
     n.yz=(abs(life.z)>1.5?b:a)*n.yz;
     n.xy=fan*n.xy;
   }
   p.y+=life.y*(.005*sin(beat)+cheer*(.032+.026*sin(3.3*beat)));
   p.x+=life.y*(.009*sin(beat*.6)+.016*cheer*cos(beat*1.74));
   vec3 unit=normalize(mat3(modelMatrix)*n);
   float light=max(0.,dot(unit,normalize(vec3(-.56,.89,.77))));
   paint=tint*(vec3(.71,.72,.81)+.14*unit.y+light*vec3(.31,.28,.19));
   portrait=life.z==0.?look:vec2(.001);
   gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`;
const seatsFragment=`
 uniform sampler2D map;
 varying vec3 paint;
 varying vec2 portrait;
 void main(){
  vec4 ink=texture2D(map,portrait);
  vec3 surface=mix(paint,ink.rgb,ink.a);
  vec3 cool=mix(vec3(.52,.64,.83),vec3(.97,.96,.98),1.-smoothstep(2.,13.,gl_FragCoord.w>0.?1./gl_FragCoord.w:40.));
  gl_FragColor=vec4(surface*cool,1.);
 }`;

// Facial features wrap around the cheek planes. Small details are
// mipmapped into the skin when the camera is at the opposite stand.
function expressions(){
 const c=document.createElement('canvas');c.width=512;c.height=512;
 const g=c.getContext('2d');
 function oval(x,y,w,h,color){
  g.fillStyle=color;g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);g.fill()
 }
 function arc(x,y,cx,cy,xx,yy,w,color){
  g.lineWidth=w;g.strokeStyle=color;g.lineCap='round';g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(cx,cy,xx,yy);g.stroke()
 }
 for(let style=0;style<4;style++){
  g.save();g.translate((style%2)*256+128,Math.floor(style/2)*256);
  for(const s of [-1,1]){
   g.save();g.scale(s,1);
   oval(33,126,20,12,'#48211730');
   oval(33,125,14,6,'#fff1db');oval(32,125,6.2,6.2,'#391f17');oval(31,125,3.7,4.5,'#17141d');
   oval(30,122,1.9,1.8,'white');
   arc(18,125,32,113,49,123,3,'#29191e');
   arc(15,109,32,101-style,51,110,style%2?4:7,'#2e1617db');
   oval(50,154,17,8,'#a3423e20');
   oval(7,158,3,1.7,'#5a241ebd');
   g.restore()
  }
  if(style===2){
   g.fillStyle='#23161caf';g.beginPath();g.moveTo(-84,138);g.quadraticCurveTo(0,225,84,138);
   g.lineTo(89,252);g.lineTo(-89,252);g.fill();
   arc(-23,176,1,155,23,176,6,'#2e1515ad')
  }
  if(style<2){
   oval(0,185,21,9,'#763027');arc(-19,181,0,189,19,181,4,'#fff2e9')
  }else arc(-20,183,-2,192,21,181,4,'#63221c');
  g.restore()
 }
 const texture=new T.CanvasTexture(c);texture.flipY=false;return texture
}

function seatSections(parent){
 const material=new T.ShaderMaterial({vertexShader:seatsVertex,fragmentShader:seatsFragment,side:T.DoubleSide,
  uniforms:{map:{value:expressions()},elapsed:{value:0},excitement:{value:0}}});
 material.map=material.uniforms.map.value;
 const batches=new Map(),sections=[];
 function seat(x,y,z,yaw,rnd){
  // Keep independently culled sections narrow along each aisle.
  const cs=Math.round(Math.cos(yaw)),sn=Math.round(Math.sin(yaw)),X=x*cs-z*sn,Z=z*cs+x*sn;
  const id=yaw+'/'+Math.floor(X/8);
  let b=batches.get(id);
  if(!b){b={yaw,p:[],index:[],distant:[],color:[],arm:[],life:[],uv:[]};batches.set(id,b)}
  const pick=list=>list[Math.floor(rnd()*list.length)],female=rnd()<.48;
  const style=(female?1:0)+(rnd()<.4?2:0);
  const skin=pick([0xc28361,0x884d36,0xfac39c,0xd3916c,0x784739,0xffd6b3,0xad704c]);
  const shirt=pick([0x7954ce,0x475981,0x27aeac,0xe7567b,0x6084de,0xe78840,0x455793,0xffcf69,0xdce9ff,0xbf374c,0x296499]);
  const trim=pick([0xf6d7a2,0xe3edf7,0x152d4d,0x72dacf]),hair=pick([0x2a1b19,0x462333,0x904933,0xe8bb7d,0x221d27,0x603c28]);
  const pants=pick([0x20314b,0x38517a,0x33405e,0x39434f,0x9f8873]),shoe=pick([0x1a2b45,shirt,0xf4f3e9]);
  const phase=rnd()*6.28,wide=(female?.88:.99)+rnd()*.12;
  const scale=(female?.918:.98)+rnd()*.08,turn=-.54*Math.atan2(X,-Z)+.21*(rnd()-.5);
  const c=Math.cos(turn),s=Math.sin(turn),seatY=451;
  const bob=female&&rnd()<.64,full=rnd()>.44,cap=rnd()<.25,jersey=rnd()<.66;
  const slouch=rnd()*.192-.012;
  const tilt=Math.min(.26,Math.max(-.04,Math.atan2(y-1,-Z)+rnd()*.08-.04));
  const ct=Math.cos(tilt),st=Math.sin(tilt);
  // A profile station gives centre, two radii, optional fabric colour.
  // Vertical profiles travel up, horizontal ones travel toward the knees.
  function form(color,rows,n=7,axis=0,limb=0,head=false,portrait=false,fixed=false){
   const base=b.p.length/3;
   // Preserve the shape of the torso, limbs and head at the far rail.
   // Individual eyelashes, noses, thumbs and sleeve seams are subpixel here.
   if((!head||n>=8||portrait)&&n>=6&&rows.length>=3){
    const m=portrait?6:4;
    let prev=0;
    for(let j=1;j<rows.length;j++){
     if(j!==rows.length-1&&j!==Math.floor(rows.length*.5))continue;
     for(let i=0;i<m;i++){
      let a=base+Math.floor(i*n/m),k=base+Math.floor((i+1)%m*n/m);
      if(axis)b.distant.push(a+prev*n,a+j*n,k+prev*n,k+prev*n,a+j*n,k+j*n);
      else b.distant.push(a+prev*n,k+prev*n,a+j*n,k+prev*n,k+j*n,a+j*n)
     }
     prev=j
    }
   }
   for(let j=0;j<rows.length;j++){
    const [cx,cy,cz,w,h,cloth=color]=rows[j];
    for(let i=0;i<n;i++){
     const theta=i*Math.PI*2/n,dx=w*Math.sin(theta),dz=h*Math.cos(theta);
     let u=cx+dx,v=cy+(axis?dz:0),d=cz+(axis?0:dz);
     if(head){
      const offset=d-101;
      d=101+c*offset-s*u;u=u*c+s*offset;
      const up=v-1120,front=d-86;v=1120+up*ct-front*st;d=86+front*ct+up*st
     }
     const sv=fixed?1:scale;
     if(!fixed)d+=Math.max(0,v-530)*slouch;
     b.p.push(X+u*(fixed||head?1:wide)*.001,y+(v<=seatY? v : seatY+(v-seatY)*sv)*.001,Z+d*.001);
     b.color.push(cloth>>16,cloth>>8&255,cloth&255);
     const fore=Math.abs(limb)===2;
     b.arm.push(limb?((fore?710:v)-987)*.001*sv:0,limb?((fore?127:d)-56-(fore?0:Math.max(0,v-530)*slouch))*.001:0,fore?(v-710)*.001*sv:0,fore?(d-127-Math.max(0,v-530)*slouch)*.001:0);
     b.life.push(phase,fixed?0:Math.max(0,Math.min(1,(v-529)/365)),limb);
     if(portrait){
      const f=i<=n/2?theta:theta-2*Math.PI;
      b.uv.push((style%2+.5+Math.max(-.475,Math.min(.475,f*.32)))*.5,(Math.floor(style/2)+(1354-v)/264)*.5)
     }else b.uv.push(limb?(u-Math.sign(limb)*184)*wide*.001:.001,.001);
     if(j){
      const a=base+(j-1)*n+i,k=base+(j-1)*n+(i+1)%n;
      if(axis)b.index.push(a,a+n,k,k,a+n,k+n);else b.index.push(a,k,a+n,k,k+n,a+n)
     }
    }
   }
  }
  // Upholstered row seats with supports beneath the pelvis.
  form(0x34426a,[[0,-25,0,139,128],[0,334,0,104,114],[0,342,30,284,228],[0,412,30,284,228,0x546895],[0,420,30,0,0]],6,0,0,false,false,true);
  form(0x3e5179,[[0,317,-156,255,47],[0,812,-193,265,52],[0,842,-194,218,42,0x7087af],[0,847,-194,0,0]],6,0,0,false,false,true);
  form(pants,[[0,391,12,119,86],[0,455,21,195,143],[0,568,21,157,123]],8);
  const waist=female?147:161;
  form(shirt,[[0,527,25,167,132],[0,553,28,174,136],[0,692,40,waist,113],[0,853,61,183,134],[0,943,63,192,115],[0,1011,58,188,98],[0,1048,55,121,83],[0,1062,57,74,72,trim],[0,1056,57,43,48,trim]],10);
  if(jersey){
   form(trim,[[0,746,50,172,125],[0,790,57,179,131],[0,804,58,181,132,shirt]],10);
   form(trim,[[0,817,61,182,133],[0,827,61,184,135]],10)
  }
  form(skin,[[0,1031,61,67,66],[0,1105,74,56,56],[0,1162,81,62,55]],8);
  form(skin,[[0,1106,128,27,29],[0,1124,112,56,70],[0,1160,103,83,89],[0,1213,100,96,104],[0,1264,97,95,105],[0,1309,96,78,88],[0,1333,95,38,33]],12,0,0,true,true);
  form(skin,[[0,1186,194,12,6],[0,1193,203,14,12],[0,1229,199,5,6]],6,0,0,true);
  const lift=full?17:0;
  form(hair,[[0,1171,45,77,59],[0,1227,57,101,76],[0,1260,91,105,121],[0,1318+lift,98,96,107],[-19,1344+lift,108,56,69],[-24,1354+lift,113,0,0]],10,0,0,true);
  if(cap){
   form(shirt,[[0,1262,94,114,131],[0,1318+lift,101,108,121],[0,1353+lift,108,69,80],[-9,1361+lift,105,0,0]],10,0,0,true);
   form(trim,[[0,1259,212,95,49],[0,1269,212,95,49],[0,1273,212,0,0]],8,0,0,true)
  }else{
   const side=phase>Math.PI?1:-1;
   form(hair,[[side*71,1227,171,4,7],[side*48,1275,196,41,24],[side*18,1301,199,57,25],[side*26,1335+lift,145,54,46],[side*31,1346+lift,133,0,0]],7,0,0,true)
  }
  if(bob)form(hair,[[0,994,-11,78,24],[0,1035,-14,134,71],[0,1215,21,114,84],[0,1300,73,98,77]],8,0,0,true);
  else if(female)form(hair,[[0,1020,-76,10,10],[0,1137,-57,56,38],[0,1266,-19,39,41],[0,1282,2,20,22]],7,0,0,true);
  for(const g of [-1,1]){
   form(hair,[[g*90,1204,133,3,3],[g*93,1268,115,14,33],[g*70,1310,117,24,29]],5,0,0,true);
   form(skin,[[g*91,1172,104,6,5],[g*97,1205,107,15,23],[g*94,1225,103,7,9]],5,0,0,true);
   const leg=g*(female?95:138);
   form(pants,[[g*94,484,0,98,92],[g*102,491,155,96,91],[leg,504,374,77,70],[leg,504,452,56,55],[leg,504,474,0,0]],7,1);
   form(pants,[[leg,85,411,53,54],[leg,183,394,57,57],[leg,341,390,71,71],[leg,461,408,65,66],[leg,510,408,72,67]],7);
   form(shoe,[[leg,2,466,66,134,0xf2eadb],[leg,29,466,68,135,0xf2eadb],[leg,69,462,66,131],[leg,93,422,59,74],[leg,132,404,54,61]],8);
   form(shirt,[[g*231,823,98,58,67,trim],[g*230,842,92,59,69,trim],[g*228,850,92,59,70],[g*215,929,73,64,76],[g*193,984,61,62,72],[g*172,1016,57,45,59],[g*148,1032,53,0,0]],7,0,g);
   form(skin,[[g*245,651,130,0,0],[g*247,669,130,32,33],[g*251,714,124,48,53],[g*239,812,98,52,56],[g*227,887,87,50,54]],7,0,g);
   form(skin,[[g*252,710,72,0,0],[g*252,710,92,32,36],[g*243,707,143,51,48],[g*206,685,237,45,44],[g*153,650,338,29,30],[g*129,647,383,31,37],[g*109,644,412,29,34],[g*91,637,438,19,27],[g*83,633,445,0,0]],7,1,g*2);
   form(skin,[[g*127,669,356,12,14],[g*107,674,385,16,13],[g*87,671,404,9,7],[g*81,669,410,0,0]],5,1,g*2);
  }
 }
 function build(){
  for(const b of batches.values()){
   const geom=new T.BufferGeometry();
   for(const [key,data,size] of [['position',b.p,3],['life',b.life,3],['look',b.uv,2],['arm',b.arm,4]]){
    geom.setAttribute(key,new T.BufferAttribute(new Float32Array(data),size))
   }
   geom.setAttribute('tint',new T.BufferAttribute(new Uint8Array(b.color),3,true));
   geom.setIndex(b.index);geom.computeVertexNormals();geom.computeBoundingSphere();geom.boundingSphere.radius+=.8;
   const close=b.index.length,far=b.distant.length;
   geom.setIndex(b.index.concat(b.distant));geom.setDrawRange(0,close);
   const middle=geom.boundingSphere.center.clone().applyAxisAngle(new V(0,1,0),b.yaw);
   sections.push({geom,close,far,middle});
   const mesh=new T.Mesh(geom,material);mesh.name='Arena spectators';mesh.rotation.y=b.yaw;parent.add(mesh)
  }
  batches.clear()
 }
 function animate(t,cheer,camera){
  material.uniforms.elapsed.value=t;material.uniforms.excitement.value=cheer;
  if(!camera)return;
  for(const {geom,close,far,middle} of sections){
   if(camera.position.distanceToSquared(middle)<202)geom.setDrawRange(0,close);
   else geom.setDrawRange(close,far)
  }
 }
 return {seat,build,animate}
}

// Broadcasts are display snapshots. They carry no authority over scores, HP, rewards or wearables.
const scale=1.64, deck=.96;
function verify(d,api){
 if(!d||typeof d.id!=='string'||!/^(duel|training)\d{1,18}$/.test(d.id)||!Array.isArray(d.fighters)||d.fighters.length!==2)return null;
 for(const o of d.fighters)if(!api.valid(o?.hero)||!/^[\w -]{0,35}$/.test(o.name)||![o.x,o.y,o.yaw,o.size,o.hp,o.t,o.flash].every(Number.isFinite)||Math.abs(o.x)>4.4||Math.abs(o.y)>3||o.size<.2||o.size>2.6||Math.abs(o.t)>1000)return null;
 return {id:d.id,end:d.end===1||d.end===2||d.end===3?d.end:0,live:!!d.live,fighters:d.fighters,
 fx:Array.isArray(d.fx)?d.fx.slice(0,4).filter(f=>[f?.x,f?.y,f?.w].every(x=>Number.isFinite(x)&&Math.abs(x)<7)):[]}
}
function spectator(hall,api){
 const H=api.H,E=H._e,mount=group(hall.room,0,deck,0);
 mount.scale.setScalar(scale);
 let generation=0,match='',actors=[],effects=[],last=0,fail=0;
 function clear(){
  generation++;match='';actors=[];effects=[];
  for(const c of [...mount.children])free(c)
 }
 function body(A,dynamic){
  const geo=new T.BufferGeometry(),map=new T.Texture(A.img);
  map.flipY=false;map.colorSpace=T.SRGBColorSpace;map.needsUpdate=true;
  geo.setAttribute('uv',new T.BufferAttribute(A.uv,2));geo.setIndex(new T.BufferAttribute(A.idx,1));
  geo.setAttribute('position',new T.BufferAttribute(dynamic?.outP||A.pos,3));
  const model=new T.Mesh(geo,new T.MeshBasicMaterial({map,side:T.DoubleSide}));
  model.frustumCulled=false;model.matrixAutoUpdate=false;mount.add(model);return model
 }
 function follow(w,a,M){
  const [p,d,z]=E.place(a,w,M),W=w.W,gy=W.lo+(W.hi-W.lo)*w.grip,k=w.len*a.size/(W.hi-W.lo);
  const [h,j]=E.handleCenter(w,gy),dir=new V(...d),up=new V(...z),x=new V().crossVectors(dir,up);
  const q=w.mesh516??=body(W);
  q.visible=!w.gone;
  const t=new V(...p).addScaledVector(dir,-gy*k).addScaledVector(x,-h*k).addScaledVector(up,-j*k);
  q.matrix.makeBasis(x.multiplyScalar(k),dir.multiplyScalar(k),up.multiplyScalar(k)).setPosition(t);
  q.matrixWorldNeedsUpdate=true
 }
 function draw(d,dt){
  if(!d){if(match)clear();return}
  const id=d.id+'-'+d.fighters.map(o=>o.hero).join('|');
  if(match!==id){
   if(performance.now()<fail)return;
   clear();match=id;const token=generation;
   Promise.all(d.fighters.map(o=>H.load(o.hero))).then(data=>{
    if(token!==generation)return;
    actors=data.map((A,i)=>{
     const a=E.makeActor(A);
     H.play(a,'idle',{loop:true});H.step(a,.01);E.skinCPU(a);api.weapon(a,d.fighters[i].hero);
     const mesh=body(A,a),halo=new T.Mesh(new T.CircleGeometry(.46,32),new T.MeshBasicMaterial({color:accents[i],transparent:true,opacity:.39}));
     halo.rotation.x=-pi/2;mount.add(halo);
     return {mesh,a,halo,M:new Float32Array(16)}
    })
   }).catch(()=>{if(token===generation){fail=performance.now()+3500;clear()}})
  }
  last+=dt;if(last<.029)return;
  dt=Math.min(last,.12);last=0;
  actors.forEach(({mesh,a,halo,M},i)=>{
   const o=d.fighters[i],newMove=o.name!==a.name;
   if(newMove)H.play(a,o.name,{loop:/^(walk|idle|rest|block)$/.test(o.name),blend:.06});
   if(newMove||Math.abs(a.t-o.t)>.18)a.t=Math.max(0,o.t);
   for(const k of ['x','y','yaw','size'])a[k]+=(o[k]-a[k])*(1-Math.exp(-dt*23));
   a.guard=!!o.guard;H.step(a,dt);E.skinCPU(a);E.modelM(a,M);
   mesh.geometry.attributes.position.needsUpdate=true;
   mesh.matrix.fromArray(M);mesh.matrixWorldNeedsUpdate=true;
   mesh.material.color.setRGB(...(a.A.tier516||[1,1,1])).multiplyScalar(1+cut(o.flash,0,.55));
   for(const w of a.attach||[])follow(w,a,M);
   halo.position.set(a.x,.026,0);halo.scale.setScalar(o.casting||o.name==='ultimate'?1.4+.25*Math.sin(performance.now()*.03):.83)
  });
  for(let i=0;i<Math.max(effects.length,d.fx.length);i++){
   const f=d.fx[i];let fx=effects[i];
   if(!fx){fx=effects[i]=new T.Mesh(new T.SphereGeometry(1,10,8),new T.MeshBasicMaterial({transparent:true,opacity:.85}));mount.add(fx)}
   fx.visible=!!f;if(!f)continue;
   fx.material.color.set(({water:ice,fire:0xff7540,earth:0x93ef8c,thunder:gold,ice:0xa0dcff})[f.el]||0xb994ff);
   fx.position.set(f.x,f.y,.04);fx.scale.setScalar(cut(f.w*.37,.046,.45))
  }
 }
 return {draw,clear}
}
export function arenaFacade(env){
 const {scene,player,others,prefs,renderer,signal}=env,building=facade(scene),api=window.A516,doc=document.documentElement;
 const camera=new T.PerspectiveCamera(54,1,.07,125),peers=new Map(),models=new Map(),keys=new Set(),origin=new V(),goal=new V(),active=new AbortController();
 let hall,stage,local,inside=false,ended=false,fighting=false,menu,layer,msg,summary,tips,action,joy,stick,drag,angle=0,tilt=0,walk=[0,0],lastButtons=[],pose='walk',lastMode,actedAt=0,seat=0,calls=0,fade=0,lastBeat='',nextRoar=0,viewId='',mood=0,backoff=0,ranking,rankLoop,pvpLoop,eye,focus,fov,prev=0,clip,stopped=false;
 let turn=0,look=0,boom=0,revision=-1,padIndex=null,help=false,zoom=0,zoomTarget=0;
 const node=(parent,tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;parent?.append(e);return e};
 const btn=(p,t,f,cls)=>{const b=node(p,'button',cls,t);b.type='button';b.onclick=async()=>{if(b.disabled)return;try{b.disabled=true;await f()}catch(e){hint(e.message||'Please try again')}finally{b.disabled=false}};return b};
 const mounted=()=>doc.classList.contains('ashop516')||api.busy()||document.querySelector('.askwrap.open,.hdwrap.open,.t2-sheet[aria-modal=true]');
 function release(){
  walk=[0,0];keys.clear();drag=stick=null;turn=look=0;
  if(joy)joy.style.transform='';
  if(layer&&document.pointerLockElement===layer)document.exitPointerLock()
 }
 function hint(line,controls=false){
  if(!inside)return;help=controls;msg.textContent=line;clearTimeout(fade);
  fade=setTimeout(()=>{help=false;msg.textContent=''},3900)
 }
 function instructions(){
  const key=BWPad.hint('interact','E');
  return key?(BWPad.mode()==='pad'?'Left stick to move  ·  Right stick to look':'WASD to move  ·  Drag to look')+'  ·  '+key+' to interact':'Move with the stick. Swipe to look around.'
 }
 function hide(){help=false;calls++;menu.hidden=true;menu.replaceChildren();release();msg.textContent=''}
 function card(title,detail){
  hide();menu.hidden=false;const header=node(menu,'header'),block=node(header,'div');
  node(block,'small',null,'THE ARENA');node(block,'h2',null,title);btn(header,'Close',hide);
  if(detail)node(menu,'p',null,detail);menu.scrollTop=0;header.lastChild.focus({preventScroll:true});return calls
 }
 function lane(t){const p=node(menu,'div','hgrid');for(let i=0;i<t.length;i+=2)btn(p,t[i],t[i+1]);return p}
 function localPos(x,y,z,yaw){
  const root=local.pivot;root.position.set(x,y,z);root.rotation.y=yaw;angle=yaw-pi;tilt=.158;boom=0;padIndex=null;release()
 }
 function ground(){
  if(!inside)return;
  fighting=false;eye=null;pose='walk';doc.classList.remove('acombat516');hide();localPos(0,0,spawnZ,pi);hall.masks.visible=true;
  env.audio?.arena516?.('hall');scores()
 }
 function fight(){if(!inside)return;hide();stage.clear();fighting=true;env.audio?.arena516?.('fight');doc.classList.add('acombat516');eye=null;hall.masks.visible=false}
 function leave(force=false){
  if(!inside||(!force&&fighting))return;
  inside=false;stopped=true;clearInterval(pvpLoop);clearTimeout(rankLoop);clearTimeout(fade);
  release();clip?.pause();env.audio?.arena516?.('');doc.classList.remove('ah516','acombat516');
  api.leave();layer?.remove();stage?.clear();free(hall.room);models.clear();local=hall=null;calls++
 }
 function place(where,watch){
  if(!inside)return;
  hide();pose=where;viewId=watch||'';
  const ids=[...others.keys(),api.user].sort(),i=Math.max(0,ids.indexOf(api.user));seat=i;
  if(where==='sit')localPos((i<5?-1:1)*(seatX+i%5*1.01),.62,seatZ,pi);
  else if(where==='rail')localPos((i%2?1:-1)*(upperX+.65),upperY,Math.floor(i/2)%14*1.1-9,i%2?-pi/2:pi/2);
  else {pose="walk";localPos(0,0,seatZ,pi)}
  hint(where==='sit'?'Front row · Move to stand up':where==='rail'?'Upper deck · Move to explore':'Ringside')
 }
 function choice(){
  card('Ringside','Watch from the front row or take the stairs beside the ring. You can come and go during a match.');
  lane(['Take a seat',()=>place('sit'),'Upper deck',()=>place('rail'),'Ground floor',()=>place('walk'),'Cheer',()=>{hide();actedAt=performance.now()+2600}]);
  const games=live();
  if(!games.length)node(menu,'p',null,'The ring is open. Start a match at the trainer.');
  for(const d of games)btn(menu,labels(d),()=>place('sit',d.id),'wide gold');
  btn(menu,'Meet the trainer',trainer,'wide')
 }
 function stats(tab='daily'){
  card('Champions','Player duels only. Today starts at midnight Eastern. AI training earns XP.');
  const grid=lane(['Today',()=>stats('daily'),'All time',()=>stats('lifetime')]);
  grid.children[+(tab==='lifetime')].classList.add('gold');
  function update(){
   let box=menu.querySelector('.hboards');if(!box)box=node(menu,'div','hboards');box.replaceChildren();
   const row=(a,b,c)=>{const line=node(box,'div','ht');node(line,'span',null,a);node(line,'b',null,b);node(line,'i',null,c)};
   row('Player','Today','Total');const entries=ranking?.[tab];
   if(!entries?.length)node(box,'p',null,entries?'The first win is still up for grabs.':'Waiting for scores…');
   entries?.forEach((p,i)=>row((i+1)+'  '+p.name,p.today,p.lifetime))
  }
  menu.reboard=update;update();scores()
 }
 async function scores(){
  const session=hall;if(!inside)return;
  try{
   const r=await api.board();if(!inside||session!==hall||!r)return;ranking=r;
   if(menu.querySelector('.hboards'))menu.reboard();
   const daily=r.daily?.[0],life=r.lifetime?.[0];
   hall.rank.draw(daily?daily.name+'  ·  '+daily.today+' TODAY':'FIRST WIN OPEN',life?'ALL TIME    /    '+life.name+'   ·   '+life.lifetime+' WINS':'DUELS   /   DAILY & ALL TIME')
  }catch{if(session===hall&&hall)hall.rank.draw('CHAMPIONS','RECONNECTING')}
  if(inside&&session===hall){clearTimeout(rankLoop);rankLoop=setTimeout(scores,cut((ranking?.next||Infinity)-Date.now()+150,1500,14000))}
 }
 async function trainer(){
  if(!inside||fighting)return;
  const n=card('Meet your trainer','Loading your heroes…');
  let d;
  try{d=await api.load()}catch{if(n===calls){menu.lastChild.textContent='Couldn’t load your heroes.';btn(menu,'Retry',trainer)}return}
  if(n!==calls||!inside||fighting)return;
  menu.lastChild.textContent=d.list.length?'Select a fighter. Train against AI for XP or challenge a player in this room.':'Choose an active hero to get started. All earlier heroes and their XP stay in My heroes.';
  if(d.list.length){
   const sel=node(menu,'select');sel.setAttribute('aria-label','Select fighter');
   for(const h of d.list){const o=node(sel,'option',null,h.name+' · '+h.rarity+' · Lv '+h.level);o.value=h.id;o.selected=h.id===d.sel}
   const detail=node(menu,'p',null,'Checking trainer…');
   const run=async(mode,target)=>{
    if(n!==calls||fighting)return;
    await api.enter(mode,sel.value,target);if(mode==='rest'&&n===calls)trainer()
   };
   btn(menu,d.done?'Fight AI  ·  Earn XP':'Start your first lesson',()=>run(d.done?'ai':'lesson'),'wide gold');
   lane(['Practice',()=>run('practice'),'Level & skills',()=>run('stats')]);
   const rest=btn(menu,'Use skips',()=>run('rest'),'wide');rest.hidden=true;
   sel.onchange=async()=>{const id=sel.value;rest.hidden=true;
    const st=await api.status(id);if(n!==calls||id!==sel.value)return;
    detail.textContent=st?(st.ready?st.ready+' AI fights ready':'Resting · '+st.wait)+'   /   '+st.skips+' skips owned':'Practice is free.';
    if(st&&!st.ready){rest.hidden=false;rest.textContent='End rest for '+st.cost+' skips';rest.disabled=st.skips<st.cost}
   };sel.onchange().catch(()=>{detail.textContent='See your rest timer after training.'});
   if(d.done){
    const rivals=Array.from(peers).filter(([id,p])=>!p.duel&&others.has(id));
    if(!rivals.length)node(menu,'p',null,'Invite a friend into the Arena to unlock a duel.');
    for(const [id] of rivals){const name=others.get(id).username;btn(menu,'Challenge '+name,()=>run('duel',name),'wide')}
   }
  }else btn(menu,'Claim starter hero',async()=>{try{await api.starter();await trainer()}catch(e){menu.querySelector('p').textContent=e.message}},'wide gold');
  lane(['My heroes',()=>api.shop('mine'),'Hero Shop',()=>api.shop('shop'),'XP & boosts',()=>api.shop('boost'),'Training skips',()=>api.shop('skips')])
 }
 function build(){
  layer=node(document.getElementById('bw'),'div');layer.id='hall516';
  const head=node(layer,'div','hline');node(head,'b','hbrand','THE ARENA');btn(head,'Standings',()=>stats());btn(head,'Bar',()=>api.bar());btn(head,'Exit',()=>leave());
  const dock=node(layer,'div','hdock');action=btn(dock,'Trainer',()=>near()(),'gold');btn(dock,'Watch',choice);btn(dock,'Cheer',()=>{actedAt=performance.now()+2600});
  const pad=node(layer,'div','hstick');joy=node(pad,'i');summary=node(layer,'div','hscore');msg=node(layer,'div','hmsg');msg.setAttribute('role','status');
  menu=node(layer,'section','hcard');menu.setAttribute('role','dialog');menu.setAttribute('aria-label','Arena');menu.hidden=true;
  pad.onpointerdown=e=>{if(stick!=null)return;pad.setPointerCapture(e.pointerId);stick=e.pointerId;pad.onpointermove(e)};
  pad.onpointermove=e=>{if(e.pointerId!==stick)return;const r=pad.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,d=Math.max(40,Math.hypot(x,y));walk=[x/d,y/d];joy.style.transform='translate('+40*x/d+'px,'+40*y/d+'px)'};
  pad.onlostpointercapture=()=>{stick=null;walk=[0,0];joy.style.transform=''};
  layer.onpointerdown=e=>{
   if(!menu.hidden&&e.target===layer){hide();return}
   if(e.target!==layer||drag||e.button!==0)return;
   layer.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY,touch:e.pointerType!=='mouse'}
  };
  layer.onpointermove=e=>{
   if(drag?.id!==e.pointerId)return;
   const d=drag,f=d.touch?.005*amount(prefs.touch??50):.004*amount(prefs.mouse??50);
   if(!d.touch){
    if(!(e.buttons&1))return;
    if(document.pointerLockElement===layer){turn+=e.movementX*f;look+=e.movementY*f;return}
    if(!d.started){
     if(Math.hypot(e.clientX-d.x,e.clientY-d.y)<=5)return;
     d.started=true;
     if(layer.requestPointerLock&&!document.pointerLockElement)try{
      d.pending=true;
      layer.requestPointerLock()?.catch(()=>{d.pending=false})
     }catch{d.pending=false}
    }
   }
   turn+=(e.clientX-d.x)*f;look+=(e.clientY-d.y)*f;d.x=e.clientX;d.y=e.clientY
  };
  layer.onlostpointercapture=e=>{if(e.pointerId===drag?.id&&!drag.pending&&document.pointerLockElement!==layer)drag=null};
  layer.onpointerup=layer.onpointercancel=e=>{if(e.pointerId===drag?.id)endLook()};
  layer.onwheel=e=>{
   if(!menu.hidden||mounted()||e.ctrlKey||e.metaKey)return;
   e.preventDefault();zoomBy(cut(e.deltaY*(e.deltaMode===1?32:e.deltaMode===2?layer.clientHeight:1),-180,180)*.00145)
  };
 }
 function endLook(){
  drag=null;if(layer&&document.pointerLockElement===layer)document.exitPointerLock()
 }
 function standardRadius(){return env.root.clientWidth<.9*env.root.clientHeight?4.35:3.95}
 function zoomBy(delta){zoomTarget=cut((zoomTarget||standardRadius())*Math.exp(delta),1.65,9)}
 function near(){
  const {x,z}=local.pivot.position;let t='Trainer',f=trainer;
  if(pose==='sit'||pose==='rail'){t='Ground floor';f=()=>place('walk')}
  else if(z>25.85&&Math.abs(x)<2.67){t='Exit Arena';f=()=>leave()}
  else if(x>counterX-3.5&&z>counterZ-4.1){t='Fruit bar';f=()=>api.bar()}
  else if(z< -9){t='Standings';f=()=>stats()}
  else if(z<seatZ+3.25){t='Take a seat';f=()=>place('sit')}
  const key=BWPad.hint('interact','E');
  if(key)t=key+' · '+t;
  if(action.textContent!==t)action.textContent=t;return f
 }
 function shortcut(e){
  if(!inside||fighting||e.ctrlKey||e.metaKey||e.altKey||api.busy()||document.querySelector('.askwrap.open,.hdwrap.open'))return;
  if(doc.classList.contains('ashop516')){if(e.key==='Escape'){e.stopImmediatePropagation();api.back()}return}
  if(e.key==='Escape'){e.stopImmediatePropagation();e.preventDefault();if(!e.repeat)menu.hidden?leave():hide();return}
  if(!menu.hidden)return;
  if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyE'].includes(e.code)){
   e.preventDefault();e.stopImmediatePropagation();if(e.code==='KeyE'){if(!e.repeat)near()()}else keys.add(e.code)
  }
 }
 function listen(type,fn){window.addEventListener(type,fn,{capture:true,signal:active.signal})}
 listen('keydown',shortcut);listen('keyup',e=>keys.delete(e.code));listen('blur',release);
 listen('bwinputchange',()=>{if(inside&&help)msg.textContent=instructions()});
 listen('mouseup',e=>{if(inside&&drag&&!drag.touch&&e.button===0)endLook()});
 listen('pointerlockchange',()=>{
  if(!layer)return;
  if(document.pointerLockElement===layer){
   if(!inside||!drag||drag.touch)endLook();else{drag.pending=false;drag.locked=true}
  }else if(drag?.locked)endLook()
 });
 listen('pointerlockerror',()=>{if(drag)drag.pending=false});
 listen('visibilitychange',()=>{if(inside){release();padIndex=null}});
 function stickPad(dt){
  const pad=BWPad.current();
  if(!pad){padIndex=null;return [0,0]}
  const was=lastButtons,changed=padIndex!==pad.index||revision!==BWPad.revision;
  lastButtons=pad.buttons.map(b=>b?.pressed);padIndex=pad.index;revision=BWPad.revision;
  const hit=i=>!changed&&lastButtons[i]&&!was[i];
  if(hit(BWPad.button('back')))menu.hidden?leave():hide();
  else if(hit(BWPad.button('interact'))){
   const el=document.activeElement;
   if((menu.hidden?layer:menu).contains(el)&&el.matches('button'))el.click();
   else if(menu.hidden)near()()
  }else if([12,13,14,15].some(hit)){
   const btns=Array.from((menu.hidden?layer:menu).querySelectorAll('button,select')).filter(x=>x.offsetWidth&&!x.disabled);
   const idx=btns.indexOf(document.activeElement),dir=hit(12)||hit(14)?-1:1;
   if(document.activeElement?.tagName==='SELECT'&&(hit(14)||hit(15))){
    const s=document.activeElement;s.selectedIndex=(s.selectedIndex+s.length+dir)%s.length;s.onchange()
   }else btns[(idx<0?0:idx+dir+btns.length)%btns.length]?.focus()
  }
  if(!inside||!menu.hidden||mounted())return [0,0];
  const [lx,ly,rx,ry]=pad.axes||[],d=(prefs.deadzone??16)/100,[x,y]=radial(rx,ry,d);
  turn+=x*dt*2.3*amount(prefs.stick??50);look+=y*dt*1.5*amount(prefs.stick??50);
  const toward=BWPad.pressed('zoomin',pad),away=BWPad.pressed('zoomout',pad);
  if(toward!==away&&!changed)zoomBy((toward?-1:1)*dt*1.3);
  return radial(lx,ly,d)
 }
 function move(dt){
  if(mounted()||document.hidden){release();padIndex=null;return}
  const [px,pz]=stickPad(dt);if(!inside||!menu.hidden||mounted())return;
  const key=k=>+keys.has(k);
  turn+=dt*1.85*(key('ArrowRight')-key('ArrowLeft'));look+=dt*(key('ArrowDown')-key('ArrowUp'));
  angle-=cut(turn,-1,1);tilt=cut(tilt+cut(look,-1,1)*(prefs.invertY?-1:1),-.14,.96);
  turn=look=0;
  const [tx,tz]=radial(walk[0],walk[1],.08);
  let u=key('KeyD')-key('KeyA')+tx+px,v=key('KeyS')-key('KeyW')+tz+pz;
  const cap=Math.max(1,Math.hypot(u,v)),p=local.pivot.position;
  if(u||v){
   if(pose==='sit'){place('walk');return}
   if(layer.contains(document.activeElement))document.activeElement.blur();
   pose='walk';actedAt=0;
   const c=Math.cos(angle),s=Math.sin(angle),dx=(u*c+v*s)*4.36*dt/cap,dz=(v*c-u*s)*4.36*dt/cap;
   local.pivot.rotation.y=Math.atan2(dx,dz);
   if(ok(p.x+dx,p.z,p.y))p.x+=dx;
   p.y=elevation(p.x,p.z,p.y);
   if(ok(p.x,p.z+dz,p.y))p.z+=dz;
   p.y=elevation(p.x,p.z,p.y);
  }
  near()
 }
 function add(id,rec){
  const pivot=group(hall.room),o={pivot,last:new V(),serial:rec.serial};models.set(id,o);
  const shade=new T.Mesh(new T.PlaneGeometry(1.26,.96),new T.ShaderMaterial({
   transparent:true,depthWrite:false,
   vertexShader:`varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec2 q;void main(){gl_FragColor=vec4(.008,.014,.028,.76*pow(max(0.,1.-dot(q,q)),2.));}`
  }));
  shade.position.set(0,.016,0);shade.rotation.x=-pi/2;pivot.add(shade);o.shade=shade;
  const wear={...rec.wear},cape=/Mastery Cape|^(Manta|Eclipse|Phoenix) Cape$/.test(wear.back)?wear.back:null;
  if(cape)delete wear.back;for(const k of ['bubble','rodskin','title'])delete wear[k];
  function attach(model){
   if(!inside||models.get(id)!==o){free(model.group);return}
   pivot.add(model.group);o.model=model;if(cape)model.setMastery(cape);
   if(id!=='local'&&!id.startsWith('npc'))o.label=board(pivot,0,2.14,0,1.47,.29,String(rec.username||'Guest').slice(0,26),'',0,'#fff7c8',384)
  }
  person({...rec.avatar,wear},signal).then(attach).catch(()=>{if(!inside||signal.aborted)return;person({},signal).then(attach).catch(()=>{if(inside)hint('Avatar unavailable. Reconnect to reload.')})});return o
 }
 function start(){
  if(inside||ended||!api)return;
  mood=0;lastBeat='';actedAt=nextRoar=0;hall=bowl();inside=true;build();api.start();doc.classList.add('ah516');
  stage=spectator(hall,api);
  local=add('local',player);localPos(0,0,spawnZ,pi);pose='walk';viewId='';angle=0;
  for(const sign of [-1,1]){
   const who=add('npc'+sign,{avatar:sign<0?{body:'masc',skin:'#a56846',hair:'short',build:'athletic'}:{body:'fem',hair:'wavy'}});
   who.pivot.position.set(sign*counterX,0,counterZ-.73)
  }
  clip??=new Audio('boardwalk/applause516.mp3');
  env.audio?.arena516?.('hall');zoomTarget=zoom=0;
  hint(instructions(),true);near();
  scores();api.roster().catch(()=>{});api.poll();pvpLoop=setInterval(()=>{if(inside&&!document.hidden)api.poll()},1900)
 }
 function packet(){
  if(stopped&&!inside){stopped=false;return {off:true}}
  if(!inside)return;
  const now=performance.now(),p=local.pivot.position,d={x:round(p.x),y:round(p.y),z:round(p.z),r:round(local.pivot.rotation.y),pose:performance.now()<actedAt?'cheer':pose};
  if(fighting){d.duel=api.sample();d.busy=true}
  const next=JSON.stringify(d);if(lastMode===next&&now-prev<1300)return;
  lastMode=next;prev=now;return d
 }
 function receive(id,d){
  if(!d||d.off){if(peers.has(id))peers.get(id).off=true;return}
  if(![d.x,d.y,d.z,d.r].every(Number.isFinite)||Math.abs(d.x)>edgeX+.05||d.z<north-.05||d.z>south+.05||Math.abs(d.r)>40||d.y<0||d.y>upperY+.05)return;
  peers.set(id,{x:d.x,y:d.y,z:d.z,yaw:d.r,pose:d.pose==='sit'?'sit':d.pose==='cheer'?'cheer':null,busy:!!d.busy,until:performance.now()+4300,duel:verify(d.duel,api)})
 }
 function live(){
  const all=new Map();
  for(const [id,a] of [...peers].sort((a,b)=>a[0].localeCompare(b[0]))){
   const d=a.duel;if(d&&others.has(id)&&!all.has(d.id))all.set(d.id,d)
  }
  return [...all.values()]
 }
 function labels(d){return (d.end===3?"DRAW  ·  ":"")+d.fighters.map((f,i)=>api.name(f.hero)+(d.end?(d.end===i+1?'  ★':''):'  '+Math.ceil(cut(f.hp,0,100))+'%')).join('    vs    ')}
 const solids=cameraSolids(),direction=new V();
 function view(v,asp,lens,out,t){
  const [a,b]=v.actors;if(!a||!b)return;
  const w=Math.abs(a.x-b.x),mid=(a.x+b.x)/2;
  // Maintain the original axis for dodge timing. Track from behind the near shoulder.
  const yaw=(asp<.81?.34:.49),pitch=.145,th=Math.tan(lens/2),size=Math.max(a.size,b.size);
  const want=Math.max((w*.5*Math.cos(yaw)+.67*size)/(asp*th*.92)+w*.5*Math.sin(yaw),(2.55*size)/(2*th));
  const now=performance.now(),c=v.liveCam516??={x:mid,r:want,t:now};
  const blend=1-Math.exp(-Math.min(.1,(now-c.t)/1000)*8);c.t=now;
  c.x=mid+cut((c.x-mid)*(1-blend),-.18*size,.18*size);c.r=Math.max(want,c.r+(want-c.r)*blend);
  t[0]=c.x;t[1]=size*.86+Math.min(.8,c.r*th*.14);t[2]=0;
  out[0]=c.x-c.r*Math.sin(yaw)*Math.cos(pitch);out[1]=t[1]+Math.sin(pitch)*c.r;out[2]=Math.cos(yaw)*Math.cos(pitch)*c.r;
  fov=lens*180/pi;eye=out.slice();focus=t.slice()
 }
 function orbitDistance(length,dt){
  let limit=length,soft=length;
  const p=[goal.x,goal.y,goal.z],v=[direction.x,direction.y,direction.z];
  for(const b of solids){
   // A rounded clearance envelope starts easing before an edge crosses
   // the sightline. The exact intersection remains the hard safety stop.
   if(v[1]>=0&&p[1]>b[3])continue;
   const dist2=t=>{
    const x=p[0]+t*v[0],y=p[1]+t*v[1],z=p[2]+t*v[2];
    return Math.max(b[0]-x,0,x-b[1])**2+Math.max(b[2]-y,0,y-b[3])**2+Math.max(b[4]-z,0,z-b[5])**2
   };
   if(dist2(0)>(soft+1.5)**2)continue;
   let near=0,far=limit;
   for(let i=0;i<3;i++){
    const a=b[i*2]-p[i],z=b[i*2+1]-p[i],d=v[i];
    if(Math.abs(d)<1e-6){if(a>0||z<0){far=-1;break}continue}
    near=Math.max(near,Math.min(a/d,z/d));far=Math.min(far,Math.max(a/d,z/d))
   }
   if(near<=far)limit=near;
   for(let t=.25;t<soft;t+=.25)soft=Math.min(soft,t+10*dist2(t)/t)
  }
  const target=Math.max(.09,Math.min(limit,soft));
  boom=boom?boom+(target-boom)*(1-Math.exp(-dt*(target<boom?20:9))):target;
  return boom=Math.min(boom,Math.max(.09,limit))
 }
 function pointCamera(battle,dt){
  const p=local.pivot.position,aspect=env.root.clientWidth/env.root.clientHeight||innerWidth/innerHeight;
  camera.aspect=aspect;camera.fov=58;camera.near=.07;
  if(battle&&eye){
   const ratio=(api.run?.v?.canvas.clientHeight||innerHeight*.81)/innerHeight;
   camera.fov=fov;camera.aspect=aspect/ratio;
   camera.position.fromArray(eye).multiplyScalar(scale);camera.position.y+=deck;goal.fromArray(focus).multiplyScalar(scale);goal.y+=deck;
   // Cover the full projected diagonal and an off-centre fight. The
   // near plane must never cut the mat or a corner in the foreground.
   camera.near=Math.max(.12,camera.position.distanceTo(goal)-13.5);camera.lookAt(goal);camera.updateProjectionMatrix();camera.projectionMatrix.elements[5]*=ratio;camera.projectionMatrix.elements[9]-=1-ratio;
   return
  }
  if(pose==='sit'||pose==='rail'){
   const a=pose==='sit'?0:Math.sign(p.x)*1.17;
   const dist=aspect<.75?16.5:11.9;
   camera.position.set(Math.sin(a)*dist,pose==='sit'?4.15:6.82,Math.cos(a)*dist);
   goal.set(0,1.66,0);
   camera.near=.08;camera.fov=aspect<.75?62:44;
  }else{
   const target=zoomTarget||standardRadius();
   zoom=zoom?zoom+(target-zoom)*(1-Math.exp(-dt*14)):target;
   goal.set(p.x,p.y+1.29,p.z);
   direction.set(Math.sin(angle)*Math.cos(tilt),Math.sin(tilt),Math.cos(angle)*Math.cos(tilt));
   const distance=orbitDistance(zoom,dt);
   camera.position.copy(goal).addScaledVector(direction,distance)
  }
  camera.lookAt(goal);camera.updateProjectionMatrix()
 }
 function tick(time,dt){
  const now=performance.now();
  for(const [id,o] of peers){
   const a=others.get(id);
   if(o.until<now||o.off){peers.delete(id);if(a?.pivot){a.pivot.visible=true;if(a.tag)a.tag.style.display=''}continue}
   if(a?.pivot){a.pivot.visible=false;if(a.tag)a.tag.style.display='none'}
  }
  if(!inside)return false;
  if(fighting&&!api.run)ground()
  if(!fighting)move(dt);if(!inside)return false;
  const streams=fighting?[]:live(),watched=streams.find(x=>x.id===viewId)||streams[0];
  if(watched)viewId=watched.id;
  const run=fighting?api.run:null;
  if(!fighting&&!mounted()&&api.run===null&&menu.hidden)layer.style.pointerEvents='auto';
  const event=watched||run&&{id:run.id,fighters:run.act,end:run.over,fx:run.v?.el},happening=!!(fighting||watched);
  const key=event?.end?'finish':event?.fighters?.some(a=>a?.name==='ultimate'||a?.name==='ko')?'power':event?.fx?.length?'element':event?.fighters?.some(a=>a?.name==='hit')?'hit':now<actedAt?'cheer':happening?'fight':'';
  const label=watched?labels(watched):'';if(summary.textContent!==label)summary.textContent=label;
  if(key!==lastBeat){
   lastBeat=key;
   if(key){mood=key==='finish'?1.5:key==='power'?1:key==='element'?.72:key==='cheer'?.93:.5;
    if((now>nextRoar||key==='finish')&&!prefs.muted&&prefs.master&&prefs.effects!==0&&!document.hidden){
     clip.currentTime=0;clip.volume=cut(prefs.master*(prefs.effects??55)/10000*(key==='finish'?.9:.5),0,1);clip.play().catch(()=>{});nextRoar=now+5400
    }
   }
  }
  if(clip)clip.muted=!!prefs.muted||!prefs.master||prefs.effects===0||document.hidden;
  mood=Math.max(0,mood-dt*.5);
  pointCamera(fighting,dt);
  hall.anim(time,happening,Math.min(1,mood),camera);
  hall.masks.visible=true;
  // Hide only the near-side obstructions. Keep the rear ropes and end
  // pads connected when an offset camera tracks a fighter into a corner.
  for(const part of hall.masks.children){
   const {normal,corner}=part.userData,p=camera.position;
   part.visible=!happening||(normal?normal.dot(p)<2.5:corner[0]*p.x<2.5||corner[1]*p.z<2.5)
  }
  stage.draw(watched,dt);
  for(const [id,o] of peers){
   const a=others.get(id);if(!a||o.busy)continue;
   let rig=models.get(id);
   if(rig&&rig.serial!==a.serial){free(rig.pivot);models.delete(id);rig=null}
   if(!rig){rig=add(id,a);rig.pivot.position.set(o.x,o.y,o.z)}
   rig.pivot.position.lerp(origin.set(o.x,o.y,o.z),Math.min(1,dt*13));rig.pivot.rotation.y=o.yaw
  }
  for(const [id,o] of models){
   const self=id==='local',npc=id.startsWith('npc'),peer=peers.get(id);
   if(!self&&!npc&&!peer){free(o.pivot);models.delete(id);continue}
   const p=o.pivot.position,dist=Math.min(.3,p.distanceTo(o.last));o.last.copy(p);
   o.pivot.visible=!(self&&(fighting||pose!=='walk'||boom<.82)||peer?.busy||fighting&&p.z>4);
   o.shade.visible=!!o.model&&(p.y===0||p.y===upperY);
   if(o.label)o.label.plate.quaternion.copy(camera.quaternion).premultiply(o.pivot.quaternion.clone().invert());
   const anim=npc?(Math.cos(time+Math.sign(p.x))>.94?'wave':null):self?(now<actedAt?'cheer':pose==='sit'?'sit':null):peer.pose;
   if(o.model){
    o.model.act(anim,time);
    const footfall=o.model.update(dt,dist);
    if(self&&footfall&&pose==='walk'&&!fighting&&dist>0&&!document.hidden)
     env.audio?.step?.('street',Math.min(4.36,dist/Math.max(.001,dt)))
   }
  }
  env.renderer.render(hall.room,camera);return true
 }
 function dispose(){ended=true;leave(true);active.abort();free(building);if(window.openArena516===start){delete window.openArena516;delete window.hall516}}
 try{
  const k='arenaResume516:'+api?.user, r=JSON.parse(sessionStorage.getItem(k));if(r)sessionStorage.removeItem(k);
  if(r&&Date.now()-r.time<1800000)setTimeout(async()=>{
   if(ended||inside||!api||api.busy())return;start();
   if(r.training){await api.roster();if(!ended&&inside&&!fighting)hint("Return to Trainer and select your hero to resume AI training.")}
  },1400)
 }catch{}
 window.openArena516=start;window.hall516={get inside(){return inside},start,packet,receive,view,trainer,ground,scores,fight};
 return {tick,dispose}
}
