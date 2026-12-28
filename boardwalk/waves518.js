import {support} from './jet-course-layout.js';
// Metres, seconds, +Z offshore. The break, board and ripples all use
// the room epoch, including after reconnects and in multiplayer.
export const roomTime518=()=>.001*(Number.isFinite(globalThis.bwClock518)?globalThis.bwClock518+performance.now():Date.now());
const smooth=(lo,hi,x)=>{
 const u=Math.max(0,Math.min(1,(x-lo)/(hi-lo)));
 return u*u*(3-2*u)
};
// Three incoming swells, six seconds apart. The next set starts after two
// empty slots. Wrap on a 30 s boundary before scaling to keep GPU precision
// and retain the same phase across the room's midnight rollover.
function sample(x,z,t,out){
 const east=x>40;
 if(!out&&(z<60.09||z>122||x< -45||x>1&&x<58||x>74))return 0;
 const lag=east?.095*(65-x):-.17*(x+8)+.34*Math.sin(.21*x);
 const k=z-122+3.6*(t%30)-lag;
 const index=Math.floor(k/21.6+.5),slot=(index%5+5)%5;
 const d=k-21.6*index,peak=z-d;
 const stretch=east?.92*smooth(58,61,x)*(1-smooth(71,74,x)):
  1.524*smooth(-45,-37,x)*(1-smooth(-7,1,x));
 const scale=stretch*(slot===0?.87:slot===1?1:slot===2?.94:0);
 // At the outer edge the wave begins as a broad lump. A diagonal bar
 // trips the lip by the pier first, then toward the guard tower (-X).
 const peel=smooth(-3,7,(east?76:103+.6*x)-peak);
 const cut=east?73:100,end=east?81:122;
 const height=scale*smooth(60.09,66,z)*(1-smooth(cut,end,z));
 if(out){
  out.speed=3.6;out.crestZ=peak;out.offset=d;out.peel=peel;
  out.slope=east?-.095:-.17+.0714*Math.cos(.21*x);
  out.height=scale*smooth(60.09,66,peak)*(1-smooth(cut,end,peak));
 }
 // A steep concave face and a long back. The trough and crest contribute
 // 23% and 77% of the requested face height respectively.
 const front=smooth(-4.2+1.78*peel,0,d);
 const face=front*(1-.92*peel*(1-front))*(1-smooth(0,5.8,d));
 const trough=smooth(-8,-4.2,d)*(1-smooth(5.8,9,d));
 return height*(face-.23*trough)
}
// A negative offset is shoreward of the lip. The slope is d(crestZ)/dx,
// so a rider trimming along the wave can follow its angle continuously.
export function surfFace(x,z,t,out={}){
 sample(x,z,t,out);
 return out
}
export const surfSet=(x,z,t)=>sample(x,z,t,null);
export function waterHeight(x,z,t){
 let sea=.048*Math.sin(z*1.12+x*.26+1.83*t)+.031*Math.sin(z*.76-x*.48+1.48*t)
           +.015*Math.cos(z*1.58+x*.51+2.3*t);
 if(z>76&&z<390){
  const set=.71+.29*Math.sin(.053*z-.029*x+.31*t);
  const a=Math.sin(.347*z+.139*x+1.81*t);
  const b=Math.sin(.241*z-.273*x+1.49*t);
  sea+=smooth(76,108,z)*(.278*set*(a+.16*(a*a-.5))+.134*b)
 }
 // Shelter the break from crossing chop. Leave the distant sea and
 // deep-water ramps untouched, even during the lull between sets.
 if(x> -45&&x<1&&z<122)sea*=1-.84*smooth(-45,-37,x)*(1-smooth(-7,1,x))*(1-smooth(100,122,z));
 let y=.022+sea*smooth(60.1,62.7,z)*(1-smooth(346,390,z))+surfSet(x,z,t);
 // Match the final shoreline wash over the wading shelf (coast-tide).
 const d=z-60.09;
 if(d<5.2){
  const front=1.267*t+.45*Math.sin(.367*x)+.51*Math.sin(.164*x+.28*t)+.172*Math.cos(.757*x-.215*t);
  const wave=Math.cos(front+1.19*d+.11*Math.sin(.74*d+.13*x));
  const wash=(.79+.21*Math.cos(.366*t+.224*d+.171*x))*(.5+.5*wave)**2.7;
  y=(y+smooth(-.91,.75,d)*(1-smooth(.91,5.2,d))*.084*wash)*smooth(-1.5,.3,d)
 }
 return y
}
export const waveHeight=(x,z,t)=>support(x,z,t,waterHeight(x,z,t));
// Same phase, run-up and drop as sample(). The final two channels carry
// foam density and face light. Interpolating these avoids a second wave
// solve per pixel and handles the small geometry at the edge of the break.
export const waveVertex518=`
 float westLag61(float x){return -.17*(x+8.)+.34*sin(.21*x);}
 float westReach61(float x){return smoothstep(-45.,-37.,x)*(1.-smoothstep(-7.,1.,x));}
 float swell61(vec2 p,float t,out vec4 surf){
  float x=p.x,z=p.y;
  float chop=.048*sin(z*1.12+x*.26+1.83*t)+.031*sin(z*.76-x*.48+1.48*t)
           +.015*cos(z*1.58+x*.51+2.3*t);
  float groupAmp=.71+.29*sin(.053*z-.029*x+.31*t);
  float a=sin(.347*z+.139*x+1.81*t);
  float b=sin(.241*z-.273*x+1.49*t);
  chop+=smoothstep(76.,108.,z)*(.278*groupAmp*(a+.16*(a*a-.5))+.134*b);
  chop*=smoothstep(60.1,62.7,z)*(1.-smoothstep(346.,390.,z));
  surf=vec4(0.);
  if(z<60.09||z>122.||x< -45.||(x>1.&&x<58.)||x>74.)return chop;
  bool east=x>40.;
  float reach=westReach61(x)*(1.-smoothstep(100.,122.,z));
  chop*=1.-.84*reach;
  float lag=east?.095*(65.-x):westLag61(x);
  float k=z-122.+3.6*mod(t,30.)-lag;
  float idx=floor(k/21.6+.5),slot=mod(idx,5.);
  if(slot>2.5)return chop;
  float d=k-21.6*idx,peak=z-d;
  float size=east?.92*smoothstep(58.,61.,x)*(1.-smoothstep(71.,74.,x))*(1.-smoothstep(73.,81.,z)):1.524*reach;
  float amp=size*(slot<.5?.87:slot<1.5?1.:.94)*smoothstep(60.09,66.,z);
  float peel=smoothstep(-3.,7.,(east?76.:103.+.6*x)-peak);
  float span=4.2-1.78*peel;
  float u=clamp(1.+d/span,0.,1.),v=clamp(d/5.8,0.,1.);
  float f=u*u*(3.-2.*u),back=1.-v*v*(3.-2.*v);
  float face=f*(1.-.92*peel*(1.-f))*back;
  float trough=smoothstep(-8.,-4.2,d)*(1.-smoothstep(5.8,9.,d));
  float rise=amp*(6.*u*(1.-u)*(1.+.92*peel*(2.*f-1.))/span-6.*v*(1.-v)/5.8);
  float grade=east?-.095:-.17+.0714*cos(.21*x);
  surf.xy=rise*vec2(-grade,1.);
  surf.z=amp*peel*smoothstep(-3.2,-.4,d)*(1.-smoothstep(.25,3.3,d));
  surf.w=amp*face;
  return chop+amp*(face-.23*trough);
 }
 float waveHeight518(vec2 p,float t){
  vec4 surf;
  return swell61(p,t,surf);
 }
`;

// Overhanging water has multiple heights at one XZ. Keep the supporting
// board surface single-valued, then curl the thin translucent lip back
// into it. All three strips share one static mesh and one draw.
export function breakingLip61(T,uniforms){
 const xyz=[],ids=[],rows=9,cols=192;
 for(let lane=0;lane<3;lane++)for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
  const n=xyz.length/3;
  xyz.push(-45+46*i/cols,j/rows,lane);
  if(i&&j)ids.push(n-cols-2,n-1,n,n-cols-2,n,n-cols-1)
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.BufferAttribute(new Float32Array(xyz),3));
 geo.setIndex(ids);
 geo.computeBoundingSphere();geo.boundingSphere.center.set(-22,0,82);geo.boundingSphere.radius=40;
 const mat=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,
  vertexShader:`
    uniform float time;
    varying vec4 foam61;
    ${waveVertex518}
    void main(){
     float x=position.x,u=position.y;
     float z=122.+westLag61(x)-3.6*mod(time-6.*position.z,30.);
     float h=.022+waveHeight518(vec2(x,z),time);
     float peel=smoothstep(-3.,7.,103.+.6*x-z);
     float grain=.5+.24*sin(x*5.7+6.*time)+.14*cos(x*10.1-7.*time)+.12*sin(x*2.6+4.*time);
     float lift=smoothstep(.05,.51,peel)*smoothstep(62.,70.,z)*westReach61(x);
     float spill=smoothstep(.45,1.,peel);
     float sweep=u*(1.62+spill*.58);
     float reach=lift*(.9+.17*grain+.28*spill);
     float dz=reach*sin(sweep);
     float dy=lift*(.056*sin(u*3.14)-(.13+.58*spill+.17*grain)*(1.-cos(sweep)));
     foam61=vec4(x,z,u,lift);
     gl_Position=projectionMatrix*viewMatrix*vec4(x,h+dy-.024*(1.-u),z-dz,1.);
    }`,
  fragmentShader:`
    varying vec4 foam61;
    uniform float time,night518,twilight518;
    uniform sampler2D waterNormal14;
    void main(){
     vec2 p=foam61.xy;
     float u=foam61.z;
     vec2 uv=vec2(p.x*.32+.18*time,u*.61-.09*time);
     vec4 coarse=texture2D(waterNormal14,uv);
     vec4 fine=texture2D(waterNormal14,vec2(uv.x*2.91+u*.19,uv.y*2.57)+coarse.ba*.14-vec2(time*.31,.0));
     float fleck=dot(vec4(coarse.ab,fine.ba),vec4(.3,.28,.19,.23));
     float rim=smoothstep(.14,.88,u+fleck*.92-.21);
     float lace=smoothstep(.26,.8,fleck);
     float tear=1.-smoothstep(.56,1.,u+.28-fleck*.54);
     vec3 tint=mix(vec3(.023,.57,.66),vec3(.94,1.,.98),rim*(.59+.4*lace));
     tint*=mix(vec3(1.),vec3(.46,.67,.81),night518);
     tint*=mix(vec3(1.),vec3(1.,.86,.76),twilight518);
     gl_FragColor=vec4(tint,foam61.w*(.46+.25*rim+.28*lace)*smoothstep(.0,.13,u)*tear);
    }`});
 mat.forceSinglePass=true;
 const lip=new T.Mesh(geo,mat);
 lip.name='Shore break • peeling lips';
 return lip
}
