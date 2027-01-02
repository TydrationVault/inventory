import {fabric158} from './city-archive-print158.js';
// City sundresses, tiered hems and camp-collar playsuits. Both halves
// use the dye and the precise repeat from the same rail entry.
import * as T from '../three.js?v=18a1fb25';
import {entry} from '../store-layout6817.js';
import {catalogCut35} from '../shared-tailor35.js';
import {displayCity19} from '../retail-fashion19.js';
import {releaseGarment} from './builds.js';
import {sleeve,fit,underlay,turnedEdges,finishCityTop} from './jacket.js';
import {anchorSkin,dress,farShell,bindSkin} from './short-sleeves.js';
import {sleevePrint} from './city-tops.js';
import {humanLine} from './human156.js';
import * as maxi from './maxi.js';
import * as mini from './miniskirt.js';

const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
export function part(row,slot){
 const stock=entry[row.sku],piece=maxi.part(row,slot);
 return {...stock,...piece,cut:null,shape36:stock.shape36,part34:slot,color:row.color||stock.color}
}

// Use arc length around the actual shaped gore for a constant flower
// repeat. Measure the mean radius with the folds filtered out. A flat
// projection widens the centre motifs and pinches them at the side.
export function skirt(A,man,female,far){
 const g=maxi.skirt(A,man,female,far);
 const p=g.attributes.position,ink=g.attributes.cut703,n=far?30:60;
 const step=2*Math.PI/n;
 for(let r=0;r<p.count;r+=n){
  let width=0,depth=0;
  for(let j=0;j<n;j++){
   width+=Math.sin(step*j)*p.getX(r+j)*2/n;
   depth+=Math.cos(step*j)*p.getZ(r+j)*2/n
  }
  for(let j=0;j<n;j++){
   const t=Math.asin(Math.sin(step*j));
   const arc=.5*(width+depth)*t+.25*(width-depth)*Math.sin(2*t);
   ink.setX(r+j,arc/(female?.947:.995))
  }
 }
 // Turn the lining over the upper calves as a second, inward
 // fold. The light-absorbing reverse encloses the thigh openings.
 if(A.maxi){
  const I=Array.from(g.index.array);
  let r=0;
  for(let i=n;i<p.count;i+=n)if(Math.abs(ink.getY(i)-.436)<Math.abs(ink.getY(r)-.436))r=i;
  for(const [name,a] of Object.entries(g.attributes)){
   const q=a.itemSize,arr=new a.array.constructor(a.array.length+3*n*q);
   arr.set(a.array);
   for(let j=0;j<3;j++)for(let i=0;i<n;i++){
    const k=(p.count+j*n+i)*q;
    arr.set(a.array.subarray((r+i)*q,(r+i+1)*q),k);
    if(name==='cut703')arr[k+1]=-j-ink.getY(r+i);
    if(name==='shade706')arr[k]=.34-.057*j
   }
   g.setAttribute(name,new T.BufferAttribute(arr,q,a.normalized))
  }
  for(let j=0;j<3;j++)for(let i=0;i<n;i++){
   const a=j?p.count+(j-1)*n:r,b=p.count+j*n,next=(i+1)%n;
   I.push(a+i,a+next,b+i,b+i,a+next,b+next)
  }
  g.setIndex(I)
 }
 g.userData.far=far;g.userData.female=female;
 const grain=g.attributes.cut703;
 if(grain.count>p.count){
  const lining=grain.clone();
  for(let j=p.count;j<grain.count;j++)lining.setY(j,.406-.032*Math.floor((j-p.count)/n));
  g.setAttribute('cutYard',lining)
 }else g.setAttribute('cutYard',grain);
 g.setAttribute('dye34',new T.BufferAttribute(new Uint8Array(g.attributes.position.count),1));
 g.deleteAttribute('uv');
 return g
}
export function taperShorts(g,female,legs){
 mini.taperShorts(g,female,legs);
 // Retain just the two closed bias-cut lining panels. Pocket bags,
 // rivets and belt carriers do not belong inside a sundress.
 const ink=g.attributes.cut703,panel=28*32;
 let split=panel;
 while(split<ink.count-panel&&!(ink.getX(split+7)>.001&&ink.getY(split+7)>1.03))split++;
 const sewn=i=>i<panel||(i>=split&&i<split+panel);
 const I=g.index.array,keep=[];
 for(let i=0;i<I.length;i+=3){
  if(sewn(I[i])&&sewn(I[i+1])&&sewn(I[i+2]))keep.push(I[i],I[i+1],I[i+2])
 }
 g.setIndex(keep);
 const p=g.attributes.position;
 for(let i=0;i<split+panel;i++){
  if(!sewn(i))continue;
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),mid=female?-.017:-.035;
  const center=(x<0?-1:1)*.104,low=smooth((.828-y)/.097);
  p.setX(i,x+.424*(low*center-x));
  p.setY(i,y+.032*smooth((.745-y)/.090));
  p.setZ(i,mid+(z-mid)*.52)
 }
 g.computeVertexNormals()
}
export function boxPleat(A,man,feet,female,far){
 const g=skirt(A,man,female,far);
 g.userData.regular=A.pos[A.pos.length-2]<.60;
 return g
}

// Swing the hem around the two moving thighs, keeping separate left
// and right supports and spanning the fabric between their tangents.
// The arcs run in the garment's own grain even as the hips twist.
const swinging=`
  float side=smoothstep(-.62,.62,u);
  float flexL=1.-dot(normalize(L[1].xyz),normalize(loL[1].xyz));
  float flexR=1.-dot(normalize(R[1].xyz),normalize(loR[1].xyz));
  float flex=mix(flexR,flexL,side);
  float pull=max(smoothstep(.031,.49,flex),.58*smoothstep(.06,.61,max(flexL,flexR)));
  float fold=smoothstep(.81,1.79,flex);
  float lift=1.-dot(up,normalize(L[1].xyz+R[1].xyz));
  float seat=smoothstep(1.,1.52,lift);
  float rear=1.-smoothstep(-.61,.61,v);
  float low=1.-smoothstep(.729,.968,h);
  float spring=smoothstep(.34,.711,min(dot(front,loL[1].xyz),dot(front,loR[1].xyz)));
  float culotte=mix(.28,.55+.242*fold,rear)-spring*(.056+.168*rear);
  float seam=position.y+pull*max(.0,.844-position.y)*culotte;
  float corner=clamp((abs(u)-.45)/.55,0.,1.);
  float arc=sqrt(max(0.,1.-corner*corner));
  vec3 A=(L*vec4(.110,seam,center,1.)).xyz;
  vec3 B=(R*vec4(-.110,seam,center,1.)).xyz;
  vec3 axis=mix(B,A,side);
  vec3 outward=normalize(mix(R[0].xyz,L[0].xyz,side)+.001*right);
  vec3 forward=normalize(mix(R[2].xyz,L[2].xyz,side)+.001*front);
  float ruffle=.006*cos(13.*angle+.14*sin(8.*h))+.002*sin(6.*angle-4.*h);
  float roll=.31*max(0.,length(vec2(position.x,1.42*(position.z-center)))-.213);
  float radius=.113+ruffle+roll;
  vec3 shell=axis+outward*sign(u)*corner*radius;
  shell+=forward*sign(v)*arc*(radius+.009-pull*rear*(.027+.031*fold));
  float sag=4.*low*(1.-low);
  shell.y-=(1.-smoothstep(.04,.49,abs(u)))*(.058*seat+.031*pull);
  vec3 swing=mix(base,shell,low)+radial*sag*(.014+.007*lift);
  float weight=smoothstep(.0,.156,lift+.42*pull+.33*abs(dot(up,L[1].xyz-R[1].xyz)));
  transformed=mix(base+radial*low*.023,swing,weight);
`;

// In a long skirt the panel moves with the hem, not with a rotating
// shin. Give a lifted knee or trailing heel its own support line.
const flowing=`
  vec3 kneeL=(L*vec4(.111,.527,center,1.)).xyz;
  vec3 kneeR=(R*vec4(-.111,.527,center,1.)).xyz;
  vec3 toeL=(loL*vec4(.104,.112,center,1.)).xyz;
  vec3 toeR=(loR*vec4(-.104,.112,center,1.)).xyz;
  vec3 core=(hip*vec4(0.,position.y,center,1.)).xyz;
  vec3 belt=(hip*vec4(0.,.967,center,1.)).xyz;
  float width=length(base-core);
  float support=width;
  float lift=1.-dot(up,normalize(L[1].xyz+R[1].xyz));
  float seat=smoothstep(.952,1.35,lift),ride=smoothstep(.15,.69,lift);
  float down=1.-smoothstep(.218,.627,h);
  float gathered=0.;
  for(int j=0;j<2;j++){
    vec3 knee=j==0?kneeL:kneeR;
    vec3 foot=j==0?toeL:toeR;
    float hk=dot(knee-core,up),hf=dot(foot-core,up);
    float band=dot(belt-core,up);
    float advance=clamp(band/max(.061,band-hk),0.,1.);
    float shin=smoothstep(-.133,max(.16,hk-hf),hk);
    float rear=smoothstep(-.05,.67,dot(normalize(foot-knee),radial));
    float heel=smoothstep(-.253,.145,hf-hk);
    vec3 contact=mix(mix(belt,knee,advance),foot,shin*(1.-heel));
    float leg=dot(contact-core,radial)+.107;
    support=max(support,leg);
    float raise=max(.0,dot(foot-belt,up)+.706);
    gathered=max(gathered,min(.493,raise*.88+.081*heel)*rear);
  }
  float below=1.-smoothstep(.789,1.022,h);
  // The leading leg pushes the fore panel away along its grain.
  // Retain the crosswise spacing of the floral repeats through a stride.
  transformed=base+(front*v+right*u*.139)*below*(support-width);
  float flex=1.-smoothstep(.168,.949,h);
  transformed+=up*flex*gathered;
  float spring=smoothstep(.31,.705,min(dot(front,loL[1].xyz),dot(front,loR[1].xyz)));
  if(spring>.0){
    // In a two-footed leap the skirt sweeps forward under both
    // knees. Let the back edge lift free of the ascending heels.
    float side=smoothstep(-.78,.78,u);
    vec3 knee=mix(kneeR,kneeL,side);
    float ahead=smoothstep(-.83,.76,v);
    float wave=.006*cos(13.*angle-.36*sin(h*7.));
    vec3 rim=knee+right*u*(.154+wave)+front*v*(.181+wave);
    rim+=up*(.065-.349*ahead+wave);
    vec3 start=base+up*(.956-position.y);
    vec3 arc=knee+right*u*(.126+wave)+front*v*(.127+wave);
    arc+=up*(.181-.159*ahead+wave);
    arc-=front*(1.-ahead)*.223;
    float t=clamp((1.047-h)/.849,.0,1.);
    vec3 flying=mix(start,rim,t)+4.*t*(1.-t)*(arc-.5*(start+rim));
    transformed=mix(transformed,flying,spring*(1.-smoothstep(.838,1.047,h)));
  }
  if(ride>.0){
    float side=smoothstep(-.73,.73,u);
    float ahead=smoothstep(-.74,.78,v);
    float inset=1.-smoothstep(.07,.88,abs(u));
    float ripple=.008*cos(12.*angle+.41*sin(h*8.))+.004*sin(7.*angle+4.*h);
    vec3 knee=mix(kneeR,kneeL,side);
    vec3 toe=mix(toeR,toeL,side);
    float t=clamp((1.017-h)/.811,.0,1.);
    float curve=4.*t*(1.-t);
    vec3 start=base+up*(.947-position.y);
    vec3 ridge=knee+right*u*(.124+ripple)+front*v*(.111+ripple);
    ridge+=up*(.151*max(v,.0)+.027-.05*inset+ripple);
    ridge-=front*(1.-ahead)*.347;
    ridge-=up*(1.-ahead)*.147;
    vec3 hem=toe+right*u*(.151+ripple)+front*v*(.157+ripple);
    hem+=front*(.025+.425*ahead*dot(knee-toe,front));
    hem+=up*(.073+.049*ahead+ripple-.036*inset);
    vec3 rideDrape=mix(start,hem,t)+curve*(ridge-.5*(start+hem));
    float tail=1.-smoothstep(.807,1.048,h);
    rideDrape=mix(base,rideDrape,tail);
    transformed=mix(transformed,rideDrape,ride);
    if(seat>.0){
      vec3 toes=.5*(toeL+toeR);
      // The back panel falls behind the folded legs. It has to pass
      // under both forearms when the wearer braces on the ground.
      float rear=1.-smoothstep(-.72,.125,v);
      vec3 lap=knee+vec3(u*(.109+ripple),.074-.048*inset+ripple,v*(.132+ripple));
      float seatDepth=min(toes.z-.177,belt.z-.055);
      vec3 back=vec3(belt.x*.51+toes.x*.49+u*(.242+ripple),
           max(.102,belt.y-.187)+.031*u*u+ripple,seatDepth+.076*u*u+ripple);
      lap=mix(lap,back,rear);
      vec3 floorLine=vec3(toes.x+u*(.336+ripple),.013+.004*v+.52*ripple,
                    toes.z+.061+v*(.355+ripple));
      vec3 pooled=mix(start,floorLine,t)+curve*(lap-.5*(start+floorLine));
      pooled.x+=.058*u*down*(1.-down);
      pooled.z+=.11*v*down*(1.-down);
      pooled=mix(base,pooled,tail);
      pooled.y=max(pooled.y,.009+.53*ripple);
      transformed=mix(transformed,pooled,seat);
    }
  }
  if(hemGrain.y<.0){
   vec3 l=(loL*vec4(.107,.343,center,1.)).xyz;
   vec3 r=(loR*vec4(-.107,.343,center,1.)).xyz;
   vec3 axis=mix(r,l,smoothstep(-.079,.079,dot(radial,l-r)));
   float strip=ceil(-hemGrain.y);
   vec3 inside=strip<2.?mix(transformed,axis,.46):strip<3.?axis:mix(l,r,.5);
   inside+=up*(strip<2.?.038:.009);
   transformed=inside;
  }
`;

function pose(shader,g,full){
 const {shin,female}=g.userData;
 shader.vertexShader='attribute vec3 hemGrain;\n'+shader.vertexShader.replace('#include <skinning_vertex>',`
  #include <skinning_vertex>
  #ifdef USE_SKINNING
  {
   mat4 hip=bindMatrixInverse*boneMatX*bindMatrix;
   mat4 L=bindMatrixInverse*boneMatY*bindMatrix;
   mat4 R=bindMatrixInverse*boneMatZ*bindMatrix;
   mat4 loL=bindMatrixInverse*boneMatW*bindMatrix;
   mat4 loR=bindMatrixInverse*getBoneMatrix(float(${shin}))*bindMatrix;
   vec3 up=normalize(hip[1].xyz),front=normalize(hip[2].xyz),right=normalize(hip[0].xyz);
   float center=${female?'-.015':'-.032'};
   float angle=atan(position.x,1.42*(position.z-center));
   float u=sin(angle),v=cos(angle),h=fract(max(0.,-hemGrain.y))+max(0.,hemGrain.y);
   vec3 radial=normalize(right*u+front*v);
   vec3 base=(hip*vec4(position,1.)).xyz;
   ${full?flowing:swinging}
  }
  #endif`)
}
export function fabric(shared,item){
 const mat=new T.MeshStandardMaterial({color:item.color,roughness:.87,side:T.DoubleSide});
 mat.uniforms={};
 return {mat,tag:item}
}
function finish(mesh,item,full){
 const g=mesh.geometry,{far,female,shin}=g.userData;
 g.setAttribute('hemGrain',g.attributes.cut703);
 if(item.starter159){
  const mat=mesh.material;
  mat.customProgramCacheKey=()=>item.starter159+'/'+Number(female)+'/'+shin;
  mat.onBeforeCompile=s=>{
   s.vertexShader='attribute vec3 cut703; varying vec3 hemPosition;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n hemPosition=cut703;');
   s.fragmentShader='varying vec3 hemPosition;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    float h=hemPosition.y;
    float edge=abs(h-${item.starter159==='dress'?'.514':'.209'});
    float thread=1.-smoothstep(.00045,.0012+fwidth(h),abs(edge-.006));
    diffuseColor.rgb*=.98+.13*thread-.19*(1.-smoothstep(.001,.003,abs(h-1.032)));
   `)
  };
 }else if(item.city158)fabric158(mesh.material,item,'bottom');
 else{
 const stock=displayCity19(item.sku,item.color),parts=[];
 stock.traverse(o=>{if(o.isMesh)parts.push(o)});
 mesh.material.onBeforeCompile=parts[1].material.onBeforeCompile;
 mesh.material.customProgramCacheKey=()=> (full?'maxi':'pleats')+'/'+Number(female)+'/'+shin;
 for(const m of parts){m.geometry.dispose();m.material.dispose()}
 }
 const mat=item.starter159?mesh.material:finishCityTop(mesh,{...item,noSparks34:true},far,true,female);
 const setup=mat.onBeforeCompile;
 mat.onBeforeCompile=function(s,r){setup.call(this,s,r);pose(s,g,full)};
 if(mesh.castShadow){
  const depth=mesh.customDepthMaterial??=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide});
  depth.customProgramCacheKey=()=>mat.customProgramCacheKey()+'/depth';
  depth.onBeforeCompile=s=>pose(s,g,full)
 }
}
export function shadows(mesh){finish(mesh,mesh.userData.item34,true)}
export function attach(fitMesh,item,g,far,liner){
 let outer;
 mini.attach((name,geometry,mat)=>{
  outer=fitMesh(name,geometry,mat);
  outer.userData.sku=item.sku;outer.userData.item34=item;
  return outer
 },item,g,far,liner);
 // Keep the stretch lining close to the bridged seat, including
 // through a full hip bend on a cycle. The seam lies in shadow.
 function tuck(s) {
  s.vertexShader=s.vertexShader.replace('#include <project_vertex>',`
   #ifdef USE_SKINNING
    {
     mat4 a=bindMatrixInverse*boneMatX*bindMatrix;
     mat4 b=bindMatrixInverse*boneMatY*bindMatrix;
     float t=smoothstep(.652,.831,position.y);
     float side=sign(position.x);
     vec3 axis=(b*vec4(.108*side,.703,-.014,1.)).xyz;
     vec3 hip=(a*vec4(.065*side,.894,-.021,1.)).xyz;
     float bend=smoothstep(.074,.841,1.-dot(a[1].xyz,b[1].xyz));
     transformed=mix(transformed,mix(axis,hip,t),.46*bend);
    }
   #endif
   #include <project_vertex>`)
 }
 for(const material of [liner.material,liner.customDepthMaterial])if(material){
  const setup=material.onBeforeCompile,key=material.customProgramCacheKey();
  material.customProgramCacheKey=()=>key+'/sundress-lining/'+item.shape36;
  material.onBeforeCompile=function(s,r){
   setup.call(this,s,r);tuck(s);
   if(this===liner.material)s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',
    'outgoingLight*='+(item.shape36==='cover'?'.225':'.52')+';\n#include <opaque_fragment>')
  }
 }
 finish(outer,item,false)
}

// The gathered band's upper edge and the final bodice seam share
// a single hip anchor. Ease the cloth to its ellipsoidal cross section
// and continue the turned facing just inside the band as the wearer bends.
export function waist(g,female,romper,first,pelvis,span=romper?1088:532){
 const {position:p,cutYard:ink,skinIndex:ids,skinWeight:w}=g.attributes;
 const mid=female?-.016:-.033;
 const high=romper?(female?1.003:1.001):female?.971:1.015;
 const width=romper?(female?.126:.129):female?.144:.155;
 const depth=romper?(female?.078:.076):.106;
 for(let i=0;i<p.count;i++){
  if(i>=first&&i<first+span)continue;
  let x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  const pull=smooth((1.201-y)/.192);
  x*=1-pull*(romper?.171:female?.091:.147);
  z=mid+(z-mid)*(1-pull*(romper?.201:.122));
  const join=smooth((high+.123-y)/.12);
  if(join){
   const inset=smooth((high+.006-y)/.043);
   const length=Math.hypot(x/width,(z-mid)/depth);
   const scale=1+join*((1-.064*inset)/Math.max(.44,length)-1);
   x*=scale;z=mid+(z-mid)*scale;
   w.setXYZW(i,w.getX(i)*(1-join),w.getY(i)*(1-join),w.getZ(i)*(1-join),w.getW(i)*(1-join)+join);
   ids.setW(i,pelvis)
  }
  p.setXYZ(i,x,y,z);
  if(!romper){
   const theta=Math.atan2(x/width,Math.abs(z-mid)/depth);
   const arc=.5*(width+depth)*theta+.25*(width-depth)*Math.sin(2*theta);
   const grain=join*arc+(1-join)*.206*Math.asin(T.MathUtils.clamp(x/.211,-1,1));
   const length=female?.947:.995;
   ink.setXY(i,grain/length,1.064+(y-high)/length)
  }
 }
 g.computeVertexNormals()
}

// In the cross-legged ground seat the upper end of the calf extension
// is entirely concealed. Tuck only that overlap into the slip, keeping
// the actual ankle, shoe and every animated joint in its original pose.
function liningOverlap(man){
 const legs=man.parent.children.find(m=>m.name==='Calves703'&&m.skeleton===man.skeleton);
 if(!legs)return;
 const [hips,left,right]=['Hips','LeftUpLeg','RightUpLeg'].map(k=>man.skeleton.bones.findIndex(b=>b.name===k));
 if(legs.castShadow)legs.customDepthMaterial??=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});
 for(const mat of [legs.material,legs.customDepthMaterial])if(mat){
  const setup=mat.onBeforeCompile,key=mat.customProgramCacheKey();
  mat.customProgramCacheKey=()=>key+'/maxi-lining/'+hips+'/'+left+'/'+right;
  mat.onBeforeCompile=function(s,r){
   setup.call(this,s,r);
   s.vertexShader=s.vertexShader.replace('#include <skinning_vertex>',`
    #include <skinning_vertex>
    #ifdef USE_SKINNING
    if(position.y>.187){
     mat4 hip=bindMatrixInverse*getBoneMatrix(float(${hips}))*bindMatrix;
     mat4 a=bindMatrixInverse*getBoneMatrix(float(${left}))*bindMatrix;
     mat4 b=bindMatrixInverse*getBoneMatrix(float(${right}))*bindMatrix;
     float seated=smoothstep(.952,1.35,1.-dot(normalize(hip[1].xyz),normalize(a[1].xyz+b[1].xyz)));
     float hide=smoothstep(.187,.324,position.y);
     vec3 overlap=(bindMatrixInverse*boneMatY*bindMatrix*vec4(sign(position.x)*.109,.182,-.014,1.)).xyz;
     transformed=mix(transformed,overlap,.94*hide*seated);
    }
    #endif`)
  }
 }
}

export async function addDress({man,body,far,signal,avatar,pause124},item){
 const row=entry[item?.sku];
 if(row?.department33!=='wdresses')return null;
 signal?.throwIfAborted?.();
 const female=body==='female',romper=row.shape36==='romper';
 const source=man.geometry,sk=man.skeleton,arms=[1,-1].map(sign=>sleeve(T,sk,female,sign));
 const color=item.color||row.color,meta={...row,color,part34:'top'};
 const short=romper?'tee':'tank';
 const anchor=await anchorSkin(T,body,sk,arms,short,far,signal,true,row.cut,pause124);
 if(!romper){
  // The inner underarm row is shared with the shoulder. Recess
  // the hidden chest side while retaining the raised arm contour.
  const {position:p,skinIndex:ids}=anchor.attributes;
  const spine=sk.bones.findIndex(b=>b.name==='Spine');
  for(let i=0;i<p.count;i++)if(ids.getX(i)===spine&&anchor.attributes.skinWeight.getX(i)>.025&&Math.abs(p.getX(i))<.152){
   const x=p.getX(i),y=p.getY(i);
   const f=smooth(((female?1.291:1.386)-y)/.095)*smooth((Math.abs(x)-.067)/.045);
   const side=female?smooth((1.261-y)/.058)*smooth((Math.abs(x)-.076)/.032):0;
   const crease=female?smooth((1.316-y)/.067)*smooth((.149-Math.abs(x))/.024)*smooth((Math.abs(x)-.065)/.044):0;
   p.setX(i,x*(1-.115*f-.26*side-.090*crease));
   p.setZ(i,p.getZ(i)-side*.27*(p.getZ(i)+.02))
  }
 }
 signal?.throwIfAborted?.();
 const sample=displayCity19(row.sku,color),layers=[];
 sample.traverse(o=>{if(o.isMesh)layers.push(o)});
 const [top,bottom]=layers,g=top.geometry;
 bottom.geometry.dispose();bottom.material.dispose();
 const A=catalogCut35('top',row.cut,row);
 const first=1872+(romper?430:0);
 fit(T,g,A,sk,female,arms,true,!romper,romper,false,short);
 // Grade the collared playsuit like the men's camp shirt before
 // gathering the bodice. Keep the collar and shared hip seam intact.
 if(romper&&!female)humanLine(T,g,sk,{first,span:544,short,tail:true});
 const shirt=new T.SkinnedMesh(g,top.material);
 shirt.name=row.sku;shirt.userData.item34=meta;shirt.userData.sku=row.sku;
 shirt.bind(sk,man.bindMatrix);shirt.frustumCulled=false;
 shirt.castShadow=man.castShadow;shirt.receiveShadow=man.receiveShadow;
 const mat=finishCityTop(shirt,meta,far,avatar.light70,female);
 if(row.shape36==='maxi')liningOverlap(man);
 if(romper)sleevePrint(T,g,mat,544,first);
 else dress(T,g,short,female,mat,far,true);
 waist(g,female,romper,first,sk.bones.findIndex(b=>b.name==='Hips'));
 if(far)farShell(g,row.cut,romper);
 const lining=underlay(T,source,female,arms,true,!romper,sk,far,romper,short);
 man.geometry=lining;man.add(shirt);
 const seam=turnedEdges(T,man,female,avatar.island70,false,!female&&!romper);
 const skin=bindSkin(T,anchor,man,female,avatar.island70);
 return {layers:[shirt,skin.mesh],shell:g,
  setSkin(look){seam.setSkin(look);skin.setSkin(look)},
  dispose(){
   skin.dispose();seam.dispose?.();man.geometry=source;
   shirt.removeFromParent();g.dispose();mat.dispose();releaseGarment(source,lining)
  }}
}
