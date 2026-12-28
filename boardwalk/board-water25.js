import {waterHeight} from './waves518.js';
// A board faces local +Z. Rotate the ocean gradient into the board's
// heading, then solve the two YXZ angles whose local up is that normal.
// Both mission boards and rentals sample the shader's room clock and
// actual break, without the virtual ramp support used by motorboats.
export function boardWater25(x,z,heading,t,out){
 const s=Math.sin(heading),c=Math.cos(heading),r=.18;
 const dx=(waterHeight(x+r,z,t)-waterHeight(x-r,z,t))/(2*r);
 const dz=(waterHeight(x,z+r,t)-waterHeight(x,z-r,t))/(2*r);
 const forward=dx*s+dz*c,side=dx*c-dz*s;
 out.y=waterHeight(x,z,t);
 out.pitch=Math.atan2(-forward,1);
 out.bank=Math.atan2(side,Math.hypot(1,forward));
 return out
}
