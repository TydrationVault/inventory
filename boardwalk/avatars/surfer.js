import {strands} from './strands.js';
// Layered, salt-swept waves. Irregular tips turn out over the ears,
// shorter guides around the crown break up the outline.
function guides({curl,rand}){
 const {sin,cos}=Math;
 function sweep(path,w,d,l,fly=true,edge=false){
  curl(path,w,d,edge,l,false,{steps:18,sides:8,far:8});
  if(fly){
   const phase=rand()*6,drift=rand()*6-3;
   curl(path.map(([x,y,z],j)=>[x+drift+4*sin(j*.8+phase),y+5+2*sin(phase-j*.7),z+4*cos(j*.8+phase)]),3.4,2.55,edge,l+.18,true,{steps:11,sides:5})
  }
 }
 for(const dir of [-1,1]){
  for(let i=0;i<11;i++){
   const t=i/10,angle=t*1.61,x=sin(angle),z=-cos(angle),d=22*rand()-11;
   const row=[[x*35,1720,-23+z*60],[54*x,1694,-18+z*90],[69*x+3,1664,-15+z*102],
    [69*x+3,1637,-21+z*89],[62*x-1,1618,-18+z*80],[64*x,1594+d,-20+z*74],
    [71*x+5,1575+d+28*t*t,-16+z*83],[71*x+9,1564+d+36*t*t,-12+z*93]];
   sweep(row.map(([x,y,z])=>[dir*x,y,z]),16,11,.97+rand()*.29,i%2===0)
  }
  for(let j=0;j<10;j++){
   const u=j/10,z=31-124*u,p=22*rand()-9,s=16*sin(u*3.6),flair=4+17*rand();
   const row=[[15,1738,z+8],[41,1752+s*.52,z+9],[68,1727+s,z-2],
    [77,1698+p,z-12],[86-u*17,1666+p,z-20],[88-u*18,1642+p,z-13],
    [80-u*20,1618+p,z+2],[87-u*24,1611+p,z+6],[92-u*21+flair*.35,1607+p,z+12]];
   sweep(row.map(([x,y,z],i)=>[dir*x,y+18*(1-u)**3,z-9*sin(i*1.3+j)-11*u]),14,9.3,1.04+rand()*.26,j%2===0)
  }
  for(let i=0;i<11;i++){
   const a=i*.158,x=sin(a),z=-cos(a),p=rand()*39,flip=i%3;
   const row=[[5,1747,-31],[x*32,1762,-28+z*55],[x*60,1749,-27+z*83],
    [x*73,1717,-34+z*92],[x*74,1683,-32+z*92],[x*79,1650+p,-26+z*101],
    [x*84+flip*4,1620+p,-19+z*106],[x*87+flip*2,1604+p,-16+z*102]];
   sweep(row.map(([x,y,z],j)=>[dir*(x+sin(i*2+j)*5),y,z]),15,10,.91+rand()*.41,i%2===0)
  }
  for(let j=0;j<10;j++){
   const t=j/9,z=43-116*t,y=1758+rand()*10,d=33*rand(),end=84+10*rand();
   const row=[[9,1742,z-16],[9,y,z],[29,y+1,z+13],[59,y-16,z+5],[77,y-47,z-7],
    [80,y-73-d,z-3],[90,y-88-d,z+10],[end,y-83-d,z+9],[end+7,y-72-d+9*sin(j*3.7),z-6]];
   sweep(row.map(([x,y,z],i)=>[dir*x+3*sin(j+i),y+10*sin(.85*i+j),z]),13+rand()*3,11,1+.35*rand())
  }
 }
 for(let j=0;j<13;j++){
  const k=(j-6)/7,s=11*sin(j*2),y=1751+rand()*15,e=1682+23*rand(),z=56-29*k*k;
  const row=[[k*23,1741,-19],[k*35+6,y+5,9],[k*43+6,y+5+s*.5,z-8],
   [k*54,y-12,z+10],[k*65-6,y-38+s*.7,z+18],[k*63+3,e+16,z+24],[k*66+12,e+4,z+26],[k*60+18,e+s*.7,z+29]];
  sweep(row,12+4*rand(),10+3*rand(),1+rand()*.39)
 }
 for(let j=0;j<21;j++){
  const x=(j%6-2.5)*15,z=rand()*88-47,p=rand()*17,s=rand()>.58?1:-1;
  sweep([[x*.3,1741,z-11],[x*.6,1768,z+10],[x*.85+s*10,1780-p*.4,z+17],
   [x+s*15,1784-p*.55,z+14],[x+s*25,1780-p*.6,z+1],[x+s*27,1778-p*.72,z-12],
   [x+s*34,1762-p*.83,z-22],[x+s*48,1758-p*.9,z-29]],11.5,8,1.08+rand()*.3,j%3===0)
 }
 for(let j=0;j<10;j++){
  const x=(j-4.5)*12,z=30+rand()*16,p=rand()*27,s=j%3===2?-1:1;
  sweep([[x*.3,1752,z-37],[x*.45,1773,z-18],[x*.9,1778,z+10],[x,1767,z+18],
   [x+3*s,1741-p,z+31],[x+11*s,1728-p,z+34],[x+23*s,1729-p,z+29],[x+31*s,1737-p,z+24]],12,8,1.11+rand()*.28)
 }
}
const cut={style:'surfer',guides,seed:96795,amplitude:2.15,length:71};
export function surfer(T,anchor,group,far,gear){return strands(T,anchor,group,far,gear,cut)}
