// Long layers with parted curtain bangs and a feathered, U-shaped hem.
import {ponytail} from './ponytail.js';
import {twinComb} from './pigtails.js';
const {sin,cos,min,max}=Math;
const ease=t=>(t=max(0,min(t,1)),t*t*(3-2*t));
function layers({ribbon,far,covered,knit,pack,spectacles}){
 for(const s of [1,-1]){
  const top=knit?1576:1607,depth=pack?101:3;
  // Lay in alternating radial sections first, then curl the ends of
  // the shorter guides over the outside of the longer layers.
  for(let j=0;j<2;j++)for(let i=0;i<(far?4:6);i++){
   const u=i/(far?3:5),seed=1.36*i+s+.35*j,bow=sin(seed*3.21);
   const x=u*114+8;
   const y=1173+j*94+u*62+bow*20;
   const z=-188-j*19+u*10;
   const guide=[
    [x*.14,1668,35],[x*.51,1674,-17+22*u],[x*.86,1644,-122+48*u],[x*.98,1572,-158+45*u],
    [x*1.02,1496,-167+41*u],[x*1.06,1426,-168+22*u],
    [x*1.08+4,1426+(y-1426)*.29,z+8],[x*1.02+3,1426+(y-1426)*.58,z-4],
    [x*.77+5,1426+(y-1426)*.82,z-14],[x*.79+22,y+22,z-17],[x*.91+34,y+8,z-17],[x*.93+43,y+16+13*bow,z-4]
   ];
   const pts=guide.map(([px,h,pz],k)=>{
    let width=1;
    const below=ease((1510-h)/106),r=k/11;
    if(covered){
     width=1-ease((h-top+47)/67)*.37;
     h=min(h,top+9);pz*=width
    }
    const overlap=8*sin(u*5+4.1*r+s);
    return [s*(px*width+overlap+sin(k*.81+s)*5),h+3*sin(k+seed),pz-j*10*sin(r*3.12)+6*sin(seed+k*.47)-below*depth]
   });
   const volume=(far?1.38:1)*(1+.17*bow);
   ribbon(pts,[9,16,24,27,29,31,30,26,20,14,6,.12].map(n=>n*volume),.62,seed,{rows:30,sides:7,twist:.57,fly:true,flex:.59+.26*u,tint:1.03+.159*cos(seed)})
  }
  // Deep side layers cascade into the rear hair in descending waves.
  const count=far?5:6;
  for(let k=0;k<count;k++){
   const t=k/(count-1),seed=t*10+s;
   const lift=sin(2.3*seed)*9;
   const x=129+sin(8*t)*8;
   const low=1508-32*t+lift*.68;
   const line=[[12,1668,52],[47,1677,56],[85,1659,43],[116,1603,38],
               [x,1534,18],[x-5,low+29,-20],[x-10,low,-57],
               [x+7,low-18,-66],[x+12,low-20,-84],[x+13,low-7,-111]];
   const pts=line.map(([X,h,z],j)=>{
    const f=ease(j/5);
    z-=t*(j<3?114:127-88*ease((j-3)/6));
    if(covered){
     const low=ease((h-top+52)/68);
     h=min(h,top+9-j*6);X*=1-.48*low;
     z*=1-.25*low
    }
    return [s*(X+4*sin(j*.88+t*2)+3*t+sin(seed)*5),h+2*sin(j+seed),z+4*sin(1.3*j+seed)]
   });
   const scale=(far?1.24:1)*(1+.08*cos(seed));
   ribbon(pts,[7,17,21,24,24,23,17,11,5,.11].map(v=>v*scale),.64,seed,{rows:26,sides:7,axis:[0,.3,-1],twist:.69,face:true,tint:.99+.13*sin(seed)})
  }
  // Bangs are swept back past the eyes when a brim is worn.
  const frames=covered?
    [[[64,top-6,33],[79,top-21,46],[95,top-38,64],[109,top-60,64],[124,top-78,49],[143,top-89,18],[157,top-80,-11]],
     [[78,top-5,19],[93,top-32,45],[107,top-63,46],[112,top-88,28],[118,top-97,-4],[135,top-102,-35],[149,top-96,-64]]]:
    [[[1,1617,97],[23,1645,110],[49,1639,115],[68,1607,114],[82,1574,108],[108,1541,91],[136,1522,60],[149,1524,26],[145,1540,-12]],
     [[5,1656,74],[29,1678,88],[62,1664,97],[89,1625,96],[96,1581,97],[110,1531,82],[126,1502,55],[152,1493,13],[165,1509,-30]],
     [[6,1665,52],[34,1679,62],[71,1666,67],[97,1622,67],[110,1565,73],[115,1517,59],[129,1480,25],[148,1474,-28],[161,1491,-64]]];
  for(let j=frames.length-1;j>=0;j--){
   for(let i=0;i<(far?1:2);i++){
    const pts=frames[j].map(([x,h,z],k)=>{
     const f=ease(k/3),d=spectacles?12:0;
     return [s*(x+d*f+(i-.5)*13*f+3*sin(j+1.5*k+s)),h+6*cos(j+k*.72+s)+i*5,z+(i-.5)*9+s*3]
    });
    const width=(far?1.47:1)*(covered?.62:1.10);
    ribbon(pts,[5,14,19,19,16,12,6,.17].map(v=>v*width),.72,s-j-i*.44,{rows:25,sides:8,axis:[-1,.4,-1],twist:.42,face:true,tint:1.05+.13*cos(j+i)})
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
