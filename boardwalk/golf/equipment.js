import {T,V,group,mesh,surface,sweep,canvas,tau,cos,sin,PI,bake,rng} from './craft.js'
import {cap,r} from './greens.js'
const coated=(color,metalness,roughness,extra={})=>{
 const m=new T.MeshStandardMaterial({color,metalness,roughness,side:T.DoubleSide,...extra})
 m.userData.unique=true;return m
}
const grain=(w,h,seed,fn)=>canvas(w,h,(g,w,h)=>{
 const p=g.createImageData(w,h),random=rng(seed)
 for(let i=0;i<w*h;i++){
  const v=fn(i%w/w,Math.floor(i/w)/h,random())
  p.data.set([v,v,v,255],i*4)
 }g.putImageData(p,0,0)
})
export function putter(parent){
 const handle=group(parent);handle.name='Low Tide • 34.5 inch blade'
 const marks=grain(768,192,70,(x,y,q)=>151+20*q+34*sin(294*x+44*(y-.5)**2)+28*sin(318*x-46*(y-.55)**2))
 marks.colorSpace=''
 const steel=coated(0xb7c5ce,.56,.285)
 const silver=coated(0xd5d9d9,.64,.23)
 const brass=coated(0xddac53,.64,.32)
 const face=coated(0xc2ced4,.53,.335,{bumpMap:marks,bumpScale:.000052})
 // One forged perimeter. Sweep the sole rocker and milled cavity together.
 const section=(s,j)=>{
  const t=2*s-1,u=Math.abs(t),z=t*57.7
  const capTurn=cap((u-.914)/.086),fr=Math.sqrt(Math.max(0,1-capTurn**2))
  const top=27.8-2*t*t,bottom=1+2.12*t*t
  const bulge=Math.exp(-(((u-.74)/.29)**4)),depth=32+6*bulge
  const back=-depth,lip=8+10.6*bulge,taper=4.1*(fr-1)
  let [x,y]=[[-2,top],[-1.62,top],[-.72,top-.23],[-.06,top-1.04],[0,top-2],[0,bottom+1],[0,bottom+.65],[-.48,bottom+.19],[-1.62,bottom],[-3,bottom],[back+5,bottom+.2],[back+2,bottom+1],[back+.55,bottom+2.7],[back,bottom+4],[back,lip-2],[back+.76,lip-.6],[back+2,lip],[back+4,lip],[back+8,lip-1],[-13,lip-1],[-11,lip-.2],[-10,lip+2],[-10,top-2],[-9,top-.66],[-8,top],[-2,top]][j]
  x+=x>-9?taper:x<-20?-taper:0
  return [x*.001,y*.001,z*.001,s,y/28]
 }
 surface(handle,steel,80,25,(s,t,i,j)=>section(s,j))
 for(let a of [0,1])surface(handle,steel,1,25,(s,t,i,j)=>{let [x,y,z]=section(a,j);return [s*x+(1-s)*-.009,s*y+(1-s)*.008,z]})
 surface(handle,face,60,4,(a,b)=>{const q=Math.abs(a-.5)*2,edge=.003*(1-Math.sqrt(1-cap((q-.947)/.053)**2));return [.00001,.0147+(b-.5)*(.021-2*edge),.107*(a-.5),a,b]})
 surface(handle,brass,12,2,(a,b)=>[-.0131-a*.014,.00705+.001*cap((a-.78)/.22),.00175*(b-.5)])
 const spine=new T.CatmullRomCurve3([V(-.006,.026,-.041),V(-.006,.043,-.042),V(-.006,.054,-.044),V(-.005,.061,-.047),V(-.005,.079,-.051)])
 surface(handle,steel,32,20,(u,v)=>{const a=spine.getPoint(u),q=tau*v,s=.0069-.0021*u+.00083*cos(u*tau);return [a.x+s*cos(q),a.y,a.z+s*sin(q)]})
 const turn=(y,s,v)=>{const q=v*tau;return [-.005+s*cos(q),y+.2334*s*sin(q),-.187-.24*(y-.647)+.9724*s*sin(q)]}
 surface(handle,silver,26,24,(u,v)=>turn(.074+.594*u,.0049+.0014*u+.00007*sin(12*tau*u),v))
 const stipple=grain(256,768,121,(u,v,q)=>126+26*q+45*cos(34*PI*u)*cos(220*PI*v))
 stipple.colorSpace=''
 const grip=coated(0x15393c,.035,.73,{bumpMap:stipple,bumpScale:.00026})
 const radius=t=>.0128+.0029*t-.00091*sin(t*PI)
 surface(handle,grip,40,32,(t,v)=>turn(.645+.275*t,radius(t),v))
 for(let y of [.647,.651,.913,.918])surface(handle,brass,2,32,(u,v)=>turn(y+.00155*u,radius((y-.645)/.275)+.00028,v))
 surface(handle,grip,12,32,(u,v)=>turn(.92+.0035*sin(u*PI/2),.01572*cos(u*PI/2),v))
 surface(handle,grip,2,32,(u,v)=>turn(.645,.01281*u,v))
 return bake(handle)
}
export function golfball(parent,color='#fffefa'){
 const holder=group(parent)
 // Latitude spacing and the number of dimples per row change together.
 const count=16,rows=Array.from({length:count},(_,j)=>Math.round(32*sin(PI*(j+.5)/count)))
 const map=canvas(1024,512,(g,w,h)=>{
  g.fillStyle='#fdfdf7';g.fillRect(0,0,w,h)
  // A single interrupted alignment stripe, visible during roll.
  g.fillStyle='#17324a';for(let j of [0,1,2])g.fillRect(w*.40+j*w*.07,h*.50-4,w*.064,8)
  g.fillStyle='#cd873a';g.fillRect(w*.488,h*.5-13,w*.024,5)
 })
 const shell=coated(color,.032,.34,{map})
 const b=surface(holder,shell,192,96,(u,v)=>{
  const j=Math.min(15,Math.floor(v*count)),n=rows[j],q=u*n-(j%2)/2,
  d=Math.hypot(q-Math.round(q),v*count-j-.5),profile=1-.0084*cap(1-(d/.459)**2)**1.24
  const a=u*tau,h=v*PI,S=r*profile
  return [-S*cos(a)*sin(h),S*cos(h),S*sin(a)*sin(h)]
 })
 const shade=mesh(holder,new T.CircleGeometry(.025,36),new T.MeshBasicMaterial({color:0x162213,opacity:.46,transparent:true,depthWrite:false}),0,-r+.0007,0);shade.rotation.x=-PI/2
 const axis=V()
 holder.userData.roll=(dx,dz,air)=>{
  const mag=Math.hypot(dx,dz)
  if(mag>1e-7)b.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(axis.set(dz/mag,0,-dx/mag),mag/r))
  shade.visible=!air
 }
 holder.userData.reset=()=>b.quaternion.identity()
 return holder
}
