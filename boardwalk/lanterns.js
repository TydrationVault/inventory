import {lightStation} from './ocean-layout.js';
import {batch} from './tackle.js?v=2612271115';
// Retire the five double-headed street lights and the original gateway.
// The lighthouse still has its own optical bloom. All overhead lighting
// belongs to coast-strings and follows the same sun as the rest of town.
export function lightPier(scene,p,idx,uniform){
 const pane=batch(),headings=[];
 const remove=new Uint8Array(p.length/3);
 remove.fill(1,159612,166317);
 remove.fill(1,255207,258372);
 headings.push([lightStation.x,13.05,lightStation.z]);
 for(const p of headings)pane.panel(p,p,p,p,0xff0000);
 const glass=pane.staticMesh(scene,true);glass.name='Lighthouse • beacon glass';glass.userData.headings=headings;
 const mat=glass.material;
 mat.transparent=true;mat.depthWrite=false;mat.forceSinglePass=true;
 mat.onBeforeCompile=shader=>{
  shader.uniforms.night518=uniform.night518;
  shader.vertexShader='varying vec2 aura;varying float halo;uniform float night518;\n'+shader.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
   halo=1.-step(.01,color.g);aura=vec2(0.);
   if(halo>.5){
    int k=gl_VertexID%6;
    aura=vec2(k==0||k==3||k==5?-1.:1.,k==0||k==1||k==3?-1.:1.);
    mvPosition.xy+=aura*night518*(position.y>11.?4.2:1.27);
    gl_Position=projectionMatrix*mvPosition;
   }`);
  shader.fragmentShader='varying vec2 aura;varying float halo;uniform float night518;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   if(halo>.5){
    float d=dot(aura,aura);
    outgoingLight=vec3(1.,.46,.086);
    diffuseColor.a=night518*.50*max(0.,1.-d)/(1.+9.*d);
   }else outgoingLight+=vec3(.51,.22,.085)*night518;
   #include <opaque_fragment>`);
 };
 let j=0;
 for(let i=0;i<idx.length;i+=3){
  if(remove[idx[i]])continue;
  idx[j++]=idx[i];idx[j++]=idx[i+1];idx[j++]=idx[i+2]
 }
 return idx.subarray(0,j)
}
