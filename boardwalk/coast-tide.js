// Terrain colour and the foamy wash share the same ocean epoch as the rides.
// Ground relief is visual. It never changes the server's ground plane, the
// vehicle contact simulation or a mission's stored position.
import * as T from './three.js?v=18a1fb25';
import {MeshStandardMaterial} from './coast-pbr.js';
import solids,{roofs} from './solids.js?v=0728212e06';
import {paths,beachToys} from './hub-layout.js';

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

const x0=-128,z0=-2,cols=146,rows=40,pitch=1.55;
const mask=[...solids,...roofs].filter(b=>b[3]>=0&&b[2]<shore&&b[4]<=4.1);
mask.push(...paths,...beachToys);
function ripple(x,z){
 if(z<.5||z>56||abs(x)<6)return 0;
 // Flatten the service apron, race, huts, furniture, grass beds and
 // approaches. Outside the playable area the wind ridges can rise higher.
 let amp=ease((z-.5)/6)*ease((56-z)/6)*ease((abs(x)-6)/3);
 if(x< -56)amp*=ease(max(z-47,x+62)/6);
 if(!amp)return 0;
 for(const b of mask){
  const d=max(b[0]-x,x-b[1],b[2]-z,z-b[3]);
  if(d<=1.65)return 0;
  if(d<4.5)amp=min(amp,ease((d-1.65)/2.85))
 }
 const breeze=.182*x+.354*z+.75*sin(z*.243)+.63*sin(x*.378-z*.11);
 const crest=.5+.5*sin(breeze);
 const tail=.5+.5*cos(.39*x-.71*z+sin(z*.31+x*.59));
 return amp*(.012+.093*crest*crest+.033*tail*crest)*(.79+.21*cos(.39*x+.17*z))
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
  uv.push((x+.59*sin(z*.57)+.19*sin(z*.34+x*.57))*.256,
   (z+.315*sin(x*.41+z*.29)+.21*sin(x*.81-z*.26))*.256)
 };
 const stride=cols+5;
 for(let j=-1;j<=rows+1;j++){
  const z=j===-1?-6:j===rows+1?shore:z0+j*pitch;
  const swell=ease(z/6)*ease((53-z)/13);
  vertex(-220,0,z);vertex(-148,.29*swell*(.7+.3*sin(.56*z)),z);
  for(let i=0;i<=cols;i++)vertex(x0+i*pitch,j>=0&&j<=rows?field[j*(cols+1)+i]:0,z);
  vertex(126,.49*swell*(.72+.28*sin(.43*z)),z);vertex(220,0,z);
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
    const phase=19*v+2.5*sin(2*u+v)+1.9*sin(3*u-4*v)+.48*cos(6*u+3*v);
    const crest=sin(phase)+.35*sin(2*phase+.72);
    const flake=random(),grain=random()+random()-1;
    const fleck=flake<.005?-51:flake>.993?26:0;
    const value=19*grain+fleck+crest*5.5+2*sin(5*u-4*v)+2*cos(3*u+v);
    p[i]=239+value;p[i+1]=199+value;p[i+2]=137+value*.89;p[i+3]=255;
    data[i]=125+51*crest+grain*26+fleck;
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
 float swash14(float x,float t){
  return .32+.21*sin(t*1.16+.27*x+sin(.4*x))+.135*sin(.92*x+.88*t)+.043*sin(3.12*x-1.73*t);
 }
`;
export function buildBeach(scene,uniform,signal){
 const {map,relief}=driftPrint();
 const material=new MeshStandardMaterial({map,bumpMap:relief,bumpScale:.033,roughnessMap:relief,roughness:1,metalness:0});
 material.name='Dune ripples • golden shell sand';
 material.onBeforeCompile=s=>{
  s.uniforms.beachNight=uniform.night518;s.uniforms.beachTime=uniform.time;
  s.vertexShader='varying vec3 beachSite;\n'+s.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\nbeachSite=position;');
  s.fragmentShader='varying vec3 beachSite; uniform float beachNight,beachTime;\n'+swash+s.fragmentShader
   .replace('#include <color_fragment>',`#include <color_fragment>
   float coast14=beachSite.z-60.09;
   float drift14=.53*sin(beachSite.x*.39+beachSite.z*.66)+.47*sin(beachSite.z*.83-beachSite.x*.28);
   float wet14=smoothstep(-3.35,-.43,coast14+.54*drift14+.36*swash14(beachSite.x,beachTime));
   float crest14=smoothstep(.015,.12,beachSite.y);
   diffuseColor.rgb*=mix(vec3(1.06,1.034,.985),vec3(.56,.548,.528),wet14)*(1.+drift14*.052+.063*crest14);
   `)
   .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
    roughnessFactor=mix(roughnessFactor,.33,wet14);
   `)
   .replace('#include <opaque_fragment>',`
    outgoingLight+=beachNight*diffuseColor.rgb*vec3(.256,.119,.048);
    outgoingLight+=wet14*vec3(.048,.085,.103)*(1.-.76*beachNight);
    #include <opaque_fragment>`)
 };
 material.customProgramCacheKey=()=>'shore-sand-14';
 const sand=new T.Mesh(geometry(),material);
 sand.name='Warm beach and tide wash';sand.receiveShadow=true;sand.castShadow=false;
 scene.add(sand);
 signal.addEventListener('abort',()=>{
  sand.geometry.dispose();map.dispose();relief.dispose();material.dispose()
 },{once:true})
}

// A paired, periodic slope field. Red and green tilt the normal in different
// directions. Blue preserves the high-frequency foam breakup at the shore.
export function waterPrint(signal){
 const n=128,h=new Float32Array(n*n);
 let seed=204003;
 const tex=repeating(n,p=>{
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const u=x*tau/n,v=y*tau/n;
   const a=6*v+2*u+1.61*sin(3*u+v)+.89*cos(u-3*v),b=11*v-3*u+.82*cos(u-6*v);
   const c=18*v+4*u+1.18*cos(4*u+3*v);
   h[y*n+x]=.44*sin(a)+.25*sin(b)+.146*sin(c)+.067*sin(11*u+8*v)+.04*sin(7*u-24*v)
  }
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const i=y*n+x,prev=(x+n-1)%n,next=(x+1)%n;
   p[4*i]=127+(h[y*n+next]-h[y*n+prev])*206;
   p[4*i+1]=127+(h[(i+n)%(n*n)]-h[(i+n*n-n)%(n*n)])*104;
   p[4*i+2]=127+h[i]*121;
   p[4*i+3]=((seed=imul(seed,1664525)+1013904223>>>0)>>>24)
  }
 });
 tex.anisotropy=1;
 signal.addEventListener('abort',()=>tex.dispose(),{once:true});return tex
}
