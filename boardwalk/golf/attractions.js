import {T,V,group,badge,mesh,mat,surface,contour,beam,sweep,panel,PI,tau,sin,cos,rng,bake,cedar,tan,brass,iron,walnut,cream,teal,bulb,ink} from './craft.js';
import {rock,shrub,pond,lantern} from './garden.js';
function portal(p,x,y,z,w,h,d,c,span=.25){
 const arch=group(p,x,y,z);
 surface(arch,c,32,4,(u,v,i,j)=>{
  const a=u*PI,R=w+(j===1||j===2?span:0),f=j<2?d:-d;
  return [f,sin(a)*(h+R-w),cos(a)*R]
 });surface(arch,c,32,1,(u,v)=>[d*(v*2-1),sin(u*PI)*h,cos(u*PI)*w]);return arch
}
function fin(p,x,y,z,r,roll){
 let m=group(p,x,y,z);m.rotation.x=roll;
 surface(m,'#496e88',15,12,(u,v)=>{
  const t=v*tau,a=sin(PI*u)**.75;
  return [(.5*a*cos(t)-.52*u*u)*r,u*r*.98,.132*r*a*sin(t)]
 })
}
function beachRock(m,x,z,s,fx){
 pond(m,x,z,s,.83*s,fx);
 for(let i=0;i<14;i++){let a=i*tau/14;rock(m,x+cos(a)*s,.018,z+.83*s*sin(a),.262+cos(i)*.061,i)}
}
function mill(p,h,fx){
 const {x,z,H,R,n,rate}=h.rotor,wind=h.id===5;
 const rim=group(p,x,H,z);
 for(let k=0;k<n;k++){
  const b=group(rim);b.rotation.x=-k*tau/n;
  beam(b,walnut,[0,0,0],[0,-R,0],.041,.032);
  if(wind){
   for(let s of [-1,1])beam(b,cedar,[0,-.41,s*.066],[0,-R,s*.147],.018);
   for(let i=0;i<11;i++)panel(b,cream,0,-(.42+i*.097),0,.05,.079,.132+.016*i)
  }else panel(b,cedar,0,-R+.103,0,.256,.18,.254)
 }
 for(let s of [-1,1]){
  if(!wind)for(let j of [0,.166]){
   let wheel=contour(rim,j?brass:walnut,.119*s,0,0,[[0,R-.14-j],[.045,R-.14-j],[.05,R-.053-j],[0,R-.053-j]],36);
   wheel.rotation.z=PI/2
  }
 }
 beam(rim,brass,[-.16,0,0],[.29,0,0],.137,.135,14);
 fx.push(t=>rim.rotation.x=-t*rate);
 if(wind){
  let house=group(p,3.74,0,.04);
  for(let z of [-.7,.7])contour(house,'#efc697',0,0,z,[[0,.225],[1.25,.19]],8);
  contour(house,'#ead0a4',0,0,0,[[.98,.78],[1.24,.76],[2.38,.55],[2.44,0]],18);
  portal(house,0,0,0,.48,1,.45,walnut,.15);
  for(let y of [1,1.27,2.22])contour(house,walnut,0,y,0,[[0,.83-.09*(y-1)],[.08,.83-.09*(y-1)]]);
  contour(house,'#a24129',0,2.26,0,[[0,0],[0,.85],[.2,.67],[.74,.06],[.78,0]],18);
  beam(house,walnut,[-1.02,H,0],[0,H,0],.078)
 }else{
  beachRock(p,3,1.24,.835,fx);for(let d of [-1,1])beam(p,walnut,[x+d*.34,0,1.06],[x+d*.34,1.16,.52],.105);
 }
}
export function obstacles(p,h,fx,wood){
 const id=h.id,rand=rng(id+77);
 if(h.rotor)mill(p,h,fx);
 if(id===1){shrub(p,3.65,0,-1.7,1.57,true);rock(p,3,0,-1.77,.64,2);shrub(p,2.47,0,-1.54,1.2)}
 if(id===2){
  const k=group(p,h.loop,.7,0);
  for(let j of [-1,0,1]){
   const l=surface(k,j?'#395d28':'#659e33',56,5,(u,v)=>{
    let r=.704+(j?v*.091-.045:-.012*sin(v*PI)),t=tau*u;
    return [r*sin(t),-r*cos(t),j?j*.398:(v-.5)*.81]
   })
  }for(let z of [-.466,.466])beam(k,iron,[-.54,-.67,z],[.42,-.68,z],.056)
 }
 if(id===3){
  let m=group(p,3.8,.012,.015);
  let a=portal(m,0,0,0,.54,1.1,.428,'#476a7b',.34);
  surface(a,'#698496',26,12,(u,v)=>{
   const t=u*PI,q=v*PI/2;
   return [-.43+1.54*v,sin(t)*(1.4+.4*sin(PI*v)-.62*v),cos(t)*(.88-.17*v)]
  });
  fin(a,.34,1.31,0,.89,0);
  portal(a,-.454,.01,0,.501,1.06,.037,'#bb4b42',.085);
  portal(a,-.487,.014,0,.58,1.15,.034,'#f9eed2',.12);
  for(let i=0;i<13;i++){
   let t=(i+.5)*PI/13;
   let tooth=contour(a,'#ffffe0',-.474,1.109*sin(t),.53*cos(t),[[0,.081],[.218,0]],7);tooth.rotation.x=1.5*PI-t
  }
  for(let s of [-1,1]){
   let eye=contour(a,ink,-.36,1.043,.56*s,[[0,.01],[.04,.093],[.1,.085],[.132,0]],12);eye.rotation.z=1.04;
   beam(a,bulb,[-.461,1.136,.559*s],[-.48,1.15,.559*s],.024)
  }
 }
 if(id===4)for(let j=0;j<2;j++){shrub(p,1.36+j*2.7,0,(j?1:-1)*-1.51,1.27,true)}
 if(id===6)for(const [x,z,r] of h.posts){
  let H=1+rand()*.74;
  contour(p,cedar,x,0,z,[[0,r],[H-.03,r],[H,r*.98],[H,0]],14);for(let i=0;i<4;i++)contour(p,cream,x,H-.21+i*.04,z,[[0,r+.007],[.02,r+.021],[.045,r+.007]],14)
 }
 if(id===7){
  beachRock(p,3,.36,1.14,fx);
  contour(p,'#465e75',3,0,.36,[[0,.52],[.51,.377],[.75,.243],[.97,.26],[1.1,.025]],19,.68);
  for(let j of [-1,1])fin(p,3,.75,.39,1.09,j*.97)
 }
 if(id===8){
  let k=portal(p,3.96,.035,-.34,.62,1.33,1.15,'#423632',.317);
  for(let j=0;j<3;j++)for(let i=0;i<8;i++){
   const t=i*PI/7;rock(k,(j-1)*.85,1.42*sin(t)+.15,.931*cos(t),.46+.122*rand(),i+j)
  }
  for(let j of [-1,1]){
   lantern(k,j*.84,.559,.52)
   sweep(k,cedar,Array.from({length:15},(_,i)=>[j*.89,.08+1.29*sin(i*PI/14),.609*cos(i*PI/14)]),.061,22)
  }
  for(let z of [-.67,.67])beam(k,walnut,[-1.06,.32,z],[1.06,.32,z],.051)
  for(let i=0;i<6;i++)beam(k,bulb,[-.84+i*.3,1.22,0],[-.84+i*.3,1.27,0],.028)
 }
 if(id===9){
  portal(p,3.52,.24,0,.447,.99,.372,tan,.48);
  for(let s of [-1,0,1]){
   let z=.826*s,v=s?0:1.61,H=s?1.78:.78;
   let k=group(p,3.54,v,z);
   contour(k,'#d5a36a',0,0,0,[[0,.458],[H-.2,.331],[H-.14,.421],[H,.421],[H,0]]);
   for(let j=0;j<9;j++){let a=j*tau/9;panel(k,cream,.325*sin(a),H+.067,.325*cos(a),.154,.181,.121).rotation.y=a}
   beam(k,walnut,[0,H,0],[0,H+.811,0],.019);
   for(let j=0;j<8;j++){
    const v=j*PI/4
    let q=group(k,-.369*cos(v),H-.469,.369*sin(v),v)
    contour(q,'#563c2d',0,0,0,[[-.116,.063],[.03,.063],[.114,.057],[.15,0]],9,.68)
   }
   surface(k,'#c6302a',8,1,(u,w)=>[.15*sin(u*3),H+.8-w*.279*(1-u),u*.482])
  }
 }
 if(id===10)shrub(p,1.8,0,-1.88,1.6,true)
 if(id===11){
  let q=group(p,2.84,.031,-1.65);
  beachRock(q,0,0,.96,fx);
  for(let k=0;k<3;k++)for(let j=0;j<5;j++)rock(q,(j-2)*.503,.56*k+.05,-.65+cos(j*3)*.078,.665+rand()*.173,k+j)
  let falls=surface(q,'#7fc5d1',25,16,(u,v)=>[(v-.5)*1.09,1.69-1.64*u*u+.027*sin(14*v),-.24+.86*u+.036*sin(v*33)]);
  for(let j=0;j<16;j++){
   let drip=contour(q,'#d5fcff',.92*(rand()-.5),0,0,[[0,.01],[.11,.026]],5);
   fx.push(t=>{let a=(1.42*t+.217*j)%1;drip.position.y=1.67-1.62*a*a;drip.position.z=-.182+.85*a})
  }
 }
 if(id===12)for(let i=0;i<h.posts.length;i++){
  let [x,z,r]=h.posts[i],y=i===1||i===2?1.91:.89;
  contour(p,'#a59a74',x,0,z,[[0,r*1.3],[.21,r*1.3],[.265,r],[y-.12,r*.9],[y-.085,r*1.46],[y,r*1.46],[y,0]],12,1,.052);
  shrub(p,x+.19,0,z,.64)
  if(i===2)panel(p,'#958061',x,2.035,.2,.499,.241,2.41)
 }
 if(id===13){
  let k=group(p,3,0,.52);
  contour(k,'#543a34',0,0,0,[[-.025,1.14],[.44,.892],[1.06,.582],[1.44,.373],[1.52,.29],[1.35,.222]],22,.89,.116);
  contour(k,'#ff9932:lit',0,1.423,0,[[0,.266],[.054,.211],[.08,0]],16);
  for(let i=0;i<8;i++){
   let a=i*tau/8,pts=Array.from({length:7},(_,j)=>[(.34+j*.14)*cos(a+.1*sin(4*j)),1.51-.249*j,(.34+j*.14)*sin(a+.12*sin(j*3))]);
   sweep(k,'#f84209:lit',pts,.068,13);
   const stream=group(k)
   const drop=contour(stream,bulb,0,0,0,[[-.04,0],[0,.035],[.06,0]],8)
   drop.userData.skip=true
   fx.push(t=>{let s=(.267*t+i*.191)%1,q=Math.floor(s*6),u=6*s-q
    stream.position.fromArray(pts[q]).lerp(V(...pts[q+1]),u);stream.position.y+=.082})
   sweep(k,'#ffb229:lit',pts.map(([x,y,z])=>[x,y+.04,z]),.036,13)
  }
  pond(k,0,-.25,1,.925,fx,'lava');
  let m=new T.PointLight(0xff5c12,2.7,3.8);k.add(m);m.position.y=1.66;fx.push(t=>m.intensity=2.7+.44*sin(t*4))
 }
 if(id===14){
  let q=group(p,3,0,.57);
  for(let i=0;i<5;i++)contour(q,i%2?'#b94235':'#f3e5c9',0,i*.52,0,[[0,.71-i*.073],[.52,.637-i*.073]],24);
  contour(q,iron,0,2.6,0,[[0,.39],[.11,.609],[.16,.609],[.21,.39]],24);
  contour(q,bulb,0,2.78,0,[[0,.328],[.56,.328]],12);
  contour(q,iron,0,3.31,0,[[0,.49],[.066,.48],[.313,.1],[.504,0]],18);
  for(let j=0;j<12;j++){const x=.518*sin(j*tau/12),z=.518*cos(j*tau/12);beam(q,iron,[x,2.74,z],[x,3.14,z],.014)}
  for(let y of [2.77,3.14]){
   sweep(q,iron,Array.from({length:33},(_,i)=>[.518*sin(i*PI/16),y,.518*cos(i*PI/16)]),.017,40)
  }
  for(let j=0;j<6;j++){
   let v=j*PI/3+.4,r=.684-.057*j,u=group(q,-r*cos(v),.31+j*.344,r*sin(v),v)
   contour(u,'#233d46',0,0,0,[[-.136,.075],[.022,.075],[.108,.074],[.149,0]],9,.79)
   beam(u,brass,[-.041,-.141,-.089],[-.041,-.141,.089],.016)
  }
  let k=group(q,0,3.1,0);panel(k,bulb,0,0,.35,.24,.33,.064);fx.push(t=>k.rotation.y=t*.91)
 }
 if(id===16){
  // Course itself arches across the lagoon. Rails follow its playing surface.
  for(let sign of [-1,1]){
   let pts=[];
   for(let i=0;i<=14;i++){let x=.92+i*.27,z=h.line(x)+sign*.96,y=h.floor(x,z);
    if(i%2===0)beam(p,walnut,[x,0,z],[x,y+.51,z],.054);pts.push([x,y+.49,z])
   }sweep(p,cedar,pts,.065);
   pond(p,2.82,-.3+sign*1.13,1.47,.67,fx)
  }
 }
 if(id===17){
  const ship=group(p,3.06,.05,-.81);ship.rotation.x=.24;
  pond(p,3,-1.21,1.71,.74,fx);
  for(let i=0;i<6;i++)surface(ship,i%2?walnut:cedar,22,3,(u,v)=>{
   let t=tau*u,y=(i+v)/6;
   return [(1.156+.394*y)*cos(t),.15+.67*y+.21*cos(2*t),(.27+.324*y)*sin(t)*(1-.24*cos(t))]
  });
  surface(ship,cedar,32,4,(a,b)=>[1.54*cos(a*tau),.823+.21*cos(a*tau*2),(.59-.138*cos(a*tau))*sin(a*tau)*(2*b-1)])
  for(let sign of [-1,1]){
   for(let j=0;j<6;j++){
    let u=(j+1)*PI/7,x=1.413*cos(u),z=sign*(.497-.114*cos(u))*sin(u),y=.58+.21*cos(2*u)
    let ring=contour(ship,brass,x,y,z,[[0,.078],[.018,.097],[.05,.089],[.05,.069],[0,.069]],12);ring.rotation.x=PI/2*sign
    let glass=contour(ship,ink,x,y,z,[[.046,.065],[.047,0]],12);glass.rotation.x=PI/2*sign
   }
  }
  for(let j of [-1,1]){
   const x=j*.576;
   surface(ship,'#ddd2ae',11,8,(a,b)=>[x+(a-.5)*.87,1.458-.58*b+.08*sin(a*PI)*b,.174*sin(PI*b)*sin(a*PI)+.07*b]);
   surface(ship,'#b03e32',9,1,(a,b)=>[x+.46*a,1.97+j*.38-.16*b*(1-a),.059*sin(7*a)]);
   beam(ship,walnut,[x,.55,0],[x,2+j*.38,0],.063,.034);beam(ship,cedar,[x-.45,1.47,0],[x+.45,1.47,0],.031);
   sweep(ship,walnut,[[x-.6,.86,0],[x,2+j*.38,0],[x+.61,.89,0]],.012)
  }
 }
 if(id===18){
  const k=group(p,7.91,0,.18,-PI*.5);
  panel(k,walnut,0,.334,0,1.17,.57,.59,.061);
  for(let y of [.12,.56])panel(k,brass,0,y,0,1.22,.069,.63);
  for(let j of [-1,1])panel(k,brass,j*.45,.346,0,.067,.528,.623);
  panel(k,wood,0,.92,-.379,1.21,.73,.123).rotation.x=-.288;
  for(let i=0;i<73;i++)contour(k,i%3?brass:bulb,rand()-.5,.634+rand()*.078,rand()*.39-.195,[[0,.059],[.022,.059],[.022,0]],8)
  panel(k,brass,0,.484,.333,.199,.235,.048)
 }
}
