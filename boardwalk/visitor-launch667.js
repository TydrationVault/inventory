import * as land from './land.js?v=2612271115';
import {directions} from './directions.js';
import {swimLane24} from './seas.js?v=2612271115';

export const flightSeconds=2.05;
export const launchChance=.25;
const tide=.045;
export function landing(x,z){
 if(x>89.6||x< -123.6||z< -26.8||z>178)return;
 const ground=land.valid(x,z);
 if(ground)return {x,y:ground[0],z};
 if(z>=60.18&&!land.surface(x,z)&&swimLane24(x,z))return {x,y:tide,z,swim:true}
}
export function findLaunch(from,yaw){
 for(let distance=42;distance>=9;distance--){
  const end=landing(from.x+distance*Math.sin(yaw),from.z+distance*Math.cos(yaw));
  if(end)return end
 }
}
export function returnPath(){
 const guide=directions(land);
 return (from,to,swimming)=>{
  const dist=Math.hypot(to.x-from.x,to.z-from.z);
  const x=to.x+(from.x-to.x)*Math.min(1,1.19/(dist||1));
  const z=to.z+(from.z-to.z)*Math.min(1,1.19/(dist||1));
  const floor=land.valid(x,z,to.y);
  const goal=floor&&Math.abs(floor[0]-to.y)<.25?{x,z}:to;
  return guide(from,'',goal.x,goal.z,false,swimming).path24.slice(1)
 }
}
