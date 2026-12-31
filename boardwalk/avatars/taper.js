// Men's short textured crop, low taper. Coordinates are in millimetres
// on the male bind surface. Keep all changes local to the selected wearer.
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
  float hook=smoothstep(1689.,1698.,y)*(1.-smoothstep(1706.,1719.,y));
  p.y+=hook*(1.-smoothstep(6.,21.,abs(p.x+22.)))*smoothstep(54.,64.,z)*19.;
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
  float y0=1647.-46.*smoothstep(32.,88.,-z)-.028*pow(max(0.,z+9.),2.);
  y0-=3.*smoothstep(9.,47.,-z);
  float cut=clamp((y-y0)*.027+.04,0.,1.);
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
  float feather=1.-smoothstep(y0+24.,y0+58.,y);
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
function hairline(man){
 const src=man.material,mat=src.clone(),before=src.onBeforeCompile,key=src.customProgramCacheKey();
 mat.onBeforeCompile=function(s,r){
  before.call(this,s,r);
  const clear=new Float32Array(4);
  s.uniforms.clipSkin={get value(){return s.uniforms.tintSkin705?.value||clear}};
  s.uniforms.clipColor={get value(){return s.uniforms.tintHair705?.value||clear}};
  s.vertexShader=clippers+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n shorten(transformed);');
  s.fragmentShader=s.fragmentShader.replace(/void\s+main\s*\(\s*\)\s*\{/,taperShader+'\nvoid main() {')
   .replace('#include <map_fragment>','#include <map_fragment>\n diffuseColor.rgb=lowFade(diffuseColor.rgb);')
   .replace('#include <normal_fragment_maps>','vec3 baseNormalClip=normal;\n #include <normal_fragment_maps>\n normal=normalize(mix(normal,baseNormalClip,fadeBlend));')
 };
 mat.customProgramCacheKey=()=>key+'/taper';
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
function sculpt(T,far){
 let seed=43243;
 function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const {sin,cos,abs,PI}=Math,V=(...args)=>new T.Vector3(...args);
 const coords=[],idx=[],uv=[],color=[],swing=[];
 function curl(knots,width,depth,side,light,detail=false){
  const phase=rand()*PI*2,u0=.36*rand(),turn=rand()-.5;
  if(far&&detail)return;
  const path=new T.CatmullRomCurve3(knots.map(pt=>V(...pt)),false,'centripetal');
  const steps=far?4:detail?6:9,sides=far?4:detail?4:8,start=coords.length/3;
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
   const w=(.43+.67*sin(PI*t))*(1-.988*t*t*t);
   const weight=t*t*(side?.36:1);
   for(let j=0;j<=sides;j++){
    const f=j/sides,a=f*PI*2-PI,groove=1+.086*sin(4*a+phase+t*2.11)+.072*cos(3*a+phase);
    const q=p.clone().addScaledVector(horiz,width*sin(a)*w).addScaledVector(up,depth*cos(a)*groove*w);
    coords.push(q.x*.001,q.y*.001,q.z*.001);uv.push(u0+(.16+.39*clamp(width/14))*f,t);
    const l=light*(.75+.23*cos(a)+.06*cos(6*t+phase)+.073*sin(3*a+phase))*(.81+.22*sin(3.1*t));
    color.push(l,l,l);
    if(!far)swing.push(.0016*weight*cos(phase),.0017*weight,.0012*weight*sin(phase));
    if(k<steps&&j<sides){
     const v=start+k*(sides+1)+j,next=v+sides+1;
     idx.push(v,next,v+1,v+1,next,next+1)
    }
   }
  }
 }
 // A broken, diagonally lifted fringe ending above the brows.
 for(let j=0;j<11;j++){
  const s=(j-5)/5,x=s*53.5,z=59-33*s*s,y=1744-14*s*s;
  const offset=sin(2.2*j)*11,volume=rand()*12,lower=rand()*13;
  const path=[[x-8+5*s,y-13,z-30],[x-7+5*s,y+volume-6*s*s,z-13],[x+offset*.68-4*s,y+volume-4-7*s*s,z+6],
   [x+offset*.61+4-2*s,y-14,z+12-4*s*s],[x+9+sin(j)*5-7*s,y-24-lower,z+10+rand()*8],[x+8+sin(2*j)*7-6*s,y-22-lower+cos(j*3)*5-5*s*s,z+14+cos(j)*3]];
  curl(path,10+rand()*3-3*s*s,8+rand()*2-s*s,false,.97+rand()*.33);
  curl(path.map(([x,y,z],i)=>[x+6*sin(.7*i+j),y+6-i*.8,z+5]),3,1.9,false,1.31,true)
 }
 // Feathered bands run forward over the upper sides and crown.
 for(const side of [-1,1])for(let j=0;j<8;j++){
  const z=18-j*14,k=j/7,y=1736+sin(5*k)*9-18*k**3,a=rand()*9;
  const x=side*(61.4-13*k*k);
  const path=[[x*.74,y-9,z-18],[x*.92,y+a,z-6],[x*1.03,y+a*.62,z+16],
   [x*1.05,y-13,z+19],[x*(.96+.042*sin(j)),y-24-a,z+19]];
  curl(path,11+rand()*3,7+rand()*3,true,1.08+rand()*.35);
  curl(path.slice(1).map(([x,y,z],i)=>[x+3*side,y+3*cos(i),z+3]),2.1,1.7,true,1.37,true)
 }
 for(let j=0;j<6;j++)for(let k=0;k<6;k++){
  const z=29-19*j+rand()*8,x=(k-2.5)*18+rand()*7-4,y=1768-.006*x*x-.0039*(z+25)**2;
  const a=rand()*14,r=(rand()-.5)*22;
  const path=[[x,y-19,z-19],[x-9,y-5,z-8],[x-7+r*.23,y+a*.54,z+7],
   [x+r*.82,y+a*.30,z+19],[x+r,y-10+rand()*12,z+28]];
  curl(path,10+rand()*3,6+rand()*4,false,1.05+rand()*.39);
  if(k%2===0)curl(path.map(([x,y,z])=>[x+7,y+4*cos(j*.6),z+5]),2.6,1.74,false,1.42,true)
 }
 // Small overlapping sections bring the taper to the crest without a
 // ring of long, uncut locks across the occipital ridge.
 for(let j=0;j<11;j++){
  const x=(j-5)*13,s=x/65,z=-103+s*s*37,y=1729+s*s*11+7*sin(j*2.8);
  const path=[[x*.72-6,y+3,z+26],[x*.88-9,y+8,z+5],[x-2,y-3,z-3],
   [x+7,y-21,z-9],[x+4+sin(j*.61)*13,y-27-11*rand(),z-11]];
  curl(path,11+rand()*4,7.8+rand()*3,true,1.02+rand()*.3);
  curl(path.slice(1).map(([x,y,z],i)=>[x+4*cos(j+i),y-1,z-6]),2.8,1.7,true,1.3,true)
 }
 // Shorter sections extend the fade down toward the rim of the ear.
 for(const side of [-1,1])for(let i=0;i<12;i++){
  const j=i/11,z=8-94*j,x=side*(60+10*Math.sin(j*4.2)-8*j**3),y=1695-21*j**2;
  const path=[[x*.73,y-7,z-7],[x*.94,y-8,z+4],[x*1.02,y+1,z+11],
   [x*1.07,y+14,z+14],[x*(.984+.06*Math.sin(1.79*i)),y+7+Math.sin(i*3.4)*8,z+14]];
  curl(path,8+rand()*2,5.9+rand(),true,.85+rand()*.27)
 }
 for(const side of [-1,1])for(let i=0;i<5;i++){
  const x=side*(45+4.2*i),y=1744-i*5,z=19-i*5,t=side*2;
  const path=[[x*.69,y+2,z],[x*.75,y+1,z+13],[x*.87,y-5,z+26],
   [x*.95,y-17,z+28],[x+t,y-26,z+25],[x+t*1.3,y-40,z+14]];
  curl(path,9+rand()*2,7+rand()*2,true,1.01+rand()*.22)
 }
 for(let i=0;i<6;i++){
  const x=-24-i*4,trail=6-i*2;
  curl([[x-4,1735,24],[x-7,1741,49],[x,1735,61],[x+7,1712,68],[x+trail,1700+i*.6,66-i*.6]],10,7,true,1.01+rand()*.12)
 }
 const g=new T.BufferGeometry(),attr=a=>new T.Float32BufferAttribute(a,3);
 g.setAttribute('position',attr(coords));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',attr(color));
 g.setIndex(idx);g.computeVertexNormals();g.morphTargetsRelative=true;
 if(!far)g.morphAttributes.position=[attr(swing)];
 return {g,map:tuftMap(T,rand),users:0}
}
export function taper(T,anchor,group,far,{man}){
 if(!man)group.traverse(o=>{if(!man&&o.isSkinnedMesh&&o.geometry.attributes.groomRest737)man=o});
 if(!man)throw Error('Missing male hair surface');
 let bundle=caches.get(far);
 if(!bundle){bundle=sculpt(T,far);caches.set(far,bundle)}
 bundle.users++;
 const mat=new T.MeshStandardMaterial({map:bundle.map,vertexColors:true,roughness:.77,bumpMap:far?null:bundle.map,bumpScale:.0004});
 const mesh=new T.Mesh(bundle.g,mat);
 mesh.name='Brushed waves';mesh.userData.style='taper';mesh.castShadow=!far;mesh.frustumCulled=false;
 anchor.add(mesh);
 const restore=hairline(man),last=new T.Vector3(),p=last.clone(),x=mesh.morphTargetInfluences;
 let v=0,closed=false;
 function update({dt,action,progress=0}){
  if(far||closed)return;
  p.setFromMatrixPosition(anchor.matrixWorld);
  const reset=!Number.isFinite(dt)||dt<=0||dt>.14||p.distanceTo(last)>.82;
  last.copy(p);
  if(reset){v=x[0]=0;return}
  const drive=Math.sin(progress*4*Math.PI)*(action==='run'?.72:action==='walk'?.33:0);
  const n=Math.ceil(dt*120),h=dt/n;
  for(let i=0;i<n;i++){
   v+=h*(880*(drive-x[0])-29*v);
   x[0]=clamp(x[0]+h*v,-1,1)
  }
 }
 function dispose(){
  if(closed)return;closed=true;
  restore();mesh.removeFromParent();mat.dispose();
  if(!--bundle.users){bundle.map.dispose();bundle.g.dispose();caches.delete(far)}
 }
 return {mesh,update,dispose}
}
