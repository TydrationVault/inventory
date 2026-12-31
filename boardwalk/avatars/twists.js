import {strands} from './strands.js';

// Opposing strands follow a loose jaw-length fall. Tight pairs at
// the roots unwind slightly close to each tucked tip.
function guides({curl,rand,T,V,far}){
 const {sin,cos,PI,abs}=Math;
 function twist(path,width,phase,l){
  const drift=rand()*1.45-.55;
  const taper=t=>(.75+.28*Math.min(1,t*6))*(1-.32*t**5)*(1-.92*t**38);
  if(far){
   curl(path,width,width*.94,false,l,false,{far:13,farSides:5,width:t=>taper(t)*(.92+.072*sin(34*t+phase))});
   return
  }
  const ref=new T.CatmullRomCurve3(path.map(pt=>V(...pt)));
  const u=V(1,0,0),v=V(),pair=[[],[]];
  const turns=4.7+drift;
  for(let i=0;i<=26;i++){
   const t=i/26,p=ref.getPoint(t),tangent=ref.getTangent(t);
   if(!i)u.crossVectors(tangent,V(p.x,p.y-1665,p.z+22).normalize()).normalize();
   u.addScaledVector(tangent,-u.dot(tangent)).normalize();v.crossVectors(tangent,u).normalize();
   const phi=t*turns*2*PI+phase+.4*sin(7*t);
   for(const sign of [0,1]){
    const a=phi+sign*PI,w=width*.415*taper(t);
    pair[sign].push(p.clone().addScaledVector(u,w*sin(a)).addScaledVector(v,w*cos(a)).toArray())
   }
  }
  for(const [k,p] of pair.entries())curl(p,width*.64,width*.63,false,l*(1.13-.21*k),true,{steps:37,sides:5,width:taper})
 }
 for(const s of [-1,1]){
  for(let i=0;i<9;i++){
   const j=i/8,a=.78+2.22*j,z=cos(a),x=sin(a),f=4*sin(i*1.39),y=1569+rand()*34+17*(1-j)**5;
   const at=(r,h,d,t)=>[s*(r*x+f+t+5*(1-j)**2),h,-17+d*z+f];
   const path=[at(7,1743,16,0),at(29,1756,42,0),at(58,1742,63,4),at(74,1721,79,4),at(82,1693,95,5),at(83,1667,99,6),
    at(86,1643,93,7),at(82,(1644+y)/2,88,7),at(81,y+8,81,7),at(84,y,77,10)];
   twist(path,8.7+rand()*1.45,rand()*2*PI,.98+rand()*.31)
  }
  for(let i=0;i<8;i++){
   const j=i/7,a=.85+2.22*j,z=cos(a),x=sin(a),f=4*cos(i*2),y=1570+rand()*23;
   const at=(r,h,d,t)=>[s*(r*x+f+t+5*(1-j)**2),h,-19+d*z+f];
   const path=[at(48,1728,53,0),at(66,1716,80,2),at(76,1695,89,7),at(80,1664,92,8),
    at(81,1636,90,7),at(79,1614,89,8),at(72,y+16,86,8),at(64,y,80,9)];
   twist(path,8.6+rand()*1.5,rand()*2*PI,.88+rand()*.33)
  }
  for(let i=0;i<4;i++){
   const q=i/3,ref=15+19*q,a=rand()*21;
   const path=[[5,1725,50-20*q],[ref,1744,57-19*q],[42+5*q,1740,60-21*q],[62+12*q,1714,51-22*q],
    [78+11*q,1686,50-42*q],[87+10*q,1651,39-46*q],[89+11*q,1614+a,38-54*q],[82+11*q,1578+a,22-52*q]];
   twist(path.map(([x,y,z])=>[s*(x+rand()*2),y,z]),8.3,rand()*2*PI,1.08+rand()*.23)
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
const cut={clippers,style:'twists',guides,seed:4128,amplitude:1.64,length:65};
export function twists(T,anchor,group,far,gear){return strands(T,anchor,group,far,gear,cut)}
