import * as T from './three.js?v=18a1fb25';
import {batch,signInk} from './tackle.js?v=18f5be870a';
import {person} from './person.js?v=18f5be870a';
const pi=Math.PI,tau=pi*2,V=T.Vector3,midnight=0x11182f,rim=0x384461,metal=0x798398,ice=0x63f6ff,gold=0xffc055,ruby=0xff4569;
const accents=[0x2477ff,0xff486a],cut=(x,a,b)=>Math.min(b,Math.max(a,x)),round=x=>Math.round(x*100)/100;
const group=(p,x=0,y=0,z=0)=>{let a=new T.Group();p.add(a);a.position.set(x,y,z);return a};
function free(o){o?.removeFromParent();o?.traverse(n=>{n.geometry?.dispose();n.material?.map?.dispose();n.material?.dispose()})}
function board(p,x,y,z,w,h,title,sub='',yaw=0,color='#ffca67',size=1024){
 const c=document.createElement('canvas');c.width=size;c.height=Math.round(size*h/w);
 const g=c.getContext('2d'),W=c.width,H=c.height;
 const plate=new T.Mesh(new T.PlaneGeometry(w,h),signInk(c));
 plate.position.set(x,y,z);plate.rotation.y=yaw;p.add(plate);
 function draw(t,l){
  g.fillStyle='#080f27';g.fillRect(0,0,W,H);g.lineWidth=Math.max(2,H*.018);g.strokeStyle=color;
  g.strokeRect(H*.04,H*.04,W-H*.08,H*.92);
  for(let i=0;i<3;i++){
   g.strokeStyle=i==1?'#ffffff':color;g.lineWidth=H*.056;
   for(let s of [-1,1]){if(W/H<2.3)continue;g.beginPath();let a=W/2+s*(W*.48-.19*H-.105*H*i);g.moveTo(a,H*.26);g.lineTo(a-s*.12*H,H*.74);g.stroke()}
  }
  const f=l?.length?0.5:.62;
  g.textAlign='center';g.textBaseline='middle';g.font='1000 italic '+Math.round(H*f)+'px Arial, sans-serif';
  const grad=g.createLinearGradient(0,H*.1,0,H*.8);['#fff9da','#ffeaa4',color,'#bb7441','#fff8dd'].forEach((v,i)=>grad.addColorStop([0,.39,.51,.54,1][i],v));
  const max=W-(W/H<2.3?.25:1.2)*H;g.fillStyle='#966233';g.fillText(t,W/2,H*(l?.45:.57),max);g.fillStyle=grad;g.fillText(t,W/2,H*(l?.42:.54),max);
  if(l){g.font='bold '+Math.round(H*.16)+'px Arial';g.fillStyle='#beefff';g.fillText(l,W/2,H*.79,max)}
  plate.material.map.needsUpdate=true
 }
 draw(title,sub);return {plate,g,c,draw}
}
function facade(scene){
 const f=group(scene,22,0,-27.48),b=batch(),e=batch();
 b.box(0,4.6,-8.95,17.1,9.2,17.9,midnight);
 for(let i=-36;i<=36;i++)b.box(i*.23,4.63,.01,.038,9.18,.08,0x47566b);
 for(let s of [-1,1]){
  b.box(8.38*s,4.7,-8.88,.52,9.4,18,0x223852);
  for(let i=0;i<4;i++){
   let x=s*(4.02+1.18*i);b.box(x,2.14,.11,1.08,3.58,.18,0x192640);
   for(let j=0;j<3;j++)e.box(x,1.13+j,.22,1.05,.06,.03,j===1?gold:rim);
   b.tube(x-.4,.48,.26,x+.4,3.92,.26,.046,.046,metal)
  }
  for(let x of [3.15,8.25]){b.box(s*x,4.55,.24,.4,9.1,.4,rim);e.box(s*x,4.55,.46,.06,8.98,.02,gold)}
  b.box(s*1.45,1.91,.17,2.81,3.8,.25,0x28415b);
  for(let j=0;j<3;j++)b.box(s*1.46,1.13+j,.32,2.6,.935,.04,0x18334f);
  e.box(s*.28,1.51,.42,.09,.78,.06,gold);
  e.tube(0,10.39,0,8.55*s,9.15,0,.07,.07,ice);
  b.tri([0,10.39,0],[8.55*s,9.15,0],[0,9.15,0],rim)
 }
 b.box(0,4.24,.6,7.17,.31,1.62,rim); e.box(0,4.15,1.425,7.14,.09,.06,gold);
 for(let j=0;j<19;j++)e.box((j-9)*.36,4.05,1.1,.13,.07,.13,0xfff0cf);
 board(f,0,6.54,.64,13.4,3.09,'THE ARENA','F I G H T   N I G H T     /     S H O R E   S T R E E T');
 board(f,0,3.42,.38,5.3,.84,'ENTER','',0,'#72ffff');
 for(let s of [-1,1])board(f,s*5.75,2.24,.47,3.82,1.17,s>0?'RINGSIDE':'TRAINING',s>0?'GRANDSTAND':'HERO CLUB',0,'#92daff');
 b.mesh(f);e.mesh(f,true);return f
}
function bowl(){
 const room=new T.Scene();room.background=new T.Color(0x0e1326);
 const light=new T.HemisphereLight(0xfff4ec,0x9b95ff,1.9),key=new T.DirectionalLight(0xffecdd,1.42);
 key.position.set(-4,12,6);room.add(light,key);
 const steel=batch(),led=batch(),weak=batch(),pool=batch(),masks=group(room);
 const ring=group(room,0,.96,0),floor=batch();
 steel.box(0,-.13,0,44,.24,46,0x1c2640);
 for(let k=-10;k<=10;k++){steel.box(k*2,0,0,.022,.014,42,rim);steel.box(0,.001,k*2,42,.014,.022,rim)}
 for(const side of [-1,1]){
  steel.box(21.7*side,8,0,.42,16,46,midnight);steel.box(0,8,22*side,44,16,.4,midnight);
  for(let i=-4;i<=4;i++){
   const x=i*4.65;
   steel.box(21*side,7.75,x,.75,15.5,.45,rim);
   steel.box(x,7.7,21.45*side,.57,15.4,.58,rim);
   for(let j=0;j<3;j++){
    steel.box(x,8.8+j*1.15,21.5*side,4,1,.07,0x293e66);
    led.box(x,8.3+j*1.15,21.32*side,3.93,.047,.06,0x6995db)
   }
   for(let y of [7.45,12.35]){
    led.box(20.54*side,y,x,.11,.07,4.52,side>0?ruby:ice);
    led.box(x,y,21.04*side,4.52,.07,.09,side>0?ice:ruby)
   }
  }
  for(let j=0;j<6;j++){
   let z=side*(11.25+j*1.54),y=j*.76;
   if(side>0&&j<3)continue;
   for(let a of [-1,1]){
    let span=side>0?10.6:16.3,x=a*(side>0?13.6:8.95);
    steel.box(x,y/2,z,span,y+.13,1.6,0x29344b);
    led.box(x,y+.081,z-side*.73,span,.052,.044,j%2?0xffaf60:0x798eba)
   }
  }
  for(let i=0;i<12;i++){
   const x=side*(8.22+i*.44),height=(i+1)*.265;
   steel.box(x,height/2,6.9,.46,height,3.64,0x39485e);
   led.box(x-side*.215,height,6.9,.032,.048,3.64,i%3===0?gold:0x98d5ff)
  }
  steel.box(side*16.49,2.92,-1.75,6.53,.5,21.1,rim);
  steel.box(side*16.5,1.42,-1.75,5.82,3.1,20.97,midnight);
  for(let y of [2.83,3.13,4.07])led.box(side*13.18,y,-3.61,.07,.06,17.24,y>4?gold:ice);
  for(let z=-12;z<=5;z+=1.7)steel.box(13.2*side,3.66,z,.065,1,.07,metal);
  for(let j=0;j<4;j++){
   const x=side*(14.25+1.36*j),y=3.36+j*.68;
   steel.box(x,y-.29,-2.85,1.39,.49,17.2,0x2e3c55);
   led.box(x-side*.65,y-.14,-2.85,.024,.055,17,0x8668f6)
  }
  for(let z of [-15,-8,0,8,15]){
   steel.box(0,13.4,z,43.4,.16,.25,metal);steel.box(0,14.7,z,43.4,.16,.24,metal);
   for(let i=-10;i<10;i++)steel.tube(i*2,13.4,z,i*2+1,14.7,z,.058,.058,rim,5),steel.tube(i*2+1,14.7,z,i*2+2,13.4,z,.058,.058,rim,5)
  }
  for(let i=0;i<5;i++){
   const x=side*(3.34+i*1.01);
   steel.box(x,.27,11.85,.93,.54,.93,midnight);
   steel.box(x,.59,11.85,.93,.12,.93,0x345483);
   steel.box(x,.9,12.27,.94,.88,.15,0x233f73);
   led.box(x,1.34,12.27,.94,.05,.16,gold)
  }
  for(let j=0;j<18;j++)led.box(side*2.58,.012,8+j*.69,.045,.018,.48,0xffc76d)
 }
 steel.box(0,15.6,0,44,.22,45,0x0f1323);
 floor.box(0,-.53,0,14.6,1,13,0x141c36);
 for(let y of [-.84,-.24,-.12])led.box(0,.96+y,0,14.69,.056,13.07,y<-.2?gold:ice);
 floor.box(0,-.043,0,14.6,.084,13,0x36486a);
 for(let s of [-1,1]){
  for(let j=0;j<2;j++){
   const radius=5.87-j*.3;
   floor.box(s*radius,.008,0,.043,.008,radius*2,j?metal:gold);
   floor.box(0,.008,s*radius,radius*2,.008,.043,j?metal:gold)
  }
  for(let k of [-1,1]){
   let x=s*6.86,z=k*6.12;
   steel.tube(x,.96,z,x,2.8,z,.16,.16,midnight);
   led.tube(x,2.58,z,x,2.87,z,.17,.17,s===k?ruby:ice);
   for(let m=0;m<3;m++){
    let y=1.49+.46*m;steel.box(x,y,z,.39,.36,.39,s===k?0xb82e52:0x136fbf);
   }
   steel.tube(x,13,z,x,10.1,z,.056,.056,metal);
   steel.tube(x,10.5,z,x,10.1,z,.27,.51,midnight);
   led.tube(x,10.12,z,x,10.04,z,.49,.49,0xfff3cb);
   pool.tube(x,10.04,z,x*.58,.98,z*.22,.4,3.65,0x9adeff,24)
  }
  for(let j=0;j<3;j++){
   let y=1.49+.46*j;
   weak.tube(-6.86,y,s*6.12,6.86,y,s*6.12,.046,.046,j===1?metal:accents[+(s>0)]);
   weak.tube(s*6.86,y,-6.12,s*6.86,y,6.12,.046,.046,j===1?metal:accents[+(s<0)])
  }
 }
 for(let i=0;i<80;i++){
  let line=(a,r)=>[r*Math.cos(a),.022,r*Math.sin(a)];
  const a=i*tau/80,b=(i+1)*tau/80;
  for(let r of [2.82,3.09])floor.panel(line(a,r),line(a,r+.035),line(b,r+.035),line(b,r),gold);
  if(i%10===0)floor.tri(line(a,2.83),line(a-.18,1.57),line(a+.18,1.57),gold)
 }
 floor.tri([-1,.028,.88],[0,.028,-1.38],[0,.028,.28],0xffce74);floor.tri([1,.028,.88],[0,.028,-1.38],[0,.028,.28],0xa6dfef);
 floor.mesh(ring);weak.mesh(masks,true);
 const beam=pool.mesh(room,true);beam.material.transparent=true;beam.material.opacity=.056;beam.material.depthWrite=false;
 for(let k of [-1,1]){
  board(room,0,10.23,k*20.86,14.8,3.36,'THE ARENA','T Y D R A T I O N     /     S H O R E   S T R E E T',k>0?pi:0);
  board(room,20.33*k,8.95,0,12.6,2.53,k>0?'EAST STAND':'WEST STAND','R I N G S I D E',-k*pi/2);
  board(room,k*5.21,3.7,15.04,4.45,.93,k>0?'AFTERGLOW':'TRAINER',k>0?'FRUIT BAR':'HEROES   /   XP',0,k>0?'#ff779b':'#61faff');
  steel.box(5.21*k,2.08,14.72,4.8,4.23,.44,0x233552);
  steel.box(5.21*k,.54,16.26,4.75,1.11,1.01,midnight);steel.box(5.21*k,1.16,16.26,4.89,.12,1.07,metal);
  for(let j=0;j<3;j++)led.box(5.21*k,.19+j*.36,16.79,4.63,.048,.04,k>0?ruby:ice);
  for(let a=0;a<2;a++){
   steel.box(k*5.21,1.47+a*.73,15.07,4.58,.08,.29,rim);
   for(let j=0;j<9;j++){
    let x=k*5.21+(j-4)*.49,y=1.51+a*.73;
    if(k>0){steel.tube(x,y,15.13,x,y+.34,15.13,.106,.106,[ruby,0x4bc8cc,gold][(j+a)%3]);steel.tube(x,y+.34,15.13,x,y+.52,15.13,.052,.052,gold)}
    else {steel.box(x,y+.12,15.14,.25,.23,.18,gold);steel.tube(x,y+.25,15.12,x,y+.51,15.12,.046,.17,gold)}
   }
  }
 }
 const rank=board(room,0,4.95,-10.32,7.4,2.48,'LEADERS','TODAY');
 for(let i of [-1,1])steel.box(i*3.19,2.01,-10.47,.12,4,.18,metal);
 board(room,0,4.15,21,5.46,1.17,'SHORE STREET','EXIT',pi);
 steel.mesh(room);led.mesh(room,true);
 const crowd=group(room),fans=Array.from({length:6},()=>batch()),down=fans.map(()=>batch()),clap=fans.map(()=>batch());
 let seed=51860;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function fan(x,y,z,yaw){
  const i=Math.floor(rnd()*fans.length),b=fans[i],a=clap[i],tan=[0xb8704c,0x874833,0xffbe8a,0xc18157,0x673e31,0xffdab5][Math.floor(rnd()*6)],top=[0x6953b8,0x354961,0x16a4aa,0xb24570,0x4768ad,0xdd8844,0x39487b][Math.floor(rnd()*7)],hair=[0x2a1b19,0x361e29,0x9d5331,0xf1bf76,0x181324][Math.floor(rnd()*5)];
  const point=(u,v,w)=>[x+u*Math.cos(yaw)+w*Math.sin(yaw),y+v,z+w*Math.cos(yaw)-u*Math.sin(yaw)];
  const t=(batch,u,v,w,U,V,W,r,R,c)=>batch.tube(...point(u,v,w),...point(U,V,W),r,R,c,6);
  const h=1.05+rnd()*.19;
  t(b,0,.42,0,0,h-.17,.01,.21,.27,top);
  t(b,0,h-.19,0,0,h+.09,.01,.093,.127,tan);
  t(b,0,h,0,0,h+.266,.01,.135,.173,tan);
  t(b,0,h+.187,0,0,h+.332,-.02,.187,.138,hair);
  for(let s of [-1,1]){
   t(b,s*.121,.46,0,s*.139,.46,.387,.12,.092,midnight);
   t(b,s*.139,.46,.387,s*.131,.054,.425,.088,.07,rim);
   t(b,s*.132,.076,.41,s*.132,.076,.58,.081,.08,hair);
   t(b,s*.052,h+.126,.142,s*.054,h+.16,.142,.019,.018,0x18111e);
   t(down[i],s*.214,h-.222,0,s*.32,.66,.165,.095,.079,top);
   t(down[i],s*.32,.66,.165,s*.114,.614,.419,.072,.049,tan);
   t(a,s*.22,h-.23,0,s*.423,h+.04,.1,.095,.069,top);
   t(a,s*.423,h+.04,.1,s*.32,h+.49,.06,.072,.057,tan);
   t(a,s*.32,h+.49,.06,s*.32,h+.59,.06,.08,.07,tan)
  }
 }
 for(let j=0;j<6;j++)for(let i=-16;i<=16;i++){
  if(Math.abs(i)>1&&rnd()>.08)fan(i*.984,j*.76+.1,-11.28-j*1.54,0);
  if(j>=3&&Math.abs(i)>=9)fan(i*.984,j*.76+.1,11.28+j*1.54,pi)
 }
 for(let s of [-1,1])for(let j=1;j<4;j++)for(let i=-8;i<=6;i++)if(rnd()>.11)fan(s*(14.25+j*1.36),3.25+j*.68,i-2,-s*pi/2);
 const people=fans.map(b=>b.mesh(crowd)),arms=down.map(b=>b.mesh(crowd)),hands=clap.map(b=>b.mesh(crowd));
 return {room,rank,masks,anim(t,on,cheer){
  light.intensity=on?1.19:1.93;key.intensity=on?1.74:1.29;
  beam.material.opacity=on?.067+.006*Math.sin(2*t):.012;
  people.forEach((a,i)=>{a.position.y=arms[i].position.y=hands[i].position.y=.014*Math.sin(t*2+i)+cheer*.073*Math.abs(Math.sin(t*5+i));hands[i].visible=cheer>.2&&Math.sin(t*6+i)>-.55;arms[i].visible=!hands[i].visible})
 }}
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
 const camera=new T.PerspectiveCamera(54,1,.07,125),peers=new Map(),models=new Map(),keys=new Set(),origin=new V(),goal=new V(),audio=[],active=new AbortController();
 let hall,stage,local,inside=false,ended=false,fighting=false,menu,layer,msg,summary,tips,action,joy,stick,drag,angle=0,tilt=0,walk=[0,0],lastButtons=[],pose='walk',lastMode,actedAt=0,seat=0,calls=0,fade=0,lastBeat='',nextRoar=0,viewId='',mood=0,backoff=0,ranking,rankLoop,pvpLoop,eye,focus,fov,prev=0,clip,music,stopped=false;
 const node=(parent,tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;parent?.append(e);return e};
 const btn=(p,t,f,cls)=>{const b=node(p,'button',cls,t);b.type='button';b.onclick=async()=>{if(b.disabled)return;try{b.disabled=true;await f()}catch(e){hint(e.message||'Please try again')}finally{b.disabled=false}};return b};
 const mounted=()=>doc.classList.contains('ashop516')||api.busy()||document.querySelector('.askwrap.open,.hdwrap.open,.t2-sheet[aria-modal=true]');
 function release(){walk=[0,0];keys.clear();drag=stick=null;if(joy)joy.style.transform=''}
 function hint(line){if(!inside)return;msg.textContent=line;clearTimeout(fade);fade=setTimeout(()=>msg.textContent='',3900)}
 function hide(){calls++;menu.hidden=true;menu.replaceChildren();release();msg.textContent=''}
 function card(title,detail){
  hide();menu.hidden=false;const header=node(menu,'header'),block=node(header,'div');
  node(block,'small',null,'THE ARENA');node(block,'h2',null,title);btn(header,'Close',hide);
  if(detail)node(menu,'p',null,detail);menu.scrollTop=0;header.lastChild.focus({preventScroll:true});return calls
 }
 function lane(t){const p=node(menu,'div','hgrid');for(let i=0;i<t.length;i+=2)btn(p,t[i],t[i+1]);return p}
 function localPos(x,y,z,yaw){
  const root=local.pivot;root.position.set(x,y,z);root.rotation.y=yaw;angle=yaw-pi;tilt=0;release()
 }
 function ground(){
  if(!inside)return;
  fighting=false;eye=null;pose='walk';doc.classList.remove('acombat516');hide();localPos(0,0,16.21,pi);hall.masks.visible=true;
  if(!muted())music?.play().catch(()=>{});scores()
 }
 function fight(){if(!inside)return;hide();stage.clear();fighting=true;music?.pause();doc.classList.add('acombat516');eye=null;hall.masks.visible=false}
 function leave(force=false){
  if(!inside||(!force&&fighting))return;
  inside=false;stopped=true;clearInterval(pvpLoop);clearTimeout(rankLoop);clearTimeout(fade);
  release();audio.forEach(a=>a.pause());doc.classList.remove('ah516','acombat516');
  api.leave();layer?.remove();stage?.clear();free(hall.room);models.clear();local=hall=null;calls++
 }
 function place(where,watch){
  if(!inside)return;
  hide();pose=where;viewId=watch||'';
  const ids=[...others.keys(),api.user].sort(),i=Math.max(0,ids.indexOf(api.user));seat=i;
  if(where==='sit')localPos((i<5?-1:1)*(3.34+i%5*1.01),.62,11.85,pi);
  else if(where==='rail')localPos(i%2?13.38:-13.38,3.18,Math.floor(i/2)*1.1-3,i%2?-pi/2:pi/2);
  else {pose="walk";localPos(0,0,12,pi)}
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
  layer.onpointerdown=e=>{if(!menu.hidden&&e.target===layer){hide();return}if(e.target!==layer||drag)return;layer.setPointerCapture(e.pointerId);drag=[e.pointerId,e.clientX,e.clientY]};
  layer.onpointermove=e=>{if(drag?.[0]!==e.pointerId)return;angle-=(e.clientX-drag[1])*.006;tilt=cut(tilt+(e.clientY-drag[2])*.004,-.3,.8);drag=[e.pointerId,e.clientX,e.clientY]};
  layer.onlostpointercapture=e=>{if(e.pointerId===drag?.[0])drag=null};
 }
 function near(){
  const {x,z}=local.pivot.position;let t='Trainer',f=trainer;
  if(pose==='sit'||pose==='rail'){t='Ground floor';f=()=>place('walk')}
  else if(x>2.1&&z>16.5){t='Fruit bar';f=()=>api.bar()}
  else if(z< -6){t='Standings';f=()=>stats()}
  else if(z<10){t='Take a seat';f=()=>place('sit')}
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
 function stickPad(){
  const pad=Array.from(navigator.getGamepads?.()||[]).find(p=>p?.connected);
  if(!pad){lastButtons=[];return [0,0,0]}
  const was=lastButtons;lastButtons=pad.buttons.map(b=>b.pressed);const hit=i=>lastButtons[i]&&!was[i];
  if(hit(1))menu.hidden?leave():hide();
  else if([12,13,14,15].some(hit)){
   const btns=Array.from((menu.hidden?layer:menu).querySelectorAll('button,select')).filter(x=>x.offsetWidth&&!x.disabled);
   const idx=btns.indexOf(document.activeElement),dir=hit(12)||hit(14)?-1:1;
   if(document.activeElement?.tagName==='SELECT'&&(hit(14)||hit(15))){
    const s=document.activeElement;s.selectedIndex=(s.selectedIndex+s.length+dir)%s.length;s.onchange()
   }else btns[(idx<0?0:idx+dir+btns.length)%btns.length]?.focus()
  }else if(hit(0))layer.contains(document.activeElement)?document.activeElement.click():near()();
  const clean=v=>Math.abs(v)>.17?v:0;return pad.axes.slice(0,3).map(clean)
 }
 function move(dt){
  if(mounted()){release();return}
  const [px=0,pz=0,rx=0]=stickPad();if(!inside||!menu.hidden)return;
  angle-=dt*rx*2.8;
  const key=(a,b)=>Number(keys.has('Key'+a)||keys.has('Arrow'+b));
  let u=key('D','Right')-key('A','Left')+walk[0]+px,v=key('S','Down')-key('W','Up')+walk[1]+pz;
  const cap=Math.max(1,Math.hypot(u,v)),p=local.pivot.position;
  if(u||v){
   if(pose==='sit'){place('walk');return}
   pose='walk';actedAt=0;
   const c=Math.cos(angle),s=Math.sin(angle),dx=(u*c+v*s)*4.36*dt/cap,dz=(v*c-u*s)*4.36*dt/cap;
   local.pivot.rotation.y=Math.atan2(dx,dz);
   const ok=(x,z)=>{
    const a=Math.abs(x);if(z>19.75||z< -9.97||a>13.73||a<7.78&&Math.abs(z)<6.95)return false;
    if(a>2.45&&a<8.22&&z>10.78&&z<12.88||a>10&&z>14||a>2.37&&a<8.13&&z>14.13&&z<17.26)return false;
    if(z<5.12||z>8.7)return a<12.79&&p.y<1||a>13.3&&p.y>3&&z<=8.7;
    return true
   };
   if(ok(p.x+dx,p.z))p.x+=dx;
   if(ok(p.x,p.z+dz))p.z+=dz;
   p.y=p.z>=5.12&&p.z<=8.7?cut((Math.abs(p.x)-7.98)*.6023,0,3.18):p.y>3?3.18:0;
  }
  near()
 }
 function add(id,rec){
  const pivot=group(hall.room),o={pivot,last:new V(),serial:rec.serial};models.set(id,o);
  const wear={...rec.wear},cape=/Mastery Cape|^(Manta|Eclipse|Phoenix) Cape$/.test(wear.back)?wear.back:null;
  if(cape)delete wear.back;for(const k of ['bubble','rodskin','title'])delete wear[k];
  function attach(model){
   if(!inside||models.get(id)!==o){free(model.group);return}
   pivot.add(model.group);o.model=model;if(cape)model.setMastery(cape);
   if(id!=='local'&&!id.startsWith('npc'))o.label=board(pivot,0,2.14,0,1.47,.29,String(rec.username||'Guest').slice(0,26),'',0,'#fff7c8',384)
  }
  person({...rec.avatar,wear},signal).then(attach).catch(()=>{if(!inside||signal.aborted)return;person({},signal).then(attach).catch(()=>{if(inside)hint('Avatar unavailable. Reconnect to reload.')})});return o
 }
 function muted(){return prefs.muted||!prefs.master||!prefs.music||document.hidden}
 function sound(url,loop){
  const a=new Audio(url);a.loop=loop;a.volume=loop?.18:.34;audio.push(a);return a
 }
 function start(){
  if(inside||ended||!api)return;
  hall=bowl();inside=true;build();api.start();doc.classList.add('ah516');
  stage=spectator(hall,api);
  local=add('local',player);localPos(0,0,16.21,pi);pose='walk';viewId='';angle=0;
  for(const sign of [-1,1]){
   const who=add('npc'+sign,{avatar:sign<0?{body:'masc',skin:'#a56846',hair:'short',build:'athletic'}:{body:'fem',hair:'wavy'}});
   who.pivot.position.set(sign*5.21,0,15.53)
  }
  if(!music){music=sound('arena/tide-rush.mp3',true);clip=sound('boardwalk/applause516.mp3',false)}
  if(!muted())music.play().catch(()=>{});
  hint(matchMedia('(pointer:coarse)').matches?'Move with the stick. Swipe to look around.':'WASD to move  ·  Drag to look around  ·  E to interact');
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
  if(![d.x,d.y,d.z,d.r].every(Number.isFinite)||Math.abs(d.x)>14||Math.abs(d.z)>21||Math.abs(d.r)>40||d.y<0||d.y>3.3)return;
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
 function pointCamera(battle){
  const p=local.pivot.position,aspect=env.root.clientWidth/env.root.clientHeight||innerWidth/innerHeight;
  camera.aspect=aspect;camera.fov=58;camera.near=.07;
  if(battle&&eye){
   const ratio=(api.run?.v?.canvas.clientHeight||innerHeight*.81)/innerHeight;
   camera.fov=fov;camera.aspect=aspect/ratio;
   camera.position.fromArray(eye).multiplyScalar(scale);camera.position.y+=deck;goal.fromArray(focus).multiplyScalar(scale);goal.y+=deck;
   camera.near=Math.max(.12,camera.position.distanceTo(goal)-4.2);camera.lookAt(goal);camera.updateProjectionMatrix();camera.projectionMatrix.elements[5]*=ratio;camera.projectionMatrix.elements[9]-=1-ratio;
   return
  }
  if(pose==='sit'||pose==='rail'){
   const a=pose==='sit'?0:Math.sign(p.x)*1.17;
   const dist=aspect<.75?16.5:11.9;
   camera.position.set(Math.sin(a)*dist,pose==='sit'?4.15:6.82,Math.cos(a)*dist);
   goal.set(0,1.66,0);
   camera.near=dist-5.5;camera.fov=aspect<.75?62:44;
  }else{
   let dist=aspect<.8?3.85:4.58,c=Math.cos(angle),s=Math.sin(angle);
   for(;dist>1.26;dist-=.2){
    const x=Math.abs(p.x+s*dist),z=p.z+c*dist;
    if(z<20.88&&z> -10.2&&x<15.28&&!(x>2.5&&x<7.7&&z>14&&z<16.94)&&!(x<7.22&&Math.abs(z)<6.39))break
   }
   camera.position.set(p.x+s*dist,p.y+2.26+tilt*dist,p.z+c*dist);
   goal.set(p.x-s*1.9,p.y+.91-tilt*1.9,p.z-c*1.9)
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
  if(fighting&&!api.run){ground();return false}
  if(!fighting)move(dt);if(!inside)return false;
  const streams=fighting?[]:live(),watched=streams.find(x=>x.id===viewId)||streams[0];
  if(watched)viewId=watched.id;
  const run=fighting?api.run:null;
  if(!fighting&&!mounted()&&api.run===null&&menu.hidden)layer.style.pointerEvents='auto';
  const event=watched||run&&{id:run.id,fighters:run.act,end:run.over,fx:run.v?.el},happening=!!(fighting||watched);
  const key=event?.end?'finish':event?.fighters?.some(a=>a?.name==='ultimate'||a?.name==='ko')?'power':event?.fx?.length?'element':event?.fighters?.some(a=>a?.name==='hit')?'hit':happening?'fight':'';
  const label=watched?labels(watched):'';if(summary.textContent!==label)summary.textContent=label;
  if(key!==lastBeat){
   lastBeat=key;
   if(key){mood=key==='finish'?1.5:key==='power'?1:key==='element'?.72:.5;
    if((now>nextRoar||key==='finish')&&!prefs.muted&&prefs.master&&prefs.effects!==0&&!document.hidden){
     clip.currentTime=0;clip.volume=key==='finish'?.6:.25;clip.play().catch(()=>{});nextRoar=now+5400
    }
   }
  }
  if(music){music.muted=muted();music.volume=cut(prefs.master* prefs.music/20000,0,.5)}
  if(clip)clip.muted=!!prefs.muted||!prefs.master||document.hidden;
  mood=Math.max(0,mood-dt*.5);
  hall.anim(time,happening,Math.min(1,mood));pointCamera(fighting);hall.masks.visible=!happening;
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
   o.pivot.visible=!(self&&(fighting||pose!=='walk')||peer?.busy||fighting&&p.z>4);
   if(o.label)o.label.plate.quaternion.copy(camera.quaternion).premultiply(o.pivot.quaternion.clone().invert());
   const anim=npc?(Math.cos(time+Math.sign(p.x))>.94?'wave':null):self?(now<actedAt?'cheer':pose==='sit'?'sit':null):peer.pose;
   if(o.model){o.model.act(anim,time);o.model.update(dt,dist)}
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
