// East end of the pier. X/Z and yaw are also used by the interaction layer.
import * as T from './three.js?v=7e29b55e';
import {person} from './person.js?v=7e29b55e';
export const spots=[49,51,53,55,66,69].map(z=>({x:14.95,z,yaw:Math.PI/2}));
export const shop={x:9,z:54};
const tau=2*Math.PI,navy=0x112f45,teal=0x167470,amber=0xffba40,white=0xfff6db,red=0xfa432e;
const sat=x=>Math.min(1,Math.max(0,x)),ease=x=>(x=sat(x),x*x*(3-2*x));
const V=T.Vector3;

// Bake the small fittings into vertex-coloured batches, one per moving part.
function batch(){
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
 function mesh(parent,flat=false){
  const geo=new T.BufferGeometry();
  for(const [key,data] of [['position',pts],['color',colors]])geo.setAttribute(key,new T.BufferAttribute(new Float32Array(data),3));
  geo.computeVertexNormals();
  const M=flat?T.MeshBasicMaterial:T.MeshLambertMaterial;
  const m=new T.Mesh(geo,new M({side:T.DoubleSide,vertexColors:true}));parent.add(m);return m
 }
 return {box,tube,panel,tri,mesh}
}
function sign(parent,w,h,x,y,z,label){
 const c=document.createElement('canvas');c.width=768;c.height=Math.round(c.width*h/w);
 const g=c.getContext('2d');g.fillStyle='#0d3749';g.fillRect(0,0,c.width,c.height);
 g.strokeStyle='#fbc469';g.lineWidth=6;g.strokeRect(9,9,c.width-18,c.height-18);
 g.font='bold '+Math.round(c.height*.59)+'px Georgia,serif';g.fillStyle='#ffe1a2';g.textAlign='center';g.textBaseline='middle';
 g.fillText(label,384,c.height*.52,690);
 const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:texture}));
 m.position.set(x,y,z);m.rotation.y=Math.PI;parent.add(m)
}
export async function pier(scene,signal){
 const stand=new T.Group();stand.position.set(shop.x,2,shop.z);scene.add(stand);stand.name='Bait and tackle';
 const b=batch(),wood=0x9d5331;
 b.box(0,.49,.28,2.7,.98,.55,teal);
 for(let i=-5;i<=5;i++)b.box(i*.24,.5,0,.225,.89,.025,i%2?0x1f7770:0x23817c);
 b.box(0,.13,-.03,2.71,.1,.07,navy);
 b.box(0,.98,.26,2.8,.12,.66,wood);
 for(const x of [-1.27,1.27]){
  for(const z of [.1,1.58])b.box(x,1.28,z,.1,2.56,.1,wood);
  b.box(x,.5,1.02,.09,1,.98,teal);
  b.box(x,1,1.02,.14,.08,1.1,wood);
 }
 b.box(0,.54,1.61,2.62,1.08,.1,teal);
 for(let i=0;i<11;i++){
  const l=-1.54+i*.28,r=l+.28,c=i%2?white:0x167a82;
  b.panel([l,2.43,-.26],[l,2.89,1.8],[r,2.89,1.8],[r,2.43,-.26],c);
  b.box(l+.14,2.36,-.26,.28,.17,.055,c)
 }
 b.box(0,2.75,-.06,2.62,.53,.1,wood);
 sign(stand,2.56,.47,0,2.75,-.119,'Bait & Tackle');
 sign(stand,1.89,.38,0,.55,-.03,'FISHING PIER');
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
 b.mesh(stand).castShadow=true;
 const paint=batch();
 for(const {x,z} of spots){
  paint.tube(x,2.012,z,x,2.018,z,.58,.58,amber,36);
  paint.tube(x,2.019,z,x,2.021,z,.54,.54,navy,36);
  const p=(a,h)=>[x+a,2.024,z+h];
  for(let i=0;i<20;i++){
   const pt=a=>p(.142*Math.sin(a),.246*Math.cos(a)+.065);
   paint.tri(p(0,.065),pt(i*tau/20),pt((i+1)*tau/20),white)
  }
  paint.tri(p(0,-.11),p(-.16,-.32),p(.16,-.32),amber);
  paint.tube(x+.03,2.025,z+.185,x+.03,2.029,z+.185,.027,.027,navy)
 }
 paint.mesh(scene,true).name='Casting marks';
 const npc=await person({body:'masc',hat:'cap',hatColor:'#e18d33',hair:'short',facial:'none',hairColor:'#463122',skin:'#ca8e67',top:'hoodie',topColor:'#136779',bottom:'jeans',shoes:'sneakers'},signal);
 signal.throwIfAborted();
 const keeper=new T.Group();keeper.position.set(0,0,1);keeper.rotation.y=Math.PI;
 stand.add(keeper);keeper.add(npc.group);
 let age=0;
 return (dt,time,player)=>{
  age+=dt;if(age<.05)return;
  const close=player&&player.z<=shop.z+.25&&Math.hypot(player.x-shop.x,player.z-shop.z)<3.8;
  const turn=close?Math.atan2(shop.x-player.x,shop.z+1-player.z):.16*Math.sin(time*.82);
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
 const geo=new T.BufferGeometry(),attr=new T.BufferAttribute(new Float32Array(33*12),3),colors=[],idx=[];
 for(let i=0;i<=32;i++){
  const c=new T.Color(i>=17?0xd4f7fd:i%4===0?amber:navy);
  for(let j=0;j<4;j++){
   colors.push(c.r,c.g,c.b);
   if(i&&i!==17){const a=i*4+j,b=i*4+(j+1)%4;idx.push(a-4,b-4,a,b-4,b,a)}
  }
 }
 geo.setAttribute('position',attr);geo.setAttribute('color',new T.BufferAttribute(new Float32Array(colors),3));geo.setIndex(idx);
 const shaft=new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}));
 shaft.frustumCulled=false;all.add(shaft);
 const grip=new V(),tip=new V(),end=new V(),tmp=new V();
 function ring(i,p,r){
  attr.setXYZ(4*i,p.x-r,p.y,p.z);attr.setXYZ(4*i+1,p.x,p.y+r,p.z);
  attr.setXYZ(4*i+2,p.x+r,p.y,p.z);attr.setXYZ(4*i+3,p.x,p.y-r,p.z)
 }
 return (kind,t,model)=>{
  all.visible=!!kind&&!!model?.grip;if(!all.visible)return;
  model.grip(grip);pivot.worldToLocal(grip);
  const cast=kind==='cast',reeling=kind==='reel',caught=kind==='catch',bite=kind==='bite',miss=kind==='miss';
  const swing=cast?ease((t-.25)/.19):0;
  const phase=kind==='equip'?ease(t/.45):kind==='unequip'?1-ease(t/.4):1;
  all.scale.setScalar(Math.max(.001,phase));all.position.copy(grip).multiplyScalar(1-phase);
  const pump=Math.sin(t*10);
  let degrees=30,bend=.09;
  if(cast){degrees+=80*ease(t/.25)-95*swing+15*ease((t-.44)/.44);bend+=.32*Math.sin(swing*Math.PI)}
  if(bite){degrees=30-18*ease(t/.15)+2*pump;bend=.09+.28*ease(t/.135)}
  if(reeling){degrees=12+48*ease(t/.22)+6*pump*Math.sin(Math.PI*sat(t));bend=.37+.29*Math.sin(Math.PI*sat(t))}
  if(caught){degrees=60+15*ease(t/.17);bend=.37-.26*ease(t/.4)}
  if(miss)degrees=12+18*ease(t/.42);
  const angle=degrees*Math.PI/180;
  handle.position.copy(grip);handle.rotation.x=-angle;
  reel.position.copy(grip);crank.position.set(grip.x+.084,grip.y-.108,grip.z+.08);crank.rotation.x=reeling?10*t:0;
  tip.copy(grip);
  for(let i=0;i<=16;i++){
   const a=angle-bend*(i/16)**2,d=i?.117:.28;
   tip.y+=Math.sin(a)*d;tip.z+=Math.cos(a)*d;
   ring(i,tip,.023-i*.00089)
  }
  const flying=cast?ease((t-.44)/.44):1,pull=reeling?ease(t):caught?1:0;
  const tucked=kind==='equip'||kind==='unequip'||miss;
  const sink=bite?ease(t/.13):reeling?1-ease(t/.12):0;
  end.set(-.36,-1.935+.033*Math.sin(t*4)-.5*sink,7.4);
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
  const ripple=kind==='wait'?t/.44:bite?t/.55:reeling?(t-.35)/.35:-1;
  spray.visible=ripple>=0&&ripple<1;
  if(spray.visible){spray.position.set(-.36,-1.953,7.4);spray.scale.set(.16+ripple,Math.sin(Math.PI*ripple),.16+ripple)}
 }
}
const phases=new Set(['equip','cast','wait','bite','reel','catch','miss','unequip']);
export function rod(pivot){
 let animate;
 return (kind,seconds,model)=>{
  const state=phases.has(kind)?kind:null;
  if(state&&!animate)animate=build(pivot);
  animate?.(state,Number.isFinite(seconds)?Math.max(0,seconds):0,model)
 }
}
