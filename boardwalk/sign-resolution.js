// Only printed surfaces use maximum anisotropy. The small Three build omits
// named filter constants, so read Three's own trilinear and linear defaults.
import * as T from './three.js?v=18a1fb25';
const {minFilter:trilinear,magFilter:linear}=new T.Texture();
const print=Symbol.for('boardwalk.sign');
let maxAnisotropy=1,coverage=false;
export function signRenderer(renderer){
 maxAnisotropy=Math.max(1,renderer.capabilities.getMaxAnisotropy());
 const gl=renderer.getContext?.();
 coverage=!!gl?.getContextAttributes()?.antialias;
}
export function signCanvas(w,h,large=false,rows=1){
 const c=document.createElement('canvas');
 c.width=large?2048:1024;c.height=(large?512:256)*rows;
 c[print]={width:w,height:h};
 const g=c.getContext('2d');
 if(g)g.setTransform(c.width/w,0,0,c.height/h,0,0);
 return c
}
export function signSize(c){return c[print]||c}
export function signTexture(t){
 t.minFilter=trilinear;t.magFilter=linear;
 t.anisotropy=maxAnisotropy;
 t.generateMipmaps=true;
 t.userData.boardwalkSign=true;
 return t
}
// Give flush posters and decals a small depth preference over the backing.
// Keep normal depth tests so a hand, roof or passing player still occludes
// the ink. Multisample coverage only applies to hard cutout edges.
export function printLayer(mat){
 if(mat.map?.userData.boardwalkSign){
  mat.polygonOffset=true;
  mat.polygonOffsetFactor=-.22;
  mat.polygonOffsetUnits=-1;
  if(coverage&&mat.alphaTest>0&&!mat.transparent)mat.alphaToCoverage=true
 }
 return mat
}
export function printSettings(t){
 if(t.userData.boardwalkSign||t.image?.[print])signTexture(t);
 return t
}
