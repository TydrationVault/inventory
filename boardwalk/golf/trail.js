import {greens} from './holes.js'
const plants=[[0,5.44,2.42,1.23],[0,7.22,1.1,.44],[-10.94,-11.36],[1.78,-11.12],[11.5,-10.65],[-6.42,2.9], [6.83,3.36]]
for(let s of [-1,1])plants.push([6.49*s,9.09,2.6,2.09],[6.01*s,14.4,1.5,.94],[11.07*s,4.04,2.05,1],[8.89*s,14.84,1.1,.51],[4.93*s,6.18,1.12,.5])
export function open(x,z){
 if(Math.abs(x)>20.56||z>19.7||z< -17.04||Math.abs(x)<3.19&&z>12.72&&z<16.85)return false
 if(Math.abs(x)<12.94&&Math.abs(z+3.93-.155*Math.sin(.8*x))<1.07&&Math.abs(x)>.63&&Math.abs(Math.abs(x)-8.55)>.63)return false
 for(let [a,b,w=1.42,d=.91] of plants)if(((x-a)/w)**2+((z-b)/d)**2<1)return false
 for(let h of greens){
  if(Math.hypot(x-h.X,z-h.Z)>6)continue
  let [a,b]=h.inv(x,z);if(h.enclose(a,b)||Math.hypot(a-h.sign[0],b-h.sign[1])<.34)return false
 }
 return true
}
export const tee=h=>{const [x,,z]=h.pos(...h.start);return [x,z]}
const W=105,H=94,cell=.4,key=(x,z)=>Math.round((x+20.8)/cell)+Math.round((z+17.2)/cell)*W,xy=i=>[i%W*cell-20.8,Math.floor(i/W)*cell-17.2]
let grid
// Find the nearest walkable edge of the green. Never cut across another lane.
export function route(start,dest){
 if(!grid)grid=Uint8Array.from({length:W*H},(_,i)=>+open(...xy(i)))
 const root=key(...start),came=new Int32Array(W*H).fill(-1),q=[root]
 came[root]=root
 let best=Infinity,goal=root
 for(let n=0;n<q.length;n++){
  let k=q[n],[x,z]=xy(k),d=Math.hypot(x-dest[0],z-dest[1])
  if(d<best){goal=k;best=d;if(d<1.36)break}
  for(let j of [1,-1,-W,W,1-W,-1-W,W-1,W+1]){
   const h=k+j
   if(!grid[h]||came[h]!==-1)continue
   if(j!==1&&j!==-1&&Math.abs(j)!==W){
    let row=Math.sign(j)*W;if(!grid[k+row]||!grid[h-row])continue
   }
   came[h]=k;q.push(h)
  }
 }
 const path=[]
 while(goal!==root){path.push(xy(goal));goal=came[goal]}
 return path.reverse()
}
