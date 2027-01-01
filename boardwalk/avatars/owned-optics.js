// Original Vault and Pier lens prints in the new heads' bind space, in mm.
import {ownedLensInk} from '../wardrobe.js';
import {coastOutfit} from '../coast-avatars.js';
import {fs} from './footwear-shaders.js';

const pairs=new Map([
 ['Ticket Booth Readers',['N019','rect']],
 ['Sand Dollar Specs',['N018','round']],
 ['Postcard Panorama',['N061','visor']],
 ['Moonlight Cat Eyes',['N119','catseye']],
 ['Speed Trap Shades',['N120','sport']],
 ['Equalizer Goggles',['P022','ski']],
 ['Paddleboat Specs',['P023','round']],
 ['Pier Heartbreakers',['P024','heart']],
 ['Shutter Speed Shades',['P026','round']],
 ['Neon Visor',['P066','neon']],
 ['Carnival Sunglasses',['carnival-sunglasses','carnival']],
 ['Sunkiss Heart Shades',['sunkiss-heart-shades','heart']]
]);
export function ownedFrames(profile,name){
 const pair=pairs.get(name);
 if(!pair)return null;
 const [sku,basic]=pair,premium=sku[0]==='P',value=premium&&profile?.vaultDyes21?.[sku];
 const dye=typeof value==='string'&&/^#[a-f\d]{6}$/i.test(value)?value:null;
 return {sku,basic,name,slot:'glasses',color:dye||'',dye,mountFrames}
}

// Only the flat ink is shared. The glass and moving fittings belong to one wearer.
// The two unprinted GLBs use gradient glass and banks of hard enamel
// swatches instead of the Pier art projection. Retain their UV colors.
function enamel(neon){
 const canvas=document.createElement('canvas');canvas.width=256;canvas.height=256;
 const c=canvas.getContext('2d'),gradient=neon?c.createLinearGradient(0,0,256,0):c.createLinearGradient(0,0,0,224);
 const stops=neon?['240846','1a0a47','1d1162','162b72','214691','1e2d77','331983','451584','6414a5']:
  ['27196b','302380','392d96','4337ac','3057b9','1a79c5','049cd1','0abad8','16d6de','23f3e4','34fae2','46f9dd','59f9d7'];
 stops.forEach((hex,i)=>gradient.addColorStop(i/(stops.length-1),'#'+hex));
 c.fillStyle=gradient;c.fillRect(0,0,256,236);
 if(neon){
  // Stepped enamel bands on the original visor, seen through smoke glass.
  const spectrum=['3c0d78','350c71','2c0f6c','24146e','1f1969','192677','1b3389','193e8a','1b3889','1b2d78','24207a','291773','381275','441181','4a128b','551298'];
  spectrum.forEach((color,i)=>{c.fillStyle='#'+color;c.fillRect(i*16,0,16,232)})
 }
 const palette=neon?['101831','34faff','ff56e5','9659e9','cca5ff','14152d','b8ffff','6027ab','3296d5']:
  ['121832','242e50','344570','991c39','e83b51','ff7962','c47832','ffbc43','ffe6a1','fffbf1','087895','43dfed'];
 palette.forEach((hex,i)=>{c.fillStyle='#'+hex;c.fillRect(16*i,232,16,24)});
 return canvas
}
const inks=new Map();
function texture(T,item,far){
 const key=item.sku+(far?'/far':'');
 let entry=inks.get(key);
 if(!entry){
  const img=item.basic==='neon'||item.basic==='carnival'?enamel(item.basic==='neon'):ownedLensInk({pos:[],nrm:[],idx:[],uv:[]},item.name,!far).img;
  const map=new T.Texture(img);map.flipY=false;map.needsUpdate=true;map.anisotropy=4;
  entry={map,users:0};inks.set(key,entry)
 }
 entry.users++;
 return {map:entry.map,release(){if(--entry.users===0){entry.map.dispose();inks.delete(key)}}}
}
// The paddle wheels rotate at the original rate. Rings and equalizers pulse
// in the plane of the lens, preserving the curved face and clearance from skin.
const pose=`uniform float bias;
#ifdef KINETIC_LENS
 attribute vec3 pivot;
 uniform vec3 beat;
 uniform float curvature;
#endif
void coastalPose(out vec3 p,out vec3 n){
 p=position;n=normal;
 #ifdef KINETIC_LENS
 if(pivot.z>0.){
  vec2 q=p.xy-pivot.xy;
  if(pivot.z<1.5){
   float t=-1.7*beat.x-.6*beat.y;
   mat2 spin=mat2(cos(t),sin(t),-sin(t),cos(t));
   q=spin*q;n.xy=spin*n.xy;
  }else{
   float k=.86+.19*sin(5.5*beat.x+sign(pivot.x)*3.888)+.13*beat.z;
   if(pivot.z<2.5)q*=k;else q.y*=k;
  }
  vec2 move=pivot.xy+q;
  if(pivot.z>1.5)p.z+=curvature*(p.x*p.x-move.x*move.x)+.052*(move.y-p.y);
  p.xy=move;
 }
 #endif
}`;
function finish(T,item,far){
 const kinetic=['P022','P023','P026'].includes(item.sku);
 const ink=texture(T,item,far),white=new Float32Array([1,1,1]);
 const mat=coastOutfit('glasses',ink.map,kinetic?{KINETIC_LENS:1}:{},T.DoubleSide,{
  bias:{value:0},curvature:{value:0},beat:{value:new Float32Array(3)},base:{value:white},accent:{value:white},
  lining516:{value:white},glow516:{value:new Float32Array(4)}
 },pose,fs);
 if(item.dye){
  mat.defines.VAULT_DYE21=1;
  mat.uniforms.vaultDye21={value:new Float32Array(item.dye.slice(1).match(/../g).map(x=>parseInt(x,16)/255))}
 }
 const compile=mat.onBeforeCompile;
 mat.onBeforeCompile=function(program,renderer){
  compile.call(this,program,renderer);
  // Sample constant swatches at full resolution, including on WebKit.
  program.fragmentShader=program.fragmentShader.replace('vec4 dye=texture2D(map,coord);',
   'vec2 dx=dFdx(coord),dy=dFdy(coord);vec4 dye=dot(dx,dx)+dot(dy,dy)<1.e-10?textureLod(map,coord,0.):textureGrad(map,coord,dx,dy);')
 };
 mat.customProgramCacheKey=()=>'owned-optics';
 mat.addEventListener('dispose',ink.release);
 return mat
}
const tau=Math.PI*2,steps=(n,fn)=>Array.from({length:n},(_,i)=>fn(i/n,i));
const signed=(v,e)=>Math.sign(v)*Math.pow(Math.abs(v),e);
function surface(T,frame,item,mat,name){
 const pos=[],uv=[],idx=[],motion=[],kinetic=!!mat.defines?.KINETIC_LENS;
 let pivot=[0,0,0];
 function row(points,hue,connect=0,closed=true){
  const start=pos.length/3,n=points.length;
  for(let i=0;i<n;i++){
   const p=points[i],k=typeof hue==='function'?hue(p,i):hue;
   if(kinetic)motion.push(...pivot);
   pos.push(.001*p[0],.001*p[1],.001*p[2]);
   if(Array.isArray(k))uv.push(k[0]/256,k[1]/256);
   else uv.push((k+.5)/16,.952);
   if(connect&&(closed||i+1<n)){
    const a=start+i,b=start+(i+1)%n;
    if(connect>0)idx.push(a-n,b-n,b,a-n,b,a);else idx.push(a-n,b,b-n,a-n,a,b)
   }
  }
 }
 function build(){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  if(kinetic)g.setAttribute('pivot',new T.Float32BufferAttribute(motion,3));
  g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();
  const mesh=new T.Mesh(g,mat);mesh.userData.sku=item.sku;
  mesh.name=item.name+' '+name;frame.add(mesh)
 }
 return {row,build,move(x=0,y=0,mode=0){pivot=[x*.001,y*.001,mode]}}
}
export function mountFrames(T,item,female,far){
 const {sku,basic:k}=item,frame=new T.Group();frame.name=item.name;frame.userData.sku=sku;
 frame.position.y=female?1.55:1.659;
 const mat=finish(T,item,far),body=surface(T,frame,item,mat,'frame');
 const round=k==='round',cat=k==='catseye',heart=k==='heart',carnival=k==='carnival';
 const ski=k==='ski',sport=k==='sport',neon=k==='neon',shield=ski||sport||neon||k==='visor';
 const clear=(cat||round||k==='rect')&&surface(T,frame,item,new T.MeshStandardMaterial({color:'#d3eeff',transparent:true,opacity:.105,
  side:T.DoubleSide,depthWrite:false,metalness:.14,roughness:.14}),'glass');
 const cx=female?39:34.5,depth=(female?112:88)+(shield?2:0);
 const W=cx-(round?9.8:cat?7.1:heart?6.4:4.6),H=W*(k==='rect'?.59:cat?.83:heart?.86:carnival?.8:.975);
 const span=shield?(female?78:68):cx+W;
 const curve=shield?(female?29:32):(female?16:23);
 mat.uniforms.curvature.value=1000*curve/(span*span);
 const pier=cat||sport||sku==='sunkiss-heart-shades';
 const code=sku[0]==='P'?Number(sku.slice(1)):sku==='sunkiss-heart-shades'?112:0;
 if(code){
  const glow=mat.uniforms.glow516.value,beat=mat.uniforms.beat.value;
  glow[0]=code===112?.65:1;
  if(!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches){
   frame.userData.glow=({time=0,speed=0,action=''})=>{
    beat[0]=glow[1]=time+code*.041;
    beat[1]=Math.min(1,speed/5.3125);beat[2]=action==='jump'?1:0;
    glow[2]=beat[1]*.62;glow[3]=Math.max(beat[2],beat[1]*.4)
   }
  }
 }
 // Lift only the inside lower bevel where a high nose bridge meets
 // the frame. The outside brow and both ear rests stay registered.
 const wrap=(x,y)=>{
  const relief=(ski?6:carnival?5:cat?3.8:0)*
   (1-T.MathUtils.smoothstep(Math.abs(x),9,21))*T.MathUtils.smoothstep(-y,1,13);
  const brow=female&&(ski||sku==='N061')?(ski?5.8:2.4)*
   T.MathUtils.smoothstep(y,12,24)*T.MathUtils.smoothstep(Math.abs(x),24,47)*
   (1-T.MathUtils.smoothstep(Math.abs(x),55,76)):0;
  return depth-curve*(x/span)**2+.052*y+relief+brow+(female&&ski?1.65*T.MathUtils.smoothstep(-y,16,26):0)
 };
 const print=([x,y])=>{
  if(carnival)return [128,112-112*y/H];
  if(neon)return [128+127*x/span,112-4*y];
  const px=shield?100*x/span:round?x*43.5/cx:x*45/cx;
  const py=shield?y*(ski?1.13:1.11):(round?29:27)*y/H;
  return [128+px,(pier?108:110.2)-py]
 };
 const circle=(x,y,rx,ry,front=0,n=far?28:64)=>steps(n,u=>{
  const a=u*tau,X=x+rx*Math.cos(a),Y=y+ry*Math.sin(a);
  return [X,Y,wrap(X,Y)+front]
 });
 // A rolled profile follows each perimeter, tapering at the temple ends.
 function sweep(path,r,h,hue,loop=false,bend=far?4:8,reference=null){
  const n=path.length,pt=i=>path[loop?(i+n)%n:Math.min(n-1,Math.max(0,i))];
  for(let i=0;i<=(loop?n:n-1);i++){
   const [x,y,z]=pt(i),u=i/(loop?n:n-1);
   const axis=new T.Vector3(...pt(i+1)).sub(new T.Vector3(...pt(i-1))).normalize();
   const side=(reference|| (loop?new T.Vector3(0,0,1):new T.Vector3(0,1,0))).clone().cross(axis).normalize();
   const up=axis.cross(side),end=loop?1:Math.min(1,.125+Math.min(i,n-i-1));
   const radius=end*(typeof r==='function'?r(u):r),height=end*(typeof h==='function'?h(u):h);
   body.row(steps(bend,v=>{
    const a=radius*signed(Math.cos(tau*v),.7),b=height*signed(Math.sin(tau*v),.7);
    return [x+side.x*a+up.x*b,y+side.y*a+up.y*b,z+side.z*a+up.z*b]
   }),hue,i?1:0)
  }
 }
 // Inset, polished stones with a rounded shoulder and a tiny flat table.
 function stud(x,y,z,r,hue){
  const rings=far?[[1,0],[.1,.8]]:[[.83,-.32],[1,.1],[.84,.51],[.48,.74],[0,.8]];
  rings.forEach(([k,v],i)=>body.row(steps(far?5:9,u=>[x+k*r*Math.cos(u*tau),y+k*r*Math.sin(u*tau),z+v*r]),hue,i?-1:0))
 }
 // The source outline is interpolated in the tangent plane before curving
 // the two lenses around the nose. Preserve the sharp inner heart cleft.
 function contour(d,path){
  const n=path.length,m=far?2:4;
  return steps(n*m,(_,i)=>{
   const j=Math.floor(i/m),q=(i%m)/m;
   const f=k=>{
    const a=path[(j+n-1)%n][k],b=path[j][k],c=path[(j+1)%n][k],e=path[(j+2)%n][k];
    return b+.5*q*((c-a)+q*(2*a-5*b+4*c-e+q*(3*(b-c)-a+e)))
   };
   const x=d*(cx+W*f(0)),y=H*f(1);
   return [x,y,wrap(x,y)]
  })
 }
 function edge(d){
  if(k==='rect')return steps(far?32:64,u=>{
   const x=d*(cx+W*signed(Math.cos(tau*u),.4)),y=H*signed(Math.sin(tau*u),.48);
   return [x,y,wrap(x,y)]
  });
  if(round)return circle(d*cx,0,W,H);
  if(cat)return contour(d,[[-1,-.29],[-.98,0],[-.83,.25],[-.51,.51],[.04,.79],[.59,.98],[.87,.95],[1,.72],
   [.89,.24],[.69,-.25],[.47,-.56],[.21,-.76],[-.15,-.9],[-.52,-.92],[-.75,-.83],[-.91,-.66]]);
  if(heart)return contour(d,[[0,-1],[-.07,-.87],[-.31,-.58],[-.7,-.2],[-.98,.23],[-.96,.64],[-.65,.94],[-.28,.93],
   [-.08,.73],[0,.58],[.08,.73],[.28,.93],[.65,.94],[.96,.64],[.98,.23],[.7,-.2],[.31,-.58],[.07,-.87]]);
  return steps(far?32:64,u=>{
   const v=signed(Math.sin(tau*u),.76),a=signed(Math.cos(tau*u),.76);
   const x=d*(cx+W*a*(1+.077*v)),y=H*(v+.077*a);
   return [x,y,wrap(x,y)]
  })
 }
 // A convex optical face and matching inner bevel, not a flat decal.
 function lens(rim,d){
  const n=far?2:5;
  for(let i=0;i<=n;i++){
   const q=i/n;
   (clear||body).row(rim.map(([x,y])=>{
    const X=d*cx+q*(x-d*cx),Y=q*y;
    return [X,Y,wrap(X,Y)+1.27*(1-q*q)]
   }),clear?0:print,i?(cat||heart?-d:1):0)
  }
 }
 function hardware(d){
  if(sku==='N019'){
   for(let j=0;j<5;j++){
    const x=d*(span-1.4),y=-7.6+3.8*j;
    stud(x,y,wrap(x,y)+1.64,1.36,2)
   }
  }else if(sku==='N018'){
   sweep(circle(d*cx,0,W+1,H+.28,1.56),1.26,1.01,1,true);
   for(let j=0;j<13;j++){
    const a=j*tau/13,x=d*(cx+(W+1)*Math.cos(a)),y=(H+.28)*Math.sin(a);
    stud(x,y,wrap(x,y)+2.36,1.9,j%2?2:1)
   }
  }else if(sku==='P023'){
   const x=d*(span+7.7),y=H*.15,z=wrap(x,y)+6,R=W*.47;
   body.move(x,y,1);
   const wheel=steps(far?16:36,u=>[x+R*Math.cos(tau*u),y+R*Math.sin(tau*u),z]);
   sweep(wheel,1.96,1.75,1,true);
   for(let j=0;j<7;j++){
    const a=j*tau/7,c=Math.cos(a),s=Math.sin(a);
    sweep([0,.21,.95,1.15].map(q=>[x+q*R*c,y+q*R*s,z+.2]),1.05,1.07,2,false,far?4:6,new T.Vector3(0,0,1))
   }
   stud(x,y,z+.75,2.45,2);body.move()
  }else if(sku==='P026'){
   body.move(d*cx,0,2);
   for(const [scale,hue,r] of [[.55,2,1.65],[.81,1,1.17]]){
    const R=W*scale;
    // Ring excursion stays on the glass side of the rim for the full beat.
    sweep(circle(d*cx,0,R,R,2.86,far?20:40),r,1.07,hue,true)
   }
   body.move()
  }else if(sku==='P024'){
   const bolt=[[.43,.84],[-.12,.092],[.22,.036],[-.28,-.674]];
   const path=[];
   for(let j=0;j<3;j++){
    const [a,b]=bolt[j],[c,e]=bolt[j+1];
    for(let i=0;i<=5;i++){
     if(i===5&&j<2)continue;
     const x=d*(cx+W*(a+(c-a)*i/5)),y=H*(b+(e-b)*i/5);
     path.push([x,y,wrap(x,y)+2.32])
    }
   }
   sweep(path,1.44,1.2,2,false,far?4:7,new T.Vector3(0,0,1))
  }else if(carnival){
   sweep(circle(d*cx,0,W,H),1,1,7,true);
   const x=d*(cx+.94*W),y=H*.42;
   for(const sign of [-1,1]){
    const a=sign>0?4:3.4;
    sweep([-1,-.56,0,.56,1].map(q=>[x+q*a,y+q*a*sign,wrap(x,y)+3.1]),u=>2.2-3*Math.abs(u-.5),.7,8,false,5,new T.Vector3(0,0,1))
   }
   for(const [shift,hue,width] of [[.08,9,1.46],[.22,11,.6]]){
    sweep(steps(10,u=>{
     const x=d*(cx+W*(.02+shift-.42*u)),y=H*(.52-.82*u);
     return [x,y,wrap(x,y)+1.69]
    }),width,.3,hue,false,4,new T.Vector3(0,0,1))
   }
  }
 }
 function temple(d){
  if(ski)return;
  const y=cat?H*.69:heart?H*.22:carnival?H*.32:shield?8:H*.38;
  const x=shield?span-.9:cat||heart||carnival?span-.7:cx+W*Math.sqrt(1-(y/H)**2),z=wrap(x,y);
  const ear=female?89:78,tip=female?-19:-44;
  const rail=[[x-2,y,z],[x,y,z],[x+3,y-.1,z-1],[x+6,y-.4,z-4],[x+7,y-.55,z-8],
   [ear-1,y*.8,z*.72],[ear,y*.5,z*.46],[ear-.2,2,tip+33],[ear-1,-.6,tip+21],
   [ear-2,-4,tip+13],[ear-4,-11,tip+5],[ear-6,-16,tip+1],[ear-7,-17,tip]];
  const mirror=arr=>arr.map(([x,y,z])=>[d*x,y,z]);
  const enamel=carnival?4:neon?0:print;
  sweep(mirror(rail),1.56,u=>u<.4?2.65:1.91,enamel);
  if(!far){
   sweep(mirror(rail.slice(1,5)),1.9,2.73,carnival?7:1);
   const p=depth-3;
   const pad=shield?[[8,-8,p],[9,-9,p-1],[10,-12,p-2],[12,-14,p-3]]:
     [[8,6,p+3.5],[8.5,3,p+2],[8.1,1,p],[8.3,-2,p-2],[9,-5,p-3],[10,-8,p-4],[11,-10,p-6]];
   sweep(mirror(pad),1.56,2.34,enamel)
  }
 }
 // Horizontal stations of the four original single-piece shields. Each
 // stores the fitted half-width and the top and bottom edge from the
 // lens mould in millimetres. Interpolate the two rails separately so
 // the raised nose opening never fills with a diagonal face.
 function wraparound(){
  const rail=ski?[[0,35.6,-6.4],[8,35.6,-7.9],[18.7,35.3,-19.6],[33,34.8,-31.8],[53.2,34,-34.6],[74,32.4,-31.6],[88,30,-28.5],[100,22.6,-21],[104,9,-6]]:
   neon?[[0,29,-10],[7,29,-10],[15,29,-18],[30,29,-24],[52,29,-24],[72,29,-24],[85,29,-21],[96,26,-15],[101,20,-8]]:
   sport?[[0,24.6,-6.3],[6.5,24.6,-8],[14.6,24.9,-20.5],[30.8,25.8,-27.4],[52,26.4,-24.7],[72.6,27.1,-18.8],[86.2,25.9,-14],[97,24.1,-5.4],[101,21.5,2.6]]:
   [[0,24.5,-8.1],[6.5,24.5,-8.4],[14.7,24.8,-16.9],[31,25.7,-23.4],[52,26.3,-23.7],[72.7,27,-23.7],[86.3,25.8,-20],[97,23.9,-14.3],[101,21.3,-5.6]];
  const m=far?1:3,rawWidth=rail.at(-1)[0],sy=span/rawWidth*(ski||k==='visor'?1.13:1);
  const side=[];
  for(let j=0;j<rail.length-1;j++){
   const row=i=>rail[Math.max(0,Math.min(rail.length-1,i))];
   for(let q=0;q<m;q++){
    const t=q/m;
    side.push([0,1,2].map(l=>{
     const a=row(j-1)[l],b=row(j)[l],c=row(j+1)[l],d=row(j+2)[l];
     return b+.5*t*((c-a)+t*(2*a-5*b+4*c-d+t*(3*(b-c)-a+d)))
    }))
   }
  }
  side.push(rail.at(-1));
  const grid=side.slice(1).reverse().map(([x,a,b])=>[-x,a,b]).concat(side);
  const face=(x,y,offset=0)=>[x,y,wrap(x,y)+offset];
  const point=([u,a,b],q,offset=0)=>face(u/rawWidth*span,sy*(a+q*(b-a)),offset);
  const printShield=neon?print:([x,y])=>[128+x/span*rawWidth,(pier?108:111.1)-.879*y/sy];
  const rows=far?4:9;
  for(let i=0;i<=rows;i++){
   const t=i/rows;
   body.row(grid.map(g=>point(g,t,.55*Math.sin(Math.PI*t))),printShield,i?-1:0,false)
  }
  const top=grid.map(g=>point(g,0)),low=grid.map(g=>point(g,1));
  const frameColor=neon?0:printShield;
  const boundary=top.concat(low.slice().reverse());
  sweep(boundary,ski?3.7:neon?2.36:1.9,ski?4.3:2.1,frameColor,true);
  if(ski){
   const foam=(x,y)=>y>0?(female?.22:1):T.MathUtils.smoothstep(Math.abs(x),7,24);
   const backing=boundary.map(([x,y,z])=>[x*.997,y*.98,z-1.6-2.7*foam(x,y)]);
   const width=(u,r)=>{const [x,y]=backing[Math.round(u*backing.length)%backing.length];return 1.45+(r-1.45)*foam(x,y)};
   sweep(backing,u=>width(u,4.2),u=>width(u,3.54),3,true);
   sweep(top,2.94,2.72,1,false);
  }
  if(neon){
   const line=(coords,hue,r)=>sweep(coords.map(([x,y])=>face(x,y,2.65)),r,.6,hue,false,far?4:6,new T.Vector3(0,0,1));
   line(top,1,.78);line(low,2,.98);
   line(grid.map(([x])=>[x/rawWidth*span,sy*10]),4,.6);
   for(let i=-10;i<=10;i++){
    const x=span*i/13,level=(i+10)%5;
    const y=sy,h=(level===0?11:level===3?7:4.8)*sy;
    sweep([-.5,-.37,.37,.5].map(u=>face(x,y+h*u,1.53)),1.24,
     .47,level===0?1:level===3?2:4,false,far?4:6,new T.Vector3(0,0,1))
   }
  }else if(sku==='N061'){
   for(const sign of [-1,1])for(let i=0;i<10;i++){
    const x=sign*span*(7+i*10)/rawWidth;
    const closest=top.reduce((a,b)=>Math.abs(a[0]-x)<Math.abs(b[0]-x)?a:b);
    const y=closest[1]+3.6;
    stud(x,y,wrap(x,y)+1,3.53,2)
   }
  }else if(ski){
   for(const sign of [-1,1])for(let i=0;i<7;i++){
    const x=sign*span*(24+i*10)/rawWidth,y=-2*sy;
    const h=(14+19*Math.abs(Math.cos(i*1.6)))*sy;
    body.move(x,-9*sy,3);
    sweep([-.5,-.47,-.41,.41,.47,.5].map(t=>face(x,y+h*t,3.9)),1.91,1.67,i%2?1:2,false,far?4:8,new T.Vector3(0,0,1));
    body.move()
   }
  }
  if(ski){
   // The original ski frame has a full elastic band in place of ear hooks.
   // Grade the rear arc to the skull so it passes underneath long hair.
   const ear=female?89:79,tip=female?-17:-41,back=female?-102:-121;
   const yy=9;
   const path=[[span-1,yy,wrap(span,yy)],[span+3,yy,wrap(span,yy)-3],
    [ear-2,yy,wrap(span,yy)*.66],[ear,yy,wrap(span,yy)*.38],[ear,yy,tip+22],[ear-.5,yy,tip],
    [ear*.98,yy-1,tip-17],[ear*.93,yy-1.7,back*.62],[ear*.81,yy-2.6,back*.78],
    [ear*.58,yy-3.4,back*.91],[ear*.31,yy-4.2,back*.98],[0,yy-4.5,back]];
   const whole=path.concat(path.slice(0,-1).reverse().map(([x,y,z])=>[-x,y,z]));
   sweep(whole,1.73,7.82,3,false,far?6:12);
   for(const sign of [-1,1])sweep(whole.map(([x,y,z])=>[x,y+sign*6.2,z]),1.83,.57,0);
  }
  if(ski||neon)for(const d of [-1,1]){
   // A broad, padded temple with a stepped retaining flange.
   const x=span-2,y=8,z=wrap(x,y),ear=female?89:78;
   const route=[[x-1,y,z+2],[x+1,y,z+1],[x+3,y,z-2],[x+5,y,z-6],[x+6,y,z-9],[ear-1,6,z*.70],[ear,5,z*.53]];
   const turn=route.map(([u,v,w])=>[d*u,v,w]);
   sweep(turn,2.97,u=>(ski?12:10)-5*u,neon?0:3);
   sweep(turn.slice(1,5),3.5,8.22,neon?3:0)
  }
 }
 if(shield)wraparound();
 if(!shield){
  for(const d of [-1,1]){
   const rim=edge(d);
   sweep(rim,carnival?2.95:cat?2.84:2.12,1.78,carnival?4:print,true);
   if(carnival)sweep(rim.map(([x,y,z])=>[x*.996,y*.972,z+1.74]),1.28,1.18,7,true);
   lens(rim,d);hardware(d)
  }
  const half=cx-W+(heart?5.7:2.5);
  sweep(steps(13,u=>{
   const x=(u*13/6-1)*half,y=(cat?1:heart?5:4)+3.5*(1-(x/half)**2);
   return [x,y,wrap(x,y)+.5]
  }),1.77,1.87,carnival?7:print)
 }
 for(const d of [-1,1])temple(d);
 body.build();if(clear)clear.build();return frame
}
