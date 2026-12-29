// All positions are in metres. The shack faces landward. The northern
// porch is shared by the instructor, his counter and the take-board task.
export const schoolSpot={x:42.8,z:47},schoolDoor=[schoolSpot.x,45],schoolDeck=[38.3,52.8,44.7,50.2];
export const instructor={x:45.7,z:43.8},meetKai=[instructor.x,42.55],loanBoard={x:39.6,z:44.68};
export const rackApproach={x:loanBoard.x,z:43.48};
export function atSchool(m){
 return m.x>=41.25&&m.x<=44.45&&m.z>=43.72&&m.z<46.25&&m.y<1
}
// Only the local footprint belongs to the cabin. Its awning and side
// entrance keep independent bounds in the same coordinate system.
const translate=([l,r,...rest])=>[schoolSpot.x-22+l,schoolSpot.x-22+r,...rest];
export const schoolSolids=[
 [18.25,25.45,46.25,49.95,0,3.5],[17.5,18.25,44.7,50.2,0,2.4],
 [17.8,20,44.7,46.25,0,2.35],[25.65,32,49.1,50.2,0,2.95],
 [31.4,32,44.7,50.2,0,2.92],[25.65,25.95,44.8,45.1,0,2.95]
].map(translate);
export const schoolRoof=[[17.2,25.85,44.2,50.55,3.35,5.85],[25.8,32.3,44.35,50.25,2.88,3.82]].map(translate);
