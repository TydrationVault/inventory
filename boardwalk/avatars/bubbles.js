// Twin bubble braids. The gathered sections and ties share the same
// arclength and bend weights, so every fibre runs through every wrap.
import {ponytail} from './ponytail.js';
import {twinComb} from './pigtails.js';
const {sin,cos,max,min,PI}=Math,TAU=2*PI;
function gathered({ribbon,far,covered,knit,pack,spectacles}){
 for(const s of [1,-1]){
  const y=knit?1513:1551;
  // Eight intervals per section. Measurements on the bind head in mm.
  // The tie exits under the cap. Gravity pulls the next section down
  // against the nape, then the braid rolls over the shoulder and drops
  // vertically. A loaded backpack pushes it out only below the yoke.
  const path=covered?
   [[67,y+8,-52],[94,y-58,-113],[102,y-137,-151],[98,y-217,-170],[94,y-299,-175],[98,y-375,-169],[96,y-464,-164]]:
   [[69,1631,-59],[111,1576,-115],[117,1477,-140],[110,1383,-170],[106,1292,-175],[104,1206,-173],[99,1117,-165]];
  const scales=[31,30,28,25,21,18],count=far?4:7;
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
     const turn=seed+.48*sin(t*8+s)+t*2.27;
     const bulge=Math.pow(max(0,sin(PI*f)),.84);
     const angle=covered?.77:.9;
     const slope=j===0?angle*(1-f):-.17*sin(f+1);
     const bias=1+.127*sin(seed+j*1.4)+.05*sin(f*6-seed);
     const tip=j===5?1-Math.pow(f,1.35):1;
     const loose=(j===5?.36+.34*bulge:.29+.71*bulge)*scales[j]*bias;
     const radius=i<0?0:loose*(j===5?.4:far?.41:.63);
     const x=point(j,0,f)+radius*sin(turn)*cos(slope)+s*5*sin(t*6.5);
     const lift=j===0&&!covered?12*sin(f*PI):0;
     const h=point(j,1,f)+radius*sin(turn)*sin(slope)+lift+tip*bulge*4*cos(seed)+t*t*(j===5?f*f*sin(seed)*28:0);
     const z=point(j,2,f)+radius*cos(turn)-min(1,max(0,(t-.19)/.32))*(pack?108:0);
     pts.push([x*s,h,z]);
     width.push(i<0?(scales[j]*(.34+.11*bulge)*tip+.15):.18+loose*(far?.69:.44)*tip)
    }
   }
   ribbon(pts,width,i<0?1.05:.81,seed,{rows:60,sides:6,tint:i<0?.52:.89+.21*cos(2.4*seed),fly:true,flex:.79+s*.08,twist:.48})
  }
  const dx=spectacles?17:0;
  const temple=covered?[[68,1592,42],[83,1573,64],[91,1550,63],[89,1526,59],[95,1500,65],[100,1480,49]]:
   [[38,1613,77],[54,1606,88],[74,1586,90],[85,1548,86],[81,1508,84],[90,1474,72],[97,1458,64],[90,1433,70],[80,1423,82]];
  for(let i=0;i<(far?1:3);i++){
   ribbon(temple.map(([x,h,z],k)=>[s*(x+dx*min(1,k/2)+i*3*cos(k*.67)),h+i*4+.38*s*k,z+i*2+.45*s*k]),[.4,3.4,5.5,4.2,3,2.6,1.6,.77,.08].map(v=>v/(1+2*i)),.53,.27+s+i,{face:true,rows:20,sides:7,tint:.91+.16*i})
  }
 }
}
gathered.gravity=true;
gathered.comb=twinComb;
gathered.parted=true;
gathered.label='Twin bubble braids';
export function bubbles(T,anchor,group,far,options){
 return ponytail(T,anchor,group,far,options,gathered)
}
