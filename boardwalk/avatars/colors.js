// Per-wearer pigment controls. The same mask serves everyone using a given
// body and mesh density. A neutral non-editor actor needs no extra resources.
import {acquireDetails,detailKeys,skinDetails,strength} from './skin-detail.js';
const masks=new Map();
const fields=['skinColor','hairColor','browColor','beardColor','eyeColor'];
const valid=x=>typeof x==='string'&&/^#[a-fA-F0-9]{6}$/.test(x);

async function acquire(T,body,far,signal,texture){
 const key=body+(far?'-far':'');
 let e=masks.get(key);
 if(!e){
  const src=new URL('./'+body+(far?'/tint-far.webp':'/tint.webp')+'?a=705',import.meta.url);
  e={users:0};
  // Prefer the actor's ordinary, progress-checked asset loader when provided.
  e.task=(texture?texture(body,far?'tint-far':'tint'):new T.TextureLoader().loadAsync(src.href)).then(texture=>{
   texture.flipY=false;texture.anisotropy=4;
   return texture
  }).catch(err=>{if(masks.get(key)===e)masks.delete(key);throw err});
  masks.set(key,e)
 }
 clearTimeout(e.timer);e.users++;
 const release=()=>{
  if(--e.users)return;
  e.timer=setTimeout(()=>{
   if(e.users||masks.get(key)!==e)return;
   masks.delete(key);e.task.then(t=>t.dispose(),()=>{})
  },1500)
 };
 try{
  const texture=await e.task;
  signal?.throwIfAborted?.();
  return {texture,release}
 }catch(err){release();throw err}
}

// All lighting stays in linear space. Per-area luminance and the fine
// grain of the scan are retained, including the brush marks on each lock.
function shader(female,extension,detail){
 const hair=extension?'.039':female?'.070':'.037';
 const skin=female?'vec3(.900,.445,.300)':'vec3(.866,.384,.249)';
 return `
 uniform vec4 tintHair705;
 ${extension?'':`
 uniform sampler2D tintMask705;
 uniform vec4 tintSkin705;
 uniform vec4 tintBrow705;
 uniform vec4 tintBeard705;
 uniform vec4 tintEye705;
 ${detail?'uniform sampler2D detailMap; uniform vec3 tintDetails;':''}
 varying vec3 tintRest705;`}
 vec3 pigment705(vec3 c,vec4 dye,float factor,float amount){
  return (min(vec3(1.),dye.rgb*factor)-c)*(dye.a*amount);
 }
 vec3 color705(vec3 c){
  float value=dot(c,vec3(.30,.60,.10));
  float sheen=clamp(sqrt(value/${hair}),.17,2.4);
  ${extension?`
  return c+pigment705(c,tintHair705,sheen,1.);`:`
  // Skin, scalp hair, facial hair, inverse iris. Region boundaries are
  // baked in UV space from the original bind surface, before animation.
  vec4 m=texture2D(tintMask705,vMapUv);
  // Coarser mip levels can join unrelated islands on the same atlas.
  // Restrict each channel to its anatomical range in bind space too.
  float x=abs(tintRest705.x),y=tintRest705.y,z=tintRest705.z;
  ${female?`
  bool skin=(y>1.225&&y<1.645&&x<.111)||(y>.750&&y<1.10&&x>.267)
            ||(y>.05&&y<.312&&x>.085&&x<.25&&z<.072);
  m.g*=float(y>1.349&&x<.196);
  m.b*=float(y>1.566&&y<1.600&&x<.073&&z>.060);
  bool eye=y>1.535&&y<1.568&&x>.018&&x<.053&&z>.069;
  `:`
  bool skin=(y>1.433&&y<1.743&&x<.099)||(y>.795&&y<1.033&&x>.402);
  m.g*=float(y>1.577&&x<.134);
  m.b*=float(x<.077&&((y>1.524&&y<1.651&&z>-.026)
             ||(y>1.661&&y<1.699&&z>.033)));
  bool eye=y>1.648&&y<1.671&&x>.018&&x<.043&&z>.04;
  `}
  m.r*=float(skin);
  float iris=clamp(2.*(1.-m.a),0.,1.)*float(eye);
  vec4 face=${female?'tintBrow705':'y>1.655?tintBrow705:tintBeard705'};
  vec3 ref=${skin};
  vec3 tone=mix(vec3(value/dot(ref,vec3(.30,.60,.10))),c/ref,.56);
  vec3 result=c+(min(vec3(1.),tintSkin705.rgb*tone)-c)*(tintSkin705.a*m.r);
  result+=pigment705(c,tintHair705,sheen,m.g);
  result+=pigment705(c,face,clamp(sqrt(value/.064),.20,1.60),m.b);
  result+=pigment705(c,tintEye705,clamp(sqrt(value/${female?'.085':'.043'}),.23,.92),iris);
  ${detail?skinDetails(female):''}
  return max(vec3(0.),result);`}
 }
 `
}

export async function applyColors({THREE:T,man,group,body,far=false,signal,edit705=false,texture},spec={}){
 const female=body==='female';
 const detail=edit705||detailKeys.some(k=>strength(spec[k])>0);
 if(!detail&&!fields.some(k=>valid(spec[k])&&(!female||k!=='beardColor')))return null;
 signal?.throwIfAborted?.();
 const mask=await acquire(T,female?'female':'male',far,signal,texture);
 const colors=fields.map(()=>new Float32Array(4));
 const [skin,hair,brow,beard,eye]=colors;
 const uniforms={tintMask705:{value:mask.texture},tintHair705:{value:hair},tintSkin705:{value:skin},
  tintBrow705:{value:brow},tintBeard705:{value:beard},tintEye705:{value:eye}};
 const patches=[];
 let stamp;
 if(detail){
  uniforms.tintDetails={value:new Float32Array(3)};
  uniforms.detailMap={value:null}
 }
 let done=false;
 function patch(mesh,extension){
  const src=mesh.material,mat=src.clone(),key=src.customProgramCacheKey();
  const before=src.onBeforeCompile,code=shader(female,extension,detail);
  mat.customProgramCacheKey=()=>key+'/pigment705/'+Number(female)+'/'+Number(extension)+(detail?'/details1':'');
  mat.onBeforeCompile=function(s,r){
   before.call(this,s,r);
   Object.assign(s.uniforms,uniforms);
   if(!extension)s.vertexShader='varying vec3 tintRest705;\n'+s.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\n tintRest705=position;');
   s.fragmentShader=s.fragmentShader.replace(/void\s+main\s*\(\s*\)\s*\{/,code+'\nvoid main() {')
    .replace('#include <map_fragment>','#include <map_fragment>\n diffuseColor.rgb=color705(diffuseColor.rgb);')
  };
  patches.push([mesh,src,mat]);mesh.material=mat
 }
 const color=new T.Color();
 function set(next={}){
  if(done)return;
  if(detail){
   const d=uniforms.tintDetails.value;
   for(let i=0;i<detailKeys.length;i++)d[i]=strength(next[detailKeys[i]]);
   if(!stamp&&(d[0]||d[1]||d[2])){
    stamp=acquireDetails(T);
    uniforms.detailMap.value=stamp.texture
   }
  }
  for(let i=0;i<fields.length;i++){
   const v=next[fields[i]];
   if(valid(v)){
    color.set(v);
    colors[i].set([color.r,color.g,color.b,1])
   }else colors[i].fill(0)
  }
 }
 function dispose(){
  if(done)return;
  done=true;
  for(const [mesh,src,mat] of patches){
   if(mesh.material===mat)mesh.material=src;
   mat.dispose()
  }
  stamp?.release();mask.release()
 }
 try{
  patch(man,false);
  if(!female){
   const extension=group.getObjectByName('Brushed waves');
   if(extension)patch(extension,true)
  }
  set(spec);
  return {set,dispose}
 }catch(err){dispose();throw err}
}
