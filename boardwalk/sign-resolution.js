// Printed surfaces only. Keep photographic, room, avatar and film textures
// on their own budgets. Logical layout coordinates match the physical board.
// The canvas transform rasterizes the original strokes at full resolution.
import * as T from './three.js?v=18a1fb25';
const LinearFilter=new T.Texture().magFilter;
const print=Symbol.for('boardwalk.sign');
let maxAnisotropy=1;
export function signRenderer(renderer){
 maxAnisotropy=Math.max(1,renderer.capabilities.getMaxAnisotropy())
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
 t.minFilter=t.magFilter=LinearFilter;
 t.anisotropy=maxAnisotropy;
 t.generateMipmaps=false;
 t.userData.boardwalkSign=true;
 return t
}
export function printSettings(t){
 if(t.image?.[print])signTexture(t);
 return t
}
