// One continuous, reusable ribbon per active scene. Distance-based UVs
// keep the arrows travelling toward the destination around every corner.
import * as T from './three.js?v=18a1fb25';
import {markerLayer} from './guide-markers18.js';

export function goldLine24(root,ground){
 const cap=2048,xyz=new Float32Array(cap*6),uv=new Float32Array(cap*4),index=[];
 for(let i=0;i<cap*2-2;i+=2)index.push(i,i+1,i+2,i+2,i+1,i+3);
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.BufferAttribute(xyz,3));
 geo.setAttribute('uv',new T.BufferAttribute(uv,2));
 geo.setIndex(index);geo.setDrawRange(0,0);
 const mat=new T.ShaderMaterial({
  side:T.DoubleSide,uniforms:{travel:{value:0},ink:{value:1}},
  vertexShader:`varying vec2 path;
   void main(){path=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 path;uniform float travel;uniform float ink;
   void main(){
    float edge=abs(path.x),aa=min(.23,fwidth(edge));
    float a=fract((path.y-travel+edge*.16)/1.85);
    float tip=(1.-smoothstep(.026,.045,abs(a-.5)))*(1.-smoothstep(.55,.71,edge))
              *(1.-smoothstep(.04,.18,fwidth(path.y)));
    vec3 col=mix(vec3(1.,.84,.035),vec3(1.,.67,.025),smoothstep(.16,.7,edge));
    col=mix(col,vec3(.47,.26,.015),smoothstep(.74-aa,.82+aa,edge));
    gl_FragColor=vec4(mix(col,vec3(1.,1.,.97),tip),.96*ink*(1.-smoothstep(.96-aa,1.,edge)));
   }`
 });
 const mesh=markerLayer(new T.Mesh(geo,mat),809);
 mesh.name='Quest • full route';mesh.visible=mesh.frustumCulled=false;root.add(mesh);
 // 5.18.29. The line lies on the floor. Where a deck, a rail or the player
 // is in front, a faint trace stays so the way is never lost.
 mat.depthTest=true;mat.polygonOffset=true;mat.polygonOffsetFactor=-2;mat.polygonOffsetUnits=-6;
 const veil=mat.clone();veil.uniforms.ink.value=.2;veil.uniforms.travel=mat.uniforms.travel;veil.depthFunc=6;
 const trace=new T.Mesh(geo,veil);trace.name='Quest • hidden route';trace.renderOrder=808;trace.frustumCulled=false;
 mesh.add(trace);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let stamp=-1,px,py,pz,prev='',tx,ty,tz;
 function hide(){mesh.visible=false}
 function draw(t,m,points){
  if(!points||points.length<2)return hide();
  mat.uniforms.travel.value=reduced.matches?0:(t*1.37)%185;
  const last=points.at(-1);
  if(mesh.visible&&tx===last.x&&ty===last.y&&tz===last.z&&t>=stamp&&t-stamp<.04)return;
  let length=0,signature='';
  for(let i=1;i<points.length;i++){
   const p=points[i],q=points[i-1];
   length+=Math.hypot(p.x-q.x,p.z-q.z);
   signature+=p.x+','+p.y+','+p.z+','+!!p.water+','+!!p.under+'|'
  }
  if(!Number.isFinite(length)||length<.15||points.length>=cap)return hide();
  if(mesh.visible&&signature===prev&&Math.hypot(m.x-px,m.z-pz,m.y-py)<.06)return;
  stamp=t;px=m.x;py=m.y;pz=m.z;prev=signature;tx=last.x;ty=last.y;tz=last.z;
  let n=0,run=0,ux=0,uz=0,under=!!points[0].under;
  const pitch=Math.max(.36,(length+Math.hypot(px-points[0].x,pz-points[0].z))/(cap-points.length));
  for(let i=1;i<points.length;i++){
   const p=points[i-1],q=points[i],x=i===1?px:p.x,z=i===1?pz:p.z;
   const dx=q.x-x,dz=q.z-z,len=Math.hypot(dx,dz);
   if(len<.001){under=q.under??false;continue}
   const vx=-dz/len,vz=dx/len,steps=Math.ceil(len/pitch);
   for(let j=0;j<=steps&&n<cap;j++){
    if(j===steps&&i<points.length-1)break;
    const u=j/steps,r=run+u*len,X=x+dx*u,Z=z+dz*u;
    const y=(p.y??0)*(1-u)+(q.y??0)*u;
    const Y=.085+(ground?ground(X,Z,y,under,p,q,u):y);
    const w=Math.min(.42,.132+.004*r);
    const join=!j&&n,scale=join?w/Math.max(.58,1+ux*vx+uz*vz):w;
    const wx=(join?vx+ux:vx)*scale,wz=(join?vz+uz:vz)*scale;
    const k=n*6,l=n*4;
    xyz[k]=X-wx;xyz[k+1]=Y;xyz[k+2]=Z-wz;xyz[k+3]=X+wx;xyz[k+4]=Y;xyz[k+5]=Z+wz;
    uv[l]=-1;uv[l+1]=r;uv[l+2]=1;uv[l+3]=r;n++
   }
   ux=vx;uz=vz;run+=len;under=!!q.under
  }
  geo.setDrawRange(0,Math.max(0,n-1)*6);
  for(const attr of [geo.attributes.position,geo.attributes.uv]){
   attr.clearUpdateRanges();attr.addUpdateRange(0,n*2*attr.itemSize);attr.needsUpdate=true
  }
  mesh.visible=n>1
 }
 return {draw,hide,mesh}
}
