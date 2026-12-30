// Coordinates in metres, +Z seaward. The walking floor, camera, rail,
// swimmers, navigation and fishing decals all share the same timber lip.
// Keep the seaward limit and exit in sync with room bikeDeck682 / ladders.
export const fishingT=Object.freeze({
 back:138.34,front:149.34,half:11,rail:149.21,cap:.55,
 exit:147.72,bays:148.14,center:143.84,
 xs:Object.freeze([9,5.4,1.8,-1.8,-5.4,-9])
});
// Leave a clear 1.8 m landing between two low casting rails. No rail is
// placed across the central ladder or across the original front edge.
export const castingRails=Object.freeze([-1,1].map(side=>
 Object.freeze([side*.90,fishingT.rail,side*(fishingT.half-.12),fishingT.rail])));
