import {sandSolids,podiums,pierPiles,rentals,welcome,towerShift,chairShift,shifted} from "./beach.js?v=7f56554600";
import {fairSolids,vaultCenter} from './layout.js?v=0728212e06';
import {dockSolids} from './dock.js?v=7f56554600';
// X bounds, Z bounds, bottom, top in metres. Only explicit seventh-field
// surfaces admit a landing. Keep tall scenery, NPCs, and boundaries solid.
// One dimension for the taper, guardrails, gateway, and walk boundary.
// The iron posts are centred on the handrail where it crosses the arch.
export const entranceWidth=z=>5-Math.max(0,Math.min(1,(z-1)/6));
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
const [marqueeX,marqueeZ]=podiums[0];
export const streetBeds=[[-62,2.81,5.7],[-41.9,2.93,6.43],[-35.14,2.76,0],[-29.12,2.48,5.8],[-7.17,2.1,6],[9.9,2.54,0],[13.84,2.43,6.5],[29.19,2.63,5.14],[39.92,3.48,6.9],[55.43,2.34,5.47],[63.75,2.71,0]];
export default [
 ...streetBeds.map(([x,w,h])=>[x-w/2-.041,x+w/2+.041,-17.405,-16.54,0,h?h+1.7:1.1]),
 ...dockSolids,...fairSolids,...sandSolids,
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
 [3.29,3.89,57.74,58.26,3.15,4.82],
 [-3.89,-3.29,49.74,50.26,3.15,4.82],
 // Lamp posts follow the long approach.
 ...[11.02,19.02,27.02,38.02,46.02,54.02,62.02].flatMap(z=>[-3.55,3.55].map(x=>[
  x-.19,x+.19,z-.19,z+.19,2+1.15*Math.min(1,(66-z)/7),9.3
 ])),
 // Keep the original stair open up to Mack, with the hut and rails solid.
 shifted(towerShift,[-22.16,-17.84,12.21,18.36,0.0,6.01]),
 [-50.534,-50.479,44.59,48.42,0,3.06],[-49.521,-49.466,44.59,48.42,0,3.06],
 ...[-gx,gx].map(x=>[x-.288,x+.288,gz-.288,gz+.288,2,sill]),
 [welcome.x-.9,welcome.x+.9,welcome.z-.08,welcome.z+.08,2,4.08],
 // Posts line up with the edge of the sculpture sign.
 ...[-2,2].map(t=>[marqueeX-.96,marqueeX-.74,marqueeZ+t-.11,marqueeZ+t+.11,0,4.64]),
 [rentals.x-2,rentals.x+2,rentals.z-.79,rentals.z+.79,0,3.26], // Beach rentals
 ...[[-61,41],[-63,33],[65,42]].map(([x,z])=>[x-2,x+2,z-1,z+1,0,3.54]),
 ...[[-36,24.5],[54,16],[48,31]].map(([x,z])=>[x-.3,x+.3,z-.3,z+.3,0,.4,'sand']),
 [10.45,12.18,20.35,21.01,0,1.74],
 // Beach bar and stools
 [23.5,31.5,24.5,30,0,3.76],
 [23.92,26.38,29.95,30.46,0,1.2],
 [28.62,31.08,29.95,30.46,0,1.2],
 ...[23.65,31.35].map(x=>[x-.202,x+.202,30.15,30.55,0,4.52]),
 // Umbrella poles
 [-32.04,-31.62,7.94,8.06,0,3.19],
 [-40.04,-39.62,24.54,24.66,0,3.19],
 [51.96,52.38,47.54,47.66,0,3.19],
 shifted(chairShift,[-13.04,-12.62,18.94,19.06,0,3.19]),
 [-40.04,-39.62,7.54,7.66,0,3.19],
 [46.96,47.38,23.54,23.66,0,3.19],
 [74.96,75.38,52.54,52.66,0,3.19],
 // Kai beside the surf rack.
 [62.8,63.2,45.05,45.45,0,1.83],
 // Beach furniture, surf rack, dinghy
 [-31.35,-30.65,8.36,9.72,0.0,0.95,'wood'],
 [-41.16,-40.44,25.05,26.95,0.0,0.48,'wood'],
 [74.16,75.84,59.55,64.18,0,7.7],
 [-41.16,-40.44,8.05,9.95,0.0,0.48,'wood'],
 [-39.56,-38.84,8.05,9.95,0.0,0.85,'wood'],
 [-30.52,-29.52,8.5,9.98,0.0,0.95,'wood'],
 shifted(chairShift,[-12.35,-11.65,19.36,20.72,0.0,0.95,'wood']),
 shifted(chairShift,[-11.52,-10.52,19.5,20.98,0.0,0.95,'wood']),
 [-39.56,-38.84,25.05,26.95,0.0,0.85,'wood'],
 [-10.58,-9.42,26.42,27.58,0.0,0.73,'wood'],
 [64.28,66.99,45.05,45.95,0.0,2.29],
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
 ...[[-61,41],[-63,33],[65,42]].map(([x,z])=>[x-2.4,x+2.4,z-1.4,z+1.4,2.45,3.54]),
 // Beach bar
 [22.95,32.05,23.82,31.18,3.38,5.97],
 [rentals.x-2.32,rentals.x+2.32,rentals.z-1.21,rentals.z+1.19,2.44,3.46],
 // Sand marquee and pennants
 [marqueeX-.96,marqueeX-.74,marqueeZ-2.74,marqueeZ+2.74,2.64,4.47],
 // Umbrella fabric
 [-32.67,-30.67,7,9,2.61,3.19],
 [-40.67,-38.67,23.6,25.6,2.61,3.19],
 [51.33,53.33,46.6,48.6,2.61,3.19],
 shifted(chairShift,[-13.67,-11.67,18,20,2.61,3.19]),
 [-40.67,-38.67,6.6,8.6,2.61,3.19],
 [46.33,48.33,22.6,24.6,2.61,3.19],
 [74.33,76.33,51.6,53.6,2.61,3.19],
];
