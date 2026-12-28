import {support} from './jet-course-layout.js';
// Coordinates are in metres, +Z offshore. The break and the open-water chop
// use the same phases on both sides of the WebGL boundary. Reuse the ocean
// grid: no per-ride water, textures or vertex buffers.
// Use the epoch from the current room handshake and a monotonic local
// counter. The Date fallback also supports offline scene previews.
export const roomTime518=()=>.001*(Number.isFinite(globalThis.bwClock518)?globalThis.bwClock518+performance.now():Date.now());
const smooth=(lo,hi,x)=>{
 const u=Math.max(0,Math.min(1,(x-lo)/(hi-lo)));
 return u*u*(3-2*u)
};
export function surfSet(x,z,t){
 // Copy the Surf School break beside Beach Rentals. Match the GPU
 // displacement and the reflected normal without an extra wave pass.
 if(x<0)x+=95.5;
 const phase=.585*(z-63)+1.99*t+.092*(x-65);
 const swell=.5+.5*Math.cos(.176*(z-63)+.495*t);
 const size=(.56+.44*swell)*smooth(60.3,63,z)*(1-smooth(73,78,z))*
  smooth(58,61,x)*(1-smooth(71,74,x));
 const crest=.5+.5*Math.cos(phase);
 return size*(crest*crest-.28)
}
// Longer crossing swells arrive in groups. Keep the inner marina calm and
// the surf lesson's breaking wave separate. The same phases displace the
// existing ocean grid in the shader, with no additional draw or simulation.
export function waterHeight(x,z,t){
 const chop=.048*Math.sin(z*1.12+x*.26+1.83*t)+.031*Math.sin(z*.76-x*.48+1.48*t)
           +.015*Math.cos(z*1.58+x*.51+2.3*t);
 let sea=chop;
 if(z>76&&z<390){
  const set=.71+.29*Math.sin(.053*z-.029*x+.31*t);
  const a=Math.sin(.347*z+.139*x+1.81*t);
  const b=Math.sin(.241*z-.273*x+1.49*t);
  sea+=smooth(76,108,z)*(.278*set*(a+.16*(a*a-.5))+.134*b)
 }
 return .022+sea*smooth(60.1,62.7,z)*(1-smooth(346,390,z))+surfSet(x,z,t)
}
export const waveHeight=(x,z,t)=>support(x,z,t,waterHeight(x,z,t));
export const waveVertex518=`
 float waveHeight518(vec2 p,float t){
  float x=p.x,z=p.y;
  float chop=.048*sin(z*1.12+x*.26+1.83*t)+.031*sin(z*.76-x*.48+1.48*t)
           +.015*cos(z*1.58+x*.51+2.3*t);
  float groupAmp=.71+.29*sin(.053*z-.029*x+.31*t);
  float a=sin(.347*z+.139*x+1.81*t);
  float b=sin(.241*z-.273*x+1.49*t);
  chop+=smoothstep(76.,108.,z)*(.278*groupAmp*(a+.16*(a*a-.5))+.134*b);
  if(x<0.)x+=95.5;
  float phase=.585*(z-63.)+1.99*t+.092*(x-65.);
  float swell=.5+.5*cos(.176*(z-63.)+.495*t);
  float size=(.56+.44*swell)*smoothstep(60.3,63.,z)*(1.-smoothstep(73.,78.,z))
    *smoothstep(58.,61.,x)*(1.-smoothstep(71.,74.,x));
  float crest=.5+.5*cos(phase);
  return chop*smoothstep(60.1,62.7,z)*(1.-smoothstep(346.,390.,z))+size*(crest*crest-.28);
 }
`;
