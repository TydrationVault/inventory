import * as T from './three.js?v=18a1fb25';
import {summitWest,summitEast,summitRear,bank146,springX,springWidth,springY} from './summit146.js';

// Refine just the cells surrounding the excavation. Keep the original
// jittered perimeter vertices and interpolate along their edges to meet the
// old valley exactly. Coordinate signs below are east and inland.
export const patchEdge146=(x,d)=>x>=29&&x<=137&&d>=26&&d<=148;
export const patchCell146=(x,d)=>x>29&&x<=137&&d>26&&d<=148;
const {sin,cos,abs,min,max,PI}=Math;
const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
function axis(points,step){
 const out=[points[0]];
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i],n=Math.ceil((b-a)/step((a+b)/2));
  for(let k=1;k<=n;k++)out.push(k===n?b:a+(b-a)*k/n)
 }
 return out
}
function slice(coarse,x){
 let i=1;
 while(i<coarse.length-1&&coarse[i]<x)i++;
 return [coarse[i-1],coarse[i],(x-coarse[i-1])/(coarse[i]-coarse[i-1])]
}
function solid(scene,name,xyz,index,colors,material){
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 g.setIndex(index);g.computeVertexNormals();g.computeBoundingSphere();
 const mesh=new T.Mesh(g,material);mesh.name=name;mesh.receiveShadow=true;scene.add(mesh);
 return mesh
}

// The stone has shallow, sloping bedding planes. Use surface position rather
// than top-down UVs to keep their scale through the vertical part of the cut.
function banksMaterial(){
 const m=new T.MeshLambertMaterial({vertexColors:true});
 m.customProgramCacheKey=()=>'shore-banks146';
 m.onBeforeCompile=s=>{
  s.vertexShader='attribute float bedrock; varying vec3 hillside; varying float tilt;\n'+s.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\n hillside=position;tilt=normal.y-bedrock;');
  s.fragmentShader=`varying vec3 hillside; varying float tilt;
  float chip(vec2 q){
   vec3 v=fract(q.xyx*vec3(.1031,.1030,.0973));
   v+=dot(v,v.yzx+33.33);return fract((v.x+v.y)*v.z);
  }
  float mineral(vec2 q){
   vec2 p=floor(q),t=fract(q);t=t*t*(3.-2.*t);
   return mix(mix(chip(p),chip(p+vec2(1.,0.)),t.x),mix(chip(p+vec2(0.,1.)),chip(p+1.),t.x),t.y);
  }
  `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec3 p=hillside; vec2 q=vec2(p.x+.177*p.y,p.z-.494*p.y);
   float co=mineral(q*.826),fine=mineral(q*5.18);
   float texel=max(length(fwidth(p)),.001);
   float grain=(chip(floor(q*127.))-.5)*(1.-smoothstep(.006,.027,texel))+
               (chip(floor(q*49.))-.5)*(1.-smoothstep(.018,.06,texel));
   float line=(p.y+.069*p.x-.053*p.z+.213*co+.064*fine)*3.11;
   line+=.61*sin(line*.69);
   float seam=(1.-smoothstep(.018,.103+1.3*fwidth(line),abs(fract(line)-.5)))*(1.-smoothstep(.28,1.,fwidth(line)));
   float rock=1.-smoothstep(.60,.893,tilt+.27*(co-.5)+.11*(fine-.5));
   float fracture=mineral(vec2(q.x*1.57,line*.93)+fine*.36);
   vec3 shale=mix(vec3(.073,.069,.061),vec3(.276,.238,.209),fracture);
   shale*=.743+.257*co+.307*fine-.30*seam+.28*grain;
   diffuseColor.rgb=mix(diffuseColor.rgb*(.72+.31*co+.23*fine+.185*grain),shale,rock);
  `)
 };
 return m
}

export function summitBanks146(scene,knots){
 const cx=[...new Set(knots.map(p=>p.x))],cz=[...new Set(knots.map(p=>p.d))];
 const rimX=Array.from({length:23},(_,i)=>82+(i-11)*56.2/184);
 const rimD=Array.from({length:36},(_,i)=>27.33+(i+158)*90.17/350);
 const xs=axis([...new Set([...cx,...rimX,50.852,summitWest,76,79,81.19,82,82.81,85,89,summitEast,111.46])].sort((a,b)=>a-b),
  x=>x<44||x>123?1.8:x>=76&&x<=89?.232:.83);
 const ds=axis([...cz,...rimD,28.54,68.2,76.8,-summitRear,134].sort((a,b)=>a-b),
  d=>d>117.5&&d<134?.33:d>64&&d<78?.64:1.35);
 const map=new Map(knots.map(p=>[p.x+p.d*200,p]));
 const cols=xs.map(x=>slice(cx,x)),rows=ds.map(z=>slice(cz,z));
 const xyz=[],index=[],colors=[],c=new T.Color(),chart=new Map(),turf=new T.Color(.043,.068,.011);
 function vertex(i,j){
  const k=j*xs.length+i,slot=chart.get(k);if(slot!=null)return slot;
  const X=xs[i],D=ds[j],w=smooth(min(X-29,137-X,D-26,148-D)/7);
  let x=X,z=-D,y=bank146(x,z);
  const cast=.57+.17*sin(.61*x+.14*z)+.12*cos(.76*z+.23*x)+.093*cos(1.71*x-1.16*z);
  const forest=smooth((D-116)/14);
  c.setRGB(.115+.107*cast-.085*forest,.207+.146*cast-.057*forest,.051+.054*cast+.017*forest);
  const garden=1-smooth(Math.hypot(max(summitWest-x,x-summitEast,0),max(-z+summitRear,0))/2.54);
  c.lerp(turf,garden*.87);
  if(w<1){
   const [a,b,u]=cols[i],[r,t,v]=rows[j];
   x*=w;y*=w;z*=w;c.multiplyScalar(w);
   for(const [l,f] of [[a,1-u],[b,u]])for(const [d,g] of [[r,1-v],[t,v]]){
    const {position,color}=map.get(l+d*200),weight=f*g*(1-w);
    x+=weight*position[0];y+=weight*position[1];z+=weight*position[2];
    c.r+=weight*color.r;c.g+=weight*color.g;c.b+=weight*color.b
   }
  }
  const id=xyz.length/3;xyz.push(x,y,z);colors.push(c.r,c.g,c.b);
  chart.set(k,id);return id
 }
 for(let j=1;j<ds.length;j++)for(let i=1;i<xs.length;i++){
  if(ds[j-1]>=28.54&&ds[j]<=-summitRear&&xs[i-1]>=summitWest&&xs[i]<=summitEast)continue;
  const a=vertex(i-1,j-1),b=vertex(i,j-1),c=vertex(i,j),d=vertex(i-1,j);
  // Prefer the diagonal that crosses the smaller elevation change.
  if(abs(xyz[a*3+1]-xyz[c*3+1])<abs(xyz[b*3+1]-xyz[d*3+1]))index.push(a,b,c,c,d,a);
  else index.push(a,b,d,b,c,d)
 }
 // The independent garden bundle may still be loading when the valley
 // first appears. Close every rim against a recessed, terraced substrate.
 const left=xs.indexOf(summitWest),right=xs.indexOf(summitEast);
 const near=ds.indexOf(28.54),far=ds.indexOf(-summitRear);
 function backing(i,j){
  const k=xyz.length/3;
  xyz.push(xs[i],3.24*smooth((ds[j]-74)/4)-.147,-ds[j]);
  colors.push(.046,.081,.017);return k
 }
 function lip(i,j,I,J){
  const a=vertex(i,j),b=backing(i,j),c=backing(I,J),d=vertex(I,J);
  index.push(a,b,c,c,d,a)
 }
 for(let j=near;j<far;j++){
  const a=backing(left,j),b=backing(right,j),c=backing(right,j+1),d=backing(left,j+1);
  index.push(a,b,c,c,d,a);
  lip(left,j,left,j+1);lip(right,j+1,right,j)
 }
 for(let i=left;i<right;i++){
  lip(i,far,i+1,far);lip(i+1,near,i,near)
 }
 const baseCount=xyz.length/3;
 ravine(scene,xyz,index,colors);
 const earth=solid(scene,'Shipwreck Shores • cut banks',xyz,index,colors,banksMaterial());
 const mask=new Uint8Array(xyz.length/3);
 mask.fill(1,baseCount);
 earth.geometry.setAttribute('bedrock',new T.BufferAttribute(mask,1));
 headwaters(scene);
}

// Water-worn rock outcrops and folded leaves are indexed into two
// shared buffers. Keep the channel clear and root every clump in the cut.
function ravine(scene,xyz,index,colors){
 let seed=83619;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const leaves=[],leafColors=[],leafIndex=[];
 function fern(x,z,size){
  const y=bank146(x,z)-.077;
  const phase=rand()*PI*2;
  for(let k=0;k<10;k++){
   const a=phase+2.4*k,d=size*(.29+.53*rand()),height=size*(.39+.45*rand()),width=size*(.036+.076*rand());
   const turn=(rand()-.5)*.59,hue=.65+.44*rand();
   for(let i=0;i<=6;i++){
    const t=i/6,angle=a+turn*t,f=cos(angle),g=sin(angle),w=sin(t*PI)*width*(1-.24*t);
    const mid=y+height*sin(t*(1.55+.11*k))+.037*size*sin(8*t);
    const j=leaves.length/3;
    for(const m of [-1,0,1]){
     leaves.push(x+f*d*t-g*w*m,mid-abs(m)*w*.54,z+g*d*t+f*w*m);
     const h=hue*(.52+.62*t)*(m?1:1.243);
     leafColors.push(h*(.037+.037*t),h*(.132+.159*t),h*(.021+.019*t))
    }
    if(i)leafIndex.push(j-3,j-2,j,j,j-2,j+1, j-2,j-1,j+1,j+1,j-1,j+2)
   }
  }
 }
 function outcrop(x,z,r,squash){
  const origin=bank146(x,z),phase=rand()*6.28,lean=rand()*.16-.08;
  const n=11;
  // Slanted bedding with a recessed fracture below the rounded cap.
  const profile=[[-1.1,.68],[-.24,1],[.106,.94],[.18,.86],[.221,.94],[.392,.88],[.541,.69],[.59,.37]];
  for(let i=0;i<profile.length;i++){
   const [v,w]=profile[i];
   for(let j=0;j<n;j++){
    const a=j*2*PI/n,f=cos(a),g=sin(a);
    const q=r*w*(.95+.13*cos(3*a+phase)+.11*sin(5*a+.26*phase)+.044*rand());
    const k=xyz.length/3;
    xyz.push(x+q*f*.84+r*v*lean,origin+r*squash*(v+.094*g+.071*sin(3*a+phase)+.037*rand()),z+q*g);
    colors.push(.11,.092,.085);
    if(i){
     const l=j===n-1?k-n+1:k+1;
     index.push(k-n,k,l,l,l-n,k-n)
    }
   }
  }
  const k=xyz.length/3;xyz.push(x,origin+.61*r*squash,z);colors.push(.13,.12,.11);
  for(let j=k-n;j<k;j++)index.push(j,k,j===k-1?k-n:j+1)
 }
 for(const dir of [-1,1]){
  for(let i=0;i<22;i++){
   const d=.87+i*.676+rand()*.17,x=springX(d),z=summitRear-d;
   const r=.31+.47*rand(),edge=springWidth(d);
   outcrop(x+dir*(edge+r*.39),z,r,.85+rand()*.64);
   if(i%2===0)fern(x+dir*(edge+r*1.47),z,1.14+rand()*.94)
  }
  for(let i=0;i<18;i++){
   const d=3+rand()*10,z=summitRear-d;
   const x=springX(d)+dir*(3.87+rand()*18);
   outcrop(x,z,.72+rand()*1.44,.86);
   fern(x+dir*1.48,z+1.13,1.61+rand()*1.61)
  }
  for(let i=0;i<27;i++){
   const x=(dir<0?summitWest:summitEast)+dir*(.57+rand()*.62);
   const z=-30.27-i*3.18-rand()*1.47;
   fern(x,z,.96+rand()*1.27)
  }
 }
 solid(scene,'Shipwreck Shores • ravine planting',leaves,leafIndex,leafColors,
  new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
}

// The water geometry overlaps the wetted rock only below the shoreline.
// Varying turbulence follows changes in grade down to the waterfall lip.
function headwaters(scene){
 const xyz=[],colors=[],index=[],n=168,cross=12;
 for(let j=0;j<=n;j++){
  const d=j*16/n,x=springX(d),width=springWidth(d),y=springY(d);
  const rapid=smooth((springY(d+.15)-springY(d-.15))/.38);
  for(let i=0;i<=cross;i++){
   const t=i*2/cross-1,k=xyz.length/3;
   xyz.push(x+width*t*(1+.14*smooth(d/.5)),y+.006+.026*sin(t*6.2+.71*d)*sin(3.24*d),summitRear-d+(j===0?.035:0));
   colors.push(t,d,rapid);
   if(i&&j)index.push(k-cross-2,k-cross-1,k,k,k-1,k-cross-2)
  }
 }
 const clock={value:0},m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 m.customProgramCacheKey=()=>'shore-headwaters146';
 m.onBeforeCompile=s=>{
  s.uniforms.runoffTime=clock;
  s.fragmentShader=`uniform float runoffTime;
  float eddyHash(vec2 q){
   vec3 v=fract(q.xyx*vec3(.1031,.1030,.0973));
   v+=dot(v,v.yzx+33.33);return fract((v.x+v.y)*v.z);
  }
  float eddy(vec2 q){
   vec2 p=floor(q),t=fract(q);t=t*t*(3.-2.*t);
   return mix(mix(eddyHash(p),eddyHash(p+vec2(1.,0.)),t.x),mix(eddyHash(p+vec2(0.,1.)),eddyHash(p+1.),t.x),t.y);
  }
  `+s.fragmentShader.replace('#include <color_fragment>',`
   float t=runoffTime;vec2 q=vColor.xy;float grade=vColor.z;
   vec2 p=q*vec2(4.2,2.67);
   p.x+=.38*sin(1.65*p.y+1.4*t+q.x*6.)+.29*cos(.87*p.y+3.75*t);
   float swell=eddy(p+vec2(0.,t*2.7));
   float chop=eddy(p*vec2(3.1,1.67)+vec2(.63*swell,4.19*t));
   float fine=eddy(p*vec2(5.3,5.7)+vec2(1.82*chop,12.4*t));
   float edge=smoothstep(.54,.97,abs(q.x)+.17*(chop-.5));
   float froth=smoothstep(.49,.815,swell*.39+chop*.41+fine*.20+.16*grade+.078*edge);
   vec3 water=mix(vec3(.005,.097,.127),vec3(.029,.421,.373),edge+.114*swell+.33*grade);
   float lace=eddy(vec2(q.x*22.+swell,q.y*4.+t*3.6));
   float crest149=smoothstep(6.28,6.98,q.y)*(1.-smoothstep(8.03,8.49,q.y));
   float foam149=.83*crest149+.8*(1.-smoothstep(.07,.89,abs(q.y-6.62)));
   diffuseColor.rgb=mix(water+vec3(.058,.137,.172)*(fine+chop)*.65,vec3(.68,.91,.909),max(froth*froth,clamp(foam149*(.27+.93*lace+.3*fine),0.,1.)));
  `).replace('#include <opaque_fragment>',`
   // The downstream sheet reflects the sky at low viewing angles.
   // Fade to the same Fresnel colour and froth across the final metre.
   vec3 eye146=normalize(cameraPosition-vec3(82.+.81*q.x,7.74,-117.465-q.y));
   vec2 reach=vec2(44.965+q.y,q.x);
   float cut=sin(9.*reach.x+5.*sin(reach.y*2.7+t)+2.*t);
   float curl=cos(6.1*reach.x-15.*reach.y-t*2.7+.8*cut);
   float rip=sin(reach.x*32.+10.*reach.y+1.2*curl+t*2.)*.33+sin(reach.y*22.+cut*.89+curl+t)*.67;
   vec3 ripple146=normalize(vec3(.069*(cut+rip),1.,.08*(curl+rip)));
   float sky146=pow(1.-abs(dot(eye146,ripple146)),3.);
   vec3 sill=mix(vec3(.008,.114,.133),vec3(.068,.477,.411),smoothstep(.05,1.,abs(q.x)+.074*rip));
   sill+=.026*(cut*curl+rip)+vec3(.38,.7,.85)*sky146+.51*smoothstep(.91,1.1,abs(q.x)+.1*rip+.04*cut);
   sill+=vec3(.28,.54,.61)*smoothstep(.79,1.,rip+curl*.11);
   outgoingLight=mix(sill,outgoingLight,smoothstep(.0,1.26,q.y));
   #include <opaque_fragment>
  `)
 };
 const creek=solid(scene,'Shipwreck Shores • headwaters',xyz,index,colors,m);
 creek.onBeforeRender=()=>{clock.value=(performance.now()*.001)%4096}
}
