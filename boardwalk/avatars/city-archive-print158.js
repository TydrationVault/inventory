// Reuse the original catalogue's dye and artwork, including the anchor
// collection that predates the swatches on the current rail. Keep ink in
// pattern space so folding a sleeve or broadening the wearer cannot move it.
import * as T from '../three.js?v=18a1fb25';
import {fit17,plan17,printCode17} from '../city-gear17.js';
import {displayCity19} from '../retail-fashion19.js';

export function design158(row,slot) {
 const layer={slot,t:[[],[]],e:{}};
 fit17({parts:[layer]},plan17({city17:[{sku:row.sku,color:row.color}]}));
 return layer.city17
}
export function fabric158(mat,row,slot){
 const d=design158(row,slot);
 mat.customProgramCacheKey=()=> 'archived-city-158/'+slot;
 mat.onBeforeCompile=s=>{
  s.uniforms.cityCode={value:new T.Vector2(d.id,d.slot)};
  s.uniforms.cityColor={value:new T.Vector3(...d.color)};
  s.uniforms.cityContrast={value:new T.Vector3(...d.trim)};
  s.uniforms.printOffset={value:new T.Vector3()};
  s.vertexShader='attribute float dye34; varying float printLock34; varying vec3 lay26; uniform vec3 printOffset;\n'+s.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\nlay26=position+printOffset; printLock34=dye34;');
  s.fragmentShader='#define CITY17 1\nvarying float printLock34; varying vec3 lay26;\n'+printCode17+
   s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec3 dye26=sRGBTransferOETF(vec4(diffuseColor.rgb,1.)).rgb;
    vec3 pattern26=cityFabric17(dye26,lay26);
    if(printLock34<.5)diffuseColor.rgb=sRGBTransferEOTF(vec4(pattern26,1.)).rgb;`)
 }
}
export function swatch158(row){
 // Request only this pattern. A set's skirt is graded independently.
 const sample=displayCity19('range36',row.color,{...row,cloth36:true,parts36:{top:row.cut}}).getObjectByProperty('isMesh',true);
 fabric158(sample.material,row,'top');
 return sample
}
