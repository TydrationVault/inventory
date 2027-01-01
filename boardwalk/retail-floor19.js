import {mobile} from './coast-performance.js';
import {swap34,hasModel34,dropModel34} from './models34.js';
import {shelf34,finish34,tier34,surfaceKind34} from './pbr34.js';
import {kinds34} from './weave34.js';
import {aisles33} from './aisles33.js';
import {stock36,section36} from './tide36.js';
import {cityDepartment33} from './city-stock26.js';
import {pawsStock33,pawsDepartment33} from './paws-stock33.js';
import {textiles26} from './textiles26.js';
import {diamond20} from './pendant20.js';
import * as T from './three.js?v=18a1fb25';
import {products,mirrors,entry} from './store-layout6817.js';
import {displayCity19,folded19} from './retail-fashion19.js';
import {petDisplay} from './retail-pets19.js';
const {sin,cos,PI,abs}=Math,tau=2*PI,ink='metal:#172b39',gold='metal:#e3ba74',linen='paint:#fff4db',oak='wood:#c69062',light='glow:#ffebb0',silver='metal:#becdd0',iron='metal:#354252',aqua='paint:#31bba7',white='paint:#f6ecdf',walnut='wood:#916142';
const colors=['#ff8546','#6bd5c7','#d75178','#314986','#ffa955','#955dba','#6e994b','#fcd3b5'];
export function lettering19(scene,signal,X,paw,sheetHeight=2048){
 // Label, trim and inlaid rugs share one atlas and one draw call.
 const atlas=document.createElement('canvas');
 const lazy=sheetHeight===2048&&mobile(),commands=[];
 atlas.width=lazy?1:1024;atlas.height=lazy?1:sheetHeight;
 let ctx=atlas.getContext('2d');
 const v=[],uv=[],ix=[];
 const add=(x,y,z,w,h,a,b,W,H,angle,flat)=>{
  const i=v.length/3;
  for(const [j,k] of [[0,0],[1,0],[1,1],[0,1]]){
   v.push(X+x+(j-.5)*w*cos(angle),y+(flat?0:(k-.5)*h),z-(flat?(k-.5)*h:(j-.5)*w*sin(angle)));
   uv.push((a+3+j*(W-6))/1024,1-(b+3+(1-k)*(H-6))/sheetHeight)
  }
  ix.push(i,i+1,i+2,i,i+2,i+3)
 };
 // Reserve a wide region in the existing Salty Paws lettering atlas, above the rugs.
 // No extra draw call, texture or per-frame rendering of a second set of companions.
 let count=0,groupSign=false;
 function shopMark(dogs){
  ctx.save();ctx.translate(0,1300);
  ctx.fillStyle='#10283f';ctx.fillRect(0,0,1024,220);
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#85f7db';
  ctx.font='900 88px sans-serif';ctx.fillText('SALTY PAWS',dogs?325:512,dogs?85:110,567);
  if(dogs){
   ctx.fillStyle='#ffe1a0';ctx.font='800 38px sans-serif';ctx.fillText('MEET THE DOGS',325,159,530);
   ctx.imageSmoothingQuality='high';ctx.drawImage(dogs,613,0,398,218)
  }
  ctx.restore()
 }
 // Illuminated lettering, bevelled aluminium surrounds and open chain links
 // share the existing shop atlas. The chains run to the ceiling track.
 const edge112=paw?'#ffb047':'#46d9ff',hot112=paw?'#fff1ad':'#f5fdff';
 const trim112=paw?['#392919','#925638','#e0a372','#ffe6be','#b06135',edge112]:['#132638','#344b62','#8ba6bc','#e0f4ff','#2073a5',edge112];
 function face112(a,b,text,w,h){
  ctx.save();ctx.translate(a+3,b+3);ctx.scale(506/w,116/h);
  // All coordinates from here are physical metres on the diffuser.
  const shade=ctx.createLinearGradient(0,0,0,h);
  shade.addColorStop(0,paw?'#5e3023':'#0b425f');shade.addColorStop(.52,paw?'#34201f':'#08263c');shade.addColorStop(1,paw?'#46251d':'#0d3658');
  ctx.fillStyle=shade;ctx.fillRect(-.01,-.015,w+.02,h+.03);
  ctx.textAlign='center';ctx.textBaseline='alphabetic';
  ctx.font='900 100px "Arial",sans-serif';
  const m=ctx.measureText(text),width=m.width,k=Math.min((w-.096)/width,(h-.089)/75,.00267);
  const y=(m.actualBoundingBoxAscent||70)*.5;
  ctx.translate(w/2,h/2);ctx.scale(k,k);
  ctx.shadowColor=edge112;ctx.shadowBlur=12;ctx.fillStyle=edge112;ctx.fillText(text,0,y);
  ctx.shadowBlur=4;ctx.fillStyle=hot112;ctx.fillText(text,0,y);ctx.restore()
 }
 function led112(text,x,y,z,w,h,angle,hung){
  const col=count%2*512,row=Math.floor(count++/2)*122;
  if(row+122>1296)throw Error('Check display atlas');
  commands.push([col,row,text,w,h,'led112']);
  const c=cos(angle),s=sin(angle);
  function point(u,v0,d,tint){
   const k=v.length/3;
   v.push(X+x+c*u+s*d,y+v0,z-s*u+c*d);
   if(tint<0)uv.push((col+256+506*u/w)/1024,1-(row+61-116*v0/h)/sheetHeight);
   else uv.push((10+18*tint)/1024,1-1255/sheetHeight);
   return k
  }
  // A shallow rounded extrusion with a rolled lip and a separate light guide.
  const ring=(inset,d,tint)=>{
   const run=[],r=.054-inset;
   for(let i=0;i<4;i++)for(let j=0;j<=5;j++){
    const t=(i+j/5)*PI*.5;
    run.push(point((i===0||i===3?1:-1)*(w*.5-.054)+r*cos(t),(i<2?1:-1)*(h*.5-.054)+r*sin(t),d,tint))
   }
   return run
  };
  const seam=(a,b)=>{for(let i=0;i<a.length;i++){const j=(i+1)%a.length;ix.push(a[i],a[j],b[j],a[i],b[j],b[i])}};
  const cap=(a,k,rev)=>{for(let i=0;i<a.length;i++){const j=(i+1)%a.length;ix.push(k,a[rev?j:i],a[rev?i:j])}};
  let outer=ring(.009,-.033,1);cap(outer,point(0,0,-.033,0),true);
  for(const args of [[0,-.024,3],[0,.012,1],[.004,.022,3],[.008,.024,4],[.011,.025,5],[.017,.025,5],[.021,.021,0]]){
   const next=ring(...args);seam(outer,next);outer=next
  }
  cap(ring(.021,.021,-1),point(0,0,.021,-1),false);
  if(!hung)return;
  for(const side of [-1,1]){
   const u=side*w*.342,lo=h*.5,hi=4.669-y;
   // Turned fasteners with a flared foot at each suspension point.
   for(const end of [0,1]){
    let a;
    for(const [rise,r,tint] of [[-.003,.031,1],[.009,.031,3],[.013,.025,2],[.027,.015,1],[.042,.011,3],[.043,0,1]]){
     const b=Array.from({length:10},(_,i)=>point(u+r*cos(tau*i/10),end?hi-rise:lo+rise,r*sin(tau*i/10),tint));
     if(a)end?seam(a,b):seam(b,a);a=b
    }
   }
   const n=Math.ceil((hi-lo-.084)/.055),pitch=(hi-lo-.084)/n;
   for(let j=0;j<n;j++){
    const mid=lo+.042+pitch*(j+.5),turn=(j%2?1:-1)*PI*.25;
    const link=(r,shade)=>Array.from({length:10},(_,i)=>{
     const t=tau*i/10,du=cos(t)*r,dh=sin(t)*r+Math.sign(sin(t)||1)*(pitch*.5-.006);
     return point(u+du*cos(turn),mid+dh,du*sin(turn),i<5?shade:1)
    });
    const a=link(.0148,3),b=link(.0084,1);
    seam(a,b);seam(b,a)
   }
  }
 }
 function sign(text,x,y,z,w,h,bg,fg,angle=0){
  if(bg==='chain112'||bg==='mount112')return led112(text,x,y,z,w,h,angle,bg==='chain112');
  if(paw&&text==='SALTY PAWS'&&sheetHeight>=2048){
   groupSign=true;add(x,y,z,w,h,0,1300,1024,220,angle,false);return
  }
  const n=count++,a=n%2*512,b=Math.floor(n/2)*(sheetHeight===2048?122:72);
  if(n>=Math.min(paw&&sheetHeight>=2048?36:paw?42:56,2*Math.floor(sheetHeight/72)))throw Error('Retail lettering overflow');
  commands.push([a,b,text,w,h,bg,fg]);
  add(x,y,z,w,h,a,b,512,72,angle,false)
 }
 function paint(a,b,text,w,h,bg,fg){
  if(bg==='led112')return face112(a,b,text,w,h);
  ctx.save();ctx.translate(a,b);
  ctx.fillStyle=bg;ctx.fillRect(0,0,512,72);
  const scale=512*h/(72*w);
  ctx.translate(256,36);ctx.scale(scale,1);
  const room=472/scale;
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='900 48px sans-serif';
  ctx.fillStyle=fg;ctx.fillText(text,0,2,room);ctx.restore()
 }
 function cloth(i){
  const a=i*512;
  const base=i?'#165868':'#cf714c',accent='#afeacc';
  ctx.save();ctx.translate(a,1536);
  ctx.fillStyle=base;ctx.fillRect(0,0,512,512);
  ctx.strokeStyle='#ffe3a6';ctx.lineWidth=4;
  for(const v of [17,23,44])ctx.strokeRect(v,v,512-v*2,512-v*2);
  ctx.fillStyle='#ffe7c0';
  const oval=(x,y,r,h,tilt=0)=>{ctx.beginPath();ctx.ellipse(x,y,r,h,tilt,0,tau);ctx.fill()};
  for(let j=0;j<4;j++){
   for(let k=0;k<22;k++)oval(63+k*18.4,33,3.2,4.4);
   ctx.translate(512,0);ctx.rotate(PI/2)
  }
  ctx.fillStyle=accent;
  {
   for(let u=0;u<3;u++)for(let v=0;v<3;v++){
    ctx.save();ctx.translate(129+u*128,129+v*128);ctx.rotate((u+v)%2===0?-.3:.3);
    oval(-13,14,18,16);oval(13,14,18,16);oval(0,2,21,19);
    for(const s of [-1,1]){oval(s*12,-30,9,12,s*.117);oval(s*34,-14,8.5,11,s*.44)}
    ctx.restore()
   }
  }
  for(let j=0;j<512;j+=3){
   ctx.fillStyle='rgba(30,17,23,.115)';ctx.fillRect(0,j,512,1);
   ctx.fillStyle='rgba(255,255,255,.115)';ctx.fillRect(j,0,1,512)
  }
  ctx.restore()
 }

 function rug(x,z,w,h,i=0){add(x,.038,z,w,h,i*512,1536,512,512,0,true)}
 if(paw){rug(-2.694,-39.101,3.94,4.51,1);rug(.12,-33.785,1.78,4.2);rug(2.705,-33.142,1.327,5.18,1)}

 return {sign,finish(){
  const map=new T.CanvasTexture(atlas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const labels=new T.BufferGeometry();labels.setAttribute('position',new T.BufferAttribute(new Float32Array(v),3));
  labels.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2));labels.setIndex(ix);
  const decals=commands.some(c=>c[5]===null);
  const type=new T.Mesh(labels,new T.MeshBasicMaterial({map,transparent:decals,alphaTest:decals?.01:0}));scene.add(type);
  // Keep the drawing instructions while the room is out of view. Never
  // resample the signs or change the original UVs or mip chain.
  let picture,drawn=false,at134=0;
  function draw(part134=Infinity){
   if(drawn||signal.aborted)return true;
   ctx??=atlas.getContext('2d');
   if(!ctx)throw Error('Shop canvas unavailable');
   if(!at134){
   if(lazy){atlas.width=1024;atlas.height=sheetHeight}
   if(paw){cloth(0);cloth(1)}
   if(sheetHeight===2048)for(const [i,ink] of trim112.entries()){ctx.fillStyle=ink;ctx.fillRect(1+i*18,1246,18,18)}
   }
   // The sheet can be painted a few labels at a time before it is needed.
   const stop134=Math.min(commands.length,at134+part134);
   for(let i=at134;i<stop134;i++)paint(...commands[i]);
   at134=stop134||.5;
   if(stop134<commands.length)return false;
   if(groupSign)shopMark(picture?.naturalWidth?picture:null);
   map.needsUpdate=true;drawn=true;at134=0;return true
  }
  if(!lazy)draw();
  type.userData.wake134=()=>{const ready=draw(6);if(ready)photo134();return ready};
  function photo134(){
   if(!groupSign||picture||signal.aborted)return;
   picture=new Image();picture.decoding='async';picture.fetchPriority='low';
   picture.onload=()=>{if(drawn&&!signal.aborted){shopMark(picture);map.needsUpdate=true}};
   picture.src=new URL('./companions44.webp',import.meta.url).href
  }
  type.onBeforeRender=()=>{draw();photo134()};
  type.userData.sleep691=()=>{
   at134=0;if(!lazy||!drawn)return;
   map.dispose();drawn=false;atlas.width=atlas.height=1
  };
  signal.addEventListener('abort',()=>{type.removeFromParent();labels.dispose();map.dispose();type.material.dispose()},{once:true});
  return type
 }}
}
// The fitting rooms reflect the actual posed avatar. Borrow geometry, live
// bone uniforms and materials. No additional WebGL context or render target.
export function fitRooms19({scene,player,m,signal}){
 let source,parts=[],partsCount=0,mounted=0;
 const glass=new T.Group();glass.matrixAutoUpdate=false;glass.visible=false;scene.add(glass);
 signal.addEventListener('abort',()=>{glass.removeFromParent();glass.clear();parts=[];source=null},{once:true});
 return ()=>{
  const g=player?.model?.group,d=m.x+21.59,fit=mirrors.find(q=>Math.abs(q.z-m.z)<.717);
  glass.visible=false;
  if(!g||!fit||d<.03||d>1.39||m.y>.32){if(source){glass.clear();source=null;parts=[]}return}
  const count=g.children.reduce((n,c)=>n+Number(!!c.userData.model34),0);
  if(g!==source||partsCount!==g.children.length||mounted!==count){
   mounted=count;
   source=g;partsCount=g.children.length;glass.clear();parts=[];
   g.traverse(a=>{
    if(!a.isMesh||a.layers.mask===0)return;
    const copy=new T.Mesh(a.geometry,a.material);
    copy.matrixAutoUpdate=false;copy.frustumCulled=false;
    glass.add(copy);parts.push([a,copy])
   })
  }
  g.updateWorldMatrix(true,true);
  for(const [a,b] of parts){
   b.visible=a.visible;b.matrix.copy(a.matrix);
   for(let parent=a.parent;parent&&parent!==g;parent=parent.parent){
    b.matrix.premultiply(parent.matrix);b.visible&&=parent.visible
   }
   b.matrixWorldNeedsUpdate=true
  }
  // A slight compression keeps the reflection inside the 80 cm wall cavity.
  glass.matrix.copy(g.matrixWorld);
  const M=glass.matrix.elements;
  M[0]*=-.78;M[4]*=-.78;M[8]*=-.78;
  M[12]=fit.x-.136-(M[12]-fit.x)*.35;
  glass.matrixWorldNeedsUpdate=true;glass.visible=true
 }
}
function palm(b,x,z,k=1){
 const {tube,torus,quad}=b;
 tube(x,.022,z,x,.443*k,z,.169*k,.246*k,'paint:#ca6845',15);
 tube(x,.442*k,z,x,.455*k,z,.226*k,.225*k,'wood:#513024',15);
 for(const h of [.13,.21,.418])torus(x,k*h,z,k*(.172+h*.17),.017*k,h>.4?gold:linen,PI/2);
 for(let j=0;j<13;j++){
  const t=j*2.4,X=sin(t),Z=cos(t),u=.266+.17*(j%3),v=.596+.28*(j%4);
  const pt=(a,s=0)=>{
   const reach=k*u*(a+.32*a*a),width=k*.081*sin(a*PI)*s;
   return [x+X*reach-Z*width,.447*k+k*v*sin(a*1.997)-abs(s)*.025,z+Z*reach+X*width]
  };
  for(let i=0;i<8;i++){
   const a=i/8,f=a+.125;
   for(const s of [-1,1]){
    const p=pt(a),q=pt(f),r=pt(f,s),w=pt(a,s),c='leaf:'+['#2a8a53','#68a747','#26684c','#88bc63'][(j+(s+1)/2)%4];
    quad(p,q,r,w,c);quad(w,r,q,p,c)
   }
  }
 }
}
function cabinet(b,s,z,d,city=false){
 const {box}=b;
 const panel=city?'paint:#9fbdcb':'paint:#277676',shell=city?'paint:#dbe6ef':'paint:#fff6dd',led=city?'glow:#4cefff':'glow:#71ffde';
 // End the backing at the top shelf so the wall above stays uninterrupted.
 box(4.91*s,1.25,z,.151,2.451,d,panel);
 for(let k=0;k<Math.floor(d/.17);k++)
  box(4.82*s,1.251,z-d*.5+.109+k*.17,.054,2.389,.14,city?'paint:#c9dae4':'paint:#b7dbc8');
 for(const j of [-1,1]){
  box(s*4.474,1.245,z+j*(d-.038)*.5,.88,2.478,.05,iron);
  box(s*4.027,1.269,z+j*(d-.038)*.5,.03,2.232,.03,led)
 }
 for(const y of [.165,2.438]){
  box(s*4.368,y,z,1.031,.09,d,shell);
  box(s*3.87,y-.042,z,.054,.047,d,led)
 }
}
function surfArt(b,x,z,w,h,k){
 const col=['#eb6637','#00abac','#f7bd4a','#b34860'][k%4];
 b.ball(x,h*.51+.04,z,w*.45,h*.49,.102,'paint:'+col,24);
 b.ball(x,h*.51+.04,z+.015,w*.344,h*.461,.095,linen,24);
 b.ball(x,h*.51+.04,z+.031,w*.217,h*.436,.086,'paint:'+col,24);
 b.box(x,h*.51+.04,z+.119,.024,h*.85,.018,oak);
 b.box(x,h*.347,z+.124,w*.696,.085,.021,ink,0,0,.277);
 b.box(x,h*.392,z+.124,w*.705,.05,.021,gold,0,0,.277);
 b.tube(x,h*.182,z+.099,x,h*.12,z+.27,.067,.014,ink)
}
// These centers survive mesh batching without holding any geometry, materials
// or scene references. An aisle may have several rows, hooks or two faces.
export const displayPoints691=new WeakMap();
export function retail19({b,scene,signal,X,id,paw,sign,models,kit}){
 const {box,tube,ball,torus}=b;
 const bays=aisles33.filter(q=>q.shop===id);
 for(const q of bays)displayPoints691.set(q,[]);
 function record(sku,x,y,z){
  const q=bays.find(q=>Math.abs(x-q.x)<=q.hit19[1]&&Math.abs(z-q.z)<=q.hit19[2]);
  if(q&&entry[sku]&&!entry[sku].retired36)displayPoints691.get(q).push({sku,x,y,z})
 }
 const list=products.filter(p=>p.shop===id),theme=paw?'#8fffd0':'#76f7ff',trim=paw?'paint:#125463':'paint:#1b2a41',lamp='glow:'+theme;
 const hanging=(s,z,label,w,offset=3.98)=>sign(label,s*offset,offset===3.98?2.765:2.91,z,w,.328,'chain112',null,-s*PI/2);
 // Warm uplights in fluted ash along the register wall.
 for(let j=0;j<51;j++)box(-4.825+.193*j,2.34,-44.245,.125,4.65,.149,paw?walnut:'paint:#254559');
 for(const h of [2.337,3.832])box(0,h,-44.096,5.994,.05,.053,lamp);
 for(const s of [-1,1]){
  palm(b,4.557*s,-29.087,1.22);
  palm(b,s*2.448,-43.71,1.36);
  if(!paw)surfArt(b,s*3.574,-43.964,.852,3.457,0);
  else{
   // Sculpted brass paw medallions inlaid with sea glass, either side of the training mat.
   const x=s*3.65;
   torus(x,2.77,-43.981,.515,.034,gold,0,0,0,36);
   torus(x,2.77,-43.949,.467,.018,lamp,0,0,0,36);
   ball(x,2.655,-43.954,.217,.148,.064,lamp,18);
   for(let j=0;j<4;j++){
    const a=.33+j*.826;
    ball(x+.302*cos(a),2.692+.326*sin(a),-43.948,.072,.092,.055,j%3?light:lamp)
   }
   for(let j=-2;j<=2;j++)box(x+.166*j,1.17,-43.974,.033,1.87-.12*abs(j),.076,j%2?gold:lamp)
  }
 }
 // Place the visible bounds of a garment or pet item on its shelf. All axes
 // use the same scale, including for composite garments with several meshes.
 function place(f,x,y,z,width,height,depth,hang=false){
  f.position.set(0,0,0);f.updateMatrixWorld(true);
  const min=new T.Vector3(Infinity,Infinity,Infinity),max=new T.Vector3(-Infinity,-Infinity,-Infinity),v=new T.Vector3();
  f.traverse(part=>{
   if(!part.isMesh)return;
   const attr=part.geometry.attributes.position;
   for(let j=0;j<attr.count;j++){
    v.fromBufferAttribute(attr,j).applyMatrix4(part.matrixWorld);min.min(v);max.max(v)
   }
  });
  const k=Math.min(width/(max.x-min.x),height/(max.y-min.y),depth/(max.z-min.z));
  f.scale.setScalar(k);
  f.position.set(X+x-.5*k*(min.x+max.x),y-k*(hang?max.y:min.y),z-.5*k*(min.z+max.z));
  record(f.userData.stock34.sku,X+x,f.position.y+.5*k*(min.y+max.y),z)
 }
 function shelf(s,y,z,length){
  box(4.325*s,y-.04,z,1.006,.08,length,paw?linen:'paint:#e3eff6');
  box(3.817*s,y-.046,z,.035,.051,length,gold);
  box(3.794*s,y-.05,z,.021,.024,length-.04,lamp)
 }
 const figure=(p,x,y,z,yaw,scale,tint=p.color)=>{
  const f=displayCity19(p.sku,tint);f.userData.stock34={...p,color:tint};f.position.set(X+x,y,z);f.rotation.y=yaw;
  f.scale.setScalar(scale);scene.add(f);models.push(f);return f
 };
 const pet=(p,x,y,z,yaw=0,scale=1,tint=p.color)=>{
  if(p.sku==='charm'){
   const f=diamond20(tint);f.userData.stock34={...p,color:tint};f.userData.display19='paws';
   f.position.set(X+x,y+.217*scale,z);f.scale.setScalar(.193*scale);
   f.rotation.set(.08,-PI/2+.09,0);scene.add(f);models.push(f);return
  }
  const frames=kit.build(p.name,0,0,0,true);petDisplay(frames,{...p,color:tint,wall35:true},0,0);
  const g=frames.finish();g.translate(0,-1.185,0);
  const f=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  f.userData.stock34={...p,color:tint};f.name=p.name;f.position.set(X+x,y,z);f.rotation.y=yaw;f.scale.setScalar(scale);scene.add(f);models.push(f);return f
 };
 b.caster(false);
 if(paw){
  petStore({b,list,hanging,pet,sign,X,trim,lamp,theme,scene,models,shelf,place});return
 }
 // The outfits keep their individual plinths and interaction bounds.
 const short={mshorts:'SHORTS',mtees:'TEES',mshirts:'SHIRTS',mknit:'HOODIES',wknit:'HOODIES',wtees:'TOPS',wdresses:'DRESSES',wswim:'SWIM',head:'HATS',glasses:'SUNGLASSES',bags:'BAGS',shoes:'SHOES'};
 for(const p of list){
  const dx=p.x-X,z=p.z;
  if(p.slot==='set'){
   for(const [h,H,r,col] of [[.039,.098,.598,ink],[.098,.124,.586,lamp],[.125,.188,.563,'paint:#ccdae3'],[.189,.211,.549,iron]])
    tube(dx,h,z,dx,H,z,r,r,col,32);
   torus(dx,.212,z,.517,.009,light,PI/2,0,0,32);
   const look=figure(p,dx,p.y,z,p.yaw,1);
   place(look,dx,p.y,z,1.36,2.17,1.07);
   const glow=p.bundle36==='eva'?'glow:#ffdb98':'glow:#72edff';
   torus(dx,.215,z,.57,.014,glow,PI/2,0,0,48);
   for(const side of [-1,1])tube(dx+side*.51,.2,z-.34,dx+side*.51,2.21,z-.34,.013,.013,glow,8);
  }
 }
 const shelves={
  head:['sagecap','spraymesh','strayhat','watchknit'],
  glasses:['lookingglass','amberway','pilotblue','surfshield',...stock36.filter(p=>p.frame126).map(p=>p.sku)],
  shoes:stock36.filter(p=>p.last115).map(p=>p.sku),
  bags:['riptidepack','terrasling','turtletag','shakatag','seafoamroll','canyonday']
 };
 for(const q of aisles33){
  if(q.shop!=='city'||q.department==='featured')continue;
  const {department:key,z,yaw}=q,s=Math.sign(q.x-X),w=q.hit19[2]*2;
  const range=stock36.filter(p=>cityDepartment33(p)===key),sect=section36[key];
  cabinet(b,s,z,w-.024,true);
  const label=short[key]||sect.banner;
  hanging(s,z,label,Math.min(w-.072,Math.max(.89,.157*label.length+.21)));
  if(shelves[key]){
   const eyewear=key==='glasses',ids=shelves[key],cols=key==='shoes'||eyewear?3:2,rows=Math.ceil(ids.length/cols);
   for(let i=0;i<rows;i++){
    // Centre a partial final row over the same interaction bay. Retain all
    // four existing frames alongside the new collection, with no repeat SKU.
    const count=Math.min(cols,ids.length-i*cols);
    const y=.375+1.96/rows*i;
    shelf(s,y,z,w-.154);
    for(let j=0;j<count;j++){
     const offset=j-(count-1)/2,p=entry[ids[i*cols+j]],u=z+offset*(cols===3?.45:.654);
     const f=figure(p,0,0,0,yaw+(eyewear?offset*.12:cols===3?.48:(j-.5)*.43),1);
     const charm=p.slot==='keychain';
     place(f,s*(eyewear?4.075:4.223),y+.008,u,.713,charm?.39:1.96/rows-.128,cols===3?.403:.587);
     if(charm)tube(4.32*s,y,u,4.32*s,y+.4,u,.01,.01,gold,8)
    }
   }
   continue
  }
  const [p,secondary]=range;
  const bottoms=key==='mpants'||key==='mshorts'||key==='wbottoms';
  tube(4.765*s,2.317,z,3.886*s,2.317,z,.023,.023,gold,8);
  for(const [x,sku] of [[4.565*s,secondary],[4.122*s,p]]){
   torus(x,2.317,z,.046,.008,gold,0,PI/2);
   tube(x,2.289,z,x,2.215,z,.009,.009,gold,6);
   for(const a of [-1,1])tube(x,2.225,z,x,2.092,z+a*.27,.019,.019,oak,8);
   tube(x,2.094,z-.264,x,2.094,z+.264,.018,.018,walnut,7);
   if(bottoms)for(const v of [-1,1])box(x,2.064,z+v*.164,.048,.114,.042,gold);
   place(figure(sku,0,0,0,yaw,1),x,bottoms?2.074:2.149,z,.389,sku.slot==='set'?1.54:1.221,w-.217,true)
  }
  shelf(s,.413,z,w-.15);
  for(let i=0;i<(p.slot==='set'?1:4);i++){
   const f=folded19(range[i+2].color,bottoms,i);
   f.position.set(X+4.266*s,.459+.088*i,z);f.rotation.y=yaw+.053*sin(i*3.8+z);
   record(range[i+2].sku,f.position.x,f.position.y,z);
   scene.add(f);models.push(f)
  }
 }
 hanging(-1,-40.385,'FITTING ROOMS',1.88,3.29);
 for(const q of mirrors){
  const z=q.z;
  for(const s of [-1,1]){
   box(-4.103,1.301,z+s*1.137,1.736,2.596,.092,'paint:#aec6d5');
   box(-3.229,1.312,z+s*1.137,.036,2.589,.064,lamp);
   box(-3.226,2.57,z+s*1.137,.049,.057,.095,ink);
   box(-4.134,1.249,z+s*.96,.046,2.24,.031,light);
   for(let i=0;i<4;i++){
    const h=z+s*(1.051-i*.057);
    tube(-3.324+.044*sin(i*2.4),.111,h,-3.324+.04*sin(i*2.4),2.555,h,.044,.044,i%2?'fabric:#e99169':'fabric:#e56947',10)
   }
  }
  tube(-3.334,2.548,z-1.123,-3.334,2.548,z+1.123,.026,.026,gold);
  for(const h of [.126,2.362])box(-4.134,h,z,.052,.03,1.966,light);
  box(-4.953,1.2,z,.044,2.46,2.139,'metal:#759ba8');
  box(-4.591,.014,z,.73,.021,2.151,oak);
  const sheen=new T.Mesh(new T.PlaneGeometry(1.903,2.214),new T.MeshBasicMaterial({transparent:true,opacity:.166,color:0x8eccff,depthWrite:false}));
  sheen.position.set(q.x,1.249,z);sheen.rotation.y=PI/2;scene.add(sheen);models.push(sheen);
 }
}
function petStore({b,list,hanging,pet,sign,X,trim,lamp,theme,scene,models,shelf,place}){
 const {box,tube,ball,torus}=b;
 const by=k=>list.find(p=>p.department===k);
 const departments=aisles33.filter(p=>p.shop==='paws');
 const bay=key=>departments.find(q=>q.department===key);
 const stock=key=>pawsStock33.filter(p=>p.trail37&&pawsDepartment33(p)===key);
 for(const q of departments){
  const s=Math.sign(q.x-X),w=q.hit19[2]*2;
  if(abs(q.x-X)<3)continue;
  cabinet(b,s,q.z,w-.025);
  const title=({travel:'TRAVEL GEAR',apparel:'OUTERWEAR',life:'LIFE JACKETS'})[q.department]||q.name.toUpperCase();
  hanging(s,q.z,title,Math.min(w-.16,Math.max(1.24,.16*title.length+.21)))
 }
 const ranges={travel:[3,3],boots:[3,2],life:[3,2],apparel:[4,2],beds:[2,2],tents:[2,2]};
 for(const [key,[n,rows]] of Object.entries(ranges)){
  const q=bay(key),s=Math.sign(q.x-X),w=q.hit19[2]*2,items=stock(key);
  for(let i=0;i<rows;i++){
   const h=2.17/rows,y=.29+i*h,u=(w-.23)/n;
   shelf(s,y,q.z,w-.151);
   for(let j=0;j<n;j++){
    const slot=i*n+j,p=items[slot%items.length],z=q.z+(j-(n-1)*.5)*u;
    const f=pet(p,0,0,0,-s*PI/2+(j%2?-.28:.26),1,slot<items.length?p.color:'#2eafaa');
    place(f,4.273*s,y+.01,z,.857,h-.146,u-.071);
    box(s*3.795,y-.047,z,.021,.066,.146,slot<items.length&&p.price>=8000?gold:trim)
   }
  }
 }
 // Free-standing sea glass pegboard. Products hang from open brass hooks.
 const cx=1.42;
 box(cx,1.323,-34.97,.081,2.578,5.165,'paint:#217678');
 for(const h of [.102,2.65]){
  box(cx,h,-34.97,.897,.122,5.232,linen);box(cx,h+.052,-34.97,.901,.039,5.241,lamp)
 }
 for(const v of [-1,1]){
  const face=-34.97+v*2.568;
  box(cx,1.344,face,.812,2.64,.103,trim);
  for(const a of [-1,1]){
   box(cx+a*.36,1.373,face+v*.056,.025,2.379,.031,gold);
   box(cx+a*.401,1.381,face,.042,2.405,.066,lamp)
  }
  box(cx,.567,-34.97+v*2.624,.59,.742,.013,trim);
  ball(cx,.511,-34.97+v*2.641,.163,.114,.017,lamp);
  for(let i=0;i<4;i++){const a=.311+i*.837;ball(cx+.206*cos(a),.578+.19*sin(a),-34.97+v*2.639,.042,.06,.021,lamp)}
  box(cx+.35*v,2.599,-34.97,.049,.034,4.984,lamp);
  box(cx+.448*v,.076,-34.97,.024,.027,5.188,gold);
  for(const k of ['collar','harness','leash']){
   const p=by(k);
   for(let i=0;i<8;i++)for(let j=0;j<5;j++)
    box(cx+.043*v,.58+.192*i,p.z-.596+j*.291,.013,.036,.036,ink);
   const variants=stock(k);
   for(let i=0;i<2;i++)for(let j=-1;j<=1;j++){
    const z=p.z+j*.501,y=1.832-i*.951;
    const item=variants[(i*3+j+1+(v===1?6:0))%variants.length];
    tube(cx,y,z,cx+v*.364,y,z,.02,.019,gold,8);
    tube(cx+v*.341,y-.002,z,cx+v*.34,y+.039,z,.018,.018,gold,8);
    const f=pet(item,0,0,0,k==='leash'?v*PI/2:v*PI/2+.27);
    if(k==='collar')f.rotation.x=.56;
    place(f,cx+v*.265,y+.029,z,.373,.635,.432,true)
   }
   box(cx+.069*v,1.059,p.z,.044,.027,1.494,lamp);
   sign(bay(k).name.toUpperCase(),cx+.367*v,2.428,p.z,1.50,.316,'mount112',null,PI*v/2)
  }
 }
 // Rosie's agility mat stays clear all the way to the trainer. Practice
 // hoop and ground poles are stowed at the edges, off the approach.
 // Raised sun, breakers and paw prints form a relief above the agility course.
 const wall=-4.91,z0=-39.804;
 box(wall,1.834,z0,.109,2.393,4.372,trim);
 for(const v of [-1,1]){
  box(wall+.069,1.834,z0+v*2.153,.032,2.376,.031,gold);
  box(wall+.069,1.834+v*1.141,z0,.032,.031,4.31,gold)
 }
 for(let i=0;i<9;i++){
  const y=1.58+i*.132,t=(y-2.044)/.65;
  box(wall+.084,y,z0-.865,.028,.111,1.28*Math.sqrt(1-t*t),i<4?'glow:#ff9669':light)
 }
 for(let i=0;i<3;i++)for(let j=0;j<27;j++){
  const pt=n=>[wall+.113,1.078+i*.154+.089*sin(n*.52+i*.66),z0-2.034+n*.15];
  tube(...pt(j),...pt(j+1),.033,.033,i%2?lamp:linen,6)
 }
 for(let i=0;i<4;i++){
  const z=z0+.126+i*.463,y=1.831+i*.239+.134*cos(PI*i);
  ball(wall+.102,y,z,.027,.098,.117,lamp);
  for(let j=0;j<4;j++){
   const a=j*.727+.902;
   ball(wall+.115,y+.159*sin(a),z+.168*cos(a),.026,.044,.038,light)
  }
 }
 const hx=-4.594;
 for(const z of [-38.651,-37.231]){
  tube(hx,.065,z,hx,1.454,z,.031,.03,ink);
  tube(hx,.072,z-.235,hx,.072,z+.235,.06,.06,aqua)
 }
 torus(hx,.812,-37.946,.671,.057,lamp,0,PI/2,0,24);
 for(const x of [-3.774,-3.224,-2.674]){
  tube(x,.042,-42.001,x,.34,-42.001,.127,.023,'paint:#f38229');
  tube(x,.14,-42.001,x,.2,-42.001,.101,.078,linen)
 }
}

// Static collection models can share vertex data across an entire wall. Keep
// unlike materials (glass, the signage atlas, kit trim) in their own passes.
// Batch by bay to let the camera cull a section while shopping in another.
export function batchMerch19(scene,models,signal){
 const chunks=new Map(),loose=[];
 for(const f of models){
  const [x,z]=[f.position.x,f.position.z];
  const sku=f.userData.stock34;
  if(sku?.bundle36&&!hasModel34(sku)){loose.push(f);continue}
  if(sku&&hasModel34(sku)){
   // Leave an individual cage only for an override. Static procedural
   // merchandise below still draws as one batch per visible wall section.
   const ms=[];f.traverse(m=>{if(m.isMesh)ms.push(m)});
   for(const m of ms)finish34(m.material,sku,'fabric',m);
   f.userData.load34=()=>swap34(f,sku,{signal});
   loose.push(f);continue
  }
  if(sku?.frame126||sku?.last115||f.material?.transparent||f.userData.clock20){loose.push(f);continue}
  const key=(x< -22.5?'paws':'city')+' / '+Math.round((x+22.5)/3.3)+' / '+(z< -36.17?'back':'front');
  let bin=chunks.get(key);
  if(!bin){bin={parts:[],count:0,faces:0};chunks.set(key,bin)}
  f.updateMatrixWorld(true);
  f.traverse(item=>{
   if(!item.isMesh)return;
   const g=item.geometry;
   if(!g.index||!g.attributes.color||!g.attributes.normal)throw Error('Incomplete shop display: '+item.name);
   bin.count+=g.attributes.position.count;bin.faces+=g.index.count;
   bin.parts.push({g,sku,M:item.matrixWorld.elements,normal:item.normalMatrix.getNormalMatrix(item.matrixWorld).elements,material:item.material,print:item.userData.swatch33})
  });
  f.removeFromParent()
 }
 models.length=0;models.push(...loose);
 for(const [name,{count,faces,parts}] of chunks){
  const p=new Float32Array(count*3),n=new Int8Array(count*3),c=new Uint16Array(count*3);
  const skin=new Uint8Array(count*3);
  const idx=count>65535?new Uint32Array(faces):new Uint16Array(faces);
  // Carry each garment's local print coordinates through batching. This
  // keeps the actual catalogue graphics in one draw per section.
  const printed=parts.some(part=>part.print);
  const lay=printed?new Int16Array(count*4):null,dye=printed?new Uint8Array(count*3):null;
  let offset=0,face=0;
  for(const {g,M,normal,material,print,sku} of parts){
   const cloth=kinds34.indexOf(surfaceKind34(sku)),level=tier34(sku),mask=g.attributes.dye34;
   const {position:a,normal:b,color:q}=g.attributes;
   for(let j=0;j<a.count;j++){
    const i=(offset+j)*3;
    const x=a.getX(j),y=a.getY(j),z=a.getZ(j),nx=b.getX(j),ny=b.getY(j),nz=b.getZ(j);
    skin[i]=cloth;skin[i+1]=level;skin[i+2]=mask?.getX(j)||0;
    if(print){
     const j4=(offset+j)*4;
     lay[j4]=Math.round(x*8192);lay[j4+1]=Math.round((y+print.y)*8192);lay[j4+2]=Math.round((z+print.z)*8192);
     lay[j4+3]=print.design;
     dye[i]=Math.round(print.rgb.r*255);dye[i+1]=Math.round(print.rgb.g*255);dye[i+2]=Math.round(print.rgb.b*255)
    }
    const ox=normal[0]*nx+normal[3]*ny+normal[6]*nz;
    const oy=normal[1]*nx+normal[4]*ny+normal[7]*nz;
    const oz=normal[2]*nx+normal[5]*ny+normal[8]*nz;
    const inv=127/(Math.hypot(ox,oy,oz)||1);
    n[i]=Math.round(ox*inv);n[i+1]=Math.round(oy*inv);n[i+2]=Math.round(oz*inv);
    for(let k=0;k<3;k++){
     p[i+k]=M[k]*x+M[4+k]*y+M[8+k]*z+M[12+k];
    }
    c[i]=Math.round(q.getX(j)*65535);c[i+1]=Math.round(q.getY(j)*65535);c[i+2]=Math.round(q.getZ(j)*65535)
   }
   const indices=g.index.array;
   for(let j=0;j<indices.length;j++)idx[face++]=indices[j]+offset;
   offset+=a.count;g.dispose();material.dispose()
  }
  const mesh=new T.BufferGeometry();
  mesh.setAttribute('position',new T.BufferAttribute(p,3));mesh.setAttribute('normal',new T.BufferAttribute(n,3,true));
  mesh.setAttribute('color',new T.BufferAttribute(c,3,true));mesh.setIndex(new T.BufferAttribute(idx,1));
  mesh.setAttribute('finish34',new T.BufferAttribute(skin,3));
  const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.79});
  if(printed){
   mesh.setAttribute('swatch33',new T.BufferAttribute(lay,4));
   mesh.setAttribute('dye33',new T.BufferAttribute(dye,3,true))
  }
  mat.customProgramCacheKey=()=>printed?'retail33-print':'retail33-solid';
  mat.onBeforeCompile=shader=>{
   if(printed){
    const vars='varying vec4 lay33; varying vec3 ink33;\n';
    shader.vertexShader=vars+'attribute vec4 swatch33; attribute vec3 dye33;\n'+
     shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlay33=swatch33;ink33=dye33;');
    shader.fragmentShader=vars+textiles26+shader.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     if(lay33.w>.5&&lot34.z<.5){
      float id33=floor(lay33.w+.5);
      vec3 tint33=sRGBTransferOETF(vec4(diffuseColor.rgb,1.)).rgb;
      vec3 print33=print26(tint33,lay33.xyz/8192.,id33,id33>=144.&&id33<176.?tint33:ink33);
      diffuseColor.rgb=sRGBTransferEOTF(vec4(print33,1.)).rgb;
     }`)
   }
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    outgoingLight=outgoingLight*.78+diffuseColor.rgb*vec3(.35,.38,.4);
    #include <opaque_fragment>`)
  }
  shelf34(mat);
  const model=new T.Mesh(mesh,mat);
  model.name='Street displays / '+name;mesh.computeBoundingSphere();
  model.userData.display19=name.startsWith('city')?'city':'paws';
  scene.add(model);models.push(model)
 }
}
