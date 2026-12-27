// Sample the public map, not the camera's aim point or a decorative roof.
// Coordinates are quantized exactly as they will reach the room.
import {valid,headroom,surface,quadFloor,underpassStart,walkEdge} from './land.js?v=2612271115';
import {clearWater} from './seas.js';
export function flyGround(at,clearance=2.1){
 if(![at?.x,at?.y,at?.z].every(Number.isFinite))return null;
 const x=+at.x.toFixed(3),z=+at.z.toFixed(3);
 const floor=surface(x,z,at.y);
 if(floor){
  const y=floor[0];
  if(y>at.y+.06){
   // While inspecting the underside, stay on the lower rescue passage.
   if(z>=underpassStart&&Math.abs(x)<walkEdge(z)&&quadFloor(x,z))return {x,z,y:0,layer:'below'};
   return null
  }
  const footing=valid(x,z,y,clearance);
  if(!footing||footing[2]||headroom(x,z,y)<clearance)return null;
  // Reject tiny pockets between scenery which have no walkable exit.
  for(const [dx,dz] of [[0,.43],[.43,0],[0,-.43],[-.43,0]]){
   const next=valid(x+dx,z+dz,y,clearance);
   if(next&&Math.abs(next[0]-y)<.35)return {x,z,y,layer:'land'}
  }
  return null
 }
 if(x< -123.9||x>89.9||z>146||!clearWater(x,z))return null;
 return {x,z,y:0,layer:'water'}
}
