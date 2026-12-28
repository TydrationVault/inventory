// World metres. Heights for the sand mesh, collision, players and camera
// must use the same profile, including the underwater shelf and deep plain.
export const waterline=60.09,shelfLength=9/.39,swimDepth=.92,wadingLength=8;
const slope=swimDepth*1.45/wadingLength;
export function shoreDepth(z){
 const d=Math.max(0,z-waterline);
 if(d<wadingLength){
  // Level at the waterline. About 8 cm after 2 m, knee-deep near 5 m.
  const u=d/wadingLength;
  return swimDepth*u*u*(1.55-.55*u)
 }
 // Cubic Hermite continuation with the same tangent at hip depth and
 // zero slope where the existing 9 m deep sea and dive props begin.
 const span=shelfLength-wadingLength,t=Math.min(1,(d-wadingLength)/span);
 return swimDepth+(9-swimDepth)*t*t*(3-2*t)+slope*span*t*(1-t)*(1-t)
}
// Keep running through the wash. Blend leg drive into swimming only as
// the water rises above the knees. Share the curve in both directions.
export function shoreSpeed(z,stride,stroke){
 const u=Math.min(1,Math.max(0,(shoreDepth(z)-.34)/(swimDepth-.34)));
 return stride+(stroke-stride)*u*u*(3-2*u)
}
