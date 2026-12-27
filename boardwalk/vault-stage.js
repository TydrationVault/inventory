// This is a renderer only. The server decides whose opening is public and
// which item was won. There is no award or wallet operation in this module.
import * as T from './three.js?v=18a1fb25';
import {batch,signInk} from './tackle.js?v=18cdd21ccb';

import {vaultCenter as coords} from './layout.js?v=0728212e06';
const tau=Math.PI*2,baseY=2,navy=0x10254a,blue=0x164a79,deep=0x071d3b,
 brass=0xc68836,gold=0xffcb62,light=0xfff2bb,cyan=0x65f6ff,teal=0x16b4bf;
const colors={common:'#ADBBD0',uncommon:'#26DD8C',rare:'#248BFF',epic:'#CD86FF',legendary:'#FFB844',mythic:'#FFD45C'};
const sat=x=>Math.min(1,Math.max(0,x));
const smooth=x=>(x=sat(x),x*x*(3-2*x));
const group=(parent,x=0,y=0,z=0)=>{
 const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g
};
function sheet(parent,w,h,x,y,z,width,height,live=false){
 const c=document.createElement('canvas');c.width=width;c.height=height;
 const mat=signInk(c,{transparent:true,depthWrite:false,toneMapped:false});
 if(live){mat.map.generateMipmaps=false;mat.map.minFilter=mat.map.magFilter;mat.map.anisotropy=1}
 const mesh=new T.Mesh(new T.PlaneGeometry(w,h),mat);parent.add(mesh);mesh.position.set(x,y,z);
 return {c,g:c.getContext('2d'),mesh,mat,commit(){mat.map.needsUpdate=true}}
}
function badge(g,x,y,w,h,cut,color,rim,border=5){
 g.beginPath();
 for(const [a,b] of [[0,cut],[cut,0],[w-cut,0],[w,cut],[w,h-cut],[w-cut,h],[cut,h],[0,h-cut]])g.lineTo(x+a,y+b);
 g.closePath();g.fillStyle=color;g.fill();g.strokeStyle=rim;g.lineWidth=border;g.stroke()
}
function text(g,s,x,y,h,w,tint){
 g.font='900 '+h+'px Arial,sans-serif';g.fillStyle=tint;g.textAlign='center';g.textBaseline='middle';g.fillText(s,x,y,w)
}
function marquee(layer,who,own){
 const {g}=layer;
 g.clearRect(0,0,1024,230);
 const fill=g.createLinearGradient(0,0,0,230);
 fill.addColorStop(0,own?'#12646b':'#174674');fill.addColorStop(1,'#04162f');
 const edge=own?'#80fbf1':'#ffce6c';
 badge(g,12,12,1000,206,60,fill,edge,10);
 for(const k of [-1,1]){
  for(let i=0;i<3;i++){
   g.beginPath();g.arc(512+k*(445-16*Math.abs(i-1)),65+50*i,i===1?12:8,0,tau);g.fillStyle='#fff4b3';g.fill()
  }
  g.beginPath();g.moveTo(512+k*258,62);g.lineTo(512+k*390,62);g.lineWidth=5;g.strokeStyle=edge;g.stroke();
 }
 text(g,own?'ONLY YOU':who?'●  LIVE':'WALK UP TO PLAY',512,66,49,495,edge);
 text(g,own?'Your vault':who||'Open or watch',512,146,92,782,'#fff6df');
 layer.commit()
}
function paintPrize(card,item,tier,art,premium=false,wardrobe=false){
 const {g}=card,rim=colors[tier];
 g.clearRect(0,0,768,768);
 const glow=g.createRadialGradient(384,305,15,384,305,343);
 glow.addColorStop(0,'#465581');glow.addColorStop(1,'#061832');
 badge(g,134,24,500,500,52,glow,rim,10);
 g.save();g.clip();
 g.fillStyle=rim+'28';
 for(let i=0;i<22;i++){
  const a=tau*i/22;g.beginPath();g.moveTo(384,276);
  for(const r of [a,a+.107])g.lineTo(384+386*Math.cos(r),276+386*Math.sin(r));
  g.fill()
 }
 if(art){
  const k=Math.min(434/art.naturalWidth,434/art.naturalHeight);
  const w=k*art.naturalWidth,h=k*art.naturalHeight;
  g.drawImage(art,384-w/2,276-h/2,w,h)
 }else text(g,'✦',384,302,283,402,rim);
 g.restore();
 if(premium||wardrobe){
  const label=wardrobe?(premium?'PREMIUM · WARDROBE':'WARDROBE'):'PREMIUM';
  const w=premium&&wardrobe?405:284;
  badge(g,384-w/2,40,w,66,32,premium?'#341957':'#0a344d',premium?'#ffda84':'#8feadd',5);
  text(g,label,384,74,36,w-32,premium?'#ffecab':'#9dffec')
 }
 badge(g,190,499,388,93,39,'#0b1933',rim,7);
 text(g,tier.toUpperCase(),384,550,47,352,rim);
 badge(g,16,613,736,127,23,'#0b1933',rim,7);
 text(g,item,384,682,70,670,'#fff');card.commit()
}
// Batched machined rings with edge lighting and two rows of brass fittings.
const yaw=Math.atan2(0,-10.45);
function theatre(parent){
 const stage=group(parent);stage.rotation.y=yaw;
 const b=batch(),lights=batch();
 const point=(i,r,h)=>{
  const a=(i/60-.5)*Math.PI;
  return [4.11*r*Math.sin(a),h,(-1.54+3.61*Math.cos(a))*r]
 };
 const layers=[[0,1],[.09,1],[.18,.98],[.43,.98],[.48,1],[.56,1]];
 for(let i=0;i<60;i++){
  for(let j=1;j<layers.length;j++){
   const [h,r]=layers[j-1],[H,R]=layers[j];
   b.panel(point(i,r,h),point(i+1,r,h),point(i+1,R,H),point(i,R,H),[deep,brass,i%3?blue:navy,gold,navy][j-1])
  }
  const a=point(i,1,.56),c=point(i+1,1,.56);
  b.tri(a,c,[0,.56,-1.54],i%3===1?0x153261:0x112b4c);
  const [x,y,z]=point(i+.5,.995,.30);
  lights.tube(x,y,z,x*1.016,y,z+.034,.058,.056,i%3?light:cyan,8);
  const [xx,yy,zz]=point(i+.5,.965,.56);
  lights.tube(xx,yy,zz,xx,yy+.023,zz,.031,.031,gold,6)
 }
 b.box(0,.26,-1.53,8.22,.52,.13,deep);
 // Faceted brass pilasters and illuminated fan motifs.
 for(const s of [-1,1]){
  const x=3.56*s;
  b.box(x,2.62,-1.38,.49,4.55,.56,navy);
  for(const dx of [-.185,.185])b.box(x+dx,2.62,-1.072,.066,4.55,.075,brass);
  for(const h of [.74,4.48]){
   b.box(x,h,-1.38,.69,.33,.76,blue);
   b.box(x,h+.164,-1.38,.72,.077,.78,gold);
   b.box(x,h-.164,-1.38,.72,.077,.78,gold)
  }
  for(let i=0;i<14;i++){
   const y=1.08+.231*i;
   b.tube(x,y,-1.12,x,y,-1.02,.103,.097,brass);
   lights.tube(x,y,-1.03,x,y,-.98,.065,.057,i%2?cyan:light)
  }
  for(let i=0;i<3;i++){
   const X=s*(2.49+.277*i),h=2.42+.52*i;
   b.box(X,h*.5+.54,-1.61,.24,h,.19,i%2?teal:blue);
   b.box(X,h+.505,-1.61,.25,.10,.21,gold);
   b.box(X,h*.5+.54,-1.50,.027,h,.03,brass)
  }
 }
 b.box(0,4.98,-1.35,7.84,1.28,.42,deep);
 b.box(0,5.66,-1.35,7.69,.13,.47,gold);
 b.box(0,4.31,-1.35,7.58,.099,.44,gold);
 for(let i=-9;i<=9;i++){
  const x=i*.40;
  for(const y of [4.32,5.66])lights.tube(x,y,-1.125,x,y,-1.058,.047,.056,light,8)
 }
 b.mesh(stage);lights.mesh(stage,true);
 const title=sheet(stage,8.43,1.73,0,5.00,-1.047,1800,369);
 const g=title.g;
 const paint=(stops,a=30,b=320)=>{
  const fill=g.createLinearGradient(0,a,0,b);
  for(const [n,c] of stops)fill.addColorStop(n,c);
  return fill
 };
 const edge=paint([[0,'#fffacc'],[.46,'#ffc245'],[.5,'#ffec9b'],[1,'#cb6f18']]);
 badge(g,10,39,1780,293,95,'#081635',edge,16);
 badge(g,33,58,1734,253,79,paint([[0,'#204c70'],[.48,'#092249'],[1,'#0d1534']]),'#de9235',5);
 for(const s of [-1,1]){
  g.save();g.translate(900+721*s,185);
  for(let i=0;i<8;i++){
   g.rotate(Math.PI/4);
   g.beginPath();g.moveTo(0,0);g.lineTo(-19,-27);g.lineTo(0,i%2?-85:-57);g.fillStyle='#fff4b9';g.fill();
   g.beginPath();g.moveTo(0,0);g.lineTo(19,-27);g.lineTo(0,i%2?-85:-57);g.fillStyle='#f1a32e';g.fill()
  }
  g.restore()
 }
 const gleam=paint([[0,'#fffdee'],[.22,'#fff6b1'],[.48,'#ffdc62'],[.53,'#ffb334'],[.92,'#ffd361'],[1,'#fff3ad']],96,260);
 g.shadowBlur=18;g.shadowColor='#130918';g.shadowOffsetY=9;
 text(g,'THE VAULT',900,198,220,1204,'#33181b');g.shadowBlur=g.shadowOffsetY=0;
 for(let i=14;i>0;i-=2)text(g,'THE VAULT',900,185+i,220,1204,'#9c4f17');
 text(g,'THE VAULT',900,185,220,1204,gleam);
 title.commit();
 const reverse=new T.Mesh(title.mesh.geometry,title.mesh.material);reverse.rotation.y=Math.PI;reverse.position.set(0,5,-1.609);stage.add(reverse)
}

function base(parent,personal){
 const b=batch(),lamps=batch(),r=personal?1.33:1.82;
 const ring=(y,h,k,s,c)=>b.tube(0,y,0,0,y+h,0,k*r,s*r,c,48);
 ring(0,.12,1,.98,deep);ring(.12,.08,.98,.97,brass);
 ring(.20,.28,.945,.945,personal?teal:blue);ring(.48,.055,.95,.976,gold);
 ring(.535,.095,.976,.97,deep);ring(.63,.05,.97,.95,gold);
 ring(.68,.037,.95,.912,navy);ring(.717,.012,.82,.82,teal);
 ring(.729,.021,.794,.75,deep);
 for(let i=0;i<36;i++){
  const s=Math.sin(tau*i/36),c=Math.cos(tau*i/36);
  const dot=(where,y,rad,builder,tint)=>builder.tube(r*s*where,y,r*c*where,r*s*(where+.025),y,r*c*(where+.025),rad,rad,tint,8);
  dot(.94,.34,.098,b,brass);dot(.959,.34,.066,lamps,i%2?light:cyan);
  lamps.tube(s*r*.889,.719,c*r*.889,s*r*.889,.735,c*r*.889,.036,.035,personal?cyan:light,6)
 }
 b.mesh(parent);lamps.mesh(parent,true)
}
// Fully modelled standby vault. This also keeps the station usable if a
// texture has failed or a phone evicted the website's animation context.
function safe(parent){
 const body=group(parent,0,.76),door=group(body,.91,1.01,.65),wheel=group(door,-.9,0,.18);
 const b=batch(),d=batch(),spokes=batch();
 b.box(0,1,0,2.15,2.12,1.25,navy);
 for(const s of [-1,1]){
  b.box(s*.981,1,.057,.185,2.08,1.33,blue);
  b.box(0,1+s*.99,.08,2.13,.139,1.29,blue);
  for(const k of [-1,1]){
   b.box(k*.883,1+s*.91,.05,.394,.276,1.37,brass);
   b.box(k*.88,1+s*.91,.733,.34,.213,.045,gold);
   b.tube(k*.883,1+s*.91,.75,k*.883,1+s*.91,.79,.057,.05,navy)
  }
  b.box(.932,1+s*.56,.755,.20,.28,.16,brass);
  b.tube(.884,1+s*.56-.174,.818,.884,1+s*.56+.174,.818,.09,.09,gold)
 }
 b.box(0,1,.629,1.82,1.80,.03,deep);
 b.box(0,1,.65,1.55,1.55,.04,teal);
 d.box(-.91,0,.04,1.74,1.69,.14,brass);
 d.box(-.91,0,.13,1.62,1.57,.091,navy);
 for(const [z,r,c] of [[.19,.663,blue],[.22,.618,cyan],[.25,.57,deep]]){
  d.tube(-.91,0,z,-.91,0,z+.03,r,r,c,36)
 }
 for(let i=0;i<8;i++){
  const s=Math.sin(i*tau/8),c=Math.cos(i*tau/8),u=Math.sin((i+1)*tau/8),v=Math.cos((i+1)*tau/8);
  spokes.tube(0,0,.183,.558*s,.558*c,.183,.042,.061,gold);
  spokes.tube(.465*s,.465*c,.183,.465*u,.465*v,.183,.047,.047,light)
 }
 spokes.tube(0,0,.092,0,0,.278,.225,.207,brass,16);
 spokes.tube(0,0,.28,0,0,.304,.155,.144,cyan,16);
 b.mesh(body);d.mesh(door);spokes.mesh(wheel);
 return {body,door,wheel}
}
// Deterministic ribbons travel on ballistic paths, then drift and flutter.
function fireworks(parent,n){
 const geo=new T.BufferGeometry(),pts=new T.BufferAttribute(new Float32Array(n*18),3),colors=new T.BufferAttribute(new Float32Array(n*18),3);
 geo.setAttribute('position',pts);geo.setAttribute('color',colors);
 const flakes=new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}));
 flakes.frustumCulled=false;parent.add(flakes);flakes.visible=false;
 const seeds=[],xs=[-1,1,1,1,-1,-1],ys=[-1,-1,1,1,1,-1];
 const rand=i=>{const k=Math.sin(i*45.184+8.24)*17837;return k-Math.floor(k)};
 for(let i=0;i<n;i++){
  const a=rand(i)*tau,speed=1.2+rand(i+7)*4.4;
  seeds.push([rand(i+8)*.36,speed*Math.cos(a),7+rand(i+32)*7,speed*Math.sin(a),rand(i+23)*tau]);
  const {r,g,b}=new T.Color([0xffb91f,0xffee6a,0xae63ff,0x21f4ef,0xff5866,0xffffe7][i%6]);
  for(let j=0;j<6;j++)colors.setXYZ(i*6+j,r,g,b)
 }
 return elapsed=>{
  flakes.visible=elapsed>=0&&elapsed<4.2;
  if(!flakes.visible)return;
  let used=0;
  for(const [delay,x,y,z,a] of seeds){
   const t=elapsed-delay;if(t<0)continue;
   const h=1.83+(y+2.8)*(1-Math.exp(-2.8*t))/2.8-2.8*t;
   if(h<.13)continue;
   const k=1-Math.exp(-1.8*t);
   const xx=x*k+.22*Math.sin(t*5+a),zz=z*k+.16*Math.cos(t*6-a),r=.091*sat(h*2);
   const u=Math.sin(t*7+a)*r,v=Math.cos(t*7+a)*r;
   const c=.55*Math.cos(t*11-a),d=.55*Math.sin(t*11-a)*r;
   for(let j=0;j<6;j++)pts.setXYZ(used++,xx+xs[j]*v*c+ys[j]*u,h-xs[j]*u*c+ys[j]*v,zz+xs[j]*d)
  }
  geo.setDrawRange(0,used);pts.needsUpdate=true
 }
}

export function vaultStage({scene,cam,m,prefs,signal,outdoors,allowed}){
 const root=group(scene);root.name='Vault Station';
 const api=globalThis.TyVaultFullscreen;
 const clock=api?.clock;
 const reveal=clock?.seconds(4.51)??3.95652;
 let focused=false,host='',warming=null,now=0,over=false,blend=0,side=0,menu=false,offset=false;
 const reducing=matchMedia('(prefers-reduced-motion: reduce)');
 const slot=personal=>{
  const anchor=group(root,personal?coords.x-3.20:coords.x,personal?2.60:baseY,personal?coords.z-.45:coords.z);
  anchor.name=personal?'Private opening':'Featured opening';
  const billboard=group(anchor);
  if(!personal)theatre(anchor);
  base(anchor,personal);
  const model=safe(billboard);
  const label=sheet(billboard,personal?3.2:3.02,personal?.72:.68,0,3.88,0,1024,230);
  marquee(label,'',personal);
  const card=sheet(billboard,3.21,3.21,0,2.30,.07,768,768);
  card.mesh.visible=false;card.mesh.renderOrder=3;
  const film=sheet(billboard,3.73,4.008,0,.75+3.73*207/670,0,prefs.light?469:670,prefs.light?504:720,true);
  film.mesh.visible=false;film.mesh.renderOrder=1;label.mesh.renderOrder=4;
  const pop=fireworks(anchor,prefs.light?100:180);
  if(personal){anchor.scale.setScalar(.844);anchor.visible=false}
  return {anchor,billboard,model,label,card,film,pop}
 };
 const main=slot(false);
 const standby={tier:'common',look:'normal',last:-Infinity};
 let own=null;
 const near=()=>!over&&allowed()&&Math.hypot(m.x-coords.x,m.z-coords.z)<4.9&&
  (m.x-coords.x)*Math.sin(yaw)+(m.z-coords.z)*Math.cos(yaw)>-.98;
 function warm(){
  if(over||!api?.stationPlayer)return Promise.resolve(false);
  if(api.stationPlayer())return Promise.resolve(true);
  if(!warming)warming=Promise.resolve(api.preload()).catch(()=>false).finally(()=>{warming=null});
  return warming
 }
 async function prepare(row,event){
  try{
   if(!await warm()||over||row.event!==event)return;
   const p=api.stationPlayer();if(!p)return;
   const [ready,look]=await Promise.all([p.ready(event.tier),p.look(event.look)]);
   if(!over&&ready&&look&&row.event===event)event.player=p
  }catch{}
 }
 function play(e){
  if(over||!e)return;
  const row=e.private?(own??=slot(true)):main;
  if(row.event&&e.id!=null&&row.event.id===String(e.id))return;
  let tier=String(e.tier||'').trim().toLowerCase();
  if(tier==='gold')tier='legendary';
  if(!Object.hasOwn(colors,tier))tier='common';
  const event=row.event={id:String(e.id),tier,wardrobe:!!e.wardrobe,item:String(e.item||'Vault prize').slice(0,110),
   start:performance.now()/1000-(Number.isFinite(e.age)?e.age:0),
   rare:tier==='legendary'||tier==='mythic',look:e.premium?'premium':'normal',last:-Infinity};
  row.anchor.visible=true;if(row===main)standby.last=-Infinity;
  if(!e.private&&e.name)setHost(e.name);
  prepare(row,event);
  paintPrize(row.card,event.item,tier,null,event.look==='premium',event.wardrobe);
  Promise.resolve(e.art).then(src=>{
   if(over||row.event!==event||!src)return;
   const url=new URL(src,document.baseURI);
   if(url.origin!==location.origin&&!['blob:','data:'].includes(url.protocol))return;
   const art=new Image();art.decoding='async';
   art.onload=()=>{if(!over&&row.event===event&&art.naturalWidth&&art.naturalHeight)paintPrize(row.card,event.item,tier,art,event.look==='premium',event.wardrobe)};
   art.src=url.href
  }).catch(()=>{})
 }
 function clear(which=false){
  if(over)return;
  if(!which)parties.length=0;
  if(which!==true&&which!=='private')main.event=null;
  if(own&&which!=='public'){own.event=null;own.anchor.visible=false}
 }
 function setHost(name){
  name=String(name||'').slice(0,36);
  if(!over&&host!==name){host=name;marquee(main.label,name,false)}
 }
 // The original, already warmed website renderer is shared with the 3D
 // world. Snapshot each draw before changing skins so a second private
 // opening can never alter the public frame, even on the same device.
 function project(row,event,t){
  const p=event.player;if(!p||p!==api?.stationPlayer())return false;
  if(t-event.last<1/(prefs.light?25:45)&&!(t>=.58&&event.last<.58))return true;
  try{
   const {film}=row,{c,g}=film,output=p.canvas||c;
   if(output.width!==c.width)output.width=c.width;
   if(output.height!==c.height)output.height=c.height;
   p.look(event.look);
   p.draw(output,t,event.tier);
   if(c!==output){g.clearRect(0,0,c.width,c.height);g.drawImage(output,0,0)}
   // During the airborne portion do not carry a painted floor shadow
   // across the sky. The original landing dust returns on impact.
   if(t<.58)g.clearRect(0,c.height*.788,c.width,c.height*.22);
   film.commit();event.last=t;return true
  }catch{event.player=null;return false}
 }
 function render(row){
  if(!row.anchor.visible)return;
  const {event,anchor,billboard,model,card,film,label}=row;
  const age=event?now-event.start:-1,t=age<0?-1:clock?.media(age)??age;
  const u=sat((t-4.51)/.62);
  billboard.rotation.y=Math.atan2(cam.position.x-anchor.position.x,cam.position.z-anchor.position.z);
  label.mesh.visible=t<0||t>.51;
  label.mesh.position.y=u>0?4.02:3.70;
  // Give the web animation's vertical drop the entire sky as its canvas.
  // Move the safe as a whole until the exact impact frame, so the distant
  // edge of a 2D drawing surface cannot cut through it halfway down.
  const q=sat(t/.58);
  const ready=!event&&row===main&&api?.stationPlayer?.();
  if(ready&&ready!==standby.player){standby.player=ready;standby.last=-Infinity}
  const video=ready?project(row,standby,2.65):t>=0&&u<.72&&project(row,event,Math.max(.579,t));
  film.mesh.position.y=.75+3.73*207/670+(event?7.4*(1-.14*q-.86*q*q):0);
  film.mesh.visible=video;
  film.mat.opacity=1-sat((u-.12)/.60);
  model.body.visible=!video&&u<.15&&(!event||age>=0);
  if(model.body.visible){
   model.body.position.y=.76+(t<0?0:7.4*(1-.14*q-.86*q*q));
   model.wheel.rotation.z=t<0?0:-2*tau*smooth((t-.91)/2.26);
   model.door.rotation.y=1.86*smooth((t-3.4)/.99)
  }
  card.mesh.visible=u>0;
  if(u>0){
   card.mesh.scale.setScalar(.1+.9*(1+2.1*(u-1)**3+1.1*(u-1)**2));
   card.mesh.position.y=2.36-(1-sat(u*1.5))*.71+(reducing.matches?0:.046*Math.sin(3*age));
   card.mat.opacity=sat(u*5)
  }
  row.pop(event?.rare&&!reducing.matches?age-reveal:-1)
 }
 // The same server clock drives every avatar. Private awards carry only
 // a timestamp, never the owner's name, item or request identifier.
 const parties=[];
 function enqueue(start){
  if(!Number.isFinite(start)||parties.some(s=>Math.abs(s-start)<.25))return;
  parties.push(start);
 }
 function party(ages,lag=0){
  if(over||!Array.isArray(ages))return;
  const t=performance.now()/1000;
  for(const age of ages)if(Number.isFinite(age)&&age>=-5&&age<4.2)enqueue(t-age-lag)
 }
 let warmed=false;
 function begin(){
  if(offset){cam.clearViewOffset();offset=false}
  now=performance.now()/1000;
  for(let i=parties.length-1;i>=0;i--)if(now-parties[i]>=4.2)parties.splice(i,1);
  const e=main.event;
  if(e?.rare&&now<e.start+reveal+4.2)enqueue(e.start+reveal);
  if(!warmed&&allowed()&&Math.hypot(m.x-coords.x,m.z-coords.z)<15){warmed=true;warm()}
 }
 function dance(p,self){
  if(!allowed()||reducing.matches||Math.hypot(p.x-coords.x,p.z-coords.z)>14)return -1;
  let elapsed=Infinity;
  for(const t of parties)if(now>=t)elapsed=Math.min(elapsed,now-t);
  // Retain local feedback on a lost party poll.
  if(self&&own?.event?.rare){
   const age=now-own.event.start-reveal;
   if(age>=0&&age<4.2)elapsed=Math.min(elapsed,age)
  }
  return elapsed<4.2?elapsed:-1
 }
 const target=new T.Vector3(),point=new T.Vector3(),normal=new T.Vector3(),rotation=cam.quaternion.clone(),look=cam.matrix.clone(),up=new T.Vector3(0,1,0);
 function camera(dt){
  const goal=focused&&allowed()?1:0;
  const desk=window.innerWidth>=900;
  side+=(menu&&goal?1-side:-side)*(reducing.matches?1:1-Math.exp(-dt*11));
  blend=reducing.matches?goal:blend+(goal-blend)*(1-Math.exp(-dt*10));
  if(blend<.002){
   // Leave manual camera movement alone. At the standard pitch, frame
   // the marquee as the player walks up facing the stage.
   if(allowed()&&m.z>60){
    const dx=coords.x-m.x,dz=coords.z-m.z,dist=Math.hypot(dx,dz);
    const facing=-(dx*cam.matrixWorld.elements[8]+dz*cam.matrixWorld.elements[10])/Math.max(dist,.1);
    const factor=smooth((facing-.67)/.23)*smooth((9-dist)/5)*smooth(1-Math.abs(cam.matrixWorld.elements[9]-.157)/.17);
    if(factor>.0001){cam.rotateX(.205*factor);cam.updateMatrixWorld()}
   }
   return false
  }
  const pair=!!own?.event;
  const v=cam.aspect<.9;
  // Both the local avatar and bystanders stay in the foreground. In
  // portrait mode leave a clean margin for the player controls.
  const lift=main.event&&now-main.event.start>=0&&now-main.event.start<.58?1-sat((now-main.event.start)/.58):0;
  const span=pair?9.32:8.52;
  const focal=Math.tan(cam.fov*Math.PI/360)/cam.zoom;
  const range=Math.max(4.57/focal,span*.5/focal/cam.aspect/(1-(desk?.435:0)*side),7.15,Math.hypot(m.x-coords.x,m.z-coords.z)+5.15);
  target.set(pair?coords.x-1.14:coords.x,4.21+(pair?.18:0)+(reducing.matches?0:lift*1.27),pair?coords.z-.3:coords.z);
  if(pair)normal.set(-.105,0,-.994);
  else{
   const a=yaw+.225;
   normal.set(Math.sin(a),0,Math.cos(a))
  }
  point.copy(target).addScaledVector(normal,range);point.y+=1.30+(v?.55:0);
  look.lookAt(point,target,up);rotation.setFromRotationMatrix(look);
  cam.position.lerp(point,blend);cam.quaternion.slerp(rotation,blend);cam.updateMatrixWorld();
  if(side>.001){
   // Off-axis framing keeps the menu clear of the sign, without
   // changing which way the avatar or prize faces.
   const x=desk?Math.min(.445,490/window.innerWidth)*side:0;
   const y=desk?0:Math.min(.53,350/window.innerHeight)*side;
   cam.setViewOffset(cam.aspect,1,x*cam.aspect*.5,y*.5,cam.aspect,1);
   offset=true
  }
  return blend>.30
 }
 function frame(){
  root.visible=outdoors()&&Math.hypot(cam.position.x-coords.x,cam.position.z-coords.z)<66;
  if(!root.visible)return;
  render(main);if(own?.event)render(own)
 }
 signal.addEventListener('abort',()=>{over=true;main.event=null;if(own)own.event=null},{once:true});
 return {coords,near,warm,focus(b=true,view=''){focused=!!b;menu=view==='menu'||view==='review';if(focused)warm()},setHost,play,clear,begin,camera,frame,dance,party}
}
