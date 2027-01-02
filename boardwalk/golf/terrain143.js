// A 5 cm survey of the finished meshes, including signed faces and rotating
// obstacles. Positions are stored in millimetres, in the course's local frame.
const W=880,N=W*760
let field
export async function loadSurvey(signal){
 if(field)return
 const resp=await fetch(new URL('./feet144.bin',import.meta.url),{signal})
 if(!resp.ok)throw Error('Course survey unavailable')
 let buf=await resp.arrayBuffer()
 if(new Uint8Array(buf)[0]===31)buf=await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 if(buf.byteLength!==6*N)throw Error('Incomplete course survey')
 if(!signal.aborted)field=new Uint16Array(buf)
}
const index=(x,z)=>!field||x<=-96.49||x>=-58.51||z<=10.01||z>=53.99?-1:Math.floor((x+96.5)*20)*W+Math.floor((54-z)*20)
const offsets=[]
for(let x=-5;x<=5;x++)for(let z=-5;z<=5;z++)if(x*x+z*z<=26)offsets.push(z*W+x)
export function surface143(x,z,feet){
 const i=index(x,z)
 if(i<0)return null
 let y=field[i]
 if(field[i+N*2]&&feet*1000>=field[i+N*2]-55)y=field[i+N*2]
 return y?[y*.001,'wood',y>204]:null
}
export function clear143(x,z,feet,height){
 const i=index(x,z)
 if(i<0)return true
 const bottom=(Number.isFinite(feet)?feet:0)*1000+33
 const top=bottom-33+height*1000
 for(const off of offsets){
  const k=i+off
  if(k<0||k>=N||Math.abs(k%W-i%W)>5)continue
  const y=field[k]
  if(y>bottom&&y>196)return false
  if(field[k+N]&&top>field[k+N]&&bottom<field[k+N*2])return false
 }
 return true
}
export function ceiling143(x,z,y){
 const k=index(x,z)
 if(k<0||!field[k+N]||y>=field[k+N*2]*.001-.055)return Infinity
 return Math.max(0,field[k+N]*.001-y)
}
export function trim143(a,b,pad=.13){
 if(!field||Math.max(a.x,b.x)<-97||Math.min(a.x,b.x)>-58||Math.max(a.z,b.z)<9||Math.min(a.z,b.z)>55)return 1
 const dx=b.x-a.x,dz=b.z-a.z,dy=b.y-a.y,n=Math.min(520,Math.max(1,Math.ceil(Math.hypot(dx,dz,dy)*26)))
 const r=pad>.08?2:1,side=r*W
 for(let j=1;j<=n;j++){
  const t=j/n,i=index(a.x+dx*t,a.z+dz*t)
  if(i<0)continue
  const y=(a.y+dy*t)*1000
  for(let h=-side;h<=side;h+=side)for(let v=-r;v<=r;v+=r){
   const k=i+h+v
   if(k<0||k>=N||Math.abs(i%W-k%W)>r)continue
   if(field[k]&&y<field[k]+pad*1000||field[k+N]&&y>=field[k+N]-pad*1000&&y<=field[k+N*2]+pad*1000)return Math.max(.01,(j-1)/n)
  }
 }
 return 1
}

// Profile clearance around the lens instead of tracing toward the far side
// of a wall. The shoulder begins lifting the camera before it reaches a roof.
export function cameraTop(x,z){
 const i=index(x,z)
 if(i<0)return 0
 let top=0
 for(let j=-16;j<=16;j++)for(let h=-16;h<=16;h++){
  const k=i+j*W+h
  if(k<0||k>=N||Math.abs(i%W-k%W)>16)continue
  const y=(field[k+2*N]||field[k])*.001
  if(y+.19<=top)continue
  const d=Math.max(0,Math.sqrt(j*j+h*h)-4)
  top=Math.max(top,y+.19-.014*d*d)
 }
 return top
}
