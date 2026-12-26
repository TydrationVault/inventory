// Source packs never go to Pages. Local previews without a session use the
// separate, private test fixtures. Website builds require a signed-in account.
export async function playerAsset(key,preview,signal){
 if(typeof sb==='undefined'&&['localhost','127.0.0.1'].includes(location.hostname))return fetch(preview,{signal});
 if(typeof sb==='undefined'||!sb?.rpc)throw Error('Player session unavailable');
 const req=sb.rpc('bw_asset',{p_key:key});
 const {data,error}=await (signal&&req.abortSignal?req.abortSignal(signal):req);
 if(signal?.aborted)throw new DOMException('Aborted','AbortError');
 if(error||typeof data!=='string'||!data.length)throw Error('Model temporarily unavailable');
 const raw=atob(data),bytes=new Uint8Array(raw.length);
 for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
 return new Response(bytes)
}
