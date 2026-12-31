// Original game GLBs, including the set stones and individual dial details.
// Request only equipped pieces. Do not hold up the character or room while
// waiting for an accessory, and never change an item's ownership or slot.
import {GLTFLoader} from '../gltf34.js';
import {buildState} from './builds.js';

const watches=new Set(['gold','silver','diamond','sport','smart','black']);
const bracelets=new Set(['gold','silver','beads','bangles','band']);
const designers=new Map([
 ['Rose Gold Watch',['rose-gold-watch','P072',320]],
 ['Eternal Diamond Watch',['eternal-diamond-watch','P150',644]],
 ['Steel Tide Watch',['steel-tide-watch','N115',320]],
 ["Golden Captain's Watch",['golden-captains-watch','P120',384]],
 ['Sea Glass Bracelet',['sea-glass-bracelet','N090']],
 ['Golden Lion Cuff',['golden-lion-cuff','P098']]
]);
const valid=v=>/^#[a-f0-9]{6}$/i.test(v);
function choose(slot,profile,wear,items){
 if(items.some(i=>i?.slot===slot))return;
 const key=profile?.[slot],watch=slot==='watch';
 const name=wear?.[slot];
 if(name){
  const row=designers.get(name);
  if(!row||watch!==!!row[2])return;
  const [id,sku,face]=row,dye=sku.startsWith('P')&&profile?.vaultDyes21?.[sku];
  return {file:'premium/'+id,sku,face,dye:valid(dye)?dye:null,watch}
 }
 if(!(watch?watches:bracelets).has(key))return;
 const attr=key==='sport'||key==='band'||key==='beads'?'accent':key==='bangles'?'jewelColor':'';
 const tint=profile?.[attr];
 return {file:slot+'/'+key,sku:slot+'/'+key,watch,face:watch?32:0,tint:valid(tint)?tint:null}
}
const cache=new Map();
async function load(file){
 const url=new URL('../../avatar3d/'+file+'.glb',import.meta.url);
 const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),14000);
 try{
  const response=await fetch(url.href,{signal:abort.signal});
  if(!response.ok)throw Error(file+': HTTP '+response.status);
  const model=await new GLTFLoader().parseAsync(await response.arrayBuffer(),'');
  const src=model.scene.getObjectByProperty('isMesh',true);
  if(!src?.geometry?.attributes.position||!src.material?.map){
   src?.geometry?.dispose();src?.material?.dispose();
   throw Error('Incomplete '+file)
  }
  return src
 }finally{clearTimeout(timer)}
}
function acquire(file){
 let e=cache.get(file);
 if(!e){
  e={count:0};
  e.asset=load(file);
  cache.set(file,e);
  e.asset.catch(()=>{if(cache.get(file)===e)cache.delete(file)})
 }
 clearTimeout(e.timer);e.count++;
 return {asset:e.asset,release(){
  if(--e.count)return;
  e.timer=setTimeout(()=>{
   if(e.count||cache.get(file)!==e)return;
   cache.delete(file);
   e.asset.then(src=>{src.geometry.dispose();src.material.map.dispose();src.material.dispose()},()=>{})
  },2500)
 }}
}
function finish(T,src,row){
 const sporty=row.sku==='watch/sport'||row.sku==='bracelet/band';
 const metal=sporty?.09:row.sku==='watch/smart'||row.sku==='watch/diamond'?.24:.45;
 const mat=new T.MeshStandardMaterial({map:src.material.map,metalness:metal,roughness:sporty?.53:.24,side:T.DoubleSide});
 if(row.tint||row.dye){
  const ink=new T.Color(row.dye||row.tint);
  mat.customProgramCacheKey=()=>row.dye?'wrist/dyed':'wrist/tint';
  mat.onBeforeCompile=shader=>{
   shader.uniforms.wristDye={value:ink};
   shader.fragmentShader='uniform vec3 wristDye;\n'+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    {
     vec3 c=diffuseColor.rgb;
     ${row.dye?`float trim=smoothstep(.25,.91,max(c.r,max(c.g,c.b)));
       float luma=dot(c,vec3(.26,.59,.15));
       diffuseColor.rgb=mix(wristDye*(.64+1.3*luma)+vec3(.022*luma),c,.72*trim);`:
       `float dye=smoothstep(.34,.79,min(c.r,min(c.g,c.b)));
       diffuseColor.rgb=mix(c,c*wristDye,dye);`}
    }`);
  }
 }
 return mat
}
// A cuff flexes with both the hand and forearm. Press its knit edge
// against the band in the same posed frame, independent of arm twist.
// Only a wearer's actual long-sleeve instance is patched.
function cuffs(T,shirt){
 if(!shirt)return;
 const src=shirt.material,mat=src.clone(),key=src.customProgramCacheKey();
 const before=shirt.onBeforeRender;
 const sides=[0,1].map(()=>({local:{value:new T.Matrix4()},span:{value:new T.Vector3()}}));
 mat.customProgramCacheKey=()=>key+'/fitted-cuff';
 mat.onBeforeCompile=function(shader,r){
  src.onBeforeCompile.call(this,shader,r);
  for(const [i,row] of sides.entries()){
   shader.uniforms['cuffSpace'+i]=row.local;shader.uniforms['cuffSpan'+i]=row.span
  }
  shader.vertexShader=`
   uniform mat4 cuffSpace0,cuffSpace1;
   uniform vec3 cuffSpan0,cuffSpan1;
   void wearBand(inout vec3 point,mat4 W,vec3 limits){
    if(limits.y<.0001)return;
    vec3 p=(W*vec4(point,1.)).xyz;
    float edge=abs(p.y);
    if(edge>limits.y+.066)return;
    float width=length(p.xz/limits.xz);
    if(width>2.4||width<.84)return;
    float press=(1.-smoothstep(limits.y+.023,limits.y+.066,edge))*(1.-smoothstep(1.8,2.4,width));
    vec3 move=vec3(p.x,0.,p.z)*((.84/width-1.)*press);
    point+=move*mat3(W);
   }
   `+shader.vertexShader.replace('#include <skinning_vertex>',`#include <skinning_vertex>
    // Limit cuff pressure to the sleeve in bind space. A hand
    // reaching across the chest must not move the chest panel.
    if(position.y<1.18&&position.x>.265)wearBand(transformed,cuffSpace0,cuffSpan0);
    if(position.y<1.18&&position.x<-.265)wearBand(transformed,cuffSpace1,cuffSpan1);`);
 };
 shirt.material=mat;
 shirt.onBeforeRender=function(...args){
  before.apply(this,args);
  for(const s of sides)if(s.mesh)s.local.value.copy(s.mesh.matrixWorld).invert().multiply(this.matrixWorld)
 };
 return {set(mesh,left,rx,rz,h){
  const band=sides[left?0:1];band.mesh=mesh;band.span.value.set(rx,h,rz)
 },dispose(){if(shirt.material===mat)shirt.material=src;shirt.onBeforeRender=before;mat.dispose()}}
}
function attach(T,man,bones,female,row,side,src,tailor){
 const V=()=>new T.Vector3(),sk=man.skeleton,bind=buildState(man),parent=bones[side+'ForeArm'];
 const local=k=>V().setFromMatrixPosition(sk.boneInverses[sk.bones.indexOf(bones[side+k])].clone().invert());
 const base=local('Hand'),y=local('ForeArm').sub(base).normalize();
 const x=local('HandIndex1').sub(local('HandPinky1')),z=V().crossVectors(x,y).normalize();
 if(z.z>0)z.negate();
 x.crossVectors(y,z).normalize();
 // A tee and tank share the same sculpted bare arm. A long sleeve
 // keeps its own turned edge and needs extra room around the wrist.
 const shell=man.children.some(o=>o.userData.item34&&!o.userData.shorts728);
 const short=man.children.some(o=>o.name==='SleeveSkin');
 const raw=src.geometry.attributes.position,g=src.geometry.clone(),p=g.attributes.position;
 const mesh=new T.Mesh(g,finish(T,src,row));
 mesh.name=row.sku;mesh.userData.sku=row.sku;
 const scale=female?.60:.686;
 const state=sk.bones.indexOf(parent);
 let version=-1;
 function update(){
  const v=bind?.version||0;if(v===version)return;version=v;
  const axial=short?.033:shell?(female?.035:.021):female?.035:.013;
  const across=short?(female?.004:0):shell?-.003:female?.006:.010;
  const depth=short?(female?-.0008:0):shell?.0004:female?.0028:.001;
  const center=base.clone().addScaledVector(y,axial).addScaledVector(x,side==='Right'?-across:across).addScaledVector(z,depth);
  // Fit to measured cross-sections of the full scan, the separate
  // forearm skin and the cloth cuff, prior to body build edits.
  const width=short?(female?.020:.023):shell?(female?.036:.040):female?.027:.039;
  const reach=short?(female?.020:.023):shell?(female?.037:.040):female?.026:.032;
  const cx=center.clone().addScaledVector(x,width),cz=center.clone().addScaledVector(z,reach);
  bind?.map(cx);bind?.map(cz);bind?.map(center);
  const rx=cx.distanceTo(center),rz=cz.distanceTo(center);
  tailor?.set(mesh,side==='Left',rx,rz,row.sku==='P098'?.032:.018);
  const pose=new T.Matrix4().makeBasis(x,y,z).setPosition(center).premultiply(sk.boneInverses[state]);
  pose.decompose(mesh.position,mesh.quaternion,mesh.scale);
  // Resize the band only. Never stretch the dial into an ellipse.
  for(let i=0;i<p.count;i++){
   const a=raw.getX(i),b=raw.getY(i),c=raw.getZ(i);
   const link=(!row.face||i<row.face)||((row.sku==='watch/gold'||row.sku==='watch/silver')&&i>=192&&i<288);
   const r=row.sku==='bracelet/beads'?.039:row.sku==='bracelet/gold'?.043:row.sku==='bracelet/bangles'?.042:.045;
   if(link){
    // Refit the original tapered links to both the cuff and the skin.
    const taper=i<32&&row.watch&&row.sku!=='P120'?(.045/Math.max(.001,Math.hypot(a,c)))*(1+.012*b/.017):1;
    p.setXYZ(i,a*rx/r*taper,b*scale,c*rz/r*taper)
   }
   else p.setXYZ(i,a*scale,b*scale,rz+(c-.040)*scale)
  }
  p.needsUpdate=true;g.computeVertexNormals();g.computeBoundingSphere()
 }
 update();parent.add(mesh);
 return {update,mesh,dispose(){mesh.removeFromParent();mesh.material.dispose();g.dispose()}}
}
export function wristwear(T,man,bones,female,profile,wear,items){
 const watch=choose('watch',profile,wear,items),strap=choose('bracelet',profile,wear,items);
 if(!watch&&!strap)return;
 const sleeve=man.children.find(o=>o.userData.item34&&!o.userData.shorts728);
 const tailor=cuffs(T,!man.children.some(o=>o.name==='SleeveSkin')&&sleeve);
 const left=profile.wrist!=='right',bands=[];
 let closed=false;
 for(const row of [watch,strap]){
  if(!row)continue;
  const side=left===row.watch?'Left':'Right',entry={};
  bands.push(entry);
  function attempt(n){
   const handle=entry.handle=acquire(row.file);
   handle.asset.then(src=>{
    if(closed)return;
    entry.band=attach(T,man,bones,female,row,side,src,tailor)
   }).catch(error=>{
    if(closed)return;
    console.warn('[Boardwalk] Retrying '+row.file,error);
    handle.release();entry.handle=null;
    entry.timer=setTimeout(()=>attempt(n+1),Math.min(20000,750*2**n))
   })
  }
  attempt(0)
 }
 return {
  update(){for(const e of bands)if(e.band){e.band.mesh.visible=!man.parent?.userData?.diveKit;e.band.update()}},
  dispose(){closed=true;tailor?.dispose();for(const e of bands){clearTimeout(e.timer);e.band?.dispose();e.handle?.release()}}
 }
}

export {acquire as acquireJewelry,finish as jewelryFinish};
