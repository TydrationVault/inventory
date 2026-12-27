import {sandSolids,sandSign,pierPiles,rentals,welcome,loungeShifts,shifted} from "./beach.js?v=7f56554600";
import {fairSolids,vaultCenter,pierPlan,approachLamps} from './layout.js?v=0728212e06';
import {dockSolids} from './dock.js?v=7f56554600';
import {hubBoxes,hubRoofs} from './hub-layout.js';
// Short strips follow the garage's 8 degree yaw. Keep the service
// aisle and the space between parked machines open to pedestrians.
function bay(l,r,t,b,lo,hi){
 const s=Math.sin(-.14),c=Math.cos(-.14),n=Math.ceil((r-l)/.6);
 return Array.from({length:n},(_,i)=>{
  const a=l+(r-l)*i/n,h=l+(r-l)*(i+1)/n;
  return [-106+a*c+b*s,-106+h*c+t*s,5.35+t*c-a*s,5.35+b*c-h*s,lo,hi]
 })
}
// X bounds, Z bounds, bottom, top in metres. Only explicit seventh-field
// surfaces admit a landing. Keep tall scenery, NPCs, and boundaries solid.
// One dimension for the taper, guardrails, gateway, and walk boundary.
// The iron posts are centred on the handrail where it crosses the arch.
export const entranceWidth=z=>5-(5-pierPlan.stem)*Math.max(0,Math.min(1,(z-1)/6));
const gateZ=2.77;
export const pierGate={z:gateZ,x:entranceWidth(gateZ)-.1,sill:7.76,board:4.38,unit:.577,mid:6.49,hanger:1.39};
const {x:gx,z:gz,sill,unit,mid,board}=pierGate;
const streetBench=x=>[
 [x-.9,x+.9,-17.235,-16.75,0,.45,'wood'],
 [x-.9,x+.9,-17.29,-17.18,0,.91,'wood'],
 ...[-.75,.75].map(t=>[x+t-.034,x+t+.034,-17.20,-16.81,0,.68,'wood'])
];
const deckBench=x=>[
 [x-.75,x+.75,-2.14,-1.677,2,2.46,'wood'],
 [x-.75,x+.75,-2.155,-2.09,2,2.86,'wood']
];
const [marqueeX,marqueeZ]=sandSign;
export const streetBeds=[[-62,2.81,5.7],[-41.9,2.93,6.43],[-35.14,2.76,0],[-29.12,2.48,5.8],[-7.17,2.1,6],[9.9,2.54,0],[13.84,2.43,6.5],[29.19,2.63,5.14],[39.92,3.48,6.9],[55.43,2.34,5.47],[63.75,2.71,0]];
export default [
 ...streetBeds.map(([x,w,h])=>[x-w/2-.041,x+w/2+.041,-17.405,-16.54,0,h?h+1.7:1.1]),
 ...dockSolids,...fairSolids,...sandSolids,
 ...[-1,1].flatMap(s=>[73,s>0?80.2:81].map(z=>[s*5.696-.22,s*5.696+.22,z-.83,z+.83,2,2.95])) ,
 ...pierPiles.map(([x,z])=>[x-.18,x+.18,z-.18,z+.18,0,1.96]),
 // Match the stage rim with narrow world-space strips. The deck
 // itself is never a landing zone.
 ...(()=>{
  const yaw=Math.PI,c=Math.cos(yaw),s=Math.sin(yaw);
  const bounds=new Map();
  for(let i=0;i<=500;i++){
   const angle=(i/500-.5)*Math.PI;
   for(const [x,z] of [[4.11*Math.sin(angle),-1.54+3.61*Math.cos(angle)],[(i/500-.5)*8.22,-1.72]]){
    const X=c*x+s*z,Z=vaultCenter.z+c*z-s*x,k=Math.floor(X*10);
    const r=bounds.get(k)||[k/10,(k+1)/10,Infinity,-Infinity,2,7.7];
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
 [-46.24,-45.76,-17.44,-16.96,0.0,4.99],
 [-22.24,-21.76,-17.44,-16.96,0.0,4.99],
 [6.76,7.24,-17.44,-16.96,0.0,4.99],
 [34.71,35.19,-17.44,-16.96,0.0,4.99],
 [47.76,48.24,-17.44,-16.96,0.0,4.99],
 // Bandstand, kiosks, shelter and café. The extended roofs are independent of the bases.
 [-56.6,-51.4,-16.55,-11.35,0,4.2],
 [-54.92,-53.08,-11.48,-10.16,0,1.08,'wood'],
 [-39.95,-36.05,-14.98,-11.1,0,3.95],
 [-14.78,-9.22,-15.97,-13.43,0,3.38],
 [10,14,-15.22,-11,0,4.1],
 [11.15,12.85,-11.18,-10.76,0,1.28],
 [9.39,10.3,-13.76,-12.24,0,0.9,'wood'],
 [13.7,14.61,-13.76,-12.24,0,0.9,'wood'],
 [9.275,9.445,-15.725,-15.555,0,3.8],
 [9.275,9.445,-10.445,-10.275,0,3.8],
 [14.555,14.725,-15.725,-15.555,0,3.8],
 [14.555,14.725,-10.445,-10.275,0,3.8],
 ...[-32,16.5,32.5].flatMap(streetBench),
 // Deck seating, lamps and telescopes
 ...[-57,-37.4,28.16,48,60].flatMap(deckBench),
 [-55.01,-54.59,-1.89,-1.47,1.99,5.97],
 [-29.91,-29.49,-1.89,-1.47,1.99,5.97],
 [-15.41,-14.99,-1.89,-1.47,1.99,5.97],
 [25.79,26.21,-1.89,-1.47,1.99,5.97],
 [43.19,43.61,-1.89,-1.47,1.99,5.97],
 [-22.26,-21.74,-2.4,-1.59,2,3.67],
 [13.74,14.26,-2.4,-1.59,2.0,3.67],
 // Telescopes, beach prop and gate
 [2.39,2.99,57.74,58.26,3.15,4.82],
 [-2.99,-2.39,49.74,50.26,3.15,4.82],
 // Lamp posts follow the long approach.
 ...approachLamps.flatMap(z=>[-pierPlan.lamp,pierPlan.lamp].map(x=>[
  x-.19,x+.19,z-.19,z+.19,2+1.15*Math.min(1,(66-z)/7),9.3
 ])),
 // The raised observation deck is accessed via the central stairs.
 [-52.2,-47.8,54.8,59.2,0,7.6],
 ...[-50.78,-49.22].map(x=>[x-.045,x+.045,49.4,54.8,0,3.64]),
 // Timber service bay, tool wall, tyres, rental counter and parked ATVs.
 ...bay(-1.80,.80,1.02,1.8,0,1.045),
 ...[-4.16,4.16].flatMap(x=>[-1.95,1.95].flatMap(z=>bay(x-.175,x+.175,z-.175,z+.175,0,3.13))),
 ...bay(-4.01,.71,-2.14,-1.91,0,3.1),...bay(-3.85,-.13,-1.91,-1.12,0,1.03),
 ...bay(-3.93,-2.54,.32,1,0,.91),...bay(1.17,3.83,-1.96,-1.15,0,1.63),
 ...bay(2.81,3.81,.10,.72,0,1.14),
 ...[[.8413,3.82],[3.3587,3.768]].flatMap(([x,z])=>bay(x-.625,x+.625,z-1.035,z+1.035,0,1.115)),
 // Shore-side fascia and railings leave an open link to the ramp.
 [-73,-63.5,55,63,-.45,.85],[-73,-72.86,55,63,.86,1.93],
 ...[55,62.88].map(z=>[-73,-63.5,z,z+.12,.86,1.93]),
 [-63.62,-63.5,55,60,.86,1.93],[-63.62,-63.5,62,63,.86,1.93],
 [-71.48,-67.76,56.23,61.07,.86,5.16],[-67.76,-66.12,58.04,60.76,.86,4.24],
 ...[-gx,gx].map(x=>[x-.288,x+.288,gz-.288,gz+.288,2,sill]),
 [welcome.x-.9,welcome.x+.9,welcome.z-.08,welcome.z+.08,2,4.08],
 // Posts line up with the edge of the sculpture sign.
 ...[-2,2].map(t=>[marqueeX+t-.11,marqueeX+t+.11,marqueeZ-.11,marqueeZ+.11,0,4.64]),
 [rentals.x-2.5,rentals.x+2.5,rentals.z-1.65,rentals.z+1.65,0,3.3],
 [rentals.x-4.33,rentals.x-2.88,rentals.z-1.6,rentals.z+1.6,0,2.37],
 [rentals.x+2.94,rentals.x+5.17,rentals.z-2.13,rentals.z+2.13,0,.63],
 ...hubBoxes,
 ...[[-36,24.5],[54,16],[48,31]].map(([x,z])=>[x-.3,x+.3,z-.3,z+.3,0,.4,'sand']),
 [10.45,12.18,20.35,21.01,0,1.74],
 // Umbrella poles
 shifted(loungeShifts[1],[-13.04,-12.62,7.94,8.06,0,3.19]),
 shifted(loungeShifts[3],[-40.04,-39.62,24.54,24.66,0,3.19]),
 [51.96,52.38,47.54,47.66,0,3.19],
 shifted(loungeShifts[2],[-13.04,-12.62,18.94,19.06,0,3.19]),
 shifted(loungeShifts[0],[-40.04,-39.62,7.54,7.66,0,3.19]),
 [46.96,47.38,23.54,23.66,0,3.19],
 [74.96,75.38,52.54,52.66,0,3.19],
 // Beach furniture and dinghy.
 shifted(loungeShifts[1],[-12.35,-11.65,8.36,9.72,0.0,0.95,'wood']),
 shifted(loungeShifts[3],[-41.16,-40.44,25.05,26.95,0.0,0.48,'wood']),
 [74.16,75.84,59.55,64.18,0,7.7],
 shifted(loungeShifts[0],[-41.16,-40.44,8.05,9.95,0.0,0.48,'wood']),
 shifted(loungeShifts[0],[-39.56,-38.84,8.05,9.95,0.0,0.85,'wood']),
 shifted(loungeShifts[1],[-11.52,-10.52,8.5,9.98,0.0,0.95,'wood']),
 shifted(loungeShifts[2],[-12.35,-11.65,19.36,20.72,0.0,0.95,'wood']),
 shifted(loungeShifts[2],[-11.52,-10.52,19.5,20.98,0.0,0.95,'wood']),
 shifted(loungeShifts[3],[-39.56,-38.84,25.05,26.95,0.0,0.85,'wood']),
 [-10.58,-9.42,26.42,27.58,0.0,0.73,'wood'],
 [45.84,46.56,24.05,25.95,0.0,0.48,'wood'],
 [47.44,48.16,24.05,25.95,0.0,0.48,'wood'],
 [73.84,74.56,53.05,54.95,0.0,0.48,'wood'],
 [75.44,76.16,53.05,54.95,0.0,0.48,'wood'],
];

// Overhangs stop the camera and constrain jumps while leaving the floor clear.
export const roofs=[
 // Lintel, suspended directions and curved corner knees. The full floor
 // and the two former post locations stay open for players and pets.
 [-gx-.315,gx+.315,gz-.325,gz+.325,sill-.084,sill+2.465],
 [-board/2,board/2,gz-.156,gz+.156,mid-unit*1.87,sill],
 ...[-1,1].map(s=>[s*gx-.74,s*gx+.74,gz-.12,gz+.12,sill-1.35,sill]),
 // Bandstand, street canopies, ice cream, shelter, café
 [-56.91,-51.09,-16.86,-11.04,4.2,8.3],
 [-40.63,-35.37,-15.1,-10.42,3.42,7.05],
 [-15,-9,-16.4,-13,3.38,5.38],
 [9.18,14.82,-15.82,-10.18,3.44,5.86],
 ...hubRoofs,
 [rentals.x-2.95,rentals.x+2.95,rentals.z-2.22,rentals.z+2,2.59,4.35],
 ...bay(-4.75,4.75,-2.44,2.44,2.78,5.03),
 [-71.97,-67.27,55.82,61.48,3.55,5.85],[-67.76,-65.66,57.7,61.10,3.27,4.5],
 // Sand marquee and pennants
 [marqueeX-2.74,marqueeX+2.74,marqueeZ-.11,marqueeZ+.11,2.64,4.47],
 // Umbrella fabric
 shifted(loungeShifts[1],[-13.67,-11.67,7,9,2.61,3.19]),
 shifted(loungeShifts[3],[-40.67,-38.67,23.6,25.6,2.61,3.19]),
 [51.33,53.33,46.6,48.6,2.61,3.19],
 shifted(loungeShifts[2],[-13.67,-11.67,18,20,2.61,3.19]),
 shifted(loungeShifts[0],[-40.67,-38.67,6.6,8.6,2.61,3.19]),
 [46.33,48.33,22.6,24.6,2.61,3.19],
 [74.33,76.33,51.6,53.6,2.61,3.19],
];
