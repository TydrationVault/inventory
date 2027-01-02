import * as T from '../three.js?v=18a1fb25';
const smooth=T.MathUtils.smoothstep;
// Opaque stretch lining inside the skirt. The joined seat remains
// covered as the thighs move apart. Keep the turned hem above the edge.
export function taperShorts(g,female,calves) {
 const {position:p,cut703:q}=g.attributes;
 for(let i=0;i<p.count;i++){
  const h=q.getY(i),s=Math.sign(q.getX(i)),x=p.getX(i),z=p.getZ(i);
  const low=1-smooth(h,.730,.898),c=female?-.016:-.033;
  const axis=.111*s*low;
  const edge=1-smooth(h,.706,.847);
  const target=(female?.658:.655);
  const dz=(z-c)*(.662+.173*low);
  const width=axis+.79*(x-axis);
  const up=target+.79*(h-.656);
  p.setXYZ(i,width,p.getY(i)*(1-edge)+edge*up,c+dz);
 }
 g.computeVertexNormals();
 // Extend the skin smoothly into the liner and tuck its open edge
 // into the centre of the thigh as the knee folds.
 const leg=calves.attributes.position;
 for(let i=0;i<leg.count;i++){
  const x=leg.getX(i),y=leg.getY(i),z=leg.getZ(i);
  if(y<.549)continue;
  const shift=smooth(y,.552,.653),tuck=.315*smooth(y,.574,.647);
  leg.setXYZ(i,x+tuck*(Math.sign(x)*.112-x),y+.062*shift,z+tuck*((female?.012:-.01)-z))
 }
}
// The classic garment has a boxed hem, eight horizontal panels, a
// double waist and belt details. Keep its contour and both edge rolls,
// fitting the side gores and sewing a dozen release pleats around the hem.
export function boxPleat(A,man,feet,female,far){
 // The knee-length starter has nine rolling folds sampled on 36
 // columns. Preserve that source hem instead of stretching the mini.
 const src=A.pos,regular=src.length===496*3&&A.idx.length===2088;
 const cols=regular?36:32;
 if(!regular&&(src.length!==460*3||A.idx.length!==1944))throw Error('Unrecognised skirt cut');
 const hips=man.skeleton.bones.findIndex(b=>b.name==='Hips');
 const sample=(j,k)=>src[3*j+k];
 const p=[],ids=[],weights=[],cut=[],shade=[],faces=[];
 const rows=[0,1,4,6,7,8,9,10,11].map(i=>i*cols);
 const turns=far?1:3,step=far?1:4,count=cols*step;
 function vertex(x,h,z,band){
  const height=h;
  // Keep the same seated support zones around pelvis and thigh while
  // allowing the original 14 cm extra length to pass toward the knees.
  if(regular)h+=.1408*(1-smooth(h,.578,.872));
  const a=Math.atan2(x,z*1.37),lower=1-smooth(h,.83,.957);

  const lift=smooth(h,.925,1.049),width=(female?.98:1.016)-lift*.15;
  const f=1-smooth(h,.722,.888),ease=smooth(h,.784,.879);
  const fold=8*a+.9*(h-.705)*Math.sin(2*a);
  const q=Math.cos(regular?9*a:fold*1.5),lap=smooth(q,-.89,-.32);
  const groove=(1.-smooth(q,-.997,-.08))*lower;
  const wave=.0031*Math.sin(3*a+1.2)*lower+.0017*Math.cos(11*a+2.7*h)*(regular?1:lower);
  const depth=(lower*(.011*lap-.006*groove)*(regular?.52:1)+wave)*(.7+.30*f);
  const X=x*(width+.043*f-.045*ease)+Math.sin(a)*depth;
  const Y=(female?.624:.596)+(h-.656)*(female?.881:.942)-.032*f+wave*1.56-(h-height)*.825;
  const Z=(female?-.016:-.033)+z*(1.145-.18*lift-.165*ease)+Math.cos(a)*depth;
  p.push(X,Y,Z);
  ids.push(hips,feet[0].up,feet[1].up,feet[0].leg);weights.push(1,0,0,0);
  cut.push(x,h,z);shade.push((1-.27*groove-.11*band)*(1.+wave*14))
 }
 function panel(a,b,t,band){
  for(let j=0;j<count;j++){
   const u=j/step,k=Math.floor(u),next=(k+1)%cols,f=u-k;
   const blend=m=>(1-t)*((1-f)*sample(a+k,m)+f*sample(a+next,m))+t*((1-f)*sample(b+k,m)+f*sample(b+next,m));
   if(regular){
    // Tangent-continuous interpolation over the exact rolled pleat profile.
    const cubic=(r,m)=>{
     const x=sample(r+(k+cols-1)%cols,m),y=sample(r+k,m),z=sample(r+next,m),w=sample(r+(k+2)%cols,m);
     return y+.5*f*(z-x+f*(2*x-5*y+4*z-w+f*(3*(y-z)+w-x)))
    };
    const curve=m=>(1-t)*cubic(a,m)+t*cubic(b,m);
    vertex(curve(0),blend(1),curve(2),band)
   }else vertex(blend(0),blend(1),blend(2),band)
  }
 }
 let rings=0;
 panel(0,0,0,1);rings++;
 for(let i=1;i<rows.length;i++){
  const r=i>=4?turns:1;
  for(let j=1;j<=r;j++){panel(rows[i-1],rows[i],j/r,i===1||i===7&&j===r?.84:0);rings++}
 }
 for(let row=0;row<rings-1;row++)for(let i=0;i<count;i++){
  const k=count*row+i,next=count*row+(i+1)%count;
  faces.push(k,next,k+count,k+count,next,next+count)
 }
 const g=new T.BufferGeometry();g.userData.shin=feet[1].leg;g.userData.regular=regular;
 for(const [name,v,n] of [['position',p,3],['cut703',cut,3],['shade706',shade,1],['skinWeight',weights,4]])g.setAttribute(name,new T.BufferAttribute(new Float32Array(v),n));
 g.setAttribute('skinIndex',new T.BufferAttribute(new Uint16Array(ids),4));
 g.setIndex(faces);g.computeVertexNormals();
 return g
}
// The panel at the front of a stride follows the leading leg. The rear
// follows the other leg. Blend the side gores between them and preserve
// the upper waistband attachment to the pelvis.
function skirtPose(shader,shin,regular){
 shader.vertexShader='attribute vec3 cut703;attribute float shade706;varying vec3 panelMini;varying float weaveMini;\n'+shader.vertexShader
 .replace('#include <skinning_vertex>',`
  #include <skinning_vertex>
  panelMini=cut703;weaveMini=shade706;
  #ifdef USE_SKINNING
   mat4 hip=bindMatrixInverse*boneMatX*bindMatrix;
   mat4 left=bindMatrixInverse*boneMatY*bindMatrix;
   mat4 right=bindMatrixInverse*boneMatZ*bindMatrix;
   vec4 point=vec4(position,1.);
   vec4 L=vec4(.117,position.y,-.017,1.);
   vec4 R=vec4(-.117,position.y,-.017,1.);
   vec3 dist=(left*L-right*R).xyz;
   vec3 normalAt=normalize(mat3(hip)*vec3(cut703.x,0.,cut703.z*1.39));
   float side=smoothstep(-.076,.076,cut703.x);
   float low=1.-smoothstep(.773,.944,cut703.y);
   float swing=clamp((length(dist)-.218)*4.5,0.,1.);
   float arc=low*(1.-low);
   mat4 moved=(1.-side)*right+side*left;
   vec3 knee=(moved*point).xyz;
   float rear=1.-smoothstep(-.116,-.006,cut703.z);
   float inner=1.-smoothstep(.094,.202,abs(cut703.x));
   float lift=1.-dot(normalize(moved[1].xyz),normalize(hip[1].xyz));
   float forward=smoothstep(.035,.216,dot(knee-transformed,hip[2].xyz));
   float high=smoothstep(.47,.99,lift);
   vec3 bend=mix(transformed,knee,low);
   bend+=normalAt*(.016*low+.059*arc)*(swing+.5*high);
   bend+=hip[2].xyz*(.081*arc+.012*low)*forward;
   float leftLeg=1.-smoothstep(-.78,.23,dot(hip[1].xyz,(bindMatrixInverse*boneMatW*bindMatrix)[1].xyz));
   float rightLeg=1.-smoothstep(-.78,.23,dot(hip[1].xyz,(bindMatrixInverse*getBoneMatrix(float(${shin}))*bindMatrix)[1].xyz));
   float tuck=smoothstep(.09,.73,mix(rightLeg,leftLeg,side));
   bend+=hip[1].xyz*(.107*(1.-smoothstep(.70,.896,cut703.y))*rear*inner*tuck);
   ${regular?`
   // A knee-length hem folds up over a flexed knee. Gather separately at
   // each side according to the actual angle between shin and thigh.
   vec3 shinL=(bindMatrixInverse*boneMatW*bindMatrix)[1].xyz;
   vec3 shinR=(bindMatrixInverse*getBoneMatrix(float(${shin}))*bindMatrix)[1].xyz;
   float kneeL=1.-dot(normalize(left[1].xyz),normalize(shinL));
   float kneeR=1.-dot(normalize(right[1].xyz),normalize(shinR));
   float gathered=mix(smoothstep(.075,.42,kneeR),smoothstep(.075,.42,kneeL),side);
   float across=smoothstep(.075,.60,max(kneeL,kneeR));
   float flex=max(gathered,.68*across);
   float hem=1.-smoothstep(.707,.892,cut703.y);
   float over=1.-smoothstep(-.088,.086,cut703.z);
   float carry=smoothstep(.08,.55,lift);
   float heel=mix(smoothstep(.55,1.12,kneeR),smoothstep(.55,1.12,kneeL),side);
   float fold=hem*flex;
   bend+=moved[1].xyz*(.102+.041*over+.048*heel*over)*fold;
   bend-=moved[2].xyz*.014*fold*(1.-over);
   bend+=moved[2].xyz*.049*fold*over;
   bend-=normalAt*(.009+.019*carry)*fold;

   ` : ''}
   float seated=smoothstep(.008,.47,-dot(left[1].xyz+right[1].xyz,hip[1].xyz)*.5);
   if(seated>.0){
    vec3 rimL=(left*vec4(.111,.624,-.004,1.)).xyz;
    vec3 rimR=(right*vec4(-.111,.624,-.004,1.)).xyz;
    vec3 frontL=normalize(left[1].xyz*left[1].z-vec3(0.,0.,1.))*(-1.);
    vec3 frontR=normalize(right[1].xyz*right[1].z-vec3(0.,0.,1.))*(-1.);
    vec3 outerL=normalize(cross(frontL,left[1].xyz));
    vec3 outerR=normalize(cross(frontR,right[1].xyz));
    float angle=atan(cut703.x,1.477*cut703.z);
    float q=sin(angle),z=cos(angle);
    float roll=clamp((abs(q)-.587)*2.42,0.,1.);
    float spread=smoothstep(-.676,.676,q);
    float lower=1.-smoothstep(.687,.998,cut703.y);
    float peak=4.*lower*(1.-lower);
    float wave=.007*cos(${regular?'9.':'12.'}*angle-.88*lower)+.002*cos(18.*angle);
    float radius=${regular?'.098':'.092'}+wave;
    vec3 front=mix(frontR,frontL,spread);
    vec3 outer=mix(outerR,outerL,spread);
    vec3 edge=mix(rimR,rimL,spread)+sign(q)*outer*radius*roll;
    float arc=sqrt(max(0.,1.-roll*roll));
    edge+=front*radius*arc*sign(z);
    ${regular?`
    edge-=mix(right[1].xyz,left[1].xyz,spread)*(.019-.006*roll);
    ` : ''}
    float center=1.-smoothstep(0.,.74,abs(q));
    edge.y-=center*(.089+.016*z);
    edge.z-=${regular?'.082':'.048'}*smoothstep(.31,.60,z);
    vec3 base=transformed;
    base.y=max(base.y,.011);
    vec3 mid=mix(base,edge,lower);
    mid.x+=peak*q*.043;
    mid.z+=peak*.043*z;
    mid.y-=peak*(.047-.010*z);
    mid.y=max(mid.y,.005+.004*sin(angle*4.));
    bend=mix(bend,mid,seated);
   }

   transformed=bend;
  #endif`);
}
function easeUnder(mesh){
 // The lined panels pull flat along the leg as the hips flex, keeping
 // the waistband and cuff inside the matching skirt hem.
 const m=mesh.material;
 const setup=m.onBeforeCompile,key=m.customProgramCacheKey();
 m.customProgramCacheKey=()=>key+'/mini';
 function taper(s){
  s.vertexShader=s.vertexShader.replace('#include <project_vertex>',`
   #ifdef USE_SKINNING
    mat4 hipMini=bindMatrixInverse*boneMatX*bindMatrix;
    mat4 legMini=bindMatrixInverse*boneMatY*bindMatrix;
    float tuckMini=smoothstep(-.14,.32,-dot(hipMini[1].xyz,legMini[1].xyz));
    if(tuckMini>0.){
     vec3 pivot=(hipMini*vec4(0.,.937,-.029,1.)).xyz;
     vec3 knee=(legMini*vec4(.111*sign(position.x),position.y,-.005,1.)).xyz;
     vec3 shell=(legMini*vec4(position,1.)).xyz;
     float c=smoothstep(.644,.815,position.y);
     vec3 under=mix(knee,shell,.72-.32*c);
     under=mix(under,pivot+(hipMini*vec4(position.x,position.y-.944,position.z+.030,.0)).xyz*.49,c);
     under+=legMini[1].xyz*.018;
     under-=hipMini[0].xyz*.018*c*sign(position.x);
     under.z-=.003*smoothstep(.000,.085,position.z);
     under.y=max(under.y,.128+smoothstep(.68,.85,position.y)*.036);
     transformed=mix(transformed,under,tuckMini);
    }
   #endif
   #include <project_vertex>`)
 }
 m.onBeforeCompile=(s,r)=>{setup.call(m,s,r);taper(s)};
 if(mesh.castShadow){
  const d=mesh.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});
  d.onBeforeCompile=taper;d.customProgramCacheKey=()=> 'mini/lining'
 }
}
function twill(pigment,far,shin,regular){
 const m=new T.MeshStandardMaterial({color:pigment,side:T.DoubleSide,roughness:.86});
 m.customProgramCacheKey=()=>(far?'pleats/distant':'pleats/near')+shin+'/'+regular;
 m.onBeforeCompile=s=>{
  skirtPose(s,shin,regular);
  s.fragmentShader='varying vec3 panelMini; varying float weaveMini;\n'+s.fragmentShader.replace('#include <metalnessmap_fragment>',`
   #include <metalnessmap_fragment>
   diffuseColor.rgb*=weaveMini;
   ${far?'':`
    float u=176.*atan(panelMini.x,panelMini.z*1.37);
    float y=1000.*panelMini.y;
    float pix=fwidth(y);
    float weave=sin(y*2.+u*1.3)*sin(y*.31-u*1.8);
    float tape=1.-smoothstep(.8,2.2,abs(abs(y-719.)-2.4));
    diffuseColor.rgb*=1.+.124*weave*(1.-smoothstep(.57,2.7,pix))+.38*tape*(.72+.28*sin(u*1.86));`}
   `)
 };
 return m
}
export function attach(fit,item,g,far,shorts){
 easeUnder(shorts);
 const {shin,regular}=g.userData;
 const outer=fit(item.sku+'/pleats',g,twill(item.color,far,shin,regular));
 if(outer.castShadow){
  const d=outer.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide});
  d.customProgramCacheKey=()=> 'mini/edge/'+shin+'/'+regular;
  d.onBeforeCompile=s=>skirtPose(s,shin,regular)
 }
}
