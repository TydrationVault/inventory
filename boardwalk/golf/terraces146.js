import {group,surface,contour,sweep,rng,cedar,walnut,brass,bulb,sin,cos,beam} from './craft.js'
import {greens} from './holes.js'
import {grade,stair,alleys,rows,creek,bank,walkAxis,aisleAxis} from './promenade145.js'
import {shrub,palm,lantern} from './garden.js'
import {boulder} from './river.js'

const clamp=t=>Math.min(1,Math.max(0,t))
const ease=x=>{let t=clamp(x);return t*t*(3-2*t)}
export function spring(x){
 const t=ease((x-40.2)/4.8)
 return 4.5*(.29*t+.71*ease((x-42.55)/1.35))
}
export function rockLevel(x,z){
 const d=Math.abs(z-creek(x)),cut=ease((d-1.3)/1.9)
 const base=grade(x)
 const rise=3.24*(.48*ease((x+3.85)/7.7)+.52*ease((x+.53)/1.32))
 const r=sin(x*.76+z*.88)*.18+sin(x*2.6+z*.35)*.085+.27
 const side=ease((4.3-Math.abs(x))/1.13)*ease((Math.abs(z-5.8)-2.06)/.78)
 return base+(rise-base)*(1-cut)+r*cut*side+spring(x)*(1-ease((d-1)/2))
}
export function soil(p,tile){
 const t=surface(p,tile('rough'),350,184,(a,b)=>{
  const x=-45.17+90.17*a,z=(b-.5)*56.2,d=Math.abs(z-5.8)
  const limit=Math.min(1,90*a,90*(1-a),76*b,76*(1-b))
  const grass=.018+.011*sin(1.23*x+.16*z)*cos(z*.84)+.004*cos(2.51*x+z)
  const trench=(1-ease((d-2.32)/.31))*ease((4.67-Math.abs(x))/.36)
  const c=rockLevel(x,z)
  const y=c+grass*limit-Math.max(0,c+grass-stair(x)+.247)*trench
  return [x,y,z,x/3.9,z/3.9]
 })
 t.userData.survey='floor'
}
function strip(p,tile,n,profile,f){
 const t=surface(p,tile('stone'),n,profile.length-1,(a,b,i,j)=>{
  const [s,v]=profile[j],[x,y,z]=f(a,s)
  return [x,y+v,z,x/4.45,z/4.45]
 })
 t.userData.survey='floor'
}
export function walks(p,tile){
 const lip=[[-1,-.066],[-1,-.009],[-.981,0],[-.89,.001],[.89,.001],[.981,0],[1,-.009],[1,-.066]]
 const way=(n,f)=>strip(p,tile,n,lip,f)
 for(let x of alleys)for(let side of [-1,1]){
  const a=creek(x)+side*1.285
  way(70,(t,s)=>{const z=a+(side*27.42-a)*t;return [aisleAxis(x,z)-.88*s,grade(x)+.054,z]})
 }
 for(let z of rows)for(let side of [-1,1]){
  way(72,(t,s)=>{const x=side*(5.83+t*31.16);return [x,grade(x)+.057,walkAxis(x,z)+.79*s]})
 }
 for(const h of greens){
  const [x,,z]=h.pos(-h.apron,h.start[1])
  const near=alleys.reduce((a,b)=>Math.abs(a-x)<Math.abs(b-x)?a:b)
  way(8,(t,s)=>{const q=z+s*h.toe;return [x+(aisleAxis(near,q)-x)*t-.16*Math.sign(near-x),h.tier+.051,q]})
 }
 for(const side of [-1,1])way(6,(t,s)=>[side*(4.3+1.81*t),grade(side*6)+.053,5.8+s*2.14])
 // Front walk and two shaded ways around the rental pavilion.
 way(24,(t,s)=>[-45.17+1.99*t,.052,-17+5.36*s])
 for(let z of [-21.22,-12.78,5.8])way(25,(t,s)=>[-45.17+8.65*t,.054,z+(z>0?1.64:1.14)*s])
 way(22,(t,s)=>[-43.55-1.06*s,.056,-21.66+t*9.32])
}
export function staircase(p,tile){
 const lip=[[-.009,-.174],[-.009,-.04],[-.022,-.035],[-.023,-.016],[-.017,-.005],[0,0],[.017,0],[.36,0]]
 for(let half=0;half<2;half++)for(let i=0;i<10;i++){
  const x=(half?.7:-4.3)+i*.36,y=.054+.162*(1+half*10+i)
  const step=lip.map(([u,v])=>[i===9&&!half&&u>.35?1.76:u,v])
  strip(p,tile,12,step,(t,s)=>[x+s,y,7.97-t*4.34])
 }
 for(const side of [-1,1]){
  const z=5.8+side*2.08
  const nodes=[-4.24,-3.16,-2.08,-1,.78,1.86,2.94,4.02]
  for(let i=0;i<nodes.length;i++){
   const x=nodes[i],y=stair(x)
   contour(p,walnut,x,y-.14,z,[[0,.092],[.239,.094],[.28,.081],[.331,.059],[.9,.057],[.975,.084],[1,.083],[1.048,.045],[1.052,0]],14)
   for(let h of [.11,.75])contour(p,brass,x,y+h,z,[[0,.068],[.031,.078],[.059,.078],[.074,.061]],14)
   if([0,3,4,7].includes(i)){
    contour(p,brass,x,y+.97,z,[[0,.086],[.049,.075],[.075,.11],[.086,.106]],16)
    lantern(group(p,x,y,z),0,0,1.03)
   }
  }
  for(let [h,r,c] of [[.34,.024,cedar],[.56,.024,cedar],[.86,.054,walnut]])
   sweep(p,c,nodes.map(x=>[x,stair(x)+h,z]),r,50,9)
 }
}
export function gardens(p,flush=()=>p){
 const rand=rng(63148)
 for(const s of [-1,1]){
  for(let i=0;i<43;i++){
   const z=s*(2.24+.593*i)
   if(Math.abs(z-5.8)<2.65)continue
   for(let j=0;j<4;j++){
    const x=-3.36+j*2.02+rand()*.94,y=rockLevel(x,z)
    if((i+j)%2)boulder(p,x,y-.13,z,.53+rand()*.54,i+3*j,.82)
    else shrub(p,x,y-.069,z,1.1+rand()*.91,i%3===0)
   }
   if(i%9===3)palm(group(p,0,rockLevel(2,z)-.15),2,z,.93+.39*rand())
  }
  p=flush()
  for(let i=0;i<42;i++){
   const z=s*(2.1+i*.587),x=39.1+4.8*rand()
   boulder(p,x,rockLevel(x,z)-.08,z,.44+rand()*.98,i)
   shrub(p,x-.83,3.233,z,1.12+rand(),i%2===0)
   if(i%7===1&&i>4)palm(group(p,0,3.24),x-.33,z,1.35+rand()*.4)
  }
  p=flush()
 }
 for(const z of [-23.63,-10.68,-3.18,2.78,9.03,17.73,24.1]){
  for(let i=0;i<6;i++){
   let x=-44.13+i*1.11
   shrub(p,x,.014,z+.29*cos(i),1.08+rand()*.27,i%2===0)
   boulder(p,x+.19,.029,z-.35,rand()*.33+.18,i)
  }
  palm(p,-40.81,z,1+rand()*.24)
 }
}
