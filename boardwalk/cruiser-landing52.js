// The foot of the ladder, shared by the room and the game client. While it is
// in use everyone else keeps walking, but slides around the landing instead
// of standing where the climber will arrive.
export const landing52={u:-.657,v:-3.198,r:.5};
export const onLanding52=(u,v,pad=0)=>Math.hypot(u-landing52.u,v-landing52.v)<landing52.r-pad;
export function aroundLanding52(u,v){
 if(!onLanding52(u,v))return {u,v};
 // Straight across the platform toward the clear centre aisle. Every point
 // on this side of the circle is open deck.
 const w=v-landing52.v;
 return {u:landing52.u+Math.sqrt(landing52.r**2-w*w)+1e-6,v}
}
