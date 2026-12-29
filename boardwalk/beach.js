import {pierPlan} from './layout.js?v=0728212e06';
export const picnic=[-15.4,44.3];
// Ground birds and their takeoff headings. Keep the middle bird's
// flight path clear of both the canopy and the rental loungers.
export const shoreGulls=[[-19.6,45.2,.38,1],[54,16,Math.PI,-1],[48,31,-.98,-1]];
// Landward service counter and recovery position on its wider front deck.
export const rentals={x:42.8,z:47.85},welcome={x:7.65,z:-1.78};
export const rentalsApproach=[rentals.x,rentals.z-3.30];
export function atRentalDesk(m){
 return Math.abs(m.x-rentals.x)<4.31&&m.z>rentals.z-5.02&&m.z<rentals.z-2.22&&Math.abs(m.y||0)<1.5
}
// The dry interaction spots double as dismount points. The corresponding
// hulls float offshore at z=61.2, past the wading transition.
export const surfLaunch=[65,59.04],surfWest=[54,59.04],kayakLaunch=[44,59.04];
// Two groups of three sculptures open onto a viewing lane by the champion.
export const podiums=[12,17,22,32,37,42].map(z=>[-6.5,z]);
// The last winner is separate from the six current entries. Preserve the
// full cross-beach aisle in front of their row, including for rescue ATVs.
export const showcase=[-11.75,27];
export const sandDisplays=[showcase,...podiums];
// Keep a player's avatar clear of the portrait and champion name.
export const sandApproach=[showcase[0]+3.47,showcase[1]];
export const sandSign=[-15.8,showcase[1]],welcomeRise=.86,welcomeWidth=2.84;
export const marquee={width:7.68,height:2.198,y:4.66,post:3.255};
export const dais={radius:2.01,top:1.235,offset:1.963,width:3.19};
// Paired bents under the two outer girders, with an extra-wide beach
// crossing for the rescue run near z=55. Shared by geometry and collision.
export const pierPiles=[60,62.4,64.81].flatMap(z=>[[-pierPlan.pile,z],[pierPlan.pile,z]]);
// Display stands carry different live sculptures. Use the model's actual
// height for bike takeoffs without moving any pedestrian or quest obstacles.
export const sandTops684=sandDisplays.map((_,i)=>({y:i%2?.705:.619}));
export const sandCaps684=new WeakMap();
export const sandSolids=sandDisplays.flatMap(([x,z],i)=>{
 const r=i?1.16:dais.radius;
 // Narrow strips approximate the round plinth, so the center aisle stays open.
 return Array.from({length:12},(_,j)=>{
  const lo=(j-6)*r/6,hi=(j-5)*r/6,d=Math.sqrt(r*r-Math.min(lo*lo,hi*hi));
  const box=[x-d,x+d,z+lo,z+hi,0,i?2.3:3.42];
  if(i)sandCaps684.set(box,sandTops684[i]);
  return box
 })
});
// Both framed faces project a little beyond the circular stone base.
for(const s of [-1,1]){
 const [x,z]=showcase,d=x+s*dais.offset;
 sandSolids.push([d-.1,d+.1,z-dais.width/2,z+dais.width/2,0,dais.top])
}
export function shoreAction(p){
 if(!p)return null;
 const {x,z}=p;
 if(Math.hypot(x-welcome.x,z-welcome.z)<2.35&&z< -1.4)return {id:'welcome',name:'Welcome Center'};
 if(Math.abs(p.y||0)<1.2&&sandDisplays.some(([u,v],i)=>Math.hypot(x-u,z-v)<(i?3.38:4.9)))return {id:'sand',name:'Sand sculptures'};
 return null
}
