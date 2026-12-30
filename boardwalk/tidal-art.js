import {raceFrame} from './rush-marquee26.js';
import {signTexture,printLayer} from './sign-resolution.js';
import * as T from './three.js?v=18a1fb25';
import {InstancedMesh} from './coast-instances.js';
import {WATER,PADS,STAGES,FINISH_TILE,SWEEPS,PUNCHES,SWINGS,SWING_LENGTH,padPose,punchZ,sweepAngle,swingAngle,ripEdge,gust} from './tidal-sim.js';
const {sin,cos,PI,hypot}=Math,half=PI/2;
const red=0xf41636,berry=0x9a0f38,blue=0x165bf0,deep=0x163591,ink=0x082342,teal=0x12cbe1,
 white=0xfafff6,gold=0xffbe19,silver=0x9ab9cf,steel=0x45617f,lime=0xa6f728;
function makeGeometry(vertices,index,uv){
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.BufferAttribute(new Float32Array(vertices),3));geo.setIndex(index);
 if(uv)geo.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2));
 geo.computeVertexNormals();return geo
}
// Unit, rounded pad, generated once and instanced by every moving bridge.
function pillow(){
 const vertices=[],index=[],stops=[-.5,-.45,.45,.5];
 for(let d=0;d<3;d++)for(const sign of [-1,1]){
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
   const p=[],k=vertices.length/3,x=stops[i],y=stops[j],dx=Math.sign(x)*.45,dy=Math.sign(y)*.45;
   const f=.05/hypot(.05,x-dx,y-dy);
   p[d]=sign*(.45+.05*f);p[(d+1)%3]=dx+(x-dx)*f;p[(d+2)%3]=dy+(y-dy)*f;vertices.push(...p);
   if(i*j===0)continue;
   if(sign>0)index.push(k-5,k-1,k,k-5,k,k-4);
   else index.push(k-5,k,k-1,k-5,k-4,k)
  }
 }
 return makeGeometry(vertices,index)
}
// Thin rails, floor markings and small trim use simple flat-faced shapes.
// Keep the high-detail bevels only on the large foam obstacles.
function block(){
 const v=[],ix=[];
 for(let d=0;d<3;d++)for(const s of [-1,1]){
  const n=v.length/3;
  for(const x of [-.5,.5])for(const y of [-.5,.5]){
   const p=[];p[d]=s*.5;p[(d+1)%3]=s*x;p[(d+2)%3]=y;v.push(...p)
  }
  ix.push(n,n+2,n+3,n,n+3,n+1)
 }
 return makeGeometry(v,ix)
}
function barrel(n,bevel){
 const v=[],ix=[];
 const rings=bevel?[[.46,-.5],[.5,-.45],[.5,.45],[.46,.5]]:[[.5,-.5],[.5,.5]];
 for(const [r,y] of rings)for(let j=0;j<n;j++){
  const a=2*PI*j/n,k=v.length/3,q=j===0?k+n-1:k-1;
  v.push(r*cos(a),y,-r*sin(a));
  if(k>=n)ix.push(q-n,k-n,k,q-n,k,q)
 }
 for(const sign of [-1,1]){
  const i=v.length/3;
  for(let j=0;j<n;j++){
   const a=2*PI*j/n*sign,r=rings[0][0];
   v.push(r*cos(a),sign*.5,-r*sin(a));
   if(j>1)ix.push(i,i+j-1,i+j)
  }
 }
 return makeGeometry(v,ix)
}
// Layered chamfered LED panel. Front artwork is an atlas tile, backed with
// octagonal extrusions and independent rails that remain readable edge-on.
const gateZ=30.2, gateY=5.2,gateX=98.12;
function logo(g){
 const path=(inset=0)=>{
  const x=inset,y=inset,r=1024-inset,b=288-inset;
  g.beginPath();
  g.moveTo(x+64,y);g.lineTo(r-64,y);g.lineTo(r,y+64);g.lineTo(r,b-64);
  g.lineTo(r-64,b);g.lineTo(x+64,b);g.lineTo(x,b-64);g.lineTo(x,y+64);g.closePath()
 };
 const neon=(color,blur)=>{g.shadowColor=color;g.shadowBlur=blur};
 const line=(color,width,points)=>{
  g.beginPath();for(const [x,y] of points)g.lineTo(x,y);
  g.lineWidth=width;g.strokeStyle=color;g.stroke()
 };
 g.save();path();g.clip();
 const f=g.createLinearGradient(0,0,0,288);
 f.addColorStop(0,'#2063c6');f.addColorStop(.45,'#021833');f.addColorStop(1,'#051f4c');
 g.fillStyle=f;g.fillRect(0,0,1024,288);
 for(let x=-100;x<1300;x+=18)line('#4fcaff13',3,[[x,0],[x-145,288]]);
 for(const side of [0,1]){
  g.save();if(side){g.translate(1024,288);g.rotate(PI)}
  const main=side?'#ff1e42':'#079cff',core=side?'#ff8b9a':'#7aeaff';
  neon(main,17);
  for(const w of [9,4])line(w===4?'#f5ffff':main,w,[[20,134],[20,76],[76,20],[367,20],[390,36],[653,36],[674,20],[947,20],[1004,76],[1004,137]]);
  line(core,3,[[104,47],[272,47],[285,54],[369,54]]);
  for(let j=0;j<3;j++){
   const k=441+52*j;
   line(core,5,[[k,20],[k+41,20]]);
  }
  for(let j=0;j<2;j++){
   const k=42+18*j;
   line(main,10,[[k+3,105],[k+22,144],[k-8,183]]);
   line(core,4,[[k+3,105],[k+22,144],[k-8,183]])
  }
  g.restore()
 }
 // Purpose-drawn racing capitals keep the lettering identical on every OS.
 const letters={
  T:[[0,0,88,0,88,23,56,23,56,100,31,100,31,23,0,23]],
  Y:[[0,0,29,0,45,35,61,0,90,0,57,58,57,100,32,100,32,58]],
  D:[[0,0,63,0,82,20,82,80,63,100,0,100],[25,22,53,22,57,28,57,72,53,78,25,78]],
  A:[[-3,100,26,0,61,0,89,100,62,100,58,81,27,81,22,100],[32,60,43,23,53,60]],
  L:[[0,0,26,0,26,77,75,77,75,100,0,100]],
  R:[[0,0,68,0,82,14,82,51,65,65,86,100,56,100,40,70,25,70,25,100,0,100],[25,22,53,22,57,26,57,44,53,48,25,48]],
  U:[[0,0,25,0,25,71,31,78,53,78,59,71,59,0,84,0,84,81,65,100,19,100,0,81]],
  S:[[84,0,80,22,28,22,24,26,24,37,69,43,81,54,81,84,65,100,0,100,4,78,52,78,56,74,56,63,13,57,0,46,0,16,16,0]],
  H:[[0,0,25,0,25,39,58,39,58,0,83,0,83,100,58,100,58,62,25,62,25,100,0,100]]
 };
 g.save();g.transform(.94,0,-.22,1.30,121,76);g.lineJoin='round';
 let x=0;
 for(const ch of 'TYDAL RUSH'){
  if(ch===' '){x+=29;continue}
  const hot=x>430;
  for(const depth of [9,4,0]){
   g.beginPath();
   for(const pts of letters[ch]){
    for(let i=0;i<pts.length;i+=2)g[i?'lineTo':'moveTo'](x+pts[i],pts[i+1]+depth);
    g.closePath()
   }
   neon(hot?'#ff164b':'#168bff',depth===4?21:0);
   g.lineWidth=depth===9?9:depth===4?6:2;
   g.strokeStyle=depth===9?'#020e31':depth===4?hot?'#e50a32':'#177cff':'#ffffff';g.stroke();
   const t=g.createLinearGradient(0,5,0,100);
   t.addColorStop(0,'#ffffff');t.addColorStop(.52,'#f8ffff');t.addColorStop(1,hot?'#ffb9ca':'#9edfff');
   g.fillStyle=depth?g.strokeStyle:t;g.fill('evenodd')
  }
  x+=ch==='L'?83:93
 }
 g.restore();g.restore()
}
// All lettering shares one atlas and one draw call, independent of camera.
function scoreboard(root){
 const width=1024,H=1024,c=document.createElement('canvas');
 c.width=width;c.height=H;
 const g=c.getContext('2d'),v=[],ix=[],uv=[];
 function panel(x,y,z,yaw,w,h,left,top,W,H0){
  const corner=(u,t)=>{
   const dx=(u-.5)*w;
   v.push(x+dx*cos(yaw),y+(t-.5)*h,z-dx*sin(yaw));
   uv.push((left+2+(W-4)*u)/width,1-(top+2+(H0-4)*(1-t))/H)
  };
  const i=v.length/3;
  corner(0,0);corner(1,0);corner(1,1);corner(0,1);
  ix.push(i,i+1,i+2,i,i+2,i+3)
 }
 function paint(x,y,w,h){
  g.fillStyle='#031530';g.fillRect(x,y,w,h);
  g.fillStyle='#1ba9dd';g.fillRect(x+5,y+5,w-10,h-10);
  const f=g.createLinearGradient(0,y,0,y+h);
  f.addColorStop(0,'#0a4295');f.addColorStop(.98,'#041838');g.fillStyle=f;
  g.fillRect(x+10,y+10,w-20,h-20);
 }
 logo(g);
 g.textAlign='center';g.textBaseline='middle';
 panel(gateX-.306,gateY,gateZ,-half,8.4,2.36,0,0,1024,288);
 const by=kind=>PADS.filter(p=>p.kind===kind);
 const tag=(p,dx,dz,yaw,lift=1.85)=>[p.x+dx,p.y+lift,p.z+dz,yaw];
 const panels=[
  tag(by('piston')[1],-3.47,0,half),tag(by('ball')[1],2,-4.71,0),
  tag(by('turn')[0],2.46,-4.1,0),tag(by('spring')[0],0,-4.1,0),
  tag(by('sweep')[0],5.83,0,-half),tag(by('wall')[0],0,2.54,PI,3.128),
  tag(by('beam')[0],0,3.632,PI,4.66),tag(by('roller')[1],0,-3.2,0,2.15),
  tag(by('slide')[0],-3.65,0,half),tag(by('shuttle')[1],0,5.01,PI),
  tag(by('blade')[0],1.73,5.01,PI),tag(by('sweep')[1],0,5.12,PI)
 ];
 for(const [i,p] of panels.entries()){
  const x=(i%2)*512,y=288+Math.floor(i/2)*98;
  paint(x,y,512,98);
  g.fillStyle='#ffce33';g.fillRect(x+10,y+10,78,78);
  g.fillStyle='#031330';g.font='900 50px Arial, sans-serif';g.fillText(String(i+1).padStart(2,'0'),x+49,y+52);
  g.fillStyle='#ffffff';g.font='bold 49px Arial, sans-serif';g.fillText(STAGES[i].name.toUpperCase(),x+296,y+52,374);
  panel(...p,3.37,.65,x,y,512,98)
 }
 paint(0,876,1024,148);g.font='1000 italic 126px Arial, sans-serif';g.fillStyle='#ffda4d';
 g.fillText('F I N I S H',512,956,938);
 const last=PADS.at(-1);
 panel(last.x+last.w/2-.43,last.y+2.91,last.z,-half,4.18,.85,0,876,1024,148);
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;signTexture(map);
 const mesh=new T.Mesh(makeGeometry(v,ix,uv),printLayer(new T.MeshBasicMaterial({map,alphaTest:.36,toneMapped:false})));
 mesh.name='TYDAL RUSH • broadcast graphics';root.add(mesh);
 return panels
}
function lagoon(root){
 // A baked soft occlusion map keeps the floating platforms grounded
 // without requiring dynamic shadow maps on handheld devices.
 const map=document.createElement('canvas');map.width=640;map.height=416;
 const g=map.getContext('2d');
 g.fillStyle='white';g.fillRect(0,0,640,416);
 for(const p of PADS){
  const x=(p.x-98)*8,z=(p.z-4)*8;
  const w=p.w*8,d=p.d*8;
  g.save();g.translate(x,z);
  if(p.kind==='shuttle'||p.kind==='blade')g.scale(.78,.84);
  g.fillStyle='#5c5c5c';g.shadowColor='#323232';g.shadowBlur=9;
  if(p.round||p.kind==='blade'){g.beginPath();g.arc(0,0,w/2,0,PI*2);g.fill()}
  else g.fillRect(-w/2,-d/2,w,d);
  g.restore()
 }
 const occlusion=new T.CanvasTexture(map);
 const clock={value:0};
 const mat=new T.ShaderMaterial({uniforms:{clock,shade:{value:occlusion}},forceSinglePass:true,transparent:true,depthWrite:false,side:T.DoubleSide,
 vertexShader:`
 varying vec3 at;
 uniform float clock;
 void main(){
  at=(modelMatrix*vec4(position,1.)).xyz;
  at.y+=.026*sin(at.x*2.7+clock*2.45)*cos(at.z*1.9-clock*1.21);
  gl_Position=projectionMatrix*viewMatrix*vec4(at,1.);
 }`,
 fragmentShader:`
 uniform float clock;
 uniform sampler2D shade;
 varying vec3 at;
 void main(){
  vec2 p=at.xz;
  float throat=max(p.x-103.05,abs(p.y-30.2)-1.894);
  if(throat<0.)discard;
  float t=clock;
  vec2 d=sin(p*3.4+vec2(-1.7,1.1)*t+cos(p.yx*4.4+vec2(t,t*.68)));
  vec2 q=p*1.74+.24*d;
  vec2 caust=sin(q+t*.36+sin(q.yx*2.66-t*.86))+.62*cos(q.yx*2.-t*.45);
  vec3 n=normalize(vec3(.081*d.x,1.,.11*d.y));
  vec3 v=normalize(cameraPosition-at);
  float rim=pow(1.-abs(dot(n,v)),3.);
  float glint=pow(max(dot(reflect(-v,n),normalize(vec3(-.2,.92,.5))),0.),88.);
  float streak=pow(clamp(1.-abs(caust.x*caust.y),0.,1.),13.);
  float edge=min(throat,min(min(177.77-p.x,p.x-98.23),min(55.77-p.y,p.y-4.23)));
  float foam=1.-smoothstep(.04,.35,edge+.08*d.x+.065*d.y);
  vec3 color=mix(vec3(.008,.35,.57),vec3(.025,.69,.77),.53+.32*caust.y);
  color+=vec3(.14,.26,.25)*streak+vec3(.21,.24,.23)*rim+vec3(.46,.57,.61)*foam+glint*.48;
  float light=texture2D(shade,(vec2(p.x-98.,56.-p.y)+.042*d)/vec2(80.,52.)).r;
  color*=.23+.77*light;
  if(v.y<0.)color*=vec3(.56,.78,.91);
  gl_FragColor=vec4(color,.53+.23*rim+.14*foam);
  #include <colorspace_fragment>
 }`});
 const sheet=new T.Mesh(new T.PlaneGeometry(79.62,51.62,80,52),mat);
 sheet.rotation.x=-half;sheet.position.set(138,WATER,30);sheet.renderOrder=1;
 sheet.name='TYDAL RUSH • clear wave tank';root.add(sheet);
 return t=>{clock.value=t%2048}
}

export function tidalArt(scene,signal){
 const root=new T.Group();root.name='TYDAL RUSH';scene.add(root);
 const water=lagoon(root),panels=scoreboard(root),updates=[],moving=[],batches=new Map();
 const shapes={box:block(),led:block(),pad:pillow(),can:barrel(10,false),drum:barrel(20,true),orb:new T.SphereGeometry(.5,20,12),bulb:new T.SphereGeometry(.5,6,4)};
 const finish=new T.MeshLambertMaterial({emissive:0x040606}),bulbs=new T.MeshBasicMaterial();
 // A mild curved rubber highlight on the pads. The regular Lambert pass
 // continues to pick up sunset tint, shadow maps and distance fog.
 finish.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',
  'outgoingLight+=vec3(.092)*pow(max(dot(normal,normalize(vec3(.15,.91,.51))),0.),28.);\n#include <opaque_fragment>')
 };
 const tx=new T.Group(),mix=tx.matrix.clone(),Y=new T.Vector3(0,1,0),dir=new T.Vector3();
 let rig=null,activeRate=1;
 function animate(fn){
  const obj=new T.Group();
  updates.push(t=>{fn(obj,t);obj.updateMatrix()});rig=obj
 }
 function add(id,color){
  tx.updateMatrix();
  const tag=id+(rig?1:0);
  if(!batches.has(tag))batches.set(tag,[]);
  batches.get(tag).push({rig,id,local:tx.matrix.clone(),color})
 }
 function solid(id,x,y,z,w,h,d,color,yaw=0,rx=0,rz=0){
  tx.rotation.set(rx,yaw,rz,'YXZ');tx.position.set(x,y,z);tx.scale.set(w,h,d);add(id,color)
 }
 const box=(x,y,z,w,h,d,...rest)=>solid(Math.min(w,d)>.72&&h>.11?'pad':'box',x,y,z,w,h,d,...rest);
 const can=(x,y,z,d,h,c,yaw=0,rx=0,rz=0)=>solid(d>=1.05?'drum':'can',x,y,z,d,h,d,c,yaw,rx,rz);
 function ball(x,y,z,d,c,light=false){solid(light?'bulb':'orb',x,y,z,d,d,d,c)}
 function tube(x,y,z,X,Y1,Z,d,c){
  tx.position.set((x+X)/2,(y+Y1)/2,(z+Z)/2);
  dir.set(X-x,Y1-y,Z-z);tx.scale.set(d,dir.length(),d);
  tx.quaternion.setFromUnitVectors(Y,dir.normalize());add('can',c)
 }
 function post(x,z,h,y=.12,d=.45){
  if(y<.2)can(x,(y-3.5)/2,z,d,y+3.5,steel);
  can(x,(y+h)/2,z,d,h-y,silver);
  can(x,y+.25,z,d*2,.52,ink);can(x,y+.49,z,d*2.13,.13,gold);
  can(x,h-.16,z,d*1.51,.38,ink);can(x,h-.28,z,d*1.54,.093,teal)
 }
 function chevron(x,y,z,yaw=0,w=1,color=gold){
  for(const s of [-1,1]){
   const k=.216*s*w;
   box(x+cos(yaw)*k,y,z-sin(yaw)*k,.559*w,.031,.124*w,color,yaw-s*.666)
  }
 }
 const led=(x,y,z,w,h,d,c,yaw=0,rx=0,rz=0)=>solid('led',x,y,z,w,h,d,c,yaw,rx,rz);
 // Split the tile bed and wall at the entrance so the walk remains dry,
 // including on low camera angles below the transparent water surface.
 const banks=[[4,gateZ-1.89],[gateZ+1.89,56]];
 box(140.53,-3.508,30,74.94,.102,52,0x007299);
 for(const [a,b] of banks)box(100.53,-3.508,(a+b)/2,5.06,.102,b-a,0x007299);
 for(let j=0;j<=40;j++){
  const x=98+2*j;
  if(x>103)box(x,-3.45,30,.056,.025,51.67,0x069abc);
  else for(const [a,b] of banks)box(x,-3.45,(a+b)/2,.056,.025,b-a,0x069abc)
 }
 for(let j=0;j<=26;j++){
  const z=4+2*j,l=Math.abs(z-gateZ)<1.89?103.08:98.17;
  box((l+177.83)/2,-3.45,z,177.83-l,.025,.056,0x069abc)
 }
 function wallStrip(a,b,k,along){
  const length=b-a,n=Math.round(length/2),pitch=length/n;
  const blockAt=(at,y,w,h,d,color)=>along?box(at,y,k,w,h,d,color):box(k,y,at,d,h,w,color);
  for(const [y,h,c,d] of [[-1.125,4.85,deep,.38],[.26,.28,ink,.415],[.94,.09,teal,.417],[1.29,.17,white,.42],[1.52,.32,blue,.5]])
   blockAt((a+b)/2,y,length,h,d,c);
  for(let i=0;i<n;i++){
   blockAt(a+pitch*(i+.5),1.51,pitch-.065,.361,.534,i%2?white:along?red:blue);
   blockAt(a+i*pitch,.68,.14,1.36,.487,ink)
  }
 }
 for(const [a,b] of banks)wallStrip(a,b,98.2,false);
 wallStrip(4.43,55.57,177.8,false);
 for(const s of [-1,1]){
  const z=30+s*25.8;
  wallStrip(98,178,z,true);
  for(let i=0;i<=12;i++){
   const u=99.2+i*79.6/12-.13*i;
   can(u,2.13,z,.097,1.15,steel);
   ball(u,2.755,z,.177,white,true)
  }
  tube(99.2,2.62,z,177.24,2.62,z,.087,ink)
 }
 // Ladder rails pass through the top deck for a continuous handhold.
 const landingY=PADS[0].y,ladderX=102.8;
 for(const s of [-1,1]){
  const z=gateZ+s*1.8,u=gateZ+s*.428;
  box(100.56,-1,z+s*.14,5.13,5.08,.246,ink);
  box(100.56,1.56,z+s*.14,5.13,.215,.29,blue);
  led(100.56,1.485,z-s*.012,5.13,.056,.022,0x62e6ff);
  can(ladderX,(landingY+1)/2,u,.115,landingY+1,s<0?blue:red);
  for(let i=0;i<=9;i++){
   can(ladderX,i+.27,u,.118,.154,white);
   tube(ladderX,i+.3,u,103.09,i+.3,u,.075,steel)
  }
  tube(ladderX,landingY+1,u,103.95,landingY+1,z,.103,red);
  tube(103.95,landingY+1,z,107.78,landingY+1,z,.103,red);
  for(let j=0;j<=3;j++)can(103.95+j*1.27,landingY+.45,z,.088,1.1,silver);
  post(106.92,z,landingY-.32);
  led(105.5,landingY-.087,z,4.97,.066,.064,teal);
 }
 raceFrame({box,led,tube});
 box(103.055,-1,gateZ,.23,5.1,3.8,deep);
 box(103.12,(landingY+1.5)/2,gateZ,.205,landingY-1.5,1.23,ink);
 box(105.5,landingY-.205,gateZ,5,.41,3.59,deep);
 box(105.5,landingY-.037,gateZ,5,.074,3.43,steel);
 for(let i=1;i<=30;i++){
  const y=.027+(landingY-.027)*i/30;
  tube(ladderX,y,gateZ-.417,ladderX,y,gateZ+.417,.077,silver);
  tube(ladderX,y,gateZ-.267,ladderX,y,gateZ+.267,.087,i%5?white:gold)
 }
 for(let j=0;j<3;j++)chevron(104.4+j,landingY+.012,gateZ,Math.PI/2);
 // A chamfered marquee with inset illuminated rails and flared winglets.
 // Its approach-facing graphic shares the one-sided stage sign atlas.
 for(const s of [-1,1]){
  const z=gateZ+s*2.92;
  box(gateX,2.94,z,.56,4.09,.53,ink);
  box(gateX-.29,2.65,z,.075,2.61,.335,blue);
  box(gateX,1.82,z,.75,.34,.74,silver);
  box(gateX,3.86,z,.654,.48,.642,steel);
  led(gateX-.335,2.96,z,.041,1.93,.165,s<0?0x39dfff:0xff234a);
  led(gateX-.354,2.96,z,.038,1.92,.049,white);
  for(let i=0;i<3;i++)box(gateX-.315,2.14+i*.24,z,.097,.105,.47,ink,0,s*.46);
  for(const q of [-1,1]){
   const k=gateY+q*.926,edge=gateZ+s*3.95;
   box(gateX,k-.102*q,edge-.102*s,.516,.676,.68,ink,0,s*q*PI/4);
   led(gateX-.282,k+.034*q,edge+s*.034,.073,.084,.91,q>0?0x20d8ff:0xff254f,0,s*q*PI/4)
  }
  for(let j=0;j<3;j++){
   const u=gateZ+s*(4.357+j*.25);
   const hue=s<0?0x05bfff:0xff174d;
   for(const wing of [-1,1]){
    box(gateX,gateY+wing*.274,u,.378,.764,.264,ink,0,-s*wing*.51);
    led(gateX-.209,gateY+wing*.274,u,.06,.673,.157,hue,0,-s*wing*.51);
    led(gateX-.245,gateY+wing*.274,u,.022,.653,.046,white,0,-s*wing*.51)
   }
  }
  for(let i=0;i<4;i++){
   const u=gateZ+s*(1.48+.584*i);
   led(gateX-.13,gateY+1.241,u,.182,.043,.522,0x3bdcff);
   led(gateX-.13,gateY-1.245,u,.182,.043,.522,0xff274e)
  }
 }
 box(gateX,gateY,gateZ,.563,2.43,7.377,ink);
 box(gateX,gateY,gateZ,.557,1.394,8.47,ink);
 box(gateX+.03,gateY,gateZ,.627,2.14,7.183,deep);
 for(const s of [-1,1])led(gateX-.273,gateY+s*1.189,gateZ,.082,.088,7.371,s>0?0x008cff:0xff2648);
 // Finish truss. Its footings sit outside the checked area.
 const last=PADS.at(-1),goalX=last.x+last.w/2-.21,goalY=last.y+2.91;
 box(goalX,goalY,last.z,.36,.92,4.22,ink);
 for(const s of [-1,1]){
  box(goalX-.17,goalY+s*.46,last.z,.174,.09,4.28,gold);
  const u=last.z+s*1.84;
  post(goalX,u,goalY,0,.22);
  can(goalX,last.y+.45,u,.51,1.23,blue);
  for(let j=0;j<4;j++)can(goalX,last.y+.2+j*.26,u,.522,.101,white);
  for(let j=0;j<15;j++)ball(goalX-.217,goalY+s*.491,last.z+(j-7)*.267,.135,0xffef8a,true)
 }
 for(const [i,[x,y,z,yaw]] of panels.entries()){
  const X=x-.083*sin(yaw),Z=z-.083*cos(yaw);
  box(X,y,Z,3.43,.706,.138,ink,yaw);
  if(i!==5&&i!==6)can(X,y/2,Z,.127,y,steel);
  for(const s of [-1,1])ball(x+s*1.69*cos(yaw),y,z-s*1.69*sin(yaw),.126,teal,true)
 }
 // Floodlight arches bookend the basin. No extra real-time lights.
 for(const x of [98.48,177.52])for(const z of [4.49,55.51]){
  post(x,z,14.27,0,.218);
  const yaw=Math.atan2(138-x,30-z);
  box(x,14.28,z,2.484,.962,.36,ink,yaw);
  for(let j=-2;j<=2;j++)for(const k of [-1,1]){
   ball(x+.207*sin(yaw)+j*.442*cos(yaw),14.28+k*.211,z+.207*cos(yaw)-j*.442*sin(yaw),.352,0xe2fbff,true)
  }
 }

 // Build each fixture in moving local coordinates once. Collision queries
 // and the drawing pass call the same phase functions in tidal-sim.
 for(const p of PADS){
  const {x:X,y:Y0,z:Z,w,d,i,kind}=p,rotor=kind==='turn'||kind==='blade',sliding=kind==='slide';
  const c=i%2?blue:red;
  if(kind==='wall'||kind==='beam'){
   for(const s of [-1,1])post(X+s*(w/2-.72),Z,Y0-.3)
  }else if(kind==='slide'){
   for(const s of [-1,1])post(X,Z+s*d*.37,Y0-.31-s*.755)
  }else if(kind==='shuttle'){
   for(const s of [-1,1])post(X,Z+s*1.92,Y0-1.1,.1,.25);
   box(X,Y0-1.2,Z,.5,.4,5.29,deep);
   for(const s of [-1,1])tube(X+s*.17,Y0-1,Z-2.54,X+s*.17,Y0-1,Z+2.54,.094,silver)
  }else if(kind==='roller'){
   for(const s of [-1,1])post(X+s*.91,Z,Y0-1.16,.01,.32)
  }else if(kind==='ball'){
   post(X,Z,Y0-w+.11,0,.66);
   can(X,2.23,Z,1.11,2.18,berry);can(X,3.03,Z,1.22,.25,white)
  }else if(kind==='spring'){
   post(X,Z,Y0-.54);
   box(X+.486,Y0-1.27,Z,1.763,.227,1.982,deep);
   for(const s of [-1,1])can(X+.91,Y0-.817,Z+s*.708,.23,1.03,steel)
  }else if(kind==='piston'){
   post(X,Z,Y0-1.46,.06,.596)
  }else{
   post(X,Z,Y0-.44,.09,kind==='sweep'?.91:.644);
   if(kind==='hub'||kind==='finish'||kind==='sweep')for(const s of [-1,1]){
    tube(X,1.66,Z,X+s*w*.33,Y0-.37,Z,.137,deep);
    tube(X,1.68,Z,X,Y0-.37,Z+s*d*.38,.136,deep)
   }
  }
  const cache={};
  if(kind!=='hub'&&kind!=='finish'&&kind!=='beam'&&kind!=='wall'&&kind!=='sweep'){
   animate((o,t)=>{
    const k=padPose(p,t,cache,activeRate);
    if(kind==='piston')o.scale.set(k.radius*2/w,1,k.radius*2/w);
    o.position.set(k.x,k.y,k.z);
    if(kind==='roller'){o.position.y-=d/2;o.rotation.set(k.rot,0,0)}
    else o.rotation.set(-Math.atan(k.sz),rotor?k.rot:0,Math.atan(k.sx/hypot(1,k.sz)),'YXZ')
   })
  }
  const x=rig?0:X,y=rig?0:Y0,z=rig?0:Z;
  if(kind==='hub'||kind==='finish'){
   box(x,y-.38,z,w,.56,d,deep);
   box(x,y-.34,z,w+.12,.123,d+.12,teal);
   box(x,y-.105,z,w,.21,d,kind==='finish'?lime:blue);
   box(x,y-.015,z,w-.36,.071,d-.36,ink);
   for(const s of [-1,1])for(const u of [-1,1]){
    box(x+s*(w/2-.236),y+.012,z+u*(d/2-.237),.23,.055,.23,white)
   }
   if(kind==='finish'){
    for(let j=-4;j<5;j++)for(let l=-2;l<=2;l++)box(x+l*FINISH_TILE,y+.027,z+j*FINISH_TILE,FINISH_TILE-.002,.048,FINISH_TILE-.002,(j+l)%2?white:ink)
   }else{
    const yaw=-p.yaw;
    for(const s of [-1,1])chevron(x+s*.324*sin(yaw),y+.05,z+s*.324*cos(yaw),yaw,1.42)
   }
  }else if(kind==='piston'){
   can(0,-1.45,0,.376,2.41,white);
   can(0,-.395,0,w*.812,.32,ink);can(0,-.26,0,w,.31,red);
   can(0,-.148,0,w+.022,.065,white);can(0,-.057,0,w*.928,.11,blue);
   can(0,0,0,w*.74,.022,teal);
   chevron(0,.031,0,0,1.05,white)
  }else if(kind==='ball'){
   // Four sprung vinyl spheres with welded equator seams and valve caps.
   can(0,-4.075,0,.45,1.9,white);
   can(0,-3.62,0,1.54,.647,red);can(0,-3.39,0,1.672,.155,berry);
   ball(0,-w/2,0,w,red);can(0,-w/2,0,w+.015,.052,0xcf1b34);
   can(0,-.035,0,.82,.088,0xfa3541);
  }else if(kind==='turn'||kind==='sweep'){
   const moving=kind==='turn',tone=moving?c:blue;
   can(x,y-.52,z,w*.87,.26,ink);can(x,y-.316,z,w,.392,tone);
   can(x,y-.23,z,w+.02,.081,white);can(x,y-.065,z,w*.97,.132,white);
   can(x,y-.013,z,w*.914,.06,tone);
   for(let j=0;j<8;j++){
    const a=PI*j/4;
    box(x+w*.317*sin(a),y+.019,z+w*.317*cos(a),.133*w,.034,w*.238,j%2?teal:white,a)
   }
   can(x,y+.018,z,w*.372,.064,moving?deep:teal);
   if(moving){
    can(x,y+.051,z,.72,.026,gold);
    for(let j=0;j<4;j++){
     const a=j*half;
     chevron(x+1.224*sin(a),y+.054,z+1.224*cos(a),a-Math.sign(p.omega)*half,.79,ink)
    }
   }else{
    can(x,y+.525,z,.85,1.06,red);
    can(x,y+.947,z,.874,.087,white);
    can(x,y+1.06,z,.638,.084,gold)
   }
  }else if(kind==='wall'||kind==='beam'){
   box(x,y-.33,z,w,.468,d,ink);
   box(x,y-.08,z,w,.164,d,kind==='beam'?teal:blue);
   for(const s of [-1,1])box(x,y-.025,z+s*(d*.5-.058),w,.071,.116,white);
   for(let j=-1;j<=1;j++)chevron(x+j*3,y+.03,z,half,.825)
  }else if(kind==='roller'){
   can(0,0,0,d,w,c,0,0,half);
   for(const s of [-1,1])can(s*(w/2-.12),0,0,d+.013,.16,white,0,0,half);
   for(let j=0;j<6;j++){
    const a=j*PI/3;
    box(0,cos(a)*1.111,sin(a)*1.111,w-.45,.059,.206,j%2?gold:white,0,a)
   }
  }else{
   const size=sliding?Math.hypot(d,2.04):d,tone=kind==='spring'?gold:kind==='shuttle'?red:kind==='blade'?blue:teal;
   box(0,-.325,0,w,.458,size,deep);box(0,-.215,0,w+.022,.092,size+.022,white);
   box(0,-.063,0,w,.127,size,tone);
   if(sliding){
    for(const s of [-1,1])box(s*(w/2-.118),-.046,0,.24,.257,size,white);
    for(let j=-2;j<3;j++)chevron(0,.018,d*.192*j,PI,1.204,white)
   }else if(kind==='blade'){
    for(const s of [-1,1]){
     box(s*(w/2-.263),-.012,0,.472,.057,d,gold);box(s*(w/2-.701),-.017,0,.143,.059,d,white)
    }
    can(0,.032,0,1.35,.061,teal);can(0,.071,0,.806,.041,ink)
   }else{
    for(let j=-1;j<=1;j++)chevron(.623*j,.026,0,-half,.888,kind==='spring'?ink:white);
    for(const s of [-1,1])box(0,-.041,s*(d/2-.125),w,.158,.15,white);
    if(kind==='shuttle')can(0,-.73,0,.73,.74,steel);
    else for(const s of [-1,1])for(let j=0;j<6;j++)can(.822,-.59-j*.135,s*.708,.31,.079,gold)
   }
  }
  rig=null;
  if(kind==='turn'){
   // Alternating padded rams. The tip and collider share ripEdge. The
   // inset arrows on the face point to the free side, even mid-stroke.
   const s=p.clear;
   post(X,Z-s*3.42,Y0+1.13,.08,.372);
   can(X,Y0+1.12,Z-s*3.38,.62,1.31,deep,0,half);
   can(X,Y0+1.12,Z-s*2.82,.664,.12,teal,0,half);
   animate((o,t)=>o.position.set(X,Y0+1.12,ripEdge(p,t,activeRate)));
   can(0,0,-s*3.31,.354,2.19,silver,0,half);
   box(0,0,-s*1.47,.54,2,2.94,red);
   box(0,0,-s*2.8,.562,2.036,.26,berry);
   box(0,0,-s*.184,.566,2.03,.181,white);
   for(const b of [-1,1]){
    box(0,b*.89,-s*1.48,.551,.119,2.405,berry);
    for(const z of [.78,1.56,2.34])
     led(-.274,b*.293,-s*z,.036,.767,.185,white,0,-b*s*.7)
   }
   rig=null
  }else if(sliding){
   // Two opposed banks of ducted fans. Bright streamers grow with
   // the impulse and make the point of the wind change legible.
   for(const s of [-1,1]){
    const x=X-s*(w*.5+.885),y=Y0+.66+s*.51,z=Z-s*d*.25;
    post(x,z,y-.38,.08,.255);
    can(x,y,z,1.574,.828,blue,0,0,half);
    can(x+s*.375,y,z,1.662,.204,white,0,0,half);
    can(x+s*.484,y,z,1.436,.035,ink,0,0,half);
    can(x+s*.557,y,z,.378,.206,gold,0,0,half);
    animate((o,t)=>{
     o.position.set(x+s*.523,y,z);
     o.rotation.x=s*t*8.71
    });
    for(let i=0;i<3;i++)box(0,0,0,.05,1.29,.151,teal,0,i*PI/3);
    rig=null;
    animate((o,t)=>{
     const wind=gust(p,z,t);
     o.position.set(x+s*.665,y,z);
     o.scale.x=.05+(.26+.82*(Math.abs(wind)-.64)/.36)*activeRate
    });
    for(let i=-1;i<=1;i++){
     led(s*.42,i*.263,i*.18,.71,.042,.05,white);
     led(s*.99,i*.263,i*.18,.237,.042,.05,teal)
    }
    rig=null
   }
  }
 }
 for(const h of SWEEPS){
  animate((o,t)=>{o.position.set(h.x,h.y,h.z);o.rotation.y=sweepAngle(h,t)});
  can(h.len*.5,0,0,.341,h.len,red,0,0,half);
  for(let j=0;j<4;j++)can(h.len*(.26+.184*j),0,0,.365,.19,white,0,0,half);
  ball(h.len,0,0,.389,gold);rig=null
 }
 // Punchers extend from a padded backstop, each with its own piston and cuff.
 const wall=PADS.find(p=>p.kind==='wall');
 const wallZ=wall.z+2.71,wallY=wall.y+1.315;
 box(wall.x,wallY,wallZ,wall.w,2.697,.669,deep);
 for(const s of [-1,1])box(wall.x,wallY+s*1.369,wallZ,wall.w+.04,.213,.753,teal);
 for(let j=-7;j<=7;j++)box(wall.x+j*(wall.w-1.37)/14,wallY,wallZ-.385,.18,2.62,.12,j%2?blue:white,0,0,-.315);
 for(const h of PUNCHES){
  post(h.x,wallZ,wall.y+.26);
  can(h.x,h.y,wallZ+.43,1.134,.503,ink,0,half);
  can(h.x,h.y,wallZ+.70,.918,.109,teal,0,half);
  can(h.x,h.y,wallZ-.416,1.62,.221,ink,0,half);
  can(h.x,h.y,wallZ-.589,1.363,.213,teal,0,half);
  can(h.x,h.y,wallZ-.738,1.201,.09,ink,0,half);
  animate((o,t)=>{
   const end=wallZ-.28,length=Math.max(.03,end-punchZ(h,t));
   o.position.set(h.x,h.y,end-length*.5);o.scale.z=length
  });
  can(0,0,0,.289,1,silver,0,half);
  animate((o,t)=>{o.position.set(h.x,h.y,punchZ(h,t))});
  can(0,0,.629,.863,.639,red,0,half);can(0,0,.8,.878,.178,white,0,half);
  box(0,0,0,1.124,1.066,.868,red);box(.409,-.273,-.17,.57,.53,.698,berry);
  for(let i=-1;i<2;i++)box(.24*i,.298,-.423,.216,.084,.033,white);
  rig=null
 }
 // Overhead split truss and independent ball joints.
 const beam=PADS.find(p=>p.kind==='beam'),top=SWINGS[0].y;
 for(const s of [-1,1]){
  const z=beam.z+s*3.94;
  for(const side of [-1,1]){
   const x=beam.x+side*(beam.w*.5-1.15);
   post(x,z,top,0,.239);can(x,5.82,z,.49,8.86,blue);
   for(let i=0;i<5;i++)can(x,8.28+.47*i,z,.52,.11,white)
  }
  box(beam.x,top-.05,z,beam.w-1.5,.373,.33,ink);
  box(beam.x,top+.124,z,beam.w-1.45,.146,.388,gold)
 }
 for(const h of SWINGS){
  box(h.x,h.y-.05,h.z,.42,.36,8.29,steel);
  can(h.x,h.y,h.z,.739,.728,blue,0,0,half);
  animate((o,t)=>{o.position.set(h.x,h.y,h.z);o.rotation.x=-swingAngle(h,t)});
  for(const s of [-1,1])tube(s*.25,0,0,s*.125,-3.31,0,.056,ink);
  can(0,-3.26,0,.536,.408,gold);ball(0,-SWING_LENGTH,0,1.81,red);can(0,-SWING_LENGTH,0,1.837,.135,white);
  rig=null
 }
 for(const batch of batches.values()){
  const {id,rig:dynamic}=batch[0];
  const mesh=new InstancedMesh(shapes[id],(id==='bulb'||id==='led')?bulbs:finish,batch.length);
  mesh.name='TYDAL RUSH • '+(dynamic?'moving ':'fixed ')+id;
  mesh.receiveShadow=true;
  mesh.castShadow=!dynamic&&(id==='box'||id==='pad');
  for(const [i,a] of batch.entries()){
   mesh.setMatrixAt(i,a.local);mesh.setColorAt(i,new T.Color(a.color))
  }
  mesh.computeBoundingSphere();
  root.add(mesh);
  if(dynamic)moving.push({mesh,batch});
 }
 batches.clear();
 let initialized=false;
 function tick(seconds,realTime=seconds,rate=1){
  activeRate=rate;
  water(realTime);
  for(const step of updates)step(seconds);
  for(const {mesh,batch} of moving){
   for(let i=0;i<batch.length;i++){
    const item=batch[i];mesh.setMatrixAt(i,mix.multiplyMatrices(item.rig.matrix,item.local))
   }
   if(!initialized){mesh.computeBoundingSphere();mesh.boundingSphere.radius+=9}
   mesh.instanceMatrix.needsUpdate=true
  }
  initialized=true
 }
 tick(0);
 signal?.addEventListener('abort',()=>{
  const materials=new Set(),geometry=new Set();
  for(const child of root.children){
   materials.add(child.material);geometry.add(child.geometry);
   if(child.isInstancedMesh)child.dispose()
  }
  for(const m of materials){m.map?.dispose();m.uniforms?.shade?.value?.dispose();m.dispose()}
  for(const g of geometry)g.dispose();
  scene.remove(root)
 },{once:true});
 return {group:root,tick}
}

