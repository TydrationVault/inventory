// The board is in rider space, facing +Z. Its two tread pads meet y=0.
// One opaque draw for all hard surfaces and one pool of soft lights and spray.
const tau=2*Math.PI, sides=[-1,1];
const hull=0, enamel=1, gold=2, glow=3, grip=4, core=5, silver=6;
function shell(T){
 const points=[],finish=[],index=[];
 // Each strip follows the rocker of the board, with independent bevel normals.
 function strip(stations,kind){
  const n=points.length/3;
  for(const pair of stations){
   points.push(...pair[0],...pair[1]);
   finish.push(kind,kind)
  }
  for(let i=n;i<n+2*(stations.length-1);i+=2)index.push(i,i+2,i+1,i+1,i+2,i+3)
 }
 function rocker(z){
  return -.016+.148*Math.pow(Math.max(0,(z-.43)/.55),2)+.052*Math.pow(Math.max(0,(-z-.51)/.4),2)
 }
 function fairing(path,profile){
  for(const d of sides)for(let i=1;i<profile.length;i++){
   strip(path.map(([z,x,w])=>[profile[i-1],profile[i]].map(([u,h])=>[d*(x+w*u),rocker(z)+h,z])),profile[i][2])
  }
 }
 // Three nested rails taper into a prow and two split exhaust vanes.
 fairing([[-.87,0,.115],[-.82,0,.188],[-.7,0,.243],[-.56,0,.257],[-.37,0,.256],
  [.01,0,.269],[.32,0,.284],[.51,0,.258],[.61,0,.225],[.71,0,.181],
  [.81,0,.126],[.89,0,.074],[.96,0,.026],[.97,0,0]],[
  [0,0],[.77,0,hull],[.79,0,gold],[.86,0,enamel],[.96,-.008,silver],
  [1,-.025,hull],[1,-.05,glow],[.978,-.062,hull],[.84,-.087,enamel],[.64,-.098,hull],[0,-.101,hull]]);
 fairing([[-.985,.314,0],[-.82,.245,.079],[-.72,.209,.124],[-.62,.206,.14],[-.38,.244,.106],
  [-.14,.255,.073],[.07,.264,.039],[.32,.277,.023],[.49,.257,0]],[
  [0,-.063],[0,-.025,hull],[.19,.007,enamel],[.32,.012,glow],[.69,.011,enamel],
  [.92,-.004,gold],[1,-.024,hull],[.99,-.051,glow],[.85,-.063,silver],[0,-.071,hull]]);
 // Close the stern with a recessed three-port tail light.
 function stern(x1,x2,y1,y2,z,kind){
  const y=rocker(-.87);
  strip([[[x1,y+y1,z],[x2,y+y1,z]],[[x1,y+y2,z],[x2,y+y2,z]]],kind)
 }
 stern(-.111,.111,-.087,-.008,-.87,hull);
 for(const x of [-.066,0,.066]){
  stern(x-.031,x+.031,-.074,-.018,-.872,gold);
  stern(x-.026,x+.026,-.069,-.023,-.873,hull);
  stern(x-.022,x+.022,-.06,-.031,-.874,glow)
 }
 // Flat chamfered foot pads.
 for(const z of [-.28,.30]){
  fairing([[-.138,0,.12],[-.093,0,.18],[.083,0,.18],[.138,0,.114]].map(([v,x,w])=>[z+v,x,w]),
   [[0,.016],[.93,.016,grip],[1,.012,silver],[1,.0,hull]])
 }
 // Hard inlays on the rising ends, with a three-point crown
 // between the rider's feet.
 function decal(a,b,c,d,kind,offset=.002){
  strip([[a,b],[c,d]].map(pair=>pair.map(([x,z])=>[x,rocker(z)+offset,z])),kind)
 }
 for(const s of sides){
  decal([0,.52],[s*.124,.452],[0,.56],[s*.124,.491],glow,.004);
  decal([0,.59],[s*.097,.53],[0,.62],[s*.09,.569],gold);
  decal([0,.86],[s*.047,.691],[0,.653],[s*.047,.691],gold,.005);
  decal([0,-.46],[s*.14,-.523],[0,-.496],[s*.14,-.559],gold,.006);
  for(let j=0;j<3;j++){
   const z=-.733+j*.062;
   decal([s*.013,z-.041],[s*.145,z],[s*.013,z-.02],[s*.145,z+.025],glow,.008)
  }
  decal([0,.087],[s*.04,.01],[0,-.041],[s*.04,-.041],gold,.004);
  decal([s*.039,.01],[s*.106,.058],[s*.026,-.041],[s*.083,-.041],gold,.004);
  decal([0,-.054],[s*.082,-.054],[0,-.071],[s*.077,-.071],glow,.006);
  decal([s*.078,.082],[s*.107,.082],[s*.092,.101],[s*.092,.101],glow,.006)
 }
 // Precision rivets and vent inserts flanking the split rear rails.
 for(const s of sides){
  for(const z of [-.392,-.174,.193,.402]){
   const x=.172*s;
   const pts=[];
   for(let i=0;i<=10;i++){
    const a=i*tau/10;
    pts.push([.004,.009].map(r=>[x+r*Math.cos(a),rocker(z)+.018,z+r*Math.sin(a)]))
   }
   strip(pts,gold)
  }
  for(let j=0;j<6;j++){
   const z=-.61+j*.075;
   decal([s*.244,z],[s*.285,z+.023],[s*.244,z+.009],[s*.285,z+.032],silver,.015)
  }
  for(const z of [-.163,.16]){
   decal([0,z-.006],[s*.139,z-.006],[0,z+.006],[s*.139,z+.006],gold,.003)
  }
 }
 // An oscillating plasma heart floats between two open, canted gimbals.
 function ring(y,radius,width,tilt,kind,start=0,end=tau){
  const rows=[];
  for(let i=0;i<=40;i++){
   const a=start+(end-start)*i/40;
   rows.push([radius-width,radius].map(r=>[r*Math.cos(a),y+tilt*Math.sin(a),r*Math.sin(a)]))
  }
  strip(rows,kind)
 }
 ring(-.013,.127,.005,0,glow);
 ring(-.119,.215,.026,0,gold);
 ring(-.121,.187,.012,0,glow);
 for(let j=0;j<2;j++){
  ring(-.225,.157,.016,.064,gold,j*Math.PI+.17,(j+1)*Math.PI-.17);
  ring(-.227,.171,.009,-.054,glow,j*Math.PI+.08,(j+1)*Math.PI-.08)
 }
 for(let i=0;i<14;i++){
  const rows=[];
  for(let j=0;j<=28;j++){
   const a=j*tau/28;
   rows.push([i,i+1].map(t=>{
    const p=Math.PI*t/14,r=.123*Math.sin(p);
    return [r*Math.sin(a),-.229+.095*Math.cos(p),r*Math.cos(a)]
   }))
  }
  strip(rows,core)
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.BufferAttribute(new Float32Array(points),3));
 g.setAttribute('finish',new T.BufferAttribute(new Float32Array(finish),1));
 g.setIndex(index);g.computeVertexNormals();
 return g
}
const vertex=`
 attribute float finish;
 uniform float clock;
 varying vec3 p,n,v;
 varying float kind;
 void main(){
  kind=finish;
  p=position;
  if(kind==5.)p.y+=.009*sin(clock*3.7);
  vec4 view=modelViewMatrix*vec4(p,1.);
  n=normalMatrix*normal;v=-view.xyz;
  gl_Position=projectionMatrix*view;
 }`;
const light=`
 uniform float clock,scan,power;
 vec3 neon(float z){
  float f=smoothstep(-.64,.64,sin(z*3.45-clock*2.6));
  return mix(vec3(.012,.83,1.65),vec3(1.82,.63,.044),f);
 }`;
const fragment=light+`
 varying vec3 p,n,v;
 varying float kind;
 void main(){
  float edge=scan-p.z;
  if(edge<0.)discard;
  vec3 N=normalize(n),V=normalize(v);
  if(dot(N,V)<0.)N=-N;
  float rim=pow(1.-clamp(dot(N,V),0.,1.),3.);
  vec3 r=reflect(-V,N);
  float band=smoothstep(.02,.73,r.y+.19*r.x);
  float rail=1.-smoothstep(.0,.06,abs(r.y+.26*r.x-.64));
  float strip=pow(.5+.5*sin(13.*r.x+7.*r.y+3.6*p.z+.46*clock),14.);
  float metal=.48+.25*N.y+.61*band+.36*strip+.6*rim;
  vec3 lamp=neon(p.z);
  vec3 col;
  if(kind<.5)col=vec3(.008,.023,.071)*metal+vec3(.018,.039,.069)*strip+rim*vec3(.05,.26,.33);
  else if(kind<1.5)col=vec3(.008,.25,.49)*metal+.13*strip+.08*rim;
  else if(kind<2.5)col=vec3(.95,.47,.095)*metal+vec3(.28,.28,.18)*(strip+rail);
  else if(kind<3.5)col=lamp*(1.22+.2*power)+.07*strip+.15*power;
  else if(kind<4.5){
   float grooves=.6*sin((p.z-abs(p.x)*.49)*315.)+.4*cos((p.z+abs(p.x)*.49)*315.);
   float inset=1.-smoothstep(.0006,.003,abs(abs(p.x)-.121));
   col=vec3(.019,.042,.077)*(.99+.4*grooves)*metal+inset*(.28*lamp+.25);
  }else if(kind<5.5){
   float wave=sin(42.*p.y+22.*p.z+clock*4.+3.*cos(p.x*51.+clock*2.));
   float wave2=sin(78.*p.y-23.*p.x-clock*3.);
   float arc=pow(max(0.,wave*.58+wave2*.42),3.);
   col=vec3(.05,.55,1.55)+vec3(.8,1.,1.)*(arc+.7*rim+.51*power)+.22*lamp;
  }else col=vec3(.55,.75,.88)*metal+.14*strip;
  float reveal=1.-smoothstep(.06,.4,edge);
  col=mix(col,vec3(.04,1.2,2.1)*(.8+.25*sin(p.z*176.)),reveal)+1.-smoothstep(0.,.068,edge);
  gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
 }`;

// Fixed glints travel with the shell. Trail quads are born in world space,
// independent of character turns and tricks. No per-frame mesh allocation.
function wake(T,uniforms){
 const anchors=[[0,-.224,0,.52]];
 for(const s of sides)for(const [x,y,z,r] of [[.32,-.025,-.81,.19],[.304,-.05,.01,.13],[.244,-.063,.36,.13],[.13,-.001,.8,.15]]){
  anchors.push([s*x,y,z,r])
 }
 const g=new T.BufferGeometry(),count=anchors.length+84,index=[];
 const pos=new T.BufferAttribute(new Float32Array(count*12),3);
 const settings=new T.BufferAttribute(new Float32Array(count*16),4);
 const corner=new T.BufferAttribute(new Float32Array(count*8),2);
 function set(i,x,y,z,r,birth,type,seed){
  for(let j=i*4;j<i*4+4;j++){
   pos.setXYZ(j,x,y,z);settings.setXYZW(j,r,birth,type,seed)
  }
 }
 for(let i=0;i<count;i++){
  const n=4*i;
  corner.setXY(n,-1,-1);corner.setXY(n+1,1,-1);corner.setXY(n+2,1,1);corner.setXY(n+3,-1,1);
  index.push(n,n+1,n+2,n,n+2,n+3);
  if(i<anchors.length)set(i,...anchors[i],0,0,0);
  else set(i,0,0,0,0,-1,1,0)
 }
 g.setAttribute('position',pos);g.setAttribute('settings',settings);g.setAttribute('corner',corner);g.setIndex(index);
 const mat=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,vertexShader:light+`
  attribute vec4 settings;
  attribute vec2 corner;
  varying vec2 uv2d;
  varying vec4 colour;
  varying float star;
  void main(){
   float seed=settings.w;
   float age=clamp((clock-settings.y)/.62,0.,1.);
   float radius=settings.x;
   star=step(1.5,settings.z);
   vec4 center;
   vec3 tint=neon(position.z);
   if(settings.z<.5){
    center=modelViewMatrix*vec4(position,1.);
    float alpha=smoothstep(0.,.18,scan-position.z);
    if(position.y<-.15)tint=vec3(.01,.77,1.5);
    colour=vec4(tint,alpha*(.4+.24*power));
   }else{
    vec3 w=position;
    w.y+=age*(.19+.31*seed);
    w.xz+=age*.24*vec2(cos(seed*75.),sin(seed*75.));
    center=viewMatrix*vec4(w,1.);
    float life=1.-age;
    if(star>.5){
     radius*=.47+.53*pow(.5+.5*cos(seed*44.+age*15.),2.);
     colour=vec4(mix(vec3(.5,1.2,1.3),vec3(1.6,.83,.23),step(.63,seed)),life);
    }else{
     radius*=.73+age*1.6;
     colour=vec4(vec3(.21,.75,1.),.35*life*life);
    }
   }
   center.xy+=corner*radius;
   uv2d=corner;
   gl_Position=projectionMatrix*center;
  }`,fragmentShader:`
  varying vec2 uv2d;
  varying vec4 colour;
  varying float star;
  void main(){
   vec2 d=abs(uv2d);float r2=dot(d,d);
   float a=exp(-4.9*r2);
   if(star>.5)a+=1.3*exp(-95.*d.x*d.y-2.9*r2);
   gl_FragColor=vec4(colour.rgb,min(1.,a*colour.a));
   #include <colorspace_fragment>
  }`});
 const mesh=new T.Mesh(g,mat);mesh.name='Sovereign • vapor and starlight';mesh.frustumCulled=false;
 let cursor=anchors.length,phase=0;
 function emit(dt,s){
  if(!s.active||!(s.speed>.2)){phase=0;return}
  const sn=Math.sin(s.yaw),cs=Math.cos(s.yaw);
  phase+=Math.min(dt,.08)*(s.boost?65:Math.min(48,8+4*s.speed));
  if(phase<1)return;
  while(phase>=1){
   phase--;
   const x=((cursor-anchors.length)%4 ? .237 : -.237)+.04*(Math.random()-.5);
   const z=-.8-s.speed*Math.min(dt,.08)*phase/(1+phase);
   for(let j=0;j<2;j++){
    const seed=Math.random();
    set(cursor,s.x+x*cs+z*sn,s.y-.078+(j?seed*.075:0),s.z+z*cs-x*sn,
     (j ? .045 : .103)*(.74+.58*seed)*(s.boost?1.4:1),uniforms.clock.value,j+1,seed);
    if(++cursor===count)cursor=anchors.length
   }
  }
  pos.needsUpdate=settings.needsUpdate=true
 }
 return {mesh,emit}
}

export function createSovereignArt(T,scene){
 const root=new T.Group(),uniforms={clock:{value:0},scan:{value:-1},power:{value:0}};
 const deck=new T.Mesh(shell(T),new T.ShaderMaterial({
  uniforms,side:T.DoubleSide,vertexShader:vertex,fragmentShader:fragment
 }));
 root.name='The Tydal Sovereign';deck.name='Sovereign • hydrofoil';
 const trail=wake(T,uniforms);
 root.add(deck);deck.add(trail.mesh);root.visible=false;scene.add(root);
 let materialized=0,coast=0;
 function update(dt,s){
  const {clock,scan,power}=uniforms;
  clock.value+=dt;
  coast=s.active ? .65 : Math.max(0,coast-dt);
  root.visible=coast>0;
  if(!root.visible){materialized=0;return}
  if(s.active){
   root.position.set(s.x,s.y,s.z);
   root.rotation.set(s.pitch||0,s.yaw,s.bank||0,'YXZ')
  }
  materialized=Math.min(1,Math.max(0,materialized+dt*(s.active?5.4:-7.5)));
  scan.value=-1.02+2.45*materialized;
  power.value+=((s.active&&s.boost?1:0)-power.value)*(1-Math.exp(-16*dt));
  const p=Math.max(0,Math.min(1,s.progress||0)),arc=Math.sin(Math.PI*p);
  const flip=s.trick==='kickflip',pop=s.trick==='ollie';
  deck.rotation.z=flip?tau*p*p*(3-2*p):0;
  deck.rotation.x=pop?-.37*arc*Math.cos(3.65*p):0;
  deck.position.y=flip?-.47*arc:pop?-.20*arc:0;
  trail.emit(dt,s)
 }
 function dispose(){
  root.removeFromParent();
  for(const part of [deck,trail.mesh]){part.geometry.dispose();part.material.dispose()}
 }
 return {root,update,dispose}
}
