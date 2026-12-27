import {roundSeat} from './dock.js?v=7f56554600';
// Promenade furniture, prompts, collision and camera all use these anchors.
// Keep z=-3.7 continuous along the whole 214 m promenade, even at its tips.
import {promenadeY as y} from './promenade-layout.js';
const spot=(kind,x,z,label,Y=y,angle=0)=>({kind,x,z,y:Y,label,angle});
export const stands=[spot('snacks',-34,-6.60,'Sundaes & Snacks'),spot('souvenirs',18,-6.60,'Souvenirs')];
export const arbors=[-76,53];
export const seats=[
 [-109,-5.44],[-93,-6.83],[-77.21,-7.15],[-74.79,-7.15],[-65,-7.27],[-46,-7.27],
 [-30,-7.26],[-18.3,-7.26],[9,-7.26],[27,-7.26],[44,-7.26],
 [51.79,-7.15],[54.21,-7.15],[62,-7.24],[78,-5.91]
].map(([x,z])=>spot('bench',x,z,'Sit by the sea'));
export const bins=[
 [-105.9,-5.65],[-71.64,-7.18],[-48.4,-7.26],[-31.46,-7.22],[-21,-7.26],
 [6.55,-7.25],[20.59,-7.21],[29.7,-7.25],[48.8,-7.25],[65,-7.25],[80.2,-5.82]
].map(([x,z])=>spot('bin',x,z,'Litter bin'));
export const cycles=[-85,-42,13,58.28].map(x=>spot('rack',x,-6.92,'Bike rack'));
export const viewers=[-97,-42,-27.25,11,28,48,68].map(x=>spot('scope',x,-1.73,'Look through binoculars'));
const pierScopes=[-1,1].map(s=>spot('scope',s*2.69,54+s*4,'Look through binoculars',3.15,s*Math.PI/2));
const fixtures=[...stands,...bins,...cycles,...seats,...viewers,...pierScopes];
const box=(p,w,d,h,base=0)=>[p.x-w,p.x+w,p.z-d,p.z+d,y+base,y+h];
export const amenitySolids=[
 ...stands.map(p=>box(p,1.786,1.076,2.79)),
 ...seats.map(p=>box(p,1.023,.319,.967)),
 ...bins.map(p=>box(p,.311,.311,.969)),
 ...cycles.map(p=>box(p,1.4,.941,1.169)),
 ...viewers.map(p=>box(p,.328,.307,1.753)),
 ...arbors.flatMap(x=>[-2.75,2.75].flatMap(d=>[-7.59,-5.61].map(z=>box({x:x+d,z},.119,.119,2.93))))
];
export const amenityRoofs=[
 ...stands.map(p=>box(p,2.011,1.357,3.42,2.45)),
 ...arbors.map(x=>box({x,z:-6.6},3.02,1.272,3.064,2.59))
];
export function benchAt(p){
 if(p.z>=100)return roundSeat(p);
 if(p.z> -4||p.z< -7||Math.abs(p.y-y)>.14)return;
 return seats.find(q=>Math.abs(p.x-q.x)<.928&&p.z-q.z>.46&&p.z-q.z<1.49)
}
export function nextAmenity(p){
 if(p.z>=100)return roundSeat(p);
 if(p.z>-.96&&(p.z<48||p.z>60))return;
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
 return best
}
