import {tack34} from './pet-tack34.js';
import {skinFinish34,tier34,surfaces34,clock34} from './pbr34.js';
import {style33,jacket35} from './paws-stock33.js';
import * as T from './three.js?v=18a1fb25';
const v=(...a)=>new T.Vector3(...a),tau=Math.PI*2;
const cache=new Map();
// Profile stations. The first coordinate is the chest axis, followed by
// the rise, run and pitch of the collar line on each breed's bind mesh.
const cuts={
 shepherd:[.437,.112,.315,.75],golden:[.399,.133,.301,.993],labrador:[.414,.129,.288,.99],
 rottweiler:[.439,.155,.3,.996],frenchie:[.213,.126,.262,.866]
};
const {PI,cos,sin,abs}=Math;
function pattern(id,source,jacket,trail){
 const floating=trail==='float',bags=trail==='saddle',air=trail==='mesh',puffer=trail==='puffer';
 const thick=puffer||floating;
 const packed=!!source.material.uniforms.bones;
 const [cy,rise,run,pitch]=packed?cuts[id]:[0,.06,.33,.8],unit=id==='frenchie'&&packed?.58:1;
 const pos=[],uv=[],idx=[],weights=[],joints=[],layers=[];
 const fit=[];
 const {index,attributes:a}=source.geometry;
 const points=Array.from({length:a.position.count},(_,i)=>v().fromBufferAttribute(a.position,i));
 for(let k=0;k<index.count;k+=3){
  const ids=[index.getX(k),index.getX(k+1),index.getX(k+2)],p=ids.map(i=>points[i]);
  if(!packed&&a.part.getX(ids[0])!==0)continue;
  // The rear flap and its girth strap extend well behind a normal
  // harness. Tracing only the shoulders leaves them floating on a
  // fallback cylinder, especially on the narrower breeds.
  if(p.every(q=>q.z<(jacket?-.32:bags?-.235:-.035)*unit)||p.every(q=>q.y<cy-.218*unit))continue;
  const ab=p[1].clone().sub(p[0]),ac=p[2].clone().sub(p[0]);
  fit.push({o:p[0],ab,ac,n:v().crossVectors(ab,ac),ids})
 }
 // Probe a curved spine instead of stretching circular cross sections
 // over a bent neck. Cross sections rotate toward the dog's head.
 // Rays for adjacent cuts lie in near-identical planes. Cull triangles
 // once per 1% section, conservatively widening by twice the maximum
 // angular and axial drift. The actual intersection stays exact.
 const tmp=v(),cross=v(),sections=new Map();
 function section(t,origin,slope){
  const key=Math.round(t*100);
  if(!sections.has(key)){
   const axis=v(0,sin(slope),cos(slope)),d=origin.dot(axis);
   sections.set(key,fit.filter(F=>{
    const a=F.o.dot(axis)-d,b=a+F.ab.dot(axis),c=a+F.ac.dot(axis);
    return Math.min(a,b,c)<.018&&Math.max(a,b,c)>-.018
   }))
  }
  return sections.get(key)
 }
 function trace(t,angle){
  const f=Math.max(0,t),slope=f*pitch;
  const z=.04+(run-.04)*(1.2*t-.2*f*f);
  const origin=v(0,cy+unit*rise*f*f,z*unit),ray=v(sin(angle),cos(angle)*cos(slope),-cos(angle)*sin(slope));
  let nearest=Infinity,face,bary;
  for(const F of section(t,origin,slope)){
   const det=ray.dot(F.n);if(abs(det)<1e-10)continue;
   tmp.subVectors(F.o,origin);const d=tmp.dot(F.n)/det;
   if(d<=0||d>=nearest)continue;
   cross.crossVectors(tmp,ray);
   const b=cross.dot(F.ac)/det,c=-cross.dot(F.ab)/det;
   if(b<-.00001||c<-.00001||b+c>1.00001)continue;
   nearest=d;face=F;bary=[1-b-c,b,c]
  }
  const total=new Map();
  if(face&&packed){
   for(let i=0;i<3;i++)for(let j=0;j<4;j++){
    const k=4*face.ids[i]+j,b=a.ids.array[k];
    total.set(b,(total.get(b)||0)+bary[i]*a.weights.array[k])
   }
  }else if(face)total.set(0,1);
  else{
   nearest=unit*.141;total.set(packed?4:0,1)
  }
  if(!packed){
   // The local rig animates its throat and legs independently of bone
   // zero. Allow for its wider neck base where the padded yoke crosses.
   const neck=Math.max(0,Math.min(1,(t-.49)*4.));
   nearest=Math.max(nearest,neck*(.162+.011*Math.cos(angle)));
  }
  const pairs=[...total].sort((a,b)=>b[1]-a[1]).slice(0,4);
  const sum=pairs.reduce((n,p)=>n+p[1],0);
  return {p:origin.addScaledVector(ray,nearest),ray,ids:Array.from({length:4},(_,i)=>pairs[i]?.[0]||0),wts:Array.from({length:4},(_,i)=>(pairs[i]?.[1]||0)/sum)}
 }
 // One indexed draw holds the lining, pads, straps, welts and spine zip.
 // UVs stay in bind space, so the stitching follows the webbing.
 function cut(kind,steps,across,route,depth,roll){
  const start=pos.length/3,stride=across+3;
  // Close the volume of padded sections. The lining carries the same
  // bind weights as the face. The gusset seals the entire outline,
  // including both cut ends rather than only the two lengthwise hems.
  const padded=kind===3||kind===4||kind===8||kind===9||kind===1&&bags;
  const lining=[];
  for(let i=0;i<=steps;i++)for(let j=0;j<=across+2;j++){
   const h=i/steps,x=Math.max(-1,Math.min(1,2*(j-1)/across-1));
   const [t,a]=route(h,x),{p,ray,ids,wts}=trace(t,a),k=pos.length/3;
   const side=j===0||j===across+2;
   const lift=(typeof depth==='function'?depth(h,x):depth)+(side?-roll:.0012*(1-x*x));
   if(padded){
    const underside=kind===8?.009:kind===9?.057:.001;
    lining.push(...p.clone().addScaledVector(ray,underside*unit).toArray())
   }
   pos.push(...p.addScaledVector(ray,lift*unit).toArray());
   weights.push(...wts);joints.push(...ids);uv.push(x,h);layers.push(kind,side?0:1);
   if(i&&j)idx.push(k-across-4,k-across-3,k,k-across-4,k,k-1)
  }
  if(!padded)return;
  const end=pos.length/3,offset=end-start;
  // Keep the outer normals smooth and give the thickness its own
  // normals, so the highlight breaks at the seam.
  function copy(i,inner){
   if(inner){const k=(i-start)*3;pos.push(lining[k],lining[k+1],lining[k+2])}
   else pos.push(pos[i*3],pos[i*3+1],pos[i*3+2]);
   for(let j=4*i;j<4*i+4;j++){joints.push(joints[j]);weights.push(weights[j])}
   uv.push(uv[2*i],uv[2*i+1]);layers.push(kind,0)
  }
  for(let i=start;i<end;i++){
   copy(i,true);
   const k=i+offset;
   if(i>=start+stride&&(i-start)%stride)idx.push(k-stride-1,k,k-stride,k-stride-1,k-1,k)
  }
  const edge=(i,j)=>{
   const k=pos.length/3;
   copy(i,false);copy(j,false);copy(j,true);copy(i,true);
   idx.push(k,k+1,k+2,k,k+2,k+3)
  };
  for(let i=start;i<end-stride;i+=stride){edge(i,i+stride);edge(i+2*stride-1,i+stride-1)}
  for(let i=0;i<stride-1;i++){edge(start+i+1,start+i);edge(end-stride+i,end-stride+i+1)}
 }
 const mounts=[];
 function hardware(type,t,a,angle,lift,size=1){
  const bind=trace(t,a),up=bind.ray;
  const axis=trace(t+.012,a).p.sub(trace(t-.012,a).p).normalize();
  const around=v().crossVectors(up,axis).normalize();
  axis.crossVectors(around,up).normalize();
  const X=around.clone().multiplyScalar(cos(angle)).addScaledVector(axis,sin(angle));
  const Y=around.clone().multiplyScalar(-sin(angle)).addScaledVector(axis,cos(angle));
  const at=(x,y,h)=>bind.p.clone().addScaledVector(up,(lift+h*size)*unit)
   .addScaledVector(X,x*size*unit).addScaledVector(Y,y*size*unit);
  mounts.push({type,bind,at})
 }
 if(jacket){
  // Scalloped rear, narrow behind the armpit, then flare ahead of each
  // foreleg. Bridge the legs on the sternum with a separate padded bib.
  const route=(h,x)=>{
   const start=((floating?-.276:trail==='slicker'?-.324:-.294)+.105*x*x)/(1.2*(run-.04));
   const t=start+(.891-start)*h;
   const opening=packed?Math.exp(-(((t-.4)/.225)**2)):1.31*Math.exp(-(((t-.535)/.31)**2));
   return [t,x*(2.45-.94*opening+.48*Math.tanh(3.4*t)-(packed?0:.42*Math.exp(-(((t+.5)/.31)**2))))]
  };
  const wall=thick?.026:.011;
  cut(3,puffer?68:42,36,route,(u,x)=>wall+(puffer?.012*Math.sin(PI*8*u)**2:floating?.012*(1-x*x):0),wall-.003);
  // Raised collar with soft binding. A detachable flotation panel keeps
  // the head up and closes across the chest ahead of the leg windows.
  cut(4,12,42,(u,x)=>[.738+.166*u+.013*cos(PI*x),x*PI],floating?.034:wall+.004,floating?.031:.012);
  if(floating){
   for(const s of [-1,1]){
    cut(3,14,10,(u,x)=>[.56+.26*u,s*(2.53+x*.52)],(u,x)=>.025+.014*(1-x*x),.023);
    cut(7,28,3,(u,x)=>[-.717+1.31*u,s*(.997+x*.097)],.042,.018)
   }
  }else{
   cut(5,32,4,(u,x)=>[(-.281/(1.2*(run-.04)))*(1-u)+.886*u,x*.052],wall+(puffer?.013:.006),.009);
   hardware('pull',.686,.063,0,wall+.014,.84)
  }
  for(const s of [-1,1]){
   cut(6,20,4,(u,x)=>[.006+.724*u+x*.037,u*1.928*s],wall+(thick?.015:.007),.007);
   hardware('slider',.388,1.01*s,.67*s,wall+(thick?.017:.009),.89)
  }
 }else{
  // Hourglass shoulder pad and two wide chest straps. No horizontal
  // crossbar through the leg windows.
  cut(1,28,14,(u,x)=>[-.155+.961*u+.04*x*x*(1-2*u),x*(air?.97-.22*sin(PI*u):.69-.29*sin(PI*u))],.012,.008);
  if(air)for(const s of [-1,1]){
   cut(1,18,10,(u,x)=>[.106+.477*u,x*(.21-.08*cos(PI*u))+(1.3-.35*sin(PI*u))*s],.014,.009)
  }
  if(bags){
   cut(1,22,28,(u,x)=>[-.645+.858*u+.046*x*x*(1-2*u),x*1.88],.013,.009);
   for(const s of [-1,1]){
    // Bellows panels on both sides. Their depth falls away around the
    // corners. Separate raised lids, lash tabs, reflective tape and pulls.
    const flap=(u,x)=>[-.56+.71*u+.064*x*x*(1-2*u)+.041*Math.max(0,x)*(1-u),s*(1.526+x*.546)];
    cut(8,23,16,flap,(u,x)=>.057+.015*(1-x*x)*sin(PI*u),.008);
    cut(9,21,8,(u,x)=>flap(u,-.62+.45*x),.082,.009);
    cut(7,19,2,(u,x)=>flap(.052+.896*u,-.36+.055*x),.086,.004);
    for(const t of [.22,.78]){
     cut(6,14,3,(u,x)=>flap(t+.047*x,-.71+1.52*u),.088,.034);
     hardware('buckle',...flap(t,.147),0,.088,.91)
    }
   }
  }
  cut(2,60,6,(u,x)=>[(packed?.705:.784)+x*.058+.036*cos(tau*u),tau*u],.009,.005);
  for(const s of [-1,1])hardware('slider',packed?.717:.795,1.27*s,0,.011,1);
  hardware('badge',.346,0,0,.014,1);
 }
 // Ventral plate narrows between front legs, then flares across breast.
 cut(jacket?3:1,28,12,(u,x)=>{
  const t=(jacket?-.23:-.097)+(jacket?1.06:.834)*u;
  const width=.194+.67*Math.min(1,((t-.337)/.325)**2);
  return [t,PI+x*width]
 },jacket?.010:.013,.006);
 const height=thick?.044:jacket?.021:.016;
 // The bulky upper panels stop short of the belly. Ease the girth
 // straps back down to the breast plate instead of bridging empty air.
 const cinch=u=>{
  const f=Math.max(0,Math.min(1,(-cos(tau*u)-.39)*2.02));
  return height+(jacket?.013-height:-.003)*f*f*(3-2*f)
 };
 if(floating||bags){
  const z=floating?-.429:-.364;
  cut(6,54,5,(u,x)=>[z+x*.061,tau*u],(u,x)=>floating?cinch(u)-.003:.013-.004*Math.max(0,-cos(tau*u)),.009);
  if(floating)for(const s of [-1,1])hardware('buckle',z,1.37*s,0,.041,1.14)
 }
 cut(jacket?6:2,64,6,(u,x)=>[x*(jacket?.044:.059)+.018*cos(tau*u),tau*u],cinch,.005);
 for(const s of [-1,1]){
  hardware('buckle',0,1.28*s,0,height+.001,jacket?.91:1.06);
  if(!jacket)hardware('slider',-.011,2.08*s,0,height+.001,1.12)
 }
 if(floating||bags||trail==='trail'){
  const end=floating?-.535:bags?-.563:.473;
  // Webbing carry loop follows several spine weights rather than
  // rotating as a rigid handle on a single shoulder joint.
  const handle=(u,x)=>[.021+u*(end-.021),x*.103];
  const arch=u=>height+.005+.056*Math.pow(Math.max(0,sin(PI*u)),.58);
  cut(6,18,4,handle,arch,.008);
  cut(7,10,2,(u,x)=>handle(.175+.65*u,.42*x),u=>arch(.175+.65*u)+.002,.002)
 }
 hardware('front',packed?.703:.783,PI,0,floating?.04:.018,.84);
 hardware('ring',.034,0,0,height+.005,1.09);
 return {pos,uv,idx,weights,joints,mounts,layers}
}
function tech35(mesh,id,item,jacket){
 const packed=!!mesh.material.uniforms.bones;
 const trail=item.trail37;
 const key=(packed?'skin/':'local/')+id+'/'+(trail||(jacket?'coat':'harness'));
 if(!cache.has(key))cache.set(key,pattern(id,mesh,jacket,trail));
 const cut=cache.get(key),{pos,uv,idx,joints,weights,layers}=cut;
 if(!cut.geometry){
  const g=cut.geometry=new T.BufferGeometry();
  for(const [name,data,size] of [['position',pos,3],['uv',uv,2],['ids',joints,4],['weights',weights,4],['layer35',layers,2]])g.setAttribute(name,new T.BufferAttribute(Float32Array.from(data),size));
  g.setIndex(idx);g.computeVertexNormals();g.userData.shared34=true
 }
 const g=cut.geometry,style=style33(item),lux=tier34(item)===2;
 const bone=mesh.material.uniforms.bones||mesh.material.uniforms.rig;
 const vertex=packed?mesh.material.vertexShader:('uniform mat4 rig['+bone.value.length/16+'];varying vec3 N;varying vec2 tex;void main(){tex=uv;N=mat3(modelMatrix*rig[0])*normal;gl_Position=projectionMatrix*modelViewMatrix*rig[0]*vec4(position,1.);}');
 const vertexShader='attribute vec2 layer35;varying vec2 piece;\n'+vertex.replace('void main(){','void main(){piece=layer35;');
 const dye=new T.Color(item.color).convertLinearToSRGB();
 const neon=dye.clone().multiplyScalar(1/Math.max(.02,dye.r,dye.g,dye.b));
 const cloth=surfaces34(item.fabric34||(jacket?'neoprene':'webbing'));
 const mat=new T.ShaderMaterial({side:T.DoubleSide,transparent:false,depthWrite:true,depthTest:true,uniforms:{shape:{value:['trail','mesh','saddle','float','wind','puffer','fleece','slicker'].indexOf(trail)+1},style:{value:style},lux:{value:+lux},now:clock34,
   weave:{value:cloth.map},height35:{value:cloth.bumpMap},...(packed?{bones:bone}:{rig:bone}),dye:{value:dye},neon:{value:neon}},vertexShader,
  fragmentShader:`
  varying vec3 N;varying vec2 tex,piece;uniform vec3 dye,neon;uniform float now,lux,style,shape;
  uniform sampler2D weave,height35;
  void main(){
   float k=piece.x,x=abs(tex.x),y=tex.y;
   bool plate=k<1.5,shell=k>2.5&&k<4.5,zip=k>4.5&&k<5.5,strap=k>5.5&&k<6.5,tape=k>6.5&&k<7.5;
   vec2 tile=vec2(tex.x*(shell?4.:plate?1.74:.34),y*(shell?7.:plate?2.92:9.4));
   vec3 grain=texture2D(weave,tile).rgb;
   vec2 relief=texture2D(height35,tile).rg;
   vec3 n=normalize(N+vec3(dFdx(relief.x),dFdy(relief.x),.00001)*.27);
   float lighting=.76+.31*abs(dot(n,normalize(vec3(-.35,.91,.71))))+.05*n.y;
   float shine=pow(abs(dot(normalize(mat3(viewMatrix)*n),normalize(vec3(-.23,.49,.7)))),16.)*(.9-.8*relief.y);
   float h=abs(2.*y-1.),border=1.-x;
   if(shell||plate)border=min(border,(1.-h)*(shell?1.:1.5));
   if(k>3.5&&k<4.5)border=(1.-h)*.135;
   float w=shell?.021:plate?.084:.13;
   float rim=1.-smoothstep(w*.62,w,border);
   float stitches=(1.-smoothstep(w*.14,w*.39,abs(border-w*1.35)))*step(.44,fract((x>h?y:tex.x)*(shell?74.:plate?32.:84.)));
   vec3 graphite=vec3(.09,.114,.14);
   vec3 tone=strap?graphite:mix(dye,dye*.65,1.-piece.y);
   if(plate)tone=mix(dye,vec3(.91),.1);
   if(shape>0.){
    if(k>7.5)tone=mix(dye,graphite,k>8.5?.11:.26);
    if(tape)tone=lux>.5?dye*.61:vec3(.94,.99,.89);
    if(shell&&shape==4.){
     tone=mix(tone,graphite,.28*smoothstep(.48,.55,x));
     tone=mix(tone,vec3(.97,.96,.69),step(abs(y-.368),.022));
    }
    if(shell&&shape==5.)tone=mix(tone,graphite,.48*smoothstep(.51,.53,y+.35*x));
    if(shell&&shape==6.)tone*=.837+.163*cos(6.283*(8.*y+.5));
    if(shell&&shape==7.)tone+=.07*sin(519.*tex.x+sin(y*992.));
    if(shell&&shape==8.){tone+=shine*.52;tone=mix(tone,vec3(.88,.98,.97),step(abs(border-.066),.012));}
    if(plate&&shape==2.){
     vec2 grid=vec2(18.*tex.x,y*31.);
     grid.x+=.5*mod(floor(grid.y),2.);
     tone*=.56+.44*smoothstep(.12,.34,length(fract(grid)-.5));
    }
    if(style==2.&&!zip&&!strap&&!tape)tone=mix(tone,vec3(.93,.95,.87),step(abs(border-1.94*w),.19*w));
   }else if(shell){
    float b=y*9.+tex.x*tex.x*.47;
    if(k<3.5)tone*=.913+.087*cos(6.283*b);
    if(style==1.&&k<3.5)tone=mix(tone,vec3(.93,.92,.83),step(abs(y-.422),.027));
    if(style==4.&&k<3.5)tone=mix(tone,vec3(.88,.91,.86),step(abs(border-.094),.009));
    if(style==10.&&k<3.5)tone*=.9+.1*smoothstep(.03,.08,abs(sin(b*3.14+tex.x*13.)*sin(b*3.14-tex.x*13.)));
   }else if(plate&&style==4.){
    tone*=.89+.11*smoothstep(.04,.18,abs(sin(y*29.+tex.x*8.)*sin(y*29.-tex.x*8.)));
   }else if(k>1.5&&k<2.5&&style==2.)tone*=.95+.05*step(.45,x);
   tone=mix(tone,strap?graphite*.67:dye*.39,rim);
   tone+=stitches*.16;
   if(zip)tone=mix(graphite,vec3(.52,.57,.62),step(x,.48)*step(.36,fract(y*95.+step(0.,tex.x)*.5)));
   vec3 out35=tone*lighting*(.55+.59*grain)+shine*.38;
   if(lux>.5&&!strap&&!zip){
    float phase=y*6.283*(plate?3.:shell?4.:9.)-now*(style==8.?5.5:3.2);
    float beam=.43+.57*pow(.5+.5*cos(phase-x*(style==5.?9.:2.)),4.);
    vec3 color=neon;
    if(style==5.||style==12.)color=mix(neon,neon.gbr,.5+.46*sin(phase*.23+now*1.28));
    float line=1.-smoothstep(.0,w*.77,abs(border-w));
    if(shell&&shape>=4.){
     float tracer=abs(x-.43-.032*cos(y*14.+now*.79));
     line=max(line,1.-smoothstep(.009,.025,tracer));
     out35+=color*(.32*exp(-tracer*17.)*(1.+beam));
    }
    if(tape)line=1.;
    if(k<2.5)line=max(line,(1.-smoothstep(.05,.146,abs(tex.x-.31*sin(phase))))*step(0.,5.5-style));
    out35+=color*(beam*(.26*exp(-border*4.)+line*1.72)+.14*line);
   }
   gl_FragColor=vec4(out35,1.);
  }`});
 const band=new T.Mesh(g,mat);band.frustumCulled=false;band.name=jacket?'Salty Paws • fitted apparel':lux?'Glow harness':'Fitted harness';
 if(lux)mat.onBeforeRender=()=>{clock34.value=(performance.now()%6283185.307)/1000};
 mesh.add(band);tack34(band,mesh,item,cut.mounts);
 if(!lux)return band;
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
   for(let n=3;n<pos.length;n+=24){
    const s=(x-pos[n])**2+(y-pos[n+1])**2+(z-pos[n+2])**2;
    if(s<d)d=s
   }
   light[i]=(1-d/(r*r))**2
  }
  patternData.light=light
 }
 fur.spill.array.set(patternData.light);fur.spill.needsUpdate=true;
 mesh.material.uniforms.glow19.value.copy(neon).multiplyScalar(.29);
 return band
}
export function harness19(mesh,id,tint,style=0,item={}){
 return tech35(mesh,id,{...item,style33:style,color:tint},false)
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
 if(item.trail37||jacket35(item))return tech35(mesh,id,item,true);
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
