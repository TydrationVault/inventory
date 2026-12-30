import {stellar36,pressure36,fabric36} from './cosmic-light36.js';
// Render hooks shared by the fitting studio, streamed models and the live rig.
// There is no second render loop. Animation reads the visible object's draw clock.
import * as T from './three.js?v=18a1fb25';
import {tier34,surfaces34,surfaceKind34,kinds34} from './weave34.js';
export {tier34,surfaces34,surfaceKind34};
export const clock34={value:0};
function time(){clock34.value=(performance.now()%6283185.307)/1000}
function track(mat){
 const last=mat.onBeforeRender;
 mat.onBeforeRender=function(...args){time();last?.apply(this,args)}
}
const stars=new WeakMap();
let geometry;
function dust(){
 if(geometry)return geometry;
 geometry=new T.BufferGeometry();
 const xyz=[];
 for(let i=0;i<15;i++){
  const theta=i*2.39996;
  xyz.push(Math.cos(theta),i/15,Math.sin(theta))
 }
 geometry.setAttribute('position',new T.BufferAttribute(Float32Array.from(xyz),3));
 geometry.userData.shared34=true;
 return geometry
}
export function sparks34(mesh,item){
 if(!mesh||!mesh.geometry||tier34(item)<2||stars.has(mesh)||item.noSparks34||item.slot==='set'&&item.part34&&item.part34!=='top')return;
 const g=mesh.geometry;
 if(!g.boundingBox)g.computeBoundingBox();
 const {min,max}=g.boundingBox;
 if(!Number.isFinite(max.y))return;
 const center=min.clone().lerp(max,.5),span=max.clone().sub(min).multiplyScalar(.54);
 const material=new T.ShaderMaterial({
  uniforms:{now34:clock34,mid34:{value:center},span34:{value:span}},
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`
  uniform float now34;uniform vec3 mid34,span34;
  varying vec3 light34;
  void main(){
   float seed=position.y;
   float age=fract(seed*1.71+now34*(.32+.18*seed));
   float flicker=pow(sin(age*3.14159),5.)*(.45+.55*pow(abs(cos(seed*24.+now34*4.)),2.));
   vec3 orb=vec3(position.x+.15*sin(19.*seed+now34*1.7),2.*age-1.,position.z);
   vec3 p=mid34+orb*(span34+vec3(.018));
   vec4 view=modelViewMatrix*vec4(p,1.);
   gl_Position=projectionMatrix*view;
   gl_PointSize=clamp((3.+8.*flicker)*projectionMatrix[1][1]*.58/max(.35,-view.z),1.,19.);
   light34=mix(vec3(.29,.91,1.),vec3(1.,.82,.41),step(.5,seed))*flicker*(1.-smoothstep(4.,12.,-view.z));
  }`,
  fragmentShader:`
  varying vec3 light34;
  void main(){
   vec2 d=abs(gl_PointCoord-.5)*2.;
   float a=pow(max(0.,1.-length(d)),3.)+max(0.,1.-min(d.x,d.y)*12.)*(1.-max(d.x,d.y))*.7;
   gl_FragColor=vec4(light34,a);
  }`
 });
 const points=new T.Points(dust(),material);points.name='Tidal starlight';points.frustumCulled=false;
 points.userData.particles34=true;points.renderOrder=1;mesh.add(points);stars.set(mesh,points);track(material);
 return points
}
// Clearcoat edge reflectance and cyan/gold luminous piping, in local
// coordinates so the pattern follows the fabric through skinning.
const radiance=`
 uniform float now34;
 vec3 shimmer34(vec3 rgb,vec3 p,float edge,float seam,float metal,float fabric){
  float phase=dot(p,vec3(7.3,4.6,2.4))+now34*1.8;
  vec3 shift=.5+.5*cos(edge*8.2+phase*.57+vec3(.15,2.37,4.45));
  float led=.59+.41*cos(phase*1.47);
  vec3 neon=mix(vec3(.052,.84,1.),vec3(1.,.68,.19),.5+.5*cos(phase*.57));
  float flash=pow(max(0.,cos(phase*2.4+edge*5.)),18.);
  vec3 film=shift*(.011+.18*edge*edge+.069*flash);
  return rgb+fabric*film+neon*(.32+.44*led)*(seam*fabric+.16*metal+.19*fabric*pow(edge,4.));
 }
 // Separate geometry on piping, collar inlays and reflective patches.
 // The pulse travels in bind coordinates so its color follows the purchase.
 vec3 trim35(vec3 rgb,vec3 dye,vec3 p,float mask){
  float k=dot(p,vec3(6.1,4.3,3.3))-now34*.46;
  float peak=pow(max(0.,cos(6.283*k)),7.);
  vec3 color=dye/max(.09,max(max(dye.r,dye.g),dye.b));
  color=max(color,vec3(.035,.065,.083));
  return mix(rgb, .36*rgb+color*(.66+.36*cos(k*3.14)+.68*peak)+.25*peak,step(2.5,mask)*(1.-step(3.5,mask)));
 }
`;
const specular=`
 vec3 mirror35(vec3 base,vec3 normal,vec3 eye,float mask){
  if(mask<3.5)return base;
  vec3 r=reflect(-eye,normal);
  float line=smoothstep(.71,.99,cos(6.*r.y+1.42*r.x+.12));
  return base*(.69+.54*r.y)+vec3(.055,.074,.095)*(.57+.42*r.y)+vec3(.145*line);
 }
 vec3 reflect34(vec3 base,vec3 n,vec3 eye,float weight,float tier){
  vec3 r=reflect(-eye,n);
  float band=pow(abs(cos(r.y*4.8+r.x*.97)),12.);
  vec3 gleam=mix(vec3(.71,.81,.87),vec3(1.,.74,.39),step(.5,tier)*smoothstep(.035,.19,base.r-base.b));
  return mix(base,base*.64+gleam*(.24+.52*band+.14*r.y)+vec3(.12*band),weight);
 }
`;
export function finish34(material,item={},role='fabric',mesh){
 if(!material||material.userData?.finished34||role==='logo'||role==='protected')return material;
 const coast=!!material.uniforms?.clothTile;
 const metal=role==='hardware',t=tier34(item),luxury=t===2;
 const kind=surfaceKind34(item,role),s=surfaces34(kind);
 const tagged=!!mesh?.geometry?.attributes.dye34,rig=coast&&!!material.defines.CITY17;
 // Only procedural display materials are converted. Preserve the authored
 // albedo, normals, UV transforms and maps on imported PBR materials.
 if(material.isMeshLambertMaterial&&mesh){
  const old=material;
  material=mesh.material=new T.MeshStandardMaterial({color:old.color,vertexColors:old.vertexColors,side:old.side,map:old.map});
  const key=old.customProgramCacheKey();
  material.customProgramCacheKey=()=>key;material.onBeforeCompile=old.onBeforeCompile;old.dispose()
 }
 if(!material.isMeshStandardMaterial)return material;
 material.userData.finished34=kind;
 if(coast){
  material.uniforms.clothPalette.value=s.map;
  material.uniforms.clothTile.value.set([0,0,1,1]);
  material.bumpMap=s.bumpMap;material.roughnessMap=s.roughnessMap;material.bumpScale=s.bumpScale;
 }else if(mesh?.geometry?.attributes.uv&&!mesh.geometry.attributes.color){
  if(!material.map)material.map=s.map;
  if(!material.normalMap&&!material.bumpMap){material.bumpMap=s.bumpMap;material.bumpScale=s.bumpScale}
  material.roughnessMap??=s.roughnessMap
 }
 if(!material.userData.role34||!material.roughnessMap||material.roughnessMap===s.roughnessMap)material.roughness=s.roughness;
 if(!material.userData.role34||!material.metalnessMap)material.metalness=s.metalness;
 const key=material.customProgramCacheKey(),base=material.onBeforeCompile;
 const mode36=luxury&&role==='fabric'?item.bundle36:null;
 const cut35=!!mesh?.geometry?.userData.pawShop35;
 material.customProgramCacheKey=()=>key+'/34/'+[+coast,+tagged,+metal,+rig,+luxury,+cut35,mode36||'-'].join('');
 material.onBeforeCompile=function(shader,r){
  base.call(this,shader,r);
  const u=shader.uniforms;
  fabric36(u,mode36==='cosmic');
  u.tier34={value:t};u.now34=clock34;
  const varying='varying vec3 rest34;varying float mask34;\n'+(cut35?'varying vec2 pattern35;\n':'');
  let attr=tagged&&!shader.vertexShader.includes('attribute float dye34;')?'attribute float dye34;\n':'';
  const set=(cut35?'pattern35=uv*12.;':'')+'rest34=position;mask34='+(tagged?'dye34':metal?'1.':'0.')+';';
  shader.vertexShader=varying+attr+shader.vertexShader.replace('#include <project_vertex>',set+'\n#include <project_vertex>');
  let frag=varying+'uniform float tier34;\n'+specular+(luxury?radiance:'')+(mode36==='eva'?pressure36:mode36==='cosmic'?stellar36:'')+shader.fragmentShader;
  // Worn items already read the material's packed channels in coastOutfit.
  // Strap UVs follow arc length so threads keep a constant spacing on bends.
  if(!coast){
   u.warp34={value:s.map};u.relief34={value:s.bumpMap};
   frag='uniform sampler2D warp34,relief34;\n'+frag.replace('#include <roughnessmap_fragment>',`
    #include <roughnessmap_fragment>
    vec2 st34=${cut35?'pattern35':'vec2(rest34.x+.67*rest34.z,rest34.y-.32*rest34.z)*vec2(3.12,3.97)'};
    vec3 thread34=texture2D(warp34,st34).rgb;
    vec2 depth34=texture2D(relief34,st34).rg;
    diffuseColor.rgb*=mix(vec3(1.),thread34*1.12,1.-step(.5,mask34));
    roughnessFactor*=.75+.29*depth34.y;
   `).replace('#include <normal_fragment_maps>',`
    #include <normal_fragment_maps>
    vec2 g34=vec2(dFdx(depth34.x),dFdy(depth34.x));
    normal=normalize(normal+vec3(g34*.28,0.));
   `)
  }
  const fallback=rig&&!tagged?'(dye.a<.36?1.:0.)':'mask34';
  frag=frag.replace('#include <metalnessmap_fragment>',`
   #include <metalnessmap_fragment>
   float lock34=${fallback};
   float metal34=1.-step(.46,abs(lock34-1.));
   float fabric34=(1.-step(.5,lock34))${coast?'*step(.74,dye.a)*(1.-step(1.5,vMapUv.x))':''};
   roughnessFactor=mix(roughnessFactor,tier34>.5?.24:.49,metal34);
   metalnessFactor=mix(metalnessFactor,tier34>.5?.84:.42,metal34);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.94,.59,.22),.15*metal34*step(.5,tier34));
  `);
  // The avatar shader replaces the metalness-map include; inject at
  // the same point before normals and the physical BRDF are evaluated.
  shader.fragmentShader=frag.replace('#include <opaque_fragment>',`
   vec3 eye34=normalize(vViewPosition);
   outgoingLight=reflect34(outgoingLight,normal,eye34,metal34,tier34);
   outgoingLight=mirror35(outgoingLight,normal,eye34,mask34);
   ${luxury?`
    float side34=1.-min(1.,abs(dot(normal,eye34)));
    ${mode36?`outgoingLight=space36(outgoingLight,diffuseColor.rgb,rest34,mask34,side34${mode36==='eva'?',eye34,normal':''});`:`
    float pipe34=0.;
    outgoingLight=shimmer34(outgoingLight,rest34,side34,pipe34,metal34,fabric34);
    outgoingLight=trim35(outgoingLight,diffuseColor.rgb,rest34,mask34);
    `}
   `:''}
   #include <opaque_fragment>`)
 };
 if(luxury){track(material);if(role==='fabric'&&mode36!=='eva')sparks34(mesh,item)}
 material.needsUpdate=true;
 return material
}
// Packed and fallback dogs use custom skin shaders. Retain their exact bone
// matrices and pattern logic while sharing the physical surface samples.
export function skinFinish34(mat,item,mesh,kind='webbing',uv='tex',norm='N'){
 if(!mat||mat.userData.finished34)return mat;
 mat.userData.finished34=kind;
 const s=surfaces34(kind),luxury=tier34(item)===2;
 Object.assign(mat.uniforms,{warp34:{value:s.map},relief34:{value:s.bumpMap},now34:clock34,
  satin34:{value:s.roughness},metal34:{value:s.metalness},tier34:{value:tier34(item)}});
 const f=mat.fragmentShader,i=f.lastIndexOf('}');
 mat.fragmentShader='uniform sampler2D warp34,relief34;uniform float satin34,metal34,tier34;\n'+specular+
  (luxury?radiance:'')+f.slice(0,i)+`
  vec2 tile34=(${uv})*vec2(1.43,4.);
  vec2 src34=texture2D(relief34,tile34).rg;
  vec2 grad34=vec2(dFdx(src34.x),dFdy(src34.x));
  vec3 unit34=normalize(${norm}+vec3(grad34*.31,.00001));
  float edge34=1.-min(1.,abs(unit34.z));
  float shine34=pow(max(0.,dot(unit34,normalize(vec3(.3,.57,.92)))),mix(82.,7.,satin34*src34.g));
  vec3 value34=gl_FragColor.rgb*(.69+.34*texture2D(warp34,tile34).rgb);
  value34+=vec3(shine34*(.046+.21*(1.-satin34))+.067*edge34*edge34);
  value34=reflect34(value34,unit34,vec3(0.,0.,1.),metal34,tier34);
  ${luxury?'value34=shimmer34(value34,vec3(tile34*.11,.2),edge34,1.-smoothstep(.026,.069,abs(abs(('+uv+').x)-.91)),metal34,1.-metal34);':''}
  gl_FragColor.rgb=value34;
  `+f.slice(i);
 if(luxury){track(mat);sparks34(mesh,item)}
 mat.needsUpdate=true;
 return mat
}

// The wall batches have no garment UVs. Pack the sampler set down to two
// atlas lookups per fragment, regardless of the number of different cuts.
// Duplicate edge texels form a gutter, keeping mipmaps off adjacent swatches.
let shelfTextures;
function shelfAtlas(){
 if(shelfTextures)return shelfTextures;
 const stride=128,gutter=4,side=4*stride;
 const atlas=['map','bumpMap'].map((key,j)=>{
  const c=document.createElement('canvas');c.width=c.height=side;
  const ctx=c.getContext('2d',{alpha:false});
  for(let i=0;i<kinds34.length;i++){
   const im=surfaces34(kinds34[i])[key].image;
   const x=stride*(i%4),y=stride*(i>>2),w=stride-2*gutter;
   ctx.save();ctx.beginPath();ctx.rect(x,y,stride,stride);ctx.clip();
   for(const a of [-1,0,1])for(const b of [-1,0,1])ctx.drawImage(im,x+gutter+a*w,y+gutter+b*w,w,w);
   ctx.restore()
  }
  const t=new T.CanvasTexture(c);
  t.flipY=false;t.name='Showroom '+key;t.userData.shared34=true;
  if(!j)t.colorSpace=T.SRGBColorSpace;
  return t
 });
 return shelfTextures=atlas
}
export function shelf34(mat){
 const base=mat.onBeforeCompile;
 mat.onBeforeCompile=function(shader,renderer){
  const [tone,bump]=shelfAtlas();
  base.call(this,shader,renderer);
  Object.assign(shader.uniforms,{loom34:{value:tone},matte34:{value:bump},now34:clock34});
  const vars='varying vec3 lot34;varying vec3 clothPos34;\n';
  shader.vertexShader=vars+'attribute vec3 finish34;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   lot34=finish34;clothPos34=position;
  `);
  shader.fragmentShader=vars+radiance+specular+'uniform sampler2D loom34,matte34;\n'+shader.fragmentShader
  .replace('#include <roughnessmap_fragment>',`
    #include <roughnessmap_fragment>
    float sw34=floor(lot34.x+.5);
    vec2 board34=vec2(clothPos34.x+.67*clothPos34.z,clothPos34.y-.24*clothPos34.z)*3.39;
    vec2 sample34=.25*(vec2(mod(sw34,4.),floor(sw34*.25))+.03125+.9375*(1.-abs(2.*fract(board34*.5)-1.)));
    float metal34=1.-step(.46,abs(lot34.z-1.));
    float fabric34=1.-step(.5,lot34.z);
    vec2 stamp34=texture2D(matte34,sample34).rg;
    vec3 tex34=texture2D(loom34,sample34).rgb;
    diffuseColor.rgb*=mix(vec3(1.),tex34*1.11,fabric34);
    roughnessFactor=mix(.67+.25*stamp34.y,.33,metal34);
  `)
  .replace('#include <metalnessmap_fragment>',`
   #include <metalnessmap_fragment>
   metalnessFactor=.68*metal34;
  `)
  .replace('#include <normal_fragment_maps>',`
   #include <normal_fragment_maps>
   normal=normalize(normal+.16*vec3(dFdx(stamp34.r),dFdy(stamp34.r),0.));
  `)
  .replace('#include <opaque_fragment>',`
   vec3 eye34=normalize(vViewPosition);
   outgoingLight=reflect34(outgoingLight,normal,eye34,metal34,lot34.y);
   outgoingLight=mirror35(outgoingLight,normal,eye34,lot34.z);
   if(lot34.y>1.5){
    float edge34=1.-min(1.,abs(dot(normal,eye34)));
    outgoingLight=shimmer34(outgoingLight,clothPos34,edge34,0.,metal34,fabric34);
    outgoingLight=trim35(outgoingLight,diffuseColor.rgb,clothPos34,lot34.z);
   }
   #include <opaque_fragment>
  `)
 };
 track(mat)
}
