// Fit four independent articulated shoes in one indexed draw. The packed
// rigs share forefoot indices but have two different hind-leg hierarchies.
// Measure the footprint and the narrow part of each pastern in bind space.
import * as T from './three.js?v=18a1fb25';
import {clock34,surfaces34,tier34} from './pbr34.js';
const cuts=new Map(),tau=2*Math.PI;
function last37(mesh,id){
 const packed=!!mesh.material.uniforms.bones,key=(packed?'live/':'local/')+id;
 if(cuts.has(key))return cuts.get(key);
 const {position:P,ids}=mesh.geometry.attributes;
 const back=id==='rottweiler'||id==='frenchie'?42:45;
 const pos=[],bones=[],weights=[],fabric=[],uv=[],idx=[];
 const jobs=packed?[28,34,back,back+6]:[10,14,18,22];
 const sides=18;
 for(const [foot,joint] of jobs.entries()){
  const sign=packed?(foot%2?-1:1):foot<2?-1:1;
  const toe=new T.Box3(),ankle=new T.Box3(),p=new T.Vector3();
  if(packed){
   for(let i=0;i<P.count;i++){
    const part=ids.getX(i);
    if(part===joint||part===joint+1)toe.expandByPoint(p.fromBufferAttribute(P,i));
    if(part===joint-1&&P.getY(i)<(id==='frenchie'?.049:.085))ankle.expandByPoint(p.fromBufferAttribute(P,i))
   }
  }else{
   toe.set(new T.Vector3(-.05,0,-.041),new T.Vector3(.05,.083,.109));
   ankle.set(new T.Vector3(-.034,.015,-.058),new T.Vector3(.034,.121,.036))
  }
  const span=toe.getSize(new T.Vector3()),mid=toe.getCenter(new T.Vector3()),top=ankle.getCenter(new T.Vector3());
  const R=span.x*.604,D=(toe.max.z-Math.min(ankle.min.z,toe.min.z))*.555;
  const H=Math.max(span.y*1.95,R*2.42),Z=toe.max.z+.135*D-D;
  const collarRadius=Math.max(R*.86,(ankle.max.x-ankle.min.x)*.62);
  function vertex(x,y,z,kind,u,v){
   const i=pos.length/3;
   pos.push(x,y,z);fabric.push(kind);uv.push(u,v);
   const shin=packed?T.MathUtils.smoothstep(y/H,.33,.85):0;
   const curl=packed?T.MathUtils.smoothstep((z-mid.z)/D,-.12,.8)*.93:0;
   bones.push(joint,joint+1,joint-1,0);
   weights.push((1-shin)*(1-curl),(1-shin)*curl,shin,0);
   return i
  }
  // Height, side and toe clearance, forward shift toward the ankle.
  function loft(kind,rows){
   for(const [row,[h,r,d,slide]] of rows.entries()){
    const x=mid.x+(top.x-mid.x)*slide,z=Z+(top.z-Z)*slide;
    for(let n=0;n<=sides;n++){
     const a=tau*n/sides,round=b=>Math.sign(b)*Math.pow(Math.abs(b),.79);
     const i=vertex(x+round(Math.sin(a))*r*R,h*H,z+round(Math.cos(a))*d*D,kind,n/sides,h);
     if(row&&n)idx.push(i-sides-2,i-sides-1,i,i-sides-2,i,i-1)
    }
   }
  }
  const w=collarRadius/R,l=collarRadius/D;
  loft(0,[[-.017,.01,.01,0],[-.014,.94,.97,0],[.034,1.06,1.03,0],[.154,1.06,1.03,0],[.214,1,1,0]]);
  loft(1,[[.14,1,1,0],[.3,1,1,0],[.40,.986,.937,.055],[.55,.935,.78,.46],[.68,w,l,1],[.96,w,l,1],[1,w*.94,l*.93,1],[.985,w*.75,l*.77,1],[.91,w*.72,l*.72,1]]);
  loft(2,[[.178,1.044,1.02,0],[.227,1.045,1.013,0]]);
  loft(3,[[.688,w*1.01,l*1.01,1],[.701,w*1.068,l*1.068,1],[.862,w*1.068,l*1.068,1],[.87,w*1.01,l*1.01,1]]);
  function block(x,y,z,a,b,c,kind){
   const i=pos.length/3;
   for(let j=0;j<8;j++)vertex(x+a*(j&1?.5:-.5),y+b*(j&2?.5:-.5),z+c*(j&4?.5:-.5),kind,0,0);
   for(const f of ['0231','4576','0462','1375','0154','2673']){
    const [a,b,c,d]=[...f].map(n=>i+Number(n));idx.push(a,b,c,a,c,d)
   }
  }
  for(const side of [-1,1])for(let i=-2;i<=2;i++)
   block(mid.x+side*R*(.9-.058*i*i),.048*H,Z+i*.35*D,.33*R,.136*H,.188*D,0);
  const x=top.x+sign*collarRadius*1.069;
  block(x,.777*H,top.z,.19*R,.196*H,.54*D,4);
  block(x+sign*.104*R,.777*H,top.z,.1*R,.139*H,.405*D,3)
 }
 const g=new T.BufferGeometry();
 for(const [k,a,s] of [['position',pos,3],['ids',bones,4],['weights',weights,4],['fabric37',fabric,1],['uv',uv,2]])
  g.setAttribute(k,new T.BufferAttribute(new Float32Array(a),s));
 g.setIndex(idx);g.computeVertexNormals();g.userData.shared34=true;
 cuts.set(key,g);return g
}
export function boots37(mesh,id,item){
 const {bones,rig}=mesh.material.uniforms,pattern=surfaces34(item.fabric34||'mesh');
 const source=bones?mesh.material.vertexShader:
  'uniform mat4 rig['+rig.value.length/16+'];attribute vec4 ids;varying vec3 N;varying vec2 tex;void main(){mat4 m=rig[int(ids.x)];N=mat3(modelMatrix*m)*normal;tex=uv;gl_Position=projectionMatrix*modelViewMatrix*m*vec4(position,1.);}';
 const dye=new T.Color(item.color).convertLinearToSRGB(),lux=+(tier34(item)===2);
 const mat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{...(bones?{bones}:{rig}),weave:{value:pattern.map},dye:{value:dye},now:clock34,lux:{value:lux},design:{value:item.variant37||0}},
 vertexShader:'attribute float fabric37;varying float piece;\n'+source.replace('void main(){','void main(){piece=fabric37;'),
 fragmentShader:`varying vec3 N;varying vec2 tex;varying float piece;uniform sampler2D weave;uniform vec3 dye;uniform float now,lux,design;
 void main(){
  vec3 n=normalize(N),rubber=vec3(.086,.103,.127),pearl=vec3(.83,.88,.91);
  float light=.77+.28*abs(dot(n,normalize(vec3(-.5,1.,.87))))+.08*n.y;
  float gleam=pow(abs(dot(normalize(mat3(viewMatrix)*n),normalize(vec3(-.35,.42,1.)))),15.);
  vec3 color=rubber;
  if(piece>3.5)color=pearl*.65+gleam;
  else if(piece>2.5)color=mix(rubber,pearl,.79*step(abs(tex.y-.78),.019));
  else if(piece>1.5)color=mix(dye,pearl,.74);
  else if(piece>.5){
   color=dye*(.63+.41*texture2D(weave,tex*vec2(4.,1.4)).r);
   float seam=abs(tex.y-.379-.14*cos(6.283*tex.x));
   color=mix(color,rubber,1.-smoothstep(.007,.027,seam));
   if(design==0.){
    vec2 eye=fract(tex*vec2(37.,17.))-.5;
    color*=.56+.44*smoothstep(.12,.34,length(eye));
   }
   if(design==2.)color=mix(color,rubber,smoothstep(.57,.65,tex.y+.41*cos(tex.x*6.283)));
   if(design>=3.){
    float arc=abs(tex.y-.512-.074*sin(18.85*tex.x));
    color+=dye*(1.-smoothstep(.009,.033,arc))*(1.03+.56*sin(12.56*tex.x-now*3.));
   }
   if(tex.y>.928)color*=.49;
  }
  float led=piece>1.5&&piece<2.5?1.:piece>2.5&&piece<3.5?step(abs(tex.y-.78),.024):0.;
  vec3 neon=dye/max(.024,max(dye.r,max(dye.g,dye.b)));
  gl_FragColor=vec4(color*light+.087*gleam+lux*led*(.65+.44*sin(tex.x*12.566-now*3.))*neon,1.);
 }`});
 if(lux)mat.onBeforeRender=()=>clock34.value=(performance.now()%6283185.307)/1000;
 const boots=new T.Mesh(last37(mesh,id),mat);
 boots.name='Four trail boots';boots.frustumCulled=false;mesh.add(boots);return boots
}
