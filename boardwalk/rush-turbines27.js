// Both faces of the Slipstream use the same X-axis geometry. The pressurized
// side is +X, including on the bank whose entire assembly turns through 180°.
import * as T from './three.js?v=18a1fb25';
import {InstancedMesh} from './coast-instances.js';
import {fanPose,gust} from './tidal-sim.js';

const {sin,cos,PI}=Math,tau=2*PI;
const navy=0x0a2349,cobalt=0x1555cb,steel=0x426080,ice=0xbbdbec,
 enamel=0xf4fbff,teal=0x36f3ff,brass=0xffb31c;
function metal(){
 const positions=[],colors=[],index=[],shine=[];
 const paint=new T.Color();
 function vertex(x,r,a,c,emit=0){
  positions.push(x,r*cos(a),r*sin(a));paint.set(c);
  colors.push(paint.r,paint.g,paint.b);shine.push(emit);
  return shine.length-1
 }
 function triangle(a,b,c){index.push(a,b,c)}
 function quad(a,b,c,d){triangle(a,b,c);triangle(a,c,d)}
 // A signed radial profile. Separate surfaces at hard creases, smooth the
 // circumference by sharing each station with the next sector.
 function band(x,r,X,R,c,light=0,n=36,start=0,length=tau){
  const full=length===tau,base=shine.length;
  for(let j=0;j<n+(full?0:1);j++){
   const a=start+j*length/n;
   vertex(x,r,a,c,light);vertex(X,R,a,c,light);
   if(j<n){
    const left=base+j*2,right=full&&j===n-1?base:left+2;
    if(r)triangle(left,right,right+1);
    if(R)triangle(left,right+1,left+1)
   }
  }
 }
 function geometry(){
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(new Float32Array(positions),3));
  geo.setAttribute('color',new T.BufferAttribute(new Float32Array(colors),3));
  geo.setAttribute('glow',new T.BufferAttribute(new Float32Array(shine),1));
  geo.setIndex(index);geo.computeVertexNormals();return geo
 }
 return {vertex,band,quad,triangle,geometry}
}
function nacelle({radius:r,front:f,rear}){
 const {vertex,band,quad,geometry}=metal(),back=-rear;
 // Hollow profile from intake bell through the exhaust lip, then back down
 // the bore. There is no cap hiding the vane assembly behind the impeller.
 band(back,.694,back+.045,.765,steel);
 band(back+.045,.765,back+.16,.79,ice);
 band(back+.16,.79,-.44,.785,navy);
 band(-.44,.785,.251,.79,cobalt,.125);
 band(.251,.79,.283,.813,steel);
 band(.283,.813,f-.073,r,ice,.16);
 band(f-.073,r,f-.009,.794,enamel,.18);
 band(f-.009,.794,f,.756,ice,.12);
 band(f,.756,f-.022,.715,navy);
 band(f-.022,.715,f-.047,.679,teal,.95);
 band(f-.047,.679,.306,.66,steel);
 band(.306,.66,.249,.653,navy);
 band(.249,.653,.222,.653,ice);
 band(.222,.653,-.43,.653,0x081630);
 band(-.43,.653,back+.06,.657,steel);
 band(back+.06,.657,back,.694,teal,.7);
 for(const x of [-.438,.17]){
  band(x,.795,x+.05,.796,navy);
  band(x+.013,.798,x+.03,.798,teal,.83)
 }
 // Six guide vanes join the motor to the intake. Taper them toward the
 // casing so the view through the back also shows the rotating blades.
 for(let i=0;i<6;i++){
  const a=i*tau/6;
  band(-.375,.79,.153,.796,0x337cff,.12,2,a-.067,.134);
  band(-.245,.797,.063,.799,teal,.92,1,a-.014,.028);
  band(f,.756,f-.019,.718,steel,0,1,a-.032,.064);
  const edge=(x,r,span)=>[
   vertex(x,r,a-span,steel),vertex(x,r,a+span,steel)
  ];
  const [a0,a1]=edge(-.49,.198,.18),[b0,b1]=edge(-.49,.656,.05);
  const [c0,c1]=edge(-.342,.198,.18),[d0,d1]=edge(-.342,.656,.05);
  quad(a0,a1,b1,b0);quad(c0,d0,d1,c1);
  quad(a0,b0,d0,c0);quad(a1,c1,d1,b1)
 }
 band(-.644,0,-.635,.105,brass,.42,18);
 band(-.635,.105,-.584,.201,ice,0,18);
 band(-.584,.201,-.42,.216,navy,0,18);
 band(-.42,.216,-.253,.199,steel,0,18);
 band(-.253,.199,-.011,.112,navy,0,18);
 return geometry()
}
function impeller(){
 const {vertex,quad,triangle,band,geometry}=metal();
 // Seven solid, swept airfoils. Change pitch and chord from root to tip.
 // Top and bottom skins meet along rounded leading and trailing edges.
 for(let i=0;i<7;i++){
  const angle=i*tau/7,stations=[0,.25,.6,.88,.93,1];
  let prev;
  for(const u of stations){
   const r=.139+.49*u,pitch=.122-.055*u;
   const outline=[];
   for(let j=0;j<12;j++){
    const phi=j*tau/12,edge=cos(phi);
    const a=angle+.51*u*u+edge*(.302-.087*u);
    const x=.093+pitch*edge+.043*(1-edge*edge)+.027*sin(phi);
    const tip=u>=.93,light=j<6;
    const color=tip?(i===0?brass:enamel):
      j===0||j===1?ice:light?0x22bde9:0x1072b8;
    outline.push(vertex(x,r,a,color,tip?.49:light?.21:.12))
   }
   if(prev)for(let j=0;j<12;j++){
    const k=(j+1)%12;
    quad(prev[j],prev[k],outline[k],outline[j])
   }
   if(u===0||u===1)for(let j=2;j<12;j++){
    const p=outline[0],q=outline[j-1],s=outline[j];
    if(!u)triangle(p,q,s);else triangle(p,s,q)
   }
   prev=outline
  }
 }
 band(-.094,0,-.094,.194,navy,0,24);
 band(-.094,.194,.209,.194,steel,0,24);
 band(.209,.194,.257,.173,ice,.15,24);
 band(.257,.173,.281,.153,navy,0,24);
 band(.281,.153,.372,.122,brass,.41,24);
 band(.372,.122,.41,.068,0xffde75,.48,24);
 band(.41,.068,.41,0,enamel,.6,24);
 return geometry()
}
function paint(){
 const m=new T.MeshLambertMaterial({vertexColors:true});
 m.onBeforeCompile=shader=>{
  shader.vertexShader='attribute float glow;varying float led;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nled=glow;');
  shader.fragmentShader='varying float led;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 V=normalize(vViewPosition);
   vec3 H=normalize(V+normalize((viewMatrix*vec4(-.25,.85,.47,0.)).xyz));
   float spec=pow(max(dot(normal,H),0.),25.);
   outgoingLight+=led*diffuseColor.rgb+vec3(.31,.39,.41)*spec;
   #include <opaque_fragment>`)
 };
 return m
}
// All the air in both banks is a single batch. The strands have closed
// circular cross sections, and droplets travel at varying depths between
// them. All positions come from course time, with no particle allocation.
function jets(){
 const pos=[],seeds=[],indices=[];
 for(let i=0;i<48;i++){
  const spray=i>=12,slices=spray?4:12,sides=spray?4:6;
  for(let j=0;j<=slices;j++)for(let k=0;k<sides;k++){
   const u=j/slices,phi=tau*k/sides;
   const a=pos.length/3;
   pos.push(u,cos(phi),sin(phi));
   seeds.push((.618034*i)%1,(.71349*i+.41)%1,(.34717*i+.27)%1,+spray);
   if(j){
    const b=k===sides-1?a-sides+1:a+1;
    indices.push(a-sides,b-sides,b,a-sides,b,a)
   }
  }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.BufferAttribute(new Float32Array(pos),3));
 geo.setAttribute('jet',new T.BufferAttribute(new Float32Array(seeds),4));
 geo.setIndex(indices);
 geo.computeBoundingSphere();geo.boundingSphere.radius=5;
 return geo
}
function mist(){
 return new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms:{time:{value:0},force:{value:new T.Vector2()}},
  vertexShader:`
   attribute vec4 jet;
   uniform float time;
   uniform vec2 force;
   varying vec4 plume;
   void main(){
    float power=force[gl_InstanceID];
    float rate=1.+floor(jet.y*8.)*.0625;
    float age=fract(time*rate+jet.x+.39*float(gl_InstanceID));
    float drop=jet.w;
    float travel=age*1.38-.20;
    float u=travel+(position.x-.5)*mix(.34+.13*jet.z,.018,drop);
    float x=.49+u*(2.52+power*.82);
    float angle=jet.y*6.283185+u*(1.24+jet.z*.96)+.14*sin(11.*u+jet.z*17.);
    float spread=(.21+jet.z*.34)*(1.+.52*u);
    vec2 path=vec2(cos(angle),sin(angle))*spread*vec2(.81,1.);
    float size=mix(.028,.035*jet.y+.009,drop)*sin(3.141592*position.x);
    vec3 p=vec3(x,path+position.yz*size);
    float alpha=smoothstep(.0,.14,u)*(1.-smoothstep(.57,1.,u));
    alpha*=mix(.56,.9,power)*mix(.81,.50,drop);
    float light=clamp(.32+.38*jet.z+.34*position.y,0.,1.);
    plume=vec4(mix(vec3(.02,.66,1.),vec3(.97,1.,1.),light),alpha);
    gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(p,1.);
   }`,
  fragmentShader:`
   varying vec4 plume;
   void main(){
    gl_FragColor=plume;
    #include <colorspace_fragment>
   }`
 })
}
export function turbines27(root,p,post){
 const banks=[1,-1].map(s=>({...fanPose(p,s),s})),finish=paint();
 function batch(name,geo,material){
  const mesh=new InstancedMesh(geo,material,banks.length);
  mesh.name='TYDAL RUSH • '+name;root.add(mesh);
  return mesh
 }
 const housings=batch('turbine ducts',nacelle(banks[0]),finish);
 const wheels=batch('pitched impellers',impeller(),finish);
 const jets27=batch('wind streams',jets(),mist());
 jets27.renderOrder=2;
 const pose=new T.Group();
 for(const [i,{s,x,y,z}] of banks.entries()){
  post(x,z,y-.72,.08,.255);
  pose.position.set(x,y,z);pose.rotation.y=s===1?0:PI;pose.updateMatrix();
  housings.setMatrixAt(i,pose.matrix);jets27.setMatrixAt(i,pose.matrix)
 }
 const uniforms=jets27.material.uniforms;
 const turn=(t,rate)=>{
  uniforms.time.value=(t%16+16)%16;
  for(let i=0;i<banks.length;i++){
   const {s,x,y,z}=banks[i],phase=t*4.66+1.27*s;
   const power=(Math.abs(gust(p,z,t))-.64)/.36;
   uniforms.force.value[i?'y':'x']=power*(.5+.34*rate);
   pose.position.set(x,y,z);pose.rotation.set((5.25*t-.21*cos(phase))%tau,s===1?0:PI,0,'YXZ');
   pose.updateMatrix();wheels.setMatrixAt(i,pose.matrix)
  }
  wheels.instanceMatrix.needsUpdate=true
 };
 turn.plume=jets27;return turn
}
