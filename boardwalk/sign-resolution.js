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
export function signCanvas(w,h,large=false,rows=1,readback=false){
 const c=document.createElement('canvas');
 c.width=large?2048:1024;c.height=(large?512:256)*rows;
 c[print]={width:w,height:h};
 const g=c.getContext('2d',{willReadFrequently:readback});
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
// Above water, let illuminated signs carry through distance haze without
// pushing the fog plane out for the rest of the world. Preserve dive fog.
export function lightThroughHaze(shader,mask='true'){
 shader.fragmentShader=shader.fragmentShader.replace('#include <fog_fragment>',`
  vec3 clearInk=gl_FragColor.rgb;
  #include <fog_fragment>
  #if defined(USE_FOG) && defined(FOG_EXP2)
   if(fogDensity<.01 && ${mask})gl_FragColor.rgb=mix(gl_FragColor.rgb,clearInk,.72);
  #endif`)
}
function litFace(shader){
 // Retain anisotropic mipmaps, with a modest bias for distant letter
 // strokes. Lift bright text without washing out a dark sign backing.
 shader.fragmentShader=shader.fragmentShader
  .replace('#include <map_fragment>',`
   #ifdef USE_MAP
    vec4 signInk=texture2D(map,vMapUv,-.39);
    diffuseColor*=signInk;
   #endif`)
  .replace('#include <opaque_fragment>',`
   #ifdef USE_MAP
    float farInk=smoothstep(9.,48.,1./gl_FragCoord.w);
    float stroke=smoothstep(.06,.5,max(max(signInk.r,signInk.g),signInk.b));
    outgoingLight+=diffuseColor.rgb*stroke*(.15+.56*farInk);
   #endif
   #include <opaque_fragment>`);
 lightThroughHaze(shader)
}
// Give flush posters and decals a small depth preference over the backing.
// Keep normal depth tests so a hand, roof or passing player still occludes
// the ink. Multisample coverage only applies to hard cutout edges.
export function printLayer(mat){
 if(mat.map?.userData.boardwalkSign){
  if(!mat.map.isDataTexture)mat.onBeforeCompile=litFace;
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
