// The face is on the spectator side of the front rail. The cabinet,
// camera hull, artwork and support posts share this datum in metres.
export const raceBoard=Object.freeze({x:97.81,y:6.30,z:46.8,w:10.4,h:6.1});
export function raceFrame({box,led,tube}){
 const {x,y,z,w,h}=raceBoard,half=w/2,tall=h/2,base=y-tall-.24;
 // Recessed rear cabinet and two ribs on the water side.
 box(x+.37,y,z,.68,h+.32,w+.37,0x071930);
 box(x+.724,y,z,.057,h-.16,w-.1,0x15305a);
 for(const side of [-1,1]){
  const color=side<0?0x00ddff:0xff265e,white=side<0?0xb8fffc:0xffd9d7;
  const post=z+3.73*side,rail=(y+1.68)*.5;
  box(x+.45,rail,post,.46,y-1.68,.48,0x223955);
  box(x+.45,1.79,post,.59,.25,.77,0x0a1831);
  box(x+.45,1.945,post,.55,.07,.67,0x91acc4);
  led(x+.17,(base+2)/2,post,.073,base-2,.157,color);
  led(x+.128,(base+2)/2,post,.018,base-2,.052,white);
  box(x+.45,base-.036,post,.64,.22,.73,0x657b94);
  tube(x+.465,2.03,post,x+.465,base+.08,post-1.17*side,.144,0x6e8aa8);
  tube(x+.465,2.03,post,x+.465,base+.08,post+.97*side,.144,0x6e8aa8);
  // Deep bezel with metal lip, inset strip lights and corner locks.
  const edge=z+(half+.174)*side;
  box(x+.273,y,edge,.69,h+.56,.322,0x2c496c);
  box(x+.21,y,edge,.606,h+.39,.199,0x0b182e);
  led(x-.10,y,edge,.02,h-.11,.094,color);
  led(x-.117,y,edge,.018,h-.18,.033,white);
  box(x+.331,y+side*(tall+.13),z,.81,.25,w+.18,0x203659);
  box(x+.298,y+side*(tall+.26),z,.78,.051,w+.12,0x82aac3);
  led(x-.086,y+side*(tall+.07),z,.031,.049,w-.01,side<0?0x1764d1:0x62efff);
  for(const up of [-1,1]){
   box(x+.275,y+up*(tall-.075),edge,.899,.685,.42,0x061634);
   for(let k=-1;k<=1;k++)led(x-.187,y+up*(tall-.075)+k*.148,edge,.03,.065,.294,color,0,-.36*side);
   box(x+.768,y+up*1.46,post,.139,3.052,.364,0x0a2040);
   for(let k=0;k<4;k++)box(x+.779,y+up*(2.15+.176*k),z+side*4.46,.09,.075,.586,0x081632)
  }
 }
}
