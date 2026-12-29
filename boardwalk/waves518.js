import {support} from './jet-course-layout.js';
// Metres, seconds, +Z offshore. The break, board and ripples all use
// the room epoch, including after reconnects and in multiplayer.
export const roomTime518=()=>.001*(Number.isFinite(globalThis.bwClock518)?globalThis.bwClock518+performance.now():Date.now());
const smooth=(lo,hi,x)=>{
 const u=Math.max(0,Math.min(1,(x-lo)/(hi-lo)));
 return u*u*(3-2*u)
};
// Advance a complete right/left pair without multiplying elapsed time by
// speed. Reversing input runs the hand path backwards. A normalized power
// pulse from each pull leaves the hand out of the water during recovery.
export function stroke65(s,dt,input,boost){
 const effort=Math.min(1,Math.abs(input));
 const moving=effort>.035;
 const cadence=(boost?.65:.49)+.11*effort;
 s.effort65=(s.effort65||0)+(Number(moving)-(s.effort65||0))*(1-Math.exp(-dt*(moving?11:5.5)));
 if(!moving){
  if(s.effort65<.018)s.stroke65=0;
  return 0
 }
 s.stroke65=((s.stroke65||0)+(input<0?-1:1)*dt*cadence+1)%1;
 const contact=Math.min(1,Math.max(0,((s.stroke65*2)%1-.055)/.76));
 return Math.sin(contact*Math.PI)*Math.PI/1.52
}
const westStart=160,westFade=141,westBar=162,westSlope=.95,westHeight=1.98;
// Three swells
// separated by 36 m travel through the bank, then two empty slots.
// The sheltered school has a smaller face but shares the same clock.
// Its cycle divides exactly into a day so the room epoch can wrap.
function sample(x,z,t,out){
 const east=x>40;
 if(!out&&(z<60.09||z>westStart||x< -45||x>1&&x<58||x>74))return 0;
 const lag=east?.095*(65-x):-.17*(x+8)+.43*Math.sin(.21*x)+.13*Math.sin(.59*x);
 const speed=east?7.2:4.5,spacing=36;
 const k=z-(east?144:westStart)+speed*(t%(east?25:40))-lag;
 const index=Math.floor(k/spacing+.5),slot=(index%5+5)%5;
 const d=k-spacing*index,peak=z-d;
 const stretch=east?1.42*smooth(58,61,x)*(1-smooth(71,74,x)):
  (westHeight+.065*Math.sin(.36*x)+.029*Math.cos(.71*x))*smooth(-45,-37,x)*(1-smooth(-9,1,x));
 const scale=stretch*(slot===0?.87:slot===1?1:slot===2?.94:0);
 // The submerged bar trips the lip by the pier, then toward the tower.
 // Ease the slope under the rider even after the upper sheet plunges.
 const peel=east?smooth(-3,7,76-peak):smooth(-5,10,westBar+westSlope*x-peak);
 const cut=east?73:westFade,end=east?81:westStart;
 const fade=z=>smooth(60.09,69,z)*(1-smooth(cut,end,z))*(east?1:.33+.67*smooth(68,118,z));
 const height=scale*fade(z);
 const span=east?6.5-.8*peel:8.9-1.5*peel;
 if(out){
  out.slot=slot;out.speed=speed;out.crestZ=peak;out.offset=d;out.peel=peel;out.span=span;
  out.slope=east?-.095:-.17+.0903*Math.cos(.21*x)+.0767*Math.cos(.59*x);
  out.height=scale*fade(peak);
 }
 const front=smooth(-span,0,d),tail=east?6.3:8.1,back=1-smooth(0,tail,d);
 const crown=east?0:.151*front**5*back**3;
 const face=front*(1-.24*peel*(1-front))*back+crown;
 const trough=smooth(east?-10.3:-15.6,east?-7.1:-9,d)*(1-smooth(tail,east?10.3:14.4,d));
 return height*(face-.23*trough*smooth(61.7,67,z))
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
 if(x> -45&&x<1&&z<westStart)sea*=1-.84*smooth(-45,-37,x)*(1-smooth(-9,1,x))*(1-smooth(westFade,westStart,z));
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
 float westLag61(float x){return -.17*(x+8.)+.43*sin(.21*x)+.13*sin(.59*x);}
 float westReach61(float x){return smoothstep(-45.,-37.,x)*(1.-smoothstep(-9.,1.,x));}
 float westPeel651(float x,float z){return smoothstep(-5.,10.,${westBar}.+${westSlope}*x-z);}
 // The sheet drains into the foam after landing. Vary the release
 // across the bar so the white water trails the peel in patches.
 float drain651(float x,float z){
  float age=${westBar}.+${westSlope}*x-z+1.08*sin(.85*x)+.52*sin(1.86*x);
  // First plunge offshore, then a lower foamy lip along the shoulder.
  // Avoid a second wall of water popping up at the shoreline.
  return smoothstep(8.,24.,age)*(.77+.23*smoothstep(26.,49.,age));
 }
 float impact651(float peel){return smoothstep(.48,.88,peel);}
 float cast651(float x,float z,float peel,float t){
  float variation=.18*sin(1.55*x+2.1*t)+.12*cos(3.72*x-2.8*t)+.09*sin(6.24*x+.89*t);
  return (2.01+.38*variation)*(1.-.42*drain651(x,z))*smoothstep(.04,.74,peel)*smoothstep(65.5,70.,z)*westReach61(x);
 }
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
  if(z<60.09||z>${westStart}.||x< -45.||(x>1.&&x<58.)||x>74.)return chop;
  bool east=x>40.;
  float reach=westReach61(x)*(1.-smoothstep(${westFade}.,${westStart}.,z));
  chop*=1.-.84*reach;
  float lag=east?.095*(65.-x):westLag61(x);
  float spacing=36.;
  float k=z-(east?144.:${westStart}.)+(east?7.2*mod(t,25.):4.5*mod(t,40.))-lag;
  float idx=floor(k/spacing+.5),slot=mod(idx,5.);
  if(slot>2.5)return chop;
  float d=k-spacing*idx,peak=z-d;
  float size=east?1.42*smoothstep(58.,61.,x)*(1.-smoothstep(71.,74.,x))*(1.-smoothstep(73.,81.,z)):(${westHeight}+.065*sin(.36*x)+.029*cos(.71*x))*reach*(.33+.67*smoothstep(68.,118.,z));
  float amp=size*(slot<.5?.87:slot<1.5?1.:.94)*smoothstep(60.09,69.,z);
  float peel=east?smoothstep(-3.,7.,76.-peak):westPeel651(x,peak);
  float span=east?6.5-.8*peel:8.9-1.5*peel;
  float tail=east?6.3:8.1;
  float u=clamp(1.+d/span,0.,1.),v=clamp(d/tail,0.,1.);
  float f=u*u*(3.-2.*u),back=1.-v*v*(3.-2.*v);
  float crown=east?0.:.151*pow(f,5.)*pow(back,3.);
  float face=f*(1.-.24*peel*(1.-f))*back+crown;
  float trough=smoothstep(east?-10.3:-15.6,east?-7.1:-9.,d)*(1.-smoothstep(tail,east?10.3:14.4,d));
  float frontSlope=6.*u*(1.-u)/span,backSlope=6.*v*(1.-v)/tail;
  float crownSlope=east?0.:.151*(5.*pow(f,4.)*frontSlope*pow(back,3.)-3.*pow(f,5.)*back*back*backSlope);
  float rise=amp*(frontSlope*(1.+.24*peel*(2.*f-1.))-backSlope+crownSlope);
  float grade=east?-.095:-.17+.0903*cos(.21*x)+.0767*cos(.59*x);
  surf.xy=rise*vec2(-grade,1.);
  // Aerated water traces the plunging tip, then fans down the face.
  // The distance is shared with the overhanging sheet to avoid a seam.
  float contact=east?peel:impact651(peel);
  float range=east?2.:cast651(x,peak,peel,t);
  float splash=d+range;
  float runout=smoothstep(-3.2,-.11,splash)*(1.-smoothstep(.02,1.1,splash));
  float crest=smoothstep(-.72,-.04,d)*(1.-smoothstep(.12,5.7,d));
  float drain=east?0.:drain651(x,peak);
  surf.z=amp*peel*((.71+.22*drain)*runout*contact+(.24-.14*drain)*crest);
  surf.w=amp*face;
  return chop+amp*(face-.23*trough*smoothstep(61.7,67.,z));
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
 const xyz=[],ids=[],rows=14,cols=255;
 for(let lane=0;lane<3;lane++)for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
  const n=xyz.length/3;
  xyz.push(-45+46*i/cols,j/rows,lane);
  if(i&&j)ids.push(n-cols-2,n-1,n,n-cols-2,n,n-cols-1)
 }
 // Small view-facing flecks travel out of the lip on short arcs. Pack
 // the triangle corner above row 1 and reuse the same material and draw.
 for(let lane=0;lane<3;lane++)for(let i=0;i<370;i++){
  const n=xyz.length/3,x=-44+44*(i+.37)/370;
  for(let k=2;k<=4;k++)xyz.push(x,k,lane);
  ids.push(n,n+1,n+2)
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.BufferAttribute(new Float32Array(xyz),3));
 geo.setIndex(ids);
 geo.computeBoundingSphere();geo.boundingSphere.center.set(-22,0,108);geo.boundingSphere.radius=60;
 const mat=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,
  vertexShader:`
    uniform float time;
    uniform vec3 boardView652;
    varying vec4 foam61;
    ${waveVertex518}
    void main(){
     float x=position.x,u=position.y;
     float z=${westStart}.+westLag61(x)-4.5*mod(time-8.*position.z,40.);
     float peel=westPeel651(x,z);
     float reach=cast651(x,z,peel,time);
     float lift=smoothstep(.04,.60,peel)*smoothstep(65.5,70.,z)*westReach61(x);
     float contact=impact651(peel);
     lift*=1.-drain651(x,z);
     float grain=.5+.24*sin(x*5.7+4.*time)+.14*cos(x*10.1-5.*time)+.12*sin(x*2.6+3.*time);
     if(u>1.){
      // Droplets originate at the impact band and fan out shoreward.
      float seed=fract(sin(x*167.13)*983.7);
      float age=fract(1.87*time+seed*3.5);
      vec2 uv=u<2.5?vec2(-1.,-1.):u<3.5?vec2(3.,-1.):vec2(-1.,3.);
      float radius=.017+.047*seed*seed+.024*age;
      vec2 p=vec2(x-.48*age*seed,z-reach+.17-age*(.63+1.42*seed));
      float h=.022+waveHeight518(p,time);
      vec3 pos=vec3(p.x,h+.045+age*(1.-age)*(.82+1.68*seed),p.y);
      vec4 view=viewMatrix*vec4(pos,1.);
      view.xy+=uv*radius*lift*contact*vec2(1.,.79);
      foam61=vec4(uv,-1.,lift*contact*(1.-age*age)*(.23+.24*grain));
      gl_Position=projectionMatrix*view;
      return;
     }
     // Bridge from the crest to the impact line in a continuously
     // shoreward arc. The crest carries the lip up and out before the
     // tip descends onto the foam, where the sheet loses opacity.
     float ahead=reach*u*(1.42-.42*u);
     vec2 p=vec2(x,z-ahead);
     float surfaceY=.022+waveHeight518(p,time);
     float crestY=.022+waveHeight518(vec2(x,z),time);
     float arch=.53*sin(3.141593*u)*(1.-.24*u);
     float fall=pow(u,3.8);
     float tip=(1.-contact)*u*.34;
     float curl=mix(crestY+arch,surfaceY,fall)+tip;
     float y=mix(surfaceY,max(surfaceY,curl),lift)+.016*lift;
     // A curling lip can cross the line of sight even with the camera
     // clear of the wave. Feather just that foreground sheet. Keep the
     // solid water, distant crests and spectators' views untouched.
     if(boardView652.z>60.){
      vec3 eye=-(viewMatrix*vec4(boardView652,1.)).xyz;
      vec3 sheet=mat3(viewMatrix)*(vec3(x,y,p.y)-boardView652);
      float span=max(.01,length(eye));
      vec3 sight=eye/span;
      float nearSide=dot(sheet,sight);
      float lateral=length(sheet-nearSide*sight);
      float veil=smoothstep(.12,1.03,nearSide)*(1.-smoothstep(.29,2.28,lateral));
      lift*=1.-.968*veil;
     }
     foam61=vec4(x,z,u,lift);
     gl_Position=projectionMatrix*viewMatrix*vec4(x,y,p.y,1.);
    }`,
  fragmentShader:`
    varying vec4 foam61;
    uniform float time,night518,twilight518;
    uniform sampler2D waterNormal14,foam65;
    void main(){
     vec2 p=foam61.xy;
     float u=foam61.z;
     vec3 mist=mix(vec3(.94,1.,.99),vec3(.45,.67,.79),night518);
     mist*=mix(vec3(1.),vec3(1.,.85,.74),twilight518);
     if(u<0.){
      gl_FragColor=vec4(mist,foam61.w*(1.-smoothstep(.02,1.,dot(p,p))));
      return;
     }
     vec2 uv=vec2(p.x*.31+u*.113,u*.77)+fract(vec2(.028,-.24)*time);
     vec4 coarse=texture2D(waterNormal14,uv);
     vec3 cells=texture2D(foam65,uv+.036*coarse.ba).rgb;
     vec3 fine=texture2D(foam65,vec2(p.x*.88,u*.84)+fract(vec2(.149,-.70)*time)+.051*coarse.ba).rgb;
     float turbulence=.45*cells.b+.27*fine.b+.28*coarse.a;
     float edge=smoothstep(.51,1.09,u+.40*turbulence-.18);
     float lace=smoothstep(.45,.84,.49*cells.r+.34*fine.r+.33*fine.g);
     float edgeFade=1.-smoothstep(.88,1.,u);
     vec3 glass=mix(vec3(.018,.25,.36),vec3(.053,.65,.63),clamp(.65*coarse.b+.53*cells.b,0.,1.));
     glass*=mix(vec3(1.),vec3(.21,.45,.57),night518);
     vec3 tint=mix(glass,mist,min(1.,.045+.76*edge+.08*turbulence+.30*lace));
     gl_FragColor=vec4(tint,foam61.w*(.48+.38*edge+.14*lace)*smoothstep(.0,.16,u)*edgeFade);
    }`});
 mat.forceSinglePass=true;
 const lip=new T.Mesh(geo,mat);
 lip.name='Shore break • peeling lips';
 return lip
}
