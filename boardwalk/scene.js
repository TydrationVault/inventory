import {alleys as golfAlleys,rows as golfRows,walkAxis,aisleAxis} from './golf/promenade145.js';
import {center as golfCenter,desk as golfDesk} from './golf/holes.js';
import {park141} from './volley-park141.js';
import {fishingT} from './fishing-pier25.js';
import {shoreDepth,shelfLength} from './shore-depth20.js';
import {atmosphere,hazeDensity,oceanGrid,solarBounds} from './horizon16.js';
import {sunlight,sky15} from './sky15.js';
export {sun518} from './sky15.js';
import {omitFlatBeach,buildBeach,waterPrint,foamPrint65,swash,sandBottom} from './coast-tide.js';
import {lightStation} from './ocean-layout.js';
import {buildBackdrop676,coastGLSL676} from './backdrop676.js';
import {guardScene} from './site-plan.js';
import {coastalNeon} from './coast-neon.js';
import {buildRest} from './coast-rest.js';
import {buildAmenities} from './coast-amenities.js';
import {buildPromenade} from './coast-promenade.js';
import {attachLaser} from './coast-laser.js';
import {attachCarnival} from './coast-fair.js';
import {buildCounters} from './coast-counters.js';
import {InstancedMesh as TorchInstances688} from './coast-instances.js';
import {pathLamps,pathStuds} from './hub-layout.js';
import {marinaX,fingers} from './fishing-route5166.js?v=18cdd21ccb';
import {pierPlan,trainerDeck,wheelStand,itemWheelStand,vaultCenter,popStand} from './layout.js?v=0728212e06';
import {buildLighthouse} from './coast-lighthouse.js';
import {buildPier} from './coast-pier.js';
import {mobile} from './coast-performance.js';
import {buildTiki} from './coast-tiki.js';
import {buildSchool} from './coast-school.js';
import {coastalKit} from './coast-kit.js';
import {buildServices} from './coast-services.js';
import {buildRescue} from './coast-rescue.js';
import {buildTrack} from './coast-track.js';
import {waveVertex518,roomTime518,breakingLip61} from './waves518.js';
import {avenue} from './esplanade.js?v=2612271115';
import {metalType} from './metal-type.js?v=7f56554600';
import {moveFleet} from './voyage5163.js?v=2612271115';
import {lightPier} from './lanterns.js?v=2612271115';
import {lift517,pierGate} from './land.js?v=2612271115';
import {batch} from './tackle.js?v=2612271115';
import {upgradeCoast} from './architecture.js?v=2612271115';
import {centerZ,radius as hubRadius,pileR} from './dock.js?v=7f56554600';
import * as T from './three.js?v=18a1fb25';
// A fluted iron pair sits directly over the tapered handrails. The enamel
// arch is built at its actual span so the raised letters keep their proportions.
function entrance(scene){
 const {x:r,z,sill,span}=pierGate,deck=2+lift517(z),group=new T.Group(),frame=batch();
 group.position.z=z;group.name='Boardwalk • gateway';scene.add(group);
 const ink=0x092942,steel=0x165978,edge=0x318ba1,brass=0xeeb35d,shadow=0x9f5c27;
 for(const side of [-1,1]){
  const x=r*side;
  const band=(y,w,h,color)=>frame.box(x,y,0,w,h,w,color);
  // The plinth wraps around the deck fascia down to the joist.
  band(deck-.16,.55,.42,ink);band(deck+.24,.50,.55,steel);
  band(deck+.055,.576,.09,brass);band(deck+.47,.57,.082,ink);band(deck+.55,.475,.08,brass);
  band((deck+sill)/2,.39,sill-deck,steel);
  for(const k of [-1,1]){
   frame.box(x,(deck+sill)/2,k*.197,.232,sill-deck-1.35,.029,ink);
   frame.box(x,(deck+sill)/2,k*.218,.054,sill-deck-1.48,.021,edge);
   frame.box(x+k*.196,(deck+sill)/2,0,.024,sill-deck-1.35,.252,ink)
  }
  band(sill-.39,.44,.089,brass);band(sill-.203,.505,.261,steel);
  band(sill-.068,.60,.106,brass);
  // An arced knee on each end of the lintel.
  for(let j=0;j<10;j++){
   const pt=(i,h,a)=>[side*(r-.16-1.23*(1-Math.cos(i*Math.PI/20))),sill-1.35+1.28*Math.sin(i*Math.PI/20)+h,a];
   for(const k of [-1,1]){
    frame.panel(pt(j,0,k*.119),pt(j,.154,k*.119),pt(j+1,.154,k*.119),pt(j+1,0,k*.119),steel);
    frame.panel(pt(j,.018,k*.122),pt(j,.066,k*.122),pt(j+1,.066,k*.122),pt(j+1,.018,k*.122),brass)
   }
   for(const h of [0,.154])frame.panel(pt(j,h,-.119),pt(j,h,.119),pt(j+1,h,.119),pt(j+1,h,-.119),ink)
  }
 }
 frame.box(0,sill,0,2*span+.17,.168,.65,ink);
 frame.box(0,sill+.088,0,2*span+.10,.06,.58,brass);
 const curve=x=>sill+1.54+1.025*(1-(x/span)**2);
 // Closed arch with a raised stepped cap, seen from both ends.
 for(let j=0;j<36;j++){
  const a=span*(j/18-1),b=span*((j+1)/18-1);
  for(const k of [-1,1]){
   function stripe(y,Y,z){
    frame.panel([a,curve(a)+y,k*z],[b,curve(b)+y,k*z],[b,curve(b)+Y,k*z],[a,curve(a)+Y,k*z],y===0?steel:brass)
   }
   frame.panel([a,sill,k*.222],[b,sill,k*.222],[b,curve(b),k*.222],[a,curve(a),k*.222],ink);
   stripe(0,.127,.264);stripe(.083,.127,.27);stripe(-.079,-.043,.228)
  }
  for(const [h,d,c] of [[.127,.27,steel],[0,.264,shadow]]){
   frame.panel([a,curve(a)+h,-d],[b,curve(b)+h,-d],[b,curve(b)+h,d],[a,curve(a)+h,d],c)
  }
 }
 for(const s of [-1,1]){
  const x=s*span;
  frame.box(x,(curve(x)+sill)/2+.066,0,.15,curve(x)-sill+.13,.54,steel);
  frame.box(x,sill+.81,0,.034,1.441,.564,brass)
 }
 const iron=frame.staticMesh(group);iron.name='Boardwalk • rail piers';iron.castShadow=true;
 for(const side of [-1,1]){
  const face=new T.Group(),type=batch();group.add(face);
  face.position.set(0,sill,.225*side);face.rotation.y=side===1?0:Math.PI;
  // Gold and teal compass roses at each end of the arch.
  for(const k of [-1,1]){
   const x=k*(span-.393),y=.87;
   type.tube(x,y,0,x,y,.053,.257,.257,0xd79641,24);
   type.tube(x,y,.053,x,y,.061,.219,.219,0x133a53,24);
   for(let j=0;j<8;j++){
    const p=(a,h,z)=>[x+h*Math.sin(a*Math.PI/4),y+h*Math.cos(a*Math.PI/4),z];
    const tip=p(j,j%2?.18:.326,.072);
    type.tri(p(j-.5,.087,.073),tip,p(j,0,.108),j%2?0x27858b:0xd8933f);
    type.tri(p(j+.5,.087,.073),tip,p(j,0,.108),j%2?0x8aebe3:0xffedab)
   }
   // Tapered gold rules follow the line of the brand name.
   for(const h of [1.743,1.836]){
    type.tri([k*.778,h-.021,.02],[k*.778,h+.021,.02],[k*(h>1.8?2.60:2.92),h,.02],0xf6c373)
   }
  }
  metalType(type,'THE',0,1.808,.006,1.24,.342,.054,.33,true);
  metalType(type,'BOARDWALK',0,.867,.006,5.71,.823,.098,.087,false);
  // Turned brass sockets and faceted glass on both faces. The dusk
  // shader adds a faint halo without requiring an array of point lights.
  function bulb(x,y,base){
   type.tube(x,y,base,x,y,base+.031,.074,.061,0xd79942,10);
   type.tube(x,y,base+.032,x,y,base+.074,.052,.04,0xffebae,9);
   type.tube(x,y,base+.075,x,y,base+.09,.04,.022,0xfff9dd,9)
  }
  for(let i=-14;i<=14;i++)bulb(i*span/14.5,curve(i*span/14.5)-sill-.183,.012);
  for(let i=-14;i<=14;i++)bulb(i*span/14.5,.057,.105);
  type.staticMesh(face,true).name='Boardwalk • relief sign'
 }
}
// Keep the authored vertex IDs until all replacements and boat extractions
// are complete. Upload only referenced vertices and indices, with compact
// linear colours. The old park and the old pier no longer occupy GPU RAM.
function compactCoast(xyz,c,normals,indices){
 const remap=new Uint32Array(xyz.length/3);
 for(const i of indices)remap[i]=1;
 let next=0;
 for(let i=0;i<remap.length;i++){
  if(!remap[i])continue;
  remap[i]=next;
  const from=i*3,to=next++*3;
  for(let j=0;j<3;j++){
   xyz[to+j]=xyz[from+j];normals[to+j]=normals[from+j];
   c[to+j]=c[from+j]
  }
 }
 const rgb=new Uint16Array(next*3);
 for(let i=0;i<rgb.length;i++)rgb[i]=Math.round(65535*c[i]);
 const index=next>65535?new Uint32Array(indices.length):new Uint16Array(indices.length);
 for(let i=0;i<indices.length;i++)index[i]=remap[indices[i]];
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.BufferAttribute(xyz.slice(0,next*3),3));
 geo.setAttribute('normal',new T.BufferAttribute(normals.slice(0,next*3),3,true));
 geo.setAttribute('color',new T.BufferAttribute(rgb,3,true));
 geo.setIndex(new T.BufferAttribute(index,1));
 return geo
}

// Share a two-samples-per-metre, 80 KiB light map across the original packed
// scenery, the timber kit (including instanced trim), and swivel cannons.
// The bulbs stay emissive. No extra draw calls or shadow maps are required.
// Tapered flame with a separate dancing tongue and a view-facing outer
// glow. All path lamps share one draw. The foot of the flame stays fixed.
function torchFire688(scene,u,signal){
 const xyz=[],ids=[],parts=[];
 const put=(x,y,z,k)=>{xyz.push(x,y,z);parts.push(k)};
 for(let k=0;k<2;k++){
  const start=parts.length;
  for(let j=0;j<=6;j++){
   const h=j/6,r=[.021,.060,.067,.046,.034,.017,.001][j]*(k?.61:1);
   for(let i=0;i<7;i++){
    const a=2*Math.PI*i/7;
    put(r*Math.cos(a),h,r*Math.sin(a),k);
    const m=start+j*7+i,n=start+j*7+(i+1)%7;
    if(j)ids.push(m-7,m,n,n,n-7,m-7)
   }
  }
 }
 const n=parts.length;
 for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,1]])put(x,y,0,2);
 ids.push(n,n+1,n+2,n,n+2,n+3);
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.BufferAttribute(new Float32Array(xyz),3));
 geo.setAttribute('part',new T.BufferAttribute(new Float32Array(parts),1));
 geo.setIndex(ids);
 const mat=new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false,
  uniforms:{clock:u.time,lit:u.torches688},vertexShader:`
   attribute float part;
   uniform float clock;
   varying vec2 glow;
   varying float height,phase;
   void main(){
    vec4 v=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
    float seed=dot(instanceMatrix[3].xz,vec2(2.37,.93));
    float t=clock*8.+seed;
    phase=sin(t)*.45+.35*sin(2.31*t)+.20*cos(3.28*t);
    float h=position.y;
    if(part>1.5){
     v.xy+=position.xy*(.66+.05*phase)+vec2(.015,.15);
     glow=position.xy;height=-1.;
    }else{
     float u=h*(1.-.84*h);
     vec3 p=vec3(position.x,.361*h*(1.+.14*phase)*(1.-.31*part),position.z);
     p.x+=h*.041+u*.13*sin(t-4.7*h)+.043*part*h;
     p.z+=u*.12*cos(t*1.56-3.85*h)+.05*part*h;
     v.xyz+=mat3(modelViewMatrix)*p;
     height=h;glow=vec2(0.);
    }
    gl_Position=projectionMatrix*v;
   }`,
  fragmentShader:`
   uniform float lit;
   varying vec2 glow;
   varying float height,phase;
   void main(){
    if(height<0.){
     float q=dot(glow,glow);
     float alpha=max(0.,1.-q)*(.45+.055*phase)/(1.+18.*q);
     gl_FragColor=vec4(1.,.42,.056,alpha*lit);
    }else{
     vec3 c=mix(vec3(1.,.95,.65),vec3(1.,.69,.10),smoothstep(.10,.52,height));
     c=mix(c,vec3(1.,.20,.045),smoothstep(.45,1.,height));
     gl_FragColor=vec4(c,lit*(.97-.80*smoothstep(.67,1.,height)));
    }
   }`
 });
 mat.forceSinglePass=true;
 const fire=new TorchInstances688(geo,mat,pathLamps.length),pose=new T.Group();
 fire.name='Beach walk • sunset flames';
 for(const [i,[x,z]] of pathLamps.entries()){
  pose.position.set(x,1.93,z);pose.updateMatrix();fire.setMatrixAt(i,pose.matrix)
 }
 fire.renderOrder=3;fire.visible=false;scene.add(fire);
 signal.addEventListener('abort',()=>{
  fire.removeFromParent();fire.dispose();mat.dispose();geo.dispose()
 },{once:true});
 return fire
}
function harborLights(scene,night,legacy,signal,torches){
 // Preserve the half-metre texels on both promenade ends and the
 // high fairways. One monochrome texture serves all three elevations.
 const west=266,north=128,width=920,height=560;
 const grid=new Uint8Array(width*height);
 function pool(x,z,r,power){
  const u=2*(x+west)-.5,v=2*(z+north)-.5,h=r*2;
  for(let j=Math.max(0,Math.ceil(v-h));j<=Math.min(height-1,v+h);j++){
   for(let i=Math.max(0,Math.ceil(u-h));i<=Math.min(width-1,u+h);i++){
    const d=((i-u)**2+(j-v)**2)/(h*h);
    if(d>=1)continue;
    const k=width*j+i;
    grid[k]=Math.min(255,Math.round(grid[k]+255*power*(1-d)**2))
   }
  }
 }
 // Project the real sockets into the baked night map. Equal lamp
 // spacing gives an even wash regardless of upright spacing.
 scene.traverse(o=>{
  if(!o.isInstancedMesh||o.name!=='Porcelain G40 sockets and glass')return;
  const v=o.instanceMatrix.array;
  for(let i=0;i<o.count;i++)pool(v[16*i+12],v[16*i+14],4.7,.158)
 });
 for(const [x,z] of pathLamps)pool(x,z,x< -15?5.75:3.02,x< -15?1.03:.87);
 // Project both sides of the new course into the shared half-metre
 // night texture once. Each bridge takes the same light as its approach.
 const golfPool=(u,v)=>pool(golfCenter[0]+v,golfCenter[1]-u,4.35,.58);
 for(const u of golfAlleys)for(let j=0;j<=18;j++){
  const v=golfRows[0]+j*(golfRows.at(-1)-golfRows[0])/18;
  golfPool(aisleAxis(u,v),v)
 }
 for(const v of golfRows)for(const side of [-1,1]){
  for(let j=1;j<=9;j++){
   const u=side*(5.9+j*3.1);
   golfPool(u,walkAxis(u,v))
  }
 }
 for(const u of [-4,-1.25,1.25,4])golfPool(u,5.8);
 pool(golfDesk[0],golfDesk[2],5.6,.94);
 for(const v of [-21,-13])golfPool(-41,v);
 pool(-116.5,4.2,6.5,.96);pool(-122.75,6,5.8,.85);
 // Tiki 140 · under the eaves, woven pendants, beach fire and music stage.
 for(const x of [15.18,19.42,24.58,28.05])for(const z of [8.6,13])pool(x,z,4.63,.63);
 pool(11.52,13.35,3.14,.98);pool(32.29,13.15,3.56,.81);
 for(const [x,z] of pathStuds)pool(x,z,1.76,.15);
 for(const {at} of [wheelStand,itemWheelStand,vaultCenter])pool(...at(0,1.82),4.72,.84);
 pool(...popStand.at(0,.7),4.3,.62);
 for(const [z,e,w] of fingers){
  for(const x of [e,w,marinaX])pool(x,z,5,.82)
 }
 for(const s of [-1,1]){
  pool(2.4*s,29,3.32,.95);
  pool(pierGate.x*s,pierGate.z,5.2,.74);
 }
 for(const x of fishingT.xs)pool(x,fishingT.rail,3.91,.54);
 pool(0,centerZ,7.2,.42);
 // Three.js RedFormat and LinearFilter (not re-exported by the thin bundle).
 const map=new T.DataTexture(grid,width,height,1028);
 map.magFilter=map.minFilter=1006;map.needsUpdate=true;
 const installed=new Map(),key=Symbol.for('boardwalk.harborLights');
 const apply=mat=>{
  if(installed.has(mat))return;
  // All trim in this world shares the same night map. Restore the prior
  // shader on teardown, including when a late loader still holds a material.
  const prior=mat.onBeforeCompile,cacheKey=mat.customProgramCacheKey,program=mat.customProgramCacheKey();
  installed.set(mat,()=>{mat.onBeforeCompile=prior;mat.customProgramCacheKey=cacheKey;mat.needsUpdate=true});
  mat.customProgramCacheKey=()=>program+'-harbor146';
  mat.onBeforeCompile=(s,renderer)=>{
   prior.call(mat,s,renderer);
   s.uniforms.harborNight=night;s.uniforms.pathLight688=torches;
   s.uniforms.harborMap={value:map};
   s.vertexShader='varying vec3 harborPoint;\n'+s.vertexShader.replace('#include <project_vertex>',`
    #include <project_vertex>
    harborPoint=cameraPosition+mvPosition.xyz*mat3(viewMatrix);`);
   s.fragmentShader='uniform sampler2D harborMap; uniform float harborNight,pathLight688; varying vec3 harborPoint;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    float amber=harborNight;
    if(harborPoint.x>7.&&harborPoint.x<48.&&harborPoint.z>1.&&harborPoint.z<43.)amber=pathLight688;
    if(amber>.001&&harborPoint.y>=-.02&&harborPoint.y<6.){
     vec2 pierUV=(harborPoint.xz+vec2(${west}.,${north}.))/vec2(${width/2}.,${height/2}.);
     float glow=texture2D(harborMap,pierUV).r;
     float deckHeight=(.32+2.83*clamp((harborPoint.z+1.)/16.,0.,1.))*(1.-smoothstep(3.1,5.,abs(harborPoint.x))*(1.-smoothstep(65.,66.,harborPoint.z+(harborPoint.x>0.?5.2:0.))))* (1.-smoothstep(13.,14.,abs(harborPoint.x)));
     // Relative falloff keeps light on the upper nine and stair treads.
     if(harborPoint.z<-27.&&harborPoint.x>53.)
      deckHeight=3.24*clamp((${(golfCenter[1]+4.3).toFixed(3)}-harborPoint.z)/8.6,0.,1.);
     glow*=1.-smoothstep(1.36,3.6,harborPoint.y-deckHeight);
     outgoingLight+=diffuseColor.rgb*vec3(.82,.43,.16)*glow*amber;
    }
    #include <opaque_fragment>`)
  };
  mat.needsUpdate=true
 };
 apply(legacy);
 const sand688=scene.getObjectByName('Warm beach and tide wash');
 if(sand688)apply(sand688.material);
 // All kit batches share the same three material instances.
 scene.getObjectByName('Pier • games and fishing')?.traverse(o=>{if(o.material?.isMeshStandardMaterial)apply(o.material)});
 scene[key]=apply;
 signal.addEventListener('abort',()=>{
  delete scene[key];
  for(const reset of installed.values())reset();
  installed.clear();map.dispose()
 },{once:true})
}

// Leave the loading UI, room heartbeat and cancel button responsive while
// building independent groups. Never resume an abandoned mount.
export async function yieldBuild39(signal){
 signal.throwIfAborted();
 if(globalThis.scheduler?.yield)await globalThis.scheduler.yield();
 else await new Promise(resolve=>setTimeout(resolve,0));
 signal.throwIfAborted()
}
export async function coast(scene,renderer,signal){
 guardScene(scene,signal);
 const resp=await fetch(new URL('coast.bin',import.meta.url),{signal});
 if(!resp.ok)throw Error('Scenery unavailable');
 const bytes=await new Response(resp.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
 signal.throwIfAborted();
 const [n,m]=new Uint32Array(bytes,0,2);
 if(!n||!m||bytes.byteLength!==8+n*12+m*4)throw Error('Incomplete scenery');
 const pos=new Int16Array(bytes,8,n*3),colors=new Uint8Array(bytes,8+n*9,n*3);
 const xyz=new Float32Array(n*3),c=new Float32Array(n*3);
 const linear=new Float32Array(256);
 for(let i=0;i<256;i++)linear[i]=Math.pow(i/255,2.2);
 for(let i=0;i<c.length;i++){xyz[i]=pos[i]/128;c[i]=linear[colors[i]]}
 const normals=new Int8Array(bytes,8+n*6,n*3);
 const oldCoast=upgradeCoast(xyz,c,normals,new Uint32Array(bytes,8+n*12,m));
 const uniform={time:{value:0},lightMode:{value:false},night518:{value:0},twilight518:{value:0},sunDir518:{value:new T.Vector3()}};
 let {triangles,showStreet}=avenue(scene,lightPier(scene,xyz,oldCoast,uniform));
 triangles=moveFleet(xyz,c,normals,triangles,scene);
 // The sea is transparent. Carry the timber piles down through the sloping sand.
 const seabed=z=>-shoreDepth(z)-.035;
 for(let i=0;i<xyz.length;i+=3){
  const x=xyz[i],y=xyz[i+1],z=xyz[i+2];
  if(z>62&&Math.abs(x)<17&&(y===0||Math.abs(y+.23)<.001))xyz[i+1]=seabed(z)-.15;
 }
 await yieldBuild39(signal);
 buildBeach(scene,uniform,signal);
 buildBackdrop676(scene,signal);
 const geo=compactCoast(xyz,c,normals,omitFlatBeach(triangles));
 const mat=new T.MeshLambertMaterial({vertexColors:true});
 mat.onBeforeCompile=s=>{
  s.uniforms.night518=uniform.night518;
  s.vertexShader='varying vec3 loc;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nloc=position;');
  s.fragmentShader='uniform float night518; varying vec3 loc;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  if (loc.y<.012 && loc.z> -6.0){
    vec3 p3=fract(floor(loc.xzx*38.)*.1031);
    p3+=dot(p3,p3.yzx+33.33);
    float grain=fract((p3.x+p3.y)*p3.z);
    float pixel=max(fwidth(loc.x),fwidth(loc.z));
    diffuseColor.rgb *= (.99+(grain-.5)*.10*(1.-smoothstep(.008,.04,pixel)))*(1.-.27*smoothstep(56.5,61.,loc.z));
  }
  float pierRise=abs(loc.x)<=5.01?(.32+2.83*clamp((loc.z+1.)/16.,0.,1.)-2.):0.;
  if (abs(loc.y-3.15)<.012 && loc.z>=66.){
    // Long staggered timber boards. Filter the seams and timber grain as
    // their projected width shrinks to avoid flicker in the distance.
    float row=floor(loc.z*3.);
    float u=loc.x*.23+.621*row;
    vec2 f=fract(vec2(u,loc.z*3.));
    vec2 edge=min(f,1.-f)*vec2(4.348,.3333);
    vec2 px=max(fwidth(loc.xz),vec2(.001));
    vec2 joint=1.-smoothstep(vec2(.001),vec2(.0065)+px,edge);
    joint*=min(vec2(1.),.010/px);
    vec3 key=fract(vec3(row,floor(u),row+floor(u))*.1031);
    key+=dot(key,key.yzx+33.33);
    float tone=fract((key.x+key.y)*key.z);
    float flow=f.y*.82+sin(loc.x*2.4+row)*.027;
    float grain=sin(flow*31.+tone*5.+2.*sin(loc.x*1.3+flow*9.))*.029
                 +sin(flow*114.+tone*53.+sin(loc.x*3.8+tone*4.))*.017;
    diffuseColor.rgb*=vec3(1.04,.99,.94)*(.88+tone*.19+grain*(1.-smoothstep(.005,.03,px.y))-.42*max(joint.x,joint.y));
  }else if(abs(loc.x)<=5.01 && loc.z>=-1. && loc.z<66. && abs(loc.y-2.-pierRise)<.044){
    // Keep plank joints aligned with the .8 m mesh courses. Vary grain across each half-board.
    float across=(loc.z+.98)*2.5;
    float row=floor(across);
    float u=loc.x*.225+row*.618;
    vec2 f=fract(vec2(u,across)), px=max(fwidth(loc.xz),vec2(.0001));
    vec2 edge=min(f,1.-f)*vec2(4.444,.4);
    vec2 seams=(1.-smoothstep(vec2(.001),vec2(.009)+px,edge))*min(vec2(1.),.012/px);
    float tone=fract(sin(dot(vec2(row,floor(u)),vec2(15.13,37.76)))*1371.54);
    float grain=f.y*62.+sin(loc.x*2.3+row)*.95+sin(f.y*28.+loc.x)*.72;
    float flow=(sin(grain)*.033+sin(grain*2.1+tone*8.)*.022)*(1.-smoothstep(.004,.028,px.y));
    diffuseColor.rgb*=vec3(1.04,.99,.94)*(.88+.18*tone+flow-.47*max(seams.x,seams.y));
  }else if(abs(loc.y-2.)<.012){
    vec2 g=loc.z< -1.?loc.xz:loc.zx;
    diffuseColor.rgb*=vec3(1.05,.98,.96);
    float b=fract(g.x*3.);
    float px=max(fwidth(g.x),.0001);
    float seam=(1.-smoothstep(0.,.014+px*3.,min(b,1.-b)))*min(1.,.009/px);
    float shade=.048*sin(floor(g.x*3.)*231.7)*(1.-smoothstep(.07,.25,px));
    float grain=.023*sin(g.x*180.+3.*sin(g.y*3.))*(1.-smoothstep(.008,.023,px));
    diffuseColor.rgb*=.96-.19*seam+shade+grain;
  }`).replace('#include <opaque_fragment>',`
  // Pools of amber on the timber, without shadow-casting point lights.
  if(night518>.001){
   vec2 p=loc.xz;float x=abs(p.x),z=p.y;
   if(loc.y>12.16&&loc.y<13.82&&abs(p.x-(${lightStation.x.toFixed(1)}))<1.1&&abs(z-${lightStation.z.toFixed(1)})<1.1&&diffuseColor.r>.64)
     outgoingLight+=night518*vec3(1.5,.91,.34);
   if(loc.y>2.55&&loc.y<3.35&&z>30.&&z<45.&&x>47.&&diffuseColor.r>.54)
     outgoingLight+=night518*diffuseColor.rgb*vec3(.79,.62,.39);
  }
  #include <opaque_fragment>`);
 };
 // Split the static coast by triangle centroid. Shared vertex buffers, one index
 // range and an exact enclosing sphere per cell. Long ground faces stay separate.
 const cells=new Map(),index=geo.index.array;
 for(let i=0;i<index.length;i+=3){
  const a=index[i]*3,b=index[i+1]*3,d=index[i+2]*3;
  const x0=Math.min(xyz[a],xyz[b],xyz[d]), x1=Math.max(xyz[a],xyz[b],xyz[d]);
  const z0=Math.min(xyz[a+2],xyz[b+2],xyz[d+2]), z1=Math.max(xyz[a+2],xyz[b+2],xyz[d+2]);
  const y0=Math.min(xyz[a+1],xyz[b+1],xyz[d+1]), y1=Math.max(xyz[a+1],xyz[b+1],xyz[d+1]);
  const cell=(x1-x0>18||z1-z0>18)?-1:(32+Math.floor((x0+x1)/56))*64+32+Math.floor((z0+z1)/56);
  let group=cells.get(cell);
  if(!group){group={indices:[],lo:new T.Vector3(x0,y0,z0),hi:new T.Vector3(x1,y1,z1)};cells.set(cell,group)}
  const {lo,hi,indices}=group;
  lo.x=Math.min(lo.x,x0);lo.y=Math.min(lo.y,y0);lo.z=Math.min(lo.z,z0);
  hi.x=Math.max(hi.x,x1);hi.y=Math.max(hi.y,y1);hi.z=Math.max(hi.z,z1);
  indices.push(index[i],index[i+1],index[i+2]);
 }
 geo.computeBoundingSphere();
 let start=0;
 for(const {indices,lo,hi} of cells.values()){
  index.set(indices,start);
  const tile=new T.BufferGeometry();
  for(const key in geo.attributes)tile.setAttribute(key,geo.attributes[key]);
  tile.setIndex(geo.index);tile.setDrawRange(start,indices.length);start+=indices.length;
  tile.boundingSphere=geo.boundingSphere.clone();
  tile.boundingSphere.center.addVectors(lo,hi).multiplyScalar(.5);
  tile.boundingSphere.radius=.5*lo.distanceTo(hi)+.02;
  const land=new T.Mesh(tile,mat);land.castShadow=land.receiveShadow=true;scene.add(land);
 }
 const light=new T.DirectionalLight(0xffca98,2.22);
 light.position.set(-119,130,202);light.target.position.set(-13,0,53);
 light.castShadow=true;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
 renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
 solarBounds(light.shadow);
 const shadowSize=mobile()?1024:2048;light.shadow.mapSize.set(shadowSize,shadowSize);light.shadow.bias=-.00032;light.shadow.normalBias=.087;
 const fill=new T.HemisphereLight(0xfff3ff,0xffccbd,1.60);
 scene.add(light,light.target,fill);
 scene.fog=new T.FogExp2(atmosphere,hazeDensity(false));
 await yieldBuild39(signal);
 entrance(scene);
 const neon=coastalNeon(scene,uniform,signal);
 const shore=coastalKit(scene,signal);
 buildPromenade(shore);
 await yieldBuild39(signal);
 scene.userData.scopes23=buildAmenities(shore);buildRest(shore);
 scene[Symbol.for('boardwalk.shoreKit')]=shore; signal?.addEventListener('abort',()=>delete scene[Symbol.for('boardwalk.shoreKit')],{once:true});
 await yieldBuild39(signal);
 buildServices(shore);buildRescue(shore);await yieldBuild39(signal);
 await buildTiki(shore,yieldBuild39);
 await yieldBuild39(signal);
 buildSchool(shore);
 await yieldBuild39(signal);
 const parkQuality141=await park141(shore,yieldBuild39);
 await yieldBuild39(signal);
 const sweep=buildLighthouse(shore);buildPier(shore);attachCarnival(scene,shore);buildCounters(shore);attachLaser(scene,shore);
 uniform.torches688={value:0};
 const flames688=torchFire688(scene,uniform,signal);
 harborLights(scene,uniform.night518,mat,signal,uniform.torches688);
 await yieldBuild39(signal);
 const trail=buildTrack(shore);
 trail.name='Sandbar • dirt circuit';
 // Both the world and the preview share this scenery. The race controller
 // only changes visibility. The coast owns the meshes and shared materials.
 scene.userData.dirt5182=trail;
 signal.addEventListener('abort',()=>{
  delete scene.userData.scopes23;delete scene.userData.dirt5182
 },{once:true});
 await yieldBuild39(signal);
 const daylight=new T.Color(),sun=sunlight(uniform,renderer,light,fill,daylight,signal);
 const update=(_,indoor=false)=>{
  const t=roomTime518()%86400;
  uniform.time.value=t;sweep(t);
  sun.update(t,indoor);
  const firelight=Math.min(1,uniform.night518.value+Math.max(0,uniform.twilight518.value-uniform.dawn15.value));
  uniform.torches688.value=firelight;
  flames688.visible=firelight>.001&&!indoor
 };
 update.setSky15=sun.mode;
 update(0);
 const vert=`varying vec3 wp;void main(){wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`;
 const sky=new T.Mesh(new T.SphereGeometry(240,32,16),new T.ShaderMaterial({
 uniforms:uniform,side:T.BackSide,depthWrite:false,vertexShader:vert,fragmentShader:sky15}));
 sky.renderOrder=100;scene.add(sky);
 // A fine grid where swimmers are, with longer intervals out to the skyline.
 const waterGrid=oceanGrid(T);
 const swell14={...uniform,foam65:{value:foamPrint65(signal)},waterNormal14:{value:waterPrint(signal,renderer)}};
 const boardView=new T.Vector3();
 update.boardView652=p=>{if(p)boardView.set(p.x,p.y+.35,p.z);else boardView.z=0};
 scene.add(breakingLip61(T,{...swell14,boardView652:{value:boardView}}));
 const ocean=new T.Mesh(waterGrid,new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:true,
 uniforms:swell14,vertexShader:`
 varying vec3 wp;varying vec4 surf61;uniform float time;
 ${waveVertex518}
 ${swash}
 ${coastGLSL676}
 void main(){
  wp=(modelMatrix*vec4(position,1.)).xyz;
  // The same vertex budget follows an offshore camera. Compress only the
  // surrounding grid, with zero displacement at the shoreline and horizon.
  // Stretch the distant skirt beyond the last gate, keeping redirection
  // of vertices entirely inside the regular grid (58 to 456 metres).
  wp.z+=108.*smoothstep(218.,348.,wp.z);
  vec2 delta=wp.xz-cameraPosition.xz;
  vec2 reach=vec2(98.,min(103.,cameraPosition.z-62.));
  vec2 focus=1.-smoothstep(vec2(0.),max(reach,vec2(1.)),abs(delta));
  wp.xz-=delta*focus*vec2(.51,.78)*smoothstep(108.,163.,cameraPosition.z);
  wp.y+=swell61(wp.xz,time,surf61);
  // Short, low breakers on the ankle-deep shelf. Leave the simulated
  // offshore chop, surf break and the jet-ski course untouched.
  float d=wp.z-60.09-coast676(wp.x);
  if(d<5.2){
   float front=surging15(d,wp.x,time);
   wp.y+=smoothstep(-.91,.75,d)*(1.-smoothstep(.91,5.2,d))*.084*front;
   wp.y*=smoothstep(-1.5,.3,d);
  }
  gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
 }`,fragmentShader:`
 varying vec3 wp;varying vec4 surf61;uniform float time,night518,twilight518,dawn15;uniform bool lightMode;uniform vec3 sunDir518,moonDir15;
 uniform sampler2D waterNormal14,foam65;
 ${swash}
 ${coastGLSL676}
 void main(){
 float t=time; vec2 q=wp.xz;float dist=length(wp-cameraPosition);
 // Distort both travelling wave fields in world metres. Sample before any
 // shoreline discard to keep the derivatives valid on the wash boundary.
 vec2 uv=q+.12*vec2(sin(q.y*.91+q.x*.35+t),cos(.66*q.x-.41*q.y+.73*t));
 vec4 broad=texture2D(waterNormal14,uv*vec2(.211,.183)+vec2(.047,.116)*t);
 vec4 fineWater=texture2D(waterNormal14,vec2(.322*uv.x+.141*uv.y,.346*uv.y-.131*uv.x)
                       +vec2(.099,-.163)*t+.034*broad.ba);
 vec3 currents=broad.rgb-.5,ripples=fineWater.rgb-.5;
 float n=mix(fineWater.a,broad.b,.28),w=mix(broad.a,fineWater.b,.24);
 if(cameraPosition.y<-.035){
  if(q.y-59.95-coast676(q.x)+.50*sin(t*1.04+q.x*.37)+.28*w<0.)discard;
  vec3 tint=mix(vec3(.02,.235,.357),vec3(.60,1.,.98),.29+.33*n+.34*w);
  vec3 eye=normalize(wp-cameraPosition);
  tint+=vec3(.58,.53,.32)*pow(max(0.,dot(eye,normalize(vec3(-.45,.76,.46)))),16.);
  gl_FragColor=vec4(mix(tint,vec3(.062,.428,.548),smoothstep(3.,26.,dist)),1.);return;
 }
 // One charted sea and one tide line at every altitude. A second
 // full-screen water plane used to cover the dry side of this line.
 float shore=q.y-60.09-coast676(q.x);
 float wash=shore+swash14(q.x,t)+.22*(n+w-.73);
 if(wash<0.)discard;
 vec3 eye=normalize(cameraPosition-wp);
 float gaze=clamp(eye.y,0.,1.);
 float clarity=smoothstep(.025,.54,gaze);
 float depth=max(.29*smoothstep(1.,8.,shore),smoothstep(1.,26.,shore));
 // Tilt the reflection with both swells and smaller crossing wavelets.
 // Break up the two coherent sine trains before they converge into
 // a chequered pattern at low grazing angles or from a high camera.
 float farField=smoothstep(13.,105.,dist);
 vec4 swell=texture2D(waterNormal14,vec2(q.x*.021+q.y*.006,q.y*.018-q.x*.008)+vec2(-.009,.017)*t);
 vec2 phase=(swell.ba-.5)*(1.2+4.*farField);
 float a=cos(q.y*1.12+q.x*.26+1.83*t+phase.x);
 float b=cos(q.y*.76-q.x*.48+1.48*t+phase.y);
 float fine=1.-smoothstep(15.,66.,dist);
 float f=.5+mix(currents.b,ripples.b,.61);
 vec2 slope=vec2(.015*a-.016*b,.063*a+.025*b)
    +vec2(w-.5,n-.5)*.179+(1.-smoothstep(21.,105.,dist))*
    (currents.xy*.34+fine*ripples.xy*.26);
 // Analytic swell gradients keep reflected light smooth between triangles.
 float chop=-.018*sin(q.y*1.58+q.x*.51+2.3*t);
 slope+=chop*vec2(.51,1.58);
 slope=mix(slope,(swell.rg-.5)*vec2(.21,.31),.89*farField);
 slope+=surf61.xy;
 vec3 r=reflect(-eye,normalize(vec3(-slope.x,1.,-slope.y)));
 float fresnel=pow(1.-gaze,3.);
 float ridge=pow(clamp(w*.45+n*.36+f*.19,0.,1.),4.);
 float shelf14=smoothstep(0.,9.,shore+.84*a+.55*b);
 float basin14=smoothstep(8.,70.,shore+3.*a+2.*b);
 vec3 color=mix(vec3(.276,.892,.794),vec3(.006,.672,.706),shelf14);
 color=mix(color,mix(vec3(.015,.38,.607),vec3(.023,.205,.411),basin14),depth);
 color+=vec3(.046,.088,.10)*mix(.34*a+.3*b+.75*(n+w-1.),.68*(swell.b+swell.a-1.),farField);
 // Smooth low-angle scattering and long, broken paths across the
 // wave facets. Measure azimuth independently of camera elevation.
 float dusk=twilight518-dawn15;
 vec3 rimSky=mix(mix(vec3(.624,.878,.969),vec3(1.,.522,.308),dusk),vec3(.995,.744,.573),dawn15);
 vec3 upper=mix(mix(vec3(.313,.712,.957),vec3(.638,.189,.408),dusk),vec3(.747,.512,.743),dawn15);
 vec3 sky=mix(rimSky,upper,smoothstep(.005,.386,r.y));
 color*=mix(vec3(1.),vec3(.897,.588,.699),twilight518);
 color=mix(color,sky,.093+fresnel*.295+.236*twilight518);
 color+=ridge*vec3(.287,.514,.493)*fine;
 float haze=smoothstep(250.,730.,dist);
 color=mix(color,rimSky,haze*.56);
 vec2 look=-eye.xz/max(.001,length(eye.xz));
 vec2 axis=normalize(sunDir518.xz);
 float ahead=max(0.,dot(look,axis));
 float path=abs(look.x*axis.y-look.y*axis.x);
 float front=pow(ahead,3.);
 float near=1.-smoothstep(.04,.32,sunDir518.y);
 float glimmer=clamp(dot(r,sunDir518),0.,1.);
 float glow=pow(glimmer,250.)*.68+pow(glimmer,1490.);
 float lane=path+abs(slope.x*.34+(.5-f)*.197)-.034;
 float trace=front*exp(-max(0.,lane)*12.)*(1.-smoothstep(.104,.651,gaze));
 float gold=pow(max(0.,1.-abs(slope.y*1.42+.50*gaze-.44*sunDir518.y+.14*(n-w)) *3.2),4.);
 float shine=glow+trace*(.28+near*1.83)*(.091+.178*n+.941*gold);
 vec3 sheen=mix(vec3(1.,.827,.528),vec3(1.,.605,.138),near);
 float solar=smoothstep(-.08,.031,sunDir518.y);
 color+=solar*sheen*(shine+.182*pow(glimmer,23.)+.223*dusk*front*fresnel);
 if(night518>0.){
  float moon=max(0.,dot(r,moonDir15));
  float moonLine=max(0.,dot(look,normalize(moonDir15.xz)));
  float silver=pow(moonLine,91.)*pow(1.-gaze,3.)*(.027+1.31*gold+.31*ridge);
  vec3 blue=color*vec3(.128,.226,.411)+(1.-solar)*vec3(.47,.71,1.)*(.245*pow(moon,21.)+.86*pow(moon,390.)+silver);
  float rim=abs(length(q-vec2(0.,${centerZ}.))-${hubRadius}.);
  float halfWidth=q.x<0.&&abs(q.y-93.1)<2.5?${pierPlan.laserEdge}:q.x>0.&&q.y>${trainerDeck.start}&&q.y<${trainerDeck.end.toFixed(1)}?${trainerDeck.edge}:${pierPlan.edge};
  float edge=abs(abs(q.x)-halfWidth)+max(0.,abs(q.y-81.)-15.);
  float lightpool=min(min(rim,edge),max(0.,length(q-vec2(${lightStation.x.toFixed(1)},${lightStation.z.toFixed(1)}))-3.6));
  vec2 shoal=q-vec2(${lightStation.x.toFixed(1)},${lightStation.z.toFixed(1)});
  float beam=abs(dot(shoal,vec2(cos(time*.5235987756),-sin(time*.5235987756))));
  float shineBand=(1.-smoothstep(.6,3.1,beam))*(1.-smoothstep(4.,28.,length(shoal)));
  blue+=vec3(.38,.21,.067)*shineBand*(.42+.61*f);
  blue+=vec3(.68,.32,.12)*max(0.,n+f-.74)/(1.+lightpool*.84);
  color=mix(color,mix(blue,vec3(.15,.238,.374),haze*.685),night518);
 }
 // A thin layer still reveals sand at the edge. Optical depth grows
 // with water depth and viewing angle. The shelf beyond is opaque so
 // submerged timber and seabed edges cannot show through the wave.
 float optical=max(0.,shore+1.4*wp.y)/max(.32,gaze);
 float opacity=mix(.28,1.,smoothstep(.15,3.85,optical));
 opacity=min(1.,opacity+.21*night518+.21*(1.-clarity)+.38*min(1.,shine)*solar);
 float face61=smoothstep(.04,.7,surf61.w);
 float roller=(1.-face61)*smoothstep(.44,.82,wp.y+.113*(n+w-1.));
 vec3 spray=mix(mix(vec3(.925,1.,.998),vec3(1.,.792,.667),twilight518),vec3(.404,.62,.756),night518);
 if(surf61.w>.001||surf61.z>.001){
  // The lip is lit from above. The longer face scatters turquoise light,
  // fading to deep jade toward the trough. Streaks advect down the face.
  vec2 drift=vec2(q.x,q.y+.37*wp.y);
  vec3 web=texture2D(foam65,drift*vec2(.25,.156)+fract(t*vec2(.037,.81))+.059*swell.rg+.026*broad.ba).rgb;
  vec3 mist=texture2D(foam65,drift*vec2(.79,.334)+fract(t*vec2(-.123,1.45))+.031*fineWater.ba+.045*web.b).rgb;
  float wall=smoothstep(.06,.36,surf61.y);
  float top=smoothstep(-.31,1.71,wp.y);
  float light=clamp(.045+.74*top+.063*web.b+.038*mist.b+.11*n,0.,1.);
  vec3 glass=mix(vec3(.008,.17,.26),vec3(.042,.58,.53),light);
  glass*=mix(vec3(1.),vec3(.23,.41,.50),night518);
  glass*=mix(vec3(1.),vec3(1.,.85,.76),twilight518);
  color=mix(color,glass,face61*(.21+.44*wall));
  float broken=.57*web.b+.29*mist.b+.14*(w+n-.5);
  float froth=smoothstep(.31,.85,surf61.z*(.16+broken));
  float lace=smoothstep(.05,.66,surf61.z)*smoothstep(.31,.87,.57*web.r+.39*mist.r+.38*mist.g);
  float rush=clamp(froth*(.56+.28*web.b+.18*n)+lace*(.19+.60*broken),0.,1.);
  roller=max(roller,rush);
 }
 color=mix(color,spray,min(.98,roller*(.76+.36*n)));
 opacity=max(opacity,.91*roller);
 if(shore<10.){
  float lace=.31*n+.23*w+.22*f+.24*(currents.b+.5);
  float edge=1.-smoothstep(.01,.29+.44*lace,wash);
  float wave=surging15(shore+.26*(w+n-.88),q.x,t);
  float belt=1.-smoothstep(1.,9.9,shore);
  float froth=smoothstep(.28,.682,lace);
  float surge=smoothstep(.25,.9,wave)*belt;
  float foam=(edge*(.21+.66*froth)+surge*(.159+.755*froth))*smoothstep(.0,.178,wash);
  float glass=smoothstep(-.015,1.62,wash);
  color=mix(color,vec3(.46,.845,.813)*(.95-.51*night518),.18*wave*belt);
  color=mix(color,spray,min(.88,foam));
  // Fade water into wet sediment rather than laying down an opaque rim.
  opacity=mix(.081,opacity,glass)*smoothstep(.0,.71,wash)+.44*foam;
 }
 color=mix(color,mix(rimSky,vec3(.103,.176,.302),night518),.88*smoothstep(365.,710.,dist));
 gl_FragColor=vec4(color,opacity);}`}));
 ocean.material.forceSinglePass=true;
 ocean.rotation.x=-Math.PI/2;ocean.position.set(0,.022,203);ocean.renderOrder=-1;scene.add(ocean);
 // The textured shelf meets this deep seabed at the lower slope break
 // with matching elevation. Keep the original caustics below the surface.
 const bottom=new T.PlaneGeometry(320,140,1,1);bottom.rotateX(-Math.PI/2);
 const attr=bottom.attributes.position;
 for(let i=0;i<attr.count;i++){const z=[60.09+shelfLength,455][i>>1];attr.setZ(i,z);attr.setY(i,sandBottom(z))}
 const reef=new T.Group();scene.add(reef);
 const bed=new T.Mesh(bottom,new T.ShaderMaterial({uniforms:uniform,vertexShader:vert,fragmentShader:`
 varying vec3 wp;uniform float time;
 void main(){
 vec2 p=wp.xz;float d=distance(wp,cameraPosition);
 float light=sin(p.x*3.+time)+sin(p.y*3.+sin(p.x+time*.3))+cos(p.x*4.-p.y*2.-time);
 float ray=pow(max(0.,1.-abs(light)*.6),5.);
 vec3 sand=mix(vec3(.86,.74,.49),vec3(.13,.55,.56),smoothstep(60.,83.,p.y));
 if(cameraPosition.y>=-.04){
   float depth=smoothstep(60.,80.,p.y);
   sand=mix(sand,vec3(.035,.45,.49),depth*.83);
   sand+=vec3(.09,.14,.11)*ray+.035*sin(p.y*12.+2.5*sin(p.x*1.2+p.y*.37));
   gl_FragColor=vec4(mix(sand,vec3(.03,.253,.35),smoothstep(5.,31.,d)),1.);return;
 }
 float ripple=sin(p.y*12.4+1.6*sin(p.x*2.)+.3*sin(p.y*4.));
 float grain=fract(17.33*fract(19.27*fract(dot(floor(wp.xz*284.),vec2(.32811,.01777)))));
 sand*=.91+.10*grain+.067*ripple;
 float cool=smoothstep(61.,80.,p.y);
 sand=mix(sand,vec3(.14,.51,.51),cool*.26);
 gl_FragColor=vec4(mix(sand+ray*.19,vec3(.021,.314,.44),smoothstep(2.,23.,d)),1.);
 }`}));
 reef.add(bed);
 // Ribbon kelp with rooted stems and a flexible, phase-shifted tip.
 const pts=[],rgb=[],motion=[],indices=[];let seed=175;const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
 function v(x,y,z,c,tone,s){
  pts.push(x,y,z);rgb.push(c.r*tone,c.g*tone,c.b*tone);motion.push(s);return motion.length-1
 }
 for(let i=0;i<335;i++){
  const x=rnd()*138-69,z=66+48*rnd(),c=new T.Color([0x208478,0x46b083,0x42bd8b,0xad724d,0xa8c054][i%5]),size=.54+rnd()*.98;
  for(let j=0;j<8;j++){
   const h=size*(.26+rnd()*.78),a=x+rnd()*.76-.38,b=z+rnd()*.76-.38,y=seabed(b)-.07,k=rnd()*6.28,lean=.14+rnd()*.38;
   for(let row=0;row<=5;row++){
    const f=row/5,w=(.012+.057*Math.sin(.4+f*2.72))*size,sway=lean*f*f+.044*Math.sin(f*5.3);
    const X=a+sway*Math.cos(k),Z=b+sway*Math.sin(k),u=Math.sin(k+f),q=Math.cos(k+f);
    const p=v(X-w*u,y+h*f,Z+w*q,c,.22+.98*f,h*f),r=v(X+w*u,y+h*f,Z-w*q,c,.16+.62*f,h*f);
    if(row)indices.push(p-2,r-2,p,r-2,r,p)
   }
  }
  // Flat sandstone clusters break the smooth slope. Place the basal ring below the sand.
  if(i%3)continue;
  for(let b=0;b<5;b++){
   const X=x+rnd()*2-1,Z=z+rnd()*2-1,Y=seabed(Z)-.02,w=.17+rnd()*.56,h=(.3+rnd()*.7)*w;
   const tint=new T.Color(b%2?0x517b74:0x6a8f8a);
   const start=motion.length;
   for(let k=0;k<4;k++){
    for(let j=0;j<8;j++){
     const a=j*.785398,wave=w*[.9,1,.71,.08][k]*(.88+rnd()*.24);
     const p=v(X+wave*Math.cos(a)+k*.04,Y+h*[-1,.21,.73,.9][k]+.04*rnd(),Z+.72*wave*Math.sin(a),tint,.23+.27*k+rnd()*.13,0);
     const n=start+k*8+(j+1)%8;
     if(k)indices.push(p-8,n-8,p,n-8,n,p);
     if(k===3&&j>1)indices.push(start+24,p,p-1)
    }
   }
  }
 }
 const grass=new T.BufferGeometry();
 const beds=new Map();
 for(let i=0;i<indices.length;i+=3){
  const p=indices[i]*3,id=Math.floor(pts[p]/18)*32+Math.floor(pts[p+2]/18);
  if(!beds.has(id))beds.set(id,[]);
  beds.get(id).push(indices[i],indices[i+1],indices[i+2])
 }
 for(const [key,array,size] of [['position',pts,3],['color',rgb,3],['sway',motion,1]])
  grass.setAttribute(key,new T.BufferAttribute(new Float32Array(array),size));
 const weed=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true});
 weed.onBeforeCompile=s=>{
  s.uniforms.time=uniform.time;
  s.vertexShader='uniform float time;attribute float sway;varying vec3 plant;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   transformed.x+=sway*sway*(.121*sin(1.67*time+position.z*2.+position.x+.52*sway)+.091);
   plant=transformed;`);
  s.fragmentShader='varying vec3 plant;\n'+s.fragmentShader.replace('#include <colorspace_fragment>',`#include <colorspace_fragment>
   if(cameraPosition.y>=-.04){
    float falloff=smoothstep(4.,28.,distance(plant,cameraPosition));
    gl_FragColor.rgb=mix(gl_FragColor.rgb*vec3(.74,.87,.91),vec3(.03,.253,.35),falloff);
   }`);
 };
 const fronds=[];
 for(const [id,triangles] of beds){
  const geo=new T.BufferGeometry();
  for(const [key,attr] of Object.entries(grass.attributes))geo.setAttribute(key,attr);
  geo.setIndex(triangles);geo.computeBoundingSphere();
  const x=Math.floor(id/32),z=id-32*x;
  geo.boundingSphere.center.set(x*18+9,-5,z*18+9);geo.boundingSphere.radius=15;
  const tile=new T.Mesh(geo,weed);reef.add(tile);fronds.push(tile)
 }
 const swim=reefSchool(reef,uniform);
 const haze=new T.Color(0x085a79);
 const veil=new T.Mesh(new T.SphereGeometry(32,48,24),new T.ShaderMaterial({
   uniforms:uniform,side:T.BackSide,vertexShader:vert,fragmentShader:`
   varying vec3 wp;uniform float time;
   void main(){
    vec3 v=normalize(wp-cameraPosition);
    float u=smoothstep(-.18,.19,v.y);
    float sun=dot(v,normalize(vec3(-.45,.76,.46)));
    float bend=atan(v.z+.1,v.x-.15)+v.y*.42;
    float beam=pow(max(0.,sin(bend*31.+time*.04+sin(7.*bend))),4.);
    vec3 col=mix(vec3(.021,.314,.44),vec3(.062,.428,.548),u);
    col+=vec3(.13,.27,.26)*u*(.72*max(0.,sun)+.13*beam);
    gl_FragColor=vec4(col,1.);
   }`}));reef.add(veil);

 // Keep the ocean and shore shaders continuous. Only re-evaluate grass
 // visibility after a camera move and sample the submerged school at 60 Hz.
 const reefOrigin=new T.Vector3(Infinity,0,0);
 let fishFrame=-Infinity,fishUnder;
 update.depth517=(camera,t,flying=false)=>{
  showStreet(camera,renderer.shadowMap.needsUpdate);
  shore.tick(camera.position,uniform.night518.value,uniform.lightMode.value,renderer.shadowMap.needsUpdate);
  neon();
  // Retain close precision on foot. Increase depth separation between
  // sand, roads and their markings when the entire town fits in view.
  // Preserve detail between thin coplanar surfaces in owner aerial views.
  const near=.045+Math.min(.955,Math.max(0,camera.position.y-11)*.026)+
   (camera.userData.survey6815?Math.max(0,camera.position.y-60)*.04:0);
  if(Math.abs(camera.near-near)>.0005){camera.near=near;camera.updateProjectionMatrix()}
  sky.position.copy(camera.position);
  sky.scale.setScalar(camera.far*.95/240);
  const sub=camera.position.y<-.04&&camera.position.z>60;
  veil.visible=sub;scene.fog.color.copy(sub?haze:daylight);scene.fog.density=hazeDensity(sub,camera.userData.telescope518);

  if(sub)veil.position.copy(camera.position);
  const moved=reefOrigin.distanceToSquared(camera.position)>.36;
  if(moved){
   reefOrigin.copy(camera.position);
   for(const tile of fronds)tile.visible=tile.geometry.boundingSphere.center.distanceToSquared(reefOrigin)<1849;
  }
  if(moved||fishUnder!==sub||t>=fishFrame){
   fishFrame=t+(sub?1/60:1/30)-.0001;fishUnder=sub;
   swim(camera,t,sub)
  }
 };
 update.setLight=on=>{
  if(on===uniform.lightMode.value)return;
  uniform.lightMode.value=on;parkQuality141(on);
  const res=mobile()?1024:2048;
  if(light.shadow.mapSize.x===res)return;
  light.shadow.map?.dispose();light.shadow.map=null;
  light.shadow.mapSize.set(res,res);
  renderer.shadowMap.needsUpdate=true
 };
 return update;
}

// Reef fish share one indexed mesh per species. Distances are in body lengths.
// Stations run from the caudal peduncle to the lips (x, centre, height, beam).
function reefSchool(parent,seaLevel){
 const reef=new T.Group();reef.name='Reef fish';parent.add(reef);
 const stock=[],tau=Math.PI*2;
 let seed=11127;
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
 function model(species){
  const deep=species===2,swift=species===0,h=deep?1.52:swift?.77:1;
  const pos=[],idx=[],details=[];
  const pt=(x,y,z,type=0,r=0,s=0)=>{pos.push(x,y*h,z);details.push(type,r,s);return pos.length/3-1};
  const N=16,stations=[
   [-.354, .018,.025,.017],[-.313,.017,.034,.021],[-.249,.018,.057,.029],
   [-.188,.015,.093,.043],[-.101,.009,.133,.062],[0,.007,.156,.079],
   [.092,.006,.16,.083],[.17,.003,.148,.081],[.24,.001,.122,.076],
   [.304,-.004,.095,.066],[.351,-.009,.073,.054],[.402,-.013,.048,.039],
   [.444,-.023,.029,.023],[.46,-.025,.015,.014],[.465,-.025,.002,.003]
  ];
  for(let i=0;i<stations.length;i++){
   const [x,y,a,b]=stations[i];
   for(let j=0;j<N;j++){
    const q=tau*j/N,sa=Math.sin(q),cx=deep?x-(x>.25?(x-.25)*.23:0):x;
    const v=pt(cx,y+a*sa,b*Math.cos(q),0,x,y+a*sa);
    const next=i*N+(j+1)%N;
    if(i)idx.push(v-N,next-N,v,next-N,next,v)
   }
  }
  // Each soft fin spans several folded rays. The forked tail bends with the spine.
  function ribs(lines,type=1){
   for(let j=0;j<lines.length;j++){
    const [x,y,z,X,Y,Z]=lines[j],fold=j%2?.006:0;
    const a=pt(x,y,z,type,0,j),b=pt(X*.46+x*.54,Y*.46+y*.54,Z*.46+z*.54+fold,type,.46,j);
    const c=pt(X,Y,Z,type,1,j);
    if(j)idx.push(a-3,a,b,a-3,b,b-3,b-3,b,c,b-3,c,c-3)
   }
  }
  const l=swift?.649:deep?.551:.59;
  for(let sign of [-1,1]){
   const y=a=>a*sign*(deep?.8:swift?1.13:1)+.018;
   ribs([[-.305,y(.027),0,-l,y(.183),0],[-.326,y(.024),0,-l+.012,y(.152),0],[-.342,y(.019),0,-l+.037,y(.104),0],[-.348,y(.014),0,-l+.072,y(.065),0],[-.348,y(.01),0,-l+.099,y(.025),0],[-.35,.018,0,-l+.10,.018,0]]);
   const a=deep?.125:swift?.146:.097;
   ribs([[a,.003,sign*.077,a-.025,.028,sign*.095],[a,-.007,sign*.077,-.08,-.043,sign*.164],[a,-.024,sign*.077,-.042,-.082,sign*.143],[a,-.043,sign*.073,.015,-.084,sign*.127],[a-.01,-.06,sign*.067,.055,-.063,sign*.081]],2);
   ribs([[.13,-.111,sign*.037,.096,-.16,sign*.05],[.083,-.126,sign*.03,.002,-.209,sign*.055],[.058,-.139,sign*.023,.001,-.185,sign*.042],[.024,-.133,sign*.014,-.015,-.14,sign*.022]]);
  }
  const tip=deep?-.033:.03;
  ribs([[.174,.134,0,.165,.156,0],[.115,.135,0,tip,.26,0],[.056,.151,0,tip-.035,.237,0],[0,.144,0,-.081,.189,0],[-.076,.128,0,-.151,.166,0],[-.127,.106,0,-.204,.142,0],[-.158,.083,0,-.255,.11,0],[-.19,.062,0,-.278,.059,0],[-.24,.036,0,-.276,.045,0]]);
  ribs([[-.009,-.126,0,-.068,-.194,0],[-.058,-.117,0,-.167,-.179,0],[-.113,-.095,0,-.212,-.115,0],[-.165,-.072,0,-.234,-.089,0],[-.191,-.058,0,-.255,-.042,0]]);
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(new Float32Array(pos),3));
  geo.setAttribute('details',new T.BufferAttribute(new Float32Array(details),3));
  geo.setIndex(idx);geo.computeVertexNormals();geo.computeBoundingSphere();geo.boundingSphere.radius+=.05;
  const mat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{time:seaLevel.time,species:{value:species},aspect:{value:h}},
   vertexShader:`
   uniform float time,species;
   attribute vec3 details;
   varying vec3 loc,normalW,wp;
   void main(){
    loc=details;
    float t=time*(8.4+1.4*species)+modelMatrix[3].z*1.1;
    vec3 p=position,n=normal;
    float sway=t+position.x*6.1,tail=max(0.,.24-p.x);
    p.z+=.26*tail*tail*sin(sway)+.008*sin(t+1.);
    n.x-=n.z*(1.58*tail*tail*cos(sway)-.52*tail*sin(sway));
    if(details.x>1.5)p.z+=sign(position.z)*.037*details.y*sin(t*.5);
    wp=(modelMatrix*vec4(p,1.)).xyz;
    normalW=normalize(mat3(modelMatrix)*n);
    gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
   }`,
   fragmentShader:`
   uniform float time,species,aspect;
   varying vec3 loc,normalW,wp;
   void main(){
    vec3 N=normalize(normalW)*(gl_FrontFacing?1.:-1.),V=normalize(cameraPosition-wp);
    vec3 gold=vec3(.97,.69,.16),mid=vec3(.07,.43,.55),bone=vec3(.85,.98,.92),ink=vec3(.026,.092,.16);
    vec3 albedo;
    float x=loc.y,y=loc.z;
    if(loc.x<.5){
     float edge=clamp(fwidth(x)+fwidth(y),.002,.032);
     float back=smoothstep(-.105,.121,y);
     if(species<.5){
      albedo=mix(bone,vec3(.045,.28,.45),back);
      albedo=mix(albedo,gold,(1.-smoothstep(.012,.014+edge,abs(y-.017-.015*sin(x*9.))))*(1.-smoothstep(.19,.26,x)));
     }else if(species<1.5){
      albedo=mix(vec3(1.,.79,.27),vec3(.93,.29,.045),back);
      float band=abs(sin(85.*(y+.12*x*x-.012*cos(6.*x))));
      albedo=mix(albedo,vec3(.22,.76,.94),.96*(1.-smoothstep(.21,.31+edge*26.,band))*smoothstep(-.13,-.035,y)*(1.-smoothstep(.26,.34,x)));
      albedo=mix(albedo,bone,.93*(1.-smoothstep(-.125,-.04,y)));
     }else{
      float band=abs(cos((x-.32+.78*y*y)*19.8));
      albedo=mix(mix(bone,vec3(.17,.72,.84),back),ink,smoothstep(.68,.76+edge*4.,band)*.92);
      albedo=mix(albedo,gold,smoothstep(.27,.42,x));
     }
     vec2 scale=vec2(x*58.,y*aspect*80.);
     float shimmer=.5+.5*cos(scale.y*6.283+1.75*cos(scale.x*6.283));
     albedo*=1.+(shimmer-.5)*.19*(1.-smoothstep(.004,.013,edge))*(1.-smoothstep(.18,.28,x));
     float gill=abs(x-.208-y*.26-y*y*4.2);
     albedo*=1.-.4*(1.-smoothstep(.002,.003+edge,gill))*(1.-smoothstep(.084,.115,abs(y)));
     float r=length(vec2(x-.34,(y-.016)*aspect));
     albedo=mix(albedo,ink,1.-smoothstep(.032,.035+edge*.5,r));
     albedo=mix(albedo,gold,1.-smoothstep(.025,.026+edge*.45,r));
     albedo=mix(albedo,ink*.37,1.-smoothstep(.018,.019+edge*.4,r));
     albedo+=vec3(1.)*(1.-smoothstep(.004,.006+edge*.45,length(vec2(x-.349,(y-.025)*aspect))));
     albedo*=1.-.64*smoothstep(.378,.408,x)*(1.-smoothstep(.002,.003+edge,abs(y+.028+.057*(x-.456))));
    }else{
     vec3 base=species>1.5?vec3(.06,.52,.81):gold;
     albedo=mix(base*.73,base,smoothstep(.15,.65,x))*(.83+.16*cos(y*6.283));
     albedo=mix(albedo,ink,smoothstep(.83,1.,x)*.78);
    }
    vec3 light=normalize(vec3(-.48,.92,-.21));
    float shine=pow(max(0.,dot(N,normalize(V+light))),15.);
    float ripple=sin(5.*wp.x+time)+cos(4.*wp.z-time)+.45*sin(17.*wp.y+wp.z*3.);
    albedo=albedo*(.83+.27*max(0.,dot(light,N))+.16*exp(-2.5*abs(ripple)))+vec3(.52,.84,.99)*.43*shine;
    float d=length(cameraPosition-wp),fog=1.-exp(-.0048*d*d);
    if(cameraPosition.y>-.04)fog=max(fog,.32);
    gl_FragColor=vec4(mix(albedo,vec3(.03,.355,.474),fog),1.);
   }`});
  return {geo,mat}
 }
 const models=[0,1,2].map(model);
 for(let row=0;row<4;row++)for(let col=0;col<7;col++){
  const species=(col+row*2)%3,{geo,mat}=models[species],phase=rnd()*tau,speed=.119+.049*rnd();
  const ox=18*(col-3)+rnd()*2-1,oz=69.8+12*row+rnd()*2;
  for(let i=0;i<5;i++){
   const body=new T.Mesh(geo,mat);
   body.name=['Yellowtail','Striped grunt','Spadefish'][species];
   body.scale.setScalar([1.04,.67,.75][species]*(.84+.36*rnd()));
   reef.add(body);
   stock.push({body,ox,oz,phase:phase+i*.134,speed,radius:5.4+1.2*(i%3),depth:.83+row*1.18+rnd()*.86+(i%3)*.55,lean:rnd()*tau})
  }
 }
 return function swim(camera,t,under){
  const p=camera.position;reef.visible=p.z>38&&Math.abs(p.x)<94;
  if(!reef.visible)return;
  for(const {body,ox,oz,phase,speed,radius,depth,lean} of stock){
   // Coarse reject schools outside the maximum swim radius before trig.
   body.visible=Math.abs(p.x-ox)<(under?34:25)&&Math.abs(p.z-oz)<(under?31:21);
   if(!body.visible)continue;
   const u=t*speed+phase,a=radius*Math.cos(u),b=radius*.47*Math.sin(u);
   const x=ox+a,z=oz+b,y=Math.max(-depth+.33*Math.sin(.74*t+lean),.43-shoreDepth(z));
   body.position.set(x,y,z);
   // Slip to either side of the piles as a school passes below the pier.
   const q=Math.hypot(x,z-centerZ);
   if(Math.abs(q-pileR)<1.7){
    const theta=Math.round(Math.atan2(x,centerZ-z)*25/tau)*tau/25;
    const dx=x-pileR*Math.sin(theta),dz=z-centerZ+pileR*Math.cos(theta);
    const away=Math.max(0,1-Math.hypot(dx,dz)/1.65);
    // Fixed side for the entire pass prevents flicker at the centreline.
    const side=(oz>z-dz?1:-1)*Math.sin(away*1.57);
    body.position.z+=side;
   }
   body.rotation.set(.1*Math.sin(u),Math.atan2(-.47*a,-b/.47),.133*Math.cos(.74*t+lean),'YZX');
   body.visible=p.distanceToSquared(body.position)<(under?580:265)
  }
 }
}
