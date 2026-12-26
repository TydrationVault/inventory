// Only cache a known, verified game variant. No source art or account tokens.
// Cache Storage is optional (private browsing, quota, http previews).
const files={
 "interiors-5164.bin":[114662,"add6e3cf0cae031555a4a6fbf248dcde91c53408f756eb89e34734149f01ffc1"],
 "villas-5164.bin":[372134,"2a2c05c79a15712bef998d132ed79f13f7fdb969349f57a85386c21f6ff1cb71"],
 "stairs-5149.bin":[1605,"0a4291a7ce3e082e991527d984afcef32a4deb5d3b0d03bfac3858224a9037bb"],
 "dog-shepherd-5141c.bin": [
  233630,
  "ef86be655be6a67ec8dc0a3fbed59eeb3056e9a29b9c1009546ca946c3b8ee22"
 ],
 "dog-rottweiler-5141.webp": [
  14728,
  "90fc6fffe234651382a0bb67ff138e5ac1383a402af96d12bfa0bc68c38106dd"
 ],
 "dog-frenchie-5141c.bin": [
  199786,
  "1d69e16e539b3619caa191e35492ba1c81d93f6d3fcc1e2a4b51764f90109574"
 ],
 "dog-golden-5141.webp": [
  16716,
  "ff55a14d087cab7db61e7f1f419b677cabc18b032166284d5002c2b2df98058c"
 ],
 "dog-rottweiler-5141c.bin": [
  207514,
  "aa6ac8638c4e438367c42854b71a6746c3e1f85af0d5abfa47604485e7355f4b"
 ],
 "dog-shepherd-5141.webp": [
  15366,
  "29bc4466a7cb3547ced79466f1d719111513f34ef2c3425f69cdb66613f0679d"
 ],
 "homes-5141c.bin": [
  121758,
  "69da33c71c993220368e7506ab24e34cfbf6ef47cc9718085a8f225fd59a8eed"
 ],
 "dog-frenchie-5141.webp": [
  16262,
  "68cceb9a61dc8e376d92524e749b1c9c61e1377ec84832e500bed35cde3821fa"
 ],
 "dog-labrador-5141.webp": [
  15544,
  "007f3976ee39906fa9ee9805643a486edd06be66b84ed1c36bc2d88aa701f862"
 ],
 "dog-labrador-5141c.bin": [
  232128,
  "a80e39c255a336459748849a1ab9bb43ef4d1f6e212d2f9d194fbe9b4984b90d"
 ],
 "dog-golden-5141c.bin": [
  210654,
  "68b866631d3644bc5ad76bfe899700a6deec0116a00382836495e4884082c801"
 ]
};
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
 const meta=files[key],who=typeof ME!=='undefined'&&ME?.id;
 if(!meta)throw Error('Unknown game asset');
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
 const req=sb.rpc('bw_asset',{p_key:key});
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
 const r=await playerAsset('dog-'+id+'-5141.webp');
 const bytes=new Uint8Array(await r.arrayBuffer());
 return 'data:image/webp;base64,'+btoa(String.fromCharCode(...bytes))
}
