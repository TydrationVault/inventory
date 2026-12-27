import {signCanvas} from './sign-resolution.js';
import {roomTile,finishRoom,planeFinish} from './villa-materials.js?v=0728212e06';
import {roomDetails,roomSurface,roomFinish,roomInk,collectible,freeRoom} from './coast-rooms.js';
import {MeshStandardMaterial} from './coast-pbr.js';
import {wearable,isWearable,capeDisplay} from './wearable5163.js?v=2612271115';
import {decor515} from './decor515.js?v=2612271115';
import {armorStand} from './stand515.js?v=2612271115';
import {playerAsset} from './player-asset.js?v=0728212e06';
import {shelves} from './shelf.js?v=2612271115';
// Private rooms use the live coast as their view. Only the furniture, walls
// and art belong to this group. No second renderer or copy of the world.
import * as T from './three.js?v=18a1fb25';
import {miniature} from './miniatures.js?v=2612271115';
import {icon} from './catch-art.js?v=2612271115';
import {batch as part} from './tackle.js?v=2612271115';

const pi=Math.PI, tau=pi*2, clamp=(a,b,c)=>Math.max(b,Math.min(c,a));
const ivory=0xfff5de, ink=0x14334a, ocean=0x096778, wood=0x975434, oak=0xcf945d,
      brass=0xe59b38, gilt=0xffda7c, linen=0xf1dbb7, clay=0xe97957, mint=0x7fccc0;
const wallColor=Symbol('paint');
function canvas(w,h=w){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 return c.getContext('2d')
}
// Textured trim, furniture and tiny fittings are baked into one opaque
// draw call. Paint has its own batch so a swatch change costs no geometry.
function batch(parent){
 const pos=[],rgb=[],index=[],coords=[],finishes=[],colors=new Map();
 function face(c,a,b,d,e){
  const ax=b[0]-a[0],ay=b[1]-a[1],az=b[2]-a[2],bx=d[0]-a[0],by=d[1]-a[1],bz=d[2]-a[2];
  const nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx,len=Math.hypot(nx,ny,nz);
  if(len<1e-9)return;
  const light=.947+(.019*nx+.047*ny+.026*nz)/len;
  const base=pos.length/3,slot=roomTile(c),kind=roomFinish(c,slot);
  const horizontal=Math.abs(ny)>.7*len,alongZ=Math.abs(nx)>Math.abs(nz);
  const repeat=slot===3?1.58:slot===9?.72:slot===8?2.39:slot===5?3.516:2.45;
  let tint=colors.get(c);
  if(!tint){tint=new T.Color(c);colors.set(c,tint)}
  function point(p){
   const shade=light*(.88+.12*clamp(p[1]*1.6,0,1));
   finishes.push(kind);pos.push(...p);rgb.push(tint.r*shade,tint.g*shade,tint.b*shade);
   coords.push((horizontal||!alongZ?p[0]:p[2])/repeat,(horizontal?p[2]:-p[1])/repeat,slot)
  }
  point(a);point(b);point(d);index.push(base,base+1,base+2);
  if(e){point(e);index.push(base,base+2,base+3)}
 }
 function finish(){
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(new Float32Array(pos),3));
  geo.setAttribute('color',new T.BufferAttribute(new Float32Array(rgb),3));geo.setIndex(index);
  const material=roomSurface(geo,coords,finishes);
  finishRoom(geo,material,coords);
  const shell=new T.Mesh(geo,material);shell.receiveShadow=true;parent.add(shell);
  pos.length=rgb.length=index.length=coords.length=finishes.length=0;colors.clear();return material
 }
 return {face,finish}
}

// Bespoke figures use moving parts, including both regular and golden
// T-Rex collectibles. The shape functions are local to each figure.
const ring=(x,y,w,d,t)=>[x,y+w*Math.cos(t),d*Math.sin(t)];
function shape(b,sections,top,belly=top,n=12){
 for(let j=1;j<sections.length;j++)for(let i=0;i<n;i++){
  const at=(k,u)=>ring(...sections[k],tau*u/n);
  const hue=Math.cos((i+.5)*tau/n)<-.47?belly:top;
  b.panel(at(j-1,i),at(j-1,i+1),at(j,i+1),at(j,i),hue);
 }
}
function bead(b,x,y,z,a,c,d,color,n=8){
 const point=(i,j)=>{
  const u=tau*i/n,v=Math.PI*j/6;
  return [x+a*Math.cos(u)*Math.sin(v),y+c*Math.cos(v),z+d*Math.sin(u)*Math.sin(v)]
 };
 for(let j=0;j<6;j++)for(let i=0;i<n;i++)b.panel(point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1),color)
}
function dinosaur(parent,gold){
 const skin=gold?0xf3b146:0x709345,shade=gold?0xa85e23:0x38593b,belly=gold?0xffeb95:0xd5be80;
 const amber=gold?0xfef4ab:0xffae26,ink=0x201b26,teeth=0xfff6d0;
 const body=part(),head=part(),jaw=part(),tail=part(),feet=[];
 shape(body,[[-.59,.61,.01,.01],[-.41,.62,.185,.17],[-.25,.64,.257,.235],[.017,.689,.28,.238],[.24,.795,.24,.192],[.36,.942,.21,.161],[.45,1.01,.14,.149],[.51,1.04,0,0]],skin,belly);
 shape(tail,[[-.978,-.21,0,0],[-.85,-.245,.032,.041],[-.578,-.158,.075,.084],[-.35,-.091,.117,.114],[-.135,-.045,.17,.153],[.085,0,.201,.19],[.17,0,.053,.04]],skin,belly);
 for(let j=0;j<10;j++){
  const x=-.45+j*.083,y=.836+j*.038+.035*Math.cos(j*.45);
  body.tube(x,y-.076,0,x-.034,y+.012,0,.041,.006,shade,6)
 }
 shape(head,[[-.104,.038,0,0],[-.02,.091,.155,.156],[.11,.134,.205,.202],[.23,.109,.167,.171],[.476,.1,.124,.143],[.562,.103,.126,.121],[.608,.087,.088,.069],[.631,.081,0,0]],skin,belly,16);
 shape(jaw,[[-.025,.038,0,0],[.067,.005,.066,.127],[.373,-.008,.055,.114],[.513,.01,.053,.089],[.563,.027,0,0]],belly,skin);
 bead(jaw,.304,.042,0,.22,.021,.101,0xb14946);
 bead(head,.32,-.018,0,.268,.018,.131,0x702d32);
 for(const s of [-1,1]){
  bead(head,.107,.17,s*.194,.067,.063,.031,shade);
  bead(head,.122,.17,s*.212,.041,.04,.022,amber);
  bead(head,.133,.17,s*.232,.017,.031,.009,ink);
  bead(head,.139,.183,s*.24,.008,.008,.005,0xffffff);
  head.tube(.033,.246,s*.154,.213,.211,s*.175,.039,.025,skin);
  bead(head,.525,.147,s*.125,.026,.015,.01,ink);
  for(let j=0;j<8;j++){
   const x=.181+j*.053,z=s*(.133-.025*(j/7)**3);
   head.tube(x,-.012,z,x-.009,j%2?-.079:-.1,z,.024,.002,teeth,6);
   jaw.tube(x-.039,.034,z*.82,x-.049,.098,z*.82,.019,.001,teeth,6)
  }
  // Small two-fingered arms, heavy thighs, raised heels, three forward toes.
  body.tube(.205,.713,s*.163,.172,.57,s*.212,.055,.032,skin);
  body.tube(.172,.57,s*.212,.286,.554,s*.226,.036,.022,skin);
  for(const j of [-1,1])body.tube(.279,.556,s*.226,.329,.522,s*.226+j*.019,.014,.003,teeth);
  const leg=part();
  bead(leg,.018,-.064,0,.158,.238,.12,skin,10);
  leg.tube(.085,-.191,0,-.061,-.389,0,.107,.061,skin);
  leg.tube(-.061,-.388,0,-.003,-.543,0,.064,.046,belly);
  bead(leg,.043,-.544,0,.119,.051,.076,skin);
  for(let j=-1;j<=1;j++){
   leg.tube(.015,-.541,j*.032,.149,-.56,j*.067,.042,.026,skin);
   leg.tube(.138,-.557,j*.064,.193,-.584,j*.077,.03,.002,ink)
  }
  for(let j=0;j<4;j++)bead(leg,-.07+.05*j,-.01-.05*(j%2),s*.113,.026,.038,.011,shade,6);
  const foot=leg.mesh(parent);foot.position.set(-.17,.618,s*.174);feet.push(foot)
 }
 const trunk=body.mesh(parent),neck=head.mesh(trunk),mouth=jaw.mesh(neck),tip=tail.mesh(trunk);
 neck.position.set(.305,.957,0);mouth.position.set(.012,-.079,0);tip.position.set(-.372,.626,0);
 parent.scale.setScalar(.425);parent.position.x=.07;
 return t=>{
  const roar=Math.pow(Math.max(0,Math.cos(1.42*t)),6),step=Math.sin(3.85*t);
  trunk.position.y=.014*Math.sin(t*3.2);
  neck.rotation.z=.045*Math.sin(2.7*t)+.18*roar;
  neck.rotation.y=.16*Math.sin(t*1.56);
  mouth.rotation.z=-.135-.046*Math.sin(3.2*t)-.39*roar;
  tip.rotation.y=.29*Math.sin(2.55*t);tip.rotation.z=.066*Math.cos(2.55*t);
  feet[0].rotation.z=.19*step;feet[1].rotation.z=-.19*step
 }
}

function releaseFigure(p){
 p.request?.abort();p.request=null;
 if(!p.figure)return;
 p.figure.removeFromParent();
 freeRoom(p.figure);
 p.figure=p.pose=null
}

// A few legacy collectibles only ship with art. Build a closed, rounded
// shell from its silhouette, preserving internal cutouts and colour detail.
// Front and back meet at the same contour vertices. No flat image quads.
function sculptFromArt(g,img,tint,width){
 const w=g.canvas.width,n=64;
 g.clearRect(0,0,w,w);
 if(img){
  const scale=(w-64)/Math.max(img.width,img.height);
  g.drawImage(img,(w-img.width*scale)/2,(w-img.height*scale)/2,img.width*scale,img.height*scale)
 }else{
  g.save();g.translate(w/2,w/2);
  for(let i=0;i<8;i++){
   g.rotate(pi/4);g.fillStyle=i%2?'#ffdf87':tint;
   g.beginPath();g.moveTo(-.102*w,0);g.lineTo(0,i%2?-.43*w:-.36*w);g.lineTo(.102*w,0);g.closePath();g.fill()
  }
  g.restore()
 }
 const small=canvas(n);small.drawImage(g.canvas,0,0,n,n);
 const pixels=small.getImageData(0,0,n,n).data,dist=new Float32Array(n*n);
 const alpha=i=>pixels[4*i+3];
 let l=n,t=n,r=0,b=0;
 for(let y=1;y<n-1;y++)for(let x=1;x<n-1;x++){
  const i=y*n+x;
  if(alpha(i)<96)continue;
  l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);
  dist[i]=Math.min(dist[i-1]+1,dist[i-n]+1,dist[i-n-1]+Math.SQRT2,dist[i-n+1]+Math.SQRT2)
 }
 if(r<l||b<t)return img?sculptFromArt(g,null,tint,width):new T.BufferGeometry();
 let peak=1;
 for(let y=b;y>=t;y--)for(let x=r;x>=l;x--){
  const i=y*n+x;
  dist[i]=Math.min(dist[i],dist[i+1]+1,dist[i+n]+1,dist[i+n-1]+Math.SQRT2,dist[i+n+1]+Math.SQRT2);
  peak=Math.max(peak,dist[i])
 }
 // Relax the distance field near medial ridges and round it like a lathe.
 // Thin features (strings, branches) stay slender next to broader bodies.
 const span=Math.max(r-l+1,b-t+1),unit=width*.94/span;
 const radius=Math.min(span*.4,Math.max(span*.16,peak)),z=new Float32Array(n*n);
 for(let i=0;i<z.length;i++)if(dist[i]){
  const d=Math.min(radius,dist[i]-.5);
  z[i]=Math.sqrt(d*(2*radius-d))
 }
 for(let k=0;k<4;k++)for(let i=0;i<z.length;i++)if(dist[i]>1)
  z[i]=.5*z[i]+.125*(z[i-1]+z[i+1]+z[i-n]+z[i+n]);
 const pos=[],uv=[],idx=[],front=new Int32Array(n*n).fill(-1),edges=new Map();
 function vertex(x,y,h,u=x,v=y){
  pos.push((x-(l+r)/2)*unit,((t+b)/2-y)*unit,h*unit);
  uv.push((u+.5)/n,1-(v+.5)/n);
  return pos.length/3-1
 }
 for(let i=0;i<z.length;i++)if(z[i]){
  const x=i%n,y=Math.floor(i/n);
  front[i]=vertex(x,y,z[i]);vertex(x,y,-z[i])
 }
 function edge(i,j){
  const key=i*(n*n)+j;
  if(!edges.has(key)){
   const x=i%n,y=Math.floor(i/n),f=(alpha(i)-95.5)/(alpha(i)-alpha(j));
   edges.set(key,vertex(x+(j%n-x)*f,y+(Math.floor(j/n)-y)*f,0,x,y))
  }
  return edges.get(key)
 }
 function triangle(a,b,c){
  if(!z[a]&&!z[b]&&!z[c])return;
  if(!z[a])return triangle(b,c,a);
  const i=front[a],j=front[b],k=front[c];
  if(j>=0&&k>=0)idx.push(i,j,k,k+1,j+1,i+1);
  else if(j<0&&k<0){
   const ab=edge(a,b),ac=edge(a,c);
   idx.push(i,ab,ac,ac,ab,i+1)
  }else if(k>=0)triangle(c,a,b);
  else{
   const bc=edge(b,c),ac=edge(a,c);
   idx.push(i,j,bc,i,bc,ac,bc,j+1,i+1,ac,bc,i+1)
  }
 }
 for(let y=t-1;y<=b;y++)for(let x=l-1;x<=r;x++){
  const i=y*n+x;
  triangle(i,i+n,i+1);triangle(i+1,i+n,i+n+1)
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.BufferAttribute(new Float32Array(pos),3));
 geo.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2));
 geo.setIndex(idx);geo.computeVertexNormals();return geo
}

// The staircase occupies its own strip in plan view. The landing and balcony
// have distinct XZ bounds, so remote visitors don't need a second Y channel.
export function homeRoom(scene,{tier=1,x:ox=0,y:oy=0,z:oz=0,paint,displays=[]}={}){
 tier=+tier===3?3:+tier===2?2:1;
 const loft=tier===2,villa=tier===3,group=new T.Group(),terraceEnd=8.82;
 group.name='Seaside home '+tier;group.position.set(ox,oy,oz);scene.add(group);
 const X=villa?8.6:loft?6.3:3.95,Z=villa?5.65:loft?5:3.5;
 const rise=3.12,H=villa?4.25:loft?rise+3.55:3.6,stepIn=2.85,stepOut=-2.25;
 // A second wing gives each step its own x/z address for room guests,
 // pet pathing and reconnection. The street-facing terrace stays put.
 const loungeX=17,edgeX=11.1,up=3.36,startZ=3.08,endZ=-2.5;
 const stairsL=.65, stairsR=2.35,solids=[],clips=[],slots=[],paintings=[];
 let gone=false,curY=0;
 const fixed=batch(group),walls=batch(group),floating=[],stairRequest=new AbortController();
 let temporary=null;
 const quiet=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 // Local coordinate frames let one sofa, frame or counter face any wall.
 let px=0,pz=0,th=0,s=0,c=1;
 const pt=(x,y,z)=>[px+c*x+s*z,curY+y,pz-s*x+c*z];
 function at(x,y,z,ang,draw){
  const stash=[px,curY,pz,th,s,c];[px,curY,pz]=pt(x,y,z);
  th+=ang;c=Math.cos(th);s=Math.sin(th);draw();
  [px,curY,pz,th,s,c]=stash
 }
 function anchor(x,y,z,height){
  const [a,b,d]=pt(x,y,z);return {x:a+ox,y:b+oy,z:d+oz,height}
 }
 function block(x,z,w,d,h,base=0,walk=true){
  const [a,b,k]=pt(x,base,z),dx=(Math.abs(c*w)+Math.abs(s*d))/2,dz=(Math.abs(c*d)+Math.abs(s*w))/2;
  const bounds=[a-dx,a+dx,k-dz,k+dz,b,b+h];clips.push(bounds);if(walk)solids.push(bounds)
 }
 function face(color,...p){if(color===wallColor)walls.face(0xffffff,...p);else (temporary||fixed).face(color,...p)}
 const details=roomDetails(group,tier,pt,()=>th,face),furnish=details.furnish;
 function box(x,y,z,w,h,d,color){
  if(w<=0||h<=0||d<=0)return;
  const p=Array.from({length:8},(_,i)=>pt(x+(i&1?w:-w)*.5,y+(i&2?h:-h)*.5,z+(i&4?d:-d)*.5));
  for(const [a,b,f,g] of ['0231','4576','0462','1375','0154','2673'])face(color,p[a],p[b],p[f],p[g])
 }
 function rod(x,y,z,X,Y,Z,r,col,R=r,n=8){
  const origin=new T.Vector3(...pt(x,y,z)),end=new T.Vector3(...pt(X,Y,Z)),axis=end.clone().sub(origin).normalize();
  const u=new T.Vector3(0,Math.abs(axis.y)<.9?1:0,Math.abs(axis.y)<.9?0:1).cross(axis).normalize(),v=axis.clone().cross(u);
  const ring=(p,r,i)=>p.clone().addScaledVector(u,r*Math.cos(i*tau/n)).addScaledVector(v,r*Math.sin(i*tau/n)).toArray();
  let a=ring(origin,r,0),b=ring(end,R,0);
  for(let i=1;i<=n;i++){
   const d=ring(origin,r,i),e=ring(end,R,i);
   face(col,a,d,e,b);face(col,origin.toArray(),d,a);face(col,end.toArray(),b,e);a=d;b=e
  }
 }
 const cyl=(x,y,z,r,h,color,R=r,n=16)=>rod(x,y-h/2,z,x,y+h/2,z,r,color,R,n);
 function soft(x,y,z,w,h,d,color,r=.07){
  r=Math.min(r,w*.48,d*.48);const bevel=Math.min(r*.65,h*.34);
  function ring(reduce,Y){
   const result=[];
   for(let j=0;j<4;j++)for(let i=0;i<=3;i++){
    const a=(j+i/3)*pi/2;
    result.push(pt(x+(j===0||j===3?1:-1)*(w/2-r)+(r-reduce)*Math.cos(a),Y,
     z+(j<2?1:-1)*(d/2-r)+(r-reduce)*Math.sin(a)))
   }
   return result
  }
  const bottom=ring(0,y-h/2),mid=ring(0,y+h/2-bevel),top=ring(bevel,y+h/2);
  for(let i=0;i<16;i++){
   const j=(i+1)%16;
   face(color,bottom[i],mid[i],mid[j],bottom[j]);
   face(color,mid[i],top[i],top[j],mid[j]);
   face(color,top[i],pt(x,y+h/2,z),top[j])
  }
 }
 function picture(g,x,y,z,w,h,floor=false,kind=floor?'wood':'paint'){
  const tex=new T.CanvasTexture(g.canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  const mat=roomInk(tex,kind,{emissiveIntensity:floor?0:.18,roughness:kind==='wood'?.73:.93});
  const m=new T.Mesh(new T.PlaneGeometry(w,h),mat);m.receiveShadow=true;
  m.position.set(...pt(x,y,z));m.rotation.set(floor?-pi/2:0,th,0,'YXZ');group.add(m);return tex
 }
 // Paint the planks, seams, indirect shadows and filtered afternoon sunlight
 // once. No realtime shadow map, light source or additional draw per plank.
 const floors=[];
 function parquet(l,r,a,b,h,deck=false){
  const w=r-l,d=b-a,density=Math.min(globalThis.matchMedia?.('(pointer:coarse)')?.matches?84:128,2048/Math.max(w,d));
  const g=canvas(Math.round(density*w),Math.round(density*d));
  g.scale(g.canvas.width/w,g.canvas.height/d);g.translate(-l,-a);
  let seed=411;const rand=()=>(seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296;
  g.fillStyle='#875436';g.fillRect(l,a,w,d);
  const plank=deck?.19:.23;
  for(let z=a;z<b;z+=plank){
   for(let x=l-rand()*2;x<r;){
    const width=2.2+rand()*1.35;
    g.fillStyle='hsl('+(26+rand()*5)+', '+(deck?39:46)+'%, '+((deck?54:villa?63:65)+rand()*7)+'%)';
    g.fillRect(x+.007,z+.009,width-.006,plank-.009);
    g.fillStyle='#fff4cc5c';g.fillRect(x,z+.01,width,.012);
    for(let j=0;j<8;j++){
     g.fillStyle=j%2===0?'#5a2d130f':'#fffbe41c';
     g.fillRect(x+rand()*.8,z+rand()*plank,rand()*(width-.75),.009+rand()*.012)
    }
    // Staggered end pegs, occasional oval knots and growth rings.
    if(rand()<.22){
     g.save();g.translate(x+.62+rand()*(width-1.1),z+plank*.52);g.scale(2.46,1);
     g.lineWidth=.007;g.strokeStyle='#562f1b31';
     for(const r of [.012,.028,.044]){
      g.beginPath();g.arc(0,0,r,0,tau);g.stroke()
     }
     g.restore()
    }
    for(const side of [.23,.77]){
     g.fillStyle='#653c2280';g.fillRect(x+.034,z+side*plank,.017,.016)
    }
    x+=width
   }
  }
  const tex=picture(g,(l+r)/2,h,(a+b)/2,w,d,true);
  planeFinish(tex,g,deck?1:6,l,r,a,b,deck?2.36:3.14,.83);
  if(!deck){
   for(const [x,t,L,D] of [[l,a,l+.55,a],[r,a,r-.55,a],[l,a,l,a+.55],[l,b,l,b-.55]]){
    const grad=g.createLinearGradient(x,t,L,D);grad.addColorStop(0,'#301d1988');grad.addColorStop(1,'#301d1900');
    g.fillStyle=grad;g.fillRect(l,a,w,d)
   }
   const start=villa?-6.3:loft?(h?3.18:-4.7):1.1;
   for(let i=0;i<(villa?9:loft?2:2);i++){
    const x=start+(villa?1.4:.88)*i,len=villa?4.65:2.88,W=villa?1.29:.78;
    const glow=g.createLinearGradient(x,b,x,b-len);glow.addColorStop(0,'#ffebac96');glow.addColorStop(1,'#fffad62a');
    g.beginPath();g.moveTo(x,b);g.lineTo(x+W,b);g.lineTo(x+W+len*.46,b-len);g.lineTo(x+len*.46,b-len);g.closePath();g.fillStyle=glow;g.fill()
   }
  }
  floors.push({g,h:curY+h,tex,deck});
  block((l+r)/2,(a+b)/2,w,d,.15,h-.15,false)
 }
 function shade(x,z,w,d,alpha=.56){
  const [a,h,b]=pt(x,0,z);
  for(const f of floors)if(Math.abs(f.h-h)<.001){
   const g=f.g;g.save();g.translate(a,b);g.rotate(-th);g.scale(w*.8,d*.8);
   const grad=g.createRadialGradient(0,0,0,0,0,1);grad.addColorStop(0,'#231313');grad.addColorStop(.44,'#311a13');grad.addColorStop(1,'#54221700');
   g.globalAlpha=alpha;g.fillStyle=grad;g.fillRect(-1,-1,2,2);g.restore()
  }
 }
 function rug(x,z,w,d,color){
  const g=canvas(384,320);
  g.fillStyle=color;g.fillRect(0,0,384,320);
  details.rug(x,z,w,d);
  const tex=picture(g,x,.011,z,w,d,true,'fabric');
  planeFinish(tex,g,9,0,384,0,320,192,.78);
  g.strokeStyle='#ffedcc';g.lineWidth=3;g.strokeRect(9,9,366,302);g.strokeRect(15,15,354,290);
  for(let i=0;i<7;i++){
   const X=42+i*50;
   for(const y of [38,282]){
    g.beginPath();g.moveTo(X-19,y);g.lineTo(X,y-12);g.lineTo(X+19,y);g.lineTo(X,y+12);g.closePath();g.stroke()
   }
  }
  for(let i=0;i<384;i+=4){g.fillStyle='#2820301f';g.fillRect(i,0,1,320)}
  for(let side=0;side<2;side++){
   g.fillStyle='#fff0cb60';
   for(let j=0;j<38;j++)g.fillRect(side?355:24,57+j*5.38,5,2)
  }
  for(let i=0;i<320;i+=3){g.fillStyle='#fff5e023';g.fillRect(0,i,384,1)}
  const grad=g.createRadialGradient(192,165,42,192,165,158);
  grad.addColorStop(0,'#29161266');grad.addColorStop(1,'#23151000');g.fillStyle=grad;g.fillRect(0,0,384,320);
  shade(x,z,w,d,.22)
 }
 // Frames remain flush prints. The same inventory item on a table gets
 // a rotating figure or a closed, lit, textured solid.
 function exhibit(id,kind,x,y,z,w,h,accent){
  id=({coffee:"1",dining:"4",pedestal:"10"})[id]||id;
  const table=kind!=='frame',k=table?640:w<1?384:512;
  const g=canvas(k,Math.round(k*h/w));
  const slot={id,kind,...anchor(x,0,z,y+h*.55),center:y,width:w,span:h,angle:th};
  slots.push(slot);
  if(!table){paintings.push({g,tex:picture(g,x,y,z,w,h),id,accent,mount515:{position:pt(x,y,z+.065),w,h,angle:th}});return}
  const tex=new T.CanvasTexture(g.canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  const material=roomInk(tex,'paint',{side:T.DoubleSide});
  const mesh=new T.Mesh(new T.BufferGeometry(),material);
  mesh.name='Tabletop '+id;mesh.visible=false;mesh.position.set(...pt(x,y,z));mesh.rotation.y=th;group.add(mesh);
  const record={g,tex,id,mesh,width:w,base:mesh.position.y,angle:th};
  paintings.push(record);floating.push(record)
 }
 function seascape(g,W,H,accent,variant){
  if(variant===2||variant===4){
   const coral=variant===4;
   g.fillStyle=coral?'#1a4057':'#fce1ba';g.fillRect(0,0,W,H);
   g.save();g.translate(W*.5,H*.52);g.scale(Math.min(H/400,1),Math.min(H/400,1));
   if(coral){
    // A geometric scallop fan.
    for(let i=-7;i<=7;i++){
     g.save();g.translate(0,118);g.rotate(i*.19);
     const len=235-92*Math.pow(i/7,2);
     g.fillStyle=i%2?'#f59b71':'#ef764f';
     g.beginPath();g.moveTo(0,0);g.lineTo(-len*.1,-len);
     g.quadraticCurveTo(0,-len*1.17,len*.1,-len);g.closePath();g.fill();g.restore()
    }
    g.fillStyle='#ffe7ae';g.beginPath();g.arc(0,118,26,pi,0);g.fill()
   }else{
    // Sunset and a single palm frond.
    g.fillStyle='#ed895d';g.beginPath();g.arc(47,-58,104,0,tau);g.fill();
    g.strokeStyle='#275b60';g.lineWidth=7;
    g.beginPath();g.moveTo(-169,201);g.quadraticCurveTo(-124,-52,121,-117);g.stroke();
    for(let i=0;i<9;i++){
     const t=i/10;
     g.save();g.translate(-169+90*t+200*t*t,201-506*t+188*t*t);g.rotate(-1.32+t*1.09);
     for(const side of [-1,1]){
      g.fillStyle=i%2?'#235663':'#0c796f';g.save();g.scale(1,side*(1.15-t*.74));
      g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(93,96,170,70);
      g.quadraticCurveTo(108,72,24,-1);g.fill();g.restore()
     }
     g.restore()
    }
   }
   g.restore();return
  }
  const grad=g.createLinearGradient(0,0,0,H);grad.addColorStop(0,accent?'#538aaf':'#6ac6c7');grad.addColorStop(.58,accent?'#ffae84':'#ffe7ae');
  g.fillStyle=grad;g.fillRect(0,0,W,H);
  const sun=accent?117:258;g.fillStyle='#fff2ce';g.beginPath();g.arc(sun,H*.36,variant===3?93:52,0,tau);g.fill();
  for(let i=0;i<6;i++){
   g.fillStyle=['#537e94','#335e7f','#78d6cb','#27869a','#16596d','#0c3d5b'][i];
   g.beginPath();g.moveTo(0,H);
   for(let x=0;x<=W;x+=4)g.lineTo(x,H*(.56+i*.08+(.024+.004*i)*Math.sin(x*.021+i*2)+(i<2?.116*Math.cos(x*.012+i):0)));
   g.lineTo(W,H);g.closePath();g.fill()
  }
  if(variant===3){
   g.lineWidth=9;g.lineCap='round';g.strokeStyle='#16374b';
   for(const [x,y,k] of [[.39,.41,1],[.67,.29,.6],[.53,.24,.37]]){
    g.save();g.translate(x*W,y*H);g.scale(k,k);
    g.beginPath();g.moveTo(-53,-20);g.quadraticCurveTo(-28,-31,0,0);g.quadraticCurveTo(25,-40,50,-33);g.stroke();g.restore()
   }
   return
  }
  g.save();g.translate(accent?239:133,H*.706);
  if(variant===1){
   g.fillStyle='#153b52';g.beginPath();g.moveTo(-137,0);g.lineTo(-47,-20);g.lineTo(112,0);g.lineTo(173,24);g.lineTo(-197,24);g.fill();
   g.fillStyle='#fffcf1';g.beginPath();g.moveTo(-33,0);g.lineTo(-18,-157);g.lineTo(18,-157);g.lineTo(33,0);g.fill();
   g.fillStyle='#c7413d';g.fillRect(-26,-92,52,29);g.fillRect(-21,-139,42,30);
   g.fillStyle='#1b354b';g.fillRect(-32,-165,64,11);g.fillRect(-18,-199,36,38);
   g.fillStyle='#ffdf93';g.fillRect(-12,-194,24,26);
   g.fillStyle='#bc3f36';g.beginPath();g.moveTo(-31,-198);g.lineTo(0,-222);g.lineTo(31,-198);g.fill();g.restore();return
  }
  g.fillStyle='#fffbec';g.beginPath();g.moveTo(-4,-108);g.lineTo(-4,-12);g.lineTo(-61,-12);g.closePath();g.fill();
  g.fillStyle='#fa8c61';g.beginPath();g.moveTo(2,-95);g.lineTo(2,-12);g.lineTo(51,-12);g.closePath();g.fill();
  g.fillStyle='#112e40';g.beginPath();g.moveTo(-63,-6);g.lineTo(68,-6);g.lineTo(51,9);g.lineTo(-46,9);g.closePath();g.fill();g.restore();
 }
 function printArt(record,item,img){
  const {g,tex,accent,id}=record,W=384,H=g.canvas.height*W/g.canvas.width;
  const tint=({mythic:'#db5851',legendary:'#e8a63d',epic:'#9857c2',rare:'#278bcc',uncommon:'#1ba986'})[String(item?.rarity||'').toLowerCase()]||'#72b1bf';
  if(record.mesh){
   const m=record.mesh;
   let geo;
   try{geo=item?sculptFromArt(g,img,tint,record.width):new T.BufferGeometry()}
   catch{g.canvas.width=g.canvas.width;geo=sculptFromArt(g,null,tint,record.width)}
   m.geometry.dispose();m.geometry=geo;m.visible=!!item;tex.needsUpdate=true;return
  }
  g.save();g.scale(g.canvas.width/W,g.canvas.width/W);
  if(!item)seascape(g,W,H,accent,id==null?3:(+id)%5);
  else{
   g.fillStyle='#0a233a';g.fillRect(0,0,W,H);
   const glow=g.createRadialGradient(W/2,H*.45,0,W/2,H*.45,W*.57);glow.addColorStop(0,tint);glow.addColorStop(1,'#122038');g.fillStyle=glow;g.fillRect(0,0,W,H);
   g.strokeStyle=tint;g.lineWidth=6;g.strokeRect(7,7,W-14,H-14);
   if(img&&img.width&&img.height){
    const sc=Math.min((W-42)/img.width,(H-88)/img.height);
    g.drawImage(img,(W-img.width*sc)*.5,(H-58-img.height*sc)*.5,img.width*sc,img.height*sc)
   }else{
    g.save();g.translate(W/2,H*.4);
    const r=Math.min(H*.29,85);
    for(let i=0;i<8;i++){
     g.rotate(pi/4);g.fillStyle=i%2?'#f5b757':'#ffe491';
     g.beginPath();g.moveTo(-.22*r,-.47*r);g.lineTo(0,i%2?-r:-.72*r);g.lineTo(.22*r,-.47*r);g.lineTo(0,0);g.fill()
    }
    g.restore()
   }
   g.fillStyle='#092034';g.fillRect(10,H-65,W-20,55);
   g.fillStyle='#fff0c9';g.font='bold 28px Arial';g.textAlign='center';g.fillText(String(item.title||item.name||'Vault').slice(0,64),W/2,H-27,W-43)
  }
  g.restore();tex.needsUpdate=true
 }
 function tick(t){
  const v=quiet?.matches?0:t;rack.tick(v);
  for(const a of floating)if(a.figure||a.mesh.visible){
   const obj=a.figure||a.mesh;
   obj.position.y=a.base-(a.figure?a.width*.42:0)+.032*Math.sin(2.35*v);
   // A full revolution every nine seconds. Changing camera direction, opening
   // the visitor menu or refreshing the same display cannot reverse the spin.
   obj.rotation.y=a.angle+v*(tau/9);
   if(a.pose)a.pose(v)
  }
 }
 function setDisplays(items=[]){
  if(gone)return;
  for(const p of paintings){
   const it=Array.isArray(items)?items.find(o=>String(o?.slot)===p.id):items?.[p.id];
   const signature=JSON.stringify([!!it,it?.title||it?.name,it?.rarity]);
   if(p.signature===signature&&p.url===it?.src&&typeof it?.src!=='object')continue;
   p.signature=signature;p.url=it?.src;
   if(p.pending){p.pending.onload=p.pending.onerror=null;p.pending=null}
   releaseFigure(p);
   if(p.mount515&&(it?.title||it?.name)==='Afterglow Surfboard'){
    // Frame coordinates are recorded when the room is built, before the
    // local wall transform is popped. The deck stays fixed for visitors.
    printArt(p,null);
    p.g.fillStyle='#176269';p.g.fillRect(0,0,p.g.canvas.width,p.g.canvas.height);
    p.g.strokeStyle='#d4a754';p.g.lineWidth=5;p.g.strokeRect(9,9,p.g.canvas.width-18,p.g.canvas.height-18);
    p.tex.needsUpdate=true;
    const figure=new T.Group(),skeleton=new T.Group(),a=p.mount515;
    figure.name='Wall surfboard '+p.id;figure.add(skeleton);group.add(figure);
    decor515(skeleton,'Afterglow Surfboard',true);collectible(skeleton);
    figure.position.set(...a.position);
    figure.rotation.order='YXZ';figure.rotation.y=a.angle;
    if(a.w>a.h)figure.rotation.z=-Math.PI*.5;
    figure.scale.setScalar(Math.min(.88*Math.max(a.w,a.h),2.4*Math.min(a.w,a.h)));
    p.figure=figure;continue
   }
   if(p.mesh&&it){
    const title=it.title||it.name||'';
    const install=(skeleton,kind,pose)=>{
     printArt(p,null);
     const figure=p.figure=new T.Group();
     figure.name=kind+' '+p.id;
     collectible(skeleton);figure.add(skeleton);group.add(figure);
     figure.position.copy(p.mesh.position);figure.scale.setScalar(p.width*1.16);
     p.pose=pose;figure.position.y=p.base-p.width*.42;figure.rotation.y=p.angle;
     pose?.(0)
    };
    const skeleton=new T.Group(),wear=isWearable(title);
    if(wear){
     const request=p.request=new AbortController();
     wearable(skeleton,title,request.signal).then(ok=>{
      if(gone||request.signal.aborted||request!==p.request){
       releaseFigure({figure:skeleton});return
      }
      if(!ok){
       // The original Angler Hat has no GLB in some asset packs.
       const fallback=miniature(skeleton,title);
       if(!fallback)return;
       if(p.pending){p.pending.onload=p.pending.onerror=null;p.pending=null}
       install(skeleton,'Sculpture',fallback);return
      }
      if(p.pending){p.pending.onload=p.pending.onerror=null;p.pending=null}
      install(skeleton,'Wardrobe piece')
     });
    }else{
     const pose=capeDisplay(skeleton,title)||(/^(?:golden )?t[- ]?rex$/i.test(title)
      ?dinosaur(skeleton,/gold/i.test(title)):miniature(skeleton,title));
     if(pose){install(skeleton,'Sculpture',pose);continue}
    }
   }
   printArt(p,it);
   if(!it?.src)continue;
   if(it.src instanceof HTMLCanvasElement||it.src instanceof HTMLImageElement){
    if(it.src.width&&it.src.height)printArt(p,it,it.src);continue
   }
   if(typeof it.src!=='string'||it.src.length>1500000)continue;
   let url;try{url=new URL(it.src,document.baseURI)}catch{continue}
   // The local bag draws rod and hat art as SVG data URLs, not files.
   const bag=it.src.startsWith('data:image/svg+xml;')&&it.src===icon(it.title);
   const siteIcon=it.src.startsWith('data:image/svg+xml,')&&typeof iconUrls==='function'&&iconUrls(it.title).some(row=>row.u===it.src);
   if(!bag&&!siteIcon&&url.origin!==location.origin&&!/^data:image\/(png|webp|jpeg|gif);base64,/i.test(it.src))continue;
   const image=p.pending=new Image();
   image.onload=()=>{if(!gone&&image===p.pending){p.pending=null;printArt(p,it,image)}};
   image.onerror=()=>{if(image===p.pending){p.pending=null;p.signature=null}};
   image.src=url.href
  }
 }
 function frame(id,x,y,z,w,h,accent=false){
  const line=villa?brass:wood;
  details.frame(x,y,z,w,h,accent, !id);
  box(x,y,z+.048,w+.24,h+.24,.086,line);box(x,y,z+.096,w+.175,h+.175,.018,gilt);
  box(x,y,z+.113,w+.15,h+.15,.022,ivory);
  if(id)exhibit(id,'frame',x,y,z+.129,w,h,accent)
  else{
   const g=canvas(384,Math.round(384*h/w));
   printArt({g,accent,tex:picture(g,x,y,z+.13,w,h)})
  }
 }
 function tabletop(id,y,r=.28,kind=id){
  cyl(0,y+.037,0,r,.074,ink);cyl(0,y+.084,0,r*.92,.026,brass);
  cyl(0,y+.103,0,r*.89,.015,gilt);cyl(0,y+.12,0,r*.85,.022,ocean);
  cyl(0,y+.133,0,r*.72,.007,ink);
  const w=r*2.15;
  exhibit(id,kind,0,y+.221+w/2,0,w,w,true)
 }
 // Numeric display IDs remain stable across layout changes and room visits.
 function credenza(left,right,frameID){
  const width=3.36;
  block(0,.432,width,.844,.882);shade(0,.475,width+.32,.973);
  for(const side of [-1,1])for(const z of [.138,.742])cyl(side*1.462,.151,z,.048,.296,ink);
  soft(0,.512,.444,width,.54,.802,wood,.068);
  for(const i of [-1,0,1]){
   box(i*1.10,.52,.846,1.078,.446,.033,ocean);
   box(i*1.10,.58,.88,.225,.029,.044,gilt)
  }
  soft(0,.815,.44,width+.056,.084,.867,ivory,.045);
  for(const [side,id] of [[-1,left],[1,right]])at(side*1.144,0,.468,0,()=>tabletop(id,.857,.351,'pedestal'));
  details.sideboard();frame(frameID,0,1.984,0,1.061,1.169,true)
 }
 function plant(x,z,k=1,y=0){
  at(x,y,z,0,()=>{
   cyl(0,.235*k,0,.193*k,.47*k,ivory,.286*k);cyl(0,.43*k,0,.282*k,.06*k,clay,.298*k);
   cyl(0,.477*k,0,.255*k,.018*k,wood);
   for(let i=0;i<13;i++){
    const angle=i*2.4,depth=.13+.022*i,top=(1.58-i*.06+.12*Math.sin(i))*k;
    const l=depth*k*Math.sin(angle),q=depth*k*Math.cos(angle),w=.1*k;
    const root=pt(0,.475*k,0),tip=pt(l*1.48,top,q*1.48),ridge=pt(l,top*.77+.24*k,q);
    for(const side of [-1,1]){
     const edge=pt(l*.85+side*w*Math.cos(angle),top*.77+.16*k,q*.85-side*w*Math.sin(angle));
     const tone=side>0?0x51a585:0x267d67;
     face(tone,root,ridge,edge);face(tone,ridge,tip,edge)
    }
   }
   if(y===0){shade(0,0,k*.7,k*.7);block(0,0,.51*k,.51*k,.75*k)}
  })
 }
 function pendant(x,z,hang,diam=.48){
  const top=H-curY;
  cyl(x,top-.043,z,.113,.08,brass);
  cyl(x,(top+hang+.382)/2,z,.011,top-hang-.382,ink);
  details.lamp(x,hang+.081,z,diam*.70,.34);
  block(x,z,diam*1.4,diam*1.4,.4,hang,false)
 }
 function sofa(x,z,angle,id,piece='sofa'){
  at(x,0,z,angle,()=>{
   const w=piece==='sofa'?[0,2.8,3.2,3][tier]:2.6;
   shade(0,0,w+.22,1.2);block(0,0,w,.95,.82);
   furnish(piece);
   if(id)frame(id,0,1.976,-.598,1.636,1.022)
  })
 }
 function coffee(x,z){
  at(x,0,z,pi/2,()=>{
   rug(0,tier===1?-.72:-1,3.48,tier===1?2.47:3.41,villa?'#426369':'#437e89');
   block(0,0,1.1,1.1,.52);shade(0,0,1.28,1.24);
   furnish('coffee');
   tabletop('coffee',.39,.335)
  })
 }
 function dining(x,z){
  at(x,0,z,0,()=>{
   const w=villa?2.2:1.4;
   block(0,0,w,1,.76);shade(0,0,w+.25,2.32);
   furnish('dining');
   for(const side of [-1,1]){
    for(const q of villa?[-.734,0,.734]:[-.35,.35])at(q,0,side*.80,side===(villa?-1:1)?0:pi,()=>{
     block(0,0,.44,.44,.9);furnish('chair')
    })
   }
   tabletop('dining',.75,.343);pendant(0,0,2.5,.57)
  })
 }
 function bedSet(x,z,frameID){
  at(x,0,z,0,()=>{
   const k=villa?1.34:loft?1.04:1.016,w=2.2*k,d=2.25*k;
   // One uniform scale per set. The two nightstands use separate footprints.
   shade(0,d/2,w+.31,d+.24);block(0,d/2,w,d,1.15*k);
   if(tier>1)for(const side of [-1,1]){
    shade(side*1.36*k,.32*k,.72*k,.74*k);
    block(side*1.36*k,.30*k,.58*k,.6*k,.997*k)
   }
   at(0,0,d/2,0,()=>furnish('bed',k));
   frame(frameID,0,villa?2.47:2.17,0,w*.757,.822,true)
  })
 }
 function dogBed(x,z){
  // A low open bolster leaves space to lie sideways, including a Shepherd.
  shade(x,z,1.65,1.06);block(x,z,1.49,.85,.29);
  soft(x,.124,z,1.53,.238,.925,clay,.28);soft(x,.239,z,1.43,.103,.77,linen,.225);
  soft(x,.329,z-.37,1.31,.242,.164,clay,.078);
  for(const i of [-1,1])soft(x+i*.69,.27,z-.05,.164,.173,.59,clay,.079);
  for(const s of [-1,1])for(let i=0;i<10;i++)box(x+s*(.137+i*.044),.117,z+.462,.024,.008,.006,ivory);
  // Embroidered paw print on the front of the cushion.
  const stitch=(dx,y,r)=>rod(x+dx,y,z+.462,x+dx,y,z+.469,r,ivory,r,12);
  stitch(0,.092,.049);for(const i of [-1,1]){stitch(i*.033,.162,.019);stitch(i*.068,.137,.018)}
  return {...anchor(x,0,z,.294),entry:anchor(x,0,z+(loft?-.89:.89)),yaw:tier===1?-pi/2:pi/2}
 }
 function kitchen(x,z,w){
  at(x,0,z,0,()=>{
   block(0,.39,w,.795,1.92);shade(0,.46,w+.11,.99);
   box(0,.483,.365,w,.887,.728,ink);
   for(let i=0;i<4;i++){
    const l=w*(i-1.5)/4;
    box(l,.485,.743,w/4-.019,.831,.045,ocean);box(l,.805,.783,.155,.043,.051,gilt);
    box(l,2.338,.241,w/4-.018,.793,.461,i===3?wood:oak);
    // Recessed cabinet panels, brass escutcheons and shaker rails.
    for(const side of [-1,1]){
     const X=l+side*(w*.125-.059);
     box(X,2.338,.477,.043,.723,.023,wood);
     box(l,2.338+side*.34,.477,w*.25-.106,.042,.023,wood);
     if(i!==1){
      box(X,.481,.77,.032,.751,.012,0x19516a);
      box(l,.481+side*.361,.77,w*.25-.096,.031,.013,0x19516a)
     }
    }
    for(const d of [-1,1])rod(l+d*.061,.805,.764,l+d*.061,.805,.79,.016,brass);
    box(l,1.923,.367,w*.25-.112,.021,.138,0xffedaa);
    if(i!==3)box(l,2.041,.491,.199,.029,.052,brass)
   }
   box(0,.963,.412,w+.038,.069,.822,brass);
   soft(0,.971,.406,w+.062,.102,.838,0xfff4dd,.042);
   for(let i=0;i<3;i++)for(let j=0;j<10;j++)box((j-4.5)*w*.1,1.159+i*.272,.034,w*.10-.008,.261,.056,i===1?mint:0xccede2);
   const sx=w*.219;
   box(sx,1.024,.422,.58,.021,.413,ink);
   box(sx,1.042,.422,.483,.022,.34,0x638598);
   cyl(sx,1.055,.435,.063,.004,ink);cyl(sx,1.058,.435,.041,.004,brass);
   for(const j of [-1,1]){
    cyl(sx+j*.093,1.071,.144,.031,.102,brass);
    box(sx+j*.117,1.124,.144,.091,.019,.037,j>0?clay:mint)
   }
   cyl(sx,1.222,.144,.024,.396,brass);box(sx,1.415,.285,.047,.05,.326,brass);
   cyl(sx,1.378,.423,.026,.096,brass);
   details.stove(-sx);box(-sx,1.036,.41,.736,.036,.536,ink);
   for(const sign of [-1,1])cyl(-sx+sign*.183,1.057,.41,.131,.007,0x5a7282);
   for(const i of [-1,1])cyl(w*.374+i*.101,2.056,.487,.067,.22,i>0?clay:ivory);
   box(w*.374,1.948,.38,w*.255,.056,.461,oak);box(0,1.909,.284,w,.029,.109,0xffedaa)
  })
 }
 // Brass-handled wardrobe. The front plane is also the touch target.
 function wardrobe(x,z,angle=0){
  const w=loft?1.12:villa?1.74:1.52,h=2.46;
  let point;
  at(x,0,z,angle,()=>{
   block(0,.37,w,.74,h);shade(0,.41,w+.18,.92);
   for(const j of [-1,1])for(const k of [.13,.56])cyl(j*(w/2-.113),.088,k,.055,.176,wood,.074);
   box(0,1.255,.334,w-.06,2.18,.646,wood);
   for(const y of [.17,.554,2.17,2.384]){
    const cap=y>2.3||y<.2;
    soft(0,y,.367,cap?w:w-.053,cap?.116:.054,cap?.734:.674,cap?oak:brass,.042)
   }
   for(const j of [-1,1]){
    const mid=j*(w-.079)/4,dw=(w-.112)/2;
    box(mid,.373,.66,dw,.281,.061,oak);
    box(mid,.379,.709,.168,.032,.058,gilt);
    box(mid,1.365,.66,dw,1.537,.06,ink);
    box(mid,1.365,.692,dw-.083,1.448,.018,ocean);
    for(let i=-2;i<=2;i++)box(mid+i*(dw-.128)/5,1.365,.705,(dw-.128)/5-.012,1.327,.016,i%2?0x216272:0x207082);
    const x=j*.083;
    for(const q of [-1,1])rod(x,1.299+q*.11,.697,x,1.299+q*.11,.756,.027,brass);
    cyl(x,1.299,.76,.021,.292,gilt)
   }
   const g=signCanvas(544,88).getContext('2d');g.fillStyle='#112c46';g.fillRect(0,0,544,88);
   g.textAlign='center';g.fillStyle='#ffe198';g.font='bold 58px Georgia';g.fillText('WARDROBE',272,66);
   picture(g,0,2.266,.661,w-.13,.151);
   for(const j of [-1,1]){
    for(const h of [.625,2.09])box(j*(w-.079)/4,h,.721,(w-.095)/2,.049,.032,oak);
    for(const h of [.734,1.354,2.014])cyl(j*(w/2-.063),h,.723,.018,.092,gilt)
   }
   // A raised brass hanger reads even at low resolution.
   const bar=(x,y,X,Y)=>rod(x,y,.726,X,Y,.726,.013,gilt,.013,6);
   bar(-.214,1.635,.214,1.635);for(const j of [-1,1])bar(j*.214,1.635,0,1.748);
   bar(0,1.748,0,1.81);
   for(let i=0;i<12;i++){
    const a=-pi/2+i*pi/8,b=a+pi/8;
    bar(.061*Math.cos(a),1.871+.061*Math.sin(a),.061*Math.cos(b),1.871+.061*Math.sin(b))
   }
   point={...anchor(0,0,.765,h),angle:th,width:w}
  });
  return point
 }
 function safe(x,z){
  at(x,0,z,0,()=>{
   block(0,.631,1.645,1.242,1.891);shade(0,.675,1.93,1.37);
   for(let i=-7;i<=7;i++)box(i*.142,1.521,.044,.126,3.023,.079,i%2?wood:oak);
   box(0,1.452,.077,1.927,2.854,.043,ink);
   for(const i of [-1,1])box(i*.945,1.449,.104,.028,2.874,.042,gilt);
   soft(0,.136,.579,1.652,.224,.966,0x142637,.052);
   soft(0,.237,.579,1.692,.048,.98,brass,.044);
   // Chamfered steel case, recessed door and raised locking wheel. The front
   // inlay is UV-matched to the same gold hardware used on My Vault.
   const unit=.00592,point=(u,v,d)=>pt((u-300)*unit,.267+(294-v)*unit,d);
   const xyz=[],uv=[],fallback=[],metal=[];
   const texel=(u,v,d,color,light=1)=>{
    xyz.push(...point(u,v,d));uv.push(u/920,1-v/312);
    const base=new T.Color(color);
    fallback.push(base.r*light,base.g*light,base.b*light);metal.push(light,light,light)
   };
   const surface=(a,b,c,d,shade,light=1)=>{
    for(const p of [a,b,c,c,d,a])texel(...p,shade,light)
   };
   function band(A,B,col,picture=false){
    for(let i=0;i<A.length;i++){
     const j=(i+1)%A.length;
     if(picture)surface(A[i],A[j],B[j],B[i],col);
     else face(col,point(...A[i]),point(...A[j]),point(...B[j]),point(...B[i]))
    }
   }
   const outline=(l,t,r,b,k,d)=>[[l+k,t,d],[r-k,t,d],[r,t+k,d],[r,b-k,d],[r-k,b,d],[l+k,b,d],[l,b-k,d],[l,t+k,d]];
   const rim=(n,d)=>outline(160+n,31+n,438-n,294-n,17,d);
   let last=rim(5,.139);
   for(const [n,z,color] of [[0,.177,0x6c8493],[0,.223,0x384e62],[4,.239,0x253445],[4,.402,0x43556b],[4,.777,0x1e2b3d],[4,.862,0x445864],[0,.873,0x758798],[0,.924,0x293d4d],[3,.945,gilt]]){
    const next=rim(n,z);band(last,next,color);last=next
   }
   const throat=outline(187,60,414,267,21,.955);
   band(last,throat,0xba8434,true);
   const inside=outline(193,65,410,263,20,.91);
   band(throat,inside,0x825722);
   const seal=outline(196,68,408,261,19,.923);
   band(inside,seal,0x070f1d);
   const door=outline(199,71,406,258,17,.956);
   band(seal,door,0x516076);
   // The wheel is separate from the steel behind it. Its silhouette casts
   // soft contact shadows on the underlying brushed metal.
   const plate=canvas(512),grad=plate.createLinearGradient(92,0,284,512);
   grad.addColorStop(0,'#3c485d');grad.addColorStop(.5,'#263241');grad.addColorStop(1,'#111e2c');
   plate.fillStyle=grad;plate.fillRect(0,0,512,512);
   let seed=38;
   for(let i=0;i<9000;i++){
    seed=(seed*16807)%2147483647;
    plate.fillStyle=i%2?'#00020a0d':'#c0ddff0a';
    plate.fillRect((seed>>3)%512,seed%512,seed%27+1,1)
   }
   plate.lineWidth=38;plate.strokeStyle='#070e1b70';plate.shadowColor='#000913cc';plate.shadowBlur=26;plate.beginPath();plate.arc(249,283,147,0,tau);plate.stroke();
   plate.lineWidth=21;
   for(let i=0;i<8;i++){
    plate.beginPath();plate.moveTo(249,283);plate.lineTo(249+186*Math.cos(i*pi/4),283+186*Math.sin(i*pi/4));plate.stroke()
   }
   const doorMap=new T.CanvasTexture(plate.canvas);doorMap.colorSpace=T.SRGBColorSpace;
   const plateGeo=new T.BufferGeometry(),xy=[],coord=[];
   for(let i=0;i<door.length;i++)for(const p of [[302,166,.956],door[i],door[(i+1)%door.length]]){
    xy.push(...point(...p));coord.push((p[0]-199)/207,1-(p[1]-71)/187)
   }
   plateGeo.setAttribute('position',new T.BufferAttribute(new Float32Array(xy),3));plateGeo.setAttribute('uv',new T.BufferAttribute(new Float32Array(coord),2));
   plateGeo.computeVertexNormals();
   const inset=new T.Mesh(plateGeo,roomInk(doorMap,'metal',{side:T.DoubleSide,metalness:.28}));
   inset.name='Vault · recessed steel door';group.add(inset);
   const stud=(x,y,z,r,tone)=>{
    const axis=(d,l,m,c)=>rod((x-300)*unit,.267+(294-y)*unit,z+d,(x-300)*unit,.267+(294-y)*unit,z+d+l,r*unit,c,m*unit,14);
    axis(0,.014,r,0x1b1b23);axis(.014,.011,r*.716,tone)
   };
   for(const side of [-1,1])for(const up of [-1,1]){
    const a=side<0?173:427,b=up<0?52:265;
    stud(a,b,.948,5.1,gilt);stud(side<0?193:407,up<0?52:277,.946,3.6,brass)
   }
   for(const [u,v] of [[216,86],[378,86],[397,105],[397,230],[214,245],[379,246]])stud(u,v,.953,3.04,0x97b1c3);
   for(const v of [114,224]){
    const Y=.267+(294-v)*unit;
    box(-.644,Y,.987,.161,.147,.061,0x0c1720);
    box(-.647,Y,1.016,.15,.129,.047,0x546b80);
    for(const [off,len,color] of [[0,.19,0x29394b],[0,.109,0x728697],[-.091,.029,gilt],[.091,.029,gilt]])
     cyl(-.66,Y+off,1.055,.047+(off!==0?.005:len<.18?.003:0),len,color,.047+(off!==0?.005:len<.18?.003:0),18)
   }
   soft(.539,.983,.986,.079,.186,.078,0x0c1420,.018);
   for(const y of [164,179])stud(391,y,1.021,2.65,gilt);
   const ring=(r,z)=>Array.from({length:64},(_,i)=>[301+r*Math.cos(tau*i/64),170+r*Math.sin(tau*i/64),z]);
   function lathe(parts,base){
    let prev=null;
    for(const [r,z,shade,pic] of parts){const row=ring(r,z);if(prev)band(prev,row,shade||base,pic);prev=row}
   }
   lathe([[59,1.046],[59,1.098,0x925323],[56,1.112,gilt,true],[50,1.112,brass,true],[47.7,1.1,gilt,true],[47.7,1.046,0x945c26],[59,1.046,brass]],brass);
   for(let i=0;i<8;i++){
    const a=i*pi/4,dx=Math.cos(a),dy=Math.sin(a);
    const bar=(r0,r1,w0,w1,tone)=>{
     const p=j=>[(1+j*dx)*unit,.267+(124-j*dy)*unit,1.109];
     rod(...p(r0),...p(r1),w0*unit,tone,w1*unit,16)
    };
    bar(15,48,4.7,4.2,0xffbc42);bar(45,54,5,6.5,brass);bar(52,60,6.5,6.5,gilt);
    bar(59,68,6.2,5.8,brass);bar(68,79,5.8,.65,gilt)
   }
   lathe([[0,.954],[15,.954],[16,1.079],[25,1.088],[25,1.147,0x9b5d18],[22,1.158,gilt,true],[16,1.16,brass,true],[15,1.178,gilt,true],[12,1.191,brass,true],[9,1.195,gilt,true],[0,1.197,gilt,true]],brass);
   const hardware=new T.BufferGeometry();
   hardware.setAttribute('position',new T.BufferAttribute(new Float32Array(xyz),3));
   hardware.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2));
   hardware.setAttribute('color',new T.BufferAttribute(new Float32Array(fallback),3));
   hardware.computeVertexNormals();
   const finish=new MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,metalness:.31,roughness:.43});
   const wheel=new T.Mesh(hardware,finish);wheel.name='Vault · gold and steel fittings';group.add(wheel);
   const art=new Image();art.onload=()=>{
    if(gone)return;
    const map=new T.Texture(art);map.needsUpdate=true;
    map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    hardware.setAttribute('color',new T.BufferAttribute(new Float32Array(metal),3));
    finish.map=map;finish.needsUpdate=true
   };art.src='vault-wave.webp';
   const g=signCanvas(512,128).getContext('2d');g.fillStyle='#122b43';g.fillRect(0,0,512,128);g.strokeStyle='#d6a253';g.lineWidth=4;g.strokeRect(4,4,504,120);
   g.fillStyle='#ffde89';g.font='bold 71px Georgia';g.textAlign='center';g.fillText('V A U L T',256,89);
   picture(g,0,2.207,.121,1.348,.337);
   box(0,2.744,.221,1.298,.098,.236,brass);box(0,2.689,.228,1.143,.034,.168,0xffefbd)
  });
  return anchor(x,0,z+1.235,2.47)
 }
 function wall(l,r,z,high=H){
  if(l>=r)return;
  const x=(l+r)/2,w=r-l;
  box(x,high/2,z,w,high,.16,wallColor);block(x,z,w,.154,high);
  box(x,.092,z,w,.174,.224,ivory);box(x,high-.108,z,w,.188,.309,ivory)
 }
 function door(x,z){
  block(x,z+.151,1.469,.304,2.516);
  box(x,1.26,z,1.473,2.512,.282,ivory);box(x,1.211,z+.035,1.31,2.414,.293,ink);
  for(const i of [-1,1])for(const j of [.626,1.762])box(x+.294*i,j,z+.186,.516,.943,.052,ocean);
  rod(x+.479,1.137,z+.195,x+.479,1.137,z+.321,.07,brass);box(x+.36,1.137,z+.321,.298,.054,.063,gilt);
  box(x,.024,z+.189,1.515,.047,.381,oak);shade(x,z+.335,1.682,.487,.292);
  // An eye-level brass sign faces the inside of every home.
  const g=signCanvas(512,182).getContext('2d');
  g.fillStyle='#072a3a';g.fillRect(0,0,512,182);
  g.strokeStyle='#ffce73';g.lineWidth=8;g.strokeRect(6,6,500,170);
  g.textAlign='center';g.fillStyle='#fff6df';g.font='900 91px Arial';g.fillText('EXIT',256,94);
  g.fillStyle='#ffce73';g.font='700 42px Arial';g.fillText('BOARDWALK',256,151);
  picture(g,x,1.839,z+.224,1.18,.42)
 }
 function rail(l,r,z){
  const len=r-l,mid=(l+r)/2;
  block(mid,z,len,.108,1.088);
  for(const h of [.169,.588,1.02])box(mid,h,z,len,.043,.04,villa?0x96b0b4:ivory);
  box(mid,1.108,z,len+.06,.101,.113,villa?oak:wood);
  const n=Math.max(1,Math.ceil(len/1.765));
  for(let i=0;i<=n;i++)box(l+len*i/n,.552,z,.092,1.123,.098,villa?ink:ivory)
 }
 function deck(l,r,end){
  parquet(l,r,Z,end,0,true);
  rail(l,r,end);
  for(const x of [l,r])at(x,0,Z,-pi/2,()=>rail(0,end-Z,0))
 }
 function curtains(x,z,size){
  block(x,z,.525,.176,size,0,false);
  for(let i=0;i<7;i++){
   const a=x+(i-3)*.076,d=z+i%2*.035;
   cyl(a,size*.5,d,.055,size*.944,i%2?linen:0xdbcfb8,.065);
   cyl(a,size*.075,d,.058,.033,brass)
  }
  for(const j of [-1,1])box(x,size*.428+j*.031,z+.096,.497,.027,.014,brass)
 }
 function entryWall(l,r,z,h=H){
  wall(l,r,z,h);
  box(l,.5*h,z,.165,h,.192,ivory);box(r,.5*h,z,.165,h,.192,ivory)
 }
 function oceanLounge(){
  const top=up+3.88,mid=(X+edgeX)/2,w=edgeX-X,length=startZ-endZ;
  // Open the end of the gallery beyond the four frames.
  at(X,0,0,-pi/2,()=>{
   wall(-Z,3.34,0,top);
   box(4.49,(top+3.21)/2,0,2.32,top-3.21,.16,wallColor);
   block(4.49,0,2.32,.16,top-3.21,3.21,false);
   for(const a of [3.34,5.56]){
    box(a,1.61,0,.129,3.22,.262,oak);block(a,0,.129,.258,3.22)
   }
   box(4.45,3.15,0,2.36,.17,.27,oak);
   const g=signCanvas(640,170).getContext('2d');
   g.fillStyle='#10364a';g.fillRect(0,0,640,170);
   g.strokeStyle='#f5c771';g.lineWidth=9;g.strokeRect(8,8,624,154);
   g.fillStyle='#ffe5a4';g.textAlign='center';g.font='900 91px Georgia,serif';
   g.fillText('UPSTAIRS',320,118,565);
   picture(g,4.45,3.504,.116,1.94,.516)
  });
  // Top and bottom landings lead into a single uninterrupted flight.
  parquet(X,edgeX,startZ,Z,0);parquet(X,edgeX,-Z,endZ,up);
  parquet(edgeX,loungeX,-Z,Z,up);
  // The lounge occupies a separate bay above the neighbouring roofline.
  // Close the underside, riser wall and front of the inaccessible bay.
  const bay=(edgeX+loungeX)/2,span=loungeX-edgeX;
  box(bay,up-.148,0,span,.28,2*Z,ivory);
  box(mid,up-.148,(-Z+endZ)/2,w,.28,Z+endZ,ivory);
  box(mid,(up-.28)/2,(-Z+endZ)/2,w,up-.28,Z+endZ,wallColor);
  box((X+loungeX)/2,-.235,0,loungeX-X,.45,2*Z,ivory);
  box(bay,up*.5,Z,span,up,.24,ivory);
  // Recessed teak shutters, stone pilasters and continuous balcony trim.
  for(let j=0;j<3;j++){
   const x=edgeX+(j+.5)*span/3;
   box(x,1.625,Z+.138,1.73,2.81,.064,ink);
   box(x,1.625,Z+.179,1.57,2.62,.03,0x284457);
   for(let k=0;k<13;k++)box(x,.43+k*.2,Z+.22,1.52,.132,.112,wood);
   for(const side of [-1,1]){
    box(x+side*.782,1.625,Z+.22,.07,2.667,.122,oak);
    box(x+side*span/6,1.647,Z+.126,.178,3.312,.269,ivory)
   }
  }
  for(const h of [.092,3.143,up])box(bay,h,Z+.162,span+.086,.133,.31,h===3.143?oak:ivory);
  // Structural ledger along the stair bay and below the seaward deck.
  box(mid,-.206,Z+.021,w,.416,.292,ivory);
  box(mid,-.079,Z+.13,w,.064,.109,oak);
  box(0,-.203,0,2*X,.382,2*Z,ivory);
  box(0,-.207,(Z+terraceEnd)*.5,16.85,.392,terraceEnd-Z+.068,ivory);
  box(0,-.067,terraceEnd+.057,16.89,.127,.157,oak);
  for(const side of [-1,1])box(side*8.416,-.067,(Z+terraceEnd)*.5,.154,.127,terraceEnd-Z+.161,oak);
  // The loaded Bay Villa supplies the lower floors beneath the deck.
  temporary=batch(group);
  const steps=21,d=length/steps;
  for(let i=0;i<steps;i++){
   const z=startZ-(i+.5)*d,h=(i+.5)*up/steps;
   box(mid,h/2,z,w,h,d+.001,ivory);box(mid,h-.022,z,w,.044,d+.035,oak);
   box(mid,h-.03,z+d*.5+.018,w-.05,.024,.016,gilt);
   box(mid,h+.004,z,1.47,.009,d+.024,ocean);
   for(const side of [-1,1])box(mid+side*.655,h+.01,z,.024,.006,d+.024,linen);
   block(mid,z,w,d,h,0,false)
  }
  at(edgeX,up,endZ,-pi/2,()=>rail(0,Z-endZ,0)); // temporary guard
  const fallback=temporary.finish();temporary=null;
  showStairs149(group,stairRequest.signal,fallback).catch(()=>{
   if(!gone)console.warn("Staircase model unavailable. Using the local stairs.")
  });
  for(const x of [X+.088,edgeX-.088]){
   for(let j=0;j<=steps;j+=2)box(x,.528+up*j/steps,startZ-j*d,.065,1.07,.071,ink);
   for(const h of [.5,1.075])rod(x,h,startZ,x,h+up,endZ,.044,h>1?oak:brass);
   block(x,(startZ+endZ)/2,.082,length,up+1.08)
  }
  box(edgeX,up/2,(Z+endZ)/2,.139,up,Z-endZ,wallColor);
  block(edgeX,(Z+endZ)/2,.142,Z-endZ,up);
  wall(X,loungeX,-Z,top);
  at(loungeX,0,0,-pi/2,()=>wall(-Z,Z,0,top));
  box((X+loungeX)/2,top+.09,0,loungeX-X,.18,Z*2,ivory);
  block((X+loungeX)/2,0,loungeX-X,Z*2,.18,top,false);
  for(const x of [9.85,12.35,14.24,16.13]){
   box(x,top-.09,0,.156,.18,2*Z,oak);block(x,0,.156,2*Z,.18,top-.18,false)
  }
  // Full-height sea windows look directly out on the animated pier.
  block((X+loungeX)/2,Z,loungeX-X,.142,top);
  box(mid,.542,Z,w,1.084,.16,wallColor);
  box(mid,1.088,Z,w,.098,.246,oak);
  box((X+loungeX)/2,top-.17,Z,loungeX-X,.34,.201,ivory);
  for(const x of [X,edgeX,13.06,15.02,loungeX]){
   const bottom=x===X?0:up;
   box(x,(top+bottom)/2,Z,.112,top-bottom,.161,ink)
  }
  box(mid,up,Z,w,.155,.166,oak);
  box((loungeX+edgeX)/2,up+.325,Z,loungeX-edgeX,.65,.194,ivory);
  box((loungeX+edgeX)/2,up+.668,Z,loungeX-edgeX,.06,.26,oak);
  // Move seven former divider prints to the landing, reading room and display tables.
  at(0,up,0,0,()=>{
   curtains(16.6,Z-.18,3.63);curtains(11.55,Z-.18,3.63);
   rug(14.49,1.43,3.95,3.84,'#296775');
   sofa(16.31,1.258,-pi/2,null,'lounge');sofa(14.264,-.29,0,null,'lounge');
   at(14.41,0,1.28,0,()=>{
    furnish('loungeTable',1.13);shade(0,0,1.26,1.26);
    block(0,0,1.024,1.024,.581);tabletop('16',.441,.39,'pedestal')
   });
   plant(16.15,4.446,1.47);plant(16.28,-4.69,1.36);
   frame('19',9.87,1.945,-Z+.088,1.494,1.203,true);
   at(loungeX-.088,0,0,-pi/2,()=>{
    frame('7',-3.051,1.852,0,1.384,1.377,true);
    frame('17',1.286,1.984,0,1.937,1.104)
   });
   block(16.15,4.446,1.24,1.27,2.196,0,false);
   block(16.28,-4.69,1.18,1.18,2.06,0,false);
   // Brass reading lamp and oak bookcase with a framed print.
   const x=16.31,z=-.302;
   cyl(x,.04,z,.28,.08,ink);cyl(x,.91,z,.029,1.78,brass);
   details.lamp(x,1.489,z,.384,.43);
   block(x,z,.57,.57,1.94);
   at(13.58,0,-Z+.1,0,()=>{
    block(0,.23,4.02,.501,1.02);shade(0,.3,4,.94);
    box(0,.529,.04,4.01,.926,.074,wood);
    for(const y of [.137,.547,.957])box(0,y,.261,4.088,.073,.504,oak);
    for(const x of [-1.992,-.997,.012,.996,1.992])box(x,.546,.257,.053,.874,.502,wood);
    for(let i=0;i<4;i++)for(let j=0;j<6;j++)for(let k=0;k<2;k++){
     const x=i-1.893+j*.132,h=.235+.031*((i+j+k)%4),y=.175+k*.41;
     box(x,y+h/2,.253,.117,h,.311,[clay,ink,gilt,ocean,ivory,mint][(i+j+3*k)%6]);
     box(x,y+.074,.412,.089,.014,.012,linen)
    }
    for(const s of [-1,1])details.shelf(s*1.53,.996,.25);
    frame('13',0,2.331,0,1.598,.938,true);
    // Freestanding brass-topped plinths flank the bookcase instead of a stack of prints.
    for(const [x,id] of [[-1.411,'14'],[1.411,'15']])at(x,0,.898,0,()=>{
     block(0,0,.81,.81,1.053);shade(0,0,1.03,1.04);
     cyl(0,.117,0,.406,.209,ink,.36,32);cyl(0,.222,0,.363,.035,brass,.363,32);
     cyl(0,.593,0,.309,.714,ocean,.306,32);
     for(let i=0;i<18;i++)cyl(.305*Math.sin(i*tau/18),.589,.305*Math.cos(i*tau/18),.015,.705,ink);
     cyl(0,.944,0,.347,.046,brass,.384,32);
     cyl(0,1.001,0,.414,.073,ivory,.414,32);
     tabletop(id,1.038,.361,'pedestal')
    });
    at(0,0,.246,0,()=>tabletop('18',.994,.217,'pedestal'))
   })
  })
 }
 function staircase(){
  const len=stepIn-stepOut,stairW=stairsR-stairsL;
  const slope=(z)=>rise*clamp((stepIn-z)/len,0,1);
  const n=18;
  for(let j=0;j<n;j++){
   const z=stepIn-(j+.5)*len/n,h=slope(z);
   box((stairsL+stairsR)/2,h/2,z,stairW,h,len/n+.002,ivory);
   box((stairsL+stairsR)/2,h-.024,z,stairW+.054,.052,len/n+.028,oak);
   block((stairsL+stairsR)/2,z,stairW,len/n,h,0,false)
  }
  for(const side of [stairsL,stairsR]){
   block(side,(stepIn+stepOut)/2,.106,len,rise+1.108,0,false);
   solids.push([side-.053,side+.053,stepOut,stepIn,0,rise]);
   for(let j=0;j<=n;j+=2){
    const z=stepIn-j*len/n;
    box(side,slope(z)+.517,z,.068,1.061,.072,ink)
   }
   for(const h of [.492,1.072])rod(side,h,stepIn,side,h+rise,stepOut,.045,wood)
  }
  box((stairsR+X)/2,rise/2-.026,0,X-stairsR,rise,2*Z,wallColor);
  box((stairsL+stairsR)/2,rise/2-.026,(-Z+stepOut)/2,stairW,rise,Z+stepOut,wallColor);
  block((stairsR+X)/2,0,X-stairsR,2*Z,rise,0,false);
  block((stairsL+stairsR)/2,(-Z+stepOut)/2,stairW,Z+stepOut,rise,0,false);
  at(stairsR,rise,stepOut,-pi/2,()=>rail(0,stepIn-stepOut,0));
  for(const [side,a,b] of [[stairsL,-Z,stepOut],[stairsR,stepIn,Z]]){
   at(side,rise,a,-pi/2,()=>rail(0,b-a,0));
   block(side,(a+b)/2,.103,b-a,rise)
  }
  parquet(stairsR,X,-Z,Z,rise);parquet(stairsL,stairsR,-Z,stepOut,rise)
 }
 // Room shells. A glass opening has no collision plane unless there is no
 // outside floor. The ground-floor cottage porch is a separate walkable deck.
 parquet(-X,loft?stairsR:X,-Z,Z,0);
 box(0,H+.089,0,X*2,.178,Z*2,ivory);block(0,0,X*2,Z*2,.18,H,false);
 const beams=villa?7:loft?5:3;
 for(let i=0;i<beams;i++){
  const x=(i-(beams-1)*.5)*2.34;
  box(x,H-.082,0,.162,.164,Z*2,oak);block(x,0,.162,Z*2,.164,H-.164,false)
 }
 wall(-X,X,-Z);
 for(const side of villa?[-1]:[-1,1])at(side*X,0,0,-pi/2*side,()=>wall(-Z,Z,0));
 if(villa)oceanLounge();
 let exit,bed,vault,spawn,closet;
 if(tier===1){
  // One window and a compact dinette-free plan.
  at(0,0,Z,pi,()=>{
   entryWall(-X,-2.934,0);entryWall(-.974,X,0);
   box(-1.954,.427,0,1.96,.854,.16,wallColor);box(-1.954,3.209,0,1.96,.782,.16,wallColor);
   block(-1.954,0,1.96,.16,2.963);
   for(const h of [.892,1.932,2.79])box(-1.954,h,0,2.033,h===1.932?.064:.106,.244,ivory);
   curtains(-3.006,.169,2.961);curtains(-.906,.169,2.961);door(.205,0)
  });
  // Leave the VAULT sign in view beside the owner on a phone as well.
  spawn={...anchor(1,0,.8),yaw:0};exit=anchor(-.205,0,Z-.274,2.37);
  vault=safe(0,-Z+.09);kitchen(-2.432,-Z+.091,2.66);
  closet=wardrobe(-1.956,Z-.089,pi);
  bedSet(2.398,-Z+.09);bed=dogBed(3.09,1.516);
  sofa(-X+.68,.348,pi/2,'0');coffee(-1.832,.348);
  plant(-3.323,2.762,1.04);pendant(-1.832,.348,2.599);
  at(X-.082,0,.557,-pi/2,()=>{
   frame('2',-.68,1.786,0,.864,1.14,true);frame('3',.69,1.786,0,.864,1.14)
  })
 }else if(loft){
  staircase();
  at(0,0,Z,pi,()=>{
   entryWall(-X,-5.64,0);entryWall(-3.05,1.028,0);entryWall(3.478,X,0);
   box(-4.345,rise/2,0,2.593,rise,.16,wallColor);block(-4.345,0,2.593,.16,rise,0,false);
   box(-4.345,H-.337,0,2.593,.674,.16,wallColor);
   block(-4.345,0,2.593,.16,.674,H-.674,false);
   box(2.253,H/2+1.467,0,2.451,H-2.934,.16,wallColor);
   block(2.253,0,2.451,.16,H-2.934,2.934,false);
   for(const i of [-1,1])curtains(2.253+i*1.396,.147,2.996);
   // Keep the centre lane open onto the porch. The exit itself sits in
   // the adjacent wall, clear of the dog bed and the staircase.
   door(4.497,0)
  });
  deck(-5.35,.05,6.85);
  for(const j of [-5.29,-.018]){
   box(j,1.545,6.774,.135,3.09,.135,ivory);block(j,6.774,.135,.135,3.09)
  }
  box(-2.65,3.119,5.96,5.56,.114,2.012,wood);block(-2.65,5.96,5.56,2.012,.114,3.062,false);
  plant(-4.621,5.88,.934);
  spawn={...anchor(-2.25,0,2.15),yaw:0};exit=anchor(-4.497,0,Z-.245,2.37);
  vault=safe(-2.25,-Z+.09);kitchen(-4.741,-Z+.09,2.682);
  sofa(-X+.68,1.52,pi/2,'0');coffee(-3.418,1.52);
  dining(-.443,-1.737);bed=dogBed(-.336,4.184);
  plant(-5.775,4.031);
  pendant(-3.418,1.52,2.59);pendant(-2.25,3.471,4.28);
  at(-X+.082,0,-1.34,pi/2,()=>{
   frame('2',-.66,1.902,0,.796,1.054,true);frame('3',.64,1.902,0,.796,1.054)
  });
  // A line of small art pieces leads up to the landing.
  frame('5',-.194,1.747,-Z+.082,1.02,1.181,true);
  at(0,rise,0,0,()=>{
   closet=wardrobe(1.55,-Z+.092);
   deck(2.85,5.9,6.56);bedSet(4.382,-Z+.092);plant(5.623,4.29);
   at(X-.082,0,-2.318,-pi/2,()=>frame('6',0,1.872,0,.938,1.347,true));
   at(X-.082,0,.364,-pi/2,()=>credenza('8','9','7'));
   for(const j of [2.892,5.795])curtains(j,4.84,2.94);
   rug(4.252,-1.544,2.95,1.648,'#ad6053');pendant(4.102,.528,2.55)
  })
 }else{
  at(0,0,Z,pi,()=>{
   entryWall(-X,-7.193,0);entryWall(7.193,X,0);
   box(0,H-.22,0,14.4,.441,.242,ivory);block(0,0,14.4,.242,.441,H-.441,false);
   for(const i of [-1,1]){
    curtains(i*7.15,.22,3.928);
    for(let j=0;j<3;j++){
     const x=i*(3.021+j*1.372);
     box(x,1.932,0,.065,3.846,.099,ink);block(x,0,.065,.1,3.876)
    }
   }
  });
  deck(-8.41,8.41,terraceEnd);
  for(const i of [-1,1]){
   plant(i*7.54,7.18,1.227);
   sofa(i*5.496,6.51,0,null,'terrace');
   cyl(i*3.372,.357,6.884,.152,.692,brass);cyl(i*3.372,.704,6.884,.436,.098,ivory);
   block(i*3.372,6.884,.815,.815,.78)
  }
  spawn={...anchor(-2.25,0,1.66),yaw:0};exit=anchor(0,0,-Z+.332,2.337);
  door(0,-Z);vault=safe(-2.25,-Z+.09);
  at(-5.928,0,-Z+.439,0,()=>{
   block(0,0,4.62,.66,2.4);furnish('kitchen');
   // Cabinet joinery and hardware fitted onto the source units. Leave the
   // inset sink, extractor and cooktop unobstructed.
   for(let i=0;i<6;i++){
    const cx=-1.39+(i+.5)*3.7/6;
    box(cx,.455,.317,.603,.782,.018,i===3?ink:ocean);
    box(cx,.782,.344,.212,.018,.029,gilt);
    if(i===3){
     box(cx,.413,.329,.479,.416,.011,0x172432);
     for(const dx of [-.142,0,.142])rod(cx+dx,.684,.323,cx+dx,.684,.352,.034,brass)
    }
    if(i!==3&&i!==4){
     box(cx,1.951,.309,.602,.875,.021,wood);
     box(cx,1.574,.334,.182,.021,.029,gilt);
     for(const sign of [-1,1]){
      box(cx+sign*.25,1.951,.323,.026,.819,.014,oak);
      box(cx,1.951+sign*.397,.323,.524,.026,.014,oak)
     }
    }
   }
   for(const sign of [-1,1]){
    box(-1.84+.218*sign,.998,.308,.423,1.964,.022,0xb3baba);
    box(-1.84+.067*sign,1.155,.347,.031,.446,.059,ink)
   }
   for(const dx of [-.159,.159])for(const dz of [-.101,.125])
    cyl(.911+dx,.912,dz,.081,.005,0x384553);
   plant(1.992,.072,.332,.904)

  });
  at(-5.837,0,-3.171,0,()=>{
   block(0,0,3,1.3,.972);shade(0,0,3.26,1.61);furnish('island');
   for(const i of [-1,0,1]){
    const x=i*.933;
    pendant(x,0,2.65,.345);
    at(x,0,.883,0,()=>{block(0,0,.408,.41,.77);shade(0,0,.57,.57);furnish('stool')})
   }
   for(let i=-9;i<=9;i++)box(i*.144,.447,.402,.129,.809,.023,wood);
   box(0,.084,.412,2.73,.084,.036,ink);
   box(0,.795,.413,2.74,.016,.037,brass);
   plant(-1.164,0,.526,.921)
  });
  sofa(-X+.68,1.711,pi/2,'0');coffee(-5.73,1.711);
  closet=wardrobe(X-.088,-1.56,-pi/2);
  dining(5.301,2.508);bedSet(5.656,-Z+.091);bed=dogBed(4.174,-1.511);

  // Corbelled slat wall separates the sleeping alcove and public gallery.
  for(let i=0;i<14;i++)box(2.873,H/2,-5.435+i*.313,.145,H,.132,wood);
  block(2.873,-3.389,.154,4.208,H);
  at(1.851,0,1.296,0,()=>{
   shade(0,0,.962,.967);block(0,0,.852,.852,1.032);
   cyl(0,.488,0,.342,.933,ink,.275);cyl(0,.075,0,.442,.126,oak);
   cyl(0,.967,0,.482,.123,0xfff4dd);tabletop('pedestal',1.032,.394)
  });
  at(-X+.082,0,-1.047,pi/2,()=>{
   frame('2',-.74,1.865,0,.89,1.15,true);frame('3',.73,1.865,0,.89,1.15)
  });
  frame('5',1.806,1.849,-Z+.082,1.068,.878,true);
  at(X-.082,0,1.27,-pi/2,()=>credenza('8','9','6'));
  // Two full portraits with clear gaps to each other and the alcove edges.
  at(2.792,0,-3.416,-pi/2,()=>{
   frame('11',-1.09,1.909,.055,1.146,1.562,true);
   frame('12',1.09,1.909,.055,1.146,1.562)
  });
 }
 let armor,statue;
 if(tier>1){
  const x=loft?-5.396:-7.58,z=loft?-2.91:4.36,a=loft?1.15:2.07;
  statue=armorStand(group,x,z,a);
  armor={...anchor(x,0,z,2.2),angle:a};block(x,z,1.18,1.18,2.12);
 }
 const shelfZ=[0,.348,1.52,1.711][tier],rack=shelves(group,X,shelfZ);
 const tintDetails=details.finish();
 const shell=fixed.finish(),plaster=walls.finish(),floorMaps=new Set(floors.filter(f=>!f.deck).map(f=>f.tex));
 const floorMats=group.children.filter(m=>m.isMesh&&m.material&&floorMaps.has(m.material.map)).map(m=>m.material);
 const parse=(hex,fallback)=>typeof hex==='number'&&Number.isInteger(hex)&&hex>=0&&hex<=0xffffff?hex:
  /^#?[a-f0-9]{6}$/i.test(String(hex))?parseInt(String(hex).replace('#',''),16):fallback;
 let plasterColor=parse(paint,villa?0xecddc0:loft?0xb1d4cc:0xc5deec),woodColor=null,lighting=0;
 function tones(){
  const tone=new T.Color([0xffffff,0xffdfa2,0xb6d7ff,0xe0b3db][lighting]);
  tintDetails(tone);shell.color.copy(tone);plaster.color.set(plasterColor).multiply(tone);
  for(const m of floorMats){
   const color=m.color;
   // Normalize the oak base before tinting, retaining its grain and contact shadows.
   if(woodColor===null)color.set(0xffffff);
   else{color.set(woodColor);color.r/=.657;color.g/=.415;color.b/=.237}
   color.multiply(tone)
  }
 }
 function setPaint(hex){plasterColor=parse(hex,plasterColor);tones()}
 function setFloor(hex){woodColor=parse(hex,woodColor);tones()}
 function setLight(idx){lighting=clamp(Number(idx)|0,0,3);tones()}
 slots.sort((a,b)=>Number(a.id)-Number(b.id));
 tones();setDisplays(displays);
 function surface(x,z){
  x-=ox;z-=oz;
  if(!Number.isFinite(x+z)||x< -X||z< -Z)return null;
  if(villa&&x>X&&x<=loungeX&&z<=Z)
   return [oy+up*(x>=edgeX?1:clamp((startZ-z)/(startZ-endZ),0,1)),'wood'];
  if(x>X)return null;
  if(z>Z){
   if(villa&&Math.abs(x)<=8.41&&z<=terraceEnd)return [oy,'wood'];
   if(loft&&x>=-5.35&&x<=.05&&z<=6.85)return [oy,'wood'];
   if(loft&&x>=2.85&&x<=5.9&&z<=6.56)return [oy+rise,'wood'];
   return null
  }
  if(!loft||x<stairsL)return [oy,'wood'];
  return [oy+(x>=stairsR?rise:rise*clamp((stepIn-z)/(stepIn-stepOut),0,1)),'wood']
 }
 function valid(x,z){
  const f=surface(x,z);if(!f)return null;
  x-=ox;z-=oz;
  for(const b of solids)if(x>b[0]-.272&&x<b[1]+.272&&z>b[2]-.272&&z<b[3]+.272)return null;
  return f
 }
 function advance(p,dx,dz){
  const count=Math.ceil(Math.hypot(dx,dz)/.078);
  if(!Number.isFinite(count)||count>250)return;
  for(let i=0;i<count;i++){
   if(valid(p.x+dx/count,p.z))p.x+=dx/count;
   if(valid(p.x,p.z+dz/count))p.z+=dz/count
  }
 }
 function headroom(x,z){
  const ground=surface(x,z);if(!ground)return 0;
  x-=ox;z-=oz;const floor=ground[0]-oy;
  let clearance=Infinity;
  for(const [a,b,d,e,h] of clips){
   if(h>floor+.3&&x>a-.28&&x<b+.28&&z>d-.28&&z<e+.28)clearance=Math.min(clearance,h-floor)
  }
  return clearance
 }
 // Intersect the third-person boom with walls, rails, stairs and furnishings.
 function fraction(a,b,pad=.13){
  const from=[a.x-ox,a.z-oz,a.y-oy],dir=[b.x-a.x,b.z-a.z,b.y-a.y];
  let best=1;
  for(const block of clips){
   let lo=0,hi=best;
   for(let i=0;i<3;i++){
    const l=block[i*2]-pad-from[i],r=block[i*2+1]+pad-from[i],d=dir[i];
    if(Math.abs(d)<1e-7){if(l>0||r<0){hi=-1;break}continue}
    lo=Math.max(lo,(d>0?l:r)/d);hi=Math.min(hi,(d>0?r:l)/d);if(lo>hi)break
   }
   if(lo<=hi)best=lo
  }
  return best
 }
 function dispose(){
  if(gone)return;
  gone=true;stairRequest.abort();statue?.dispose();rack.dispose();group.removeFromParent();
  for(const p of paintings)releaseFigure(p);
  for(const p of paintings)if(p.pending)p.pending.onload=p.pending.onerror=null;
  freeRoom(group);
  group.clear();paintings.length=floors.length=floating.length=0
 }
 return {group,spawn,exit,vault,armor,setArmor:statue?.set,setExtras:rack.set,extrasPoint:{x:ox-X+.6,y:oy,z:oz+shelfZ+1.29},slots,bed,closet,overlook:villa?oz+terraceEnd:null,surface,valid,advance,fraction,headroom,setPaint,setFloor,setLight,setDisplays,tick,dispose}
}

// Swap only the stair visuals. Movement, stair cameras and safety rails use
// the same local bounds whether the account asset is loaded or streaming.
async function showStairs149(group,signal,fallback){
 const response=await playerAsset('stairs-5149.bin',null,signal);
 const bytes=await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
 if(signal.aborted)return;
 const view=new DataView(bytes);
 if(view.getUint32(0)!==0x42573439)throw Error('Stair data');
 let offset=4;
 const parts=['Treads','Stringers','Balustrade_Rail','Balustrade_Glass'].map((key,i)=>{
  const n=view.getUint32(offset,true);offset+=4;
  if(n!==[756,72,144,180][i])throw Error('Stair data');
  const a=new Float32Array(n*3);
  for(let k=0;k<a.length;k++,offset+=2)a[k]=view.getInt16(offset,true)/2048;
  return {key,a}
 });
 if(offset!==bytes.byteLength)throw Error('Stair data');
 const meshes=parts.map(({key,a},i)=>{
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(a,3));g.computeVertexNormals();
  const color=new T.Color([oak,ink,brass,0x8bdedc][i]),rgb=new Float32Array(a.length),norm=g.attributes.normal.array;
  for(let k=0;k<rgb.length;k+=3){
   const light=.76+.23*norm[k+1]+.13*norm[k+2]+.09*norm[k];
   rgb[k]=light*color.r;rgb[k+1]=light*color.g;rgb[k+2]=light*color.b
  }
  g.setAttribute('color',new T.BufferAttribute(rgb,3));
  const mat=new MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,transparent:i===3,opacity:i===3?.26:1,
   depthWrite:i!==3,roughness:i===3?.18:.62,metalness:i===1?.26:0});
  if(!i){
   const coords=[];
   for(let k=0;k<a.length;k+=3)coords.push(a[k]/2.1,(Math.abs(norm[k+1])>.7?a[k+2]:-a[k+1])/2.1,5);
   finishRoom(g,mat,coords)
  }
  const mesh=new T.Mesh(g,mat);mesh.name='OD_Stair_'+key;return mesh
 });
 group.add(...meshes);fallback.visible=false
}
