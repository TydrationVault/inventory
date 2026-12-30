import * as T from './three.js?v=18a1fb25';
import {stores,products} from './store-layout6817.js';
import {display17} from './city-gear17.js';

const ink='metal:#14293d',gold='metal:#e0ad56',linen='paint:#fff4db',oak='wood:#c69062',mint='paint:#1fb9a7';
const rgb=s=>'paint:'+s;
function marquee(scene,signal,x,paw){
 const c=document.createElement('canvas');c.width=1536;c.height=320;
 const a=c.getContext('2d'),fill=paw?'#51ffdd':'#ff9989';
 a.fillStyle=paw?'#062c39':'#161e40';a.fillRect(0,0,1536,320);
 a.lineWidth=5;a.shadowColor=fill;a.shadowBlur=24;a.strokeStyle=fill;
 a.beginPath();a.roundRect(20,18,1496,284,33);a.stroke();
 a.save();a.translate(189,164);a.fillStyle=fill;
 function oval(x,y,w,h,r=0){a.beginPath();a.ellipse(x,y,w,h,r,0,Math.PI*2);a.fill()}
 if(paw){
  for(const s of [-1,1]){oval(s*30,-74,24,34,s*.13);oval(s*83,-34,21,32,s*.46)}
  a.beginPath();a.moveTo(0,73);a.bezierCurveTo(-139,120,-62,-25,0,-25);a.bezierCurveTo(62,-25,139,120,0,73);a.fill();
 }else{
  a.rotate(-.082);oval(0,61,144,19);a.rotate(.082);
  for(const [i,h] of [58,96,72,144,103,68,42].entries()){
   a.fillRect(-93+27*i,34-h,22,h);
   if(i===3)a.fillRect(-3,-136,5,42);
   a.save();a.shadowBlur=0;a.fillStyle='#352e51';for(let k=1;k<h/22;k++)a.fillRect(-87+27*i,33-20*k,9,8);a.restore()
  }
  a.fillStyle='#fadd88';oval(84,-83,26,26)
 }
 a.restore();
 a.fillStyle='#fff';a.font=paw?'1000 159px sans-serif':'italic 1000 155px sans-serif';a.textAlign='center';a.textBaseline='middle';a.shadowBlur=20;
 for(let i=0;i<2;i++)a.fillText(paw?'SALTY PAWS':'CITY N SURF',901,166,1092);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 const sign=new T.Mesh(new T.PlaneGeometry(9.38,1.95),new T.MeshBasicMaterial({map:tex}));
 sign.position.set(x,5.24,-28.127);scene.add(sign);
 signal.addEventListener('abort',()=>{sign.removeFromParent();sign.geometry.dispose();tex.dispose();sign.material.dispose()},{once:true})
}
export function petDisplay(b,p,x,z){
 const c=rgb(p.color),k=p.sku,side=x<0?1:-1;
 const {tube,ball,torus,box}=b;
 const rod=(u,y,v,U,Y,V,r,t,m)=>tube(x+u,y,z+v,x+U,Y,z+V,r,t,m,16);
 const bulb=(u,y,v,w,h,d,m)=>ball(x+u,y,z+v,w,h,d,m,16);
 if(k==='tennis'){
  for(let j=-1;j<=1;j++){const h=j===0?1.39:1.1;bulb(0,h,j*.226,.185,.185,.185,c);torus(x,h,z+j*.226,.182,.012,linen,0,j*.8+.8,.3)}
 }else if(k==='chew'){
  rod(0,1.18,-.33,0,1.18,.33,.092,.092,c);
  for(const s of [-1,1])for(const v of [-1,1])bulb(0,1.18+.092*s,v*.295,.108,.117,.133,c)
 }else if(k==='treat'){
  for(const i of [-1,0,1]){
   rod(0,.91,i*.301,0,1.28,i*.301,.129,.124,'paint:#ae642e');rod(0,1.26,i*.301,0,1.32,i*.301,.135,.135,gold);
   rod(0,.97,i*.301,0,1.18,i*.301,.134,.135,c)
  }
 }else if(k==='bed'){
  bulb(0,.971,0,.41,.1,.543,'fabric:'+p.color);bulb(0,1.045,0,.34,.075,.43,linen);
  for(let j=0;j<26;j++){const t=j*Math.PI/13;bulb(.32*Math.cos(t),1.096,.442*Math.sin(t),.122,.129,.117,'fabric:'+p.color)}
 }else if(p.slot==='groom'){
  if(k==='bath'){bulb(0,1.046,0,.318,.201,.551,c);for(let i=0;i<17;i++)bulb(.16*Math.cos(i*4),1.17+.13*Math.cos(i*2),.371*Math.sin(i),.104,.1,.104,linen)}
  else for(let i=-1;i<=1;i++){
   rod(0,.92,i*.31,0,1.23+(i+1)*.08,.31*i,.128,.107,c);
   rod(0,1.23+(i+1)*.08,.31*i,0,1.36+(i+1)*.08,.31*i,.053,.051,gold);
   box(x+side*.106,1.115,z+i*.31,.035,.157,.124,linen)
  }
 }else{
  const fancy=k!=='collar',h=k==='harness';
  bulb(0,1.172,0,.196,.28,.277,ink);
  for(const s of (h?[-1,1]:[0])){
   torus(x,1.312+s*.15,z,.258,.05,h?'glow:'+p.color:c,Math.PI/2);
   if(fancy)for(let i=0;i<12;i++)bulb(.27*Math.sin(i*Math.PI/6),1.312+s*.15,.27*Math.cos(i*Math.PI/6),.038,.038,.038,gold)
  }
  if(h)box(x+side*.235,1.331,z,.07,.35,.104,c);
  bulb(.286*side,1.2,0,.036,.113,.11,gold);bulb(.316*side,1.204,0,.025,.078,.079,c)
 }
}
export function storesArt(o){
 const {scene,signal,others,m}=o,kit=scene[Symbol.for('boardwalk.shoreKit')],doors=[],models=[];
 const glass=new T.MeshBasicMaterial({color:0x8adff9,transparent:true,opacity:.112,depthWrite:false,side:T.DoubleSide}),pane=new T.PlaneGeometry(1,1);
 const glaze=(parent,x,y,z,w,h)=>{const v=new T.Mesh(pane,glass);v.position.set(x,y,z);v.scale.set(w,h,1);parent.add(v)};
 for(const [id,{x:X,name}] of Object.entries(stores)){
  const paw=id==='paws',theme=paw?mint:'paint:#ee7252',trim=paw?'paint:#104554':ink,light=paw?'glow:#66ffde':'glow:#ff9866';
  const b=kit.build(name,X,0,0),{box,ball,tube}=b;
  const atlas=document.createElement('canvas');atlas.width=1024;atlas.height=1024;
  const ctx=atlas.getContext('2d'),v=[],uv=[],ix=[];
  function sign(text,x,y,z,w,h,bg,fg,angle=0){
   const n=ix.length/6,i=n*4,a=n%2*512,b=Math.floor(n/2)*80;
   ctx.fillStyle=bg;ctx.fillRect(a,b,512,80);
   ctx.fillStyle=fg;ctx.textAlign='center';ctx.textBaseline='middle';
   ctx.font='900 50px sans-serif';ctx.fillText(text,a+256,b+41,484);
   for(const [j,k] of [[0,0],[1,0],[1,1],[0,1]]){
    v.push(X+x+(j-.5)*w*Math.cos(angle),y+(k-.5)*h,z-(j-.5)*w*Math.sin(angle));
    uv.push((a+3+j*506)/1024,1-(b+3+(1-k)*74)/1024)
   }
   ix.push(i,i+1,i+2,i,i+2,i+3)
  }
  for(let j=0;j<32;j++){
   box(0,-.046,-28.75-j*.5,10.19,.118,.496,'cedar'+(j%3)+':'+(paw?'#edd8ae':'#cd9462'))
  }
  box(0,2.48,-44.47,10.18,5,.17,trim);box(0,4.94,-36.51,10.16,.28,16,linen);
  box(0,5.21,-28.51,10.15,2.13,.659,trim);
  box(0,6.36,-28.535,10.2,.184,.871,gold);
  box(0,6.56,-28.6,10.16,.218,.69,trim);
  box(0,4.037,-28.53,10.19,.39,.599,oak);
  box(0,3.74,-28.55,10.17,.24,.56,trim);
  box(0,3.55,-28.512,10.15,.171,.386,light);
  box(0,3.686,-28.06,10.17,.089,1.036,theme);
  for(let j=0;j<25;j++)box(-4.79+j*.4,3.62,-27.74,.365,.106,.35,j%2?theme:linen);
  for(const s of [-1,1]){
   box(5.049*s,2.47,-36.5,.097,4.94,16,paw?linen:'paint:#37556b');
   box(s*4.88,1.8,-28.533,.391,3.6,.398,trim);
   box(s*3.22,.187,-28.533,3.27,.37,.288,oak);
   box(s*3.22,.412,-28.533,3.29,.081,.321,theme);
   for(const j of [1.56,3.2])box(s*j,1.788,-28.51,.104,3.56,.19,trim);
   glaze(scene,X+s*3.235,1.92,-28.512,3.31,3.03);
   const b=kit.build(name+' glass swing door',X+s*1.5,0,-28.5);
   b.caster(false);
   for(const k of [.038,1.439])b.box(-s*k,1.725,0,.071,3.428,.092,trim);
   for(const k of [.081,1.12,3.386])b.box(-s*.74,k,0,1.476,.122,.098,theme);
   for(const t of [-1,1])b.tube(-s*1.301,.968,t*.096,-s*1.301,1.535,t*.096,.027,.027,gold);
   const pivot=b.finish();glaze(pivot,-s*.74,1.73,0,1.452,3.36);
   doors.push({pivot,s,X,dir:-1,angle:0});
   for(const j of [1.99,4.1]){
    box(s*j,4.675,-36.52,.124,.073,14.72,light);
    box(s*j,4.749,-36.52,.246,.082,14.85,ink)
   }
   for(let i=0;i<6;i++){
    const z=-30-i*2.48;
    tube(s*2.7,4.04,z,s*2.7,4.8,z,.017,.017,gold);
    tube(s*2.7,3.94,z,s*2.7,4.23,z,.243,.112,trim);
    ball(s*2.7,3.94,z,.157,.085,.157,'glow:#fff1b4')
   }
  }
  box(0,.023,-30.26,2.82,.021,1.31,trim);
  for(const s of [-1,1])box(s*1.26,.041,-30.26,.046,.018,1.23,light);
  // Cash desk, pin terminal, service bell and full-width feature wall.
  box(0,.497,-42.45,3.82,.972,1.03,trim);box(0,1.01,-42.45,3.92,.105,1.115,oak);
  for(let j=0;j<24;j++)box(-1.807+j*.157,.485,-41.91,.108,.834,.053,oak);
  box(0,.638,-41.836,2.26,.498,.078,trim);
  sign('CHECKOUT',0,.641,-41.791,2.12,.456,'#122638','#fff6cf');
  box(0,3.09,-44.356,5.9,1.3,.064,ink);sign(name.toUpperCase(),0,3.09,-44.31,5.84,1.23,'#10283f',paw?'#85f7db':'#ffca8b');
  box(-.96,1.232,-42.46,.15,.39,.15,ink);box(-.96,1.5,-42.45,.819,.49,.082,ink,-.15);
  box(-.96,1.5,-42.394,.739,.399,.027,light,-.15);
  ball(1.5,1.145,-42.235,.133,.112,.133,gold);
  // Broad aisle with a single spine of outfit risers. Small goods sit on continuous side benches.
  for(const p of products.filter(p=>p.shop===id)){
   const dx=p.x-X,s=Math.sign(dx),back=p.slot==='back',center=p.slot==='set',z=p.z;
   if(center){
    box(dx,.093,z,1.18,.166,1.18,trim);box(dx,.163,z,1.19,.037,1.19,light)
   }else{
    const w=paw?.96:back?.82:1.13,d=paw?1.33:back?1.06:1.31;
    box(s*4.884,1.584,z,.15,3.15,d,trim);
    box(dx,p.y/2,z,w,p.y,d,oak);
    box(dx,p.y-.03,z,w+.025,.061,d,light);
    for(const h of [2.37,2.84])box(s*4.71,h,z,.22,.071,d,theme);
    box(s*4.754,2.6,z,.081,.373,d,ink);
    sign(p.name,s*4.695,2.6,z,d-.04,.32,'#132c3e','#fff8dd',-s*Math.PI/2)
   }
   if(paw)petDisplay(b,p,dx,z);
   else{
    const fig=display17(p.sku,p.color);fig.position.set(p.x,p.y,z);fig.rotation.y=p.yaw;
    if(back)fig.scale.setScalar(1.54);
    scene.add(fig);models.push(fig);
    if(center){box(dx,.342,z+.438,1.14,.314,.114,trim);sign(p.name,dx,.34,z+.502,1.08,.28,'#092334','#ffffff')}
   }
  }
  for(const [s,z,label] of paw?[[1,-33,'GROOMING'],[1,-39.72,'LUXURY'],[-1,-33.15,'PLAY & TRAIN']]:[[1,-40.18,'BACKPACKS'],[-1,-33.9,'BASICS'],[1,-34.2,'STREETWEAR']]){
   box(s*4.875,3.55,z,.185,.661,4.37,trim);
   sign(label,s*4.76,3.55,z,4.23,.591,'#0a2335',paw?'#6bffcc':'#ffd280',-s*Math.PI/2)
  }
  if(!paw){
   for(let j=0;j<11;j++){
    const z=-38.8-j*.311;
    tube(-4.57,2.281,z,-4.57,2.543,z,.019,.02,gold);
    box(-4.54,1.82,z,.117,.96,.16,'fabric:'+['#ee7733','#0eada6','#e6ae29','#374588'][j%4]);
    box(-4.54,2.137,z,.77,.356,.151,'fabric:'+['#ee7733','#0eada6','#e6ae29','#374588'][j%4])
   }
   tube(-4.57,2.55,-38.48,-4.57,2.55,-42.21,.04,.04,gold);
   for(const z of [-38.48,-42.21])tube(-4.57,.01,z,-4.57,2.55,z,.042,.042,ink)
  }
  const map=new T.CanvasTexture(atlas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const labels=new T.BufferGeometry();labels.setAttribute('position',new T.BufferAttribute(new Float32Array(v),3));
  labels.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2));labels.setIndex(ix);
  const type=new T.Mesh(labels,new T.MeshBasicMaterial({map}));scene.add(type);
  signal.addEventListener('abort',()=>{labels.dispose();map.dispose();type.material.dispose()},{once:true});
  b.finish();marquee(scene,signal,X,paw)
 }
 signal.addEventListener('abort',()=>{
  pane.dispose();glass.dispose();
  const freed=new Set();
  for(const f of models)f.traverse(v=>{for(const res of [v.geometry,v.material])if(res&&!freed.has(res)){freed.add(res);res.dispose?.()}})
 },{once:true});
 return (dt)=>{
  for(const d of doors){
   let nearest=10,dir=d.dir;
   function measure(p){
    if(!p||Math.abs(p.x-d.X)>1.96)return;
    const q=p.z+28.5;
    if(Math.abs(q)<nearest){nearest=Math.abs(q);if(nearest>.1)dir=q>0?-1:1}
   }
   measure(m);for(const a of others.values())measure(a.position);
   if(d.angle<.08)d.dir=dir;
   const target=nearest<1.61?1.53:0;
   d.angle+=(target-d.angle)*(1-Math.exp(-dt*(target?16:5.8)));
   d.pivot.rotation.y=d.s*d.dir*d.angle
  }
  const near=Math.hypot(m.x+22.5,m.z+36.5)<39;
  for(const fig of models)fig.visible=near
 }
}
