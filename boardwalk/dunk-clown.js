// Bubbles the dunk tank clown. A real male avatar (skin, face, hands and
// skeleton) in a costume cut around that body: the shirt, gloves and face
// paint are painted per pixel in the bind pose, the trousers, braces, collar
// and shoes are skinned to the same bones, and the wig is spun yarn curls.
// Every pose is solved here in the stand's own frame. No player data.
import * as T from './three.js?v=18a1fb25';
import {MeshStandardMaterial} from './coast-pbr.js';
const pi=Math.PI,tau=2*pi,sin=Math.sin,cos=Math.cos;
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ease=t=>(t=clamp(t),t*t*(3-2*t)),mix=(a,b,t)=>a+(b-a)*t;
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),sides=[['Left',1],['Right',-1]];
const teal='#12a7a0',plum=0x6b2f8f,cream=0xfff1d2,coral=0xf0532f,sun=0xffbf2e;

// Paint in bind-space metres. The scan's own creases keep the shading.
const paintCode=`
 float oval79(vec2 p,vec2 c,vec2 r,float soft){return 1.-smoothstep(1.-soft,1.,length((p-c)/r));}
 vec3 clown79(vec3 raw,vec3 lit){
  vec3 p=tintRest705;vec2 q=vec2(abs(p.x),p.y);
  float lum=dot(raw,vec3(.3,.6,.1));
  bool skin=raw.r>raw.b;
  // Striped socks between the cuff and the shoe, a starched neckband above the shirt.
  if(p.y<.80&&q.x<.30)return mix(vec3(.90,.83,.68),vec3(.02,.40,.38),step(0.,sin(p.y*150.)));
  if(p.y>=1.475&&p.y<1.60&&!skin&&lum<.12&&(q.x>.045||p.z<0.)&&p.y<1.545)return vec3(.86,.83,.76);
  if(p.y<1.475&&p.y>.80&&(p.y>.93||q.x>.25)){
   float shade=clamp(pow(lum/(skin?.44:lum>.35?.70:.10),.5),.84,1.10);
   vec2 arm=vec2(.554,-.833),a=q-vec2(.175,1.408);
   float along=dot(a,arm);
   float sleeve=smoothstep(.19,.215,q.x);
   if(along>.455)return vec3(.93,.91,.86)*shade;
   float u=mix(p.y,along,step(.5,sleeve))/.058;
   float stripe=smoothstep(-.12,.12,sin(u*3.14159265));
   if(along>.43)stripe=1.;
   return mix(vec3(.90,.83,.68),vec3(.80,.085,.045),stripe)*shade;
  }
  if(p.y>1.50&&p.z>.012&&p.y<1.728&&lit.r>lit.b*1.12){
   float s=clamp(.62+.40*lum/.43,.55,1.10);
   vec3 c=mix(lit,vec3(.92,.70,.58)*s,.50*(1.-smoothstep(.066,.090,q.x)));
   c=mix(c,vec3(.93,.22,.16)*s,.72*oval79(q,vec2(.055,1.624),vec2(.019,.017),.75));
   float white=max(oval79(q,vec2(0.,1.597+3.*q.x*q.x),vec2(.054,.031),.10),oval79(q,vec2(.033,1.677),vec2(.024,.036),.09));
   float eye=oval79(q,vec2(.031,1.6595),vec2(.0165,.0092),.25);
   float lips=oval79(q,vec2(0.,1.5895+8.5*q.x*q.x),vec2(.041,.0118),.10);
   float lash=oval79(q,vec2(.033,1.7),vec2(.0042,.024),.2)*(1.-eye);
   c=mix(c,vec3(.95,.93,.89)*s,white*(1.-eye));
   c=mix(c,vec3(.05,.42,.50)*s,lash*.95*step(1.690,p.y));
   c=mix(c,vec3(.70,.035,.035)*clamp(.45+.7*lum/.40,.35,1.1),lips);
   return mix(c,lit,eye);
  }
  return lit;
 }
`;
// Light thrown down by the work lamp in the cage roof after dark.
const litHook='#include <emissivemap_fragment>',litCode=litHook+'\n totalEmissiveRadiance+=diffuseColor.rgb*glow79;';
function paintBody(man,wet,glow){
 const src=man.material,mat=src.clone(),before=src.onBeforeCompile,key=src.customProgramCacheKey();
 mat.customProgramCacheKey=()=>key+'/clown79';
 mat.onBeforeCompile=function(s,r){
  before.call(this,s,r);s.uniforms.soak79=wet;s.uniforms.glow79=glow;
  const hook='diffuseColor.rgb=color705(diffuseColor.rgb);';
  if(!s.fragmentShader.includes(hook)){console.warn('Clown paint unavailable');return}
  s.fragmentShader=s.fragmentShader.replace(/void\s+main\s*\(\s*\)\s*\{/,'uniform float soak79,glow79;'+paintCode+'\nvoid main() {')
   .replace(hook,'vec3 raw79=diffuseColor.rgb;'+hook+'\n diffuseColor.rgb=clown79(raw79,diffuseColor.rgb);\n if(tintRest705.y<1.475)diffuseColor.rgb*=1.-.34*soak79;')
   .replace(litHook,litCode)
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor=mix(roughnessFactor,.32,.75*soak79);')
 };
 man.material=mat;return ()=>{if(man.material===mat)man.material=src;mat.dispose()}
}
function canvasMap(w,h,draw,color=true){
 const el=document.createElement('canvas');el.width=w;el.height=h;draw(el.getContext('2d'),w,h);
 const t=new T.CanvasTexture(el);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;if(color)t.colorSpace=T.SRGBColorSpace;return t
}
// Cotton twill with woven dots. The weave also drives the bump map.
function dotted(){
 // Each 4px run contains two adjacent threads of the same dye.
 const weave=c=>{
  for(const step of [0,4]){
   c.fillStyle=step?'rgba(0,0,0,.065)':'rgba(255,255,255,.055)';
   for(let y=0;y<256;y+=2)for(let x=((step-y)&7)-8;x<256;x+=8)c.fillRect(x,y,4,2)
  }
 };
 const map=canvasMap(256,256,c=>{
  c.fillStyle='#7a3aa3';c.fillRect(0,0,256,256);
  for(const [x,y,col] of [[64,64,'#ffd15c'],[192,192,'#ffd15c'],[192,64,'#ffefd3'],[64,192,'#ffefd3']]){c.fillStyle=col;c.beginPath();c.arc(x,y,31,0,tau);c.fill()}
  weave(c)
 });
 const bump=canvasMap(128,128,c=>{c.fillStyle='#808080';c.fillRect(0,0,128,128);for(let i=0;i<256;i+=4){c.strokeStyle=i%8?'#a4a4a4':'#626262';c.beginPath();c.moveTo(i-128,128);c.lineTo(i,0);c.stroke()}},false);
 bump.repeat.set(5,5);return {map,bump}
}
function skinned(pos,uv,rgb,ids,w,idx){
 const g=new T.BufferGeometry(),f=(n,a,k)=>g.setAttribute(n,new T.BufferAttribute(new Float32Array(a),k));
 f('position',pos,3);if(uv)f('uv',uv,2);if(rgb)f('color',rgb,3);
 g.setAttribute('skinIndex',new T.BufferAttribute(new Uint16Array(ids),4));f('skinWeight',w,4);
 g.setIndex(idx);g.computeVertexNormals();return g
}
// Sew the last column to the first so a tube has no visible seam.
function weld(g,rows,n,base=0){
 const a=g.attributes.normal,p=V(),q=V();
 for(let j=0;j<rows;j++){
  const i=base+j*(n+1),k=i+n;
  p.fromBufferAttribute(a,i).add(q.fromBufferAttribute(a,k)).normalize();
  a.setXYZ(i,p.x,p.y,p.z);a.setXYZ(k,p.x,p.y,p.z)
 }
}
function trousers(index){
 const P=[],U=[],I=[],W=[],F=[],n=40,blocks=[];
 const H=index.Hips,S=index.Spine02;
 function tube(rows,center,radius,weight){
  const base=P.length/3;blocks.push([rows,base]);
  for(let j=0;j<rows;j++)for(let i=0;i<=n;i++){
   const v=j/(rows-1),a=i*tau/n,[x,y,z]=center(v),[rx,rz]=radius(v,a);
   P.push(x+rx*sin(a),y,z+rz*cos(a));
   U.push(i/n*(rows>16?3:5),y*3.6);
   const [b0,w0,b1]=weight(x+rx*sin(a),y);
   I.push(b0,b1,0,0);W.push(w0,1-w0,0,0);
   if(i&&j){const k=base+j*(n+1)+i;F.push(k-n-2,k-1,k,k-n-2,k,k-n-1)}
  }
 }
 // Full barrel waist held out by a boned hoop.
 const waist=[[1.115,.222,.176],[1.108,.243,.196],[1.085,.247,.199],[1.062,.241,.194],[1.03,.246,.198],[.98,.254,.202],[.93,.258,.203],[.88,.252,.197],[.835,.232,.180],[.80,.19,.145],[.785,.08,.06]];
 tube(waist.length,v=>[0,waist[Math.round(v*(waist.length-1))][0],-.027],(v,a)=>{
  const r=waist[Math.round(v*(waist.length-1))],k=1+(v>.25?.016*sin(a*9+1.3*sin(a*2))*(1-Math.abs(v-.5)):.004*sin(a*24));
  return [r[1]*k,r[2]*k]
 },(x,y)=>y>1?[S,.45*ease((y-1)/.1),H]:[index[x>0?'LeftUpLeg':'RightUpLeg'],.72*ease((.95-y)/.17)*ease(Math.abs(x)/.10),H]);
 for(const [s,g] of sides){
  const up=index[s+'UpLeg'],low=index[s+'Leg'];
  tube(26,v=>{const y=mix(.89,.155,v),k=clamp((.87-y)/.72);return [g*(.108+.066*k),y,-.030+.018*sin(k*pi)-.010*k]},(v,a)=>{
   const y=mix(.89,.155,v),knee=Math.exp(-(((y-.51)/.07)**2));
   let r=.134+.012*sin(v*pi)-.004*knee;
   // A drawn-in cuff blouses the leg above it, then flares in a frill.
   if(y<.29)r=mix(.142,.083,ease((.29-y)/.075));
   if(y<.205)r=.083+.050*ease((.205-y)/.05)+.012*sin(a*13)*ease((.205-y)/.05);
   const folds=.0065*sin(a*4+y*24)+.006*sin(a*7-y*39+g)+.008*knee*sin(y*120+a*2);
   r+=folds*(y>.21?1:0);
   return [r,r*1.02]
  },(x,y)=>y>.60?[H,.40*ease((y-.77)/.11),up]:[up,ease((y-.43)/.16),low])
 }
 const g=skinned(P,U,null,I,W,F);
 for(const [rows,base] of blocks)weld(g,rows,n,base);
 return g
}
// Webbing measured over the shirt itself, front and back.
// Braces, buttons, collar, shoes, nose (and the far wig) share one mesh. The
// finish of each vertex is its roughness, metalness and lacquered nose.
function sew(parts){
 let n=0,k=0;for(const [g] of parts){n+=g.attributes.position.count;k+=g.index.count}
 const out=new T.BufferGeometry(),idx=n>65535?new Uint32Array(k):new Uint16Array(k),put={};
 for(const [name,size] of [['position',3],['normal',3],['color',3],['skinIndex',4],['skinWeight',4],['finish',3]])
  out.setAttribute(name,put[name]=new T.BufferAttribute(new (name==='skinIndex'?Uint16Array:Float32Array)(n*size),size));
 let v=0,i=0;
 for(const [g,finish,tint] of parts){
  const count=g.attributes.position.count;
  for(const name of ['position','normal','color','skinIndex','skinWeight'])if(g.attributes[name])put[name].array.set(g.attributes[name].array,v*put[name].itemSize);
  const f=put.finish.array,c=put.color.array,indices=g.index.array;
  for(let j=v*3;j<(v+count)*3;j+=3){f[j]=finish[0];f[j+1]=finish[1];f[j+2]=finish[2];if(tint){c[j]=tint.r;c[j+1]=tint.g;c[j+2]=tint.b}}
  for(let j=0;j<indices.length;j++)idx[i++]=v+indices[j];
  v+=count;g.dispose()
 }
 out.setIndex(new T.BufferAttribute(idx,1));return out
}
function braces(man,index){
 const {position:p,skinIndex:si,skinWeight:sw}=man.geometry.attributes,P=[],C=[],I=[],W=[],F=[];
 const main=new T.Color(sun),dark=new T.Color(0xc2362a),bins=42,v=V();
 for(const g of [1,-1]){
  const best=Array.from({length:bins},()=>null);
  for(let i=0;i<p.count;i++){
   const x=p.getX(i)*g,y=p.getY(i),z=p.getZ(i);
   if(x<.055||x>.135||y<1.02||y>1.52)continue;
   const a=Math.atan2(y-1.12,z+.03);if(a<-.05||a>pi+.05)continue;
   const k=Math.min(bins-1,Math.max(0,Math.round(a/pi*(bins-1)))),r=Math.hypot(y-1.12,z+.03);
   if(!best[k]||r>best[k].r)best[k]={r,i}
  }
  const radius=best.map((_,k)=>{let s=0,n=0;for(let j=-2;j<=2;j++){const q=best[k+j];if(q){s+=q.r;n++}}return n?s/n+.013:.2});
  radius[0]=radius[1]=.218;radius[bins-1]=radius[bins-2]=.196;
  const base=P.length/3;
  for(let k=0;k<bins;k++){
   const a=k/(bins-1)*pi,r=radius[k],x=mix(.108,k<bins/2?.098:.070,sin(a));
   let near=best[k];for(let j=1;!near&&j<bins;j++)near=best[k-j]||best[k+j];
   const low=sin(a)<.12;
   for(const [d,c,h] of [[-.024,dark,.0],[-.019,main,.003],[.019,main,.003],[.024,dark,.0]]){
    P.push(g*(x+d),1.12+(r+h)*sin(a)-(low?.045:0),-.03+(r+h)*cos(a));C.push(c.r,c.g,c.b);
    for(let q=0;q<4;q++){I.push(low?(q?0:index.Hips):si.getComponent(near.i,q));W.push(low?+!q:sw.getComponent(near.i,q))}
   }
   if(k)for(let j=1;j<4;j++){const e=base+k*4+j;F.push(e-5,e-4,e,e-5,e,e-1)}
  }
 }
 return skinned(P,null,C,I,W,F)
}
function brassButtons(index){
 const parts=[];
 for(const [x,z,s] of [[.108,.176,1],[-.108,.176,1],[.108,-.232,-1],[-.108,-.232,-1]]){
  const g=new T.CylinderGeometry(.021,.024,.012,18);g.rotateX(pi/2);g.translate(x,1.082,z+s*.004);parts.push(g)
 }
 return join(parts,index.Hips)
}
// Join small rigid parts and pin every vertex to one bone.
function join(parts,bone,tints){
 let n=0,m=0;
 for(const g of parts){n+=g.attributes.position.count;m+=g.index.count}
 const P=new Float32Array(n*3),N=new Float32Array(n*3),C=tints&&new Float32Array(n*3);
 const F=n>65535?new Uint32Array(m):new Uint16Array(m),I=new Uint16Array(n*4),W=new Float32Array(n*4);
 let base=0,offset=0;
 parts.forEach((g,k)=>{
  const a=g.attributes,idx=g.index.array;
  P.set(a.position.array,base*3);N.set(a.normal.array,base*3);
  if(C){
   const c=new T.Color(tints[k]);
   for(let i=base*3;i<(base+a.position.count)*3;i+=3){C[i]=c.r;C[i+1]=c.g;C[i+2]=c.b}
  }
  for(let i=0;i<idx.length;i++)F[offset++]=base+idx[i];
  base+=a.position.count;g.dispose()
 });
 for(let i=0;i<n;i++){I[i*4]=bone;W[i*4]=1}
 // All parts carry transformed normals. Keep them directly in the merged
 // buffer instead of recalculating the entire surface then overwriting it.
 const g=new T.BufferGeometry();
 for(const [name,a,size] of [['position',P,3],['normal',N,3],['color',C,3],['skinIndex',I,4],['skinWeight',W,4]])
  if(a)g.setAttribute(name,new T.BufferAttribute(a,size));
 g.setIndex(new T.BufferAttribute(F,1));return g
}
// Two gathered layers of starched cotton with a piped edge.
function ruffle(index){
 const P=[],C=[],I=[],W=[],F=[],n=216,white=new T.Color(0xfffaf0),edge=new T.Color(0x18a79d);
 for(const [y0,r0,r1,drop,waves,phase] of [[1.488,.074,.205,.050,17,0],[1.500,.070,.158,.012,14,.8]]){
  const base=P.length/3,rows=7;
  for(let j=0;j<rows;j++)for(let i=0;i<=n;i++){
   const v=j/(rows-1),a=i*tau/n,r=mix(r0,r1,v),gather=v*v*.026*sin(a*waves+phase+.5*sin(a*3));
   const back=.5-.5*cos(a);
   P.push(r*1.06*sin(a),y0-drop*v*v+gather+.012*back*v+.010*back,-.004+r*cos(a)*.98);
   const c=j>rows-2?edge:white,k=1-.20*(1-v);C.push(c.r*k,c.g*k,c.b*k);
   I.push(index.Spine,index.neck,0,0);W.push(.7,.3,0,0);
   if(i&&j){const k=base+j*(n+1)+i;F.push(k-n-2,k-1,k,k-n-2,k,k-n-1)}
  }
 }
 return skinned(P,null,C,I,W,F)
}
function shoes(index){
 const P=[],C=[],I=[],W=[],F=[],n=28,rows=30;
 const col=x=>{const c=new T.Color(x);return [c.r,c.g,c.b]},red=col(coral),cap=col(cream),sole=col(0x2a2030),welt=col(0xffd98c),lace=col(0xfffbef);
 for(const [s,g] of sides){
  const base=P.length/3,bone=index[s+'Foot'];
  for(let j=0;j<rows;j++){
   const v=j/(rows-1),z=mix(-.128,.335,v);
   // Snug heel and waist, then a bulbous toe box.
   const round=Math.sqrt(Math.max(0,1-Math.pow(Math.abs(v*2-1),7)));
   const half=round*(.056+.012*ease(v/.25)-.006*sin(pi*clamp(v/.6))+.052*ease((v-.42)/.33));
   const top=round*(v<.36?.168-.02*ease((v-.05)/.3):mix(.150,.074,ease((v-.34)/.26))+.050*ease((v-.60)/.17));
   for(let i=0;i<=n;i++){
    const a=i*tau/n,c=cos(a),q=Math.sign(sin(a))*Math.pow(Math.abs(sin(a)),.72);
    const y=c>0?.030+(Math.max(.032,top)-.030)*Math.pow(c,.72):.030-.030*Math.pow(-c,.35);
    P.push(g*(.187+.055*z)+half*q*(c<0?1.05:1),y+.004,z-.012);
    const isSole=y<.024,isWelt=!isSole&&y<.036,tie=v>.38&&v<.58&&c>.82&&Math.floor(v*44)%2;
    C.push(...(isSole?sole:isWelt?welt:tie?lace:v>.70?cap:red));
    I.push(bone,0,0,0);W.push(1,0,0,0);
    if(i&&j){const k=base+j*(n+1)+i;F.push(k-n-2,k-1,k,k-n-2,k,k-n-1)}
   }
  }
 }
 const geo=skinned(P,null,C,I,W,F);weld(geo,rows,n,0);weld(geo,rows,n,rows*(n+1));return geo
}
// One sprung yarn curl. Two hundred of them, each with its own lean and
// tint, make the wig. They sag against the head when it is wet.
function curl(n=21,s=4){
 const P=[],F=[],turns=2.6;
 for(let i=0;i<=n;i++){
  const t=i/n,a=t*turns*tau,r=.0135*(.65+.55*sin(pi*Math.min(1,t*1.05))),x=r*cos(a),z=r*sin(a),y=.064*t;
  const thick=.0066*(1-.45*t*t);
  for(let j=0;j<=s;j++){const b=j*tau/s,k=thick*cos(b);P.push(x+k*cos(a),y+thick*sin(b),z+k*sin(a));if(i&&j){const q=i*(s+1)+j;F.push(q-s-2,q,q-1,q-s-2,q-s-1,q)}}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(P),3));g.setIndex(F);g.computeVertexNormals();return g
}
function wigSpots(light){
 const out=[],n=light?300:430;
 for(let i=0;i<n;i++){
  const y=1-2*(i+.5)/n,r=Math.sqrt(1-y*y),a=i*2.399963,x=r*cos(a),z=r*sin(a);
  if(y<-.52||z>.22&&y<.52||z>-.08&&y<-.05||Math.abs(x)<.35&&z>.1&&y<.62)continue;
  const j=(k)=>{const v=sin(i*12.9898+k*78.233)*43758.5453;return v-Math.floor(v)-.5};
  out.push({d:V(x,y,z),p:V(x*.108*(1+.10*(1-Math.abs(y))),1.715+y*.112,-.010+z*.118),len:.86+.5*Math.abs(x)*(1-.6*Math.max(0,y))+.35*j(1),spin:tau*j(2),lean:V(j(3),j(4)-.1,j(5)).multiplyScalar(.75),tint:j(6)})
 }
 return out
}

// ---- pose ----------------------------------------------------------------
const A=V(),B=V(),C=V(),D=V(),E=V(),Q=new T.Quaternion(),R=new T.Quaternion(),M=new T.Matrix4();
function swing(bone,from,to){
 // Shortest arc about the joint, in world space.
 A.setFromMatrixPosition(bone.matrixWorld);
 B.copy(from).sub(A);C.copy(to).sub(A);
 if(B.lengthSq()<1e-8||C.lengthSq()<1e-8)return;
 Q.setFromUnitVectors(B.normalize(),C.normalize());turnWorld(bone,Q)
}
function turnWorld(bone,q){
 bone.parent.getWorldQuaternion(R);
 // local' = parent^-1 * q * parent * local
 bone.quaternion.premultiply(R).premultiply(q).premultiply(R.invert());
 bone.updateWorldMatrix(false,true)
}
const la=V(),lb=V(),lc=V(),ld=V(),ln=V(),lk=V();
function limb(top,mid,end,target,pole){
 const a=la.setFromMatrixPosition(top.matrixWorld),b=lb.setFromMatrixPosition(mid.matrixWorld),c=lc.setFromMatrixPosition(end.matrixWorld);
 const u=a.distanceTo(b),w=b.distanceTo(c),dir=ld.copy(target).sub(a),d=clamp(dir.length(),Math.abs(u-w)+.004,u+w-.004);
 dir.normalize();const n=ln.copy(pole).addScaledVector(dir,-pole.dot(dir)).normalize();
 const along=(u*u-w*w+d*d)/(2*d),bend=Math.sqrt(Math.max(0,u*u-along*along));
 const knee=lk.copy(a).addScaledVector(dir,along).addScaledVector(n,bend),goal=a.addScaledVector(dir,d);
 swing(top,b,knee);swing(mid,c.setFromMatrixPosition(end.matrixWorld),goal)
}
const fields=['hx','hy','hz','yaw','pitch','roll','bend','side','twist','look','nod','tip',
 'lfx','lfy','lfz','rfx','rfy','rfz','toeL','toeR','lhx','lhy','lhz','rhx','rhy','rhz','le','re','kx'];
// Seat, tank floor and ladder in the stand's frame. dunk.js builds to these.
export const site=Object.freeze({x:-.56,seat:1.96,hipZ:-1.52,edge:-1.36,floor:.335,water:1.42,ladderX:-1.20,ladderZ:-2.12,rung:.27});
const stairs=[[0,1,1,3,3],[0,0,2,2,4]];
const hip=.135;
function sit(o,t){
 const {x,seat,hipZ}=site,k=sin(t*2.7),j=sin(t*2.7+2.5);
 Object.assign(o,{hx:x,hy:seat+hip+.004*sin(t*2.1),hz:hipZ,yaw:0,pitch:-.05,roll:0,bend:.10+.02*sin(t*2.1),side:.03*sin(t*1.3),twist:0,look:.22*sin(t*.7),nod:.04,tip:0,
  // The board carries the thighs, the shins swing from the knee.
  lfx:x+.16,lfy:seat-.375+.045*k*k,lfz:hipZ+.47+.17*k,rfx:x-.16,rfy:seat-.375+.045*j*j,rfz:hipZ+.47+.17*j,toeL:.30-.35*k,toeR:.30-.35*j,
  lhx:x+.285,lhy:seat+.055,lhz:hipZ+.085,rhx:x-.285,rhy:seat+.055,rhz:hipZ+.085,le:0,re:0,kx:.18})
}
const gestures={
 wave(o,t,k){o.rhx=mix(o.rhx,site.x-.40-.13*sin(t*9),k);o.rhy=mix(o.rhy,site.seat+1.0,k);o.rhz=mix(o.rhz,site.hipZ+.16,k);o.re=k;o.side+=.10*k;o.tip+=.10*k*sin(t*4.5)},
 both(o,t,k){const s=sin(t*8.4);for(const [a,g] of [['l',1],['r',-1]]){o[a+'hx']=mix(o[a+'hx'],site.x+g*(.42+.07*s*g),k);o[a+'hy']=mix(o[a+'hy'],site.seat+1.0+.05*s*g,k);o[a+'hz']=mix(o[a+'hz'],site.hipZ+.14,k);o[a+'e']=k}o.side+=.12*k*s},
 ears(o,t,k){const s=.012*sin(t*15);for(const [a,g] of [['l',1],['r',-1]]){o[a+'hx']=mix(o[a+'hx'],site.x+g*(.205+s),k);o[a+'hy']=mix(o[a+'hy'],site.seat+.80,k);o[a+'hz']=mix(o[a+'hz'],site.hipZ+.05,k);o[a+'e']=k}o.nod-=.10*k;o.look=mix(o.look,.32*sin(t*5),k);o.bend+=.10*k},
 laugh(o,t,k){const s=sin(t*15);o.bend+=(.16+.05*s)*k;o.nod-=(.30-.06*s)*k;o.rhx=mix(o.rhx,site.x-.05,k);o.rhy=mix(o.rhy,site.seat+.36,k);o.rhz=mix(o.rhz,site.hipZ+.28,k);o.lhx=mix(o.lhx,site.x+.20,k);o.lhy=mix(o.lhy,site.seat+.17,k);o.lhz=mix(o.lhz,site.hipZ+.44+.03*s,k)},
 point(o,t,k){o.rhx=mix(o.rhx,site.x-.13,k);o.rhy=mix(o.rhy,site.seat+.60+.02*sin(t*6),k);o.rhz=mix(o.rhz,site.hipZ+.62,k);o.re=.3*k;o.bend+=.12*k;o.look=mix(o.look,-.1,k);o.twist+=.18*k},
 shrug(o,t,k){const h=.05*sin(t*5);for(const [a,g] of [['l',1],['r',-1]]){o[a+'hx']=mix(o[a+'hx'],site.x+g*.43,k);o[a+'hy']=mix(o[a+'hy'],site.seat+.50+h,k);o[a+'hz']=mix(o[a+'hz'],site.hipZ+.28,k)}o.tip+=.18*k;o.bend-=.05*k},
 duck(o,t,k){o.bend+=.30*k;o.side-=.24*k;o.nod+=.12*k;o.rhx=mix(o.rhx,site.x-.16,k);o.rhy=mix(o.rhy,site.seat+.86,k);o.rhz=mix(o.rhz,site.hipZ+.26,k);o.re=k},
 shake(o,t,k){o.look+=.42*k*sin(t*17);o.twist+=.20*k*sin(t*17+.6);o.nod+=.14*k}
};
// The dunk. Times in seconds from the click of the trigger.
export const beats=Object.freeze({splash:.52,surface:1.62,ladder:2.75,top:4.35,seated:5.35,done:6.15});
const key=(o,from)=>{for(const k in from)o[k]=from[k]};
function dunked(o,t){
 const {x,floor,ladderX:lx,ladderZ:lz,seat,hipZ,water}=site;
 if(t<beats.splash){
  // Free fall with both arms and legs flailing for the seat that left.
  const f=t,y=seat+hip-.5*9.81*f*f*.98,s=sin(t*26),w=ease(t/.12);
  sit(o,0);
  key(o,{hy:Math.max(.62,y),hz:hipZ+.03+.20*ease(t/.5),pitch:mix(-.05,-.30,w),bend:.05,nod:-.20*w,look:0,
   lhx:x+mix(.285,.44+.07*s,w),lhy:y+mix(-.08,.80+.10*s,w),lhz:hipZ+.18+.14*s,rhx:x-mix(.285,.44-.07*s,w),rhy:y+mix(-.08,.80-.10*s,w),rhz:hipZ+.18-.14*s,
   lfx:x+.21,rfx:x-.21,lfy:y-.24+.12*s,rfy:y-.24-.12*s,lfz:hipZ+.60,rfz:hipZ+.60,toeL:.2,toeR:.2,le:w,re:w});return
 }
 if(t<beats.surface){
  // Bottom of the tank, cheeks full, knees up, paddling for the surface.
  const u=t-beats.splash,down=ease(u/.22),up=ease((u-.62)/.48),s=sin(u*13),hy=mix(mix(.72,.46,down),1.05,up);
  key(o,{hx:x,hy,hz:hipZ+mix(.18,.12,up),yaw:0,pitch:mix(-.30,-.02,up),roll:.07*s*(1-up),bend:mix(.16,.05,up),side:0,twist:.12*s,look:.2*s,nod:-.12,tip:0,
   lfx:x+.17,rfx:x-.17,lfy:mix(floor+.20+.07*s,floor+.13,up),rfy:mix(floor+.20-.07*s,floor+.13,up),lfz:hipZ+mix(.62,.22,up),rfz:hipZ+mix(.62,.20,up),toeL:.1,toeR:.1,
   lhx:x+.42+.06*s,rhx:x-.42-.06*s,lhy:hy+.42+.24*Math.abs(s)*(1-up)+.12*up,rhy:hy+.42+.24*Math.abs(cos(u*13))*(1-up)+.12*up,lhz:hipZ+.36,rhz:hipZ+.36,le:0,re:0,kx:.25});return
 }
 if(t<beats.ladder){
  // Up for air: wipe both eyes, spit, then shake like a dog.
  const u=t-beats.surface,wipe=ease(u/.16)*(1-ease((u-.62)/.2)),s=sin(u*17),shake=ease((u-.55)/.15)*(1-ease((u-1.02)/.12)),turn=ease((u-.72)/.42);
  const hx=mix(x,lx+.02,turn*.72),hz=mix(hipZ+.12,lz+.50,turn);
  key(o,{hx,hy:1.10+.02*sin(u*8),hz,yaw:mix(0,-pi,turn),pitch:.05,roll:0,bend:.10*wipe,side:0,twist:.22*shake*s,look:.45*shake*s,nod:.10*wipe-.08,tip:0,
   lfx:hx+.13*cos(turn*2.6),rfx:hx-.13*cos(turn*2.6),lfy:floor+.13,rfy:floor+.13,lfz:hz+.05,rfz:hz-.03,toeL:0,toeR:0,le:.25*wipe,re:.25*wipe,kx:.15});
  const face=[hx,o.hy+.67,hz+.15],lift=.018*sin(u*22);
  const free=1-wipe,ly=o.hy+.26,sa=sin(o.yaw),ca=cos(o.yaw);
  for(const [a,g] of [['l',1],['r',-1]]){
   o[a+'hx']=mix(hx+g*.40*ca+.20*sa,face[0]+g*(.055+lift),1-free);o[a+'hy']=mix(ly+.10*Math.abs(s)*shake,face[1],1-free);o[a+'hz']=mix(hz-g*.40*sa+.20*ca,face[2],1-free)
  }
  return
 }
 if(t<beats.top){
  // Four short steps. Opposite hand and foot travel together.
  const c=(t-beats.ladder)/(beats.top-beats.ladder)*4,n=Math.min(3,Math.floor(c)),f=c-n,step=ease((f-.06)/.72),odd=n%2;
  const y0=floor+.13,rung=site.rung,h=mix(1.10,2.05,(n+ease((f-.12)/.85))/4),lift=sin(pi*step);
  const L=stairs[0][n]+(odd?0:step)*(stairs[0][n+1]-stairs[0][n]),Z=stairs[1][n]+(odd?step:0)*(stairs[1][n+1]-stairs[1][n]);
  key(o,{hx:lx+.03*(odd?1:-1)*sin(pi*f),hy:h,hz:lz+.40,yaw:-pi,pitch:.10,roll:.045*(odd?1:-1)*sin(pi*f),bend:.05,side:0,twist:0,look:.10*sin(t*3),nod:-.22,tip:0,
   // Facing the rungs his left side is on the far side of the ladder.
   lfx:lx-.10,rfx:lx+.10,lfy:y0+rung*L,rfy:y0+rung*Z,lfz:lz+.17+.10*(odd?0:lift),rfz:lz+.17+.10*(odd?lift:0),toeL:-.45,toeR:-.45,
   lhx:lx-.205,rhx:lx+.205,lhy:1.66+rung*Z*.86,rhy:1.66+rung*L*.95,lhz:lz+.05+.07*(odd?lift:0),rhz:lz+.05+.07*(odd?0:lift),le:0,re:0,kx:.35});return
 }
 {
  // Swing off the ladder: hips over the board first, then the legs follow.
  const u=(t-beats.top)/(beats.seated-beats.top),a=ease(u),s={};sit(s,0);
  const legs=ease((u-.18)/.82),arc=sin(pi*clamp(u));
  key(o,s);
  key(o,{hx:mix(lx,x,a),hy:mix(2.05,seat+hip,a)+.09*arc,hz:mix(lz+.40,hipZ,a)+.10*arc,yaw:mix(-pi,0,ease(u*1.05)),pitch:mix(.12,-.05,a)+.12*arc,bend:mix(.05,.10,a)+.12*arc,nod:-.05,look:0,
   lfx:mix(lx-.10,s.lfx,legs)+.12*sin(pi*legs),lfy:mix(floor+.94,s.lfy,legs)+.20*sin(pi*legs),lfz:mix(lz+.17,s.lfz,legs)+.34*sin(pi*legs),
   rfx:mix(lx+.10,s.rfx,legs),rfy:mix(floor+1.21,s.rfy,legs)+.20*sin(pi*legs),rfz:mix(lz+.17,s.rfz,legs)+.26*sin(pi*legs),
   lhx:mix(lx-.205,s.lhx,ease((u-.35)/.6)),lhy:mix(2.59,s.lhy,ease((u-.35)/.6))+.16*sin(pi*ease((u-.35)/.6)),lhz:mix(lz+.045,s.lhz,ease((u-.35)/.6))+.32*sin(pi*ease((u-.35)/.6)),
   rhx:mix(lx+.205,s.rhx,ease(u/.6)),rhy:mix(2.43,s.rhy,ease(u/.6)),rhz:mix(lz+.045,s.rhz,ease(u/.6))})
 }
}

// One body in costume. The far one is the small crowd model with its curls
// sewn in, the near one is the full avatar. Both take exactly the same pose.
async function figure(stand,signal,light,far){
 const {createAvatar}=await import('./avatars/actor.js');
 // Preparation starts outside the stand's visible radius. Allow input and
 // rendering between the avatar, fabric, costume and batches of curls.
 const pause124=()=>new Promise(r=>setTimeout(r,0));
 const model=await createAvatar({island70:{body:'male',hair:0,shoulders:-10,stature:70,facial:'none',skinColor:'#e9a27f',hairColor:teal,browColor:teal,eyeColor:'#4a86a8'},light70:true,far70:far,wear:{}},signal,{pause124});
 const {group,bones,man}=model;stand.add(group);group.name='Bubbles the clown';group.visible=false;group.userData.far79=far;
 const garbage=[],wet={value:0},glow={value:0},index={};man.skeleton.bones.forEach((b,i)=>{index[b.name]=i});
 const unpaint=paintBody(man,wet,glow);
 // Leave out the legs and trainers the costume covers. Every buffer but the
 // short index stays shared with the other people using this body.
 const worn=man.geometry,trimmed=new T.BufferGeometry();
 let wig=null,head=null,hung=-1;
 function dispose(){unpaint();man.geometry=worn;for(const n in trimmed.attributes)trimmed.deleteAttribute(n);trimmed.dispose();for(const g of garbage)g.dispose();head?.removeFromParent();for(const n of [...man.parent.children])if(n.name.startsWith('Clown '))n.removeFromParent();model.dispose()}
 async function pause(){
  await pause124();
  if(signal?.aborted){dispose();signal.throwIfAborted()}
 }
 await pause();
 {
  const p=worn.attributes.position,all=worn.index.array,keep=[];
  const under=i=>{const x=Math.abs(p.getX(i)),y=p.getY(i);return x<.27&&(y<.112||y>.24&&y<.90)};
  for(let i=0;i<all.length;i+=3)if(!(under(all[i])&&under(all[i+1])&&under(all[i+2])))keep.push(all[i],all[i+1],all[i+2]);
  for(const n in worn.attributes)trimmed.setAttribute(n,worn.attributes[n]);
  trimmed.setIndex(new T.BufferAttribute(new all.constructor(keep),1));
  trimmed.boundingSphere=worn.boundingSphere;trimmed.boundingBox=worn.boundingBox;man.geometry=trimmed
 }
 // The pose never leaves this ball around the middle of the body, so the
 // whole figure can be skipped whenever it is out of view.
 group.updateWorldMatrix(true,true);
 const bounds=new T.Sphere(group.localToWorld(V(0,.95,0)),1.45*group.scale.x).applyMatrix4(M.copy(man.matrixWorld).invert());
 man.boundingSphere=bounds;man.frustumCulled=true;
 const cloth=(o,extra)=>{const m=new MeshStandardMaterial({roughness:.86,side:T.DoubleSide,...o});
  m.onBeforeCompile=s=>{s.uniforms.glow79=glow;s.fragmentShader='uniform float glow79;\n'+s.fragmentShader.replace(litHook,litCode);extra?.(s)};
  m.customProgramCacheKey=()=>'clown-cloth79'+(extra?'/sewn':'');garbage.push(m);return m};
 function wear(name,geo,mat){
  const mesh=new T.SkinnedMesh(geo,mat);mesh.name='Clown '+name;mesh.bind(man.skeleton,man.bindMatrix);
  mesh.boundingSphere=bounds;mesh.castShadow=false;mesh.receiveShadow=true;man.parent.add(mesh);
  mesh.position.copy(man.position);mesh.quaternion.copy(man.quaternion);mesh.scale.copy(man.scale);garbage.push(geo);return mesh
 }
 await pause();
 const {map,bump}=dotted();garbage.push(map,bump);
 await pause();
 const twill=cloth({map,bumpMap:bump,bumpScale:.8});wear('trousers',trousers(index),twill);
 await pause();
 // Nose, wig and costume are all cut in bind space.
 let tip=.10;{const p=man.geometry.attributes.position;for(let i=0;i<p.count;i++)if(Math.abs(p.getX(i))<.010&&p.getY(i)>1.615&&p.getY(i)<1.65)tip=Math.max(tip,p.getZ(i))}
 const noseGeo=new T.SphereGeometry(.0205,24,18);noseGeo.translate(0,1.634,tip-.004);
 const shine=new T.Color(0x4a0303).multiplyScalar(.35),sewn=[
  [braces(man,index),[.7,0,0]],[brassButtons(index),[.35,.35,0],new T.Color(0xf2b645)]];
 await pause();
 sewn.push([ruffle(index),[.8,0,0]]);
 await pause();
 sewn.push([shoes(index),[.30,0,0]],[join([noseGeo],index.Head),[.22,0,1],new T.Color(0xd9140f)]);
 await pause();
 const spots=wigSpots(light),base=new T.Color(teal),tone=new T.Color();
 const tintAt=s=>tone.copy(base).offsetHSL(.018*s.tint,0,.075*s.tint+.035*s.d.y);
 const up=V(0,1,0),down=V(0,-1,.02),dirv=V(),qq=new T.Quaternion(),q2=new T.Quaternion(),sc=V(),pp=V();
 // Wet yarn hangs off the crown and clings beside the face.
 function curlAt(s,w){
  dirv.copy(s.d).add(s.lean).normalize();
  dirv.lerp(down,w*.78).addScaledVector(s.d,w*.20).normalize();
  qq.setFromUnitVectors(up,dirv).multiply(q2.setFromAxisAngle(up,s.spin));
  sc.set(1.12-.42*w,s.len*(1+.30*w),1.12-.42*w);pp.copy(s.p);pp.y-=.012*w*s.len;
  return M.compose(pp,qq,sc)
 }
 if(far){
  // Same spots, same lean, fewer turns of yarn.
  const thin=curl(9,3),parts=[],tints=[];
  for(const s of spots){
   const g=thin.clone();g.applyMatrix4(curlAt(s,0));parts.push(g);tints.push('#'+tintAt(s).getHexString());
   if(parts.length%32===0)await pause()
  }
  thin.dispose();sewn.push([join(parts,index.Head,tints),[.92,0,0]])
 }else{
  head=new T.Group();head.matrixAutoUpdate=false;head.matrix.copy(man.skeleton.boneInverses[index.Head]);bones.Head.add(head);
  const curlGeo=curl(),yarn=cloth({color:0xffffff,roughness:.92});
  wig=new T.InstancedMesh(curlGeo,yarn,spots.length);wig.name='Clown wig';wig.boundingSphere=new T.Sphere(V(0,1.72,0),.34);
  wig.receiveShadow=false;head.add(wig);garbage.push(curlGeo,wig);wig.userData.yarn=yarn;
  spots.forEach((s,i)=>wig.setColorAt(i,tintAt(s)))
 }
 await pause();
 wear('costume',sew(sewn),cloth({color:0xffffff,roughness:1,metalness:1,vertexColors:true},s=>{
  s.uniforms.soak79=wet;s.uniforms.shine79={value:shine};
  s.vertexShader='attribute vec3 finish;varying vec3 vFinish79;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vFinish79=finish;');
  s.fragmentShader='uniform float soak79;uniform vec3 shine79;varying vec3 vFinish79;\n'+s.fragmentShader
   .replace('#include <color_fragment>','#include <color_fragment>\n float dry79=vFinish79.z;diffuseColor.rgb*=1.-.36*soak79*(1.-dry79);')
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor=mix(vFinish79.x,.30,.7*soak79*(1.-dry79));')
   .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\n metalnessFactor=vFinish79.y;')
   .replace('totalEmissiveRadiance+=diffuseColor.rgb*glow79;','totalEmissiveRadiance+=mix(diffuseColor.rgb*glow79,shine79,dry79);')
 }));
 const soft=wig?[twill,wig.userData.yarn]:[twill],dryRough=soft.map(m=>m.roughness);
 function drapeWig(w){
  if(!wig||Math.abs(w-hung)<.03&&!(w===0&&hung>0))return;hung=w;
  spots.forEach((s,i)=>wig.setMatrixAt(i,curlAt(s,w)));
  wig.instanceMatrix.needsUpdate=true
 }
 drapeWig(0);
 // Start from the relaxed standing pose, with its natural finger curl.
 const rest=Object.entries(bones).map(([,b])=>[b,b.quaternion.clone()]),restHip=bones.Hips.position.clone();
 group.position.set(0,0,0);group.rotation.set(0,0,0);group.updateWorldMatrix(true,true);
 const pelvis=group.worldToLocal(V().setFromMatrixPosition(bones.Hips.matrixWorld));
 const target=V(),pole=V(),axis=V(),spin=new T.Quaternion(),frame=new T.Quaternion(),order=new T.Euler(0,0,0,'YXZ');
 function solve(s){
  for(const [b,q] of rest)b.quaternion.copy(q);bones.Hips.position.copy(restHip);
  order.set(s.pitch,s.yaw,s.roll);group.quaternion.setFromEuler(order);
  group.position.copy(pelvis).multiply(group.scale).applyQuaternion(group.quaternion).negate().add(target.set(s.hx,s.hy,s.hz));
  group.updateWorldMatrix(true,true);
  group.getWorldQuaternion(frame);
  const about=(bone,x,y,z,angle)=>{if(!angle)return;axis.set(x,y,z).applyQuaternion(frame);turnWorld(bones[bone],spin.setFromAxisAngle(axis,angle))};
  for(const n of ['Spine02','Spine01','Spine']){about(n,1,0,0,s.bend/3);about(n,0,0,1,s.side/3);about(n,0,1,0,s.twist/3)}
  about('neck',0,1,0,s.look*.45);about('neck',1,0,0,s.nod*.4);
  about('Head',0,1,0,s.look*.55);about('Head',1,0,0,s.nod*.6-s.bend*.5);about('Head',0,0,1,s.tip-s.side*.5);
  const world=(x,y,z)=>stand.localToWorld(target.set(x,y,z));
  for(const [side,g] of sides){
   const l=side==='Left',a=l?'l':'r';
   // Knees forward of the hips and slightly out.
   pole.set(g*s.kx,.28,1).applyQuaternion(frame);
   limb(bones[side+'UpLeg'],bones[side+'Leg'],bones[side+'Foot'],world(s[a+'fx'],s[a+'fy'],s[a+'fz']),pole);
   // Hold the sole level in the body's heading, then point the toes.
   const f=bones[side+'Foot'];
   bones[side+'ToeBase'].getWorldPosition(E);f.getWorldPosition(D);
   const len=Math.hypot(E.x-D.x,E.z-D.z,E.y-D.y),yaw=s.yaw+g*.16,pitch=.60+(l?s.toeL:s.toeR);
   axis.set(sin(yaw)*cos(pitch),-sin(pitch),cos(yaw)*cos(pitch)).applyQuaternion(stand.getWorldQuaternion(spin)).multiplyScalar(len).add(D);
   swing(f,E,axis);
   const lift=s[a+'e'];
   pole.set(g*(.55+.5*lift),-1+1.0*lift,-.75+.55*lift).applyQuaternion(frame);
   limb(bones[side+'Arm'],bones[side+'ForeArm'],bones[side+'Hand'],world(s[a+'hx'],s[a+'hy'],s[a+'hz']),pole)
  }
 }
 return {group,far,
  pose(shown,soaked,light){
   solve(shown);wet.value=soaked;glow.value=light;drapeWig(soaked>.02?soaked:0);
   for(let i=0;i<soft.length;i++){soft[i].color.setScalar(1-.36*soaked);soft[i].roughness=mix(dryRough[i],.30,.7*soaked)}
  },
  light(v){glow.value=v},
  headAt(out){return out.set(0,1.99,0).applyMatrix4(M.multiplyMatrices(bones.Head.matrixWorld,man.skeleton.boneInverses[index.Head]))},
  dispose
 }
}
// The act itself belongs to no particular body. The small one is always
// ready, the full one is fetched when somebody stops to look or to throw.
export async function dunkClown(stand,signal,light){
 const small=await figure(stand,signal,light,true);let retain138=false;
 let full=null,body=small,asked=false,idle=0,retry=0,closed=false,shine=0;
 const o={},from={},shown={};for(const f of fields)o[f]=from[f]=shown[f]=0;
 let act=null,actAge=0,actLen=2,fade=1,fall=-1,soaked=0;
 function begin(){Object.assign(from,shown);fade=0}
 async function fetchFull(){
  asked=true;
  try{const next=await figure(stand,signal,light,false);if(closed||signal.aborted)next.dispose();else full=next}
  catch(e){if(!closed&&!signal.aborted){retry=30;console.warn('Dunk tank close-up',e.message)}}
  finally{asked=false}
 }
 return {prepare138(){
   if(closed||full||asked||signal.aborted)return;
   retain138=true;return fetchFull()
  },get group(){return body.group},get close(){return !body.far},
  // Called every frame. Keep the full body for a while after the player
  // leaves, so stepping back and forth never swaps or downloads again.
  detail(want,dt){
   retry=Math.max(0,retry-dt);
   if(want){idle=0;if(!full&&!asked&&!retry)fetchFull()}
   else if(full&&!retain138&&(idle+=dt)>25){const old=full;full=null;if(body===old){body=small;old.group.visible=false}old.dispose()}
   const next=retain138&&!want?small:full||small;
   if(next!==body){next.group.visible=body.group.visible;body.group.visible=false;body=next;body.pose(shown,soaked,shine)}
  },
  show(on){body.group.visible=on},
  lamp(v){shine=v;body.light(v)},get ready(){return fall<0},get falling(){return fall},get wet(){return soaked},
  headAt(out){return body.headAt(out)},
  gesture(name,seconds=2.2){if(fall>=0||!gestures[name])return;begin();act=name;actAge=0;actLen=seconds},
  drop(){if(fall>=0)return false;begin();fall=0;act=null;return true},
  update(dt,t,seen=true){
   dt=Math.min(dt,.1);
   if(fall>=0){
    const before=fall;fall+=dt;
    if(before<beats.splash&&fall>=beats.splash)soaked=1;
    if(before<beats.surface&&fall>=beats.surface||before<beats.ladder&&fall>=beats.ladder||before<beats.top&&fall>=beats.top)begin();
    if(fall>=beats.seated){fall=-1;begin();act='shake';actAge=0;actLen=1.05}
   }else soaked=Math.max(0,soaked-dt/9);
   fade=Math.min(1,fade+dt/(fall>=0?.17:.24));
   if(act){actAge+=dt;if(actAge>actLen)act=null}
   if(!seen)return;
   if(fall>=0)dunked(o,fall);
   else{sit(o,t);if(act)gestures[act](o,actAge,ease(actAge/.26)*(1-ease((actAge-actLen+.3)/.3)))}
   const k=ease(fade);for(const f of fields)shown[f]=k<1?mix(from[f],o[f],k):o[f];
   body.pose(shown,soaked,shine)
  },
  dispose(){if(closed)return;closed=true;full?.dispose();full=null;small.dispose()}
 }
}
