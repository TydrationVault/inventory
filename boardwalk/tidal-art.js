import * as T from './three.js?v=18a1fb25';
import {InstancedMesh} from './coast-instances.js';
import {WATER,PADS,STAGES,FINISH_TILE,SWEEPS,PUNCHES,SWINGS,SWING_LENGTH,padPose,punchZ,sweepAngle,swingAngle} from './tidal-sim.js';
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
 paint(0,0,1024,288);
 g.textAlign='center';g.textBaseline='middle';
 g.save();g.transform(1,0,-.16,1,21,0);
 g.font='1000 151px Arial, sans-serif';g.lineJoin='round';g.strokeStyle='#061332';g.lineWidth=22;
 g.strokeText('TIDAL RUSH',506,126,913);
 g.strokeStyle='#589eff';g.lineWidth=8;g.strokeText('TIDAL RUSH',506,115,913);
 g.fillStyle='#fffbe7';g.fillText('TIDAL RUSH',506,115,913);
 g.restore();
 g.font='bold 44px Arial, sans-serif';g.fillStyle='#ffce33';g.fillText('12 STAGES    /    10 TICKETS',512,230,874);
 panel(58.03,6.57,30.2,-half,5.98,1.68,0,0,1024,288);
 panel(57.903,.86,30.2,-half,3.59,.45,138,192,748,86);
 const panels=[
  [58.6,5.98,23,half],[70.6,6.06,11.9,0],[91.3,5.94,11.9,0],[98.2,5.94,11.9,0],
  [108.98,6.17,20.89,-half],[97.5,7.52,28.98,PI],[87.4,8.99,29.94,PI],
  [76.7,6.97,23.78,0],[66.46,5.77,32.5,half],[77,6.16,42.46,PI],[89.1,6.15,42.46,PI],[98.2,6.1,42.46,PI]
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
 panel(106.78,6.9,38.15,-half,4.18,.85,0,876,1024,148);
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 const mesh=new T.Mesh(makeGeometry(v,ix,uv),new T.MeshBasicMaterial({map}));
 mesh.name='Tidal Rush • broadcast graphics';root.add(mesh);
 return panels
}
function lagoon(root){
 // A baked soft occlusion map keeps the floating platforms grounded
 // without requiring dynamic shadow maps on handheld devices.
 const map=document.createElement('canvas');map.width=416;map.height=256;
 const g=map.getContext('2d');
 g.fillStyle='white';g.fillRect(0,0,416,256);
 for(const p of PADS){
  const x=(p.x-58)*8,z=(p.z-11)*8;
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
  float t=clock;
  vec2 d=sin(p*3.4+vec2(-1.7,1.1)*t+cos(p.yx*4.4+vec2(t,t*.68)));
  vec2 q=p*1.74+.24*d;
  vec2 caust=sin(q+t*.36+sin(q.yx*2.66-t*.86))+.62*cos(q.yx*2.-t*.45);
  vec3 n=normalize(vec3(.081*d.x,1.,.11*d.y));
  vec3 v=normalize(cameraPosition-at);
  float rim=pow(1.-abs(dot(n,v)),3.);
  float glint=pow(max(dot(reflect(-v,n),normalize(vec3(-.2,.92,.5))),0.),88.);
  float streak=pow(clamp(1.-abs(caust.x*caust.y),0.,1.),13.);
  float edge=min(min(109.77-p.x,p.x-58.23),min(42.77-p.y,p.y-11.23));
  float foam=1.-smoothstep(.04,.35,edge+.08*d.x+.065*d.y);
  vec3 color=mix(vec3(.008,.35,.57),vec3(.025,.69,.77),.53+.32*caust.y);
  color+=vec3(.14,.26,.25)*streak+vec3(.21,.24,.23)*rim+vec3(.46,.57,.61)*foam+glint*.48;
  float light=texture2D(shade,(vec2(p.x-58.,43.-p.y)+.042*d)/vec2(52.,32.)).r;
  color*=.23+.77*light;
  if(v.y<0.)color*=vec3(.56,.78,.91);
  gl_FragColor=vec4(color,.53+.23*rim+.14*foam);
  #include <colorspace_fragment>
 }`});
 const sheet=new T.Mesh(new T.PlaneGeometry(51.62,31.62,58,33),mat);
 sheet.rotation.x=-half;sheet.position.set(84,WATER,27);sheet.renderOrder=1;
 sheet.name='Tidal Rush • clear wave tank';root.add(sheet);
 return t=>{clock.value=t%2048}
}

export function tidalArt(scene,signal){
 const root=new T.Group();root.name='Tidal Rush';scene.add(root);
 const water=lagoon(root),panels=scoreboard(root),updates=[],moving=[],batches=new Map();
 const shapes={box:block(),pad:pillow(),can:barrel(10,false),drum:barrel(20,true),orb:new T.SphereGeometry(.5,20,12),bulb:new T.SphereGeometry(.5,6,4)};
 const finish=new T.MeshLambertMaterial({emissive:0x040606}),bulbs=new T.MeshBasicMaterial();
 // A mild curved rubber highlight on the pads. The regular Lambert pass
 // continues to pick up sunset tint, shadow maps and distance fog.
 finish.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',
  'outgoingLight+=vec3(.092)*pow(max(dot(normal,normalize(vec3(.15,.91,.51))),0.),28.);\n#include <opaque_fragment>')
 };
 const tx=new T.Group(),mix=tx.matrix.clone(),Y=new T.Vector3(0,1,0),dir=new T.Vector3();
 let rig=null;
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
 // Tiled plunge pool, padded bumper rim, bolted aprons and raised spill rails.
 box(84,.042,27,52,.102,32,0x007299);
 for(let j=0;j<=26;j++)box(58+2*j,.1,27,.056,.025,31.67,0x069abc);
 for(let j=0;j<=16;j++)box(84,.1,11+2*j,51.63,.025,.056,0x069abc);
 for(const s of [-1,1]){
  const z=27+s*15.80,x=84+s*25.80;
  for(const [y,h,c,d] of [[.62,1.36,deep,.38],[.26,.28,ink,.415],[.94,.09,teal,.417],[1.29,.17,white,.42],[1.52,.32,blue,.5]]){
   box(84,y,z,51.8,h,d,c);box(x,y,27,d,h,31.85,c)
  }
  for(let i=0;i<26;i++){
   const u=59+2*i;
   box(u,1.51,z,1.93,.361,.534,i%2===0?red:white);
   box(u-1,.68,z,.148,1.37,.5,ink)
  }
  for(let i=0;i<16;i++){
   const u=12+2*i;
   box(x,1.51,u,.537,.364,1.93,i%2?blue:white);
   box(x,.68,u,.5,1.37,.142,ink)
  }
  for(let i=0;i<=8;i++){
   const u=59.22+i*6.21;
   can(u,2.13,z,.097,1.15,steel);
   ball(u,2.755,z,.163,gold,true)
  }
  tube(59.2,2.62,z,108.96,2.62,z,.087,ink)
 }
 box(57.977,.86,30.2,.119,.53,3.69,gold);
 // Sponsor-free, double-laced finish and start gantries.
 for(const [x,z,ty,w,c] of [[58.26,30.2,6.57,5.95,red],[107,38.15,6.9,4.22,blue]]){
  const h=c===red?1.75:.92;
  box(x,ty,z,.36,h,w,ink);
  for(const s of [-1,1]){
   box(x-.17,ty+s*h/2,z,.174,.09,w+.06,gold);
   const u=z+s*(w*.5-.27);
   post(x,u,ty,0,.22);
   can(x,2.65,u,.51,2.43,c);
   for(let j=0;j<5;j++)can(x,2+j*.41,u,.522,.132,white);
   for(let j=0;j<15;j++)ball(x-.217,ty+s*(h/2+.031),z+(j-7)*(w-.2)/14,.135,0xffef8a,true)
  }
 }
 for(const [x,y,z,yaw] of panels){
  const X=x-.083*sin(yaw),Z=z-.083*cos(yaw);
  box(X,y,Z,3.43,.706,.138,ink,yaw);
  if(z!==28.98&&z!==29.94)can(X,y/2,Z,.127,y,steel);
  for(const s of [-1,1])ball(x+s*1.69*cos(yaw),y,z-s*1.69*sin(yaw),.126,teal,true)
 }
 // Floodlight arches bookend the basin. No extra real-time lights.
 for(const x of [58.48,109.52])for(const z of [11.49,42.51]){
  post(x,z,8.27,0,.19);
  const yaw=Math.atan2(84-x,27-z);
  box(x,8.28,z,2.04,.779,.36,ink,yaw);
  for(let j=-2;j<=2;j++)for(const k of [-1,1]){
   ball(x+.207*sin(yaw)+j*.354*cos(yaw),8.28+k*.169,z+.207*cos(yaw)-j*.354*sin(yaw),.289,0xe2fbff,true)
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
   for(const s of [-1,1])post(X,Z+s*3,Y0-.35-s*.748)
  }else if(kind==='shuttle'){
   for(const s of [-1,1])post(X,Z+s*1.92,Y0-1.1,.1,.25);
   box(X,Y0-1.2,Z,.5,.4,5.29,deep);
   for(const s of [-1,1])tube(X+s*.17,Y0-1,Z-2.54,X+s*.17,Y0-1,Z+2.54,.094,silver)
  }else if(kind==='roller'){
   for(const s of [-1,1])post(X+s*.91,Z,Y0-1.16,.01,.32)
  }else if(kind==='ball'){
   can(X,1.06,Z,1.11,2,berry);can(X,1.34,Z,1.22,.25,white)
  }else if(kind==='spring'){
   post(X,Z,Y0-.54);
   box(X+.486,Y0-1.27,Z,1.763,.227,1.982,deep);
   for(const s of [-1,1])can(X+.91,Y0-.831,Z+s*.708,.23,.91,steel)
  }else if(kind==='piston'){
   post(X,Z,Y0-1.12,.06,.596)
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
    const k=padPose(p,t,cache);
    o.position.set(k.x,k.y,k.z);
    if(kind==='roller'){o.position.y-=d/2;o.rotation.set(k.rot,0,0)}
    else o.rotation.set(-Math.atan(k.sz),rotor?k.rot:0,Math.atan(k.sx),'YXZ')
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
   can(0,-1.11,0,.376,1.9,white);
   can(0,-.395,0,w*.812,.32,ink);can(0,-.26,0,w,.31,red);
   can(0,-.148,0,w+.022,.065,white);can(0,-.057,0,w*.928,.11,blue);
   can(0,0,0,w*.74,.022,teal);
   chevron(0,.031,0,0,1.05,white)
  }else if(kind==='ball'){
   // Four sprung vinyl spheres with welded equator seams and valve caps.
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
   const size=sliding?d/Math.cos(Math.atan(2.04/8.18)):d,tone=kind==='spring'?gold:kind==='shuttle'?red:kind==='blade'?blue:teal;
   box(0,-.325,0,w,.458,size,deep);box(0,-.215,0,w+.022,.092,size+.022,white);
   box(0,-.063,0,w,.127,size,tone);
   if(sliding){
    for(const s of [-1,1])box(s*(w/2-.118),-.046,0,.24,.257,size,white);
    for(let j=-2;j<3;j++)chevron(0,.018,1.55*j,PI,1.204,white)
   }else if(kind==='blade'){
    for(const s of [-1,1]){
     box(s*(w/2-.263),-.012,0,.472,.057,d,gold);box(s*(w/2-.701),-.017,0,.143,.059,d,white)
    }
    can(0,.032,0,1.35,.061,teal);can(0,.071,0,.806,.041,ink)
   }else{
    for(let j=-1;j<=1;j++)chevron(.623*j,.026,0,-half,.888,kind==='spring'?ink:white);
    for(const s of [-1,1])box(0,-.041,s*(d/2-.125),w,.158,.15,white);
    if(kind==='shuttle')can(0,-.73,0,.73,.74,steel);
    else for(const s of [-1,1])for(let j=0;j<5;j++)can(.822,-.59-j*.134,s*.708,.31,.079,gold)
   }
  }
  rig=null
 }
 for(const h of SWEEPS){
  animate((o,t)=>{o.position.set(h.x,h.y,h.z);o.rotation.y=sweepAngle(h,t)});
  can(h.len*.5,0,0,.341,h.len,red,0,0,half);
  for(let j=0;j<4;j++)can(h.len*(.26+.184*j),0,0,.365,.19,white,0,0,half);
  ball(h.len,0,0,.389,gold);rig=null
 }
 // Punchers extend from a padded backstop, each with its own piston and cuff.
 box(97.45,5.735,29.21,9.33,2.697,.669,deep);
 for(const s of [-1,1])box(97.45,5.735+s*1.369,29.21,9.39,.213,.753,teal);
 for(let j=-6;j<=6;j++)box(97.51+j*.689,5.747,28.825,.18,2.62,.12,j%2?blue:white,0,0,-.315);
 for(const h of PUNCHES){
  post(h.x,29.22,4.68);
  can(h.x,h.y,29.64,1.134,.503,ink,0,half);
  can(h.x,h.y,29.91,.918,.109,teal,0,half);
  can(h.x,h.y,28.794,1.62,.221,ink,0,half);
  can(h.x,h.y,28.621,1.363,.213,teal,0,half);
  can(h.x,h.y,28.472,1.201,.09,ink,0,half);
  // Telescoping ram terminates inside the wall even on the return stroke.
  animate((o,t)=>{
   const length=Math.max(.03,28.93-punchZ(h,t));
   o.position.set(h.x,h.y,28.93-length*.5);o.scale.z=length
  });
  can(0,0,0,.289,1,silver,0,half);
  animate((o,t)=>{o.position.set(h.x,h.y,punchZ(h,t))});
  can(0,0,.629,.863,.639,red,0,half);can(0,0,.8,.878,.178,white,0,half);
  box(0,0,0,1.124,1.066,.868,red);box(.409,-.273,-.17,.57,.53,.698,berry);
  for(let i=-1;i<2;i++)box(.24*i,.298,-.423,.216,.084,.033,white);
  rig=null
 }
 // Overhead split truss and independent ball joints.
 for(const z of [22.99,29.96]){
  for(const x of [83.45,91.06]){
   post(x,z,9.387,0,.211);can(x,3.82,z,.49,4.86,blue);
   for(let i=0;i<5;i++)can(x,3.28+.47*i,z,.52,.11,white)
  }
  box(87.26,9.311,z,8.36,.373,.33,ink);
  box(87.26,9.484,z,8.41,.146,.388,gold)
 }
 for(const h of SWINGS){
  box(h.x,9.31,h.z,.42,.36,7.22,steel);
  can(h.x,h.y,h.z,.739,.728,blue,0,0,half);
  animate((o,t)=>{o.position.set(h.x,h.y,h.z);o.rotation.x=-swingAngle(h,t)});
  for(const s of [-1,1])tube(s*.25,0,0,s*.125,-3.31,0,.056,ink);
  can(0,-3.26,0,.536,.408,gold);ball(0,-SWING_LENGTH,0,1.81,red);can(0,-SWING_LENGTH,0,1.837,.135,white);
  rig=null
 }
 for(const batch of batches.values()){
  const {id,rig:dynamic}=batch[0];
  const mesh=new InstancedMesh(shapes[id],id==='bulb'?bulbs:finish,batch.length);
  mesh.name='Tidal Rush • '+(dynamic?'moving ':'fixed ')+id;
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
 function tick(seconds){
  water(seconds);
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

