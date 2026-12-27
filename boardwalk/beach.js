import {pierPlan} from './layout.js?v=0728212e06';
// The packed models and their collision volumes share the same offsets.
// Each umbrella and chair set straddles the coast and life packs. Keep
// their translations in west-to-east order for rendering and collision.
export const loungeShifts=[[1,3.6],[-19,3.2],[-12,-7.8],[22,-13.4]];
export function shifted([x,z],[l,r,t,b,y,h,...extra]){return [l+x,r+x,t+z,b+z,y,h,...extra]}
export const rentals={x:-26,z:56.6},welcome={x:7.65,z:-1.78};
// Display fronts run parallel to the retaining wall between the stair
// landings. Keep the main approach on the seaward side of the champion.
export const podiums=[-15.7,-20.1,-24.5,-28.9,-33.3,-37.7].map(x=>[x,3]);
export const sandApproach=[podiums[0][0],podiums[0][1]+2.73];
// Offset the featured sculpture from the sightline through the middle
// of the display. Leave the 2.2 m circulation ring free around each plinth.
export const sandSign=[podiums[0][0]-1.23,.38],welcomeRise=.86;
// Paired bents under the two outer girders, with an extra-wide beach
// crossing for the rescue run near z=55. Shared by geometry and collision.
export const pierPiles=[17,25,33,41,49,59].flatMap(z=>[[-pierPlan.pile,z],[pierPlan.pile,z]]);
export const sandSolids=podiums.flatMap(([x,z],i)=>{
 const r=i?1.16:1.66;
 // Narrow strips approximate the round plinth, so the center aisle stays open.
 return Array.from({length:12},(_,j)=>{
  const lo=(j-6)*r/6,hi=(j-5)*r/6,d=Math.sqrt(r*r-Math.min(lo*lo,hi*hi));
  return [x-d,x+d,z+lo,z+hi,0,2.3]
 })
});
export function shoreAction(p){
 if(!p)return null;
 const {x,z}=p;
 if(Math.hypot(x-welcome.x,z-welcome.z)<2.35&&z< -1.4)return {id:'welcome',name:'Welcome Center'};
 if(Math.abs(p.y||0)<1.2&&podiums.some(([u,v])=>Math.hypot(x-u,z-v)<3.38))return {id:'sand',name:'Sand sculptures'};
 return null
}
