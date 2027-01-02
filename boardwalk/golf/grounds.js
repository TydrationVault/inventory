import {T,mesh} from './craft.js'
import {chart} from './plaques.js'
import {greens} from './holes.js'
// Static landscape batches use the exact authored geometry and UVs, compressed in advance.
export async function readGarden(signal){
 if(!globalThis.DecompressionStream)return null
 try{
  // Cacheable parts, one gzip stream. Retry only the interrupted request.
  async function chunk(file,expected){
   for(let attempt=0;attempt<2;attempt++){
    try{
     const res=await fetch(new URL(file,import.meta.url),{signal,cache:attempt?'reload':'default'})
     if(!res.ok)throw Error('Course data unavailable')
     const data=await res.blob()
     if(data.size!==expected)throw Error('Incomplete course data')
     return data
    }catch(err){
     if(signal?.aborted||attempt)throw err
     await new Promise(resolve=>setTimeout(resolve,300))
     signal?.throwIfAborted()
    }
   }
  }
  const parts=await Promise.all([chunk('./park151-a.bin',6473512),chunk('./park151-b.bin',6473512),chunk('./park151-c.bin',6473513)])
  const raw=await new Response(new Blob(parts).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  const header=new DataView(raw).getUint32(0,true),len=header&0x7fffffff
  // Exact integer deltas on separate byte planes. Convert once, in place,
  // without rounding the floats, changing the mesh or reducing texture size.
  let scratch=new Uint8Array(0)
  const restore=(type,a,off)=>{
   const stride=a.size,count=a.n/stride,w=type.BYTES_PER_ELEMENT,width=w*stride
   const bytes=new Uint8Array(raw,off,w*a.n)
   if(scratch.length<bytes.length)scratch=new Uint8Array(bytes.length)
   scratch.set(bytes)
   for(let plane=0;plane<width;plane++){
    for(let i=plane,j=plane*count;i<bytes.length;i+=width)bytes[i]=scratch[j++]
   }
   const words=w===4?new Uint32Array(raw,off,a.n):new Uint16Array(raw,off,a.n)
   for(let i=stride;i<words.length;i++)words[i]+=words[i-stride]
  }
  const desc=JSON.parse(new TextDecoder().decode(new Uint8Array(raw,4,len)))
  let off=4+Math.ceil(len/4)*4
  const result=[];result.lanes=new Map
  const labels=new Map();let slice=performance.now()
  for(const part of desc){
   if(performance.now()-slice>4){await new Promise(r=>setTimeout(r,0));slice=performance.now();signal?.throwIfAborted()}
   const geo=new T.BufferGeometry()
   for(const a of part.attributes){
    const Type={Float32Array,Uint16Array,Uint32Array}[a.type]
    if(header>>>31)restore(Type,a,off)
    const arr=new Type(raw,off,a.n);off+=arr.byteLength
    const attr=new T.BufferAttribute(arr,a.size)
    if(a.name==='index')geo.setIndex(attr);else geo.setAttribute(a.name,attr)
   }
   off=Math.ceil(off/4)*4
   let map=null
   if(part.reuse!==undefined)map=labels.get(part.reuse)
   // The park151 textures predate the corrected contact outlines.
   else if(part.chart&&[3,5,8,14,16,17].includes(part.id)&&globalThis.document){
    map=chart(greens[part.id-1]);labels.set(part.textureId,map)
   }
   else if(part.png){const img=new Image;img.src=part.png;await img.decode()
    map=new T.Texture(img);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;map.needsUpdate=true;labels.set(part.textureId,map)}
   const props={side:part.d,vertexColors:!!geo.attributes.color,map}
   const material=part.k?null:part.b?new T.MeshBasicMaterial(props):new T.MeshStandardMaterial({...props,roughness:part.r,metalness:part.mt})
   if(part.chart&&map)Object.assign(material,{emissiveMap:map,emissive:new T.Color(0xf8d39b),emissiveIntensity:.37,bumpMap:map,bumpScale:.0012})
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
