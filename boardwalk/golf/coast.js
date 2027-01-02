import {group,surface,contour,beam,sweep,panel,PI,tau,sin,cos,rng,bake,cedar,brass,iron,walnut,cream,bulb,ink,T} from './craft.js'
import {boulder} from './river.js'
import {shrub,lantern} from './garden.js'
const ivory='#ede4cb',stone='#bcaa90',oak='#613524',green='#0d594d',copper='#b46637:metal'
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i/(n-1),i))
// Compound-curved gill plates, snout and inner palate share a continuous rim.
function jaws(p,h){
 const q=group(p,3.28,.016,0)
 const face=(a,t)=>{
  const l=sin(a),b=cos(a),r=.494+t*.421
  return [.056-.45*l**3+.082*sin(t*PI)+.17*t*t, .035+l*(1.09+t*.616),r*b]
 }
 function layer(m,lo,hi){surface(q,m,52,6,(u,v)=>face(u*PI,lo+(hi-lo)*v))}
 layer('#9e4d47',0,.11);layer('#e1b7a0',.11,.19);layer(ivory,.19,.43);layer('#86999b',.43,.53);layer('#466375',.53,1)
 function mantle(a,t){
  const [x,y,z]=face(a,1),lap=sin(t*PI)
  return [x+t*(1.15-x),y*(1+.115*lap-.31*t),z*(1+.046*lap-.27*t)]
 }
 surface(q,'#506f7f',60,19,(u,v)=>mantle(u*PI,v))
 surface(q,'#354f5e',52,6,(u,v)=>{let a=u*PI;const b=mantle(a,1);return [b[0],b[1]*(1-.21*v),b[2]*(1-.26*v)]})
 surface(q,'#723d37',52,10,(u,v)=>{
  let a=u*PI,[x,y,z]=face(a,0),rear=mantle(a,1)
  return [x+(1.15-x)*v,y*(1-v)+rear[1]*.79*v,z*(1-v)+rear[2]*.74*v]
 })
 for(let i=0;i<19;i++){
  const a=.085+(PI-.17)*i/18
  const tooth=(v,u)=>{
   const t=a+(.067+.011*cos(i*4))*(1-v)**.86*cos(u*tau)-v*v*.012
   const [x,y,z]=face(t,.076)
   return [x-.025+(.04+.008*sin(i))*sin(u*tau)*(1-v)+v*v*.072,y-v*sin(t)*(.134+.063*sin(t)**2),z-v*cos(t)*(.031+.064*sin(t))]
  }
  surface(q,'#fffae6',7,10,(v,u)=>tooth(v,u))
 }
 for(const d of [-1,1]){
  // Flush sockets, a dark cornea under a sculpted brow.
  const [x,y,z]=mantle(PI*.241,.229)
  const lens=group(q,x-.017,y,z*d)
  lens.rotation.x=-d*.43;lens.rotation.y=-d*.50
  for(let [r,w,c] of [[.102,.024,'#263c49'],[.082,.039,'#101a21'],[.054,.05,'#0d1419:metal']])
   surface(lens,c,10,24,(u,v)=>[r*cos(tau*v)*u,r*sin(tau*v)*u,d*w*Math.sqrt(1-u*u)])
  surface(lens,'#d8f0ed',2,12,(u,v)=>[-.021+.011*u*cos(tau*v),.023+.008*u*sin(tau*v),d*.044])
  for(let j=0;j<4;j++){
   const line=seq(12,u=>{const [xx,yy,zz]=mantle(.11+.55*u,.50+.098*j+.047*sin(PI*u));return [xx,yy,d*(zz+.002)]})
   sweep(q,'#273e48',line,.014,13)
  }
 }
 surface(q,'#365764',23,16,(u,v)=>[.45+.49*u+.48*(1-u)**1.65*cos(tau*v),1.396+.775*u,.104*sin(v*tau)*(1-u)**.7])
}
function tide(p,h){
 const k=h.id===1?1:-1
 for(let i=0;i<2;i++){
  // First Tide's scallop sits on the grass between the cup and the bend.
  const scallop=h.id===1&&!i,bed=scallop?group(p,0,-.067):p
  const x=scallop?7.05:i?4.08:2.22,d=(i?-1:1)*k,z=scallop?1.55:h.line(x)+d*(h.width(x)+.51)
  for(let j=0;j<6;j++)boulder(bed,x+.35*cos(j*2.4),.022,z+.22*sin(j*2.4),.247+.072*cos(3*j),j+3,1+.31*sin(j))
  if(scallop)shrub(bed,x+.85,.014,z+.05,.87,true)
  else shrub(bed,x+.11,.16,z,.87,true)
  if(!scallop)continue
  const shell=group(bed,x-.11,.187,z)
  shell.rotation.z=-.35
  // Fluted scallop with a pearlescent inner lip.
  for(let side of [-1,1])surface(shell,side>0?'#d99261':'#f8d9ac',48,12,(u,v)=>{
   const a=(u-.5)*2.32,r=v*(.535+.017*cos(28*PI*u))
   return [r*sin(a),r*cos(a),side*0.018+.136*sin(PI*v)*cos(a)+.018*v*cos(28*PI*u)]
  })
 }
}
function whale(p,fx){
 const q=group(p,3,.015,.35);q.userData.motion=true;fx.push(t=>{q.rotation.x=.26*sin(t*1.46);q.position.y=-.12+.143*cos(t*2.92)})
 surface(q,'#34505e',22,26,(u,v)=>{
  const r=.23+.28*(1-u)**2+.076*Math.pow(u,9)
  return [.31*u*u+r*.84*sin(v*tau),1.14*u,r*cos(v*tau)]
 })
 for(const d of [-1,1]){
  const fluke=(u,v)=>{
   const w=.426*Math.pow(1-u,.66),x=.29+.68*u*u+.124*sin(u*PI)+w*cos(v*tau)
   return [x,1.078+.22*sin(PI*u)+.283*u**3+.112*sin(v*tau)*(1-u)**.7,d*(.012+u*1.23)]
  }
  surface(q,'#344f5d',27,18,fluke)
  for(let j=0;j<3;j++)sweep(q,'#67878d',seq(20,u=>fluke(.08+.82*u,.164+j*.034)),.009,22)
 }
}
function cottage(p,h,wood){
 const q=group(p,3.72,0,0)
 for(const s of [-1,1]){
  const z=s*.70
  contour(q,stone,0,0,z,[[-.01,.226],[.119,.23],[.155,.195],[1.1,.197],[1.22,.25]],12)
  for(let y of [.16,.92,1.06])contour(q,oak,0,y,z,[[0,.204],[.04,.209]],12)
 }
 const roof='#80332c'
 surface(q,wood,48,4,(u,v,i,j)=>{
  const a=u*tau,r=[.84,.863,.776,.552,.535][j]
  return [r*cos(a),[1,1.075,1.225,2.28,2.35][j],r*sin(a),u*3,v]
 })
 for(let j=0;j<28;j++){
  const a=j*tau/28
  beam(q,oak,[.779*cos(a),1.22,.779*sin(a)],[.556*cos(a),2.28,.556*sin(a)],.009,.008,5)
 }
 for(const [y,r,c] of [[.987,.847,green],[1.142,.82,ivory],[2.171,.607,ivory],[2.23,.652,green],[2.29,.697,oak]])
  contour(q,c,0,y,0,[[0,r-.01],[.013,r],[.064,r],[.07,r-.01]],32)
 for(let i=0;i<8;i++){
  let a=i*PI/4
  if(i===6)continue
  let win=group(q,.686*sin(a),1.72,.686*cos(a),a)
  win.rotation.x=-.207
  panel(win,green,0,0,0,.283,.452,.054,.024)
  panel(win,bulb,0,0,.036,.218,.384,.021)
  for(let v of [-.075,.075])beam(win,walnut,[-.116,v,.055],[.116,v,.055],.013)
  beam(win,walnut,[0,-.194,.055],[0,.195,.055],.011)
 }
 for(let k=0;k<8;k++){
  const radius=u=>.772*Math.cos((k+u)*PI/16)**.74
  surface(q,k%2?'#923329':roof,64,3,(u,v)=>{
   const r=radius(v)+.011*cos(u*32*PI)+.018*(1-v)
   return [r*sin(u*tau),2.335+.657*sin((k+v)*PI/16),r*cos(u*tau)]
  })
 }
 contour(q,brass,0,2.95,0,[[0,.102],[.06,.077],[.114,.062],[.23,.018],[.246,0]],20)
 for(let a of [-.27,.28])sweep(q,green,seq(22,u=>[a,.11+.898*sin(PI*u),.527*cos(PI*u)]),.05,24)
}
function cargo(p,wood){
 const chest=group(p,8.17,.055,.144)
 chest.rotation.y=-PI*.5
 const box=(q,y,w,d,ht)=>{
  for(let s of [-1,1]){
   for(let j=0;j<4;j++){
    panel(q,wood,0,y+ht*(j+.5)/4,s*(d/2-.022),w,ht/4-.004,.058)
    panel(q,wood,s*(w/2-.028),y+ht*(j+.5)/4,0,.061,ht/4-.004,d-.053)
   }
   for(let x of [-.478,.478]){
    panel(q,brass,x,y+ht/2,s*d*.51,.078,ht+.024,.042)
    for(let t of [.073,.42])beam(q,iron,[x,y+t,s*d*.51],[x,y+t,s*(d*.51+.04)],.014)
   }
  }
 }
 box(chest,0,1.12,.714,.49)
 for(let d of [-1,1]){
  beam(chest,brass,[-.577,.496,d*.354],[.577,.496,d*.354],.032)
  beam(chest,brass,[d*.551,.496,-.36],[d*.551,.496,.36],.029)
 }
 const lid=group(chest,0,.493,-.356);lid.rotation.x=-1.77
 for(let j=0;j<14;j++)surface(lid,wood,2,3,(u,v)=>{
  let a=(j+.023+v*.952)*PI/14
  return [(u-.5)*1.112,.30*sin(a),.358*(1-cos(a)),u*.8,.21*v]
 })
 for(let d of [-1,1]){
  for(let i=0;i<2;i++)sweep(lid,brass,seq(20,u=>[d*(i?.543:.46),.30*sin(PI*u),.358*(1-cos(PI*u))]),.022,22)
  surface(lid,walnut,20,1,(u,v)=>[d*.548,.299*sin(PI*u)*v,.358*(1-cos(PI*u))])
 }
 panel(chest,brass,0,.396,.385,.178,.179,.038)
 beam(chest,ink,[0,.419,.402],[0,.419,.415],.029)
 panel(chest,ink,0,.388,.411,.022,.064,.012)
 const rnd=rng(315)
 surface(chest,'#ce8726',10,5,(u,v)=>[u-.5,.485+.059*sin(u*PI)*sin(v*PI),.61*(v-.5)])
 for(let j=0;j<119;j++){
  const x=rnd()-.5,z=(rnd()-.5)*.579,y=.496+.067*(1-4*x*x)*(1-9*z*z)+rnd()*.038
  const coin=contour(chest,j%5===0?'#fbe390':brass,x,y,z,[[0,.041],[.012,.041],[.014,.036],[.014,0]],11)
  coin.rotation.set(rnd()-.5,0,rnd()-.5)
 }
}
export function detail(p,h,wood,fx){
 const id=h.id
 if(id===1||id===4)tide(p,h)
 if(id===3)jaws(p,h)
 if(id===5)cottage(p,h,wood)
 if(id===7)whale(p,fx)
 if(id===18)cargo(p,wood)
}
export function finishings(p,h,wood,fx){
 const id=h.id
 if(id===6){
  for(const [x,z,r] of h.posts){
   const twine=seq(58,t=>[x+(r+.006)*cos(t*6*PI),.228+.117*t,z+(r+.006)*sin(t*6*PI)])
   sweep(p,'#d3ac73',twine,.022,55,6)
   for(let j=0;j<11;j++){
    const a=j*tau/11
    sweep(p,'#915632',seq(6,t=>[x+r*cos(a+.026*sin(t*9)),t*.72,z+r*sin(a+.026*sin(t*9))]),.005,7,4)
   }
  }
 }
 if(id===8){
  // Uneven fractured shoreline on the cave roof.
  for(let i=0;i<21;i++){
   const a=i*2.32
   boulder(p,3.9+1.27*cos(a),1.31+.12*sin(a*4),-.34+.56*sin(a),.46+.115*sin(i),i)
  }
 }
 if(id===9){
  p=group(p,0,.30,0);
  for(let s of [-1,1]){
   const a=group(p,3.52,.24,s*.826)
   for(let j=0;j<7;j++){
    const t=j*tau/7
    const slot=group(a,.39*cos(t),.908,.39*sin(t),PI*.5-t)
    surface(slot,'#4e3523',16,1,(u,v)=>[v*.047*cos(u*PI),.165*v*sin(PI*u)-.047,.016])
    panel(slot,'#503925',0,-.126,.018,.09,.164,.018)
   }
   for(let y of [.275,.44,1.342])contour(a,'#e1b977',0,y,0,[[0,.44-y*.066],[.044,.45-y*.066],[.071,.439-y*.066]],24)
  }
 }
 if(id===10){
  // Bronze tracery follows the full spiral.
  const pts=h.walls.map(([x,z])=>[x,h.floor(x,z)+.187,z])
  sweep(p,brass,pts,.012,84)
  const last=pts.at(-1)
  contour(p,brass,last[0],last[1]-.19,last[2],[[0,.049],[.17,.048],[.197,.054],[.229,0]],12)
 }
 if(id===11){
  for(let j=0;j<3;j++){
   const k=group(p,2.84+.358*(j-1),.031,-1.65),m=new T.MeshStandardMaterial({color:0x8bcadd,transparent:true,opacity:.78,side:T.DoubleSide,roughness:.21})
   const sheet=surface(k,m,24,7,(u,v)=>[(v-.5)*.364+.021*sin(u*5+j),1.61-1.56*u*u+.034*cos(v*7+j),-.186+.87*u+.024*sin(v*tau*2+u*3+j)])
   sheet.userData.skip=true
   fx.push(t=>sheet.position.y=.015*sin(7*t+j))
   for(let i=0;i<8;i++)boulder(k,.24*cos(i*3),.18*i,.16-.17*i,.348,i)
  }
 }
 if(id===12){
  for(let i=0;i<h.posts.length;i++){
   const [x,z,r]=h.posts[i],H=(i===1||i===2)?1.9:.88
   for(let j=0;j<13;j++){
    const a=j*tau/13
    beam(p,'#ac9979',[x+r*cos(a),.233,z+r*sin(a)],[x+.92*r*cos(a),H-.067,z+.92*r*sin(a)],.018)
   }
   for(let y of [.25,H-.154])contour(p,stone,x,y,z,[[0,r*1.21],[.017,r*1.24],[.057,r*1.15]],17)
  }
  for(let j=0;j<9;j++)panel(p,'#685b4a',4.08,2.05,-.78+.239*j,.045,.082,.125)
 }
 if(id===14){
  for(let y of [2.63,2.88])sweep(p,iron,seq(37,t=>[.568*sin(t*tau)+3,y,.52+.568*cos(t*tau)]),.018,38)
  for(let j=0;j<16;j++){
   const a=j*PI/8
   beam(p,iron,[3+.568*sin(a),2.626,.52+.568*cos(a)],[3+.568*sin(a),2.898,.52+.568*cos(a)],.011)
  }
  for(let k=0;k<6;k++){
   const r=.148+.038*sin(PI*k/6)
   contour(p,'#fff1c0:lit',3,2.854+.055*k,.52,[[0,r],[.028,r+.021],[.053,r]],24)
  }
 }
 if(id===16){
  for(let d of [-1,1]){
   const rail=seq(41,u=>{let x=.93+3.72*u;return [x,h.floor(x,0)+.231,h.line(x)+d*(h.width(x)+.072)]})
   sweep(p,'#c69c63',rail,.022,44)
   for(let i=0;i<20;i++){
    const [x,y,z]=rail[i*2]
    beam(p,wood,[x,.013,z],[x,y-.211,z],.036)
   }
  }
 }
 if(id===17){
  const boat=group(p,3.06,.052,-.81);boat.rotation.x=.24
  for(let n=-5;n<=5;n++){
   const z=n*.082,L=1.39*Math.sqrt(1-(z/.51)**2)
   surface(boat,n%2?cedar:walnut,24,2,(u,v)=>{const x=L*(2*u-1);return [x,.624+.42*(x/1.54)**2,z+(v-.5)*.079]})
  }
  for(const m of [-.576,.576])for(const side of [-1,1]){
   const H=m<0?1.62:2.38
   for(let n=-2;n<=2;n++)sweep(boat,'#50321f',seq(16,u=>[m+n*.084*u,H-(H-.72)*u-.049*sin(PI*u),side*.46*u]),.008,16,5)
   for(let n=4;n<13;n++){const t=n/13,y=H-(H-.72)*t-.049*sin(PI*t);beam(boat,cedar,[m-.166*t,y,side*.46*t],[m+.166*t,y,side*.46*t],.008)}
  }
  for(let s of [-1,1]){
   for(let y of [.35,.63,.793]){
    const w=.27+.324*y
    sweep(boat,y>.788?brass:walnut,seq(29,u=>[(1.156+.394*y)*cos(PI*u),.15+.67*y+.21*cos(PI*u*2)*y*y,s*w*(1-.24*cos(PI*u))*sin(PI*u)]),.023,36)
   }
   for(const x of [-.576,.576]){
    sweep(boat,'#704528',seq(10,u=>[x*(1+.23*u),2.245-u*1.57-.11*sin(u*PI),s*.49*u]),.011,13)
    beam(boat,walnut,[x-.5,1.479,.02],[x+.5,1.479,.02],.024)
   }
  }
 }
}
