import {lane,greens,center,level,r} from './greens.js';
export {greens,center,level};
const {sin,cos,abs,hypot}=Math;
const shape=(v,w=1.1)=>v.map((x,i)=>[x,Array.isArray(w)?w[i]:w*(i===0||i===v.length-1?1.14:1)]);
// The ship heels over the lane. Only the timber at ball height can rebound
// a putt. Slice the same planks and triangle diagonals used by the renderer
// once when loading the course, in the shared client and server model.
function shipHull(offset){
 const x=3.06,y=.05,z=-.81,heel=.24,bands=6,across=22,rows=3
 const point=(band,u,v)=>{
  const t=2*Math.PI*u,h=(band+v)/bands
  return [(1.156+.394*h)*cos(t),.15+.67*h+.21*cos(2*t),(.27+.324*h)*sin(t)*(1-.24*cos(t))]
 }
 const edges=[],c=cos(heel),s=sin(heel)
 function vertex(k,i,j){
  const [a,b,d]=point(k,i/across,j/rows)
  return [offset+x+a,y+c*b-s*d-(.009+r),z+s*b+c*d]
 }
 function slice(a,b,d){
  const hits=[]
  for(const [p,q] of [[a,b],[b,d],[d,a]]){
   if((p[1]<0)===(q[1]<0))continue
   const t=p[1]/(p[1]-q[1])
   hits.push(p[0]+t*(q[0]-p[0]),p[2]+t*(q[2]-p[2]))
  }
  if(hits.length===4)edges.push([...hits,'wood',.15])
 }
 for(let k=0;k<bands;k++){
  const grid=Array.from({length:across+1},(_,i)=>Array.from({length:rows+1},(_,j)=>vertex(k,i,j)))
  for(let i=0;i<across;i++)for(let j=0;j<rows;j++){
   const a=grid[i][j],b=grid[i+1][j+1]
   slice(a,grid[i][j+1],b)
   slice(a,b,grid[i+1][j])
  }
 }
 return {offset,hull:{x,y,z,heel,bands,across,rows,point,edges}}
}
// Closed profiles measured on the two sides of the opening at ball height.
// The playfield, aim guide and tee chart all use these same lane coordinates.
function tunnel(outlines,opening,height){
 const walls=outlines.flatMap(path=>path.slice(1).map(([x,z],i)=>[...path[i],x,z,'stone',height]))
 return {shell:{outlines,opening},walls}
}
// Long entrance aprons retain their existing footprint on the flat pads.
// Ramps specify start, finish and signed change in height in metres.
lane(2,'Loop the Lagoon',2,-15.95,-22.3,12,10.64,shape([-.315,-.31,-.28,-.05,.18,.32,.35],[1.16,1.17,1.04,1.07,1.17,1.11,1.19]),{
 loop:{x:5.18,R:.87,offset:.32,half:.259,neck:1.08,wing:.245},rail:'brick'
});
lane(3,'Shark Bite',2,-9.6,-11.13,101,6.41,shape([.63,.42,.13,0,0,-.32,-.57],[1.07,1.12,1.57,1.72,1.74,1.32,1.18]),{
 offset:-.35,spill:6.78,water:true,hazard:x=>x>6.78?'water':null,
 ...tunnel([-1,1].map(d=>[[2.986,d*.494],[4.08,d*.494],[4.08,d*.668],[3.88,d*.747],
  [3.58,d*.844],[3.156,d*.915],[3.142,d*.785],[3.109,d*.703],[3.06,d*.602],[2.986,d*.494]]),
  [2.986,-.494,4.08,.494],1.14),
 apron:2.08
});
lane(4,'Crooked Coast',2,-18.98,-11.04,-112,9.62,shape([-.81,-.98,.12,1.21,.51,-.86,-.55,.92],[1.05,.97,1.04,1.26,1.12,1.16,1.06,1.12]),{
 rail:'brick'
});
lane(5,'Windmill Wharf',3,-28.42,-11.14,69,10.53,shape([.2,.03,.63,.31,-.11,-.83,.46],[1.17,1.32,1.63,1.84,1.72,1.32,1.18]),{
 offset:1.97,rotor:{x:4.76,z:.14,H:1.48,R:1.473,rate:1.06,n:4},posts:[[5.69,-.70,.224],[5.69,.70,.224]],
 ramps:[[6.54,8.83,.31]]
});
lane(6,'Pier Pilings',2,-33.82,11.73,88,7.42,shape([.42,-.17,.33,.24,-.38,-.03,.58],1.34),{
 spill:7.82,water:true,hazard:x=>x>7.82?"water":null,posts:[[1.61,.16,.21],[2.81,-.67,.19],[3.86,.55,.23],[4.94,-.21,.26],[5.86,.93,.25]],rail:'wood',
 apron:2.08
});
lane(7,"Whale’s Wake",3,-25.7,21.36,17,10.15,shape([.48,.29,-.58,-1.19,-1.23,-.47,.61],1.14),{
 offset:2,water:true,hazard:(x,z)=>hypot(x-5,z-.27)<1.08?'water':null
});
lane(8,"Smuggler’s Cave",2,-12.43,17.12,-53,10.22,shape([.38,.72,-.22,-.35,-.28,.51,.23],1.24),{
 offset:1.54,
 ...tunnel([
  [[4.783,-.96],[6.448,-.96],[6.62,-.853],[6.707,-1.042],[6.65,-1.146],[6.65,-1.277],
   [6.103,-1.277],[6.101,-1.438],[6.168,-1.544],[6.269,-1.61],[6.28,-1.66],[4.76,-1.66],
   [4.756,-1.578],[4.562,-1.545],[4.324,-1.356],[4.35,-1.24],[4.35,-.96],[4.38,-.96],
   [4.5,-.826],[4.773,-.93],[4.783,-.96]],
  [[4.35,.28],[4.686,.28],[4.747,.244],[4.84,.28],[5.25,.28],[5.373,.184],
   [5.65,.205],[5.742,.28],[6,.28],[6.054,.186],[6.338,.066],[6.631,.205],
   [6.786,.46],[6.65,.429],[6.65,.597],[6.03,.6],[6.118,.919],[4.342,.955],
   [4.203,.719],[4.35,.467],[4.35,.28]]
 ],[4.35,-.96,6.65,.28],.87),
 apron:2.08
});
lane(9,'Sandcastle Siege',3,-19.94,8.02,209,10.9,shape([.63,-.44,-.2,.03,.25,.93,-.38],[1.16,1.35,1.59,1.88,1.55,1.23,1.17]),{
 offset:1.95,walls:[[7.37,-.33,7.94,.47,'wood',.21]],posts:[[5.49,-.826,.45,'stone'],[5.49,.826,.45,'stone']],ramps:[[1.65,4.1,.31],[6.58,8.91,-.31]]
});
lane(10,'Riptide Spiral',3,14.13,11.76,35,10.26,shape([.61,-.41,-.73,.03,.76,-.29,-.24,.08],[1.01,1.14,1.15,1.26,1.36,1.62,2.04,1.69]),{
 walls:Array.from({length:36},(_,i)=>{const p=j=>[10.26+cos(j*.153-1.65)*(1.51-j*.026),.08+sin(j*.153-1.65)*(1.51-j*.026)];return [...p(i),...p(i+1),'brick',.18]})
});
lane(11,'Hidden Falls',2,13.4,20.53,-31,5.86,shape([.68,.79,.61,.38,.16,-.37,-.77],1.18),{
 offset:-.12,spill:6.28,water:true,hazard:(x,z)=>hypot(x-2.72,z+1.39)<1.07||x>6.28?'water':null,
 apron:2.08
});
lane(12,'Lost Atlantis',3,26.84,21.72,-19,10.79,shape([-.39,-.59,.25,.58,.22,-.57,.19],1.39),{
 posts:[[1.83,-.15,.22,'stone'],[4.08,-.62,.22,'stone'],[4.08,1.02,.22,'stone'],[6.4,.26,.27,'stone'],[8.32,-.82,.22,'stone']],
 apron:2.08
});
lane(13,'Molten Mountain',3,29.85,10.92,214,10.76,shape([.35,-.29,-.94,-1.18,-.79,.03,.69],1.15),{
 offset:2.38,hazard:(x,z)=>hypot(x-5.38,z-.27)<1.13?'lava':null
});
lane(14,'Lighthouse Landing',2,32.71,-12.84,-65,10.65,shape([.08,-.68,-1.21,-1.26,-.1,.85,.7],1.17),{
 offset:2.32,posts:[[5.32,.57,.703,'stone']],apron:2.08
});
lane(15,"Captain’s Wheel",3,28.15,-22.79,165,6.52,shape([-.24,.24,-.38,-.72,-.03,.38,.18],1.26),{
 offset:.27,spill:6.9,rotor:{x:3.27,z:.51,H:1.07,R:1.1,rate:.76,n:8},water:true,hazard:(x,z)=>z>.41&&abs(x-3.27)<.83||x>6.9?'water':null,
 apron:2.08
});
lane(16,'Breakwater Bridge',3,22.62,-11.27,71,10.94,shape([.68,.02,-.52,-.27,.22,.67,-.43],[1.16,1.28,1.15,1.03,1.11,1.25,1.27]),{
 // The lagoon is below the full-width deck. A ball that clears the rails
 // still falls in the water via the normal out-of-lane check.
 offset:2.62,ramps:[[2.44,4.89,.59],[5.84,8.12,-.59]],water:true,rail:'wood'
});
lane(17,'The Shipwreck',3,13.86,-21.93,165,10.56,shape([-.42,.32,.87,.62,.01,-.61,.07,.72],1.43),{
 ...shipHull(2.27),walls:[[3.61,.52,4.07,1.08,'wood',.15]],apron:2.08,rail:'wood'
});
lane(18,"Dead Man’s Treasure",3,12.2,-11.61,56,10.86,shape([.23,-.63,.29,1.18,.37,-.89,-.42,.13],1.24),{
 offset:3.67,walls:[[2.9,-1,3.36,.21,'metal',.169],[6.7,1.08,7.21,-.36,'metal',.189],[8.85,-1.7,9.34,-.72,'wood',.135]],ramps:[[7.29,8.8,.24]]
});
for(const h of greens){
 h.sign=[-.16,h.start[1]+([1, 2, 14, 17].includes(h.id)?-1:1)*(h.id%2?1:-1)*(h.toe+.69)];
 h.marker=h.world(...h.start,h.floor(...h.start));
}
export const kiosk=[-42,-17],desk=[65,.08,-28.25],location=p=>[center[0]+p[2],p[1],center[1]-p[0]];
