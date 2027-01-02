import {group,surface,sweep,beam,contour,brass,bulb,walnut,tau,sin,cos,rng} from './craft.js'
import {boulder} from './river.js'
import {bank146} from '../summit146.js'
const iron='#233237:metal',copper='#72604c:metal',verdig='#346265:metal'
const weather=['#a99a82','#bbae95','#bcae97','#978779','#aa9b89','#b9ab99','#958577']
const radius=y=>2.02-.0665*y
const at=(a,r,h)=>[r*Math.sin(a),h,r*Math.cos(a)]
export function beacon(p,tile){
 // The caps of the hewn foundation blocks are sunk into a surveyed rock bench.
 const r=rng(529),base=16.56,x=56.84,z=7.62,g=group(p,x,base,z,-Math.PI/2)
 for(let i=0;i<27;i++){
  const a=tau*i/27,ox=cos(a)*(3.45+r()*.54),oz=sin(a)*(3.58+r()*.71)
  const y=bank146(82+z+oz,-72.5-x-ox)
  const h=Math.max(1.14,base-y-.78-r()*.97)
  boulder(p,x+ox,y+h*.26,z+oz,1.46+r()*.92,i*8,h*.43+.17)
  if(i%3===0)boulder(p,x+ox*1.28,y-.53,z+oz*1.32,1.07+r(),i/3,1.13)
 }
 // Dressed stone courses have individual wedge joints and a setback face.
 function masonry(y,h,num,r0,r1,c,arc=0){
  const k=tau/num
  for(let i=0;i<num;i++){
   const flare=r()*.035,b=r()*.019+.019
   surface(g,c||weather[Math.floor(r()*weather.length)],4,7,(t,u,j,l)=>{
    const a=arc+(i+t*.981)*k
    const [height,bump]=[ [0,-.079],[.029,-b],[.064,.002],[.37,0],[.85,-.004],[.95,-.012],[.99,-b],[.99,-.079] ][l]
    const v=height*h
    const rad=r0+(r1-r0)*height+flare+bump-(j===0||j===4?.022:0)
    return [...at(a,rad,y+v),2.7*t+i*.87,v*2.9]
   })
  }
 }
 contour(g,'#565047',0,0,0,[[-6.83,2.75],[-1.06,2.73],[-.48,2.87],[-.14,2.88],[0,2.75],[.02,2.34],[.03,2.01],[.47,1.961],[9.23,1.353],[9.33,0]],64)
 for(let i=0;i<6;i++)masonry(-2.64+i*.44,.44,22,2.91,2.91,null,(i%2)*tau/44)
 for(let i=0;i<26;i++)masonry(i*.35,.35,19,radius(i*.35),radius((i+1)*.35),null,(i%2)*tau/38)
 for(const [h,d] of [[0,2.36],[.3,2.21],[.54,2.13],[8.9,1.58]])contour(g,'#817262',0,h,0,[[0,d],[.036,d+.03],[.128,d+.03],[.195,d],[.228,d-.13],[.245,d-.24]],64)
 // Recessed arched openings and bronze surrounds.
 function windowAt(y,a,w,h,door=false){
  const g2=group(g,0,y,0,a),R=radius(y)
  const arc=[[w,0],[w,h],...Array.from({length:17},(_,i)=>[cos(Math.PI*i/16)*w,h+sin(Math.PI*i/16)*w]),[-w,0]]
  const pts=arc.map(([x,v])=>[x,v,R-.066*v+.093])
  sweep(g2,copper,pts,.064,52,8)
  surface(g2,door?walnut:'#16242c',16,12,(t,u)=>{const x=(2*t-1)*w,Y=u*(h+Math.sqrt(Math.max(0,w*w-x*x)));return [x,Y,R-.066*Y+.083]})
  for(let j=door?-3:0;j<=(door?3:0);j++){
   const x=j*w*.25,l=h+Math.sqrt(w*w-x*x)
   beam(g2,door?'#392d25':iron,[x,0,R+.095],[x,l,R+.095-.066*l],door?.012:.028)
  }
  for(const v of [0,h*.52,h])beam(g2,door?iron:copper,[-w,v,R-.066*v+.115],[w,v,R-.066*v+.115],v===0?.077:.032)
  if(door)beam(g2,brass,[w*.68,.88,R+.12],[w*.68,1.02,R+.12],.031)
 }
 windowAt(.1,0,.52,1.77,true)
 for(const a of [0,Math.PI/2,Math.PI,3*Math.PI/2])for(const y of [3.78,6.64])windowAt(y,a,.257,.68)
 contour(g,copper,0,9.02,0,[[0,1.41],[.14,1.45],[.25,1.58],[.48,1.99],[.49,2.1],[.59,2.11],[.62,1.98],[.65,1.03]],56)
 const cup=group(g,0,9.66)
 for(let i=0;i<26;i++){
  const a=tau*i/26
  beam(cup,iron,at(a,1.54,-.62),at(a,2.04,-.17),.047)
  beam(cup,iron,at(a,1.97,-.06),at(a,1.97,1.07),.032)
  for(const v of [.38,.72,1.04])beam(cup,iron,at(a,1.97,v),at(a+tau/26,1.97,v),v>1?.043:.021)
 }
 contour(cup,iron,0,0,0,[[-.05,1.21],[.04,1.28],[.11,1.29],[.27,1.21],[.45,1.22],[.49,1.3],[.57,1.24],[.58,0]],24)
 for(let i=0;i<12;i++){
  const a=tau*i/12,b=tau*(i+1)/12
  const A=at(a,1.15,0),B=at(b,1.15,0)
  surface(cup,i%3===1?'#eec879:lit':'#94b5ac:metal',4,8,(u,t)=>[A[0]*(1-u)+B[0]*u,.56+t*1.46,A[2]*(1-u)+B[2]*u])
  beam(cup,iron,at(a,1.178,.54),at(a,1.178,2.13),.058)
  for(const h of [1,1.65])beam(cup,copper,at(a,1.17,h),at(b,1.17,h),.021)
 }
 contour(cup,verdig,0,2.01,0,[[0,1.2],[.06,1.36],[.13,1.38],[.2,1.44],[.25,1.4],[.59,.84],[.86,.25],[.98,.16],[1.06,0]],24)
 for(let j=0;j<12;j++)sweep(cup,iron,[[1.419,.24],[.84,.615],[.25,.89],[.14,1.04]].map(([d,h])=>at(j*tau/12,d,h+2.01)),.026,11,6)
 contour(cup,brass,0,3.014,0,[[0,.18],[.07,.23],[.23,.17],[.34,.06],[.75,.024],[.85,0]],16)
}
