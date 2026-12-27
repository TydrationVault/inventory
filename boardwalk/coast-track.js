import {terrain,bridgeXZ,bridgeUV,floods as lamps} from './terrain518.js';
import {avatarFinish} from './coast-atlas.js';
import * as T from './three.js?v=18a1fb25';
import {courses,ramps518,beside} from './courses518.js';

const {gates,entry}=courses.atv;
const tau=Math.PI*2, line=3.5, shoulder=4.32;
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
 const w=384,h=768,random=randomStream(518);
 const layer=()=>{
  const c=document.createElement('canvas');c.width=w;c.height=h;
  const ctx=c.getContext('2d'),pixels=ctx.createImageData(w,h);
  const tex=new T.CanvasTexture(c);
  tex.wrapT=1000; // Three.RepeatWrapping
  tex.anisotropy=4;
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
  const tracks=[-1.92+.13*Math.sin(2*angle+1.2),drift,1.97+.18*Math.sin(angle+.7)];
  for(let x=0;x<w;x++){
   const k=y*w+x,i=k*4,u=((x+.5)/w-.5)*2*shoulder;
   const a=wash[k],b=clods[k],c=chips[k],dust=random()-.5;
   const edge=Math.abs(u)+a*.23+b*.13+c*.08+dust*.21;
   const sand=smooth(saturate((edge-2.62)/1.59));

   let rut=0,ridge=0,tread=0;
   for(let j=0;j<3;j++){
    const lane=u-tracks[j]+b*.016+c*.008;
    const across=Math.abs(lane)-.555, d=Math.abs(across);
    if(d>.36)continue;
    const pressure=j===1?1:.68+.21*a;
    const grip=saturate((.18-d)*20);
    // Staggered herringbone impressions, with shallow displaced ridges.
    const lug=(y/12+Math.abs(across)*3.8+(across>0?.18:0)+j*.31+2)%1;
    tread+=grip*pressure*saturate((.26-Math.abs(lug-.5))*12);
    rut+=pressure*smooth(saturate((.32-d)/.26));
    ridge+=pressure*saturate(1-Math.abs(.21-d)*14)
   }
   const grit=11*a+9*b+8*c+26*dust+ridge*12-rut*26-tread*21;
   rgb[i]=179+grit+55*sand;rgb[i+1]=112+grit*.87+86*sand;rgb[i+2]=68+grit*.67+68*sand;
   rgb[i+3]=255;
   rg[i]=133+15*a+19*b+17*c+28*dust-45*rut-51*tread+32*ridge;
   rg[i+1]=235+9*b+14*dust-56*rut-18*tread;rg[i+3]=255
  }
 }
 // Stamp small rounded aggregate into all three channels together, including
 // a darker rim at the contact point. Wrap stamps that cross the tile seam.
 for(let j=0;j<1850;j++){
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
const diagonal=Math.SQRT1_2;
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

// Cubic transitions join the exact surveyed jump axes, the diagonal
// underpass and the banked approach. Store both visits to the same X/Z.
function ribbon(){
 const data=[];
 function row(x,z,dx,dz,high=false,width=4.36,skip=false){
  const n=Math.hypot(dx,dz);
  data.push({x,z,dx:dx/n,dz:dz/n,high,width,skip})
 }
 function bend([x,z],[dx,dz],steps){
  const a=data.at(-1),r=Math.hypot(x-a.x,z-a.z)*.399;
  const A=[a.x,a.z],B=[a.x+r*a.dx,a.z+r*a.dz],C=[x-r*dx,z-r*dz],D=[x,z];
  for(let i=1;i<=steps;i++){
   const u=i/steps,t=1-u;
   const pos=k=>t*t*t*A[k]+3*u*t*t*B[k]+3*u*u*t*C[k]+u*u*u*D[k];
   // Blend shoulder normals between gates. This keeps the inner verge
   // broad and smooth through the tighter banked corners.
   row(pos(0),pos(1),a.dx*t+u*dx,a.dz*t+u*dz,false,a.width*t+4.36*u)
  }
 }
 function bridge(u,skip=false){
  row(...bridgeXZ(u,0),-diagonal,diagonal,true,4.2,skip)
 }
 function table(r){
  const sections=[[-107,r.x,12],[r.x,r.lip,15],[r.lip,r.lip+2.5,6],[r.lip+2.5,-92,15],[-92,-89,7]];
  for(const [x,X,n] of sections)for(let j=1;j<=n;j++)row(x+(X-x)*j/n,r.z,1,0)
 }
 const sw=[-diagonal,diagonal],nw=[-diagonal,-diagonal];
 row(...gates[0],0,1);
 bend(bridgeXZ(16.7,0),sw,16);
 Object.assign(data.at(-1),{high:true,width:4.2});
 for(let j=1;j<=29;j++)bridge(16.7-10.7*j/29);
 bridge(-6,true);
 for(let j=1;j<=29;j++)bridge(-6-10.7*j/29);
 bend(gates[4],[0,1],17);
 bend(gates[5],[1,0],32);
 table(ramps518[0]);
 bend(gates[8],[0,-1],32);
 bend(gates[9],nw,26);
 for(let j=1;j<=32;j++)row(-89-j*18/32,39-j*18/32,...nw);
 bend(gates[12],[0,-1],26);
 bend(gates[13],[1,0],32);
 table(ramps518[1]);
 bend(gates[0],[0,1],32);
 return data
}
function offset(row,u){
 const x=Math.max(-120,Math.min(-76.17,row.x-row.dz*u));
 const z=Math.max(.42,Math.min(59.58,row.z+row.dx*u));
 return [x,floor(x,z,row.high),z]
}
// Cubic easement from the pickup mat through the open side of the gantry.
function pitCurve(t,d=0){
 const [x,z]=entry[0],[X,Z]=gates[0],a=1-t;
 const u=a*a*a*x+3*a*a*t*(x-4)+t*t*(3*a+t)*X,v=z+(Z-z)*t*t*t;
 const dx=-12*a*a+6*a*t*(X-x+4),dz=3*t*t*(Z-z),r=Math.hypot(dx,dz);
 return [u-d*dz/r,v+d*dx/r]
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
   const expand=smooth(saturate((Math.abs(s.z-30)-12)/3))*smooth(saturate((Math.abs(s.x+98)-7.44)/2.18));
   const ext=k<=1?k:1+(k-1)*expand;
   const [x,y,z]=offset(s,s.width*Math.sign(u)*ext);
   const fade=s.high?1:saturate((1-ext)*11+Math.min(.99,32*y)+Math.max(0,ext-1)*11*saturate(32*y));
   const shade=.943+.063*Math.sin(tau*f*3+u)+.045*Math.cos(tau*f*11+u*2);
   vertex(x,y+.019,z,(Math.min(1,Math.max(-1,u))+1)/2,10*f,fade,shade)
  }
  if(i&&!s.skip)for(let j=start;j<start+n-1;j++)indices.push(j-n,j-n+1,j,j-n+1,j+1,j)
 }
 // Keep the access road on the garage side, feathering its crown into
 // the outside of the last turn. Never lay texture over the garage slab.
 const start=positions.length/3;
 for(let i=0;i<=27;i++)for(let j=-6;j<=6;j++){
  const k=j/6,t=i/27,[x,z]=pitCurve(t,(1.58+.92*t)*k);
  vertex(x,floor(x,z)+.056,z,(k+1)/2,.75*t,saturate(4*(1-Math.abs(k)))*saturate(i/4)*saturate((27-i)/9))
 }
 for(let i=0;i<27;i++)for(let j=0;j<12;j++){
  const u=start+13*i+j;indices.push(u,u+1,u+13,u+1,u+14,u+13)
 }
 const geometry=new T.BufferGeometry();
 for(const [key,values,n] of [['position',positions,3],['color',colors,4],['uv',uv,2],['pool',shine,1]])
  geometry.setAttribute(key,new T.BufferAttribute(new Float32Array(values),n));
 geometry.setIndex(indices);geometry.computeVertexNormals();
 const mesh=new T.Mesh(geometry,dirtMaterial(kit)),atlas=avatarFinish().material;
 mesh.onBeforeRender=()=>{mesh.material.userData.trackNight.value=saturate((atlas.emissiveIntensity-.19)/1.32)};
 mesh.name='Rutted sand • figure-eight circuit';mesh.castShadow=false;mesh.receiveShadow=true;
 return mesh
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
 const [x,z]=gates[0];
 for(const s of both)b.repeat('ATV gantry post',x+s*line,0,z,s*Math.PI/2,upright);
 b.box(x,3.57,z,line*2,.703,.18,timber);
 for(const y of [3.196,3.94])b.box(x,y,z,line*2+.48,.091,.258,orange);
 for(let i=0;i<20;i++)for(let j=0;j<2;j++){
  const v=x-line+line*(i+.5)/10,mat=(i+j)%2?ink:ivory;
  b.box(v,3.4+.32*j,z,line/10,.32,.206,mat);
  const mark=(u,V)=>[u,floor(u,V)+.054,V];
  const l=z+j*.32-.16,r=l+.32;
  b.quad(mark(v-.175,l),mark(v-.175,r),mark(v+.175,r),mark(v+.175,l),mat)
 }
 for(const s of both){
  b.box(x,3.57,z+s*.139,3.67,.815,.065,ink);
  b.sign('START / FINISH',x,3.57,z+s*.178,3.64,.785,'#15354b','#fff1c7',s<0?Math.PI:0)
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
   b.box(x,1.48,z,.423,2.97,.424,timber,0,-Math.PI/4);
   b.caster(false);
   b.box(x,.239,z,.563,.484,.567,'stone:#d6b085',0,-Math.PI/4);
   for(const y of [.479,2.423,2.741])b.box(x,y,z,.475,.122,.473,iron,0,-Math.PI/4);
   beam(b,at(u,v,1.691),at(u,v-end*1.102,2.977),.202,.214,oak);
   beam(b,at(u,v,1.705),at(u-side*1.568,v,3.395),.157,.187,oak);
   b.caster(true)
  }
 }
 b.caster(false);
 for(let j=0;j<36;j++){
  const u=-6+(j+.5)/3;
  beam(b,at(u,-4.2,3.893),at(u,4.2,3.893),.073,.326,[oak,pine,'wood:#bc7e43','wood:#df9d63'][j%4])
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
     b.box(x,p[1]*.5,z,.209,p[1],.19,timber,0,-Math.PI/4);
     b.box(x,p[1]-.169,z,.225,.091,.216,iron,0,-Math.PI/4)
    }
   }
  }
  for(let i=0;i<=16;i++){
   const u=-15.08+i*1.885;
   const [x,y,z]=at(u,v);
   b.box(x,y+.444,z,.163,.981,.18,timber,0,-Math.PI/4);
   b.box(x,y+.917,z,.196,.129,.194,brass,0,-Math.PI/4);
   if(!(i%2))b.box(x,y+.99,z,.133,.034,.132,lit,0,-Math.PI/4);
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
 const {x,z,lip}=r,tint='paint:#fff0b6';
 for(const t of [x+.89,x+2.13,lip-.981]){
  for(const side of both)for(let i=0;i<6;i++){
   const p=(k,d)=>{
    const a=t+d-.121*k,c=z-side*.301*k;
    return [a,floor(a,c)+.055,c]
   };
   b.quad(p(i,0),p(i,.251),p(i+1,.251),p(i+1,0),tint)
  }
 }
 for(const s of both)for(const u of [x,lip,lip+2.5,-92]){
  const Z=z+s*3.897;
  b.repeat('Tabletop stake',u,floor(u,Z),Z,Math.PI/2,stake)
 }
 for(let j=-10;j<=10;j++){
  const Z=z+j*.274;
  b.box(lip,floor(lip,Z)+.029,Z,.114,.02,.265,j%2?orange:tint)
 }
}
function markers(b,rows){
 const random=randomStream(291);
 for(const r of ramps518)markJump(b,r);
 for(const [x,z,u,v] of lamps)b.repeat('Twin floodlights',x,floor(x,z,true),z,Math.atan2(u-x,v-z),flood);
 for(let i=1;i<gates.length;i++){
  const [x,z]=gates[i],[a,c]=gates[i-1],[X,Z]=gates[(i+1)%gates.length];
  const length=Math.hypot(X-a,Z-c);
  for(const k of both){
   const dx=-k*(Z-c)/length,dz=k*(X-a)/length;
   const A=x+dx*3.809,C=z+dz*3.809;
   b.repeat('ATV gate flag',A,floor(A,C,i<4),C,Math.atan2(dx,dz),flag)
  }
 }
 let edge=2.712,centre=1.63;
 for(const q of rows){
  const d=q.distance;
  if(d>=edge){
   edge=d+3.855;
   for(const s of both){
    const [x,y,z]=offset(q,s*3.958);
    const [u,v]=bridgeUV(x,z);
    if(Math.abs(v)<4.42&&Math.abs(u)<16.66||Math.abs(v)<6.65&&Math.abs(u)<5.95||
      Math.abs(Math.abs(z-30)-24)<4.415&&x> -105.5&&x< -91||beside(entry,x,z,line+.372))continue;
    const top=.57+.193*random();
    b.repeat('ATV boundary stake',x,y,z,random()*tau,stake,[1,top/.68,1]);
    const [X,Y,Z]=offset(q,s*(4.782+random()*.789));
    if(Y<.116&&Z>.86&&Z<59.14&&X< -76.6)b.repeat('ATV grass tuft',X,Y,Z,random()*tau,verge,.71+.31*random())
   }
  }
  if(d>=centre){
   centre=d+2.842;
   if(Math.abs(Math.abs(q.z-30)-24)<1.4&&q.x> -108.3&&q.x< -90.95||q.skip)continue;
   const p=(u,v)=>{
    const x=q.x+q.dx*u-q.dz*v,z=q.z+q.dz*u+q.dx*v;
    return [x,floor(x,z,q.high)+.052,z]
   };
   b.quad(p(-.49,-.061),p(-.49,.058),p(.49,.059),p(.49,-.06),'paint:#ffe5b3')
  }
 }
 for(const t of [.21,.32,.52,.63])for(const s of both){
  const p=(v,d)=>{const [x,z]=pitCurve(t+v,s*d);return [x,floor(x,z)+.104,z]};
  b.quad(p(0,0),p(-.042,.66),p(-.012,.66),p(.03,0),ivory)
 }
}
export function buildTrack(kit){
 const b=kit.build('Sandbar • figure-eight circuit'),rows=ribbon();
 b.caster(false);arch(b);bridge(b);markers(b,rows);
 const group=b.finish(),dirt=road(kit,rows);group.add(dirt);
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
     vec2 p=trackWorld.xz-vec2(-98.,30.);
     float u=abs(p.x-p.y)*.707107,v=(p.x+p.y)*.707107;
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
  dirt.geometry.dispose();dirt.material.map.dispose();
  dirt.material.bumpMap.dispose();dirt.material.dispose()
 },{once:true});
 return group
}
