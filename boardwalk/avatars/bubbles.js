// Twin bubble braids. The gathered sections and ties share the same
// arclength and bend weights, so every fibre runs through every wrap.
import {ponytail} from './ponytail.js';
import {twinComb} from './pigtails.js';
const {sin,cos,max,min,PI}=Math,TAU=2*PI;
function gathered({ribbon,far,covered,knit,pack,spectacles}){
 for(const s of [1,-1]){
  const y=knit?1513:1551;
  // Eight intervals per section. Measurements on the bind head in mm.
  const path=covered?
   [[82,y,-80],[142,y-42,-195],[137,y-145,-228],[115,y-238,-240],[101,y-322,-251],[110,y-398,-252],[135,y-480,-238]]:
   [[85,1638,-75],[167,1595,-113],[160,1480,-155],[134,1378,-204],[122,1294,-244],[123,1212,-260],[147,1127,-245]];
  const scales=[39,38,36,32,25,21],count=far?3:6;
  const point=(j,n,f)=>{
   const a=path[max(j-1,0)],b=path[j],c=path[j+1],d=path[min(j+2,6)];
   const u=(c[n]-a[n])*.47,v=(d[n]-b[n])*.47;
   return b[n]+f*(u+f*(3*(c[n]-b[n])-2*u-v+f*(2*(b[n]-c[n])+u+v)))
  };
  for(let i=-1;i<count;i++){
   const seed=TAU*i/count+s*.38;
   const pts=[],width=[];
   for(let j=0;j<6;j++){
    for(let r=0;r<(j===5?9:8);r+=far?2:1){
     const f=r/8,t=(j+f)/6;
     const turn=seed+.45*sin(t*9+s)+t*.91;
     const bulge=Math.pow(max(0,sin(PI*f)),.72);
     const angle=covered?.77:.9;
     const slope=j===0?angle*(1-f):-.17*sin(f+1);
     const bias=1+.127*sin(seed+j*1.4)+.05*sin(f*6-seed);
     const tip=j===5?1-f*f:1;
     const loose=(j===5?.36+.34*bulge:.22+.78*bulge)*scales[j]*bias;
     const radius=i<0?0:loose*(j===5?.4:far?.41:.63);
     const x=point(j,0,f)+radius*sin(turn)*cos(slope)+s*9*sin(t*6.5);
     const lift=j===0&&!covered?26*sin(f*PI):0;
     const h=point(j,1,f)+radius*sin(turn)*sin(slope)+lift+tip*bulge*4*cos(seed)+t*t*(j===5?f*f*sin(seed)*19:0);
     const z=point(j,2,f)+radius*cos(turn)-min(1,max(0,(t-.19)/.32))*(pack?105:11);
     pts.push([x*s,h,z]);
     width.push(i<0?(scales[j]*(.34+.11*bulge)*tip+.15):.18+loose*(far?.69:.44)*tip)
    }
   }
   ribbon(pts,width,i<0?1.05:.81,seed,{rows:60,sides:6,tint:i<0?.36:.95+.17*cos(2.4*seed),fly:true,flex:.75+s*.10,twist:.48})
  }
  const dx=spectacles?17:0;
  const temple=covered?[[68,1592,42],[83,1573,64],[91,1550,63],[89,1526,59],[95,1500,65],[100,1480,49]]:
   [[38,1613,77],[54,1606,88],[74,1586,90],[85,1548,86],[81,1508,84],[90,1474,72],[97,1458,64],[90,1433,70],[80,1423,82]];
  for(let i=0;i<(far?1:3);i++){
   ribbon(temple.map(([x,h,z],k)=>[s*(x+dx*min(1,k/2)+i*3*cos(k*.67)),h+i*4+.38*s*k,z+i*2+.45*s*k]),[.4,3.4,5.5,4.2,3,2.6,1.6,.77,.08].map(v=>v/(1+2*i)),.53,.27+s+i,{face:true,rows:20,sides:7,tint:.91+.16*i})
  }
 }
}
gathered.comb=twinComb;
gathered.parted=true;
gathered.label='Twin bubble braids';
export function bubbles(T,anchor,group,far,options){
 return ponytail(T,anchor,group,far,options,gathered)
}
