import {coastBend676,dune676,coastGLSL676} from './backdrop676.js';
import {shoreDepth,shelfLength} from './shore-depth20.js';
// Terrain colour and the foamy wash share the same ocean epoch as the rides.
// Ground relief is visual. It never changes the server's ground plane, the
// vehicle contact simulation or a mission's stored position.
import * as T from './three.js?v=18a1fb25';
import {MeshStandardMaterial} from './coast-pbr.js';
import solids,{roofs} from './solids.js?v=0728212e06';
import * as beach from './hub-layout.js';

const {min,max,abs,sin,cos,PI,imul}=Math,tau=2*PI;
const ease=t=>(t=min(1,max(0,t)),t*t*(3-2*t));
const shore=60.09,base=-1/128;
// z=60.09 is shared by the water, collision shoreline and seabed slope.
// Keep the old packed vertex numbers until all extraction passes have run.
export function omitFlatBeach(indices){
 let n=0;
 for(let i=0;i<indices.length;i+=3){
  const a=indices[i];if(a>=11892&&a<11996)continue;
  indices[n++]=a;indices[n++]=indices[i+1];indices[n++]=indices[i+2]
 }
 return indices.subarray(0,n)
}

// Extend flat sand west by 25 whole cells without shifting the existing dunes.
const x0=-166.75,z0=-2,cols=171,rows=40,pitch=1.55;
const rooted=new Set([...beach.duneTrees,...beach.duneLogs]);
const mask=[...solids,...roofs].filter(b=>!rooted.has(b)&&b[3]>=0&&b[2]<shore&&b[4]<=4.1);
mask.push(...beach.paths,...beach.beachToys,...beach.sandClearings);
const crests=beach.duneCenters;
// One depth curve for the wet sand, swimmers and underwater props.
export const sandBottom=z=>base-shoreDepth(z);
function ripple(x,z){
 if(z<.5||z>56||abs(x)<6)return 0;
 // Flatten the service apron, race, huts, furniture, grass beds and
 // approaches. Outside the playable area the wind ridges can rise higher.
 let amp=ease((z-.5)/6)*ease((56-z)/6)*ease((abs(x)-6)/3);
 // Carry the wind-sculpted sand west to the race apron. Keep the
 // service walk, parking bays and the approach to the track level.
 if(x< -120)return 0;
 if(x< -52.6)amp*=ease((x+120)/6)*ease((z-9)/6)*(.54+.46*ease((x+64)/7));
 if(!amp)return 0;
 for(const b of mask){
  const d=max(b[0]-x,x-b[1],b[2]-z,z-b[3]);
  if(d<=1.65)return 0;
  if(d<4.5)amp=min(amp,ease((d-1.65)/2.85))
 }
 for(const b of beach.duneLogs){
  const d=max(b[0]-x,x-b[1],b[2]-z,z-b[3]);
  if(d<=.23)return 0;
  if(d<1.52)amp=min(amp,ease((d-.23)/1.29))
 }
 const breeze=.127*x+.275*z+.66*sin(z*.219)+.52*sin(x*.29-z*.11);
 const crest=.5+.5*sin(breeze),tail=.5+.5*cos(.225*x-.403*z+sin(z*.126+x*.29));
 let rise=0;
 for(const [cx,cz] of crests){
  const u=(x-cx)*.165,v=(z-cz+.24*(x-cx))*.246;
  const r=1-u*u-v*v;
  if(r>0)rise=max(rise,.241*r*r)
 }
 return amp*(.013+.18*crest*crest+.079*tail*crest+rise)*(.86+.14*cos(.27*x+.146*z))
}
let field;
function dunes(){
 if(field)return field;
 field=new Float32Array((cols+1)*(rows+1));
 for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++)
  field[j*(cols+1)+i]=ripple(x0+i*pitch,z0+j*pitch);
 return field
}
// Same diagonal and barycentric height as the indexed sand grid.
export function sandRise(x,z){
 if(z<=0||z>=58||x<x0||x>=x0+cols*pitch)return 0;
 const a=(x-x0)/pitch,b=(z-z0)/pitch,i=Math.floor(a),j=Math.floor(b);
 const m=j*(cols+1)+i,u=a-i,v=b-j,k=m+cols+1,h=dunes();
 return u+v<=1?h[m]*(1-u-v)+h[m+1]*u+h[k]*v:
                h[k+1]*(u+v-1)+h[m+1]*(1-v)+h[k]*(1-u)
}

function geometry(){
 const pos=[],uv=[],indices=[],field=dunes();
 const vertex=(x,y,z)=>{
  pos.push(x,y+base,z);
  uv.push((x+.81*sin(z*.272)+.28*sin(z*.27+x*.33))*.158,
   (z+.331*sin(.227*x+z*.183)+.22*sin(.517*x-.237*z))*.158)
 };
 const left=[],right=[];
 for(let x=x0-5;x> -1800;x-=Math.abs(x)<370?5:Math.abs(x)<786?11:32)left.push(x);
 for(let x=x0+cols*pitch+5;x<1800;x+=x<370?5:x<786?11:32)right.push(x);
 left.reverse();
 const stride=cols+1+left.length+right.length;
 const depths=[.09,.28,.53,.79,1.09,1.6,2.2,3.,4.,5.,6.5,8.,10.,12.,14.,16.,18.,20.,22.,.09+shelfLength];
 // The same physical sand mesh, texture and normal field continue
 // underneath the foam. No lip or overlapping strip at the waterline.
 for(let j=-1;j<=rows+depths.length;j++){
  const z=j===-1?-6:j<=rows?z0+j*pitch:60+depths[j-rows-1];
  const edge=sandBottom(z)-base;
  const extend=x=>{
   const y=z+coastBend676(x)*ease((z+4)/56);
   vertex(x,edge+dune676(x,z),y)
  };
  left.forEach(extend);
  for(let i=0;i<=cols;i++)vertex(x0+i*pitch,j>=0&&j<=rows?field[j*(cols+1)+i]:edge,z);
  right.forEach(extend);
  if(j<0)continue;
  for(let i=0;i<stride-1;i++){
   const p=j*stride+i;indices.push(p,p+stride,p+1,p+1,p+stride,p+stride+1)
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.BufferAttribute(new Float32Array(pos),3));
 g.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2));
 g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere();return g
}

function repeating(size,draw){
 const c=document.createElement('canvas');c.width=c.height=size;
 const g=c.getContext('2d'),image=g.createImageData(size,size);
 draw(image.data);g.putImageData(image,0,0);
 const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=1000;t.anisotropy=4;
 return t
}
function driftPrint(){
 // A fine grain colour layer and independent height/roughness channels.
 // Evaluate the periodic heightfield once, then use GPU mip filtering.
 const n=256,data=new Uint8ClampedArray(n*n*4);let seed=514669;
 const random=()=>((seed=imul(seed,1664525)+1013904223>>>0)/4294967296);
 const map=repeating(n,p=>{
  for(let y=0;y<n;y++){
   const v=tau*y/n;
   for(let x=0;x<n;x++){
    const u=tau*x/n,i=(y*n+x)*4;
    const phase=9*v+2.4*sin(u+v)+1.15*sin(2*u-2*v)+.35*cos(4*u+3*v);
    const crest=(sin(phase)+.21*sin(2*phase+.72))*(.63+.32*cos(3*u+2*v));
    const flake=random(),grain=random()+random()-1;
    const fleck=flake<.005?-51:flake>.993?26:0;
    const value=14*grain+fleck+crest*2.85+1.4*sin(5*u-4*v)+1.6*cos(3*u+v);
    p[i]=239+value;p[i+1]=205+value;p[i+2]=149+value*.89;p[i+3]=255;
    data[i]=125+27*crest+grain*17+fleck;
    data[i+1]=213+grain*29-crest*11;data[i+2]=159;data[i+3]=255
   }
  }
 });
 map.colorSpace=T.SRGBColorSpace;
 const relief=repeating(n,p=>p.set(data));
 return {map,relief}
}

// The swash and the dark wet margin follow the same curved edge. At the
// shoreline the water grid is a few centimetres above the dry beach.
export const swash=`
 float front15(float x,float t){
  return 1.267*t+.45*sin(.367*x)+.51*sin(.164*x+.28*t)+.172*cos(.757*x-.215*t);
 }
 float swash14(float x,float t){
  return .68+.461*cos(front15(x,t))+.137*sin(.713*x+.35*t)+.055*sin(1.912*x-.57*t);
 }
 float surging15(float d,float x,float t){
  float wave=cos(front15(x,t)+1.19*d+.11*sin(.74*d+.13*x));
  float set=.5+.5*cos(.366*t+.224*d+.171*x);
  return (.58+.42*set)*pow(.5+.5*wave,2.7);
 }
`;
export function buildBeach(scene,uniform,signal){
 const {map,relief}=driftPrint();
 const material=new MeshStandardMaterial({map,bumpMap:relief,bumpScale:.015,roughnessMap:relief,roughness:1,metalness:0});
 material.name='Dune ripples • golden shell sand';
 material.onBeforeCompile=s=>{
  s.uniforms.beachNight=uniform.night518;s.uniforms.beachTime=uniform.time;
  s.vertexShader='varying vec3 beachSite;\n'+s.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\nbeachSite=position;');
  s.fragmentShader='varying vec3 beachSite; uniform float beachNight,beachTime;\n'+swash+coastGLSL676+s.fragmentShader
   .replace('#include <color_fragment>',`#include <color_fragment>
   // The pool has a true tiled floor below sea level. Preserve the dry ladder approach.
   if(beachSite.x>98.2 && beachSite.x<177.8 && beachSite.z>4.2 && beachSite.z<55.8 &&
      (beachSite.x>103.055 || abs(beachSite.z-30.2)>1.89))discard;
   float coast14=beachSite.z-60.09-coast676(beachSite.x);
   float drift14=.53*sin(beachSite.x*.39+beachSite.z*.66)+.47*sin(beachSite.z*.83-beachSite.x*.28);
   float foothills676=smoothstep(165.,221.,abs(beachSite.x))*smoothstep(.46,2.5,beachSite.y);
   diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.123,.365,.124),vec3(.208,.42,.138),.5+.5*drift14),foothills676);
   float wet14=smoothstep(-3.27,-.34,coast14+.54*drift14+.44*swash14(beachSite.x,beachTime));
   float crest14=smoothstep(.015,.22,beachSite.y);
   diffuseColor.rgb*=mix(vec3(1.06,1.034,.985),vec3(.54,.536,.521),wet14)*(1.+drift14*.052+.063*crest14);
   `)
   .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
    roughnessFactor=mix(roughnessFactor,.33,wet14);
   `)
   .replace('#include <opaque_fragment>',`
    outgoingLight+=beachNight*diffuseColor.rgb*vec3(.256,.119,.048);
    outgoingLight+=wet14*vec3(.048,.085,.103)*(1.-.76*beachNight);
    if(coast14>0.){
     float light15=sin(beachSite.x*3.+beachTime)+sin(beachSite.z*3.+sin(beachSite.x+beachTime*.3))
       +cos(beachSite.x*4.-beachSite.z*2.-beachTime);
     float fleck15=pow(max(0.,1.-abs(light15)*.6),5.);
     vec3 water15=mix(vec3(.50,.63,.423),vec3(.066,.266,.249),smoothstep(.0,12.,coast14));
     water15=mix(water15,vec3(.004,.092,.127),smoothstep(10.,23.,coast14));
     outgoingLight=mix(outgoingLight,water15*(1.-.72*beachNight),smoothstep(.0,12.,coast14));
     outgoingLight+=vec3(.078,.106,.082)*fleck15*smoothstep(.15,3.,coast14)*(1.-.92*beachNight)*(1.-smoothstep(8.,19.,coast14));
    }
    #include <opaque_fragment>`)
   .replace('#include <fog_fragment>',`#include <fog_fragment>
    #ifdef USE_FOG
     gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,smoothstep(245.,680.,vFogDepth));
    #endif
   `)
 };
 material.customProgramCacheKey=()=>'shore-sand-6816';
 const sand=new T.Mesh(geometry(),material);
 sand.name='Warm beach and tide wash';sand.receiveShadow=true;sand.castShadow=false;
 scene.add(sand);
 signal.addEventListener('abort',()=>{
  sand.geometry.dispose();map.dispose();relief.dispose();material.dispose()
 },{once:true})
}

// Tiled foam on breaking waves. A warped cellular field yields filaments
// along cell boundaries, small bubble cores and broken patches in RGB.
// Generate once, keeping the fragment shader to two mipmapped reads.
export function foamPrint65(signal){
 const n=256,res=15;
 let seed=29137;
 const rand=()=>((seed=imul(seed,1664525)+1013904223>>>0)/4294967296);
 const points=Array.from({length:res*res},()=>[.08+.84*rand(),.08+.84*rand(),rand()]);
 const tex=repeating(n,p=>{
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const u=x*tau/n,v=y*tau/n;
   const a=x*res/n+.31*sin(4*v+.9*cos(3*u))+.087*sin(11*v-6*u);
   const b=y*res/n+.31*cos(3*u+.7*sin(4*v))+.085*cos(9*u+7*v);
   const ix=Math.floor(a),iy=Math.floor(b);
   let first=8,second=8,shade=0;
   for(let j=iy-1;j<=iy+1;j++)for(let i=ix-1;i<=ix+1;i++){
    const pt=points[(j+res)%res*res+(i+res)%res];
    const d=(a-i-pt[0])**2+(b-j-pt[1])**2;
    if(d<first){second=first;first=d;shade=pt[2]}
    else if(d<second)second=d
   }
   const k=4*(y*n+x),core=Math.sqrt(first);
   p[k]=255*(1-ease((Math.sqrt(second)-core)*4.3));
   p[k+1]=255*(1-ease(core*3.8))*(.38+.62*shade);
   p[k+2]=127+57*sin(3*u+v+1.74*sin(3*v))+46*cos(4*v-2*u+.91*sin(6*u+v))+24*(2*shade-1);
   p[k+3]=255
  }
 });
 tex.name='Breaking water • lace and bubbles';
 tex.generateMipmaps=true;tex.minFilter=1008;tex.magFilter=1006;
 signal.addEventListener('abort',()=>tex.dispose(),{once:true});
 return tex
}
// Seamless tangent slopes in RG, crest height in B, a second current
// in A. All channels use integer harmonics to join at the wrap boundary.
export function waterPrint(signal,renderer){
 const n=512,h=new Float32Array(n*n);
 const tex=repeating(n,p=>{
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const i=y*n+x,u=x*tau/n,v=y*tau/n;
   const curl=sin(3*u+v),drift=cos(u-3*v),eddy=cos(4*u+3*v);
   const a=6*v+2*u+1.61*curl+.89*drift,b=11*v-3*u+.82*cos(u-6*v);
   const c=18*v+4*u+1.18*eddy;
   h[i]=.44*sin(a)+.25*sin(b)+.146*sin(c)+.067*sin(11*u+8*v)+.04*sin(7*u-24*v)
     +.021*sin(15*u+35*v+2*drift)+.011*sin(12*u-51*v+3*curl);
   p[4*i+3]=128+59*sin(3*v-2*u+.78*curl)+40*cos(7*v+3*u+drift)+28*sin(13*v-5*u+eddy)
  }
  // Scale central differences by texel density to keep the same wave energy.
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const i=y*n+x,prev=(x+n-1)%n,next=(x+1)%n;
   p[4*i]=127.5+(h[y*n+next]-h[y*n+prev])*1.5*n;
   p[4*i+1]=127.5+(h[(i+n)%(n*n)]-h[(i+n*n-n)%(n*n)])*.75*n;
   p[4*i+2]=127.5+h[i]*121
  }
 });
 tex.name='Ocean • crossing swells';
 tex.generateMipmaps=true;
 // Numeric constants match Three's LinearMipmapLinearFilter / LinearFilter
 // in this tree-shaken renderer.
 tex.minFilter=1008;tex.magFilter=1006;
 tex.anisotropy=Math.max(1,renderer.capabilities.getMaxAnisotropy());
 signal.addEventListener('abort',()=>tex.dispose(),{once:true});return tex
}
