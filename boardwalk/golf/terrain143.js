// Player support, solids, overheads and foliage use separate channels. The
// 5 cm grid is baked in millimetres from the same triangles as the scenery.
import {center,greens} from './greens.js'
import {alleys,rows,creek} from './promenade145.js'
const W=960,N=W*1400
let field
// A 5 cm cell can miss the last few millimetres of a stone edge, or land
// entirely inside a 3 mm joint between bridge boards. Store the authored
// footprints separately. Build this small index only when the park loads.
const walks=new Map()
function buildWalks(){
 walks.clear()
 function add(u,v,w,d,mm){
  const a=u-w/2,b=u+w/2,c=v-d/2,e=v+d/2
  const rect={a,b,c,e,mm,v}
  for(let j=Math.floor(c);j<=Math.floor(e);j++)for(let i=Math.floor(a);i<=Math.floor(b);i++){
   const k=i+j*64
   if(!walks.has(k))walks.set(k,[])
   walks.get(k).push(rect)
  }
 }
 for(const u of alleys){
  const mid=creek(u)
  for(const side of [-1,1]){
   const lo=mid+side*1.29,hi=side>0?30.35:-30.42
   add(u,(lo+hi)/2,1.74,Math.abs(hi-lo),54)
  }
  add(u,mid,1.92,2.679,0)
 }
 for(const v of rows)add(-.195,v,43.67,1.58,55)
 for(const u of [-3.46,5.46])add(u,32.91,1.75,7.64,54)
 add(1,36.26,9.14,1.39,59)
 for(const h of greens){
  const [u,,v]=h.pos(-h.apron,h.start[1])
  const near=alleys.reduce((a,b)=>Math.abs(a-u)<Math.abs(b-u)?a:b)
  add((u+near)/2,v,Math.abs(u-near)+.58,h.toe*2+.06,52)
 }
}
// The board tops in river.js are level across their width, so bilinear
// interpolation reduces to a blend along the span. A sole straddling a
// narrow bevel rests on the two adjoining top corners, never the creek bed.
const corners=Float64Array.from({length:36},(_,i)=>{
 const t=((i>>1)-8.5)*.149+(i%2?.068:-.068)
 return 70+113*Math.cos(t*Math.PI/2.68)**2
})
function deckTop(t){
 const j=Math.min(17,Math.max(0,Math.floor(t/.149+9)))
 const d=t-(j-8.5)*.149,k=j*2
 if(Math.abs(d)<=.068)return corners[k]+(corners[k+1]-corners[k])*(d+.068)/.136
 const left=d<0?k-1:k+1
 if(left<0||left===35)return corners[Math.max(0,left)]
 const q=(d+(d<0?.081:-.068))/.013
 return corners[left]+(corners[left+1]-corners[left])*q
}
function walkTop(x,z){
 const u=center[1]-z,v=x-center[0],cells=walks.get(Math.floor(u)+64*Math.floor(v))
 let top=0
 if(cells)for(const p of cells){
  if(u<p.a||u>p.b||v<p.c||v>p.e)continue
  if(!p.mm)return deckTop(v-p.v)
  top=Math.max(top,p.mm)
 }
 return top
}
export async function loadSurvey(signal){
 if(field)return
 const resp=await fetch(new URL('./feet145.bin',import.meta.url),{signal})
 if(!resp.ok)throw Error('Course survey unavailable')
 let buf=await resp.arrayBuffer()
 if(new Uint8Array(buf)[0]===31)buf=await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 if(buf.byteLength!==12*N)throw Error('Incomplete course survey')
 if(!signal?.aborted){buildWalks();field=new Uint16Array(buf)}
}
const index=(x,z)=>!field||x<=-119.49||x>=-49.51||z<=9.01||z>=56.99?-1:Math.floor((x+119.5)*20)*W+Math.floor((57-z)*20)
const offsets=[]
for(let x=-5;x<=5;x++)for(let z=-5;z<=5;z++)if(x*x+z*z<=26)offsets.push(z*W+x)
function floorTop(x,z,i){
 const u=(57-z)*20-.5,v=(x+119.5)*20-.5,ix=Math.floor(u),iz=Math.floor(v)
 const k=3*N+ix+iz*W,y=field[3*N+i]
 if(!y||ix<0||ix>=W-1||iz<0||iz>=1399)return y
 const s=u-ix,t=v-iz
 const a=field[k],b=field[k+1],c=field[k+W],d=field[k+1+W]
 // Interpolate only continuous surfaces. Never blend a cut edge with sand or a riser.
 if(!a||!b||!c||!d||Math.max(a,b,c,d)-Math.min(a,b,c,d)>48)return y
 return (a+(b-a)*s)*(1-t)+(c+(d-c)*s)*t
}
export function surface143(x,z,feet){
 const i=index(x,z)
 if(i<0)return null
 let top=floorTop(x,z,i),solid=field[i]
 const walk=walkTop(x,z)
 if(walk>59){
  top=Math.max(top,walk)
  // The baked timber itself occupies the low solid channel. Leave posts,
  // handrails, overheads and the capsule clearance tests independent.
  if(solid<=183)solid=0
 }else if(walk&&top<=59)top=walk
 if(field[i+N*2]&&feet*1000>=field[i+N*2]-55)solid=field[i+N*2]
 const y=Math.max(solid,top)
 if(!y)return null
 return [y*.001,y===54||y===55||y===52||y===59?'stone':y<39?'sand':'wood',solid>top+147]
}
export function clear143(x,z,feet,height){
 const i=index(x,z)
 if(i<0)return true
 const f=field[i+3*N],bottom=(Number.isFinite(feet)?Math.max(feet*1000,f):f)+36
 const top=bottom-36+height*1000
 for(const off of offsets){
  const k=i+off
  if(k<0||k>=N||Math.abs(k%W-i%W)>5)continue
  const y=field[k]
  if(y>bottom&&y>Math.max(192,field[k+3*N]+134))return false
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
 if(!field||Math.max(a.x,b.x)<-120||Math.min(a.x,b.x)>-49||Math.max(a.z,b.z)<9||Math.min(a.z,b.z)>57)return 1
 const dx=b.x-a.x,dz=b.z-a.z,dy=b.y-a.y,n=Math.min(520,Math.max(1,Math.ceil(Math.hypot(dx,dz,dy)*26)))
 const r=pad>.08?2:1,side=r*W
 for(let j=1;j<=n;j++){
  const t=j/n,i=index(a.x+dx*t,a.z+dz*t)
  if(i<0)continue
  const y=(a.y+dy*t)*1000
  for(let h=-side;h<=side;h+=side)for(let v=-r;v<=r;v+=r){
   const k=i+h+v
   if(k<0||k>=N||Math.abs(i%W-k%W)>r)continue
   const ground=Math.max(field[k],field[k+3*N])
   if(ground&&y<ground+pad*1000||field[k+N]&&y>=field[k+N]-pad*1000&&y<=field[k+N*2]+pad*1000||
    field[k+5*N]&&y>=field[k+4*N]-pad*1000&&y<=field[k+5*N]+pad*1000)return Math.max(.01,(j-1)/n)
  }
 }
 return 1
}
export function cameraTop(x,z){
 const i=index(x,z)
 if(i<0)return 0
 let top=0
 for(let j=-16;j<=16;j+=2)for(let h=-16;h<=16;h+=2){
  const k=i+j*W+h
  if(k<0||k>=N||Math.abs(i%W-k%W)>16)continue
  const y=Math.max(field[k+2*N]||field[k],field[k+3*N],field[k+5*N])*.001
  if(y+.19<=top)continue
  const d=Math.max(0,Math.sqrt(j*j+h*h)-4)
  top=Math.max(top,y+.19-.014*d*d)
 }
 return top
}
