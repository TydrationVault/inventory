// Use the existing CC0 hm08 surface for limb and clavicle skin.
// Source, credits and licensing are recorded in boardwalk/human5167.txt.
import {anatomy5165} from '../anatomy5165.js';
const soft=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
const bell=(x,s)=>Math.exp(-(x*x)/(s*s));
// Keep one index per nearby point on a distant arm. Protect tight folds,
// bind-space wrist and throat joins with a finer physical tolerance.
function distant(g,cut){
 const p=g.attributes.position,src=g.index.array;
 const set=new Map(),index=[],from=[];
 function slot(i){
  if(!cut){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
   const scale=y<1.018?102:Math.abs(x)<.093&&y>1.383?114:y<1.09||y>1.172&&Math.abs(x)<.163?56:82;
   return (scale===102?1:scale===114?2:scale===82?4:3)*8388608+Math.round(x*scale)+128*(Math.round(z*scale)+128*Math.round(y*scale))
  }
  // Fold alternate body rows into their neighbours. Keep the original
  // neck, pocket and armhole pitch and both edges of the turned hem.
  if(i<1872){
   const ring=i/48|0,column=i%48;
   const row=[0,0,2,3,4,5,5,7,7,9,9,11,11,13,13,15,15,17,17,19,19,21,21,23,23,25,25,27,27,27,30,30,32,32,34,35,35,37,37][ring];
   return 48*row+column-(column%2&&column!==7&&column!==17&&column!==31&&column!==41?1:0)
  }
  const count=cut==='tank'?38:32,rows=count===38?7:17;
  const j=i-1872,side=Math.floor(j/(count*rows));
  if(side>1)return i;
  const layer=(j/count|0)%rows;
  const r=count===38?[0,0,2,2,2,5,6][layer]:[0,0,2,2,4,4,6,6,8,8,10,10,12,12,14,14,16][layer];
  return 1872+(side*rows+r)*count+j%count-j%2
 }
 const remap=new Int32Array(p.count).fill(-1);
 function map(i){
  if(remap[i]>=0)return remap[i];
  const id=slot(i);
  if(!set.has(id)){set.set(id,from.length);from.push(cut?id:i)}
  return remap[i]=set.get(id)
 }
 for(let i=0;i<src.length;i+=3){
  const a=map(src[i]),b=map(src[i+1]),c=map(src[i+2]);
  if(a!==b&&a!==c&&b!==c)index.push(a,b,c)
 }
 function clone(a){
  const n=a.itemSize,arr=new a.array.constructor(from.length*n);
  for(let i=0;i<from.length;i++)for(let j=0;j<n;j++)arr[i*n+j]=a.array[from[i]*n+j];
  if(!cut&&n===3){
   const count=new Uint16Array(from.length);
   for(let i=0;i<remap.length;i++){
    const k=remap[i];if(k<0||p.getY(i)<1.021||from[k]===i)continue;
    const t=1/(++count[k]+1);for(let q=0;q<3;q++)arr[3*k+q]+=t*(a.array[3*i+q]-arr[3*k+q])
   }
  }
  return new a.constructor(arr,n,a.normalized)
 }
 for(const [name,a]of Object.entries(g.attributes))g.setAttribute(name,clone(a));
 for(const [name,attrs]of Object.entries(g.morphAttributes))g.morphAttributes[name]=attrs.map(clone);
 g.setIndex(index)
}
export async function anchorSkin(T,body,sk,arms,short,far,signal,separate){
 const f=body==='female',tank=short==='tank',crop=short==='croptop';
 const waist=crop&&['Hips','Spine02','Spine01','Spine'].map(n=>sk.bones.findIndex(b=>b.name===n));
 const a=await anatomy5165.body({body:f?'fem':'masc'});
 signal?.throwIfAborted?.();
 const pos=[],color=[],weights=[],joints=[],idx=[],used=new Map();
 const jid=n=>sk.bones.findIndex(b=>b.name===n);
 const join=['Left','Right'].map(side=>[jid(side+'Shoulder'),jid(side+'Arm'),jid(side+'ForeArm'),jid(side+'Hand')]);
 const rib=jid('Spine'),neck=jid('neck');
 const torso=crop&&new Set();
 if(crop)for(let i=0;i<a.idx.length;i+=3){
  const zone=a.area[i/3];
  if(zone==='hips'||zone==='torso')for(let j=0;j<3;j++)torso.add(a.idx[i+j])
 }
 const p=new T.Vector3(),u=p.clone(),l=p.clone(),q=p.clone();
 function vertex(i){
  if(used.has(i))return used.get(i);
  const n=pos.length/3;
  used.set(i,n);
  p.fromArray(a.pos,i*3);
  const {x,y,z}=p,ax=Math.abs(x),s=x<0?-1:1;
  if(crop&&torso.has(i)){
   // Continue the original body surface through the hip line. Match
   // crotch and rib weights to the lower edge of the cotton pattern.
   const h=f?.862+1.046*(y-.970):.903+1.166*(y-.970);
   const u=soft((h-.944)/.206),edge=soft((h-(f?1.011:1.035))/.105);
   const span=f?.765+.109*u-.058*edge:.821+.189*u-.035*edge;
   const depth=f?.675+.176*u-.103*edge:.747+.152*u-.056*edge;
   const front=soft((z+.018)/.100);
   const tuck=f&&separate?.045*(1-soft((h-.955)/.116))*front*(1-soft(ax/.090)):0;
   pos.push(x*span,h,z*depth-tuck-(f?.022:.042));
   const k=y<1.087?0:y<1.210?1:2;
   const w=soft((y-[1,1.087,1.210][k])/[.088,.123,.135][k]);
   joints.push(waist[k],waist[k+1],0,0);weights.push(1-w,w,0,0);
   const shade=(.6+.39*a.uv[2*i])*(1-.13*soft((y-1.113)/.058)-.045*(1-u));
   color.push(shade,shade,shade);
   return n
  }
  const {arm,lower}=arms[x<0?1:0];
  const [shoulder,upper,elbow,hand]=join[x<0?1:0];
  let armWeight=0;
  for(let r=4*i;r<4*i+4;r++)if(a.jidx[r]>=8&&a.jidx[r]<18)armWeight+=a.wts[r];
  const amount=soft((ax-.087)/.087+(1.424-y)*1.46)*Math.min(1,armWeight*1.2);
  const shoulderW=amount;
  const bicep=soft((ax-.118)*7.4+(1.454-y)*5.0);
  const bend=amount*soft((1.243-y+.10*z)/.136);
  const palm=soft((.995-y)/.058);
  const throat=soft((y-1.464)/.075)*(1-soft((ax-.045)/.038));
  const r=(f?.803:.954)*(tank?1:1-.43*soft((y-1.235)/.084));
  arm(p,u,r);lower(p,l,r+.03);
  const spine=f?.848+1.036*(y-.970):.886+1.177*(y-.970);
  const fold=soft((1.396-y)/.146);
  q.set(x*(f?.799:1.050)*(1-.19*fold),spine-.017*soft((y-1.410)/.093),
   z*(f?.777:.904)*(1-.35*fold)-(f?.019:.036));
  q.lerp(u.lerp(l,bend),amount);
  const socket=soft((y-1.407)/.102)*(1-soft((ax-.051)/.053));
  q.x*=1-(f?.22:.145)*socket;
  q.z+=((f?.011:.01)-z*(f?.1:.17))*socket;
  q.y-=.018*socket;
  if(!f&&y>1.505){
   const rear=soft((-z-.008)/.048);
   const limit=soft((y-1.532)/.056);
   q.x*=1-.39*limit;
   q.z-=.42*limit*(q.z+.038);
   q.y+=.034*soft((y-1.488)/.057);
   q.z+=.010*rear*soft((y-1.486)/.045)
  }
  if(y>1.343&&y<1.494&&!f){
   const chest=soft((.111-ax)/.05)*soft((z+.031)/.048)*soft((1.486-y)/.062);
   q.z-=chest*(tank?.006:.046)
  }
  if(tank&&y>1.253&&y<1.429){
   const armhole=soft((ax-.060)/.047)*(1-soft((ax-.150)/.055))*soft((y-1.253)/.058)*(1-soft((y-1.34)/.066));
   q.x*=1-.029*armhole;
   q.z-=(q.z+(f?.020:.037))*.30*armhole;
  }
  if(tank){
   const cap=soft((y-1.386)/.054)*soft((ax-.041)/.06)*(1-soft((ax-.135)/.058));
   q.y+=cap*(f?.020:.001);
   q.z-=cap*(q.z+(f?.020:.037))*.092
  }
  if(y<1.062){
   const {wrist,fore}=arms[x<0?1:0];
   const along=q.clone().sub(wrist).dot(fore);
   const center=wrist.clone().addScaledVector(fore,along);
   const fade=soft((along+.086)/.068);
   q.lerp(center,fade*(f?.18:.21)+.48*soft((along+.001)/.028));
   q.x-=s*(f?.010:.005)*fade;
   q.z-=(f?.001:.003)*fade;
   if(!f){
    const radius=q.distanceTo(center);
    const join=.0225-.009*soft((along-.013)/.031);
    if(radius>.001)q.lerp(center,.91*fade*(1-join/radius))
   }
  }
  if(y<1.074){
   joints.push(elbow,hand,0,0);
   weights.push(1-palm,palm,0,0)
  }else if(amount>.999&&bend>0){
   joints.push(upper,elbow,0,0);weights.push(1-bend,bend,0,0)
  }else{
   joints.push(rib,shoulder,upper,neck);
   weights.push((1-shoulderW)*(1-throat),shoulderW*(1-bicep),shoulderW*bicep,throat*(1-shoulderW))
  }
  pos.push(q.x,q.y,q.z);
  const shade=Math.min(.995,.61+.39*a.uv[2*i]);
  const warmth=bell(y-1.17,.04)*soft((-z+.018)/.05);
  color.push(shade,shade*(1-.09*warmth),shade*(1-.12*warmth));
  return n
 }
 for(let i=0;i<a.idx.length;i+=3){
  const A=a.idx[i],B=a.idx[i+1],C=a.idx[i+2],region=a.area[i/3];
  const y=(a.pos[A*3+1]+a.pos[B*3+1]+a.pos[C*3+1])/3;
  if(crop&&region==='torso'&&y>(separate?.964:.944)&&y<1.228||
     region==='hands'&&y>.930||region==='arms'||region==='upperArm'&&(tank||y<1.309)||
     region==='neck'&&y<(f?1.509:1.596)||tank&&region==='torso'&&y>1.252)idx.push(vertex(A),vertex(B),vertex(C))
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('color',new T.Float32BufferAttribute(color,3));
 g.setAttribute('skinIndex',new T.BufferAttribute(new Uint16Array(joints),4));
 g.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
 g.setIndex(idx);g.computeVertexNormals();
 if(!f){
  const {position,normal}=g.attributes;
  const radial=new T.Vector3(),n=new T.Vector3();
  for(let i=0;i<position.count;i++){
   if(position.getY(i)>1.165)continue;
   const {wrist,fore}=arms[+(position.getX(i)<0)];
   radial.fromBufferAttribute(position,i).sub(wrist);
   const along=radial.dot(fore);
   if(along<-.045||radial.lengthSq()>.012)continue;
   radial.addScaledVector(fore,-along).normalize();
   n.fromBufferAttribute(normal,i).lerp(radial,.96*soft((along+.045)/.035)).normalize();
   normal.setXYZ(i,n.x,n.y,n.z)
  }
 }
 if(far)distant(g,null);
 return g
}
export function bindSkin(T,g,man,female,spec){
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.81,side:T.DoubleSide});
 const mesh=new T.SkinnedMesh(g,mat);
 mesh.bind(man.skeleton,man.bindMatrix);mesh.frustumCulled=false;
 mesh.castShadow=man.castShadow;mesh.receiveShadow=man.receiveShadow;
 mesh.name='SleeveSkin';man.add(mesh);
 function setSkin(s={}){
  mat.color.set(typeof s.skinColor==='string'&&/^#[a-f0-9]{6}$/i.test(s.skinColor)?s.skinColor:female?0xfab794:0xef9d7f)
 }
 setSkin(spec);
 return {mesh,setSkin,dispose(){mesh.removeFromParent();mat.dispose();g.dispose()}}
}
export function farShell(g,short){distant(g,short)}
// Stitch together the two upper jeans panels, including a turned edge
// and two rows of topstitching where the cropped hem uncovers the rise.
export function hipPanel(T,man,female,far,jeans){
 const p=[],c=[],id=[],wt=[],idx=[];
 const hips=man.skeleton.bones.findIndex(b=>b.name==='Hips');
 const cols=far?20:40;
 const rows=female?
 [[8,.795,.695,.625,.41],[7,.826,.801,.733,.90],[6,.853,.788,.733,.91],[5,.876,.779,.754,.91],[4,.893,.764,.765,.89],[3,.897,.758,.760,.65],[3,.899,.774,.770,.96],[2,.915,.777,.772,.92],[1,.926,.788,.792,.94],[0,.929,.813,.812,1],[0,.931,.798,.794,.74],[0,.895,.603,.491,.36]]:
 [[8,.813,.743,.649,.41],[7,.833,.867,.744,.87],[6,.858,.868,.798,.96],[5,.878,.853,.781,.94],[4,.906,.805,.782,.97],[3,.924,.777,.749,.58],[3,.927,.792,.774,.93],[2,.941,.792,.768,.91],[1,.955,.803,.772,.97],[0,.959,.828,.795,1],[0,.96,.813,.76,.59],[0,.926,.62,.516,.38]];
 for(const [r,[k,h,width,depth,shade]] of rows.entries()){
  for(let j=0;j<cols;j++){
   const sign=j*2<cols?1:-1,n=6+Math.min(j,cols-j)*(40/cols);
   const offset=3*(k*32+n);
   const x=-sign*jeans.pos[offset],z=jeans.pos[offset+2];
   const seam=soft((z-.052)/.031)*bell(x-.027,.009);
   const crease=female?.0023*bell(Math.abs(x)-.071,.008):0;
   const fold=bell(h-.857,.043)*(.002*Math.cos(42*x+114*z)+crease);
   const ease=female?1-.078*soft((.857-h)/.048):1;
   p.push(width*ease*x,h-.045*z+.0027*Math.cos(48*x),z*depth*ease+.003*seam+fold-(female?.016:.032));
   const v=shade*(1-.15*seam);
   c.push(v,v,v);id.push(hips,0,0,0);wt.push(1,0,0,0);
   if(r){
    const a=(r-1)*cols+j,b=(r-1)*cols+(j+1)%cols;
    idx.push(a,b,a+cols,a+cols,b,b+cols)
   }
  }
 }
 const g=new T.BufferGeometry();
 for(const [key,data,n] of [['position',p,3],['color',c,3],['skinWeight',wt,4]])g.setAttribute(key,new T.Float32BufferAttribute(data,n));
 g.setAttribute('skinIndex',new T.BufferAttribute(new Uint16Array(id),4));
 g.setIndex(idx);g.computeVertexNormals();
 const mat=new T.MeshStandardMaterial({color:female?0x141f42:0xffffff,vertexColors:true,roughness:.87,side:T.DoubleSide});
 const denim=!female&&man.material.map;
 const projection=denim?'denim':'twill';
 mat.customProgramCacheKey=()=>'cropRise/'+projection;
 mat.onBeforeCompile=shader=>{
  if(denim)shader.uniforms.stockDenim={value:denim};
  shader.vertexShader='varying vec3 rise;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrise=position;');
  shader.fragmentShader='varying vec3 rise;\n'+(denim?'uniform sampler2D stockDenim;\n':'')+shader.fragmentShader.replace('#include <color_fragment>',[
   '#include <color_fragment>',
   'float u=rise.x+.47*rise.z,h=rise.y+.045*rise.z-.0027*cos(48.*rise.x);',
   'float grain=sin(1947.*u+1775.*h)*sin(1520.*h-642.*u);',
   'float maskRise=1.-smoothstep(.0005,.0026,fwidth(h));',
   denim?'vec2 tileRise=1.-abs(2.*fract(vec2(u,h)*vec2(7.,5.))-1.);':'',
   denim?'vec2 centerRise=textureSize(stockDenim,0).x<1000?vec2(.39233,.80609):vec2(.10854,.65456);':'',
   denim?'diffuseColor.rgb*=textureLod(stockDenim,centerRise+.022*(tileRise-.5),.4).rgb*1.09;':'',
   'float highRise='+(female?'.93':'.96')+'-h;',
   'float thread=1.-smoothstep(.0007,.0017,min(abs(highRise-.004),abs(highRise-.027)));',
   'float stitch=thread*(.60+.40*sin(u*1160.));',
   'float fly=(1.-smoothstep(.0007,.0028,abs(rise.x-.026)))*smoothstep(.014,.04,rise.z);',
   'diffuseColor.rgb*=1.-.26*thread-.41*fly+maskRise*(.12*grain+.54*stitch);'
  ].join('\n'))
 };
 const mesh=new T.SkinnedMesh(g,mat);
 mesh.bind(man.skeleton,man.bindMatrix);mesh.frustumCulled=false;
 mesh.name='Trouser rise';man.add(mesh);
 return {mesh,dispose(){mesh.removeFromParent();g.dispose();mat.dispose()}}
}
// Keep the armcaps, collar and cuffs. Regrade only panel rows below
// the chest and move their weight into the corresponding spine joints.
export function cropPattern(tee,female){
 const pos=tee.pos.slice(),jidx=tee.jidx.slice(),wts=tee.wts.slice();
 for(let i=0;i<35*48;i++){
  const y=pos[3*i+1],b=Math.min(1,(1.248-y)/.261);
  if(y>=1.248)continue;
  const h=y+b*(female?.182:.151);
  pos[3*i]*=1-b*(female?.131:.146);
  pos[3*i+1]=h;
  pos[3*i+2]*=1-b*(female?.188:.174);
  const k=h<1.087?0:h<1.210?1:2;
  const w=soft((h-[1,1.087,1.210][k])/[.088,.123,.135][k]);
  jidx.set([k,k+1,0,0],4*i);wts.set([1-w,w,0,0],4*i)
 }
 return {...tee,pos,jidx,wts}
}
export function dress(T,g,short,female,mat,far){
 const p=g.attributes.position,cut=g.attributes.cutYard,shade=g.attributes.shade706;
 const seam=new Float32Array(p.count);
 for(let i=0;i<p.count;i++){
  const y=cut.getY(i),x=p.getX(i),z=p.getZ(i),a=Math.abs(x);
  const band=soft((1.14-y)/.143);
  const cuff=soft((y-1.33)/.135);
  const back=soft((-z-.02)/.054);
  p.setX(i,x*(1+(female?.023:.038)*band));p.setZ(i,z+.065*band*(z+(female?.011:.039)));
  const needle=i<1872?Math.floor(i/48):-1;
  shade.setX(i,.987-.11*bell(y-.999,.005)-.12*bell(y-1.317,.066)*bell(a-(female?.122:.159),.042));
  if(needle>=0&&needle<4)seam[i]=[.97,.8,.33,0][needle];
  if(needle>=35)seam[i]=1;
  if(needle>=29&&needle<33)seam[i]=.25;
  if(needle<0){
   if(short==='tank')seam[i]=1;
   else if(i<2960&&Math.floor((i-1872)%544/32)>9)seam[i]=.69
  }
  if(i<1872){
   const center=1-soft((a-.052)/.065);
   const turn=soft((y-1.370)/.102)*center;
   if(!female){
    p.setY(i,p.getY(i)-.036*turn*back);
    p.setZ(i,p.getZ(i)+turn*(.039*back+.026*(1-back)))
   }
   if(short==='tank'){
    const angle=soft((a-.037)/.050);
    const shape=angle*cuff;
    const socket=bell(y-1.363,.073)*soft((a-.046)/.047);
    p.setX(i,p.getX(i)*(1+(female?.290:.220)*shape)+(x<0?-1:1)*socket*(female?.010:.008));
    p.setY(i,p.getY(i)+(female?.022:-.003)*shape-.002*cuff);
    p.setZ(i,p.getZ(i)+shape*(back?-.005:.009))
   }
  }
 }
 if(short==='tank'){
  for(let i=1872;i<p.count;i++){
   const side=p.getX(i)<0?-1:1,k=(i-1872)%266,row=Math.floor(k/38);
   const j=k%38;
   const layer=j<10?4:j<19?j-6:j<29?13:42-j;
   const col=j<10?7+j:j<19?17:j<29?36-j:7;
   const start=layer*48+(48+side*col)%48;
   const w=g.attributes.skinWeight,I=g.attributes.skinIndex;
   const x=p.getX(start),y=p.getY(start),z=p.getZ(start);
   const floor=soft((j-11)/5)*soft((36-j)/6);
   const t=[.005,.043,.083,.095,.112,.64,1][row];
   const turn=[.0006,.0021,.0011,-.0004,-.003,-.013,-.022][row];
   const pull=Math.PI/4+2*Math.PI*j/38;
   const ax=side*((female?.136:.182)-.013*floor);
   const ay=(female?1.312:1.383)+Math.sin(pull)*(female?.037:.046);
   const az=(female?-.021:-.028)+Math.cos(pull)*(female?.025:.029);
   p.setX(i,x+(ax-x)*t+side*turn);
   p.setY(i,y+(ay-y)*t+turn*Math.sin(pull));
   p.setZ(i,z+(az-z)*t+turn*Math.cos(pull));
   I.setXYZW(i,I.getX(start),I.getY(start),I.getZ(start),I.getW(start));
   w.setXYZW(i,w.getX(start),w.getY(start),w.getZ(start),w.getW(start));
   shade.setX(i,[.76,.96,.92,.76,.95,.68,.53][row])
  }
 }
 g.computeVertexNormals();
 if(far)return;
 g.setAttribute('binding',new T.BufferAttribute(seam,1));
 const setup=mat.onBeforeCompile,key=mat.customProgramCacheKey();
 mat.customProgramCacheKey=()=>key+'/cotton/'+short;
 mat.onBeforeCompile=function(shader,r){
  setup.call(this,shader,r);
  shader.vertexShader='attribute float binding;varying float borderKnit;\n'+shader.vertexShader.replace('cloth706=shade706;','cloth706=shade706;borderKnit=binding;');
  shader.fragmentShader='varying float borderKnit;\n'+shader.fragmentShader.replace('#include <normal_fragment_maps>',`
   {
    vec3 mm=tailorRest*1000.;
    float k=mm.x+.49*mm.z;
    float detail=1.-smoothstep(.75,2.6,fwidth(k));
    float cuff=clamp(borderKnit,0.,1.);
    float rib=sin(2.56*k+.11*mm.y);
    float weave=sin(2.86*k+.92*abs(sin(2.5*mm.y)));
    float tack=1.-smoothstep(.09,.32,abs(cuff-.47));
    diffuseColor.rgb*=1.-.13*cuff-.16*tack+detail*(.12*mix(.36*weave,rib,cuff)+tack*(.08+.09*sin(1.77*k)));
    roughnessFactor=mix(roughnessFactor,.88+.025*cuff,.7);
   }
   #include <normal_fragment_maps>
  `)
 }
}
