import {citySlot158} from './city-archive158.js';
import {textileRelief} from './drape.js';
import {garmentBase,releaseGarment} from './builds.js';
// Share the articulated pattern, dye palette, textile and
// finish with City N Surf. Both island bodies have trousers fused into
// the base mesh. Put the original legs back when this layer comes off.
import * as T from '../three.js?v=18a1fb25';
import {catalogCut35} from '../shared-tailor35.js';
import {plan17,fit17} from '../city-gear17.js';
import {entry} from '../store-layout6817.js';
import {coastOutfit} from '../coast-avatars.js';
import {finish34,tier34} from '../pbr34.js';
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
 return {leg,up,foot,ankle,forward,knee:bind(leg)}
}
// Match the two surfaces where the high waist meets the fitted front.
function waistNormals(g){
 // Both the GLB and fitted panels have tightly packed Float32 triples.
 // Keep the original normal until the complete replacement is valid.
 const p=g.attributes.position.array,n=g.attributes.normal.array;
 for(let i=0;i<p.length;i+=3){
  const x=p[i],y=p[i+1],z=p[i+2];
  if(y<.785||y>.935||z<.011||Math.abs(x)>.137)continue;
  const ax=Math.abs(x);
  const front=(z-.011)/(.042-.011),sideMix=(ax-.092)/(.135-.092);
  const rise=(y-.79)/(.838-.79),fall=(y-.86)/(.916-.86);
  const frontW=z<=.011?0:z>=.042?1:front*front*(3-2*front);
  const sideW=ax<=.092?0:ax>=.135?1:sideMix*sideMix*(3-2*sideMix);
  const riseW=y<=.79?0:y>=.838?1:rise*rise*(3-2*rise);
  const fallW=y<=.86?0:y>=.916?1:fall*fall*(3-2*fall);
  const t=frontW*(1-sideW)*riseW*(1-fallW)*.94;
  const a=n[i],b=n[i+1],c=n[i+2],side=2*x;
  const r=1/Math.sqrt(side*side+.02*.02+1);
  const nx=a+(side*r-a)*t,ny=b+(.02*r-b)*t,nz=c+(r-c)*t;
  const m=1/Math.sqrt(nx*nx+ny*ny+nz*nz);
  if(!Number.isFinite(m))continue;
  n[i]=nx*m;n[i+1]=ny*m;n[i+2]=nz*m
 }
}
function bodyCut(base,feet,female,shod,city,wrap){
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
 const raw=base.attributes.position.array;
 for(let i=0,j=0;i<a.count;i++,j+=3){
  const x=raw[j],y=raw[j+1],z=raw[j+2];
  if(Math.abs(x)>.268)continue;
  if(y>.62&&y<top+(city?.081:.059)){
   const c=female?-.016:-.032;
   // Delay the original rise until the woven yoke covers the
   // trouser pockets, below the first rib of the tucked-in shirt.
   const t=city?(female?(y-.823)/.057:(y-.892)/.043):
    female?(y*1000-812)/54:(y*1000-835)/75;
   const unit=t<=0?0:t>=1?1:t*t*(3-2*t);
   const shrink=1-(female?.225:.21)*(1-unit);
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
 // The starter outfits include a fixed pair of trousers. Their centre
 // front can cross the navy waistband on the two printed skirts. Tuck
 // that section of the old fly under the belt, leaving the blazer free.
 if(wrap)for(let i=0;i<a.count;i++){
  const x=Math.abs(a.getX(i)),y=a.getY(i),z=a.getZ(i);
  if(y<.78||y>.981||x>.24)continue;
  if(female){
   if(z<.01||x>.105)continue;
   const centre=1-smooth(x,.062,.105),turn=1-smooth(y,.918,.980);
   a.setZ(i,z-(z+.02)*.38*centre*turn)
  }else{
   const turn=(1-smooth(y,.899,.954))*(1-smooth(x,.202,.238));
   a.setX(i,a.getX(i)*(1-.29*turn));
   a.setZ(i,z-(z+.032)*.36*turn)
  }
 }
 if(female)waistNormals(mask);
 return mask
}
// Recover the border of each real thigh after the distance reduction.
// Extend its own contour to the inner binding, sharing the same leg
// joint and seam as the outside of the suit. This keeps a watertight
// turned opening without a disc across the upper leg or a hidden cap.
function sew(cloth,legs,female,briefs){
 const p=legs.attributes.position,heel=legs.index.array,edge=cloth.attributes.position;
 const ids=cloth.attributes.skinIndex,cut=cloth.attributes.cut703;
 let split=896;
 while(split<edge.count-896&&!(cut.getX(split+7)>.001&&cut.getY(split+7)>1.03))split++;
 const faces=Array.from(heel),count=p.count,map=new Map();
 for(let i=0;i<heel.length;i+=3){
  const a=heel[i],b=heel[i+1],c=heel[i+2];
  if(Math.max(p.getY(a),p.getY(b),p.getY(c))<.551)continue;
  for(let k=0;k<3;k++){
   const x=heel[i+k],y=heel[i+(k+1)%3];
   if(!map.delete(y*count+x))map.set(x*count+y,[x,y])
  }
 }
 const attrs=legs.attributes,loops=[new Map(),new Map()];
 for(const [x,y] of map.values())if(p.getY(x)>.580&&p.getY(y)>.580)loops[+(p.getX(x)>0)].set(x,y);
 const size=32,rows=3,total=count+2*rows*size;
 for(const name of ['position','color','skinWeight','skinIndex']){
  const a=attrs[name],values=new a.array.constructor(total*a.itemSize);
  values.set(a.array);
  legs.setAttribute(name,new T.BufferAttribute(values,a.itemSize,a.normalized))
 }
 const P=attrs.position,C=attrs.color,W=attrs.skinWeight,I=attrs.skinIndex;
 const tint=new T.Color(female?0xf4a483:0xef9d7f);
 // Ease the whole last 9 cm up to the seam. Moving the border
 // alone would fold the penultimate triangles back onto the quad.
 for(let i=0;i<count;i++){
  const y=p.getY(i);
  P.setY(i,y-.027*smooth(y,female?.591:.562,female?.702:.674))
 }
 for(let side=0;side<2;side++){
  const loop=loops[side],s=side?1:-1;
  const base=count+side*rows*size,binding=split*side+25*size,thigh=ids.getY(binding);
  const cx=female?.110:.116,cz=female?.018:-.002;
  function angle(i){
   return Math.atan2(p.getZ(i)-cz,cx-s*p.getX(i))
  }
  let first=0,near=Infinity;
  for(const i of loop.keys())if(Math.abs(angle(i))<near){near=Math.abs(angle(i));first=i}
  const ring=[],phases=[];
  if(!first&&!loop.has(first))throw Error('Thigh contour unavailable');
  let cursor=first;
  do{
   ring.push(cursor);cursor=loop.get(cursor)
  }while(cursor!==first&&cursor!==undefined&&ring.length<=loop.size);
  if(cursor!==first||ring.length<8)throw Error('Thigh contour incomplete');
  const sign=angle(ring[4])>0?1:-1;
  let prev=0;
  for(let k=0;k<ring.length;k++){
   const i=ring[k],step=sign*angle(i)*size/(2*Math.PI);
   const d=step<0&&k>ring.length/2?step+size:step;
   prev=phases[k]=Math.max(prev,Math.min(size-1e-3,d));
   I.setXYZW(i,thigh,0,0,0);W.setXYZW(i,1,0,0,0)
  }
  function at(k,j=0){return base+j*size+(k+size)%size}
  const v=new T.Vector3(),a=v.clone(),b=v.clone();
  for(let k=0;k<size;k++){
   const j=binding+(size+sign*k)%size;
   let h=0;while(h+1<phases.length&&phases[h+1]<=k)h++;
   a.fromBufferAttribute(P,ring[h]);b.fromBufferAttribute(P,ring[(h+1)%ring.length]);
   a.lerp(b,(k-phases[h])/Math.max(.0001,(phases[h+1]??size)-phases[h]));
   b.fromBufferAttribute(edge,j);
   const inset=briefs?0:.88*smooth(Math.cos(Math.PI*k/16),.28,.79);
   b.lerp(v.fromBufferAttribute(edge,j+64),inset);
   for(let layer=0;layer<rows;layer++){
    const i=at(k,layer),u=[.43,.82,1][layer];
    v.lerpVectors(a,b,u);
    const eased=u*u*(3-2*u)-u;
    v.x+=.61*eased*(b.x-a.x);v.z+=.55*eased*(b.z-a.z);
    P.setXYZ(i,v.x,v.y,v.z);
    const light=[.958,.911,.809][layer];
    C.setXYZ(i,tint.r*light,tint.g*light,tint.b*light);
    I.setXYZW(i,thigh,0,0,0);W.setXYZW(i,1,0,0,0);
    if(layer){
     const l=at(k,layer-1),r=at(k+1,layer-1),q=at(k+1,layer);
     faces.push(r,l,i,r,i,q)
    }
   }
  }
  for(let j=0,k=0;j<ring.length||k<size;){
   const a=ring[j%ring.length],b=ring[(j+1)%ring.length];
   if(k>=size||j<ring.length&&(phases[j+1]??size)<=k+1){faces.push(b,a,at(k));j++}
   else{faces.push(a,at(k),at(k+1));k++}
  }
 }
 // The reduced calf has a finite draw range. Expand it to include
 // the sewn rows on distant players as well.
 legs.setIndex(faces);legs.setDrawRange(0,faces.length);
 const normals=attrs.normal,merged=new T.BufferAttribute(new Float32Array(3*total),3);
 legs.setAttribute('normal',merged);legs.computeVertexNormals();
 const n=V(),old=V();
 for(let i=0;i<count;i++){
  old.fromBufferAttribute(normals,i);
  n.fromBufferAttribute(merged,i).lerp(old,.91).normalize();
  merged.setXYZ(i,n.x,n.y,n.z)
 }
}

function lower(data,feet,female,shod,shape){
 // The authored thigh ends inside the boardshort. Draw its own contours
 // up into a higher leg opening before recalculating the skin normals.
 // The last open edge, including on the side slit, must stay under fabric.
 const lift=shape==='cutoffs'||shape==='linen'||shape==='romper'?.128:shape==='scallop'?.086:0;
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
  if(lift&&y>.538){
   const up=smooth(y,female?.564:.538,female?.650:.621);
   const growth=smooth(y,female?.582:.551,female?.659:.630);
   const edge=(female?.624:.596)+(lift>.1?.102:.069),tuck=smooth(y+lift*up,edge+.005,edge+.058);
   const cx=Math.sign(x)*.111,cz=female?.012:-.010;
   p[3*i]=cx+(x-cx)*(1+.17*growth-.66*tuck);
   // Preserve the exposed skin up to the lip. Feather the hidden
   // ends into the curved facing, clear of the turning hip in a ride.
   const tip=y+lift*up-edge;
   p[3*i+1]=edge+(tip<0?tip:.021*Math.tanh(tip/.021));
   p[3*i+2]=cz+(z-cz)*(1+.096*growth-.65*tuck)-.011*growth
  }
  const v=skin[2*i+1]/255,knee=Math.exp(-(((y-(female?.54:.51))/.055)**2));
  c[3*i]=tint.r*v;c[3*i+1]=tint.g*v*(1-.077*knee);c[3*i+2]=tint.b*v*(1-.084*knee);
  const thigh=lift?Math.max(skin[i*2]/255,smooth(y,female?.558:.535,female?.616:.591)):skin[i*2]/255,foot=1-smooth(y,.108,.173);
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
 // Keep the gathered folds soft where the back panel is in tension.
 // A deep crease here became a second sharp ridge in side view.
 const back=1.7*roll(b-792+.24*a+6*s,26)*bell(a-105,99)
              +1.6*roll(b-757-.21*a-7*s,19)*bell(a-103,63);
 const fwd=side*(2.8*outer+front*tension+(1-front)*back);
 // Soft occlusion follows the turn under each seat, rising toward
 // the inseam. Leave the original fly and front shading intact.
 const fold=front*.19*bell(b-856,35)+(1-front)*.122*bell(b-800-.005*(a-97)*(a-97),39)*side;
 return [fwd*(2*front-1)*.001,side*s*.001*(3.4*outer+.30*fwd),1+Math.min(.07,.027*fwd)-fold-.17*bell(a,23)*bell(b-807,104)]
}

// Fit the actual Classic leg panel in millimetres along the two bind
// segments. Start on the existing upper thigh, preserve the original
// stitch coordinates and turn the lower edge around the wearer’s ankle.
function trouserLeg(i,f,x,h,z,p,ids,w,shade){
 const {ankle,knee}=f,k=i*3,sign=x<0?-1:1;
 const up=smooth(h,.535,.704),down=1-smooth(h,.155,.541);
 const y=h>.548?knee.y+(h-.548)*.994:ankle.y+.001+(knee.y-ankle.y-.001)*(h-.152)/.396-.023*(1-smooth(h,.152,.255));
 const centerX=.110+.008*down-.007*up,centerZ=.014-.017*down;
 const a=(Math.abs(x)-centerX),b=z-centerZ;
 const width=.945+.034*down+.021*up,depth=.929+.035*down;
 const gather=Math.exp(-(((h-.239)/.084)**2)),roll=Math.exp(-(((h-.539)/.086)**2));
 const crease=.0026*gather*Math.sin(h*127+sign*.4+37*a)+.0033*roll*Math.sin(h*91+sign*.81+35*a);
 const cx=knee.x+(ankle.x-knee.x)*(1-smooth(h,.154,.548))-(knee.x-sign*.123)*up;
 const cz=knee.z+(ankle.z-knee.z)*(1-smooth(h,.154,.548))-.017-.003*roll+.011*down;
 const mix=1-smooth(h,.57,.728);
 p[k]+=mix*(cx+sign*a*(width+crease*5)-p[k]);
 p[k+1]+=mix*(y+crease*.42-p[k+1]);
 p[k+2]+=mix*(cz+b*(depth+crease*9)-p[k+2]);
 const kneeW=smooth(h,.468,.627),footW=.37*(1-smooth(h,.150,.217));
 ids[i*4]=f.up;ids[i*4+1]=f.leg;ids[i*4+2]=f.foot;
 w[i*4]=kneeW;w[i*4+1]=1-kneeW-footW;w[i*4+2]=footW;
 shade[i]*=1+crease*30-.062*gather
}

// The fitted printed Vault shorts share a 12-column cut, with two
// separate raised strips over each hem. Map matching columns of those
// strips and the pocket seam to the same panel as the underlying leg.
// The round badges sit at 54 on either side of the 256-wide atlas.
function shortPanels(p,uv,sku){
 const denim=sku==='N010',tape=denim?96:102;
 const flank=denim?81:86;
 const lower=[54,70,flank,tape,flank,70,54,37,18,0,18,37];
 const waist=[0,43,69,flank,tape,flank,69,43,0];
 for(const base of [0,253]){
  const side=base===0?-1:1;
  for(let i=0;i<253;i++){
   const k=base+i,y=p[k*3+1],x=Math.abs(p[k*3]);
   let u;
   if(i<84){
    const j=i%12;
    u=lower[j];
    // Both panels open out at the rise where they join their mirrors.
    // Follow this widening edge so the vertical threads land on the
    // same lines either side of the pocket and waistband.
    if(j>6||j===0||j===6)u+=(x*522-u)*smooth(y,.762,.849);
   }else if(i<111)u=waist[(i-84)%9];
   else if(i<123)u=lower[i-111];
   else if(i<151)u=x*500;
   else if(i<165)u=tape-1.25;
   else if(i<205)u=x<.097?x*522:50.634+366*(x-.097);
   else u=lower[(i-205)%12];
   uv[2*k]=(128+side*u)/256;
   // End the diagonal pattern above the raised cuff. Preserve the
   // original vertical spacing at the waist of the cutoffs.
   if(sku==='N009'){
    // The original sunset's 94-unit disc reaches row 118. Leave a
    // sliver of ocean above the cuff and centre the split at the rise.
    uv[2*k]=(128+side*(u*1.11+(x*654-u*1.11)*(1-smooth(x,.091,.159))))/256;
    uv[2*k+1]=Math.max(1,Math.min(118.5,697-729*y))/256
   }else if(denim)uv[2*k+1]+=Math.max(0,.778-y)*89/256;
   else uv[2*k+1]=Math.max(1,y<.84?64+(.775-y)*299:44.565+(.84-y)*176)/256
  }
 }
}

// Unroll the front and back from the outseam, following the actual cut.
// The centre rise belongs to the waist. Below the rise both halves close
// on the inseam. Preserve the fitted vertex order used by the distant LOD.
function panels745(A,long,print,sku,female){
 const p=A.pos,n=p.length/3,arc=new Float32Array(n),uv=print?A.uv.slice():A.uv;
 const rows=A.sport108?27:long?46:28,span=new Float32Array(n);
 let fitted;
 // Keep the shared Classic print and the shop preview untouched.
 if(n<2*rows*32){
  if(print&&!long&&n===534&&['N009','N010','N083','N087'].includes(sku))shortPanels(p,uv,sku);
  for(let i=0;i<n;i++){
   const x=Math.abs(p[i*3]),h=p[i*3+1],z=p[i*3+2];
   arc[i]=Math.atan2(z-.007,x-.101)*91;
   span[i]=h
  }
  return {arc,uv,span}
 }
 let split=rows*32;
 while(split<n-rows*32&&!(p[3*(split+7)]>.001&&p[3*(split+7)+1]>1.03))split++;
 for(const side of [-1,1]){
  const start=side<0?0:split;
  for(let r=0;r<rows;r++){
   const k=start+32*r,h=p[3*(k+16)+1];
   const rise=6*smooth(h,.78,.906);
   for(const sign of [1,-1]){
    const run=[0];
    for(let j=1;j<=16;j++){
     const i=k+((16-j*sign)%32),a=3*i,b=3*(i+sign===k+32?k:i+sign<k?k+31:i+sign);
     run[j]=run[j-1]+1000*Math.hypot(p[a]-p[b],p[a+2]-p[b+2]);
     if(j<16||sign>0)arc[i]=sign*run[j]
    }
    const at=16-rise,whole=Math.floor(at);
    const length=run[whole]+(at-whole)*(run[Math.min(16,whole+1)]-run[whole]);
    for(let j=0;j<=16;j++){
     const i=k+((16-j*sign)%32);
     span[i]=h;
     if(print){
      uv[2*i]=(128+side*108*Math.max(0,1-run[j]/length))/256;
      // Keep the wheel's two waistband lines below the sewn-in upper
      // torso and level across the centre rise.
      if(sku==='laserline-joggers'){
       const y=p[3*i+1];
       uv[2*i+1]=Math.max(.004,(1.065-(female?.103:.060)*smooth(y,.70,.84)-y)*240/256)
      }else uv[2*i+1]=(1.065-p[3*i+1])*240/256
     }
    }
   }
  }
  // Stitching and pockets follow the same arc as the underlying panel.
  for(let i=start+rows*32;i<(side<0?split:n);i++){
   const x=Math.abs(p[3*i]),h=p[3*i+1],front=p[3*i+2]>0;
   span[i]=h;
   let r=1,surface=0;
   while(r<rows-1&&span[start+32*r]>h)r++;
   const j=start+32*r,t=T.MathUtils.clamp((span[j-32]-h)/Math.max(.001,span[j-32]-span[j]),0,1);
   for(const k of [j-32,j]){
    const step=front?1:-1;
    let a=k+(front?6:26);
    while(a+step!==k+16&&Math.abs(p[3*(a+step)])<x)a+=step;
    const b=a+step,left=Math.abs(p[3*a]),u=T.MathUtils.clamp((x-left)/Math.max(.00001,Math.abs(p[3*b])-left),0,1);
    const f=k===j?t:1-t;
    arc[i]+=f*(arc[a]+(arc[b]-arc[a])*u);
    if(!front)surface+=f*(p[3*a+2]+(p[3*b+2]-p[3*a+2])*u);
    if(print){
     uv[2*i]=(k===j?uv[2*i]:0)+f*(uv[2*a]+(uv[2*b]-uv[2*a])*u);
     uv[2*i+1]=(1.065-h)*240/256
    }
   }
   // Lay the pocket and its bound edge against that same surface.
   // Keep the opening proud, tapering to a thin sewn seam below it.
   // Never modify shared catalogue data or the turned-under facing.
   if(p[3*i+2]<-.049&&h>.79&&h<.973){
    const lift=surface-p[3*i+2];
    if(lift>0&&lift<.025){
     fitted??=new Float32Array(n);
     fitted[i]=surface-Math.min(lift,.0008+.13*lift+.0016*smooth(h,.894,.939))
    }
   }
  }
 }
 return {uv,arc,span,fitted}
}
function garment(A,man,feet,female,item){
 if(A.swim)return A.swim.briefs(T,A,man,feet,female,panels745(A,false,false,item.sku,female));
 const high=item.shape36==='cutoffs'||item.shape36==='linen'||item.shape36==='romper',scallop=item.shape36==='scallop';
 const long=item.cut,{uv,arc,span,fitted}=panels745(A,long,(!item.owned108&&item.source==='vault')||item.sku==='laserline-joggers',item.sku,female);
 const n=A.pos.length/3,shade=new Float32Array(n),p=new Float32Array(n*3),ids=new Uint16Array(n*4),w=new Float32Array(n*4);
 const hips=man.skeleton.bones.findIndex(b=>b.name==='Hips');
 for(let i=0;i<n;i++){
  const x=A.pos[3*i],h=A.pos[3*i+1],z=fitted?.[i]||A.pos[3*i+2];
  const f=feet[+(x<-.00001)],hip=smooth(h,.836,1.004),turn=1-smooth(h,.712,.866);
  const y=(female?.624:.596)+(h-.656)*(female?.881:.942);
  const belt=smooth(h,item.cityBottom&&!female?.991:.94,1.042),s=(x<0?-1:1);
  p[3*i]=x*((female?.950:.968)-.157*belt)+s*.023*turn*smooth(Math.abs(x),0,.055);
  p[3*i+1]=y;
  const front=smooth(z,.031,.092);
  // Tuck the fly under the high waist between the blazer panels.
  const tuck=female&&item.shape36!=='romper'?front*(.059*smooth(h,item.cityBottom?.930:.885,item.cityBottom?.979:.956)*(1-smooth(Math.abs(x),0,.102))):0;
  p[3*i+2]=(female?-.016:-.033)+(female?.017:.005)*turn+z*((female?.98:.95)-.19*belt)-tuck;
  const [dz,dx,shadeValue]=crease703(x,h,z);p[3*i]+=dx;p[3*i+2]+=dz;shade[i]=shadeValue;
  // Rise vertices below the waistband have lower physical heights than
  // the edge of the same row. Weight both copies of the centre seam
  // to the pelvis, then ease gradually onto the inside of each thigh.
  // Keep a raised hem on the moving thigh instead of transferring
  // the inseam to the pelvis as it would be on a full-length panel.
  const release=high?smooth(span[i],.790,.879):scallop?smooth(span[i],.749,.865):1;
  const centreHold=release*(hip+(1-hip)*(1-smooth(Math.abs(x),0,.105))*smooth(span[i],.712,.905));
  // A high rear panel bridges the pelvis and the moving thigh.
  // Keep the yoke stable while the hem follows a raised knee.
  const yoke=high?.79*smooth(-z,.018,.084)*smooth(span[i],.766,.953):0;
  const pelvis=centreHold+(1-centreHold)*yoke;
  ids[4*i]=hips;ids[4*i+1]=f.up;w[4*i]=pelvis;w[4*i+1]=1-pelvis;
  if(long&&h>=.728){
   // The crotch is one floating gusset, even on cuts with duplicate
   // left and right UV seams. Both sides share the same three joints
   // at the centre, then smoothly release to their own thigh.
   const a=Math.abs(x),middle=1-smooth(a,.002,.084);
   const rise=smooth(h,.733,1.003),bridge=smooth(span[i],.717,.912);
   const seat=smooth(-z,.014,.103),outer=smooth(a,.108,.209);
   const panel=4*rise*(1-rise);
   const hold=rise+(1-rise)*middle*bridge*.83;
   const centre=hold+(1-hold)*middle*smooth(h,.728,.81)*.34;
   const share=.5*middle*(1-smooth(a,.005,.047))*smooth(h,.728,.772);
   const free=1-centre;
   ids[4*i+2]=feet[+(x>=-.00001)].up;
   w[4*i]=centre;w[4*i+1]=free*(1-share);w[4*i+2]=free*share;
   const room=panel*(1-middle*.83);
   p[3*i]+=s*room*.007*outer;
   p[3*i+2]+=room*(.004*front-.010*seat);
   p[3*i+1]-=.009*middle*panel*(1-seat)
  }
  if(long&&h<.728){
   trouserLeg(i,f,x,h,z,p,ids,w,shade);
   if(long==='joggers'||long==='sweats'){
    // Rest-space ribbing gathers the shell onto the elastic instead of
    // wrapping the shell down the shoe. Keep both turned edges intact.
    const pleat=.0041*Math.sin(arc[i]*.19+23*h)*smooth(h,.175,.203)*(1-smooth(h,.206,.284));
    p[3*i]+=pleat*(x-s*.118)*17;
    p[3*i+2]+=pleat*z*16;
    shade[i]*=1+pleat*29
   }else if(long==='baggy'){
    // Let loose denim break over the top of the shoe. Keep the ankle
    // opening clear of the opposite foot, even on the narrower stride.
    const side=smooth(Math.abs(x),.068,.147),v=h+.086*z;
    const fold=.0081*Math.sin(119*v+s*.57)*Math.exp(-(((h-.233)/.061)**2));
    p[3*i]+=s*fold*(side-.24);
    p[3*i+2]+=fold*(z-.012)*14;
    p[3*i+1]-=(.016*side+(item.shape36==='wide'?.027:0))*(1-smooth(h,.176,.302));
    shade[i]*=1+25*fold
   }
  }
 }
 const g=new T.BufferGeometry();
 for(const [name,a,k] of [['position',p,3],['cut703',A.pos,3],['shade706',shade,1],['uv',uv,2],['arc745',arc,1],['skinIndex',ids,4],['skinWeight',w,4],['dye34',A.dye34||new Uint8Array(n),1]])g.setAttribute(name,new T.BufferAttribute(a,k));
 g.setIndex(new T.BufferAttribute(A.idx,1));
 if(A.owned108)A.owned108.finish(g,A,item,female,feet);
 g.computeVertexNormals();
 if(female)waistNormals(g);
 return g
}
// Relief panels, rivets and pocket bags sit *between* the two 32-column
// shells. Reusing the plain jeans table here would join a pocket to the
// opposite leg. Collapse only in the source grids, keeping all openings,
// channel boundaries, thickness around the pockets and both ankle facings.
const coastLayouts=new Map();
function distantPockets(g,item,cut){
 const {position}=g.attributes,source=g.index.array;
 const work=item.shape36==='knee',short=!item.cut,loops=!!tier34(item);
 const key=[position.count,source.length,short,work,loops].join('/')+(cut?.owned108?'/'+item.sku:'');
 let layout=coastLayouts.get(key);
 if(!layout){
  const redirect=new Uint16Array(position.count);
  let start=0;
  function grid(n,m,rows,cols){
   let y=0;
   for(let j=0;j<n;j++){
    if(rows.includes(j))y=j;
    let x=0;
    for(let i=0;i<m;i++){
     if(cols.includes(i))x=i;
     redirect[start+j*m+i]=start+y*m+x
    }
   }
   start+=n*m
  }
  function patch(n,m,rows,cols){
   grid(n,m,rows,cols);
   // A second strip connects the perimeter of the patch to the facing.
   const end=start+4*(n+m-2);
   while(start<end){redirect[start]=start;start++}
  }
  const stud=()=>grid(8,10,[0,1,3,7],[0,2,4,6,8]);
  for(let side=0;side<2;side++){
   if(cut?.sport108){
    // Preserve both copies of the entire front and rear rise seam.
    grid(27,32,[0,3,6,7,8,9,10,11,12,13,14,17,18,20,22,24,25,26],[0,1,2,3,4,5,6,8,10,12,14,16,18,20,22,24,26,27,28,29,30,31]);continue
   }
   if(item.swim){grid(28,32,[0,1,4,7,8,10,12,14,17,19,21,22,24,25,27],Array.from({length:32},(_,k)=>k));continue}
   const rows=short?[0,3,6,7,8,10,12,14,16,18,20,22,24,25,27]:
    [0,3,6,7,8,10,12,15,18,21,24,26,29,31,33,35,37,39,41,43,44,45];
   // A single chord across the seat cuts through the shaped pocket
   // and turns the underside of the hem into a sharp corner. Retain
   // the intervening samples only on the curved part of these rows.
   const top=start;
   grid(short?28:46,32,rows,[0,3,6,8,10,12,14,16,18,20,22,24,26,29]);
   for(let j=3;j<=12;j++)for(let c=18;c<=28;c++){
    const i=top+32*j+c;
    redirect[i]=c>26?i-c+26:i
   }
   if(work){
    patch(12,17,[0,1,3,4,6,7,8,10,11],[0,2,4,6,8,10,12,14,16]);
    stud();stud()
   }
   for(let i=0;i<2;i++)grid(16,3,[0,3,6,9,12,15],[0,1,2]);
   if(loops){
    stud();patch(4,6,[0,1,2,3],[0,2,5]);stud()
   }
   if(side)patch(7,4,[0,2,4,6],[0,1,3]);
   grid(6,6,[0,1,2,4,5],[0,2,4,5]);
   patch(10,15,[0,2,4,6,7,8,9],[0,2,4,7,10,12,14]);
   if(work||short)stud()
  }
  // Retain both turns of the short waistband and the inner edge.
  if(cut?.owned108||item.swim&&position.count===1876)while(start<position.count){redirect[start]=start;start++}
  // If the authored pattern changes, keep the complete mesh.
  if(start!==position.count)return;
  const remap=new Int32Array(start).fill(-1),from=[],ids=[];
  for(let k=0;k<source.length;k+=3){
   const a=redirect[source[k]],b=redirect[source[k+1]],c=redirect[source[k+2]];
   if(a===b||b===c||a===c)continue;
   for(const i of [a,b,c]){
    if(remap[i]<0){remap[i]=from.length;from.push(i)}
    ids.push(remap[i])
   }
  }
  coastLayouts.set(key,layout={from,idx:new Uint16Array(ids)})
 }
 const {from,idx}=layout;
 for(const [name,attr] of Object.entries(g.attributes)){
  const n=attr.itemSize,a=new attr.array.constructor(n*from.length);
  let i=0;
  for(const k of from)for(let j=0;j<n;j++)a[i++]=attr.array[k*n+j];
  g.setAttribute(name,new T.BufferAttribute(a,n,attr.normalized))
 }
 g.setIndex(new T.BufferAttribute(idx,1))
}
// The moving shaft of a tall City shoe surrounds the lower shin. Tuck
// the turned hem into the shaft and release it toward the calf. A shared
// foot weight keeps the cuff inside when the foot rolls in a long stride.
function bootCuff(g,feet,female,cloth){
 const {position:p,skinIndex:ids,skinWeight:wt}=g.attributes;
 const scale=female?1.072:1.20;
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),h=y/scale;
  if(h>=.234)continue;
  const sign=x<0?-1:1,{ankle,forward,foot,leg}=feet[+(x<0)];
  const ramp=1-smooth(h,.15,.234);
  if(cloth){
   const rise=female?.014:-.005,side=sign*(female?.0038:.0066);
   const cx=ankle.x+rise*forward.x+side*forward.z;
   const cz=ankle.z+rise*forward.z-side*forward.x;
   const a=(x-ankle.x)*(female?.50:.56),b=(z-ankle.z+.006)*(female?.535:.59);
   p.setXYZ(i,x+ramp*(cx+a-x),y,z+ramp*(cz+b-z))
  }
  const amount=1-smooth(h,.147,.234);
  ids.setXYZW(i,foot,leg,0,0);wt.setXYZW(i,amount,1-amount,0,0)
 }
 if(cloth)g.computeVertexNormals()
}
function sharedFit(man,source,female,shod,data,tailor,item,A,boot){
 let group=cache.get(source);
 if(!group)cache.set(source,group=new Map());
 const key=(!item.city158&&item.cityBottom?item.shape36+'/'+tier34(item):item.sku)+'/'+(boot?'boot':Number(shod))+'/'+Number(!!tailor)+'/'+A.img.width;
 const saved=group.get(key);
 if(saved){saved.users++;return saved}
 const feet=['Left','Right'].map(s=>anchor(man,s));

 const tex=new T.Texture(A.img);tex.flipY=false;tex.anisotropy=4;tex.needsUpdate=true;
 const high=item.cityBottom&&['cutoffs','linen','romper'].includes(item.shape36);
 const savedFit={mask:bodyCut(source,feet,female,shod,item.cityBottom,item.owned108==='miniskirt'||item.owned108==='skirt'),legs:lower(data,feet,female,shod,high?null:item.shape36),cloth:A.maxi?A.maxi.skirt(A,man,female,!!tailor):garment(A,man,feet,female,item),tex,users:1};
 if(A.panel){
  A.mini.taperShorts(savedFit.cloth,female,savedFit.legs);
  savedFit.pleats=A.mini.boxPleat(A.panel,man,feet,female,!!tailor)
 }
 tailor?.(savedFit.legs,female?'female':'male','Calves703');
 if(A.capris108)A.owned108.capris(savedFit.legs,feet);
 else if(item.cut||A.maxi&&item.shape36==='maxi'){
  // Retain the actual ankle inside the turned cuff, clipping only calf
  // triangles that would otherwise be hidden inside the trouser leg.
  const g=savedFit.legs,attr=g.attributes.position,I=g.index.array,near=[];
  // Draw the hidden part of the ankle into the cuff. Its pivot still
  // follows the leg bone above the laces during toe-off and landing.
  for(let i=0;i<attr.count;i++){
   const x=attr.getX(i),y=attr.getY(i),z=attr.getZ(i);
   const {ankle}=feet[+(x<0)],k=(A.maxi?.17:.72)*smooth(y,ankle.y-.041,ankle.y+.054);
   attr.setXYZ(i,x+k*(ankle.x-x),y,z+k*(ankle.z-.006-z))
  }
  for(let i=0;i<I.length;i+=3)if(Math.min(attr.getY(I[i]),attr.getY(I[i+1]),attr.getY(I[i+2]))<(A.maxi?.413:female?.19:.174))near.push(I[i],I[i+1],I[i+2]);
  g.setIndex(near)
 }
 if(boot){
  if(!item.cut||A.maxi)bootCuff(savedFit.legs,feet,female,false);
  else{
   bootCuff(savedFit.cloth,feet,female,true);
   savedFit.legs.setIndex([]) // The ankle now lies wholly inside the cuff and boot.
  }
 }
 if(high||A.swim)sew(savedFit.cloth,savedFit.legs,female,A.swim);
 if(tailor&&A.owned108)distantPockets(savedFit.cloth,item,A);
 else if(tailor&&item.cityBottom&&['cutoffs','linen','romper','hybrid','wide','knee','chino','bikini','onepiece'].includes(item.shape36))distantPockets(savedFit.cloth,item);
 else if(!A.maxi&&(!(item.city158||item.starter159)||!['track','skinny','leggings'].includes(item.cut)))tailor?.(savedFit.cloth,female?'female':'male',item.cut==='sweats'?'joggers':item.cut||'cvtide');
 savedFit.forget=()=>group.delete(key);group.set(key,savedFit);return savedFit
}
// A tucked knee folds 140 degrees and the raised thigh almost reverses
// relative to the waistband. Preserve the cloth volume around each
// hinge after linear blend skinning. Reuse the current bone transforms,
// never move the limb, feet or registered pose.
function bend745(shader,long,female,printedSeat){
 // The 534-vertex shorts expose more of the waistband when folded.
 // Ease the artwork up to the woven trim as the panel opens.
 if(printedSeat)shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`
  #include <uv_vertex>
  #ifdef USE_MAP
  if(gathering>0.){
   float y=cut703.y;
   float opened=${printedSeat==='N009'?'max(18.,vMapUv.y*256.)':printedSeat==='N010'?'max(24.,vMapUv.y*256.)':'(y<.851?64.+(.765-y)*283.:39.662+(.851-y)*47.)'};
   if(gl_VertexID>=506)opened=${printedSeat==='N010'?'(gl_VertexID<520?21.:19.)':'(gl_VertexID<520?28.:26.)'};
   vMapUv.y=mix(vMapUv.y,opened/256.,gathering);
  }
  #endif`);

 if(printedSeat)shader.vertexShader='uniform float gathering;\n'+shader.vertexShader;
 shader.vertexShader=shader.vertexShader.replace('#include <skinning_vertex>',`
  #include <skinning_vertex>
  #ifdef USE_SKINNING
  {
   float h=cut703.y;
   mat3 X=mat3(bindMatrixInverse)*mat3(boneMatX)*mat3(bindMatrix);
   mat3 Y=mat3(bindMatrixInverse)*mat3(boneMatY)*mat3(bindMatrix);
   ${long?`
   if(h>=.728&&skinWeight.z>0.){
    mat3 Z=mat3(bindMatrixInverse)*mat3(boneMatZ)*mat3(bindMatrix);
    Y=Y*(1.-skinWeight.z/max(.00001,1.-skinWeight.x))+Z*(skinWeight.z/max(.00001,1.-skinWeight.x));
   }`:''}
   vec3 a=X[1],b=Y[1];
   float fold=smoothstep(.10,.94,-dot(a,b));
   ${long?`
   // Recover volume lost to linear skinning during abduction and lunges.
   // Push in the blended back normal and ease the inside crease into the fly.
   if(h>=.728){
    float t=1.-skinWeight.x;
    float tension=smoothstep(.025,.86,1.-dot(a,b))*4.*t*(1.-t);
    float flank=smoothstep(.038,.142,abs(cut703.x));
    float seat=smoothstep(.018,.096,-cut703.z);
    vec3 rear=mix(X[2],Y[2],t);
    rear/=max(.4,length(rear));
    transformed-=rear*tension*(.018*seat*(.52+.48*flank));
    transformed-=a*tension*(.012*(1.-flank));
    fold*=.56+.25*flank;
   }else{
    fold*=.64;
   }`:`
   // Undo the pitch and roll of the thigh at the free edge only.
   // The hem follows the leg again as the wearer lifts a knee.
   float fall=(1.-smoothstep(.697,.823,h))*smoothstep(.92,.994,b.y);
   vec3 centre=vec3(sign(position.x)*.128,position.y,-.008);
   transformed.y-=fall*(Y*(position-centre)).y;
   `}
   if(h>=.728&&fold>.001){
    float t=${long?'1.-skinWeight.x':'skinWeight.y'};
    float arc=4.*t*(1.-t)*fold;
    float outer=smoothstep(.105,.174,abs(cut703.x));
    float dz=position.z+${female?'.016':'.031'};
    float dy=position.y-${female?'.896':'.871'};
    vec3 front=X[2];
    ${printedSeat?'vec3 seatBase=transformed;':''}
    transformed+=arc*(front*mix(.043-.27*dy,.040,outer)+a*(.056+.38*dz+.060*outer*(1.-smoothstep(.01,.102,abs(dz)))));
    // Place the recovered leg in front of the side seam and tuck
    // the rear edge under the waistband rather than a hanging loop.
    float seat=(1.-smoothstep(.50,.94,t))*smoothstep(.08,.29,t);
    transformed+=fold*outer*seat*(-.020*X[0]*sign(cut703.x)+front*.028);
    ${printedSeat?`
    if(gathering>0.){
     // Open the folded side panel through the hip. The rows move along
     // a curved path from waistband to thigh instead of turning inside out.
     float tail=1.-smoothstep(-.115,-.009,dz);
     float lift=mix(.056+.38*dz,.049+.36*max(0.,dz),outer);
     float mid=smoothstep(.020,.110,abs(cut703.x))*(1.-smoothstep(-.025,.083,dz));
     vec3 side=X[0]*sign(cut703.x);
     vec3 liftSeat=arc*(front*(mix(.043-.27*dy,.020,outer)-.035*tail)+a*(lift+.050*tail)-side*.008*outer);
     liftSeat+=mid*arc*(a*(.49*dz+.010*smoothstep(.42,.89,t))-front*.49*dy);
     // Compress the waistband underneath the top. Keep the edge of
     // the tucked leg clear where the other knee crosses it.
     float high=1.-smoothstep(.941,1.06,h);
     float rise=(.23+.77*smoothstep(-.103,-.003,dz))*(1.-.82*smoothstep(.037,.119,dz));
     float band=fold*smoothstep(.841,.977,h);
     liftSeat+=band*(a*(.025+.058*high)*rise-front*dz*.11-X[0]*position.x*.079);
     float press=smoothstep(-.35,.19,dot(front,b))*(1.-smoothstep(.005,.097,dz))*smoothstep(.02,.174,abs(cut703.x));
     liftSeat+=arc*press*(side*.013-a*.012+front*.018);
     transformed=mix(transformed,seatBase+liftSeat,gathering);
    }`:''}
    float saddle=smoothstep(.734,.806,h)*(1.-smoothstep(.006,.126,abs(cut703.x)))*(1.-smoothstep(.808,.997,h));
    transformed+=fold*saddle*(a*.074+front*.049*(1.-smoothstep(-.117,-.022,cut703.z)));
    // Deep flexion pulls the shared crotch seam inward. Its midpoint
    // has almost no thigh weight and otherwise hangs below the seat.
    float join=smoothstep(.763,.814,h)*(1.-smoothstep(.832,.91,h));
    join*=(1.-smoothstep(.006,.045,abs(cut703.x)))*(1.-smoothstep(.008,.126,abs(cut703.z)));
    transformed+=a*.052*join*smoothstep(.10,.70,fold);
   }
   ${long?`
   if(h>.38&&h<.713&&fold>.001){
    float k=skinWeight.x;
    vec3 outDir=(b-a)/max(.001,length(b-a));
    float depth=position.z+${female?'.005':'.025'};
    float arc=4.*k*(1.-k)*fold;
    vec3 tangent=(a+b)/max(.001,length(a+b));
    float dy=h-.548;
    float rear=1.-smoothstep(-.057,.053,depth);
    float bound=1.-smoothstep(.055,.165,abs(dy));
    transformed+=outDir*(arc*(.025+.37*depth));
    transformed+=tangent*fold*bound*(.20+.19*rear)*dy;
   }`:`
   // Tuck the inside of the opening clear of the bent calf. The cut
   // rolls against the thigh at the knee instead of flaring straight out.
   if(h<.782&&fold>.001){
    float d=sign(cut703.x);
    float rear=1.-smoothstep(-.074,.047,cut703.z);
    float hem=fold*(1.-smoothstep(.66,.782,h));
    float dx=${female?'.004':'.014'}*d-.15*(position.x-.121*d);
    float dz=-.14*(position.z+${female?'.0':'.017'});
    transformed+=hem*(Y[0]*dx+b*(.008+.032*rear)+Y[2]*dz);
   }`}
  }
  #endif`)
}
// Three short distressed openings on each leg, matching the original
// starter design. The pale cross threads bridge the recess between
// rolled edges. Use the wearer's skin dye underneath, never a fixed swatch.
// Dimensions and every thread follow the bent surface in rest-space.
function denimOpenings(shader,far){
 shader.fragmentShader='uniform vec3 underDenim;\n'+shader.fragmentShader.replace('#include <metalnessmap_fragment>',`
  #include <metalnessmap_fragment>
  {
   vec3 panel=tailorRest*1000.;
   float zone=panel.y>545.?1.:panel.y>428.?2.:3.;
   float side=sign(panel.x);
   float x=abs(panel.x)-112.+side*(zone>2.5?11.:-6.)+6.*cos(zone*2.8);
   float line=zone==1.?588.:zone==2.?486.:362.;
   float size=zone==1.?47.:zone==2.?32.:38.;
   float t=x/size;
   float y=panel.y-line+side*(4.+3.9*zone)+4.1*(1.-t*t)+side*x*(zone==2.?-.08:.039);
   float px=clamp(fwidth(panel.y)+fwidth(panel.x),.4,11.);
   float crosswise=smoothstep(24.,47.,panel.z)*(1.-smoothstep(.83,1.05,abs(t)));
   float fringe=(1.-smoothstep(.6,1.06,abs(t)))*(zone==1.?9.:zone==2.?7.:5.4);
   float phase=side*2.44+zone*7.35;
   float edge=abs(y)-fringe+.97*sin(.32*x+phase)+.73*sin(.74*x+phase);
   float wear=1.-smoothstep(-.3,9.4,edge);
   float recess=1.-smoothstep(-px,px,edge);
   float fiber=.43;
   ${far?'':`
   float closeUp=1.-smoothstep(1.,6.,px);
   float tufts=sin(3.73*x+phase)*cos(.79*x+1.57*phase);
   edge+=tufts*2.8*closeUp;
   recess=1.-smoothstep(-px,px,edge);
   float strands=sin((y+.65*sin(.13*x+phase)+1.8*t*t)*1.77+phase);
   float fold=sin(y*8.+.32*x)*.08+sin(.84*y+phase)*.26;
   fiber=mix(.43,smoothstep(-.25,.44,strands+fold),closeUp);
   fiber*=1.-.65*closeUp*smoothstep(.45,.97,sin(.37*y+.1*phase));
   wear=clamp(wear-.29*tufts*closeUp,0.,1.)*(1.-smoothstep(5.,14.,edge));
   `}
   vec3 weft=mix(vec3(.75,.72,.65),diffuseColor.rgb,.19);
   vec3 inner=mix(.54*underDenim,weft,fiber)*(.73+.27*smoothstep(-1.,5.,-edge));
   float selvage=1.-smoothstep(.6,2.6+px,abs(edge-1.));
   vec3 faded=mix(diffuseColor.rgb,weft,.34*wear+.4*selvage);
   diffuseColor.rgb=mix(diffuseColor.rgb,mix(faded,inner,recess),crosswise);
  }`)
}

function textile(shared,item,female,far){
 const city=item.cityBottom,beach=item.shape36==='board'||item.shape36==='scallop',row={sku:item.sku,color:item.color};
 const x={slot:'bottom',t:[[],[]],e:{}};
 if(city)fit17({parts:[x]},plan17({city17:[row]}));
 else {
  const pigment=item.source==='classic'?new T.Color(item.color).convertLinearToSRGB().toArray():[1,1,1];
  x.t=[pigment,pigment];x.item34=item;
  x.city17={color:new T.Color(item.color).convertLinearToSRGB().toArray(),trim:pigment,id:0,slot:0}
 }
 const d=x.city17;
 const mat=coastOutfit('bottom',shared.tex,city?{WEAVE:1,CITY17:1}:item.dye?{WEAVE:1,VAULT_DYE21:1}:{WEAVE:1},T.DoubleSide,{
  lining516:{value:V(1,1,1)},glow516:{value:new Float32Array(4)},base:{value:V(...x.t[0])},accent:{value:V(...x.t[1])},
  cityColor:{value:V(...d.color)},cityContrast:{value:V(...d.trim)},cityCode:{value:new T.Vector2(d.id,d.slot)},bias:{value:0}
 },'uniform float bias; attribute vec3 cut703; void coastalPose(out vec3 p,out vec3 n){p=position;n=normal;}',fs);
 if(item.dye)mat.uniforms.vaultDye21={value:V(...item.dye.slice(1).match(/../g).map(pair=>parseInt(pair,16)/255))};
 const setup=mat.onBeforeCompile;
 if(item.sku==='bottom/ripped'||item.sku==='P007')mat.uniforms.underDenim={value:new T.Color(female?0xf4a483:0xef9d7f)};
 mat.onBeforeCompile=function(shader,r){
  setup.call(this,shader,r);
  shader.vertexShader=shader.vertexShader.replace('tailorRest=position;','tailorRest=cut703;cloth706=shade706;panel745=vec2(arc745,1000.*cut703.y);');
  shader.vertexShader='attribute float shade706;attribute float arc745;varying vec2 panel745;varying float cloth706;\n'+shader.vertexShader;
  shader.fragmentShader='varying vec2 panel745;varying float cloth706;\n'+shader.fragmentShader;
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
    ${female&&city&&!item.swim&&(!beach||item.sku==='cvtide')?`float join703=smoothstep(.782,.84,rest34.y)*(1.-smoothstep(.072,.123,abs(rest34.x)))*smoothstep(.01,.045,rest34.z)*(1.-step(.5,mask34));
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
  if(city){
   // Match the scale of the store's woven swatch. Rib-knit fleece is
   // cut on the straight grain, centred on each tapered leg.
   if(item.cut==='sweats'||item.cut==='joggers'){
    shader.fragmentShader=shader.fragmentShader.replace('vec2 weave=vec2(tailorRest.x+.67*tailorRest.z,tailorRest.y-.23*tailorRest.z);',`
     float ease=smoothstep(.17,.751,tailorRest.y);
     float knitX=(abs(tailorRest.x)-mix(.117,.104,ease))*mix(1.28,1.,ease);
     vec2 weave=vec2(knitX,tailorRest.y-.071*tailorRest.z);
    `).replace('vec2(1.44,1.81)','vec2(2.83,3.97)');
   }else if(!beach)shader.fragmentShader=shader.fragmentShader.replace('vec2(1.44,1.81)','vec2(3.12,3.97)')
  }
  if(city&&!item.cut){
   // Keep the stitching on the turned edge as it curves up into the
   // bound side slit. Indigo and linen hems have a plain lockstitch.
   const seam=item.swim?'.811+.004*t+.083*smoothstep(-1.,.93,t)':item.shape36==='scallop'?'.717+.004*t+.026*smoothstep(.08,.96,t)':beach||item.shape36==='hybrid'?'.677':'.779+.004*t';
   shader.fragmentShader=shader.fragmentShader
    .replace('float under703=1.-smoothstep(.002,.008,abs(y-.677));',`
     float t=clamp((x-.096)/.090,-1.,1.);
     float fold=y-(${seam});
     float under703=1.-smoothstep(.0015,.005,abs(fold));
     float needle=1.-smoothstep(.00035,.0011+fwidth(fold),abs(fold-.002));
     diffuseColor.rgb*=1.+.21*needle*(.64+.36*cos(1.7*panel745.x))*(1.-smoothstep(.001,.004,fwidth(fold)));
    `);
   if(!beach)shader.fragmentShader=shader.fragmentShader.replace('float stitch703=band703*smoothstep(.142,.177,x);','float stitch703=0.;')
  }
  if(item.cut){
   shader.fragmentShader=shader.fragmentShader
    .replace('float under703=1.-smoothstep(.002,.008,abs(y-.677));','float under703=0.;')
    .replace('float stitch703=band703*smoothstep(.142,.177,x);','float stitch703=0.;')
    .replace('float seam=stitch*side*step(.48,tailorRest.y)*step(tailorRest.y,1.33);','float seam=0.;')
    .replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
    {
     float u=panel745.x,v=panel745.y;
     float outseam=smoothstep(.108,.139,abs(tailorRest.x));
     float px=max(fwidth(u),fwidth(v));
     float seen=1.-smoothstep(2.5,10.,px);
     float thread=1.-smoothstep(.4,2.6,px);
     float row=outseam*(1.-smoothstep(.66,1.93,abs(abs(u-3.)-2.)));
     float turned=1.-smoothstep(.35,1.84,abs(v-178.));
     float crease=outseam*(1.-smoothstep(.57,2.93,abs(u+1.)));
     float edge=outseam*(1.-smoothstep(.63,4.1,abs(u-3.)));
     float stitches=row*mix(.76,1.,thread*sin(1.49*v));
     stitches+=turned*mix(.76,1.,thread*sin(1.49*u));
     diffuseColor.rgb*=1.+seen*(.13*edge-.26*crease-.12*turned);
     diffuseColor.rgb+=vec3(.13,.084,.045)*stitches*seen*.64;
     ${(item.cut==='joggers'||item.cut==='sweats')&&!far?`
     // The folded cuff is rib-knit, with a softer sheen than the
     // nylon outer fabric. Ease the fine knit out below pixel size.
     float rib=1.-smoothstep(176.,183.,v);
     float ribbing=.13*cos(1.90*u)*rib*(1.-smoothstep(.7,1.8,px));
     float lockstitch=(1.-smoothstep(.42,1.21,abs(v-174.)))*thread;
     diffuseColor.rgb*=1.+ribbing-.12*rib+.23*lockstitch*(.65+.35*cos(u*1.8));
     roughnessFactor=mix(.66,.91,rib);`:''}
    }`)
  }
  if(!item.swim)bend745(shader,!!item.cut,female,mat.uniforms.gathering&&item.sku);
  if(!item.swim&&city&&!item.cut&&!beach&&item.shape36!=='hybrid'){
   // Height alone cannot distinguish the lowered middle of the rise
   // from the turned edge of these short legs. Let the shared inseam
   // gather on a deep bend while the cuff continues to track the thigh.
   shader.vertexShader=shader.vertexShader.replace('if(h>=.728&&fold>.001){',`
    float join745=(1.-smoothstep(.003,.047,abs(cut703.x)))*(1.-smoothstep(.022,.082,abs(cut703.z)));
    ${female?'':`// Ease the high back rise beneath the shirt on the straighter hip.
    float waist745=fold*smoothstep(${far&&item.shape36!=='romper'?'.81,.945':'.85,.972'},h)*(1.-smoothstep(-.105,-.027,cut703.z));
    transformed+=X[2]*(${far&&item.shape36!=='romper'?'.022':'.009'}*waist745);`}
    fold*=mix(smoothstep(.789,.861,h),1.,join745);
    if(h>=.728&&fold>.001){`);
  }
  if(!far)textileRelief(shader,false,item.sku==='bottom/ripped'||!city&&item.cut==='baggy'?{...item,sku:'bottom/jeans',cut:'jeans'}:item);
  if(city&&!item.cut&&!beach)shader.fragmentShader=shader.fragmentShader.replace('-.98*tape-.79*hem','-.79*hem');
  if(mat.uniforms.underDenim)denimOpenings(shader,far)
 };
 mat.customProgramCacheKey=()=> 'island-tide703/'+Number(far)+'/'+Number(female)+'/'+Number(city)+'/'+(item.cut||'shorts')+'/'+(city&&item.sku!=='cvtide'?item.shape36:item.sku)+'/'+Number(!!item.dye);
 return {mat,tag:x.item34}
}
function waist(source,tag,female,city){
 // Keep the fused button, side folds and shading through the top hem.
 // Dye just the remaining dark-blue cloth between the jacket fronts.
 const mat=source.clone(),dye=new T.Color(tag.color);
 const key=source.customProgramCacheKey();
 mat.customProgramCacheKey=()=>key+(female?'/belt703f':city?'/beltCity':'/belt758m');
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
    ${!female&&city?`float hidden=(1.-smoothstep(.928,.947,seam703.y))*(1.-smoothstep(.002,.014,tex.g-tex.b));
    navy=max(navy,hidden*(1.-smoothstep(.018,.086,max(max(tex.r,tex.g),tex.b))));
    relief=mix(relief,.83+.29*smoothstep(.001,.034,tex.b),hidden);`:''}
    ${female?`relief=mix(.96,relief,smoothstep(.853,.94,seam703.y));`:''}
    diffuseColor.rgb=mix(tex,tint703*relief,navy);
   }${female?'':`
   // With other pants on, the torn hem of his first jeans is all that shows
   // inside the white shoe. Finish it as the shoe's own padded lining. The
   // olive heel and sole keep their color, and the full jeans never use this.
   if(seam703.y>.070 && seam703.y<.150){
    vec3 tex=diffuseColor.rgb;
    float light=dot(tex,vec3(.333));
    float olive=smoothstep(.012,.024,tex.g-tex.b)*step(tex.b,tex.r);
    float torn=(1.-smoothstep(.20,.34,light))*(1.-olive)*smoothstep(.070,.078,seam703.y);
    diffuseColor.rgb=mix(tex,vec3(.46,.445,.415)*(.93+.5*light),torn);
   }`}`)
 };
 return mat
}
// The shop emitter assumes an upright hanging garment. Use a few points
// from the posed side seams for its limits so the glow follows a seated
// or swimming wearer. The shared particles own no per-player geometry.
function followLights(mesh,points,long){
 const rows=long?[5,17,25,35,43]:[5,14,23],ends=[];
 for(const start of [0,(long?46:28)*32])for(const row of rows){
  for(const col of [8,16,24])ends.push(start+row*32+col)
 }
 const box=new T.Box3(),p=V(),u=points.material.uniforms;
 return ()=>{
  box.makeEmpty();
  for(const i of ends)box.expandByPoint(mesh.getVertexPosition(i,p));
  box.getCenter(u.mid34.value);box.getSize(u.span34.value).multiplyScalar(.54)
 }
}
export async function addShorts({man,group,body,signal,avatar,tailor,shod,far=false},item){
 if(entry[item?.sku]?.bundle36){
  const part=await import('./featured.js');signal?.throwIfAborted?.();
  return part.addShorts({man,group,body,signal,avatar,tailor,shod,far},item)
 }
 if(!['female','male'].includes(body)||!item)return null;
 // A full City catalog row also has a cut for shorts. Only actual
 // trouser cuts may hide the calves. Leave shared item rows intact.
 const row=entry[item.sku],shape=row?.shape36,swim=shape==='bikini'||shape==='onepiece';
 const archive=!!citySlot158(item.sku);
 const city=archive||row?.cloth36&&row.shop==='city'&&(row.slot==='bottom'||swim||shape==='romper')&&!row.retired36;
 if(city&&!archive)item={...row,cityBottom:true,swim,cut:row.parts36.bottom==='shorts'?undefined:row.parts36.bottom,color:/^#[a-f0-9]{6}$/i.test(item.color)?item.color:row.color};
 else if(!item.starter159&&!item.owned108&&item.cut&&item.cut!=='jeans'&&item.cut!=='chinos'&&item.cut!=='baggy'&&item.sku!=='laserline-joggers')item={...item,cut:undefined};
 let set=shape==='maxi'||shape==='tiered'||shape==='cover'?await import('./dresses.js'):null;
 let A;
 if(item.starter159){
  const pattern=await import('./starter-print159.js');
  ({A,item,set}=await pattern.trouser(item,signal,far));
  signal?.throwIfAborted?.()
 }else if(archive){
  const {bottom158}=await import('./city-archive-cloth158.js');
  ({A,item,set}=await bottom158(item));
  signal?.throwIfAborted?.()
 }else if(item.owned108){
  const pattern=await import('./owned-bottoms.js');
  signal?.throwIfAborted?.();
  A=await pattern.make(item,signal,far)
 }else if(swim)A={...catalogCut35('bottom','shorts',row),swim:await import('./swim.js')};
 else if(city)A=catalogCut35('bottom',row.parts36.bottom,row);
 else if(set){
  item=set.part(item,'bottom');
  const cut=catalogCut35('bottom',row.parts36.bottom,row);
  A=shape==='maxi'?{...cut,maxi:set}:{...catalogCut35('bottom','shorts'),panel:cut,mini:set}
 }else if(item.cut){
  A=catalogCut35('bottom',item.cut);
  if(item.source==='vault'||item.sku==='laserline-joggers'){
   const {pantsPrint736}=await import('../wardrobe.js');
   signal?.throwIfAborted?.();
   A=pantsPrint736(A,item.name,!far)
  }
 }else if(item.sku==='bottom/miniskirt'||item.sku==='bottom/skirt'){
  const [{skirtPanel},mini]=await Promise.all([import('../wardrobe.js'),import('./miniskirt.js')]);
  signal?.throwIfAborted?.();
  A={...catalogCut35('bottom','shorts'),panel:await skirtPanel(signal,item.sku==='bottom/skirt'),mini}
 }else if(item.source==='classic')A=catalogCut35('bottom','shorts');
 else if(item.source==='vault'){
  const {shortsPattern728}=await import('../wardrobe.js');
  signal?.throwIfAborted?.();
  A=await shortsPattern728(item.name,signal,!far)
 }else return null;
 const female=body==='female',data=(await anatomy())[+female];
 signal?.throwIfAborted?.();
 // The actor knows whether the original shoes were replaced. Keep
 // the old City lookup for an older actor already loaded in a tab.
 shod??=!!(group.getObjectByName('coveglow')||group.getObjectByName('pineslip'));
 const boot=shod&&group.children.some(o=>o.userData.item34?.tall158||o.userData.item34?.cut==='hightops'||o.name==='sandtrail');
 const source=man.geometry,material=man.material,shared=sharedFit(man,source,female,shod,data,tailor,item,A,boot);
 const objects=[];
 let closed=false,shirt,points;
 function dispose(){
  if(closed)return;closed=true;
  points?.material.dispose();
  for(const mesh of objects){mesh.removeFromParent();mesh.material.dispose();mesh.customDepthMaterial?.dispose()}
  if(man.geometry===shared.mask)man.geometry=source;
  if(man.material===shirt)man.material=material;
  shirt?.dispose();
  if(!--shared.users){shared.pleats?.dispose();shared.forget();releaseGarment(source,shared.mask);for(const v of [shared.legs,shared.cloth,shared.tex])v.dispose()}
 }
 function fit(name,g,m){
  const o=new T.SkinnedMesh(g,m);
  objects.push(o);o.name=name;o.bind(man.skeleton,man.bindMatrix);
  o.frustumCulled=false;o.castShadow=man.castShadow;o.receiveShadow=man.receiveShadow;
  man.parent.add(o);return o
 }
 try{
  const {mat,tag}=A.maxi?set.fabric(shared,item,female):textile(shared,item,female,far);
  const shorts=fit(set?item.sku+'/skirt':item.sku,shared.cloth,mat);shorts.userData.shorts728=true;
  shorts.userData.item34=tag;shorts.userData.sku=tag.sku;
  if(shared.pleats)A.mini.attach(fit,item,shared.pleats,far,shorts);
  A.owned108?.detail(shorts,item,far);
  if(item.starter159&&!A.maxi)A.finish159?.(mat,item);
  if(A.maxi)set.shadows(shorts);else if(city)finish34(mat,far||avatar?.light70?{...tag,noSparks34:true}:tag,'fabric',shorts);
  if(city)points=shorts.children.find(o=>o.userData.particles34);
  const lightBounds=points&&followLights(shorts,points,!!item.cut);
  const legs=fit('Calves703',shared.legs,new T.MeshStandardMaterial({vertexColors:true,roughness:.82}));
  // The folded calf meets the underside of the shorts in a deep seat.
  // Compress the soft rear surface toward the shin only in that pose.
  // Keep both joints, the exposed shin and the ankle in their original places.
  if(!A.maxi&&!item.cut){
   if(shared.cloth.attributes.position.count===534&&['N009','N010','N083','N087'].includes(item.sku))mat.uniforms.gathering={value:0};
   const seat=mat.uniforms.seated62={value:0};
   const program=()=>female?'short-seated63/f':'short-seated63/m';
   const shapeCalf=shader=>{
    shader.uniforms.seated62=seat;
    shader.vertexShader='uniform float seated62;\n'+shader.vertexShader.replace('#include <skinning_vertex>',`
     #include <skinning_vertex>
     #ifdef USE_SKINNING
     if(seated62>0.){
      float h=position.y-${female?'.035':'0.'};
      float depth=-position.z-${female?'.023':'.045'};
      float calf=smoothstep(.130,.250,h)*(1.-smoothstep(.364,.485,h));
      mat3 thigh=mat3(bindMatrixInverse)*mat3(boneMatX)*mat3(bindMatrix);
      mat3 shin=mat3(bindMatrixInverse)*mat3(boneMatY)*mat3(bindMatrix);
      float bend=smoothstep(.45,.76,-dot(thigh[1],shin[1]));
      float contact=calf*bend*smoothstep(0.,1.,seated62);
      transformed+=shin[2]*(.034*contact*smoothstep(-.044,.037,depth));
     }
     #endif`);
   };
   legs.material.onBeforeCompile=shapeCalf;
   legs.material.customProgramCacheKey=program;
   // The directional sun must see the same surface as the player.
   if(legs.castShadow){
    const depth=legs.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});
    depth.onBeforeCompile=shapeCalf;
    depth.customProgramCacheKey=program;
   }
  }
  // Preserve the baked ambient occlusion and knee coloration. Each wearer
  // owns the uniform. All users share the neutral leg geometry.
  const reference=new T.Color(female?0xf4a483:0xef9d7f);
  function setSkin(look){
   const dye=look?.skinColor,pigment=legs.material.color;
   if(mat.uniforms.underDenim)mat.uniforms.underDenim.value.set(/^#[a-f0-9]{6}$/i.test(dye)?dye:reference);
   if(typeof dye!=='string'||!/^#[a-f0-9]{6}$/i.test(dye)){pigment.setRGB(1,1,1);return}
   pigment.set(dye);
   pigment.r/=reference.r;pigment.g/=reference.g;pigment.b/=reference.b
  }
  setSkin(avatar?.island70);
  // The wheel design has dark rib fabric above its two bright tapes.
  const waistTag=item.sku==='laserline-joggers'?{color:'#080d28'}:item.dye?{color:item.dye}:tag;
  shirt=waist(material,waistTag,female,city);
  man.material=shirt;man.geometry=shared.mask;
  const calm=item.glow&&globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  function update({time=0,speed=0,action,progress=0,dt=0}={}){
   lightBounds?.();
   const ink=mat.uniforms.gathering;
   if(ink)ink.value=action==='sit'?smooth(progress,.23,.86):Math.max(0,ink.value-dt/.155);
   const seat=mat.uniforms.seated62;
   // Fade out across the pose transition, even on an interrupted sit.
   if(seat)seat.value=action==='sit'?1:Math.max(0,seat.value-dt/.155);
   if(!item.glow)return;
   const weight=Math.min(1,speed/5.3125),u=mat.uniforms.glow516.value;
   u[0]=item.glow;u[1]=calm?0:time+(item.owned108&&item.code516||Number(item.sku.slice(1)))*.041;
   u[2]=calm?0:weight*.62;u[3]=calm?0:action?.startsWith('jump')?1:weight*.4
  }
  return {dispose,layers:objects,setSkin,update:(!item.cut||item.glow||lightBounds)?update:null}
 }catch(e){dispose();throw e}
}
