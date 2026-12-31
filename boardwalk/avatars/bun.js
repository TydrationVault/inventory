// A smooth middle part and low wrapped bun. Keep the roots and nape
// on the same scanned hairline as the ponytail and twin tails.
import {ponytail} from './ponytail.js';
const {sin,cos,abs,min,max,PI}=Math;
const ease=t=>(t=min(1,max(0,t)),t*t*(3-2*t));
function slick({ribbon,far,covered,knit}){
 const h=covered?(knit?1474:1483):1511,z=covered?-113:-142;
 const tr=(a,r,q)=>[cos(a)*r+.12*q,h+.894*sin(a)*r+.27*q,z-.276*r*sin(a)+.91*q];
 // Follow the wrapped chignon down to its return. Each layer circles
 // back under the next pinned lock at a slightly different angle.
 const count=far?8:14;
 for(let j=0;j<count;j++){
  const a=2*PI*j/count,tone=.97+.18*sin(4.7*a),r=31+2*sin(j*1.7),q=5*cos(2.47*j);
  const pts=[tr(a-1,9,27),tr(a-.65,22,14),tr(a-.42,r,5+q),
   tr(a+.12,r+6,-14+q),tr(a+.81,r+1,-28+q),tr(a+1.35,20,-42+q),
   tr(a+2.1,10,-48+q),tr(a+2.73,2,-26)];
  ribbon(pts,[8,14,18,18,17,15,12,4].map(v=>v*(far?1.35:1)),.75,a,{axis:[cos(a),sin(a),.11],rows:25,sides:9,tint:tone,twist:.68})
 }
 for(let j=0;j<(far?2:4);j++){
  const turn=.9+PI*j*.73;
  const points=[];
  for(let k=0;k<=11;k++){
   const t=k/11,angle=turn+3.7*t,radius=45*sin(PI*t)+8;
   points.push(tr(angle,radius,-42*t))
  }
  ribbon(points,[.5,4,6,5,6,3,.5],.66,turn,{axis:[0,0,1],rows:26,sides:7,tint:1.01+.081*j})
 }
 if(covered){
  for(const s of [-1,1])for(let k=0;k<4;k++){
   const r=k/3,x=8+(knit?49:54)*r,depth=(knit?21:14)*r*r;
   const pts=knit?
    [[x,1584,-110],[x,1569,-127],[x,1557,-133],[x*.94,1546,-135],[x*.81,1533,-132],[x*.62,1519,-127],[x*.28,h+27,-121],[3,h+2,-116]]:
    [[x,1624,-111],[x,1613,-135],[x,1598,-139],[x,1572,-140],[x*.94,1550,-138],[x*.75,1531,-134],[x*.56,1513,-127],[3,h+2,-118]];
   ribbon(pts.map(([x,y,z],i)=>[s*x,y,z+depth*(1-i*.066)]),[6,15,18,18,17,14,10,3],knit?.47:.54,.32*k+s,{axis:[1,0,0],rows:17,sides:8,tint:1.05+.037*k})
  }
 }
 if(covered&&!knit){
  for(const s of [-1,1])ribbon([[62,1614,-98],[69,1598,-122],[70,1572,-121],[66,1555,-123],[55,1537,-123],[34,1519,-125],[15,1503,-111]].map(([x,y,z])=>[x*s,y,z]),[8,24,24,19,14,9,4],far?.58:.48,s,{sides:7,axis:[.68,0,.74*s],tint:1.1})
 }
 if(!covered){
  if(far)for(const s of [-1,1])ribbon([[63,1577,-98],[60,1555,-131],[47,1544,-150],[32,1526,-155],[14,1506,-138]].map(([x,y,z])=>[x*s,y,z]),[3,20,21,20,4],.54,s,{sides:7,axis:[.64,-.72,.36*s],tint:1.02})
  for(const s of [-1,1])ribbon([[24,1591,-124],[24,1568,-140],[30,1547,-140],[32,1528,-138],[18,1509,-130],[0,1490,-128]].map(([x,y,z])=>[x*s,y,z]),[8,23,23,19,12,6],.46,.18*s,{sides:8,axis:[1,0,.25*s],tint:.96})
 }
 for(const s of [-1,1]){
  const layer=[[74,1570,39],[88,1561,26],[97,1556,1],[101,1547,-28],[99,1533,-58],[81,1519,-88],[55,1507,-120],[21,1510,-130]];
  if(!covered)ribbon(layer.map(([x,y,z])=>[s*x,y,z]),[1.5,4,6,6,7,9,10,3],.48,1.1*s,{axis:[0,1,0],rows:19,sides:7,tint:1.07})
 }
}
slick.label='Slick bun';slick.parted=true;
slick.comb=(v,a,t,covered,knit)=>{
 const b=1-abs(2*a-1),front=1-ease(t/.5),part=1-ease((abs(v.x)-.9)/4.6);
 const hairline=ease((v.y-1554)/39);
 v.x-=4.7*(1-b)**3*(1-t);
 v.y-=part*hairline*2.3;
 v.z+=.5*front*hairline;
 v.y+=1.5*front*hairline*(1-ease((b-.20)/.24));
 const rear=ease((t-.45)/.55),gather=ease((t-.69)/.31);
 const h=covered?(knit?1474:1483):1511;
 v.y-=rear*(covered?14:39);
 const inner=ease(t/.5)*ease((.45-b)/.36);
 v.z-=rear*(covered?14:39);
 if(covered){
  const hatRear=ease((-v.z-33)/74);
  v.z+=hatRear*(1-ease((b-.33)/.4))*ease((t-.37)/.35)*5;
  v.y+=hatRear*(1-ease((b-.28)/.4))*ease((t-.21)/.31)*(knit?8:4);

 }else{
  v.z-=inner*6;
  v.y+=inner*3;
 }
 v.x*=1-.16*gather;
 if(!covered){v.z-=7*ease((t-.58)/.14)*ease((.49-b)/.27)*(1-ease((t-.85)/.15))}
 const nape=ease((b-.64)/.36);
 v.y-=(covered?20:21)*nape*rear;
 const tie=ease((t-.84)/.16);
 v.y+=(h+(1-2*b)*20-v.y)*tie;
 v.z+=((covered?-117:-143)-v.z)*tie;
 const back=ease((-v.z-100)/73);
 v.z+=back*(covered?24:11);
 if(covered){
  const occipital=ease((.432-b)/.15)*ease((t-.25)/.32)*(1-ease((t-.82)/.18));
  const y=v.y;
  const cap=ease((y-(knit?1520:1543))/20);
  v.z+=(Math.max(-153,v.z)-v.z)*cap;
  v.z-=4*occipital*(1-cap);
  v.y+=8*occipital;
  const lead=ease((t-.63)/.21)*(1-ease((t-.80)/.19));
  v.z+=lead*16;
  v.y-=lead*11;
  if(v.z< -111)v.z=-111+(v.z+111)*.54;
 }
 if(!covered){
  const part=ease((5-abs(v.x))/4)*ease((v.y-1623)/37);
  v.y-=1.6*part;
  v.x+=Math.sign(v.x)*part*.65
 }
};
export function bun(T,anchor,group,far,options){
 return ponytail(T,anchor,group,far,options,slick)
}
