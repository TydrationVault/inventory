import {textileRelief} from './drape.js';
import {garmentBase,releaseGarment} from './builds.js';
// Tidal Fade. Share the articulated pattern, dye palette, textile and
// finish with City N Surf. Both island bodies have trousers fused into
// the base mesh. Put the original legs back when this layer comes off.
import * as T from '../three.js?v=18a1fb25';
import {catalogCut35} from '../shared-tailor35.js';
import {plan17,fit17} from '../city-gear17.js';
import {entry} from '../store-layout6817.js';
import {coastOutfit} from '../coast-avatars.js';
import {finish34} from '../pbr34.js';
import {fs} from './footwear-shaders.js';
const V=(...v)=>new T.Vector3(...v),smooth=T.MathUtils.smoothstep,cache=new WeakMap();
let legs;
function anatomy(){
 // Lower limbs extracted from shore-human5167.bin and re-bound to these
 // skeletons. See human5167.txt for the original MakeHuman hm08 credits.
 if(!legs)legs=loadAnatomy().catch(error=>{legs=null;throw error});
 return legs
}
async function loadAnatomy(){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),11000);
 try{
  const r=await fetch(new URL('./legs703.bin',import.meta.url),{signal:controller.signal});
  if(!r.ok)throw Error('Leg mesh '+r.status);
  const data=await r.arrayBuffer();
  if(data.byteLength!==82268||new DataView(data).getUint32(0)!==0x4c454733)throw Error('Leg mesh incomplete');
  let offset=4;
  function read(type,n){
   const view=new type(data,offset,n);
   offset+=view.byteLength;return view
  }
  function part(){
   const [count,n]=read(Uint16Array,2);
   return {count,xyz:read(Int16Array,3*count),skin:read(Uint8Array,2*count),index:read(Uint16Array,n)}
  }
  const pair=[part(),part()];
  if(offset!==data.byteLength)throw Error('Leg mesh layout');
  return pair
 }finally{clearTimeout(timer)}
}
function anchor(man,s){
 const sk=man.skeleton,idx=k=>sk.bones.findIndex(b=>b.name===s+k);
 const foot=idx('Foot'),leg=idx('Leg'),up=idx('UpLeg');
 const bind=i=>V().setFromMatrixPosition(sk.boneInverses[i].clone().invert());
 const ankle=bind(foot),toe=bind(idx('ToeBase')),forward=toe.sub(ankle).setY(0).normalize();
 return {leg,up,foot,ankle,forward}
}
// Match the two surfaces where the high waist meets the fitted front.
function waistNormals(g){
 const {position:p,normal:n}=g.attributes,v=V(),a=V();
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  if(y<.785||y>.935||z<.011||Math.abs(x)>.137)continue;
  const u=smooth(z,.011,.042)*(1-smooth(Math.abs(x),.092,.135))*smooth(y,.79,.838)*(1-smooth(y,.86,.916));
  const dir=a.set(2*x,.02,1).normalize();
  v.fromBufferAttribute(n,i).lerp(dir,u*.94).normalize();n.setXYZ(i,v.x,v.y,v.z)
 }
}
function bodyCut(base,feet,female,shod){
 // Preserve vertex IDs for accessories, other layers and animated contact.
 const attrs=['position'];if(female)attrs.push('normal');if(!shod)attrs.push('skinIndex','skinWeight');
 const mask=garmentBase(base,attrs),a=mask.attributes.position,faces=base.index.array,keep=[];
 const top=female?.832:.855;
 for(let k=0;k<faces.length;k+=3){
  const i=faces[k],j=faces[k+1],l=faces[k+2];
  const y=a.getY(i),u=a.getY(j),v=a.getY(l);
  if(Math.abs(a.getX(i))>.284||Math.max(y,u,v)>top||(!shod&&Math.min(y,u,v)<(female?.145:.136)))keep.push(i,j,l)
 }
 mask.setIndex(keep);
 for(let i=0;i<a.count;i++){
  const x=a.getX(i),y=a.getY(i),z=a.getZ(i);
  if(Math.abs(x)>.268)continue;
  if(y>.62&&y<top+.059){
   const c=female?-.016:-.032,shrink=1-(female?.225:.21)*(1-smooth(y,top-.020,top+(female?.034:.055)));
   a.setXYZ(i,x*shrink,y,c+(z-c)*shrink)
  }else if(!shod&&y<.2){
   const f=feet[+(x<0)],dx=x-f.ankle.x,dz=z-f.ankle.z;
   const dist=dx*f.forward.x+dz*f.forward.z;
   // Roll the original ankle edge inward below the new leg. The upper
   // boundary converges to a single foot-weighted point within the shoe,
   // including when the foot pitches over the forefoot in a long stride.
   const front=smooth(dist,.022,.06);
   const k=smooth(y,(female?.081:.083)+front*.028,female?.133:.136);
   if(k>0){
    const role=mask.attributes.skinIndex,w=mask.attributes.skinWeight;
    const heel=female?.009:-.002,eye=female?.076:.08;
    a.setXYZ(i,x+(f.ankle.x+f.forward.x*heel-x)*k,y+(eye-y)*k,z+(f.ankle.z+f.forward.z*heel-z)*k);
    if(k>.32){role.setXYZW(i,f.foot,0,0,0);w.setXYZW(i,1,0,0,0)}
   }
  }
 }
 if(female)waistNormals(mask);
 return mask
}
function lower(data,feet,female,shod){
 const {count,xyz,skin,index}=data,g=new T.BufferGeometry();
 const p=new Float32Array(count*3),c=new Float32Array(count*3),ids=new Uint16Array(count*4),w=new Float32Array(count*4);
 const tint=new T.Color(female?0xf4a483:0xef9d7f);
 for(let i=0;i<count;i++){
  const x=xyz[3*i]/20000,y=xyz[3*i+1]/20000,z=xyz[3*i+2]/20000;
  const f=feet[+(x<0)],t=1-smooth(y,.084,.195);
  const shift=shod?(female?.024:.005):female?.007:-.005;
  p[3*i]=x+t*(f.forward.x*shift+(x>0?1:-1)*(shod?.004:0));
  // Carry the free ankle edge inside the shoe all the way past the
  // heel pitch, including the vertices cut highest on the Achilles.
  p[3*i+1]=y-.038*(1-smooth(y,.096,.137));p[3*i+2]=z+t*f.forward.z*shift;
  const v=skin[2*i+1]/255,knee=Math.exp(-(((y-(female?.54:.51))/.055)**2));
  c[3*i]=tint.r*v;c[3*i+1]=tint.g*v*(1-.077*knee);c[3*i+2]=tint.b*v*(1-.084*knee);
  const thigh=skin[i*2]/255,foot=1-smooth(y,.108,.173);
  ids[4*i]=f.up;ids[4*i+1]=f.leg;ids[4*i+2]=f.foot;
  w[4*i]=thigh;w[4*i+1]=1-thigh-foot;w[4*i+2]=foot
 }
 for(const [name,v,n] of [['position',p,3],['color',c,3],['skinIndex',ids,4],['skinWeight',w,4]])g.setAttribute(name,new T.BufferAttribute(v,n));
 g.setIndex(new T.BufferAttribute(index,1));g.computeVertexNormals();
 // Redistribute the vertex normals by their local angular neighbourhood.
 // The kneecap and the tapered skin at the heel retain their actual profile.
 const normals=g.attributes.normal.array;
 for(let pass=0;pass<2;pass++){
  const step=new Float32Array(normals.length),sizes=new Uint16Array(count);
  for(let j=0;j<index.length;j+=3)for(let v=0;v<3;v++){
   const a=index[j+v],b=index[j+(v+1)%3];
   for(let k=0;k<3;k++){
    step[a*3+k]+=normals[b*3+k];step[b*3+k]+=normals[a*3+k]
   }
   sizes[a]++;sizes[b]++
  }
  const n=V();
  for(let i=0;i<count;i++)if(sizes[i]){
   n.fromArray(normals,i*3);
   for(let k=0;k<3;k++)n.setComponent(k,n.getComponent(k)*.45+.55*step[3*i+k]/sizes[i]);
   n.normalize().toArray(normals,i*3)
  }
 }

 return g
}
// Material displacement follows the tension between waist, crotch,
// pocket and bound hem. Keep the artwork in its original UV frame.
function crease703(x,y,z){
 const a=Math.abs(x)*1000,b=y*1000,f=z*1000,s=Math.sign(x);
 const bell=(d,w)=>Math.exp(-d*d/(w*w));
 const roll=(d,w)=>.69*bell(d-.89*w,w)-bell(d,.59*w)+.26*bell(d+w,w);
 const c=(b-782)+.36*a;
 const side=smooth(a,0,57)*smooth(b,676,714)*(1-smooth(b,872,925));
 const front=smooth(f,-55,53);
 const outer=roll(a-141-.26*(b-818)+s*7,19)*bell(b-753,92);
 const tension= 6.1*roll(c-42+4*s,17)*bell(a-78,74)
              +4.9*roll(c-82+2*s,20)*bell(a-99,78)
              +3.1*roll(b-711-.14*a+4*s,24)*bell(a-148,71)
              +3.8*roll(a-79-.13*(b-749),23)*bell(b-734,73);
 const back=5*roll(b-792+.24*a+6*s,22)*bell(a-105,99)
              +3.4*roll(b-757-.21*a-7*s,15)*bell(a-103,63);
 const fwd=side*(2.8*outer+front*tension+(1-front)*back);
 return [fwd*(2*front-1)*.001,side*s*.001*(3.4*outer+.30*fwd),1+Math.min(.07,.027*fwd)-.19*bell(b-856,35)-.17*bell(a,23)*bell(b-807,104)]
}

function garment(A,man,feet,female){
 const n=A.pos.length/3,shade=new Float32Array(n),p=new Float32Array(n*3),ids=new Uint16Array(n*4),w=new Float32Array(n*4);
 const hips=man.skeleton.bones.findIndex(b=>b.name==='Hips');
 for(let i=0;i<n;i++){
  const x=A.pos[3*i],h=A.pos[3*i+1],z=A.pos[3*i+2];
  const f=feet[+(x<0)],hip=smooth(h,.782,.962),turn=1-smooth(h,.712,.866);
  const y=(female?.624:.596)+(h-.656)*(female?.881:.942);
  const belt=smooth(h,.94,1.042),s=(x<0?-1:1);
  p[3*i]=x*((female?.950:.968)-.157*belt)+s*.023*turn*smooth(Math.abs(x),0,.055);
  p[3*i+1]=y;
  const front=smooth(z,.031,.092);
  // Tuck the fly under the high waist between the blazer panels.
  const tuck=female?front*(.059*smooth(h,.885,.956)*(1-smooth(Math.abs(x),0,.102))):0;
  p[3*i+2]=(female?-.016:-.033)+(female?.017:.005)*turn+z*((female?.98:.95)-.19*belt)-tuck;
  const [dz,dx,shadeValue]=crease703(x,h,z);p[3*i]+=dx;p[3*i+2]+=dz;shade[i]=shadeValue;
  const pelvis=hip+(1-hip)*(1-smooth(Math.abs(x),.012,.072))*smooth(h,.786,.877);
  ids[4*i]=hips;ids[4*i+1]=f.up;w[4*i]=pelvis;w[4*i+1]=1-pelvis
 }
 const g=new T.BufferGeometry();
 for(const [name,a,k] of [['position',p,3],['cut703',A.pos,3],['shade706',shade,1],['uv',A.uv,2],['skinIndex',ids,4],['skinWeight',w,4],['dye34',A.dye34||new Uint8Array(n),1]])g.setAttribute(name,new T.BufferAttribute(a,k));
 g.setIndex(new T.BufferAttribute(A.idx,1));g.computeVertexNormals();
 if(female)waistNormals(g);
 return g
}
function sharedFit(man,source,female,shod,data,tailor,item,A){
 let group=cache.get(source);
 if(!group)cache.set(source,group=new Map());
 const key=item.sku+'/'+Number(shod)+'/'+Number(!!tailor);
 const saved=group.get(key);
 if(saved){saved.users++;return saved}
 const feet=['Left','Right'].map(s=>anchor(man,s));

 const tex=new T.Texture(A.img);tex.flipY=false;tex.anisotropy=4;tex.needsUpdate=true;
 const savedFit={mask:bodyCut(source,feet,female,shod),legs:lower(data,feet,female,shod),cloth:garment(A,man,feet,female),tex,users:1};
 tailor?.(savedFit.legs,female?'female':'male','Calves703');
 tailor?.(savedFit.cloth,female?'female':'male','cvtide');
 savedFit.forget=()=>group.delete(key);group.set(key,savedFit);return savedFit
}
function textile(shared,item,female){
 const city=item.sku==='cvtide',row={sku:'cvtide',color:item.color||entry.cvtide.color};
 const x={slot:'bottom',t:[[],[]],e:{}};
 if(city)fit17({parts:[x]},plan17({city17:[row]}));
 else {
  const pigment=item.source==='classic'?new T.Color(item.color).convertLinearToSRGB().toArray():[1,1,1];
  x.t=[pigment,pigment];x.item34=item;
  x.city17={color:new T.Color(item.color).convertLinearToSRGB().toArray(),trim:pigment,id:0,slot:0}
 }
 const d=x.city17;
 const mat=coastOutfit('bottom',shared.tex,city?{WEAVE:1,CITY17:1}:{WEAVE:1},T.DoubleSide,{
  lining516:{value:V(1,1,1)},glow516:{value:new Float32Array(4)},base:{value:V(...x.t[0])},accent:{value:V(...x.t[1])},
  cityColor:{value:V(...d.color)},cityContrast:{value:V(...d.trim)},cityCode:{value:new T.Vector2(d.id,d.slot)},bias:{value:0}
 },'uniform float bias; attribute vec3 cut703; void coastalPose(out vec3 p,out vec3 n){p=position;n=normal;}',fs);
 const setup=mat.onBeforeCompile;
 mat.onBeforeCompile=function(shader,r){
  setup.call(this,shader,r);
  shader.vertexShader=shader.vertexShader.replace('tailorRest=position;','tailorRest=cut703;cloth706=shade706;');
  shader.vertexShader='attribute float shade706;varying float cloth706;\n'+shader.vertexShader;
  shader.fragmentShader='varying float cloth706;\n'+shader.fragmentShader;
  // The side tape and stitched edge keep the original City coordinates.
  shader.fragmentShader=shader.fragmentShader.replace('#include <metalnessmap_fragment>',`
   #include <metalnessmap_fragment>
   {
    float y=tailorRest.y,x=abs(tailorRest.x),z=tailorRest.z;
    float inner703=smoothstep(.790,.862,y)*(1.-smoothstep(.002,.006,x));
    float under703=1.-smoothstep(.002,.008,abs(y-.677));
    float grain703=sin(1463.*y-213.*x)*sin(1089.*x+1451.*z);
    float near703=1.-smoothstep(.0004,.002,fwidth(y));
    float band703=1.-smoothstep(.002,.005,abs(abs(z-.01)-.021));
    float stitch703=band703*smoothstep(.142,.177,x);
    ${female&&city?`float join703=smoothstep(.782,.84,rest34.y)*(1.-smoothstep(.072,.134,abs(rest34.x)))*smoothstep(.01,.045,rest34.z);
    diffuseColor.rgb=mix(diffuseColor.rgb,sRGBTransferEOTF(vec4(cityColor,1.)).rgb*.945,join703);`:''}
    diffuseColor.rgb*=cloth706*(1.-.28*under703-.37*inner703-.21*stitch703+.045*near703*grain703);
   }`)
  // Constant-UV palette triangles can produce a zero anisotropic
  // footprint on WebKit. Read the authored texel at full resolution in
  // those swatches, leaving filtering on the patterned regions unchanged.
  shader.fragmentShader=shader.fragmentShader.replace('vec4 dye=texture2D(map,coord);',`
   vec2 dx710=dFdx(coord),dy710=dFdy(coord);
   vec4 dye=dot(dx710,dx710)+dot(dy710,dy710)<1.e-10
    ?textureLod(map,coord,0.):textureGrad(map,coord,dx710,dy710);
  `);
  textileRelief(shader,false)
 };
 mat.customProgramCacheKey=()=> 'island-tide703/'+Number(female)+'/'+Number(city);
 return {mat,tag:x.item34}
}
function waist(source,tag,female){
 // Keep the fused button, side folds and shading through the top hem.
 // Dye just the remaining dark-blue cloth between the jacket fronts.
 const mat=source.clone(),dye=new T.Color(tag.color);
 const key=source.customProgramCacheKey();
 mat.customProgramCacheKey=()=>key+(female?'/belt703f':'/belt703m');
 mat.onBeforeCompile=(shader,renderer)=>{
  source.onBeforeCompile.call(mat,shader,renderer);
  shader.uniforms.tint703={value:dye};
  shader.vertexShader='varying vec3 seam703;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nseam703=position;');
  shader.fragmentShader='varying vec3 seam703;uniform vec3 tint703;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   if(abs(seam703.x)<.261 && seam703.y>.78 && seam703.y<${female?'1.126':'.955'}){
    vec3 tex=diffuseColor.rgb;
    float navy=smoothstep(.001,.009,tex.b-tex.r)*smoothstep(.002,.012,tex.b-tex.g);
    float relief=clamp(.68+tex.b*7.3,.66,1.28);
    ${female?`relief=mix(.96,relief,smoothstep(.853,.94,seam703.y));`:''}
    diffuseColor.rgb=mix(tex,tint703*relief,navy);
   }`)
 };
 return mat
}
export async function addShorts({man,group,body,signal,avatar,tailor},item){
 if(!['female','male'].includes(body)||!item)return null;
 const city=item.sku==='cvtide';
 let A;
 if(city||item.source==='classic')A=catalogCut35('bottom','shorts',city?entry.cvtide:undefined);
 else if(item.source==='vault'){
  const {shortsPattern728}=await import('../wardrobe.js');
  signal?.throwIfAborted?.();
  A=await shortsPattern728(item.name,signal)
 }else return null;
 const female=body==='female',data=(await anatomy())[+female];
 signal?.throwIfAborted?.();
 const shod=!!(group.getObjectByName('coveglow')||group.getObjectByName('pineslip'));
 const source=man.geometry,material=man.material,shared=sharedFit(man,source,female,shod,data,tailor,item,A);
 const objects=[];
 let closed=false,shirt;
 function dispose(){
  if(closed)return;closed=true;
  for(const mesh of objects){mesh.removeFromParent();mesh.material.dispose()}
  if(man.geometry===shared.mask)man.geometry=source;
  if(man.material===shirt)man.material=material;
  shirt?.dispose();
  if(!--shared.users){shared.forget();releaseGarment(source,shared.mask);for(const v of [shared.legs,shared.cloth,shared.tex])v.dispose()}
 }
 function fit(name,g,m){
  const o=new T.SkinnedMesh(g,m);
  objects.push(o);o.name=name;o.bind(man.skeleton,man.bindMatrix);
  o.frustumCulled=false;o.castShadow=man.castShadow;o.receiveShadow=man.receiveShadow;
  man.parent.add(o);return o
 }
 try{
  const {mat,tag}=textile(shared,item,female);
  const shorts=fit(item.sku,shared.cloth,mat);shorts.userData.shorts728=true;
  shorts.userData.item34=tag;shorts.userData.sku=tag.sku;
  if(city)finish34(mat,tag,'fabric',shorts);
  const legs=fit('Calves703',shared.legs,new T.MeshStandardMaterial({vertexColors:true,roughness:.82}));
  // Preserve the baked ambient occlusion and knee coloration. Each wearer
  // owns the uniform. All users share the neutral leg geometry.
  const reference=new T.Color(female?0xf4a483:0xef9d7f);
  function setSkin(look){
   const dye=look?.skinColor,pigment=legs.material.color;
   if(typeof dye!=='string'||!/^#[a-f0-9]{6}$/i.test(dye)){pigment.setRGB(1,1,1);return}
   pigment.set(dye);
   pigment.r/=reference.r;pigment.g/=reference.g;pigment.b/=reference.b
  }
  setSkin(avatar?.island70);
  shirt=waist(material,tag,female);
  man.material=shirt;man.geometry=shared.mask;
  return {dispose,layers:objects,setSkin}
 }catch(e){dispose();throw e}
}
