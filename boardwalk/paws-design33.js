// Shared silhouettes for counter displays, fitting room and in-world use.
// In the local product frame Y is height, +Z points toward the shopper.
import {style33} from './paws-stock33.js';
const {sin,cos,PI}=Math,tau=2*PI;
const gold='#f8c573',steel='#d6e6eb',ink='#142942',milk='#fff5dc';
export function model33(b,item,{x=0,y=0,z=0,scale=1,display=false}={}){
 const at=(u,h,v)=>display?[x-v*scale,y+h*scale,z+u*scale]:[x+u*scale,y+h*scale,z+v*scale];
 const tint=c=>!display?c:([gold,steel,ink].includes(c)?'metal:':'paint:')+c;
 const rod=(a,d,r,R,c,n=10)=>b.tube(...at(...a),...at(...d),r*scale,R*scale,tint(c),n);
 const box=(u,h,v,w,H,D,c)=>b.box(...at(u,h,v),scale*(display?D:w),scale*H,scale*(display?w:D),tint(c));
 const panel=(a,d,e,f,c)=>(b.quad||b.panel)(at(...a),at(...d),at(...e),at(...f),tint(c));
 const triangle=(a,d,e,c)=>b.tri(at(...a),at(...d),at(...e),tint(c));
 const path=(n,pt,r,c)=>{for(let j=0;j<n;j++)rod(pt(j/n),pt((j+1)/n),r,r,c,6)};
 const disc=(u,h,v,r,d,c,n=18)=>rod([u,h,v],[u,h,v+d],r,r,c,n);
 const i=style33(item),c=item.color;
 if(item.slot==='bowl'){
  // Hollow, glazed and rolled at the lip. The same profile accepts food
  // in the owner's feeding sequence at the original .15 m fill height.
  const rim=i===2?steel:i===4?gold:milk;
  const profile=[
   [0,.19,ink],[.022,.2,ink],[.029,.2,i===2?steel:c],
   [.094,i===5?.171:.18,i===3?milk:c],[.113,.176,i===5?ink:c],
   [.127,.173,rim],[.139,.176,rim],[.148,.169,rim],
   [.151,.155,rim],[.145,.147,i===2?steel:milk],
   [.056,.124,i===2?steel:milk],[.048,0,i===2?steel:milk]
  ];
  for(let k=1;k<profile.length;k++)for(let j=0;j<32;j++){
   const p=(a,l)=>[profile[l][1]*sin(tau*a/32),profile[l][0],profile[l][1]*cos(tau*a/32)];
   if(profile[k][1])panel(p(j,k-1),p(j+1,k-1),p(j+1,k),p(j,k),profile[k-1][2]);
   else triangle(p(j,k-1),p(j+1,k-1),p(j,k),profile[k-1][2]);
   if(k===1)triangle(p(j+1,0),p(j,0),[0,0,0],ink)
  }
  if(i===5)for(let k=0;k<3;k++)path(22,t=>[(.196-.009*k)*sin(tau*t),.045+.027*k,(.196-.009*k)*cos(tau*t)],.005,ink);
  if(i===4)for(let j=0;j<6;j++){
   const a=tau*j/6;
   const dot=(h,r,theta)=>rod([.18*sin(theta),h,.18*cos(theta)],[.198*sin(theta),h,.198*cos(theta)],r,r,milk,9);
   dot(.062,.016,a);for(const k of [-1,0,1])dot(.086-.004*Math.abs(k),.0065,a+k*.077)
  }
 }else if(item.slot==='charm'){
  // The origin sits on the moving collar clasp.
  path(16,t=>[.165*sin(t*tau),-.17+.171*cos(t*tau),0],.044,gold);
  const h=-1.17;
  if(i===1||i===2){
   disc(0,h,-.151,.88,.27,gold,28);disc(0,h,.11,.77,.057,c,28);
   if(i===1){
    disc(0,h,.15,.335,.079,gold);
    for(let j=0;j<10;j++){
     const ray=r=>[r*sin(j*tau/10),h+r*cos(j*tau/10),.20];
     rod(ray(.407),ray(.691),.077,.026,gold,6)
    }
   }else{
    disc(0,h-.112,.15,.308,.083,milk,16);
    for(let j=0;j<4;j++)disc((j-1.5)*.271,h+.452-.093*Math.abs(j-1.5),.15,.12,.083,milk,12)
   }
  }else if(i===3||i===4){
   const star=t=>{const r=.72+.237*cos(5*t);return [r*sin(t),h+r*cos(t)]};
   const heart=t=>[.95*sin(t)**3,h+.055*(13*cos(t)-5*cos(2*t)-2*cos(3*t)-cos(4*t))];
   const edge=(j,r,z)=>{const [x,y]=(i===3?star:heart)(j*tau/40);return [x*r,h+(y-h)*r,z]};
   for(let j=0;j<40;j++){
    panel(edge(j,1,-.09),edge(j,1,.09),edge(j+1,1,.09),edge(j+1,1,-.09),gold);
    for(const s of [-1,1]){
     panel(edge(j,1,s*.09),edge(j,.88,s*.12),edge(j+1,.88,s*.12),edge(j+1,1,s*.09),gold);
     triangle(edge(j,.88,s*.12),edge(j,0,s*.26),edge(j+1,.88,s*.12),c)
    }
   }
   if(i===4)rod([0,-.29,0],[0,-.96,0],.069,.069,gold)
  }else{
   rod([0,-.31,0],[0,-.52,0],.083,.41,gold,16);
   for(let j=0;j<12;j++){
    const a=PI*j/12,t=a+PI/12;
    rod([0,h+.735*cos(a),0],[0,h+.735*cos(t),0],.735*sin(a),.735*sin(t),j===3?milk:c,18)
   }
   disc(-.23,h+.24,.615,.114,.055,milk)
  }
 }else if(item.slot==='apparel'){
  // Suspended, hollow hems, shaped shoulders and stitched placket.
  const rows=[[0,.254,.1],[.023,.26,.102],[.146,.245,.092],[.344,.242,.103],[.444,.272,.091],[.485,.243,.079],[.546,.132,.064],[.583,.128,.066]];
  if([1,4,8].includes(i))rows[0][1]=rows[1][1]=.299;
  const point=(j,k)=>{const [h,w,d]=rows[k],a=tau*j/24;return [w*sin(a),h,d*cos(a)*(1+.031*sin(7*a))]};
  for(let j=0;j<24;j++)for(let k=1;k<rows.length;k++){
   const band=k===1||k===7||k===3&&i===3;
   panel(point(j,k-1),point(j+1,k-1),point(j+1,k),point(j,k),band?i===8?gold:milk:c)
  }
  for(const s of [-1,1]){
   if([2,3,5,6,7].includes(i)){
    rod([.204*s,.443,0],[.292*s,.321,0],.079,.069,c,14);
    rod([.292*s,.321,0],[.301*s,.309,0],.07,.071,milk,14)
   }
   if(i===1||i===4){
    box(.13*s,.195,.088,.122,.109,.021,c);
    box(.13*s,.236,.099,.124,.016,.013,milk)
   }
   rod([0,.603,0],[.253*s,.465,0],.009,.012,ink)
  }
  if(i===6||i===4||i===1||i===2){
   for(let k=0;k<6;k++)rod(point(0,k),point(0,k+1),.007,.007,ink);
   for(let j=0;j<4;j++)disc(0,.1+.112*j,.098,.012,.017,gold)
  }
  if(i===3||i===5||i===1)for(let j=0;j<22;j++)for(const k of i===1?[.286]:[.175,.262,.348]){
   const p=n=>[.249*sin(tau*n/22),k,.112*cos(tau*n/22)];
   rod(p(j),p(j+1),i===1?.021:.009,i===1?.021:.009,i===1?steel:milk)
  }
  if(i===2||i===8)for(let j=0;j<7;j++){
   const x=.13*(j%2?1:-1),h=.082+.062*j,v=.094;
   if(i===2)for(let k=0;k<5;k++){
    const a=k*tau/5;disc(x+.021*cos(a),h+.021*sin(a),v,.013,.01,milk,7)
   }
   if(i===8)for(let k=0;k<5;k++){
    const a=k*tau/5;rod([x,h,v],[x+.037*cos(a),h+.037*sin(a),v],.011,.001,gold,6)
   }
   disc(x,h,v,.011,.013,gold,8)
  }
  if(i===7){
   disc(0,.293,.112,.105,.013,gold,26);
   for(let k=0;k<4;k++)box(0,.214+.02*k,.128,.221,.009,.008,c);
   for(let k=0;k<3;k++)path(12,t=>[.332*t-.166,.12+.021*k+.009*sin(4*PI*t),.099-.094*(t-.5)**2],.006,milk)
  }
  if(i===6)for(let j=-2;j<=2;j++)path(24,t=>[j*.064+.007*sin(t*37),.043+.41*t,.108-.006*j*j],.006,milk);
  rod([0,.57,0],[0,.617,0],.008,.008,gold);
  path(12,t=>[.04*sin(t*4.71),.657-.04*cos(t*4.71),0],.008,gold)
 }
}
