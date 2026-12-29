import {sandSign} from './beach.js';
import {pierY} from './promenade-layout.js';
import * as T from './three.js?v=18a1fb25';
import {InstancedMesh} from './coast-instances.js';
import {westStrings,eastStrings,entryHooks,pierStrings,gameStrings} from './light-layout.js';
import {stringAnchors,centerZ} from './dock.js?v=7f56554600';
import {pierGate} from './land.js?v=2612271115';
const iron='metal:#27383d',copper='metal:#d9964b',oak='wood:#d59a66';
const globes='Porcelain G40 sockets and glass';

function post(b){
 // Normalised height is scaled per foundation. Plane the eight faces with
 // a narrow arris so the tangents and atlas grain follow each timber.
 const section=(r,y)=>{
  const u=r*.74;
  return [[u,y,r],[r,y,u],[r,y,-u],[u,y,-r],[-u,y,-r],[-r,y,-u],[-r,y,u],[-u,y,r]]
 }
 function bevel(a,y,r,h,m,cap=false){
  const l=section(a,y),u=section(r,h)
  for(let i=0;i<8;i++){
   const j=(i+1)%8
   b.quad(l[i],l[j],u[j],u[i],m)
   if(cap)b.tri(u[i],u[j],[0,h,0],m)
  }
 }
 bevel(.122,0,.122,.018,iron)
 bevel(.122,.018,.103,.032,copper)
 bevel(.103,.032,.103,.108,'wood:#9e5936')
 bevel(.107,.108,.107,.119,iron)
 bevel(.107,.119,.081,.129,copper)
 bevel(.081,.129,.073,.966,oak)
 bevel(.093,.93,.093,.953,iron)
 bevel(.093,.953,.077,.96,copper)
 bevel(.085,.96,.085,1.008,iron)
 bevel(.099,1.008,.099,1.016,copper)
 bevel(.099,1.016,.025,1.029,'metal:#875739',true)
 for(const s of [-1,1]){
  for(const y of [.044,.093,.94]){
   const r=y>.9?.097:.107
   b.tube(s*(r-.009),y,0,s*(r+.005),y,0,.019,.019,copper,6)
  }
  b.box(0,.972,s*.183,.101,.022,.242,'wood:#985a35')
  b.box(0,.972,s*.291,.111,.026,.033,copper)
  b.box(0,.905,s*.082,.046,.038,.021,iron)
  b.tube(0,.894,s*.084,0,.964,s*.245,.014,.014,iron,5)
 }
}
function globe(b){
 // One low-polygon porcelain lampholder and rounded milk-glass bulb.
 b.tube(0,.018,0,0,-.086,0,.024,.048,iron,5);
 b.tube(0,-.078,0,0,-.103,0,.048,.049,copper,5);
 b.ball(0,-.179,0,.098,.098,.098,'glow:#fff2c6',8)
}
export function railingStrand(b,A,B){
 const [x,z,,y]=A,[X,Z,,Y]=B,r=Math.hypot(X-x,Z-z),n=Math.max(3,2*Math.round((r/1.22-1)/2)+1);
 const sag=Math.min(.534,r*.043);
 // Solve a catenary through unequal end heights. Shift the low point
 // along the span when the deck climbs or the roof heights differ.
 const a=r*r/(8*sag),mid=r*.5-a*Math.asinh((Y-y)/(2*a*Math.sinh(.5*r/a)));
 const base=Math.cosh(mid/a);
 let prior=[x,y,z];
 for(let i=1;i<=n;i++){
  const f=i/n,h=y+a*(Math.cosh((r*f-mid)/a)-base);
  const p=[x+(X-x)*f,h,z+(Z-z)*f];
  b.tube(...prior,...p,.015,.015,iron,4);prior=p;
  if(i<n)b.repeat(globes,...p,0,globe)
 }
}
function frame(b,nodes){
 for(const [x,z,h,H] of nodes)b.repeat('Oiled string-light posts',x,h,z,0,post,[1,H-h,1])
}
function rails(b,rows){
 for(let i=1;i<rows.length;i++){
  for(const side of [0,1]){
   const a=rows[i-1][side],c=rows[i][side];
   // Frame the sand marquee from either side. A sagging strand across
   // this bay would still put bulbs over the title on elevated cameras.
   if(rows===westStrings&&!side&&a[0]<sandSign[0]&&c[0]>sandSign[0])continue;
   railingStrand(b,a,c)
  }
 }
}
function finish(b,kit){
 const group=b.finish();
 // The atlas already tracks the room clock. Increase the contrast of
 // its emissive tile only on these small glass bulbs after twilight.
 const mesh=group.getObjectByName(globes);
 const atlas=mesh.material,lit=atlas.clone();
 lit.name='G40 • warm white';lit.userData.coastShared=true;
 mesh.material=lit;
 mesh.onBeforeRender=()=>{lit.emissiveIntensity=.102+atlas.emissiveIntensity*1.93};
 // A faint, depth-tested diffusion spot follows each globe at night.
 // Reuse the sockets' instance buffer and fade away past the next block.
 const glow=new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms:{power:{value:0}},
  vertexShader:`
   varying vec2 spot;varying float strength;uniform float power;
   void main(){
    vec4 mv=modelViewMatrix*instanceMatrix*vec4(0.,-.179,0.,1.);
    spot=uv*2.-1.;
    strength=power*(1.-smoothstep(27.,64.,-mv.z))*smoothstep(.4,1.,-mv.z);
    mv.xy+=spot*.512*strength;
    gl_Position=projectionMatrix*mv;
   }`,
  fragmentShader:`
   varying vec2 spot;varying float strength;
   void main(){
    float r=dot(spot,spot);
    gl_FragColor=vec4(1.,.615,.224,strength*.56*exp(-5.*r)/(1.+4.*r));
   }`
 });
 const aura=new InstancedMesh(new T.PlaneGeometry(1,1),glow,mesh.count);
 aura.instanceMatrix=mesh.instanceMatrix;aura.castShadow=false;
 aura.onBeforeRender=()=>{glow.uniforms.power.value=Math.max(0,(atlas.emissiveIntensity-.19)/1.32)};
 group.add(aura);
 kit.signal?.addEventListener('abort',()=>{
  aura.dispose();aura.geometry.dispose();glow.dispose();lit.dispose()
 },{once:true})
}
export function hangLights(kit){
 const gate=[-1,1].map(s=>[s*pierGate.x,pierGate.z,0,pierGate.sill-.46]);
 for(const [index,rows] of [westStrings,eastStrings].entries()){
  const b=kit.build('Shore Street • G40 '+index);b.caster(false);
  frame(b,rows.flat());rails(b,rows);
  const edge=index?rows[0]:rows[rows.length-1];
  railingStrand(b,edge[0],entryHooks[index]);
  finish(b,kit)
 }
 const pier=kit.build('Main pier • G40');pier.caster(false);
 frame(pier,[...entryHooks,...pierStrings.flat()]);rails(pier,[entryHooks,...pierStrings.slice(0,-1),gate,pierStrings.at(-1)]);
 finish(pier,kit);
 const plaza=kit.build('Carnival • G40');plaza.caster(false);
 frame(plaza,gameStrings.flat());
 rails(plaza,[pierStrings[pierStrings.length-1],...gameStrings]);
 const rim=stringAnchors.map(([x,y,z])=>[x,z,pierY,y]);
 frame(plaza,rim);
 // Each run follows its own railing from the neck to the rear of
 // the circle. Leave the central sky and the Vault marquee unobstructed.
 const last=gameStrings[gameStrings.length-1];
 const right=rim.slice(0,rim.length/2),left=rim.slice(rim.length/2).reverse();
 // Omit the single chord crossing the Vault, including the cable,
 // bulbs and night glow. The other side still lights both wheels.
 for(const [side,edge] of [left,right].entries()){
  let prior=last[side];
  for(const post of edge){
   if(side||prior[1]>centerZ||post[1]<centerZ)railingStrand(plaza,prior,post);
   prior=post
  }
 }
 finish(plaza,kit)
}
