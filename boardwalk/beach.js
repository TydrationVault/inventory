import {pierPlan} from './layout.js?v=0728212e06';
export const picnic=[-15.4,44.3];
// Ground birds and their takeoff headings. Keep the middle bird's
// flight path clear of both the canopy and the rental loungers.
export const shoreGulls=[[-19.6,45.2,.38,1],[54,16,Math.PI,-1],[48,31,-.98,-1]];
// Ten feet inland. Keep the two waterline launch pads at their established coordinates.
export const rentals={x:-26,z:53.552},welcome={x:7.65,z:-1.78};
// The dry interaction spots double as dismount points. The corresponding
// hulls float offshore at z=61.2, past the wading transition.
export const surfLaunch=[65,59.04],surfWest=[-30.5,59.04],kayakLaunch=[-21.3,59.04];
// Display fronts run parallel to the retaining wall between the stair
// landings. Keep the main approach on the seaward side of the champion.
export const podiums=[-15.7,-20.1,-24.5,-28.9,-33.3,-37.7].map(x=>[x,3]);
// The last winner is separate from the six current entries. Preserve the
// full cross-beach aisle in front of their row, including for rescue ATVs.
export const showcase=[(podiums[2][0]+podiums[3][0])/2,8.85];
export const sandDisplays=[showcase,...podiums];
// Keep a player's avatar clear of the portrait and champion name.
export const sandApproach=[showcase[0]+2.05,showcase[1]+3.1];
export const sandSign=[showcase[0],.38],welcomeRise=.86,welcomeWidth=2.84;
export const marquee={width:7.68,height:2.198,y:4.66,post:3.255};
export const dais={radius:2.01,top:1.235,offset:1.963,width:3.19};
// Paired bents under the two outer girders, with an extra-wide beach
// crossing for the rescue run near z=55. Shared by geometry and collision.
export const pierPiles=[17,25,33,41,49,59].flatMap(z=>[[-pierPlan.pile,z],[pierPlan.pile,z]]);
export const sandSolids=sandDisplays.flatMap(([x,z],i)=>{
 const r=i?1.16:dais.radius;
 // Narrow strips approximate the round plinth, so the center aisle stays open.
 return Array.from({length:12},(_,j)=>{
  const lo=(j-6)*r/6,hi=(j-5)*r/6,d=Math.sqrt(r*r-Math.min(lo*lo,hi*hi));
  return [x-d,x+d,z+lo,z+hi,0,i?2.3:3.42]
 })
});
// Both framed faces project a little beyond the circular stone base.
for(const s of [-1,1]){
 const [x,z]=showcase,d=z+s*dais.offset;
 sandSolids.push([x-dais.width/2,x+dais.width/2,d-.1,d+.1,0,dais.top])
}
export function shoreAction(p){
 if(!p)return null;
 const {x,z}=p;
 if(Math.hypot(x-welcome.x,z-welcome.z)<2.35&&z< -1.4)return {id:'welcome',name:'Welcome Center'};
 if(Math.abs(p.y||0)<1.2&&sandDisplays.some(([u,v],i)=>Math.hypot(x-u,z-v)<(i?3.38:4.9)))return {id:'sand',name:'Sand sculptures'};
 return null
}
