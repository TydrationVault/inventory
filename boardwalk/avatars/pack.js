import {cargoStyle} from './owned-packs.js';
import {buildState} from './builds.js';
// City N Surf procedural inventory. All anchors are in bind-space metres.
import {finish34} from '../pbr34.js';
import {loom, palette} from '../city-gear17.js';
import {baggage35, packSize35} from '../outfitter35.js';
import {hook36, tag36} from '../gear-coast36.js';

const clamp = (v,lo,hi) => Math.max(lo,Math.min(hi,v));
const bell = (v,c,s) => Math.exp(-(((v-c)/s)**2));
const tau = Math.PI*2;

function oscillator(hz,ratio,min,max,bounce=0) {
 const w=tau*hz;
 return {
  x:0,v:0,
  reset(x=0){this.x=clamp(x,min,max);this.v=0},
  integrate(target,dt){
   const n=Math.max(1,Math.ceil(dt*120)),h=dt/n;
   for(let i=0;i<n;i++){
    this.v+=h*(w*w*(target-this.x)-2*ratio*w*this.v);
    this.x+=h*this.v;
    if(this.x<min||this.x>max){this.x=clamp(this.x,min,max);this.v*=-bounce}
   }
   return this.x
  }
 }
}

// Fit once in bind space. Keep three sparse anchors across each strap
// section, so even a raised shoulder carries its own part of the webbing.
function tailor(T,man,group,bake=false) {
 const points=[],mats=man.skeleton.bones.map(()=>new T.Matrix4());
 const shape=buildState(man),source=shape?.shell||shape?.src||man.geometry;
 const tank=shape?.shell&&man.children.some(o=>o.name==='top/tank'||o.userData.item34?.cut==='tank');
 const attr=source.attributes,index=source.index?.array;
 const P=attr.position,arms=man.skeleton.bones.map(b=>/Arm|Hand/.test(b.name));
 const A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3(),U=new T.Vector3(),N=new T.Vector3(),Q=new T.Vector3();
 const inv=new T.Matrix4(),M=new T.Matrix4();
 // Each fit ray is parallel to either X or Y. Index the jacket in
 // 1 cm slices on both axes rather than scanning every face per anchor.
 const bands=[new Map(),new Map()],cell=v=>Math.floor(v*100);
 const put=(axis,u,v,w,a,b,c)=>{
  const slices=bands[axis],end=cell(Math.max(u,v,w));
  for(let j=cell(Math.min(u,v,w));j<=end;j++){
   if(!slices.has(j))slices.set(j,[]);
   slices.get(j).push(a,b,c)
  }
 };
 for(let i=0;i<(index?.length||P.count);i+=3){
  const a=index?index[i]:i,b=index?index[i+1]:i+1,c=index?index[i+2]:i+2;
  if(P.getY(a)>.92&&P.getY(a)<1.59&&Math.abs(P.getX(a))<.285){
   put(0,P.getX(a),P.getX(b),P.getX(c),a,b,c);
   put(1,P.getY(a),P.getY(b),P.getY(c),a,b,c)
  }
 }
 function onCloth(start,dir,shoulder=false,broad=false,surface=source) {
  const {position:P,skinIndex:joints,skinWeight:weights}=surface.attributes;
  const waist=shape?.shell&&dir.y===0&&start.y<1.14;
  const arm=i=>{
   for(let j=0;j<4;j++)if(arms[joints.getComponent(i,j)]&&weights.getComponent(i,j)>.2)return true;
   return false
  };
  // Keep straps on the outside of a suit's raised lapels as they
  // cross the clavicle, without catching the moving sleeve.
  const facing=surface.userData?.raisedFacing&&dir.z>.56&&dir.x===0;
  // The tank armhole turns back under the fabric. A strap must
  // follow the outer rim, not the inside of the facing.
  const outside=facing||tank&&surface===source&&dir.x===0&&start.y>1.15;
  let best=Infinity,found;
  // Retry at full precision without the spatial bins if a thin
  // fitted jacket seam falls exactly on an index slice boundary.
  const tris=broad?(surface.index?.array||Array.from({length:P.count},(_,i)=>i)):dir.x===0?bands[0].get(cell(start.x)):bands[1].get(cell(start.y));
  // Ray from the inside to the first face (including back-facing
  // triangles). A ray cast from outside would pick up swinging sleeves.
  for(let k=0;k<(tris?.length||0);k+=3){
   const a=tris[k],b=tris[k+1],c=tris[k+2];
   A.fromBufferAttribute(P,a);
   B.fromBufferAttribute(P,b).sub(A);
   C.fromBufferAttribute(P,c).sub(A);
   N.crossVectors(dir,C);
   const det=B.dot(N);if(Math.abs(det)<1e-11)continue;
   U.subVectors(start,A);
   const u=U.dot(N)/det;if(u<0||u>1)continue;
   Q.crossVectors(U,B);
   const v=dir.dot(Q)/det;if(v<0||u+v>1)continue;
   const r=C.dot(Q)/det;
   if(r>=0&&(!found||(outside?r>best:r<best))){
    // A long sleeve can be the first cloth hit below the hem.
    // A waist strap cannot follow the elbow when the rider reaches.
    if((waist||facing)&&(arm(a)||arm(b)||arm(c)))continue;
    best=r;found=[a,b,c,1-u-v,u,v]
   }
  }
  // The woman's shoulder and hair are a single closed mesh. Rays in
  // this arc can cross the hair instead of the hidden blazer. Continue
  // the jacket under it using the weights of the back shoulder seam.
  let hidden;
  // Only the original scan includes hair. A fitted shoulder already
  // supplies the correct height, including the binding of a tank.
  if(shoulder&&dir.y>.08&&!shape?.shell){
   const limit=(1.372-start.y)/dir.y;
   if(best>limit){
    hidden=start.clone().addScaledVector(dir,limit);
    const seam=new T.Vector3(hidden.x,1.334,-.023);
    return onCloth(seam,new T.Vector3(0,0,-1),hidden)
   }
  }
  if(!found&&!broad)return onCloth(start,dir,shoulder,true);
  // The lower webbing and pack frame can pass below a cropped hem.
  // Use the original torso and its weights only for those missing
  // samples. Keep the upper harness anchored to the fitted garment.
  if(!found&&waist&&shape.src&&surface!==shape.src){
   return onCloth(start,dir,shoulder,true,shape.src)
  }
  // A narrow armhole can fall inside the strap edge on either rig.
  // Sample inboard on the same row, retaining the cloth skin weights.
  // Keep the hair adjustment independent of the strap width.
  if(!found&&shape?.shell&&(shoulder||!waist)&&dir.x===0&&Math.abs(start.x)>.060){
   const inset=start.clone();inset.x-=Math.sign(start.x)*.006;
   return onCloth(inset,dir,shoulder)
  }
  if(!found)throw Error('No jacket surface at '+start.toArray());
  const rest=start.clone().addScaledVector(dir,best),pt=rest.clone();
  // Collect contributions to the anchor per joint. Weighted homogeneous
  // positions preserve the exact barycentric combination after deformation.
  const contributions=new Map();
  for(let i=0;i<3;i++){
   const vi=found[i];
   A.fromBufferAttribute(P,vi);
   for(let j=0;j<4;j++){
    const weight=weights.getComponent(vi,j)*found[3+i];if(!weight)continue;
    const joint=joints.getComponent(vi,j);
    if(!contributions.has(joint))contributions.set(joint,{matrix:mats[joint],p:new T.Vector3(),weight:0,samples:[]});
    const c=contributions.get(joint);
    c.p.addScaledVector(A,weight);c.weight+=weight;
    if(shape&&!bake)c.samples.push([vi,weight])
   }
  }
  const links=Array.from(contributions.values());
  if(facing&&!shoulder?.isVector3){
   // Bridge the rolled edge between adjacent samples. Carry the same
   // allowance through sculpting and the distant bind.
   const y=rest.y+(shoulder ? .06 : 0);
   const lift=(bake ? .021 : .009)*clamp((y-1.22)/.1,0,1)*clamp((1.49-y)/.06,0,1);
   if(lift>0)shoulder=rest.clone().addScaledVector(dir,lift)
  }
  if(shoulder?.isVector3){
   for(const l of links)l.p.addScaledVector(A.subVectors(shoulder,rest),l.weight);
   pt.copy(shoulder)
  }
  for(const l of links){
   l.p.divideScalar(l.weight);
   if(shape)l.rest=l.p.clone()
  }
  const offset=shoulder?.isVector3?shoulder.clone().sub(rest):null;
  // A distant strap needs the bind position and interpolated joints
  // only. Do not retain the contact mesh or run the per-frame solver.
  if(bake){
   const influences=links.sort((a,b)=>b.weight-a.weight).slice(0,4);
   const sum=influences.reduce((total,v)=>total+v.weight,0);
   pt.binding=influences.map(v=>[mats.indexOf(v.matrix),v.weight/sum])
  }else points.push({pt,links,surface,offset});
  return pt
 }
 const used=new Set();
 function bind(){
  bands.length=0;
  points.forEach(p=>p.links.forEach(l=>used.add(mats.indexOf(l.matrix))))
 }
 let version=-1;
 function update(){
  if(shape&&version!==shape.version){
   version=shape.version;
   // Re-sample each corner before interpolation. Mapping just the
   // triangle centre can push straps inside a rounded shoulder.
   for(const {links,surface,offset} of points){
    const live=shape.surface(surface);
    for(const l of links){
     if(!live){shape.map(l.p.copy(l.rest));continue}
     l.p.set(0,0,0);
     for(const [i,w] of l.samples)l.p.addScaledVector(A.fromBufferAttribute(live,i),w/l.weight);
     if(offset)l.p.add(offset)
    }
   }
  }
  inv.copy(group.matrixWorld).invert();
  for(const i of used){
   const {bones,boneInverses}=man.skeleton;
   M.multiplyMatrices(inv,bones[i].matrixWorld);
   mats[i].multiplyMatrices(M,boneInverses[i]).multiply(man.bindMatrix)
  }
  for(const {pt,links} of points){
   pt.set(0,0,0);
   for(const l of links)pt.addScaledVector(A.copy(l.p).applyMatrix4(l.matrix),l.weight)
  }
 }
 return {onCloth,bind,update}
}

// A tile of coarse, heathered ripstop for the fabric channel, generated
// locally and mip-filtered. The glint of the metal remains independent.
function ripstop(T){
 const count=128,bytes=new Uint8Array(4*count*count);
 let seed=23672;
 const noise=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296-.5);
 const warp=Array.from({length:count},noise),weft=Array.from({length:count},noise);
 for(let y=0;y<count;y++)for(let x=0;x<count;x++){
  const t=tau/count,dy=.9*Math.cos((x*3+y)*t),dx=.8*Math.cos((y*2-x)*t);
  const slub=24*Math.sin((x+y*2)*t+dx)*Math.sin((x*4-y*3)*t+dy)+9*Math.sin((x*8+y*5)*t);
  const rib=(x%16===0||y%16===0)?-30:(x%16===1||y%16===1)?16:0;
  const v=clamp(Math.round(177+.85*slub+rib+88*noise()+31*warp[x]+31*weft[y]),48,255);
  const i=(x+y*count)*4;
  bytes[i]=bytes[i+1]=bytes[i+2]=v;bytes[i+3]=255
 }
 const tex=new T.DataTexture(bytes,count,count);
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.generateMipmaps=true;
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;
 tex.needsUpdate=true;return tex
}

// Bind the existing drawcord to stitched eyelets and the pocket to a
// folded welt. Dimensions are in the original alpine pack's coordinates.
function tailoring(b,{w,h,d}){
 const xyz=(x,y,z)=>[x*w,y*h,-z*d],line=(path,r,c,n=5)=>b.cord(path.map(q=>xyz(...q)),r,c,n);
 const edge=0x228384b,lip=0x25f788e,web=0x21a2022;
 const frame=(x,y,z,W,H,c,thread)=>{
  // Inset rounded rectangular welt at the compressed faces of the pouch.
  const pts=[],rx=.025,ry=.017;
  for(const [a,b] of [[1,1],[-1,1],[-1,-1],[1,-1]])for(let i=0;i<4;i++){
   const theta=tau*(Math.floor(pts.length/4)+i/3)/4;
   pts.push([x+a*(W-rx)+Math.cos(theta)*rx,y+b*(H-ry)+Math.sin(theta)*ry,z]);
  }
  pts.push(pts[0]);line(pts,.00235,c);
  if(thread)line(pts.map(([u,v,j])=>[x+(u-x)*.976,y+(v-y)*.958,j]),.00073,lip)
 };
 frame(0,-.048,.603,.298,.253,edge,true);
 // Trace the actual superellipse cross sections, including the puckers
 // in the body. This keeps the trim sewn to the top flap and lower seam.
 const arc=(x,p)=>Math.sign(x)*Math.abs(x)**p;
 const flap=(y,k)=>Array.from({length:9},(_,i)=>{
  const a=tau*(i-4)/16;
  return [.5175*k*arc(Math.sin(a),.54),y,.194+.437*k*arc(Math.cos(a),.54)]
 });
 line(flap(.266,.922),.0029,edge,7);
 line(flap(.275,.944),.00089,lip);
 const hem=Array.from({length:33},(_,i)=>{
  const a=tau*i/32,u=Math.sin(a),v=Math.cos(a),t=-.453;
  return [.49*w*arc(u,.432)+u*.002*Math.sin(t*21+3*a),
   h*t+.0012*Math.cos(7*a),.5*d*arc(v,.432)+.003*v*Math.sin(a*9+4*t)]
 });
 b.cord(hem,.0028,edge,6);
 for(const s of [-1,1]){
  for(let i=0;i<=6;i++){
   const x=.22*s,y=-.315+.0815*i;
   line([[x+s*.027,y,.59],[x,y,.623],[x,y,.682]],.005,web,7);
   const rim=Array.from({length:11},(_,j)=>[x+.015*Math.sin(j*tau*.1),y+.0102*Math.cos(j*tau*.1),.685]);
   line(rim,.00135,0x177848e)
  }
  const pocket=y=>Array.from({length:11},(_,i)=>{
   const a=tau*(i-1)/16;
   return [s*(.485+.097*arc(Math.sin(a),.39)),y,.064+.390*arc(Math.cos(a),.39)]
  });
  line(pocket(-.14),.00245,edge);
  line(pocket(-.129),.0009,lip)
 }
}

export function equipment(T,b,name,tile,item){
 const mesh=b.show().children[0];mesh.name=name;
 // Preserve the inventory's vertex palette and sewn fabric shader. Only
 // the hardware channel receives a metallic response (buckles, compass).
 const cloth=mesh.material,mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.88});
 if(tile){
  const p=mesh.geometry.attributes.position,uv=[];
  for(let i=0;i<p.count;i++)uv.push(6.8*(p.getX(i)+p.getZ(i)*.83),6.8*(p.getY(i)+p.getZ(i)*.36));
  mesh.geometry.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2));
  mat.map=tile
 }
 mat.onBeforeCompile=shader=>{
  cloth.onBeforeCompile(shader);
  shader.vertexShader='attribute float dye34; varying float metalA;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nmetalA = float(abs(dye34-1.)<.1);');
  shader.fragmentShader='varying float metalA;\n'+shader.fragmentShader
   .replace('#include <map_fragment>','#include <map_fragment>\n#ifdef USE_MAP\ndiffuseColor.rgb*=1.445;\n#endif')
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.31,metalA);')
   .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor=.54*metalA;');
 };
 mat.customProgramCacheKey=()=> 'tailored-webbing';
 mesh.material=mat;cloth.dispose();
 if(item){
  mesh.userData.sku=item.sku;
  finish34(mat,item,'fabric',mesh)
 }
 mesh.castShadow=true;mesh.receiveShadow=true;
 return mesh
}

function addSocket(T,parent,name,x,y,z) {
 const node=new T.Group();node.name=name;node.position.set(x,y,z);parent.add(node);return node
}

function stations(T,side,sew,female,sling){
 const rows=[];
 function sample(origin,normal,width) {
  if(female){
   origin[0]*=.79;
   origin[1]=1.285+(origin[1]-1.345)*1.075;
   origin[2]+=.024;
   width*=.84
  }
  const dir=new T.Vector3(...normal).normalize();
  rows.push({dir,center:sew.onCloth(new T.Vector3(...origin),dir,female),width});
 }
 // The upper pad follows the full curvature of the clavicle. The lower
 // webbing turns below the armhole before returning to the lumbar panel.
 for(let i=0;i<=18;i++){
  const a=Math.PI*i/18;
  const shift=sling?clamp((i-11)/7,0,1):0;
  sample([side*(.105+.017*Math.sin(a)-.047*shift*shift),1.345,-.052],[0,Math.sin(a),-Math.cos(a)],.045);
 }
 for(const [x,y,w] of [[.105,1.317,.045],[.105,1.288,.044],[.107,1.26,.044],[.110,1.235,.043],
    [.113,1.213,.042],[.117,1.196,.040],[.122,1.180,.035],[.128,1.165,.030],[.137,1.15,.026]]){
  const across=.058-.195*(1.345-y)/.195;
  sample([side*(sling?across:x),y,-.052],[0,0,1],w);
 }
 // Leave the last front anchor tangentially. A fixed starting angle
 // put the first side sample back in front of the buckle on slim fits.
 // Use the fitted centre relative to the same axis as the waist rays.
 const endPad=rows[rows.length-1].center;
 const seam=clamp(Math.atan2(Math.abs(endPad.x),endPad.z+(female?.014:.038))+.052,.74,1.415);
 for(let i=0;i<=15;i++){
  const t=i/15,a=seam+(2.444-seam)*t;
  sample([0,1.137-.044*(1-(1-t)**4),-.038],[(sling?-side:side)*Math.sin(a),0,Math.cos(a)],.025)
 }
 return rows
}

// Fit distant straps once on the same garment as the close model. The
// strap and its slider use the existing skeleton instead of a rigid
// diagonal through the chest. Both straps remain a single draw.
export function traceWeb(T,man,group,female,bag,builder,cargo,fit,spine){
 const tailorOnce=tailor(T,man,group,true);
 const sling=bag?.cut==='sling',[w,h,d]=bag?.cargoSize||packSize35(bag?.cut||'canvas');
 const dye=bag?palette(bag.sku,bag.color):{main:0x2423642,dark:0x2222b35,light:0x25b6b79};
 const bindings=[];
 for(const side of sling?[bag.slingSide||1]:[-1,1]){
  const samples=stations(T,side,tailorOnce,female,sling);
  const point=(x,y)=>({center:new T.Vector3(x*fit,cargo.position.y+y*fit,cargo.position.z+d*.245*fit),dir:new T.Vector3(0,0,-1),width:.032});
  samples.unshift(point(side*w*.365,h*.168));
  samples.push(point((sling?-side:side)*w*.305,-h*.38));
  const rows=samples.map(({center,dir,width},i)=>{
   const prev=samples[Math.max(0,i-1)].center,next=samples[Math.min(samples.length-1,i+1)].center;
   const p=center.clone(),t=next.clone().sub(prev).normalize();
   const across=new T.Vector3().crossVectors(dir,t).normalize();
   const out=new T.Vector3().crossVectors(t,across).normalize();
   if(i&&i<samples.length-1){
    // Bridge small folds but never cut the inside of a convex arc.
    const bridge=prev.clone().lerp(next,.5).sub(center);
    p.addScaledVector(out,.010+clamp(bridge.dot(out)*.6,0,.008))
   }
   return {p,t,out,across,width:width*.5,bind:center.binding||[[spine,1]]}
  });
  builder.web(rows,dye.dark,dye.main,dye.light,0x225303d,22,bindings)
 }
 const web=builder.show(),mesh=web.children[0],g=mesh.geometry;
 const ids=new Uint16Array(bindings.length*4),weights=new Float32Array(ids.length);
 for(let i=0;i<bindings.length;i++)for(let j=0;j<bindings[i].length;j++){
  const [bone,weight]=bindings[i][j];ids[4*i+j]=bone;weights[4*i+j]=weight
 }
 g.setAttribute('skinIndex',new T.BufferAttribute(ids,4));
 g.setAttribute('skinWeight',new T.BufferAttribute(weights,4));
 const strap=new T.SkinnedMesh(g,mesh.material);
 strap.bind(man.skeleton,man.bindMatrix);strap.name='Fitted straps';
 web.remove(mesh);web.add(strap);return web
}

function harness(T,side,sew,group,cargo,sockets,tile,female,shape,sling,dye){
 const V=(x,y,z)=>new T.Vector3(x,y,z);
 const rows=stations(T,side,sew,female,sling);
 const {w,h,d}=shape;
 const upper=addSocket(T,cargo,'shoulder.'+side,side*w*.365,h*.168,d*.245);
 const lower=addSocket(T,cargo,'waist.'+side,(sling?-side:side)*w*.305,-h*.38,d*.245);
 sockets[upper.name]=upper;sockets[lower.name]=lower;
 for(let i=0;i<rows.length;i++){
  const r=rows[i],t=V().subVectors(rows[Math.min(rows.length-1,i+1)].center,rows[Math.max(0,i-1)].center);
  const edge=V().crossVectors(r.dir,t).normalize();
  const at=q=>sew.onCloth(r.center.clone().addScaledVector(edge,q*r.width*.5).addScaledVector(r.dir,-.065),r.dir,female);
  r.left=at(-1);r.right=at(1)
 }
 const colors=[0x202d3b,0x30475f,0x55738b,0x8599a6,0x3f5c75].map(n=>new T.Color(n));
 if(dye!=null){
  const cloth=new T.Color(dye),night=new T.Color(0x1a2028);
  colors[1].copy(cloth).lerp(night,.48);
  colors[2].copy(cloth).multiplyScalar(1.18);
  colors[4].copy(cloth).lerp(night,.19)
 }
 // Curved piping, stitched edge, woven face, and padded underside.
 const profile=[[-1,.005,0],[-.95,.008,1],[-.85,.010,1],[-.81,.0105,3],[-.77,.010,2],[-.62,.011,4],
  [0,.012,4],[.62,.011,4],[.77,.010,2],[.81,.0105,3],[.85,.010,1],[.95,.008,1],[1,.005,0],
  [.94,.002,0],[.5,.001,0],[0,.001,0],[-.5,.001,0],[-.94,.002,0]];
 const H=profile.length,L=rows.length+2,positions=new Float32Array(L*H*3),index=[],RGB=[],uv=[];
 let distance=0;
 for(let i=0;i<L;i++){
  const k=clamp(i-1,0,rows.length-1);
  distance+=i<2||i===L-1?.024:rows[k].center.distanceTo(rows[k-1].center);
  for(let j=0;j<H;j++){
   uv.push(profile[j][0]*rows[k].width*3.8,distance*7.8);
   const a=i*H+j,b=i*H+(j+1)%H;
   RGB.push(...colors[profile[j][2]].toArray());
   if(i)index.push(a-H,a,b-H,b-H,a,b)
  }
 }
 const g=new T.BufferGeometry(),pos=new T.BufferAttribute(positions,3);
 g.setAttribute('position',pos);g.setAttribute('color',new T.BufferAttribute(new Float32Array(RGB),3));g.setIndex(index);
 g.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2));
 const belt=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,map:tile,roughness:.86,side:T.DoubleSide}));
 belt.material.color.setScalar(1.44);
 belt.frustumCulled=false;belt.castShadow=true;belt.receiveShadow=true;belt.name='Harness.'+side;group.add(belt);
 const buckle=loom();
 for(const s of [-1,1]){
  buckle.cushion(.023*s,0,0,.005,.034,.011,0x2222c33);
  buckle.cushion(0,.014*s,0,.044,.005,.010,0x2222c33);
 }
 buckle.cushion(0,0,.003,.045,.006,.006,0x196a3a8);
 buckle.cushion(0,-.034,-.002,.034,.009,.007,0x228323d);
 const slide=equipment(T,buckle,'Webbing adjuster');group.add(slide);
 slide.scale.setScalar(female?.84:1);
 const X=V(),N=V(),D=V(),offset=V(),P=V(),pt=V(),B=new T.Matrix4();
 const tmp=V();
 const center=Array.from({length:L},()=>V()),a0=center[0],a1=center[L-1];
 const prior=V(),along=V(),corner=V();
 const shaped=center.map(()=>V()),grain=rows.slice(0,22).map(()=>V());
 function update(){
  a0.copy(upper.position).applyMatrix4(cargo.matrix);a1.copy(lower.position).applyMatrix4(cargo.matrix);
  for(let i=1;i<L-1;i++)center[i].copy(rows[i-1].center);
  // Tension the straight sections between the shoulders and pack load.
  // Leave a soft turn at both ends instead of folding into the jacket.
  for(let i=1;i<=4;i++){
   center[i].lerp(tmp.lerpVectors(a0,center[5],i/5),1-(i/5)**2);
   center[L-i-1].lerp(tmp.lerpVectors(a1,center[L-6],i/5),1-(i/5)**2)
  }
  // Bridge small hollows in the shoulder seam. Work from an immutable
  // row of samples so each side has the same amount of tension.
  for(let i=1;i<L-1;i++){
   const a=center[i-1],c=center[i+1],b=center[i];
   const ratio=a.distanceTo(b)/Math.max(1e-5,a.distanceTo(b)+b.distanceTo(c));
   shaped[i].lerpVectors(a,c,ratio).sub(b).multiplyScalar(.69).clampLength(0,.009).add(b)
  }
  shaped[0].copy(a0);shaped[L-1].copy(a1);
  // Establish which face points out from the unclipped chest panel.
  // Project the grain up to the saddle, where the edge rays can cross.
  prior.subVectors(rows[21].right,rows[21].left).normalize();
  for(let i=21;i>=0;i--){
   D.subVectors(shaped[i+1],shaped[Math.max(0,i-1)]).normalize();
   prior.addScaledVector(D,-prior.dot(D)).normalize();
   const edge=rows[Math.max(0,i-1)];
   along.subVectors(edge.right,edge.left);
   along.addScaledVector(D,-along.dot(D)).normalize();
   if(prior.dot(along)<0)along.negate();
   prior.lerp(along,.38).normalize();grain[i].copy(prior)
  }
  for(let i=0;i<L;i++){
   const k=clamp(i-1,0,rows.length-1),r=rows[k],end=(i===0||i===L-1);
   const next=shaped[Math.min(L-1,i+1)],prev=shaped[Math.max(0,i-1)];
   P.copy(shaped[i]);
   D.subVectors(next,prev).normalize();
   X.subVectors(r.right,r.left);
   X.addScaledVector(D,-X.dot(D)).normalize();
   // Transport the ribbon across the armhole instead of turning the
   // edging inside out if one side of a narrow strap catches a seam.
   if(i<grain.length)X.copy(grain[i]);else{
    along.copy(prior).addScaledVector(D,-prior.dot(D)).normalize();
    if(X.dot(along)<0)X.negate();
    X.lerp(along,i<=20?.68:.4).normalize()
   }
   N.crossVectors(D,X).normalize();
   X.crossVectors(N,D).normalize();
   prior.copy(X);
   corner.addVectors(r.left,r.right).multiplyScalar(.5).sub(r.center);
   // A ray missing the fabric beside a cut-out may land on the
   // opposite panel. Bound the curve by the width of the strap.
   offset.copy(N).multiplyScalar(clamp(corner.dot(N),-r.width*.125,r.width*.125));
   if(end)offset.set(0,0,0);
   const thickness=i<25?1:.64;
   const half=end?.016:r.width*.5;
   for(let j=0;j<H;j++){
    const [u,z]=profile[j];
    pt.copy(P).addScaledVector(X,u*half).addScaledVector(N,(z+.002)*thickness).addScaledVector(offset,u*u);
    pt.toArray(positions,3*(i*H+j))
   }
   if(k===24){
    slide.position.copy(P).addScaledVector(N,.015);
    slide.quaternion.setFromRotationMatrix(B.makeBasis(X,D.negate(),N));
   }
  }
  pos.needsUpdate=true;g.computeVertexNormals()
 }
 return {update,belt,slide}
}

export function release(root){
 root.removeFromParent();
 root.traverse(o=>{
  if(!o.geometry?.userData.shared34)o.geometry?.dispose();
  if(!o.material?.userData.shared34)o.material?.dispose()
 })
}

export function makePack({THREE:T,group,man,body:sex},bag,key,clips){
 bag=cargoStyle(bag);
 const female=sex==='female',fit=female?.715:.786,sling=bag?.cut==='sling';
 const V=(...v)=>new T.Vector3(...v),sew=tailor(T,man,group);
 const root=new T.Group();root.name='Pack assembly';
 const cargo=addSocket(T,root,'Load',0,0,0);
 cargo.scale.setScalar(fit);
 const [w,h,d]=bag?.cargoSize||packSize35(bag?.cut||'canvas'),shape={w,h,d,y:0,z:0,f:-1};
 const hooded=man.children.some(o=>o.userData.hoodDown);
 const tile=ripstop(T),dye=bag&&palette(bag.sku,bag.color);
 let hinge,pulse,integral=false;
 if(bag){
 const packB=loom();
 const detail=bag.craft?.(packB,bag,dye,shape,false);
 if(!bag.craft)baggage35(packB,bag,dye,shape);
 if(bag.cut==='alpine')tailoring(packB,shape);
 const hook=detail?.clip||hook36(packB,bag,shape);
 // Padded load rails sit between webbing and jacket.
 // Compress the pads into the upper back while keeping the load
 // itself outside the folds. The webbing still rides the animated cloth.
 integral=!!detail?.padded;
 if(!integral)for(const s of [-1,1])packB.cushion(s*w*.193,0,d*.5+(hooded?.005:0),w*.228,h*.662,hooded?.066:.043,0x21d2831,.55,12);
 const body=equipment(T,packB,bag.name,tile,bag);cargo.add(body);
 pulse=detail?.bind?.(T,body);
 hinge=addSocket(T,cargo,'Keychain',hook.X,hook.Y,hook.Z);
 if(key){
 const charmB=loom();tag36(charmB,key,palette(key.sku,key.color),{...hook,X:0,Y:0,Z:0});
 const charm=equipment(T,charmB,key.name,null,key);hinge.add(charm);
 }
 }
 const sockets={cargo,hinge};
 const straps=(sling?[bag.slingSide||1]:[-1,1]).map(s=>harness(T,s,sew,root,cargo,sockets,tile,female,shape,sling,dye?.main));
 // Keep the two pet clips independent of the chosen bag. They stay on
 // their own side of the waist even when only a single sling is worn.
 const mounts=[-1,1].map(s=>({
  clip:clips[s>0?'Left':'Right'],
  point:sew.onCloth(V(0,female?1.021:1.094,female?-.014:-.038),V(s,0,-.285).normalize()),
  yaw:new T.Quaternion().setFromAxisAngle(V(0,1,0),s*1.85)
 }));
 // Fit against the contact area of the padding, rather than the
 // flaring hem below a small load. A towel or foam board has its own
 // padding and sits directly against the garment.
 const rear=[],cy=female?1.106:1.22,cz=female?-.016:-.04;
 const dy=clamp(h*fit*.313,.054,.126),dx=clamp(w*fit*.159,.023,.065);
 for(const y of [cy-dy,cy,cy+dy]){
  for(const x of [-dx,0,dx])rear.push(sew.onCloth(V(x,y,cz),V(0,0,-1)))
 }
 // The forward face of each pad includes its centre offset and half
 // its depth. The central channel between pads has no extra thickness.
 const pad=integral?0:fit*(hooded?.038:.0215);
 sew.bind();
 const lift=oscillator(5,.61,-.017,.036),rock=oscillator(4,.66,-.05,.05);
 const swing=oscillator(1.91,.185,-.50,.50,.28),pend=oscillator(1.83,.25,.025,.51,.37);
 const X=V(),N=V(),U=V(),P=V(),tmp=V(),orientation=new T.Matrix4(),q=new T.Quaternion(),roll=new T.Quaternion();
 const last=V(),velocity=V(),accel=V(),sample=V(),gravity=V(),hingeAt=V(),prior=V(),move=V();
 const sideAxis=V(0,0,1);
 let fresh=true,priorAction,priorPhase,braced=0;
 function update({dt=0,action='idle',progress=0,pack=true,speed=0,time=0}={}){
  root.visible=!!pack;
  if(!pack){fresh=true;return}
  pulse?.(time,speed,action);
  if(!Number.isFinite(dt)||dt<0||dt>.16){dt=0;fresh=true}
  // Direct seeking is supported by the preview. A paused frame should
  // hold its settled state, while moving the playhead should pose it.
  if(!dt&&(priorAction!==action||priorPhase!==progress))fresh=true;
  priorAction=action;priorPhase=progress;

  sew.update();
  U.subVectors(rear[7],rear[1]).normalize();
  X.subVectors(rear[8],rear[6]).add(tmp.subVectors(rear[5],rear[3])).normalize();
  N.crossVectors(X,U).normalize();X.crossVectors(U,N).normalize();
  P.copy(rear[4]);
  // Respect shoulder width changes while keeping rigid pack dimensions.
  // The sampled jacket already includes pose and shoulder deformation.
  let clearance=0;
  for(let i=0;i<rear.length;i++)clearance=Math.max(clearance,tmp.subVectors(P,rear[i]).dot(N)+(i%3===1?0:pad));
  const run=action==='run',walk=action==='walk',jump=action.startsWith('jump');
  // Tension the load during locomotion. Keep the same tension through takeoff and landing.
  const target=bag&&(run||walk||jump)?1:0;
  braced=fresh?target:braced+(target-braced)*(1-Math.exp((target?-46:-26)*dt));
  P.addScaledVector(N,-(d*.5*fit+.002-.002*braced+clearance+(cargo.userData.underlay?(female?.021:.013):0)));
  q.setFromRotationMatrix(orientation.makeBasis(X,U,N));
  if(fresh){
   lift.reset();rock.reset();swing.reset();pend.reset(.075);
   last.copy(P);velocity.set(0,0,0);accel.set(0,0,0)
  }
  if(dt>.00001){
   sample.subVectors(P,last).divideScalar(dt);
   accel.lerp(tmp.subVectors(sample,velocity).divideScalar(dt),1-Math.exp(-24*dt));
   velocity.copy(sample);last.copy(P)
  }
  const stride=Math.sin(tau*progress),step=Math.cos(2*tau*progress);
  const j=jump?-.002*bell(progress,.065,.04)+.008*bell(progress,.465,.19)-.005*bell(progress,.87,.048):0;
  const pace=speed>0?clamp(speed/(run?5.3125:2.65),.4,1.14):1;
  const bounce=(run?.0055:walk?.0021:0)*pace;
  const rise=j+(bounce*step-clamp(accel.y,-14,14)*.00046)*(1-.63*braced);
  const lean=(run?.019:walk?.008:0)*pace*stride+clamp(accel.x,-10,10)*.001;
  if(fresh&&!dt){lift.reset(rise);rock.reset(lean)}
  const u=lift.integrate(rise,dt),r=rock.integrate(lean,dt);
  cargo.position.copy(P).addScaledVector(U,u).addScaledVector(N,-Math.max(0,u)*.21);
  // Cancel most of the jacket's lateral roll around the pack's own normal.
  // This keeps its pitch, heading and padded back surface on the same plane.
  const tilt=Math.atan2(X.y-U.x,X.x+U.y);
  const held=clamp(.16*tilt,-.027,.027);
  const angle=r*(1-.86*braced)+(held-tilt)*braced;
  cargo.quaternion.copy(q).multiply(roll.setFromAxisAngle(sideAxis,angle));
  cargo.updateMatrix();
  straps.forEach(st=>st.update());
  for(const {clip,point,yaw} of mounts){
   clip.position.copy(point);
   clip.quaternion.copy(q).multiply(yaw);
   clip.translateZ(.013);clip.updateMatrixWorld(true)
  }
  if(!hinge||!key){fresh=false;root.updateMatrixWorld(true);return}
  // Independent damped pendulum. Use the acceleration of the physical
  // socket and gravity in the pack frame. Stop it at the outer panel.
  hingeAt.copy(hinge.position).applyMatrix4(cargo.matrix);
  if(fresh){prior.copy(hingeAt);move.set(0,0,0)}
  gravity.set(0,-9.81,0);
  if(dt>.00001){
   sample.subVectors(hingeAt,prior).divideScalar(dt);
   tmp.subVectors(sample,move).divideScalar(dt).clampLength(0,6.5);
   gravity.addScaledVector(tmp,-.55);prior.copy(hingeAt);move.copy(sample)
  }
  gravity.applyQuaternion(roll.copy(cargo.quaternion).invert());
  const sideways=clamp(gravity.x*.10,-.39,.39)+(run?.042:walk?.017:0)*stride;
  const outward=.061-clamp(gravity.z*.087,-.27,.14)+Math.max(0,j)*6+(run?.035*(1+step):0);
  if(fresh&&!dt){swing.reset(sideways);pend.reset(outward)}
  const twist=swing.integrate(sideways,dt);
  hinge.rotation.set(pend.integrate(outward,dt),.12*twist,twist,'ZXY');
  fresh=false;
  root.updateMatrixWorld(true)
 }
 function dispose(){
  release(root);tile.dispose();
 }
 group.add(root);root.visible=false;
 return {update,dispose,root,sockets,bag:bag?.sku,charm:key?.sku}
}
