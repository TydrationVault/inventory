import * as T from './three.js?v=18a1fb25';
import {InstancedMesh} from './coast-instances.js';
import {westStrings,eastStrings,pierStrings,gameStrings} from './light-layout.js';
import {lampPositions} from './dock.js?v=7f56554600';
import {pierGate} from './land.js?v=2612271115';
const iron='metal:#27383d',copper='metal:#d9964b',oak='wood:#d59a66';
const globes='Porcelain G40 sockets and glass';

function post(b){
 // The cap is the fixing point for all wires. One unit high so the same
 // mesh fits on the pier, tapered boardwalk and low rooftop brackets.
 b.box(0,.501,0,.142,1.002,.142,oak);
 b.box(0,.059,0,.173,.118,.173,iron);
 for(const y of [.116,.951,.979])b.box(0,y,0,.181,.012,.181,copper);
 b.box(0,.987,0,.16,.061,.16,iron);
 b.box(0,1.016,0,.187,.011,.187,copper)
}
function globe(b){
 // One low-polygon porcelain lampholder and rounded milk-glass bulb.
 b.tube(0,.018,0,0,-.086,0,.024,.048,iron,5);
 b.tube(0,-.078,0,0,-.103,0,.048,.049,copper,5);
 b.ball(0,-.179,0,.098,.098,.098,'glow:#fff2c6',8)
}
function strand(b,A,B,extra=0){
 const [x,z,,y]=A,[X,Z,,Y]=B,r=Math.hypot(X-x,Z-z),n=Math.max(3,2*Math.round((r/1.22-1)/2)+1);
 const sag=Math.min(.933,r*.059)+extra;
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
function cross(b,rows){
 for(let i=1;i<rows.length;i++){
  const [a,c]=rows[i-1],[d,e]=rows[i];
  strand(b,a,e);strand(b,c,d,.285)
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
  frame(b,rows.flat());cross(b,rows);
  const edge=index?rows[0]:rows[rows.length-1];
  strand(b,edge[0],gate[index]);strand(b,edge[1],gate[index]);
  finish(b,kit)
 }
 const pier=kit.build('Main pier • G40');pier.caster(false);
 frame(pier,pierStrings.flat());cross(pier,[gate,...pierStrings]);
 finish(pier,kit);
 const plaza=kit.build('Carnival • G40');plaza.caster(false);
 frame(plaza,gameStrings.flat());
 cross(plaza,[pierStrings[pierStrings.length-1],...gameStrings]);
 const rim=lampPositions.map(([x,y,z])=>[x,z,2,y]);
 frame(plaza,rim);
 // Clear the Vault's sight line, both swim ladder cutouts and the
 // cabinets. Return to the same shoulders as the fifty-sided railing.
 const last=gameStrings[gameStrings.length-1];
 const right=rim.slice(0,5),left=rim.slice(5).reverse();
 cross(plaza,[last,[left[0],right[0]],[left[1],right[1]],[left[2],right[2]]]);
 for(const side of [right,left])for(let i=1;i<side.length;i++)strand(plaza,side[i-1],side[i]);
 finish(plaza,kit)
}
