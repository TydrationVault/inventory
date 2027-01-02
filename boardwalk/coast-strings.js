import {pierY} from './promenade-layout.js';
import * as T from './three.js?v=18a1fb25';
import {InstancedMesh} from './coast-instances.js';
import {westStrings,eastStrings,entryHooks,pierStrings,gameStrings} from './light-layout.js';
import {stringAnchors} from './dock.js?v=7f56554600';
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
export function railingStrand(b,A,B,count){
 const [x,z,,y]=A,[X,Z,,Y]=B,r=Math.hypot(X-x,Z-z),n=count+1;
 const sag=Math.min(.61,r*.04);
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
// Distribute each railing's existing G40 bulb inventory in proportion
// to length. Cumulative rounding conserves every bulb when a post moves.
function garland(b,line,count){
 const lengths=line.slice(1).map(([x,z],i)=>Math.hypot(x-line[i][0],z-line[i][1]));
 const total=lengths.reduce((a,b)=>a+b,0);
 let distance=0,used=0;
 for(const [i,length] of lengths.entries()){
  distance+=length;
  const end=Math.round(count*distance/total);
  railingStrand(b,line[i],line[i+1],end-used);
  used=end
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
 for(const [index,all] of [westStrings,eastStrings].entries()){
  // Keep the original inventory over the town. Build the extended runs
  // in short cullable blocks, sharing the last post of the preceding one.
  const rows=index?all.slice(0,4):all.slice(-6);
  const extension=index?all.slice(3):all.slice(0,-5).reverse();
  for(let i=0;i<extension.length-1;i+=3){
   const ends=extension.slice(i,i+4);
   const wing=kit.build('Shore Street • G40 '+index+' • '+i);wing.caster(false);
   frame(wing,ends.slice(1).flat());
   for(const side of [0,1]){
    const run=ends.map(pair=>pair[side]);
    garland(wing,run,Math.round(Math.abs(run[0][0]-run.at(-1)[0])*.76))
   }
   if(ends.at(-1)===extension.at(-1))garland(wing,ends.at(-1),3);
   finish(wing,kit)
  }
  const b=kit.build('Shore Street • G40 '+index);b.caster(false);
  frame(b,rows.flat());
  garland(b,rows.map(q=>q[1]),index?58:84);
  const front=rows.map(q=>q[0]);
  if(index)garland(b,[entryHooks[1],...front],64);
  else{
   // No span across the sand marquee.
   garland(b,front.slice(0,-1),60);
   garland(b,[front.at(-1),entryHooks[0]],16)
  }
  finish(b,kit)
 }
 const pier=kit.build('Main pier • G40');pier.caster(false);
 frame(pier,[...entryHooks,...pierStrings.flat()]);
 const plaza=kit.build('Carnival • G40');plaza.caster(false);
 frame(plaza,gameStrings.flat());
 const rim=stringAnchors.map(([x,y,z])=>[x,z,pierY,y]);
 frame(plaza,rim);
 const right=rim.slice(0,rim.length/2),left=rim.slice(rim.length/2).reverse();
 for(const side of [0,1]){
  garland(pier,[entryHooks,...pierStrings,gate].map(q=>q[side]),38);
  const edge=gameStrings[side];
  garland(plaza,[gate[side],...edge],side?37:42);
  garland(plaza,[edge.at(-1),...(side?right:left)],18)
 }
 finish(pier,kit);finish(plaza,kit)
}
