import {restBases,restShades} from './coast-rest.js';
import {amenitySolids,amenityRoofs} from './amenity-layout.js';
import {stringSolids} from './light-layout.js';
import {pierY,flights,promenadeY,rampHeight} from './promenade-layout.js';
import {sandSolids,sandSign,marquee,pierPiles,rentals,welcome,welcomeRise,welcomeWidth} from "./beach.js?v=7f56554600";
import {fairSolids,vaultCenter,pierPlan} from './layout.js?v=0728212e06';
import {dockSolids} from './dock.js?v=7f56554600';
import {hubBoxes,hubRoofs} from './hub-layout.js';
import {floods,gantry} from './terrain518.js';
import {bay,parked} from './garage-layout.js';
// X bounds, Z bounds, bottom, top in metres. Only explicit seventh-field
// surfaces admit a landing. Keep tall scenery, NPCs, and boundaries solid.
// One dimension for the taper, guardrails, gateway, and walk boundary.
// The iron posts are centred on the handrail where it crosses the arch.
export const entranceWidth=z=>5-(5-pierPlan.stem)*Math.max(0,Math.min(1,(z-1)/6));
const gateZ=2.77,gateBase=rampHeight(gateZ),drop=2+1.15*(gateZ-1)/7-gateBase;
export const pierGate={z:gateZ,x:entranceWidth(gateZ)-.1,sill:7.76-drop};
const {x:gx,z:gz,sill}=pierGate;
const streetBench=x=>[
 [x-.9,x+.9,-17.235,-16.75,0,.45,'wood'],
 [x-.9,x+.9,-17.29,-17.18,0,.91,'wood'],
 ...[-.75,.75].map(t=>[x+t-.034,x+t+.034,-17.20,-16.81,0,.68,'wood'])
];
export const wayposts=[-22,34.95];
const [marqueeX,marqueeZ]=sandSign;
// Match the two rental display hulls in coast-rescue. Each keel tapers
// independently, and a level landing surface lets feet clear the coaming
// and walk back off the bow without snagging on a taller adjacent slice.
const rentalHull=(dx,dz)=>{
 const x=rentals.x+dx,z=rentals.z+dz;
 return [[-1.97,-1.56,.17],[-1.56,-.96,.35],[-.96,.96,.45],[.96,1.56,.35],[1.56,1.963,.18]]
  .map(([a,b,w])=>[x-w,x+w,z+a,z+b,0,.53,'wood'])
};
export const streetBeds=[[-62,2.81,5.7],[-41.9,2.93,6.43],[-35.14,2.76,0],[-29.12,2.48,5.8],[-7.17,2.1,6],[9.9,2.54,0],[13.84,2.43,6.5],[29.19,2.63,5.14],[39.92,3.48,6.9],[55.43,2.34,5.47],[63.75,2.71,0]];
export default [
 ...[...floods.slice(0,-2),...gantry].map(([x,z])=>[x-.155,x+.155,z-.155,z+.155,0,4.8]),
 ...amenitySolids,
 // The rim is 41 cm and the soil 43 cm. Flower heads bend under
 // foot. Only the actual palm trunk should obstruct a jump above it.
 ...streetBeds.flatMap(([x,w,h])=>[
  [x-w/2-.041,x+w/2+.041,-17.405,-16.54,0,.427,'street'],
  ...(h?[[x-.222,x+.222,-17.193,-16.755,.36,h+.36]]:[])
 ]),
 ...dockSolids,...fairSolids,...sandSolids,
 ...[-1,1].flatMap(s=>[73,s>0?80.2:81].map(z=>[s*pierPlan.bench-.22,s*pierPlan.bench+.22,z-.83,z+.83,pierY,pierY+.95])) ,
 ...pierPiles.map(([x,z])=>[x-.18,x+.18,z-.18,z+.18,0,1.96]),
 // Match the stage rim with narrow world-space strips. The deck
 // itself is never a landing zone. Extend its back to the rail to close
 // the 32 cm sliver that would trap a player on a legacy save.
 ...(()=>{
  const yaw=Math.PI,c=Math.cos(yaw),s=Math.sin(yaw);
  const bounds=new Map();
  for(let i=0;i<=500;i++){
   const angle=(i/500-.5)*Math.PI;
   for(const [x,z] of [[3.68*Math.sin(angle),-1.54+3.61*Math.cos(angle)],[(i/500-.5)*7.36,-2.08]]){
    const width=1.14;
    const X=c*x*width+s*z,Z=vaultCenter.z+c*z-s*x*width,k=Math.floor(X*10);
    const r=bounds.get(k)||[k/10,(k+1)/10,Infinity,-Infinity,pierY,pierY+7.35];
    r[2]=Math.min(r[2],Z);r[3]=Math.max(r[3],Z);
    bounds.set(k,r)
   }
  }
  return [...bounds.values()]
 })(),
 [-66,66,-55,-27.42,0,14],
 // The horizontal rail is at one metre. Its end caps and uprights peak at 1.10.
 ...[-60.1,-36,-12.1,11.9,36,59.9].flatMap(x=>[
  [x-6,x+6,-17.64,-17.56,0,1,'street'],
  ...[-6,-4,-2,0,2,4,6].map(t=>[x+t-.051,x+t+.051,-17.65,-17.55,0,1.1,'street'])
 ]),
 // Bandstand, three open street rest stops and the directory posts.
 [-56.6,-51.4,-16.55,-11.35,0,4.2],
 [-54.92,-53.08,-11.48,-10.16,0,1.08,'wood'],
 ...restBases,
 ...wayposts.map(x=>[x-.143,x+.143,-17.343,-17.057,0,3.64]),
 ...[-32,16.5,32.5].flatMap(streetBench),
 // Only the edges of the three shallow stairways are solid.
 ...flights.flatMap(([l,r,a,b])=>[l+.085,r-.085].map(x=>[x-.074,x+.074,a-.064,b+.064,0,1.38,'wood'])),
 // Telescopes, beach prop and gate
 [2.39,2.99,57.74,58.26,3.15,4.82],
 [-2.99,-2.39,49.74,50.26,3.15,4.82],
 // Slim timber posts, open-deck footings and the pier strings.
 ...stringSolids,
 // The raised observation deck is accessed via the central stairs.
 [-40.2,-35.8,54.8,59.2,0,7.6],
 ...[-38.78,-37.22].map(x=>[x-.045,x+.045,49.4,54.8,0,3.64]),
 // Timber service bay, tool wall, tyres, rental counter and parked ATVs.
 ...bay(-1.80,.80,1.02,1.8,0,1.045),
 ...[-4.16,4.16].flatMap(x=>[-1.95,1.95].flatMap(z=>bay(x-.175,x+.175,z-.175,z+.175,0,3.13))),
 ...bay(-4.01,.71,-2.14,-1.91,0,3.1),...bay(-3.85,-.13,-1.91,-1.12,0,1.03),
 ...bay(-3.93,-2.54,.32,1,0,.91),...bay(1.17,3.83,-1.96,-1.15,0,1.63),
 ...bay(.34,1.32,.10,.72,0,1.14),
 ...parked.flatMap(([x,z])=>bay(x-.625,x+.625,z-1.035,z+1.035,0,1.115)),
 // Shore-side fascia and railings leave an open link to the ramp.
 [-73,-63.5,55,63,-.45,.85],[-73,-72.86,55,63,.86,1.93],
 ...[55,62.88].map(z=>[-73,-63.5,z,z+.12,.86,1.93]),
 [-63.62,-63.5,55,60,.86,1.93],[-63.62,-63.5,62,63,.86,1.93],
 [-71.48,-67.76,56.23,61.07,.86,5.16],[-67.76,-66.12,58.04,60.76,.86,4.24],
 ...[-gx,gx].map(x=>[x-.288,x+.288,gz-.288,gz+.288,gateBase-.05,sill]),
 [welcome.x-welcomeWidth/2,welcome.x+welcomeWidth/2,welcome.z-.10,welcome.z+.10,promenadeY,promenadeY+2.08+welcomeRise],
 // Posts line up with the edge of the sculpture sign.
 ...[-marquee.post,marquee.post].map(t=>[marqueeX+t-.12,marqueeX+t+.12,marqueeZ-.12,marqueeZ+.12,0,marquee.y+marquee.height/2+.184]),
 [rentals.x-2.5,rentals.x+2.5,rentals.z-1.65,rentals.z+1.65,0,3.3],
 [rentals.x-4.33,rentals.x-2.88,rentals.z-1.6,rentals.z+1.6,0,2.37],
 ...rentalHull(3.421,-.136),...rentalHull(4.699,.117),
 ...hubBoxes,
 [10.45,12.18,20.35,21.01,0,1.74],
 // Umbrella poles
 [51.96,52.38,47.54,47.66,0,3.19],
 [46.96,47.38,23.54,23.66,0,3.19],
 [74.96,75.38,52.54,52.66,0,3.19],
 // Beach furniture and dinghy.
 [74.16,75.84,59.55,64.18,0,7.7],
 [-10.58,-9.42,26.42,27.58,0.0,0.73,'wood'],
 [45.84,46.56,24.05,25.95,0.0,0.48,'wood'],
 [47.44,48.16,24.05,25.95,0.0,0.48,'wood'],
 [73.84,74.56,53.05,54.95,0.0,0.48,'wood'],
 [75.44,76.16,53.05,54.95,0.0,0.48,'wood'],
];

// Overhangs stop the camera and constrain jumps while leaving the floor clear.
export const roofs=[
 ...amenityRoofs,
 // Lintel and corner knees only. Keep the space below the arch open.
 [-gx-.315,gx+.315,gz-.325,gz+.325,sill-.084,sill+2.465],
 ...wayposts.map(x=>[x-1.24,x+1.24,-17.306,-17.094,2.238,3.482]),
 ...[-1,1].map(s=>[s*gx-.74,s*gx+.74,gz-.12,gz+.12,sill-1.35,sill]),
 // Bandstand and street canopies
 [-56.91,-51.09,-16.86,-11.04,4.2,8.3],
 ...restShades,
 ...hubRoofs,
 [rentals.x-2.95,rentals.x+2.95,rentals.z-2.22,rentals.z+2,2.59,4.35],
 ...bay(-4.75,4.75,-2.44,2.44,2.78,5.03),
 [-71.97,-67.27,55.82,61.48,3.55,5.85],[-67.76,-65.66,57.7,61.10,3.27,4.5],
 // Sand marquee and pennants
 [marqueeX-marquee.width/2,marqueeX+marquee.width/2,marqueeZ-.12,marqueeZ+.12,marquee.y-marquee.height/2-.322,marquee.y+marquee.height/2],
 // Umbrella fabric
 [51.33,53.33,46.6,48.6,2.61,3.19],
 [46.33,48.33,22.6,24.6,2.61,3.19],
 [74.33,76.33,51.6,53.6,2.61,3.19],
];
