// Scale the map from the actual rail outlines and register both ends to ball coordinates.
import {T,group,surface,canvas,tau,PI,sin,cos,rng} from './craft.js'
export function chart(h){
 const random=rng(314+h.id)
 return canvas(1024,768,(g,W,H)=>{
  const wood=g.createLinearGradient(0,0,0,H)
  for(const [u,c] of [[0,'#875839'],[.41,'#60351e'],[.75,'#623620'],[1,'#462315']])wood.addColorStop(u,c)
  g.fillStyle=wood;g.fillRect(0,0,W,H)
  for(let i=0;i<1900;i++){
   let y=H*random(),x=1e3*random()-128,f=18*cos(y*.019)
   g.strokeStyle=i%4?'#2c130f3a':'#d2935c3d';g.lineWidth=random()*2.7
   g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+60,y+f,x+231,y+f,x+370,y);g.stroke()
  }
  g.lineJoin='round'
  for(let n of [26,43]){g.strokeStyle=n===26?'#291c16':'#cf9a56';g.lineWidth=n===26?11:4;g.beginPath();g.roundRect(n,n,W-2*n,H-2*n,42);g.stroke()}
  const lettering=(txt,font,x,y,w)=>{
   g.font=font;g.textAlign='center';g.textBaseline='middle'
   for(const [j,clr] of [[4,'#c5834b'],[-4,'#29180f'],[0,'#ffdf98']]){g.fillStyle=clr;g.fillText(txt,x,y+j,w)}
  }
  lettering(String(h.id),'bold 178px Georgia',165,177,184)
  lettering(h.name,'bold 84px Georgia',604,155,645)
  lettering('P A R   '+h.par,'bold 43px sans-serif',606,244,485)
  const X=[...h.ring.map(a=>a[0]),-h.apron],Z=h.ring.map(a=>a[1])
  const x=(Math.max(...X)+Math.min(...X))/2,y=(Math.max(...Z)+Math.min(...Z))/2
  const k=Math.min(781/(Math.max(...X)-Math.min(...X)),288/(Math.max(...Z)-Math.min(...Z)))
  const at=([u,v])=>[512+k*(u-x),491+k*(v-y)]
  g.beginPath()
  g.moveTo(...at([-h.apron,h.start[1]-h.toe]))
  h.ring.forEach(p=>g.lineTo(...at(p)));g.lineTo(...at([-h.apron,h.start[1]+h.toe]))
  for(let [line,w]of [['#2f190e',29],['#d6a25b',15]]){g.strokeStyle=line;g.lineWidth=w;g.stroke()}
  g.fillStyle='#1e5344';g.fill()
  if(h.loop){
   const {wings,x:X}=h.loop
   g.lineCap='round'
   for(const {path} of wings){
    g.beginPath();g.moveTo(...at(path[0]))
    for(const pt of path.slice(1))g.lineTo(...at(pt))
    g.strokeStyle='#efb967';g.lineWidth=12;g.stroke()
   }
   const [u,v]=at([X,0])
   g.strokeStyle='#ffdc89';g.lineWidth=9
   g.beginPath();g.arc(u,v,27,0,tau);g.stroke()
   g.strokeStyle='#65f2ce';g.lineWidth=6
   g.beginPath();g.moveTo(...at([X-.99,-.212]));g.lineTo(...at([X-.22,-.212]));g.stroke()
  }
  for(let i=0;i<2;i++){
   const [x,y]=at(i?h.end:h.start);g.fillStyle=i?'#1c170d':'#6df6dc';g.strokeStyle='#ffedae';g.lineWidth=6
   g.beginPath();if(i)g.arc(x,y,14,0,tau);else g.roundRect(x-14,y-20,28,40,6)
   g.fill();g.stroke()
  }
  lettering('SHIPWRECK   SHORES','bold 27px sans-serif',512,681,760)
 })
}
export function plaque(parent,h){
 const p=group(parent),face=chart(h),brass=new T.MeshStandardMaterial({color:0xb78148,metalness:.53,roughness:.37,side:T.DoubleSide})
 const m=new T.MeshStandardMaterial({map:face,bumpMap:face,bumpScale:.0012,emissiveMap:face,emissive:0xf8d39b,emissiveIntensity:.32,roughness:.68,side:T.DoubleSide})
 // Continuously bevel the timber and the bronze outer rim from the same rounded profile.
 const profile=(u,v,z)=>[u*.47,v*.3525,z,(u+1)/2,(v+1)/2]
 const rim=(a)=>{const x=cos(a),y=sin(a),k=(x**12+y**12)**(-1/12);return [x*k,y*k]}
 for(const s of [1,-1]){
  surface(p,m,88,3,(u,v)=>{const [x,y]=rim(tau*u);let xyz=profile(v*x,v*y,.042*s);xyz[0]*=s;return xyz})
  surface(p,brass,88,4,(u,v,i,j)=>{const [x,y]=rim(tau*u),k=[1,1.009,1.019,1.021,1.021][j];return profile(x*k,y*k,s*[.042,.041,.038,.033,0][j])})
 }
 return p
}
