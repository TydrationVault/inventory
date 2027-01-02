// Garden pockets are measured against the finished paths, banks, greens,
// tee plates and staircase. No decorative object belongs to a playing lane.
import {borderClear,clearGarden,patches} from './paving149.js'
import {greens} from './holes.js'
import {rockLevel} from './terraces146.js'
import {grade} from './promenade145.js'
import {T,bake,group,surface,contour,beam,sweep,panel,mat,cedar,walnut,brass,bulb,rng,sin,cos,tau} from './craft.js'
import {palm,shrub} from './garden.js'
import {boulder} from './river.js'

const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const grass=(x,z)=>.018+.011*sin(1.23*x+.16*z)*cos(z*.84)+.004*cos(2.51*x+z)
const shore=p=>2*(p.x>0)+(p.z>0)
function nearest(x,z){
 let hole,best=Infinity
 for(const h of greens){
  const [u,v]=h.inv(x,z)
  const end=Math.max(-h.apron,Math.min(u,h.run))
  const d=Math.hypot(end-u,v-h.line(end))-h.width(end)
  if(d<best){hole=h;best=d}
 }
 return hole
}

// The timber seats face out of planted coves. Reuse the pavilion's
// weathered cedar slats with slightly raked backs and fitted iron legs.
function bench(p,wood,x,z,angle){
 const q=group(p,x,grade(x)-.004,z,angle)
 for(let i=0;i<5;i++)panel(q,wood,0,.445,-.221+.11*i,2.12,.055,.103)
 for(let i=0;i<3;i++)panel(q,wood,0,.625+.124*i,-.265-.025*i,2.12,.115,.053).rotation.x=-.196
 for(const i of [-.79,.79]){
  for(const j of [-.22,.2])beam(q,'#21343a',[i,.003,j],[i,.435,j*.87],.041)
  beam(q,'#273035',[i,.047,-.15],[i,.936,-.355],.035)
  beam(q,'#273035',[i,.395,-.25],[i,.395,.238],.031)
  for(let j=0;j<3;j++)beam(q,brass,[i,.625+.124*j,-.27-.025*j],[i,.625+.124*j,-.234-.025*j],.009)
 }
}

// A short sweep with a single low point per rope. Keep the cables and
// bulbs out of play, including the moving sails and lighthouse lantern.
function festoon(p,posts){
 const q=group(p,0,grade(posts[0].x))
 for(let i=0;i<posts.length;i++){
  const {x,z}=posts[i]
  beam(q,cedar,[x,0,z],[x,3.82,z],.066,.046,12)
  contour(q,brass,x,3.77,z,[[0,.062],[.053,.077],[.081,.038],[.115,0]],14)
  contour(q,'#394339:metal',x,.016,z,[[0,.091],[.054,.091],[.061,.073],[.215,.073],[.219,.061]],12)
  if(!i)continue
  const prev=posts[i-1],span=distance(prev,posts[i]),n=Math.round(span/.71)
  const at=t=>[prev.x+(x-prev.x)*t,3.758-.26*span*t*(1-t),prev.z+(z-prev.z)*t]
  sweep(q,walnut,Array.from({length:19},(_,j)=>at(j/18)),.0095,26,5)
  for(let j=0;j<n;j++){
   const [a,y,b]=at((j+.5)/n)
   contour(q,brass,a,y-.042,b,[[0,.019],[.03,.019],[.043,.011]],8)
   contour(q,bulb,a,y-.14,b,[[0,0],[.008,.026],[.027,.041],[.054,.046],[.079,.029],[.106,.014]],9)
  }
 }
}
function hangsClear(a,b){
 const d=distance(a,b)
 if(d<3.4||d>9.2)return false
 for(let j=0;j<=20;j++){
  const t=j/20,x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t
  const h=nearest(x,z),[u,v]=h.inv(x,z)
  if(u>=-h.apron-.6&&u<=h.run+h.heel+.6&&Math.abs(v-h.line(u))<h.width(u)+.6)return false
 }
 return true
}

// Soil has a feathered edge and an off-centre crown. Sample the actual
// triangulated cap for planting depths so fronds never hover over a slope.
function pocket(p,tile,site,random){
 const {x,z,r,style,tree,flowers}=site
 const angle=random()*tau,wide=.62+random()*.31,height=Math.min(.37,r*(.12+random()*.081))
 const bed=group(p,x,grade(x),z,angle),phase=random()*tau
 const sandy=style===1&&r>1.45&&x< -19
 const cap=surface(bed,tile(sandy?'sand':'rough'),8,46,(u,v)=>{
  const a=v*tau,rho=r*u*(.898+.064*sin(3*a-phase)+.038*cos(5*a+phase))
  const X=rho*cos(a),Z=rho*sin(a)*wide
  return [X,-.009+height*(1-u*u)*(1+u*(.27*cos(a+phase)+.12*sin(3*a))),Z,(X+x)/2.85,(Z+z)/2.85]
 })
 cap.userData.survey='floor'
 const verts=cap.geometry.attributes.position.array,ix=cap.geometry.index.array
 const top=(a,b)=>{
  const base=grass(x+a*cos(angle)+b*sin(angle),z+b*cos(angle)-a*sin(angle))
  for(let i=0;i<ix.length;i+=3){
   const j=3*ix[i],k=3*ix[i+1],l=3*ix[i+2]
   const ax=verts[k]-verts[j],az=verts[k+2]-verts[j+2],bx=verts[l]-verts[j],bz=verts[l+2]-verts[j+2]
   const det=ax*bz-az*bx
   if(!det)continue
   const s=((a-verts[j])*bz-(b-verts[j+2])*bx)/det,t=((b-verts[j+2])*ax-(a-verts[j])*az)/det
   if(s>=-.0001&&t>=-.0001&&s+t<=1.0001)return Math.max(base,verts[j+1]*(1-s-t)+verts[k+1]*s+verts[l+1]*t)
  }
  return base
 }
 if(tree){
  const k=Math.min(1.58,.95+r*.11+random()*.28)
  const palmetto=group(bed,0,top(0,0)-.055)
  palm(palmetto,0,0,k)
  palmetto.rotation.y=phase
 }
 const n=style===2?6:style===1?5:3,arc=1.12+random()*1.87
 for(let j=0;j<n;j++){
  const a=phase+arc*(j/(n-1)-.5),d=r*(.28+.29*random()),X=cos(a)*d,Z=sin(a)*wide*d
  const R=Math.min((r-d)*.7,(style===2?.45:.27)*r)*(.63+.37*sin((j+.8)*Math.PI/n))
  boulder(bed,X,top(X,Z)-R*.092,Z,R,site.id*7+j,.7+random()*.58)
 }
 // Species and bloom colours alternate in swathes along the stream.
 const colours=[['#fffded','#fceecf'],['#fff5d6','#ffd05c'],['#ec5883','#f996a2'],['#ffd34c','#ff9e34']][style]
 const nPlants=Math.min(8,Math.max(3,Math.round(r*(style===2?2.45:3.24))))
 for(let j=0;j<nPlants;j++){
  const a=phase+arc*.5+(tau-arc)*((j+.4)/nPlants+.054*(random()-.5))
  const d=r*(j%2?.53:.29),X=cos(a)*d,Z=sin(a)*wide*d
  const k=Math.min(1.95,2*(r-d),(.93+.84*random())*(.81+.24*r))
  const flower=j<flowers
  const plant=shrub(bed,X,top(X,Z)-.021,Z,k,flower)
  if(flower)for(const part of plant.children){
   if(!part.isGroup)continue
   const petals=part.children.at(-1)
   petals.material=mat(colours[random()>.72?1:0])
  }
 }
}

// The street entrance has three open lawns. Keep the two street crossings
// and both ways around the rental counter entirely free.
function entrance(p,wood){
 const random=rng(1976)
 const forecourt=[[-41.92,-24.4,1.24],[-39.15,-23.08,1.01],[-40.9,-10.4,1.32],[-42.18,-4.9,1.52],[-41.16,2.98,1.19],[-40.22,9.66,1.54],[-41.39,19.3,1.11],[-40.76,24.83,1.47]]
 const seats=[[-39.62,-7.82],[-39.84,13.04],[-39.85,21.67]]
 for(const [x,z] of seats){
  if(borderClear(x,z)>1.45)bench(p,wood,x,z,-Math.PI/2)
 }
 for(const [x,z,k] of forecourt){
  if(borderClear(x,z)<1.05)continue
  palm(p,x,z,k)
  const a=x*.32+z
  for(let i=0;i<10;i++){
   const t=a+(random()-.5)*4.8,d=.48+random()*1.49
   const u=x+d*cos(t),v=z+d*sin(t)
   const r=Math.min(borderClear(u,v)-.19,.24+random()*.29)
   if(r<.25||u< -43.6||Math.abs(v)>27.1||seats.some(([X,Z])=>Math.hypot(X-u,Z-v)<r+1.19))continue
   if(i<4)boulder(p,u,.023,v,r*.79,i+13,.87)
   else shrub(p,u,grass(u,v)-.012,v,Math.min(1.78,r*2.8),i===7)
  }
 }
}

// Brass fixtures and the broken limestone edge follow the planted boundary.
const flank=(x,s)=>s*(27.24+.28*sin(x*.58+s)+.14*sin(x*.89))
function rim(p,d,s){
 const random=rng(9985+17*d+s),posts=[]
 for(let u=6.4;u<=37.4;u+=5.25+random()*2.15){
  const x=d*u,z=flank(x,s)
  if(borderClear(x,z)>.54)posts.push({x,z})
 }
 let row=[]
 function end(){if(row.length>1)festoon(p,row);row=[]}
 for(const a of posts){
  if(row.length&&!hangsClear(a,row.at(-1)))end()
  row.push(a)
 }
 end()
 for(let u=5.68;u<37.65;){
  const x=d*u,z=flank(x,s)-s*(.29+.13*cos(2.1*x))
  const R=.19+.23*random(),q=borderClear(x,z)
  if(q>R*1.22+.33&&random()>.24&&posts.every(a=>Math.hypot(x-a.x,z-a.z)>.14+R))
   boulder(p,x,grade(x)+.015,z,R,Math.floor(780*random()),.56+.42*random())
  u+=.54*R+.26+random()*.11
 }
}

function selections(){
 const random=rng(86507),sites=[]
 const candidates=patches.map(([x,z,r],id)=>{
  const size=Math.min(r,clearGarden(x,z),Math.abs(x)-5.4,37.8-Math.abs(x),26.23-Math.abs(z))
  const h=nearest(x,z)
  const style=[0,1,2,0,3,1,3,2,1,0,3,2,2,0,3,1,2,1][h.id-1]
  return {x,z,id,r:Math.min(3.18,size-.13),score:Math.min(size,3.3)+random()*.5,style}
 }).filter(a=>a.r>.66).sort((a,b)=>b.score-a.score)
 const seats=[],trees=[]
 for(let zone=0;zone<4;zone++){
  const bank=candidates.filter(a=>shore(a)===zone)
  const seat=bank.filter(a=>a.r>=1.4).sort((a,b)=>Math.abs(a.r-1.74)-Math.abs(b.r-1.74))[0]
  if(seat)seats.push(seat)
 }
 for(let round=0;round<9;round++)for(let zone=0;zone<4;zone++){
  const choices=candidates.filter(a=>shore(a)===zone&&seats.every(b=>distance(a,b)>a.r+1.65)&&
   sites.every(b=>distance(a,b)>Math.max(2.84,a.r+b.r+.38)))
  if(!choices.length)continue
  const a=choices[0]
  a.tree=a.r>1.17&&Math.abs(a.z)<23.2&&trees.filter(b=>shore(b)===zone).length<(a.x>0?3:2)&&
   trees.every(b=>distance(a,b)>4.3)&&seats.every(b=>distance(a,b)>2.9)
  if(a.tree)trees.push(a)
  a.flowers=a.style===2?1:Math.min(2,Math.ceil(a.r*random()*1.68))
  sites.push(a)
 }
 return {sites,seats,random}
}

export function* plantCourse(outer,tile,flush){
 entrance(outer,tile('wood'));outer=flush();yield
 for(const d of [-1,1]){
  rim(outer,d,-1);rim(outer,d,1)
  outer=flush();yield
 }

 const {sites,seats,random}=selections()
 for(const seat of seats){
  const {x,z}=seat,h=nearest(x,z)
  const [u]=h.inv(x,z),at=Math.max(0,Math.min(u,h.run)),[X,,Z]=h.pos(at,h.line(at))
  bench(outer,tile('wood'),x,z,Math.atan2(X-x,Z-z))
 }
 outer=flush();yield
 for(let i=0;i<sites.length;i++){
  pocket(outer,tile,sites[i],random)
  if(i%6===5){outer=flush();yield}
 }
}

// Reuse four leaf and flower assemblies for the low planting between stones.
// These are soft leaves below knee/hip height. Only the surveyed garden mesh
// above contains trunks, walls, climbing surfaces or overhead clearance.
function leafSpray(style){
 const dummy=group(),flowers=style>0
 // Folded coastal leaves with arc, midrib and a slight twist to the tip.
 for(let i=0;i<(flowers?9:13);i++){
  const az=2.4*i+sin(i*9.31)*.13,d=flowers?.29+.016*i:.19+.024*i
  const h=flowers?.36-i*.017:.89-i*.034
  surface(dummy,['#2d6437','#437531','#6b972e','#457446'][i%4],7,2,(t,v)=>{
   const along=t*(.5+.5*t)*d,bulge=Math.pow(Math.max(0,sin(t*Math.PI)),.8)
   const side=(v-.5)*bulge*.153+.025*sin(3*t+i)*t
   const y=h*sin(t*(1.22+i*.056))-.024*Math.abs(2*v-1)*bulge
   return [along*cos(az)+side*sin(az),y,along*sin(az)-side*cos(az)]
  })
 }
 if(flowers){
  const shades=[null,['#fdf7d7','#fff2c6'],['#f789ad','#fa5673'],['#f7bc2b','#ffdf57']][style]
  for(let i=0;i<3;i++){
   const theta=i*2.21+style*.86,x=.215*cos(theta),z=.215*sin(theta),y=.37+.071*cos(i*7.31+style*.53)
   const bloom=group(dummy,x,y,z,-theta)
   bloom.rotation.x=.53*cos(theta);bloom.rotation.z=.4*sin(theta)
   surface(dummy,'#3f6531',4,5,(u,v)=>[x*u*u+.007*cos(tau*v),y*u,z*u*u+.007*sin(tau*v)])
   contour(bloom,'#ed9722',0,.003,0,[[0,.027],[.024,.017],[.037,0]],7)
   surface(bloom,shades[i%2],3,21,(u,v)=>{
    const a=tau*v,r=u*(.097+.02*cos(a*5))
    return [r*cos(a),.054*u+.015*cos(5*a)*u,r*sin(a)]
   })
  }
 }
 bake(dummy)
 const src=dummy.children.find(o=>o.isMesh)
 const {position,color}=src.geometry.attributes
 for(let i=0;i<position.count;i++){
  const light=.46+.6*Math.min(1,2.9*position.getY(i))
  color.setXYZ(i,color.getX(i)*light,color.getY(i)*light,color.getZ(i)*light)
 }
 return src
}
export function* borderJobs(parent,lite){
 // Compute transforms once on entry. No per-frame landscape updates.
 const random=rng(70115),layer=[[],[],[],[]],basis=new T.Object3D()
 const {seats}=selections()
 function add(kind,x,z,k){
  const available=borderClear(x,z)
  if(seats.some(a=>Math.hypot(a.x-x,a.z-z)<1.13+.51*k))return
  if(available<k*.52+.085||Math.abs(z)+k*.5>28.08||Math.abs(x)<5.45)return
  const h=grade(x)+grass(x,z)
  basis.position.set(x,h-.032,z)
  basis.rotation.y=tau*random()
  basis.scale.set(k,(.8+.41*random())*k,k)
  basis.updateMatrix()
  layer[kind].push(basis.matrix.clone())
 }
 for(const d of [-1,1])for(const s of [-1,1]){
  for(let u=5.78;u<37.64;u+=.56+.29*random()){
   const x=d*u,z=flank(x,s)
   add(0,x,z+s*.079,Math.min(1.37,(27.99-Math.abs(z))*1.98,.82+.38*random()+.13*cos(u*.76)))
   if(random()>.72)add(1+Math.floor(3*random()),x+.11,z-.64*s,.88+.45*random())
  }
 }
 for(const [x,z,r] of patches){
  if(Math.abs(z)>24.3||x< -37.5||r<.85||Math.abs(x)>37.25)continue
  const dr=Math.min(.74,r*.4),h=nearest(x,z)
  const t=Math.atan2(h.Z-z,h.X-x),k=Math.min(1.35,(r-dr)*1.84)
  const style=1+(h.id+1)%3
  add(style,x+dr*cos(t),z+dr*sin(t),k)
  if(r>1.1&&random()>.48)add(0,x-dr*sin(t),z+dr*cos(t),k*.79)
 }
 // Root small stands of fern and blossom directly into the sloped bank.
 for(const side of [-1,1]){
  for(let z=3.1;z<26.8;z+=.55+.53*random()){
   const v=z*side
   if(Math.abs(v-5.8)<3.04||(side<0&&z<13.6))continue
   for(let j=0;j<2;j++){
    const x=(j?-3.93:-1.65)+.38*random()
    const k=.91+.7*random(),kind=random()>.72?1+Math.floor(3*random()):0
    basis.position.set(x,rockLevel(x,v)-.083,v)
    basis.rotation.set(0,random()*tau,0)
    basis.scale.set(k,k*1.07,k)
    basis.updateMatrix();layer[kind].push(basis.matrix.clone())
   }
  }
  for(let x=-4.2;x<4.3;x+=.37+.32*random()){
   const v=5.8+side*(2.86+.22*random()),k=.62+.62*random()
   basis.position.set(x,rockLevel(x,v)-.068,v)
   basis.rotation.y=tau*random();basis.scale.set(k,k,k)
   basis.updateMatrix();layer[random()>.6?1:0].push(basis.matrix.clone())
  }
 }
 yield
 for(let i=0;i<layer.length;i++){
  const transforms=layer[i]
  if(!transforms.length)continue
  const src=leafSpray(i),mesh=new T.InstancedMesh(src.geometry,src.material,transforms.length)
  mesh.name='Shipwreck Shores • shoreline plants'
  mesh.castShadow=false;mesh.receiveShadow=!lite
  for(let j=0;j<transforms.length;j++){
   mesh.setMatrixAt(j,transforms[j])
   const v=.78+.33*random()
   mesh.setColorAt(j,new T.Color(v,v*.96+.045,v*.86+.1))
  }
  mesh.computeBoundingSphere()
  parent.add(mesh);yield
 }
}

// Use the existing rough tile for subtle leaf markings and weathered ring
// scars. Keep the stone treatment on mixed batches, including prebuilt ones.
export function leafDetails(grounds,grain){
 if(!grain)return
 const done=new Set(),sample=new T.Color()
 grounds.traverse(o=>{
  const m=o.material,c=o.geometry?.attributes.color
  if(!c||!m?.vertexColors||!m.isMeshStandardMaterial||m.metalness||done.has(m))return
  let matches=false
  for(let i=0;i<c.count&&!matches;i+=32){
   const v=sample.fromBufferAttribute(c,i)
   matches=v.getHex()===0x7e5133||(v.g>v.r*1.25&&v.g>v.b*1.15&&v.g<.4)
  }
  if(!matches)return
  done.add(m)
  const before=m.onBeforeCompile,key=m.customProgramCacheKey()
  m.customProgramCacheKey=()=>key+'-garden149'
  m.onBeforeCompile=(shader,renderer)=>{
   before.call(m,shader,renderer)
   shader.uniforms.fibre149={value:grain}
   shader.vertexShader='varying vec3 plant149;\n'+shader.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\n plant149=position;')
   shader.fragmentShader='uniform sampler2D fibre149; varying vec3 plant149;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec3 plantHue=diffuseColor.rgb;
    float frond=step(max(plantHue.r*1.25,plantHue.b*1.15),plantHue.g)*step(plantHue.g,.4);
    float trunk=1.-step(.008,length(plantHue-vec3(.2086,.0823,.0331)));
    float fibre=texture2D(fibre149,(plant149.xz+plant149.y*vec2(.67,-.86))*1.37).g;
    float ring=plant149.y*6.31+plant149.x*.36-plant149.z*.27+fibre*.84;
    float scar=(1.-smoothstep(.027,.174,abs(fract(ring)-.5)))*(1.-smoothstep(.06,.64,fwidth(ring)));
    diffuseColor.rgb*=1.+frond*clamp((fibre-.144)*1.42,-.19,.19);
    diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.91,1.08,1.25)*clamp(.75+1.65*fibre-.29*scar,.50,1.28),trunk);
   `)
  }
 })
}
