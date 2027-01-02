import {inPool} from './coves149.js'
import {packed} from './paths149.js'
import {greens,center} from './holes.js'
import {alleys,creek,bank,span} from './promenade145.js'
import {clear143,surface143} from './terrain143.js'
export const tee=h=>{const [x,,z]=h.pos(...h.start);return [x,z]}
export function open(x,z){
 if(inPool(x,z)||x< -44.92||x>38.5||Math.abs(z)>27.65)return false
 if(Math.abs(z+17)<3.06&&x> -43&&x< -38.6)return false
 if(Math.abs(x)<4.55&&Math.abs(z-5.8)>1.5)return false
 if(Math.abs(z-creek(x))<bank(x)+.38&&!span(x))return false
 let X=center[0]+z,Z=center[1]-x,y=surface143(X,Z,.05)?.[0]||.05
 if(Math.abs(x)>=4.55&&y>(x>0?3.5:.26)||!clear143(X,Z,y,1.86))return false
 for(let h of greens){
  if(Math.abs(z-h.Z)>8.8||Math.abs(x-h.X)>8.8)continue
  let [a,b]=h.inv(x,z);if(h.enclose(a,b)||Math.hypot(a-h.sign[0],b-h.sign[1])<.91)return false
 }
 return true
}
const W=234,H=149,cell=.39,clamp=(v,n)=>Math.max(1,Math.min(n-2,Math.round(v))),
key=(x,z)=>clamp((x+45.4)/cell,W)+clamp((z+28.7)/cell,H)*W,xy=i=>[i%W*cell-45.4,Math.floor(i/W)*cell-28.7]
// Unpack only the destination in view. Even the longest route takes
// one byte lookup per step without searching the course every frame.
const steps=[1,-1,-W,W,1-W,-1-W,W-1,W+1],grid=new Uint8Array(W*H)
let target=-1
const destinations=greens.map(tee)
export function route(start,dest){
 const id=destinations.findIndex(([x,z])=>Math.abs(x-dest[0])+Math.abs(z-dest[1])<.001)
 if(id<0)return []
 if(id!==target){
  const bytes=atob(packed[id])
  for(let i=0,k=0;i<bytes.length;i+=2){
   const end=k+bytes.charCodeAt(i)
   grid.fill(bytes.charCodeAt(i+1),k,end);k=end
  }
  target=id
 }
 // Leave through the open end of the apron instead of routing the
 // first few steps over a shoulder, through a sign or down a steep side.
 const lead=[]
 for(const h of greens){
  if(Math.hypot(h.X-start[0],h.Z-start[1])>8)continue
  const [x,z]=h.inv(...start)
  if(x> -h.apron&&x<.33&&Math.abs(z-h.start[1])<.56){
   const n=Math.ceil((x+h.apron+.22)/.36)
   for(let i=1;i<=n;i++){
    const [u,,v]=h.pos(x-(x+h.apron+.22)*i/n,z+(h.start[1]-z)*i/n)
    lead.push([u,v])
   }
   start=lead.at(-1)
   break
  }
 }
 const [u,v]=start
 const j=key(u,v)
 let k=j
 if(!grid[k]){
  let best=Infinity
  for(let a=-10;a<=10;a++)for(let b=-10;b<=10;b++){
   const i=j+a+b*W
   if(!grid[i])continue
   const [x,z]=xy(i),cost=(x-u)**2+(z-v)**2
   if(cost<best){best=cost;k=i}
  }
  if(grid[k])lead.push(xy(k))
 }
 while(grid[k]&&grid[k]!==9&&lead.length<779){
  k+=steps[grid[k]-1]
  lead.push(xy(k))
 }
 return lead
}
