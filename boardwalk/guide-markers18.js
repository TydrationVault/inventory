// Only apply this to dedicated navigation geometry, never the scenery
// it points at. Draw in the transparent pass after surf, rails and signs.
export function markerLayer(node,order=820){
 node.traverse(o=>{
  o.renderOrder=order;
  if(!o.isMesh)return;
  o.castShadow=o.receiveShadow=false;
  const mat=o.material;
  mat.transparent=true;
  mat.depthWrite=mat.depthTest=mat.fog=false;
  mat.forceSinglePass=true
 });
 return node
}

// Screen width in CSS pixels is proportional to the projection's vertical
// focal length divided by camera-space depth. Use that depth, not player
// distance: zooming or rotating the camera must not shrink a cue to a dot.
export function markerScale(cam,p,width,min=25,max=52){
 const e=cam?.matrixWorldInverse?.elements,f=cam?.projectionMatrix?.elements[5];
 if(!e||!f)return 1;
 const depth=-(e[2]*p.x+e[6]*p.y+e[10]*p.z+e[14]);
 const worldPerPixel=2*Math.max(.05,depth)/(f*(cam.userData?.viewportHeight18||globalThis.innerHeight||720));
 const factor=worldPerPixel/width;
 return Math.max(min*factor,Math.min(1,max*factor))
}

export function faceMarker(node,cam,width,min,max){
 const size=markerScale(cam,node.position,width,min,max);
 if(cam?.quaternion)node.quaternion.copy(cam.quaternion);
 node.scale.setScalar(size);
 return size
}
