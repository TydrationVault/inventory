import {pitCurve,pitRadius} from './garage-layout.js';
import {nearLip689,coastRise689,terrain,deck,bridgeJump,bridgeXZ,bridgeUV,floods as lamps,width62,route62,C,S,bridgeAngle,bermEdge} from './terrain518.js';
import {avatarFinish} from './coast-atlas.js';
import * as T from './three.js?v=18a1fb25';
import {courses,ramps518,beside} from './courses518.js';

const {gates,entry}=courses.atv;
const tau=Math.PI*2, line=4.23, shoulder=1.43*width62;
const oak='wood:#af7042', pine='wood:#dc9c59', timber='wood:#784734';
const iron='metal:#364453', zinc='metal:#c7cecb', brass='metal:#f4b353';
const ink='paint:#173750', ivory='paint:#fff4ce', orange='paint:#ff6728', honey='paint:#ffba39';

function randomStream(seed){
 return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}
const saturate=x=>Math.min(1,Math.max(0,x));
const smooth=x=>x*x*(3-2*x);

// One seamless strip shared by the lap and the access spur. Bump reads red
// and roughness reads green, so both can use the same linear data texture.
function dirtMaterial(kit){
 const w=576,h=960,random=randomStream(518);
 const layer=()=>{
  const c=document.createElement('canvas');c.width=w;c.height=h;
  const ctx=c.getContext('2d'),pixels=ctx.createImageData(w,h);
  const tex=new T.CanvasTexture(c);
  tex.wrapT=1000; // Three.RepeatWrapping
  tex.anisotropy=8;
  return {tex,ctx,pixels}
 };
 const color=layer(),relief=layer(),rgb=color.pixels.data,rg=relief.pixels.data;
 color.tex.colorSpace=T.SRGBColorSpace;

 // Periodic value noise. Cache each octave rather than looking up four
 // independent lattice points for every texel and channel.
 function noise(step){
  const f=new Float32Array(w*h),cols=w/step,rows=h/step;
  const g=Float32Array.from({length:cols*rows},()=>2*random()-1);
  for(let y=0;y<h;y++){
   const row=Math.floor(y/step)*cols,next=(row+cols)%g.length,v=smooth(y%step/step);
   for(let i=0;i<cols;i++){
    const j=(i+1)%cols,a=g[row+i]*(1-v)+g[next+i]*v,b=g[row+j]*(1-v)+g[next+j]*v;
    for(let k=0;k<step;k++)f[y*w+i*step+k]=a+(b-a)*smooth(k/step)
   }
  }
  return f
 }
 const wash=noise(64),clods=noise(16),chips=noise(4);
 for(let y=0;y<h;y++){
  const angle=y*tau/h;
  const drift=.19*Math.sin(angle)+.11*Math.sin(2*angle+.8);
  const tracks=[-2.39+.13*Math.sin(2*angle+1.2),drift,2.41+.18*Math.sin(angle+.7)];
  for(let x=0;x<w;x++){
   const k=y*w+x,i=k*4,u=((x+.5)/w-.5)*2*shoulder;
   const a=wash[k],b=clods[k],c=chips[k],dust=random()-.5;
   const edge=Math.abs(u)+a*.23+b*.13+c*.08+dust*.21;
   const sand=smooth(saturate((edge-3.66)/1.49));

   let rut=0,ridge=0,tread=0;
   for(let j=0;j<3;j++){
    const lane=u-tracks[j]+b*.016+c*.008;
    const across=Math.abs(lane)-.555, d=Math.abs(across);
    if(d>.36)continue;
    const pressure=j===1?.88+.16*b:.47+.37*a+.14*b;
    const grip=saturate((.17-d)*20);
    // Staggered herringbone impressions, with shallow displaced ridges.
    const lug=(y/12+Math.abs(across)*3.8+(across>0?.18:0)+j*.31+2)%1;
    tread+=grip*pressure*saturate((.26-Math.abs(lug-.5))*12);
    rut+=pressure*smooth(saturate((.32-d)/.26));
    ridge+=pressure*saturate(1-Math.abs(.21-d)*14)
   }
   const grit=14*a+10*b+9*c+28*dust+ridge*11-rut*19-tread*25;
   rgb[i]=165+grit+68*sand;rgb[i+1]=111+grit*.87+85*sand;rgb[i+2]=73+grit*.67+63*sand;
   rgb[i+3]=255;
   rg[i]=133+15*a+19*b+17*c+28*dust-45*rut-51*tread+32*ridge;
   rg[i+1]=235+9*b+14*dust-56*rut-18*tread;rg[i+3]=255
  }
 }
 // Stamp small rounded aggregate into all three channels together, including
 // a darker rim at the contact point. Wrap stamps that cross the tile seam.
 for(let j=0;j<3400;j++){
  const cx=random()*w,cy=random()*h,r=.7+random()**4*2.6,shade=random()*46-18;
  for(let y=Math.floor(cy-r*1.4);y<=cy+r*1.4;y++)for(let x=Math.floor(cx-r*1.4);x<=cx+r*1.4;x++){
   if(x<0||x>=w)continue;
   const a=(x-cx)/r,b=(y-cy)/r,d=a*a+b*b*1.43;
   if(d>1.8)continue;
   const i=4*((y+h)%h*w+x),cap=Math.sqrt(Math.max(0,1-d));
   const tone=d>1?-18:(19+shade)*cap-23*(a+b);
   rgb[i]+=tone;rgb[i+1]+=tone;rgb[i+2]+=tone*.92;
   rg[i]+=cap*88-9;rg[i+1]-=cap*42
  }
 }
 for(const {ctx,pixels,tex} of [color,relief]){
  ctx.putImageData(pixels,0,0);tex.needsUpdate=true
 }
 const material=new kit.Standard({
  map:color.tex,bumpMap:relief.tex,bumpScale:.027,roughnessMap:relief.tex,roughness:1,
  metalness:0,vertexColors:true,transparent:true,depthWrite:true,alphaTest:.01,side:T.DoubleSide
 })
 // Bake one scalar per vertex, then tint the dirt in its existing
 // physical shader. No point lights, screen-space decals or moving shadows.
 const dusk={value:0};
 material.onBeforeCompile=shader=>{
  shader.uniforms.trackNight=dusk;
  shader.vertexShader='attribute float pool; varying float lampWash;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n lampWash=pool;');
  shader.fragmentShader='uniform float trackNight; varying float lampWash;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   outgoingLight+=diffuseColor.rgb*trackNight*lampWash*vec3(1.81,1.06,.54);
   #include <opaque_fragment>`)
 };
 material.userData.trackNight=dusk;material.forceSinglePass=true;
 return material
}
const both=[-1,1],bronze='metal:#a76638',lit='glow:#fff1bf',soil='stone:#9c6342',tire='rubber:#383634';
const floor=(x,z,high=false)=>terrain(x,z,high?4:0);
function pool(x,y,z){
 let value=0;
 for(const [a,c,u,v] of lamps){
  const d=(x-u)**2+(z-v)**2;
  if(d>109)continue;
  const depth=Math.max(0,floor(a,c,true)-y-1.8);
  value+=Math.exp(-.066*d-2.6*depth)
 }
 return Math.min(value,1)
}

// Use the same tangents for painted verges, banking, and ride bounds.
function ribbon(){return route62}
function offset(row,u){
 const x=Math.max(-259.52,Math.min(bermEdge,row.x-row.dz*u));
 const z=Math.max(.42,Math.min(59.58+coastRise689(x),row.z+row.dx*u));
 // Keep the lower ribbon underneath the bridge instead of stretching
 // its verge onto the upper ramp when it passes a retaining wall.
 const lower=!row.high&&Math.abs(row.x+153)<12&&Math.abs(row.z-30)<10;
 return [x,lower?0:floor(x,z,row.high),z]
}
function road(kit,rows){
 const positions=[],uv=[],colors=[],indices=[],shine=[];
 function vertex(x,y,z,u,v,opacity=1,shade=1){
  positions.push(x,y,z);uv.push(u,v);colors.push(shade,shade,shade,opacity);
  shine.push(pool(x,y,z))
 }
 let distance=0;
 for(let i=0;i<rows.length;i++){
  const p=rows[i],prev=rows[i-1];
  if(prev)distance+=Math.hypot(p.x-prev.x,p.z-prev.z);
  p.distance=distance
 }
 const bands=[-1.43,-1.31,-1.21,-1.12,-1.06,-1,-.93,-.866,-.774,-.68,-.51,-.34,0,.34,.51,.68,.774,.866,.93,1,1.06,1.12,1.21,1.31,1.43],n=bands.length;
 for(const [i,s] of rows.entries()){
  const start=positions.length/3;
  for(const u of bands){
   const k=Math.abs(u),f=s.distance/distance;
   // The loose, banked shoulder extends to the foot of the raised berm,
   // never over the separate passing lane or the timber bridge sides.
   // Keep the inside edge clear of folds at tight hairpins.
   const sign=Math.sign(u),outside=u*(s.z-30)>0;
   const expand=outside&&!s.high?(s.x< -170?1:smooth(saturate((s.x+101)/5))):0;
   const nx=-s.dz*sign,nz=s.dx*sign;
   const roomX=Math.abs(nx)<1e-6?Infinity:((nx>0?bermEdge:-259.52)-s.x)/nx;
   const roomZ=Math.abs(nz)<1e-6?Infinity:((nz>0?59.58+coastRise689(s.x):.42)-s.z)/nz;
   const extra=Math.max(0,Math.min(.43*expand,Math.min(roomX,roomZ)/s.width-1));
   const ext=k<=1?k:1+(k-1)*extra/.43;
   const [x,y,z]=offset(s,s.width*sign*ext);
   const fade=s.high?1:Math.max(smooth(saturate((1-ext)*7)),smooth(saturate(y*24)));
   const shade=.943+.063*Math.sin(tau*f*3+u)+.045*Math.cos(tau*f*11+u*2);
   vertex(x,y+.019,z,(1+sign*ext/1.43)/2,23*f,fade,shade)
  }
  if(i&&!s.skip)for(let j=start;j<start+n-1;j++)indices.push(j-n,j-n+1,j,j-n+1,j+1,j)
 }
 // Keep the access road on the garage side, feathering its crown into
 // the outside of the last turn. Never lay texture over the garage slab.
 const start=positions.length/3;
 for(let i=0;i<=27;i++)for(let j=-6;j<=6;j++){
  // Match the striped bay at the start. Fade the outer shoulder
  // beyond the usable lane instead of cutting a hard edge in the sand.
  const k=j/6,t=i/27,width=1.31+(pitRadius+.4-1.31)*smooth(saturate(t*7));
  const [x,z]=pitCurve(t,width*k);
  vertex(x,floor(x,z)+.056,z,(1+k/1.43)/2,1.14*t,saturate(6*(1-Math.abs(k)))*saturate(i/1.4)*saturate((27-i)/5))
 }
 for(let i=0;i<27;i++)for(let j=0;j<12;j++){
  const u=start+13*i+j;indices.push(u,u+1,u+13,u+1,u+14,u+13)
 }
 const geometry=new T.BufferGeometry();
 for(const [key,values,n] of [['position',positions,3],['color',colors,4],['uv',uv,2],['pool',shine,1]])
  geometry.setAttribute(key,new T.BufferAttribute(new Float32Array(values),n));
 geometry.setIndex(indices);geometry.computeVertexNormals();
 return sections751(geometry,rows,n,start,dirtMaterial(kit),avatarFinish().material)
}
// Lay the circuit in a few long lengths. Lengths behind the camera are
// skipped, and distant ones join every fourth row. The full rows at each end
// always stay, so neighbours meet exactly at any distance.
function sections751(full,rows,n,start,material,atlas){
 const group=new T.Group(),length=300,step=4,far=44,point=new T.Vector3();
 group.name='Rutted sand • figure-eight circuit';
 const cut=index=>{
  const g=new T.BufferGeometry();
  for(const k in full.attributes)g.setAttribute(k,full.attributes[k]);
  g.setIndex(index);
  const box=new T.Box3();
  for(const i of index)box.expandByPoint(point.fromBufferAttribute(full.attributes.position,i));
  g.boundingBox=box;g.boundingSphere=box.getBoundingSphere(new T.Sphere());
  return g
 };
 const add=(near,light)=>{
  if(!near.length)return;
  const detail=cut(near),distant=light&&light.length<near.length?cut(light):null,mesh=new T.Mesh(detail,material);
  mesh.name='Rutted sand';mesh.userData.near751=detail;mesh.castShadow=false;mesh.receiveShadow=true;
  const {center,radius}=detail.boundingSphere;
  mesh.onBeforeRender=(renderer,scene,camera)=>{
   material.userData.trackNight.value=saturate((atlas.emissiveIntensity-.19)/1.32);
   if(!distant)return;
   if(!camera.isPerspectiveCamera){mesh.geometry=detail;return}
   const gap=(point.setFromMatrixPosition(camera.matrixWorld).distanceTo(center)-radius)/Math.max(1,camera.zoom||1);
   mesh.geometry=gap>far-(mesh.geometry===distant?4:0)?distant:detail
  };
  if(distant)detail.addEventListener('dispose',()=>distant.dispose());
  group.add(mesh)
 };
 const quad=(out,a,b)=>{for(let j=0;j<n-1;j++)out.push(a*n+j,a*n+j+1,b*n+j,a*n+j+1,b*n+j+1,b*n+j)};
 for(let from=0;from<rows.length-1;from+=length){
  const to=Math.min(rows.length-1,from+length),near=[],light=[];
  let held=from;
  for(let i=from+1;i<=to;i++){
   // A gap in the route stays open at every distance.
   if(rows[i].skip){if(held<i-1)quad(light,held,i-1);held=i;continue}
   quad(near,i-1,i);
   // Follow the bridge ends and the crossing row by row.
   const bridge=rows[i].high!==rows[i-1].high;
   if(bridge&&held<i-1){quad(light,held,i-1);held=i-1}
   if(bridge||i-held>=step||i===to){quad(light,held,i);held=i}
  }
  add(near,light)
 }
 const spur=[];for(const i of full.index.array)if(i>=start)spur.push(i);
 add(spur);
 full.dispose();
 return group
}
function upright(b){
 b.box(0,.081,0,.497,.189,.495,'stone:#dccaa1');
 b.box(0,.194,0,.42,.063,.429,oak);

 b.box(0,1.99,0,.294,4.04,.29,timber);
 b.box(0,1.98,0,.31,2.99,.197,pine);
 b.box(0,.28,0,.36,.56,.36,iron);
 for(const y of [.52,2.54,3.75])b.box(0,y,0,.344,.094,.345,brass);
 for(const dir of [-1,1]){
  b.box(dir*.32,.63,0,.132,1.37,.145,oak,0,0,dir*.49);
  b.box(dir*.64,.088,0,.19,.176,.22,iron);
  b.tube(dir*.16,2.57,0,dir*.16,3.27,-.83,.084,.084,iron,6)
 }
 // Emissive lens in a metal hood. No dynamic light or shadow pass.
 b.box(0,4.02,0,.41,.092,.41,iron);
 b.tube(0,4.064,0,0,4.245,0,.135,.125,'glow:#ffd178');
 b.tube(0,4.245,0,0,4.295,0,.159,.119,iron)
}

function arch(b){
 const x=0,z=0;
 for(const s of both)b.repeat('ATV gantry post',x+s*line,0,z,s*Math.PI/2,upright);
 b.box(x,3.57,z,line*2,.703,.18,timber);
 for(const y of [3.196,3.94])b.box(x,y,z,line*2+.48,.091,.258,orange);
 for(let i=0;i<20;i++)for(let j=0;j<2;j++){
  const v=x-line+line*(i+.5)/10,mat=(i+j)%2?ink:ivory;
  b.box(v,3.4+.32*j,z,line/10,.32,.206,mat);
  const mark=(u,V)=>[u,.035,V];
  const l=z+j*.32-.16,r=l+.32;
  b.quad(mark(v-line/20,l),mark(v-line/20,r),mark(v+line/20,r),mark(v+line/20,l),mat)
 }
 for(const s of both){
  b.box(x,3.57,z+s*.139,3.67,.815,.065,ink);
  b.sign('FINISH',x,3.57,z+s*.178,3.64,.785,'#15354b','#fff1c7',s<0?Math.PI:0)
 }
}

function flag(b){
 const ring=(low,high,r,R,m)=>b.tube(0,low,0,0,high,0,r,R,m,7);
 ring(-.02,.71,.118,.097,oak);
 ring(.54,.61,.113,.111,ivory);
 ring(.68,1.84,.069,.047,ivory);
 ring(.65,.786,.106,.09,orange);
 ring(1.806,1.86,.072,.057,brass);
 // A sewn hoist, two colour bands and a slightly folded fly. Point
 // outwards from the usable lane, so both gate posts stay easy to spot.
 const cloth=(u,v)=>{
  const out=u*.91+.044,bend=.126*Math.sin(6.5*u)+u*.24;
  return [bend,1.58+v*(1-u)*.265+.06*u+.045*Math.sin(u*7),out]
 };
 const segments=[0,.084,.3,.43,.69,1];
 const bands=['fabric:#fd9f32','fabric:#f85624','fabric:#fff5ca','fabric:#ff7323','fabric:#f85127'];
 for(let i=0;i<bands.length;i++){
  const a=segments[i],c=segments[i+1];
  if(c===1)b.tri(cloth(a,-1),cloth(c,0),cloth(a,1),bands[i]);
  else b.quad(cloth(a,-1),cloth(c,-1),cloth(c,1),cloth(a,1),bands[i])
 }
}

function verge(b){
 const random=randomStream(518);
 const leaf=['leaf:#719746','leaf:#abcd54','leaf:#508649','leaf:#d3c762','leaf:#8fbb48'];
 b.ball(0,-.032,0,.561,.113,.416,'sand:#ecc889',7);
 // Creased tapered blades with individual bends and a few taller seed heads.
 for(let j=0;j<3;j++){
  const X=random()*.66-.33,Z=random()*.55-.275,size=.25+random()*.38;
  for(let k=0;k<8;k++){
   const a=k*2.4+random()*.7,u=Math.cos(a),v=Math.sin(a),h=size*(.48+random()*.65);
   const w=.023+random()*.022,reach=h*(.33+random()*.54);
   const p=(t,y,offset)=>[X+u*t-v*offset,y,Z+v*t+u*offset];
   const l=p(reach*.36,h*.73,-w),r=p(reach*.36,h*.73,w);
   const mat=leaf[Math.floor(random()*leaf.length)];
   b.quad(p(.046,-.014,-w*.72),p(.046,-.014,w*.72),r,l,mat);
   b.tri(l,r,p(reach,h,0),mat)
  }
  if(j===1&&random()<.68){
   b.tube(X,0,Z,X+.095,size+.135,Z,.012,.007,leaf[0],4);
   b.tube(X+.095,size+.12,Z,X+.131,size+.25,Z,.036,.012,'leaf:#eabf60',5)
  }
 }
 for(let j=0;j<2;j++){
  const r=.068+.113*random();
  b.ball(random()*1.18-.59,.016,random()*.88-.44,r,r*.55,r*.77,j?'stone:#d5ae82':'stone:#a48466',5)
 }
}

function stake(b){
 b.tube(0,-.025,0,0,.68,0,.118,.097,oak,7);
 b.tube(0,.478,0,0,.554,0,.108,.106,ivory,7);
 b.tube(0,.564,0,0,.637,0,.106,.104,orange,7)
}

function beam(b,A,B,h,w,tint){
 const [x,y,z]=A,[X,Y,Z]=B,dx=X-x,dy=Y-y,dz=Z-z;
 b.box((X+x)/2,(Y+y)/2,(Z+z)/2,Math.hypot(dx,dy,dz),h,w,tint,0,-Math.atan2(dz,dx),Math.atan2(dy,Math.hypot(dx,dz)))
}
const at=(u,v,y)=>{
 const [x,z]=bridgeXZ(u,v);
 return [x,y??floor(x,z,true),z]
};
const cap=(u,v,h)=>{const p=at(u,v);p[1]+=h;return p};
function bridge(b){
 // Heavy sills and transverse joists carry the 8.4 m roadway. The
 // swept lane below has 3.20 m headroom even under the centre girder.
 b.caster(true);
 beam(b,at(-6,0,3.759),at(6,0,3.759),.184,8.36,timber);
 for(const v of [-3.833,-1.871,0,1.871,3.833])beam(b,at(-6,v,3.487),at(6,v,3.487),.36,.311,timber);
 for(const side of both){
  const u=side*5.5;
  beam(b,at(u,-4.24,3.127),at(u,4.24,3.127),.367,.482,oak);
  for(const end of both){
   const v=end*3.85;
   const [x,,z]=at(u,v);
   b.box(x,1.48,z,.423,2.97,.424,timber,0,bridgeAngle);
   b.caster(false);
   b.box(x,.239,z,.563,.484,.567,'stone:#d6b085',0,bridgeAngle);
   for(const y of [.479,2.423,2.741])b.box(x,y,z,.475,.122,.473,iron,0,bridgeAngle);
   beam(b,at(u,v,1.691),at(u,v-end*1.102,2.977),.202,.214,oak);
   beam(b,at(u,v,1.705),at(u-side*1.568,v,3.395),.157,.187,oak);
   b.caster(true)
  }
 }
 b.caster(false);
 const rows=[-bridgeJump.start,-bridgeJump.lip,bridgeJump.lip,bridgeJump.start];
 for(let range=1;range<rows.length;range++){
  const start=rows[range-1],end=rows[range],length=Math.ceil((end-start)*3.4);
  for(let j=0;j<length;j++){
   const u=start+(end-start)*j/length,U=start+(end-start)*(j+1)/length;
   const from=deck(u)-.008,to=deck(U)-.008;
   b.quad(at(u,-4.21,from),at(U,-4.21,to),at(U,4.21,to),at(u,4.21,from),[oak,pine,'wood:#bc7e43','wood:#df9d63'][j%4]);
   for(const side of both){
    const v=4.21*side;
    b.quad(at(u,v,3.84),at(U,v,3.84),at(U,v,to),at(u,v,from),timber)
   }
  }
 }
 for(const s of both){
  const v=4.05*s;
  // The elevated approaches retain the sculpted dirt with timber
  // cribbing. Every top rail samples the same bank as a wheel.
  for(const side of both){
   const term=side*6;
   if(s===1)b.quad(at(term,-4.195,-.028),at(term,4.195,-.028),at(term,4.195,3.882),at(term,-4.195,3.882),soil);
   for(let j=0;j<17;j++){
    const u=side*(6+10.7*j/17),U=side*(6+10.7*(j+1)/17);
    const p=at(u,s*4.19),q=at(U,s*4.19);
    b.quad(at(u,s*4.19,-.023),at(U,s*4.19,-.023),q,p,soil);
    for(const h of [.93,.682,.446,.194]){
     if(p[1]*h<.078)continue;
     beam(b,at(u,s*4.223,h*p[1]),at(U,s*4.223,h*q[1]),.124,.115,(h>.8||h<.2)?timber:oak)
    }
    if(j%3===0&&p[1]>.265){
     const [x,,z]=at(u,s*4.254);
     b.box(x,p[1]*.5,z,.209,p[1],.19,timber,0,bridgeAngle);
     b.box(x,p[1]-.169,z,.225,.091,.216,iron,0,bridgeAngle)
    }
   }
  }
  for(let i=0;i<=16;i++){
   const u=-15.08+i*1.885;
   const [x,y,z]=at(u,v);
   b.box(x,y+.444,z,.163,.981,.18,timber,0,bridgeAngle);
   b.box(x,y+.917,z,.196,.129,.194,brass,0,bridgeAngle);
   if(!(i%2))b.box(x,y+.99,z,.133,.034,.132,lit,0,bridgeAngle);
   if(!i)continue;
   for(let j=0;j<3;j++){
    const a=u-(j+1)*1.885/3,c=u-j*1.885/3;
    for(const h of [.17,.503,.879])beam(b,cap(a,v,h),cap(c,v,h),h<.2?.199:.119,.154,h>.8?pine:h<.2?orange:oak)
   }
  }
  // A short checked banner runs down each side. No overhead arch in
  // the lower tunnel that could catch an airborne rider's head.
  for(const end of both){
   const a=end*5.26,k=end*1.382;
   for(let i=0;i<13;i++)for(let j=0;j<2;j++){
    const u=a+(k-a)*i/13,U=u+(k-a)/13;
    const p=(w,t)=>at(w,s*4.248,3.725+.328*t-.22*Math.sin(Math.PI*(w-a)/(k-a)));
    b.quad(p(u,j),p(U,j),p(U,j+1),p(u,j+1),(i+j)%2?'fabric:#fff5d5':'fabric:#222c3a')
   }
  }
  for(const u of [-5.2,0,5.2]){
   const point=(d,h)=>at(u+d,v*.907,h);
   beam(b,point(-.48,3.314),point(.48,3.314),.051,.113,lit)
  }
 }
}
function flood(p){
 p.box(0,2.635,0,.206,5.324,.207,oak);
 p.box(0,.296,0,.27,.633,.27,iron);
 for(const y of [.62,4.508,5.184])p.box(0,y,0,.23,.116,.227,brass);
 p.box(0,5.301,0,1.83,.165,.209,timber);
 for(const s of both){
  p.box(.386*s,4.858,0,.132,1.108,.112,timber,0,0,-s*.786);
  const x=.486*s;
  p.box(x,5.552,.121,.765,.477,.216,iron,.481);
  p.box(x,5.484,.256,.695,.378,.119,zinc,.481);
  p.box(x,5.459,.312,.626,.313,.098,lit,.481);
  for(const d of [-.104,.104])p.box(x+d,5.427,.37,.02,.325,.021,iron,.481);
  p.box(x,5.718,.325,.825,.044,.344,ink,.481)
 }
}
function markJump(b,r){
 // Chevron paint beds into the moulded earthen lip, never a second ramp.
 const {x,z,length,dx,dz,runout}=r,tint='paint:#fff0b6',yaw=-Math.atan2(dz,dx);
 const spot=(u,v,h=0)=>{
  const a=x+u*dx-v*dz,c=z+u*dz+v*dx;
  return [a,floor(a,c)+h,c]
 };
 for(const t of [.68,1.86,length-.871]){
  for(const side of both)for(let i=0;i<6;i++){
   const p=(k,d)=>spot(t+d-.121*k,side*.301*k,.059);
   b.quad(p(i,0),p(i,.251),p(i+1,.251),p(i+1,0),tint)
  }
 }
 for(const k of both)for(const u of [0,length,length+2.5,length+runout]){
  b.repeat('Tabletop stake',...spot(u,k*4.88),yaw,stake)
 }
 for(let j=-14;j<=14;j++)b.box(...spot(length,j*.274,.029),.114,.02,.265,j%2?orange:tint,0,yaw)
}
function markers(b,rows){
 const random=randomStream(291);
 for(const r of ramps518)markJump(b,r);
 for(const [x,z,u,v] of lamps)b.repeat('Twin floodlights',x,floor(x,z,true),z,Math.atan2(u-x,v-z),flood);
 for(let i=1;i<gates.length;i++){
  const [u,v]=gates[i];
  let best=Infinity,center;
  for(const row of rows){
   if(i===14&&row.high)continue;
   const score=(row.x-u)**2+(row.z-v)**2;
   if(score<best){best=score;center=row}
  }
  const t=undefined;
  for(const k of both){
   const {dx,dz,width}=center;
   const [x,y,z]=offset(center,k*(width-.32));
   b.repeat('ATV gate flag',x,t??y,z,Math.atan2(-k*dz,k*dx),flag)
  }
 }
 let edge=2.712,centre=1.63;
 for(const q of rows){
  const d=q.distance;
  if(d>=edge){
   edge=d+3.855;
   for(const s of both){
    const [x,y,z]=offset(q,s*(q.width-.29));
    const [u,v]=bridgeUV(x,z);
    if(Math.abs(v)<4.42&&Math.abs(u)<16.66||Math.abs(v)<6.65&&Math.abs(u)<5.95||
      ramps518.some(r=>nearLip689(r,x,z,.7))||beside(entry,x,z,line+.372))continue;
    const top=.57+.193*random();
    b.repeat('ATV boundary stake',x,y,z,random()*tau,stake,[1,top/.68,1]);
    const [X,Y,Z]=offset(q,s*(q.width+.37+random()*.789));
    if(Y<.116&&Z>.86&&Z<59.14+coastRise689(X)&&X< -76.6)b.repeat('ATV grass tuft',X,Y,Z,random()*tau,verge,.71+.31*random())
   }
  }
  if(d>=centre){
   centre=d+2.842;
   if(ramps518.some(r=>nearLip689(r,q.x,q.z,.73))||q.skip)continue;
   const p=(u,v)=>{
    const x=q.x+q.dx*u-q.dz*v,z=q.z+q.dz*u+q.dx*v;
    return [x,floor(x,z,q.high)+.052,z]
   };
   b.quad(p(-.49,-.061),p(-.49,.058),p(.49,.059),p(.49,-.06),'paint:#ffe5b3')
  }
 }
 for(const t of [.11,.155,.355,.405,.61,.655,.817,.87])for(const s of both){
  const p=(v,d)=>{const [x,z]=pitCurve(t+v,s*d);return [x,floor(x,z)+.104,z]};
  b.quad(p(0,0),p(-.018,.66),p(-.005,.66),p(.013,0),ivory)
 }
}
export function buildTrack(kit){
 const b=kit.build('Sandbar • figure-eight circuit'),rows=ribbon();
 b.caster(false);bridge(b);markers(b,rows);
 const group=b.finish(),dirt=road(kit,rows);group.add(dirt);
 const portal=kit.build('Timber jump • finish',-153,deck(0)+.06,30);arch(portal);
 const frame=portal.finish();frame.rotation.y=bridgeAngle+Math.PI/2;frame.scale.y=1.32;
 frame.position.set(-153,deck(0)+.06,30);group.add(frame);
 // The bridge planking already shares the coastal atlas. Bake the same
 // two pools on its instanced surface without a second projected plane.
 const trim=group.children.find(m=>m.geometry?.attributes.coastTile);
 if(trim){
  const base=trim.material,material=base.clone(),night={value:0};
  trim.material=material;material.userData.coastShared=true;
  material.onBeforeCompile=shader=>{
   base.onBeforeCompile(shader);
   shader.uniforms.atvNight=night;
   shader.vertexShader='varying vec3 trackWorld;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntrackWorld=(instanceMatrix*vec4(position,1.)).xyz;');
   shader.fragmentShader='uniform float atvNight;varying vec3 trackWorld;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    if(atvNight>.001 && trackWorld.y>3.84 && trackWorld.y<4.08){
     vec2 p=trackWorld.xz-vec2(-153.,30.);
     float u=abs(p.x*${C.toFixed(8)}-p.y*${S.toFixed(8)}),v=p.x*${S.toFixed(8)}+p.y*${C.toFixed(8)};
     float d=(u-5.5)*(u-5.5)+v*v;
     outgoingLight+=diffuseColor.rgb*atvNight*vec3(1.48,.835,.389)*max(0.,1.-d*.032);
    }
    #include <opaque_fragment>`)
  };
  trim.onBeforeRender=()=>{
   material.emissiveIntensity=base.emissiveIntensity;
   night.value=saturate((base.emissiveIntensity-.19)/1.32)
  };
  kit.signal?.addEventListener('abort',()=>material.dispose(),{once:true})
 }
 kit.signal?.addEventListener('abort',()=>{
  const {material}=dirt.children[0];
  for(const part of dirt.children)part.userData.near751.dispose();
  material.map.dispose();material.bumpMap.dispose();material.dispose()
 },{once:true});
 return group
}
