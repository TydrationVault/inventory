// Both the storefront and the rig use the same rest-position shader. No
// second animation loop or postprocessing pass is needed for these looks.
import * as T from './three.js?v=18a1fb25';
let tile;
function nebula(){
 if(tile)return tile;
 // Seamless mip-filtered density / filament pair. Computed once on the
 // first Galaxy appearance, so shader cost stays low on portrait phones.
 const N=256,a=new Uint8Array(N*N*4);
 let seed=761;
 const sample=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)>>>8)/16777216;
 const octave=Array.from({length:6},(_,i)=>{
  const n=4<<i,b=Float32Array.from({length:n*n},sample),mask=n-1;
  return (u,v)=>{
   const x=u*n,y=v*n,s=x|0,t=y|0;
   let p=x-s,q=y-t;p=p*p*(3-2*p);q=q*q*(3-2*q);
   const h=(j,k)=>b[(j&mask)+n*(k&mask)];
   return (h(s,t)*(1-p)+h(s+1,t)*p)*(1-q)+(h(s,t+1)*(1-p)+h(s+1,t+1)*p)*q
  }
 });
 for(let y=0,k=0;y<N;y++)for(let x=0;x<N;x++){
  let h=0,f=0,w=.43;
  for(const noise of octave){
   h+=w*noise(x/N,y/N);
   f+=w*noise((y+55)/N,(x+94)/N);
   w*=.56
  }
  a[k++]=Math.round(255*h);a[k++]=Math.round(255*f);
  a[k++]=sample()<.014?Math.floor(100+155*sample()):0;a[k++]=255
 }
 const t=new T.DataTexture(a,N,N,T.RGBAFormat);
 t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;
 t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;
 t.userData.shared34=true;t.needsUpdate=true;return tile=t
}
export function fabric36(u,cosmic){if(cosmic)u.cloud36={value:nebula()}}
export const stellar36=`
 uniform sampler2D cloud36;
 // Domain warp anchored on the garment. Swirls stay attached to the worn
 // surface as the wearer jumps and the particles drift with the clock.
 vec3 space36(vec3 lit,vec3 dye,vec3 p,float trim,float edge){
  float t=now34*.086;
  if(trim>2.5)return mix(vec3(.07,1.12,1.57),vec3(1.2,1.5,1.65),
   .42+.4*sin(13.*p.y+17.*p.x+2.16*now34));
  if(trim>.5)return lit;
  vec2 q=vec2(p.x+.64*p.z,p.y-.30*p.z);
  vec2 v=vec2(q.x+.27*q.y,q.y-.54*q.x)*1.31;
  vec2 flow=texture2D(cloud36,v*.79+vec2(.23*t,-.16*t)).rg-.45;
  vec2 n=v+.31*flow+vec2(.017*sin(12.*v.y+2.*t),.123*t);
  vec3 fog=texture2D(cloud36,n).rgb;
  vec3 dust=texture2D(cloud36,n*2.64+vec2(.015*t,.06*t)).rgb;
  float ridge=abs(fog.r+.22*dust.g-.538);
  float spiral=.32*sin(5.4*v.x+2.1*t+4.2*flow.y);
  float arc=abs(fract((v.y+.32*v.x+spiral)*1.76+.33*t)-.5);
  float cloud=smoothstep(.17,.72,fog.g+.41*fog.r-.18*arc);
  vec3 dark=vec3(.002,.002,.015)+.1*dye;
  vec3 purple=vec3(.182,.012,.42)+.27*dye;
  vec3 blue=vec3(.012,.16,.705)+.15*dye;
  vec3 gas=mix(purple,blue,smoothstep(.26,.68,fog.r+.19*sin(9.*v.y+1.2*t)));
  float core=exp2(-ridge*21.)*(.2+.93*dust.r)*(.2+.8*cloud);
  vec3 left=mix(dark,gas,cloud*cloud*(.23+dust.r));
  left+=core*mix(vec3(.075,.31,.59),vec3(.68,.063,.46),fog.g);
  left+=vec3(.23,.45,.76)*exp2(-arc*87.)*cloud*(.35+.58*dust.g);
  vec3 base=.36*lit+left*(.36+.76*min(1.,length(lit)))+.125*edge*edge*blue;
  // A fixed sparse field and a second twinkling layer. fwidth attenuates
  // the sharp individual pinpoints when the outfit occupies few pixels.
  vec2 stars=q*15.;
  vec2 id=floor(stars);
  vec2 jitter=fract(vec2(dot(id,vec2(37.731,21.781)),dot(id,vec2(11.917,93.407))));
  float phase=fract(dot(jitter,vec2(5.83,27.3)));
  vec2 delta=abs(fract(stars)-.16-.68*jitter);
  float brightness=.48+.52*sin(6.28*phase+now34*1.77);
  float d=length(delta);
  float width=max(.021,length(fwidth(stars))*.37);
  float pin=1.-smoothstep(0.,width+.016+.028*phase,d);
  float ray=exp2(-min(delta.x,delta.y)*96.-max(delta.x,delta.y)*18.);
  float glint=(pin+ray*brightness*1.5)*smoothstep(.12,.74,phase)*(.6+brightness);
  float fade=1.-smoothstep(.10,.6,width);
  float small=texture2D(cloud36,q*.65).b;
  return base+vec3(.87,1.,1.33)*(glint*fade+small*(.62+.32*brightness));
 }
`;
export const pressure36=`
 vec3 space36(vec3 lit,vec3 dye,vec3 p,float trim,float edge,vec3 eye,vec3 norm){
  if(trim>3.5){
   // Convex gold face shield, with a distant shadow line, cold sky
   // reflections and twin rectangular studio lights that move on turn.
   vec3 r=reflect(-eye,norm);
   float horizon=r.y+.06+.035*sin(9.*r.x)+.014*sin(18.*r.x);
   vec3 lower=mix(vec3(.067,.024,.009),vec3(.55,.17,.013),smoothstep(-.9,-.2,horizon));
   vec3 sky=mix(vec3(1.75,.85,.085),vec3(.29,.096,.011),smoothstep(.0,.89,horizon));
   vec3 gold=mix(lower,sky,smoothstep(-.026,.036,horizon));
   float strip=abs(r.x+.46-.18*r.y);
   float key=(1.-smoothstep(.12,.165,strip))*(1.-smoothstep(.046,.086,abs(r.y-.51)));
   float fill=pow(max(0.,dot(r,normalize(vec3(.41,.66,.56)))),76.);
   return gold+vec3(1.,.84,.53)*(key*1.9+fill+.22*edge+exp2(-abs(horizon)*40.));
  }
  if(trim>2.5)return max(dye,vec3(.013))*(1.2+.66*cos(4.*now34+82.*p.x+39.*p.z));
  return lit+vec3(.043,.091,.125)*edge*edge;
 }
`;
