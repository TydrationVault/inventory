import {strands} from './strands.js';

// Shoulder-skimming locs with broad roots. Shorter lengths over the
// frames flow outward and end just behind the jaw. Rear lengths taper
// into a curved baseline above the collar and the pack straps.
function guides({curl,rand}){
 const {sin,cos,PI}=Math;
 function loc(path,d,tone,phase,fly){
  const f=.29+.42*rand(),angle=rand()*PI;
  const width=t=>(.77+.29*sin(PI*t))*(1-.11*t**4)*(1+.08*sin(27*t+phase)+.095*cos(t*46+angle))*(1-t**55);
  const pathB=path.map(([x,y,z],k)=>[x+sin(1.77*k+phase)*(2+k*.29),y+cos(.84*k+f)*2,z+cos(1.28*k+phase)*3]);
  curl(pathB,d,d*f*.38+d*.70,false,tone,false,{steps:23,sides:7,far:10,farSides:4,width});
  if(fly)curl(pathB.map(([x,y,z],k)=>[x+5.5*sin(k*1.93+angle),y+3,z+6*cos(k*.92+phase)]),2.7,2.6,false,tone+.02,true,{steps:20,sides:4,width})
 }
 for(const sign of [-1,1]){
  for(let row=0;row<3;row++){
   const count=9+row;
   for(let i=0;i<count;i++){
    const t=(i+.36*(row%2))/(count-.68),a=.94-.14*row+(2.15+.18*row)*t;
    const x=sin(a),z=cos(a),w=rand()*2*PI,p=rand()*2.7;
    const y=1514+rand()*30+9*row+26*t**3;
    const at=(r,h,d,l=0)=>[sign*(x*r+l),h,-19+z*d-6*row];
    const root=at(12+19*row,1752-18*row,8+28*row);
    const path=[root,at(29+20*row,1767-22*row,32+23*row),
     at(58+9*row,1755-17*row,67+11*row),at(77+row*2.6,1729-17*row,94+8*row),
     at(92+2*row,1696-15*row,103),at(94-4*row,1666-9*row,107-row*5),
     at(93-4*row,1636,109-row*8,3),at(92-6*row,1602,111-row*7,1),
     at(87-5*row,1565+11*row,104-row*5,7),at(89-5*row,y+10,108-row*6,10),
     at(88-6*row,y,109-row*6,8)];
    loc(path,6.5+p,.88+rand()*.37,w,i%2===0)
   }
  }
  for(let j=0;j<6;j++){
   const f=j/5,p=rand()*3.3,y=1568+rand()*31-57*f;
   const path=[[7,1725,53-13*j],[10,1748,58-14*j],[36,1752,60-15*j],
    [59,1735,57-13*j],[79,1700,52-11*j],[90+f*16,1670,44-8*j],
    [91+f*16,1631,39-10*j],[81+14*f,1610,38-9*j],
    [78+14*f,y+21,42-8*j],[85+10*f,y+7,38-9*j],[84+17*f,y,39-9*j]];
   loc(path.map(([x,y,z])=>[sign*x,y,z]),7.26+p,1.06+rand()*.25,p*2,true)
  }
 }
 // Finer sections sit at the hairline under the loose top lengths.
 for(const side of [-1,1])for(let i=0;i<7;i++){
  const k=i/6;
  const root=[[2,1707,51-37*k],[8,1719,58-36*k],[23,1727+12*k,55-35*k],[39,1728,46-32*k],
    [55,1715,33-32*k],[62,1690,25-22*k],[67,1672,15-23*k]];
  curl(root.map(([x,y,z])=>[side*x,y,z]),11,9,true,.92+rand()*.18,false,{steps:9,far:5})
 }

}
const clippers=`
 varying vec3 clipRest;
 void shorten(inout vec3 point){
  vec3 p=point*1000.;
  clipRest=p;
  if(p.y<1580.)return;
  float a=abs(p.x),y=p.y,z=p.z;
  float edge=smoothstep(1698.,1718.,y)*smoothstep(19.,43.,z);
  p.z-=edge*9.;
  float side=smoothstep(1645.,1683.,y)*smoothstep(37.,71.,a);
  side*=smoothstep(-118.,-58.,z)*(1.-smoothstep(31.,57.,z));
  p.x-=sign(p.x)*side*.93*max(0.,a-65.+.23*max(0.,z));
  float nape=(1.-smoothstep(-101.,-49.,z))*smoothstep(1584.,1638.,y);
  p.z+=nape*.84*max(0.,-z-101.+.0041*a*a+.0031*pow(max(0.,y-1690.),2.)+.0052*pow(max(0.,1670.-y),2.));
  float lower=(1.-smoothstep(-61.,-36.,z))*smoothstep(1554.,1591.,y)*(1.-smoothstep(1590.,1645.,y));
  p.z+=lower*.59*max(0.,-p.z-61.+.0052*a*a);
  p.x-=lower*.083*p.x;
  float fringe=smoothstep(1688.,1717.,y)*smoothstep(43.,71.,z);
  p.z-=fringe*38.;
  p.x-=fringe*.15*p.x;
  p.y+=smoothstep(1688.,1700.,y)*(1.-smoothstep(1710.,1725.,y))*smoothstep(54.,64.,z)*19.;
  p.y-=smoothstep(1703.,1795.,y)*34.;
  float crown=smoothstep(1665.,1694.,y);
  crown*=max(smoothstep(1687.,1712.,y), 1.-smoothstep(30.,61.,z));
  vec3 m=vec3(0.,1672.,-24.);
  vec3 q=p-m;
  float r=length(q/vec3(72.,83.,89.));
  p=m+q*mix(1.,min(1.,.92/max(.001,r)),crown);
  float fringeRoot=smoothstep(1688.,1698.,y)*(1.-smoothstep(1704.,1726.,y));
  float lock=smoothstep(40.,53.,z)*(1.-smoothstep(8.,18.,abs(clipRest.x+22.)));
  p.y+=fringeRoot*lock*19.;
  p.z-=fringeRoot*lock*9.;
  point=p*.001;
 }
`;
const cut={clippers,style:'locks',guides,seed:1463,amplitude:1.32,length:118};
export function locks(T,anchor,group,far,gear){return strands(T,anchor,group,far,gear,cut)}
