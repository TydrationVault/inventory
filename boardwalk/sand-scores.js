// Identity travels with the entry ID. Never associate a head with a place
// number or a user-provided image URL when the scores change.
const photos=new Map();
export function liveRows(data){
 if(!data?.on||!Array.isArray(data.standings))return [];
 const gallery=new Map(data.entries.map(item=>[item.id,item]));
 return data.standings.filter(s=>gallery.has(s.id)).map(s=>({...gallery.get(s.id),...s}))
}
export function votes(n){return n.toLocaleString()+(n===1?' vote':' votes')}
export async function portrait(row,size=144){
 const key=JSON.stringify([row.avatar,row.wear,size]);
 if(photos.has(key))return photos.get(key);
 const job=(async()=>{
  const avatar=typeof avFix==='function'?avFix(row.avatar):{};
  avatar.wear=row.wear||{};
  async function load(url){
   if(!url)return null;
   const img=new Image();img.src=url;await img.decode();return img
  }
  try{
   if(typeof AV3D!=='undefined'){
    const url=AV3D.photoNow(avatar,size)||await AV3D.photo(avatar,size);
    if(url)return await load(url)
   }
  }catch{}
  // The account's drawn portrait is also available on devices without WebGL.
  if(typeof avatarSVG==='function')return load('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(avatarSVG(avatar,{head:true})));
  return null
 })().catch(()=>null);
 photos.set(key,job);
 if(photos.size>48)photos.delete(photos.keys().next().value);
 return job
}
export function drawFace(ctx,x,y,r,row,img){
 ctx.save();
 ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fillStyle='#246579';ctx.fill();
 ctx.strokeStyle=row.rank===1?'#ffdf8a':'#74cbc4';ctx.lineWidth=Math.max(2,r*.06);ctx.stroke();ctx.clip();
 if(img)ctx.drawImage(img,x-r,y-r,2*r,2*r);
 else{
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff6d5';
  ctx.font='bold '+r+'px Arial';ctx.fillText(Array.from(row.username||'?')[0].toUpperCase(),x,y+r*.05,r*1.5)
 }
 ctx.restore()
}
