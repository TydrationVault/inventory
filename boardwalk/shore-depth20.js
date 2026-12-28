// Heights in metres relative to the sea plane. Preserve the start of
// the deep plain and the room's 92 cm wading / swimming threshold.
export const waterline=60.09, shelfLength=9/.39;
export function shoreDepth(z){
 const t=Math.min(1,Math.max(0,(z-waterline)/shelfLength));
 // The tangent is horizontal where dry sand enters the wash, and
 // horizontal again at the offshore seam. Depth at 2 m is 19 cm.
 return 9*t*t*(3-2*t)
}
