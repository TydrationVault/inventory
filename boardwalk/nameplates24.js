// Each scene owns its anchors. The models may finish loading before or
// after guidance starts. Do not retain their skeletons across a rejoin.
import * as T from './three.js?v=18a1fb25';
const heads=new WeakMap();
export function bindHead24(scene,id,pose){
 let index=heads.get(scene);
 if(!index){index=Object.create(null);heads.set(scene,index)}
 index[id]=pose
}
export function head24(scene,id,out){return heads.get(scene)?.[id]?.(out)}
export function plate24(root,paint,caption,w,h){
 const texture=new T.CanvasTexture(paint(caption,w,h));texture.colorSpace=T.SRGBColorSpace;
 const mat=new T.MeshBasicMaterial({map:texture,transparent:true,alphaTest:.1,depthWrite:false,toneMapped:false,fog:false});
 const plate=new T.Mesh(new T.PlaneGeometry(w,h),mat);
 plate.name='Quest name • '+caption;plate.visible=false;plate.renderOrder=804;
 plate.userData.w24=w;plate.userData.h24=h;root.add(plate);
 return plate
}
// Both name and quest icon move along the camera's actual vertical axis.
// This keeps the gap above the hair even in pitched or overhead views.
export function lift24(p,cam,by){
 const e=cam.matrixWorld.elements;
 p.x+=e[4]*by;p.y+=e[5]*by;p.z+=e[6]*by
}
export function face24(plate,head,cam,range){
 const {w24:w,h24:h}=plate.userData;
 const m=cam.matrixWorldInverse.elements;
 const d=-(m[2]*head.x+m[6]*head.y+m[10]*head.z+m[14]);
 if(d<=.45||d>=range)return false;
 const H=cam.userData.viewportHeight18||globalThis.innerHeight||720;
 const perPixel=2*d/(H*cam.projectionMatrix.elements[5]);
 const max=Math.min(196,H*cam.aspect*.46);
 const scale=Math.min(max*perPixel/w,Math.max(.82,Math.min(24,max*h/w)*perPixel/h));
 plate.scale.setScalar(scale);
 plate.position.copy(head);
 lift24(plate.position,cam,.14+h*scale*.5+3*perPixel);
 plate.quaternion.copy(cam.quaternion);
 return true
}
