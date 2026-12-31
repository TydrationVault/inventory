import {strands} from './strands.js';

// Reversing the wind on neighbouring guides gives the curl clusters a
// soft irregular part and keeps each individual coil from looking combed.
function guides({V,curl,rand}){
 const {sin,cos,PI}=Math,tau=2*PI;
 function coil(x,y,z,normal,w,along,depth){
  const n=normal.normalize(),u=V().crossVectors(n,V(0,.02,1)).normalize(),v=V().crossVectors(n,u);
  const phase=tau*rand(),wind=(rand()>.5?1:-1)*(.82+rand()*.52),skew=rand()*.35+.43;
  const twist=rand()*PI;
  u.applyAxisAngle(n,twist);v.applyAxisAngle(n,twist);
  const p=V(x,y,z),path=[];
  for(let i=0;i<=12;i++){
   const t=i/12,a=phase+tau*t*wind,r=w*(.68+.4*sin(t*PI));
   const c=p.clone().addScaledVector(n,depth*(t-.56)+4*sin(PI*t))
     .addScaledVector(u,r*cos(a)+along*(t-.5)).addScaledVector(v,r*sin(a)*skew);
   c.y-=t**3*9;
   path.push(c.toArray())
  }
  const level=.94+rand()*.50,width=7.85+rand()*3;
  curl(path,width,width*.81,false,level,false,{steps:14,sides:7,far:7,farSides:4});
  const echo=path.map(([a,b,c],i)=>[a+n.x*3+u.x*5+sin(i*.42)*3,b+n.y*5+u.y*6,c+n.z*5+u.z*5]);
  curl(echo,2.02,1.35,false,level+.17,true,{steps:9,sides:4})
 }
 for(let k=0;k<3;k++){
  const count=[25,21,16][k];
  for(let j=0;j<count;j++){
   const a=(j+rand()*.34+.33*k)*tau/count,x=sin(a),z=cos(a);
   const w=10.3+rand()*5;
   const y=[1712,1748,1774][k]+(k===0?11:4)*z+rand()*12;
   coil(x*[81,72,45][k],y,z*[99,93,60][k]-22,V(x,.18+.45*k,z),w,6+rand()*11,23+rand()*8)
  }
 }
 for(let j=0;j<7;j++){
  const a=tau*j/7;
  coil(22*sin(a),1783+8*rand(),26*cos(a)-18,V(.3*sin(a),1,.3*cos(a)),10+rand()*5,12,28)
 }
 for(let j=0;j<6;j++){
  const k=(j-2.5)/2.5;
  coil(k*56,1716+rand()*11,67-28*k*k,V(k*.7,-.27,1),10+rand()*5,9,19)
 }
 // Shadowed hair below the outer curls. Roots start inside the source
 // scalp and turn forward. Continuous coverage replaces the bare gaps.
 for(let k=0;k<17;k++){
  const a=tau*k/17,x=sin(a),z=cos(a);
  const path=[[x*28,1742,z*45-21],[x*38,1771,z*54-21],[x*53,1766,z*73-21],
   [x*67,1741,z*91-21],[x*78,1710+12*z,z*103-21]];
  curl(path,18,9,false,.83,false,{steps:8,sides:7})
 }
}
const cut={style:'curly',guides,seed:53872,amplitude:2.1};
export function curly(T,anchor,group,far,gear){return strands(T,anchor,group,far,gear,cut)}
