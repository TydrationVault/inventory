import {strands} from './strands.js';
// Close parallel guides over a single combed-back crest. The highest
// point sits behind the front hairline, descending along the part.
function guides({curl,rand}){
 const {sin,cos}=Math;
 for(let i=0;i<17;i++){
  const k=(i-8)/8,s=k*k,x=k*62,offset=1.6*sin(i*1.73);
  const path=[[x*.92,1710-9*s,46-27*s],[x*.98,1720-9*s,56-22*s],
   [x*1.03,1729-13*s,49-21*s],[x*1.04+2,1741-19*s,27-14*s],
   [x*1.04+3,1750-27*s+offset,1-9*s],[x*1.03+3,1755-28*s,-27-4*s],
   [x*1.03+2,1750-25*s,-63+3*s],[x*.98+1,1737-23*s,-96+12*s],
   [x*.96-2,1711-16*s,-111+19*s],[x*.88-4,1673-12*s,-110+23*s],[x*.77-2,1645,-91+19*s]];
  curl(path,11,5.9,false,1.14+rand()*.21,false,{steps:24,sides:8,far:10});
  curl(path.slice(1,9).map(([x,y,z],j)=>[x+2.8*k,y+5,z+6*cos(j*.49)]),3,2.6,false,1.3,true,{steps:16})
 }
 for(const dir of [-1,1])for(let i=0;i<10;i++){
  const k=i/9,y=1686+k*21,edge=k*2;
  const path=[[50,y+1,18],[58,y+9,27],[64,y+16+edge,17],[68,y+17+edge,-3],
   [69,y+17+edge,-28],[67,y+15+edge,-55],[66,y+5+edge,-76],[58,y-10,-98],[39,y-26,-109]];
  curl(path.map(([x,y,z])=>[dir*x,y,z]),10,5,true,1.00+.16*rand(),false,{steps:17,far:8})
 }
}
const clippers=`
 varying vec3 clipRest;
 void shorten(inout vec3 point){
  vec3 p=point*1000.;
  clipRest=p;
  if(p.y<1580.)return;
  float a=abs(p.x),y=p.y,z=p.z;
  float side=smoothstep(1645.,1683.,y)*smoothstep(37.,71.,a);
  side*=smoothstep(-118.,-58.,z)*(1.-smoothstep(31.,57.,z));
  p.x-=sign(p.x)*side*.93*max(0.,a-72.+.23*max(0.,z));
  float nape=(1.-smoothstep(-101.,-49.,z))*smoothstep(1584.,1638.,y);
  p.z+=nape*.84*max(0.,-z-115.+.0041*a*a+.0031*pow(max(0.,y-1690.),2.)+.0052*pow(max(0.,1670.-y),2.));
  float lower=(1.-smoothstep(-61.,-36.,z))*smoothstep(1554.,1591.,y)*(1.-smoothstep(1590.,1645.,y));
  p.z+=lower*.59*max(0.,-p.z-61.+.0052*a*a);
  p.x-=lower*.083*p.x;
  float fringe=smoothstep(1688.,1717.,y)*smoothstep(43.,71.,z);
  p.z-=fringe*34.;
  p.x-=fringe*.15*p.x;
  p.y+=smoothstep(1688.,1700.,y)*(1.-smoothstep(1710.,1725.,y))*smoothstep(54.,64.,z)*19.;
  p.y-=smoothstep(1703.,1795.,y)*56.;
  float crown=smoothstep(1669.,1690.,y)*max(smoothstep(1690.,1717.,y), 1.-smoothstep(30.,61.,z));
  vec3 m=vec3(0.,1672.,-24.),q=p-m;
  p=m+q*mix(1.,min(1.,.95/max(.001,length(q/vec3(70.,71.,79.)))),crown);
  point=p*.001;
 }
`;
const cut={style:'slick',guides,clippers,seed:35827,amplitude:.17};
export function slick(T,anchor,group,far,gear){return strands(T,anchor,group,far,gear,cut)}
