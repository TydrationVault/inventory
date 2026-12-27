// Movable props share the booth's own coordinate frame, lighting and camera.
// Projection and picking are mutual inverses, including rotated stands on the pier.
import * as T from './three.js?v=18a1fb25';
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
function makeBall(basket){
 const map=texture(1024,512,(c,w,h)=>{
  c.fillStyle=basket?'#ee7227':'#fff5d8';c.fillRect(0,0,w,h);
  if(basket){
   c.fillStyle='#90402155';
   for(let j=0;j<h;j+=5)for(let i=(j%2)*2;i<w;i+=5)c.fillRect(i,j,2.4,2.4);
   c.strokeStyle='#40241f';c.lineWidth=6;
   c.fillStyle='#331911';for(let i=0;i<=w;i+=w/2)c.fillRect(i-4,0,8,h);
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
// Printed wrap with its seam facing the back of the counter. Combine all
// nine bottle wraps on a single atlas to keep the idle pier inexpensive.
function labels(centers,y,h,r,soda){
 const a=[],uv=[],n=32;
 for(const [x,z,special] of centers){
  const vert=(i,v)=>{
   const t=(i/n-.5)*tau;
   a.push(x+r*Math.sin(t),y+v*h,z+r*Math.cos(t));
   uv.push(i/n,soda?((special?0:1)+.01+v*.98)/2:v)
  };
  for(let i=0;i<n;i++){vert(i,0);vert(i+1,0);vert(i+1,1);vert(i,0);vert(i+1,1);vert(i,1)}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(a),3));
 g.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2));g.computeVertexNormals();
 const map=texture(768,256*(soda?2:1),c=>{
  c.textAlign='center';c.textBaseline='middle';
  for(let side=0;side<(soda?2:1);side++){
   const primary=soda?(side?'#c36618':'#078b85'):'#b12338',dark=soda?(side?'#78320f':'#063c4d'):'#112544';
   c.fillStyle=primary;c.fillRect(0,0,768,256);
   c.fillStyle='#ffefcb';c.fillRect(0,40,768,176);
   for(let k=0;k<768;k+=24){
    c.fillStyle='#d29849';c.fillRect(k,48,12,3);c.fillRect(k,205,12,3)
   }
   for(const y of [14,242])c.fillRect(0,y,768,4);
   if(soda){
    c.translate(384,127);c.rotate(-.16);
    c.font='bold italic 84px Georgia';c.fillStyle=dark;c.fillText(side?'Gold':'Soda',0,-14,208);
    c.fillStyle=primary;c.font='900 33px sans-serif';c.fillText(side?'+ 3':'P I E R',0,42);
    c.rotate(.16);c.translate(-384,-127);
   }else{
    for(const x of [0,192,384,576,768]){
     const radius=x%384?62:108;
     for(const [r,color] of [[1,dark],[.9,'#ffdc88'],[.85,primary],[.69,'#fff4cf'],[.57,dark]]){
      c.beginPath();c.arc(x,128,r*radius,0,tau);c.fillStyle=color;c.fill()
     }
     c.beginPath();
     for(let j=0;j<10;j++){const r=radius*(j%2?.215:.502);c.lineTo(x+r*Math.sin(j*pi/5),128-r*Math.cos(j*pi/5))}
     c.fillStyle='#fff0b5';c.fill()
    }
   }
   c.translate(0,256)
  }
 });map.anisotropy=4;
 return new T.Mesh(g,new T.MeshLambertMaterial({map}))
}
function can(){
 const b=batch(),tin=0xc5d5d9,steel=0x7a919f;
 b.lathe(0,0,0,[[-.22,0],[-.22,.17,steel],[-.214,.18,tin],[-.2,.18,ivory],[-.19,.17,steel],[.184,.17,tin],[.19,.177,steel],[.208,.18,tin],[.217,.18,ivory],[.22,.175,tin],[.22,.164,ivory],[.208,.156,steel],[.205,.142,tin],[.205,.132,steel],[.209,.13,tin],[.209,0,tin]]);
 b.rod([0,.209,-.055],[0,.21,-.055],.049,steel,20);
 b.lathe(0,0,.03,[[.21,.026],[.211,.045,tin],[.216,.045,steel],[.217,.026,ivory],[.21,.026,steel]],20);
 b.rod([0,.209,-.012],[0,.217,-.012],.02,steel);
 const m=b.mesh();m.add(labels([[0,0]],-.191,.377,.1715,false));return m
}
function bottle(b,x,z,special){
 const [base,edge,trim]=special?[0xe38614,0xffce51,0xb85817]:[0x127c84,0x44d6bc,0x0b4e62];
 b.lathe(x,0,z,[[0,0],[.01,.098,trim],[.03,.104,base],[.049,.105,edge],[.095,.101,base],[.11,.103,trim],[.12,.102,base],[.281,.102,base],[.29,.101,trim],[.357,.098,base],[.39,.094,edge],[.458,.048,base],[.473,.041,base],[.55,.037,base],[.56,.037,edge],[.627,.037,base],[.635,.045,trim],[.661,.045,edge],[.661,.03,ivory],[.627,.026,trim],[.627,0,blue]]);
 b.rod([x-.032,.472,z+.025],[x-.028,.622,z+.025],.005,ivory,4);
 b.rod([x-.073,.3,z+.068],[x-.067,.375,z+.068],.006,ivory,4)
}
function goal(){
 const g=new T.Group(),b=batch();
 // A sliding, braced goal with translucent acrylic and a padded steel frame.
 const pane=new T.Mesh(new T.PlaneGeometry(1.85,1.12),new T.MeshLambertMaterial({color:0xc1eafa,opacity:.88,transparent:true,depthWrite:false,side:T.DoubleSide}));
 pane.position.set(0,1.98,-.404);g.add(pane);
 for(const x of [-.925,.925])b.box(x,1.98,-.46,.06,1.17,.12,blue);
 for(const y of [1.425,2.535])b.box(0,y,-.46,1.91,.06,.12,blue);
 for(const x of [-.86,.86])b.box(x,1.98,-.385,.027,1,.018,ivory);
 for(const y of [1.49,2.47])b.box(0,y,-.385,1.74,.027,.018,ivory);
 for(const x of [-.37,.37])b.box(x,1.89,-.38,.04,.53,.018,0xd94b2d);
 for(const y of [1.64,2.14])b.box(0,y,-.38,.78,.04,.018,0xd94b2d);
 for(const x of [-.69,.69])for(const y of [1.64,2.33])b.rod([x,y,-.39],[x,y,-.368],.025,0x84929d);
 b.box(0,1.607,-.358,.21,.106,.1,0xd24424);
 b.ring(0,1.65,0,.308,.021,0xf7541d);
 for(const x of [-.088,.088])b.rod([x,1.58,-.36],[x,1.645,-.207],.013,0xd7471b);
 b.box(0,.73,-.6,.16,1.48,.2,blue);
 b.box(0,.72,-.488,.077,1.3,.02,0xeb7440);
 b.box(0,.13,-.58,.48,.26,.45,blue);
 for(const x of [-.57,.57]){
  b.rod([0,.97,-.61],[x,1.423,-.48],.034,0xb8c6ce);
  b.box(x,1.42,-.388,.49,.087,.031,0xe3552b)
 }
 for(let i=0;i<14;i++){
  const a=i*tau/14,x=Math.cos(a)*.302,z=Math.sin(a)*.302;
  b.rod([x,1.65,z],[x,1.623,z],.011,0xe45024,5)
 }
 g.add(b.mesh());
 const rope=batch(),pivot=new T.Group();pivot.position.y=1.65;g.add(pivot);
 for(let i=0;i<14;i++){
  const p=(i,k)=>{const a=i*tau/14,r=.3-.115*Math.min(1,k/3);return [r*Math.cos(a),-.02-.098*k,r*Math.sin(a)]};
  for(let k=0;k<5;k++)for(const d of [-1,1])rope.rod(p(i+(k%2)*.5,k),p(i+(k%2)*.5+d*.5,k+1),.009,ivory,5)
 }
 pivot.add(rope.mesh());return {g,pivot}
}
// One set of dimensions for the street and for play. Never score against
// a different shape than the one a player sees when walking up to a booth.
export const scaleAt={rings:1,cans:.94,hoops:.65};
export const stack=[[-.38,.22],[0,.22],[.38,.22],[-.19,.66],[.19,.66],[0,1.1]];
// Group the static models by material. The active targets need independent
// transforms, but idle bottles, rings and tins never move separately.
function bakeDisplay(root){
 root.updateMatrixWorld(true);
 const inverse=root.matrixWorld.clone().invert(),groups=new Map();
 root.traverse(m=>{
  if(!m.isMesh||!m.visible)return;
  const key=m.material.map||m.material;
  if(!groups.has(key))groups.set(key,[]);
  groups.get(key).push(m)
 });
 for(const objects of groups.values()){
  if(objects.length<2)continue;
  const old=objects[0].geometry,geo=new T.BufferGeometry(),attrs=Object.keys(old.attributes);
  const buffers=attrs.map(()=>[]);
  const disposed=new Set();
  for(const m of objects){
   const g=m.geometry.clone();g.applyMatrix4(inverse.clone().multiply(m.matrixWorld));
   attrs.forEach((name,i)=>{
    const a=g.getAttribute(name),indexes=g.index?.array;
    if(indexes)for(const j of indexes)for(let k=0;k<a.itemSize;k++)buffers[i].push(a.array[j*a.itemSize+k]);
    else for(const v of a.array)buffers[i].push(v)
   });
   g.dispose();
   disposed.add(m.geometry);
   if(m.material!==objects[0].material)disposed.add(m.material);
   m.removeFromParent()
  }
  attrs.forEach((name,i)=>geo.setAttribute(name,new T.BufferAttribute(Float32Array.from(buffers[i]),old.attributes[name].itemSize)));
  const mesh=new T.Mesh(geo,objects[0].material);root.add(mesh);
  for(const f of disposed)f.dispose()
 }
}
export function dressCounter(display,id){
 const root=new T.Group();root.position.set(0,1.045,-1.24);root.scale.setScalar(scaleAt[id]);display.add(root);
 const s=makeStage({root},id,true);
 s.ballShadow.removeFromParent();s.ballShadow.geometry.dispose();s.ballShadow.material.dispose();
 s.cans3d.forEach(({m,shade},i)=>{
  m.position.set(stack[i][0],stack[i][1],0);shade.position.x=m.position.x;if(i>=3){shade.removeFromParent();shade.geometry.dispose();shade.material.dispose()}
 });
 // A matched pair in the return trays. Reuse one set of materials.
 for(const sign of [-1,1]){
  const ball=sign===1?s.projectile:s.projectile.clone();
  const r=id==='hoops'?.189:id==='rings'?.183:.115;
  const factor=scaleAt[id];
  ball.scale.setScalar(r/(factor*(id==='hoops'?.145:id==='rings'?.174:.1)));
  ball.position.set(sign*1.605/factor,(.07+(id==='rings'?.023:r*.91))/factor,.77/factor);
  ball.rotation.y=sign*.36;
  if(id==='rings')for(let i=1;i<4;i++){
   const next=ball.clone();next.position.y+=.049*i;root.add(next)
  }
  root.add(ball)
 }
 bakeDisplay(root)
}
export function makeStage(court,id,idle=false){
 const {root:scene,cam}=court;
 const rings=id==='rings',cans=id==='cans',hoops=id==='hoops';
 const screen=p=>scene.localToWorld(p.clone()).project(cam);
 function atZ(x,y,z){
  const eye=scene.worldToLocal(cam.getWorldPosition(V()));
  const v=scene.worldToLocal(V(x,y,.5).unproject(cam)).sub(eye);
  return v.multiplyScalar((z-eye.z)/Math.min(-1e-6,v.z)).add(eye)
 }
 // A tossed ring meets a horizontal plane, unlike the vertical can/hoop
 // target. Use the real booth transform and current projection on resize.
 function atY(x,y,height){
  const eye=scene.worldToLocal(cam.getWorldPosition(V()));
  const ray=scene.worldToLocal(V(x,y,.5).unproject(cam)).sub(eye);
  if(ray.y>=-1e-6)return null;
  return ray.multiplyScalar((height-eye.y)/ray.y).add(eye)
 }
 const shade=texture(64,64,c=>{const g=c.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'#13090ad0');g.addColorStop(1,'#170b0100');c.fillStyle=g;c.fillRect(0,0,64,64)});
 function shadow(x,z,r){
  const m=new T.Mesh(new T.PlaneGeometry(r,r),new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:shade}));
  m.position.set(x,.005,z);m.rotation.x=-pi/2;scene.add(m);return m
 }
 const bottles=new T.Group();scene.add(bottles);
 if(rings){
  const b=batch(),centers=[];
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
   bottle(b,.54*i,.55*j,!i&&!j);centers.push([.54*i,.55*j,!i&&!j]);
   bottles.add(shadow(.54*i,.55*j,.43))
  }
  bottles.add(b.mesh(),labels(centers,.108,.19,.104,true))
 }
 let projectile;
 if(!rings)projectile=makeBall(hoops);
 else {
  const m=batch();// The 151 mm inner radius clears a 45 mm lip at exactly 106 mm error.
  m.ring(0,0,0,.174,.023,0xf03938);m.ring(0,.015,0,.174,.009,0xffca60);projectile=m.mesh()
 }
 scene.add(projectile);
 const ballShadow=shadow(0,0,.46),cans3d=[],rings3d=[];
 if(cans){
  const base=can();
  for(let i=0;i<6;i++){const m=base.clone();scene.add(m);cans3d.push({m,shade:shadow(0,0,.77)})}
 }
 if(rings&&!idle)for(let i=0;i<9;i++){const m=projectile.clone();m.visible=false;scene.add(m);rings3d.push(m)}
 const net=hoops?goal():null;if(net)scene.add(net.g);
 function ball(pos){
  projectile.position.copy(pos);
  ballShadow.visible=projectile.visible&&Math.abs(pos.z)<1.27&&Math.abs(pos.x)<2.08&&pos.y>0;
  if(ballShadow.visible){ballShadow.position.set(pos.x,.005,pos.z);ballShadow.material.opacity=clamp(1-pos.y*.4,.12,.95)}
 }
 function destroy(){
  const garbage=new Set();
  scene.traverse(o=>{
   if(o.geometry){garbage.add(o.geometry);garbage.add(o.material);if(o.material.map)garbage.add(o.material.map)}
  });
  scene.clear();
  for(const item of garbage)item.dispose();
  court.dispose()
 }
 return {V,ballShadow,bottles,screen,atZ,atY,ball,projectile,cans3d,rings3d,net,destroy}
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
