// Only signed-in profiles receive the catalog. Cache entries are scoped
// to the current player and validated against that catalog before display.
let catalog,owner;
async function metadata(who){
 if(!catalog||who!==owner){
  owner=who;
  const pending=(async()=>{
   const {data,error}=await sb.rpc('bw_art_index5165',{});
   if(error||!data||typeof data!=='object')throw Error('Game art unavailable');
   return data
  })();
  catalog=pending;
  pending.catch(()=>{if(catalog===pending)catalog=null})
 }
 return catalog
}
const check=signal=>{if(signal?.aborted)throw new DOMException('Aborted','AbortError')};
async function valid(raw,meta){
 if(raw.byteLength!==meta[0])return false;
 if(!globalThis.crypto?.subtle)return true;
 const digest=await crypto.subtle.digest('SHA-256',raw);
 return [...new Uint8Array(digest)].map(v=>v.toString(16).padStart(2,'0')).join('')===meta[1]
}
export async function playerAsset(key,preview,signal){
 check(signal);
 if(typeof sb==='undefined'&&preview&&['localhost','127.0.0.1'].includes(location.hostname))return fetch(preview,{signal});
 if(typeof sb==='undefined'||!sb?.rpc)throw Error('Player session unavailable');
 const who=typeof ME!=='undefined'&&ME?.id;
 const files=await metadata(who);
 check(signal);
 const meta=Object.hasOwn(files,key)&&files[key];
 if(!Array.isArray(meta)||typeof meta[2]!=='string')throw Error('Unknown game asset');
 const url=new URL('/.boardwalk/assets/'+encodeURIComponent(who)+'/'+key+'?rev='+meta[1],location.origin).href;
 let cache;
 if(who&&globalThis.crypto?.subtle){
  try{
   cache=await caches.open('boardwalk-game-art-v1');
   const res=await cache.match(url);
   if(res){
    const data=await res.arrayBuffer();
    if(await valid(data,meta)){
     check(signal);
     if(typeof ME!=='undefined'&&ME?.id===who)return new Response(data)
    }
    await cache.delete(url)
   }
  }catch{check(signal)}
 }
 check(signal);
 if(who&&ME?.id!==who)throw Error('Player changed');
 const req=sb.rpc('bw_asset',{p_key:meta[2]});
 const {data,error}=await (signal&&req.abortSignal?req.abortSignal(signal):req);
 check(signal);
 if(error||typeof data!=='string'||!data.length)throw Error('Model temporarily unavailable');
 const raw=atob(data),bytes=new Uint8Array(raw.length);
 for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
 if(!await valid(bytes,meta))throw Error('Incomplete asset');
 check(signal);
 if(who&&ME?.id!==who)throw Error('Player changed');
 if(cache)try{await cache.put(url,new Response(bytes))}catch{}
 check(signal);return new Response(bytes)
}
export async function dogPortrait(id){
 const r=await playerAsset('portrait/'+id).catch(()=>playerAsset('dog-'+id+'-5141.webp'));
 const bytes=new Uint8Array(await r.arrayBuffer());
 return 'data:image/webp;base64,'+btoa(String.fromCharCode(...bytes))
}
