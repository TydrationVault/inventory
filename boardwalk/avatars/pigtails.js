// Centre-parted high twin tails. Strand construction, fibre shading,
// clearances and bounded swing are shared with the high ponytail.
import {ponytail} from './ponytail.js';
const {sin,cos,abs,max,min,PI}=Math;
const smooth=t=>(t=min(1,max(0,t)),t*t*(3-2*t));
function twin({ribbon,far,covered,knit,shift,pack,spectacles}){
 const tied=covered?(knit?1515:1550):1630;
 const ties=covered?84:81;
 const z0=covered?-87:-72;
 for(const s of [1,-1]){
  const bend=s===1?.18:-.32;
  // Separate wrap threads follow the bias of each loose tail.
  for(let i=0;i<(far?1:3);i++){
   const points=[];
   for(let j=0;j<=11;j++){
    const u=2*PI*j/11+i*.6,r=22.5+i;
    points.push([s*(ties+r*cos(u)*.76+i*4),tied+sin(u)*r*.81+i*3,z0+r*cos(u)*.72+r*sin(u)*.32-i*3])
   }
   ribbon(points,[6,5,5.5,6,5,6],.84,.91+i,{axis:[.8*s,.6,-.6],rows:21,sides:7,tint:.46+.10*i})
  }
  const arcs=covered?
   [[78,tied,-72],[100,tied+3,-100],[125,tied-6,-117],[136,tied-33,-135],
    [136,tied-77,-151],[123,tied-126,-177],[101,tied-168,-205],
    [113,tied-220,-224],[137,tied-274,-205],[148,tied-301,-176],[128,tied-334,-182],[102,tied-366,-198],[112,tied-390,-216]]:
   [[72,1623,-60],[93,1648,-82],[124,1666,-94],[153,1656,-92],
    [163,1613,-98],[155,1557,-116],[143,1504,-153],[146,1457,-194],[162,1412,-192],[157,1361,-171],
    [131,1312,-184],[117,1277,-196],[119,1241,-183],[136,1214,-164],[136,1199,-167]];
  const count=far?4:7;
  for(let i=0;i<count;i++){
   const seed=2.39996*i+.23*s,fine=i/(count-1),phase=seed+bend;
   const float=sin(3*phase);
   const pts=arcs.map(([x,y,z],j)=>{
    const t=j/(arcs.length-1),f=smooth(t*4.4),a=phase+.6*sin(t*9)-.77*t;
    const b=(14+19*f)*Math.sqrt((i+.68)/count)*(1-.36*t);
    y+=b*cos(a)*cos(f*1.4)+t*8*s*sin(a)+t*t*(30+30*float+10*s);
    x+=sin(a)*b + 11*f*sin(14*t+phase)+15*t*float;
    z-=b*cos(a)*sin(f*1.4)+12*f*sin(t*12+phase)+12*sin(t*10+bend);
    // Behind the shoulder, follow the outside of a running arm.
    z-=(pack?101:51)*smooth((t-.35)/.38);
    if(covered)y=min(tied+17,y);
    return [x*s,y,z]
   });
   const amp=(far?1.28:1)*(.98+.09*float);
   ribbon(pts,[9,14,17,18,18,19,18,17,16,14,11,8,4,.21].map(x=>x*amp),.68,seed,{fly:true,flex:1+s*.17,twist:1.32,rows:31,sides:8,tint:.85+.34*fine+.14*float})
  }
  // Short independent temple wisps sit in front of the gathered hair.
  const offset=spectacles?13:0;
  for(let i=0;i<(far?1:3);i++){
   const w=i===0?1:i===1?.37:.16;
   const stray=covered?
    [[76,tied+43,45],[83,tied+30,59],[89,tied+6,68],[86,tied-14,61],[82,tied-29,60],[92,tied-42,66]]:
    [[49,1610,70],[72,1593,82],[85,1569,67],[91,1544,56],[87,1520,51],[83,1498,54],[88,1480,63],[97,1471,54]];
   ribbon(stray.map(([x,y,z],j)=>[(x+i*3*sin(j)+offset)*s,y+i*5,z+3*i]),[.35,5.5,6.5,5,3.5,2,1,.09].map(v=>v*w),.53,s*.17+i,{face:true,twist:.53,tint:1.2-i*.12,sides:6,rows:17})
  }
 }
}
twin.label='High pigtails';
twin.parted=true;
export function twinComb(v,a,t,covered,knit){
 // Pull the nape up beneath both ties and bury the end of the
 // rear parting below the two overlapping combed sections.
 const part=1-smooth((abs(v.x)-3)/8);
 if(covered){
  const rear=smooth((t-.79)/.21);
  v.x*=1-rear*.999;
  v.z+=rear*((knit?-152:-171)-v.z)*.999;
  v.y-=rear*(v.y-(knit?1543:1590))*.997;
  return
 }
 const rear=smooth((t-.62)/.38);
 const b=1-abs(2*a-1),q=b*.87+.13*(.5-.5*cos(PI*b));
 v.y-=3.1*part*smooth((v.y-1513)/81);
 v.z+=3.8*smooth((v.z-47)/36)*smooth(t/.12);
 v.z-=3.6*smooth((v.z-47)/36)*(1-smooth(t/.08));
 const y=1687-199*q;
 const z=-159+51*Math.pow((y-1575)/109,2);
 // Fan the lower rows upward on their way to the tie.
 const gather=smooth(t/.55)*(1-rear);
 v.x*=1-rear*.999;
 v.z-=gather*smooth((-v.z-61)/51)*6;
 const under=smooth((b-.59)/.41)*smooth(t/.27);
 v.y+=(y-v.y)*under*.95;
 v.z+=(z-v.z)*under*.58;
 v.y+=rear*(y-v.y)*.999;
 v.z+=rear*(z-v.z)*.999;
 const path=1-smooth((abs(v.x)-1.4)/4.4);
 v.z+=3*path*rear;
 v.z+=17*smooth((1506-v.y)/25)*smooth((b-.72)/.28)*smooth(t/.45)
}
twin.comb=twinComb;
export function pigtails(T,anchor,group,far,options){
 return ponytail(T,anchor,group,far,options,twin)
}
