// Only catalog identifiers and the two fit flags cross into this worker.
// Both paths run the same last, including the foot panels for open shoes.
import {lasts115} from '../collection115.js?v=bw-fd3f204967bc';
import {draft115} from '../last115.js?v=bw-4831ef590c06';
self.onmessage=async({data:{id,sku,female,far}})=>{
 try{
  const product=lasts115.get(sku);
  let raw;
  if(product.open115){
   const {cityLast}=await import('./open-footwear.js?v=bw-09beb312fc2a');
   raw=cityLast(female?'female':'male',product,far)()
  }
  const {g,grade,points}=draft115(product,female,far,raw);
  const attrs=Object.entries(g.attributes).map(([name,a])=>[name,a.array,a.itemSize]);
  const index=g.index.array;
  // Preserve JS double precision for planted heel and toe contacts.
  const soles=points.map(foot=>{
   const xyz=new Float64Array(foot.length*4);
   let i=0;
   for(const {v,toe} of foot){xyz[i++]=v.x;xyz[i++]=v.y;xyz[i++]=v.z;xyz[i++]=toe}
   return xyz
  });
  self.postMessage({id,attrs,index,grade,soles},[index.buffer,...attrs.map(a=>a[1].buffer),...soles.map(p=>p.buffer)])
 }catch{self.postMessage({id})}
};
