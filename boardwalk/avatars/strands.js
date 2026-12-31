// Textured hair guides are authored in the male character's millimetre bind space.
// Their sweeps share a mesh by cut and density. Only loose ends receive inertia.
const clamp=(v,lo=0,hi=1)=>Math.max(lo,Math.min(hi,v));
const caches=new Map();
const clippers=`
 varying vec3 clipRest;
 void shorten(inout vec3 point){
  vec3 p=point*1000.;
  clipRest=p;
  if(p.y<1548.)return;
  float a=abs(p.x),y=p.y,z=p.z;
  float side=smoothstep(1637.,1681.,y)*smoothstep(38.,68.,a);
  side*=smoothstep(-115.,-58.,z)*(1.-smoothstep(29.,57.,z));
  float limit=74.-.19*max(0.,z)-.0045*pow(max(0.,y-1707.),2.);
  p.x-=sign(p.x)*side*.93*max(0.,a-limit);
  float nape=(1.-smoothstep(-101.,-49.,z))*smoothstep(1584.,1638.,y);
  float curl=.0052*pow(max(0.,1670.-y),2.);
  p.z+=nape*.84*max(0.,-z-115.+.0041*a*a+.0031*pow(max(0.,y-1690.),2.)+curl);
  float lobe=(1.-smoothstep(-61.,-36.,z))*smoothstep(1554.,1591.,y)*(1.-smoothstep(1590.,1645.,y));
  p.z+=lobe*.59*max(0.,-p.z-61.+.0052*a*a);
  p.x-=lobe*.083*p.x;
  float front=smoothstep(37.,75.,z)*smoothstep(1687.,1723.,y);
  p.z-=front*24.;
  p.x-=.12*front*p.x;
  float hook=smoothstep(1689.,1698.,y)*(1.-smoothstep(1704.,1716.,y));
  p.y+=hook*(1.-smoothstep(6.,21.,abs(p.x+22.)))*smoothstep(54.,64.,z)*15.;
  p.y-=smoothstep(1703.,1795.,y)*(22.+smoothstep(-112.,-55.,z)*10.);
  point=p*.001;
 }
`;
const taperShader=`
 varying vec3 clipRest;
 uniform vec4 clipSkin;
 uniform vec4 clipColor;
 float fadeBlend=0.;
 vec3 lowFade(vec3 c){
  vec3 p=clipRest;
  if(p.y<1550.||p.y>1750.)return c;
  float x=abs(p.x),y=p.y,z=p.z;
  // Follow the rim of the ear down to a lower, rounded nape.
  float ear=smoothstep(1592.,1625.,y)*smoothstep(53.,67.,x)*(1.-smoothstep(27.,42.,z));
  float back=(1.-smoothstep(-45.,-23.,z))*smoothstep(1550.,1584.,y);
  float overlap=max(ear,back);
  if(overlap<.001)return c;
  float y0=1658.-48.*smoothstep(32.,88.,-z)-.011*pow(max(0.,z+11.),2.);
  float cut=clamp((y-y0)*.020+.04,0.,1.);
  vec3 stock=texture2D(map,vMapUv).rgb;
  float pigment=max(1.-smoothstep(.125,.39,dot(stock,vec3(.3,.6,.1))),back);
  float collar=(1.-smoothstep(1600.,1620.,y))*smoothstep(1575.,1590.,y)*(1.-smoothstep(-31.,-18.,z));
  pigment=max(pigment,collar);
  overlap=max(overlap,collar);
  vec3 t=vec3(x,y*.76,z);
  vec3 q=fract(floor(t*2.35)*.1031);q+=dot(q,q.yzx+33.33);
  float fibre=fract((q.x+q.y)*q.z)-.5;
  float lengthAt=clamp(cut+.094*fibre,.0,1.);
  vec3 skin=mix(vec3(.81,.368,.226),clipSkin.rgb*.95,clipSkin.a);
  skin*=1.+.053*fibre;
  vec3 dye=mix(vec3(.066,.024,.010),clipColor.rgb,clipColor.a);
  float broken=.78+.042*sin(1.7*z+.26*y)+.06*cos(1.5*x-.37*y)+.51*fibre;
  float blend=smoothstep(.0,.97,lengthAt)*.90+.10+.069*fibre;
  vec3 under=mix(skin,dye*broken,blend*mix(1.,smoothstep(1584.,1613.,y),back));
  float feather=1.-smoothstep(y0+31.,y0+68.,y);
  fadeBlend=clamp(feather*overlap*pigment,0.,1.);
  // The fused body stores dark baked occlusion beneath the original
  // sideburn. Feather its edge only where the new clip exposes skin.
  float brow = smoothstep(1615.,1628.,y)*(1.-smoothstep(1667.,1692.,y));
  float rim = 15.8 + .005*pow(max(0.,y-1653.),2.) + .020*pow(max(0.,1638.-y),2.);
  float contour = (1.-smoothstep(2.6,9.7,abs(z-rim))) * smoothstep(55.,63.,x);
  float bridge = brow*contour*(1.-smoothstep(.12,.74,cut));
  vec3 edgeSkin = mix(vec3(.795,.367,.22),clipSkin.rgb*.925,clipSkin.a);
  vec3 corrected=mix(c,under,fadeBlend);
  // Fade at the scan's original top-of-ear junction blends from hair
  // to scalp to skin. The stock face otherwise leaks color from an
  // unrelated part of the UV atlas under bright dye and darker skin.
  float high=smoothstep(1619.,1636.,y)*(1.-smoothstep(1684.,1697.,y));
  float frontEdge=16.1+.017*pow(max(0.,1636.-y),2.)+.005*pow(max(0.,y-1652.),2.);
  float margin=high*smoothstep(52.,61.,x)*(1.-smoothstep(3.,11.,abs(z-frontEdge)));
  float ink=1.-smoothstep(-2.,6.,z-frontEdge);
  vec3 seam=mix(edgeSkin,under,ink);
  corrected=mix(corrected,seam,margin*clipSkin.a*.95);
  float cap=smoothstep(1643.,1652.,y)*(1.-smoothstep(1660.,1669.,y));
  cap*=smoothstep(67.,74.,x)*(1.-smoothstep(77.,84.,x))*(1.-smoothstep(13.,24.,abs(z+21.)));
  corrected=mix(corrected,skin,.67*cap*clipSkin.a);
  vec3 shadow=mix(under,edgeSkin,.5);
  corrected=mix(corrected,shadow,bridge*.33*clipSkin.a);
  return mix(corrected,edgeSkin*(.971+.044*fibre),bridge*(.91-.78*clipSkin.a));
 }
`;
function hairline(man,cut){
 const src=man.material,mat=src.clone(),before=src.onBeforeCompile,key=src.customProgramCacheKey();
 mat.onBeforeCompile=function(s,r){
  before.call(this,s,r);
  const clear=new Float32Array(4);
  s.uniforms.clipSkin={get value(){return s.uniforms.tintSkin705?.value||clear}};
  s.uniforms.clipColor={get value(){return s.uniforms.tintHair705?.value||clear}};
  s.vertexShader=(cut.clippers||clippers)+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n shorten(transformed);');
  s.fragmentShader=s.fragmentShader.replace(/void\s+main\s*\(\s*\)\s*\{/,(cut.fade||taperShader)+'\nvoid main() {')
   .replace('#include <map_fragment>','#include <map_fragment>\n diffuseColor.rgb=lowFade(diffuseColor.rgb);')
   .replace('#include <normal_fragment_maps>','vec3 baseNormalClip=normal;\n #include <normal_fragment_maps>\n normal=normalize(mix(normal,baseNormalClip,fadeBlend));')
 };
 mat.customProgramCacheKey=()=>key+'/maleHair/'+cut.style;
 man.material=mat;
 return ()=>{if(man.material===mat)man.material=src;mat.dispose()}
}
function tuftMap(T,random){
 const n=384,h=192,pixels=new Uint8Array(n*h*4),lane=Array.from({length:n},(_,x)=>
  .66+random()*.64+.15*Math.cos(x*.25)+.08*Math.sin(x*.103)+.12*Math.cos(x*1.8));
 for(let y=0;y<h;y++)for(let x=0;x<n;x++){
  const u=x/n,v=y/h;
  const shift=2.6*Math.sin(9*v+13*u)+1.7*Math.cos(14*v+31*u);
  const a=lane[(n+x+Math.round(shift))%n]+(random()-.5)*.32;
  const c=a*(1+.14*Math.sin(17*v+18*u)+.10*Math.cos(8*v-23*u)),i=(x+y*n)*4;
  pixels[i]=72*c;pixels[i+1]=42*c;pixels[i+2]=25*c;pixels[i+3]=255
 }
 const map=new T.DataTexture(pixels,n,h);
 map.colorSpace=T.SRGBColorSpace;map.generateMipmaps=true;
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;
 map.anisotropy=4;map.needsUpdate=true;
 return map
}
function sculpt(T,far,{guides,seed=43243,length=0,amplitude=1}){
 function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const {sin,cos,abs,PI}=Math,V=(...args)=>new T.Vector3(...args);
 const coords=[],idx=[],uv=[],color=[],swing=[],lift=[],trail=[];
 function curl(knots,width,depth,side,light,detail=false,settings={}){
  const phase=rand()*PI*2,u0=.36*rand(),turn=rand()-.5;
  if(far&&(detail||settings.noFar))return;
  const path=new T.CatmullRomCurve3(knots.map(pt=>V(...pt)),false,'centripetal');
  const steps=far?(settings.far||4):(settings.steps||(detail?6:9)),sides=far?(settings.farSides||4):(settings.sides||(detail?4:8)),start=coords.length/3;
  const across=V(),norm=V(),up=V();
  for(let k=0;k<=steps;k++){
   const t=k/steps,p=path.getPoint(t),tangent=path.getTangent(t);
   if(k===0){
    norm.set(p.x,(p.y-1670)*1.2,p.z+22).normalize();
    across.crossVectors(norm,tangent).normalize()
   }
   across.addScaledVector(tangent,-across.dot(tangent)).normalize();
   const horiz=across.clone().applyAxisAngle(tangent,turn*(.32+1.45*t)+.24*sin(phase+5*t));
   up.crossVectors(tangent,horiz).normalize();
   const w=settings.width?settings.width(t):(.43+.67*sin(PI*t))*(1-.988*t*t*t);
   const weight=t*t*(side?.36:1)*amplitude;
   for(let j=0;j<=sides;j++){
    const f=j/sides,a=f*PI*2-PI,groove=1+.086*sin(4*a+phase+t*2.11)+.072*cos(3*a+phase);
    const q=p.clone().addScaledVector(horiz,width*sin(a)*w).addScaledVector(up,depth*cos(a)*groove*w);
    coords.push(q.x*.001,q.y*.001,q.z*.001);uv.push(u0+(.16+.39*clamp(width/14))*f,t);
    const l=light*(.75+.23*cos(a)+.06*cos(6*t+phase)+.073*sin(3*a+phase))*(.81+.22*sin(3.1*t));
    color.push(l,l,l);
    if(!far){
     const tip=length?clamp((1640-q.y)/length)**1.58:0;
     swing.push(.0016*weight*cos(phase)+.015*tip,.0017*weight,.0012*weight*sin(phase));
     if(length){
      lift.push(.002*tip*sin(phase),.014*tip,-.004*tip);
      trail.push(.003*tip*cos(phase),.003*tip,-.014*tip)
     }
    }
    if(k<steps&&j<sides){
     const v=start+k*(sides+1)+j,next=v+sides+1;
     idx.push(v,next,v+1,v+1,next,next+1)
    }
   }
  }
 }
 function surface(points,faces){
  const start=coords.length/3;
  for(const [x,y,z,u,v,l] of points){
   coords.push(x*.001,y*.001,z*.001);uv.push(u,v);color.push(l,l,l);
   if(!far){swing.push(0,0,0);if(length){lift.push(0,0,0);trail.push(0,0,0)}}
  }
  for(const face of faces)idx.push(face+start)
 }
 guides({T,far,rand,curl,V,surface});
 const g=new T.BufferGeometry(),attr=a=>new T.Float32BufferAttribute(a,3);
 g.setAttribute('position',attr(coords));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',attr(color));
 g.setIndex(idx);g.computeVertexNormals();g.morphTargetsRelative=true;
 if(!far)g.morphAttributes.position=length?[attr(swing),attr(lift),attr(trail)]:[attr(swing)];
 return {g,map:tuftMap(T,rand),users:0}
}
export function strands(T,anchor,group,far,{man,back},cut){
 const key=cut.style+Number(far);
 if(!man)group.traverse(o=>{if(!man&&o.isSkinnedMesh&&o.geometry.attributes.groomRest737)man=o});
 if(!man)throw Error('Missing male hair surface');
 let bundle=caches.get(key);
 if(!bundle){bundle=sculpt(T,far,cut);caches.set(key,bundle)}
 bundle.users++;
 const mat=new T.MeshStandardMaterial({map:bundle.map,vertexColors:true,roughness:.77,bumpMap:far?null:bundle.map,bumpScale:.0004});
 const mesh=new T.Mesh(bundle.g,mat);
 mesh.name='Brushed waves';mesh.userData.style=cut.style;mesh.castShadow=!far;mesh.frustumCulled=false;
 anchor.add(mesh);
 const restore=hairline(man,cut),last=new T.Vector3(),p=last.clone(),x=mesh.morphTargetInfluences;
 const velocity=[0,0,0],prev=new T.Vector3(),speed=prev.clone(),motion=prev.clone(),accel=prev.clone();
 const rotation=new T.Quaternion(),prior=rotation.clone(),inv=new T.Matrix4();
 let closed=false;
 function update({dt,action,progress=0}){
  if(far||closed)return;
  p.setFromMatrixPosition(anchor.matrixWorld);
  anchor.getWorldQuaternion(rotation);
  const reset=!Number.isFinite(dt)||dt<=0||dt>.14||p.distanceTo(last)>.82||Math.abs(rotation.dot(prior))<.8;
  last.copy(p);prior.copy(rotation);inv.copy(group.matrixWorld).invert();
  p.set(0,1.565,-.092).applyMatrix4(anchor.matrixWorld).applyMatrix4(inv);
  if(reset){x.fill(0);velocity.fill(0);speed.set(0,0,0);prev.copy(p);return}
  motion.subVectors(p,prev).divideScalar(dt);
  accel.subVectors(motion,speed).divideScalar(dt).clampLength(0,16);
  speed.copy(motion);prev.copy(p);
  const pace=action==='run'?1:action==='walk'?.41:0,phase=progress*2*Math.PI;
  const sway=cut.length?-.036*accel.x+pace*.35*Math.sin(phase):pace*.7*Math.sin(2*phase);
  const n=Math.ceil(dt*120),h=dt/n;
  for(let j=0;j<x.length;j++){
   const rate=!cut.length?29:j===1?23:18;
   const target=j===0?sway:j===1?-.04*accel.y+pace*.21*Math.cos(phase*2):.025*accel.z+pace*.72;
   const drive=clamp(target*(cut.length&&back?.73:1),j===0?-.96:-.15,.96);
   for(let k=0;k<n;k++){
    velocity[j]+=h*(rate*rate*(drive-x[j])-1.18*rate*velocity[j]);
    x[j]=clamp(x[j]+h*velocity[j],j===0?-1:-.2,1)
   }
  }
 }
 function dispose(){
  if(closed)return;closed=true;
  restore();mesh.removeFromParent();mat.dispose();
  if(!--bundle.users){bundle.map.dispose();bundle.g.dispose();caches.delete(key)}
 }
 return {mesh,update,dispose}
}
