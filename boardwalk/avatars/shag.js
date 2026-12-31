// Layered jaw-length waves with a soft broken fringe.
import {ponytail} from './ponytail.js';
import {twinComb} from './pigtails.js';
const {cos,sin,min,max}=Math;
const ease=x=>(x=min(1,max(0,x)),x*x*(3-2*x));
function wavy({ribbon,far,covered,knit,spectacles}){
 const top=knit?1573:1602;
 for(const s of [1,-1]){
  const n=far?7:10;
  for(let j=0;j<2;j++)for(let i=0;i<n;i++){
   const u=i/(n-1),a=u*1.995,seed=i*1.71+j+s*1.3;
   const x=sin(a),z=cos(a);
   const y=1453+11*j+9*sin(seed)-4*u;
   const trace=[[27,1687],[67,1669],[96,1638],[98,1601],[104,1568],[112,1542],[114,1522],[108,y+44],[109,y+25],[111,y+8],[114,y]];
   const pts=trace.map(([radius,h],k)=>{
    const w=ease(k/3);
    const angle=a+w*.089*sin(seed+k*.77);
    const drift=9*cos(seed*.43+k*1.27)+4*sin(1.15*k+seed);
    const r=radius+w*(drift+j*9);
    let X=r*sin(angle),Z=-(r+29*w*ease(1-u))*cos(angle)-13+u*8;
    if(covered){
     const cap=ease((h-top+47)/72);
     h=min(h,top+8-k*4);
     X*=1-.35*cap;Z*=1-.29*cap;
     if(knit){
      X*=.87;Z*=.96;
      const tuck=ease((h-1502)/57);
      X*=1-.16*tuck;Z*=1-.26*tuck;
      h-=9*tuck
     }
    }
    if(spectacles&&Z>-20&&h>1495)X+=14*ease((Z+10)/46);
    return [s*X,h+6*sin(seed+.92*k),Z]
   });
   const size=(far?1.39:1)*(1+.11*cos(seed));
   ribbon(pts,[8,16,21,23,24,24,22,17,12,6,.14].map(v=>v*size),.71,seed,{rows:24,sides:7,axis:[z,.1,x*s],twist:.55,tint:.98+.17*sin(seed*1.52),face:true})
  }
  if(!covered)for(let j=0;j<(far?1:3);j++){
   const strand=[[37,1667,56],[64,1630,73],[84,1602,82],[94,1570,58],[96,1530,50],[88,1509,57],[90,1484,63],[102,1460,58],[95,1456,47]];
   const pts=strand.map(([x,y,z],k)=>[s*(x+6*sin(k*.76+j*.89)+6*j+(spectacles?14:0)),y+j*3,z-4*j+4*sin(k*.84+s)]);
   ribbon(pts,[4,10,12,10,8,6,4,2,.13].map(v=>v/(1+j*.39)),.69,s*.52+j,{rows:21,sides:6,twist:.72,tint:1.12+.14*sin(j),face:true})
  }
  const count=knit?0:covered?3:far?5:10;
  for(let j=0;j<count;j++){
   const u=j/(count-1),seed=j*1.1+s,outer=covered?.75+.25*u:u;
   const x=3+78*outer;
   const y=1578-19*outer*outer+5*sin(seed);
   const fringe=[[x*.25,1679,36],[x*.55,1663,81],[x*.75,1632,103],[x,1616,116],[x+3,1594-15*outer*outer,115],[x+2+9*outer,y+7,109],[x-2+11*outer,y,113]];
   const pts=fringe.map(([X,h,Z],k)=>{
    if(covered){h=min(h-12,top+11-k*6);Z-=(1-ease(k/6))*38}
    return [s*(X+sin(seed+.93*k)*6),h+4*cos(seed+k),Z-47*outer*outer+4*sin(seed*.8+.3*k)]
   });
   ribbon(pts,[4,10,12,10,6,3,.1].map(v=>v*(far?1.31:1)),.76,seed,{rows:16,sides:7,axis:[1,0,0],twist:.42,face:true,tint:1.03+.17*cos(seed)})
   if(!covered&&!far){
    const finer=pts.map(([x,h,z],k)=>[x+3*sin(seed+k*.66),h+4*sin(k*.33+seed),z+5]);
    ribbon(finer,[1,4,5,5,3,1,.08],.6,seed+.55,{rows:16,sides:5,twist:.32,face:true,tint:1.14+.11*sin(seed)})
   }
  }
 }
}
wavy.parted=true;
wavy.comb=(v,a,t,c,k)=>{
 twinComb(v,a,t,c,k);
 if(c){
  const rim=ease((v.y-1498)/47)*ease((-v.z-28)/46);
  v.z+=rim*(k?28:18);
  v.x*=1-.11*rim
 }
};
wavy.label='Wavy shag';
export function shag(T,anchor,group,far,options){
 return ponytail(T,anchor,group,far,options,wavy)
}
