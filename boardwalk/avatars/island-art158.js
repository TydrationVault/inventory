import {gearArt158} from '../wardrobe.js';
import {coastOutfit} from '../coast-avatars.js';
import {vs,fs} from './footwear-shaders.js';
const plain='uniform float bias;void coastalPose(out vec3 p,out vec3 n){p=position;n=normal;}';
const rgb=hex=>new Float32Array(hex.slice(1).match(/../g).map(v=>parseInt(v,16)/255));
const valid=v=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v);
export async function read158(slot,name,sku,profile,far,signal){
 const source=await gearArt158(slot,name,!far,signal);
 signal?.throwIfAborted();
 const premium=sku.startsWith('P'),num=Number(sku.slice(1));
 const dye=premium&&profile.vaultDyes21?.[sku];
 const tint=sku.startsWith('glasses/')?(valid(profile.glassesColor)?profile.glassesColor:'#121318'):'#ffffff';
 const glow=premium?(num>=121?3:num>=73?2:1):num>=147?1.2:num>=138?.65:0;
 return {slot,name,sku,source,color:valid(dye)?dye:tint,dye:valid(dye)?dye:null,tint,glow}
}
function finish(T,row,far){
 const {slot,source:A,tint,dye,glow}=row;
 const map=new T.Texture(A.img);map.flipY=false;map.needsUpdate=true;map.anisotropy=4;
 const effect=new Float32Array([glow,0,0,0]),clock=new Float32Array(4);
 const m=coastOutfit(slot==='bracelet'?'watch':slot,map,{},T.DoubleSide,{
  bias:{value:0},base:{value:rgb(tint)},accent:{value:rgb(tint)},lining516:{value:rgb('#ffffff')},
  glow516:{value:effect},time516:{value:clock},event516:{value:new Float32Array(4)}
 },A.motion516?vs:plain,fs);
 if(dye){m.defines.VAULT_DYE21=1;m.uniforms.vaultDye21={value:rgb(dye)}}
 const base=m.onBeforeCompile;
 m.onBeforeCompile=(s,r)=>{
  base.call(m,s,r);
  s.fragmentShader=s.fragmentShader.replace('vec4 dye=texture2D(map,coord);',
   'vec2 dx=dFdx(coord),dy=dFdy(coord);vec4 dye=dot(dx,dx)+dot(dy,dy)<1.e-10?textureLod(map,coord,0.):textureGrad(map,coord,dx,dy);')
 };
 m.customProgramCacheKey=()=>A.motion516?'island-moving158':'island-fixed158';
 m.addEventListener('dispose',()=>map.dispose());
 const move=!far&&!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const update=({time=0,speed=0}={})=>{
  if(!move)return;
  clock[0]=effect[1]=time;
  clock[1]=Math.min(1,speed/5.31);effect[2]=clock[1]*.62
 };
 return {m,update}
}
// Keep the original index seams, UV islands and enamel palette intact.
// Transform moving hubs into the same coordinates as their mount.
function wrap(T,A,indices=A.idx){
 const g=new T.BufferGeometry();
 g.setIndex(new T.BufferAttribute(indices,1));
 for(const [key,data,size] of [['position',A.pos,3],['normal',A.nrm,3],['uv',A.uv,2],['motion516',A.motion516,4]]){
  if(data)g.setAttribute(key,new T.BufferAttribute(data.slice(),size))
 }
 return g
}
function conform(g,A,shape){
 const {position:p,motion516:m}=g.attributes;
 for(let i=0;i<p.count;i++){
  const j=i*3;shape(p,i,A.pos[j],A.pos[j+1],A.pos[j+2]);
  if(!m||m.getX(i)<.5)continue;
  const k=i*4,b=A.motion516;
  if(b[k]===3||b[k]===9){m.setY(i,b[k+1]*.64);continue}
  // Every vertex on one moving part must share a pivot. Transform
  // the hinge through its actual seat, including the dial depth.
  shape(p,i,b[k+1],b[k+2],b[k+3]);
  m.setXYZW(i,b[k],p.getX(i),p.getY(i),p.getZ(i));
  shape(p,i,A.pos[j],A.pos[j+1],A.pos[j+2])
 }
 p.needsUpdate=true;
 if(m)m.needsUpdate=true;
 g.computeBoundingSphere();g.computeBoundingBox()
}
export function mountFrames158(T,item,f,far){
 const {m,update}=finish(T,item,far),g=wrap(T,item.source);
 const o=new T.Mesh(g,m),scale=f?.812:.724;
 // Keep one focal plane through both lens centres. The separate temple
 // solver seats the arms against the helix after editor adjustments.
 o.scale.setScalar(scale);
 o.position.set(0,(f?1.551:1.659)-.101*scale,(f?.114:.089)-.118*scale);
 o.name=o.userData.sku=item.sku;o.userData.glow=update;
 return o
}
export function mountJewel158(T,row,f,far){
 const {m,update}=finish(T,row,far),A=row.source;
 if(row.slot==='earrings'){
  // Some designs intentionally pair two different charms. Give each
  // lobe its own index range, sharing one material and animation clock.
  function lobe(side){
   const I=[];
   for(let i=0;i<A.idx.length;i+=3)if(side*A.pos[3*A.idx[i]]>0)I.push(A.idx[i],A.idx[i+1],A.idx[i+2]);
   const g=wrap(T,A,new A.idx.constructor(I)),p=g.attributes.position,n=g.attributes.normal,b=g.attributes.motion516;
   const k=f?.66:.604,pin=row.sku==='P065'?.114:row.sku==='P099'?.112:.109;
   for(let i=0;i<p.count;i++){
    p.setXYZ(i,(side*p.getX(i)-pin)*k,(p.getY(i)-.067)*k,p.getZ(i)*k);
    n.setX(i,side*n.getX(i));
    if(b&&b.getX(i)>.5)b.setXYZW(i,b.getX(i),(side*b.getY(i)-pin)*k,(b.getZ(i)-.067)*k,b.getW(i)*k)
   }
   return g
  }
  return {g:lobe(1),other:lobe(-1),m,update}
 }
 const g=wrap(T,A);
 function reshape(rx,rz){
  const k=Math.min(f?.616:.673,(rx+rz)/.076);
  conform(g,A,(p,i,x,y,z)=>{
   // The stock band has 36 mm of free space inside its rolled edge.
   // Ease only that band to an ellipse. Move the dial as one rigid face.
   if(row.slot==='watch'&&i>=600&&z>.026){
    // The housing sits flush on the strap. Keep a round bezel and
    // a 12-14 mm case, even on broad wrists.
    p.setXYZ(i,x*k,y*k,rz+.001+(z-.029)*.438)
   }else if(row.sku==='N011'&&i>=280){
    const a=(x-.017)/.062;
    p.setXYZ(i,(rx+.012+(z-.045)*k)*Math.sin(a),y*k,(rz+.012+(z-.045)*k)*Math.cos(a))
   }else p.setXYZ(i,x*rx/.035,y*k,z*rz/.0336)
  })
 }
 return {g,m,update,reshape}
}
