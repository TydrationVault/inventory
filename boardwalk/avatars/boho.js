// A sectioned crown feeding the long plaits. Distressed locs share
// the scalp grid, but have separate wrap fibre and loose loop details.
import {ponytail} from './ponytail.js';
import {twinComb} from './pigtails.js';
const {sin,cos,max,min}=Math;
const ease=x=>(x=min(1,max(0,x)),x*x*(3-2*x));
function plaits({ribbon,far,covered,knit,spectacles},locs=false){
 const top=knit?1574:1607;
 const n=far?6:9;
 for(const s of [1,-1]){
  for(let j=0;j<(far?1:2);j++)for(let i=0;i<n;i++){
   const u=i/(n-1),q=u*1.53;
   const seed=1.861*i+j*.53+s*.28;
   const y=(locs?1039:1091)+33*u+56*j+31*sin(seed*4);
   
   const points=[
    [5+j*8,1678-j*10-37*u*u,-16+90*u],[45*sin(q),1680-j*10-11*u,-56+96*u],
    [90*sin(q),1643,-119*cos(q)-24],[112*sin(q),1579,-146*cos(q)-17],
    [116*sin(q),1506,-164+101*u*u],[128*sin(q),1448,-165+63*u*u]
   ].map(([x,h,z],k)=>{
    if(covered){
     const pull=ease((h-top+75)/85);
     x*=1-.48*pull;z*=1-.52*pull;
     h=min(h,top+5-k*5)
    }
    return [s*(x+4*sin(k+seed)+.55*j*k),h+3*sin(seed+k),z+6*cos(seed+k)-j*5*k*(covered?ease((k-3)/2):1)]
   });
   const steps=far?7:16;
   for(let k=1;k<=steps;k++){
    const t=k/steps,wx=locs?9:14;
    const theta=seed+1.74*t+1.2*sin(seed*.51);
    const h=1448+t*(y-1448);
    const x=(103*sin(q)+17*u-1)*(1-.20*t)+wx*sin((locs?9:17)*t+theta)+t*12*sin(seed);
    // Keep each plait at its own depth all the way from the hairline.
    // The outer sections brush the shoulder before the tips converge.
    const z=-143-32*j+25*u*u*(1-ease(t*5))+17*ease((t-.55)*3)+14*cos((locs?8:16)*t+theta);
    points.push([s*x,h,z])
   }
   const size=(far?1.82:1.19)*(locs?1.13:1)*(1+.09*cos(seed));
   const widths=[5,13,15,16,16,15,14,13,12,11,10,9,8,8,7,7,6,6,5,4,.16];
   ribbon(points,widths.map(w=>w*size),.87,seed,{fly:true,twist:2.47,flex:.77+.18*sin(seed),tint:.94+.18*cos(seed),rows:32,sides:5});
   if(!far&&j===1){
    const loose=points.map(([x,h,z],k)=>{
     const f=ease((k-3)/5),a=seed+k*(locs?2.8:1.93);
     const r=(locs?11:18)*(1+.3*sin(k+seed));
     return [x+r*sin(a)*f,h+2*cos(k+seed),z+r*cos(a)*f-6*f]
    });
    ribbon(loose,[4,7,5,4,5,4,3,2,.3],.69,.39+seed,{rows:35,sides:4,fly:true,twist:2.18,tint:1.03+.12*sin(seed),flex:.86})
   }
  }
  // Free the two temple braids. On a knit hat move the attachment
  // underneath the rim and keep the loose sections off the lenses.
  for(let j=0;j<(far?1:locs?4:3);j++){
   const space=spectacles?13:0;
   const bang=locs?
    [[7,1620,89],[35,1627,98],[71,1602,83],[93,1570,76],[99,1536,55],[92,1497,43],[102,1470,36],[107,1446,48]]:
    [[26,1620,93],[53,1609,92],[81,1585,83],[87,1554,54],[96,1530,56],[91,1503,52],[88,1481,57],[94,1465,61],[100,1452,53],[95,1444,48]];
   const pts=bang.map(([x,h,z],k)=>{
    if(covered){x=max(x,71);h=min(top+8-k*5,h);z-=36*(1-ease(k/3))}
    return [s*(x+space*ease(k/3)+j*6+3*sin(k+j+s)),h+j*6+3*sin(k+s),z-9*j+5*sin(j+1.72*k)]
   });
   const m=locs?1:.6;
   ribbon(pts,[5,8,8,7,7,6,5,3,.17].map(v=>v*m),.74,s+.71*j,{rows:23,sides:5,twist:1.12,face:true,tint:1.09+.11*sin(j)})
  }
  const count=far?4:7;
  for(let i=0;i<count;i++){
   const u=i/(count-1),seed=i*1.371-.2*s;
   const sweep=locs?
    [[7,1634,84],[35,1655,87],[69,1631,82],[90,1608,66],[105,1579,27],[109,1540,-2],[120,1511,-31],[129,1494,-57],[119,1472,-92],[114,1468,-125],[114,1457,-148]]:
    [[5,1622,95],[35,1644,99],[64,1628,91],[88,1605,76],[99,1570,45],[104,1535,20],[115,1496,-13],[120,1475,-24],[117,1465,-72],[109,1468,-119],[107,1466,-145]];
   const pts=sweep.map(([x,h,z],k)=>{
    const edge=ease(k/3);
    z-=u*(79-41*ease((k-5)/5));
    h+=u*33*(1-ease((k-1)/5))+5*ease((k-1)/3);
    if(covered){
     const tuck=ease((h-top+65)/78);
     x*=1-.49*tuck;z*=1-.48*tuck;
     h=min(h,top+9-6*k)
    }
    return [s*(x+edge*u*17+4*cos(k+seed)+(spectacles?10*edge:0)),h+5*sin(seed+k),z+4*sin(k*.93+seed)]
   });
   // Carry individual side rows all the way down. This keeps the hair
   // open at the nape instead of pulling the layers into a tie.
   pts.splice(7);
   for(let j=0;j<=10;j++){
    const t=j/10;
    const x=120+6*sin(seed+16*t)+15*u-29*t;
    const y=1470-t*(300+45*sin(seed)+26*u+(locs?64:0));
    const z=-47-100*u-ease(t*8)*(90-71*u)+10*cos((locs?8:17)*t+seed);
    pts.push([s*x,y,z]);
   }
   ribbon(pts,[4,9,11,11,11,11,11,10,10,10,9,9,8,8,6,5,4,.18].map(w=>w*(far?1.7:1)),.85,seed,{twist:2.4,rows:32,sides:6,tint:1.03+.13*cos(seed),fly:true,flex:.69})
  }
 }
}
function bohemian(args){plaits(args)}
function distressed(args){plaits(args,true)}
for(const fn of [bohemian,distressed]){
 fn.parted=true;fn.loose=true;
 fn.comb=(v,a,t,c,k)=>{
  twinComb(v,a,t,c,k);
  if(v.z<-100)v.z+=10*ease((-v.z-100)/54)
 }
}
bohemian.label='Boho knotless braids';
distressed.label='Butterfly locs';
export function sectioned(T,anchor,group,far,options,locs){
 const flow=ponytail(T,anchor,group,far,options,locs?distressed:bohemian);
 if(far)return flow;
 // Alternate the two visible rows of crossings along each plait.
 const material=flow.mesh.material,prior=material.onBeforeCompile;
 material.onBeforeCompile=shader=>{
  prior(shader);
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   float p = vMapUv.x*6.2831853*5.435;
   float threadY = vMapUv.y*6.2831853*${locs?'51.':'29.'};
   float pattern = ${locs?'threadY+p*2.+1.9*sin(p*3.+threadY*.19)':'threadY+3.1*sin(p*2.+0.73*sin(threadY*.14))'};
   float ridge=sin(pattern);
   float fade=1.-smoothstep(1.7,4.2,fwidth(pattern));
   diffuseColor.rgb*=1.+fade*(.25*ridge+.09*sin(2.*pattern+.71));
  `);
 };
 material.customProgramCacheKey=()=>locs?'woven/locs':'woven/knotless';
 return flow
}
export function boho(T,anchor,group,far,options){
 return sectioned(T,anchor,group,far,options,false)
}
