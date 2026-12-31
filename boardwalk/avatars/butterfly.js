// Long graduated layers. The shortest front curl clears the temple,
// the following layers flow down the side into a soft U-shaped hem.
import {ponytail} from './ponytail.js';
import {twinComb} from './pigtails.js';
const {sin,cos,min,max}=Math;
const ease=t=>(t=max(0,min(t,1)),t*t*(3-2*t));
function layers({ribbon,far,covered,knit,pack,spectacles}){
 const top=knit?1574:1607;
 for(const s of [1,-1]){
  // Stack the longer interior layer under a scalloped surface layer.
  // End lengths and S-bends change across the scalp.
  const count=far?5:7;
  for(let j=0;j<2;j++)for(let i=0;i<count;i++){
   const u=i/(count-1),a=u*1.4,seed=i*1.81+s*.62+j*1.46;
   const bow=sin(seed*2.71),x=100*sin(a)+5;
   const y=1154+j*50+u*u*110+bow*16+sin(u*5+s)*8;
   const z=-134-j*29+u*6;
   const flare=35+13*bow;
   const guide=[
    [x*.15,1658,27],[x*.4+2,1686-33*u*u,-16+53*u],[x*.72+4,1669-44*u*u,-87+72*u*u],
    [x*.98+3,1607-29*u*u,-144+93*u*u],[x*1.07+4,1545,-154+105*u*u],
    [x*1.13+3,1492,-166+(knit?58:86)*u*u],[x*1.09+3,1432,-156+(knit?-12:far?10:44)*u*u],
    [x*1.06+6,1432+(y-1432)*.22,z+3-7*u],[x*1.01+4,1432+(y-1432)*.46,z-7-8*u],
    [x*.83+4,1432+(y-1432)*.68,z-19-8*u],[x*.74+8,y+25,z-22-7*u],
    [x*.71+flare*.72,y+7,z-15],[x*.74+flare+6,y+14,z+1],[x*.71+flare+11,y+31+bow*9,z+11]
   ];
   const pts=guide.map(([px,h,pz],k)=>{
    const t=k/(guide.length-1),pull=covered?ease((h-top+53)/70):0;
    const bridge=ease((1516-h)/148);
    if(covered){h=min(h,top+10-k*3);px*=1-.37*pull;pz*=1-.28*pull}
    const layer=j*sin(t*3.08);
    return [s*(px+sin(k*.81+seed)*5+4*cos(u*3+s+t*7)),
     h+4*sin(k*.71+seed)-(k<5?11*u*u:0),pz-11*layer+8*sin(seed+k*.91)-(pack?108:0)*bridge]
   });
   const w=(far?1.45:1)*(1+.12*bow);
   ribbon(pts,[7,13,19,21,22,21,23,23,21,18,14,8,4,.06].map(v=>v*w),.63,seed,
    {rows:38,sides:6,twist:.75,fly:true,flex:.55+.24*u,tint:1.03+.15*cos(seed)});
   if(!far&&j){
    const tips=pts.map(([x,h,z],k)=>[x+7*sin(k+seed),h-9*cos(seed)*ease(k/7),z-12-5*sin(k*.32)]);
    ribbon(tips,[1,3,6,6,5,5,4,3,2,.1],.46,seed+.31,
     {rows:29,sides:4,twist:.85,fly:true,flex:.57+.23*u,tint:1.14+.13*sin(seed)})
   }
  }
  // Flow over the centre part into the longer layer instead of
  // exposing the horizontal crown comb at the back.
  if(!covered)for(let i=0;i<(far?1:3);i++){
   const seed=.78*s+i*1.67;
   const veil=[[3,1670,44],[15,1681,-19],[12,1668,-77],[11,1631,-133],[19,1581,-157],[28,1510,-171],[33,1451,-174],[25,1371,-182],[21,1314,-192],[28,1280,-200],[52,1266,-197],[72,1277,-189]];
   const pts=veil.map(([x,y,z],j)=>{
    const t=j/11,k=sin(t*3.13);
    return [s*(x+17*i*k+6*sin(6*t+seed)-4),y+3*sin(seed+k)+t*t*i*22,z+4*cos(seed+8*t)-(pack?101:0)*ease((1511-y)/129)]
   });
   ribbon(pts,[3,9,15,16,15,14,14,13,12,7,4,.08].map(x=>x*(far?1.6:1)),.59,seed,
    {rows:29,sides:6,twist:.48,fly:true,flex:.59,tint:1.01+.1*sin(seed)})
  }
  // An overlapping guide from behind the ear bridges the shorter
  // side waves into the long layers. Avoid a shelf at the collar.
  const n=far?4:6;
  for(let i=0;i<n;i++){
   const u=i/(n-1),seed=1.72*i+.81*s;
   const low=1463-93*u+12*sin(seed);
   const frame=[
    [7,1660,51],[46,1671,61],[80,1644,33],[105,1609,17],
    [112,1556,8],[118,1512,-11],[118,1496,-48],
    [108,low+34,-88],[113,low+14,-119],[123,low,-138],
    [131,low+3,-144],[138,low+13,-148]
   ];
   const pts=frame.map(([x,h,z],k)=>{
    const t=k/11,pull=covered?ease((h-top+51)/69):0;
    const depth=u*(103-67*ease((k-4)/7));
    z-=depth+ease((1498-h)/59)*(knit?40:5);
    if(covered){h=min(h,top+9-5*k);x*=1-.49*pull;z*=1-.25*pull}
    return [s*(x+6*sin(k*.65+seed)+4*cos(seed)),h+5*cos(k*.81+seed)+u*14*(1-t),
     z+8*sin(seed+6*t)-(pack?106:0)*ease((1504-h)/144)]
   });
   const scale=(far?1.38:1)*(1+.09*cos(seed));
   ribbon(pts,[4,12,18,22,22,20,18,16,13,9,4,.12].map(v=>v*scale),.65,seed,
    {rows:26,sides:6,axis:[0,.3,-1],twist:.74,fly:true,flex:.29,tint:.99+.15*sin(seed)})
  }
  // Swept curtains. The first bend is above the eye, curling out
  // and away before dropping below brow level.
  const bangs=[
   [[5,1614,84],[24,1643,96],[50,1633,98],[75,1620,87],[92,1592,59],[105,1560,33],[122,1542,10],[130,1534,-19],[134,1539,-43]],
   [[8,1656,68],[35,1665,76],[63,1649,79],[91,1630,63],[105,1588,42],[114,1540,23],[121,1515,-8],[136,1506,-37],[138,1512,-72]],
   [[10,1664,49],[39,1670,53],[74,1650,56],[105,1620,41],[116,1568,28],[119,1520,5],[119,1494,-31],[128,1474,-70],[134,1480,-103]]
  ];
  for(let j=bangs.length-1;j>=0;j--)for(let i=0;i<(far?1:2);i++){
   const seed=s-j-i*.44;
   const pts=bangs[j].map(([x,h,z],k)=>{
    if(covered){
     const pull=1-ease(k/4);
     h=min(h,top+7-k*7);
     x+=(66-x)*pull;z+=(32-z)*pull;
    }
    const f=ease(k/3);
    return [s*(x+(spectacles?12:0)*f+(i-.5)*9*f+3*sin(j+k*.9+s)),
     h+3*cos(j+k*.72+s)+i*4,z+(i-.5)*8+2*s]
   });
   const scale=(far?1.4:1)*(covered?.57:.96);
   ribbon(pts,[1,10,15,17,16,13,9,5,.1].map(v=>v*scale),.66,seed,
    {rows:23,sides:6,axis:[-1,.4,-1],twist:.55,face:true,tint:1.05+.11*cos(j+i)});
   if(!far&&!i){
    const trail=pts.map(([x,h,z],k)=>[x+s*6,h-16*ease(k/6),z+18]);
    ribbon(trail,[.1,3,4,3,2,1,.07],.51,seed+.7,{rows:24,sides:4,twist:.62,face:true,tint:1.18})
   }
  }
 }
}
layers.parted=true;
layers.label='Butterfly cut';
layers.comb=(v,a,t,c,k)=>{twinComb(v,a,t,c,k);if(!c)v.y-=10*ease((v.y-1652)/39)};
export function butterfly(T,anchor,group,far,options){
 return ponytail(T,anchor,group,far,options,layers)
}
