// Keep both halves of the City dress on the original authored print,
// palette and grade. The bodice and skirt use the same rest-space repeat.
import * as T from '../three.js?v=18a1fb25';
import {plan17,fit17} from '../city-gear17.js';
import {entry} from '../store-layout6817.js';
import {coastOutfit} from '../coast-avatars.js';
import {fs} from './footwear-shaders.js';

const soft=t=>t<0?0:t>1?1:t*t*(3-2*t);
const vec=value=>new T.Vector3(...value);
export function part(row,slot){
 const item=entry[row.sku];
 const fit={slot,t:[[],[]],e:{}};
 fit17({parts:[fit]},plan17({city17:[{sku:item.sku,color:row.color||item.color}]}));
 return {...fit.item34,source:'classic',slot,cut:null,city:fit.city17}
}
function tint(mat,item){
 const d=item.city;
 // This map stores numeric dye and shading data, not the print. Filtering
 // it across neighbouring rows mixes the dye with a different material.
 mat.map.anisotropy=1;mat.map.minFilter=T.LinearFilter;mat.map.generateMipmaps=false;
 mat.defines.CITY17=1;
 Object.assign(mat.uniforms,{base:{value:vec(d.color)},accent:{value:vec(d.trim)},
  cityColor:{value:vec(d.color)},cityContrast:{value:vec(d.trim)},cityCode:{value:new T.Vector2(d.id,d.slot)}})
}
export function bodice(g,mat,item,female){
 const p=g.attributes.position,uv=g.attributes.cutYard.clone();
 g.setAttribute('cutYard',uv);
 // Bring the bodice in just under the gathered high waist. Match its
 // grain to the upper edge of the skirt, easing over the side and back.
 for(let i=0;i<1872;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),z0=female?-.017:-.033;
  const pull=soft((1.201-y)/.192);
  p.setX(i,x*(1-pull*(female?.101:.159)));
  p.setZ(i,z0+(z-z0)*(1-pull*(female?.136:.135)));
  uv.setX(i,.214*Math.asin(Math.max(-1,Math.min(1,uv.getX(i)/.218))))
 }
 g.computeVertexNormals();
 tint(mat,item)
}
export function skirt(A,man,female,far){
 const rows=A.pos.length/180,div=far?30:60,stride=60/div;
 const p=[],uv=[],shade=[],idx=[],skin=[],wt=[],rest=[],ring=[];
 const ids=['Hips','LeftUpLeg','RightUpLeg','LeftLeg','RightLeg'].map(n=>man.skeleton.bones.findIndex(b=>b.name===n));
 if(ids.includes(-1))throw Error('Missing dress joints');
 for(let r=0;r<rows;r++)if(!far||r<9||(r-9)%12%2===1||r===rows-1)ring.push(r);
 for(const [j,row] of ring.entries())for(let i=0;i<div;i++){
  const k=row*60+i*stride;
  const x=A.pos[k*3],y=A.pos[k*3+1],z=A.pos[k*3+2];
  const waist=soft((y-.812)/.252),low=1-soft((y-.241)/.484);
  const center=female?-.015:-.032;
  const h=female?.971+(y-1.064)*.912:1.015+(y-1.064)*.981;
  p.push(x*(.941-waist*(female?.076:.011)),h,z*(.937-.025*waist+.039*low)+center);
  // Fore and aft panels reach equal true length at the side seams.
  const phase=i/div;
  const arc=(.948+.295*low)*(phase<=.25?phase:phase<=.75?.5-phase:phase-1);
  rest.push(arc,y,z);
  uv.push(A.uv[k*2],A.uv[k*2+1]);
  shade.push(1-.108*waist+.044*Math.sin(phase*13*2*Math.PI+.006*y)-.14*Math.exp(-(((y-1.033)/.005)**2)));
  skin.push(...ids.slice(0,4));wt.push(1,0,0,0);
  if(j){
   const a=(j-1)*div+i,b=(j-1)*div+(i+1)%div;
   idx.push(a,a+div,b,b,a+div,b+div)
  }
 }
 const g=new T.BufferGeometry();
 for(const [k,v,n] of [['position',p,3],['uv',uv,2],['cut703',rest,3],['shade706',shade,1],['skinWeight',wt,4]])g.setAttribute(k,new T.Float32BufferAttribute(v,n));
 g.setAttribute('skinIndex',new T.BufferAttribute(new Uint16Array(skin),4));
 g.setIndex(idx);g.computeVertexNormals();g.userData.shin=ids[4];
 return g
}
function drape(shader,shin){
 shader.vertexShader='attribute vec3 cut703;attribute float shade706;varying float weaveShade;\n'+shader.vertexShader
 .replace('tailorRest=position;','tailorRest=cut703;weaveShade=shade706;')
 .replace('#include <skinning_vertex>',`
  #include <skinning_vertex>
  #ifdef USE_SKINNING
  // The leading leg carries the front panel, while the other leg
  // supports the back. Ease the two halves through both side folds.
  mat4 hips=bindMatrixInverse*boneMatX*bindMatrix;
  mat4 L=bindMatrixInverse*boneMatY*bindMatrix;
  mat4 R=bindMatrixInverse*boneMatZ*bindMatrix;
  mat4 l=bindMatrixInverse*boneMatW*bindMatrix;
  mat4 r=bindMatrixInverse*getBoneMatrix(float(${shin}))*bindMatrix;
  vec4 point=vec4(position,1.);
  float h=cut703.y;
  float shinT=1.-smoothstep(.405,.635,h);
  float lower=1.-smoothstep(.78,1.013,h);
  float seat=smoothstep(.008,.47,-dot(L[1].xyz+R[1].xyz,hips[1].xyz)*.5);
  L=L*(1.-shinT)+l*shinT;
  R=R*(1.-shinT)+r*shinT;
  vec4 A=vec4(.107,position.y,-.017,1.);
  vec4 B=vec4(-.107,position.y,-.017,1.);
  vec3 delta=(L*A-R*B).xyz;
  vec3 radial=normalize(mat3(hips)*vec3(position.x,0.,1.45*cut703.z));
  float reach=max(.141,length(delta)*.79);
  float side=smoothstep(-reach,reach,dot(delta,radial));
  mat4 panel=L*side+R*(1.-side);
  vec4 axis=mix(B,A,side);
  mat4 swing=panel*(1.-.26*shinT)+hips*(.26*shinT);
  swing[3].xyz+=(panel*axis-swing*axis).xyz;
  vec3 base=(hips*point).xyz,fabric=(swing*point).xyz;
  float stride=clamp((length(delta)-.194)*2.6,0.,1.);
  // A swinging heel can lift the skirt but should never drag the
  // opposite hem directly up to the heel. Keep a hanging catenary.
  float drape=mix(0.,4.*side*(1.-side),shinT);
  fabric+=radial*(.014+.019*stride+.011*shinT);
  fabric-=hips[1].xyz*stride*shinT*.038*drape;
  transformed=mix(base,fabric,lower)+radial*(.13*lower*(1.-lower)*stride);
  if(seat>.0){
   vec3 root=(hips*vec4(0.,.960,-.040,1.)).xyz;
   vec3 toes=(l*vec4(.107,.126,-.044,1.)+r*vec4(-.107,.126,-.044,1.)).xyz*.5;
   float rear=1.-smoothstep(-.131,.151,cut703.z);
   float peak=smoothstep(.007,.186,abs(position.x));
   float hem=1.-smoothstep(.58,1.022,h);
   float edge=1.-smoothstep(.209,.567,h);
   float sideTilt=position.x*.32;
   float ripples=cos(68.*position.x+29.*cut703.z+.716*sin(h*13.));
   vec3 t=vec3(root.x+position.x*1.55-.042,
           root.y+.084+peak*.111-.149*rear-sideTilt-.020*peak*rear+.009*ripples,
           root.z+.169+1.102*cut703.z+sideTilt-.145*rear*rear);
   float frontFacing=smoothstep(.038,.138,cut703.z);
   vec3 foot=vec3(toes.x+position.x*1.55-.002,
           .009+.017*frontFacing+.004*ripples+.012*smoothstep(.197,.23,abs(position.x)),
           toes.z+.098+cut703.z*1.224+sideTilt+.015*ripples-.242*rear*rear);
   vec3 draped=mix(mix(base,t,hem),foot,edge);
   draped.x+=.067*position.x*edge*(1.-edge);
   draped.z+=.075*frontFacing*edge*(1.-edge);
   transformed=mix(transformed,draped,seat);
  }
  #endif`)
}
export function fabric(shared,item,female){
 const mat=coastOutfit('bottom',shared.tex,{WEAVE:1,CITY17:1},T.DoubleSide,{
  lining516:{value:new T.Vector3(1,1,1)},glow516:{value:new Float32Array(4)},bias:{value:0}
 },'uniform float bias; void coastalPose(out vec3 p,out vec3 n){p=position;n=normal;}',fs);
 tint(mat,item);
 const setup=mat.onBeforeCompile,shin=shared.cloth.userData.shin;
 mat.customProgramCacheKey=()=>'maxi/dress/'+shin;
 mat.onBeforeCompile=(s,r)=>{
  setup.call(mat,s,r);drape(s,shin);
  s.fragmentShader='varying float weaveShade;\n'+s.fragmentShader.replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\n diffuseColor.rgb*=weaveShade;');
  s.fragmentShader=s.fragmentShader
   .replace('#include <normal_fragment_begin>',`
    #include <normal_fragment_begin>
    vec3 d=cross(dFdx(vViewPosition),dFdy(vViewPosition));
    float len=dot(d,d);
    if(len>1.e-22)normal=normalize(normal*.42+d*inversesqrt(len)*.58);
   `)
 };
 return {mat,tag:item}
}
export function shadows(mesh){
 if(mesh.castShadow){
  const shin=mesh.geometry.userData.shin;
  const depth=mesh.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});
  depth.onBeforeCompile=s=>drape(s,shin);
  depth.customProgramCacheKey=()=>'maxi/depth/'+shin
 }
}
