import {celestial26} from './starlight26.js';
import {printCode17} from './city-gear17.js';
// The game, guides and visitors share the 28-joint rig. Keep the authored
// hand poses, outfit tints, sockets and premium designs in the same draw.
import * as T from './three.js?v=18a1fb25';
import {MeshStandardMaterial} from './coast-pbr.js';
import {avatarFinish} from './coast-atlas.js';

// Skin normals are rebuilt along with the shared topology, before
// wardrobe masks, fit, grips and the two render paths split.
export const coastProfile=body=>body;

export const fabric18=`
   float hem=tailorRest.y+.011*sin(tailorRest.x*21.+tailorRest.z*6.);
   float crease=sin(hem*104.+46.*tailorRest.z)*sin(39.*hem-11.*tailorRest.x);
   float waist=smoothstep(.83,.97,hem)*(1.-smoothstep(1.1,1.268,hem));
   // A dark garment still reflects the sky in its weave, hem and
   // stitched side seams. Keep the underlying dye and printed motifs.
   float dark=1.-smoothstep(.055,.37,max(pigment.r,max(pigment.g,pigment.b)));
   pigment+=vec3(.055,.069,.091)*dark*(.59+.41*clamp(dye.r,0.,1.));
   float stitch=1.-smoothstep(.001,.003,abs(tailorRest.z-.005));
   float side=smoothstep(.112,.159,abs(tailorRest.x));
   float seam=stitch*side*step(.48,tailorRest.y)*step(tailorRest.y,1.33);
   float edge18=1.-smoothstep(.001,.0029,abs(hem-.981));
   pigment+=vec3(.036,.041,.05)*max(seam,.7*edge18);
   pigment*=1.+crease*(.021+.046*waist);
`;
const surfaceCode=printCode17+celestial26+`
uniform sampler2D clothPalette;
uniform vec4 clothTile;
uniform vec3 base, accent;
uniform float complexion;
#ifdef VAULT_DYE21
 uniform vec3 vaultDye21;
 vec3 vaultFabric21(vec3 src,vec3 ink){
 float value=max(src.r,max(src.g,src.b));
 float luma=dot(src,vec3(.26,.59,.15));
 float trim=smoothstep(.54,.96,value);
 vec3 cloth=ink*(.73+.58*luma)+vec3(.042*luma);
 return mix(cloth,src,.72*trim);
}
#endif
varying vec3 tailorRest;
`;
const tintCode=`
 // Wardrobe palettes store the dye channel in alpha. Keep the second UV
 // island of jacket linings separate, then convert the result to linear.
 vec2 coord=vec2(vMapUv.x>1.5?vMapUv.x-2.:vMapUv.x,vMapUv.y);
 vec4 dye=texture2D(map,coord);
 vec3 dyeTone=dye.a>.74?base:dye.a>.37?accent:vec3(1.);
 vec3 pigment=vMapUv.x>1.5?lining516*mix(vec3(1.),dye.rgb,.68):dye.rgb*dyeTone;
 #ifdef VAULT_DYE21
   if(vMapUv.x<=1.5)pigment=vaultFabric21(pigment,vaultDye21);
 #endif
 #ifdef STAR_CAPE26
   // Join the separately painted rows of the train with one gradient.
   if(coord.y<.45){
    float fall=1.-smoothstep(-1.08,.14,tailorRest.y);
    #ifdef VAULT_DYE21
     pigment=vaultDye21*(.62+.38*fall);
    #else
     pigment=mix(vec3(.052,.057,.209),vec3(.208,.128,.486),fall);
    #endif
   }
 #endif
 // A second mapping stays in bind space. Flattened swatch UVs are still
 // used for logos and dye, but the fabric runs across the whole garment.
 #ifdef CITY17
   if(dye.a>.74 && vMapUv.x<=1.5)pigment=cityFabric17(pigment,tailorRest);
 #endif
 vec2 weave=vec2(tailorRest.x+.67*tailorRest.z,tailorRest.y-.23*tailorRest.z);
 // Mirror tiles so derivatives and atlas mip levels stay continuous at joins.
 weave=1.-abs(2.*fract(.5*(weave*vec2(1.44,1.81)+vec2(.51,.135)))-1.);
 vec2 atTile=clothTile.xy+clothTile.zw*weave;
 vec3 fibres=texture2D(clothPalette,atTile).rgb;
 vec3 finish=texture2D(roughnessMap,atTile).rgb;
 #ifdef WEAVE
${fabric18}
 #endif
 #ifdef STARS26
  float trimWeight=trim26(coord,dye.rgb,tailorRest);
 #endif
 vec3 clothTint=mix(vec3(1.),fibres,complexion>.5?.43:.54);
 #ifdef VELVET659
  float nap=sin(2180.*tailorRest.y+183.*tailorRest.x)*sin(3600.*tailorRest.x-611.*tailorRest.z);
  float brush=sin(21.*tailorRest.y+15.*tailorRest.z+.8*sin(27.*tailorRest.x));
  clothTint=vec3(.91+.046*brush+.027*nap);
 #endif
 diffuseColor.rgb=sRGBTransferEOTF(vec4(pigment,1.)).rgb*clothTint*mix(1.134,1.041,complexion);
`;
const edgeCode=`
 // Diffuse bounce on the shadow side of skin, soft grazing light on
 // cotton and a tight highlight on frames. PBR lighting still provides
 // the key, hemisphere, lanterns and shadow response at any time of day.
 float facing=clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.);
 float edge=1.-facing;
 outgoingLight+=diffuseColor.rgb*(.067+.136*edge*edge);
 #ifdef WEAVE
 outgoingLight+=vec3(.017,.023,.031)*edge*edge*(.61+.39*max(normal.y,0.));
 #endif
 outgoingLight+=complexion*diffuseColor.rgb*vec3(.109,.052,.043)*edge;
 #ifdef STARS26
 outgoingLight=prestige26(outgoingLight,pigment,coord,tailorRest,normal,normalize(vViewPosition),trimWeight);
 #else
 outgoingLight+=enamel516(vec3(0.),pigment,coord,normal)*.63;
 #endif
 #ifdef VELVET659
  float fleece=pow(edge,1.8)*(.18+.05*brush)+.035*(1.-facing);
  outgoingLight+=fleece*vec3(.37,.096,.225)*(max(.12,pigment.r)+.35);
 #endif
`;

export function coastOutfit(slot,texture,defines,side,uniforms,pose,ornament){
 const atlas=avatarFinish();
 const skin=slot==='body'||slot==='face/skull'||slot==='face/closed';
 const metal=['neck','watch','earrings','head'].includes(slot);
 const eye=slot==='glasses'||slot==='face/eyes';
 const tile=skin?'skin':metal?'metal':eye?'glass':slot==='shoes'?'rubber':'fabric';
 const material=new MeshStandardMaterial({
  map:texture,bumpMap:atlas.material.bumpMap,roughnessMap:atlas.material.roughnessMap,
  bumpScale:skin?.0008:.0018,side,roughness:skin?.84:metal?.44:eye?.3:slot==='hair'?.62:.89,
  metalness:metal?.54:slot==='glasses'?.18:0
 });
 material.name='Coastal wardrobe • '+slot;
 Object.assign(material.defines,defines);
 material.defaultAttributeValues={motion516:[0,0,0,0]};
 // Only the private dye texture is installed as material.map. The
 // shared finishes are uniforms, outside outfit/preview disposal paths.
 material.uniforms=Object.assign(uniforms,{
  clothPalette:{value:atlas.material.map},
  clothTile:{value:new Float32Array(atlas.tiles.get(tile))},complexion:{value:skin?1:0}
 });
 material.onBeforeCompile=program=>{
  Object.assign(program.uniforms,material.uniforms);
  program.vertexShader=program.vertexShader
   .replace('void main() {',pose+'\nvarying vec3 tailorRest;\nvoid main() {')
   .replace('#include <beginnormal_vertex>',`
    vec3 rigPoint, objectNormal;
    coastalPose(rigPoint,objectNormal);
    tailorRest=position;
   `)
   .replace('#include <begin_vertex>','vec3 transformed=rigPoint;')
   .replace('#include <project_vertex>','#include <project_vertex>\ngl_Position.z+=projectionMatrix[3][2]*bias/gl_Position.w;');
  program.fragmentShader=program.fragmentShader
   .replace('void main() {',ornament+surfaceCode+'\nvoid main() {')
   .replace('#include <map_fragment>',tintCode)
   .replace('#include <roughnessmap_fragment>',`
    float roughnessFactor=clamp(roughness+(finish.g-.7)*.356,.22,1.);
    #ifdef STARS26
      roughnessFactor=mix(roughnessFactor*.84,.24,trimWeight);
    #endif
   `)
   // The packing is R = microrelief, G = textile roughness. Differentiate
   // the sampled height in the same coordinates used for the woven dye.
   .replace('#include <normal_fragment_maps>',`
    #ifdef USE_BUMPMAP
     vec2 gradient=vec2(dFdx(finish.r),dFdy(finish.r))*bumpScale;
     // Suppress atlas wrap discontinuities at the seams.
     vec2 tileGrad=abs(dFdx(weave))+abs(dFdy(weave));
     gradient*=1.-smoothstep(.18,.5,max(tileGrad.x,tileGrad.y));
     normal=perturbNormalArb(-vViewPosition,normal,gradient,faceDirection);
    #endif
   `)
   .replace('#include <metalnessmap_fragment>',`
    #include <metalnessmap_fragment>
    metalnessFactor=max(metalnessFactor,metalness*(.68+.69*finish.b));
    #ifdef STARS26
      metalnessFactor=mix(metalnessFactor,.69,trimWeight);
    #endif
   `)
   .replace('#include <opaque_fragment>',edgeCode+'\n#include <opaque_fragment>');
 };
 material.customProgramCacheKey=()=>'coastal-avatar-18';
 return material;
}

function beforeShadow(renderer,object,camera,light,geometry){
 // The static sun bake must not leave a ghost where a player once stood.
 if(!renderer.shadowMap.autoUpdate){
  this.userData.frozenCount=geometry.drawRange.count;
  geometry.drawRange.count=0;
 }
}
function afterShadow(renderer,object,camera,light,geometry){
 if(this.userData.frozenCount!==undefined){
  geometry.drawRange.count=this.userData.frozenCount;
  this.userData.frozenCount=undefined;
 }
}
export function castOutfit(mesh,pose){
 mesh.castShadow=mesh.receiveShadow=true;
 mesh.onBeforeShadow=beforeShadow;
 mesh.onAfterShadow=afterShadow;
 // A standard depth pass only knows Three's skinning attributes. Use
 // the same fitted vertex function as the colour pass for our own rig.
 const mat=mesh.material;
 if(!mat.defines.FLEX&&!mesh.geometry.attributes.motion516)return;
 const shadow=new T.ShaderMaterial({
  uniforms:mat.uniforms,defines:mat.defines,
  vertexShader:pose+`
    void main(){
     vec3 p,n;coastalPose(p,n);
     gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    }`,
  fragmentShader:`
   #include <packing>
   void main(){gl_FragColor=packDepthToRGBA(gl_FragCoord.z);}`
 });
 shadow.defaultAttributeValues.motion516=[0,0,0,0];
 mesh.customDepthMaterial=shadow;
 mat.addEventListener('dispose',()=>shadow.dispose());
}

// Reuse a guide's circle or the player's existing contact plane. Their
// owners retain visibility, jump height and vehicle shadow transforms.
function feetMaterial(){
 const left={value:new T.Vector3()},right={value:new T.Vector3()};
 const material=new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms:{left,right},
  vertexShader:`varying vec2 point;
   void main(){point=position.xy*vec2(1.,-1.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 point;
   uniform vec3 left,right;
   float footprint(vec3 p){
    vec2 d=(point-p.xy)*vec2(7.7,4.75);
    return (1.-smoothstep(.07,1.,dot(d,d)))*p.z;
   }
   void main(){
    float pool=1.-smoothstep(.04,.45,length(point*vec2(1.,1.42)));
    gl_FragColor=vec4(.067,.051,.065,.245*pool+.265*max(footprint(left),footprint(right)));
   }`
 });
 material.userData.footContact=true;
 return material;
}
export function groundContact(group,v,r){
 let parent,spot,own=false;
 const bind=()=>{
  parent=group.parent;
  if(!parent||parent.isScene){if(own)spot.visible=false;return;}
  if(own)return;
  spot=parent.children.find(o=>o.isMesh&&o.material?.transparent&&!o.material?.depthWrite&&
    !o.material.map&&Math.abs(o.rotation.x+Math.PI*.5)<.01&&Math.abs(o.position.y)<.12&&
    ['PlaneGeometry','CircleGeometry'].includes(o.geometry.type)&&
    (o.geometry.parameters.width||o.geometry.parameters.radius*2)<1.5);
  if(spot){
   if(!spot.material.userData.footContact){
    spot.material.dispose();
    spot.material=feetMaterial();
   }
  }else if(!own){
   spot=new T.Mesh(new T.PlaneGeometry(.98,.69),feetMaterial());
   spot.name='Coastal foot contact';
   spot.rotation.x=-Math.PI/2;group.add(spot);own=true;
  }
 };
 return (water,ride,air)=>{
  if(group.parent!==parent)bind();
  if(!spot||!parent||parent.isScene)return;
  const active=!water&&!ride&&!air?.flying&&Math.abs(group.rotation.x)<.2&&Math.abs(parent?.rotation.x||0)<.2;
  const {left,right}=spot.material.uniforms;
  if(own){
   spot.visible=active;
   if(!active)return;
   spot.position.y=(.018-group.position.y)/group.scale.y;
  }
  const W=v.W;
  for(let i=0;i<2;i++){
   const o=16*(i?r.i.RightFoot:r.i.LeftFoot);
   const x=(W[o+12]+.047*W[o+8])*(own?1:group.scale.x);
   const z=(W[o+14]+.047*W[o+10])*(own?1:group.scale.z);
   const strength=active?Math.max(0,Math.min(1,(.252-W[o+13])*7.1)):0;
   (i?right:left).value.set(x,z,strength);
  }
 };
}
