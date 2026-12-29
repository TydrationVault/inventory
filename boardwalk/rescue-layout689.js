// The lookout faces the ocean. Keep its center fixed at (60.2, 6).
// Anchor the landing, stairs, guard and mission targets to its front edge.
const x=60.2,z=8.2,foot=13.6;
export const lookout689=Object.freeze({
 x,z,foot,yaw:Math.PI,
 approach:Object.freeze([x,14.7]),
 figureZ:z-.41,signZ:z+.17,
 stairs:Object.freeze([x-.83,x+.83,z,foot]),
 base:Object.freeze([x-2.2,x+2.2,z-4.4,z,0,7.6]),
 rails:[-.78,.78].map(u=>[x+u-.045,x+u+.045,z,foot,0,3.64]),
 onSteps:(px,pz)=>Math.abs(px-x)<.735&&pz<=foot&&pz>=z
});
