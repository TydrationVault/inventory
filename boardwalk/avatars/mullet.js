// A tapered cut over the male scan. The hair, nape and extra flyaways
// remain in the same bind frame. Never edit a shared geometry or atlas.
const tau=2*Math.PI,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const pool=new Map();
const fadeVertex=`
 varying vec3 templeM;
 void cropM(inout vec3 p){
  templeM=p*1000.;
  if(p.y<1.645)return;
  float a=abs(p.x);
  float s=smoothstep(.035,.068,a)*smoothstep(1.648,1.684,p.y);
  s*=smoothstep(-.121,-.056,p.z)*(1.-smoothstep(.038,.066,p.z));
  float temple=.074-.058*max(0.,p.y-1.680)-.25*max(0.,p.z);
  float side=1.-smoothstep(1.682,1.755,p.y);
  p.x-=sign(p.x)*s*(.77+.20*side)*max(0.,a-temple);
  p.y-=smoothstep(1.709,1.785,p.y)*.020*smoothstep(-.125,.012,p.z);
  float fringe=smoothstep(.044,.080,p.z)*smoothstep(1.681,1.728,p.y);
  p.z-=fringe*.020;
  p.x-=.17*fringe*p.x;
  p.z-=smoothstep(1.685,1.693,p.y)*smoothstep(.071,.082,p.z)*.010;
  float hook=smoothstep(1.689,1.698,p.y)*(1.-smoothstep(1.704,1.716,p.y));
  p.y+=hook*(1.-smoothstep(.006,.021,abs(p.x+.022)))*smoothstep(.054,.064,p.z)*.013;
 }
`;
const fadePixel=`
 varying vec3 templeM;
 uniform vec4 dermisM;
 float fadeM=0.;
 vec3 blendM(vec3 c){
  float y=templeM.y;
  if(y<1616.||y>1711.||abs(templeM.x)<52.)return c;
  float x=abs(templeM.x),z=templeM.z;
  // The curve runs over the pinna, then down behind the ear.
  float edge=1675.-.009*(z+10.)*(z+10.);
  float sector=smoothstep(1616.,1648.,y)*smoothstep(53.,67.,x);
  sector*=smoothstep(-84.,-39.,z)*(1.-smoothstep(28.,46.,z));
  sector*=1.-smoothstep(edge-8.,edge+35.,y);
  if(sector<.0001)return c;
  vec3 stock=texture2D(map,vMapUv).rgb;
  float pigment=1.-smoothstep(.17,.43,dot(stock,vec3(.3,.6,.1)));
  vec3 q=fract(vec3(floor(templeM*vec3(1.1,2.4,1.6)))*.1031);
  q+=dot(q,q.yzx+33.33);
  float strand=fract((q.x+q.y)*q.z)-.5;
  vec3 skin=mix(vec3(.77,.32,.185),dermisM.rgb*.91,dermisM.a);
  fadeM=clamp(sector*pigment*(.84+strand*.34),0.,1.);
  return mix(c,skin,fadeM);
 }
`;
function taper(man){
 const source=man.material,mat=source.clone(),before=source.onBeforeCompile,key=source.customProgramCacheKey();
 mat.onBeforeCompile=function(s,r){
  before.call(this,s,r);
  // applyColors adds the live editing uniforms after the garment stack.
  // Read their current values, including when a picker is moved in place.
  const neutral=new Float32Array(4);
  s.uniforms.dermisM={get value(){return s.uniforms.tintSkin705?.value||neutral}};
  s.vertexShader=fadeVertex+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n cropM(transformed);');
  s.fragmentShader=s.fragmentShader.replace(/void\s+main\s*\(\s*\)\s*\{/,fadePixel+'\nvoid main() {')
   .replace('#include <map_fragment>','#include <map_fragment>\n diffuseColor.rgb=blendM(diffuseColor.rgb);')
   .replace('#include <normal_fragment_maps>','vec3 underM=normal;\n #include <normal_fragment_maps>\n normal=normalize(mix(normal,underM,.97*fadeM));');
 };
 mat.customProgramCacheKey=()=>key+'/templeM';
 man.material=mat;
 return ()=>{if(man.material===mat)man.material=source;mat.dispose()};
}
function fibres(T,rand){
 const n=512,h=256,pixels=new Uint8Array(n*h*4),lane=Array.from({length:n},(_,x)=>
   .61+rand()*.70+.13*Math.cos(x*.31)+.09*Math.sin(x*.146)+.13*Math.cos(x*1.6));
 for(let y=0;y<h;y++)for(let x=0;x<n;x++){
  const u=x/n,v=y/h;
  const shift=2.2*Math.sin(11*v+9*u)+1.3*Math.cos(13*v+21*u)+1.8*Math.sin(8*v-19*u);
  const a=lane[(x+Math.round(shift))&(n-1)]+(rand()-.5)*.37;
  const c=a*(1.+.09*Math.sin(17*v+15*u)+.1*Math.cos(8*v-18*u)),i=(x+y*n)*4;
  pixels[i]=76*c;pixels[i+1]=45*c;pixels[i+2]=26*c;pixels[i+3]=255
 }
 const map=new T.DataTexture(pixels,n,h);
 map.colorSpace=T.SRGBColorSpace;map.generateMipmaps=true;
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;
 map.anisotropy=4;map.needsUpdate=true;
 return map
}
function comb(T,far){
 let seed=83938;
 function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const {sin,cos,pow,abs}=Math,V=(...args)=>new T.Vector3(...args);
 const points=[],idx=[],uv=[],col=[],sway=[],rise=[],flow=[];
 function lock(knots,w,h,brightness,part,tilt=0,detail=false){
  const phase=rand()*tau,base=rand()*.33,twist=rand()-.5;
  if(detail&&far)return;
  const path=knots.map(([x,y,z])=>{
   if(part==='back'){
    const t=clamp((1678-y)/105),l=clamp((1655-y)/75);
    x=x*(.915-.096*t)+Math.sin(phase+4.44*t)*t*4;
    z+=4+10*t+3*cos(t*7+phase)-clamp((abs(x)-44)/22)*7;
    y+=t*(7+8*cos(phase+x*.027))+l**3*4;
   }
   if(part==='fringe'){
    x=x*.91+3*cos(y*.11+phase);
    if(z>57)z=57+.60*(z-57);
    z-=tapering(y,1720,1750)*4;
    y+=5*sin(z*.09+phase)-2
   }
   if(part==='top')y-=clamp((y-1773)/25)*10;
   return V(x,y,z)
  });
  // Subdivide the guide hairs before sweeping the ribbons. Soft tangents
  // give a rounded curl at the bend without a hard fold or squared end.
  const guide=[path[0]];
  for(let j=1;j<path.length;j++){
   guide.push(path[j-1].clone().lerp(path[j],.29),path[j-1].clone().lerp(path[j],.71))
  }
  guide.push(path[path.length-1]);
  const curve=new T.CatmullRomCurve3(guide,false,'centripetal');
  const steps=far?5:detail?8:12,sides=far?4:detail?4:9,start=points.length/3;
  const across=V(),norm=V(),up=V();
  for(let j=0;j<=steps;j++){
   const t=j/steps,p=curve.getPoint(t),tangent=curve.getTangent(t);
   if(j===0){
    norm.set(p.x,(p.y-1674)*1.22,p.z+25).normalize();
    across.crossVectors(norm,tangent).normalize()
   }
   across.addScaledVector(tangent,-across.dot(tangent)).normalize();
   const side=across.clone().applyAxisAngle(tangent,tilt+twist*.82*t+.23*sin(phase+5*t));
   up.crossVectors(tangent,side).normalize();
   const taper=(.31+.74*sin(Math.PI*t))*(1-.987*pow(t,2.7));
   const weight=part==='back'?pow(clamp((1660-p.y)/102),1.5):part==='fringe'?.12*t*t:.02*t;
   for(let k=0;k<=sides;k++){
    const f=k/sides,a=f*tau-Math.PI,groove=1+.10*sin(4*a+phase+t*1.62)+.06*cos(3*a+phase);
    const q=p.clone().addScaledVector(side,w*sin(a)*taper).addScaledVector(up,h*cos(a)*groove*taper);
    points.push(q.x*.001,q.y*.001,q.z*.001);uv.push(base+(.14+.34*clamp(w/19))*f,t);
    const l=brightness*(.75+.23*cos(a)+.065*cos(6*t+phase)+.077*sin(3*a+phase))*(.85+.22*sin(3.1*t));
    col.push(l,l,l);
    if(!far){
     sway.push(.009*weight,.002*weight*cos(phase),.002*weight*sin(phase));
     rise.push(.002*weight*sin(phase),.009*weight,-.004*weight);
     flow.push(q.x*.000048*weight,.003*weight,-.010*weight);
    }
    if(j<steps&&k<sides){
     const v=start+j*(sides+1)+k,next=v+sides+1;
     idx.push(v,next,v+1,v+1,next,next+1)
    }
   }
  }
 }
 function tapering(y,lo,hi){return 1-clamp((y-lo)/(hi-lo))}
 // Lower nape, overlapping undercut and lapped occipital curls.
 for(let j=0;j<10;j++){
  const k=(j-4.5)/4.5,z=k*k,e=rand()*12,d=rand()*17,dir=Math.sign(k);
  const sweep=dir*(6+rand()*8);
  lock([[k*65,1685,-91+33*z],[k*69,1650+e,-110+34*z],[k*64-sweep*.3,1613+e,-92+33*z],
    [k*62+sweep*.4,1582+e,-83+26*z],[k*62+sweep,1560+d+14*z,-98+23*z],[k*58+sweep,1554+d+16*z,-109+21*z]],
    15+e*.4,10,.84+rand()*.24,'back');
 }
 for(let j=0;j<13;j++){
  const k=(j-6)/6,z=k*k,e=rand()*7,d=rand()*13,dir=Math.sign(k||1);
  const a=(j%2?1:-1)*(3+6*rand()),b=dir*(rand()*9+4),y=1551+d+z*20;
  const points=[[k*73,1703,-102+51*z],[k*76,1668+e,-129+58*z],[k*68+a,1633+e,-116+49*z],
    [k*71-a,1606+d,-104+40*z],[k*73+b*.25,y+20,-107+35*z],[k*72+b,y+7,-119+32*z],[k*62+b,y,-123+26*z]];
  lock(points,12+e*.63,8+d*.17,1.16+rand()*.23,'back',a*.055);
  lock(points.slice(2).map(([x,h,z],n)=>[x+a*.65+sin(n*2)*3,h+3-n*2,z-5-n]),2.4,1.5,1.38,'back',0,true)
 }
 for(let j=0;j<10;j++){
  const k=(j-4.5)/4.5,z=k*k,e=rand()*9,a=(j%2?1:-1)*(rand()*12+3),y=1588+e+20*z;
  lock([[k*65,1735,-102+44*z],[k*77+a*.5,1694,-135+64*z],[k*79-a*.98,1664+e,-136+63*z],
    [k*82+a*.53,1633+e,-114+50*z],[k*81+a*1.1,y+7,-122+41*z],[k*82+a,y,-133+36*z]],14+e*.43,9,1.28,'back',a*.04);
 }
 for(let j=0;j<8;j++){
  const k=(j-3.5)/3.5,z=k*k,a=8*sin(j*2.67),y=1642+12*cos(j*1.8);
  const locks=[[k*48,1752,-85+26*z],[k*61+a,1730,-119+36*z],[k*74+12,1692,-138+55*z],
    [k*74+a,1672,-136+55*z],[k*75-9,y,-144+56*z]];
  lock(locks,12+rand()*6,8+rand()*5,1.04+rand()*.31,'back',.1);
  lock(locks.slice(1).map(([x,h,z],n)=>[x+a+sin(n*2)*2,h-2*n,z-5]),2.6,1.7,1.37,'back',0,true)
 }
 // Swept broken fringe and the textured ridge along the crown.
 const fringe=[
  [[-25,1752,17],[-56,1760,42],[-76,1748,48],[-80,1726,37],[-93,1727,32]],
  [[5,1758,20],[-40,1765,49],[-53,1753,76],[-69,1731,71],[-82,1735,61]],
  [[7,1752,46],[-14,1755,76],[-39,1734,86],[-48,1714,84],[-59,1713,88]],
  [[-8,1760,12],[-6,1762,54],[-13,1749,86],[-16,1726,96],[-28,1698,99]],
  [[-4,1760,30],[23,1766,48],[35,1755,73],[33,1732,86],[46,1721,90]],
  [[8,1754,25],[34,1765,42],[58,1749,56],[63,1731,60],[76,1728,60]],
  [[44,1750,18],[63,1757,34],[73,1740,35],[79,1726,24],[88,1730,16]],
  [[12,1751,58],[18,1747,85],[9,1734,94],[9,1712,91],[21,1709,88]],
  [[-37,1751,49],[-30,1751,77],[-40,1743,88],[-28,1725,93],[-28,1709,87]]
 ];
 for(const [i,p] of fringe.entries()){
  const size=i>6?7:12+rand()*3;
  lock(p,size,size*.61,1.08+rand()*.32,'fringe',.12);
  lock(p.map(([x,y,z],k)=>[x+sin(k*2+i)*3-4,y+7-2*k,z+3+k]),2.9,2.1,1.24,'fringe',.1,true)
 }
 for(const side of [-1,1]){
  for(let j=0;j<5;j++){
   const z=28-25*j,y=1764+sin(j*1.21)*9,e=rand()*13,h=rand()*11;
   const row=[[17*side,y-16,z-22],[42*side,y+e,z-13],[60*side,y-11,z+e],[69*side,y-21-h,z+10],[side*(83-j*2),y-24,z+19]];
   lock(row,12+e*.32,8,1.13+rand()*.3,'top',.42*side);
   lock(row.slice(1).map(([x,y,z],k)=>[x+4*side,y+5*sin(j+k*2),z+4]),2.4,1.5,1.21,'top',0,true)
  }
 }
 for(let j=0;j<7;j++){
  const x=sin(j*2.8)*28,z=34-17*j,y=1776+cos(j*.69)*6,e=rand()*14;
  const row=[[x-12,y-24,z-16],[x-8,y,z-5],[x+10,y+e*.7,z+12],[x+29,y+e-5,z+23],[x+36,y+e+3,z+26]];
  lock(row,11+e*.21,8,1.11+rand()*.3,'top',.33);
  lock(row.map(([x,y,z],k)=>[x-4,y+11-2*k,z+sin(j)*4]),2.6,1.8,1.33,'top',.21,true)
 }
 for(const side of [-1,1]){
  // Short, individually offset curls at the crown break the hairline.
  for(let j=0;j<7;j++){
   const z=25-17*j,y=1748-3.8*j,e=rand()*14;
   lock([[54*side,y-12,z+2],[68*side,y+e,z-10],[73*side,y+e-12,z-16],[77*side,y-6,z-5],[82*side,y-13-e,z-15]],
      7+rand()*4,5.4,1.24+rand()*.18,'top',.42*side);
  }
 }
 const g=new T.BufferGeometry(),attr=a=>new T.Float32BufferAttribute(a,3);
 g.setAttribute('position',attr(points));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',attr(col));
 g.setIndex(idx);g.computeVertexNormals();g.morphTargetsRelative=true;
 if(!far)g.morphAttributes.position=[attr(sway),attr(rise),attr(flow)];
 return {g,map:fibres(T,rand),users:0}
}
export function mullet(T,anchor,group,far,{hat,glasses,back,profile,man}){
 if(!man)group.traverse(o=>{if(!man&&o.isSkinnedMesh&&o.geometry.attributes.groomRest737)man=o});
 if(!man)throw Error('Missing male hair surface');
 let bundle=pool.get(far);
 if(!bundle){bundle=comb(T,far);pool.set(far,bundle)}
 bundle.users++;
 const mat=new T.MeshStandardMaterial({map:bundle.map,vertexColors:true,roughness:.74,bumpMap:far?null:bundle.map,bumpScale:.0005});
 const mesh=new T.Mesh(bundle.g,mat);
 mesh.name='Brushed waves';mesh.userData.style='mullet';mesh.castShadow=!far;mesh.frustumCulled=false;
 anchor.add(mesh);
 const restore=taper(man),V=()=>new T.Vector3(),previous=V(),last=V(),speed=V(),a=V(),pos=V(),oldSpeed=V();
 const rotation=new T.Quaternion(),prior=new T.Quaternion(),inv=new T.Matrix4(),velocity=[0,0,0],x=mesh.morphTargetInfluences;
 let reset=true,closed=false;
 function update({dt,action,progress=0}){
  if(far||closed)return;
  pos.setFromMatrixPosition(anchor.matrixWorld);anchor.getWorldQuaternion(rotation);
  if(!Number.isFinite(dt)||dt<=0||dt>.14||pos.distanceTo(last)>.86||Math.abs(rotation.dot(prior))<.8)reset=true;
  last.copy(pos);prior.copy(rotation);inv.copy(group.matrixWorld).invert();
  pos.set(0,1.567,-.105).applyMatrix4(anchor.matrixWorld).applyMatrix4(inv);
  if(reset){
   oldSpeed.set(0,0,0);previous.copy(pos);velocity.fill(0);x.fill(0);reset=false;return
  }
  speed.subVectors(pos,previous).divideScalar(dt);
  a.subVectors(speed,oldSpeed).divideScalar(dt).clampLength(0,18);
  oldSpeed.copy(speed);previous.copy(pos);
  const pace=action==='run'?1:action==='walk'?.4:0;
  const phase=tau*progress,n=Math.ceil(dt*120),h=dt/n;
  const target=[-.03*a.x+.38*pace*Math.sin(phase),-.04*a.y+.20*pace*Math.cos(2*phase),.03*a.z+.61*pace];
  for(let j=0;j<3;j++){
   const rate=[18,24,21][j],drive=clamp(target[j]*(back?.74:1),j===0?-.96:-.17,.96);
   for(let k=0;k<n;k++){
    velocity[j]+=h*(rate*rate*(drive-x[j])-1.22*rate*velocity[j]);
    x[j]=clamp(x[j]+h*velocity[j],j===0?-1:-.2,1)
   }
  }
 }
 function dispose(){
  if(closed)return;closed=true;
  restore();mesh.removeFromParent();mat.dispose();
  if(!--bundle.users){bundle.map.dispose();bundle.g.dispose();pool.delete(far)}
 }
 return {mesh,update,dispose}
}
