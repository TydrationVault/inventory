// Sight distances are in world metres. Keep clipping, shading and the visual
// horizon independent of the playable limits used by rides and swimmers.
export const sightRange=phone=>phone?750:1300;
export const atmosphere=0x9fdff7;
export const hazeDensity=(submerged,scope=false)=>submerged?.063:scope?.0008:.00096;

// Cover the park in light space. One stable projection avoids swimming
// shadows when the camera pans or returns from a telescope. The desktop
// texel footprint is 14.8 cm horizontally, with no per-frame shadow bake.
export function solarBounds(shadow){
 Object.assign(shadow.camera,{left:-152,right:152,top:120,bottom:-120,near:38,far:425});
 shadow.camera.updateProjectionMatrix()
}

// Refine only the breaking strip. Connect its short edges to neighbouring
// deep-water cells with fans so even a moving swell cannot split a seam.
// One static grid, one ocean draw and 16-bit indices on both devices.
export function oceanGrid(T){
 const xyz=[],idx=[];
 const col=i=>{const u=(i-97)/96;return i===0?-1650:i===194?1650:116*u+194*u**9};
 const left=56,right=101;
 function row(y,lo=0,hi=194){
  const base=xyz.length/3-lo;
  for(let i=lo;i<=hi;i++)xyz.push(col(i),y,0);
  return base
 }
 function strip(a,b,lo,hi){
  for(let i=lo;i<hi;i++)idx.push(a+i,b+i,a+i+1,b+i,b+i+1,a+i+1)
 }
 let prevY=145,prev=row(prevY);
 for(let j=1;j<=117;j++){
  const v=j/116;
  const y=j===117?-1447:145-(66*v+71*v*v+153*v**9);
  const next=row(y),n=prevY>83?Math.ceil((prevY-y)/.235):1;
  if(n===1)strip(prev,next,0,194);
  else{
   strip(prev,next,0,left-1);strip(prev,next,right+1,194);
   let a=prev;
   for(let k=1;k<=n;k++){
    const b=k===n?next:row(prevY+(y-prevY)*k/n,left,right);
    strip(a,b,left,right);
    idx.push(prev+left-1,b+left,a+left,a+right,b+right,prev+right+1);
    a=b
   }
   idx.push(prev+left-1,next+left-1,next+left,next+right,next+right+1,prev+right+1)
  }
  prevY=y;prev=next
 }
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(xyz),3));
 geometry.setIndex(idx);
 return geometry
}
