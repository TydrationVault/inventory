import {pools,faces149} from './paving149.js'
import {rockLevel} from './terraces146.js'
import {grade} from './promenade145.js'
import {alleys,creek as route,bank as depth} from './promenade145.js'
import {T,group,surface,contour,beam,sweep,cos,sin,PI,tau,rng,brass,walnut,cedar,bulb} from './craft.js'
import {shrub} from './garden.js'
const bed=(x,t)=>route(x)+depth(x)*t
const stones=['#4c4847','#716959','#635f58','#8b8477','#58504f','#756c62']
export function boulder(p,x,y,z,R,k,h=1){
 const band=[[-.26,.68],[-.06,1],[.28,.97],[.52,.81],[.73,.61],[.81,.25],[.82,0]]
 const r=rng(1790+k*37),side=.59+r()*.35,turn=r()*tau,lean=r()*.4-.2
 surface(p,stones[Math.abs(k)%stones.length],6,10,(u,v,i)=>{
  const a=v*tau,l=R*band[i][1]*(1+.108*sin(3*a+k+u*.54)+.054*cos(5*a+k*5-u))
  const f=cos(a)*l+u*lean*R,b=sin(a)*l*side
  return [x+cos(turn)*f+sin(turn)*b,y+h*R*(band[i][0]+.11*sin(a*2+turn)*band[i][1])+lean*f,z+cos(turn)*b-sin(turn)*f]
 })
}
const spans=alleys
export function river(p,wood,flush=()=>p){
 const rand=rng(348)
 for(let s of [-1,1]){
  for(let j=0;j<=362;j++){
   if(j%92===0&&j)p=flush()
   const x=-40.45+j*.236
   if(spans.some(k=>Math.abs(k-x)<1.09))continue
   const z=bed(x,s),y=rockLevel(x,z)
   const R=(Math.abs(x)<3||x>40)?.43:.21
   if(R<.4&&Math.abs(x)>6&&Math.abs(x)<36&&sin(.49*x+s*3.7)>.53&&cos(x*2.7)<.74)continue
   boulder(p,x,y+.062,z,R+.18*rand(),j+s*2,.69+rand()*.53)
   if(j%3===0)boulder(p,x+.097,y+.067,z-s*.158,.124+rand()*.085,j*3,.8)
   if(j%7===1)shrub(p,x,y+.059,z+s*.19,.66+rand()*.34,j%3===0)
   if(R>.4)for(let k=1;k<=2;k++){
    let t=z+s*(.52*k+rand()*.34)
    const r=.49+.39*rand(),top=rockLevel(x,t)
    if(Math.abs(t-5.8)<2.34+1.19*r)continue
    const h=Math.max(1.05,(top-rockLevel(x-.56,t))*.87/r)
    boulder(p,x,top-(h-1.05)*r*.66,t,r,j+2*k,h)

   }
  }
  p=flush()
  for(let i=0;i<10;i++)boulder(p,-40.48,.04,route(-40.48)+s*i*.13,.37+rand()*.22,i*3)
 }
 for(const ring of pools){
  for(let j=2;j<ring.length-2;j+=5){
   const [x,z]=ring[j],y=grade(x)
   if(sin(j*7.3)<.18)continue
   const w=.13+.21*rand()
   boulder(p,x,y+.022,z,w,j,.84)
  }
 }
 for(let [x,z,r] of [[-28.54,13.35,.57],[-29.11,13.93,.35],[-31.04,8.44,.29],[24.64,16.61,.52],[25.12,16.98,.24]])boulder(p,x,grade(x)+.032,z,r,Math.round(z*3.2),1.02)
 for(let x of spans){
  const g=group(p,x,grade(x),route(x)),Y=z=>.07+.113*cos(z*PI/2.68)**2
  for(let k=0;k<18;k++){
   const top=[[-.073,-.043],[-.073,-.006],[-.068,0],[.068,0],[.073,-.006],[.073,-.043]]
   surface(g,wood,4,5,(u,v,i,j)=>{
    const [t,dy]=top[j],z=(k-8.5)*.149+t
    return [(u-.5)*1.92,Y(z)+dy,z,u*.91,k*.048+v*.046]
   })
  }
  for(const d of [-1,1]){
   for(let a=-1;a<=1;a++){
    const z=a*1.11,y=Y(z)
    contour(g,walnut,d*.89,y-.084,z,[[0,.076],[.143,.078],[.163,.059],[.802,.058],[.85,.079],[.898,.079],[.92,.069],[.967,.021]],10)
    contour(g,brass,d*.89,y,z,[[.72,.061],[.766,.067],[.788,.073]],12)
    if(a)contour(g,bulb,d*.89,y,z,[[.833,.051],[.87,.056],[.907,0]],12)
   }
   for(const h of [.343,.715])sweep(g,cedar,Array.from({length:16},(_,i)=>[d*.89,Y(i*.148-1.11)+h,i*.148-1.11]),h>.6?.049:.031,26)
  }
 }
}
// Shared analytic ripples, shoreline foam and current on a single grid.
export function animateCreek(parent,fx){
 const m=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{clock:{value:0}},vertexShader:`
 varying vec2 st;varying vec3 eye;
 void main(){st=uv;vec4 world=modelMatrix*vec4(position,1.);eye=cameraPosition-world.xyz;gl_Position=projectionMatrix*viewMatrix*world;}`,
 fragmentShader:`varying vec2 st;varying vec3 eye;uniform float clock;
 void main(){
  vec2 q=st;float t=clock;float edge=abs(q.y);
  float fall=max(1.-smoothstep(.22,1.5,abs(q.x-.14)),1.-smoothstep(.14,1.92,abs(q.x-43.15)));
  float splash=max(1.-smoothstep(.28,1.25,abs(q.x+.77)),1.-smoothstep(.31,1.42,abs(q.x-42.51)));
  float a=sin(9.*q.x+5.*sin(q.y*2.7+t)+2.*t);
  float b=cos(6.1*q.x-15.*q.y-t*2.7+.8*a);
  float r=sin(q.x*32.+10.*q.y+1.2*b+t*2.)*.33+sin(q.y*22.+a*.89+b+t)*.67;
  vec3 n=normalize(vec3(.069*(a+r),1.,.08*(b+r)));
  float f=pow(1.-abs(dot(normalize(eye),n)),3.);
  vec3 col=mix(vec3(.008,.114,.133),vec3(.068,.477,.411),smoothstep(.05,1.,edge+.074*r));
  col+=.026*(a*b+r)+vec3(.38,.7,.85)*f+vec3(.28,.54,.61)*smoothstep(.79,1.,r+b*.11);
  col+=.51*smoothstep(.91,1.1,edge+.1*r+.04*a);
  float deep=smoothstep(.03,.94,edge);
  vec3 lagoon=mix(vec3(.024,.216,.271),vec3(.22,.663,.518),deep);
  float shoal=.72*(1.-smoothstep(37.,41.,abs(q.x)))*smoothstep(1.,4.,abs(q.x));
  vec3 sun=mix(lagoon+vec3(.061,.14,.191)*f+.032*(a+b+r),vec3(.72,.94,.86),smoothstep(.9,1.02,edge+.044*r)*.74);
  col=mix(col,sun,shoal);
  float jet=.48*sin(48.*q.y+1.48*sin(6.4*q.x+7.*t)+a*.26)+.52*sin(19.*q.y+2.5*a+t*3.);
  float drift=sin(37.*q.x+sin(q.y*23.)*1.5+t*11.+b*1.3);
  float froth=smoothstep(-.5,.82,r+.69*jet+.24*b);
  col=mix(col,vec3(.66,.91,.94),min(.98,fall*(.53+.30*jet+.2*drift+.26*froth)+splash*froth));
  gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
 }`})
 const creek=surface(parent,m,880,14,(u,v)=>{
  const x=u*85.54-40.54,z=bed(x,v*2-1)
  // Carry the falling sheet forward of the cliff all the way through its splash pool.
  // The narrower crest feeds a widening, ribbed curtain as the water drops.
  const drop=(c,w)=>Math.exp(-(((x-c)/w)**4))
  const face=drop(42.8,.96)+drop(-.13,1.05)
  const bow=(.31+.035*cos(v*22)+.016*sin(v*51))*face
  const y=rockLevel(x,route(x))+.069+.083*face-.069*Math.max(0,(x-44.42)/.58)
  return [x-bow,y,z+face*(v-.5)*.28,x,v*2-1]})
 // Still pools use the same moving caustics as the main current, with foam at the actual outline.
 for(const ring of pools){
  const pts=ring.slice(0,-1).map(([x,z])=>({x,y:z}))
  const triangles=faces149[pools.indexOf(ring)]
  const pos=[],coords=[],idx=[]
  for(const face of triangles){
   const n=10
   for(let a=0;a<=n;a++)for(let b=0;b<=n-a;b++){
    const A=pts[face[0]],B=pts[face[1]],C=pts[face[2]]
    const x=A.x+(B.x-A.x)*a/n+(C.x-A.x)*b/n,z=A.y+(B.y-A.y)*a/n+(C.y-A.y)*b/n
    const i=pos.length/3,down=i+n-a+1
    pos.push(x,grade(x)+.064,z)
    let d=2
    for(let j=1;j<ring.length;j++){
     const [u,v]=ring[j-1],[aa,bb]=ring[j],dx=aa-u,dz=bb-v
     const t=Math.max(0,Math.min(1,((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz||1)))
     d=Math.min(d,Math.hypot(x-u-t*dx,z-v-t*dz))
    }
    coords.push(x+.3*z,Math.max(.02,1-d*.7))
    if(b<n-a)idx.push(i,i+1,down)
    if(b<n-a-1)idx.push(down,i+1,down+1)
   }
  }
  const geom=new T.BufferGeometry()
  geom.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geom.setAttribute('uv',new T.Float32BufferAttribute(coords,2))
  geom.setIndex(idx)
  const pool=new T.Mesh(geom,m);pool.name='Tidal stream';pool.userData.skip=true;parent.add(pool)
 }
 creek.name='Tidal stream';creek.userData.skip=true
 creek.onBeforeRender=()=>{m.uniforms.clock.value=(performance.now()*.001)%4096}
}

// Split faces and iron bands follow each stone in course space.
// Reuse the existing rough-ground texture, including its filtered mip chain.
export function weatherStone(grounds,grain){
 if(!grain)return
 const swatches=new Set(stones.map(s=>new T.Color(s).getHex()))
 const sample=new T.Color()
 grounds.traverse(o=>{
  if(!o.isMesh||!o.material.vertexColors||o.material.metalness||!o.material.isMeshStandardMaterial)return
  const c=o.geometry.attributes.color
  if(!c)return
  let found=false
  for(let j=0;j<c.count&&!found;j+=32)found=swatches.has(sample.fromBufferAttribute(c,j).getHex())
  if(!found)return
  const mat=o.material
  mat.customProgramCacheKey=()=>'shores146-worn-bank'
  mat.onBeforeCompile=shader=>{
   shader.uniforms.bankGrain={value:grain}
   shader.vertexShader='varying vec3 courseBank;\n'+shader.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\n courseBank=position;')
   shader.fragmentShader='uniform sampler2D bankGrain; varying vec3 courseBank;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec3 baseRock=diffuseColor.rgb;
    float stoneHue=baseRock.r/max(.01,baseRock.g);
    float stoneMask=step(1.038,stoneHue)*step(stoneHue,1.78)*step(baseRock.b,baseRock.g)*step(baseRock.r,.425);
    vec3 p146=courseBank;
    vec2 chip146=p146.xz+vec2(-.61,.745)*p146.y;
    float coarse146=texture2D(bankGrain,chip146*.612).g;
    float fine146=texture2D(bankGrain,chip146*2.19+coarse146*.17).g;
    float stratum146=p146.y+.127*p146.x-.109*p146.z;
    float band146=3.43*stratum146+1.3*sin(1.44*stratum146+.49*p146.z)+.48*cos(p146.x*3.1+p146.y*3.);
    band146+=8.8*coarse146+3.94*fine146;
    float vein146=(1.-smoothstep(.035,.137+fwidth(band146),abs(fract(band146)-.5)))*(1.-smoothstep(.2,1.,fwidth(band146)));
    float mottled146=clamp(.33+2.21*coarse146+2.82*fine146-.13*vein146,.40,1.24);
    diffuseColor.rgb*=mix(vec3(1.),vec3(.94,.98,1.)*mottled146,stoneMask);
   `)
  }
 })
}
