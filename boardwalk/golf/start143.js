import {T,canvas,mesh,surface,rng} from './craft.js'
import {greens} from './holes.js'
// Inlaid, moulded rubber plates. The registration dimple is the simulation's shot origin.
export function teePlates(root){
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
 let prev=0
 return (id,t)=>{
  if(id!==prev){if(edges[prev])edges[prev].visible=false;prev=id;if(edges[id])edges[id].visible=true}
  glow.opacity=.74+.19*Math.sin(t*2.7)
 }
}
