// Woven highlights in bind space. The cape has dedicated atlas strips for
// the gilt piping, the constellation, the connecting wire and the jewel.
import * as T from './three.js?v=18a1fb25';

export function premium26(x){
 return !x.city17&&!x.k?.startsWith('city/')&&/^P\d{3}$/.test(x.design516)
}

// Weld normals across atlas seams, keeping the lining and ornament edges crisp.
const trainCache=new WeakMap();
export function trainNormals26(asset){
 if(trainCache.has(asset))return trainCache.get(asset);
 const {pos,nrm,uv}=asset,out=nrm.slice(),edges=new Map();
 for(let i=0;i<pos.length;i+=3){
  if(uv[i/3*2+1]>=9/22)continue;
  const key=pos[i]+','+pos[i+1]+','+pos[i+2],prev=edges.get(key);
  if(prev==null){edges.set(key,i);continue}
  const a=nrm[i]+nrm[prev],b=nrm[i+1]+nrm[prev+1],c=nrm[i+2]+nrm[prev+2];
  const len=Math.hypot(a,b,c)||1;
  out[i]=out[prev]=a/len;out[i+1]=out[prev+1]=b/len;out[i+2]=out[prev+2]=c/len
 }
 trainCache.set(asset,out);
 return out
}

export const celestial26=`
#ifdef STARS26
 // Camera-independent coordinates keep the stars pinned when cloth moves.
 float field26(vec2 point,float clock){
  vec2 cell=floor(point);
  vec3 v=fract(vec3(cell.xyx)*vec3(.1031,.1030,.0973));
  v+=dot(v,v.yzx+33.33);
  v=fract((v.xxy+v.yzz)*v.zyx);
  vec2 d=abs(fract(point)-(.21+.58*v.xy));
  float k=.5+.5*cos(clock*2.8+6.283*v.z);
  float f=k*k*k*k;
  float r=dot(d,d);
  float core=exp2(-245.*r);
  float rays=exp2(-155.*d.x*d.y-22.*r);
  return (.21+.79*f)*(.6*core+.57*f*rays+.08*exp2(-24.*r))*smoothstep(.47,.89,v.x);
 }
 float trim26(vec2 uv,vec3 ink,vec3 p){
  #ifdef STAR_CAPE26
   return step(10.,floor(uv.y*22.));
  #else
   // Pick out light embroidery from the source textile, never from its
   // user tint. A white custom dye must not become a solid light source.
   float value=max(ink.r,max(ink.g,ink.b));
   float ornament=smoothstep(.67,.98,value)*smoothstep(.095,.31,value-min(ink.r,min(ink.g,ink.b)));
   float seam=0.;
   #if defined(STAR_COAT26)
    seam=abs(p.y-.995)-.003;
   #elif defined(STAR_LEGS26)
    seam=abs(p.y-.961)-.003;
   #elif defined(STAR_SHOE26)
    seam=abs(p.y-.045)-.002;
   #else
    seam=.1;
   #endif
   return max(.63*ornament,1.-smoothstep(.0,.004,seam));
  #endif
 }
 vec3 prestige26(vec3 lit,vec3 ink,vec2 uv,vec3 p,vec3 n,vec3 view,float metal){
  float clock=glow516.y;
  float rank=clamp(glow516.x/3.,.28,1.);
  float edge=1.-abs(dot(view,n));edge*=edge;
  vec3 r=reflect(-view,n);
  float horizon=smoothstep(-.16,.34,r.y);
  float key=pow(max(0.,dot(r,normalize(vec3(.41,.49,.84)))),24.);
  float band=.5+.5*cos(8.*r.x+3.*r.y+clock*1.2);
  float beam=pow(.5+.5*cos(p.y*9.+p.x*3.+p.z*5.+2.05*clock),10.);
  float gloss=.21+.42*horizon+.36*band*band+.37*beam+1.68*key;
  #ifdef STAR_CAPE26
   vec2 cloth=p.xy;
  #else
   vec2 cloth=vec2(p.x+.68*p.z,p.y-.21*p.z);
  #endif
  float flecks=field26(cloth*14.,clock);
  vec3 pearl=vec3(.33,.61,1.)+.16*cos(p.y*9.+p.x*5.+clock+vec3(.5,2.,4.2));
  vec3 gold=vec3(1.,.554,.115);
  #ifdef STAR_CAPE26
   // The gold setting, heart stone and enamel use separate responses.
   // Leave the midnight fabric dark so even sunlit embroidery stays clear.
   float region=floor(uv.y*22.);
   vec2 q=p.xy-vec2(.0165,-.493);
   float d=length(q);
   float ray=.5+.5*cos(12.*atan(q.y,q.x+.000001)+clock*.46);
   vec3 gem=mix(vec3(.25,.019,1.),vec3(.24,.84,1.),.5+.5*r.x);
   if(region>=15.)return .16*lit+gem*(gloss+.42*beam)+vec3(.64,.76,1.)*(.52*edge+.11+key*2.);
   if(region>=13.)return .17*lit+pearl*(.48+.44*gloss+beam);
   if(region>=10.)return .12*lit+gold*(.73+.67*gloss)+vec3(.93,.86,.57)*(.02+.16*gloss+.7*beam);
   float ring=abs(d-.148);
   float orbit=exp2(-370.*ring)*(.26+.39*ray)+exp2(-590.*abs(d-.139))*.28;
   float aurora=.5+.5*sin(p.y*9.+sin(p.x*13.+clock*.53)*1.8+clock*.8);
   float fog=exp2(-64.*d*d);
   vec3 silk=mix(ink,vec3(.16,.18,.52),.33);
   vec3 velvet=lit*.68+silk*(.075+.08*aurora*aurora+.048*beam)+pearl*(.011+.037*band*band+.113*edge);
   float extent=.251-.207*p.y-.03*p.y*p.y;
   float piping=exp2(-87.*abs(extent-abs(p.x+.037*p.y)));
   float dust=field26(cloth*32.,clock*.45);
   return velvet+gem*fog*(.4+.27*ray)+gold*(orbit+.31*piping)+vec3(.86,.89,1.)*(flecks*1.51+.18*dust);
  #else
   vec3 thread=mix(ink,vec3(.95,.91,.84),.27);
   vec3 gild=mix(gold,thread,.65);
   float gain=.48+.43*rank;
   vec3 satin=pearl*(.105*edge+.027*band*band+.023*beam)+thread*key*.33;
   return lit+gain*(satin+gild*metal*(.19+gloss*.52)+thread*flecks*.94);
  #endif
 }
#endif
`;

// One fixed batch of eight to twenty camera-facing sparks per dressed
// avatar. Each emission samples a vertex on the posed garment. Coordinates
// stay in world space after release, so the trail lags behind a running player.
const vertex=`
uniform vec4 stars26[20];
uniform vec2 beams26[20];
varying vec2 xy;
varying vec2 glow;
void main(){
 int id=int(position.x);
 vec4 star=stars26[id];
 vec4 center=viewMatrix*vec4(star.xyz,1.);
 center.xy+=uv*star.w;
 xy=uv;glow=beams26[id];
 gl_Position=projectionMatrix*center;
}`;
const fragment=`
varying vec2 xy;
varying vec2 glow;
void main(){
 vec2 p=abs(xy);
 float r=dot(p,p);
 float halo=exp2(-6.*r);
 float core=exp2(-118.*r);
 float arms=exp2(-68.*p.x*p.y-4.95*r);
 float shine=glow.x*(.16*halo+.75*arms+core);
 vec3 hue=mix(vec3(.57,.77,1.),vec3(1.,.78,.33),glow.y);
 gl_FragColor=vec4(hue+core*.56,shine);
}`;
function pointAt(out,item,i){
 const {mesh,x}=item;
 out.fromArray(x.A.pos,i*3);
 if(mesh.material.defines.STAR_CAPE26)out.z-=.035;
 if(x.A.skin){
  const {wts,jidx}=x.A,m=mesh.material.uniforms.bones.value;
  const a=out.x,b=out.y,c=out.z;out.set(0,0,0);
  for(let j=i*4;j<i*4+4;j++){
   const w=wts[j],k=jidx[j]*12;
   if(!w)continue;
   out.x+=w*(a*m[k]+b*m[k+1]+c*m[k+2]+m[k+3]);
   out.y+=w*(a*m[k+4]+b*m[k+5]+c*m[k+6]+m[k+7]);
   out.z+=w*(a*m[k+8]+b*m[k+9]+c*m[k+10]+m[k+11]);
  }
 }
 return out.applyMatrix4(mesh.matrixWorld);
}
export function sparks26(group,pieces,v){
 const garments=pieces.filter(p=>premium26(p.x));
 if(!garments.length)return;
 const cape=garments.find(p=>p.x.design516==='P133');
 const count=Math.min(20,(cape?14:6)+2*garments.length);
 const pos=new Float32Array(count*12),uv=new Float32Array(count*8);
 const stars=new Float32Array(80),beams=new Float32Array(40),tri=new Uint16Array(count*6);
 const data=Array.from({length:count},(_,i)=>{
  const item=cape&&i%2===0?cape:garments[Math.floor(i/(cape?2:1))%garments.length];
  const j=i*4;
  for(let k=j;k<j+4;k++)pos[k*3]=i;
  uv.set([-1,-1,1,-1,1,1,-1,1],i*8);
  tri.set([j,j+1,j+2,j,j+2,j+3],i*6);
  return {item,p:new T.Vector3(),seed:(1+i)*.61803399%1,born:-1,life:.74+.52*((i*.413)%1)};
 });
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.BufferAttribute(pos,3));
 geometry.setAttribute('uv',new T.BufferAttribute(uv,2));geometry.setIndex(new T.BufferAttribute(tri,1));
 const sprite=new T.Mesh(geometry,new T.ShaderMaterial({
  uniforms:{stars26:{value:stars},beams26:{value:beams}},
  vertexShader:vertex,fragmentShader:fragment,blending:2,transparent:true,depthWrite:false,toneMapped:false
 }));
 sprite.name='Vault • starlight';sprite.frustumCulled=false;sprite.renderOrder=2;
 const eye=new T.Vector3(),last=new T.Vector3(),origin=new T.Vector3();
 let near=false,previous=-1;
 sprite.onBeforeRender=(renderer,scene,camera)=>{
  origin.setFromMatrixPosition(group.matrixWorld);
  const d2=eye.setFromMatrixPosition(camera.matrixWorld).distanceToSquared(origin);
  if(d2>196){
   if(near){geometry.setDrawRange(0,0);near=false}
   return
  }
  const t=v.life,reset=!near||last.distanceToSquared(origin)>4||t-previous>.35;
  if(!reset&&previous===t)return;
  geometry.setDrawRange(0,tri.length);near=true;last.copy(origin);previous=t;
  for(let i=0;i<count;i++){
   const a=data[i],{item,seed,p,life}=a;
   const cycle=t/life+seed,born=Math.floor(cycle),age=cycle-born;
   if(reset||born!==a.born){
    const ids=item.mesh.geometry.index.array;
    const pick=Math.floor((born*.371+seed*12.673)%1*ids.length);
    pointAt(p,item,ids[pick]);
    const length=item.x.slot==='back'?.1:.04;
    p.x+=length*(seed-.5);
    p.z+=length*(.5-((seed*7)%1));
    a.born=born
   }
   const visibility=item.mesh.visible?Math.sin(Math.PI*age):0;
   const size=(.014+.018*seed)*(item===cape?1.4:1)*(.65+.75*visibility);
   const alpha=visibility*visibility*(1-d2/196);
   const x=p.x+age*.038*Math.sin(seed*63.+age*3.),y=p.y+age*(.04+.095*seed);
   const j=i*4;
   stars[j]=x;stars[j+1]=y;stars[j+2]=p.z;stars[j+3]=size;
   beams[i*2]=alpha;beams[i*2+1]=i%2
  }
 };
 geometry.setDrawRange(0,0);group.add(sprite)
}
