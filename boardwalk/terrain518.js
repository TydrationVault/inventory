// The two traversals through the centre have different decks. Use the
// incoming contact height, never the distance to the nearest race gate.
export const circuit=[[-79,42],[-86,34],[-94,26],[-103,17],[-110,10],[-118,17],[-118,26],[-118,35],[-110,42],[-103,35],[-94,26],[-85,17],[-78,10],[-70,17],[-70,26],[-70,35]];
export const tables=[-118,-70].map(x=>({x,z:19,side:1,length:4.6,height:1.49,width:7.6,lip:23.6,deck:false}));
const Q=Math.SQRT1_2,abs=Math.abs,cap=a=>Math.min(1,Math.max(0,a)),ease=a=>{a=cap(a);return a*a*(3-2*a)};
export const bridgeXZ=(u,v)=>[-94+(u+v)*Q,26+(u-v)*Q];
export function bridgeUV(x,z){return [(x+z+68)*Q,(x-z+120)*Q]}
export const deck=u=>3.92*ease((16.7-abs(u))/10.7);
export function tabletop(z){
 if(z<19||z>32)return 0;
 if(z<23.6){const a=(z-19)/4.6;return 1.49*a*a*(1.63-.63*a)}
 return 1.49*ease((32-z)/5.9)
}
export function terrain(x,z,feet=0){
 if(x< -123.9||x> -64.1||z<4||z>48)return 0;
 const u=abs(x+z+68)*Q,v=abs(x-z+120)*Q;
 if(v<4.36&&u<16.7){
  if(u<=6&&feet<2.72)return 0;
  const crown=deck(u);
  return crown+(u>6?.105*Math.sin(Math.PI*(u-6)/10.7)*v*v/15:0)
 }
 const end=abs(x+94),side=abs(end-24),north=abs(z-26);
 const top=tabletop(z)*ease((4.35-side)/1.3);
 // The outer lip is highest at the apex. Leave the pit entrance level.
 const r=Math.hypot(end-16,north-9);
 const berm=1.14*ease((r-7.2)/4.2)*ease((13.15-r)/1.85)*ease((end-13)/5.3)*ease((north-5)/4.3);
 const whoop=side<4.3&&z<19?.117*ease((4.3-side)/1.4)*ease((z-13)/1.7)*ease((19-z)/1.4)*(1-Math.cos(3.05*(z-13))):0;
 const entry=1-ease((z-39.2)/2.7)*ease((4.45-abs(x+73))/2.2);
 return Math.max(top,berm*entry*ease((45.83-z)/2.0),whoop)
}
export function bridgeClear(x,z,feet,r=.62){
 const u=abs(x+z+68)*Q,v=abs(x-z+120)*Q;
 if(u>16.7+r||v>4.32+r)return true;
 if(u<=6&&feet<2.72)return u<6-r&&Math.hypot(u-5.5,v-3.85)>.24+r;
 if(u<15.12&&abs(v-4.05)<r+.1)return false;
 if(u<6+r&&feet<2.72)return false;
 return true
}
