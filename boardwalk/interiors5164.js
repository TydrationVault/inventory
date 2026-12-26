import {playerAsset} from './player-asset.js?v=60cea83301';
// Keep the room and ring furnishing data behind the same authenticated
// asset loader as the villa shells, dog models and staircase.
let bundle;
export async function loadInteriors(signal){
 if(bundle)return;
 const url=new URL('interiors5164.bin',import.meta.url);
 const data=await playerAsset('interiors-5164.bin',url,signal);
 if(!data.ok)throw Error('Room furnishings unavailable.');
 const value=await new Response(data.body.pipeThrough(new DecompressionStream('gzip'))).json();
 signal?.throwIfAborted();
 if(!value.catalog?.[3]||value.models?.length!==3||!value.tiles)throw Error('Missing room furnishings.');
 bundle=value
}
export function interiorArt(){return bundle}
function binary(encoded){
 const bytes=Uint8Array.from(atob(encoded),ch=>ch.charCodeAt(0));
 return new DataView(bytes.buffer)
}
export function furniture(tier,point,face){
 const cache=new Map();
 return function place(key,scale=1){
  let model=cache.get(key);
  if(!model){
   const [p,i,groups]=bundle.catalog[tier][key],positions=binary(p),indices=binary(i),vertices=[],ids=[];
   for(let j=0;j<positions.byteLength;j+=6)vertices.push([0,2,4].map(k=>positions.getInt16(j+k,true)/8192));
   for(let j=0;j<indices.byteLength;j+=2)ids.push(indices.getUint16(j,true));
   model={vertices,ids,groups};cache.set(key,model)
  }
  const {vertices,ids,groups}=model;
  const p=vertices.map(([x,y,z])=>point(x*scale,y*scale,z*scale));
  let j=0;
  for(const [count,color] of groups){
   const end=j+count;
   for(;j<end;j+=3)face(color,p[ids[j]],p[ids[j+1]],p[ids[j+2]])
  }
 }
}
