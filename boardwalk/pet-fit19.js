import {tack34} from './pet-tack34.js';
import {skinFinish34,tier34} from './pbr34.js';
// Follow the breed's animated surface. The two planes cut the ribcage
// and the diagonal shoulder line, never the back legs. Cache the bind
// geometry once per breed, not per animal or per frame.
import {style33} from './paws-stock33.js';
import * as T from './three.js?v=18a1fb25';
const v=(...a)=>new T.Vector3(...a),tau=Math.PI*2;
const cache=new Map();
const cuts={ // spine height, front girth, shoulder
 shepherd:[.437,.041,.222],golden:[.399,.046,.22],labrador:[.414,.042,.209],
 rottweiler:[.439,.044,.233],frenchie:[.213,.012,.119]
};
function pattern(id,source){
 const packed=!!source.material.uniforms.bones;
 const [cy,rear,front]=packed?cuts[id]:[0,.045,.233],unit=id==='frenchie'&&packed?.58:1;
 const pos=[],uv=[],idx=[],weights=[],joints=[];
 const fit=[];
 if(source){
  const {index,attributes:a}=source.geometry;
  const points=Array.from({length:a.position.count},(_,i)=>v().fromBufferAttribute(a.position,i));
  for(let k=0;k<index.count;k+=3){
   const ids=[index.getX(k),index.getX(k+1),index.getX(k+2)],p=ids.map(i=>points[i]);
   if(!packed&&a.part.getX(ids[0])!==0)continue;
   if(p.every(q=>q.z<rear-.09*unit||q.y<cy-.23*unit))continue;
   const ab=p[1].clone().sub(p[0]),ac=p[2].clone().sub(p[0]);
   fit.push({o:p[0],ab,ac,n:v().crossVectors(ab,ac),ids})
  }
 }
 const cross=v(),tmp=v();
 // Find first exit point from the inside of the chest, and interpolate
 // the three vertices' influence weights exactly at that contact.
 function trace(z,a,slope){
  const origin=v(0,cy,z),ray=v(Math.cos(a),Math.sin(a)*Math.cos(slope),-Math.sin(a)*Math.sin(slope));
  let nearest=Infinity,face,bary;
  for(const f of fit){
   const det=ray.dot(f.n);if(Math.abs(det)<1e-10)continue;
   tmp.subVectors(f.o,origin);const d=tmp.dot(f.n)/det;
   if(d<=0||d>=nearest)continue;
   cross.crossVectors(tmp,ray);
   const b=cross.dot(f.ac)/det,c=-cross.dot(f.ab)/det;
   if(b<-.00001||c<-.00001||b+c>1.00001)continue;
   nearest=d;face=f;bary=[1-b-c,b,c]
  }
  const total=new Map();
  if(face&&packed){
   const attrs=source.geometry.attributes;
   for(let i=0;i<3;i++)for(let j=0;j<4;j++){
    const k=4*face.ids[i]+j,b=attrs.ids.array[k];
    total.set(b,(total.get(b)||0)+bary[i]*attrs.weights.array[k])
   }
  }else if(face)total.set(0,1);
  else{
   const w=.127+.027*Math.min(1,Math.max(0,z/.16)),h=.15+.037*Math.min(1,Math.max(0,z/.16));
   nearest=unit/Math.hypot(ray.x/w,ray.y/h);total.set(4,1)
  }
  const pairs=[...total].sort((a,b)=>b[1]-a[1]).slice(0,4);
  const sum=pairs.reduce((n,p)=>n+p[1],0);
  return {p:origin.addScaledVector(ray,nearest),ray,ids:Array.from({length:4},(_,i)=>pairs[i]?.[0]||0),wts:Array.from({length:4},(_,i)=>(pairs[i]?.[1]||0)/sum)}
 }
 function tape(count,along,width,key){
  const strip=[[-1,.002],[-1,.007],[-.89,.01],[0,.012],[.89,.01],[1,.007],[1,.002]];
  for(let i=0;i<=count;i++)for(const [j,[offset,lift]] of strip.entries()){
   const {p,ray,ids,wts}=along(i/count,width*offset*unit);
   const k=pos.length/3;
   pos.push(...p.addScaledVector(ray,lift*unit).toArray());
   weights.push(...wts);joints.push(...ids);uv.push(offset,key+i/count*.88);
   if(i&&j)idx.push(k-8,k-7,k,k-8,k,k-1)
  }
 }
 for(const [z,slope] of [[rear,.065],[front,.61]])tape(56,(t,x)=>trace(z+x,t*tau,slope),.018,0);
 for(const a of [.21,Math.PI-.21,Math.PI/2]){
  const rise=a===Math.PI/2;
  tape(28,(t,x)=>trace(rear+(front-rear)*t,a+x/(unit*.147)+(rise?0:.12*Math.sin(t*Math.PI)*(a<1?1:-1)),.065+.545*t),rise?.025:.014,1)
 }
 const mounts=[];
 for(const [angle,z,slope,type] of [[Math.PI*.5,rear,.065,'ring'],[Math.PI-.24,rear,.065,'buckle'],[.24,rear,.065,'buckle'],[Math.PI-.265,front,.61,'badge']]){
  const bind=trace(z,angle,slope),axis=v(0,Math.sin(slope),Math.cos(slope));
  const out=bind.ray,across=axis.clone().cross(out).normalize();
  const at=(x,y,h)=>bind.p.clone().addScaledVector(out,(.011+h)*unit)
    .addScaledVector(across,x*unit).addScaledVector(axis,y*unit);
  mounts.push({type,bind,at})
 }
 return {pos,uv,idx,weights,joints,mounts}
}
export function harness19(mesh,id,tint,style=0,item={}){
 const packed=!!mesh.material.uniforms.bones;
 const key=(packed?'skin/':'local/')+id;
 if(!cache.has(key))cache.set(key,pattern(id,mesh));
 const cut=cache.get(key),{pos,uv,idx,joints,weights}=cut;
 // Geometry is immutable across outfits. Each animal retains its own
 // animation palette, material, dye, hardware and leash anchors.
 if(!cut.geometry){
  const g=cut.geometry=new T.BufferGeometry();
  for(const [name,data,size] of [['position',pos,3],['uv',uv,2],['ids',joints,4],['weights',weights,4]])g.setAttribute(name,new T.BufferAttribute(Float32Array.from(data),size));
  g.setIndex(idx);g.computeVertexNormals();g.userData.shared34=true
 }
 const g=cut.geometry;
 const bone=mesh.material.uniforms.bones||mesh.material.uniforms.rig;
 const vertexShader=packed?mesh.material.vertexShader:('uniform mat4 rig['+bone.value.length/16+'];varying vec3 N;varying vec2 tex;void main(){tex=uv;N=normal;gl_Position=projectionMatrix*modelViewMatrix*rig[0]*vec4(position,1.);}');
 const dye=new T.Color(tint).convertLinearToSRGB(),peak=Math.max(.01,dye.r,dye.g,dye.b);
 const neon=dye.clone().multiplyScalar(1/peak);
 if(peak<.08)neon.copy(dye).multiplyScalar(5).addScalar(.12);
 const mat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{style:{value:style},...(packed?{bones:bone}:{rig:bone}),dye:{value:dye},neon:{value:neon}},vertexShader,
  fragmentShader:`varying vec3 N;varying vec2 tex;uniform vec3 dye;uniform vec3 neon;uniform float style;
  void main(){
   float x=abs(tex.x), y=fract(tex.y), fold=max(0.,cos(3.14*x*.5));
   float stitches=step(.49,fract(y*(tex.y<1.?95.:25.)))*(1.-smoothstep(.035,.075,abs(x-.79)));
   float cord=1.-smoothstep(.027,.069,abs(x-.88));
   vec3 web=dye*(.79+.18*fold+.047*sin(210.*x+sin(87.*y)))+.32*stitches;
   vec3 light=neon*(.82+.15*fold)+.15*pow(fold,16.);
   vec3 stripe=mix(web,light,1.-smoothstep(.28,.4,x))+.12*neon*pow(fold,1.6);
   if(style>0.){
    float u=tex.x,v=y*(tex.y<1.?36.:9.);
    float accent=style==1.?step(.44,x)*step(x,.68):
     style==2.?mod(floor(v*2.)+step(0.,u),2.):
     style==3.?step(.55,fract(v+u*.45)):
     style==4.?step(.86,abs(sin(v*4.+u*4.)*sin(v*4.-u*4.))):
     step(abs(.64*fract(v)-.32)+x*.46,.28);
    stripe=mix(style==5.?stripe:web,vec3(1.,.95,.78),accent*.78);
   }
   vec3 brass=mix(vec3(.22,.15,.1),vec3(1.,.81,.36),.43+.48*fold);
   vec3 n=normalize(N);
   float lit=.80+.21*dot(n,normalize(vec3(-.42,.91,.51)))+.08*n.y;
   float braid=1.-smoothstep(.012,.053,abs(tex.x-.58-.061*sin(155.*y)));
   if(style==3.||style==5.)stripe=mix(stripe,brass,braid);
   gl_FragColor=vec4(mix(stripe,style==5.?light*1.23:vec3(.93,.88,.75),cord*.76)*lit,1.);
  }`});
 const band=new T.Mesh(g,mat);band.frustumCulled=false;band.name=style===0||style===5?'Glow harness':'Fitted harness';mesh.add(band);
 skinFinish34(mat,item,band,style===4?'quilt':style===3?'rope':tier34(item)===1?'leather':'webbing','vec2(tex.x,tex.y*9.)','N');
 tack34(band,mesh,item,cache.get(key).mounts.filter(m=>m.type!=='badge'||tier34(item)));
 if(style>0&&style!==5)return band;
 // Bake a soft light footprint into bind space at the first fitting.
 // The existing coat shader carries it through every animation without
 // a separate transparent shell, light or render pass.
 const patternData=cache.get(key),fur=mesh.geometry.attributes;
 if(!patternData.light){
  const light=new Float32Array(fur.position.count),r=packed&&id==='frenchie'?.038:.067;
  for(let i=0;i<light.length;i++){
   if(!packed&&fur.part.getX(i)!==0)continue;
   const x=fur.position.getX(i),y=fur.position.getY(i),z=fur.position.getZ(i);
   if(z<-.04||z>.44||packed&&y<(id==='frenchie'?.10:.20))continue;
   let d=r*r;
   for(let n=9;n<pos.length;n+=21){
    const s=(x-pos[n])**2+(y-pos[n+1])**2+(z-pos[n+2])**2;
    if(s<d)d=s
   }
   light[i]=(1-d/(r*r))**2
  }
  patternData.light=light
 }
 fur.spill.array.set(patternData.light);fur.spill.needsUpdate=true;
 mesh.material.uniforms.glow19.value.copy(neon).multiplyScalar(.49);
 return band
}
// Camera-facing soft particles. A single draw per animal, no texture
// loads. Soap film uses a thin iridescent rim and two curved highlights.
export function finish19(parent,foam,color){
 const n=foam?13:25,g=new T.BufferGeometry(),position=[],idx=[],uv=[],seeds=[];
 for(let i=0;i<n;i++){
  const a=i*2.399963;
  for(let j=0;j<4;j++){
   position.push(.22*Math.sin(a),.045+.12*Math.sin(2*a),.35*Math.cos(a)+.036);
   uv.push(j&1?1:-1,j&2?1:-1);seeds.push((i*.618)%1)
  }
  const k=i*4;idx.push(k,k+1,k+2,k+1,k+3,k+2)
 }
 for(const [name,data,size] of [['position',position,3],['uv',uv,2],['seed',seeds,1]])g.setAttribute(name,new T.BufferAttribute(Float32Array.from(data),size));
 g.setIndex(idx);
 const mat=new T.ShaderMaterial({depthWrite:false,transparent:true,uniforms:{clock:{value:0},dye:{value:new T.Color(color||'#ffe578').convertLinearToSRGB()},soap:{value:foam?1:0}},
  vertexShader:`uniform float clock,soap;attribute float seed;varying vec2 xy;varying float a,f;
   void main(){
    float t=fract(seed+clock*(.36+seed*.17));
    f=seed*17.+clock;
    a=sin(t*3.14159265);
    float r=(.033+seed*.032)*a;
    vec3 center=position+vec3(.04*cos(f+t*3.),t*mix(.11,.44,soap),.03*sin(f));
    vec4 c=modelViewMatrix*vec4(center,1.);
    c.xy+=uv*r*length(modelMatrix[0].xyz);
    gl_Position=projectionMatrix*c;xy=uv;
   }`,
  fragmentShader:`varying vec2 xy;varying float a,f;uniform float soap;uniform vec3 dye;
   void main(){
    float r=length(xy);if(r>=1.)discard;
    if(soap>.5){
     vec3 film=.76+.24*cos(vec3(1.,3.1,5.5)+xy.y*4.+f);
     float rim=smoothstep(.53,.96,r);
     float glint=1.-smoothstep(.02,.26,length((xy-vec2(-.38,.54))*vec2(.69,1.7)));
     glint+=1.-smoothstep(.03,.13,length(xy-vec2(.59,-.39)));
     gl_FragColor=vec4(mix(dye,film,.26)+glint,a*(.07+.55*rim+glint)*smoothstep(0.,.085,1.-r));
    }else{
     float glint=exp(-85.*r*r);
     vec3 pearl=mix(dye,vec3(1.),.52*glint);
     gl_FragColor=vec4(pearl,a*(exp(-6.4*r*r)+.29*pow(1.-r,2.)));
    }
   }`});
 const o=new T.Mesh(g,mat);o.frustumCulled=false;o.name=foam?'Bath bubbles':'Fresh coat';o.renderOrder=5;parent.add(o);return o
}

// Cut a made-to-measure jacket from the actual bind mesh. Keep UVs in
// bind space and reuse the dog's bone palette so a seam follows the same
// weighted skin through sit, sprint, shake and lie animations. Copy only
// the patch's vertices so changing outfits can't dispose the dog's VBOs.
const jacketCuts=new WeakMap();
function jacketPattern(g,packed,cy,unit){
 const {index,attributes:a}=g,points=a.position,faces=[],refs=[],ids=new Map();
 const add=i=>{
  if(!ids.has(i)){ids.set(i,refs.length);refs.push(i)}
  faces.push(ids.get(i))
 };
 for(let t=0;t<index.count;t+=3){
  const i=index.getX(t),j=index.getX(t+1),k=index.getX(t+2);
  if(!packed&&a.part.getX(i)!==0)continue;
  if([i,j,k].every(n=>points.getY(n)<cy-.16*unit)||
     [i,j,k].every(n=>points.getZ(n)>.22*unit)||
     [i,j,k].every(n=>points.getZ(n)<-.29*unit))continue;
  add(i);add(j);add(k)
 }
 const attrs=(packed?['position','normal','ids','weights']:['position','normal','part']).map(name=>{
  const {array,itemSize:n}=a[name],out=new array.constructor(n*refs.length);
  for(let i=0;i<refs.length;i++)for(let j=0;j<n;j++)out[i*n+j]=array[refs[i]*n+j];
  return [name,out,n]
 });
 return {attrs,faces}
}
export function apparel33(mesh,id,item){
 const {bones,rig}=mesh.material.uniforms,source=mesh.geometry;
 const unit=bones&&id==='frenchie'?.58:1,cy=bones?cuts[id][0]:0;
 const key=source.attributes.position.array;
 if(!jacketCuts.has(key))jacketCuts.set(key,jacketPattern(source,!!bones,cy,unit));
 const {attrs,faces}=jacketCuts.get(key),g=new T.BufferGeometry();
 for(const [name,data,size] of attrs)g.setAttribute(name,new T.BufferAttribute(data,size));
 g.setIndex(faces);
 // Depth bias is below the webbing. Exact coincident bind positions avoid
 // opening seams at mirrored UV islands and hard fur normals.
 const vertexShader='varying vec3 cut33;\n'+mesh.material.vertexShader.replace('void main(){','void main(){cut33=position;');
 const mat=new T.ShaderMaterial({polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
  uniforms:{...(bones?{bones}:{rig}),unit:{value:unit},cy:{value:cy},style:{value:style33(item)},dye:{value:new T.Color(item.color).convertLinearToSRGB()}},
  vertexShader,fragmentShader:`
  varying vec3 cut33,N;uniform float cy,unit,style;uniform vec3 dye;
  void main(){
   vec3 p=(cut33-vec3(0.,cy,0.))/unit;
   float x=.132*atan(p.x,p.y),w=abs(x),z=p.z;
   float hem=min(min(z+.225-.101*smoothstep(.07,.26,w),.155-.072*smoothstep(.045,.25,w)-z),.244-w);
   if(hem<0.)discard;
   vec3 n=normalize(N),white=vec3(1.,.95,.84),gold=vec3(1.,.78,.32);
   vec3 fabric=dye*(.96+.034*cos(795.*x)*cos(540.*z));
   float stripe=abs(fract(z*11.5)-.5);
   vec2 q=fract(vec2(x*10.+floor(z*10.)*.5,z*10.))-.5;
   float a=atan(q.y,q.x),r=length(q);
   if(style==1.){
    fabric*=.94+.06*cos(z*88.);
    if(abs(z+.057)<.023||abs(z-.077)<.015)fabric=white;
    if(w<.009)fabric=vec3(.13,.19,.24);
   }else if(style==2.){
    if(r<.215+.111*cos(5.*a))fabric=white;
    if(r<.074)fabric=gold;
   }else if(style==3.){
    if(stripe<.13||stripe>.45)fabric=white;
   }else if(style==4.){
    if(w<.007)fabric*=.63;
    if(length(vec2(x,mod(z+.01,.063)-.0315))<.006)fabric=gold;
    if(abs(z+.117)<.011)fabric=white;
   }else if(style==5.){
    if(abs(w-.145+.041*cos(12.*z))<.006)fabric=white;
    if(w<.022)fabric*=.62;
   }else if(style==6.){
    float braid=abs(fract(x*22.+.17*sin(z*136.))-.5);
    fabric*=1.+.19*cos(braid*14.);
    if(braid<.057)fabric=mix(fabric,white,.36);
   }else if(style==7.){
    float sun=length(vec2(w-.148,z+.042));
    if(sun<.059&&mod(z+.042,.011)>.002)fabric=gold;
    if(abs(z+.125+.009*sin(81.*x))<.006)fabric=white;
   }else if(style==8.){
    if(r<.18+.115*cos(5.*a))fabric=gold;
    if(length(q-.32)<.035)fabric=white;
   }
   if(hem<.011)fabric=style==8.?gold:white;
   if(abs(hem-.015)<.0014&&fract(87.*(x+z))<.58)fabric=white;
   float light=.81+.24*dot(n,normalize(vec3(-.6,.91,.66)))+.09*n.y;
   float sheen=(style==4.?.27:.07)*pow(max(0.,dot(n,normalize(vec3(-.34,.73,.41)))),14.);
   gl_FragColor=vec4(fabric*light+sheen,1.);
  }`});
 const garment=new T.Mesh(g,mat);
 garment.name='Salty Paws • fitted apparel';garment.frustumCulled=false;
 mesh.add(garment);
 const kind=['','quilt','cotton','knit','neoprene','neoprene','knit','cotton','quilt'][style33(item)]||'cotton';
 skinFinish34(mat,item,garment,kind,'vec2(.132*atan(cut33.x,cut33.y-cy),cut33.z)*8./unit','N');
 return garment
}
