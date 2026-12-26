// Quiet, local scenery. Guests don't have accounts or compete for room slots.
import * as T from './three.js?v=18a1fb25';
import {batch,signInk} from './tackle.js?v=f4b22521';
import {surface} from './land.js?v=f4b22521';

const tau=2*Math.PI;
const people=[
 ['lounger',21.2,18,0,{body:'fem',height:1.01,skin:'#b07650',hair:'bob',hairColor:'#381e17',top:'tank',topColor:'#10b5ba',bottomColor:'#fff9e1',glasses:'shades'}],
 ['lounger',22.8,18,0,{body:'fem',height:.99,skin:'#ebad80',hair:'ponytail',hairColor:'#e0aa5a',topColor:'#fff4cd',bottomColor:'#34668e',glasses:'shades'}],
 ['builder',-10,25.98,0,{body:'masc',height:.94,skin:'#cf8f64',hair:'short',hat:'cap',hatColor:'#009396',topColor:'#ffd95e',bottomColor:'#1b597a'}],
 ['talk',-17.8,-14.6,1.16,{body:'masc',top:'hoodie',hair:'short',topColor:'#205977',bottomColor:'#f1d6ab',skin:'#94583c'}],
 ['talk',-16.46,-14.48,-1.15,{body:'fem',hair:'wavy',hairColor:'#713a21',topColor:'#f1674c',bottom:'jeans',bottomColor:'#294464',skin:'#e1ab80'}],
 ['talk',10.7,20.8,1.88,{body:'fem',hair:'ponytail',hairColor:'#492a27',topColor:'#fe8b51',bottomColor:'#fdf2c8',skin:'#c28971'}],
 ['talk',12,20.52,-1.29,{body:'masc',hair:'short',skin:'#d59064',top:'tank',topColor:'#187e9c',bottomColor:'#172e52',glasses:'shades'}]
];
function beachGuests(scene,signal,person,dispose,contact){
 const guests=[];
 people.forEach(async ([role,x,z,yaw,look],i)=>{
  try{
   const a=await person({top:'tee',bottom:'shorts',shoes:'sandals',...look},signal);
   if(signal.aborted){dispose(a.group);return}
   const root=new T.Group(),pose={age:0,role};
   a.group.userData.beachPose=pose;
   root.name='Beach • '+role;
   root.position.set(x,0,z);root.rotation.y=yaw;
   if(role==='lounger'){
    const bed=new T.Group();bed.rotation.x=-Math.PI/2;
    bed.position.set(0,.493,.84);bed.add(a.group);root.add(bed);
    const shadow=contact(.7,2.18,.48);shadow.position.y=.359;root.add(shadow);
   }else{
    root.add(a.group,contact(.89,.68,.43))
   }
   root.visible=false;scene.add(root);
   guests.push({root,a,pose,x,z,phase:i%2?Math.PI/.78:0,elapsed:1,sample:new T.Vector3()})
  }catch(e){if(!signal.aborted)console.warn('Beach guest unavailable',e.message)}
 });
 const kit=batch(),rust=0xb53a31;
 kit.tube(-9.37,0,26.18,-9.37,.255,26.18,.105,.15,0xe1492f,16);
 kit.tube(-9.37,.24,26.18,-9.37,.27,26.18,.162,.162,0xffbd4a,16);
 kit.tube(-9.37,.27,26.18,-9.37,.272,26.18,.14,.14,0xd29250,16);
 for(let j=0;j<8;j++){
  const pt=i=>[-9.37+.16*Math.cos(i*Math.PI/8),.225+.178*Math.sin(i*Math.PI/8),26.18];
  kit.tube(...pt(j),...pt(j+1),.009,.009,rust,5)
 }
 kit.mesh(scene);
 return (t,dt,cam)=>{
  for(const g of guests){
   g.elapsed+=dt;
   const d=Math.hypot(g.x-cam.position.x,g.z-cam.position.z);
   const v=g.sample.set(g.x,.81,g.z).applyMatrix4(cam.matrixWorldInverse);
   g.root.visible=d<36&&v.z<.8&&Math.abs(v.x)<2.6-v.z/cam.projectionMatrix.elements[0]&&Math.abs(v.y)<3-v.z/cam.projectionMatrix.elements[5];
   if(!g.root.visible||g.elapsed<(d>23?.16:d>11?.072:.027))continue;
   g.pose.age=t+g.phase+(g.z<0?3:0);
   g.a.update(Math.min(g.elapsed,.19),0,0);g.elapsed=0
  }
 }
}

function gull(scene){
 const g=new T.Group(),white=0xfffdf5,grey=0xb5c2c8,b=batch();
 g.name='Herring gull';
 b.tube(0,0,-.21,0,0,.112,.041,.082,white);
 b.tube(0,0,.112,0,.061,.20,.082,.059,white);
 b.tube(0,.061,.20,0,.062,.253,.059,.039,white);
 b.tube(0,.061,.248,0,.047,.357,.022,.003,0xffbc35,6);
 b.panel([-.032,0,-.12],[.032,0,-.12],[.129,.016,-.306],[-.129,.016,-.306],white);
 const wings=[];
 for(const s of [-1,1]){
  b.tube(.052*s,.08,.205,.06*s,.08,.205,.009,.009,0x1e2936,5);
  const w=batch(),p=batch(),ink=0x273646;
  w.panel([0,.032,.11],[.337*s,.024,.108],[.38*s,0,-.064],[0,0,-.133],grey);
  w.panel([0,0,-.133],[.38*s,0,-.064],[.34*s,0,-.104],[0,0,-.158],white);
  w.tri([0,.032,.11],[.337*s,.024,.108],[0,0,.073],white);
  const inner=w.mesh(g);
  p.panel([-.003*s,.024,.108],[.21*s,-.026,-.014],[.19*s,-.041,-.118],[.042*s,0,-.064],grey);
  p.tri([.21*s,-.026,-.014],[.342*s,-.084,-.16],[.19*s,-.041,-.118],ink);
  p.tri([.032*s,0,-.06],[.19*s,-.041,-.118],[.237*s,-.062,-.151],white);
  const tip=p.mesh(inner);tip.position.x=.337*s;wings.push({inner,tip,s})
 }
 b.mesh(g);scene.add(g);return {g,wings}
}
function flock(scene){
 const birds=Array.from({length:6},()=>gull(scene));
 return (t,cam)=>birds.forEach(({g,wings},i)=>{
  const k=i%3,pod=i<3,a=t*(pod?.125:-.097)+i*.19+(pod?.18:2);
  const dx=34*Math.cos(a),dz=-14*Math.sin(a);
  g.position.set((pod?-9:16)+34*Math.sin(a),8.3+1.54*k+1.1*Math.sin(a*2+i)+(pod?0:2.1),(pod?23:42)+14*Math.cos(a)-1.9*k);
  g.visible=cam.position.y>-.04&&cam.position.distanceToSquared(g.position)<76*76;if(!g.visible)return;
  g.rotation.set(-.054*Math.cos(2*a+i),Math.atan2(dx,dz)+(pod?0:Math.PI),(pod?-1:1)*(.07+.32*Math.abs(Math.sin(a))),'YXZ');
  const beat=t*8.9+i*3.24,glide=Math.max(0,Math.sin(t*1.05+i*2));
  for(const {inner,tip,s} of wings){
   inner.rotation.z=s*(.25+.05*Math.cos(2*a)+.56*glide*Math.sin(beat));
   tip.rotation.z=s*(-.19+.43*glide*Math.sin(beat-.85))
  }
 })
}
// Signs share existing lamp and gateway posts, leaving all walking lanes open.
function directory(scene,x,y,z,side,name,rows){
 const c=document.createElement('canvas');c.width=768;c.height=436;
 const ctx=c.getContext('2d');
 if(!ctx.roundRect)ctx.roundRect=(x,y,w,h)=>ctx.rect(x,y,w,h);
 const outline=(l,r,color)=>{ctx.beginPath();ctx.roundRect(l,l,c.width-2*l,c.height-2*l,r);ctx.fillStyle=color;ctx.fill()};
 outline(0,36,'#0e2738');outline(7,31,'#ffcd78');outline(15,24,'#103650');
 ctx.fillStyle='#0d716d';ctx.beginPath();ctx.roundRect(22,22,724,92,[17,17,3,3]);ctx.fill();
 ctx.textAlign='center';ctx.fillStyle='#ffe3a1';ctx.font='bold 58px Georgia, serif';ctx.fillText(name,384,87);
 for(const [i,[text,dir]] of rows.entries()){
  const v=167+i*99;
  if(i){ctx.fillStyle='#417183';ctx.fillRect(42,v-49,684,3)}
  ctx.fillStyle='#fff7dd';ctx.font='bold 60px Arial, sans-serif';ctx.fillText(text,384,v+21,534);
  ctx.save();ctx.translate(dir<0?79:689,v);ctx.rotate(dir*Math.PI/2);
  ctx.strokeStyle='#ffce65';ctx.lineJoin='round';ctx.lineCap='round';ctx.lineWidth=13;
  ctx.beginPath();ctx.moveTo(0,28);ctx.lineTo(0,-27);ctx.moveTo(-27,-1);ctx.lineTo(0,-28);ctx.lineTo(27,-1);ctx.stroke();ctx.restore()
 }
 const plate=new T.Mesh(new T.PlaneGeometry(2.22,1.26),signInk(c,{alphaTest:.44}));
 plate.name=name+' • directions';plate.position.set(x,y,z);plate.rotation.y=side===1?0:Math.PI;scene.add(plate)
}
function wayfinding(scene){
 const frame=batch();
 for(const x of [-.89,.89]){
  frame.tube(x,6.51,2.77,x,8.47,2.77,.022,.022,0x29404c);
  frame.tube(x,6.73,2.77,x,6.86,2.77,.046,.046,0xe9b258)
 }
 frame.box(0,6.14,2.77,2.17,1.20,.116,0x12334a);frame.mesh(scene);
 directory(scene,0,6.14,2.705,-1,'PIER & BEACH',[['Games & Vault',0],['Tiki Bar · Kai',-1],['Sand · Mack',1]]);
 directory(scene,0,6.14,2.835,1,'SHORE STREET',[['Beach House',0],['Cottage',-1],['Free Studio',1]]);
 for(const x of [-22,7,24]){
  directory(scene,x,2.58,-16.94,1,'SHORE STREET',[['Beach House',x>0?-1:1],['Cottage',-1],['Free Studio',1]]);
  directory(scene,x,2.58,-17.46,-1,'BOARDWALK',[['Pier & Games',x>0?1:-1],['Tiki Bar · Kai',-1],['Sand · Mack',1]])
 }
 const trail=[];
 for(let i=0;i<3;i++){
  const b=batch();
  for(const [size,y,col] of [[1,0,0x104154],[.81,.009,0xffdb79]]){
   for(const s of [-1,1]){
    const P=(x,z)=>[s*x*size,y,z*size];
    b.panel(P(0,.24),P(.34,-.05),P(.34,-.23),P(0,.033),col)
   }
  }
  const m=b.mesh(scene,true),pair=new T.Mesh(m.geometry,m.material);scene.add(pair);
  m.name=pair.name='Guide • next turn';pair.visible=m.visible=false;trail.push([m,pair])
 }
 return (t,me,aim,cam)=>{
  const dx=aim?.x-me.x,dz=aim?.z-me.z,d=Math.hypot(dx,dz);
  for(let i=0;i<trail.length;i++){
   const [o,pair]=trail[i];o.visible=pair.visible=false;
   const travel=1.27+.96*i;
   if(!Number.isFinite(d)||d<travel+.14)continue;
   const right=cam.matrixWorld.elements;
   const straight=Math.abs((dx*right[0]+dz*right[2])/d)<.22;
   const offset=straight?.54:0;
   for(const side of (straight?[1,-1]:[1])){
    const mesh=side>0?o:pair;
    const x=me.x+(dx*travel+side*dz*offset)/d,z=me.z+(dz*travel-side*dx*offset)/d;
    const deck=surface(x,z);
    if(!deck||Math.abs(me.y-deck[0])>2.25)continue;
    const h=deck[0],steps=h>0&&h<2&&z<3.4;
    const rise=(surface(x,z+.22)?.[0]??h)-(surface(x,z-.22)?.[0]??h);
    mesh.visible=true;mesh.position.set(x,h+(steps?.16:.062)+.014*Math.sin(t*4-1.4*i),z);
    mesh.rotation.set(-Math.atan2(rise,.44),Math.atan2(dx,dz),0,'XYZ');
    mesh.scale.setScalar((straight?.82:1)*(1+.085*Math.cos(t*4-1.4*i))*(1-.095*i))
   }
  }
 }
}

export function seaside(scene,signal,person,dispose,contact){
 const guests=beachGuests(scene,signal,person,dispose,contact),birds=flock(scene),trail=wayfinding(scene);
 return (t,dt,cam,me,aim)=>{guests(t,dt,cam);birds(t,cam);trail(t,me,aim,cam)}
}
