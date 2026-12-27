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
    if(mode>.5&&mode<1.5){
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
 // Theatre faces negative Z. Attach in its local coordinates so its
 // moving opening, private screen, particles and text stay unobstructed.
 const point=(j,y)=>[4.13*Math.sin(j),y,-1.54+3.63*Math.cos(j)];
 for(let i=0;i<60;i++){
  const a=(i/60-.5)*pi,c=a+pi/60,phase=3.7*(a+c)*.5;
  for(const y of [.108,.477])b.strip(point(a,y),point(c,y),[0,.227,0],1,phase+y,1.17);
  b.dot(...point((a+c)/2,.309),.51,1,phase,1.2);
  const m=(a+c)/2;
  b.strip(point(a,.039),point(c,.039),[1.72*Math.sin(m),0,1.72*Math.cos(m)],1,phase,.49)
 }
 for(let i=0;i<48;i++){
  const p=j=>[1.752*Math.sin(tau*j/48),.694,1.752*Math.cos(tau*j/48)];
  b.strip(p(i),p(i+1),[0,.178,0],1,2*tau*i/48,1.21)
 }
 for(const s of both){
  const x=s*3.56;
  for(let i=0;i<14;i++)b.dot(x,1.08+i*.231,-.963,.564,1,s*(i*.308+2),1.27);
  for(const dx of [-.186,.186])b.line([x+dx,.966,-1.014],[x+dx,4.26,-1.014],.161,1,s*(dx+3),.76);
  const a=4.139*s;
  b.line([a,4.763,-1.019],[a,5.237,-1.019],.257,0,0,.92);
  for(const t of both)b.line([a,5+t*.237,-1.019],[3.738*s,5+t*.659,-1.019],.257,0,0,.92)
 }
 for(const y of [4.29,5.721]){
  b.line([-3.777,y,-1.016],[3.777,y,-1.016],.198,0,0,.85);
  for(let k=-9;k<=9;k++)b.dot(k*.4,y,-1.013,.439,1,k*.4+(y<5?pi:0),.97)
 }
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
 for(const s of both)for(let i=0;i<8;i++)frame.dot(s*1.661,.911+i*.291,.053,.347,mode,(i+(s<0?1:0))*pi);
 for(const y of [3.244,4.06])frame.line([-1.58,y,.162],[1.58,y,.162],.149,mode,y>4?pi:0,.82);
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
   const theatre=scene.getObjectByName('Featured opening')?.children.find(o=>o.isGroup&&Math.abs(o.rotation.y-pi)<.005);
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
