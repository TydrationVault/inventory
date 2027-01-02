import {greens} from './holes.js'
import {group,surface,T,mesh,contour,sweep,rng,cedar,walnut,brass,bulb,sin,cos,beam} from './craft.js'
import {flagstones,beach} from './paving149.js'
import {grade,stair,alleys,creek,bank} from './promenade145.js'
import {shrub,palm,lantern} from './garden.js'
import {boulder} from './river.js'

const clamp=t=>Math.min(1,Math.max(0,t))
const ease=x=>{let t=clamp(x);return t*t*(3-2*t)}
export function spring(x){
 const t=ease((x-41.2)/3.8)
 return 4.5*(.13*t+.87*ease((x-42.45)/.77))
}
export function rockLevel(x,z){
 const d=Math.abs(z-creek(x)),cut=ease((d-1.64)/1.23)
 const base=grade(x)
 const rise=3.24*(.21*ease((x+3.85)/7.7)+.79*ease((x+.51)/.94))
 const r=sin(x*.76+z*.88)*.18+sin(x*2.6+z*.35)*.085+.27
 const side=ease((4.3-Math.abs(x))/1.13)*ease((Math.abs(z-5.8)-2.06)/.78)
 const shelf=ease((x+.61+.37*sin(z*.62))/.93)*2.4+.84*ease((x+3.6)/6.7)
 const terrace=ease((Math.abs(z)-3)/2)*(1-ease((Math.abs(z)-24)/4))*ease((4.18-Math.abs(x))/1.38)*ease((Math.abs(z-5.8)-2.2)/1.65)
 return base+(rise-base)*(1-cut)+r*cut*side+terrace*(shelf-base)+spring(x)*(1-ease((d-1)/2))
}
// Cut a flat subgrade under each lane before laying the stone and turf.
// Use the real plan outline, widened by a soil triangle diagonal so even a
// coarse terrain facet crossing the edge stays well below the carpet.
function subgrade(x,z,natural){
 for(const h of greens){
  if(Math.abs(h.X-x)>10||Math.abs(h.Z-z)>10)continue
  const [s,t]=h.inv(x,z)
  if(s< -h.apron-.66||s>h.run+h.heel+.66)continue
  const cupGap=Math.hypot(s-h.run,t-h.end[1])
  if(cupGap<.46)return h.tier-.034
  const edge=s>h.run?cupGap-h.heel:Math.max(-h.apron-s,Math.abs(t-h.line(s))-h.width(s))
  if(edge<.66){
   const pad=h.tier+.014
   // Blend below the stone wall so the roots of the bordering plantings
   // keep their original ground contact. Limit even the outer soil vertices.
   const shoulder=Math.min(natural,h.tier+.034)
   return pad+(shoulder-pad)*ease((edge+.39)/.18)+(natural-shoulder)*ease((edge-.41)/.25)
  }
 }
 return natural
}
export function soil(p,tile){
 const t=surface(p,tile('rough'),350,184,(a,b)=>{
  const x=-45.17+90.17*a,z=(b-.5)*56.2,d=Math.abs(z-5.8)
  const limit=Math.min(1,90*a,90*(1-a),76*b,76*(1-b))
  const grass=.018+.011*sin(1.23*x+.16*z)*cos(z*.84)+.004*cos(2.51*x+z)
  const trench=(1-ease((d-2.32)/.31))*ease((4.67-Math.abs(x))/.36)
  const c=rockLevel(x,z)
  const y=c+grass*limit-Math.max(0,c+grass-stair(x)+.247)*trench
  return [x,subgrade(x,z,y),z,x/3.9,z/3.9]
 })
 t.userData.survey='floor'
}
function strip(p,tile,n,profile,f){
 const t=surface(p,tile('stone'),n,profile.length-1,(a,b,i,j)=>{
  const [s,v]=profile[j],[x,y,z]=f(a,s)
  return [x,y+v,z,(x+v)/3.36,z/3.36]
 })
 t.userData.survey='floor'
}
// Each path is one watertight, triangulated outline including the curved tee aprons.
// Preserve a regular tile scale around concave turns and flare the joints into landings.
function fitted(p,tile,arr,H,mul,lip){
 for(const {v,i,loops} of arr){
  let g=new T.BufferGeometry()
  const y=(v[0][0]>0?3.24:0)+H
  g.setAttribute('position',new T.Float32BufferAttribute(v.flatMap(([x,z])=>[x,y,z]),3))
  g.setAttribute('uv',new T.Float32BufferAttribute(v.flatMap(([x,z])=>[x/mul,z/mul]),2))
  g.setIndex(i);g.computeVertexNormals()
  const stone=mesh(p,g,tile);stone.userData.survey='floor'
  let j=0
  for(const n of loops){
   const ring=v.slice(j,j+n);j+=n
   const wall=surface(p,tile,n,3,(a,b,k,l)=>{
    const [x,z]=ring[k%n],h=[-.076,-.012,-.005,0][l]
    return [x,y+h,z,(x+z)/mul,h/mul]
   })
   wall.userData.survey='floor'
   if(lip){
    // Narrow bullnose on the cut stone edge.
    const curb=surface(p,tile,n,4,(a,b,k,l)=>{
     const [x,z]=ring[k%n],[A,B]=ring[(k+n-1)%n],[U,V]=ring[(k+1)%n]
     const ds=Math.hypot(U-A,V-B)||1
     const d=[-.021,-.017,0,.017,.021][l],w=x+(V-B)*d/ds,t=z-(U-A)*d/ds
     return [w,y+[-.012,.001,.004,.001,-.012][l],t,w/mul,t/mul]
    });curb.userData.survey='floor'
   }
  }
 }
}
export function walks(p,tile){
 fitted(p,tile('stone'),flagstones,.054,3.46,true)
 fitted(p,tile('sand'),beach,.037,2.35,false)
}
export function staircase(p,tile){
 // The rails open towards both approaches. The clear centre is 3.6 metres throughout.
 const flare=x=>.198*ease((Math.abs(x)-2.3)/2.02)
 const edge=(x,s)=>5.8+.095*sin(.76*x)+s*(2.08+flare(x))
 const lip=[[-.009,-.174],[-.009,-.04],[-.022,-.035],[-.023,-.016],[-.017,-.005],[0,0],[.017,0],[.36,0]]
 for(let half=0;half<2;half++)for(let i=0;i<10;i++){
  const x=(half?.7:-4.3)+i*.36,y=.054+.162*(1+half*10+i)
  const step=lip.map(([u,v])=>[i===9&&!half&&u>.35?1.76:u,v])
  strip(p,tile,16,step,(t,s)=>[x+s,y,edge(x+s,1-2*t)+.09*(1-2*t)])
  // Recessed risers under a rounded stone return. Project vertical UVs on their own plane.
  const joint=surface(p,'#78604b',12,3,(a,b,k,j)=>{
   const u=x+[-.0105,-.0105,-.014,-.014][j],v=y+[-.159,-.058,-.052,-.038][j]
   return [u,v,edge(u,1-2*a)+.089*(1-2*a)]
  })
  joint.userData.survey='floor' 
 }
 for(const side of [-1,1]){

  const nodes=[-4.24,-3.16,-2.08,-1,.78,1.86,2.94,4.02]
  for(let i=0;i<nodes.length;i++){
   const x=nodes[i],y=stair(x),z=edge(x,side)
   contour(p,walnut,x,y-.14,z,[[0,.092],[.239,.094],[.28,.081],[.331,.059],[.9,.057],[.975,.084],[1,.083],[1.048,.045],[1.052,0]],14)
   for(let h of [.11,.75])contour(p,brass,x,y+h,z,[[0,.068],[.031,.078],[.059,.078],[.074,.061]],14)
   if([0,3,4,7].includes(i)){
    contour(p,brass,x,y+.97,z,[[0,.086],[.049,.075],[.075,.11],[.086,.106]],16)
    lantern(group(p,x,y,z),0,0,1.03)
   }
  }
  for(let [h,r,c] of [[.34,.024,cedar],[.56,.024,cedar],[.86,.054,walnut]])
   sweep(p,c,nodes.map(x=>[x,stair(x)+h,edge(x,side)]),r,50,9)
 }
}
export function gardens(p,flush=()=>p){
 const rand=rng(63148)
 for(const s of [-1,1]){
  // Irregular sedimentary strata and interlocking cap stones flank the cascades.
  for(let i=0;i<32;i++){
   const z=s*(2.41+.786*i+.24*rand())
   if(Math.abs(z-5.8)<3.83)continue
   const wreck=s<0&&i<16
   const ledge=.34*cos(z*.64)+.15*sin(z*1.91)
   for(let j=0;j<3;j++){
    const x=.59-.56*j+ledge+(rand()-.5)*.38
    const radius=.89+.54*rand(),y=2.87-.85*j+.43*rand()
    boulder(p,x,y-.34,z,radius,i*7+j,1.23)
    if(j===1&&i%2===0)shrub(p,x-.62,y+.39,z,.89+rand()*.48,i%6===0)
   }
   const x=-3.58+.45*rand()
   boulder(p,x,rockLevel(x,z)-.18,z,.51+rand()*.74,43+i,.81)
   if(!wreck&&i%2===0)shrub(p,x-.49,rockLevel(x-.49,z)-.08,z,1.02+rand()*.7,i%6===0)
   if(i%4===0)shrub(p,2.02,rockLevel(2.02,z)-.07,z,1.5,i%3===0)
   if(i%9===3)palm(group(p,0,rockLevel(2.77,z)-.12),2.77,z,.93+.39*rand())
  }
  if(s<0){
   for(let j=0;j<13;j++){
    const z=-13.32+.78*j,h=.59+1.75*ease((-z-7.8)/4.2)
    const R=1.25+.27*rand()
    boulder(p,-2.34+.27*cos(j*1.72),h*.38-.11,z,R,68+j,.66*h/R)
   }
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

}
