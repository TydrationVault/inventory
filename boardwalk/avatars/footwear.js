import * as T from '../three.js?v=18a1fb25';
import {plan17,fit17} from '../city-gear17.js';
import {entry} from '../store-layout6817.js';
import {coastOutfit,castOutfit} from '../coast-avatars.js';
import {finish34} from '../pbr34.js';
import {LAYER} from '../wardrobe.js?v=c4d75a3f08';
import {vs,fs} from './footwear-shaders.js';
const V=(...a)=>new T.Vector3(...a),M=()=>new T.Matrix4();
// Private resources belong to each actor. Geometry and the neutral RGB dye
// swatch are shared while in use, including across different player colors.
const pairs=new Map(),bodies=new WeakMap();
function build(sku){
 const color=entry[sku].color;
 if(!['coveglow','pineslip'].includes(sku))throw Error('Not a verified SKU');
 // fit17 replaces the entire shoe surface for closed shoes. Its only inherited datum is the name of each foot.
 const x={slot:'shoes',t:[[],[]],e:{},A:{skin:true,joints:[0,1],names:['LeftFoot','RightFoot']}};
 fit17({parts:[x],skin:[.91,.7,.52]},plan17({city17:[{sku,color}]}));
 const {A,item34}=x;
 if(!A.low41||!item34)throw Error('Missing store item');
 const g=new T.BufferGeometry();
 for(const [name,data,n] of [['position',A.pos,3],['normal',A.nrm,3],['uv',A.uv,2],['dye34',A.dye34,1],['ids',A.jidx,4],['weights',A.wts,4]])g.setAttribute(name,new T.BufferAttribute(data,n));
 g.setIndex(new T.BufferAttribute(A.idx,1));
 const tex=new T.Texture(A.img);tex.flipY=false;tex.anisotropy=4;tex.needsUpdate=true;
 const points=[[],[]];
 const {ids,weights,position}=g.attributes;
 for(let i=0;i<position.count;i++){
  const side=+(position.getX(i)<0),toe=T.MathUtils.smoothstep(position.getZ(i),.049,.155);
  ids.setY(i,2+side);weights.setX(i,1-toe);weights.setY(i,toe);
  if(position.getY(i)<.038)points[side].push({v:V().fromBufferAttribute(position,i),toe:weights.getY(i)})
 }
 return {g,tex,item34,points,users:0}
}
function instance(shared,row){
 const {sku}=row,{g,tex}=shared;
 const look=plan17({city17:[{sku,color:row.color||shared.item34.color}]});
 const item34={...shared.item34,color:look.shoeColor},dye=look.cityPieces17.shoes.dye.main;
 const mat=coastOutfit('shoes',tex,{FLEX:1,WEAVE:1},T.DoubleSide,{
  lining516:{value:V(1,1,1)},time516:{value:new Float32Array(4)},event516:{value:new Float32Array(4)},glow516:{value:new Float32Array(4)},
  bones:{value:new Float32Array(336)},base:{value:V((dye>>16&255)/255,(dye>>8&255)/255,(dye&255)/255)},accent:{value:V(.91,.7,.52)},bias:{value:LAYER.shoes}
 },vs,fs);
 const mesh=new T.Mesh(g,mat);mesh.name=sku;mesh.frustumCulled=false;
 mesh.userData.item34=item34;castOutfit(mesh,vs);finish34(mat,item34,'fabric',mesh);
 return mesh
}
// The two original GLBs include their shoes within the body triangles.
// Keep everything above the lower trouser cuff (male) or ankle (female).
// Split boundary faces exactly at a horizontal section, tapering the last
// ring into the closed shoe's throat. The source geometry is never modified.
function cuff(source,feet,female){
 const cut=female?.139:.144,start=female?.171:.200;
 const attrs=source.attributes,src=source.index.array;
 const additions=Object.fromEntries(Object.keys(attrs).map(k=>[k,[]]));
 const edges=new Map(),tris=[],ring=new Set(),count=attrs.position.count;
 const cuts=count<10000?[cut,cut+.37*(start-cut),cut+.72*(start-cut),Infinity]:[cut,Infinity];
 const y=i=>attrs.position.getY(i);
 function split(i,j,plane){
  if(i>j)[i,j]=[j,i];
  const key=(plane*count+i)*count+j;
  if(edges.has(key))return edges.get(key);
  const u=(cuts[plane]-y(i))/(y(j)-y(i)),idx=count+edges.size;
  edges.set(key,idx);
  for(const [k,{array:a,itemSize:n}] of Object.entries(attrs))for(let p=0;p<n;p++){
   const v=a[i*n+p],w=a[j*n+p];
   additions[k].push(k==='skinIndex'||k==='tangent'&&p===3?v:v+(w-v)*u)
  }
  if(!plane)ring.add(idx);
  else{
   const all=new Map();
   for(const end of [i,j])for(let k=0;k<4;k++){
    const id=attrs.skinIndex.array[4*end+k],amount=attrs.skinWeight.array[4*end+k]*(end===i?1-u:u);
    all.set(id,(all.get(id)||0)+amount)
   }
   const top=Array.from(all).sort((a,b)=>b[1]-a[1]).slice(0,4),sum=top.reduce((total,r)=>total+r[1],0);
   for(let k=0;k<4;k++){
    additions.skinIndex[4*(idx-count)+k]=top[k]?.[0]||0;
    additions.skinWeight[4*(idx-count)+k]=(top[k]?.[1]||0)/sum
   }
  }
  return idx
 }
 for(let j=0;j<src.length;j+=3){
  const a=src[j],b=src[j+1],c=src[j+2];
  const low=Math.min(y(a),y(b),y(c)),high=Math.max(y(a),y(b),y(c));
  if(low>=cuts[cuts.length-2]){tris.push(a,b,c);continue}
  if(high<cut)continue;
  for(let k=0;k+1<cuts.length;k++){
   const lo=cuts[k],hi=cuts[k+1];if(low>=hi||high<lo)continue;
   const poly=[];
   for(const [i,j] of [[a,b],[b,c],[c,a]]){
    const u=y(i),v=y(j);
    if(u>=lo&&u<hi)poly.push(i);
    if(u<lo&&v>=lo)poly.push(split(i,j,k));
    if((u<hi)!==(v<hi))poly.push(split(i,j,k+1));
    if(u>=lo&&v<lo)poly.push(split(i,j,k))
   }
   for(let i=1;i+1<poly.length;i++)tris.push(poly[0],poly[i],poly[i+1])
  }
 }
 const g=new T.BufferGeometry();g.setIndex(tris);
 for(const [k,{array:a,itemSize:n,normalized}] of Object.entries(attrs)){
  const dst=new a.constructor(a.length+additions[k].length);dst.set(a);dst.set(additions[k],a.length);
  g.setAttribute(k,new T.BufferAttribute(dst,n,normalized))
 }
 const {position:p,skinIndex:ids,skinWeight:wt}=g.attributes;
 for(let j=0;j<p.count;j++){
  const h=p.getY(j);if(h>=start||j<count&&h<cut)continue;
  const f=feet[+(p.getX(j)<0)],v=V().fromBufferAttribute(p,j);
  const taper=Math.min(1,(start-h)/(start-cut));
  const local=v.clone().applyMatrix4(f.inverse);
  const dx=local.x,dz=local.z+(female?.017:.003),angle=Math.atan2(dx/.038,dz/.05);
  const inset=V(.023*Math.sin(angle),.049,.004+.029*Math.cos(angle)).applyMatrix4(f.fit);
  // Give the denim a little extra room at the heel during the deepest run bend.
  const fittedHeight=v.y+(inset.y-v.y)*taper;
  v.lerp(inset,female?taper:taper+.204*Math.sin(Math.PI*taper));p.setXYZ(j,v.x,fittedHeight,v.z);
  const foot=f.index,blend=T.MathUtils.smoothstep(taper,.08,.52);
  const weights=new Map([[foot,blend]]);
  if(!ring.has(j))for(let k=0;k<4;k++){
   const bone=ids.array[j*4+k];weights.set(bone,(weights.get(bone)||0)+(1-blend)*wt.array[j*4+k])
  }
  const sorted=[...weights.entries()].sort((a,b)=>b[1]-a[1]).slice(0,4);
  const total=sorted.reduce((a,b)=>a+b[1],0);
  for(let k=0;k<4;k++){ids.array[j*4+k]=sorted[k]?.[0]||0;wt.array[j*4+k]=(sorted[k]?.[1]||0)/total}
 }
 return g
}
function sockets(actor,female,shared){
 const {man,bones}=actor,sk=man.skeleton;
 return ['Left','Right'].map((side,i)=>{
  const sign=i?-1:1,idx=sk.bones.indexOf(bones[side+'Foot']),invBind=sk.boneInverses[idx];
  const origin=V().setFromMatrixPosition(invBind.clone().invert());
  const toe=V().setFromMatrixPosition(sk.boneInverses[sk.bones.indexOf(bones[side+'ToeBase'])].clone().invert());
  const forward=toe.sub(origin).setY(0).normalize();
  // Foot-to-toe axis, heel and toe extents measured from the original bind surfaces.
  const scale=female?1.072:1.20,angle=Math.atan2(forward.x,forward.z)-sign*Math.atan(.04);
  origin.setY(0).addScaledVector(forward,female?.0234:.0040).addScaledVector(V(forward.z,0,-forward.x),sign*(female?.0038:.0066));
  const fit=M().makeTranslation(origin.x,0,origin.z).multiply(M().makeRotationY(angle)).multiply(M().makeScale(scale,scale,scale));
  const inverse=fit.clone().invert(),socket=fit.clone().multiply(M().makeTranslation(-sign*.12,0,0));
  const points=shared.points[i],toeBone=bones[side+'ToeBase'],toeIBM=sk.boneInverses[sk.bones.indexOf(toeBone)];
  const original=[],body=man.geometry.attributes.position;
  for(let v=0;v<body.count;v++)if(body.getY(v)<.047&&body.getX(v)*sign>0)original.push(v);
  return {fit,inverse,socket,sign,index:idx,invBind,scale,angle,origin,points,original,foot:bones[side+'Foot'],matrix:M(),toeBone,toeIBM,toeMatrix:M()}
 })
}
// Prebind the original sole vertices to their actual influencing joints.
// At draw time each row supplies only the vertical projection for this frame.
function support(actor,g,f){
 const a=g.attributes,sk=actor.man.skeleton,parts=new Map(),basis=[],ids=[],spans=[];
 for(const id of f.original){
  const point=V().fromBufferAttribute(a.position,id),start=ids.length;
  for(let k=0;k<4;k++){
   const w=a.skinWeight.array[4*id+k];if(!w)continue;
   const b=a.skinIndex.array[4*id+k];
   if(!parts.has(b))parts.set(b,parts.size);
   const q=point.clone().applyMatrix4(sk.boneInverses[b]).multiplyScalar(w);
   ids.push(parts.get(b)*4);basis.push(q.x,q.y,q.z,w)
  }
  spans.push(ids.length-start)
 }
 const bones=Array.from(parts.keys(),i=>sk.bones[i]);
 const projection=new Float64Array(4*bones.length),local=M();
 return inverse=>{
  for(let i=0;i<bones.length;i++){
   const m=local.multiplyMatrices(inverse,bones[i].matrixWorld).elements;
   for(let k=0;k<4;k++)projection[4*i+k]=m[4*k+1]
  }
  let old=Infinity,now=Infinity,j=0;
  for(let i=0;i<spans.length;i++){
   let y=0;
   for(let k=0;k<spans[i];k++,j++){
    const a=ids[j],p=4*j;
    y+=projection[a]*basis[p]+projection[a+1]*basis[p+1]+projection[a+2]*basis[p+2]+projection[a+3]*basis[p+3]
   }
   if(y<old)old=y
  }
  const x=f.matrix.elements,z=f.toeMatrix.elements;
  for(let i=0;i<f.points.length;i++){
   const {v,toe:t}=f.points[i];
   const y=(1-t)*(x[1]*v.x+x[5]*v.y+x[9]*v.z+x[13])+t*(z[1]*v.x+z[5]*v.y+z[9]*v.z+z[13]);
   if(y<now)now=y
  }
  // Preserve the original planted sole plane, including when the foot rolls onto the toes.
  const shift=(old-now)*(1-T.MathUtils.smoothstep(old,.06,.135));
  x[13]+=shift;z[13]+=shift
 }
}
function send(dst,offset,matrix){
 const a=matrix.elements;
 for(let r=0;r<3;r++)for(let c=0;c<4;c++)dst[offset+4*r+c]=a[4*c+r]
}
// The caller supplies its existing skinned actor and equipped City rows.
// An unsupported cut leaves every part of the avatar untouched.
export function fitFootwear(actor,items){
 const {body,group,man}=actor;
 if((body!=='male'&&body!=='female')||!Array.isArray(items))return null;
 const row=items.find(p=>p?.sku==='coveglow'||p?.sku==='pineslip');
 if(!row)return null;
 const sku=row.sku,female=body==='female',base=man.geometry;
 const shared=pairs.get(sku)||build(sku);
 pairs.set(sku,shared);shared.users++;
 let mesh,fit,closed=false;
 function dispose(){
  if(closed)return;
  closed=true;
  if(mesh){
   mesh.removeFromParent();
   for(const part of mesh.children)part.material?.dispose();
   mesh.material.dispose() // castOutfit disposes the associated shadow material.
  }
  if(fit){
   if(man.geometry===fit.geometry)man.geometry=base;
   if(!--fit.users){bodies.delete(base);fit.geometry.dispose()}
  }
  if(!--shared.users){pairs.delete(sku);shared.g.dispose();shared.tex.dispose()}
 }
 try{
  mesh=instance(shared,row);mesh.castShadow=man.castShadow;mesh.receiveShadow=man.receiveShadow;
  const feet=sockets(actor,female,shared);
  fit=bodies.get(base);
  if(!fit){fit={geometry:cuff(base,feet,female),users:0};bodies.set(base,fit)}
  fit.users++;
  for(const f of feet)f.correct=support(actor,base,f);
  man.geometry=fit.geometry;group.add(mesh);
  const matrices=mesh.material.uniforms.bones.value,inverseRoot=M();
  // Called after the actor's bone and root transforms are current.
  function update(){
   if(closed)return;
   inverseRoot.copy(group.matrixWorld).invert();
   for(let i=0;i<feet.length;i++){
    const f=feet[i];
    f.matrix.copy(inverseRoot).multiply(f.foot.matrixWorld).multiply(f.invBind).multiply(f.socket);
    f.toeMatrix.copy(inverseRoot).multiply(f.toeBone.matrixWorld).multiply(f.toeIBM).multiply(f.socket);
    f.correct(inverseRoot);
    send(matrices,i*12,f.matrix);send(matrices,24+i*12,f.toeMatrix)
   }
  }
  update();
  return {update,dispose}
 }catch(e){dispose();throw e}
}
