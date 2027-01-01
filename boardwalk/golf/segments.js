import {T,V} from './craft.js'
// The Boardwalk's tree-shaken renderer does not include Raycaster.
// Clip one camera segment against current local-space triangles, including rotated blades.
const inv=new T.Matrix4(),o=V(),d=V(),a=V(),b=V(),c=V(),u=V(),v=V(),w=V(),p=V(),q=V(),A=V(),B=V()
function crosses(box,k){
 let start=0,end=k
 for(let axis of ['x','y','z']){
  if(Math.abs(d[axis])<1e-9){
   if(o[axis]<box.min[axis]||o[axis]>box.max[axis])return false
  }else{
   const l=(box.min[axis]-o[axis])/d[axis],r=(box.max[axis]-o[axis])/d[axis]
   start=Math.max(start,Math.min(l,r));end=Math.min(end,Math.max(l,r))
   if(end<start)return false
  }
 }
 return true
}
export function clearance(root,obstacles,target,eye){
 obstacles.updateWorldMatrix(true,true);A.copy(target).applyMatrix4(root.matrixWorld);B.copy(eye).applyMatrix4(root.matrixWorld)
 const length=A.distanceTo(B)
 if(length<.08)return length
 let nearest=1
 obstacles.traverse(obj=>{
  if(!obj.isMesh||!obj.visible||!obj.geometry?.attributes.position)return
  inv.copy(obj.matrixWorld).invert();o.copy(A).applyMatrix4(inv);d.copy(B).applyMatrix4(inv).sub(o)
  let g=obj.geometry;if(!g.boundingBox)g.computeBoundingBox()
  if(!crosses(g.boundingBox,nearest))return
  const pts=g.attributes.position,I=g.index?.array,N=I?I.length:pts.count
  for(let i=0;i<N;i+=3){
   a.fromBufferAttribute(pts,I?I[i]:i);b.fromBufferAttribute(pts,I?I[i+1]:i+1);c.fromBufferAttribute(pts,I?I[i+2]:i+2)
   u.subVectors(b,a);v.subVectors(c,a);p.crossVectors(d,v)
   const det=u.dot(p);if(Math.abs(det)<1e-10)continue
   w.subVectors(o,a);const x=w.dot(p)/det;if(x<0||x>1)continue
   q.crossVectors(w,u);const y=d.dot(q)/det;if(y<0||x+y>1)continue
   const t=v.dot(q)/det;if(t>.04/length&&t<nearest)nearest=t
  }
 })
 return nearest*length
}
