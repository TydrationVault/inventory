import {trailBoot112} from './boot-last112.js';
// Fit four independent articulated shoes in one indexed draw. The packed
// rigs share forefoot indices but have two different hind-leg hierarchies.
// Measure the footprint and the narrow part of each pastern in bind space.
import * as T from './three.js?v=18a1fb25';
import {clock34,surfaces34,tier34} from './pbr34.js';
const cuts=new Map();
function last37(mesh,id){
 const packed=!!mesh.material.uniforms.bones,key=(packed?'live/':'local/')+id;
 if(cuts.has(key))return cuts.get(key);
 const {position:P,ids}=mesh.geometry.attributes;
 const back=id==='rottweiler'||id==='frenchie'?42:45;
 const pos=[],bones=[],weights=[],fabric=[],uv=[],idx=[],seams=[];
 const jobs=packed?[28,34,back,back+6]:[10,14,18,22];
 const sides=24;let cover112=Infinity;
 for(const [foot,joint] of jobs.entries()){
  const sign=packed?(foot%2?-1:1):foot<2?-1:1;
  const toe=new T.Box3(),ankle=new T.Box3(),p=new T.Vector3();
  if(packed){
   for(let i=0;i<P.count;i++){
    const part=ids.getX(i);
    if(part===joint||part===joint+1)toe.expandByPoint(p.fromBufferAttribute(P,i));
   }
  }else toe.set(new T.Vector3(-.05,0,-.046),new T.Vector3(.05,.086,.108));
  const span=toe.getSize(new T.Vector3()),mid=toe.getCenter(new T.Vector3());
  const H=Math.max(span.y*1.86,span.x*1.28);
  cover112=Math.min(cover112,H*.66);
  const heel=new T.Box3();
  if(packed){
   for(let i=0;i<P.count;i++){
    const jointId=ids.getX(i),y=P.getY(i);
    if(jointId!==joint-1&&jointId!==joint-2)continue;
    if(y<.54*H)heel.expandByPoint(p.fromBufferAttribute(P,i));
    if(y>.59*H&&y<1.03*H)ankle.expandByPoint(p.fromBufferAttribute(P,i))
   }
  }else ankle.set(new T.Vector3(-.034,.06,-.054),new T.Vector3(.034,.13,.021));
  if(ankle.isEmpty())ankle.copy(heel.isEmpty()?toe:heel);
  const top=ankle.getCenter(new T.Vector3()),footprint=ankle.getSize(new T.Vector3());
  const rear=Math.min(heel.min.z,ankle.min.z,toe.min.z);
  const R=span.x*.579,D=(toe.max.z-rear)*.562,Z=(toe.max.z+rear)*.5;
  const A=Math.max(R*.69,footprint.x*.596),B=Math.max(A*.962,footprint.z*.577);
  const sx=top.x-mid.x,sz=top.z-Z;
  trailBoot112((kind,rows,cols,point,loop)=>{
   const start=pos.length/3;
   for(let row=0;row<=rows;row++)for(let j=0;j<=cols;j++){
    const u=j/cols,t=row/rows,[x,y,z]=point(t,u),i=pos.length/3;
    pos.push(mid.x+x,y,Z+z);fabric.push(kind);uv.push(u,t);
    const shin=packed?T.MathUtils.smoothstep(y/H,.27,.705):0;
    const curl=packed?T.MathUtils.smoothstep(z/D,.055,.897)*.87:0;
    bones.push(joint,joint+1,joint-1,0);
    weights.push((1-shin)*(1-curl),(1-shin)*curl,shin,0);
    if(row&&j)idx.push(i-cols-2,i-cols-1,i,i-cols-2,i,i-1)
   }
   if(loop)for(let i=0;i<=rows;i++)seams.push(start+i*(cols+1),start+i*(cols+1)+cols)
  },{R,D,H,A,B,sx,sz,side:sign,n:sides})
 }
 const g=new T.BufferGeometry();
 for(const [k,a,s] of [['position',pos,3],['ids',bones,4],['weights',weights,4],['fabric37',fabric,1],['uv',uv,2]])
  g.setAttribute(k,new T.BufferAttribute(new Float32Array(a),s));
 g.setIndex(idx);g.computeVertexNormals();g.userData.shared34=true;g.userData.cover112=cover112;g.userData.joints112=jobs;
 const N=g.attributes.normal,a=new T.Vector3(),b=new T.Vector3();
 for(let i=0;i<seams.length;i+=2){
  const j=seams[i],k=seams[i+1];
  a.fromBufferAttribute(N,j).add(b.fromBufferAttribute(N,k)).normalize();
  N.setXYZ(j,a.x,a.y,a.z);N.setXYZ(k,a.x,a.y,a.z)
 }
 cuts.set(key,g);return g
}
// Keep the paw inside the flexible boot when toe bones flex away from
// the outsole. Only the individual dog's draw range changes. Do not edit
// the shared breed index data, the animations or the separate nail pass.
function enclose112(mesh,boots){
 const g=mesh.geometry,I=g.index,{position,ids,part}=g.attributes;
 if(!I||(!ids&&!part))return;
 const packed=!!ids,src=I.array,ordered=new src.constructor(src.length);
 let front=0,back=src.length;
 const inside=i=>{
  if(!packed)return [10,14,18,22].includes(part.getX(i));
  // Measured in bind space. Stop below the folded top, inside the strap.
  const bone=ids.getX(i);
  return position.getY(i)<boots.geometry.userData.cover112&&boots.geometry.userData.joints112.some(j=>bone>=j-2&&bone<=j+1)
 };
 for(let i=0;i<src.length;i+=3){
  const cover=inside(src[i])&&inside(src[i+1])&&inside(src[i+2]);
  const at=cover?(back-=3):front;
  ordered[at]=src[i];ordered[at+1]=src[i+1];ordered[at+2]=src[i+2];
  if(!cover)front+=3
 }
 const {start,count}=g.drawRange;
 I.array=ordered;I.needsUpdate=true;g.setDrawRange(0,front);
 function restore(){
  boots.removeEventListener('removed',restore);
  if(g.index===I&&I.array===ordered){
   I.array=src;I.needsUpdate=true;g.setDrawRange(start,count)
  }
 }
 boots.addEventListener('removed',restore)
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
  vec3 n=normalize(N),rubber=vec3(.135,.151,.171),pearl=vec3(.93,.95,.927);
  float light=.763+.305*abs(dot(n,normalize(vec3(-.5,1.,.87))))+.072*n.y;
  float gleam=pow(abs(dot(normalize(mat3(viewMatrix)*n),normalize(vec3(-.35,.42,1.)))),18.);
  float cloth=texture2D(weave,tex*vec2(4.,1.4)).r;
  vec3 color=rubber*(.89+.1*cloth+.083*cos(42.*tex.y));
  if(piece<.5)color+=vec3(.055)*smoothstep(.35,.67,tex.y);
  if(piece>6.5)color=rubber*.49;
  else if(piece>5.5)color=mix(rubber,dye,.091)*(.81+.19*cloth);
  else if(piece>4.5)color=mix(dye,pearl,.32);
  else if(piece>3.5){
   float rib=sin(tex.x*263.89);
   color=mix(dye,pearl,.45)*(.76+.28*cloth+.031*rib);
  }else if(piece>2.5){
   float hem=smoothstep(.019,.033,min(abs(tex.y-.225),abs(tex.y-.723)));
   color=mix(rubber,dye,.192)*(.715+.38*cloth)+.08*(1.-hem)*step(.28,fract(tex.x*52.));
  }else if(piece>1.5)color=pearl*(.86+.08*cloth+.24*gleam);
  else if(piece>.5){
   color=dye*(.61+.43*cloth);
   if(design==0.){
    vec2 eye=fract(tex*vec2(77.,28.))-.5;
    color*=.79+.21*smoothstep(.12,.36,length(eye));
   }
  }
  float led=piece>1.5&&piece<2.5||piece>4.5&&piece<5.5?1.:0.;
  vec3 neon=dye/max(.024,max(dye.r,max(dye.g,dye.b)));
  gl_FragColor=vec4(color*light+.069*gleam+lux*led*((.87+.28*sin(tex.x*12.566-now*3.))*neon-.46*color),1.);
 }`});
 if(lux)mat.onBeforeRender=()=>clock34.value=(performance.now()%6283185.307)/1000;
 const boots=new T.Mesh(last37(mesh,id),mat);
 boots.name='Four trail boots';boots.frustumCulled=false;mesh.add(boots);enclose112(mesh,boots);return boots
}
