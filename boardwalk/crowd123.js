import * as T from './three.js?v=18a1fb25';
import {MeshStandardMaterial} from './coast-pbr.js';
import {InstancedBufferAttribute} from './coast-instances.js';
import {wardrobe123,incoming123} from './visitor-closet24.js';
import {fit123,turn124} from './visitor-model123.js';
import {mobile} from './coast-performance.js';

// Each wardrobe contributes one instanced draw per occupied distance band.
// Joint rows are shared by seats in the same reaction phase. Dyes are per
// person (never per pose), so two people reacting together retain their looks.
const M=()=>new T.Matrix4(),V=()=>new T.Vector3();
const row=240;

function collect(a,look){
 const {man,group}=a,parts=[],joints=man.skeleton.bones,rigid=[];
 
 let shoe,mapHair;
 group.traverseVisible(mesh=>{
  if(!mesh.isMesh||mesh.isPoints||mesh.material.transparent&&mesh.material.opacity<.4)return;
  const g=mesh.geometry,attr=g.attributes,skinned=mesh.isSkinnedMesh&&attr.skinWeight;
  if(!g.index||!attr.normal)return;
  const foot=!!(attr.zone115&&attr.ids),key=mesh.name;
  let kind=mesh===man||key==='Repaired portrait'?1:key==='Occipital'?7:key==='SleeveSkin'?6:foot?5:key===look.city17[0].sku?3:key===look.city17[1].sku?4:key==='Calves703'?6:0;
  let joint,bind;
  if(foot){shoe=mesh.material.uniforms;bind=M()}
  else if(skinned)bind=mesh.bindMatrix;
  else{
   // Preserve the actual fitted attachment frame, including hair and eyewear.
   bind=M();joint=joints.length+4+rigid.length;rigid.push(mesh);
   if(mesh.material.map&&!mapHair){mapHair=mesh.material.map;kind=2}
   else if(!attr.color&&mesh.material.color?.getHex()===0xffffff)kind=2
  }
  parts.push({mesh,g,attr,kind,skinned,joint,foot,bind})
 });
 if((joints.length+4+rigid.length)*3>row)throw Error('Unexpected crowd rig');
 return {parts,rigid,shoe,mapHair}
}
// The combined crowd material bypasses the wearer's comb70 shader. Bake
// the cap tuck into each reduced bind mesh once instead of animating the
// full hair shader for every passer-by. Keep the donor geometry intact.
function capTuck(parts,female){
 const rim=parts.find(o=>o.mesh.userData.crown108)?.mesh.userData.crown108;
 if(!rim)return;
 const w=rim.x*.001,d=rim.z*.001,z=rim.cz*.001,y=rim.cy*.001;
 const lift=rim.lift*.001,top=rim.top*.001;
 const ease=(x,a,b)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
 return p=>{
  if(p.y<y-.066)return;
  const side=p.x/w,depth=(p.z-z)/d;
  let radius=Math.max(.0001,Math.sqrt(side*side+depth*depth));
  const front=depth/radius;
  let h=p.y-y-lift*front+.0033*(1-front*front);
  if(!female){
   const outer=Math.hypot(p.x/.086,(p.z+.016)/.105);
   const lock=ease(outer,.878,1.037)*ease(h,-.046,-.004)*(1-ease(h,.032,.081))*ease(front,-.48,.44);
   let fall=Math.min(Math.max(0,p.y-1.688),lock*(.029+.004*Math.cos(74*p.x-6*front)));
   if(rim.bill&&front>.40){
    const under=ease(outer,.858,1.01)*ease(front,.4,.78)*(1-ease(h-fall,.001,.042));
    const lip=y+lift-.010-.018*Math.min(1,Math.abs(p.x)/.070)**2;
    fall+=Math.max(0,p.y-fall-lip)*under
   }
   p.y-=fall;h-=fall;
   p.z-=.016*lock*ease(front,.36,.85);
   radius=Math.max(.0001,Math.hypot(side,(p.z-z)/d))
  }
  const loose=ease(radius,.985,1.20)*(1-ease(front,.15,.8));
  const visor=rim.bill?ease(front,.18,.51)*ease(radius,.98,1.05)*ease(h,-.049,-.019):0;
  const tuck=Math.max(visor,ease(h,-.018-.027*loose,.001));
  if(!tuck)return;
  const limit=Math.max(.14,.94-.62*Math.pow(Math.min(1,Math.max(0,(h+.006)/top)),2.1));
  const amount=tuck*Math.max(0,1-limit/radius);
  p.x-=p.x*amount;p.z-=(p.z-z)*amount;
  p.y-=.66*Math.max(0,h-top*.54)
 }
}
async function geometry(a,sources,cell,capacity,signal){
 let deadline=performance.now()+3;
 const xyz=[],norm=[],uv=[],ids=[],weights=[],kind=[],color=[],indices=[];
 const p=V(),n=V(),rgb=new T.Color();
 const sleeveless=sources.parts.some(p=>p.mesh.userData.open129),chest=a.man.name==='BoardwalkFemale'?1.312:1.389;
 const tuck=capTuck(sources.parts,a.man.name==='BoardwalkFemale');
 for(const part of sources.parts){
  const {mesh,g,attr,skinned,foot,bind,joint}=part,k=part.kind,mat=mesh.material;
  const triangles=new Set(),cut=g.userData.portrait128,glasses=!skinned&&!foot&&k===0&&
   (mesh.userData.item34?.slot==='glasses'||mesh.parent?.name==='Head mounts'||mesh.parent?.parent?.name==='Head mounts');
  const source=g.index.array,remap=new Int32Array(attr.position.count).fill(-1),cells=new Map();
  const seams=k===1?new Map():null;
  const leg=k===4&&!/skirt|dress/.test(mesh.name);
  // Stored along with the baked buffers only while reducing clothing.
  const refine=cell>.015&&(k===1||k===3||k===4||k===6);
  const samples=refine?new Map():null;
  // Use this garment's actual bind-space height. A cropped shirt, an
  // ankle cuff, shorts and a skirt have different lower boundaries.
  let hem=Infinity,waist=-Infinity;
  if(refine&&(k===3||k===4)){
   for(let i=0;i<source.length;i+=9){
    p.fromBufferAttribute(attr.position,source[i]).applyMatrix4(bind);
    if(p.y<hem)hem=p.y;
    if(p.y>waist)waist=p.y
   }
  }
  const fn=(v)=>{
   if(remap[v]!==-1)return remap[v];
   p.fromBufferAttribute(attr.position,v).applyMatrix4(bind);
   // Preserve the same stitched boundary on both sides of the portrait.
   // Quantizing the two meshes separately opens holes around the temples.
   const join=attr.joinAlpha?.getX(v)||0;
   const stitched=join===1||cut&&v>=cut.first&&v<cut.end;
   const head=k===1&&p.y>1.405||k===2||k===7||glasses;
   // Use a finer grid over the face than on clothing. The middle LOD
   // used to collapse opposing surfaces around the nose onto each other.
   const far=cell>.05;
   const portrait=k===1&&p.y>1.385&&p.z>.029&&Math.abs(p.x)<.084;
   // Only refine the front of the face at the most distant level.
   // Frames still need enough samples to keep the lens outline intact.
   const spacing=glasses?(far?.161:.20):portrait?(far?.149:.205):foot?(far?.59:.47):head?.38:k===6?.81:1;
   // The broad distant grid can collapse both edges of a 4 cm strap
   // and merge the armpit with a moving arm. Preserve those silhouettes
   // locally without raising the resolution of the whole figure.
   const yoke=cell>.015&&sleeveless&&(k===6||k===3)&&p.y>chest-(k===3?.066:0)&&Math.abs(p.x)<.170;
   // Never quantize a shaped rise and a moving leg as one plane.
   // Keep closer spacing only on the rear panel and the chest.
   // Preserve the arc on both cuts and their moving upper thigh. A
   // material without the optional cut mask still has a rear panel.
   const rise=samples&&leg&&p.y>.674&&p.y<.935&&p.z<-.042;
   const front=samples&&k===3&&p.y>chest-.195&&p.y<chest+.055&&p.z>.012&&Math.abs(p.x)<.172;
   // The far grid is wider than a wrist. Collapsing the two sides of
   // the arm onto the same line leaves slivers of disconnected skin.
   // Keep small local cells on moving extremities and hems in every LOD.
   const side=Math.abs(p.x);
   const hand=refine&&k===1&&side>.29&&p.y>.61&&p.y<1.08;
   const limb=refine&&((k===6||k===1)&&((side>.18&&p.y<1.3)||p.y<.24)||k===3&&side>.165&&p.y<1.32);
   const edge=refine&&((k===3||k===4)&&p.y<hem+.086||k===4&&p.y>waist-.065||k===6&&p.y>.89&&p.y<1.04&&side<.18);
   const collar=refine&&k===3&&p.y>chest+.02&&side<.16;
   const local=hand ? (far ? .012 : .009)
    : limb ? (far ? (k===6 ? .029 : .026) : .021)
    : edge||collar ? (far ? .032 : .023) : 0;
   const space=local|| (rise?(far?.041:.023):front&&!yoke?Math.min(cell,.057):yoke?Math.min(k===3?.026:.042,cell*spacing):stitched||cell<.015&&(k===1||head&&!glasses)?0:cell*spacing);
   let original=v;
   if(space){
    const x=Math.round(p.x/space),y=Math.round(p.y/space),z=Math.round(p.z/space);
    let key=(x*4096+y)*4096+z+(cut&&v>=cut.end?2e11:head?1e11:0);
    // The underside and top of the bill are only 1.65 mm apart.
    // Welding opposite faces leaves dark streaks in distant caps.
    if(attr.thread108&&attr.normal.getY(v)<-.5)key+=8e11;
    if(local)key+=hand?5e11:limb?6e11:collar?8e11:7e11;
    else if(yoke)key+=3e11;
    else if(rise||front)key+=4e11;
    // Share one position and skin weights across a reduced cell, even
    // when separate UV islands need different vertices for their dyes.
    // Otherwise those UV borders pull apart into holes as the head turns.
    if(seams&&head){
     const first=seams.get(key);
     if(first===undefined)seams.set(key,v);
     else{
      original=first;
      p.fromBufferAttribute(attr.position,first).applyMatrix4(bind)
     }
    }
    // Retain the portrait's UV islands and finger joints across cuts.
    if(k===1&&attr.uv&&(cell<.05||p.y>1.26))key=key*64+Math.floor(attr.uv.getX(v)*7)*8+Math.floor(attr.uv.getY(v)*7);
    const other=cells.get(key);
    if(other!=null){
     // Average the patch, independent of triangle order. Retain the
     // binding on the first layer across turnbacks and pocket seams.
     if(samples&&(rise||front||local)){
      const j=3*other;
      n.fromBufferAttribute(attr.normal,v).transformDirection(bind);
      if(n.x*norm[j]+n.y*norm[j+1]+n.z*norm[j+2]>.35){
       const count=(samples.get(other)||1)+1;
       samples.set(other,count);
       xyz[j]+=(p.x-xyz[j])/count;xyz[j+1]+=(p.y-xyz[j+1])/count;xyz[j+2]+=(p.z-xyz[j+2])/count;
       norm[j]+=(n.x-norm[j])/count;norm[j+1]+=(n.y-norm[j+1])/count;norm[j+2]+=(n.z-norm[j+2])/count
      }
     }
     return remap[v]=other
    }
    cells.set(key,kind.length)
   }
   const index=kind.length;
   if(tuck&&(k===1||k===2||k===7))tuck(p);
   n.fromBufferAttribute(attr.normal,v).transformDirection(bind);
   xyz.push(p.x,p.y,p.z);norm.push(n.x,n.y,n.z);
   uv.push(attr.uv?.getX(v)||0,attr.uv?.getY(v)||0);
   if(skinned||foot){
    const bone=foot?attr.ids:attr.skinIndex,wt=foot?attr.weights:attr.skinWeight,offset=foot?a.man.skeleton.bones.length:0;
    const start=weights.length;
    let total=0;
    for(let i=0;i<4;i++){
     const w=wt.getComponent(original,i);
     // Keep the full skin up close. In the distant pass only, a
     // sub-pixel influence can skip three joint texture fetches.
     const keep=cell>.05&&w<.028?0:w;
     ids.push(bone.array[original*4+i]+offset);weights.push(keep);total+=keep
    }
    if(total>0&&total!==1)for(let i=start;i<start+4;i++)weights[i]/=total
   }else{ids.push(joint,0,0,0);weights.push(1,0,0,0)}
   // Occipital is skin, including the ears, temples, jaw and neck.
   // Only the last (sweater) material group belongs to the top.
   const layer=cut&&v>=cut.end?3:k;
   kind.push(layer);
   if(foot){
    const ch=Math.round(attr.zone115.getX(v)),u=mat.uniforms;
    rgb.copy((ch===0?u.upper115:ch===2?u.sole115:u.edge115).value);
    if(ch===3||ch===4)rgb.set('#e6e3db')
   }else if(k===1)rgb.setRGB(join||(p.y>1.15&&Math.abs(p.x)<.245&&attr.cuffPigment?-attr.cuffPigment.getX(v):0),0,0); // reuse the portrait's unused dye channel
   else if(layer===3&&k===7)rgb.setRGB(1,1,1);
   else if((k===0||k===7||k===6&&mesh.userData.open129)&&attr.color)rgb.fromBufferAttribute(attr.color,v);
   else if(k===0&&mat.color)rgb.copy(mat.color);
   else if(k===3||k===4){
    const f=attr.shade706?.getX(v);
    const val=Number.isFinite(f)&&f>.32&&f<1.2?(yoke?Math.max(.89,f):f):1;
    rgb.setRGB(val,val,val)
   }else rgb.setRGB(1,1,1);
   color.push(rgb.r,rgb.g,rgb.b);
   return remap[v]=index
  };
  for(let j=0;j<source.length;j+=3){
   if((j&511)===0&&performance.now()>=deadline){
    await turn124();signal.throwIfAborted();deadline=performance.now()+3
   }
   const u=fn(source[j]),v=fn(source[j+1]),w=fn(source[j+2]);
   if(u===v||v===w||w===u)continue;
   if(cell>.015){
    const first=Math.min(u,v,w),last=Math.max(u,v,w);
    const key=(first*65536+(u+v+w-first-last))*65536+last;
    if(triangles.has(key))continue;
    triangles.add(key)
   }
   indices.push(u,v,w)
  }
  if(samples)for(const id of samples.keys())n.fromArray(norm,3*id).normalize().toArray(norm,3*id)
 }
 const g=new T.BufferGeometry();
 for(const [name,arr,size] of [['position',xyz,3],['normal',norm,3],['uv',uv,2],['joint123',ids,4],['weight123',weights,4],['layer123',kind,1],['tint123',color,3]])
  g.setAttribute(name,new T.BufferAttribute(new Float32Array(arr),size));
 g.setIndex(indices);
 for(const [name,size] of [['guestIndex',1],['top123',3],['bottom123',3],['skin123',3],['hair123',3]])
  g.setAttribute(name,new InstancedBufferAttribute(new Float32Array(capacity*size),size));
 return g
}
// The instanced material bypasses a wearer's pigment shader. In the
// stock atlas the beard itself is painted into the skin. Restore the
// underlying cheek and chin for clean-shaven male rigs, including every
// boy, using the same portrait landmarks and skin reference as colors.js.
const clean139=`
 uniform bool clean139;
 float band139(float v,float a,float b,float c,float d){
  return smoothstep(a,b,v)*(1.-smoothstep(c,d,v));
 }
 vec3 bare139(vec3 cloth){
  vec3 p=root123*1000.;
  float x=abs(p.x),y=p.y,z=p.z;
  if(x>74.||y<1523.||y>1646.||z< -25.)return cloth;
  float root=smoothstep(-21.,-10.,z)*(1.-smoothstep(1610.,1619.,y)*smoothstep(52.,63.,x)*(1.-smoothstep(9.,15.,z)));
  root*=smoothstep(1528.,1537.,y);
  float cheek=smoothstep(14.,27.,x)*(1.-smoothstep(1606.+.82*(x-37.),1627.+.63*(x-37.),y));
  float under=(1.-smoothstep(1583.,1593.,y))*smoothstep(2.,24.,z);
  float upper=band139(y+max(0.,x-12.)*.15,1598.,1601.,1612.,1619.)*(1.-smoothstep(35.,45.,x))*smoothstep(40.,56.,z);
  upper*=1.-smoothstep(1610.,1616.,y)*(1.-smoothstep(12.,19.,x));
  float region=max(min(root,cheek),max(under,upper));
  float beside=smoothstep(18.,33.,x)*band139(y,1582.,1591.,1608.,1624.)*(1.-smoothstep(45.,53.,x));
  float cover=max(region,beside)*band139(y,1523.,1541.,1634.,1646.);
  cover*=1.-smoothstep(62.,71.,x)*(1.-smoothstep(-7.,2.,z));
  cover*=1.-smoothstep(71.,74.,x);
  float lip=1.-smoothstep(.84,1.19,length(vec2(x/34.,(y-1594.5)/7.55)));
  cover*=1.-lip*(1.-smoothstep(20.,33.,x)*smoothstep(1593.,1598.,y));
  float jaw=smoothstep(1529.,1566.,y);
  float shade=1.-.10*(1.-smoothstep(14.,48.,z))-.12*(1.-smoothstep(1540.,1556.,y));
  shade-=.15*band139(x,29.,33.,35.,43.)*band139(y,1583.,1597.,1599.,1610.);
  shade-=.24*band139(y,1573.,1582.,1585.,1589.)*(1.-smoothstep(0.,19.,x));
  shade-=.14*band139(y,1599.,1604.,1615.,1619.)*(1.-smoothstep(3.,17.,x));
  vec3 bare=mix(vec3(.795,.353,.215),vec3(.884,.423,.275),jaw)*shade;
  vec3 tone=mix(vec3(dot(bare,vec3(.30,.60,.10))/.515),bare/vec3(.866,.384,.249),.56);
  return mix(cloth,min(vec3(1.),tone123*tone),cover);
 }
`;
function summer(a,parts,texture,look){
 const female=a.man.name==='BoardwalkFemale';
 const mat=new MeshStandardMaterial({map:a.man.material.map,side:T.DoubleSide,roughness:.91,metalness:0});
 // Four printed shirt numbers share a single atlas on the two athletic
 // silhouettes only. The stride uses entire texture rows, leaving the
 // fractional part of the row index free for a team number.
 const sport=look.visitor123?.role==='walk'&&[2,6].includes(look.visitor123.id);
 let numbers;
 if(sport){
  const page=document.createElement('canvas');page.width=512;page.height=128;
  const c=page.getContext('2d');c.textAlign='center';c.textBaseline='middle';
  c.font='900 114px sans-serif';c.lineWidth=7;c.strokeStyle='#0a2540';c.fillStyle='#fffbea';
  for(let i=0;i<4;i++){c.strokeText(i+1,64+i*128,69);c.fillText(i+1,64+i*128,69)}
  numbers=new T.CanvasTexture(page);
  mat.addEventListener('dispose',()=>numbers.dispose())
 }
 mat.name='Boardwalk • crowd';mat.customProgramCacheKey=()=> 'crowd-140'+female+sport;
 mat.onBeforeCompile=program=>{
  Object.assign(program.uniforms,{clean139:{value:look.island70?.facial==='none'},pose123:{value:texture},face123:{value:a.mask123||mat.map},strand123:{value:parts.mapHair||mat.map}});
  if(sport)program.uniforms.numerals140={value:numbers};
  const vars='varying vec3 tone123,root123,hairTint123; varying float piece123,rim128;\n'+
   (sport?'varying float number140;\n':'');
  program.vertexShader=vars+`
   uniform highp sampler2D pose123;
   attribute vec4 joint123,weight123;
   attribute vec3 top123,bottom123,skin123,hair123,tint123;
   attribute float guestIndex,layer123;
   mat4 at123(float index){
    ivec2 pos=ivec2(3*int(index),int(guestIndex));
    return transpose(mat4(texelFetch(pose123,pos,0),texelFetch(pose123,pos+ivec2(1,0),0),
     texelFetch(pose123,pos+ivec2(2,0),0),vec4(0.,0.,0.,1.)));
   }
  `+program.vertexShader;
  program.vertexShader=program.vertexShader.replace('#include <beginnormal_vertex>',`
    mat4 m123=at123(joint123.x)*weight123.x;
    if(weight123.y>0.)m123+=at123(joint123.y)*weight123.y;
    if(weight123.z>0.)m123+=at123(joint123.z)*weight123.z;
    if(weight123.w>0.)m123+=at123(joint123.w)*weight123.w;
    vec3 objectNormal=mat3(m123)*normal;
    ${sport?'number140=fract(guestIndex)*8.;':''}
    piece123=layer123;hairTint123=hair123;root123=position;
    rim128=layer123==1.?tint123.r:0.;
    tone123=layer123==1.?skin123:tint123*(layer123==6.||layer123==7.?skin123:layer123==3.?top123:layer123==4.?bottom123:vec3(1.));
   `).replace('#include <begin_vertex>','vec3 transformed=(m123*vec4(position,1.)).xyz;');
  program.fragmentShader=vars+(sport?'uniform sampler2D numerals140;\n':'')+(female?'':clean139)+'uniform sampler2D face123,strand123;\n'+program.fragmentShader.replace('#include <map_fragment>',`
    float layer=floor(piece123+.5);vec3 cloth=tone123;
    if(layer==1.){
     vec3 original=texture2D(map,vMapUv).rgb;
     vec3 mask123=texture2D(face123,vMapUv).rgb;
     ${female?'':`// Match the individual ear repair in the reduced crowd atlas.
     if(root123.y>1.601&&root123.y<1.667&&root123.z<-.007&&root123.z>-.046&&abs(root123.x)>.062){
      float rear=1.-smoothstep(-.035,-.026,root123.z);
      float helix=smoothstep(.068-.006*rear,.073-.004*rear,abs(root123.x))*smoothstep(1.601,1.619,root123.y)*(1.-smoothstep(1.658,1.666,root123.y));
      float shade=helix*smoothstep(-.046,-.041,root123.z)*(1.-smoothstep(-.015,-.007,root123.z))*(1.-smoothstep(.33,.79,original.r));
      mask123=mix(mask123,vec3(1.,0.,0.),shade);
      original=mix(original,vec3(.68,.255,.172)*(.87+.38*original.r),shade);
     }`}
     float l=dot(original,vec3(.3,.6,.1));
     vec3 ref=${female?'vec3(.9,.445,.3)':'vec3(.866,.384,.249)'};
     vec3 dyed=mix(vec3(l/dot(ref,vec3(.3,.6,.1))),original/ref,.56)*tone123;
     cloth=mix(original,dyed,mask123.r);
     if(root123.y<1.26)cloth=tone123*clamp(sqrt(l/.48),.76,1.22);
     if(root123.y>1.34)cloth=mix(cloth,min(vec3(1.),hairTint123*clamp(sqrt(l/.062),.16,2.2)),max(mask123.g,mask123.b));
     ${female?'':'if(clean139)cloth=bare139(cloth);'}
     // The body shader tints the old collar pixels in the wearer's skin.
     // Mirror that under the open binding in the shared crowd material.
     if(rim128<0.)cloth=mix(cloth,tone123*vec3(.827,.96,.92)*(.78+.22*smoothstep(${female?'1.255,1.405':'1.385,1.548'},root123.y)),-rim128);
     if(rim128>0.){
      float cheek=smoothstep(.038,.068,abs(root123.x))*(1.-smoothstep(.007,.045,abs(root123.y-1.52)));
      float brow=smoothstep(1.568,1.598,root123.y);
      vec3 rim=vec3(.965)-vec3(0.,.255,.255)*cheek+vec3(.071,.175,.198)*brow;
      cloth=mix(cloth,tone123*rim,rim128);
     }
    }else if(layer==2.){
     float fibre=dot(texture2D(strand123,vMapUv).rgb,vec3(.3,.6,.1));
     cloth=min(vec3(1.),hairTint123*clamp(sqrt(fibre/.105),.5,2.));
    }
    ${sport?`if(number140>.5&&(layer==3.||layer==4.)){
     vec3 p=root123;
     float side=abs(p.x);
     float tape=1.-smoothstep(.003,.009,abs(abs(p.z+.017)-.022));
     float panel=smoothstep(.117,.158,side)*(1.-smoothstep(.8,1.345,p.y)*smoothstep(.174,.215,side));
     cloth=mix(cloth,vec3(.96,.94,.84),tape*panel*.93);
     if(layer==3.){
      vec2 q=vec2(p.x,p.y-${female?'1.201':'1.294'});
      q.x*=p.z>0.?1.:-1.;
      q*=p.z>0.?6.9:4.9;
      q+=.5;
      if(min(q.x,q.y)>0.&&max(q.x,q.y)<1.){
       vec4 dye=texture2D(numerals140,vec2((number140-1.+q.x)*.25,q.y));
       cloth=mix(cloth,dye.rgb,dye.a);
      }
     }
    }`:''}
    diffuseColor.rgb=cloth;
  `)
 };
 return mat
}
function cache(a,src,texture){
 const tmp=M(),sk=a.man.skeleton,arr=texture.image.data;
 const pack=(j,m)=>{
  const e=m.elements;
  for(let r=0;r<3;r++)for(let c=0;c<4;c++)arr[j+r*4+c]=e[4*c+r]
 };
 return slot=>{
  let i=slot*row*4;
  for(let j=0;j<sk.bones.length;j++,i+=12)pack(i,tmp.multiplyMatrices(sk.bones[j].matrixWorld,sk.boneInverses[j]));
  if(src.shoe){
   const m=src.shoe.bones.value;
   for(let j=0;j<48;j+=12){
    tmp.set(...m.subarray(j,j+12),0,0,0,1);pack(i+j,tmp.premultiply(a.group.matrixWorld))
   }
  }
  i+=48;
  for(const o of src.rigid){pack(i,o.matrixWorld);i+=12}
  texture.needsUpdate=true
 }
}
export async function prepare123(avatar,id,capacity,pool,atlas,signal,complete,standPoses=0){
 let look={...avatar.look123},next=0,loading=true,current,pending;
 // Fit the new shift in the idle queue. Retire the outgoing batch only
 // when all its replacements are ready, including every distance band.
 function stage(replacement,source){
  loading=true;
  const life=pending=new AbortController(),meshes=[];
  fitBatch(replacement,id,capacity,(...args)=>{
   const mesh=pool(...args);meshes.push(mesh);return mesh
  },life.signal,result=>{
   current?.life.abort();
   current={life,meshes,result};pending=null;
   look=replacement;loading=false
   if(!installed){
    installed=true;
    complete({rig:result.rig,get height(){return current.result.height},dress(g,t,d,seat=g){
     if(!loading&&performance.now()>=next){
      next=performance.now()+5000+look.visitor123.id*13;
      const arrival=incoming123(look);if(arrival)stage(arrival)
     }
     return current.result.dress(g,t,d,seat)
    }})
   }
  },standPoses,source).catch(e=>{
   life.abort();loading=false;
   if(!signal.aborted)console.warn('Visitor fit deferred',e.message)
  });
  life.signal.addEventListener('abort',()=>{
   for(const m of meshes){m.visible=false;m.removeFromParent();m.geometry.dispose();m.dispose()}
  },{once:true})
 }
 let installed=false;
 if(signal.aborted)return;
 signal.addEventListener('abort',()=>{current?.life.abort();pending?.abort()},{once:true});
 // The nine street leaders have already had every garment fitted by
 // the time they register here. Save the cut surfaces, not their pose.
 // Arena templates and future shifts without a leader still fit in full.
 const source=avatar.fitted124;
 stage(look,source?.group.visible?collect(source,look).parts.map(p=>p.skinned?p:null):null)
}
async function fitBatch(look,id,capacity,pool,signal,complete,standPoses,source){
 let a;
 try{
  for(let retry=0;!a;retry++){
   try{a=await fit123(look,signal,true,false,{sampler:!!source})}
   catch(e){if(signal.aborted||retry>2)throw e;await new Promise(done=>setTimeout(done,700*(retry+1)))}
  }
  if(signal.aborted){a.dispose();return}
  const stands=standPoses>0,phone=mobile(),rows=standPoses||capacity;
  const data=new Float32Array(rows*row*4),tex=new T.DataTexture(data,row,rows,1023,1015);
  const parts=collect(a,look),mat=summer(a,parts,tex,look),write=cache(a,parts,tex),levels=[];
  // Keep the private rigid attachments and shoe transforms. The skinned
  // vertices all refer to the identical bind-space joint indices.
  if(source){
   const attachments=parts.parts.filter(p=>!p.skinned);
   let i=0;
   parts.parts=source.map(p=>p||attachments[i++])
  }
  signal.addEventListener('abort',()=>{a.dispose();tex.dispose();mat.dispose()},{once:true});
  for(const size of [.011,.037,.084]){
   await turn124();if(signal.aborted)return;
   const geo=await geometry(a,parts,size,capacity,signal);
   if(signal.aborted)return;
   const mesh=pool('Day visitors • '+id+' / '+levels.length,geo,mat,capacity);
   mesh.userData.wardrobe17=id;levels.push(mesh)
  }
  // The baked LOD buffers are now independent from the donor's clothes.
  source=null;parts.parts.length=0;
  const rig={scale:1,floorY:0},col=new T.Color();
  function dress(g,t,distance,seat=g){
   const m=g.motion,index=g.slot17;
   const live=g.punchReturn667||g.punchWindup||g.nudge25||g.ball||g.task||m.pull||m.celebrate>=0;
   const step=stands?(phone?4:3):live?1:distance>34?5:distance>13?3:distance>7?2:1;
   const frame=Math.floor((t*60+g.id%step)/step);
   if(frame!==g.frame123||step!==g.rate123||g.shift123!==look.visitor123.shift){
    g.shift123=look.visitor123.shift;
    g.frame123=frame;g.rate123=step;
    a.crowdPose123(g,t);write(index);
    if(g.punchReturn667)a.crown(g.crownLocal671??=new T.Vector3())
   }
   const mesh=levels[distance<(stands?4.5:6)?0:distance<(stands?9:15)?1:2],attrs=mesh.geometry.attributes;
   if(seat.dyeShift123!==look.visitor123.shift){
    seat.dyeShift123=look.visitor123.shift;
    const c=seat.palette123=wardrobe123((stands?1024:2048)+seat.id,look.visitor123.shift);
    if(!stands&&g.route){
     // The same visitor can cross into an indoor scene mid-chase.
     g.appearance671={...look,topColor:c.top,bottomColor:c.bottom,
      visitor123:{...look.visitor123,base:null},
      island70:{...look.island70,skinColor:c.skin,hairColor:c.hair,browColor:c.hair,beardColor:c.hair},
      city17:look.city17.map((item,i)=>i>1?item:{...item,color:i?c.bottom:c.top})}
    }
   }
   const pigment=seat.palette123;
   const at=mesh.count,tag=mesh.userData.slots??=[];
   if(tag[at]!==seat){
    const team=g.ball?(g.team<4?{top:'#085993',bottom:'#0a2c50'}:{top:'#d64531',bottom:'#432438'}):
     g.teamDye==null?null:wardrobe123(3000+g.teamDye,0);
    for(const [name,value] of [['top123',team?.top||pigment.top],['bottom123',team?.bottom||pigment.bottom],['skin123',pigment.skin],['hair123',pigment.hair]]){
     col.set(value).toArray(attrs[name].array,at*3);attrs[name].needsUpdate=true
    }
    attrs.guestIndex.array[at]=index+(g.ball?((g.team%4)+1)*.125:0);attrs.guestIndex.needsUpdate=true;tag[at]=seat
   }
   return mesh
  }
  complete({dress,height:a.height,rig})
 }catch(e){a?.dispose();if(!signal.aborted)throw e}
}
