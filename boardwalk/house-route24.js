// Indoor guidance uses the movement mesh itself, including both surfaces at
// the same X/Z in the Beach House. All inputs and outputs are in world space.
const grids=new WeakMap(),pitch=.23,dirs=[[0,1],[1,0],[0,-1],[-1,0]];
const d=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z,a.y-b.y);
const point=({x,y,z})=>({x,y,z});
function targets(r,key){
 switch(key){
  case 'door':case 'exit':return [r.exit];
  case 'vault':return [r.vault];
  case 'wardrobe':case 'closet':return [r.closet];
  case 'petbed':case 'bed':return [r.bed];
  case 'shelves':case 'extras':return [r.extrasPoint];
  case 'armor':case 'statue':if(r.armor)return r.armors||[r.armor];
   // A studio has no armor stand. Juniper also accepts a display.
  case 'display':case 'displays':case 'shown':return r.slots||[];
  default:return typeof key==='object'?[key]:[]
 }
}
function reached(r,a,b){
 if(Math.abs(a.y-b.y)>.21)return false;
 const radius=b===r.vault?1.87:b===r.exit?1.43:b===r.extrasPoint?1.55:
  b.standSlot!=null?1.73:b.kind==='frame'?1.73:1.39;
 if(d(a,b)>radius)return false;
 if(r.station24){
  const hit=r.station24(a),kind=b===r.closet?'wardrobe':b===r.bed?'bed':b===r.exit?'door':
   b===r.vault?'vault':b===r.extrasPoint?'extras':b.standSlot!=null?'armor':'display';
  if(hit?.id!==kind||kind==='armor'&&hit.standSlot!==b.standSlot||kind==='display'&&hit.slot!==+b.id)return false
 }
 // Approach a frame or wardrobe from its visible side, never from the
 // neighbouring room. A tap ray can pass beneath the stair railing.
 if((b.kind==='frame'||b===r.closet)&&
    (a.x-b.x)*Math.sin(b.angle)+(a.z-b.z)*Math.cos(b.angle)<.25)return false;
 return !r.fraction||r.fraction({...a,y:a.y+1.33},{...b,y:b.y+(b.center||1.19)},0,true)>.83
}
// Shortcuts must follow the actual floor profile. This preserves waypoints
// at the foot and head of a flight, even on a clear sightline across it.
function clear(r,a,b){
 const n=Math.max(1,Math.ceil(d(a,b)/.07));
 for(let i=1;i<=n;i++){
  const t=i/n,y=a.y+(b.y-a.y)*t;
  const f=r.valid(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t,y);
  if(!f||Math.abs(f[0]-y)>.055)return false
 }
 return true
}
function search(r,c,start,goals){
 const origin=r.spawn,ox=origin.x,oz=origin.z,base=origin.y;
 const queue=[],seen=new Set();
 function add(x,z,prev){
  // Cache by supported floor, not camera or jump height. Stair cells
  // retain their continuous elevation as returned by room.valid().
  const id=(x+128)*512+(z+128)*2+(prev.y-base>=3.35?1:0);
  if(seen.has(id))return;
  let p=c.cells.get(id);
  if(p===undefined){
   const u=ox+pitch*x,v=oz+pitch*z,h=r.valid(u,v,prev.y)?.[0];
   p=h==null?null:{x:u,y:h,z:v};
   c.cells.set(id,p)
  }
  if(!p||Math.abs(p.y-prev.y)>.16||prev===start&&!clear(r,start,p))return;
  seen.add(id);
  queue.push({x,z,p,prev})
 }
 const sx=Math.round((start.x-ox)/pitch),sz=Math.round((start.z-oz)/pitch);
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)add(sx+i,sz+j,start);
 for(let i=0;i<queue.length&&i<22000;i++){
  const {x,z,p}=queue[i];
  if(goals.some(b=>reached(r,p,b))){
   const raw=[p];let prev=queue[i].prev;
   while(prev!==start){raw.push(prev);prev=c.from.get(prev)}
   raw.push(start);raw.reverse();
   const path=[start];
   for(let a=0;a<raw.length-1;){
    let b=a+1;
    while(b+1<raw.length&&clear(r,raw[a],raw[b+1]))b++;
    path.push(raw[b]);a=b
   }
   return path
  }
  c.from.set(p,queue[i].prev);
  for(const [dx,dz] of dirs)add(x+dx,z+dz,p)
 }
 return []
}
export function houseRoute24(room,m,key){
 if(!room?.valid||!room.spawn||!m)return [];
 const goals=targets(room,key).filter(Boolean);
 if(!goals.length)return [];
 const start={x:m.x,z:m.z,y:room.valid(m.x,m.z,m.y)?.[0]};
 if(start.y==null)return [];
 let c=grids.get(room);
 if(!c){c={cells:new Map(),from:new Map()};grids.set(room,c)}
 if(key===c.key&&d(c.start,start)<.09)return c.path.map(point);
 let path;
 if(goals.some(p=>reached(room,start,p)))path=[start];
 else if(key===c.key&&c.path.length>1&&d(c.start,start)<.86){
  let i=1;
  while(i+1<c.path.length&&d(start,c.path[i])<.52&&clear(room,start,c.path[i+1]))i++;
  if(clear(room,start,c.path[i]))path=[start,...c.path.slice(i)]
 }
 if(!path){
  c.from.clear();path=search(room,c,start,goals);c.from.clear()
 }
 Object.assign(c,{key,path,start});
 return path.map(point)
}
