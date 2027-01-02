// Saved Vault and Pier prints use the same bind-space ink as the item card.
// The cropped leg, flared hem, loose sports mesh and pocketed twill share
// the island leg rig, knee compression and turned ankle from boardshorts.
import * as T from '../three.js?v=18a1fb25';
import {catalogCut35} from '../shared-tailor35.js';
import {skirtPanel,ownedBottomPrint,apparelPrint158} from '../wardrobe.js';
const print=(item,...args)=>item.fit158?apparelPrint158(...args):ownedBottomPrint(...args);
import {fs} from './footwear-shaders.js';
const smooth=T.MathUtils.smoothstep, clamp=T.MathUtils.clamp;
const square=x=>x*x;
export async function make(item,signal,far){
 const k=item.owned108;
 if(k==='miniskirt'||k==='skirt'){
  const [panel,mini]=await Promise.all([skirtPanel(signal,k==='skirt'),import('./miniskirt.js')]);
  const art=print(item,panel,item.name,!far);
  const shell=catalogCut35('bottom','shorts'),uv=shell.uv.slice();
  // The stretch lining carries a plain swatch under the outer pleats.
  for(let i=0;i<uv.length;i+=2){uv[i]=.55;uv[i+1]=.57}
  return {...shell,uv,img:art.img,panel,mini:{...mini,
   taperShorts(...args){liner(mini,k,...args)},
   boxPleat(...args){return wrap(mini.boxPleat(...args),far,item,art,panel)},
   attach(...args){attach(mini,...args)}
  }}
 }
 const sport=k==='bball';
 const src=catalogCut35('bottom',k==='cargo'?'chinos':k);
 const art=print(item,src,item.name,!far);
 const pos=art.pos.slice(0,src.pos.length),uv=art.uv.slice(0,src.uv.length);
 // Keep the authored flare and cropped length. Widen the back of the cuff
 // with the outseam so it drapes around the heel instead of lying flat.
 for(let j=0;j<pos.length;j+=3){
  const x=pos[j],y=pos[j+1],z=pos[j+2],s=Math.sign(x);
  if(k==='baggy'){
   const flare=1-smooth(y,.16,.50);
   pos[j+2]+=z*.343*flare;
   pos[j]+=s*flare*(.031*(1-smooth(Math.abs(x),.028,.112))+.13*Math.max(0,Math.abs(x)-.117))
  }else if(k==='skinny'&&y<.52){
   const ease=(1-smooth(y,.337,.413))*.10+.081*Math.sin(smooth(y,.339,.511)*Math.PI);
   pos[j]+=(x-s*.115)*ease;
   pos[j+2]+=(z+.004)*ease
  }else if(k==='cargo'&&y<.86){
   const ease=.13*(1-smooth(y,.66,.83))*smooth(y,.15,.28);
   pos[j]+=ease*(x-s*.109);
   pos[j+2]+=ease*z
  }
 }
 return {...src,pos,uv,img:art.img,far,sport108:sport,capris108:k==='skinny',art,owned108:{finish,detail,capris}}
}
function finish(g,A,item,female,feet){
 const {uv,position:p,cut703:q,arc745:arc,shade706:shade}=g.attributes;
 const {sku}=item,sport=A.sport108;
 // Use panel distance for the twin tapes. Centre each emblem above its
 // knee. The pizza badge and star have different heights in their atlases.
 for(let i=0;i<p.count;i++){
  const x=q.getX(i),s=Math.sign(x),h=q.getY(i),z=q.getZ(i),a=Math.abs(arc.getX(i));
  const axis=128+s*clamp(100-a*.324,0,100);
  let u=axis,v=213*(1.065-h);
  if(sku==='iceberg-cargo-pants'){
   // Centre the navy pocket and its star over the middle of the thigh.
   const fit=clamp((h-.46)/.10,0,1)*(1-smooth(h,.83,.95));
   const centre=s<0?57:197;
   u+=(centre-u-s*(a-157)*.351)*fit;
   v+=(77+297*(.704-h)-v)*fit
  }else if(sport){
   if(sku==='N085')v=67+260*(.743-h);
   else if(sku==='pier-all-stars-shorts')v=82+260*(.746-h);
   else v=22+213*(.90-h)
  }else if(A.capris108){
   v=A.uv[2*i+1]*256
  }
  uv.setXY(i,u/256,clamp(v,1,219)/256);
 }
 ornaments(g,A,item,A.far)
}
function capris(g,feet){
 const p=g.attributes.position,source=g.index.array,idx=[];
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),f=feet[+(x<0)];
  const y0=f.ankle.y+(f.knee.y-f.ankle.y)*.45;
  const t=smooth(y,y0-.012,y0+.056),k=.58*t;
  p.setXYZ(i,x+k*((f.ankle.x+f.knee.x)*.5-x),y,z+k*((f.ankle.z+f.knee.z)*.5-.017-z))
 }
 for(let j=0;j<source.length;j+=3){
  const a=source[j],b=source[j+1],c=source[j+2],f=feet[+(p.getX(a)<0)];
  const y0=f.ankle.y+(f.knee.y-f.ankle.y)*.45;
  if(Math.min(p.getY(a),p.getY(b),p.getY(c))<y0+.036)idx.push(a,b,c)
 }
 g.setIndex(idx)
}
// Use the same time, speed and reduced-motion state as the saved finish.
// The wrist, thigh and knee animation tracks stay untouched. Articulated
// details first move in the cloth frame and then follow the limb.
function detail(shorts,item,far){
 if(item.sku==='N008'){
  // Measure each patch from its own leg in bind space. Low-detail
  // triangles can cross the fly or outseam, so isolate the bib print
  // from the side tape before interpolating its projected texture.
  const mat=shorts.material,base=mat.onBeforeCompile;
  mat.onBeforeCompile=function(shader,r){
   base.call(this,shader,r);
   shader.fragmentShader=shader.fragmentShader.replace('vec2 dx710=dFdx(coord),dy710=dFdy(coord);',`
    vec2 sheet=coord*256.;
    vec2 patch159=vec2(128.+960.*(abs(tailorRest.x)-.106),24.+254.*(.908-tailorRest.y));
    vec2 dx710=dFdx(coord),dy710=dFdy(coord);
    vec2 dx159=dFdx(patch159)/256.,dy159=dFdy(patch159)/256.;
    if(sheet.x>47.&&sheet.x<209.&&sheet.y>22.&&sheet.y<72.)coord=vec2(.5,.30);
    if(sheet.x>44.&&sheet.x<212.&&tailorRest.z>.028&&patch159.x>49.&&patch159.x<207.&&patch159.y>22.5&&patch159.y<66.){
     coord=patch159/256.;dx710=dx159;dy710=dy159;
    }
   `)
  }
  return
 }
 if(!shorts.geometry.attributes.flex108)return;
 const m=shorts.material,setup=m.onBeforeCompile;
 const aquarium=item.sku==='P123';
 m.onBeforeCompile=function(shader,r){
  setup.call(this,shader,r);
  shader.vertexShader='attribute vec2 flex108;uniform vec4 glow516;\n'+shader.vertexShader
   .replace('vec3 transformed=rigPoint;',`
   vec3 transformed=rigPoint;
   ${aquarium?`
   if(flex108.x>1.5){
    float wave=1.9*glow516.y+glow516.z*sin(glow516.y*6.283);
    transformed.x+=flex108.y*sin(wave);
   }`:`
   if(abs(flex108.x)>0.){
    float opening=.68+.43*glow516.w+.29*glow516.z;
    transformed.x+=sign(flex108.x)*flex108.y*(opening-1.);
    transformed.y+=abs(flex108.x)*.007*glow516.w;
   }`}
   `)
 }
}
// Transfer the original fourteen strands and weighted tips onto the folds.
// Let each strand follow its own hem column on a seated or striding skirt.
function fringe159(g,far,art,panel){
 const a=g.attributes,n=far?32:128,rows=a.position.count/n;
 const values=Object.fromEntries(Object.entries(a).filter(([k])=>k!=='normal').map(([k,v])=>[k,Array.from(v.array)]));
 const base=panel.pos.length/3,offset=a.position.count-base;
 for(let i=base;i<art.pos.length/3;i++){
  const x=art.pos[3*i],height=art.pos[3*i+1],z=art.pos[3*i+2];
  const col=n*(1+x*.773),k=Math.floor(col)%n,t=col-Math.floor(col);
  const row=Math.min(rows-1,Math.max(0,(.79-height)*26));
  const at=Math.floor(row)*n+k,next=Math.min(at+n,(rows-1)*n+k);
  const low=a.cut703.getY(0),rise=Math.max(0,Math.min(1,(height-.652)/.136));
  let y=1;
  while(y<rows-1&&a.cut703.getY(y*n)<low+rise*.122)y++;
  const f=clamp((low+rise*.122-a.cut703.getY((y-1)*n))/Math.max(.00001,a.cut703.getY(y*n)-a.cut703.getY((y-1)*n)),0,1);
  const v=(y-1)*n+k,w=(y-1)*n+(k+1)%n;
  const blend=(attr,j)=>{
   const get=l=>attr.array[attr.itemSize*l+j];
   return (get(v)*(1-t)+get(w)*t)*(1-f)+(get(v+n)*(1-t)+get(w+n)*t)*f
  };
  const d=.005+(1-rise)*.010+(z-.168+.03*rise);
  const theta=2*Math.PI*col/n;
  values.position.push(blend(a.position,0)+d*Math.sin(theta),blend(a.position,1)+height-.652-.136*rise,blend(a.position,2)+d*Math.cos(theta));
  values.cut703.push(blend(a.cut703,0),blend(a.cut703,1),blend(a.cut703,2));
  values.uv.push(art.uv[2*i],art.uv[2*i+1]);values.shade706.push(1);
  for(let c=0;c<4;c++){values.skinIndex.push(a.skinIndex.array[4*v+c]);values.skinWeight.push(a.skinWeight.array[4*v+c])}
 }
 for(const [k,arr]of Object.entries(values))g.setAttribute(k,new T.BufferAttribute(new a[k].array.constructor(arr),a[k].itemSize));
 const faces=Array.from(g.index.array);
 for(let i=panel.idx.length;i<art.idx.length;i++)faces.push(art.idx[i]+offset);
 g.setIndex(faces);g.deleteAttribute('normal');g.computeVertexNormals()
}

function wrap(g,far,item,art,panel){
 const {cut703:q}=g.attributes,skirt=g.userData.regular;
 const uv=new Float32Array(q.count*2);
 for(let i=0;i<q.count;i++){
  const x=q.getX(i),h=q.getY(i),z=q.getZ(i);
  const a=Math.atan2(x,Math.abs(z)*1.45);
  uv[2*i]=(.5+a*.241);
  uv[2*i+1]=clamp((.972-h)*(skirt?352:325)+14,1,120)/256
 }
 g.setAttribute('uv',new T.BufferAttribute(uv,2));
 if(item.sku==='P008')fringe159(g,far,art,panel);else if(!skirt)tie(g,far);
 return g
}
// The stretch lining ends inside the wrap. Keep the turned edge from
// coming through the diagonal contrast panel when both knees fold up.
function liner(mini,k,g,female,calves){
 mini.taperShorts(g,female,calves);
 if(k!=='miniskirt')return;
 const {position:p,cut703:q}=g.attributes;
 const c=female?-.016:-.033;
 for(let i=0;i<p.count;i++){
  const t=smooth(q.getY(i),.705,.796),z=p.getZ(i);
  p.setZ(i,z-.39*(z-c)*t);
  p.setX(i,p.getX(i)*(1-.13*t))
 }
 g.computeVertexNormals()
}
// Lift a narrow bound edge and two soft knotted ends directly from the
// printed wrap. Every stitch inherits its neighbours' pleat coordinates.
function tie(g,far){
 const {attributes:a}=g,{position:p,cut703:q,uv}=a;
 const n=far?32:128,rows=q.count/n;
 const src=Object.fromEntries(Object.entries(a).filter(([k])=>k!=='normal').map(([k,v])=>[k,Array.from(v.array)]));
 const faces=Array.from(g.index.array),pi=Math.PI;
 const pin=(x,y,rise,ink,tone)=>{
  const col=clamp(x/(2*pi*.241*256)*n,-n*.22,n*.22);
  const base=Math.floor(col),t=col-base;
  const k=(base+n)%n,l=(k+1)%n;
  const v=row=>256*((1-t)*uv.getY(row*n+k)+t*uv.getY(row*n+l));
  let j=1;
  while(j<rows-1&&v(j)>y)j++;
  const e=clamp((v(j-1)-y)/Math.max(.0001,v(j-1)-v(j)),0,1);
  const pick=(attr,c)=>{
   const line=r=>(1-t)*attr.array[(r*n+k)*attr.itemSize+c]+t*attr.array[(r*n+l)*attr.itemSize+c];
   return (1-e)*line(j-1)+e*line(j)
  };
  const theta=2*pi*col/n,root=(j-1)*n+k;
  src.position.push(pick(p,0)+rise*Math.sin(theta),pick(p,1),pick(p,2)+rise*Math.cos(theta));
  src.cut703.push(pick(q,0),pick(q,1),pick(q,2));
  src.uv.push((ink+.5)/16,.952);
  src.shade706.push(tone);
  for(let i=0;i<4;i++){
   src.skinIndex.push(a.skinIndex.array[4*root+i]);src.skinWeight.push(a.skinWeight.array[4*root+i])
  }
 };
 function ribbon(height,width,fn){
  for(let j=0;j<=height;j++)for(let i=0;i<=width;i++){
   const index=src.position.length/3;
   fn(i/width,j/height);
   if(i&&j)faces.push(index-width-2,index-1,index-width-1,index-1,index,index-width-1)
  }
 }
 ribbon(far?17:44,4,(u,v)=>{
  const x=-53+v*113,y=x<25?46+(25-x)*.646:46-(x-25)*.8;
  pin(x,y+(u-.5)*3.25,.0006+.0029*Math.sin(pi*u),2,.81+.19*Math.sin(pi*u))
 });
 for(const side of [-1,1]){
  ribbon(far?7:13,far?4:7,(u,v)=>{
   const q=2*u-1,fold=Math.sin(pi*v),sweep=side*(5.5+3.8*fold)*v;
   const x=37+sweep+q*(2+2*v)+.94*fold;
   pin(x,35+v*(side<0?21:16)+side*q*2,.0016+.003*fold+.0025*fold*Math.sin(3*pi*u),1,.87+.085*Math.cos(2*pi*u))
  });
  ribbon(far?8:16,far?4:8,(u,v)=>{
   const q=2*u-1,loop=Math.sin(pi*v),x=37+side*(.8+12.7*loop);
   const y=35-4.6*loop+(v-.5)*5.+q*(2.7+1.8*loop);
   pin(x,y,.004+(.012+.004*Math.cos(q*pi))*Math.sin(2*pi*v)*.54+.006*loop,1,.88+.12*Math.cos(q*pi))
  })
 }
 ribbon(far?6:11,far?5:9,(u,v)=>{
  const x=37+(2*u-1)*(2.6+.82*Math.sin(v*pi))+2.2*(v-.5);
  pin(x,30+v*10,.007+.013*Math.sin(u*pi)+.0014*Math.sin(3*pi*v),1,.76+.24*Math.sin(pi*u))
 });
 for(const [k,values]of Object.entries(src)){
  const b=a[k];g.setAttribute(k,new T.BufferAttribute(new b.array.constructor(values),b.itemSize))
 }
 g.setIndex(faces);g.deleteAttribute('normal');g.computeVertexNormals()
}
function attach(mini,fit,item,g,far,shorts){
 mini.attach((name,geom,m)=>{
  const setup=m.onBeforeCompile,cache=m.customProgramCacheKey;
  m.color.setRGB(1,1,1);m.map=shorts.material.map;
  m.customProgramCacheKey=()=>cache()+'/printed108';
  m.onBeforeCompile=function(shader,r){
   setup.call(this,shader,r);
   shader.uniforms.glow516=shorts.material.uniforms.glow516;
   shader.fragmentShader=fs+shader.fragmentShader
    .replace('#include <map_fragment>',`
     vec2 dx=dFdx(vMapUv),dy=dFdy(vMapUv);
     vec3 cloth108=dot(dx,dx)+dot(dy,dy)<1.e-10?textureLod(map,vMapUv,0.).rgb:textureGrad(map,vMapUv,dx,dy).rgb;
     diffuseColor.rgb*=sRGBTransferEOTF(vec4(cloth108,1.)).rgb;`)
    .replace('#include <opaque_fragment>',`
     outgoingLight+=enamel516(vec3(0.),cloth108,vMapUv,normal)*.63;
     #include <opaque_fragment>`)
  };
  return fit(name,geom,m)
 },item,g,far,shorts)
}

// Sew the badge or pocket onto the fitted panel in a local frame. Its
// corners sample the same rows and bone weights as the cloth underneath,
// including the knee turn. The ink still comes from the original atlas.
function ornaments(g,A,item,far){
 const {sku}=item;
 if(!['P011','N052','P014','P123','N005','N004','P007','P015','N139'].includes(sku))return;
 const attrs=g.attributes,q=attrs.cut703,total=q.count,raw=A.art;
 const values={},faces=Array.from(g.index.array);
 for(const [key,a] of Object.entries(attrs))values[key]=Array.from(a.array);
 const motion=sku==='P011'||sku==='P123'?new Float32Array(total*2):null,flex=motion?Array.from(motion):null;
 const palette=n=>[(n+.5)/16,.952],inc=32,nrow=A.sport108?27:46;
 let split=inc*nrow;
 while(split<total-inc*nrow&&!(q.getX(split+7)>.001&&q.getY(split+7)>1.03))split++;
 const grid=(rows,cols,fn,reverse)=>{
  const stride=cols+1;
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
   const k=fn(i/cols,j/rows,i,j);
   if(i&&j){
    const a=k-stride-1,b=k-stride,c=k-1,d=k;
    faces.push(...(reverse?[a,b,c,c,b,d]:[a,c,b,c,d,b]))
   }
  }
 };
 for(const s of [-1,1]){
  const start=s>0?split:0;
  function point(col,h,standoff,uv,tone=1,bias=0,m=0,t=0){
   const i=Math.floor(col),f=col-i;
   const ordinate=row=>q.getY(start+row*inc+i)*(1-f)+q.getY(start+row*inc+i+1)*f;
   let r=1;
   while(r<nrow-1&&ordinate(r)>h)r++;
   const prop=clamp((ordinate(r-1)-h)/Math.max(.00001,ordinate(r-1)-ordinate(r)),0,1);
   const k=start+(r-1)*inc+i,origin=values.position.length/3;
   const blend=(a,j)=>{
    const read=l=>a.array[l*a.itemSize+j];
    return ((1-f)*read(k)+f*read(k+1))*(1-prop)+((1-f)*read(k+inc)+f*read(k+inc+1))*prop
   };
   const x=blend(q,0),z=blend(q,2),angle=(col-8)*Math.PI/16;
   for(const [name,a]of Object.entries(attrs)){
    const valuesOut=values[name];
    if(name==='skinIndex'){
     // Rows that cross the knee switch from hip/thigh to thigh/shin.
     // Preserve all three anchors, including the blended transition.
     const indices=new Map();
     for(const [l,w]of [[k,(1-f)*(1-prop)],[k+1,f*(1-prop)],[k+inc,(1-f)*prop],[k+inc+1,f*prop]])
      for(let d=0;d<4;d++){
       const weight=attrs.skinWeight.array[l*4+d]*w;
       if(weight>0){const b=a.array[l*4+d];indices.set(b,(indices.get(b)||0)+weight)}
      }
     const anchor=k+(prop>.5?inc:0),first=a.getX(anchor),second=a.getY(anchor);
     const ids=[first,second,...[...indices.keys()].filter(n=>n!==first&&n!==second)];
     while(ids.length<4)ids.push(0);
     for(let i=0;i<4;i++){valuesOut.push(ids[i]);values.skinWeight.push(indices.get(ids[i])||0);indices.delete(ids[i])}
    }else if(name==='skinWeight')continue;
    else if(name==='position')valuesOut.push(blend(a,0)+s*Math.sin(angle)*standoff,blend(a,1)+bias,blend(a,2)+Math.cos(angle)*standoff);
    else if(name==='cut703')valuesOut.push(x,h,z);
    else if(name==='uv')valuesOut.push(...uv);
    else if(name==='shade706')valuesOut.push(tone);
    else if(name==='dye34')valuesOut.push(0);
    else for(let j=0;j<a.itemSize;j++)valuesOut.push(blend(a,j))
   }
   if(flex)flex.push(m,t);
   return origin
  }
  if(sku==='P007'){
   if(s>0)continue;
   // Follow the pocket opening with the seven original linked hoops.
   const n=raw.pos.length/3,offset=values.position.length/3-total;
   for(let i=total;i<n;i++){
    const x=raw.pos[3*i],h=raw.pos[3*i+1],z=raw.pos[3*i+2];
    point(8.3-(x+.105)*46,h-.054,.008+(z-.126),[raw.uv[2*i],raw.uv[2*i+1]])
   }
   for(let j=A.idx.length;j<raw.idx.length;j++)faces.push(raw.idx[j]+offset);
   continue
  }
  if(sku==='P011'){
   // Four alternating rays grow out of the outseam. A folded channel
   // through each ray catches light as the sail opens on a jump.
   for(let ray=0;ray<4;ray++){
    const root=17.68-ray*1.14;
    grid(far?4:8,far?4:8,(u,v)=>{
     const wave=Math.sin(Math.PI*v),q=(u-.5)*(1.-.95*v);
     const inset=-.008+v*(.066+ray*.012);
     return point(root+q*1.82,.696-.028*v+.010*wave+q*.016,
      inset+wave*.005*Math.cos(2*Math.PI*u),palette(ray%2?1:2),
      .82+.16*Math.sin(Math.PI*u)+.14*Math.cos(4*Math.PI*u),-.006*v,s*v,inset)
    },s>0)
   }
   continue
  }
  if(sku==='N005'){
   // Raised tabs span the outer seam above both cropped cuffs.
   grid(8,6,(u,v)=>{
    const edge=Math.max(Math.abs(2*u-1),Math.abs(2*v-1));
    return point(14+4*u,.410-.047*v,.002+.005*(1-edge),palette(1),.82+.17*(1-edge))
   },s<0);
   continue
  }
  const cleanup=sku==='N004',pelican=sku==='N052',aquarium=sku==='P123';
  const top=pelican?.791:sku==='P015'?.801:sku==='N139'?.815:.778;
  const panel=(from,to,flap)=>{
   const width=flap?5.84:6.06;
   const cols=far?8:14,rows=flap?(far?3:6):(far?8:13);
   grid(rows,cols,(u,v,i,j)=>{
    const x=2*u-1,edge=Math.abs(x),corners=smooth(v,.81,1)*smooth(edge,.66,.99);
    const crease=Math.sin(Math.PI*v),strip=smooth(edge,.5,1);
    const face=top-from-(to-from)*v-.004*x+.007*corners;
    const lift=flap?.022+.005*crease:.013+.006*crease-.003*Math.sin(u*3*Math.PI)*strip;
    const seam=(i===1||j===rows-1||i===cols-1);
    const turn=(i===0||j===0||i===cols||j===rows);
    const tone=turn?.59:seam?.84:1-.07*edge+.055*crease;
    const depth=turn?(flap?.008:.001):lift;
    return point(8.52+x*width*.5,face,depth,palette(flap?1:0),tone)
   },s<0)
  };
  panel(0,.14,false);panel(-.002,.028,true);
  if(aquarium){
   grid(far?5:10,far?8:14,(u,v)=>point(6.12+4.8*u,top-.036-.093*v,.024,palette(3),.92-.34*v),s<0)
  }
  // The original badge, dial or swimming fish remains part of the same
  // skinned draw. Flatten the back of the relief into the sewn pocket.
  const stride=(raw.pos.length/3-total)/2;
  const startDetail=total+(s===1?stride:0)+(aquarium?108:84);
  const end=total+(s===1?stride*2:stride),offset=values.position.length/3-startDetail;
  for(let i=startDetail;i<end;i++){
   const x=raw.pos[3*i],h=raw.pos[3*i+1],z=raw.pos[3*i+2];
   // Keep the dial and each badge rigid. Every part of a setting
   // receives the same tangent frame and the same thigh weights.
   // The four recovered tools on Beach Cleanup Cargos are sewn into
   // the opening, above the flap rather than over the trouser knee.
   const centre=sku==='P015'?.855:sku==='N139'?.805:pelican?.874:cleanup?.858:.789;
   const at=sku==='P015'?top-.013:sku==='N139'?top-.074:pelican?top+.003:cleanup?top-.004:top-.084;
   const scale=sku==='P015'||sku==='N139'?.88:pelican?.82:aquarium?.88:.95;
   const move=raw.motion516?.[4*i]===3;
   const height=sku==='P015'?.024:sku==='N139'?.023:pelican?.033:aquarium?.028:cleanup?.032:.022;
   const k=point(8.52,at,height,[raw.uv[2*i],raw.uv[2*i+1]],1,0,move?2:0,move?scale*raw.motion516[4*i+1]:0);
   const dx=scale*(x-s*.105),dy=scale*(h-centre),dz=scale*(z-(sku==='P015'?.122:sku==='N139'?.137:pelican?.128:.126));
   const angle=s*.116,c=Math.cos(angle),sn=Math.sin(angle);
   // Keep the material's grain and height derivatives well-defined
   // even where the imported colour has a single swatch coordinate.
   values.cut703[3*k]+=dx;
   values.cut703[3*k+1]+=dy;
   values.cut703[3*k+2]+=dz;
   values.arc745[k]-=s*dx*1000;
   values.position[3*k]+=dx*c+dz*sn;
   values.position[3*k+1]+=dy;
   values.position[3*k+2]+=dz*c-dx*sn;
  }
  for(let i=A.idx.length;i<raw.idx.length;i+=3){
   const a=raw.idx[i],b=raw.idx[i+1],c=raw.idx[i+2];
   if(Math.min(a,b,c)>=startDetail&&Math.max(a,b,c)<end)faces.push(a+offset,b+offset,c+offset)
  }
 }
 for(const [name,a]of Object.entries(attrs))g.setAttribute(name,new T.BufferAttribute(new a.array.constructor(values[name]),a.itemSize));
 if(flex)g.setAttribute('flex108',new T.BufferAttribute(new Float32Array(flex),2));
 g.setIndex(faces)
}
