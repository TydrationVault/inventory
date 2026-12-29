// The stairs point down the short wooden branch towards Surf School.
// One transform for the tower, landings, guard, camera and mission targets.
const x=58,z=30.2,foot=x-5.4;
export const lookout689=Object.freeze({
 x,z,foot,yaw:Math.PI/2,
 approach:Object.freeze([foot-1.1,z]),
 figure:x+.41,sign:x-.17,
 stairs:Object.freeze([foot,x,z-.83,z+.83]),
 base:Object.freeze([x,x+4.4,z-2.2,z+2.2,0,7.6]),
 rails:[-.78,.78].map(u=>[foot,x,z+u-.045,z+u+.045,0,3.64]),
 onSteps:(px,pz)=>Math.abs(pz-z)<.735&&px>=foot&&px<=x
});
