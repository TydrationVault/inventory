import {T,canvas,mesh,surface,rng} from './craft.js'
import {route,tee} from './trail.js'
import {surface143} from './terrain143.js'
import {greens,center} from './holes.js'
// Inlaid, moulded rubber plates. The registration dimple is the simulation's shot origin.
export function teePlates(root,player){
 const random=rng(263)
 const map=canvas(384,512,(g,w,h)=>{
  const img=g.createImageData(w,h)
  for(let i=0;i<w*h;i++){
   const v=random()**4*25+random()*7
   img.data.set([28+v,101+v,56+v,255],4*i)
  }
  g.putImageData(img,0,0)
  g.strokeStyle='#17482e';g.lineWidth=4;g.strokeRect(9,9,w-18,h-18)
  g.strokeStyle='#619263';g.lineWidth=2;g.strokeRect(14,14,w-28,h-28)
  g.fillStyle='#adca97';g.fillRect(188,38,8,106);g.fillRect(188,368,8,106)
  for(let y of [171,256,341]){
   const r=y===256?15:8
   g.beginPath();g.arc(192,y,r,0,Math.PI*2);g.fillStyle='#081314';g.fill()
   g.lineWidth=y===256?5:2;g.strokeStyle=y===256?'#ffdc86':'#69837e';g.stroke()
  }
 })
 const plate=new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.87})
 const rim=canvas(256,256,(g,w,h)=>{
  for(let i=25;i>0;i--){
   g.strokeStyle='rgba(70,246,215,'+(.027+.16*(1-i/25)**7)+')'
   g.lineWidth=i*2;g.beginPath();g.roundRect(35,35,186,186,9);g.stroke()
  }
 })
 const glow=new T.MeshBasicMaterial({map:rim,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending})
 const plates=[],edges=[]
 for(const h of greens){
  function plateAt(k,y,m){
   return surface(root,m,8,8,(u,v)=>{
    const x=(u-.5)*.48*k,z=h.start[1]+(v-.5)*.64*k
    return [...h.pos(x,z,h.floor(x,z)+y),u,v]
   })
  }
  const t=plateAt(1,.0104,plate);t.name='Tee '+h.id;t.castShadow=false
  const e=plateAt(1.5,.012,glow);e.castShadow=e.receiveShadow=e.visible=false
  plates[h.id]=t;edges[h.id]=e
 }
 const marks=new T.BufferGeometry(),dots=new T.BufferAttribute(new Float32Array(480*3),3)
 marks.setAttribute('position',dots)
 const pearl=canvas(64,64,(g,w,h)=>{
  const r=g.createRadialGradient(32,32,1,32,32,32)
  for(const [t,c] of [[0,'#fffde4'],[.19,'#89ffef'],[.32,'#28ffdfc9'],[.57,'#28ffdf58'],[1,'#20b5de00']])r.addColorStop(t,c)
  g.fillStyle=r;g.fillRect(0,0,w,h)
 })
 const trail=new T.Points(marks,new T.PointsMaterial({size:.245,transparent:true,depthWrite:false,map:pearl,opacity:.91}))
 trail.frustumCulled=false;trail.visible=false;root.add(trail)
 let prev=0,px=Infinity,pz=Infinity,next=0
 function lead(id,t){
  if(!id||!player?.position){trail.visible=false;return}
  const h=greens[id-1],u=center[1]-player.position.z,v=player.position.x-center[0],dest=tee(h)
  if(Math.hypot(u-dest[0],v-dest[1])<2.32){trail.visible=false;return}
  if(prev!==id||t>next&&Math.hypot(u-px,v-pz)>1.1){
   const way=route([u,v],dest)
   next=t+.43;px=u;pz=v;let n=0
   for(const [x,z] of way){
    const height=surface143(center[0]+z,center[1]-x,.1)?.[0]||.04
    if(n>=dots.count)break
    dots.setXYZ(n++,x,height+.064,z)
   }
   marks.setDrawRange(0,n);dots.needsUpdate=true;trail.visible=n>0
  }
  trail.material.opacity=.78+.21*Math.sin(4.13*t)
 }
 return (id,t)=>{
  lead(id,t)
  if(id!==prev){if(edges[prev])edges[prev].visible=false;prev=id;if(edges[id])edges[id].visible=true}
  glow.opacity=.74+.19*Math.sin(t*2.7)
 }
}
