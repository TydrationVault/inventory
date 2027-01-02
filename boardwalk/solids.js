import {techSolids42,techRoof42,tech42} from './tech-layout42.js';
import {stores,fixtures} from './store-layout6817.js';
import {lookout689 as post689} from './rescue-layout689.js';
import {restBases,restShades} from './coast-rest.js';
import {amenitySolids,amenityRoofs} from './amenity-layout.js';
import {stringSolids} from './light-layout.js';
import {pierY,flights,promenadeY,rampHeight,beachWidth,gateZ} from './promenade-layout.js';
import {sandSolids,sandSign,marquee,pierPiles,rentals,welcome} from "./beach.js?v=7f56554600";
import {fairSolids,vaultCenter,pierPlan,arcadeSeats} from './layout.js?v=0728212e06';
import {dockSolids} from './dock.js?v=7f56554600';
import {hubBoxes,hubRoofs} from './hub-layout.js';
import {gantry} from './terrain518.js';
import {bay,parked} from './garage-layout.js';
// X bounds, Z bounds, bottom, top in metres. Only explicit seventh-field
// surfaces admit a landing. Keep tall scenery, NPCs, and boundaries solid.
// One dimension for the taper, guardrails, gateway, and walk boundary.
// Rail ends meet the gateway at dedicated brass ferrules.
export const entranceWidth=beachWidth;
const gateBase=rampHeight(gateZ);
export const pierGate={z:gateZ,x:3,span:3.72,sill:gateBase+5.52};
const {x:gx,z:gz,sill}=pierGate;
const streetBench=x=>[
 [x-.9,x+.9,-17.235,-16.75,0,.45,'wood'],
 [x-.9,x+.9,-17.29,-17.18,0,.91,'wood'],
 ...[-.75,.75].map(t=>[x+t-.034,x+t+.034,-17.20,-16.81,0,.68,'wood'])
];
const [marqueeX,marqueeZ]=sandSign;
// Match the two rental display hulls in coast-rescue. Each keel tapers
// independently, and a level landing surface lets feet clear the coaming
// and walk back off the bow without snagging on a taller adjacent slice.
const rentalHull=(dx,dz)=>{
 const x=rentals.x+dx*1.59,z=rentals.z+dz*1.04;
 return [[-1.97,-1.56,.17],[-1.56,-.96,.35],[-.96,.96,.45],[.96,1.56,.35],[1.56,1.963,.18]]
  .map(([a,b,w])=>[x-w*1.59,x+w*1.59,z+a*1.04,z+b*1.04,0,.53,'wood'])
};
export const streetBeds=[[-62,2.81,5.7],[-41.9,2.93,0],[-35.14,2.76,6.43],[-29.12,2.48,5.8],[-7.17,2.1,6],[13.03,2.43,6.5],[29.19,2.63,5.14],[39.92,3.48,6.9],[55.43,2.34,5.47],[58.73,2.71,0],
 ...[71.5,80,89,98].map((x,i)=>[x,2.71,5.7+.91*(i%3)])];
// Keep each iron rail and its collider on the same posts. The final
// section ends before the curb cut for the mountain course.
export const streetRails=[[-60.1,6],[-36,6],[-12.1,6],[11.9,6],[36,6],[59.9,0]];
 // Match the stage rim with narrow world-space strips. The base
 // keeps its narrow rear lip so the railing closes the last gap in
 // legacy saves. The upper volumes follow the lock and the two posts.
export const vaultBounds=(()=>{
  const {s,c}=vaultCenter;
  const bounds=new Map();
  for(let i=0;i<=500;i++){
   const angle=(i/500-.5)*Math.PI;
   for(const [x,z] of [[3.68*Math.sin(angle),-1.54+3.61*Math.cos(angle)],[(i/500-.5)*7.36,-2.08],[-3.68,-1.54-.54*i/500],[3.68,-1.54-.54*i/500]]){
    const width=1.14;
    const X=vaultCenter.x+c*x*width+s*z,Z=vaultCenter.z+c*z-s*x*width,k=Math.floor(X*10);
    const r=bounds.get(k)||[k/10,(k+1)/10,Infinity,-Infinity,pierY,pierY+.82];
    r[2]=Math.min(r[2],Z);r[3]=Math.max(r[3],Z);
    bounds.set(k,r)
   }
  }
  // These volumes rotate with the local stage axes. The frontmost
  // extent is the swept door, ending before the interaction point.
  const region=(l,r,back,front,bottom,top)=>{
   const points=[l,r].flatMap(x=>[back,front].map(z=>vaultCenter.at(x*1.14,z)));
   const xs=points.map(p=>p[0]),zs=points.map(p=>p[1]);
   return [Math.min(...xs),Math.max(...xs),Math.min(...zs),Math.max(...zs),
    pierY+bottom*1.13,pierY+top*1.13]
  };
  return [...bounds.values(),
   region(-1.56,1.56,-1.53,.50,.72,4.04),
   region(-1.20,2.16,.25,1.94,1.27,3.76),
   ...[-1,1].flatMap(d=>[
    region(d*2.37,d*3.14,-1.15,-.53,.69,.91),
    region(d*2.48,d*3.14,-1.03,-.53,.91,4.08),
    region(d*2.23,d*3.14,-1.03,-.53,4.08,4.70)
   ])
  ]
 })();
export default [
 ...gantry.map(([x,z])=>[x-.155,x+.155,z-.155,z+.155,3.91,9.33]),
 ...amenitySolids,
 // The rim is 41 cm and the soil 43 cm. Flower heads bend under
 // foot. Only the actual palm trunk should obstruct a jump above it.
 ...streetBeds.flatMap(([x,w,h])=>[
  [x-w/2-.041,x+w/2+.041,-17.405,-16.54,0,.427,'street'],
  ...(h?[[x-.222,x+.222,-17.193,-16.755,.36,h+.36]]:[])
 ]),
 // The first outlying palm now stands on the walkable golf frontage.
 // Bounds follow its taper and lean from pavement to crown in backdrop676.
 [100.84,101.23,-15.19,-14.86,0,6.2],
 ...dockSolids,...fairSolids,...sandSolids,
 ...arcadeSeats.flatMap(([x,z,yaw])=>{
  // The seat faces along x. Its back is the narrow strip behind the slats.
  const s=Math.sign(yaw),span=(a,b,h)=>[Math.min(x+s*a,x+s*b),Math.max(x+s*a,x+s*b),z-.83,z+.83,pierY,pierY+h];
  return [span(-.08,.22,.527),span(-.22,-.08,.95)]
 }),
 
 ...vaultBounds,
 // Walk-in shops share the street floor. The glass, shared wall, shelving,
 // counter tops and lintels block movement and camera rays at their true heights.
 [-66,tech42.x-tech42.half,-55,-27.42,0,14],
 ...techSolids42,
 // Velvet ropes on the Arena runner, leaving its full central approach clear.
 ...[-1,1].map(s=>[-43+s*2.61-.13,-43+s*2.61+.13,-26.32,-25.168,0,1.08]),
 [tech42.x+tech42.half,-32.7,-55,-27.42,0,14],[-12.3,50.852,-55,-27.42,0,14],
 [-32.7,-12.3,-55,-44.4,0,5.8],
 ...[-32.7,-22.5,-12.3].map(x=>[x-.10,x+.10,-44.5,-28.4,0,4.8]),
 ...Object.values(stores).flatMap(({x})=>[
  [x-5.1,x-1.5,-28.6,-28.4,0,4.8],[x+1.5,x+5.1,-28.6,-28.4,0,4.8]
 ]),
 ...fixtures.map(([l,r,t,b])=>[l,r,t,b,0,b-t<1.12?1.10:2.16]),
 // The horizontal rail is at one metre. Its end caps and uprights peak at 1.10.
 ...streetRails.flatMap(([x,end])=>[
  [x-6,x+end,-17.64,-17.56,0,1,'street'],
  ...[-6,-4,-2,0,2,4,6].filter(t=>t<=end).map(t=>[x+t-.051,x+t+.051,-17.65,-17.55,0,1.1,'street'])
 ]),
 // Three open street rest stops.
 ...restBases,
 ...[-32,16.5,32.5].flatMap(streetBench),
 // Only the edges of the three shallow stairways are solid.
 ...flights.flatMap(([l,r,a,b])=>[l+.085,r-.085].map(x=>[x-.074,x+.074,a-.064,b+.064,0,1.38,'wood'])),
 // Telescopes, beach prop and gate
 ...pierPiles.map(([x,z])=>[x-.18,x+.18,z-.18,z+.18,0,2.81]),
 [2.39,2.99,53.74,54.26,pierY,pierY+1.67],
 [-2.99,-2.39,49.74,50.26,pierY,pierY+1.67],
 // Slim timber posts, open-deck footings and the pier strings.
 ...stringSolids,
 // The raised observation deck is accessed via the central stairs.
 post689.base,...post689.rails,
 // Timber service bay, tool wall, tyres, rental counter and parked ATVs.
 ...bay(-1.80,.80,1.02,1.8,0,1.045),
 ...[-4.16,4.16].flatMap(x=>[-1.95,1.95].flatMap(z=>bay(x-.175,x+.175,z-.175,z+.175,0,3.13))),
 ...bay(-4.01,.71,-2.14,-1.91,0,3.1),...bay(-3.85,-.13,-1.91,-1.12,0,1.03),
 ...bay(-3.93,-2.54,.32,1,0,.91),...bay(1.17,3.83,-1.96,-1.15,0,1.63),
 ...bay(.34,1.32,.10,.72,0,1.14),
 ...parked.flatMap(([x,z])=>bay(x-.625,x+.625,z-1.035,z+1.035,0,1.115)),
 // Shore-side fascia and railings leave an open link to the ramp.
 [-54.1,-44.6,55,63,-.45,.85],
 [-52.58,-48.86,56.23,61.07,.86,5.16],[-48.86,-47.22,58.04,60.76,.86,4.24],
 ...[-gx,gx].map(x=>[x-.288,x+.288,gz-.288,gz+.288,gateBase-.05,sill]),
 // Counter and staff enclosure. Three overlapping strips trace the chamfered corners.
 ...[[.48,1.02],[.82,.82],[1.02,.48]].map(([a,b])=>[welcome.x-a,welcome.x+a,welcome.z-b,welcome.z+b,0,promenadeY+2.24]),
 [welcome.x-1.24,welcome.x+1.24,welcome.z-1.24,welcome.z+1.24,promenadeY+2.18,promenadeY+3.15],
 // Posts line up with the edge of the sculpture sign.
 ...[-marquee.post,marquee.post].map(t=>[marqueeX+t-.12,marqueeX+t+.12,marqueeZ-.12,marqueeZ+.12,0,marquee.y+marquee.height/2+.184]),
 [rentals.x-4.2,rentals.x+4.2,rentals.z-2.41,rentals.z+2.41,0,3.76],
 [rentals.x-6.88,rentals.x-4.58,rentals.z-1.67,rentals.z+1.67,0,2.37],
 ...rentalHull(3.421,-.136),...rentalHull(4.699,.117),
 ...hubBoxes,
 [10.45,12.18,20.35,21.01,0,1.74],
 // Kai’s shoreline dinghy.
 [74.16,75.84,59.55,64.18,0,7.7],
];

// Overhangs stop the camera and constrain jumps while leaving the floor clear.
export const roofs=[
 ...techRoof42,
 [-48.52,-37.48,-27.47,-24.95,4.01,7.12],
 [-32.7,-12.3,-44.5,-28.5,4.8,6.08],
 ...Object.values(stores).map(({x})=>[x-1.5,x+1.5,-28.7,-28.27,3.45,4.8]),
 ...amenityRoofs,
 // Lintel and corner knees only. Keep the space below the arch open.
 [-pierGate.span-.09,pierGate.span+.09,gz-.41,gz+.41,sill-.09,sill+2.71],
 ...[-1,1].flatMap(s=>[
  [s*gx-.49,s*gx+.49,gz-.13,gz+.13,sill-1.355,sill],
  [s*gx-1.02,s*gx+1.02,gz-.13,gz+.13,sill-.58,sill],
  [s*gx-1.405,s*gx+1.405,gz-.13,gz+.13,sill-.26,sill]
 ]),
 // Street canopies
 ...restShades,
 ...hubRoofs,
 [rentals.x-4.96,rentals.x+4.96,rentals.z-3.24,rentals.z+2.92,2.95,4.96],
 ...bay(-4.75,4.75,-2.44,2.44,2.78,5.03),
 [-53.07,-48.37,55.82,61.48,3.55,5.85],[-48.86,-46.76,57.7,61.10,3.27,4.5],
 // Sand marquee and pennants
 [marqueeX-marquee.width/2,marqueeX+marquee.width/2,marqueeZ-.12,marqueeZ+.12,marquee.y-marquee.height/2-.322,marquee.y+marquee.height/2],
];
