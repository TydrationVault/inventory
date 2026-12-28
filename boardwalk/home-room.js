import {signCanvas} from './sign-resolution.js';
import {roomTile,finishRoom,planeFinish} from './villa-materials.js?v=0728212e06';
import {roomDetails,roomSurface,roomFinish,roomInk,collectible,freeRoom} from './coast-rooms.js';
import {MeshStandardMaterial} from './coast-pbr.js';
import {wearable,isWearable,capeDisplay} from './wearable5163.js?v=2612271115';
import {decor515} from './decor515.js?v=2612271115';
import {armorStand} from './stand515.js?v=2612271115';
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
 const loft=tier===2,villa=tier===3,group=new T.Group(),terraceEnd=13.5;
 group.name='Seaside home '+tier;group.position.set(ox,oy,oz);scene.add(group);
 const X=villa?9.5:loft?6.3:3.95,Z=villa?6.75:loft?5:3.5;
 const rise=3.12,H=villa?3.5:loft?rise+3.55:3.6,stepIn=2.85,stepOut=-2.25;
 // Ocean Modern is a stacked plan. Interior coordinates are the source
 // coordinates rotated 180° so the lanai looks out towards the live pier.
 const up=3.82,stairFoot=1.2,stairHead=7.08,stairEdge=-4.05;
 const stairY=x=>up*clamp((x-stairFoot)/(stairHead-stairFoot),0,1);
 let turnLock;
 const stairsL=.65, stairsR=2.35,solids=[],clips=[],slots=[],paintings=[];
 let gone=false,curY=0;
 const fixed=batch(group),walls=batch(group),floating=[];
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
 function face(color,...p){if(color===wallColor)walls.face(0xffffff,...p);else fixed.face(color,...p)}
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
  const v=quiet?.matches?0:t;rack.tick(v);turnLock(v);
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
  const top=villa&&curY>=up?3.05:H-curY;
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
  return {...anchor(x,0,z,.294),entry:anchor(x,0,z+.96),angle:th,yaw:th+pi/2}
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
  const w=loft?1.12:villa?2.6:1.52,h=2.46;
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
 // Split the wall at the safe. The back liner is inside the wall and
 // the strongest relief (handle centre) stops short of the plaster.
 function safe(x,z){
  at(x,0,z,0,()=>{
   block(0,0,1.92,.16,H);
   box(0,.126,0,1.92,.252,.16,wallColor);
   box(0,(H+2.51)*.5,0,1.92,H-2.51,.16,wallColor);
   box(0,1.381,-.074,1.92,2.258,.012,ink);
   for(const i of [-1,1]){
    box(i*.914,1.381,.001,.092,2.258,.154,oak);
    box(i*.89,1.381,.074,.018,2.258,.01,brass);
    box(0,1.134+i*.84,.001,1.74,.078,.154,ink);
    box(0,1.134+i*.846,.074,1.74,.013,.01,gilt)
   }
   box(0,.092,.033,1.92,.174,.158,ivory);
   box(0,H-.108,0,1.92,.188,.309,ivory);
   box(0,2.251,.001,1.74,.516,.154,ink);
   const g=signCanvas(512,128).getContext('2d');
   g.fillStyle='#122b43';g.fillRect(0,0,512,128);g.strokeStyle='#d6a253';g.lineWidth=4;g.strokeRect(4,4,504,120);
   g.fillStyle='#ffde89';g.font='bold 71px Georgia';g.textAlign='center';g.fillText('V A U L T',256,89);
   picture(g,0,2.253,.079,1.554,.3885);
   turnLock=details.safe(0,1.134,-.032)
  });
  return {...anchor(x,0,z+.081,2.47),angle:th}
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
 if(!villa){
 parquet(-X,loft?stairsR:X,-Z,Z,0);
 box(0,H+.089,0,X*2,.178,Z*2,ivory);block(0,0,X*2,Z*2,.18,H,false);
 const beams=loft?5:3;
 for(let i=0;i<beams;i++){
  const x=(i-(beams-1)*.5)*2.34;
  box(x,H-.082,0,.162,.164,Z*2,oak);block(x,0,.162,Z*2,.164,H-.164,false)
 }
 const safeX=loft?-2.25:0;wall(-X,safeX-.96,-Z);wall(safeX+.96,X,-Z);
 for(const side of [-1,1])at(side*X,0,0,-pi/2*side,()=>wall(-Z,Z,0));
 }
 let exit,bed,vault,spawn,closet;
 // SOL_OceanModern, metres. Rotate the survey to face the pier:
 // local (x,y,z) = (-source.x,source.y-.5,-5.5-source.z).
 // The two storeys overlap. Keep the cantilever, openings and stair cut
 // at their own elevations both for the camera and for visiting players.
 function oceanModern(){
  const ceiling=3.15,front=-5.33;
  function partition(l,r,z,h,gaps=[]){
   let left=l;
   function run(a,b){
    if(a>=b)return;
    box((a+b)/2,h/2,z,b-a,h,.12,wallColor);block((a+b)/2,z,b-a,.12,h);
    for(const y of [.074,h-.042])box((a+b)/2,y,z,b-a,.078,.145,oak)
   }
   for(const [a,b] of gaps){
    run(left,a);
    box((a+b)/2,(h+2.3)/2,z,b-a,h-2.3,.12,wallColor);
    block((a+b)/2,z,b-a,.14,h-2.3,2.3,false);
    for(const x of [a-.036,b+.036])box(x,1.15,z,.072,2.3,.167,wood);
    box((a+b)/2,2.337,z,b-a+.151,.076,.165,oak);
    box((a+b)/2,.006,z,b-a,.012,.17,brass);left=b
   }
   run(left,r)
  }
  function windowTrim(x,z,w,h,bottom){
   const y=bottom+h/2;
   box(x,y,z,w,h,.038,ink);
   box(x,y,z+.021,w-.098,h-.088,.026,0x70b4c6);
   for(let i=-1;i<=1;i++)box(x+w*i*.5,y,z+.037,.051,h,.053,ivory);
   for(const s of [-1,1]){
    box(x,y+s*h/2,z+.04,w+.125,.07,.106,oak);
    box(x+w*.48*s,y,z+.049,.019,h,.047,brass)
   }
   box(x,y+.22*h,z+.043,w,.029,.036,ink);
   box(x,bottom,z+.067,w+.16,.052,.183,ivory)
  }
  function glazing(l,r,h){
   for(let i=0;i<=7;i++){
    const x=l+i*(r-l)/7;box(x,h/2,5.417,.068,h,.095,ink);
    block(x,5.417,.068,.095,h);
    box(x,h*.5,5.367,.022,h,.012,brass)
   }
   for(const y of [.014,h-.512,h-.054])box((l+r)/2,y,5.41,r-l,y<1?.023:.072,.117,ink);
   for(const x of [l+.23,r-.23])curtains(x,5.195,h-.087)
  }
  function seat(x,z,a){
   at(x,0,z,a,()=>{
    block(0,0,.85,.9,.82);shade(0,0,1,1);
    for(const i of [-1,1]){
     for(const q of [-1,1])cyl(.337*i,.098,.323*q,.033,.195,oak);
     soft(i*.357,.422,0,.138,.394,.881,ocean)
    }
    soft(0,.232,0,.841,.188,.858,ink);
    soft(0,.382,.057,.615,.159,.677,mint);
    soft(0,.57,-.342,.793,.5,.2,ocean);
    soft(.11,.58,-.191,.323,.291,.139,clay)
   })
  }
  function lounger(x,z){
   block(x,z,2,.7,.95);shade(x,z,2.16,.9);
   for(const s of [-1,1]){
    box(x,.281,z+s*.319,1.95,.089,.055,wood);
    for(const i of [-1,1])cyl(x+i*.8,.146,z+s*.306,.029,.292,brass);
    rod(x+.258,.263,z+s*.314,x+.92,.88,z+s*.314,.033,wood)
   }
   soft(x-.327,.364,z,1.294,.155,.603,mint);
   for(let i=0;i<8;i++)soft(x+.284+.086*i,.403+.067*i,z,.121,.149,.612,i%3?ocean:ivory,.044)
  }
  function porcelain(x,z){
   block(x,z,.59,.52,.81);
   soft(x,.219,z,.43,.431,.415,ivory,.17);
   soft(x,.434,z,.552,.087,.506,ivory,.211);
   soft(x,.455,z,.39,.056,.348,0x89a8b1,.161);
   soft(x,.576,z-.181,.441,.47,.124,ivory);
   cyl(x,.813,z-.176,.048,.013,brass)
  }
  function basin(x,z,w){
   block(x,z,w,.56,1.92);
   soft(x,.57,z,w-.04,.53,.507,wood,.052);
   soft(x,.863,z,w,.102,.56,ivory);
   soft(x,.913,z+.02,w*.62,.021,.355,mint,.114);
   for(const i of [-1,1])box(x+w*.221*i,.666,z+.263,.148,.031,.043,brass);
   cyl(x,1.053,z-.193,.021,.3,brass);box(x,1.187,z-.097,.044,.036,.235,brass);
   box(x,1.498,z-.236,w*.857,.825,.061,oak);
   box(x,1.498,z-.2,w*.81,.764,.037,0x98c8cc);
   box(x,1.936,z-.169,w*.826,.046,.073,0xffecb6)
  }
  function slab(x,z,w,d){
   box(x,3.65,z,w,.3,d,ivory);block(x,z,w,d,.3,3.5,false)
  }
  parquet(-5.75,7.75,-5.25,5.4,0);
  slab(2.5,.7,13,9.5);slab(2.5,-6.125,13,1.75);
  slab(-1.425,-4.65,5.15,1.2);slab(8.075,-4.65,1.85,1.2);
  slab(-5,-.125,2,10.75);slab(2.5,6.65,13,2.4);
  wall(-5.83,-1.2,front);wall(.72,7.83,front);
  for(const x of [-5.83,7.83])at(x,0,0,x<0?pi/2:-pi/2,()=>wall(x<0?-5.4:-5.25,x<0?5.25:5.4,0));
  windowTrim(5.5,-5.244,3.66,2.06,.97);windowTrim(-5,-5.244,1.06,2.56,.47);
  at(7.74,0,0,-pi/2,()=>{
   windowTrim(-2.75,0,2.36,1.76,.97);windowTrim(2.25,0,4.36,2.56,.37)
  });
  at(-5.74,0,0,pi/2,()=>{windowTrim(3.6,0,1.26,1.06,1.47);windowTrim(-4.6,0,.86,1.76,.97)});
  glazing(-5.75,7.75,H);
  door(-2.3,front);exit=anchor(-2.3,0,-4.958,2.37);
  spawn={...anchor(-1.273,0,-1.267),yaw:0};
  vault=safe(-.24,front);
  // Powder room, west gallery and one continuous full-height stairwell.
  partition(-5.75,-3.6,-1.5,H);at(-3.6,0,0,-pi/2,()=>partition(-5.25,-1.5,0,H,[[-2.9,-2]]));
  porcelain(-5.135,-4.77);at(-5.399,0,-3.245,pi/2,()=>basin(0,0,1.06));
  frame('13',-4.697,1.883,-1.423,1.345,1.019,true);
  // The 21 source stair treads share one instanced mesh. A bevelled
  // nosing marks each riser without adding a light or collision seam.
  details.stairs(stairFoot,-4.68);
  for(let i=0;i<21;i++){
   const x=stairFoot+(i+.5)*.28,y=(i+1)*3.8/21;
   block(x,-4.68,.28,1.1,.05,y-.05,false)
  }
  for(const z of [-5.184,-4.176]){
   rod(1.2,-.044,z,7.08,3.58,z,.067,ink,.067,6);
   rod(1.2,1.052,z,7.08,4.858,z,.035,oak);
   for(let i=0;i<=7;i++)cyl(1.2+i*.84,.54+3.8*i/7,z,.024,1.036,brass)
  }
  block(4.19,-4.05,5.89,.059,4.862);
  block(7.15,-4.65,.072,1.2,3.48);
  block(4.15,-5.25,6,.063,4.862);
  at(0,up,0,0,()=>{rail(1.15,7.15,-4.05);rail(1.15,7.15,-5.25);at(1.15,0,0,-pi/2,()=>rail(-5.25,-4.05,0))});
  // Open-plan living, media wall, dining table and six chairs.
  rug(4.6,2.1,4.2,3,'#236275');
  at(4.6,0,.1,0,()=>{block(0,0,3.2,.95,.82);shade(0,0,3.4,1.11);furnish('sofa',[3.2/3,1,1])});
  seat(7,2.3,-pi/2);seat(2.2,2.3,pi/2);
  at(4.6,0,2.1,0,()=>{shade(0,0,1.3,1.3);block(0,0,1.1,1.1,.39);furnish('coffee');tabletop('coffee',.39,.334)});
  at(4.6,0,-2.5,0,()=>{
   shade(0,0,2.9,.62);block(0,0,2.6,.44,1.85);
   soft(0,.275,0,2.6,.536,.44,wood);box(0,1.167,0,2.57,1.353,.161,ink);
   frame('0',0,1.171,.081,2.21,1.085);
   at(0,0,-.089,pi,()=>{for(const i of [-1,1])frame(i<0?'2':'3',i*.599,1.15,0,.822,.899)})
  });
  cyl(7.4,.064,-.3,.191,.128,ink);cyl(7.4,.77,-.3,.021,1.5,brass);
  details.lamp(7.4,1.351,-.3,.321,.335);block(7.4,-.3,.406,.41,1.7);
  at(.4,0,2.9,pi/2,()=>{
   block(0,0,2,1,.75);shade(0,0,2.24,2.31);furnish('dining',[2/2.2,1,1]);
   for(const i of [-1,1])for(const j of [-1,0,1])at(.667*j,0,.8*i,i===1?pi:0,()=>{furnish('chair');block(0,0,.44,.44,.9)});
   tabletop('dining',.75,.341);for(const x of [-.7,.7])pendant(x,0,2.31,.392)
  });
  at(7.101,0,3.994,-pi/2,()=>{bed=dogBed(0,0)});
  parquet(-7.5,9.5,5.4,13.5,0,true);
  rail(-7.5,9.5,13.456);
  box(1,-.18,9.45,17,.356,8.1,ivory);
  for(const x of [-7.466,9.466])at(x,0,0,-pi/2,()=>rail(5.4,13.456,0));
  rail(-7.5,-5.75,5.429);rail(7.75,9.5,5.429);
  for(let i=0;i<4;i++)lounger(6.2-2.3*i,7.4);
  // Raised coping separates the private decorative pool from its walkable surround.
  block(1.5,10.5,11.7,4.3,.079);
  for(const q of [-1,1]){
   box(1.5,.036,10.5+q*2.026,11.7,.066,.241,ivory);
   box(1.5+q*5.726,.036,10.5,.241,.066,3.81,ivory)
  }
  const water=canvas(768,256),fill=water.createLinearGradient(0,0,0,256);
  fill.addColorStop(0,'#1c92a5');fill.addColorStop(.42,'#56c8ce');fill.addColorStop(1,'#2495a4');
  water.fillStyle=fill;water.fillRect(0,0,768,256);water.strokeStyle='#d9ffff55';water.lineWidth=1.4;
  for(let i=1;i<70;i++){const x=i*331%768,z=i*527%241;water.beginPath();water.moveTo(x,z);water.quadraticCurveTo(x+15,z+7,x+33,z);water.stroke()}
  picture(water,1.5,.019,10.5,11.22,3.811,true,'glass');
  // Pool umbrella. Shade the decking underneath the canopy once.
  shade(-2.6,7.4,2.5,2.5,.26);cyl(-2.6,1.183,7.4,.037,2.366,wood);
  cyl(-2.6,.087,7.4,.192,.174,ink,.129);
  block(-2.6,7.4,.35,.35,2.36);
  for(let i=0;i<12;i++){
   const a=i*tau/12,b=(i+1)*tau/12;
   const edge=t=>pt(-2.6+1.5*Math.cos(t),2.17,7.4+1.5*Math.sin(t));
   face(i%2?mint:ivory,edge(a),pt(-2.6,2.5,7.4),edge(b));
   rod(-2.6,2.481,7.4,-2.6+1.5*Math.cos(a),2.161,7.4+1.5*Math.sin(a),.016,oak)
  }
  plant(8.537,6.357,1.388);plant(-6.682,6.461,1.47);
  // Offset upper floor. Build four strips so the stair opening remains
  // clear on both faces, rather than covering it with a floor texture.
  parquet(-3.75,8.75,-4.05,5.4,up);
  parquet(-3.75,8.75,-6.75,-5.25,up);
  parquet(-3.75,1.15,-5.25,-4.05,up);parquet(7.15,8.75,-5.25,-4.05,up);
  at(0,up,0,0,()=>{
   box(2.5,3.26,-.675,12.88,.22,12.33,ivory);block(2.5,-.675,12.88,12.33,.22,3.15,false);
   wall(-3.83,8.83,-6.83,ceiling);
   for(const x of [-3.83,8.83])at(x,0,0,x<0?pi/2:-pi/2,()=>wall(x<0?-5.4:-6.75,x<0?6.75:5.4,0,ceiling));
   windowTrim(4.4,-6.742,7.46,2.16,.55);windowTrim(-2.2,-6.742,2.26,1.16,1.55);
   at(8.742,0,0,-pi/2,()=>{windowTrim(-3.5,0,2.86,.96,1.65);windowTrim(2.85,0,3.56,2.36,.35)});
   glazing(-3.75,8.75,ceiling);
   partition(-3.75,8.75,-1,ceiling,[[.1,1],[5.1,6]]);
   at(2.5,0,0,-pi/2,()=>partition(-.94,5.4,0,ceiling));
   at(0,0,0,-pi/2,()=>partition(-6.75,-1.06,0,ceiling,[[-3.1,-2.2]]));
   // Bath tile, mirror, tap, free-standing tub and framed shower.
   for(let i=0;i<6;i++)for(let j=0;j<9;j++)box(-.367-i*.61,.005,-1.384-j*.626,.6,.01,.616,(i+j)%2?ivory:mint);
   at(-1.08,0,-1.39,pi,()=>basin(0,0,1.64));porcelain(-.565,-6.4);
   soft(-3.174,.439,-5.807,.849,.866,1.7,ivory,.316);
   soft(-3.174,.862,-5.807,.681,.075,1.502,mint,.306);
   block(-3.174,-5.807,.849,1.7,1);
   soft(-3.055,.087,-1.662,1.25,.148,1.08,oak);
   for(const s of [-1,1])for(const d of [-1,1])cyl(-3.055+.592*s,1.078,-1.662+.521*d,.019,2.048,brass);
   box(-3.054,1.14,-1.148,1.206,2,.028,0x89bdce);
   box(-3.657,1.14,-1.658,.034,2,1.039,0x7fb5c3);
   cyl(-3.25,1.98,-1.377,.128,.056,brass);block(-3.055,-1.662,1.25,1.08,2.06);
   box(-.147,1.004,-4.05,.068,.526,.823,linen);box(-.148,.804,-4.05,.072,.047,.815,mint);
   // The source dresser sits across the main bedroom door. Slide it
   // along the same wall so both 90 cm openings remain usable.
   at(7.168,0,-.615,0,()=>{
    block(0,0,1.6,.508,1.9);soft(0,.453,0,1.598,.898,.507,wood);
    for(let i=0;i<3;i++){box(0,.197+i*.269,.265,1.54,.244,.031,oak);box(0,.219+i*.269,.295,.245,.035,.052,brass)}
    frame('12',0,1.557,-.307,1.397,.983,true)
   });
   closet=wardrobe(-2.4,-.863);
   rug(5.8,3.3,3.2,2.4,'#426369');
   for(const [x,z,k] of [[5.8,4.125,1],[-.8,4.125,.95]])at(x,0,z,pi,()=>{
    block(0,0,2.2*k,2.25*k,1.15);shade(0,0,2.49,2.47);
    for(const d of [-1,1])block(d*1.36*k,-.834*k,.58*k,.59*k,1);
    furnish('bed',[k,1,k])
   });
   at(2.427,0,1.168,-pi/2,()=>credenza('8','9','6'));
   at(2.574,0,0,pi/2,()=>{frame('7',-.694,1.665,0,1.058,1.335,true);frame('11',-2.787,1.665,0,1.058,1.335)});
   frame('5',3.967,1.736,-.927,1.527,1.025,true);
   frame('17',-.563,1.673,-.927,.814,1.165,true);frame('19',1.753,1.673,-.927,.823,1.164);
   // Reuse the five original 3D item IDs; visitors, inventory, and
   // saved decorations all refer to those numbers, never the array order.
   for(const [x,id] of [[1.84,'10'],[3.096,'14'],[4.352,'15'],[6.803,'16'],[8.048,'18']])at(x,0,-1.608,pi,()=>{
    block(0,0,.884,.884,2.43);shade(0,0,1.072,1.067);
    details.gallery();exhibit(id,'pedestal',0,1.596,0,.806,.806,true)
   });
   parquet(-3.95,8.95,5.4,7.85,0,true);rail(-3.95,8.95,7.795);
   for(const x of [-3.902,8.902])at(x,0,0,-pi/2,()=>rail(5.4,7.795,0));
   for(const x of [-1.4,1.4])lounger(x,6.7);
   at(5,0,6.7,0,()=>{
    block(0,0,1.4,1,.75);shade(0,0,1.741,1.623);
    furnish('dining',[1.4/2.2,1,1]);
    for(const i of [-1,1])for(const j of [-1,1])at(i*.346,0,.8*j,j>0?pi:0,()=>{block(0,0,.44,.44,.9);furnish('chair')})
   })
  })
 }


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
  vault=safe(0,-Z);kitchen(-2.432,-Z+.091,2.66);
  closet=wardrobe(-1.956,Z-.089,pi);
  bedSet(2.398,-Z+.09);at(X-.614,0,1.786,-pi/2,()=>{bed=dogBed(0,0)});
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
  vault=safe(-2.25,-Z);kitchen(-4.741,-Z+.09,2.682);
  sofa(-X+.68,1.52,pi/2,'0');coffee(-3.418,1.52);
  dining(-.443,-1.737);at(.023,0,Z-.624,pi,()=>{bed=dogBed(0,0)});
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
  oceanModern();
  at(-5.42,0,2.01,pi/2,()=>{
   block(0,0,4.42,.66,2.4);furnish('kitchen',[4.42/4.62,1,1]);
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
  at(-2.9,0,2.1,pi/2,()=>{
   block(0,0,2.8,1.3,.972);shade(0,0,3.06,1.61);furnish('island',[2.8/3,1,1]);
   for(const i of [-1,0,1]){
    const x=i*.867;
    pendant(x,0,2.65,.345);
    at(x,0,.95,0,()=>{block(0,0,.408,.41,.77);shade(0,0,.57,.57);furnish('stool')})
   }
   for(let i=-9;i<=9;i++)box(i*.144,.447,.402,.129,.809,.023,wood);
   box(0,.084,.412,2.73,.084,.036,ink);
   box(0,.795,.413,2.74,.016,.037,brass);
   plant(-1.164,0,.526,.921)
  });
 }
 let armor,statue;
 if(tier>1){
  const x=loft?-5.396:-2.795,z=loft?-2.91:-.57,a=loft?1.15:1.07;
  statue=armorStand(group,x,z,a);
  armor={...anchor(x,0,z,2.2),angle:a};block(x,z,1.18,1.18,2.12);
 }
 const shelfZ=[0,.348,1.52,2.113][tier],shelfX=villa?3.75:X;
 const mounts=new T.Group();mounts.position.y=villa?up:0;group.add(mounts);
 const rack=shelves(mounts,shelfX,shelfZ);
 if(villa)for(const i of [-1,1])block(-shelfX+.327,shelfZ+i*1.29,.47,.81,1.04,up+1.349);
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
 function surface(x,z,y=oy){
  x-=ox;z-=oz;
  if(!Number.isFinite(x+z)||x< -X||z< -Z)return null;
  if(villa){
   if(z>terraceEnd)return null;
   // The live floor is keyed by the last supported height. Only the
   // open stairwell can change levels, never a jump or a wall slide.
   if(z<stairEdge&&z> -5.25&&x>=1.15&&x<=7.15)return [oy+stairY(x),'wood'];
   if(y>=oy+2.7){
    if(z>5.4?x< -3.95||x>8.95||z>7.85:x< -3.75||x>8.75)return null;
    return [oy+up,'wood']
   }
   if(z< -5.25||(z>5.4?x< -7.5||x>9.5:x< -5.75||x>7.75))return null;
   return [oy,'wood']
  }
  if(x>X)return null;
  if(z>Z){
   if(loft&&x>=-5.35&&x<=.05&&z<=6.85)return [oy,'wood'];
   if(loft&&x>=2.85&&x<=5.9&&z<=6.56)return [oy+rise,'wood'];
   return null
  }
  if(!loft||x<stairsL)return [oy,'wood'];
  return [oy+(x>=stairsR?rise:rise*clamp((stepIn-z)/(stepIn-stepOut),0,1)),'wood']
 }
 function valid(x,z,y=oy){
  const f=surface(x,z,y);if(!f)return null;
  x-=ox;z-=oz;
  for(const b of solids)if((!villa||b[5]>f[0]-oy+.02&&b[4]<f[0]-oy+2.18)&&x>b[0]-.272&&x<b[1]+.272&&z>b[2]-.272&&z<b[3]+.272)return null;
  return f
 }
 function advance(p,dx,dz){
  const count=Math.ceil(Math.hypot(dx,dz)/.078);
  if(!Number.isFinite(count)||count>250)return;
  let level=surface(p.x,p.z,p.y)?.[0]??oy;
  const step=(x,z)=>{
   const to=valid(x,z,level);
   if(!to||villa&&Math.abs(to[0]-level)>.16)return;
   p.x=x;p.z=z;level=to[0]
  };
  for(let i=0;i<count;i++){
   step(p.x+dx/count,p.z);step(p.x,p.z+dz/count)
  }
 }
 function headroom(x,z,y){
  const ground=surface(x,z,y);if(!ground)return 0;
  x-=ox;z-=oz;const floor=ground[0]-oy;
  let clearance=Infinity;
  for(const [a,b,d,e,h] of clips){
   if(h>floor+.3&&x>a-.28&&x<b+.28&&z>d-.28&&z<e+.28)clearance=Math.min(clearance,h-floor)
  }
  return clearance
 }
 // Intersect the third-person boom with walls, rails, stairs and furnishings.
 function fraction(a,b,pad=.13,select=false){
  const from=[a.x-ox,a.z-oz,a.y-oy],dir=[b.x-a.x,b.z-a.z,b.y-a.y];
  let best=1;
  for(const block of clips){
   // Selection rays may end inside the selected pedestal or cushion.
   // Keep all intervening walls opaque to taps and all boom clips intact.
   if(select&&b.x-ox>=block[0]&&b.x-ox<=block[1]&&
    b.z-oz>=block[2]&&b.z-oz<=block[3]&&b.y-oy>=block[4]&&b.y-oy<=block[5])continue;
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
  gone=true;statue?.dispose();rack.dispose();group.removeFromParent();
  for(const p of paintings)releaseFigure(p);
  for(const p of paintings)if(p.pending)p.pending.onload=p.pending.onerror=null;
  freeRoom(group);
  group.clear();paintings.length=floors.length=floating.length=0
 }
 return {group,spawn,exit,vault,armor,setArmor:statue?.set,setExtras:rack.set,extrasPoint:{x:ox-shelfX+.6,y:oy+mounts.position.y,z:oz+shelfZ+1.29},slots,bed,closet,overlook:villa?oz+terraceEnd:null,surface,valid,advance,fraction,headroom,setPaint,setFloor,setLight,setDisplays,tick,dispose}
}
