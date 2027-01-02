import {cityGear158} from './city-archive158.js';
import {buildState} from './builds.js';
import {acquireJewelry,jewelryFinish} from './wristwear.js';

const cityNeck158=new Map(cityGear158.filter(r=>r.slot==='neck').map(r=>[r.sku,r]));
const designers=new Map([
 ['Amethyst Cuban Chain',['amethyst-cuban-chain','P068']],
 ['Chain of the Seven Seas',['chain-of-the-seven-seas','P142']],
 ['Silver Rope Chain',['silver-rope-chain','N102']],
 ['Golden Anchor Chain',['golden-anchor-chain','P108']]
]);
const pendants158=new Map([
 ["Beach Pebble Pendant",["N028",["#417273","#b7c8ca","#dededf"]]],
 ["Wishing Well Locket",["N142",["#2b5478","#66dafa","#e9b54c"]]],
 ["Hot Sauce Pendant",["P039",["#870f22","#ff2e1c","#ffea21"]]],
 ["Riptide Choker",["P040",["#032d5f","#00aefa","#7df7ff"]]],
 ["Boardwalk Breaker Box",["P086",["#392e56","#80eeff","#ff498e"]]],
 ["Lost and Flounder",["P087",["#094d7d","#23fdfc","#fbb119"]]],
 ["Bottle of Bad Weather",["P129",["#102471","#6342fa","#5dfaff"]]]
]);
const ownedNeck=new Map([
 ['Tide Knot Choker','N030'],['Buoy Parade Necklace','N069'],['Room Key Pendant','N070'],
 ['Wind Sock Scarf','N071'],['Backstage Pass Chain','P038']
]);
const basics=new Set(['goldchain','silverchain','cuban','pendant','medal']);
const valid=v=>/^#[0-9a-f]{6}$/i.test(v);
function choose(profile,wear,items){
 const selected=items.find(i=>i?.slot==='neck'||!i?.slot&&cityNeck158.has(i?.sku));
 if(selected){
  const stock=cityNeck158.get(selected.sku);
  if(stock)return {...stock,color:valid(selected.color)?selected.color:stock.color};
  return
 }
 if(wear?.neck){
  if(wear.neck==='Ferry Pass Lanyard')return {sku:'N029'};
  if(wear.neck==='Balloon Pin')return {sku:'balloon-pin',file:'premium/balloon-pin',pin:true};
  const saved=pendants158.get(wear.neck);
  if(saved){
   const [sku,palette158]=saved,dye=sku.startsWith('P')&&profile.vaultDyes21?.[sku];
   return {sku,palette158,name:wear.neck,owned:true,dye:valid(dye)?dye:null}
  }
  const owned=ownedNeck.get(wear.neck);
  if(owned){
   const dye=owned==='P038'&&profile.vaultDyes21?.[owned];
   return {sku:owned,owned:true,dye:valid(dye)?dye:null}
  }
  const design=designers.get(wear.neck);
  if(!design)return;
  const [id,sku]=design,dye=sku[0]==='P'&&profile.vaultDyes21?.[sku];
  return {file:'premium/'+id,sku,dye:valid(dye)?dye:null}
 }
 const k=profile?.neck;
 if(['pearls','choker','tie','bowtie','bandana','headphones'].includes(k)){
  const v=k==='choker'?profile.jewelColor:k==='pearls'?null:profile.accent;
  return {file:'neck/'+k,sku:'neck/'+k,basic158:true,tint:valid(v)?v:null}
 }
 if(!basics.has(k))return;
 return {file:'neck/'+k,sku:'neck/'+k,tint:k==='pendant'&&valid(profile.jewelColor)?profile.jewelColor:null}
}
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
const smooth=n=>{const v=clamp(n);return v*v*(3-2*v)};
// Take a depth and skin-weight impression of the actual worn surface. A fine
// grid catches zips, drawstrings and collar rims between the regular vertices.
function impression(man,shell,f,over=false){
 const pitch=.004,bottom=over?-.16:f?1.046:1.134,n=63,m=over?67:103,mid=31;
 const high=f?1.407:1.547;
 const depth=new Float32Array(n*m).fill(-1),hit=new Int32Array(n*m).fill(-1);
 // The original female mesh includes a full hair cap down to the nape.
 // A coat follows the spine here, even when the hair follows the head.
 const surfaces=over&&shell&&(f||shell.userData.hoodDown)?[shell]:shell?[man,shell]:[man];
 for(const [layer,surface] of surfaces.entries()){
  const A=surface.geometry.attributes,I=surface.geometry.index?.array,P=A.position,N=I?.length||P.count;
  const y=over?i=>P.getZ(i):i=>P.getY(i),z=over?i=>P.getY(i):i=>P.getZ(i);
  for(let t=0;t<N;t+=3){
   const a=I?I[t]:t,b=I?I[t+1]:t+1,c=I?I[t+2]:t+2;
   const ax=P.getX(a),ay=y(a),az=z(a);
   if(Math.abs(ax)>.21||ay<bottom-.08||ay>bottom+.485||az<(over?high-.17:-.12))continue;
   const bx=P.getX(b),by=y(b),bz=z(b),cx=P.getX(c),cy=y(c),cz=z(c);
   if(over&&surface===man&&Math.max(az,bz,cz)>high)continue;
   const d=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);
   if(Math.abs(d)<1e-9)continue;
   const x0=Math.max(0,Math.ceil(Math.min(ax,bx,cx)/pitch)+mid),x1=Math.min(n-1,Math.floor(Math.max(ax,bx,cx)/pitch)+mid);
   const y0=Math.max(0,Math.ceil((Math.min(ay,by,cy)-bottom)/pitch)),y1=Math.min(m-1,Math.floor((Math.max(ay,by,cy)-bottom)/pitch));
   for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){
    const x=(i-mid)*pitch-cx,y=j*pitch+bottom-cy;
    const u=((by-cy)*x+(cx-bx)*y)/d,v=((cy-ay)*x+(ax-cx)*y)/d,w=1-u-v;
    if(Math.min(u,v,w)<-.0001)continue;
    const z=u*az+v*bz+w*cz,l=j*n+i;
    if(z>depth[l]){
     depth[l]=z;hit[l]=layer+2*(u>v?(u>w?a:c):(v>w?b:c))
    }
   }
  }
 }
 // The map pin on the Lost Tourist Vest has a 56 mm bob. Reserve
 // its full movement on the chest field when attaching any necklace.
 // Keep the underlying shirt weights rather than skinning to the pin.
 if(!over&&shell?.name==='P053'){
  const {position:p,seamArc:tag}=shell.geometry.attributes;
  const points=[];
  let lo=Infinity,hi=-Infinity,r=0,front=-Infinity;
  if(tag)for(let i=0;i<tag.count;i++)if(tag.getX(i)>.99&&tag.getY(i)>.99){
   points.push(i);lo=Math.min(lo,p.getY(i));hi=Math.max(hi,p.getY(i));
   r=Math.max(r,Math.abs(p.getX(i)));front=Math.max(front,p.getZ(i))
  }
  const ridge=depth.slice(),cols=Math.ceil(r/pitch);
  if(points.length)for(let j=0;j<=8;j++){
   const dy=.007*j-.020;
   let forward=-.006;
   for(const i of points){
    const row=clamp(Math.round((p.getY(i)+dy-bottom)/pitch),0,m-1);
    forward=Math.max(forward,ridge[row*n+mid]-p.getZ(i)+.004)
   }
   const a=Math.max(0,Math.floor((lo+dy-bottom)/pitch));
   const b=Math.min(m-1,Math.ceil((hi+dy-bottom)/pitch));
   for(let y=a;y<=b;y++)for(let x=-cols;x<=cols;x++){
    const k=y*n+mid+x;
    depth[k]=Math.max(depth[k],front+forward)
   }
  }
 }
 return (x,y,r=2,bones=false)=>{
  const ix=clamp(Math.round(x/pitch)+mid,r,n-r-1),iy=clamp(Math.round((y-bottom)/pitch),r,m-r-1);
  const sum=bones?new Map():null;
  let z=-1;
  for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){
   const k=(iy+j)*n+ix+i,h=hit[k];
   if(h<0)continue;
   const dist=i*i+j*j;
   z=Math.max(z,depth[k]-.00028*dist);
   if(!sum)continue;
   const attrs=surfaces[h%2].geometry.attributes,b=h>>1;
   for(let q=0;q<4;q++){
    const w=attrs.skinWeight.getComponent(b,q);
    if(w<.001)continue;
    const id=attrs.skinIndex.getComponent(b,q);
    sum.set(id,(sum.get(id)||0)+w/(1+dist))
   }
  }
  if(!sum)return z;
  const list=[...sum].sort((a,b)=>b[1]-a[1]).slice(0,4);
  if(!list.length)return [[11,1]];
  const total=list.reduce((s,v)=>s+v[1],0);
  for(const pair of list)pair[1]/=total;
  return list
 }
}
// A strand's stations are cross-sections of the original model. Both spirals
// share an axis. A mounted stone, chain link or pendant moves as one piece.
function strands(raw,sku,pass){
 const ring=[],jewels=[],n=raw.count;
 const add=(a,b,parts=[[a,b]])=>ring.push({a,b,parts});
 const sections=(count,size)=>{for(let j=0;j<count;j++)add(j*size,(j+1)*size)};
 let end=n,drop=n;
 if(pass){
  for(let j=0;j<35;j++)add(j*10,j*10+10);
  for(let j=33;j>=1;j--)add(350+j*10,360+j*10);
  ring[0].parts.push([350,360]);ring[34].parts.push([690,700]);drop=pass
 }else if(sku==='P142'){
  for(let j=0;j<260;j+=5)add(j,j+5,[[j,j+5],[j+260,j+265]]);
  for(let j=0;j<6;j++)jewels.push([520+112*j,632+112*j,[-10.72,-7.18,-3.58,3.5,7.1,10.66][j]]);
  drop=1192
 }else if(sku==='P068'){
  const order=[0,40,80,120,160,200,328,440,552,680,792,904,1032,1144,1256,1384,1496,1608,1736,1776,1816,1856,1896];
  for(let j=0;j<22;j++){
   const i=(11+j)%22;
   add(order[i],order[i]+40,[[order[i],order[i+1]]])
  }
 }else if(sku==='P108'){
  // Last 28 vertices are the nape clasp, not part of the anchor.
  for(let j=0;j<32;j++){
   const i=(15+j)%32,a=i===31?1036:i*28;
   add(a,a+28)
  }
  drop=868;end=1036
 }else if(sku==='N102')sections(128,9);
 else if(sku==='neck/cuban'){
  sections(23,5);
  for(let j=0;j<15;j++)jewels.push([115+j*24,139+j*24,(j-7)*1.15])
 }else{
  sections(32,5);
  if(n===292)for(let j=0;j<11;j++)jewels.push([160+j*12,172+j*12,(j-5)*4/3]);
  else drop=160
 }
 return {ring,jewels,end,drop}
}
function attach(T,man,f,row,src){
 const bind=buildState(man),raw=src.geometry.attributes.position;
 const shell=man.children.find(o=>o.userData.item34&&!o.userData.shorts728);
 const g=src.geometry.clone(),p=g.attributes.position,normal=g.attributes.normal;
 const idx=new T.BufferAttribute(new Uint16Array(4*p.count),4),weights=new T.BufferAttribute(new Float32Array(4*p.count),4);
 g.setAttribute('skinIndex',idx);g.setAttribute('skinWeight',weights);
 const pivot=new T.BufferAttribute(new Float32Array(p.count*3),3);
 g.setAttribute('partPivot',pivot);
 const mesh=new T.SkinnedMesh(g,src.design?src.material:src.first?src.material.clone():jewelryFinish(T,src,row));
 // Blend positions with the cloth. Remove shear and scale from the
 // local frame of each part so movement cannot squash its metalwork.
 const mat=mesh.material,compile=mat.onBeforeCompile,key=mat.customProgramCacheKey();
 mat.customProgramCacheKey=()=>key+'/neck-rigid';
 mat.onBeforeCompile=function(shader,renderer){
  compile.call(this,shader,renderer);
  shader.vertexShader='attribute vec3 partPivot;\n'+shader.vertexShader
   .replace('#include <skinnormal_vertex>',`mat4 field=bindMatrixInverse*(
    skinWeight.x*boneMatX+skinWeight.y*boneMatY+
    skinWeight.z*boneMatZ+skinWeight.w*boneMatW)*bindMatrix;
    vec3 basisX=normalize(field[0].xyz),basisZ=normalize(cross(basisX,field[1].xyz));
    mat3 basis=mat3(basisX,cross(basisZ,basisX),basisZ);
    objectNormal=basis*objectNormal;
    #ifdef USE_TANGENT
     objectTangent=basis*objectTangent;
    #endif`)
   .replace('#include <skinning_vertex>',`transformed=(field*vec4(partPivot,1.)).xyz+basis*(transformed-partPivot);`)
 };
 mesh.name=mesh.userData.sku=row.sku;mesh.bind(man.skeleton,man.bindMatrix);mesh.frustumCulled=false;
 const {sku}=row,compass=sku==='P142',cuban=sku==='P068'||sku==='neck/cuban',anchor=sku==='P108',pass=!!src.first;
 const design=src.design;
 // Only uncollared cotton tees have no lapel, hood or trim in this area.
 const item=shell?.userData.item34;
 const tee=shell?.name==='top/tee'||(item?.cloth36&&item.cut==='tee');
 const flatPass=tee&&(sku==='N029'||sku==='P038');
 const {ring,jewels,end,drop}=row.pin?{ring:[],jewels:[],end:0,drop:0}:design||strands(raw,sku,src.first),N=ring.length;
 const V=(...args)=>new T.Vector3(...args),q=V(),q0=V(),q1=V();
 const scale=(f?.919:1)*(compass?.683:anchor?.84:cuban?.77:.79);
 // Cable radius, separate from the rigid mounts. Bulky parts get their
 // own clearance in support(), without lifting the entire strand.
 const clearance=sku==='N030'?.0065:sku==='N069'?.005:
  design?.gap??(pass?.005:compass?.009:cuban?.018:anchor?.010:sku==='N102'?.0085:.0065);
 const center=ring.map(({a,b,parts})=>{
  const point=V();
  const ranges=compass?parts:[[a,b]];
  for(const [first,last] of ranges)for(let k=first;k<last;k++)point.add(q.fromBufferAttribute(raw,k));
  return point.multiplyScalar(1/((b-a)*ranges.length))
 });
 const rot=new T.Quaternion();
 function place(a,b,from,to,skin,size=scale){
  for(let i=a;i<b;i++){
   q.fromBufferAttribute(raw,i);
   if(row.pin&&i<80&&q.z<.115)q.z=.115;
   q.sub(from).multiplyScalar(size).applyQuaternion(rot).add(to);
   p.setXYZ(i,q.x,q.y,q.z);pivot.setXYZ(i,to.x,to.y,to.z);
   if(normal){
    q.fromBufferAttribute(src.geometry.attributes.normal,i);
    if(row.pin){
     // Smooth the two embossed enamel faces without touching the gold
     // perimeter, clasp or the original glints in the supplied model.
     const u=src.geometry.attributes.uv.getX(i),red=u===.28125;
     if(red||u===.78125){
      const ox=red?.075:.101,oy=red?-.012:-.020,oz=red?.137:.127;
      q.set(raw.getX(i)-ox,(raw.getY(i)-oy)*.72,(raw.getZ(i)-oz)*2.6).normalize()
     }
    }
    q.applyQuaternion(rot);
    normal.setXYZ(i,q.x,q.y,q.z)
   }
   for(let j=0;j<4;j++){
    idx.setComponent(i,j,skin[j]?.[0]||0);weights.setComponent(i,j,skin[j]?.[1]||0)
   }
  }
 }
 let version=-1,skinSource;
 function update(){
  const v=bind?.version||0;if(v===version&&skinSource===man.geometry)return;
  version=v;skinSource=man.geometry;
  const sample=impression(man,shell,f),crest=impression(man,shell,f,true);
  if(row.pin){
   // The prize clasp holds two enamel balloons on the left chest.
   // Rest its pressure plate against the tangent plane, keeping a
   // single rotation and scale for both balloons and their ribbons.
   const origin=V(.079,-.019,.116);
   const mount=V(f?.052:.061,f?1.265:1.357,.105);bind?.map(mount);
   const x=mount.x,y=mount.y;
   const rise=clamp((sample(x,y+.021)-sample(x,y-.021))/.042,-.36,.36);
   const rake=clamp((sample(x+.018,y)-sample(x-.018,y))/.036,-.45,.45);
   rot.setFromUnitVectors(V(0,0,1),V(-rake,-rise,1).normalize());
   let z=sample(x,y)+.001;
   for(let i=0;i<raw.count;i++){
    q.fromBufferAttribute(raw,i);
    if(i<80&&q.z<.115)q.z=.115;
    q.sub(origin).multiplyScalar(scale).applyQuaternion(rot);
    z=Math.max(z,sample(x+q.x,y+q.y,1)-q.z+.0035)
   }
   mount.z=z;
   place(0,raw.count,origin,mount,sample(x,y,3,true));
   p.needsUpdate=idx.needsUpdate=weights.needsUpdate=pivot.needsUpdate=true;
   if(normal)normal.needsUpdate=true;else g.computeVertexNormals();
   g.computeBoundingSphere();
   return
  }
  const hood=shell?.userData.hoodDown;
  const bareNape=!shell&&!f;
  const shoulder=f&&(anchor||sku==='P068')?.004:0;
  const width=(f?.056:.063)+(!shell&&cuban?.006:0)+(design?.spread||0);
  const y0=(f?1.225:1.308)+(design?.level??(pass?-.011:drop<end?-.008:cuban?0:.029));
  const throat=f?1.373:1.449;
  const shaped=(x,y,z)=>{const p=V(x,y,z);bind?.map(p);return p};
  // Seat the rigid pendant against the slope of the chest. The bail follows
  // the same angle. Sample its full width so an open jacket cannot cut it.
  const axis=shaped(0,y0,.105);
  let tilt=0;
  if(drop<end){
   const wide=scale*(design?.width??(compass?.049:pass?.037:.039)),length=scale*(design?.height??(compass?.14:.105));
   const base=sample(0,axis.y),low=sample(0,axis.y-length);
   tilt=Math.atan(clamp((base-low)/length,-.24,f&&flatPass?.60:.37));
   let floor=-1;
   for(let j=0;j<=10;j++){
    const y=-length*j/10,w=wide*(compass?Math.sin(Math.PI*(.114+.85*j/10)):1);
    for(let i=-3;i<=3;i++)floor=Math.max(floor,sample(w*i/3,axis.y+y,1)-y*Math.tan(tilt))
   }
   axis.z=Math.max(floor+(flatPass?.004:design?design.seat:anchor?.017:pass?.012:compass?.008:.013),base+clearance)
  }else axis.z=sample(0,axis.y)+clearance;
  if(!shell&&f&&sku==='P038')axis.z+=.012;
  const sides=[];
  for(const sign of (pass?[-1,1]:[1,-1])){
   // A smooth catenary runs over the zipper and drawcords, then rolls up
   // over the collar. Use a moving support rather than copying every fold.
   const points=[axis],peak=shaped(width*sign,throat,.07);
   for(let j=1;j<=24;j++){
    const t=j/24,a=t*Math.PI*.5;
    const x=peak.x*Math.sin(a)**.95,y=axis.y+(peak.y-axis.y)*(1-Math.cos(a));
    const z=sample(x,y,compass?3:2);
    points.push(V(x,y,z+clearance+shoulder*smooth((y-throat+.055)/.05)))
   }
   const upper=(f?1.393:1.474)-(hood?0:.012);
   for(let j=1;j<=6;j++){
    const x=peak.x*(1+.129*j/6),y=peak.y+(upper-peak.y)*j/6;
    const z=sample(x,y,2);
    if(z<.012)break;
    points.push(V(x,y,z+clearance+shoulder*smooth((y-throat+.055)/.05)))
   }
   // A support envelope bridges texture-scale wrinkles and hard zip teeth
   // without imprinting either in the strands or faceted settings.
   const rawDepth=points.map(p=>p.z);
   for(let i=1;i<points.length;i++){
    const p=points[i];
    for(let j=0;j<points.length;j++){
     const x=points[j].x-p.x,y=points[j].y-p.y;
     p.z=Math.max(p.z,rawDepth[j]-(x*x+y*y)/.050)
    }
   }
   // Cross each shoulder along the measured top of the garment, then
   // rest on the nape. The hood ridge can sit above the bare trapezius.
   const turn=points.at(-1),w=peak.x,back=f?-.099:shell&&!hood?-.109:bareNape?(sku==='P068'?-.158:-.151):-.123,start=points.length;
   // A low collar curves down the back. A fixed plane through the
   // throat left the nape suspended well above the garment.
   const seat=turn.y-.032;
   const ridge=(x,z)=>Math.max(seat,crest(x,z,1)+clearance)+shoulder*smooth((z+.04)/.065);
   // On the original open collar the uncompressed nape meets the back
   // of the skull when the swimmer looks up. Route around the joint.
   const arc=bareNape?(sku==='P068'?Math.max(1.56,.109/Math.abs(w)):cuban?1.56:1.47):1.255;
   for(let j=1;j<=9;j++){
    const t=j/9,x=w*(1.129+(arc-1.129)*t),z=turn.z+(-.045-turn.z)*t;
    points.push(V(x,ridge(x,z),z))
   }
   for(let j=1;j<=10;j++){
    const a=j*Math.PI/20,x=w*arc*Math.cos(a),z=-.045+(back+.045)*Math.sin(a);
    points.push(V(x,ridge(x,z),z))
   }
   const support=points.map(p=>p.y);
   for(let i=start;i<points.length;i++){
    const p=points[i];
    for(let j=start;j<points.length;j++){
     const x=points[j].x-p.x,z=points[j].z-p.z;
     p.y=Math.max(p.y,support[j]-(x*x+z*z)/.058)
    }
   }
   for(let j=0;j<3;j++){
    const prior=points.map(p=>p.clone());
    for(let i=1;i<points.length-1;i++)points[i].multiplyScalar(.5).addScaledVector(prior[i-1],.25).addScaledVector(prior[i+1],.25)
   }
   if(shell){
    // Bridge the small central notch of a turned collar. Smooth the
    // last rows together so the two cable halves meet horizontally.
    let seat=0;
    for(let k=points.length-5;k<points.length;k++)seat=Math.max(seat,points[k].y);
    for(let k=points.length-5;k<points.length;k++)points[k].y=Math.max(points[k].y,seat-.002)
   }
   sides.push(new T.CatmullRomCurve3(points))
  }
  // Close the interlocked chain by scaling each entire link uniformly
  // against the measured length. No independent horizontal or depth scales.
  const span=sides[0].getLength()+sides[1].getLength();
  const pitch=anchor?.0307:.049;
  const linkScale=anchor||sku==='P068'?span/(N*pitch):scale;
  const pads=[];
  function at(j){
   const i=j>N/2?j-N:j< -N/2?j+N:j;
   const pt=sides[i<0?1:0].getPointAt(Math.abs(i)*2/N);
   if(pads.length){
    const k=(i+N)%N,l=Math.floor(k);
    pt.addScaledVector(pads[l],1-k+l).addScaledVector(pads[(l+1)%N],k-l)
   }
   return pt
  }
  function source(j){
   const u=(j+N)%N,i=Math.floor(u);
   return center[i].clone().lerp(center[(i+1)%N],u-i)
  }
  function station(i,skin=true){
   const point=at(i);
   const t0=q0.subVectors(source(i+1),source(i-1)).normalize();
   const t1=q1.subVectors(at(i+1),at(i-1)).normalize();
   rot.setFromUnitVectors(t0,t1);
   if(skin)skin=point.z<.056?crest(point.x,point.z,3,true):sample(point.x,point.y,3,true);
   return {point,skin}
  }
  // A link lying flat and the next link standing on edge have very
  // different footprints. Check the back of each setting against the two
  // surfaces and ease the strand out together, preserving the link shape.
  const needs=ring.map(()=>V());
  function support(a,b,from,i,size){
   const {point}=station(i,false),h=V();
   for(let j=a;j<b;j++){
    q.fromBufferAttribute(raw,j).sub(from).multiplyScalar(size).applyQuaternion(rot).add(point);
    const x=q.x,y=q.y,z=q.z;
    const lift=z<.068&&y>throat-.024?crest(x,z,1)-y+(cuban?.005:.0025):Infinity;
    const face=z>.019?sample(x,y,1)-z+.0025:Infinity;
    if(Math.min(lift,face)<=0||!isFinite(Math.min(lift,face)))continue;
    if(lift<face)h.y=Math.max(h.y,Math.min(.018,lift));
    else h.z=Math.max(h.z,Math.min(.018,face))
   }
   needs[(Math.floor(i)+N)%N].max(h);
   needs[(Math.ceil(i)+N)%N].max(h)
  }
  for(let i=0;i<N;i++)for(const [a,b] of ring[i].parts)support(a,b,center[i],i,linkScale);
  for(const [a,b,i] of jewels)support(a,b,source(i),i,scale);
  if(drop<end){
   rot.setFromAxisAngle(V(1,0,0),tilt);
   for(let i=drop;i<end;i++){
    q.fromBufferAttribute(raw,i).sub(center[0]).multiplyScalar(scale).applyQuaternion(rot).add(axis);
    needs[0].z=Math.max(needs[0].z,sample(q.x,q.y,1)-q.z+(flatPass?.004:pass?.009:.007))
   }
  }
  for(let i=0;i<N;i++){
   const h=needs[i].clone(),reach=Math.ceil(.07*N/span);
   for(let j=-reach;j<=reach;j++){
    const other=needs[(i+j+N)%N],w=1-smooth(Math.abs(j)/(reach+1));
    h.y=Math.max(h.y,w*other.y);h.z=Math.max(h.z,w*other.z)
   }
   pads.push(h)
  }
  // The basic Cuban has a thin rear cable. Ease out the lift from its
  // heavy shoulder links where it crosses the low back of a men's tee.
  if(tee&&!f&&sku==='neck/cuban')for(let i=0;i<N;i++){
   const p=at(i);
   if(p.z<-.067){
    const seat=crest(p.x,p.z,2)+.0055;
    pads[i].y-=Math.max(0,p.y-seat)*smooth((-.067-p.z)/.034)
   }
  }
  for(let i=0;i<N;i++){
   const {point,skin}=station(i);
   for(const [a,b] of ring[i].parts)place(a,b,center[i],point,skin,linkScale)
  }
  for(const [a,b,i] of jewels){
   const {point,skin}=station(i);
   place(a,b,source(i),point,skin)
  }
  if(drop<end){
   rot.setFromAxisAngle(V(1,0,0),tilt);
   design?.slope(tilt);
   place(drop,end,center[0],at(0),sample(0,axis.y,3,true))
  }
  p.needsUpdate=idx.needsUpdate=weights.needsUpdate=pivot.needsUpdate=true;
  if(normal)normal.needsUpdate=true;else g.computeVertexNormals();
  g.computeBoundingSphere()
 }
 update();man.add(mesh);
 return {update(step){update();design?.sway(step)},dispose(){mesh.removeFromParent();g.dispose();mesh.material.dispose()}}
}
export function neckwear(T,man,f,profile,wear,items){
 const row=choose(profile,wear,items);
 if(!row)return;
 let piece,closed=false,timer,handle;
 function attempt(n){
  if(row.city158){
   handle={asset:(n?import('./city-lei158.js?retry='+Date.now()):import('./city-lei158.js')).then(({garlands158})=>{
    if(closed)return;
    const sources=garlands158(row),layers=[];
    try{
     for(const src of sources)layers.push(attach(T,man,f,row,src))
    }catch(e){
     for(const instance of layers)instance.dispose();
     for(const src of sources.slice(layers.length))src.material.dispose();
     throw e
    }finally{for(const src of sources)src.geometry.dispose()}
    piece={dispose(){for(const a of layers)a.dispose()},update(step){for(const a of layers)a.update(step)}}
   }),release(){}}
  }else if(row.owned){
   handle={asset:(n?import('./owned-neck.js?retry='+Date.now()):import('./owned-neck.js')).then(async ({neckPiece})=>{
    if(row.palette158&&!closed){
     const {gearArt158}=await import('../wardrobe.js');
     row.source158=await gearArt158('neck',row.name,false)
    }
    if(!closed)return neckPiece(T,row)
   }),release(){}}
  }else if(row.sku==='N029'){
   let cache;
   handle={asset:(n?import('./lanyard.js?retry='+Date.now()):import('./lanyard.js')).then(({ferryPass})=>{
    if(!closed)return (cache=ferryPass(T)).source
   }),release(){cache?.release()}}
  }else handle=acquireJewelry(row.file);
  return handle.asset.then(async src=>{
   if(row.basic158){
    if(closed)return;
    const {neckBasics158}=await (n?import('./neck-basics158.js?retry='+Date.now()):import('./neck-basics158.js'));
    if(!closed)piece=neckBasics158(T,man,f,row,src,impression,jewelryFinish);
    return
   }
   if(row.city158)return;
   if(!closed){
    try{piece=attach(T,man,f,row,src)}
    finally{if(row.owned){src.geometry.dispose();if(!piece)src.material.dispose()}}
   }else if(src?.design){src.geometry.dispose();src.material.dispose()}
  }).catch(e=>{
   if(closed)return;
   console.warn('[Boardwalk] Retrying neckwear',row.sku,e);
   handle.release();handle=null;
   timer=setTimeout(()=>attempt(n+1),Math.min(20000,750*2**n))
  })
 }
 const ready=attempt(0);
 return {ready:row.basic158||row.city158||row.owned||row.pin?ready:null,update(step){piece?.update(step)},dispose(){closed=true;clearTimeout(timer);piece?.dispose();handle?.release()}}
}
