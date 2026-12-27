// World-space boxes use the same [xmin,xmax,zmin,zmax,ymin,ymax] order as land.js.
// Contact counts as a conflict. A fixture can have several volumes (e.g. the
// canopy, outermost letter frame, stool bases and counter of one building).
export const overlaps=(a,b,p=0)=>a[0]<=b[1]+p&&a[1]>=b[0]-p&&a[2]<=b[3]+p&&a[3]>=b[2]-p&&a[4]<=b[5]+p&&a[5]>=b[4]-p;
export function footprint(x,z,y,w,d,h,yaw=0){
 const c=Math.abs(Math.cos(yaw)),s=Math.abs(Math.sin(yaw)),u=w*c+d*s,v=d*c+w*s;
 return [x-u,x+u,z-v,z+v,y,y+h]
}
export function envelope(boxes){
 const a=[Infinity,-Infinity,Infinity,-Infinity,Infinity,-Infinity];
 for(const b of boxes)for(let i=0;i<6;i+=2){
  a[i]=Math.min(a[i],b[i]);a[i+1]=Math.max(a[i+1],b[i+1])
 }
 return a
}
export function placementGrid(){
 const volumes=new Map();
 function conflict(id,boxes,gap=0){
  for(const box of boxes){
   if(box.length<6||!box.slice(0,6).every(Number.isFinite)||box[0]>box[1]||box[2]>box[3]||box[4]>box[5])throw Error('Invalid bounds: '+id);
   for(const [other,occupied] of volumes){
    if(other!==id&&overlaps(occupied.bounds,box,gap)&&occupied.boxes.some(b=>overlaps(box,b,gap)))return other
   }
  }
  return null
 }
 // Replacing a placement is atomic. Reject the entire move and keep the
 // previous reservation when even one part of the new footprint is blocked.
 function place(id,boxes,gap=0){
  if(conflict(id,boxes,gap)!==null)return false;
  volumes.set(id,{bounds:envelope(boxes),boxes:boxes.map(b=>b.slice(0,6))});return true
 }
 function along(id,at,bounds,limit=5,gap=.13){
  for(let i=0;i<=Math.floor(limit*10);i++){
   for(const dir of i?[1,-1]:[1]){
    const candidate=at(i*dir/10);
    if(candidate&&place(id,bounds(candidate),gap))return candidate
   }
  }
  throw Error('No open railing for '+id)
 }
 return {place,along,conflict,remove:id=>volumes.delete(id)}
}
