import {strands} from './strands.js';
// The left and right curtains are parted at the root, not a cut line in
// the color. Sweep the ear locks back towards a short, brushed nape.
function guides({curl,rand}){
 const {sin,cos}=Math;
 for(const side of [-1,1]){
  function lock(row,w,d,l,fly=true){
   const path=row.map(([x,y,z])=>[x*side,y+(side>0?1.8:-1.8),z]);
   curl(path,w,d,false,l,false,{steps:15,sides:8,far:7});
   if(fly)curl(path.map(([x,y,z],i)=>[x+side*(4+3*sin(i)),y+6*cos(i*.5),z+3]),2.8,1.94,false,l+.23,true,{steps:12,sides:4})
  }
  for(let j=0;j<8;j++){
   const a=j/7,s=sin(1.54*j),lift=rand()*5;
   const row=[[2,1734,29-53*a],[6,1752,40-49*a],[21,1767+lift,53-39*a],[39,1758+lift,60-35*a],
    [46+22*a,1736+lift,60-52*a],[54+20*a,1708+12*a,55-53*a],[65+18*a,1695+18*a+4*s,47-73*a],
    [81+7*a,1696+8*a+5*s,34-71*a],[92+6*s,1705+5*a+4*s,26-75*a]];
   lock(row,14+rand()*3,10+rand()*2,.99+.32*rand())
  }
  lock([[1,1729,44],[9,1749,58],[28,1745,64],[38,1723,66],[43,1703,66],[57,1691,60],[72,1692,48],[80,1696,46]],13,8,1.09)
  lock([[1,1724,41],[3,1734,60],[16,1737,58],[29,1721,65],[36,1703,65],[49,1693,59]],15,8.5,.83,false)
  lock([[2,1735,40],[4,1732,55],[13,1727,62],[23,1715,66],[33,1701,68],[48,1693,57]],12,7,.96,false)
  for(let j=0;j<8;j++){
   const t=j/7,z=32-100*t,x=7+7*t,h=1769+sin(4*t)*5-6*t*t,d=4*sin(j*3);
   const row=[[1,1746,z-1],[x,h-6,z],[32,h+1+d,z-3],[52,h-4,z-7],
    [71-t*15,h-19,z-18],[81-24*t,h-45,z-38],[84-45*t,h-57,z-53],[74-56*t,h-73,z-63]];
   lock(row,16,9.5,1.06+rand()*.36,j%2===0)
  }
  for(let j=0;j<6;j++){
   const t=j/5,z=13-23*t,y=1721-44*t,x=73-t*4;
   const row=[[x-11,y+18,z+19],[x+1,y+6,z+10],[x+6,y+3,z-11],
    [x+8,y+4,z-32],[x+1,y+7,z-59],[x-12,y+14,z-82],[x-26,y+16,z-95]];
   lock(row,13.4,8.3,.87+rand()*.42,j%2===0)
  }
  for(let j=0;j<7;j++){
   const t=j/6,x=4+t*52,z=-102+19*t*t,y=1667+18*t+rand()*9;
   const row=[[x*.46,1754,z+53],[x*.73,1744,z+12],[x+6,1709,z-14],[x+4,y+6,z-19],[x+3,y-17,z-15],
    [x+1,y-24,z-10],[x-3,y-34,z+5]];
   lock(row,15,8,.86+rand()*.31,false)
  }
 }
}
const cut={style:'curtains',guides,seed:53432,amplitude:1.85};
export function curtains(T,anchor,group,far,gear){return strands(T,anchor,group,far,gear,cut)}
