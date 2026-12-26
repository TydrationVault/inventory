import {decor515} from './decor515.js?v=18f5be870a';
import {armorStand} from './stand515.js?v=18f5be870a';
import {playerAsset} from './player-asset.js?v=5e737daa';
import {shelves} from './shelf.js?v=18f5be870a';
// Private rooms use the live coast as their view. Only the furniture, walls
// and art belong to this group. No second renderer or copy of the world.
import * as T from './three.js?v=18a1fb25';
import {miniature} from './miniatures.js?v=18f5be870a';
import {icon} from './catch-art.js?v=d4719300';
import {batch as part} from './tackle.js?v=18f5be870a';

const pi=Math.PI, tau=pi*2, clamp=(a,b,c)=>Math.max(b,Math.min(c,a));
const ivory=0xfff5de, ink=0x14334a, ocean=0x096778, wood=0x975434, oak=0xcf945d,
      brass=0xe59b38, gilt=0xffda7c, linen=0xf1dbb7, clay=0xe97957, mint=0x7fccc0;
const wallColor=Symbol('paint');
function canvas(w,h=w){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 return c.getContext('2d')
}
// Flat-shaded trim, furniture and tiny fittings are baked into one opaque
// draw call. Paint has its own batch so a swatch change costs no geometry.
function batch(parent){
 const pos=[],rgb=[],index=[],colors=new Map();
 function face(c,a,b,d,e){
  const ax=b[0]-a[0],ay=b[1]-a[1],az=b[2]-a[2],bx=d[0]-a[0],by=d[1]-a[1],bz=d[2]-a[2];
  const nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx,len=Math.hypot(nx,ny,nz);
  if(len<1e-9)return;
  const light=.74+(.09*nx+.23*ny+.13*nz)/len;
  const base=pos.length/3;
  let tint=colors.get(c);
  if(!tint){tint=new T.Color(c);colors.set(c,tint)}
  function point(p){
   const shade=light*(.88+.12*clamp(p[1]*1.6,0,1));
   pos.push(...p);rgb.push(tint.r*shade,tint.g*shade,tint.b*shade)
  }
  point(a);point(b);point(d);index.push(base,base+1,base+2);
  if(e){point(e);index.push(base,base+2,base+3)}
 }
 function finish(){
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(new Float32Array(pos),3));
  geo.setAttribute('color',new T.BufferAttribute(new Float32Array(rgb),3));geo.setIndex(index);
  const material=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true});
  parent.add(new T.Mesh(geo,material));pos.length=rgb.length=index.length=0;colors.clear();return material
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
 if(!p.figure)return;
 p.figure.removeFromParent();
 p.figure.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}});
 p.figure=p.pose=null
}

// Build a solid from the union of balls along the medial axis of the art.
// This keeps holes and fine details while giving each lobe its own round
// cross-section. No facing transform, plane or uniform extrusion.
function solidFromArt(g,img,tint,width){
 const w=g.canvas.width,n=64,size=n*n;
 g.clearRect(0,0,w,w);
 if(img){
  const s=(w-20)/Math.max(img.width,img.height);
  g.drawImage(img,(w-img.width*s)/2,(w-img.height*s)/2,img.width*s,img.height*s)
 }else{
  g.save();g.translate(w/2,w/2);
  for(let i=0;i<8;i++){
   g.rotate(pi/4);g.fillStyle=i%2?'#ffdf87':tint;
   g.beginPath();g.moveTo(-.102*w,0);g.lineTo(0,i%2?-.43*w:-.36*w);g.lineTo(.102*w,0);g.closePath();g.fill()
  }
  g.restore()
 }
 const small=canvas(n);
 small.drawImage(g.canvas,0,0,n,n);
 const mask=small.getImageData(0,0,n,n).data,depth=new Float32Array(size);
 let l=n,t=n,r=0,b=0;
 for(let y=1;y<n-1;y++)for(let x=1;x<n-1;x++){
  const i=y*n+x;
  if(mask[4*i+3]<80)continue;
  depth[i]=Math.min(depth[i-1]+1,depth[i-n]+1,depth[i-n-1]+1.414,depth[i-n+1]+1.414);
  l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)
 }
 if(r<l||b<t)return img?solidFromArt(g,null,tint,width):new T.BufferGeometry();
 for(let i=size-n-1;i>=n;i--)if(depth[i])depth[i]=Math.min(depth[i],depth[i+1]+1,depth[i+n]+1,depth[i+n+1]+1.414,depth[i+n-1]+1.414);
 // At each interior pixel, combine spheres from local distance ridges.
 // xy is the original drawing plane and z is the depth of the solid.
 const volume=new Float32Array(size);
 let widest=0;
 for(let y=t;y<=b;y++)for(let x=l;x<=r;x++){
  const i=x+n*y,d=depth[i];if(!d)continue;
  const higher=Math.max(depth[i-1],depth[i+1],depth[i-n],depth[i+n]);
  if(higher>d+.45&&d>1)continue;
  const radius=d-.35,ext=Math.ceil(radius);
  for(let dy=-ext;dy<=ext;dy++)for(let dx=-ext;dx<=ext;dx++){
   const j=i+dy*n+dx,val=radius*radius-dx*dx-dy*dy;
   if(val>0&&depth[j])volume[j]=Math.max(volume[j],val)
  }
  widest=Math.max(widest,radius)
 }
 const span=Math.max(r-l+1,b-t+1);
 const scale=Math.min(2.25,Math.max(.88,span*.31/Math.max(widest,1)));
 for(let i=0;i<size;i++)if(depth[i])volume[i]=Math.sqrt(Math.max(volume[i],.55*depth[i]**2));
 // Extend the last opaque texel to the edge for clean mipmapping.
 const image=g.getImageData(0,0,w,w),data=image.data;
 for(let pass=0;pass<5;pass++){
  const prev=data.slice();
  for(let k=w+1;k<w*w-w-1;k++)if(prev[k*4+3]<80){
   for(const j of [k-1,k+1,k-w,k+w])if(prev[4*j+3]>=80){
    for(let c=0;c<4;c++)data[4*k+c]=prev[4*j+c];break
   }
  }
 }
 g.putImageData(image,0,0);
 g.save();g.globalCompositeOperation='destination-over';g.fillStyle=tint;g.fillRect(0,0,w,w);g.restore();
 const pos=[],uv=[],rgb=[],idx=[],pitch=width/Math.max(b-t+1,r-l+1);
 const ids=new Int16Array((n+1)**2);ids.fill(-1);
 function corner(x,y){
  const key=y*(n+1)+x;
  if(ids[key]!==-1)return ids[key];
  const i=y*n+x;
  const A=depth[i-n-1],B=depth[i-n],C=depth[i-1],D=depth[i];
  const edge=Math.min(A,B,C,D)===0;
  // Pull stepped edges in by part of one grid unit to smooth their outline.
  const dx=.16*(!!B+!!D-!!A-!!C),dy=.16*(!!C+!!D-!!A-!!B);
  const X=(x+dx-(l+r+1)*.5)*pitch,Y=((t+b+1)*.5-y-dy)*pitch;
  const rad=(volume[i-n-1]+volume[i-n]+volume[i-1]+volume[i])*.25;
  const z=pitch*(edge?.35:Math.max(.6,Math.min(rad*scale,span*.49)));
  const brightness=clamp(.89+(C+D-A-B)*.09+.04*(A+C-B-D),.61,1.15);
  const q=ids[key]=pos.length/3;
  for(const side of [1,-1]){
   pos.push(X,Y,z*side);uv.push((x+dx)/n,1-(y+dy)/n);
   rgb.push(brightness,brightness,brightness)
  }
  return q
 }
 for(let y=t;y<=b;y++)for(let x=l;x<=r;x++){
  const i=y*n+x;if(!depth[i])continue;
  const a=corner(x,y),c=corner(x+1,y),d=corner(x+1,y+1),e=corner(x,y+1);
  idx.push(a,e,d,d,c,a,a+1,c+1,d+1,d+1,e+1,a+1);
  if(!depth[i-1])idx.push(a,a+1,e+1,e+1,e,a);
  if(!depth[i+1])idx.push(d,d+1,c+1,c+1,c,d);
  if(!depth[i-n])idx.push(c,c+1,a+1,a+1,a,c);
  if(!depth[i+n])idx.push(e,e+1,d+1,d+1,d,e)
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.BufferAttribute(new Float32Array(pos),3));
 geo.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2));
 geo.setAttribute('color',new T.BufferAttribute(new Float32Array(rgb),3));geo.setIndex(idx);geo.computeVertexNormals();
 return geo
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
 function picture(g,x,y,z,w,h,floor=false){
  const tex=new T.CanvasTexture(g.canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  const mat=new T.MeshBasicMaterial({map:tex}),m=new T.Mesh(new T.PlaneGeometry(w,h),mat);
  m.position.set(...pt(x,y,z));m.rotation.set(floor?-pi/2:0,th,0,'YXZ');group.add(m);return tex
 }
 // Paint the planks, seams, indirect shadows and filtered afternoon sunlight
 // once. No realtime shadow map, light source or additional draw per plank.
 const floors=[];
 function parquet(l,r,a,b,h,deck=false){
  const w=r-l,d=b-a,g=canvas(Math.round(64*w),Math.round(64*d));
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
    x+=width
   }
  }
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
  const tex=picture(g,(l+r)/2,h,(a+b)/2,w,d,true);floors.push({g,h:curY+h,tex,deck});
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
  g.strokeStyle='#ffedcc';g.lineWidth=3;g.strokeRect(9,9,366,302);g.strokeRect(15,15,354,290);
  for(let i=0;i<7;i++){
   const X=42+i*50;
   for(const y of [38,282]){
    g.beginPath();g.moveTo(X-19,y);g.lineTo(X,y-12);g.lineTo(X+19,y);g.lineTo(X,y+12);g.closePath();g.stroke()
   }
  }
  for(let i=0;i<320;i+=3){g.fillStyle='#fff5e023';g.fillRect(0,i,384,1)}
  const grad=g.createRadialGradient(192,165,42,192,165,158);
  grad.addColorStop(0,'#29161266');grad.addColorStop(1,'#23151000');g.fillStyle=grad;g.fillRect(0,0,384,320);
  picture(g,x,.011,z,w,d,true);shade(x,z,w,d,.22)
 }
 // Frames remain flush prints. The same inventory item on a table gets
 // a rotating figure or a closed, lit, textured solid.
 function exhibit(id,kind,x,y,z,w,h,accent){
  id=({coffee:"1",dining:"4",pedestal:"10"})[id]||id;
  const table=kind!=='frame',k=table?288:w<1?384:512;
  const g=canvas(k,Math.round(k*h/w));
  const slot={id,kind,...anchor(x,0,z,y+h*.55),center:y,width:w,span:h,angle:th};
  slots.push(slot);
  if(!table){paintings.push({g,tex:picture(g,x,y,z,w,h),id,accent,mount515:{position:pt(x,y,z+.065),w,h,angle:th}});return}
  const tex=new T.CanvasTexture(g.canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  const material=new T.MeshLambertMaterial({map:tex,vertexColors:true,side:T.DoubleSide});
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
   try{geo=item?solidFromArt(g,img,tint,record.width):new T.BufferGeometry()}
   catch{g.canvas.width=g.canvas.width;geo=solidFromArt(g,null,tint,record.width)}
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
    decor515(skeleton,'Afterglow Surfboard',true);
    figure.position.set(...a.position);
    figure.rotation.order='YXZ';figure.rotation.y=a.angle;
    if(a.w>a.h)figure.rotation.z=-Math.PI*.5;
    figure.scale.setScalar(Math.min(.88*Math.max(a.w,a.h),2.4*Math.min(a.w,a.h)));
    p.figure=figure;continue
   }
   if(p.mesh&&it){
    const title=it.title||it.name||'',figure=new T.Group(),skeleton=new T.Group();
    const pose=/^(?:golden )?t[- ]?rex$/i.test(title)?dinosaur(skeleton,/gold/i.test(title)):miniature(skeleton,title);
    if(pose){
     printArt(p,null);
     p.figure=figure;figure.name='Sculpture '+p.id;
     figure.add(skeleton);group.add(figure);
     figure.position.copy(p.mesh.position);figure.scale.setScalar(p.width*1.16);
     p.pose=pose;figure.position.y=p.base-p.width*.42;figure.rotation.y=p.angle;
     pose(0);continue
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
  box(x,y,z+.048,w+.24,h+.24,.086,line);box(x,y,z+.096,w+.175,h+.175,.018,gilt);
  box(x,y,z+.113,w+.15,h+.15,.022,ivory);
  if(id)exhibit(id,'frame',x,y,z+.129,w,h,accent)
  else{
   const g=canvas(384,Math.round(384*h/w));
   printArt({g,accent,tex:picture(g,x,y,z+.13,w,h)})
  }
 }
 function tabletop(id,y,r=.28){
  cyl(0,y+.037,0,r,.074,ink);cyl(0,y+.084,0,r*.92,.026,brass);
  cyl(0,y+.103,0,r*.89,.015,gilt);cyl(0,y+.12,0,r*.85,.022,ocean);
  cyl(0,y+.133,0,r*.72,.007,ink);
  const w=r*2.15;
  exhibit(id,id,0,y+.221+w/2,0,w,w,true)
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
  cyl(x,(top+hang)/2,z,.011,top-hang,ink);
  cyl(x,hang+.25,z,diam*.7,.34,linen,diam*.27,22);
  cyl(x,hang+.1,z,diam*.705,.046,brass,diam*.705,22);
  cyl(x,hang+.07,z,diam*.55,.045,0xfff5c4);
  block(x,z,diam*1.4,diam*1.4,.4,hang,false)
 }
 function sofa(x,z,angle,id){
  at(x,0,z,angle,()=>{
   shade(0,0,2.9,1.2);block(0,0,2.66,.97,1.04);
   for(const a of [-1,1])for(const b of [-1,1])box(1.13*a,.106,b*.32,.108,.18,.105,wood);
   soft(0,.26,0,2.68,.25,.98,ink);
   for(const i of [-1,1]){
    soft(.56*i,.46,.084,1.11,.22,.791,mint);
    soft(.56*i,.78,-.315,1.12,.72,.279,ocean,.125);
    soft(1.227*i,.57,0,.238,.504,.97,ocean,.09);
    at(.871*i,.789,-.031,i*.29,()=>{
     soft(0,0,0,.46,.44,.22,i===1?clay:gilt,.098);
     box(0,-.085,.112,.38,.032,.012,ivory);box(0,-.029,.112,.38,.018,.012,ivory)
    })
   }
   if(id)frame(id,0,1.976,-.598,1.636,1.022)
  })
 }
 function coffee(x,z){
  at(x,0,z,pi/2,()=>{
   rug(0,-.72,3.28,2.47,villa?'#426369':'#437e89');
   block(0,0,1.49,.82,.98);shade(0,0,1.5,.91);
   for(const a of [-1,1])for(const b of [-1,1])rod(a*.646,.02,b*.294,a*.535,.45,b*.235,.045,wood,.061);
   soft(0,.468,0,1.511,.104,.818,villa?ivory:oak,.15);
   for(let j=0;j<3;j++)box(-.486,.54+j*.04,-.047,.27-j*.009,.039,.29,[ink,ivory,clay][j]);
   tabletop('coffee',.52,.256)
  })
 }
 function dining(x,z){
  at(x,0,z,0,()=>{
   const w=villa?1.89:1.05;
   block(0,0,w,1.22,1.38);shade(0,0,w+.25,2.42);
   soft(0,.795,0,w,.112,1.16,villa?ivory:oak,.092);
   for(const i of [-1,1]){
    for(const j of [-1,1])box(i*(w/2-.143),.397,j*.41,.091,.757,.094,wood);
    for(const q of villa?[-.465,.465]:[0])at(q,0,i*.873,0,()=>{
     block(0,0,.52,.55,.985);soft(0,.481,0,.52,.132,.55,ocean);
     soft(0,.76,i*.231,.52,.524,.117,oak);
     for(const a of [-.18,.18])for(const b of [-.18,.18])box(a,.223,b,.064,.426,.063,wood)
    })
   }
   tabletop('dining',.851);pendant(0,0,2.48,.61)
  })
 }
 function bedSet(x,z,frameID){
  at(x,0,z,0,()=>{
   const w=villa?2.72:loft?2.31:1.93;
   shade(0,1.19,w+.27,2.58);block(0,1.21,w,2.42,1.13);
   soft(0,.641,.14,w+.065,1.234,.221,wood);
   soft(0,.46,1.292,w,.315,2.203,ivory,.124);
   soft(0,.235,1.272,w+.044,.288,2.204,oak);
   soft(0,.597,1.64,w+.104,.267,1.538,linen,.124);
   box(0,.737,1.963,w-.032,.022,.509,ocean);
   for(const j of [-1,1]){
    box(0,.75,1.963+j*.18,w-.055,.01,.026,mint);
    soft(j*w*.234,.739,.54,w*.421,.22,.528,ivory,.163);
    soft(j*w*.234,.821,.799,w*.305,.187,.28,clay,.103)
   }
   frame(frameID,0,2.17,0,w*.757,.822,true)
  })
 }
 function dogBed(x,z){
  // A low open bolster leaves space to lie sideways, including a Shepherd.
  shade(x,z,1.65,1.06);block(x,z,1.49,.85,.29);
  soft(x,.124,z,1.53,.238,.925,clay,.28);soft(x,.239,z,1.43,.103,.77,linen,.225);
  soft(x,.329,z-.37,1.31,.242,.164,clay,.078);
  for(const i of [-1,1])soft(x+i*.69,.27,z-.05,.164,.173,.59,clay,.079);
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
    if(i!==3)box(l,2.041,.491,.199,.029,.052,brass)
   }
   box(0,.971,.406,w+.062,.102,.838,ivory);
   for(let i=0;i<3;i++)for(let j=0;j<10;j++)box((j-4.5)*w*.1,1.159+i*.272,.034,w*.10-.008,.261,.056,i===1?mint:0xccede2);
   const sx=w*.219;
   box(sx,1.024,.422,.58,.021,.413,ink);
   box(sx,1.042,.422,.483,.022,.34,0x638598);
   cyl(sx,1.222,.144,.024,.396,brass);box(sx,1.415,.285,.047,.05,.326,brass);
   cyl(sx,1.378,.423,.026,.096,brass);
   box(-sx,1.036,.41,.736,.036,.536,ink);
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
   const g=canvas(544,88);g.fillStyle='#112c46';g.fillRect(0,0,544,88);
   g.textAlign='center';g.fillStyle='#ffe198';g.font='bold 58px Georgia';g.fillText('WARDROBE',272,66);
   picture(g,0,2.266,.661,w-.13,.151);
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
   block(0,.482,1.603,.951,1.82);shade(0,.65,1.88,1.28);
   for(let i=-7;i<=7;i++)box(i*.142,1.521,.044,.126,3.023,.079,i%2?wood:oak);
   box(0,1.452,.077,1.927,2.854,.043,ink);
   for(const i of [-1,1])box(i*.945,1.449,.104,.028,2.874,.042,gilt);
   box(0,.18,.545,1.628,.285,.94,0x142637);
   box(0,.303,.552,1.688,.09,.935,brass);
   soft(0,1.043,.555,1.559,1.434,.844,0x395673,.1);
   box(0,1.025,.966,1.411,1.317,.081,brass);
   box(0,1.025,1.009,1.319,1.226,.079,0x192e46);
   const hub=(z,r,color,d=.045)=>rod(0,1.034,z,0,1.034,z+d,r,color,r,24);
   hub(1.047,.443,0x0a1429);hub(1.08,.344,brass);hub(1.121,.294,0x172940);
   for(let i=0;i<8;i++){
    const a=i*pi/4,dx=Math.cos(a),dy=Math.sin(a);
    rod(0,1.034,1.179,.447*dx,1.034+.447*dy,1.179,.031,gilt);
    rod(.381*dx,1.034+.381*dy,1.179,.457*dx,1.034+.457*dy,1.179,.056,brass)
   }
   hub(1.179,.135,brass);hub(1.214,.073,gilt);
   for(const i of [-1,1])for(const j of [-1,1]){
    box(i*.682,1.022+j*.581,.993,.206,.212,.113,brass);
    rod(i*.687,1.022+j*.59,1.04,i*.687,1.022+j*.59,1.076,.041,gilt)
   }
   for(const j of [.737,1.331])cyl(-.643,j,1.073,.06,.294,0x7396aa);
   const g=canvas(512,128);g.fillStyle='#122b43';g.fillRect(0,0,512,128);g.strokeStyle='#d6a253';g.lineWidth=4;g.strokeRect(4,4,504,120);
   g.fillStyle='#ffde89';g.font='bold 71px Georgia';g.textAlign='center';g.fillText('V A U L T',256,89);
   picture(g,0,2.207,.121,1.348,.337);
   box(0,2.744,.221,1.298,.098,.236,brass);box(0,2.689,.228,1.143,.034,.168,0xffefbd)
  });
  return anchor(x,0,z+1.148,2.47)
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
  const g=canvas(512,182);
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
  for(let i=0;i<7;i++)cyl(x+(i-3)*.076,size*.5,z+i%2*.035,.055,size*.944,i%2?linen:ivory,.065)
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
   const g=canvas(640,170);
   g.fillStyle='#10364a';g.fillRect(0,0,640,170);
   g.strokeStyle='#f5c771';g.lineWidth=9;g.strokeRect(8,8,624,154);
   g.fillStyle='#ffe5a4';g.textAlign='center';g.font='900 91px Georgia,serif';
   g.fillText('UPSTAIRS',320,118,565);
   picture(g,4.45,3.504,.116,1.94,.516)
  });
  // Top and bottom landings lead into a single uninterrupted flight.
  parquet(X,edgeX,startZ,Z,0);parquet(X,edgeX,-Z,endZ,up);
  parquet(edgeX,loungeX,-Z,Z,up);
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
  for(const x of [X,edgeX,13.06,15.02,loungeX])box(x,top/2,Z,.112,top,.161,ink);
  box(mid,up,Z,w,.155,.166,oak);
  box((loungeX+edgeX)/2,up+.325,Z,loungeX-edgeX,.65,.194,ivory);
  box((loungeX+edgeX)/2,up+.668,Z,loungeX-edgeX,.06,.26,oak);
  // The new furnishings are permanent and do not consume any display slots.
  at(0,up,0,0,()=>{
   curtains(16.6,Z-.18,3.63);curtains(11.55,Z-.18,3.63);
   rug(14.49,1.43,3.95,3.84,'#296775');
   sofa(16.31,1.258,-pi/2);sofa(14.264,-.29,0);
   cyl(14.41,.245,1.28,.342,.47,ink,.23);
   cyl(14.41,.49,1.28,.684,.089,oak,.684,32);
   cyl(14.41,.538,1.28,.652,.029,ivory,.652,32);
   shade(14.41,1.28,1.45,1.45);
   block(14.41,1.28,1.34,1.34,.654);
   for(let i=0;i<3;i++)box(14.18,.578+.047*i,1.16,.371,.047,.284,[ink,linen,clay][i]);
   plant(14.65,1.41,.268,.556);plant(16.15,4.446,1.47);plant(16.28,-4.69,1.36);
   block(16.15,4.446,1.24,1.27,2.196,0,false);
   block(16.28,-4.69,1.18,1.18,2.06,0,false);
   // Brass reading lamp and oak bookcase with a framed print.
   const x=16.31,z=-.302;
   cyl(x,.04,z,.28,.08,ink);cyl(x,.91,z,.029,1.78,brass);
   cyl(x,1.715,z,.384,.429,linen,.226,20);cyl(x,1.489,z,.385,.034,gilt);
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
    frame(null,0,2.144,0,2.792,1.433,true);
    plant(1.637,.234,.537,1);plant(-1.618,.234,.432,1);
    for(const x of [-1.618,1.637])block(x,.25,.698,.646,1.88,0,false)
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
  plant(-3.323,2.762,1.04);plant(3.621,-2.981,.615);pendant(-1.832,.348,2.599);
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
  sofa(-X+.68,1.52,pi/2,'0');coffee(-4.174,1.52);
  dining(-.443,-1.737);bed=dogBed(-.336,4.184);
  plant(-5.775,4.031);
  pendant(-4.174,1.52,2.59);pendant(-2.25,3.471,4.28);
  at(-X+.082,0,-1.34,pi/2,()=>{
   frame('2',-.536,1.912,0,.737,.99,true);frame('3',.536,1.912,0,.737,.99)
  });
  // A line of small art pieces leads up to the landing.
  frame('5',-.194,1.747,-Z+.082,1.02,1.181,true);
  at(0,rise,0,0,()=>{
   closet=wardrobe(2.857,-Z+.092);
   deck(2.85,5.9,6.56);bedSet(4.656,-Z+.092);plant(5.623,4.29);
   frame('6',1.588,1.723,-Z+.082,1.056,1.347,true);
   at(X-.082,0,.392,-pi/2,()=>{
    for(let i=0;i<3;i++)frame(String(7+i),(i-1)*1.32,1.82,0,.86,1.118,!!(i%2));
    box(0,.704,.268,3.61,.172,.451,oak);block(0,.281,3.61,.526,.79);
    for(const x of [-1.587,1.587])box(x,.344,.269,.062,.661,.377,wood);
    plant(1.478,.26,.442,.79);
    for(let j=0;j<3;j++)box(-1.498,.823+j*.061,.268,.36,.06,.287,[clay,ivory,ink][j])
   });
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
   sofa(i*5.496,6.51,0);
   cyl(i*3.372,.357,6.884,.152,.692,brass);cyl(i*3.372,.704,6.884,.436,.098,ivory);
   block(i*3.372,6.884,.815,.815,.78)
  }
  spawn={...anchor(-2.25,0,1.66),yaw:0};exit=anchor(0,0,-Z+.332,2.337);
  door(0,-Z);vault=safe(-2.25,-Z+.09);kitchen(-5.928,-Z+.091,4.658);
  // Kitchen island with drawer pulls and a trio of wicker pendants.
  box(-5.837,.508,-3.098,3.749,.994,.926,wood);
  box(-5.837,1.02,-3.098,3.942,.123,1.093,ivory);block(-5.837,-3.098,3.964,1.084,1.096);
  shade(-5.837,-3.098,4.08,1.312);
  for(let j=0;j<5;j++){
   const x=-7.313+j*.736;
   box(x,.528,-2.605,.715,.835,.076,oak);box(x,.874,-2.545,.286,.042,.065,brass)
  }
  for(const i of [-1,0,1])pendant(-5.837+1.222*i,-3.098,2.628,.345);
  plant(-7.285,-3.071,.588,1.082);
  sofa(-X+.68,1.711,pi/2,'0');coffee(-6.442,1.711);
  closet=wardrobe(X-.088,-3.19,-pi/2);
  dining(5.301,2.508);bedSet(5.747,-Z+.091);bed=dogBed(1.783,-4.772);
  plant(7.832,-4.747,1.276);plant(3.697,-4.753,.946);
  // Corbelled slat wall separates the sleeping alcove and public gallery.
  for(let i=0;i<14;i++)box(2.873,H/2,-5.435+i*.313,.145,H,.132,wood);
  block(2.873,-3.389,.154,4.208,H);
  at(1.851,0,1.296,0,()=>{
   shade(0,0,.962,.967);block(0,0,.852,.852,1.032);
   cyl(0,.488,0,.342,.933,ink,.275);cyl(0,.075,0,.442,.126,oak);
   cyl(0,.967,0,.482,.123,ivory);tabletop('pedestal',1.032,.394)
  });
  at(-X+.082,0,-1.047,pi/2,()=>{
   frame('2',-.547,1.712,0,.781,1.147,true);frame('3',.547,1.712,0,.781,1.147)
  });
  frame('5',1.833,1.834,-Z+.082,1.194,1.11,true);
  at(X-.082,0,.423,-pi/2,()=>{
   for(let i=0;i<4;i++)frame(String(i+6),(i-1.5)*1.338,1.926,0,1.013,1.629,i%2);
   box(0,.625,.36,5.398,.156,.497,oak);
   for(const l of [-2.548,-1.321,1.321,2.548])box(l,.284,.374,.076,.565,.373,wood);
   block(0,.38,5.401,.55,.74);
   for(const x of [-2.29,2.29])plant(x,.344,.578,.702)
  });
  // Five prints and four miniatures on the gallery side of the screen.
  at(2.792,0,-3.416,-pi/2,()=>{
   box(0,1.928,.068,4.151,2.304,.116,ink);
   for(let i=0;i<9;i++){
    const tiny=i>4;
    frame(String(i+11),(i-(tiny?6.5:2))*(tiny?.991:.813),tiny?2.461:1.442,.133,tiny?.661:.523,tiny?.694:.748,!!(i%2))
   }
  })
 }
 let armor,statue;
 if(tier>1){
  const x=loft?-5.396:-7.58,z=loft?-2.91:4.36,a=loft?1.15:2.07;
  statue=armorStand(group,x,z,a);
  armor={...anchor(x,0,z,2.2),angle:a};block(x,z,1.18,1.18,2.12);
 }
 const shelfZ=[0,.348,1.52,1.711][tier],rack=shelves(group,X,shelfZ);
 const shell=fixed.finish(),plaster=walls.finish(),floorMaps=new Set(floors.filter(f=>!f.deck).map(f=>f.tex));
 const floorMats=group.children.filter(m=>m.isMesh&&m.material&&floorMaps.has(m.material.map)).map(m=>m.material);
 const parse=(hex,fallback)=>typeof hex==='number'&&Number.isInteger(hex)&&hex>=0&&hex<=0xffffff?hex:
  /^#?[a-f0-9]{6}$/i.test(String(hex))?parseInt(String(hex).replace('#',''),16):fallback;
 let plasterColor=parse(paint,villa?0xecddc0:loft?0xb1d4cc:0xc5deec),woodColor=null,lighting=0;
 function tones(){
  const tone=new T.Color([0xffffff,0xffdfa2,0xb6d7ff,0xe0b3db][lighting]);
  shell.color.copy(tone);plaster.color.set(plasterColor).multiply(tone);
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
  for(const m of group.children){m.geometry.dispose();m.material.map?.dispose();m.material.dispose()}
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
  const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:i===3,opacity:i===3?.26:1,depthWrite:i!==3});
  const mesh=new T.Mesh(g,mat);mesh.name='OD_Stair_'+key;return mesh
 });
 group.add(...meshes);fallback.visible=false
}
