// Standalone close-up of the midway. Geometry is batched by moving part.
import * as T from './three.js?v=f78a1983';
const pi=Math.PI,tau=2*pi,V=(...v)=>new T.Vector3(...v),ivory=0xfff5d8,gold=0xf9ad37,blue=0x144061;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function batch(){
 const xyz=[],rgb=[],colors=new Map();
 const tri=(a,b,c,t)=>{
  if(!colors.has(t))colors.set(t,new T.Color(t).toArray());
  const color=colors.get(t);xyz.push(...a,...b,...c);rgb.push(...color,...color,...color)
 };
 const quad=(a,b,c,d,t)=>{tri(a,b,c,t);tri(a,c,d,t)};
 function box(x,y,z,w,h,d,t){
  const a=x-w/2,b=x+w/2,l=y-h/2,r=y+h/2,f=z+d/2,k=z-d/2;
  quad([a,l,f],[b,l,f],[b,r,f],[a,r,f],t);quad([a,r,f],[b,r,f],[b,r,k],[a,r,k],t);
  quad([b,l,k],[a,l,k],[a,r,k],[b,r,k],t);quad([a,l,k],[b,l,k],[b,l,f],[a,l,f],t);
  quad([a,r,k],[a,l,k],[a,l,f],[a,r,f],t);quad([b,l,f],[b,l,k],[b,r,k],[b,r,f],t)
 }
 function lathe(x,y,z,profile,n=28){
  const p=(a,[h,r])=>[x+Math.sin(a)*r,y+h,z+Math.cos(a)*r];
  for(let i=0;i<n;i++)for(let k=1;k<profile.length;k++){
   const a=i*tau/n,b=(i+1)*tau/n,l=profile[k-1],h=profile[k];
   quad(p(a,l),p(b,l),p(b,h),p(a,h),h[2])
  }
 }
 function rod(a,b,r,t,n=8){
  const axis=V(...b).sub(V(...a)).normalize(),u=V(0,Math.abs(axis.y)<.9?1:0,Math.abs(axis.y)<.9?0:1).cross(axis).normalize(),v=axis.clone().cross(u);
  const p=(a,k)=>a.map((x,i)=>x+r*(u.getComponent(i)*Math.cos(k*tau/n)+v.getComponent(i)*Math.sin(k*tau/n)));
  for(let k=0;k<n;k++)quad(p(a,k),p(a,k+1),p(b,k+1),p(b,k),t)
 }
 function ring(x,y,z,R,r,t,tilt=0){
  const p=(i,j)=>{const a=i*tau/48,b=j*tau/10,d=R+r*Math.cos(b),h=r*Math.sin(b);return [x+d*Math.cos(a),y+h*Math.cos(tilt)-d*Math.sin(a)*Math.sin(tilt),z+h*Math.sin(tilt)+d*Math.sin(a)*Math.cos(tilt)]};
  for(let i=0;i<48;i++)for(let j=0;j<10;j++)quad(p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j),t)
 }
 function mesh(){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(xyz),3));
  g.setAttribute('color',new T.BufferAttribute(new Float32Array(rgb),3));g.computeVertexNormals();
  return new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
 }
 return {box,tri,quad,lathe,rod,ring,mesh}
}
function texture(w,h,draw){
 const el=document.createElement('canvas');el.width=w;el.height=h;
 const c=el.getContext('2d');draw(c,w,h);
 const map=new T.CanvasTexture(el);map.colorSpace=T.SRGBColorSpace;return map
}
function sea(c,w,h){
 let seed=215;const random=()=>((seed=seed*16807%2147483647)/2147483647);
 const sky=c.createLinearGradient(0,0,0,h);
 for(const [t,v] of [[0,'#345aa2'],[.34,'#dea2a2'],[.51,'#ffc393'],[.54,'#ffd799'],[.541,'#db9c89'],[.6,'#1489a4'],[.8,'#269999'],[1,'#006888']])sky.addColorStop(t,v);
 c.fillStyle=sky;c.fillRect(0,0,w,h);
 for(let i=0;i<14;i++){
  const x=w*random(),y=(.18+random()*.34)*h;
  c.fillStyle=i%2?'#fff9dd88':'#ffdfc090';c.beginPath();
  for(let k=-3;k<=3;k++){
   const d=x+k*w*.025;c.moveTo(d,y);
   c.ellipse(d,y,w*(.022+random()*.039),h*(.002+random()*.009)*(4-Math.abs(k)),0,0,tau)
  }
  c.fill()
 }
 for(let i=0;i<625;i++){
  const y=(.544+random()*.456)*h;
  c.fillStyle=i%3?'#e5fffa78':'#014f8144';c.fillRect(random()*w,y,random()*(y/h-.45)*.1*w,1+random()*2)
 }
 const halo=c.createRadialGradient(.21*w,.47*h,0,.21*w,.47*h,.21*h);
 halo.addColorStop(0,'#fff6a8');halo.addColorStop(1,'#ffa86500');
 c.fillStyle=halo;c.fillRect(0,0,w,h);
 c.fillStyle='#fffadd';c.beginPath();c.arc(.21*w,.47*h,.035*h,0,tau);c.fill();
 for(let i=0;i<105;i++){
  c.fillStyle=i%3?'#ffeeadac':'#ffb07280';
  c.fillRect((.207+(random()-.5)*.115)*w,(.543+random()**2*.38)*h,random()*w*.039,1+2*random())
 }
 c.fillStyle='#20647d';
 for(const f of [.095,.83,.907]){
  const x=f*w,y=h*(.535+.018*f),s=.5+f*.6;
  c.save();c.translate(x,y);c.scale(s,s);
  c.beginPath();c.moveTo(-22,0);c.lineTo(28,-2);c.lineTo(18,6);c.lineTo(-14,6);c.fill();
  c.fillStyle='#fff3da';c.beginPath();c.moveTo(-21,-5);c.lineTo(0,-56);c.lineTo(0,-5);c.fill();
  c.fillStyle='#e37946';c.beginPath();c.moveTo(5,-48);c.lineTo(24,-6);c.lineTo(5,-6);c.fill();c.restore()
 }
}
function makeBall(basket){
 const map=texture(1024,512,(c,w,h)=>{
  c.fillStyle=basket?'#ee7227':'#fff5d8';c.fillRect(0,0,w,h);
  if(basket){
   c.fillStyle='#90402155';
   for(let j=0;j<h;j+=5)for(let i=(j%2)*2;i<w;i+=5)c.fillRect(i,j,2.4,2.4);
   c.strokeStyle='#40241f';c.lineWidth=6;
   for(let i=0;i<w;i+=w/4)c.fillRect(i-3,0,6,h);
   for(let j=-1;j<=1;j++){
    c.beginPath();for(let i=0;i<=w;i++)c.lineTo(i,h/2+j*(.19+.096*Math.sin(4*pi*i/w))*h);c.stroke()
   }
  }else{
   for(const j of [-1,1]){
    const y=i=>h/2+j*(.21+.1*Math.cos(4*pi*i/w))*h;
    c.strokeStyle='#b83329';c.lineWidth=3;c.beginPath();for(let i=0;i<=w;i++)c.lineTo(i,y(i));c.stroke();
    for(let i=0;i<w;i+=11){c.beginPath();c.moveTo(i-5,y(i-5)-11);c.lineTo(i,y(i));c.lineTo(i-5,y(i-5)+11);c.stroke()}
   }
  }
 });
 return new T.Mesh(new T.SphereGeometry(basket?.145:.1,36,24),new T.MeshLambertMaterial({map}))
}
function can(){
 const b=batch(),tin=0xbbcbd0,red=0xe74c3e;
 b.lathe(0,0,0,[[-.22,0],[-.22,.172,tin],[-.21,.18,tin],[-.193,.18,tin],[-.182,.171,tin],[-.138,.171,red],[-.126,.171,ivory],[-.08,.171,red],[.08,.171,ivory],[.126,.171,red],[.138,.171,ivory],[.18,.171,red],[.19,.18,tin],[.22,.18,tin],[.22,.16,ivory],[.21,.145,tin],[.21,0,0x92a6b5]]);
 for(let n=0;n<8;n++){
  const a=n*tau/8,p=i=>{const th=i*pi/5,r=i%2?.032:.068;return [.174*Math.sin(a+r*Math.sin(th)/.17),r*Math.cos(th),.174*Math.cos(a+r*Math.sin(th)/.17)]};
  for(let i=0;i<10;i++)b.tri(p(i),p(i+1),[.175*Math.sin(a),0,.175*Math.cos(a)],blue)
 }
 b.ring(0,.217,.035,.041,.01,tin);return b.mesh()
}
function bottle(b,x,z,special){
 const [base,edge,trim]=special?[0xe38614,0xffce51,0xb85817]:[0x127c84,0x44d6bc,0x0b4e62];
 b.lathe(x,0,z,[[0,0],[.01,.098,trim],[.03,.104,base],[.049,.105,edge],[.095,.101,base],[.11,.103,trim],[.121,.103,ivory],[.19,.103,special?0xffb82c:0x15988c],[.205,.103,ivory],[.281,.101,ivory],[.29,.101,trim],[.357,.098,base],[.39,.094,edge],[.458,.048,base],[.473,.041,base],[.55,.037,base],[.56,.037,edge],[.627,.037,base],[.635,.045,trim],[.661,.045,edge],[.661,.03,ivory],[.627,.026,trim],[.627,0,blue]]);
 b.rod([x-.032,.472,z+.025],[x-.028,.622,z+.025],.005,ivory,4);
 b.rod([x-.073,.3,z+.068],[x-.067,.375,z+.068],.006,ivory,4)
}
function goal(){
 const g=new T.Group(),b=batch();
 b.box(0,1.98,-.46,1.91,1.17,.086,blue);
 b.box(0,1.98,-.407,1.84,1.1,.025,ivory);
 for(const x of [-.86,.86])b.box(x,1.98,-.385,.027,1,.018,0x146171);
 for(const y of [1.49,2.47])b.box(0,y,-.385,1.74,.027,.018,0x146171);
 for(const x of [-.37,.37])b.box(x,1.89,-.38,.04,.53,.018,0xd94b2d);
 for(const y of [1.64,2.14])b.box(0,y,-.38,.78,.04,.018,0xd94b2d);
 for(const x of [-.69,.69])for(const y of [1.64,2.33])b.rod([x,y,-.39],[x,y,-.368],.025,0x84929d);
 b.box(0,1.607,-.358,.21,.106,.1,0xd24424);
 b.ring(0,1.65,0,.302,.021,0xf7541d);
 for(const x of [-.088,.088])b.rod([x,1.58,-.36],[x,1.645,-.207],.013,0xd7471b);
 b.box(0,.73,-.6,.16,1.48,.2,blue);g.add(b.mesh());
 const rope=batch(),pivot=new T.Group();pivot.position.y=1.65;g.add(pivot);
 for(let i=0;i<14;i++){
  const p=(i,k)=>{const a=i*tau/14,r=.3-.115*Math.min(1,k/3);return [r*Math.cos(a),-.093*k,r*Math.sin(a)]};
  for(let k=0;k<5;k++)for(const d of [-1,1])rope.rod(p(i,k),p(i+d*.5,k+1),.007,ivory,5)
 }
 pivot.add(rope.mesh());return {g,pivot}
}
function booth(scene,id){
 const lamps=[];
 const b=batch(),h=id==='hoops'?3.68:id==='rings'?2.33:2.37;
 const accent=id==='rings'?0xdb4942:id==='cans'?0x0b9890:0x2366a1;
 // Painted wainscot and overhanging wooden counter.
 for(let i=-10;i<=10;i++)b.box(i*.198,-.49,0,.194,.78,2.4,i%2?0x116777:0x147787);
 for(let i=-7;i<=7;i++)b.box(0,-.065,i*.178,4.29,.13,.1778,[0xe2ac71,0xc88952,0xe7b578,0xd99859][(i+17)%4]);
 b.box(0,-.15,1.29,4.31,.065,.064,gold);b.box(0,-.85,1.22,4.29,.1,.08,ivory);
 for(const x of [-1.89,1.89]){
  for(let i=0;i<7;i++)lamps.push([x,.48+(h-.82)*i/6,-.93,.22,i*.8,0xffae37]);
  b.box(x,h/2,-1.04,.132,h+.35,.155,accent);
  for(const y of [.17,h-.4])b.box(x,y,-1.04,.167,.16,.184,gold);
  b.box(x,.08,.02,.11,.18,2.57,blue);b.box(x,.172,.02,.135,.028,2.59,gold)
 }
 b.box(0,h+.46,-.51,4.25,1.04,1.32,blue);
 for(let i=-8;i<=8;i++){
  const x=i*.25,t=i%2?ivory:accent;
  b.box(x,h-.114,.107,.25,.22,.12,t);
  for(let k=0;k<8;k++){
   const p=j=>[x+.125*Math.cos(j*pi/8),h-.219-.113*Math.sin(j*pi/8),.17];
   b.tri([x,h-.215,.17],p(k+1),p(k),t)
  }
  lamps.push([x,h-.06,.215,.19,i*.74,0xffac40],[x,-.16,1.34,.17,-i*.74,0xffb740]);
  b.rod([x,h-.06,.163],[x,h-.06,.186],.033,gold,12);
  b.rod([x,h-.06,.186],[x,h-.06,.19],.026,0xfff6c0,12);
  for(let j=0;j<12;j++){const p=i=>[x+.026*Math.cos(tau*i/12),h-.06+.026*Math.sin(tau*i/12),.191];b.tri(p(j),p(j+1),[x,h-.06,.198],0xfff7c6)}
 }
 // Strung carnival pennants between side posts.
 for(let i=-11;i<11;i++){
  const a=i*.425,z=-1.85,y=(id==='rings'?.87:.19+h*.63)+.023*a*a,Y=(id==='rings'?.87:.19+h*.63)+.023*(a+.425)**2;
  b.rod([a,y,z],[a+.425,Y,z],.011,blue,5);
  b.tri([a+.04,y,z],[a+.22,y-.29,z],[a+.385,Y,z],[gold,ivory,0xe95749,0x10a4a1][(i+12)%4])
 }
 // Teal backstop with fine bands, no obstruction of the horizon.
 b.box(0,.27,-1.15,3.79,.55,.12,blue);
 b.box(0,.56,-1.15,3.79,.06,.15,gold);b.box(0,.485,-1.15,3.79,.025,.15,ivory);

 scene.add(b.mesh());
 return bulbs(scene,lamps)
}
export function makeStage(el,id){
 const rings=id==='rings',cans=id==='cans',hoops=id==='hoops';
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(45,1,.04,40);
 const renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.8));el.append(renderer.domElement);
 scene.background=texture(1024,1024,sea);
 scene.add(new T.HemisphereLight(0xfff9ed,0xb7abb2,1.9));
 const light=new T.DirectionalLight(0xfff0cf,2.02);light.position.set(-3,6,4);scene.add(light);
 cam.position.set(0,rings?3.55:cans?1.73:2.14,5.24);
 const focus=V(0,rings?.38:cans?.66:1.49,0);cam.lookAt(focus);cam.updateMatrixWorld();
 const screen=p=>p.clone().project(cam);
 function atZ(x,y,z){
  const v=V(x,y,.5).unproject(cam).sub(cam.position).normalize();return v.multiplyScalar((z-cam.position.z)/v.z).add(cam.position)
 }
 function atY(x,y,h){
  const v=V(x,y,.5).unproject(cam).sub(cam.position).normalize();return v.multiplyScalar((h-cam.position.y)/Math.min(-.1,v.y)).add(cam.position)
 }
 function size(){
  const [w,h]=[Math.max(1,el.clientWidth),Math.max(1,el.clientHeight)];renderer.setSize(w,h,false);
  cam.aspect=w/h;
  const height=Math.max(hoops?4.36:3.75,(rings?2.5:hoops?2.72:2.22)/cam.aspect);
  cam.fov=Math.atan(height*.5/cam.position.distanceTo(focus))*360/pi;cam.updateProjectionMatrix()
 }
 size();
 const resize=new ResizeObserver(size);resize.observe(el);
 const lights=booth(scene,id);
 const shade=texture(64,64,c=>{const g=c.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'#13090ad0');g.addColorStop(1,'#170b0100');c.fillStyle=g;c.fillRect(0,0,64,64)});
 function shadow(x,z,r){
  const m=new T.Mesh(new T.PlaneGeometry(r,r),new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:shade}));
  m.position.set(x,.005,z);m.rotation.x=-pi/2;scene.add(m);return m
 }
 const bottles=new T.Group();scene.add(bottles);
 if(rings){
  const b=batch();
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
   bottle(b,.54*i,.55*j,!i&&!j);
   bottles.add(shadow(.54*i,.55*j,.43))
  }
  bottles.add(b.mesh())
 }
 let projectile;
 if(!rings)projectile=makeBall(hoops);
 else {
  const m=batch();m.ring(0,0,0,.163,.023,0xef3929);m.ring(0,.013,0,.162,.009,0xff9b49);projectile=m.mesh()
 }
 scene.add(projectile);
 const ballShadow=shadow(0,0,.46),cans3d=[],rings3d=[];
 if(cans){
  const base=can();
  for(let i=0;i<6;i++){const m=base.clone();scene.add(m);cans3d.push({m,shade:shadow(0,0,.77)})}
 }
 if(rings)for(let i=0;i<5;i++){const m=projectile.clone();m.visible=false;scene.add(m);rings3d.push(m)}
 const net=hoops?goal():null;if(net)scene.add(net.g);
 function ball(pos){
  projectile.position.copy(pos);
  ballShadow.visible=projectile.visible&&Math.abs(pos.z)<1.27&&Math.abs(pos.x)<2.08&&pos.y>0;
  if(ballShadow.visible){ballShadow.position.set(pos.x,.005,pos.z);ballShadow.material.opacity=clamp(1-pos.y*.4,.12,.95)}
 }
 function destroy(){
  resize.disconnect();
  const garbage=new Set([scene.background]);scene.traverse(o=>{if(o.geometry){garbage.add(o.geometry);garbage.add(o.material);if(o.material.map)garbage.add(o.material.map)}});
  for(const item of garbage)item.dispose();
  renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove()
 }
 return {V,bottles,screen,atZ,atY,size,ball,projectile,cans3d,rings3d,net,draw:(t=0,low=false)=>{lights(t,low);renderer.render(scene,cam)},destroy}
}

// One draw call for hundreds of warm lamps. Billboards keep the halo soft
// even on edge-on signage. Depth testing keeps the bulbs behind players.
export function bulbs(parent,points){
 const geo=new T.BufferGeometry(),p=[],uv=[],rgb=[],params=[];
 for(const [x,y,z,r,phase,colour,drift=0] of points){
  for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){
   p.push(x,y,z);uv.push(u,v);
   rgb.push((colour>>16)/255,(colour>>8&255)/255,(colour&255)/255);
   params.push(r,phase,drift)
  }
 }
 for(const [name,data] of [['position',p],['uv',uv],['tint',rgb],['params',params]])
  geo.setAttribute(name,new T.BufferAttribute(new Float32Array(data),name==='uv'?2:3));
 const uniforms={time:{value:0},still:{value:true}};
 const material=new T.ShaderMaterial({
  uniforms,transparent:true,depthWrite:false,
  vertexShader:`
  attribute vec3 tint,params;
  uniform float time;uniform bool still;
  varying vec2 offset;varying vec3 colour;varying float brightness;
  void main(){
   float t=time*2.5-params.y;
   vec3 p=position;
   float wave=still?.8:.72+.28*sin(t);
   if(params.z>.5){
    p+=vec3(.27*sin(.25*t),.18*cos(.36*t),.19*sin(.4*t));
    wave=still?0.:.36+.36*sin(.52*t);
   }
   vec4 mv=modelViewMatrix*vec4(p,1.);
   brightness=wave*(1.-smoothstep(33.,65.,-mv.z))*smoothstep(.2,.75,-mv.z);
   // Keep large lamp glows just in front of their glass housings.
   if(params.x>.8)mv.xyz-=normalize(mv.xyz)*.23;
   mv.xy+=uv*params.x;
   gl_Position=projectionMatrix*mv;
   offset=uv;colour=tint;
  }`,
  fragmentShader:`
  varying vec2 offset;varying vec3 colour;varying float brightness;
  void main(){
   float d=dot(offset,offset);
   float core=1.-smoothstep(.021,.045,d);
   float aura=.59*exp(-5.*d)+.37*exp(-18.*d);
   gl_FragColor=vec4(mix(colour,vec3(1.,1.,.93),core*.9),min(1.,(core+aura)*brightness));
  }`
 });
 const lights=new T.Mesh(geo,material);parent.add(lights);
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 return (t,light=false)=>{
  uniforms.still.value=light||reduced.matches;
  uniforms.time.value=uniforms.still.value?0:t
 }
}
