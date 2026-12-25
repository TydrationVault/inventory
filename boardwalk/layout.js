// The counter origin is the middle of the front edge. Local +Z points toward the plaza.
export const kiosks = [
 ['rings','Ring Toss',-8.1,54,0xb2453e,0xef7154],
 ['cans','Can Knockdown',-10.15,60,0x106762,0x27b6a4],
 ['hoops','Hoop Shot',-8.1,66,0x2c5388,0x4b91ce],
 ['prizes','Prize Counter',-2.65,69.8,0x753953,0xce6075]
].map(([id,name,x,z,paint,trim])=>{
 const yaw=Math.atan2(-x,60-z);
 return {id,name,x,z,paint,trim,yaw,s:Math.sin(yaw),c:Math.cos(yaw)}
});
export function nearestGame(pos){
 if(!pos || !Number.isFinite(pos.x+pos.z) || pos.z<49) return null;
 for(const k of kiosks){
  const dx=pos.x-k.x,dz=pos.z-k.z,f=k.s*dx+k.c*dz;
  if(f>0 && f<3.05 && Math.abs(k.c*dx-k.s*dz)<2.48)return k;
 }
 return null;
}
// Narrow slices keep corners of rotated booths navigable.
export const fairSolids=kiosks.flatMap(({x,z,c,s})=>{
 const out=[],n=Math.abs(s*c)<.01?1:8;
 for(let i=0;i<n;i++){
  const u=4.5*((i+.5)/n-.5);
  for(let j=0;j<n;j++){
   const v=-2.50*(j+.5)/n,dx=c*u+s*v,dz=c*v-s*u;
   const l=(2.25*Math.abs(c)+1.25*Math.abs(s))/n,h=(2.25*Math.abs(s)+1.25*Math.abs(c))/n;
   out.push([x+dx-l,x+dx+l,z+dz-h,z+dz+h,2,5.7])
  }
 }
 return out
});
