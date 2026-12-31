import {strands} from './strands.js';

// A temple taper supports a dense cap of coils. The profiles here are
// sectional widths measured from the centre part down to the hairline.
function guides({curl,rand,T,surface,far,V}){
 const {sin,cos,PI,min}=Math,tau=PI*2;
 const profiles=[
  [[0,1800,-26],[0,1793,26],[0,1773,65],[0,1745,81],[0,1726,79],[0,1714,64],[0,1713,51]],
  [[0,1800,-26],[36,1793,16],[58,1772,37],[70,1740,46],[69,1715,44],[63,1706,34],[47,1698,26]],
  [[0,1800,-26],[58,1787,-26],[86,1755,-24],[94,1718,-16],[89,1691,-15],[75,1675,-13],[61,1660,-12]],
  [[0,1800,-26],[43,1784,-76],[71,1757,-100],[79,1715,-106],[72,1679,-105],[58,1650,-92],[44,1636,-77]],
  [[0,1800,-26],[0,1789,-84],[0,1756,-126],[0,1719,-146],[0,1675,-142],[0,1640,-119],[0,1620,-96]]
 ].map(row=>new T.CatmullRomCurve3(row.map(pt=>V(...pt))));
 function section(t){
  return new T.CatmullRomCurve3([...profiles.map(g=>g.getPoint(t)),
   ...profiles.slice(1,-1).reverse().map(g=>g.getPoint(t).multiply(V(-1,1,1)))],true);
 }
 const pts=[],faces=[],w=far?58:117,h=far?20:52;
 for(let k=0;k<=h;k++){
  const row=section(k/h);
  for(let j=0;j<=w;j++){
  const t=k/h,u=j/w,a=u*2*PI;
  const p=row.getPoint(u),i=pts.length,n=V(p.x,p.y-1690,p.z+22).normalize();
  const fuzz=(rand()-.5)*4;
  const relief=2.1*sin(15*a+5*t)+1.8*sin(57*t-7*a)+1.55*cos(37*a-11*t)+fuzz;
  p.addScaledVector(n,relief*min(1,t*7));
  const tone=.53+.28*rand()+.031*relief;
  pts.push([...p.toArray(),u+.024*sin(34*t+7*a)+.034*rand(),.8*t+.06*rand(),tone]);
  if(k<h&&j<w){const next=i+w+1;faces.push(i,next,i+1,i+1,next,next+1)}
  }
 }
 surface(pts,faces);
 if(far)return;
 for(let j=0;j<292;j++){
  const a=(j*.61803398875)%1,t=.046+.71*Math.sqrt(j/292);
  const pt=section(t).getPoint(a),n=V(pt.x,pt.y-1690,pt.z+22).normalize();
  const u=V().crossVectors(n,V(1,1,0)).normalize(),v=V().crossVectors(n,u);
  const r=4.6+rand()*3.2,d=rand()*4-2.5,phase=rand()*tau,knots=[];
  for(let i=0;i<=10;i++){
   const b=i/10,k=phase+b*tau*1.26;
   const p=pt.clone().addScaledVector(n,-4+(8.8+d)*sin(b*PI))
    .addScaledVector(u,r*cos(k)).addScaledVector(v,r*.73*sin(k));
   knots.push(p.toArray())
  }
  curl(knots,2.42+rand()*1.64,2.8,false,.77+.39*rand(),true,{steps:10,sides:4})
 }
}
const cut={style:'round',guides,seed:3933,amplitude:.74};
export function round(T,anchor,group,far,gear){return strands(T,anchor,group,far,gear,cut)}
