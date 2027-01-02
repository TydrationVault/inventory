import {T,group,surface,contour,beam,sweep,cos,sin,PI,tau,rng,brass,walnut,cedar,bulb} from './craft.js'
import {shrub} from './garden.js'
const route=x=>-3.93+.155*sin(.8*x)
const depth=x=>(.57+.087*sin(1.35*x)+.078*cos(2.2*x))*(1+.27*Math.cos(x*2.84))
const bed=(x,t)=>route(x)+depth(x)*t
const stones=['#71665c','#8d7768','#866f5f','#b09981','#756759','#a18e79']
export function boulder(p,x,y,z,R,k,h=1){
 const band=[[-.26,.68],[-.06,1],[.28,.97],[.52,.81],[.73,.61],[.81,.25],[.82,0]]
 const r=rng(1790+k*37),side=.59+r()*.35,turn=r()*tau,lean=r()*.4-.2
 surface(p,stones[Math.abs(k)%stones.length],6,10,(u,v,i)=>{
  const a=v*tau,l=R*band[i][1]*(1+.108*sin(3*a+k+u*.54)+.054*cos(5*a+k*5-u))
  const f=cos(a)*l+u*lean*R,b=sin(a)*l*side
  return [x+cos(turn)*f+sin(turn)*b,y+h*R*(band[i][0]+.11*sin(a*2+turn)*band[i][1])+lean*f,z+cos(turn)*b-sin(turn)*f]
 })
}
const spans=[-8.55,0,8.55]
export function river(p,wood){
 const rand=rng(348)
 for(let s of [-1,1]){
  for(let j=0;j<=123;j++){
   const x=-12.06+j*.196
   if(spans.some(k=>Math.abs(k-x)<1.08))continue
   const z=bed(x,s)
   boulder(p,x,.085,z,.174+.16*rand(),j+s*2,.69+rand()*.53)
   if(j%3===0)boulder(p,x+.097,.093,z-s*.158,.124+rand()*.085,j*3,.8)
   if(j%7===1)shrub(p,x,.127,z+s*.114,.66+rand()*.34,j%3===0)
  }
  for(let layer=0;layer<4;layer++)for(let j=0;j<=4;j++){
   const x=s*(11.69+.19*layer+.12*cos(j*2.1)),z=route(x)+(j-2)*.34
   boulder(p,x,.061+layer*.243,z,.456+rand()*.18,j+4*layer,1.03)
  }
  for(let i=0;i<9;i++)boulder(p,11.59*s,.075,route(11.59*s)+cos(i)*.83,.325+rand()*.167,i*3)
 }
 for(let x of spans){
  const g=group(p,x,0,route(x)),Y=z=>.07+.113*cos(z*PI/2.68)**2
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
  float a=sin(9.*q.x+5.*sin(q.y*2.7+t)+2.*t);
  float b=cos(6.1*q.x-15.*q.y-t*2.7+.8*a);
  float r=sin(q.x*32.+10.*q.y+1.2*b+t*2.)*.33+sin(q.y*22.+a*.89+b+t)*.67;
  vec3 n=normalize(vec3(.069*(a+r),1.,.08*(b+r)));
  float f=pow(1.-abs(dot(normalize(eye),n)),3.);
  vec3 col=mix(vec3(.008,.114,.133),vec3(.068,.477,.411),smoothstep(.05,1.,edge+.074*r));
  col+=.026*(a*b+r)+vec3(.38,.7,.85)*f+vec3(.28,.54,.61)*smoothstep(.79,1.,r+b*.11);
  col+=.51*smoothstep(.91,1.1,edge+.1*r+.04*a);
  gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
 }`})
 const creek=surface(parent,m,216,6,(u,v)=>{let x=(u-.5)*24.3;return [x,.105,bed(x,v*2-1),x,v*2-1]})
 creek.name='Tidal stream';creek.userData.skip=true
 fx.push(t=>m.uniforms.clock.value=t%3600)
}
