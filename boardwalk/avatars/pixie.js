// Side part, graduated short back and a long feathered diagonal fringe.
import {ponytail} from './ponytail.js';
const {sin,cos,abs,min,max}=Math;
const ease=t=>(t=min(1,max(0,t)),t*t*(3-2*t));
const fringe=[
 [[37,1662,31],[40,1655,71],[34,1644,96],[16,1620,111],[-15,1599,117],[-46,1585,104],[-65,1581,91]],
 [[40,1670,28],[32,1669,72],[12,1656,100],[-13,1627,117],[-43,1604,109],[-73,1586,95],[-89,1560,84]],
 [[44,1678,12],[28,1684,66],[1,1662,104],[-27,1638,116],[-62,1615,103],[-84,1591,87],[-92,1550,67]],
 [[42,1671,0],[13,1691,38],[-24,1677,88],[-43,1651,104],[-71,1628,99],[-93,1601,73],[-101,1573,42]],
 [[32,1679,-17],[3,1697,12],[-31,1687,62],[-61,1659,93],[-89,1633,79],[-110,1605,52],[-96,1564,24]],
 [[40,1674,-37],[4,1696,-13],[-47,1687,11],[-82,1667,38],[-108,1634,45],[-114,1595,25],[-105,1570,2]]
];
function crop({ribbon,far,covered,knit,spectacles}){
 let j=0;
 function lock(points,w,d,axis=[1,0,0],tone=1,loose=false){
  j++;
  const width=w*(far?1.33:1.15);
  const fringe=loose&&spectacles?5:0;
  const path=points.map(([x,y,z],k)=>[x,y,z+fringe*ease((k-2)/3)]);
  const ws=[.055,.71,.93,1,.74,.28,.018];
  ribbon(path,ws.map(t=>t*width),d*.57,.7*j,{sides:7,rows:16,twist:.12,axis,tint:tone,face:loose});
  if(far||covered||!loose&&j%3)return;
  const n=path.length-1;
  const sister=path.map(([x,y,z],i)=>{
   const t=i/n;
   return [x+axis[0]*w*.49+4*sin(i*.9+j)*t,y+axis[1]*w*.58+3*cos(i+j)*t,z+axis[2]*w*.55+4*sin(i*.75)*t]
  });
  ribbon(sister,[1,3.4,4,3.3,2.1,1.2,.05],.65,j*.33,{sides:5,rows:13,axis,tint:tone+.1,face:loose})
 }
 if(!covered){
  fringe.forEach((points,i)=>lock(points,17+1.5*i,.48,[.2,.88,.42],1.09+sin(i*.94)*.17,true));
  // Break up the part with a few low crossing wisps.
  lock([[46,1643,60],[41,1642,91],[37,1625,104],[16,1605,115],[-6,1593,116],[-28,1586,111],[-45,1579,103]],6,.56,[0,1,0],1.17,true);
  lock([[40,1648,43],[49,1650,75],[64,1643,79],[78,1619,82],[86,1597,75],[92,1580,61],[90,1566,57]],17,.51,[.92,0,-.42],1.01);
  lock([[35,1654,44],[66,1657,58],[82,1642,63],[99,1618,52],[103,1597,42],[102,1575,32],[97,1563,24]],17,.44,[.23,0,-.93],1.11);
  lock([[26,1660,0],[59,1673,15],[85,1654,29],[104,1625,18],[110,1606,7],[104,1583,0],[98,1563,-12]],20,.49,[.3,0,-.94],1.1);
  lock([[-13,1641,83],[-20,1624,101],[-31,1613,108],[-50,1595,106],[-66,1584,99],[-78,1577,87],[-87,1565,74]],15,.65,[0,1,0],1.05);
  lock([[-33,1652,44],[-51,1655,70],[-70,1643,82],[-87,1624,82],[-95,1596,70],[-95,1562,50],[-96,1531,35]],17,.5,[0,1,.3],1.03);
  lock([[39,1645,72],[31,1637,89],[14,1624,104],[-8,1612,113],[-27,1602,111],[-45,1595,102],[-59,1582,89]],14,.58,[0,1,0],1.05);
  lock([[21,1671,37],[-7,1684,54],[-35,1671,81],[-64,1646,98],[-84,1618,90],[-95,1593,69],[-94,1571,51]],15,.44,[.38,.74,.5],1.19,true);
  // The crown follows the same diagonal part front to back. Keep
  // overlapping roots below the previous lock and turn the tips in.
  for(let i=0;i<(far?6:11);i++){
   const q=i/(far?5:10)*2-1,s=sin(i*2.47),t=cos(i*7.72),a=q*q;
   const path=[[23+q*38,1667,33],[13+q*54,1686-21*a,23+3*s],[q*63-6,1696-31*a+2*s,-22+4*t],[q*76-6,1682-36*a+3*t,-75+20*a],[q*86,1659-34*a,-122+38*a],[q*83+8,1601-37*a+16*s,-144+46*a],[q*81+9*s,1544-21*a+18*t,-146+44*a]];
   lock(path,23,.47,[1,.15,.42*q],1.12+.12*s)
  }
  lock([[-11,1675,11],[-39,1680,51],[-57,1667,70],[-71,1643,90],[-83,1610,78],[-95,1588,60],[-99,1563,49]],19,.44,[.46,.19,.85],1.08);
 }
 for(const s of [-1,1]){
  const side=p=>p.map(([x,y,z])=>[x*s,y,z]);
  if(covered){
   const h=knit?1583:1615;
   lock(side([[65,h,52],[76,h-1,65],[86,h-7,68],[92,h-16,58],[95,1554,40],[93,1544,29],[91,1538,19]]),10,.48,[s*.3,0,1],1.07)
  }
  lock(side([[86,1574,33],[91,1567,49],[95,1553,47],[97,1548,41],[97,1531,36],[91,1515,39],[84,1501,52]]),8.8,.47,[.36*s,0,1],1.09);
  if(!covered){
   for(let k=0;k<(far?3:5);k++){
    const v=k/(far?2:4),t=sin(k*2.13+s);
    const path=[[51,1666,33-v*21],[72,1660+t*4,32-64*v],[96,1638+t*3,29-75*v],[111-v*3,1614+t*6,24-83*v],[113-v*8,1591+t*5,19-86*v],[108-v*8,1571-25*v+t*6,7-86*v],[96-v*22,1559-39*v+t*11,-11-99*v]];
    lock(side(path),16,.35,[0,.15,.98],1.06+.15*t)
   }
  }
  // From the crown down to the tapered neckline at the back.
  for(let k=0;k<(far?5:7);k++){
   const v=k/(far?4:6),x=84*v,a=54*v*v,t=sin(k*2.1+s);
   const h=covered?(knit?1554:1609):1664;
   let points;
   if(covered){
    const z=knit?-138:-146;
    const x1=x*.9;
    points=[[x1*.9,h+11,-116+a*.72],[x1,h+3,z+2+a*.75],[x1+4,h-9,z+1+a*.81],[x1+7,1528+23*(knit?0:1),-135+a*.85],[x1+6,1506+6*(knit?0:1),-118+a*.85],[x1,1485+t*5,-96+a*.84],[x1-9,1475+t*6,-85+a*.76]]
    if(v>.68)for(const p of points){p[0]-=6;p[2]-=3}
   }else{
    points=[[x*.36,h+5,-59+a*.51],[x*.64,h-15,-114+a*.42],[x*.81,h-37,-134+a*.60],[x+1,1585+t*5,-145+a*.94],[x*.94,1545,-140+a*1.09],[x*.84-2,1511+6*t,-119+a*1.04],[x*.63-3,1479+t*7,-91+a*.82]]
   }
   lock(side(points),17,.53,[1,0,.84*v*s],1.02+.13*t)
   if(v>=.35&&!covered&&(k%2===0||!far&&k===3)){
    const h=1623;
    const sideLock=[[x*.76,h+8,-116+a*.71],[x*.83,h-3,-121+a*.81],[x*.97,h-21,-140+a*.82],[x*.94,1536,-142+a*1.04],[x*.81,1507,-115+a*.97],[x*.62,1490,-93+a*.76],[x*.53,1477,-77+a*.46]];
    lock(side(sideLock),13,.41,[1,.24,.86*v*s],.99+.14*t)
   }
  }
 }
}
crop.parted=true;
crop.label='Textured pixie';
crop.comb=(v,a,t,covered,knit)=>{
 const crown=ease((v.y-1574)/88);
 const rear=ease((-v.z-63)/62);
 const shave=ease((-v.z-39)/50)*(1-ease((v.y-1513)/38));
 const heel=ease((v.y-1467)/36);
 v.x*=1-.073*shave;
 v.z+=3*shave*heel;
 if(covered){
  v.z+=rear*ease((t-.34)/.41)*(knit?18:11);
  const low=1-ease((v.y-1525)/45);
  v.z+=max(0,-v.z-116)*low*rear*.71;
  const a=ease((-v.z-104)/34)*ease((v.y-1524)/25);
  v.z-=max(0,v.z+141)*a;
  const k=ease((v.y-(knit?1557:1597))/33);
  v.z-=.014*k*v.z;
  if(!knit)v.z+=max(0,-v.z-147)*ease((v.y-1513)/24);
  if(knit){
   const g=ease((v.y-1529)/21);
   const d=Math.hypot(v.x/109,(v.z+14)/128),u=g*(1-1/max(1,d));
   v.x*=1-u;
   v.z-=u*(v.z+14)
  }
 }else{
  v.z+=rear*ease((t-.51)/.49)*12;
  const nape=ease((-v.z-75)/48)*(1-ease((v.y-1531)/37));
  v.z+=nape*6;
  v.x*=1-.06*nape;
  v.z-=ease((v.y-1573)/30)*rear*ease((t-.48)/.35)*7;
  v.z+=7*ease((v.z-44)/45)*(1-ease((v.y-1613)/61));
  v.x*=1+.022*ease((v.y-1546)/52);
  const q=ease((v.y-1549)/49)*ease((-v.z-66)/56);
  v.z+=q*2;
  const brush=ease((v.y-1637)/43);
  v.y+=brush*(5-abs(v.x)*.034);
  v.z-=2*brush;
  const f=ease((v.z-39)/52)*ease((v.y-1564)/36)*(1-ease((v.y-1636)/34));
  v.z+=4*f;
  v.x+=8*crown*(1-t);
  v.y-=crown*5*ease((v.x-8)/39);
  v.y+=1.65*sin(a*89+13*t)*crown
 }
};
export function pixie(T,anchor,group,far,options){
 return ponytail(T,anchor,group,far,options,crop)
}
