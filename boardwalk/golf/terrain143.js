import {inPool} from './coves149.js'
// Player support, solids, overheads and foliage use separate channels. The
// 5 cm grid is baked in millimetres from the same triangles as the scenery.
import {center} from './greens.js'
import {alleys,stair,creek} from './promenade145.js'
const W=1808,N=W*1140
let field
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
export async function loadSurvey(signal){
 if(field)return
 const resp=await fetch(new URL('./feet151.bin',import.meta.url),{signal})
 if(!resp.ok)throw Error('Course survey unavailable')
 let buf=await resp.arrayBuffer()
 if(new Uint8Array(buf)[0]===31)buf=await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 if(buf.byteLength!==12*N)throw Error('Incomplete course survey')
 if(!signal?.aborted){field=new Uint16Array(buf)}
}
const index=(x,z)=>!field||x<53.9||x>110.1||z< -117.5||z> -27.33?-1:Math.floor((x-53.5)*20)*W+Math.floor((-27.3-z)*20)
// Sweep a round stance against the actual cell centres. Rounding the
// player to a cell as well creates little right-angle catches on a curve.
const footprint=[],radiusSq=4.35**2
for(let u=-5;u<=5;u++)for(let v=-5;v<=5;v++)if(u*u+v*v<=26)footprint.push({u,v,off:v*W+u})
// Allow a normal step over the coping and the short ball deflectors.
// This is relative to the surface underfoot, including sloped greens.
export const courseStep=.26
// The outside of a sloping kerb can stand high above the soil. Allow
// the gradient across one foot only when already on the solid itself.
function stepLimit(i,bottom){
 const solid=field[i],rise=field[i+3*N]+courseStep*1000
 return solid&&bottom>=solid?Math.max(rise,solid+100):rise
}
function floorTop(x,z,i){
 const u=(-27.3-z)*20-.5,v=(x-53.5)*20-.5,ix=Math.floor(u),iz=Math.floor(v)
 const k=3*N+ix+iz*W,y=field[3*N+i]
 if(!y||ix<0||ix>=W-1||iz<0||iz>=1139)return y
 const s=u-ix,t=v-iz
 const a=field[k],b=field[k+1],c=field[k+W],d=field[k+1+W]
 // Interpolate only continuous surfaces. Never blend a cut edge with sand or a riser.
 if(!a||!b||!c||!d||Math.max(a,b,c,d)-Math.min(a,b,c,d)>48)return y
 return (a+(b-a)*s)*(1-t)+(c+(d-c)*s)*t
}
// Orbit below overhead features while keeping the eye above the putting surface.
export function cameraFloor151(x,z){
 const i=index(x,z)
 return i<0?0:floorTop(x,z,i)*.001
}
export function surface143(x,z,feet){
 const i=index(x,z)
 if(i<0)return null
 let top=floorTop(x,z,i),solid=field[i]
 const u=center[1]-z,v=x-center[0],base=u>0?3240:0
 if(Math.abs(u)<4.45&&Math.abs(v-5.8)<2.03)top=1000*stair(u)
 for(const j of alleys)if(Math.abs(u-j)<.96&&Math.abs(v-creek(j))<1.34){
  top=base+deckTop(v-creek(j))
  if(solid<=base+183)solid=0
 }
 if(field[i+N*2]&&feet*1000>=field[i+N*2]-55)solid=field[i+N*2]
 const y=Math.max(solid,top)
 if(!y)return null
 const h=y-base
 return [y*.001,Math.abs(u)<4.45||h>=50&&h<=61?'stone':h<39?'sand':'wood',solid>top+147]
}
// On a descent, a rail or a boulder under the edge of the stance must
// support the feet until they clear it. Sampling the centre alone allowed
// the player to fall inside the same obstacle the next stride would reject.
export function landing143(x,z,feet,floor){
 const i=index(x,z)
 if(i<0||!floor||!Number.isFinite(feet))return floor
 const limit=feet*1000+36, ground=floor[0]*1000
 const curb=field[i+3*N]+courseStep*1000
 if(limit<=curb)return floor
 let y=ground
 const a=(-27.3-z)*20-.5-(i%W),b=(x-53.5)*20-.5-Math.floor(i/W)
 for(const {u,v,off} of footprint){
  const k=i+off
  if((a-u)**2+(b-v)**2>radiusSq||k<0||k>=N||Math.abs(k%W-i%W)>5)continue
  const cap=field[k+2*N]
  const h=cap&&cap<=limit?cap:field[k]
  if(h<=limit&&h>y)y=h
 }
 return y>ground&&y>curb?[y*.001,'wood',true]:floor
}
export function clear143(x,z,feet,height,contact){
 const i=index(x,z)
 if(i<0)return true
 const moving=Number.isFinite(feet)
 if(!moving&&inPool(-72.5-z,x-82))return false
 const f=field[i+3*N],y=moving?Math.max(feet*1000,f):f
 const bottom=y+36,top=y+height*1000
 const curb=stepLimit(i,bottom)
 let closest=Infinity
 const a=(-27.3-z)*20-.5-(i%W),b=(x-53.5)*20-.5-Math.floor(i/W)
 for(const {u,v,off} of footprint){
  const k=i+off
  if((a-u)**2+(b-v)**2>radiusSq||k<0||k>=N||Math.abs(k%W-i%W)>5)continue
  if(field[k]>bottom&&field[k]>curb||field[k+N]&&top>field[k+N]&&bottom<field[k+N*2]){
   if(!contact)return false
   const d=(a-u)**2+(b-v)**2
   if(d<closest){closest=d;contact.x=(b-v)*.05;contact.z=(u-a)*.05}
  }
 }
 return closest===Infinity
}
export function ceiling143(x,z,y){
 const k=index(x,z)
 if(k<0||!field[k+N]||y>=field[k+N*2]*.001-.055)return Infinity
 return Math.max(0,field[k+N]*.001-y)
}
export function trim143(a,b,pad=.13){
 if(!field||Math.max(a.x,b.x)<53.5||Math.min(a.x,b.x)>110.5||Math.max(a.z,b.z)<-117.7||Math.min(a.z,b.z)>-27.3)return 1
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
