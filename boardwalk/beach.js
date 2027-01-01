import {flights,boothX45} from './promenade-layout.js';
import {pierPlan} from './layout.js?v=0728212e06';
// Ground birds and their takeoff headings. Keep the middle bird's
// flight path clear of both the canopy and the rental loungers.
export const shoreGulls=[[-19.6,45.2,.38,1],[54,16,Math.PI,-1],[48,31,-.98,-1]];
// Landward service counter and recovery position on its wider front deck.
export const rentals={x:22,z:47.85},welcome={x:boothX45,z:-1.94};
export const welcomeApproach45=[welcome.x,welcome.z-1.85];
export const atGuide45=(x,z)=>z<welcome.z-.54&&Math.abs(x-welcome.x)<1.68&&Math.hypot(x-welcome.x,z-welcome.z)<2.8;
export const rentalsApproach=[rentals.x,rentals.z-3.30];
export function atRentalDesk(m){
 return Math.abs(m.x-rentals.x)<4.31&&m.z>rentals.z-5.02&&m.z<rentals.z-2.22&&Math.abs(m.y||0)<1.5
}
// The dry interaction spots double as dismount points. The corresponding
// hulls float offshore at z=61.2, past the wading transition.
export const surfLaunch=[65,59.04],surfWest=[54,59.04],kayakLaunch=[44,59.04];
// Use the inner stair edges. Keep a clear approach at both ends.
const left=flights[0][1],right=flights[1][0],spacing=(right-left-6.5)/6;
export const showcase=[(left+right)/2,5.4];
export const podiums=[-3,-2,-1,1,2,3].map(i=>[showcase[0]+i*spacing,showcase[1]]);
export const sandDisplays=[showcase,...podiums];
// Keep a player's avatar clear of the portrait and champion name.
export const sandApproach=[showcase[0],showcase[1]+3.47];
export const sandSign=[showcase[0],1.9],welcomeRise=.86,welcomeWidth=2.84;
export const marquee={width:7.68,height:2.198,y:4.66,post:3.255};
export const dais={radius:2.01,top:1.235,offset:1.963,width:3.19};
// Keep the 55 m rescue crossing centred in a full bay. The same stations
// drive both rows of supports, their crossbeams, navigation and collision.
const pitch141=6.25;
export const stemBents141=Array.from({length:9},(_,i)=>55+(i-6.5)*pitch141);
export const pierPiles=stemBents141.flatMap(z=>[[-pierPlan.pile,z],[pierPlan.pile,z]])
 .concat([[pierPlan.edge-.45,60.70],[pierPlan.edge-.45,(60.70+66.45)/2]]);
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
// Narrow bamboo supports for the two tow-station signs. Keep the
// walk-in lanes open, including both sides of the tandem dismount.
export const towPosts688=[15.2,36.2],towPostZ688=56.78;
for(const x of towPosts688){
 sandSolids.push([x-.133,x+.133,towPostZ688-.133,towPostZ688+.133,0,3.24],
  [x-2.17,x+2.17,towPostZ688-.144,towPostZ688+.144,2.37,3.82])
}
// Both framed faces project a little beyond the circular stone base.
for(const s of [-1,1]){
 const [x,z]=showcase,d=z+s*dais.offset;
 sandSolids.push([x-dais.width/2,x+dais.width/2,d-.1,d+.1,0,dais.top])
}
export function shoreAction(p){
 if(!p)return null;
 const {x,z}=p;
 if(atGuide45(x,z))return {id:'welcome',name:'Talk to Isla'};
 if(Math.abs(p.y||0)<1.2&&sandDisplays.some(([u,v],i)=>Math.hypot(x-u,z-v)<(i?3.38:4.9)))return {id:'sand',name:'Sand sculptures'};
 return null
}
