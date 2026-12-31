import {outdoorSeat,sidewalkSeats} from './seat-layout.js';
import {streetSeats} from './coast-rest.js';
import {roundSeat} from './dock.js?v=7f56554600';
// Promenade furniture, prompts, collision and camera all use these anchors.
// Keep z=-3.7 continuous along the whole 214 m promenade, even at its tips.
import {promenadeY as y} from './promenade-layout.js';
const spot=(kind,x,z,label,Y=y,angle=0)=>({kind,x,z,y:Y,label,angle});
export const stands=[spot('snacks',-19.4,-6.60,'Tide & Sundae'),spot('souvenirs',44,-6.60,'Souvenirs')];
export const arbors=[-76,53];
export const seats=[
 [-109,-5.44],[-93,-6.83],[-77.21,-7.15],[-74.79,-7.15],[-65,-7.27],[-46,-7.27],
 [-30,-7.26],[-35.3,-7.26],[9,-7.26],[27,-7.26],[18,-7.26],
 [51.79,-7.15],[54.21,-7.15],[62,-7.24],[78,-5.91]
].map(([x,z])=>spot('bench',x,z,'Sit by the sea'));
export const bins=[
 [-105.9,-5.65],[-71.64,-7.18],[-48.4,-7.26],[-31.46,-7.22],[-26.63,-7.26],
 [6.55,-7.25],[21.169,-7.21],[29.7,-7.25],[48.42,-7.25],[65,-7.25],[80.2,-5.82]
].map(([x,z])=>spot('bin',x,z,'Litter bin'));
export const cycles=[-85,-42,13,58.28].map(x=>spot('rack',x,-6.92,'Bike rack'));
export const viewers=[-97,-42,-18.12,11,28,48,68].map(x=>spot('scope',x,-1.73,'Look through telescope'));
export const pierScopes=[-1,1].map(s=>spot('scope',s*2.69,52+s*2,'Look through telescope',3.15,s*Math.PI/2));
export const scopes23=[...viewers,...pierScopes];
const fixtures=[...streetSeats,...sidewalkSeats,...stands,...bins,...cycles,...seats,...scopes23];
const box=(p,w,d,h,base=0)=>[p.x-w,p.x+w,p.z-d,p.z+d,y+base,y+h];
const [cafe,gift]=stands;
const part=(p,x,z,w,d,h,base=0)=>box({x:p.x+x,z:p.z+z},w,d,h,base);
export const parlorSolids=[
 part(cafe,0,-.1,1.57,.877,1.1),part(cafe,0,.725,1.21,.322,1.58),
 ...[-1,1].flatMap(s=>[part(cafe,s*1.53,.208,.381,.532,1.11),
   part(cafe,s*1.668,.565,.083,.084,2.703),part(cafe,s*1.49,-.792,.09,.09,2.802)]),
 part(cafe,-1.561,1.131,.33,.646,1.099),
 ...[[-2.28,.355],[-2.28,1.33],[1.381,1.473]].map(([x,z])=>part(cafe,x,z,.259,.259,.837)),
 part(cafe,-3.669,0,.272,.272,2.956)
];
export const pavilionSolids=[
 part(gift,0,-.627,1.571,.225,2.32),part(gift,0,.672,1.561,.394,1.809),
 ...[-1,1].flatMap(s=>[part(gift,s*2.08,.084,.524,.844,1.21),
  ...[-1,1].map(t=>part(gift,s*1.743,t*.901,.135,.135,2.811))]),
 // Prevent entering the narrow space between displays along a shelf end.
 part(gift,0,0,1.73,.44,1.02)
];
export const amenitySolids=[
 ...parlorSolids,...pavilionSolids,
 // Separate cushion, armrests and backrest: a jump lands on the slats, not
 // in the air level with the backrest. The outer footprint is unchanged.
 ...seats.flatMap(p=>[
  part(p,0,.066,1.023,.253,.482),part(p,0,-.2425,1.023,.0765,.967),
  ...[-.97,.97].map(x=>part(p,x,.066,.053,.253,.722))]),
 ...bins.map(p=>box(p,.311,.311,.969)),
 ...cycles.map(p=>box(p,1.4,.941,1.169)),
 ...viewers.map(p=>box(p,.328,.307,1.753)),
 ...arbors.flatMap(x=>[-2.75,2.75].flatMap(d=>[-7.59,-5.61].map(z=>box({x:x+d,z},.119,.119,2.93))))
];
export const amenityRoofs=[
 part(cafe,0,.108,2.201,1.389,3.449,2.349),part(cafe,0,.066,.452,.451,4.953,3.17),
 part(cafe,-3.669,0,1.205,1.205,2.986,2.444),
 part(gift,0,.055,2.211,1.476,3.67,2.469),
 ...arbors.map(x=>box({x,z:-6.6},3.02,1.272,3.064,2.59))
];
export function benchAt(p){
 if(p.z>=100)return roundSeat(p);
 if(p.z< -9.4&&Math.abs(p.y)<.14)return outdoorSeat(p)||streetSeats.find(q=>Math.abs(p.x-q.x)<.928&&p.z-q.z>.46&&p.z-q.z<1.49);
 if(p.z>0)return outdoorSeat(p);
 if(p.z> -4||p.z< -7||Math.abs(p.y-y)>.14)return;
 return seats.find(q=>Math.abs(p.x-q.x)<.928&&p.z-q.z>.46&&p.z-q.z<1.49)
}
export function nextAmenity(p){
 if(p.z>=100)return roundSeat(p);
 if(p.z>-.96&&(p.z<48||p.z>60))return outdoorSeat(p);
 let best,score=Infinity;
 for(const q of fixtures){
  const x=Math.abs(p.x-q.x),z=p.z-q.z;
  if(x>2.6||Math.abs(z)>2.69||Math.abs(p.y-q.y)>.32)continue;
  const ok=q.kind==='bench'?x<.928&&z>.46&&z<1.49:
   q.kind==='scope'?x*x+z*z<2.21:
   q.kind==='rack'?x<1.83&&z>.83&&z<2.26:
   q.kind==='bin'?x*x+z*z<1.87:x<1.95&&z>.89&&z<2.61;
  const dist=x*x+z*z;
  if(ok&&dist<score){score=dist;best=q}
 }
 return best||(p.z>0?outdoorSeat(p):undefined)
}
