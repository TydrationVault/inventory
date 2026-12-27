// Local +Z is the public side. Visuals, collision, camera and prompts share this frame.
function service(x,z,yaw){
 const s=Math.sin(yaw),c=Math.cos(yaw);
 const at=(u,v)=>[x+u*c+v*s,z-u*s+v*c];
 const near=(m,width,range)=>{
  const dx=m.x-x,dz=m.z-z,f=dx*s+dz*c;
  return f>-.08&&f<range&&Math.abs(dx*c-dz*s)<width&&Math.abs(m.y-2)<1.2
 };
 return {x,z,yaw,at,near,s,c}
}
const west=Math.PI/2,east=-west;
export const market149=service(5.8,77,east),trainer149=service(5.8,93,east);
export const vaultCenter=Object.freeze({x:0,z:128.2});
function attraction(id,name,label,x,z,yaw,width,depth){
 return Object.freeze({id,name,label,width,depth,...service(x,z,yaw)})
}
export const laserStand=attraction('laser','Laser Challenger','Play Laser Challenger',-5.8,93,west,3.10,7);
export const wheelStand=attraction('wheel516','Prize Wheel','Free Prize Wheel',-8,116,Math.PI,3.68,1.64);
export const itemWheelStand=attraction('itemwheel517','Item Wheel','Spin the Item Wheel',8,116,Math.PI,3.68,1.64);
export const kiosks=[
 ['rings','Ring Toss',69,0xb2453e,0xef7154],
 ['cans','Can Knockdown',77,0x106762,0x27b6a4],
 ['hoops','Hoop Shot',83,0x2c5388,0x4b91ce],
 ['prizes','Prize Shop',69,0x753953,0xce6075]
].map(([id,name,z,paint,trim])=>({id,name,paint,trim,...service(id==='prizes'?5.8:-5.8,z,id==='prizes'?east:west)}));
const attractions=[laserStand,wheelStand,...kiosks,itemWheelStand];
export function nearestGame(pos){
 if(!pos||Math.abs(pos.y-2)>=1.35||!Number.isFinite(pos.x+pos.z)||pos.z<65)return null;
 let best=null,cost=Infinity;
 for(const k of attractions){
  const dx=pos.x-k.x,dz=pos.z-k.z,f=k.s*dx+k.c*dz;
  const d=dx*dx+dz*dz;
  if(f>0 && f<3.05 && Math.abs(k.c*dx-k.s*dz)<(k===laserStand?1.59:k.width?1.82:2.48) && d<cost){best=k;cost=d}
 }
 return best;
}
// Narrow slices keep corners of rotated booths navigable.
export const fairSolids=[...attractions,
  {...market149,width:3.56,depth:1.62},
  {...trainer149,width:3.28,depth:2}
 ].flatMap(({x,z,c,s,width=4.5,depth=2.50})=>{
 const out=[],n=Math.abs(s*c)<.01?1:depth>5?16:8;
 for(let i=0;i<n;i++){
  const u=width*((i+.5)/n-.5);
  for(let j=0;j<n;j++){
   const v=-depth*(j+.5)/n,dx=c*u+s*v,dz=c*v-s*u;
   const l=(width*Math.abs(c)+depth*Math.abs(s))/(2*n),h=(width*Math.abs(s)+depth*Math.abs(c))/(2*n);
   out.push([x+dx-l,x+dx+l,z+dz-h,z+dz+h,2,5.7])
  }
 }
 return out
});
