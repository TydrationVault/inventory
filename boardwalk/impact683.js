import {wakeAt683,wakeHeight689} from './tube-path675.js';
const sample={};
// Track the signed distance to the *moving* lip, on either side of the V.
// Only velocity across the face buys airtime. A passing wake still lifts a
// stationary hull but cannot launch it. No allocations inside physics steps.
export function crossWake683(s,vx,vz,dt){
 const previous=s.lastLip683;
 const rise=wakeAt683(s.x,s.z,sample);
 const d=s.lastLip683=sample.crest;
 s.kick683=0;
 s.rest683=Math.max(0,(s.rest683||0)-dt);
 if(rise>.36*wakeHeight689&&s.rest683===0&&Math.abs(previous-d)<1.9&&
    (previous<0&&d>=0||previous>0&&d<=0)){
  const normal=Math.abs(vx*sample.normalX+vz*sample.normalZ);
  if(normal>1.12){
   s.kick683=normal*Math.min(1,Math.sqrt(rise/(1.35*wakeHeight689)));
   s.rest683=.48
  }
 }
 return rise
}
