// A half-hour is an exact divisor of the room epoch. The visual override
// never changes the clock used by game physics, rentals or missions.
import * as T from './three.js?v=18a1fb25';
import {atmosphere} from './horizon16.js';
const {min,max,cos,sin,PI}=Math;
const ease=u=>(u=min(1,max(0,u)),u*u*(3-2*u));
const presets={day:555,sunset:1158,night:1470,sunrise:1741};
export function sun518(seconds,out={}){
 const t=((seconds%1800)+1800)%1800;
 const morning=t>=1680,setting=t>=1080&&!morning,day=t<1080;
 const s=Math.min(1,(t-1080)/180),d=(t-1680)/120;
 out.mode=day?'day':t<1260?'sunset':morning?'sunrise':'night';
 out.phase=t;
 out.night=day?0:morning?1-ease(d/.789):ease((s-.51)/.49);
 out.twilight=day?0:morning?ease(d/.32)*(1-ease((d-.48)/.52)):ease(s/.38)*(1-ease((s-.768)/.232));
 out.dawn=morning?out.twilight:0;
 // The lighthouse sits to port beyond the outer wheel. Approach the
 // same open strip of horizon on either side of night. Preserve the
 // daytime arc and interpolate before the sun is close to the water.
 const horizon=.854;
 out.east=day?.67*cos(PI*.5*ease(t/1080)):morning?horizon+(.67-horizon)*ease((d-.38)/.62):horizon*ease(s/.57);
 out.height=day?.478+.54*sin(PI*t/1080):morning?-.147+.625*d:-.147+.625*(1-s);
 out.moonX=.38-.233*ease((t-1220)/510);
 out.moonY=.19+.219*sin(PI*ease((t-1200)/510));
 out.moon=day?0:morning?1-ease((d-.064)/.286):ease((s-.703)/.227);
 return out
}

// Three periodic noise fields packed into a single small texture. A pair
// of scrolling samples gives both the low cumulus and wispy high cloud.
// The day/night and mobile shaders use the same cheap two reads.
function cloudAtlas(signal){
 const N=192,c=document.createElement('canvas');
 c.width=c.height=N;
 const ctx=c.getContext('2d'),pixels=ctx.createImageData(N,N),buf=pixels.data;
 let seed=151817;
 function field(n){
  const g=new Float32Array(n*n);
  for(let i=0;i<g.length;i++)g[i]=((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  return (x,y)=>{
   const i=x*n,j=y*n,a=i|0,b=j|0,u=ease(i-a),v=ease(j-b);
   const A=b*n,B=(b+1)%n*n,r=(a+1)%n;
   return ((1-u)*g[A+a]+u*g[A+r])*(1-v)+((1-u)*g[B+a]+u*g[B+r])*v
  }
 }
 const a=field(6),b=field(12),d=field(24),e=field(48),f=field(96),w=field(5);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const u=x/N,v=y/N,i=4*(x+y*N);
  const large=a(u,v),fluff=b(u,v),mid=d(u,v),fine=e(u,v),dust=f(u,v);
  buf[i]=255*(.49*large+.237*fluff+.14*mid+.085*fine+.048*dust);
  buf[i+1]=255*(.36*fluff+.27*mid+.225*fine+.145*dust);
  buf[i+2]=255*w(u,v);buf[i+3]=255;
 }
 ctx.putImageData(pixels,0,0);
 const map=new T.CanvasTexture(c);
 map.name='Maritime clouds';map.wrapS=map.wrapT=1000;
 signal.addEventListener('abort',()=>map.dispose(),{once:true});
 return map
}
export function sunlight(uniform,renderer,light,fill,fog,signal){
 const phase={},last=new T.Vector3(),source=new T.Vector3();
 // Hue sets are direct light, upper hemisphere, bounced sand and haze.
 const tones=[0xffedd4,0xff9851,0xffb37f,0x9dbdff,
              0xfffafa,0xffc4ba,0xffd6d7,0xa4befe,
              0xffe6c5,0xffac87,0xffc69d,0x887799,
              atmosphere,0x9dc3ea,0xa3d4f6,0x293c62].map(c=>new T.Color(c));
 const sun=uniform.sunDir518.value,moon=new T.Vector3();
 uniform.moonDir15={value:moon};uniform.dawn15={value:0};
 uniform.weather15={value:cloudAtlas(signal)};
 let override=null,refresh=true;
 const mode=m=>{
  const next=Number.isFinite(m)?m:Object.hasOwn(presets,m)?presets[m]:null;
  if(next!==override){override=next;refresh=true}
 };
 function tone(c,i,inside){
  c.copy(tones[i]);
  if(inside)return;
  c.lerp(tones[i+(phase.dawn>0?2:1)],phase.twilight).lerp(tones[i+3],phase.night)
 }
 function update(seconds,indoor){
  sun518(override??seconds,phase);
  const {night,twilight,dawn,east,height}=phase;
  uniform.night518.value=night;
  uniform.twilight518.value=twilight;
  uniform.dawn15.value=dawn;
  sun.set(east,height,1).normalize();
  moon.set(phase.moonX,phase.moonY,1).normalize();
  tone(fog,12,indoor);tone(light.color,0,indoor);
  tone(fill.color,4,indoor);tone(fill.groundColor,8,indoor);
  light.intensity=indoor?2.22:2.33-1.19*night-.21*twilight;
  fill.intensity=indoor?1.6:1.6-.39*night+.15*twilight;
  // One directional light. Meter the expensive shadow refresh by angle,
  // independent of display FPS. Orbit the same target as its sky disc.
  source.copy(sun).lerp(moon,phase.moon).normalize();
  light.position.copy(light.target.position).addScaledVector(source,235);
  if(refresh||last.distanceToSquared(source)>.000066){
   last.copy(source);refresh=false;renderer.shadowMap.needsUpdate=true
  }
 }
 return {mode,update}
}

// Draw the solar disc and optical halo in the existing sky pass. The
// infinite-sky direction remains identical through camera zoom and flight.
export const sky15=`
uniform float night518,twilight518,dawn15,time;
uniform vec3 sunDir518,moonDir15;
uniform sampler2D weather15;
varying vec3 wp;
float starSeed(vec2 p){
 vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);
 return fract((q.x+q.y)*q.z);
}
void main(){
 vec3 d=normalize(wp-cameraPosition);
 float h=max(0.,d.y),n=night518,dawn=dawn15;
 float sunset=max(0.,twilight518-dawn);
 float rd=distance(d,sunDir518);
 float nearSun=exp(-2.17*rd);
 // Directly facing the sun the warm band is broader and more luminous.
 vec3 clear=mix(vec3(.624,.878,.969),vec3(.393,.797,1.),smoothstep(.0,.17,h));
 clear=mix(clear,vec3(.154,.560,.926),smoothstep(.096,.35,h));
 clear=mix(clear,vec3(.061,.282,.66),smoothstep(.25,.83,h));
 vec3 ember=mix(vec3(.996,.53,.292),vec3(1.,.74,.332),nearSun);
 ember=mix(ember,vec3(.992,.349,.293)+nearSun*vec3(.093,.125,.032),smoothstep(.003,.144,h));
 ember=mix(ember,vec3(.655,.23,.455),smoothstep(.099,.297,h));
 ember=mix(ember,vec3(.234,.119,.408),smoothstep(.215,.49,h));
 ember=mix(ember,vec3(.085,.073,.285),smoothstep(.40,.84,h));
 vec3 pink=mix(vec3(1.,.806,.484),vec3(1.,.60,.608),smoothstep(.0,.159,h));
 pink=mix(pink,vec3(.678,.527,.812),smoothstep(.11,.35,h));
 pink=mix(pink,vec3(.16,.34,.722),smoothstep(.29,.80,h));
 vec3 dark=mix(vec3(.15,.238,.374),vec3(.071,.105,.25),smoothstep(.0,.26,h));
 dark=mix(dark,vec3(.018,.025,.123),smoothstep(.17,.83,h));
 vec3 col=mix(mix(mix(clear,ember,sunset),pink,dawn),dark,n);
 float slow=mod(time,86400.)/86400.;
 vec2 air=d.xz/(h+.115);
 vec3 wisps=texture2D(weather15,air*.159+vec2(17.,2.)*slow).rgb;
 vec3 low=texture2D(weather15,.087*air+.061*wisps.bb+vec2(28.,-3.)*slow).rgb;
 float mask=smoothstep(.009,.097,h)*(1.-smoothstep(.55,.96,h)*.53);
 float breakup=low.r+.19*(wisps.g-.5);
 float cloud=mask*smoothstep(.465,.676,breakup);
 float feather=mask*smoothstep(.531,.707,wisps.r+.116*(low.g-.48));
 float silver=1.-smoothstep(.509,.678,breakup);
 vec3 puffs=mix(vec3(.746,.864,.962),vec3(1.,.986,.91),.64*silver+.6*low.g);
 vec3 copper=mix(vec3(.366,.126,.315),vec3(1.,.52,.299),.81*silver+.22*low.b);
 copper+=nearSun*vec3(.42,.17,.035);
 copper=mix(copper,mix(vec3(.632,.363,.596),vec3(1.,.819,.702),silver),dawn);
 puffs=mix(mix(puffs,copper,twilight518),vec3(.207,.257,.428),n);
 if(n>.001){
  vec2 grid=154.*d.xz/(1.+h);
  float seed=starSeed(floor(grid));
  float star=length(fract(grid)-.5);
  float spark=smoothstep(.922,1.,seed)*(1.-smoothstep(.022,.169,star));
  col+=vec3(.89,.935,1.)*spark*n*smoothstep(.032,.18,h)*(.80+.2*sin(time*.85+seed*716.));
  float moon=distance(d,moonDir15);
  float moonlight=n*(1.-smoothstep(-.095,-.016,sunDir518.y));
  col+=vec3(.29,.41,.642)*moonlight*(.43*exp(-6.*moon)+.63*exp(-23.*moon));
  col=mix(col,vec3(.92,.948,1.)-.099*low.g,moonlight*(1.-smoothstep(.035,.038,moon)));
 }
 col=mix(col,mix(puffs,vec3(.977,.827,.779),.22*(1.-n)),feather*.38);
 col=mix(col,puffs,cloud*(.90-.4*n));
 float red=1.-smoothstep(.064,.416,sunDir518.y);
 float size=.034+.028*red;
 float surface=1.-smoothstep(size-.0025,size+.0025,rd);
 float halo=max(0.,rd-size);
 vec3 gold=mix(vec3(.991,.9,.545),vec3(1.,.488,.087),red);
 float lit=(1.-n*n)*smoothstep(-.075,.012,sunDir518.y);
 float mist=exp(-abs(d.y)*13.)*nearSun;
 col+=lit*gold*(.185*exp(-4.25*halo)+.281*exp(-17.*halo)+.153*exp(-67.*halo)+.31*red*mist);
 vec3 disk=mix(vec3(1.,1.,.977),vec3(1.,.749,.204),red);
 disk+=.165*vec3(.0,.72,1.)*clamp((d.y-sunDir518.y)/size,-1.,1.);
 float veil=cloud*.17+feather*.074;
 col=mix(col,disk,surface*(1.-veil)*smoothstep(-.015,-.001,d.y));
 gl_FragColor=vec4(col,1.);
}`;
