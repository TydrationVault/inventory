import {pierY} from './promenade-layout.js';
import {signCanvas,signTexture} from './sign-resolution.js';
// This is a renderer only. The server decides whose opening is public and
// which item was won. There is no award or wallet operation in this module.
import * as T from './three.js?v=18a1fb25';
import {coastalKit} from './coast-kit.js';
import {coastInk} from './coast-finish.js';
import {shopFinishes} from './shop-vault6810.js';
import {axis,vaultMachine} from './coast-vault.js';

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
// The world safe is opaque. Draw the corona just beyond its face, before
// the reward card, so nearby onlookers see the same light at the same age.
function revealLights(parent){
 function layer(rays){
  const c=document.createElement("canvas");c.width=c.height=384;
  const g=c.getContext("2d");g.translate(192,192);
  const grad=g.createRadialGradient(0,0,0,0,0,192);
  for(const [at,a] of [[0,1],[.24,.96],[.48,rays?.70:.49],[.75,.17],[1,0]])
   grad.addColorStop(at,"rgba(255,255,255,"+a+")");
  g.fillStyle=grad;
  if(rays){
   for(let i=0;i<36;i++){
    g.rotate(tau/36);g.beginPath();g.moveTo(0,0);
    const r=i%3?148+27*Math.cos(i*8):192;
    g.lineTo(r,-(i%3?3:10));g.lineTo(r*.95,5);g.closePath();g.fill()
   }
  }else g.fillRect(-192,-192,384,384);
  const mat=new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false,blending:2,toneMapped:false});
  const node=new T.Mesh(new T.PlaneGeometry(1,1),mat);
  node.name=rays?"Vault • radiant burst":"Vault • reveal aura";
  node.renderOrder=rays?2:1;node.position.set(0,.15,rays?.541:.525);
  node.visible=false;parent.add(node);return node
 }
 const halo=layer(false),rays=layer(true),warm=new T.Color(0xfff8d8),white=new T.Color(0xffffff);
 return (t,tier,still)=>{
  const u=t-4.24;
  halo.visible=u>0;rays.visible=u>0&&!still;
  if(!halo.visible)return;
  const pulse=Math.exp(-(((u-.31)/.2)**2)),rise=smooth(sat(u/.3));
  const shimmer=still?0:.1*Math.sin(u*4);
  halo.material.color.set(colors[tier]||colors.common).lerp(warm,.16+pulse*.74);
  halo.scale.setScalar((4.6+shimmer+pulse*1.85)*rise);
  halo.material.opacity=(still?.54:.72+shimmer+pulse*.26)*rise;
  if(still)return;
  rays.scale.setScalar((5.5+2.9*pulse)*rise);
  rays.rotation.z=.52*rise+u*.095;
  rays.material.color.copy(halo.material.color).lerp(white,.25);
  rays.material.opacity=(.38+.59*pulse)*rise
 }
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
 glow.addColorStop(0,'#46558129');glow.addColorStop(1,'#06183296');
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
 const title=group(stage,0,4.66,.06);title.name='The Vault • optical beacon';
 const geo=new T.PlaneGeometry(4.68,4.68*h/w);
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

// A pressure puff leaves the two exposed edges of the cradle on contact.
// A single camera-facing cloud batch is shared by every opening.
function landing141(parent,cam,light){
 const n=light?12:24,tex=document.createElement('canvas');
 tex.width=tex.height=128;
 const ctx=tex.getContext('2d');
 const rand=i=>{const r=Math.sin(i*301.12+19.98)*5489;return r-Math.floor(r)};
 for(let j=0;j<88;j++){
  const a=rand(j*4)*tau,d=40*Math.sqrt(rand(j*4+1)),r=8+15*rand(j*4+2);
  const x=64+d*Math.sin(a),y=64+d*Math.cos(a);
  const grad=ctx.createRadialGradient(x,y,0,x,y,r);
  grad.addColorStop(0,'rgba(255,255,255,'+(.45-.005*d)+')');
  grad.addColorStop(1,'rgba(255,255,255,0)');
  ctx.fillStyle=grad;ctx.fillRect(x-r,y-r,r*2,r*2)
 }
 const geo=new T.BufferGeometry();
 const pos=new T.BufferAttribute(new Float32Array(n*18),3);
 const uv=new T.BufferAttribute(new Float32Array(n*12),2),seeds=[];
 const corners=[[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]];
 for(let i=0;i<n;i++){
  const side=i%2?1:-1,f=rand(i*7+60),edge=f<.44;
  const x=side*(edge?1.36:.15+1.18*rand(i+200)),z=edge?.27-rand(i+320)*1.18:.34;
  const speed=.5+1.15*rand(i*3+12);
  seeds.push([x,z,side*speed*(edge?1:.35),speed*(edge?.34:1),.46+rand(i+8)*.44,rand(i+700)*.08,rand(i*17)*tau]);
  corners.forEach(([a,b],k)=>uv.setXY(i*6+k,a,b))
 }
 geo.setAttribute('position',pos);geo.setAttribute('uv',uv);
 const mat=new T.MeshBasicMaterial({map:new T.CanvasTexture(tex),transparent:true,depthWrite:false,color:0xcab799});
 const mesh=new T.Mesh(geo,mat);
 mesh.name='Vault • impact dust';mesh.frustumCulled=false;mesh.visible=false;parent.add(mesh);
 const q=new T.Quaternion(),right=new T.Vector3(),up=new T.Vector3();
 return t=>{
  mesh.visible=t>=0&&t<.88;
  if(!mesh.visible)return;
  parent.getWorldQuaternion(q);q.invert().multiply(cam.quaternion);
  right.set(1,0,0).applyQuaternion(q);up.set(0,1,0).applyQuaternion(q);
  mat.opacity=(light?.55:.38)*(1-smooth(t/.88));
  for(let i=0;i<n;i++){
   const [x,z,vx,vz,s,delay,roll]=seeds[i],dt=Math.max(0,t-delay),u=1-Math.exp(-4*dt);
   const cx=x+vx*u*.81,cy=1+.20*u+.26*s*dt,cz=z+vz*u*.92;
   const size=(.14+.76*s*u)*Math.min(1,dt*22),a=roll+dt*vx,c=Math.cos(a)*size,b=Math.sin(a)*size;
   for(let k=0;k<6;k++){
    const [h,v]=corners[k],dx=(h-.5)*c-(v-.5)*b,dy=((h-.5)*b+(v-.5)*c)*.71;
    pos.setXYZ(i*6+k,cx+right.x*dx+up.x*dy,cy+right.y*dx+up.y*dy,cz+right.z*dx+up.z*dy)
   }
  }
  pos.needsUpdate=true
 }
}

export function vaultStage({scene,cam,m,prefs,signal,outdoors,allowed,onFault}){
 // Only the preview lives here. The room owns the prize independently.
 const guard737=(phase,fn)=>function(...args){
  if(signal.aborted)return;
  try{return fn.apply(this,args)}
  catch(error){
   try{onFault?.('mission',error,'vault_'+phase)}catch{}
  }
 };
 const root=group(scene);root.name='Vault Station';
 const kit=scene[Symbol.for('boardwalk.shoreKit')]||coastalKit(scene,signal);
 const api=globalThis.TyVaultFullscreen;
 const skins=shopFinishes(signal,prefs.light||matchMedia('(pointer:coarse)').matches);
 const clock=api?.clock;
 const reveal=clock?.seconds(4.51)??3.95652;
 let focused=false,host='',now=0,over=false;
 let showcase=null,sequence=0,cooldown=0;
 const prizes=[['Jet Ski','rare'],['Gold Statue','epic'],['Surfboard','uncommon'],['Luxury Yacht','legendary'],
  ['Golden Lobster','rare'],['Black Pearl','rare'],['Pearl Dragon','legendary'],['Beach Buggy','rare']];
 const reducing=matchMedia('(prefers-reduced-motion: reduce)');
 const slot=personal=>{
  // Use the same sight line for private drops without replacing the
  // public state. Other clients still see the featured player's show.
  const anchor=group(root,coords.x,personal?baseY+.99:baseY,coords.z);
  anchor.rotation.y=orientation;
  anchor.name=personal?'Private opening':'Featured opening';
  const model=vaultMachine(kit,anchor,personal);
  if(!personal){
   model.stage.scale.set(1.14,1.13,1);
   model.title=entranceTitle(model.stage)
  }
  const label=sheet(model.stage,personal?3.66:3.11,personal?.685:.596,0,personal?.13:.425,personal?2.175:1.98,1024,230);
  label.mesh.name='Vault • pedestal display';
  label.mesh.rotation.x=personal?-.13:-.31;
  model.finish=skins(model);
  marquee(label,'',personal);
  const res=prefs.light||matchMedia('(pointer:coarse)').matches?1024:1536;
  // Artwork stays parallel to the physical cabin opening, even
  // when another viewer is looking in from the side.
  const card=sheet(model.body,2.46,2.46,0,0,.495,res,res);
  card.mesh.name='Vault • reveal';
  card.g.setTransform(res/768,0,0,res/768,0,0);
  signTexture(card.mat.map);
  card.mesh.visible=false;card.mesh.renderOrder=3;
  label.mesh.renderOrder=4;
  const pop=fireworks(anchor,prefs.light?100:180);
  if(personal){anchor.scale.setScalar(.606);anchor.visible=false}
  return {anchor,model,label,card,pop,shine:revealLights(model.body),dust:landing141(model.stage,cam,res===1024)}
 };
 const main=slot(false);
 let own=null;
 const near=()=>!over&&allowed()&&!atLaunchPost(m)&&coords.near(m,2.92,4.72)&&Math.hypot(m.x-coords.x,m.z-coords.z)<4.72;
 // Use the same media clock as the standalone player for sound and
 // reveal cues. The pier has its own articulated, world-space model.
 function endDemo(){
  if(!main.event?.visitor)return;
  main.event=null;showcase?.stop?.();marquee(main.label,host,false)
 }
 // Local theatre only. Never reserve a turn, spend a key, send a room
 // packet or touch a wallet. A human opening always preempts the visitor.
 function demo(request){
  if(globalThis.BWActivities?.open("vaultlive")===false)return false;
  if(over||!request||!outdoors()||!allowed()||host||focused||main.event||own?.event||
    document.hidden||api?.active||performance.now()<cooldown||showcase?.busy?.())return false;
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
  // Start a confirmed local opening on its first visible frame.
  // A late spectator still joins the room's original timeline.
  event.startFrame=typeof e.onFrame141==='function'?e.onFrame141:null;
  event.impact=typeof e.impact141==='function'?e.impact141:null;
  event.pack=!!e.portable141;
  if(e.private&&!event.pack){
   row.anchor.position.set(coords.x,baseY+.99*.91,coords.z);
   row.anchor.rotation.set(0,orientation,0);
   row.anchor.scale.setScalar(.91)
  }
  row.anchor.visible=true;
  row.model.finish(event.look,event.tier,-1,reducing.matches);
  if(!e.private&&!e.visitor&&e.name)setHost(e.name);
  paintPrize(row.card,event.item,tier,null,event.look==='premium',event.wardrobe,event.name);
  const current=()=>!over&&row.event===event;
  const quality=art=>Math.max(art.crop?.[2]||art.image.naturalWidth,art.crop?.[3]||art.image.naturalHeight);
  let best=0;
  for(const source of [e.art,e.hd])Promise.resolve(source).then(src=>{
   if(!current()||!src)return;
   const url=new URL(src,document.baseURI);
   if(url.origin!==location.origin&&!['blob:','data:'].includes(url.protocol))return;
   const image=new Image();image.decoding='async';
   image.onload=guard737('art',()=>{
    if(!current()||!image.naturalWidth)return;
    const crop=showcase?.bounds?.(image,url.href);
    const art={image,crop},score=quality(art);
    if(score<=best)return;
    best=score;paintPrize(row.card,event.item,tier,art,event.look==='premium',event.wardrobe,event.name)
   });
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
 function render(row){
  if(!row.anchor.visible)return;
  const {event,model,card,label}=row;
  const impact=.58;
  if(event?.startFrame&&!document.hidden){
   const start=event.startFrame;
   event.startFrame=null;event.start=now;
   event.fallTime=0;event.lastStep=now;
   start()
  }
  let age=event?now-event.start:-1,t=age<0?-1:clock?.media(age)??age;
  if(event?.fallTime!=null){
   // Preserve distinct falling poses even when a shader upload or a
   // slow device costs a frame. Never rewind an observer's public clock.
   const step=Math.max(0,Math.min(.105,now-event.lastStep));
   event.lastStep=now;
   event.fallTime+=step;
   age=event.fallTime;t=clock?.media(age)??age;
   if(t>=impact){
    event.fallTime=null;
    t=impact;
    age=clock?.seconds(impact)??impact;
   }
   event.start=now-age
  }
  const u=sat((t-4.51)/.62);
  // Release with downward momentum, arrive on the .58 s impact in the
  // recorded effect, and absorb most of the energy in the cradle.
  const q=sat(t/impact),contact=t-impact;
  const height=reducing.matches?.32:3.38;
  const gravity=reducing.matches?0:4.905*(clock?.seconds(impact)??impact)**2;
  const drop=event?(1-q)*(height+gravity*q):0;
  const rebound=sat(contact/.188);
  const bounce=reducing.matches?0:.052*4*rebound*(1-rebound);
  row.dust(reducing.matches||contact<0?-1:contact+.065);
  if(event?.impact&&contact>=0){
   const hit=event.impact;event.impact=null;
   if(contact<.23&&!document.hidden)hit()
  }
  // Never project the safe onto a plane. The frame's only moving
  // pieces are the carriage, the hinge, and the lock components.
  const falling=!!event&&t<impact;
  label.mesh.visible=true;
  if(model.title){
   model.title.visible=!falling;
   model.title.position.y=4.66+(reducing.matches?0:.026*Math.sin(now*1.9))
  }
  model.body.position.y=axis+drop+bounce;
  const turns=smooth((t-.91)/2.26);
  model.wheel.rotation.z=-2*tau*turns;
  model.dial.rotation.z=tau*turns;
  model.retract(smooth((t-2.59)/.69));
  model.door.rotation.y=1.827*smooth((t-3.4)/.99);
  model.finish(event?.look||'normal',event?.tier,t,reducing.matches);
  row.shine(t,event?.tier,reducing.matches);
  card.mesh.visible=u>0;
  if(u>0){
   card.mesh.scale.setScalar(.1+.9*smooth(u));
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
  now=performance.now()/1000;
  for(let i=parties.length-1;i>=0;i--)if(now-parties[i]>=4.2)parties.splice(i,1);
  if(main.event?.visitor&&now-main.event.start>=7.5)endDemo();
  const e=main.event;
  if(!e?.visitor&&e?.rare&&now<e.start+reveal+4.2)enqueue(e.start+reveal);
  const local=own?.event;
  if(local?.rare&&!local.pack&&now<local.start+reveal+4.2)enqueue(local.start+reveal);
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
 // Use the exact approach view before, during and after a drop.
 // No modal crop, camera ownership, zoom reset or fixed viewing angle.
 function camera(){
  main.model.title.scale.setScalar(1);
   // Leave manual camera movement alone. At the standard pitch, frame
   // the marquee as the player walks up facing the stage.
   if(allowed()&&m.z>60){
    const dx=coords.x-m.x,dz=coords.z-m.z,dist=Math.hypot(dx,dz);
    const facing=-(dx*cam.matrixWorld.elements[8]+dz*cam.matrixWorld.elements[10])/Math.max(dist,.1);
    const factor=smooth((facing-.67)/.23)*smooth((13-dist)/6.5)*smooth(1-Math.abs(cam.matrixWorld.elements[9]-.157)/.17);
    if(factor>.0001){
     const {position:eye}=cam;
     const d=Math.hypot(eye.x-coords.x,eye.z-coords.z);
     const top=Math.atan2(baseY+5.86-eye.y,d);
     const half=Math.atan(Math.tan(cam.fov*Math.PI/360)/cam.zoom);
     const lift=Math.min(.455,Math.max(.215,.157+top-.92*half));
     // The title alone adapts to the available portrait width. Keep
     // the body, door and pedestal fixed in world space at all zooms.
     const fit=Math.min(1,Math.max(.43,.94*d*Math.tan(half)*cam.aspect/2.67));
     main.model.title.scale.setScalar(1-(1-fit)*factor);
     cam.rotateX(lift*factor);cam.updateMatrixWorld()
    }
   }
   return false
  }
 // Away from the pier, the Backpack's private vault is a live model
 // between the HUD rails. It uses the existing renderer and controller.
 const turn141=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),Math.PI);
 function portable141(anchor){
  const d=Math.max(.54,cam.near*4),h=d*Math.tan(cam.fov*Math.PI/360)/cam.zoom;
  const scale=Math.min(.055,h*.172,h*cam.aspect*.158);
  anchor.scale.setScalar(scale);
  anchor.quaternion.copy(cam.quaternion).multiply(turn141);
  anchor.position.set(0,h*.07-scale*2.04,-d).applyQuaternion(cam.quaternion).add(cam.position)
 }
 function frame(){
  const personal=own?.event,pack=personal?.pack,open=outdoors();
  root.visible=open||!!pack;
  if(!root.visible)return;
  main.anchor.visible=open&&(!personal||!!pack);
  if(main.anchor.visible)draw737(main);
  if(personal){
   if(pack)portable141(own.anchor);
   draw737(own)
  }
 }
 const draw737=guard737('draw',render);
 signal.addEventListener('abort',()=>{endDemo();over=true;showcase=null;main.event=null;if(own)own.event=null},{once:true});
 return {coords,near,demo:guard737('demo',demo),get viewing22(){return focused},setDemoMedia(v){showcase=v},focus(b=true){focused=!!b},
  setHost:guard737('host',setHost),play:guard737('reveal',play),clear:guard737('clear',clear),
  begin:guard737('begin',begin),camera:guard737('camera',camera),frame:guard737('frame',frame),dance,party,legendaryNear}
}
