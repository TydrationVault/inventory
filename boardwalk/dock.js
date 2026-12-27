import {pierPlan} from './layout.js?v=0728212e06';
// The new timber deck shares these origins with collision and the six active bays.
export const centerZ=115, radius=16, walkRadius=15.30;
export const railR=radius-.19, steps=50, turn=2*Math.PI/steps;
const lamps=[4,8,16.5,18,22,28,32,33.5,42,46];
export const polar=(r,a,y)=>[r*Math.sin(a),y,centerZ-r*Math.cos(a)];
// Six positions on the outside of the fishing T. Keep the two retired
// IDs as aliases so saved quests and in-flight receipts remain valid.
export const counter={x:pierPlan.front,z:83};
export const bayNumbers=[1,2,3,3,4,4,5,6],activeBays=[0,1,3,4,6,7];
export const bayPoints=bayNumbers.map((number,id)=>({
 x:31.8,z:[79,82,85,91,94,97][number-1],yaw:Math.PI/2,number,retired:!activeBays.includes(id)
}));
export const lampPositions=lamps.map(i=>polar(railR,i*turn,7.644));
export const dockSolids=[
 [counter.x-.07,counter.x+pierPlan.depth,counter.z-1.4,counter.z+1.4,2,5.04],
 ...lamps.map(i=>{const [x,,z]=polar(railR,i*turn,0);return [x-.12,x+.12,z-.12,z+.12,2,7.78]})
];
