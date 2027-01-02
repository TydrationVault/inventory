// All measurements are in the local lane frame. The riding face, its rolled
// flanges and the abutments use the same dimensions as the contact solver.
import {T,surface,PI,tau,sin,cos} from './craft.js'

function finish(color,roughness=.29,metalness=.17){
 return new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide})
}
const enamel=finish(0x087451),deep=finish(0x096045),jade=finish(0x169b6e),
      cream=finish(0xf6d997),gold=finish(0xd2a254,.26,.57),bronze=finish(0x895025),
      rubber=finish(0x1f302c,.91,0)
const deck=.009
export function lagoon(p,h,wood){
 const {x:X,center,R,half,neck,offset,wings}=h.loop
 // Broad smooth riding surface, radiused lip and a continuous underside.
 // Entry and exit are tangent to the ground and separated at the crossover.
 function strip(material,n,profile,at){
  surface(p,material,n,profile.length-1,(t,v,i,j)=>{
   const [w,d]=profile[j]
   return [...at(t,w,d),t,v]
  })
 }
 const arc=(t,z,d)=>{
  const a=t*tau,rad=R-d
  return [X+rad*sin(a),deck+R-rad*cos(a),center(a)+z]
 }
 strip(enamel,176,[[-half,0],[half,0]],arc)
 strip(deep,176,[[-half-.018,-.027],[half+.018,-.027]],arc)
 // Two flush landing aprons continue into the helical surface. The
 // transverse section stays level from the turf to the first curved panel.
 for(const side of [-1,1]){
  const apron=(t,z,d)=>[X+side*t*(neck+.225),deck+.0015+d,side*offset+z]
  strip(enamel,8,[[-half,0],[half,0]],apron)
  for(const s of [-1,1])strip(cream,8,[[s*(half-.027),.0005],[s*(half-.023),.0005]],apron)
  for(const s of [-1,1]){
   const width=half*s
   strip(jade,24,[[width,.0005],[width,.061],[width+s*.003,.068],[width+s*.013,.071],[width+s*.02,.067],[width+s*.023,.06],[width+s*.023,-.016]],
    (t,z,d)=>[X+side*t*neck,deck+(d>0?d*(1-.34*t*t):d),side*offset+z])
  }
 }
 for(const s of [-1,1]){
  const lip=(mat,points)=>strip(mat,176,points.map(([w,d])=>[s*(half+w),d]),arc)
  lip(enamel,[[0,0],[.0002,.059],[.0015,.065],[.004,.069]])
  lip(jade,[[.004,.069],[.009,.071],[.019,.071],[.023,.067],[.024,.061]])
  lip(deep,[[.024,.061],[.024,-.012],[.023,-.021],[.018,-.027]])
  lip(gold,[[.0245,.05],[.0245,.058]])
  lip(cream,[[.0245,-.009],[.0245,-.005]])
  lip(cream,[[-.027,.00045],[-.023,.00045]])
  // Cast side cheeks support the channel at the tangent. Stop them short
  // of the playing surface so there is no step beneath the ball.
  const contour=(a,b,u,v,side)=>{
   const t=a*.853,rad=R+.027
   return [X-side*rad*sin(t),-.012+(deck+R-rad*cos(t)+.012)*b,side*offset+u*(half+.018)]
  }
  for(const face of [-1,1]){
   surface(p,enamel,36,1,(a,b)=>contour(a,b,face,0,s))
  }
  surface(p,deep,1,1,(a,b)=>contour(1,b,a*2-1,0,s))
 }
 // Strengthening webs, recessed bronze fasteners and a timber cap follow
 // the non-rectangular plan of each wing, right up to the curb.
 for(const {path,side,edge:out} of wings){
  const n=path.length-1,last=path[n]
  function wall(t,w,y){
   const s=n*t,i=Math.min(n-1,Math.floor(s)),a=path[i],b=path[i+1],f=s-i
   return [a[0]+(b[0]-a[0])*f-side*w,deck+y,a[1]+(b[1]-a[1])*f]
  }
  const rail=(mat,profile)=>{
   surface(p,mat,n,profile.length-1,(t,b,i,j)=>{
    const [w,y]=profile[j]
    return [...wall(t,w,y),.05+t*Math.abs(last[1]-path[0][1])*.92,.16+(w+y)*.85]
   })
  }
  rail(wood,[[.009,-.032],[.009,.095],[.012,.104],[.022,.112],[.135,.112],[.142,.105],[.142,-.032]])
  rail(rubber,[[.009,.007],[.002,.012],[0,.019],[0,.053],[.002,.058],[.009,.062]])
  rail(deep,[[.012,.082],[.004,.087],[.004,.113],[.012,.123],[.028,.127],[.131,.127],[.143,.119],[.146,.103],[.142,.088]])
  rail(gold,[[.004,.107],[.002,.112],[.003,.116],[.009,.12],[.016,.121]])
  rail(wood,[[.023,.127],[.029,.134],[.038,.136],[.113,.136],[.125,.131],[.129,.127]])
  rail(gold,[[.099,.1366],[.105,.1366]])
  // Closed end grain at the throat and a polished shoe along each channel.
  const cap=(w,y,recess=0)=>{
   const xyz=wall(0,w,y);xyz[2]+=out*recess
   return xyz
  }
  const shoe=[[.002,-.008],[.002,.113],[.006,.124],[.018,.133],[.037,.137],[.112,.137],[.137,.13],[.146,.12],[.146,-.008]]
  surface(p,deep,1,8,(u,v,i,j)=>cap(.074+(shoe[j][0]-.074)*u,.067+(shoe[j][1]-.067)*u,-.0009))
  surface(p,gold,1,8,(u,v,i,j)=>cap(...shoe[j],u*.014-.001))
  for(const height of [.04,.101])surface(p,gold,20,3,(u,v,i,j)=>{
   const a=u*tau,r=[.011,.010,.008,0][j]
   return cap(.074+r*cos(a),height+r*sin(a),-.001-v*.005)
  })
  surface(p,enamel,14,4,(t,u,i,j)=>[X+side*t*neck,deck+[-.021,.043,.063,.073,.067][j],side*offset+out*(half+[.022,.022,.017,.01,.003][j])])
  for(const t of [.108,.52,.915]){
   const [x,y,z]=wall(t,.062,.135)
   // Turned, domed brass plugs with annular seating grooves.
   const prof=[[0,.013],[.0015,.013],[.002,.0116],[.002,.0095],[.004,.008],[.005,0]]
   surface(p,gold,16,prof.length-1,(u,v,i,j)=>{
    const [dy,r]=prof[j],a=u*tau
    return [x+r*cos(a),y+dy,z+r*sin(a)]
   })
   surface(p,bronze,1,1,(u,v)=>[x+(u-.5)*.011,y+.0052,z+(v-.5)*.0016])
  }
 }
}
