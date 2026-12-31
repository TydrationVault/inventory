import {ponytail} from './ponytail.js';
import {twinComb} from './pigtails.js';
const {cos,sin,min,max}=Math;
const ease=t=>(t=min(1,max(0,t)),t*t*(3-2*t));
function sleek({ribbon,far,covered,knit,spectacles}){
 const top=knit?1563:1605;
 // A blunt graduated hem rolled under at the jaw, shortened at the nape.
 for(const s of [1,-1]){
  const count=far?7:12;
  for(let i=0;i<count;i++){
   const u=i/(count-1),q=u*1.52,seed=i*1.32+s;
   const x=sin(q),z=cos(q);
   const y=1481-36*u+2.6*sin(1.44*i+s);
   const knots=[[13,1672,3],[54,1688,-49],[84,1660,-94],[101,1614,-122],[111,1559,-136],
    [113,1534,-135],[107,y+37,-126],[96,y+14,-111],[86,y+5,-94],[75,y+18,-70]];
   const pts=knots.map(([w,h,d],k)=>{
    let a=w*x,b=d*z-19+u*11;
    const ear=ease((u-.74)/.26)*ease((h-1470)/58);
    b-=14*ear;a-=12*ear;
    if(!covered&&k===1)h-=6*u;
    if(covered){
     const cap=ease((h-top+69)/92);
     a*=1-.35*cap;b*=1-.42*cap;
     h=min(h,top+14-k*5)
    }
    return [(a+1.8*sin(seed+k*.53))*s,h+1.6*cos(seed+k*.73),b+1.9*sin(k*.71+seed)]
   });
   const v=far?1.58:1;
   ribbon(pts,[5,13,19,24,24,25,24,20,14,.5].map(x=>v*x),.61,seed,{axis:[z,.24,x*s],rows:22,sides:8,twist:.26,tint:.95+.17*sin(seed),face:true})
  }
  if(!covered)for(let k=0;k<(far?1:3);k++){
   const path=[[0,1639,70],[23,1658,78],[58,1658,62],[80,1642,45],[95,1612,24],[102,1589,-14],[105,1569,-45],[109,1540,-64]];
   const pts=path.map(([x,h,z],j)=>[s*(x+3*cos(k+j)),h+4*k+7*sin(.39*j),z-17*k+4*cos(j)]);
   ribbon(pts,[7,14,21,22,19,16,10,.3],.62,k+s*.51,{rows:17,sides:6,axis:[.1,.85,-.57],twist:.45,tint:1.02+.09*cos(k+s)})
  }
  if(!covered)for(let k=0;k<(far?3:6);k++){
   const seed=k*.87+s,yt=(far?18:9)*k;
   const path=[[-2,1620,95],[22,1626,104],[51,1619,99],[75,1602,82],[87,1583,64],[98,1568,39],[104,1561,8],[107,1543,-19],[110,1502,-20],[105,1474,-14],[91,1457,0]];
   const pts=path.map(([x,h,z],j)=>[s*(x+2*sin(j*.62+s)+k*1.29+(spectacles?3:0)*ease(j/4)),h+yt*(1-ease((j-3)/4))+5*ease(k/4)-9*(1-ease(j/2))*ease(k/4),z-k*8+3*cos(j+s)-3*ease(k/4)]);
   ribbon(pts,[4,14,16,17,18,17,16,14,10,5,.16],.59,seed,{rows:23,sides:8,axis:[.15,.8,-.23],face:true,tint:1.04+.11*cos(seed)})
  }
  if(!covered){
   const detail=[[6,1632,76],[0,1642,100],[-11,1632,111],[-44,1614,104],[-66,1599,90],[-82,1586,72],[-89,1575,52]];
   for(let i=0;i<(far?1:3);i++){
    const pts=detail.map(([x,y,z],k)=>[x*s*(.96+.05*i)-5,y+3*i+sin(k+.82*i)*3,z+sin(i+k*.9)*3]);
    ribbon(pts,[2,6,9,8,5,3,.08],.66,i*.52+s,{rows:17,sides:5,axis:[0,.83,-.55],face:true,tint:1.08+.13*sin(i)})
   }
   // Break up the centre part with a few diagonal layers combed into the sides.
   for(let k=0;k<(far?2:5);k++){
    const f=k/(far?1:4),seed=s+.94*k;
    const pts=[[15,1629,73],[4,1643,86],[-20,1653,89],[-56,1640,77],[-81,1617,64],[-101,1581,36],[-106,1557,-1],[-104,1540,-15]].map(([x,y,z],j)=>[s*(x+4*cos(j*.57+seed)),y+f*23+sin(j*.68+seed)*5,z-f*52]);
    ribbon(pts,[2,8,13,16,16,11,5,.1].map(w=>w*(far?1.5:1)),.54,seed,{rows:19,sides:6,axis:[0,.7,-.7],tint:1.02+.11*sin(seed)})
   }
  }
 }
}
sleek.parted=true;
sleek.label='Chin-length bob';
sleek.comb=(v,a,t,c,k)=>{
 twinComb(v,a,t,c,k);
 if(v.z<-88)v.z+=10*ease((-v.z-88)/62);
 if(c){
  const tuck=ease((-v.z-56)/55)*ease((v.y-1464)/57);
  v.z+=tuck*(k?33:21);
  v.x*=1-.08*tuck
 }
 if(!c){
  v.y-=6*ease((v.y-1656)/38);
  v.z-=6*ease((v.z-72)/27)*ease((v.y-1618)/53);
  const ridge=1-ease(Math.abs(v.x)/20);
  v.z-=ridge*4*ease((v.z-51)/45);
  v.y+=ridge*3*ease((v.y-1586)/29);
  v.z+=2*ease((v.z-66)/30)
 }
};
export function bob(T,anchor,group,far,options){
 return ponytail(T,anchor,group,far,options,sleek)
}
