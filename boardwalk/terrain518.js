// Gate 2 crosses the timber deck. Gate 10 passes beneath it. Positive X
// points towards the marina. The two tabletops launch along that axis.
export const circuit=[[-82,14],[-89,21],[-98,30],[-106,38],[-114,45],[-107,54],[-98,54],[-89,54],[-82,46],[-89,39],[-98,30],[-107,21],[-114,14],[-107,6],[-98,6],[-89,6]];
export const tables=[54,6].map(z=>({x:-105,z,side:1,length:4.6,height:1.49,width:7.6,lip:-100.4,deck:false}));
const Q=Math.SQRT1_2,abs=Math.abs,cap=a=>Math.min(1,Math.max(0,a)),ease=a=>{a=cap(a);return a*a*(3-2*a)};
export const bridgeXZ=(u,v)=>[-98+(u-v)*Q,30-(u+v)*Q];
export function bridgeUV(x,z){return [(x-z+128)*Q,(-x-z-68)*Q]}
export const deck=u=>3.92*ease((16.7-abs(u))/10.7);
export const cornerLights=[1,-1].flatMap(k=>[1,-1].map(s=>[-98+17.88*k,30+24.7*s,-98+14.2*k,30+21*s]));
export const floods=[...tables.map(({lip,z})=>[lip,z===6?1.05:58.95,lip,z]),...cornerLights,
 ...[-1,1].map(k=>[...bridgeXZ(5.5*k,-4.05*k),...bridgeXZ(6.5*k,0)])];
export const gantry=circuit.slice(0,1).flatMap(([x,z])=>[[x-3.5,z],[x+3.5,z]]);
export function tabletop(x){
 if(x< -105||x> -92)return 0;
 if(x< -100.4){const a=(x+105)/4.6;return 1.49*a*a*(1.63-.63*a)}
 return 1.49*ease((-92-x)/5.9)
}
export function terrain(x,z,feet=0){
 if(x< -120.4||x> -76||z<.35||z>59.65)return 0;
 const u=abs(x-z+128)*Q,v=abs(x+z+68)*Q;
 if(v<4.36&&u<16.7){
  if(u<=6&&feet<2.72)return 0;
  const crown=deck(u);
  return crown+(u>6?.105*Math.sin(Math.PI*(u-6)/10.7)*v*v/15:0)
 }
 const end=abs(z-30),side=abs(end-24),outer=abs(x+98);
 const top=tabletop(x)*ease((4.35-side)/1.3);
 const r=Math.hypot(end-16,outer-9);
 const berm=1.14*ease((r-7.2)/4.2)*ease((13.15-r)/1.85)*ease((end-13)/5.3)*ease((outer-5)/4.3);
 const whoop=side<4.3&&x< -105?.117*ease((4.3-side)/1.4)*ease((x+111)/1.7)*ease((-105-x)/1.4)*(1-Math.cos(3.05*(x+111))):0;
 // Feather both ends before the promenade and shore. Flatten the approach
 // from the pit while preserving the banking on the opposite corner.
 const entry=1-ease((x+86)/5)*ease((19-z)/2);
 return Math.max(top,berm*entry*ease((29.6-end)/1.7),whoop)
}
export function bridgeClear(x,z,feet,r=.62){
 const u=abs(x-z+128)*Q,v=abs(x+z+68)*Q;
 if(u>16.7+r||v>4.32+r)return true;
 if(u<=6&&feet<2.72)return u<6-r&&Math.hypot(u-5.5,v-3.85)>.24+r;
 if(u<15.12&&abs(v-4.05)<r+.1)return false;
 if(u<6+r&&feet<2.72)return false;
 return true
}
