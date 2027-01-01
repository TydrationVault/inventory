import {T,mesh} from './craft.js'
// Static landscape batches use the exact authored geometry and UVs, compressed in advance.
export async function readGarden(signal){
 if(!globalThis.DecompressionStream)return null
 try{
  const resp=await fetch(new URL('./park143.bin',import.meta.url),{signal})
  if(!resp.ok)return null
  const bytes=await resp.arrayBuffer()
  const raw=new Uint8Array(bytes)[0]===31?await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():bytes
  const len=new DataView(raw).getUint32(0,true)
  const desc=JSON.parse(new TextDecoder().decode(new Uint8Array(raw,4,len)))
  let off=4+Math.ceil(len/4)*4
  const result=[];result.lanes=new Map
  const labels=new Map();let slice=performance.now()
  for(const part of desc){
   if(performance.now()-slice>4){await new Promise(r=>setTimeout(r,0));slice=performance.now();signal?.throwIfAborted()}
   const geo=new T.BufferGeometry()
   for(const a of part.attributes){
    const Type={Float32Array,Uint16Array,Uint32Array}[a.type]
    const arr=new Type(raw,off,a.n);off+=arr.byteLength
    const attr=new T.BufferAttribute(arr,a.size)
    if(a.name==='index')geo.setIndex(attr);else geo.setAttribute(a.name,attr)
   }
   off=Math.ceil(off/4)*4
   let map=null
   if(part.png&&labels.has(part.png))map=labels.get(part.png)
   else if(part.png){const img=new Image;img.src=part.png;await img.decode()
    map=new T.Texture(img);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;map.needsUpdate=true;labels.set(part.png,map)}
   const props={side:part.d,vertexColors:!!geo.attributes.color,map}
   const material=part.k?null:part.b?new T.MeshBasicMaterial(props):new T.MeshStandardMaterial({...props,roughness:part.r,metalness:part.mt})
   const load=(root,tile)=>{
    const mat=material||tile(part.k)
    const obj=mesh(root,geo,mat)
    if(map)obj.castShadow=false
    return obj
   }
   if(!part.id)result.push(load)
   else{
    if(!result.lanes.has(part.id))result.lanes.set(part.id,{base:[],model:[]})
    result.lanes.get(part.id)[part.obstacle?'model':'base'].push(load)
   }
  }
  return off===raw.byteLength?result:null
 }catch{return null}
}
