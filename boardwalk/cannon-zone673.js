// The water guns pivot about their individual tripods on either rail.
export {beachY as cannonY} from './promenade-layout.js';
export const throw673=55;
export function inside673(side,x,z){
 return (side===-1||side===1)&&Number.isFinite(x)&&Number.isFinite(z)&&Math.hypot(x-2.4*side,z-29)<=throw673+.00001
}
export function aim673(side,angle,range){
 angle=Math.atan2(Math.sin(angle),Math.cos(angle));
 // Keep the reticle beyond the muzzle. Allow tiny roundoff in the
 // computed point without extending the server's 55-metre radius.
 range=Math.min(throw673-.000001,Math.max(1.5,range));
 return {angle,range,x:side*(2.4+Math.cos(angle)*range),z:29+Math.sin(angle)*range}
}
