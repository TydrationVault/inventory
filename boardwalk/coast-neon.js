// One pass per visible fixture, with each bank of lamps and its soft
// falloff drawn together. The existing artwork, sizes, bearings and
// rotation pivots are the attachment points. No light or post-process pass.
import * as T from './three.js?v=18a1fb25';
import {InstancedMesh,InstancedBufferAttribute} from './coast-instances.js';
import {coastAtlas} from './coast-atlas.js';
import {pierGate,lift517} from './land.js?v=2612271115';

const pi=Math.PI,tau=2*pi,both=[-1,1];
function glowInk(uniform){
 const atlas=coastAtlas(),tile=atlas.tiles.get('glow');
 return new T.ShaderMaterial({
  // Three r177 AdditiveBlending. The mobile renderer omits the enum export.
  blending:2,side:T.DoubleSide,transparent:true,depthWrite:false,toneMapped:false,
  uniforms:{night:uniform.night518,clock:{value:0},glowMap:{value:atlas.material.map},rect:{value:new Float32Array(tile)}},
  vertexShader:`
   uniform float night,clock;
   attribute vec4 bulb;
   varying vec2 p;
   varying float spot;
   varying vec3 radiance;
   void main(){
    p=uv*2.-1.;spot=bulb.z;
    float phase=bulb.y;
    vec3 gold=vec3(1.,.58,.135),aqua=vec3(.025,.9,1.),rose=vec3(1.,.057,.5);
    vec3 hue=gold;
    float strength=bulb.w,mode=bulb.x;
    if(mode<-.5){
     hue=mode<-1.5?rose:aqua;
     strength*=.82+.18*cos(phase-clock*1.04719755);
    }else if(mode>.5&&mode<1.5){
     // A broad, slowly travelling sweep around the stage.
     vec3 wave=.5+.5*cos(vec3(0.,-2.094395,-4.18879)+phase-clock*1.04719755);
     wave*=wave;wave/=dot(wave,vec3(1.));
     hue=gold*wave.x+aqua*wave.y+rose*wave.z;
     strength*=.86+.14*sin(phase*1.5-clock*2.0943951);
    }else if(mode>1.5){
     // The bulbs live on the rotor, so the electrical chase follows
     // the physical pegs even during a spin. Two different cadences.
     float cycle=mode>2.5?-3.141593:2.0943951;
     float pulse=.5+.5*cos(phase-clock*cycle);
     strength*=.12+1.23*pulse*pulse;
     hue=mode>2.5?mix(rose,aqua,pulse):mix(rose,gold,pulse);
    }
    vec4 mv=modelViewMatrix*instanceMatrix*vec4(position,1.);
    float fade=1.-smoothstep(54.,82.,-mv.z);
    radiance=hue*(night*strength*fade);
    gl_Position=projectionMatrix*mv;
   }`,
  fragmentShader:`
   uniform sampler2D glowMap;
   uniform vec4 rect;
   varying vec2 p;
   varying float spot;
   varying vec3 radiance;
   void main(){
    float d=mix(abs(p.y),length(p),spot);
    float core=1.-smoothstep(.055,.21,d);
    float halo=max(1.-d,0.);
    vec3 enamel=texture2D(glowMap,rect.xy+rect.zw*(p*.5+.5)).rgb;
    gl_FragColor=vec4(enamel*radiance*(core+halo*halo*.52),1.);
   }`
 })
}
function bank(parent,name,material,objects){
 const items=[],data=[],template=new T.Group().matrix;
 const add=(a,b,v,mode,phase,round,power)=>{
  const [x,y,z]=a,[X,Y,Z]=b,[u,h,w]=v;
  const m=template.clone();
  const i=X-x,j=Y-y,k=Z-z;
  m.set(i,u,j*w-k*h,(x+X)*.5,j,h,k*u-i*w,(y+Y)*.5,k,w,i*h-j*u,(z+Z)*.5,0,0,0,1);
  items.push(m);data.push(mode,phase,round,power)
 };
 return {
  dot(x,y,z,d,mode=0,phase=0,power=1){
   add([x-d/2,y,z],[x+d/2,y,z],[0,d,0],mode,phase,1,power)
  },
  line(a,b,width,mode=0,phase=0,power=.74){
   const x=b[0]-a[0],y=b[1]-a[1],f=width/Math.hypot(x,y);
   add(a,b,[-y*f,x*f,0],mode,phase,0,power)
  },
  strip(a,b,v,mode=0,phase=0,power=.74){add(a,b,v,mode,phase,0,power)},
  finish(){
   const geo=new T.PlaneGeometry(1,1);
   geo.setAttribute('bulb',new InstancedBufferAttribute(new Float32Array(data),4));
   const mesh=new InstancedMesh(geo,material,items.length);
   mesh.name=name;mesh.castShadow=mesh.receiveShadow=false;
   items.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.computeBoundingSphere();
   mesh.renderOrder=1;mesh.visible=false;
   objects.push(mesh);parent.add(mesh)
  }
 }
}

function vault(b){
 // Three concentric banks around the real door. The phase advances on
 // the shared world clock and the rotating brass ring carries its own bulbs.
 for(const [j,r] of [1.813,1.976,2.119].entries()){
  const point=a=>[Math.sin(a)*r,2.514+Math.cos(a)*r,.318-.072*j];
  for(let i=0;i<34;i++){
   const a=(i/34-.5)*3.927;
   b.line(point(a),point(a+3.927/34),.437,-j,a*3.3,1.193)
  }
 }
 for(let i=0;i<36;i++){
  const a=tau*i/36;
  b.dot(1.702*Math.sin(a),2.514+1.702*Math.cos(a),.421,.439,1,a*2,1.16)
 }
 for(let j=0;j<4;j++){
  const r=1-j*.064,y=.143+j*.18;
  const point=a=>[r*3.693*Math.sin(a),y,-1.54+r*3.626*Math.cos(a)];
  for(let i=0;i<48;i++){
   const a=(i/48-.5)*pi,c=a+pi/48;
   b.strip(point(a),point(c),[0,.18,0],j===0?1:-j%3,a*3,.81);
   if(j===0)b.strip(point(a),point(c),[1.4*Math.sin(a),-.19,1.4*Math.cos(a)],1,a*3,.37)
  }
 }
 for(const side of both){
  for(let j=0;j<4;j++){
   const x=side*(2.128+.319*j),z=.137-.292*j;
   b.line([x,.898,z],[x,4.08-.562*j,z],.336,j%2?-2:-1,side*j)
  }
  for(let j=0;j<6;j++)b.dot(side*3.021,5.492+j*.15,.345,.359,0,j,1.24)
 }
 for(const h of [5.395,6.336])b.line([-3.07,h,.244],[3.07,h,.244],.196,0,0,.91);
 b.finish()
}

function wheel(face,item,mat,objects){
 const title=item?'Item Wheel':'Prize Wheel',mode=item?3:2;
 const rotor=bank(face,title+' • chaser',mat,objects),lamps=face.getObjectByName('Glowing perimeter lamps');
 const frame=bank(face.parent,title+' • crown bulbs',mat,objects);
 if(lamps){
  const e=lamps.instanceMatrix.array;
  for(let j=0;j<lamps.count;j++)rotor.dot(e[16*j+12],e[16*j+13],.052,.301,mode,j*tau*3/lamps.count,1.41)
 }
 for(let i=0;i<64;i++){
  const at=j=>[1.315*Math.sin(tau*j/64),1.315*Math.cos(tau*j/64),.016];
  rotor.line(at(i),at(i+1),.124,mode,i*tau/32,.93)
 }
 const header=face.parent.getObjectByName('Marquee • opal lenses');
 if(header){
  const e=header.instanceMatrix.array;
  for(let i=0;i<header.count;i++)frame.dot(e[i*16+12],e[i*16+13],e[i*16+14]+.049,.313,mode,i*pi/4,1.05)
 }
 rotor.finish();frame.finish()
}

function arena(b){
 for(const y of [4.884,8.214])for(let j=-17;j<=17;j++)b.dot(j*.38,y,.741,.42,0,0,.74);
 for(const x of [-5.469,0,5.469]){
  const at=i=>[x+Math.cos(i*pi/24)*(x?1.965:2.57),(x?2.91:2.757)+Math.sin(i*pi/24)*(x?.926:1.145),x?.748:.789];
  for(let i=0;i<24;i++)b.line(at(i),at(i+1),.128,0,0,.6)
 }
 for(const s of both){
  const x=8.455*s;
  b.line([x,4.387,.795],[x,8.219,.795],.385);
  b.dot(x,10.981,.665,1.39,0,0,.85)
 }
 for(const [r,y,z] of [[8.065,4.439,1.086],[5.075,4.279,1.266],[3.695,4.119,1.566]]){
  b.line([-r,y,z],[r,y,z],.219)
 }
 for(let i=0;i<36;i++){
  const at=j=>[1.121*Math.cos(j*tau/36),10.707+1.121*Math.sin(j*tau/36),.658];
  b.line(at(i),at(i+1),.219)
 }
 b.finish()
}

function gateway(b){
 const {x,z,sill}=pierGate,deck=2+lift517(z),r=x+.17;
 for(const s of both){
  const at=i=>{
   const f=i/18-1;
   return [r*f,sill+1.456+.953*(1-f*f),s*.289]
  };
  for(let j=0;j<36;j++){
   b.line(at(j),at(j+1),.197,0,0,.59);
   b.dot(...at(j+.5),.353,0,0,.89)
  }
  for(let i=-17;i<=17;i++)b.dot(i*r/18,sill+.054,s*.335,.325,0,0,.8);
  for(const t of both){
   b.line([x*t,deck+.794,s*.235],[x*t,sill-.794,s*.235],.177,0,0,.63);
   b.dot((x-.315)*t,sill+.785,s*.342,.809,0,0,.77)
  }
 }
 b.finish()
}

export function coastalNeon(scene,uniform,signal){
 const mat=glowInk(uniform),objects=[],lit=[],still=matchMedia('(prefers-reduced-motion: reduce)');
 const mount=name=>bank(scene.getObjectByName(name),name+' • after sunset',mat,objects);
 let gate=false,hall=false,stage=false,ticket=false,item=false,dirty=true;
 const added=()=>{dirty=true};
 scene.addEventListener('childadded',added);
 function setup(){
  dirty=false;
  if(!gate&&scene.getObjectByName('Boardwalk • gateway')){
   gateway(mount('Boardwalk • gateway'));gate=true
  }
  if(!hall&&scene.getObjectByName('Arena • Shore Street marquee')){
   arena(mount('Arena • Shore Street marquee'));hall=true
  }
  if(!stage){
   const theatre=scene.getObjectByName('The Vault • bank');
   if(theatre){
    vault(bank(theatre,'Vault • tide lights',mat,objects));stage=true
   }
  }
  for(const key of ['Free Prize Wheel','Item Wheel']){
   if(key==='Item Wheel'?item:ticket)continue;
   const root=scene.getObjectByName(key),face=root?.children[0];
   if(!face?.material?.isMeshStandardMaterial)continue;
   wheel(face,key==='Item Wheel',mat,objects);
   for(const o of root.children)if(o.material?.emissiveMap)lit.push({ink:o.material,value:o.material.emissiveIntensity,boost:o===face ? .74 : .39});
   if(key==='Item Wheel')item=true;else ticket=true
  }
  if(stage&&gate&&hall&&item&&ticket)scene.removeEventListener('childadded',added)
 }
 signal?.addEventListener('abort',()=>{
  scene.removeEventListener('childadded',added);
  for(const o of objects){o.removeFromParent();o.geometry.dispose();o.dispose()}
  for(const {ink,value} of lit)ink.emissiveIntensity=value;
  mat.dispose()
 },{once:true});
 let previous=-1;
 return ()=>{
  if(dirty){setup();previous=-1}
  const n=uniform.night518.value;
  if(n>.001)mat.uniforms.clock.value=still.matches?0:uniform.time.value%12;
  if(n===previous)return;
  previous=n;
  for(const mesh of objects)mesh.visible=n>.001;
  for(const {ink,value,boost} of lit)ink.emissiveIntensity=value+n*boost
 }
}
