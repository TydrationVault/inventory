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
const beardTypes737=['beard','none','stubble','mustache','goatee','soulpatch','circle','chinstrap','sideburns','trimmed'];
const beardId737=key=>Math.max(0,beardTypes737.indexOf(key));
// Sample the unedited mesh so a jaw or mouth adjustment never moves the
// beard line off the lips, even when a saved shape is reopened.
const beard737=`
 uniform int groom737;
 float shave737=0.;
 float hill737(float v,float a,float b,float c,float d){
  return smoothstep(a,b,v)*(1.-smoothstep(c,d,v));
 }
 float wobble737(vec3 p){
  p=fract(p*.1031);
  p+=dot(p,p.yzx+33.33);
  return fract((p.x+p.y)*p.z)-.5;
 }
 // Work in scan millimetres. The original pigment and its own brushwork
 // remain in every area of the selected cut. Feather at individual edges.
 vec3 style737(vec3 stock,vec3 beardDye,inout vec4 m){
  vec3 p=temple111*1000.;
  float x=abs(p.x),y=p.y,z=p.z;
  if(groom737==0||tintRest705.y>1.655)return stock+beardDye;
  if(x>74.||y<1523.||y>1646.||z< -25.)return stock;

  float root=smoothstep(-21.,-10.,z)*(1.-smoothstep(1610.,1619.,y)*smoothstep(52.,63.,x)*(1.-smoothstep(9.,15.,z)));
  root*=smoothstep(1528.,1537.,y);
  float cheek=smoothstep(14.,27.,x)*(1.-smoothstep(1606.+.82*(x-37.),1627.+.63*(x-37.),y));
  float under=(1.-smoothstep(1583.,1593.,y))*smoothstep(2.,24.,z);
  float upper=hill737(y+max(0.,x-12.)*.15,1598.,1601.,1612.,1619.)*(1.-smoothstep(35.,45.,x))*smoothstep(40.,56.,z);
  upper*=1.-smoothstep(1610.,1616.,y)*(1.-smoothstep(12.,19.,x));
  float region=max(min(root,cheek),max(under,upper));
  float beside=smoothstep(18.,33.,x)*hill737(y,1582.,1591.,1608.,1624.)*(1.-smoothstep(45.,53.,x));
  region=max(region,beside)*hill737(y,1523.,1541.,1634.,1646.);
  if(region<.0001)return stock;
  float n=wobble737(floor(p*1.95));
  float edge=1.-smoothstep(62.,71.,x)*(1.-smoothstep(-7.,2.,z));
  float hair=region*edge*(1.-smoothstep(71.,74.,x));
  float lip=1.-smoothstep(.84,1.19,length(vec2(x/34.,(y-1594.5)/7.55)));
  lip*=1.-smoothstep(20.,33.,x)*smoothstep(1593.,1598.,y);
  hair*=1.-lip;
  float keep=0.;
  float face=smoothstep(47.,63.,z);
  float q=y+1.1*n;
  float mustache=face*hill737(q+.12*max(0.,x-16.),1597.,1601.,1617.,1621.)*(1.-smoothstep(34.,38.,x+n));
  float goatee=smoothstep(29.,50.,z)*(1.-smoothstep(17.,23.,x+n))*(1.-smoothstep(1574.,1580.,q));
  float jaw=1.-smoothstep(1555.,1561.,q-.88*max(0.,x-8.));
  float burns=smoothstep(49.,59.,x)*(1.-smoothstep(9.,21.,z+n))*smoothstep(1592.+.3*z,1598.+.3*z,q);
  if(groom737==2)keep=.34+.26*n;
  if(groom737==3)keep=mustache;
  if(groom737==4)keep=goatee;
  if(groom737==5)keep=face*hill737(q,1567.,1573.,1585.,1590.)*(1.-smoothstep(4.,10.,x+n));
  if(groom737==6)keep=max(mustache,smoothstep(36.,54.,z)*(1.-smoothstep(35.,40.,x+n+.1*max(0.,1589.-q))));
  if(groom737==7)keep=max(jaw,1.-smoothstep(5.,11.,z+n));
  if(groom737==8)keep=burns;
  if(groom737==9)keep=max(max(mustache,burns),1.-smoothstep(1572.,1579.,q-.71*max(0.,x-7.)));
  float cover=hair*(1.-keep);
  stock+=beardDye*clamp(keep*4.,0.,1.);
  // Match the warm cheek, upper lip, cooler chin and neck gradients of
  // this particular scan, retaining the per-wearer linear skin dye.
  float jawlight=smoothstep(1529.,1566.,y);
  float low=1.-smoothstep(1540.,1556.,y);
  float shadow=1.-.10*(1.-smoothstep(14.,48.,z))-.12*low;
  shadow-=.15*hill737(x,29.,33.,35.,43.)*hill737(y,1583.,1597.,1599.,1610.);
  float warm=hill737(y,1578.,1590.,1605.,1630.)*smoothstep(26.,52.,x);
  vec3 bare=mix(vec3(.795,.353,.215),vec3(.884,.423,.275),jawlight)*shadow;
  bare.gb-=vec2(.010,.006)*warm;
  // Recover the lip valley and shallow depression under the lower lip.
  float beardline=hill737(y,1573.,1582.,1585.,1589.)*(1.-smoothstep(0.,19.,x));
  float lipline=hill737(y,1599.,1604.,1615.,1619.)*(1.-smoothstep(3.,17.,x));
  float groove=hill737(y,1599.,1605.,1609.,1615.)*(1.-smoothstep(0.,6.,x));
  float chin=hill737(y,1545.,1557.,1564.,1579.)*(1.-smoothstep(0.,27.,x));
  bare*=1.-.25*beardline-.15*lipline-.076*groove+.033*chin;
  bare*=1.+.032*n+.012*wobble737(floor(p*1.65));
  vec3 tone=mix(vec3(dot(bare,vec3(.30,.60,.10))/.515),bare/vec3(.866,.384,.249),.56);
  bare=mix(bare,min(vec3(1.),tintSkin705.rgb*tone),tintSkin705.a);
  if(lip>0.&&tintSkin705.a>0.){
   float melanin=1.-smoothstep(.05,.31,dot(tintSkin705.rgb,vec3(.3,.6,.1)));
   stock=mix(stock,stock*vec3(.44,.28,.27)+tintSkin705.rgb*.12,.93*melanin*lip);
  }
  m.r=mix(m.r,1.,cover);m.gb*=1.-cover;
  shave737=cover;
  return mix(stock,bare,cover);
 }
`;

// A lock is visible twice in the scan, once on the hanging curl and
// again on the skin below it. Restore only the projection on the skin.
// Work before tint, from the shared bind surface, so the real curl and
// the wearer's own skin, brow and hair colours remain independent.
function forehead111(far){
 return `
 varying vec3 temple111;
 float restored111=0.;
 float brush129=0.;
 vec3 portrait111(vec3 c,inout vec4 m){
  vec3 p=temple111*1000.;
  // Recover the side part's continuous hair pigment where the skin
  // island below the helix bled into the rear hairline of the atlas.
  if(p.y>1624.&&p.y<1679.&&p.z< -43.&&abs(p.x)>54.){
   float root=smoothstep(54.,65.,abs(p.x))*smoothstep(1624.,1641.,p.y)
     *(1.-smoothstep(1660.,1679.,p.y))*(1.-smoothstep(-55.,-43.,p.z));
   float leak=root*smoothstep(.12,.39,c.r);
   m=mix(m,vec4(0.,1.,0.,1.),leak);
   c=mix(c,vec3(.065,.025,.012),leak);
  }
  // The fused hair and its extensions should keep the texture's
  // original contrast and soft highlights even with dark dyes.
  float crown=smoothstep(1663.,1702.,p.y);
  float cap=max(crown,smoothstep(1593.,1654.,p.y)*(1.-smoothstep(-80.,-38.,p.z)));
  brush129=max(smoothstep(1724.,1736.,p.y),cap*max(m.g,1.-smoothstep(.11,.24,c.r)));
  ${far?'':`if(brush129>.01){
   // The scan has coarse grooves and painted highlights. Keep the
   // underlying variation, soften the baked ridges and use scene light.
   vec3 soft=textureLod(map,vMapUv,2.16).rgb;
   c=mix(c,soft,brush129*.72*(1.-smoothstep(.18,.42,soft.r)));
  }`}
  // The old scan baked a dark hair shadow directly into the UVs of
  // the rear helix and classified that shadow as scalp hair. Repair
  // its pigment on the immutable ear rim before applying any user dye.
  if(p.y>1601.&&p.y<1667.&&abs(p.x)>62.&&p.z< -7.&&p.z> -48.){
   float rear=1.-smoothstep(-35.,-26.,p.z);
   float edge=smoothstep(68.-6.*rear,73.-4.*rear,abs(p.x))*smoothstep(1601.,1619.,p.y)
     *(1.-smoothstep(1658.,1666.,p.y))*smoothstep(-46.,-41.,p.z)*(1.-smoothstep(-15.,-7.,p.z));
   float arc=1.-smoothstep(2.,6.,abs(p.y-1663.+.025*(p.z+21.)*(p.z+21.)));
   arc*=smoothstep(70.,77.,abs(p.x))*smoothstep(-40.,-30.,p.z)*(1.-smoothstep(-17.,-8.,p.z));
   float shade=max(edge,arc)*(1.-smoothstep(.33,.79,c.r));
   m=mix(m,vec4(1.,0.,0.,1.),shade);
   restored111=shade*.94;
   c=mix(c,vec3(.68,.255,.172)*(.87+.38*c.r),shade);
  }
  if(p.y<1689.||p.y>1736.||p.z<13.||p.z>70.)return c;
  // The opposite side has two light slivers crossing the darker
  // temple strands. Match the neighbouring fibre before hair tint.
  if(p.x>42.&&p.z<32.){
   float fibre=smoothstep(1697.,1704.,p.y)*(1.-smoothstep(1731.,1736.,p.y))*
    smoothstep(42.,48.,p.x)*(1.-smoothstep(63.,68.,p.x))*
    smoothstep(13.,19.,p.z)*(1.-smoothstep(25.,32.,p.z))*smoothstep(.09,.31,c.r);
   m=mix(m,vec4(0.,1.,0.,1.),fibre);
   return mix(c,vec3(.049,.020,.010)*(.91+.17*sin(p.y*2.+p.x)),fibre);
  }
  if(p.y>1726.&&p.x< -11.&&p.x> -29.&&p.z<60.){
   float curl=smoothstep(1726.,1729.,p.y)*(1.-smoothstep(1732.,1736.,p.y))*
    (1.-smoothstep(5.,9.,abs(p.x+20.)))*smoothstep(46.,50.,p.z)*
    (1.-smoothstep(55.,60.,p.z))*smoothstep(.05,.24,c.r);
   m=mix(m,vec4(0.,1.,0.,1.),curl);
   c=mix(c,vec3(.038,.014,.007),curl);
  }
  if(p.x< -52.||p.x>0.||p.z<40.)return c;
  vec2 q=vMapUv*2048.;
  vec2 mask=abs((q-${far?'vec2(2009.,42.)':'vec2(1777.,26.)'})/${far?'vec2(16.,16.)':'vec2(17.,15.)'});
  float lock=1.-smoothstep(.81,1.,max(mask.x,mask.y));
  float edge=smoothstep(1715.,1720.,p.y)*(1.-smoothstep(1726.,1728.,p.y))*
   (1.-smoothstep(5.,12.,abs(p.x+20.)))*smoothstep(43.,47.,p.z)*(1.-smoothstep(53.,57.,p.z));
  float line=p.y-.54*(p.x+42.);
  float tip=smoothstep(1702.,1707.,line)*(1.-smoothstep(1710.,1714.,line))*
   (1.-smoothstep(5.,10.,abs(p.x+41.)))*smoothstep(40.,45.,p.z)*(1.-smoothstep(51.,55.,p.z));
  restored111=max(tip,max(lock,edge));
  if(restored111<=0.)return c;
  vec2 donor=${far?'vec2(2006.,19.)+vec2(.51,.52)*(q-vec2(2009.,42.))':
   'vec2(1797.,28.)+vec2(.29,.75)*(q-vec2(1777.,26.))'};
  if(edge>lock)donor=${far?'vec2(2014.,18.)':'vec2(1762.,13.)'}+vec2(p.y-1722.,p.x+20.)*.47;
  if(tip>lock)donor=${far?'vec2(2018.,15.)':'vec2(1767.,42.)'}+vec2(line-1707.,p.x+41.)*.5;
  vec3 clear=textureLod(map,donor/2048.,0.).rgb;
  m=mix(m,vec4(1.,0.,0.,1.),restored111);
  return mix(c,clear*(1.-.21*edge-.12*tip),restored111);
 }
 `
}

function shader(female,extension,detail,groom){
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
 ${groom?beard737:''}
 vec3 pigment705(vec3 c,vec4 dye,float factor,float amount){
  return (min(vec3(1.),dye.rgb*factor)-c)*(dye.a*amount);
 }
 vec3 color705(vec3 c){
  ${extension?'':`vec4 m=texture2D(tintMask705,vMapUv);
  ${female?'':'c=portrait111(c,m);'}`}
  float value=dot(c,vec3(.30,.60,.10));
  float sheen=clamp(sqrt(value/${hair}),.17,2.4);
  ${female?'':`sheen=mix(sheen,clamp(sheen*(.94+.06*sheen),.21,2.59),${extension?'1.':'brush129'});`}
  ${extension?`
  return c+pigment705(c,tintHair705,sheen,1.);`:`
  // Skin, scalp hair, facial hair, inverse iris. Region boundaries are
  // baked in UV space from the original bind surface, before animation.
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
  ${groom?'vec3 beardDye737=':'result+='}pigment705(c,face,clamp(sqrt(value/.064),.20,1.60),m.b);
  result+=pigment705(c,tintEye705,clamp(sqrt(value/${female?'.085':'.043'}),.23,.92),iris);
  ${groom?'result=style737(result,beardDye737,m);':''}
  ${detail?skinDetails(female):''}
  return max(vec3(0.),result);`}
 }
 `
}

export async function applyColors({THREE:T,man,group,body,far=false,signal,edit705=false,texture},spec={}){
 const female=body==='female';
 const detail=edit705||detailKeys.some(k=>strength(spec[k])>0);
 const groomed=!female&&(edit705||beardId737(spec.facial)>0);
 const neutral=!detail&&!groomed&&!fields.some(k=>valid(spec[k])&&(!female||k!=='beardColor'));
 if(neutral&&female)return null;
 signal?.throwIfAborted?.();
 const mask=neutral?null:await acquire(T,female?'female':'male',far,signal,texture);
 const colors=fields.map(()=>new Float32Array(4));
 const [skin,hair,brow,beard,eye]=colors;
 const uniforms={tintMask705:{value:mask?.texture},tintHair705:{value:hair},tintSkin705:{value:skin},
  tintBrow705:{value:brow},tintBeard705:{value:beard},tintEye705:{value:eye}};
 if(groomed)uniforms.groom737={value:0};
 const patches=[];
 let stamp;
 if(detail){
  uniforms.tintDetails={value:new Float32Array(3)};
  uniforms.detailMap={value:null}
 }
 let done=false;
 function patch(mesh,extension){
  const src=mesh.material,mat=src.clone(),key=src.customProgramCacheKey();
  const groom=groomed&&!extension;
  const portrait=!female&&!extension;
  const code=(portrait?forehead111(far):'')+(neutral?
   'vec3 color705(vec3 c){vec4 m=vec4(0.);return portrait111(c,m);}':shader(female,extension,detail,groom));
  const before=src.onBeforeCompile;
  mat.customProgramCacheKey=()=>key+'/pigment705/'+Number(female)+'/'+Number(extension)+(detail?'/details1':'')+(groom?'/groom737':'')+(portrait?'/temple111/'+Number(far)+'/'+Number(neutral):'');
  mat.onBeforeCompile=function(s,r){
   // Cuff and earring extensions need to know whether this shader actually has a skin tint.
   if(!neutral)Object.assign(s.uniforms,uniforms);
   before.call(this,s,r);
   if(portrait){
    s.vertexShader='attribute vec3 groomRest737;varying vec3 temple111;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n temple111=groomRest737;');
    s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>','vec3 natural111=normal;\n #include <normal_fragment_maps>\n float soften129=max(restored111,brush129*.43); if(soften129>0.)normal=normalize(mix(normal,natural111,soften129)); roughnessFactor=mix(roughnessFactor,clamp(roughnessFactor*.89,.56,.77),brush129);')
   }
   if(!extension)s.vertexShader='varying vec3 tintRest705;\n'+s.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\n tintRest705=position;');
   if(groom){
    s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>', 'vec3 soft737=normal;\n #include <normal_fragment_maps>\n if(shave737>0.){normal=normalize(mix(normal,soft737,.72*shave737));roughnessFactor=mix(roughnessFactor,.68,shave737);}');
   }
   s.fragmentShader=s.fragmentShader.replace(/void\s+main\s*\(\s*\)\s*\{/,code+'\nvoid main() {')
    .replace('#include <map_fragment>','#include <map_fragment>\n diffuseColor.rgb=color705(diffuseColor.rgb);')
  };
  patches.push([mesh,src,mat]);mesh.material=mat
 }
 const color=new T.Color();
 function set(next={}){
  if(done)return;
  if(groomed)uniforms.groom737.value=beardId737(next.facial);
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
  stamp?.release();mask?.release()
 }
 try{
  patch(man,false);
  if(!female&&!neutral){
   const extension=group.getObjectByName('Brushed waves');
   if(extension)patch(extension,true)
  }
  set(spec);
  return {set,dispose,mask123:mask?.texture}
 }catch(err){dispose();throw err}
}
// Brush only the extreme tips of the stock male crown into the
// surrounding locks once at GLB decode. The side part is asymmetric.
// Locked scalp vertices, UV splits and facial landmarks stay registered.
export function groomCrown129(geometry){
 const {position:p,normal:n,tangent:t}=geometry.attributes;
 for(let i=0;i<p.count;i++){
  const y=1000*p.getY(i);
  if(y<=1718)continue;
  const x=1000*p.getX(i)+3,z=1000*p.getZ(i)-5;
  // Smooth lower limit keeps the comb off the face and prevents
  // inversion along steep locks. All lengths are in scan millimetres.
  const soft=59-.0058*x*x-.0037*z*z, w=Math.sqrt(soft*soft+24);
  const peak=y-1718-.5*(soft+w);
  if(peak<=0)continue;
  const r=peak/(peak+12),slope=r*(2-r),edge=.5*(1+soft/w);
  p.setY(i,.001*(y-r*peak));
  // Inverse transpose of the local comb so the highlight follows the crest.
  const gx=.0116*x*slope*edge,gz=.0074*z*slope*edge;
  const Y=n.getY(i)/(1-slope),X=n.getX(i)+gx*Y,Z=n.getZ(i)+gz*Y;
  const length=Math.sqrt(X*X+Y*Y+Z*Z)||1;
  n.setXYZ(i,X/length,Y/length,Z/length);
  if(t){
   // Only the near GLB carries an explicit normal-map tangent frame.
   const a=t.getX(i),c=t.getZ(i),b=(1-slope)*t.getY(i)-gx*a-gz*c;
   const len=Math.sqrt(a*a+b*b+c*c)||1;
   t.setXYZ(i,a/len,b/len,c/len)
  }
 }
 geometry.setAttribute('groomRest737',p);
}
