// Deep side part with a smooth asymmetrical crown and continuous,
// aligned waves down the back. Bias the left panel under the ear.
import {ponytail} from './ponytail.js';
import {twinComb} from './pigtails.js';
const {cos,sin,min,max}=Math;
const ease=x=>(x=min(1,max(0,x)),x*x*(3-2*x));
function waves({ribbon,far,covered,knit,spectacles}){
 const top=knit?1571:1607;
 for(const s of [1,-1]){
  const n=far?7:11;
  for(let i=0;i<n;i++){
   const u=i/(n-1),a=u*1.43;
   const seed=s*.96+i*1.82,side=u*u;
   const y=1117+53*side+sin(seed)*27+11*cos(seed*2.38);
   const crown=[
    [27,1651,36],[29+s*38*u,1682-9*side,-19+39*u],[s*80*sin(a)+9,1648+3*u,-109+43*side],
    [s*118*sin(a),1571,-159+94*side],[s*123*sin(a),1493,-166+92*side]
   ];
   const pts=crown.map(([x,h,z],j)=>{
    if(covered){
     const k=ease((h-top+65)/79);
     h=min(h,top+6-j*5);x*=1-.41*k;z*=1-.44*k
    }
    return [x+sin(j+seed)*3,h+3*cos(j+seed),z+3*sin(seed)]
   });
   for(let k=0;k<=13;k++){
    const f=k/13,t=f*11.7+1.21*sin(seed)+.89*u+.38*s;
    const h=1444+(y-1444)*f;
    const width=112-22*f*f;
    const bend=sin(t+1)*18+6*cos(seed+t*.4);
    const root=ease((1492-h)/122);
    const x=s*(u*width+6)+bend+12*f+ease((f-.82)/.18)*(7*cos(seed*1.34)-3);
    const z=-(152-12*root-42*side*(1-root)+24*cos(t)+7*sin(seed*3));
    pts.push([x,h,z]);
    if(k===13)pts.push([x-8*s-9*cos(seed),h+1+8*sin(seed),z+20])
   }
   const size=(far?1.41:1)*(1+.09*cos(seed*1.2));
   ribbon(pts,[14,19,24,26,27,26,25,25,24,23,22,21,21,20,19,17,12,6,.16].map(w=>w*size),.62,seed,{rows:36,sides:7,axis:[1,.2,.2],fly:true,twist:.34,flex:.58+.16*u,tint:1.09+.12*sin(seed)})
  }
  if(!covered)for(let i=0;i<(far?1:3);i++){
   const path=s<0?
   [[0,1623,67],[22,1653,80],[64,1649,74],[93,1620,69],[108,1579,49],[119,1558,8],[121,1527,-30],[116,1501,-65],[111,1488,-95]]:
   [[25,1643,59],[49,1654,67],[78,1639,48],[102,1613,15],[107,1582,-18],[103,1558,-49],[115,1544,-73],[132,1520,-92],[129,1488,-124]];
   const pts=path.map(([x,h,z],j)=>[s*(x+3*i+4*sin(j+s)),h+i*5+15*ease((j-2)/3)*ease((8-j)/3),z-i*17+5*cos(j+s)]);
   ribbon(pts,[8,17,19,22,21,21,20,11,.16],.71,i*.7+s,{rows:19,sides:7,axis:[0,.8,-.6],face:true,twist:.39,tint:1.1+.08*sin(i)})
  }
  const number=far?4:7;
  for(let i=0;i<number;i++){
   const f=i/(number-1),seed=i*.67+s*.93;
   const main=s<0;
   const trail=main?
    [[42,1625,73],[19,1628,96],[-39,1644,105],[-71,1628,91],[-95,1598,65],[-107,1578,38],[-115,1538,-1],[-120,1508,-32],[-117,1464,-69],[-125,1427,-105],[-116,1378,-108]]:
    [[39,1623,77],[61,1626,82],[87,1604,69],[97,1579,46],[102,1564,14],[105,1542,-16],[102,1512,-40],[95,1484,-81],[106,1465,-102],[120,1449,-118],[109,1396,-113]];
   const pts=trail.map(([x,h,z],j)=>{
    const loose=ease(j/5);
    z-=f*((main?65:91)-57*ease((j-4)/6));h+=5*cos(j*.81+seed)+37*f*(1-loose);
    if(j>=6)h+=9*ease((j-6)/3);
    if(covered){
     const k=ease((h-top+43)/66);
     if(main){
      x=min(-72,x-6);z*=.57
     }
     h=min(h,top+3-j*5);x*=1-.55*k;z*=1-.40*k
    }
    return [x+s*(f*10+5*sin(seed+j)+(spectacles?11*loose:0)),h,z]
   });
   const width=(far?1.38:1)*(covered?.68:1);
   ribbon(pts,[5,13,17,20,23,23,23,19,15,9,.24].map(w=>w*width),.68,seed,{rows:25,sides:7,axis:[.3,.9,-1],face:true,fly:true,twist:.41,tint:1.11+.13*cos(seed+1.8*sin(seed))})
  }
 }
}
waves.parted=true;waves.loose=true;
waves.label='Deep side waves';
waves.comb=(v,a,t,c,k)=>{twinComb(v,a,t,c,k);if(!c)v.y-=7*ease((v.y-1657)/42)};
export function glossy(T,anchor,group,far,options){
 return ponytail(T,anchor,group,far,options,waves)
}
