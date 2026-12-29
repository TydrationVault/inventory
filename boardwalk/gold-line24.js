// One draw call per scene. Each quad is an independent chevron. Nothing joins
// adjacent arrows, including behind railings, at corners or in reduced motion.
import * as T from './three.js?v=18a1fb25';
import {markerLayer} from './guide-markers18.js';

export const breath24=(seconds,still=false)=>still?1:.55+.45*Math.cos(seconds*Math.PI*2/2.6);
export function goldLine24(root,ground){
 const cap=512,xyz=new Float32Array(cap*12),uv=new Float32Array(cap*8),indices=[];
 for(let i=0;i<cap;i++){
  const a=i*4;
  indices.push(a,a+1,a+2,a+2,a+1,a+3);
  uv.set([-1,-1,1,-1,-1,1,1,1],8*i)
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.BufferAttribute(xyz,3));
 geo.setAttribute('uv',new T.BufferAttribute(uv,2));
 geo.setIndex(indices);geo.setDrawRange(0,0);
 const mat=new T.ShaderMaterial({
  side:T.DoubleSide,uniforms:{ink:{value:1}},
  vertexShader:`varying vec2 arrow;
   void main(){arrow=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 arrow;uniform float ink;
   void main(){
    // Distance from the nearer arm, including its rounded cap.
    vec2 offset=vec2(abs(arrow.x),arrow.y-.43),arm=vec2(.67,-.86);
    float d=length(offset-arm*clamp(dot(offset,arm)/dot(arm,arm),0.,1.));
    float aa=clamp(fwidth(d)*.6,.014,.15);
    float core=1.-smoothstep(.102-aa,.102+aa,d);
    float gold=1.-smoothstep(.182-aa,.182+aa,d);
    float edge=1.-smoothstep(.219-aa,.219+aa,d);
    float glow=.33*(1.-smoothstep(.15,.32,d));
    float alpha=max(glow,edge)*ink;
    if(alpha<.002)discard;
    vec3 col=mix(vec3(1.,.78,.15),vec3(.31,.18,.02),edge);
    col=mix(col,vec3(1.,.78,.12),gold);
    gl_FragColor=vec4(mix(col,vec3(1.,.995,.87),core),alpha);
   }`
 });
 const mesh=markerLayer(new T.Mesh(geo,mat),809);
 mesh.name='Quest • wayfinding arrows';mesh.visible=mesh.frustumCulled=false;root.add(mesh);
 mat.depthTest=true;mat.polygonOffset=true;mat.polygonOffsetFactor=-2;mat.polygonOffsetUnits=-6;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let stamp=-Infinity,tx,ty,tz,locked,first=0,count=0,source,progress=0;
 function hide(){mesh.visible=false;locked=null}
 // A new target is immediate. Walking, turning or crossing the route doesn't
 // drag the chevrons sideways. Only trim the portion already behind the feet.
 function draw(t,m,points,key=''){
  if(!points||points.length<2){
   if(!locked||source!==key||t<stamp||t-stamp>=3)return hide()
  }
  mat.uniforms.ink.value=breath24(t,reduced.matches);
  const last=points?.length>1?points.at(-1):{x:tx,y:ty,z:tz};
  if(locked&&source===key&&Math.hypot(tx-last.x,tz-last.z)<.8&&t>=stamp&&t-stamp<3){
   let best=2.1,at=progress;
   for(const l of locked){
    const u=Math.max(0,Math.min(1,((m.x-l.a.x)*l.dx+(m.z-l.a.z)*l.dz)/(l.len*l.len)));
    const d=Math.hypot(m.x-l.a.x-u*l.dx,m.z-l.a.z-u*l.dz);
    const pos=l.at+u*l.len;
    if(d<best&&pos+.25>=progress&&Math.abs((m.y??0)-((l.a.y??0)*(1-u)+(l.b.y??0)*u))<2.2){best=d;at=pos}
   }
   progress=Math.max(progress,at);
   const skip=Math.min(count,Math.max(0,Math.ceil((progress+.34-first)/locked.pitch)));
   if(geo.drawRange.start!==6*skip)geo.setDrawRange(6*skip,6*(count-skip))
   return
  }
  const start={...points[0],x:m.x,z:m.z},legs=[];
  let length=0;
  for(let i=1;i<points.length;i++){
   const a=i===1?start:{...points[i-1]},b={...points[i]},dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);
   if(len<.001)continue;
   legs.push({a,b,dx,dz,len,at:length});length+=len
  }
  if(!Number.isFinite(length)||length<.35)return hide();
  stamp=t;locked=legs;source=key;progress=0;tx=last.x;ty=last.y;tz=last.z;
  let n=0,leg=0;
  function sample(distance,height=false){
   let i=leg;
   while(i>0&&distance<legs[i].at)i--;
   while(i+1<legs.length&&distance>=legs[i+1].at)i++;
   const {a,b,dx,dz,len,at}=legs[i],u=Math.min(1,Math.max(0,(distance-at)/len));
   const x=a.x+dx*u,z=a.z+dz*u;
   let y=(a.y??0)*(1-u)+(b.y??0)*u;
   if(height&&ground)y=ground(x,z,y,!!a.under,a,b,u);
   return {x,y,z}
  }
  const pitch=Math.max(1.38,length/cap);
  const back=Math.min(.62,length*.5);
  let begin=(length-back)%pitch;
  if(begin<.47&&begin+pitch<length)begin+=pitch;
  for(let r=begin;r<length&&n<cap;r+=pitch){
   while(leg+1<legs.length&&r>=legs[leg+1].at)leg++;
   const p=sample(r,true),a=sample(r-.78),b=sample(r+.78);
   let dx=b.x-a.x,dz=b.z-a.z;
   // Blend the bearing around a square corner without cutting across its wall.
   if(Math.hypot(dx,dz)<.18)({dx,dz}=legs[leg]);
   const len=Math.hypot(dx,dz),w=Math.min(.56,.395+.006*r),reach=w*.78;
   const x=dx/len,z=dz/len;
   const lo=sample(r-reach,true).y,hi=sample(r+reach,true).y;
   const lift=.083+Math.max(0,p.y-(hi+lo)/2);
   for(let j=0;j<4;j++){
    const along=j<2?-reach:reach,across=j%2?w:-w,k=12*n+3*j;
    xyz[k]=p.x+along*x-across*z;xyz[k+1]=(j<2?lo:hi)+lift;xyz[k+2]=p.z+along*z+across*x
   }
   n++
  }
  locked.pitch=pitch;first=begin;count=n;
  geo.setDrawRange(0,n*6);
  const pos=geo.attributes.position;
  pos.clearUpdateRanges();pos.addUpdateRange(0,n*12);pos.needsUpdate=true;
  mesh.visible=n>0
 }
 return {draw,hide,mesh}
}
