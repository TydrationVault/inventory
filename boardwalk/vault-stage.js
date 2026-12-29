import {pierY} from './promenade-layout.js';
import {signCanvas,signTexture} from './sign-resolution.js';
// This is a renderer only. The server decides whose opening is public and
// which item was won. There is no award or wallet operation in this module.
import * as T from './three.js?v=18a1fb25';
import {coastalKit} from './coast-kit.js';
import {coastInk} from './coast-finish.js';
import {axis,vaultMachine} from './coast-vault.js';
import {roomTime518} from './waves518.js';

import {vaultCenter as coords,atLaunchPost} from './layout.js?v=0728212e06';
const tau=Math.PI*2,baseY=pierY;
const colors={common:'#ADBBD0',uncommon:'#26DD8C',rare:'#248BFF',epic:'#CD86FF',legendary:'#FFB844',mythic:'#FFD45C'};
const sat=x=>Math.min(1,Math.max(0,x));
const smooth=x=>(x=sat(x),x*x*(3-2*x));
const group=(parent,x=0,y=0,z=0)=>{
 const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g
};
function sheet(parent,w,h,x,y,z,width,height){
 const paper=width!==height;
 const c=paper?signCanvas(width,height,width>1024):document.createElement('canvas');
 if(!paper){c.width=width;c.height=height}
 const mat=coastInk(c,{transparent:true,depthWrite:false,toneMapped:false,emissiveIntensity:.58});
 const mesh=new T.Mesh(new T.PlaneGeometry(w,h),mat);parent.add(mesh);mesh.position.set(x,y,z);
 const g=c.getContext('2d');
 // Account for the wide public marquee and the narrower private one.
 g.boardProportion=paper?(width/height)/(w/h):1;
 return {c,g,mesh,mat,commit(){mat.map.needsUpdate=true}}
}
function badge(g,x,y,w,h,cut,color,rim,border=5){
 g.beginPath();
 for(const [a,b] of [[0,cut],[cut,0],[w-cut,0],[w,cut],[w,h-cut],[w-cut,h],[cut,h],[0,h-cut]])g.lineTo(x+a,y+b);
 g.closePath();g.fillStyle=color;g.fill();g.strokeStyle=rim;g.lineWidth=border;g.stroke()
}
function text(g,s,x,y,h,w,tint){
 g.save();g.font='900 '+h+'px Arial,sans-serif';g.fillStyle=tint;g.textAlign='center';g.textBaseline='middle';
 const ratio=g.boardProportion||1,fit=Math.min(1,w/Math.max(1,ratio*g.measureText(s).width));
 g.translate(x,y);g.scale(ratio*fit,fit);g.fillText(s,0,0);g.restore()
}
function marquee(layer,who,own,visitor=false){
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
 text(g,own?'ONLY YOU':visitor?'VISITOR DEMO':who?'●  LIVE':'WALK UP TO PLAY',512,66,49,495,edge);
 text(g,own?'Your vault':who||'Open or watch',512,146,92,782,'#fff6df');
 layer.commit()
}
function paintPrize(card,item,tier,art,premium=false,wardrobe=false,player=''){
 const {g}=card,rim=colors[tier];
 g.clearRect(0,0,768,768);
 g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
 const glow=g.createRadialGradient(384,305,15,384,305,343);
 glow.addColorStop(0,'#465581');glow.addColorStop(1,'#061832');
 if(player){
  badge(g,154,9,460,70,22,'#0a1b35',rim,5);
  text(g,'PULLED BY '+player,384,45,31,412,'#fff5d4')
 }
 badge(g,134,96,500,448,48,glow,rim,10);
 g.save();g.clip();
 g.fillStyle=rim+'28';
 for(let i=0;i<22;i++){
  const a=tau*i/22;g.beginPath();g.moveTo(384,320);
  for(const r of [a,a+.107])g.lineTo(384+386*Math.cos(r),320+386*Math.sin(r));
  g.fill()
 }
 if(art){
  const image=art.image||art;
  const [x,y,sw,sh]=art.crop||[0,0,image.naturalWidth||image.width,image.naturalHeight||image.height];
  const k=Math.min(414/sw,353/sh);
  const w=k*sw,h=k*sh;
  g.drawImage(image,x,y,sw,sh,384-w/2,(premium||wardrobe?338:319)-h/2,w,h)
 }else text(g,'✦',384,329,232,376,rim);
 g.restore();
 if(premium||wardrobe){
  const label=wardrobe?(premium?'PREMIUM · WARDROBE':'WARDROBE'):'PREMIUM';
  const w=premium&&wardrobe?405:284;
  badge(g,384-w/2,109,w,55,26,premium?'#341957':'#0a344d',premium?'#ffda84':'#8feadd',5);
  text(g,label,384,137,32,w-32,premium?'#ffecab':'#9dffec')
 }
 badge(g,190,528,388,74,31,'#0b1933',rim,7);
 text(g,tier.toUpperCase(),384,567,44,352,rim);
 badge(g,16,613,736,127,23,'#0b1933',rim,7);
 text(g,item,384,682,70,670,'#fff');card.commit()
}
const yaw=coords.yaw,orientation=yaw+Math.PI;
// A single transparent optical layer rather than a marquee box.
// Gold iris marks bookend the title, each with a cutout keyhole.
function entranceTitle(stage){
 const w=1800,h=384,c=document.createElement('canvas');c.width=w;c.height=h;
 const g=c.getContext('2d');
 const stroke=(col,width)=>{
  g.shadowBlur=23;g.shadowColor=col;g.strokeStyle=col;g.lineWidth=width;g.stroke();
  g.shadowBlur=0;g.strokeStyle='#fffad7';g.lineWidth=width*.19;g.stroke()
 };
 const aura=g.createLinearGradient(0,0,0,h);
 aura.addColorStop(0,'#0620a900');aura.addColorStop(.35,'#001441df');
 aura.addColorStop(.59,'#020f39ee');aura.addColorStop(1,'#1541ed00');
 g.fillStyle=aura;g.fillRect(170,0,1460,h);
 for(const s of [-1,1]){
  g.beginPath();g.moveTo(900+625*s,116);g.lineTo(900+559*s,49);
  g.lineTo(900+178*s,49);g.lineTo(900+148*s,19);g.lineTo(900+s*8,19);stroke('#008dff',15);
  g.beginPath();g.moveTo(900+610*s,280);g.lineTo(900+574*s,316);
  g.lineTo(900+304*s,316);stroke('#52eaff',10);
  g.save();g.translate(900+s*723,187);
  for(let j=0;j<3;j++){
   g.rotate(tau/3);g.beginPath();g.arc(0,0,139,.052,tau/3-.052);stroke('#0dbaff',18);
   g.beginPath();g.moveTo(91,0);g.lineTo(125,0);stroke('#ffb22e',11)
  }
  g.beginPath();g.arc(0,0,87,0,tau);g.fillStyle='#021a47ed';g.fill();stroke('#ffb426',10);
  g.beginPath();g.arc(0,-17,28,0,tau);g.moveTo(-19,47);g.lineTo(0,-45);g.lineTo(19,47);
  g.fillStyle='#ffef95';g.shadowColor='#ff8b00';g.shadowBlur=22;g.fill();g.restore()
 }
 g.font='900 215px Arial, sans-serif';g.textAlign='center';g.textBaseline='middle';
 const grad=g.createLinearGradient(0,94,0,276);
 grad.addColorStop(0,'#ffffd7');grad.addColorStop(.54,'#ffe879');grad.addColorStop(1,'#ffad26');
 g.strokeStyle='#010c2d';g.lineWidth=16;g.strokeText('THE VAULT',900,202,1138);
 g.fillStyle=grad;g.shadowColor='#ff9500';g.shadowBlur=19;g.fillText('THE VAULT',900,202,1138);
 g.shadowBlur=0;g.globalCompositeOperation='source-atop';g.fillStyle='#0195ff21';
 for(let i=1;i<h;i+=7)g.fillRect(0,i,w,2);
 const map=signTexture(new T.CanvasTexture(c));map.colorSpace=T.SRGBColorSpace;
 const mat=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,toneMapped:false,fog:false});
 const title=group(stage,0,6.065,.337);title.name='The Vault • optical beacon';
 const geo=new T.PlaneGeometry(5.19,5.19*h/w);
 for(const side of [0,Math.PI]){
  const display=new T.Mesh(geo,mat);display.rotation.y=side;display.renderOrder=4;title.add(display)
 }
 return title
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
 const kit=scene[Symbol.for('boardwalk.shoreKit')]||coastalKit(scene,signal);
 const api=globalThis.TyVaultFullscreen;
 const clock=api?.clock;
 const reveal=clock?.seconds(4.51)??3.95652;
 let focused=false,host='',now=0,over=false,blend=0,side=0,menu=false,offset=false;
 let showcase=null,warming=null,nextWarm=0,sequence=0,cooldown=0,idlePlayer=null;
 const prizes=[['Jet Ski','rare'],['Gold Statue','epic'],['Surfboard','uncommon'],['Luxury Yacht','legendary'],
  ['Golden Lobster','rare'],['Black Pearl','rare'],['Pearl Dragon','legendary'],['Beach Buggy','rare']];
 const reducing=matchMedia('(prefers-reduced-motion: reduce)');
 const slot=personal=>{
  // Offset the personal safe beyond the full swing of the public door.
  const [x,z]=personal?coords.at(4.17,1.03):[coords.x,coords.z];
  const anchor=group(root,x,personal?baseY+.60:baseY,z);
  anchor.rotation.y=orientation;
  anchor.name=personal?'Private opening':'Featured opening';
  const billboard=group(anchor,0,0,-1.14);
  const model=vaultMachine(kit,anchor,personal);
  if(!personal){
   model.stage.scale.set(1.14,1.13,1);
   model.title=entranceTitle(model.stage)
  }
  const label=sheet(model.stage,personal?4.014:4.002,personal?.884:.705,0,5.081,.337,1024,230);
  marquee(label,'',personal);
  const res=prefs.light||matchMedia('(pointer:coarse)').matches?1024:1536;
  const card=sheet(billboard,3.27,3.27,0,2.58,.31,res,res);
  card.g.setTransform(res/768,0,0,res/768,0,0);
  signTexture(card.mat.map);
  card.mesh.visible=false;card.mesh.renderOrder=3;
  label.mesh.renderOrder=4;
  const pop=fireworks(anchor,prefs.light?100:180);
  if(personal){anchor.scale.setScalar(.606);anchor.visible=false}
  return {anchor,billboard,model,label,card,pop,screen:null}
 };
 const main=slot(false);
 let own=null;
 const near=()=>!over&&allowed()&&!atLaunchPost(m)&&coords.near(m,2.92,4.72)&&Math.hypot(m.x-coords.x,m.z-coords.z)<4.72;
 // The website owns the original artwork, shader, smoke, lighting,
 // door projection and timing. Reuse its warmed player and its clock.
 function warm(){
  if(over||!api?.stationPlayer||api.active)return;
  const p=api.stationPlayer();
  if(p&&idlePlayer===p)return;
  if(!warming&&performance.now()>=nextWarm){
   nextWarm=performance.now()+7500;
   warming=(async()=>{
    if(!p&&!await api.preload())return;
    const player=api.stationPlayer();
    if(!over&&player&&await player.ready('rare')&&!over)idlePlayer=player
   })().catch(()=>{}).finally(()=>{warming=null})
  }
  return warming
 }
 async function prepare(row,e){
  if(!api?.stationPlayer)return;
  try{
   await warm();
   if(over||row.event!==e)return;
   const player=api.stationPlayer();
   if(!player)return;
   const [ready,look]=await Promise.all([player.ready(e.tier),player.look(e.look)]);
   if(ready&&look&&!over&&row.event===e)e.player=player
  }catch{}
 }
 // One transparent texture per simultaneous opening. Take the snapshot
 // synchronously, before switching the shared player to the other look.
 function makeScreen(row){
  const c=document.createElement('canvas'),light=prefs.light||matchMedia('(pointer:coarse)').matches;
  c.width=light?670:1005;c.height=light?720:1080;
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
  map.generateMipmaps=false;map.minFilter=map.magFilter;
  const mat=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,toneMapped:false,fog:false});
  const screen=new T.Mesh(new T.PlaneGeometry(4.8,4.8*720/670),mat);
  screen.name='Original website Vault';screen.renderOrder=1;
  row.billboard.add(screen);
  return {c,g:c.getContext('2d'),mesh:screen,light,map,last:-1,owner:null}
 }
 function project(row,e,t,drop){
  const player=e?.player||(!e&&idlePlayer);
  if(!player||player!==api?.stationPlayer())return false;
  const screen=row.screen??=makeScreen(row);
  const {c,g,light,map,mesh}=screen;
  mesh.position.y=.75+4.8*207/670+drop;
  const stamp=e?Math.min(player.duration,Math.max(.579,t)):1.54;
  const prev=screen.last;
  if(screen.owner===(e||player)&&(stamp===prev||stamp-prev<1/(light?30:60)&&
    !(stamp>=.58&&prev<.58)&&!(stamp>=4.51&&prev<4.51)))return true;
  try{
   const output=player.canvas||c;
   if(output.width!==c.width)output.width=c.width;
   if(output.height!==c.height)output.height=c.height;
   player.look(e?.look||'normal');
   player.draw(output,stamp,e?.tier||'rare');
   if(output!==c){g.clearRect(0,0,c.width,c.height);g.drawImage(output,0,0)}
   if(stamp<.58)g.clearRect(0,c.height*.788,c.width,c.height*.22);
   map.needsUpdate=true;screen.last=stamp;screen.owner=e||player;
   return true
  }catch{if(e)e.player=null;return false}
 }
 function endDemo(){
  if(!main.event?.visitor)return;
  main.event=null;showcase?.stop?.();marquee(main.label,host,false)
 }
 // Local theatre only. Never reserve a turn, spend a key, send a room
 // packet or touch a wallet. A human opening always preempts the visitor.
 function demo(request){
  if(over||!request||!outdoors()||!allowed()||host||focused||main.event||own?.event||
    document.hidden||api?.active||performance.now()<cooldown||showcase?.busy?.())return false;
  // The walker retries during the visit. Let the original drop load
  // before starting its clock, even on a cold arrival at the pier.
  if(api?.stationPlayer&&(!idlePlayer||idlePlayer!==api.stationPlayer())&&warm())return false;
  const [item,tier]=prizes[sequence%prizes.length];
  const name=String(request.name||'Visitor').slice(0,28);
  const ev={id:'demo-'+(++sequence),item,tier,age:0,name,visitor:true};
  play({...ev,art:showcase?.art?.(item)});
  marquee(main.label,name,false,true);
  showcase?.start?.(ev);cooldown=performance.now()+12000;
  return true
 }
 function play(e){
  if(over||!e)return;
  if(!e.visitor)endDemo();
  const row=e.private?(own??=slot(true)):main;
  if(row.event&&e.id!=null&&row.event.id===String(e.id))return;
  let tier=String(e.tier||'').trim().toLowerCase();
  if(tier==='gold')tier='legendary';
  if(!Object.hasOwn(colors,tier))tier='common';
  const event=row.event={id:String(e.id),name:String(e.name||'A player').slice(0,36),tier,visitor:!!e.visitor,wardrobe:!!e.wardrobe,item:String(e.item||'Vault prize').slice(0,110),
   start:performance.now()/1000-(Number.isFinite(e.age)?e.age:0),
   rare:tier==='legendary'||tier==='mythic',look:e.premium?'premium':'normal'};
  if(e.visitor&&idlePlayer)event.player=idlePlayer;
  row.anchor.visible=true;
  if(!e.private&&!e.visitor&&e.name)setHost(e.name);
  prepare(row,event);
  paintPrize(row.card,event.item,tier,null,event.look==='premium',event.wardrobe,event.name);
  const current=()=>!over&&row.event===event;
  const quality=art=>Math.max(art.crop?.[2]||art.image.naturalWidth,art.crop?.[3]||art.image.naturalHeight);
  let best=0;
  for(const source of [e.art,e.hd])Promise.resolve(source).then(src=>{
   if(!current()||!src)return;
   const url=new URL(src,document.baseURI);
   if(url.origin!==location.origin&&!['blob:','data:'].includes(url.protocol))return;
   const image=new Image();image.decoding='async';
   image.onload=()=>{
    if(!current()||!image.naturalWidth)return;
    const crop=showcase?.bounds?.(image,url.href);
    const art={image,crop},score=quality(art);
    if(score<=best)return;
    best=score;paintPrize(row.card,event.item,tier,art,event.look==='premium',event.wardrobe,event.name)
   };
   image.src=url.href
  }).catch(()=>{})
 }
 function clear(which=false){
  if(over)return;
  if(!which)parties.length=0;
  if(which!==true&&which!=='private')endDemo();
  if(which!==true&&which!=='private')main.event=null;
  if(own&&which!=='public'){own.event=null;own.anchor.visible=false}
 }
 function setHost(name){
  name=String(name||'').slice(0,36);
  if(name&&!over)endDemo();
  if(!over&&host!==name){host=name;marquee(main.label,name,false)}
 }
 function render(row,visible){
  if(!row.anchor.visible)return;
  const {event,anchor,billboard,model,card,label}=row;
  const age=event?now-event.start:-1,t=age<0?-1:clock?.media(age)??age;
  const u=sat((t-4.51)/.62);
  billboard.rotation.y=Math.atan2(cam.position.x-anchor.position.x,cam.position.z-anchor.position.z)-orientation;
  // Keep the falling original and the fallback clear of all text
  // on every frame, including the last few centimetres of the drop.
  label.mesh.visible=t<0||t>=.58;
  if(model.title){
   model.title.visible=label.mesh.visible;
   model.title.position.y=6.065+(reducing.matches?0:.052*Math.sin(now*1.9))
  }
  model.halo.rotation.z=reducing.matches?0:(roomTime518()%12)*tau/12;
  // Keep the complete falling safe in view between the rails. Use the
  // supplied trajectory in world space until the first impact frame.
  const q=sat(t/.58),drop=event?7.4*(1-.14*q-.86*q*q):0;
  const original=visible&&project(row,event,t,drop);
  if(row.screen)row.screen.mesh.visible=original;
  model.body.visible=!original;
  if(!original){
   // Loading / context-loss fallback remains articulated.
   model.body.position.y=axis+drop;
   const turns=smooth((t-.91)/2.26);
   model.wheel.rotation.z=-2*tau*turns;
   model.dial.rotation.z=tau*turns;
   model.retract(smooth((t-2.59)/.69));
   model.door.rotation.y=1.86*smooth((t-3.4)/.99)
  }
  card.mesh.visible=u>0;
  if(u>0){
   // With the physical fallback, fit the prize INSIDE the open
   // case. The projected version carries both art and door on
   // parallel, camera-facing layers and can use the full card.
   if(!original)billboard.rotation.y=Math.PI;
   card.mesh.position.x=original?0:-.18;
   card.mesh.position.z=original?.31:-.154;
   card.mesh.scale.setScalar((.1+.9*smooth(u))*(original?1:row===main?.751:.655));
   card.mesh.position.y=2.58-(1-sat(u*1.5))*.71+(reducing.matches?0:.046*Math.sin(3*age));
   card.mat.opacity=sat(u*5)
  }
  const shared=row===main?legendaryNear(coords):-1;
  const burst=event?.rare&&!event.visitor&&age>=reveal?age-reveal:shared;
  row.pop(!reducing.matches&&(row===main||shared<0)?burst:-1)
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
 function begin(){
  if(offset){cam.clearViewOffset();offset=false}
  now=performance.now()/1000;
  for(let i=parties.length-1;i>=0;i--)if(now-parties[i]>=4.2)parties.splice(i,1);
  if(main.event?.visitor&&now-main.event.start>=7.5)endDemo();
  const e=main.event;
  if(!e?.visitor&&e?.rare&&now<e.start+reveal+4.2)enqueue(e.start+reveal);
  const local=own?.event;
  if(local?.rare&&now<local.start+reveal+4.2)enqueue(local.start+reveal);
 }
 function legendaryNear(p){
  if(!allowed()||Math.hypot(p.x-coords.x,p.z-coords.z)>15)return -1;
  let age=Infinity;
  for(const t of parties)if(now>=t)age=Math.min(age,now-t);
  return age<4.2?age:-1
 }
 function dance(p,self){
  if(reducing.matches)return -1;
  return legendaryNear(p)
 }
 const [pairX,pairZ]=coords.at(1.08,.3);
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
    const factor=smooth((facing-.67)/.23)*smooth((13-dist)/6.5)*smooth(1-Math.abs(cam.matrixWorld.elements[9]-.157)/.17);
    if(factor>.0001){cam.rotateX(.26*factor);cam.updateMatrixWorld()}
   }
   return false
  }
  const pair=!!own?.event;
  const v=cam.aspect<.9;
  // Both the local avatar and bystanders stay in the foreground. In
  // portrait mode leave a clean margin for the player controls.
  const span=pair?10.94:8.25;
  const focal=Math.tan(cam.fov*Math.PI/360)/cam.zoom;
  const range=Math.max(4.91/focal,span*.5/focal/cam.aspect/(1-(desk?.435:0)*side),7.15,Math.hypot(m.x-coords.x,m.z-coords.z)+5.15);
  target.set(pair?pairX:coords.x,baseY+3.05+(pair?.18:0),pair?pairZ:coords.z);
  const a=yaw+(pair?.105:.1);
  normal.set(Math.sin(a),0,Math.cos(a));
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
  root.visible=outdoors();
  if(!root.visible)return;
  const visible=!!cam.userData?.telescope518||Math.hypot(cam.position.x-coords.x,cam.position.z-coords.z)<72;
  if(visible)warm();
  render(main,visible);if(own?.event)render(own,visible)
 }
 signal.addEventListener('abort',()=>{endDemo();over=true;showcase=idlePlayer=null;main.event=null;if(own)own.event=null},{once:true});
 return {coords,near,warm,demo,setDemoMedia(v){showcase=v},focus(b=true,view=''){focused=!!b;if(focused)warm();menu=view==='menu'||view==='review'},setHost,play,clear,begin,camera,frame,dance,party,legendaryNear}
}
