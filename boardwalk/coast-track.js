import * as T from './three.js?v=18a1fb25';
import {courses,ramps518,beside} from './courses518.js';

const {gates,entry}=courses.atv;
const tau=Math.PI*2, line=3.75, shoulder=4.32;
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
   const wear=smooth(saturate((edge-3.38)/.88));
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
   rgb[i+3]=255*(1-wear);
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
 return new kit.Standard({
  map:color.tex,bumpMap:relief.tex,bumpScale:.027,roughnessMap:relief.tex,roughness:1,
  metalness:0,vertexColors:true,transparent:true,depthWrite:true,alphaTest:.01
 })
}

// Use the same gate normals as the original race flags. Interpolate the
// two shoulders between gates so the texture follows every turn.
function station(i){
 const [x,z]=gates[i],[px,pz]=gates[(i+gates.length-1)%gates.length];
 const [nx,nz]=gates[(i+1)%gates.length],len=Math.hypot(nx-px,nz-pz);
 return {x,z,dx:(nx-px)/len,dz:(nz-pz)/len}
}
const stations=gates.map((_,i)=>station(i));
function sample(t){
 const i=Math.floor(t),u=t-i,n=stations.length;
 const a=stations[(i+n-1)%n],b=stations[i%n],c=stations[(i+1)%n],d=stations[(i+2)%n];
 const blend=k=>b[k]+.5*u*((c[k]-a[k])+u*(2*a[k]-5*b[k]+4*c[k]-d[k]+u*(3*(b[k]-c[k])+d[k]-a[k])));
 const dx=blend('dx'),dz=blend('dz'),len=Math.hypot(dx,dz);
 return {x:blend('x'),z:blend('z'),dx:dx/len,dz:dz/len}
}
function road(kit){
 const positions=[],uv=[],colors=[],indices=[];
 const [x,z]=entry[0],[X,Z]=entry[1],len=Math.hypot(X-x,Z-z);
 const dx=(X-x)/len,dz=(Z-z)/len;
 const vertex=(x,y,z,u,v,opacity=1,shade=1)=>{
  positions.push(x,y,z);uv.push(u,v);colors.push(shade,shade,shade,opacity)
 };
 const rows=[],steps=gates.length*16;
 let distance=0;
 for(let i=0;i<=steps;i++){
  const s=sample(i/16);
  if(i)distance+=Math.hypot(s.x-rows[i-1].x,s.z-rows[i-1].z);
  rows.push({...s,distance})
 }
 for(const [i,s] of rows.entries()){
  const start=positions.length/3;
  for(const u of [-1,-.75,0,.75,1]){
   const f=s.distance/distance;
   const shade=.96+.067*Math.sin(tau*f*3+u)+.045*Math.cos(tau*f*11+u*2);
   vertex(s.x-s.dz*u*shoulder,.022,s.z+s.dx*u*shoulder,(u+1)/2,8*f,1,shade)
  }
  if(i)for(let j=start;j<start+4;j++)indices.push(j-5,j-4,j,j-4,j+1,j)
 }
 // Blend the spur over the road's shoulder and fade the crossing ruts
 // before the centre line. The rental end is a feathered semicircle.
 const spur=positions.length/3;
 for(const t of [0,len*.345,len])for(const u of [-1,1])
  vertex(x+t*dx-u*dz*line,.03,z+t*dz+u*dx*line,(1+u)/2,t/16,t===len?0:1);
 for(const i of [spur,spur+2])indices.push(i,i+1,i+2,i+1,i+3,i+2);
 const hub=positions.length/3;
 vertex(x,.03,z,.5,0);
 for(const r of [.71,1])for(let i=0;i<=20;i++){
  const a=i*Math.PI/20,s=Math.sin(a)*r,c=Math.cos(a)*r,k=positions.length/3;
  vertex(x-line*(dx*s+dz*c),.03,z+line*(dx*c-dz*s),(1+c)/2,-s*line/16,r===1?0:1);
  if(i&&r<1)indices.push(hub,k,k-1);
  if(i&&r===1)indices.push(k-22,k-21,k,k-22,k,k-1)
 }
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(positions),3));
 geometry.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2));
 geometry.setAttribute('color',new T.BufferAttribute(new Float32Array(colors),4));
 geometry.setIndex(indices);geometry.computeVertexNormals();
 const mesh=new T.Mesh(geometry,dirtMaterial(kit));
 mesh.name='Rutted sand • ATV circuit and access';mesh.castShadow=false;mesh.receiveShadow=true;
 return mesh
}

// Deck coordinates follow the ramp equation in ride518, including the
// reversed heading of the return jump. Recess the frame below that plane.
function jump(b,{x,z,side,length,height,width,lip}){
 const half=width/2,angle=side*Math.atan2(height,length),slope=Math.hypot(length,height);
 const deck=(u,v,rise=.04)=>[x+side*u,rise+u*height/length,z+v];
 const tread=(u,v,dy,l,h,w,m)=>b.box(...deck(u,v,dy),l,h,w,m,0,0,angle);
 const face=lip-side*.09;
 b.caster(true);
 b.box(face,.61,z,.14,1.15,width-.12,timber);
 for(const v of [-half+.14,0,half-.14]){
  tread(length/2,v,-.145,slope-.11,.19,.21,timber);
  b.box(face,.55,z+v,.18,1.1,.19,timber)
 }
 const count=17;
 for(let i=0;i<count;i++){
  const u=length*(i+.5)/count;
  tread(u,0,-.016,slope/count-.012,.104,width,[pine,oak,pine,'wood:#c3894c'][i%4])
 }
 b.caster(false);
 for(let i=0;i<6;i++)b.box(lip-side*.022,.124+i*.187,z,.042,.176,width-.2,i%2?oak:pine);
 // The two fasteners on each plank are one instance. The return jump
 // turns that same pair around so the heads follow the reversed slope.
 const nails=part=>{
  const p=(u,v)=>[u,u*height/length,v];
  for(const v of [.22-half,half-.22])
   part.quad(p(-.024,v-.024),p(-.024,v+.024),p(.024,v+.024),p(.024,v-.024),iron)
 };
 for(let i=0;i<count;i++)
  b.repeat('ATV tread studs',...deck(length*(i+.5)/count,0),side<0?Math.PI:0,nails);
 for(const s of [-1,1]){
  const v=(half-.12)*s;
  for(const u of [1.13,2.46,3.8]){
   const y=u*height/length-.108;
   b.box(x+side*u,y/2,z+v,.16,y,.18,oak);
   b.box(x+side*u,.067,z+v,.2,.134,.22,iron)
  }
  // Adjacent braces share one through bolt at their common pivot.
  const brace=(a,h,c,H)=>{
   const q=(c-a)*side;
   b.box(x+side*(a+c)/2,(h+H)/2,z+v+s*.046,Math.hypot(q,H-h),.119,.11,pine,0,0,Math.atan2(H-h,q))
  };
  brace(1.13,.09,2.46,.55);brace(2.46,.55,3.8,.09);
  for(const [u,y] of [[1.13,.09],[2.46,.55],[3.8,.09]])
   b.repeat('ATV brace bolt',x+side*u,y,z+v+s*.102,s<0?Math.PI:0,braceBolt);
  tread(length/2,s*(half-.072),.024,slope,.054,.146,orange);
  for(let i=0;i<7;i++)tread((i+.5)*length/7,s*(half-.072),.055,.226,.009,.145,ivory);
  // Two high-contrast painted arrows, inset along the grain of the planks.
  for(const u of [1.9,3.05]){
   const arrow=(span,tip,back,rise,m)=>{
    const p=(a,d)=>deck(a,d*s,rise);
    b.quad(p(u-back,0),p(u+tip,0),p(u+tip-.81,span),p(u-back-.81,span),m)
   };
   arrow(1.34,.47,.076,.047,ink);arrow(1.22,.36,-.038,.053,honey)
  }
 }
 tread(length-.069,0,.047,.135,.031,width,iron);
 b.box(lip,.965,z,.032,.165,width-.08,orange);
 for(const v of [-1.56,-.52,.52,1.56])b.box(lip+side*.02,.965,z+v,.02,.165,.42,ivory)
}

function braceBolt(b){
 b.tube(0,0,0,0,0,.024,.043,.04,zinc,6)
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
 for(const s of [-1,1]){
  b.repeat('ATV gantry post',x,0,z+s*line,s<0?Math.PI:0,upright);
  b.repeat('ATV grass tuft',x-s*.19,0,z+s*(line+.37),s*.6,verge,.79)
 }
 b.box(x,3.57,z,.18,.703,line*2,timber);
 for(const y of [3.196,3.94])b.box(x,y,z,.258,.091,line*2+.48,orange);
 for(let i=0;i<20;i++)for(let j=0;j<2;j++){
  const v=z-line+line*(i+.5)/10,mat=(i+j)%2?ink:ivory;
  b.box(x,3.4+.32*j,v,.206,.32,line/10,mat);
  b.box(x+j*.32,.054,v,.32,.02,line/10,mat)
 }
 for(const s of [-1,1]){
  b.box(x+s*.139,3.57,z,.065,.815,3.67,ink);
  b.sign('START / FINISH',x+s*.178,3.57,z,3.64,.785,'#15354b','#fff1c7',s*Math.PI/2)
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

function markers(b){
 const random=randomStream(291);
 const [x0,z0]=entry[0],[x1,z1]=entry[1],len=Math.hypot(x1-x0,z1-z0);
 const u=(x1-x0)/len,v=(z1-z0)/len;
 const mark=(t,d)=>[x0+t*u-v*d,.044,z0+t*v+u*d];
 for(const t of [1.7,2.55])for(const s of [-1,1])
  b.quad(mark(t,0),mark(t+.26,0),mark(t-.14,.64*s),mark(t-.4,.64*s),ivory);
 for(const [i,g] of stations.entries()){
  for(const s of [-1,1])if(i||s>0)b.repeat('ATV gate flag',g.x-s*g.dz*line,0,g.z+s*g.dx*line,Math.atan2(-s*g.dz,s*g.dx),flag);
  const next=stations[(i+1)%stations.length];
  const length=Math.hypot(next.x-g.x,next.z-g.z);
  const count=Math.ceil(length/4.85);
  for(let j=1;j<count;j++){
   const {x,z,dx,dz}=sample(i+j/count);
   for(const s of [-1,1]){
    const X=x-s*dz*3.88,Z=z+s*dx*3.88;
    if((X>-111&&X< -101&&Z<11.5)||beside(entry,X,Z,line+.32))continue;
    const top=.56+.23*random();
    b.repeat('ATV boundary stake',X,0,Z,random()*tau,stake,[1,top/.68,1]);
    if(random()<.72){
     const offset=s*(.37+random()*.75);
     b.repeat('ATV grass tuft',X-dz*offset,0,Z+dx*offset,random()*tau,verge,.83+random()*.31)
    }
   }
  }
  // Worn ivory guide marks on sand, never on top of either jump.
  const marks=Math.ceil(length/3);
  for(let j=0;j<marks;j++){
   const {x,z,dx,dz}=sample(i+(j+.5)/marks);
   if(ramps518.some(r=>Math.abs(x-(r.x+r.lip)*.5)<r.length*.5+.58&&Math.abs(z-r.z)<r.width*.5))continue;
   const p=(u,v)=>[x+dx*u-dz*v,.034,z+dz*u+dx*v];
   b.quad(p(-.5,-.058),p(-.49,.06),p(.48,.054),p(.5,-.056),'paint:#ffe5b3')
  }
 }
}

export function buildTrack(kit){
 const b=kit.build('Sandbar • ATV circuit',0,0,0);
 arch(b);markers(b);
 for(const ramp of ramps518)jump(b,ramp);
 const group=b.finish(),dirt=road(kit);
 group.add(dirt);
 kit.signal?.addEventListener('abort',()=>{
  dirt.geometry.dispose();dirt.material.map.dispose();
  dirt.material.bumpMap.dispose();dirt.material.dispose()
 },{once:true});
 return group
}
