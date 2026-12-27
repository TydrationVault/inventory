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

// Preserve the fine original water cells exactly. Only the two outside
// columns and the last row stretch as far as the horizon. Both handsets and
// desktop keep one continuous water draw and the same wave simulation.
export function oceanGrid(T){
 const geometry=new T.PlaneGeometry(620,290,194,117);
 const p=geometry.attributes.position;
 for(let j=0;j<=117;j++){
  const v=j/116;
  const y=j===117?-1447:145-(66*v+71*v*v+153*v**9);
  for(let i=0;i<=194;i++){
   const u=(i-97)/96;
   const x=i===0?-1650:i===194?1650:116*u+194*u**9;
   p.setXY(j*195+i,x,y)
  }
 }
 return geometry
}
