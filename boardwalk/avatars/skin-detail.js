// One static pigment mask in head bind space for all wearers and both LODs.
// Coordinates below are millimetres across the face and down from the eye line.
// The four channels hold freckles, beauty marks and both sides of fine creases.
let atlas;
function make(T){
 const size=448,px=size/160,data=new Uint8Array(size*size*4);
 let seed=127195;
 function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 function dot(channel,u,v,a,b,power,tilt=0){
  const cx=(u+80)*px-.5,cy=(v+70)*px-.5,rx=a*px,ry=b*px;
  const edge=Math.max(rx,ry)+2;
  for(let y=Math.max(0,Math.floor(cy-edge));y<=Math.min(size-1,cy+edge);y++)
   for(let x=Math.max(0,Math.floor(cx-edge));x<=Math.min(size-1,cx+edge);x++){
    const dx=(x-cx-(y-cy)*tilt)/rx,dy=(y-cy)/ry,r=Math.sqrt(dx*dx+dy*dy);
    const t=Math.max(0,Math.min(1,(1.19-r)*1.34));
    const alpha=Math.round(255*power*t*t*(3-2*t));
    const i=4*(x+size*y)+channel;
    if(alpha>data[i])data[i]=alpha
   }
 }
 const scatter=()=>rand()+rand()+rand()-1.5;
 for(let i=0;i<218;i++){
  const side=rand()<.5?-1:1;
  const x=i<96?(rand()-.5)*108:side*(35+scatter()*23);
  const y=21+9*Math.sin(Math.abs(x)*.048)+scatter()*12;
  if(Math.abs(x)>62||y<15||y>47)continue;
  const radius=.43+rand()**2*1.2,shade=.35+rand()*.63;
  dot(0,x,y,radius,radius*(.63+rand()*.52),shade,rand()*.7-.35)
 }
 for(const [x,y,r,alpha] of [[-41.8,39,2.0,.98],[36.1,26,1.28,.86],[19,-39,1.02,.68],[-32,19.5,.86,.63]]){
  dot(1,x,y,r*1.75,r*1.6,alpha*.19,.16);
  dot(1,x,y,r,r*.92,alpha,.21)
 }
 // Draw tapered pairs of shadow and reflected light. Their contrast comes
 // from the wearer's own skin color, so the lines follow the scene lighting.
 function crease(x,y,cx,cy,ex,ey,width,strength){
  const n=Math.ceil(6*Math.hypot(ex-x,ey-y));
  for(let i=0;i<=n;i++){
   const t=i/n,s=1-t,w=Math.sin(Math.PI*t)**.61;
   const u=x*s*s+2*s*t*cx+t*t*ex,v=y*s*s+2*s*t*cy+t*t*ey+.19*Math.sin(16*t+x)+.08*Math.sin(31*t+y);
   const a=width*(.5+.5*w),b=strength*w*(.88+.12*Math.sin(9*t+x));
   dot(2,u,v,a,a,b);
   dot(3,u,v+a*1.28,a,a*.88,b*.7)
  }
 }
 for(const side of [-1,1]){
  const line=(x,y,cx,cy,ex,ey,w,p)=>crease(side*x,y,side*cx,cy,side*ex,ey,w,p);
  line(42,1,49,2,59,-4,.64,.65);
  line(41,3,51,3,61,6,.72,.78);
  line(43,5,51,9,57,14,.58,.62);
  line(22,10,37,18,49,6,.74,.72);
  line(27,15,38,21,46,13,.48,.42);
  line(14,38,26,41,31,64,.96,.8);
  line(22,47,30,53,31,70,.59,.48);
  line(4,-13,6,-20,4,-29,.69,.43)
 }
 crease(-39,-40,-18,-35,12,-38,.77,.66);
 crease(6,-38,18,-35,36,-41,.68,.48);
 crease(-31,-46,1,-41,35,-48,.71,.58);
 crease(-17,-53,-1,-50,24,-54,.60,.35);
 const tex=new T.DataTexture(data,size,size,T.RGBAFormat,T.UnsignedByteType);
 tex.name='Skin details';tex.generateMipmaps=true;
 tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;
 tex.needsUpdate=true;
 return tex
}
export function acquireDetails(T){
 const slot=atlas??={value:make(T),users:0};
 slot.users++;
 return {texture:slot.value,release(){if(--slot.users===0){atlas=null;slot.value.dispose()}}}
}
export const detailKeys=['freckles','moles','wrinkles'];
export const strength=n=>Number.isFinite(n)?Math.max(0,Math.min(1,n*.01)):0;
export function skinDetails(female){
 return `
  if(dot(tintDetails,vec3(1.))>0.){
   vec2 coord=vec2(tintRest705.x,${female?'1.551':'1.660'}-y);
   vec2 uv=(coord+vec2(.080,.070))/.160;
   vec4 pat=texture2D(detailMap,uv);
   float surface=smoothstep(${female?'.036,.061':'.009,.036'},z)*m.r;
   surface*=1.-clamp(iris+m.g+m.b,0.,1.);
   vec3 amount=tintDetails*surface;
   float l=dot(result,vec3(.3,.6,.1));
   float deep=1.-smoothstep(.012,.20,l);
   float freckles=pat.r*amount.x*(1.+.42*deep);
   float marks=pat.g*amount.y*(1.+.18*deep);
   float lines=(pat.a*.23-pat.b*.42)*amount.z*(1.+1.26*deep);
   result*=max(vec3(.055),vec3(1.+lines)-vec3(.57,.72,.76)*freckles-vec3(.79,.88,.90)*marks);
   // Keep highlights legible even on the custom picker's black endpoint.
   result+=vec3(.024,.013,.009)*(1.-smoothstep(.001,.014,l))*
    (pat.r*amount.x+pat.g*amount.y+pat.a*amount.z);
  }
 `
}
