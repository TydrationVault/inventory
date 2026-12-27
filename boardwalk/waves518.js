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
 const phase=.585*(z-63)+1.99*t+.092*(x-65);
 const swell=.5+.5*Math.cos(.176*(z-63)+.495*t);
 const size=(.56+.44*swell)*smooth(60.3,63,z)*(1-smooth(73,78,z))*
  smooth(58,61,x)*(1-smooth(71,74,x));
 const crest=.5+.5*Math.cos(phase);
 return size*(crest*crest-.28)
}
export function waveHeight(x,z,t){
 const chop=.056*Math.sin(z*1.12+x*.26+1.83*t)+.033*Math.sin(z*.76-x*.48+1.48*t)
           +.018*Math.cos(z*1.58+x*.51+2.3*t);
 return support(x,z,t,.022+chop*smooth(60.1,62.7,z)*(1-smooth(132,175,z))+surfSet(x,z,t))
}
export const waveVertex518=`
 float waveHeight518(vec2 p,float t){
  float x=p.x,z=p.y;
  float chop=.056*sin(z*1.12+x*.26+1.83*t)+.033*sin(z*.76-x*.48+1.48*t)
           +.018*cos(z*1.58+x*.51+2.3*t);
  float phase=.585*(z-63.)+1.99*t+.092*(x-65.);
  float swell=.5+.5*cos(.176*(z-63.)+.495*t);
  float size=(.56+.44*swell)*smoothstep(60.3,63.,z)*(1.-smoothstep(73.,78.,z))
    *smoothstep(58.,61.,x)*(1.-smoothstep(71.,74.,x));
  float crest=.5+.5*cos(phase);
  return chop*smoothstep(60.1,62.7,z)*(1.-smoothstep(132.,175.,z))+size*(crest*crest-.28);
 }
`;
