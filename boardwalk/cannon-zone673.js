// The water guns pivot about their individual tripods on either rail.
export {beachY as cannonY} from './promenade-layout.js';
export const throw673=165;
export function inside673(side,x,z){
 return (side===-1||side===1)&&Number.isFinite(x)&&Number.isFinite(z)&&Math.hypot(x-2.4*side,z-29)<=throw673+.00001
}
export function aim673(side,angle,range){
 angle=Math.atan2(Math.sin(angle),Math.cos(angle));
 // Keep the reticle beyond the muzzle. Allow tiny roundoff in the
 // computed point without extending the server's spray radius.
 range=Math.min(throw673-.000001,Math.max(1.5,range));
 return {angle,range,x:side*(2.4+Math.cos(angle)*range),z:29+Math.sin(angle)*range}
}

// A logarithmic throw keeps short shots precise without needing extra
// swipes to reach open water. Both directions share the same endpoints.
const pitchSpan=Math.log(throw673/1.5)/.72;
export const cannonPitch140=range=>Math.log(throw673/Math.max(1.5,Math.min(throw673,range)))/pitchSpan;
export function fromView140(side,yaw,pitch){
 return aim673(side,Math.atan2(-Math.cos(yaw),side*Math.sin(yaw)),throw673*Math.exp(-Math.max(0,pitch)*pitchSpan))
}
