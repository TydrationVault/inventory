import {BufferAttribute,BufferGeometry,DataTexture,Mesh,ShaderMaterial,Vector3} from './three.js?v=18a1fb25';

// Two adjacent slices packed into R/G let one filtered lookup reconstruct a
// sample of continuous 3D turbulence. Texture and meshes are shared by crowds.
function turbulence(){
 const pixels=new Uint8Array(128*128*4);
 let seed=0xc92065;
 for(let i=0;i<pixels.length;i+=4){
  seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;
  pixels[i]=seed&255
 }
 for(let y=0;y<128;y++)for(let x=0;x<128;x++)
  pixels[(y*128+x)*4+1]=pixels[(((y+29)&127)*128+((x+43)&127))*4];
 const texture=new DataTexture(pixels,128,128);
 texture.wrapS=texture.wrapT=1000; // RepeatWrapping
 texture.minFilter=texture.magFilter=1006; // LinearFilter
 texture.needsUpdate=true;
 return texture
}

function volume(){
 const box=new BufferGeometry(),corners=[],index=[];
 for(const y of [-.22,1.92])for(const z of [-.69,.69])for(const x of [-.69,.69])
  corners.push(x,y,z);
 for(const [a,b,c,d] of [[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[0,2,6,4],[1,5,7,3]])
  index.push(a,b,c,a,c,d);
 box.setAttribute('position',new BufferAttribute(new Float32Array(corners),3));
 box.setIndex(index);
 return box
}

const flameVertex=`
 varying vec3 entry;
 varying vec3 eye;
 void main(){
  entry=position;
  eye=inverse(modelViewMatrix)[3].xyz;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`;

// March a short distance through the tilted plume, integrating light and
// absorption front to back. The field is advected from the scalp to the tip.
const flameFragment=`
 uniform float time;
 uniform sampler2D field;
 varying vec3 entry;
 varying vec3 eye;
 float noise3(vec3 p){
  vec3 v=floor(p),u=fract(p);
  u=u*u*(3.-2.*u);
  vec2 n=texture2D(field,(v.xy+vec2(43.,29.)*v.z+u.xy+.5)/128.).rg;
  return mix(n.x,n.y,u.z)-.5;
 }
 void main(){
  vec3 ray=normalize(entry-eye);
  vec3 exitPlane=mix(vec3(-.69,-.22,-.69),vec3(.69,1.92,.69),step(0.,ray));
  vec3 farT=(exitPlane-entry)/(ray+vec3(1e-7));
  float len=min(farT.x,min(farT.y,farT.z));
  // Reduce work for distant spectators without changing the optical depth.
  float steps=ceil(clamp(len*mix(14.,7.,smoothstep(9.,27.,length(eye))),5.,22.));
  float stride=len/steps;
  vec3 p=entry+ray*(.5*stride);
  vec4 color=vec4(0.);
  for(int i=0;i<22;i++,p+=ray*stride){
   if(float(i)>=steps||color.a>.986)break;
   float y=max(0.,p.y);
   float dist=length(p.xz);
   if(dist>.45+.20*y)continue;
   vec3 q=p*vec3(8.9,4.2,8.9);
   q.y-=time*8.;
   float warp=noise3(q*.57+vec3(.16*time,.3,.2*time));
   q.xz+=vec2(warp,sin(6.*p.y-7.*time+warp*4.)*.26)*(1.+y);
   float curl=noise3(q)+.54*noise3(q*2.13+vec3(0.,.83*time,0.))+.29*noise3(q*4.31);
   float plume=.185-.18*y-dist+curl*(.25+.18*y)+.14*warp;
   float base=smoothstep(-.067,.108,p.y-2.2*dist*dist+.05*curl);
   float heat=clamp(.38+plume*4.25-.44*y+.18*curl,0.,1.);
   vec3 fire=mix(vec3(.94,.085,.012),vec3(1.,.48,.034),smoothstep(.02,.42,heat));
   fire=mix(fire,vec3(1.,.92,.24),smoothstep(.32,.72,heat));
   fire=mix(fire,vec3(1.,1.,.93),smoothstep(.68,.99,heat));
   float f=smoothstep(-.024,.052,plume)*(1.-smoothstep(.79,1.24,p.y))*base;
   float ash=smoothstep(.32,1.03,p.y)*(1.-smoothstep(1.09,1.88,p.y));
   float smoke=ash*smoothstep(-.09,.16,.13+.14*y-dist+curl*.44);
   float glow=base*max(0.,1.-2.*dist-.63*y);
   float density=14.*f+1.98*smoke+1.45*glow;
   vec3 tint=mix(vec3(.105,.065,.074)+.09*curl,fire,smoothstep(.0,.29,f+glow));
   float alpha=(1.-color.a)*(1.-exp(-density*stride));
   color+=vec4(tint,1.)*alpha;
  }
  if(color.a<.004)discard;
  gl_FragColor=vec4(color.rgb/color.a,color.a);
 }`;

function embers(){
 const geometry=new BufferGeometry(),corners=[],life=[],index=[];
 for(let i=0;i<37;i++){
  const a=i*2.39996,j=i*4;
  for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
   corners.push(x,y,0);
   life.push(Math.cos(a),Math.sin(a),((i*73)%101)/101,(i%9)/9)
  }
  index.push(j,j+1,j+2,j,j+2,j+3)
 }
 geometry.setAttribute('position',new BufferAttribute(new Float32Array(corners),3));
 geometry.setAttribute('life',new BufferAttribute(new Float32Array(life),4));
 geometry.setIndex(index);
 return geometry
}

const emberVertex=`
 uniform float time;
 attribute vec4 life;
 varying vec2 uvSpark;
 varying float age;
 void main(){
  age=fract(life.z+time*(.92+.64*life.w));
  float spread=.1+(.28+.46*life.w)*age;
  vec2 drift=life.xy*spread+vec2(sin(age*9.+life.z*12.),cos(age*9.+life.z*12.))*.085;
  vec3 p=vec3(drift.x,age*(1.29+life.w),drift.y);
  vec4 v=modelViewMatrix*vec4(p,1.);
  vec2 up=modelViewMatrix[1].xy;
  float d=length(up);
  vec2 along=d<.001?vec2(0.,1.):up/d;
  vec2 across=vec2(along.y,-along.x);
  v.xy+=(across*position.x+along*position.y*(1.+d*1.85))*(.014+.018*life.w)*(1.-age*.54);
  uvSpark=position.xy;
  gl_Position=projectionMatrix*v;
 }`;
const emberFragment=`
 varying vec2 uvSpark;
 varying float age;
 void main(){
  float alpha=(1.-smoothstep(.03,1.,length(uvSpark)))*(1.-smoothstep(.54,1.,age));
  gl_FragColor=vec4(1.,.92-.68*age,.13,alpha);
 }`;

export function visitorFlame670(scene){
 if(!scene)return;
 const geo=volume(),flecks=embers(),noise=turbulence();
 const clock={value:0},opts={transparent:true,depthWrite:false,toneMapped:false};
 const material=new ShaderMaterial({...opts,uniforms:{time:clock,field:{value:noise}},vertexShader:flameVertex,fragmentShader:flameFragment});
 const sparkMaterial=new ShaderMaterial({...opts,uniforms:{time:clock},vertexShader:emberVertex,fragmentShader:emberFragment});
 const flames=new Map(),anchor=new Vector3(),still=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 return {
  draw(now,cam,returning,watching){
   clock.value=still?.matches?0:(now%256000)*.001;
   for(const [g,mesh] of flames){
    const entry=returning.get(g);
    if(!entry||entry.depart){mesh.removeFromParent();flames.delete(g)}
   }
   for(const [g,entry] of returning){
    if(entry.depart)continue;
    let mesh=flames.get(g);
    if(!mesh){
     mesh=new Mesh(geo,material);mesh.name='Super Punch visitor flame';
     const sparks=new Mesh(flecks,sparkMaterial);
     sparks.name='Visitor sparks';sparks.frustumCulled=false;mesh.add(sparks);
     mesh.frustumCulled=false;flames.set(g,mesh);scene.add(mesh)
    }
    mesh.visible=watching&&g.root.visible;
    if(!mesh.visible)continue;
    if(g.model.crown)g.model.crown(anchor);
    else if(g.crown671)anchor.copy(g.crown671);
    else {anchor.copy(g.root.position);anchor.y+=(entry.route.swim?.28:1.7)*g.s}
    mesh.position.copy(anchor);
    // Smooth in world space, so a turnaround briefly straightens the
    // rising column instead of swinging the entire trail around the head.
    const wind=mesh.userData,dt=Math.max(0,now-(wind.last??(now-500)));
    wind.last=now;
    const heading=g.heading||0,bend=.12+Math.min(.86,(g.speed||0)*.097),lag=Math.exp(-dt*.014);
    wind.x=(wind.x||0)*lag+Math.sin(heading)*bend*(1-lag);
    wind.z=(wind.z||0)*lag+Math.cos(heading)*bend*(1-lag);
    mesh.rotation.set(-Math.hypot(wind.x,wind.z),Math.atan2(wind.x,wind.z),0,'YXZ');
    mesh.scale.setScalar(g.s)
   }
  },
  dispose(){
   for(const mesh of flames.values())mesh.removeFromParent();
   flames.clear();material.dispose();sparkMaterial.dispose();geo.dispose();flecks.dispose();noise.dispose()
  }
 }
}
