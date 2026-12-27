import {pierPlan,approachLamps} from './layout.js?v=0728212e06';
// Copper and enameled iron. Each of the six amber panes is bounded by
// physical mullions, a skirt and a vented cap, with a soft glow at night.
import {batch} from './tackle.js?v=2612271115';
import {lift517,pierGate} from './land.js?v=2612271115';
import {lampPositions} from './dock.js?v=7f56554600';
const iron=0x122c40,blue=0x185169,bronze=0xb96c36,rim=0xefbb67;
export function lightPier(scene,p,idx,uniform){
 const b=batch(),pane=batch(),headings=[];
 const ring=(x,y,z,h,r,R,t,n=8)=>b.tube(x,y,z,x,y+h,z,r,R,t,n);
 const sleeve=(x,z,y,top)=>{
  ring(x,y,z,.11,.198,.19,iron);
  ring(x,y+.1,z,.36,.163,.107,blue);
  ring(x,y+.44,z,.071,.134,.121,bronze);
  ring(x,y+.51,z,top-y-.51,.084,.063,blue);
  for(const yy of [y+.56,top-.27,top-.115])ring(x,yy,z,.045,.093,.093,rim)
 };
 function lantern(x,y,z,s){
  headings.push([x,y,z]);
  const lathe=(h,d,r,R,t,n=6)=>ring(x,y+s*h,z,d*s,r*s,R*s,t,n);
  lathe(-.39,.093,.074,.19,iron);lathe(-.304,.05,.22,.22,bronze);
  lathe(-.255,.032,.204,.204,iron);lathe(.217,.046,.255,.26,iron);
  lathe(.261,.031,.296,.296,rim);lathe(.29,.157,.305,.104,blue);
  lathe(.445,.045,.111,.096,bronze);lathe(.49,.069,.075,.057,iron);
  lathe(.555,.056,.051,.008,rim);
  const v=(i,h,r)=>[x+s*r*Math.cos((i-1.5)*Math.PI/3),y+h*s,z+s*r*Math.sin((i-1.5)*Math.PI/3)];
  for(let i=0;i<6;i++){
   // Three colour bands grade the glass from honey edges to warm milk.
   for(const [lo,hi,col] of [[-.224,-.17,0xffbc5a],[-.17,.149,i%2?0xffe29c:0xffefbb],[.149,.22,0xffc967]]){
    const a=h=>.196+h*.107;
    pane.panel(v(i,lo,a(lo)),v(i+1,lo,a(lo)),v(i+1,hi,a(hi)),v(i,hi,a(hi)),col)
   }
   b.tube(...v(i,-.239,.184),...v(i,.237,.233),.023*s,.022*s,iron,4);
   // Folded roof seam
   const k=v(i,.301,.298),u=v(i,.449,.106);
   b.panel(k,v(i+.035,.301,.298),v(i+.035,.449,.106),u,bronze)
  }
 }
 // Fixed vertex ranges from coast.bin, validated at import in upgradeCoast.
 // Derive pole origins from the moved mesh so a relocated bench never
 // leaves an old lamp, or a hovering light source on the promenade.
 const remove=new Uint8Array(p.length/3);
 // The full-width gateway now replaces the central posts and the old arch.
 remove.fill(1,255207,258372);
 function replace(start,end){
  remove.fill(1,start,end);
  let l=Infinity,r=-Infinity,n=Infinity,f=-Infinity;
  for(let i=3*start;i<3*end;i+=3){
   l=Math.min(l,p[i]);r=Math.max(r,p[i]);n=Math.min(n,p[i+2]);f=Math.max(f,p[i+2]);
  }
  return [(l+r)/2,(n+f)/2]
 }
 for(let i=0;i<5;i++){
  const base=159612+1341*i,[x,z]=replace(base,base+1341);
  sleeve(x,z,0,4.23);
  b.tube(x-.55,4.22,z,x+.55,4.22,z,.054,.054,iron);
  for(const side of [-1,1]){
   const X=x+side*.5;
   b.tube(x,3.86,z,X,4.22,z,.032,.042,bronze,6);
   lantern(X,4.22+.39,z,1)
  }
 }
 for(const base of [193120,198403,203777,209429,214803]){
  const [x,z]=replace(base,base+575);
  sleeve(x,z,2,5.09);lantern(x,5.5,z,1.09)
 }
 // The pier kit takes over the entire legacy approach, including the
 // original railwork, planks and marker poles. Leave the gateway intact.
 remove.fill(1,229007,243711);
 for(const side of [-1,1]){
  const {x,z}=pierGate,y=5.09+lift517(z),X=side*(x+.72);
  b.tube(side*(x+.14),y,z,X,y,z,.06,.048,blue);
  b.tube(side*(x+.166),y-.35,z,X,y,z,.042,.029,bronze);
  lantern(X,y+.401,z,1.12)
 }
 // Physical lanterns on these spans are now instanced with the timber.
 // Reuse the halo shader for the light on the panes at twilight.
 for(const z of approachLamps){
  const y=lift517(z);
  for(const x of [-pierPlan.lamp,pierPlan.lamp])headings.push([x,y+5.476,z])
 }
 headings.push(...lampPositions);
 const post=b.staticMesh(scene);post.name='Boardwalk • lantern frames';post.castShadow=false;
 // Billboards for the glass glow reuse the existing pane draw. A red
 // marker on six coincident vertices identifies each halo to the shader.
 headings.push([-52,13.05,118]);
 for(const p of headings)pane.panel(p,p,p,p,0xff0000);
 const glass=pane.staticMesh(scene,true);glass.name='Boardwalk • inset glass';glass.userData.headings=headings;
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
