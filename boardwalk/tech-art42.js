import * as T from './three.js';
import {createCycle682} from './cycle-art682.js';
import {createSovereignArt} from './sovereign-art29.js';

// +Z points downrange. Handled props put the palm at the origin.
// Bake hard surfaces by finish. Only the two rotors and bike mechanics move.
const ink=0x162339,metal=0x9eb4c9,white=0xe5f4ff,orange=0xff5330,sea=0x1498ac,
 ice=0x44fafe,sun=0xffcd51,pink=0xff55bc,blue=0x4073fa,lit=[ice,sun,pink];
const tau=Math.PI*2,carbon=0x10141a,copper=0xb7723e;
function batch42(){
 const bins=new Map(),P=new T.Vector3(),N=new T.Vector3(),normal=new T.Matrix3(),I=new T.Matrix4();
 function add(geom,matrix,c){
  const finish=lit.includes(c)?2:[metal,copper].includes(c)?1:0;
  if(!bins.has(finish))bins.set(finish,{p:[],n:[],shade:[],indices:[]});
  const {p,n,shade,indices}=bins.get(finish),start=p.length/3,color=new T.Color(c);
  normal.getNormalMatrix(matrix);
  const {position,normal:norm}=geom.attributes;
  for(let j=0;j<position.count;j++){
   P.fromBufferAttribute(position,j).applyMatrix4(matrix);N.fromBufferAttribute(norm,j).applyNormalMatrix(normal);
   p.push(P.x,P.y,P.z);n.push(N.x,N.y,N.z);shade.push(color.r,color.g,color.b)
  }
  for(const i of geom.index.array)indices.push(start+i)
 }
 function grid(c,nu,nv,fn,flip=false){
  const pts=[],triangles=[];
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
   pts.push(...fn(i/nu,j/nv,i,j));const a=j*(nu+1)+i,b=a+nu+1;
   if(i<nu&&j<nv)triangles.push(...(flip?[a,b,a+1,a+1,b,b+1]:[a,a+1,b,b,a+1,b+1]))
  }
  const geom=new T.BufferGeometry();geom.setAttribute('position',new T.BufferAttribute(new Float32Array(pts),3));
  geom.setIndex(triangles);geom.computeVertexNormals();add(geom,I,c);geom.dispose()
 }
 function finish(g,dispose){
  for(const [type,{p,n,shade,indices}] of bins){
   const geom=new T.BufferGeometry();geom.setIndex(indices);
   for(const [k,v] of [['position',p],['normal',n],['color',shade]])geom.setAttribute(k,new T.BufferAttribute(new Float32Array(v),3));
   const mat=type===2?new T.MeshBasicMaterial({vertexColors:true}):new T.MeshStandardMaterial({vertexColors:true,metalness:type?.52:.085,roughness:type?.29:.42,side:T.DoubleSide});
   const m=new T.Mesh(geom,mat);g.add(m);dispose.push(()=>{geom.dispose();mat.dispose()})
  }
 }
 return {add,grid,finish}
}
// Sample a fillet on every edge. Compress the interior grid into a flat
// center panel. Keep highlights round even on a thin glass screen.
function fillet(w,h,d){
 const r=Math.min(.031,Math.min(w,h,d)*.29,Math.max(w,h,d)*.106);
 const geo=new T.BoxGeometry(w,h,d,3,3,3),pos=geo.attributes.position,N=geo.attributes.normal;
 const axis=(p,len)=>Math.abs(p)>.34*len?Math.sign(p)*len*.5:Math.sign(p)*(len*.5-r);
 const clamp=(a,w)=>Math.sign(a)*Math.min(Math.abs(a),w*.5-r);
 for(let i=0;i<pos.count;i++){
  const x=axis(pos.getX(i),w),y=axis(pos.getY(i),h),z=axis(pos.getZ(i),d),a=clamp(x,w),b=clamp(y,h),c=clamp(z,d);
  const n=new T.Vector3(x-a,y-b,z-c).normalize();pos.setXYZ(i,a+r*n.x,b+r*n.y,c+r*n.z);N.setXYZ(i,n.x,n.y,n.z)
 }return geo
}
const cache=new Map();
// Bake the device glass once, including the bathymetry, indicators and camera UI.
function glass(g,key,w,h,dispose){
 const wide=w>h,c=document.createElement('canvas');c.width=wide?384:192;c.height=wide?256:384;
 const ctx=c.getContext('2d'),W=c.width,H=c.height;
 const sky=ctx.createLinearGradient(0,0,W,H);sky.addColorStop(0,'#192435');sky.addColorStop(1,'#00697f');
 ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
 ctx.strokeStyle='#90eae650';ctx.lineWidth=1.8;
 for(let i=0;i<15;i++){
  ctx.beginPath();
  for(let j=0;j<=60;j++){
   const f=j/60*tau,r=i*10+23+Math.sin(5*f)*6+Math.cos(3*f)*13;
   ctx.lineTo(W*.72+r*Math.sin(f),H*.58+r*.85*Math.cos(f))
  }
  ctx.stroke()
 }
 ctx.strokeStyle='#ffee9a';ctx.lineWidth=3;ctx.beginPath();
 if(wide){
  ctx.setLineDash([6,5]);ctx.moveTo(24,181);ctx.bezierCurveTo(152,225,177,42,300,71);ctx.stroke();ctx.setLineDash([]);
  ctx.strokeStyle='#aafefe';ctx.beginPath();ctx.arc(302,71,12,0,tau);ctx.stroke()
 }else{
  ctx.strokeStyle='#f7fdfa';ctx.strokeRect(62,131,68,68);ctx.beginPath();ctx.arc(W/2,H-45,24,0,tau);ctx.stroke()
 }
 ctx.fillStyle='#ecffff';ctx.font='bold 18px system-ui';ctx.fillText(wide?'COASTAL CHART':'CAMERA',13,26);
 ctx.fillRect(W-36,14,21,10);ctx.fillRect(W-13,17,3,4);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
 const geo=new T.PlaneGeometry(w-.012,h-.018),mat=new T.MeshBasicMaterial({map:tex});
 const plane=new T.Mesh(geo,mat);plane.rotation.y=Math.PI;plane.position.set(0,.05,-.0122);g.add(plane);
 dispose.push(()=>{tex.dispose();geo.dispose();mat.dispose()})
}
export function gadget42(key){
 const g=new T.Group(),batch=batch42(),parts=new Map(),m=new T.Object3D(),dispose=[];
 g.name=key;
 const extra=[];
 const solid=()=>{const data=cache.get(key);data.refs++;
  for(const mesh of data.meshes)g.add(mesh.clone(false));
  dispose.push(()=>{if(--data.refs===0){cache.delete(key);data.release.forEach(fn=>fn())}})
 };
 function close(){g.removeFromParent();for(const f of dispose.splice(0))f()}
 if(cache.has(key)){solid();g.dispose42=close;return g}
 function part(type,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  const k=type+'_'+c+(type==='box'?'_'+[w,h,d].join('_'):'');
  if(!parts.has(k))parts.set(k,{type,c,w,h,d,list:[]});
  m.position.set(x,y,z);m.rotation.set(rx,ry,rz);if(type==='box')m.scale.setScalar(1);else m.scale.set(w,h,d);m.updateMatrix();
  parts.get(k).list.push(m.matrix.clone())
 }
 const box=(...a)=>part('box',...a),rod=(...a)=>part('rod',...a),orb=(...a)=>part('orb',...a),q=Math.PI/2;
 const barrel=(c,y,z,r,l,x=0)=>rod(c,x,y,z,r,l,r,q);
 const sides=[-1,1];
 if(key==='tydal-sovereign'){
  const a=createSovereignArt(T,g);a.update(.5,{active:true,x:0,y:0,z:0,yaw:0,speed:0});dispose.push(a.dispose)
 }else if(key==='volt-bike'){
  const a=createCycle682(g);a.update({x:0,y:0,z:0,yaw:Math.PI});dispose.push(a.dispose);g.animate42=a.update;
  box(ink,0,.54,.12,.153,.156,.56,-.62);
  for(const s of sides){
   for(let j=0;j<6;j++)box(ink,s*.081,.489+j*.019,.039+j*.026,.009,.014,.008,-.62);
   box(ice,s*.078,.54,.12,.008,.035,.48,-.62);
   box(sea,s*.084,.59,-.485,.089,.16,.33);
   box(ice,s*.13,.616,-.49,.007,.025,.29);
   rod(ink,s*.024,.372,-.54,.15,.066,.15,0,0,q)
  }
  barrel(white,.9,.59,.043,.048);barrel(ice,.9,.62,.036,.016)
 }else if(key==='rc-car'){
  box(ink,0,.089,0,.255,.068,.445);
  const body=[[.226,.088,.111],[.207,.126,.143],[.117,.136,.155],[.084,.117,.164],[.037,.097,.204],[-.045,.097,.22],[-.138,.127,.161],[-.212,.125,.135]];
  batch.grid(orange,30,body.length-1,(u,v,i,j)=>{
   const [z,w,y]=body[j],a=u*tau;return [w*Math.sign(Math.cos(a))*Math.abs(Math.cos(a))**.61,.115+(y-.115)*Math.sin(a),z]
  },true);
  for(let j=-3;j<=3;j++)box(metal,j*.012,.101,.223,.005,.021,.006);
  for(const s of sides){box(ink,s*.103,.18,-.012,.014,.046,.135);box(orange,s*.108,.171,-.011,.011,.014,.148);box(ink,s*.136,.186,.046,.034,.012,.033)}

  box(ink,0,.18,-.026,.21,.078,.193);box(orange,0,.217,-.03,.222,.016,.16);
  box(blue,0,.18,.079,.19,.096,.014,.49);
  box(ink,0,.195,-.207,.284,.018,.068,.22);
  for(const s of sides){
   box(ice,s*.072,.141,.229,.062,.029,.009);box(sun,s*.045,.173,.159,.018,.004,.125);
   box(ink,s*.074,.169,-.205,.013,.063,.013);
   for(const z of [-.148,.148]){
    rod(ink,s*.132,.069,z,.069,.07,.069,0,0,q);
    rod(metal,s*.17,.069,z,.041,.009,.041,0,0,q);
    rod(orange,s*.176,.069,z,.02,.006,.02,0,0,q);
    rod(carbon,s*.175,.069,z,.036,.005,.036,0,0,q);
    for(let j=0;j<6;j++){
     const a=tau*j/6;
     box(metal,s*.179,.069+.025*Math.cos(a),z+.025*Math.sin(a),.005,.027,.006,a+.22);
     rod(metal,s*.181,.069+.011*Math.cos(a),z+.011*Math.sin(a),.002,.005,.002,0,0,q)
    }
    for(let j=0;j<16;j++){
     const r=j*tau/16;
     for(const d of sides)box(carbon,s*.133+d*.018,.069+.067*Math.cos(r),z+.067*Math.sin(r),.034,.01,.014,r,.25*d)
    }
   }
  }
  rod(ink,.071,.27,-.074,.004,.135,.004);orb(ice,.071,.338,-.074,.009,.009,.009)
 }else if(key==='pocket-phone'||key==='slate-tablet'){
  const tablet=key==='slate-tablet',w=tablet?.25:.091,h=tablet?.172:.18;
  box(metal,0,.05,0,w,h,.015);box(ink,0,.05,-.008,w-.004,h-.005,.005);
  extra.push((group,trash)=>glass(group,key,w,h,trash));
  for(const side of sides)box(ink,side*w*.5,.04,.002,.002,.014,.012);
  box(carbon,0,.05-h/2,.001,.016,.003,.008);
  box(ink,-w*.32,.112,.01,.024,.031,.006);barrel(blue,.118,.016,.008,.005,-w*.32);
  for(let i=0;i<5;i++)box(i===1?ice:metal,-w*.27+i*.011,.05+h/2+.0005,0,.006,.002,.003);

  box(metal,w*.5,.087,0,.003,.035,.004);
  barrel(ink,.104,.015,.006,.004,-w*.32);
  barrel(metal,.104,.018,.002,.002,-w*.32)
 }else if(key==='remote'){
  box(ink,0,.034,0,.181,.082,.076);
  for(const side of sides){
   box(metal,side*.06,.057,.043,.054,.018,.016);
   for(let i=0;i<3;i++)barrel(i===0?orange:ice,.035+i*.01,-.04,.003,.004,side*.026)
  }
  for(const s of sides){orb(ink,.078*s,.02,0,.034,.063,.044);rod(metal,.054*s,.083,0,.009,.034,.009);rod(orange,.054*s,.102,0,.019,.012,.019)}
  box(ice,0,.077,0,.041,.005,.043);rod(ink,.04,.135,.027,.004,.16,.004)
 }else if(key==='sea-scooter'){
  // White hydrofoil, half-shell battery, wet grips and two ducted drives.
  const shell=0xfaf7ee,shade=0xb7c7c8,tint=0x243744,rotors=[];
  function lathe(c,x,y,profile,segments=36){
   batch.grid(c,segments,profile.length-1,(u,v,i,j)=>{
    const [z,r,h=r]=profile[j];return [x+Math.cos(u*tau)*r,y+Math.sin(u*tau)*h,z]
   })
  }
  lathe(shell,0,.014,[[-.151,.006],[-.148,.052,.041],[-.139,.082,.064],[-.106,.093,.076],[.008,.094,.082],[.124,.087,.077],[.164,.068,.065],[.201,.027,.032],[.205,.001]]);
  lathe(shade,0,.014,[[.033,.093,.082],[.036,.093,.082]]);
  lathe(carbon,0,.014,[[.165,.068,.062],[.19,.052,.048],[.203,.035,.032],[.212,.012,.011],[.213,0]]);
  // Swept outer tips, rounded leading edge and a low undercut on the trailing edge.
  batch.grid(shell,36,28,(u,v)=>{
   const t=u*2-1,a=tau*v,r=Math.sqrt(Math.max(0,1-t**6));
   return [.404*t,.178-.042*t*t+(.025+.007*Math.cos(a))*r*Math.sin(a),.066-.117*t*t+.108*r*Math.cos(a)]
  });
  for(const side of sides){
   for(const lag of [-.045,.102])box(shell,side*.067,.121,lag,.053,.104,.07,0,0,-side*.55);
   const x=.348*side,y=-.021;
   // Rear exit, bronze lip, deep charcoal inner shroud. Inboard/outboard guards are fixed.
   lathe(shell,x,y,[[-.138,.096],[-.125,.104],[-.094,.109],[.036,.112],[.108,.106],[.118,.1]],48);
   lathe(carbon,x,y,[[.119,.097],[.105,.09],[-.117,.089],[-.145,.094]],48);
   lathe(copper,x,y,[[.092,.108],[.11,.108],[.12,.105],[.125,.099],[.123,.092],[.117,.09]],48);
   lathe(tint,x,y,[[-.115,.106],[-.136,.106],[-.145,.101],[-.145,.092],[-.14,.089]]);
   lathe(carbon,x,y,[[-.15,.004],[-.144,.023],[-.105,.028],[.079,.031],[.11,.023],[.116,.003]]);
   for(const end of [-.138,.104]){
    for(let j=0;j<3;j++)box(carbon,x,y,end,.187,.005,.008,0,0,Math.PI*j/3+.26);
    for(const r of [.053,.077])lathe(carbon,x,y,[[end-.003,r-.002],[end+.003,r-.002],[end+.003,r+.002],[end-.003,r+.002],[end-.003,r-.002]])
   }
   const rotor=new T.Group(),blades=batch42();rotor.name='Ducted impeller';rotor.position.set(x,y,-.009);g.add(rotor);rotors.push(rotor);
   for(let j=0;j<6;j++)blades.grid(copper,9,7,(t,v)=>{
    const r=.021+t*.064,theta=tau*j/6+side*(.47*t+(.15+.61*Math.sin(.38+2.72*t))*(v-.5));
    return [Math.cos(theta)*r,Math.sin(theta)*r,(v-.5)*(.047-.024*t)+.019*t*t]
   });
   blades.finish(rotor,dispose);
   box(shell,side*.203,0,0,.253,.048,.056);
   rod(tint,side*.203,0,0,.024,.167,.024,0,0,q);
   for(let j=-6;j<=6;j++)rod(carbon,side*(.202+j*.009),0,0,.0248,.003,.0248,0,0,q);
   box(orange,side*.196,.021,.013,.037,.014,.02);
   for(const k of [.1,.281])rod(shade,side*k,0,0,.032,.018,.032,0,0,q);
   for(let j=0;j<3;j++)box(tint,side*.094,.011,-.074+.013*j,.005,.037,.007,.22);
   barrel(metal,.099,.143,.008,.011,side*.049)
  }
  box(tint,0,.091,-.062,.074,.014,.054);
  for(let j=0;j<4;j++)box(ice,-.0225+j*.015,.099,-.061,.009,.003,.018);
  g.turnFan42=angle=>{rotors[0].rotation.z=angle;rotors[1].rotation.z=-angle};
 }else{
  rod(ink,0,.011,0,.025,.177,.025);for(let j=0;j<5;j++)rod(metal,0,-.069+.029*j,0,.026,.006,.026);
  // Knurled collars on a rubberized grip with a recessed power rocker.
  for(let i=0;i<12;i++){
   const a=i*tau/12;box(carbon,.025*Math.cos(a),.002,.025*Math.sin(a),.004,.112,.002,0,-a)
  }
  rod(carbon,0,-.081,0,.027,.012,.027);
  box(metal,.026,.046,0,.007,.025,.014);box(sun,.030,.048,0,.004,.015,.009);
  if(key==='pulse-saber'||key==='glow-wand'){
   const blade=key==='pulse-saber',l=blade?.92:.38;
   rod(metal,0,.093,0,.035,.066,.035);rod(sun,0,.113,0,.038,.009,.038);
   for(let j=0;j<4;j++)rod(carbon,0,.079+j*.007,0,.036,.002,.036);
   for(const s of sides){
    box(ink,s*.03,.113,0,.014,.082,.037,0,0,-s*.084);box(metal,s*.038,.12,0,.004,.047,.016);
    for(const y of [.095,.138])rod(copper,s*.04,y,0,.004,.004,.004,0,0,q)
   }
   rod(blade?ice:pink,0,.125+l/2,0,.022,l,.022);orb(blade?ice:pink,0,.125+l,0,.022,.024,.022);
   for(const s of sides)box(white,.021*s,.125+l/2,0,.005,l,.009);
   if(!blade)for(let i=0;i<4;i++)box(sun,0,.52,0,.024,.191,.027,0,0,i*Math.PI/4)
  }else if(key==='bubble-jet'){
   barrel(0x086e86,.086,.032,.061,.217);barrel(orange,.086,.125,.069,.05);barrel(metal,.086,.154,.055,.018);
   orb(ink,0,.086,-.069,.061,.061,.03);
   for(let j=0;j<7;j++)barrel(ink,.086,.048+j*.007,.063,.003);
   for(const s of sides){
    box(white,.059*s,.089,-.014,.009,.024,.092);
    box(ice,.064*s,.089,-.012,.004,.009,.06);
    for(const k of [-.043,.019])rod(metal,.065*s,.089,k,.004,.005,.004,0,0,q)
   }
   box(ink,0,.024,.046,.019,.059,.012,-.35);box(orange,0,.032,.033,.014,.032,.012,.15);
   rod(ink,0,.135,.012,.054,.023,.054);rod(metal,0,.154,.012,.055,.007,.055);
   orb(ice,0,.148,.012,.053,.059,.058);barrel(ink,.086,.166,.039,.017);
   for(let i=0;i<6;i++)barrel(ice,.086+.025*Math.cos(i*1.047),.176,.007,.004,.025*Math.sin(i*1.047))
  }else{
   barrel(metal,.072,.026,.027,.16);barrel(ink,.072,.101,.032,.046);barrel(pink,.072,.129,.014,.012);
   barrel(orange,.072,-.035,.029,.017);
   for(let i=0;i<5;i++)barrel(carbon,.072,.084+.007*i,.033,.003);
   barrel(copper,.072,.122,.024,.006);barrel(carbon,.072,.125,.018,.006);
   barrel(ink,.072,-.052,.022,.019);barrel(ice,.072,-.063,.008,.004);
   box(ink,0,.1,.031,.016,.009,.045);box(orange,0,.106,.026,.012,.004,.021);
   for(const side of sides)for(let j=0;j<3;j++)box(carbon,side*.027,.072,.032+.009*j,.003,.019,.004,-.26)
  }
 }
 for(const {type,c,list,w,h,d} of parts.values()){
  const geom=type==='box'?fillet(w,h,d):type==='rod'?new T.CylinderGeometry(1,1,1,Math.max(w,d)<.012?12:28):new T.SphereGeometry(1,24,16);
  for(const mat of list)batch.add(geom,mat,c);geom.dispose()
 }
 if(key==='sea-scooter'||key==='volt-bike'||key==='tydal-sovereign')batch.finish(g,dispose);
 else{
  const template=new T.Group(),release=[];batch.finish(template,release);for(const f of extra)f(template,release);cache.set(key,{refs:0,meshes:template.children,release});solid()
 }
 g.dispose42=close;return g
}
