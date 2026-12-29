import * as T from './three.js?v=18a1fb25';
import {MeshStandardMaterial} from './coast-pbr.js';
import {cannonY} from './cannon-zone673.js';

const V=T.Vector3,tau=2*Math.PI,axisZ=new V(0,0,1),axisY=new V(0,1,0);
const ink=0x102339,rubber=0x172b3b,metal=0x38516a,chrome=0xabcad7,white=0xf8ffff,
 sea=0x007cae,blue=0x00b6e8,sky=0x45defb,ice=0xb9f9ff,amber=0xffb523,orange=0xff7211,ember=0xc1420a;
const h=1.37,bore=.09,nozzle=.81,travel=.14,duration=.68;

// The compact Three build doesn't ship a lathe or a merge utility. Bake profiled
// solids into one indexed mesh per moving part and share it between the mounts.
function casting(){
 const positions=[],colours=[],indices=[],palette=new Map();
 function vertex(p,c){
  if(!palette.has(c))palette.set(c,new T.Color(c));
  const {r,g,b}=palette.get(c);
  positions.push(p.x,p.y,p.z);colours.push(r,g,b);
 }
 function profile(origin,w,rows,n=16){
  const v=new V().crossVectors(w,Math.abs(w.x)<.85?new V(1,0,0):axisZ).normalize();
  const u=new V().crossVectors(v,w);
  const rays=Array.from({length:n},(_,i)=>u.clone().multiplyScalar(Math.cos(tau*i/n)).addScaledVector(v,Math.sin(tau*i/n)));
  function ring(i,c){
   const [z,r]=rows[i],centre=origin.clone().addScaledVector(w,z),start=positions.length/3;
   for(const d of rays)vertex(centre.clone().addScaledVector(d,r),c);
   return start
  }
  let last,coat;
  for(let j=1;j<rows.length;j++){
   const c=rows[j][2],a=c===coat?last:ring(j-1,c),b=ring(j,c);
   for(let k=0;k<n;k++){
    const i=(k+1)%n;
    if(rows[j-1][1])indices.push(a+k,a+i,b+i);
    if(rows[j][1])indices.push(a+k,b+i,b+k)
   }
   last=b;coat=c
  }
 }
 function rod(a,b,r,c,n=10){
  const from=new V(...a),d=new V(...b).sub(from),l=d.length();
  profile(from,d.normalize(),[[0,0],[0,r,c],[l,r,c],[l,0,c]],n)
 }
 function finish(name){
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(new Float32Array(positions),3));
  geo.setAttribute('color',new T.BufferAttribute(new Float32Array(colours),3));
  geo.setIndex(indices);geo.computeVertexNormals();geo.computeBoundingSphere();
  const mesh=new T.Mesh(geo,new MeshStandardMaterial({vertexColors:true,metalness:.19,roughness:.32}));
  mesh.name=name;mesh.receiveShadow=true;return mesh
 }
 return {rod,profile,finish}
}

function stand(){
 const {rod,profile,finish}=casting();
 const foot=(x,z,y)=>new V(x,y,z);
 for(let k=0;k<3;k++){
  const a=Math.PI+k*tau/3,x=Math.sin(a)*.47,z=Math.cos(a)*.47;
  const base=foot(x,z,.058),top=foot(x*.15,z*.15,.99),s=top.clone().sub(base).normalize();
  profile(foot(x,z,0),axisY,[[.002,0],[.002,.09,rubber],[.033,.09,rubber],[.043,.08,ink],[.075,.072,metal],[.078,0,metal]],12);
  profile(base,s,[[0,.045],[.06,.047,ink],[.075,.036,metal],[.4,.036,metal],[.41,.05,chrome],[.445,.05,blue],[.46,.05,ink],[.475,.046,rubber],[.905,.046,ink],[.93,.055,metal],[.952,.055,chrome],[.98,.06,ink],[1.04,.065,ink],[1.04,0,metal]],10);
  rod([0,.505,0],[x*.77,.307,z*.77],.014,metal,8)
 }
 profile(new V(),axisY,[[.45,0],[.45,.074,ink],[.53,.074,metal],[.55,.056,ink],[.86,.056,metal],[.88,.09,rubber],[.96,.11,ink],[.97,.134,metal],[1.01,.134,rubber],[1.022,.141,orange],[1.043,.141,amber],[1.06,.12,ink],[1.078,.105,chrome],[1.18,.105,metal],[1.19,0,ink]]);
 return finish('Hydraulic tripod')
}

function swivel(){
 const {profile,rod,finish}=casting();
 profile(new V(),axisY,[[-.274,0],[-.274,.112,ink],[-.254,.145,sea],[-.202,.145,blue],[-.188,.129,sky],[-.188,0,sky]]);
 for(const s of [-1,1]){
  rod([s*.115,-.222,0],[s*.188,.025,0],.048,sea);
  profile(new V(0,0,0),new V(s,0,0),[[.145,0],[.145,.096,ink],[.193,.096,metal],[.2,.093,chrome],[.208,.082,sea],[.224,.074,blue],[.229,.051,ice],[.23,.05,ink],[.235,.04,ink],[.236,0,ink]]);
  rod([s*.232,0,0],[s*.244,0,0],.025,chrome,6)
 }
 return finish('Swivelling yoke')
}

function cannon(){
 const {profile,rod,finish}=casting();
 const body=(x,y,rows,n=24)=>profile(new V(x,y,0),axisZ,rows,n);
 body(0,bore,[
  [-.418,0],[-.418,.094,metal],[-.413,.141,ink],[-.386,.17,sea],[-.361,.183,blue],
  [-.345,.187,sky],[-.331,.187,sky],[-.31,.19,blue],[-.12,.196,blue],[-.091,.196,sea],[-.087,.192,ink],
  [-.075,.196,sea],[.182,.189,blue],[.216,.178,sky],[.236,.159,blue],[.253,.138,sea],
  [.263,.141,ink],[.269,.146,white],[.294,.146,white],[.303,.137,ice],[.46,.121,blue],
  [.57,.112,blue],[.58,.114,sea],[.59,.123,ink],[.62,.123,metal],[.63,.131,chrome],
  [.65,.142,amber],[.70,.142,orange],[.731,.129,orange],[.744,.098,amber],[.756,.083,ember],
  [.79,.083,orange],[nozzle,.071,amber],[nozzle,.051,amber],[.775,.051,ember],[.774,0,ink]
 ],28);
 // Raised barrel cooling ribs and pressure bottles, each with its own bands.
 for(const z of [.32,.385,.45,.512,.566]){
  const r=.146-(z-.295)*.089;
  body(0,bore,[[z,r-.016],[z+.003,r,sea],[z+.012,r,sky],[z+.016,r-.016,blue]],20)
 }
 for(const s of [-1,1]){
  body(.123*s,-.083,[[-.359,0],[-.359,.03,sea],[-.346,.064,blue],[-.321,.08,sky],[-.282,.087,blue],
    [-.254,.087,ink],[-.245,.087,chrome],[-.099,.087,blue],[-.09,.086,chrome],[-.065,.086,ink],[-.047,.074,blue],[-.026,.036,sea],[0,.025,metal],[0,0,metal]],14);
  // Moulded side vents in the housing.
  for(let i=0;i<4;i++){
   const z=.03+i*.035,x=s*(.196-z*.038);
   rod([x,.088,z],[x*.953,.153,z+.02],.0085,sea,6)
  }
  // Back-mounted grips with textured elastomer and thumb triggers.
  rod([.112*s,.109,-.378],[.176*s,.021,-.46],.029,metal);
  rod([.125*s,-.091,-.324],[.176*s,-.207,-.433],.028,metal);
  const p=new V(.176*s,-.224,-.434);
  profile(p,new V(0,.99,-.14).normalize(),[[0,0],[0,.033,ink],[.015,.037,metal],[.038,.037,blue],[.045,.032,ink],[.179,.032,rubber],[.191,.037,ink],[.236,.037,orange],[.246,.028,amber],[.246,0,amber]],12);
  for(let j=0;j<4;j++)rod([.176*s,-.169+j*.031,-.443-j*.004],[.176*s,-.162+j*.031,-.444-j*.004],.034,metal,10)
 }
 // Carry handle, sights and the recessed rear pressure dial.
 for(const z of [-.26,.063])rod([0,.258,z],[0,.331,z],.023,metal);
 rod([0,.332,-.275],[0,.332,.08],.027,ice);
 rod([0,.332,-.215],[0,.332,.02],.03,sea);
 body(0,bore,[[-.43,.081],[-.434,.092,chrome],[-.45,.089,metal],[-.453,.08,chrome],[-.453,.071,white],[-.448,.067,ink],[-.448,0,ink]],24);
 for(let i=-5;i<=5;i++){
  const t=i*.43,s=Math.sin(t),c=Math.cos(t);
  rod([s*.047,bore+c*.047,-.451],[s*.059,bore+c*.059,-.451],.003,i< -2?orange:ice,5)
 }
 rod([0,bore,-.454],[-.031,bore+.036,-.454],.004,amber);
 rod([0,bore,-.455],[0,bore,-.458],.009,white);
 return finish('Pier water cannon')
}

// The muzzle is pitched along the initial velocity of the jet. When the aim
// is close to the pier, give the stream extra lift above the timber rail.
function aim(m,q){
 const dx=q.x-m.base.position.x,dz=q.z-m.base.position.z,r=Math.max(.0001,Math.hypot(dx,dz));
 const slope=.07+.08*Math.min(1,3/Math.max(1,r));
 const pitch=Math.atan(slope);
 m.turn.rotation.y=Math.atan2(dx,dz);
 m.barrel.rotation.x=-pitch;
 const reach=nozzle*Math.cos(pitch)-bore*Math.sin(pitch);
 const start=m.stream.begin;
 start.set(m.base.position.x+dx*reach/r,cannonY+h+bore*Math.cos(pitch)+nozzle*Math.sin(pitch),m.base.position.z+dz*reach/r);
 m.stream.end.set(q.x,q.y??.85,q.z);
 m.stream.loft.value=start.y-m.stream.end.y+slope*(r-reach)
}

export function cannonArt673(scene,signal){
 const root=new T.Group(),mounts={},effects=[];
 root.name='Beach water cannons';scene.add(root);
 const tripod=stand(),cradle=swivel(),gun=cannon();
 for(const mesh of [tripod,cradle,gun])scene[Symbol.for('boardwalk.harborLights')]?.(mesh.material);
 for(const side of [-1,1]){
  const base=new T.Group(),turn=new T.Group(),barrel=gun.clone();
  base.position.set(2.4*side,cannonY,29);base.rotation.y=side*Math.PI/2;
  base.add(tripod.clone());root.add(base,turn);
  turn.position.set(base.position.x,cannonY+h,base.position.z);
  turn.add(cradle.clone(),barrel);
  const rest={x:side*16,y:.85,z:29};
  const m=mounts[side]={base,turn,barrel,rest,stream:jet(root),age:Infinity};
  aim(m,rest)
 }
 function splash(point){
  if(!point||!Number.isFinite(point.x+point.z))return;
  const f=effects.find(a=>!a.visible)||effects.length<8&&spray(root,effects)||effects[0];
  f.position.set(point.x,point.y??.85,point.z);
  f.material.uniforms.age.value=0;
  f.visible=true
 }
 function burst(side,target){
  const m=mounts[side];
  if(!m||!target||!Number.isFinite(target.x+target.z))return;
  aim(m,target);m.age=0;m.stream.age.value=0;m.stream.mesh.visible=true
 }
 function tick(dt,states){
  for(const side of [-1,1]){
   const m=mounts[side],s=states?.[side],q=s?.target;
   if(m.age<duration){
    const last=m.age;
    m.age+=dt;
    if(last<travel&&m.age>=travel)splash(m.stream.end);
    m.stream.age.value=m.age;
    m.stream.mesh.visible=m.age<duration;
    if(m.age<duration)continue
   }
   aim(m,q&&Number.isFinite(q.x+q.z)?q:m.rest)
  }
  for(const f of effects)if(f.visible&&(f.material.uniforms.age.value+=dt)>.83)f.visible=false
 }
 // A camera behind a passer-by can cross the opposite mount. Test the
 // actual rotating barrel from the gauge to the muzzle, leaving the
 // operator's own view intact. A small gap prevents toggling at the edge.
 const fromPivot=new V(),axis=new V(),eye=new V();
 function view(camera,operator){
  camera.getWorldPosition(eye);
  for(const side of [-1,1]){
   const {turn,base,stream,age}=mounts[side];
   axis.subVectors(stream.begin,turn.position);axis.y-=bore;
   fromPivot.subVectors(eye,turn.position);fromPivot.y-=bore;
   const t=Math.max(-.46/nozzle,Math.min(1,fromPivot.dot(axis)/axis.lengthSq()));
   const distance=fromPivot.addScaledVector(axis,-t).length();
   const visible=side===operator||distance>(base.visible?1.55:1.68);
   base.visible=turn.visible=visible;
   stream.mesh.visible=visible&&age<duration
  }
 }
 signal?.addEventListener('abort',()=>{
  scene.remove(root);
  const resources=new Set();
  root.traverse(o=>{if(o.isMesh){resources.add(o.geometry);resources.add(o.material)}});
  for(const resource of resources)resource.dispose()
 },{once:true});
 return {tick,burst,splash,view}
}

// An oriented ribbon keeps the pressure column lit from all angles, including
// a steep view down the bore. Head and tail move along the same parabola.
const jetVert=`
 uniform vec3 source,dest;
 uniform float age,loft;
 varying vec2 st;
 void main(){
  float first=clamp((age-${(duration-travel).toFixed(3)})/.14,0.,1.);
  float last=clamp(age/.14,0.,1.);
  float t=mix(first,last,uv.y);
  float a=uv.x*2.-1.;
  st=vec2(a,t);
  vec3 axis=dest-source;
  vec3 p=source+axis*t;
  p.y+=loft*t*(1.-t);
  axis.y+=loft*(1.-2.*t);
  vec3 u=cross(normalize(axis),normalize(cameraPosition-p));
  u=normalize(u+vec3(.00001));
  float r=.086+.185*t+.075*t*t;
  float wave=sin(62.*t-64.*age)+.45*sin(109.*t-101.*age);
  p+=u*r*(a+.132*wave*t);
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
 }`;
const jetFrag=`
 uniform float age;
 varying vec2 st;
 void main(){
  float t=st.y, x=st.x;
  float w=58.*t-59.*age;
  float v=.45*sin(w+x*17.)+.33*sin(.75*w+x*42.)+.22*sin(1.9*w-x*13.);
  float d=abs(x+.09*v);
  float foam=smoothstep(.12,.58,v);
  float core=1.-smoothstep(.22,.55,d);
  float mist=1.-smoothstep(.15,.99,d);
  float a=core*.74+mist*(.28+.55*foam);
  vec3 c=mix(vec3(.025,.51,.97),vec3(.6,.97,1.),core*.85+foam*.15);
  c=mix(c,vec3(.93,1.,1.),clamp(foam+.33*sin(x*21.+w),0.,1.));
  gl_FragColor=vec4(c,min(a,.95));
  #include <colorspace_fragment>
 }`;
function jet(parent){
 const geometry=new T.PlaneGeometry(1,1,1,64);
 const begin=new V(),end=new V(),age={value:0},loft={value:0};
 const material=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,
  uniforms:{source:{value:begin},dest:{value:end},age,loft},vertexShader:jetVert,fragmentShader:jetFrag});
 material.forceSinglePass=true;
 const mesh=new T.Mesh(geometry,material);
 mesh.name='High pressure spray';mesh.visible=false;mesh.frustumCulled=false;mesh.renderOrder=4;
 parent.add(mesh);
 return {begin,end,age,loft,mesh}
}

// One draw for the foam and a short ballistic fan of droplets. No new geometry
// or timers each time a shot lands. Different sizes dissipate at different rates.
const dropVert=`
 uniform float age;
 attribute vec4 toss;
 varying vec2 point;
 varying float alpha,seed;
 void main(){
  seed=toss.w;
  float t=max(0.,age-.15*seed);
  float life=t/(.41+.26*seed);
  vec3 c=t*toss.xyz;
  c.y-=6.5*t*t;
  vec4 p=modelViewMatrix*vec4(c,1.);
  point=position.xy;
  float r=mix(.19,.037,seed);
  alpha=min(1.,24.*t)*(1.-smoothstep(.34,1.,life));
  p.xy+=point*r*vec2(1.,1.+.7*seed)*(1.+min(1.,t*4.));
  gl_Position=projectionMatrix*p;
 }`;
const dropFrag=`
 varying vec2 point;
 varying float alpha,seed;
 void main(){
  float ring=dot(point,point);
  float shape=1.-smoothstep(.08+.5*seed,1.,ring);
  float highlight=1.-smoothstep(.0,.15,length(point-vec2(-.2,.34)));
  vec3 c=mix(vec3(.18,.73,.99),vec3(.94,.99,1.),clamp(ring+.53-seed*.47+highlight,0.,1.));
  gl_FragColor=vec4(c,shape*alpha*.87);
  #include <colorspace_fragment>
 }`;
function spray(parent,pool){
 const g=new T.BufferGeometry(),pts=[],motion=[],index=[];
 for(let i=0;i<76;i++){
  const a=i*2.39996,s=(i+.5)/76,r=.6+s*2.55,v=.65+3.86*((i*.75488)%1);
  for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
   pts.push(x,y,0);motion.push(r*Math.sin(a),v,r*Math.cos(a),s)
  }
  const j=i*4;
  index.push(j,j+1,j+2,j,j+2,j+3)
 }
 g.setAttribute('position',new T.BufferAttribute(new Float32Array(pts),3));
 g.setAttribute('toss',new T.BufferAttribute(new Float32Array(motion),4));
 g.setIndex(index);
 const material=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{age:{value:0}},
  vertexShader:dropVert,fragmentShader:dropFrag});
 const mesh=new T.Mesh(g,material);mesh.name='Water impact';mesh.renderOrder=5;
 mesh.frustumCulled=false;pool.push(mesh);parent.add(mesh);return mesh
}
