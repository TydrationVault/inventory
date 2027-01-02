import {catalogCut35} from '../shared-tailor35.js';
import {entry} from '../store-layout6817.js';
import {pullover} from './jacket.js';
export function print(T,item,far,female){
 const source=catalogCut35('top',item.cut,item.cut==='flannel'?entry.shoreplaid:undefined);
 const sample=pullover(T,source,item,far,female,false);
 sample.source=source;
 sample.finish=()=>finish159(sample.material,item);
 return sample
}
// Project the weave onto the original cloth coordinates, never the
// world-space surface. Preserve seams and yarn relief on the moving body.
function finish159(mat,item){
 const k=item.starter159;
 if(!['flannel','plaid','camo','track'].includes(k))return;
 const before=mat.onBeforeCompile,key=mat.customProgramCacheKey();
 mat.customProgramCacheKey=()=>key+'/starter/'+k;
 mat.onBeforeCompile=function(s,r){
  before.call(this,s,r);
  const fabric=k==='camo'?`
    vec3 camouflage=tailorRest*vec3(55.,68.,49.);
    float knot=sin(camouflage.y*.43+camouflage.x*.69)+cos(camouflage.z*.72-camouflage.x*.58)+.6*sin(camouflage.x*1.51+camouflage.y*.87)+.36*sin(3.3*camouflage.y-camouflage.z*2.4);
    float fade=clamp(fwidth(knot)*.5,.025,.75);
    float panel=.61+.46*smoothstep(-.72-fade,-.72+fade,knot)+.7*smoothstep(.84-fade,.84+fade,knot);
    diffuseColor.rgb*=panel;`:k==='track'?`
    float stripe=(1.-smoothstep(.006,.009,abs(abs(tailorRest.z)-.014)))*smoothstep(.14,.166,abs(tailorRest.x));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.77),stripe*.75);
  `:`
    vec2 q=vec2(tailorRest.x+tailorRest.z*sign(tailorRest.x)*.52,tailorRest.y)*${k==='flannel'?'13.8':'16.8'};
    vec2 d=abs(fract(q)-.5),aa=clamp(fwidth(q)*.5,.006,.27);
    vec2 broad=1.-smoothstep(vec2(.155)-aa,vec2(.155)+aa,d);
    vec2 thread=1.-smoothstep(vec2(.016)-aa,vec2(.016)+aa,abs(d-.247));
    diffuseColor.rgb*=1.-.35*broad.x-.29*broad.y;
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.72,.71,.67),.34*max(thread.x,thread.y));
  `;
  s.fragmentShader=s.fragmentShader.replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\n{'+fabric+'}\n')
 }
}
export async function trouser(item,signal,far){
 const k=item.starter159;
 if(k==='longskirt'||k==='dress'){
  const set=await import('./dresses.js');
  const block=entry.cvlace,cut=catalogCut35('bottom',block.parts36.bottom,block);
  const A={...cut,pos:cut.pos.slice(),maxi:set};
  for(let i=0;i<A.pos.length;i+=3){
   const y=A.pos[i+1],u=Math.max(0,Math.min(1,(y-.815)/.14)),v=u*u*(3-2*u);
   const hem=k==='dress'?Math.max(0,(.887-y)/.678):0;
   A.pos[i]*=1-.105*v-.125*hem;
   A.pos[i+2]*=1-.22*v-.1*hem;
   A.pos[i+1]+=.305*hem
  }
  return {A,item:{...item,slot:k==='dress'?'top':'bottom',cut:null,shape36:'maxi'},set}
 }
 const cargo=k==='cargo'||k==='camo';
 const pattern=catalogCut35('bottom',item.cut||k,cargo?entry.cvrock:undefined);
 return {A:{...pattern,finish159},item}
}

// Retain the original bib, two faces of each strap, pocket, fasteners
// and stitching. Subdivide only those panels, then seat each sample on the
// corresponding position of the underlying garment in bind space.
import {overallSource159} from '../wardrobe.js';
import {coastOutfit} from '../coast-avatars.js';
import {fs} from './footwear-shaders.js';
function pattern159(A){
 const vertices=[],ids=new Map(),tri=[],mid=new Map();
 function point(i){
  if(!ids.has(i)){
   const panel=i>=980?.010:i>=935?.004:i>=890?.004:i%445>=429?.014:i%445>=413?.009:.005;
   ids.set(i,vertices.push([A.pos[i*3],A.pos[i*3+1],A.pos[i*3+2],A.uv[i*2],A.uv[i*2+1],panel])-1)
  }
  return ids.get(i)
 }
 function between(i,j){
  const k=Math.min(i,j)*65536+Math.max(i,j);
  if(!mid.has(k))mid.set(k,vertices.push(vertices[i].map((v,n)=>(v+vertices[j][n])*.5))-1);
  return mid.get(k)
 }
 function split(a,b,c,depth){
  if(!depth){tri.push(a,b,c);return}
  const i=between(a,b),j=between(b,c),k=between(c,a);
  split(a,i,k,depth-1);split(i,b,j,depth-1);split(k,j,c,depth-1);split(i,j,k,depth-1)
 }
 const bib=i=>i>=828||i>=383&&i<445;
 for(let i=0;i<A.idx.length;i+=3){
  const a=A.idx[i],b=A.idx[i+1],c=A.idx[i+2];
  if(bib(a)&&bib(b)&&bib(c))split(point(a),point(b),point(c),2)
 }
 return {vertices,tri}
}
export async function attachOverall159(T,shorts,jacket,row,signal){
 const A=await overallSource159(signal);signal?.throwIfAborted?.();
 const shirt=jacket.layers[0],shell=shirt.geometry.attributes;
 if(!shell.cutYard||shell.cutYard.count<31*48)throw Error('No fitted bodice for overalls');
 const {vertices,tri}=pattern159(A),n=vertices.length,g=new T.BufferGeometry();
 const p=new Float32Array(n*3),uv=new Float32Array(n*2),ids=new Uint16Array(n*4),wt=new Float32Array(n*4);
 const remap=[],c=shell.cutYard,clamp=T.MathUtils.clamp;
 // Find each actual front and back cloth ring. The coordinates above the
 // collar turn across the shoulder. The lower edge disappears inside the rise.
 function bracket(r,x,f){
  const dir=x<0?-1:1,at=j=>r*48+((f?dir*j+48:24-dir*j)%48);
  let k=1;
  while(k<11&&Math.abs(c.getX(at(k)))<Math.abs(x))k++;
  const a=at(k-1),b=at(k),u=clamp((x-c.getX(a))/(c.getX(b)-c.getX(a)||1),0,1);
  return [a,b,u,c.getY(a)*(1-u)+c.getY(b)*u]
 }
 vertices.forEach(([x,y,z,u,v,lift],i)=>{
  uv[2*i]=u;uv[2*i+1]=v;
  const front=z>=0,upper=T.MathUtils.smoothstep(y,1.435,1.504);
  const x1=x*(1-.135*upper);
  const target=Math.max(.971,y);
  let a=bracket(0,x1,front),b;
  for(let r=1;r<=30;r++){
   b=bracket(r,x1,front);
   if(b[3]<=target||r===30)break;
   a=b
  }
  const t=clamp((target-a[3])/(b[3]-a[3]||1),0,1);
  const pairs=[[a[0],(1-a[2])*(1-t)],[a[1],a[2]*(1-t)],[b[0],(1-b[2])*t],[b[1],b[2]*t]];
  const weights=new Map();
  for(const [j,f] of pairs)for(let k=0;k<4;k++){
   const bone=shell.skinIndex.array[j*4+k];
   weights.set(bone,(weights.get(bone)||0)+f*shell.skinWeight.array[j*4+k])
  }
  const best=[...weights].sort((a,b)=>b[1]-a[1]).slice(0,4);
  const total=best.reduce((a,b)=>a+b[1],0);
  best.forEach(([bone,w],k)=>{ids[i*4+k]=bone;wt[i*4+k]=w/total});
  remap.push([pairs,front?1:-1,upper,lift,x,y,z])
 });
 row={...row,outer159:/denim|jacket|suit|leather|hood|puffer/.test(shirt.name)};
 const pos=new T.BufferAttribute(p,3);g.setIndex(tri);
 g.setAttribute('position',pos);g.setAttribute('uv',new T.BufferAttribute(uv,2));
 g.setAttribute('skinIndex',new T.BufferAttribute(ids,4));g.setAttribute('skinWeight',new T.BufferAttribute(wt,4));
 const texture=new T.Texture(A.img);texture.flipY=false;texture.anisotropy=4;texture.needsUpdate=true;
 const col=new T.Color(row.color).convertLinearToSRGB(),v=new T.Vector3(col.r,col.g,col.b);
 const mat=coastOutfit('bottom',texture,{WEAVE:1},T.DoubleSide,{
  base:{value:v},accent:{value:new T.Vector3(1,1,1)},lining516:{value:v},glow516:{value:new Float32Array(4)},bias:{value:0}
 },'uniform float bias; void coastalPose(out vec3 p,out vec3 n){p=position;n=normal;}',fs);
 const mesh=new T.SkinnedMesh(g,mat);mesh.bind(shirt.skeleton,shirt.bindMatrix);
 mesh.name='Overalls / bib and braces';mesh.userData.sku=row.sku;mesh.userData.item34=row;
 mesh.castShadow=shirt.castShadow;mesh.receiveShadow=shirt.receiveShadow;mesh.frustumCulled=false;
 function grade(){
  const base=shirt.geometry.attributes.position;
  remap.forEach(([pairs,side,turn,r,x,y,z],i)=>{
   let ax=0,ay=0,az=0;
   for(const [j,f] of pairs){ax+=f*base.getX(j);ay+=f*base.getY(j);az+=f*base.getZ(j)}
   const waist=T.MathUtils.smoothstep(y,.895,.986);
   const seat=base.getZ(12*48+12);
   const h=turn*(.008+r*.6);
   az+=(seat-az+z*.7)*turn;
   const overlap=(1-T.MathUtils.smoothstep(y,1.050,1.27))*(side>0?.019:.006);
   const allowance=side>0&&row.outer159?.012:0;
   pos.setXYZ(i,ax*1.024,ay+h-.031*(1-waist),az+side*(r+.008+overlap+allowance)*(1-turn)-side*.010*(1-waist))
  });
  pos.needsUpdate=true;g.computeVertexNormals()
 }
 grade();shirt.parent.add(mesh);
 const close=shorts.dispose,skin=shorts.setSkin;
 shorts.dispose=()=>{mesh.removeFromParent();texture.dispose();g.dispose();mat.dispose();close()};
 shorts.setSkin=look=>{skin(look);grade()}
}
