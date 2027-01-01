import {signCanvas,signTexture} from './sign-resolution.js';
import {letter} from './label-art.js';
// Movable props share the booth's own coordinate frame, lighting and camera.
// Projection and picking are mutual inverses, including rotated stands on the pier.
import * as T from './three.js?v=18a1fb25';
import {InstancedMesh} from './coast-instances.js';
import {weather,coastInk} from './coast-finish.js';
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
 function lathe(x,y,z,profile,n=20){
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
 function ring(x,y,z,R,r,t,tilt=0,n=40,s=8){
  const p=(i,j)=>{const a=i*tau/n,b=j*tau/s,d=R+r*Math.cos(b),h=r*Math.sin(b);return [x+d*Math.cos(a),y+h*Math.cos(tilt)-d*Math.sin(a)*Math.sin(tilt),z+h*Math.sin(tilt)+d*Math.sin(a)*Math.cos(tilt)]};
  for(let i=0;i<n;i++)for(let j=0;j<s;j++)quad(p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j),typeof t==='function'?t(i,j):t)
 }
 function mesh(finish='metal'){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(xyz),3));
  g.setAttribute('color',new T.BufferAttribute(new Float32Array(rgb),3));g.computeVertexNormals();
  return weather(new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true})),finish)
 }
 return {box,tri,quad,lathe,rod,ring,mesh}
}
function texture(w,h,draw){
 const el=document.createElement('canvas');el.width=w;el.height=h;
 const c=el.getContext('2d');draw(c,w,h);
 const map=new T.CanvasTexture(el);map.colorSpace=T.SRGBColorSpace;return map
}
function printed(g,map,opts={}){
 const m=new T.Mesh(g,coastInk(map,{roughness:.85,bumpScale:.0018,emissiveIntensity:.09,...opts}));
 m.receiveShadow=true;return m
}
function makeBall(basket,idle){
 const map=texture(idle?512:1024,idle?256:512,(c,w,h)=>{
  if(idle){c.scale(.5,.5);w*=2;h*=2}
  const leather=c.createLinearGradient(0,0,0,h);
  leather.addColorStop(0,basket?'#c64a19':'#ceb793');
  leather.addColorStop(.42,basket?'#ff8435':'#fff7df');
  leather.addColorStop(1,basket?'#da5122':'#e6cfb1');
  c.fillStyle=leather;c.fillRect(0,0,w,h);
  c.lineCap='round';c.lineJoin='round';
  if(basket){
   for(let j=0;j<h;j+=5)for(let i=(j%2)*2;i<w;i+=5){
    c.fillStyle='#ffbe6659';c.fillRect(i,j,2.4,2.4);
    c.fillStyle='#8f3e1b77';c.fillRect(i,j+1.4,2.4,2.4)
   }
   c.strokeStyle='#40241f';c.lineWidth=8;
   c.fillStyle='#331911';for(let i=0;i<=w;i+=w/2)c.fillRect(i-4,0,8,h);
   for(let j=-1;j<=1;j++){
    c.beginPath();for(let i=0;i<=w;i++)c.lineTo(i,h/2+j*(.19+.096*Math.sin(4*pi*i/w))*h);
    for(const [size,color] of [[14,'#ffaf66'],[11,'#903419'],[8,'#2f1c19']]){
     c.lineWidth=size;c.strokeStyle=color;c.stroke()
    }
   }
  }else{
   for(const j of [-1,1]){
    const y=i=>h/2+j*(.21+.1*Math.cos(4*pi*i/w))*h;
    c.beginPath();for(let i=0;i<=w;i++)c.lineTo(i,y(i));
    for(const [size,color] of [[21,'#92523422'],[8,'#bba081'],[4,'#6a3529']]){
     c.lineWidth=size;c.strokeStyle=color;c.stroke()
    }
    c.strokeStyle='#c42a23';c.lineWidth=5;
    for(let i=0;i<w;i+=11){c.beginPath();c.moveTo(i-5,y(i-5)-11);c.lineTo(i,y(i));c.lineTo(i-5,y(i-5)+11);c.stroke()}
   }
  }
 });
 return printed(new T.SphereGeometry(basket?.145:.1,idle?20:32,idle?14:20),map,{bumpMap:map,bumpScale:.0012})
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
    for(const x of [242,526]){
     c.fillStyle=primary;c.beginPath();
     for(let j=0;j<10;j++){const r=j%2?12:25;c.lineTo(x+Math.sin(j*pi/5)*r,128-Math.cos(j*pi/5)*r)}
     c.fill()
    }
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
 });signTexture(map);
 return printed(g,map,{roughness:.69})
}
function can(idle){
 const b=batch(),tin=0xc5d5d9,steel=0x7a919f;
 b.lathe(0,0,0,[[-.22,0],[-.22,.17,steel],[-.214,.18,tin],[-.2,.18,ivory],[-.19,.17,steel],[.184,.17,tin],[.19,.177,steel],[.208,.18,tin],[.217,.18,ivory],[.22,.175,tin],[.22,.164,ivory],[.208,.156,steel],[.205,.142,tin],[.205,.132,steel],[.209,.13,tin],[.209,0,tin]],idle?16:24);
 // Recessed lid with a raised pull tab and crimped aluminium seams.
 b.lathe(0,0,-.055,[[.209,.05],[.211,.05,ivory],[.212,.044,steel],[.21,.038,steel],[.21,0,0x314049]],14);
 if(!idle)for(const y of [-.202,.202])b.ring(0,y,0,.177,.004,0xe0f5fe,0,20,5);
 b.lathe(0,0,.03,[[.21,.026],[.211,.045,tin],[.216,.045,steel],[.217,.026,ivory],[.21,.026,steel]],20);
 b.rod([0,.209,-.012],[0,.217,-.012],.02,steel);
 const m=b.mesh();m.add(labels([[0,0]],-.191,.377,.1715,false));return m
}
function bottle(special,idle){
 const b=batch(),x=0,z=0;
 const [base,edge,trim]=special?[0xe38614,0xffce51,0xb85817]:[0x127c84,0x44d6bc,0x0b4e62];
 b.lathe(x,0,z,[[0,0],[.01,.098,trim],[.03,.104,base],[.049,.105,edge],[.095,.101,base],[.11,.103,trim],[.12,.102,base],[.281,.102,base],[.29,.101,trim],[.357,.098,base],[.39,.094,edge],[.458,.048,base],[.473,.041,base],[.55,.037,base],[.56,.037,edge],[.627,.037,base],[.635,.045,trim],[.661,.045,edge],[.661,.03,ivory],[.627,.026,trim],[.627,0,blue]],idle?14:20);
 b.rod([x-.032,.472,z+.025],[x-.028,.622,z+.025],.005,ivory,4);
 b.rod([x-.073,.3,z+.068],[x-.067,.375,z+.068],.006,ivory,4);
 b.ring(0,.585,0,.038,.0035,special?ivory:gold,0,16,5);
 for(let k=0;k<10;k++){
  const a=k*tau/10,c=Math.cos(a),s=Math.sin(a);
  b.rod([.102*c,.036,.102*s],[.1*c,.092,.1*s],.004,edge,4)
 }
 return b.mesh('glass')
}
function goal(){
 const g=new T.Group(),b=batch();
 // A sliding, braced goal with translucent acrylic and a padded steel frame.
 const enamel=texture(512,320,(c,w,h)=>{
  const sky=c.createLinearGradient(0,0,w,h);
  sky.addColorStop(0,'#79b6db');sky.addColorStop(.39,'#e2f7ff');sky.addColorStop(1,'#73b9de');
  c.fillStyle=sky;c.fillRect(0,0,w,h);
  // Frosted corner flashes on the reverse of the glass.
  for(const sign of [-1,1]){
   c.save();if(sign<0){c.translate(w,0);c.scale(-1,1)}
   for(let i=0;i<3;i++){
    c.fillStyle=['#1a4861','#ff6537','#fff7de'][i];
    c.beginPath();c.moveTo(0,85+i*27);c.lineTo(97+i*27,0);
    c.lineTo(114+i*27,0);c.lineTo(0,102+i*27);c.fill();
    c.fillRect(0,h-82+i*11,126-i*22,7)
   }
   c.restore()
  }
 });
 const pane=printed(new T.PlaneGeometry(1.85,1.12),signTexture(enamel),{opacity:.9,transparent:true,depthWrite:false,side:T.DoubleSide,roughness:.35});
 pane.position.set(0,1.98,-.404);g.add(pane);
 for(const x of [-.925,.925])b.box(x,1.98,-.46,.06,1.17,.12,blue);
 for(const y of [1.425,2.535])b.box(0,y,-.46,1.91,.06,.12,blue);
 for(const x of [-.86,.86])b.box(x,1.98,-.385,.027,1,.018,ivory);
 for(const y of [1.49,2.47])b.box(0,y,-.385,1.74,.027,.018,ivory);
 for(const x of [-.37,.37])b.box(x,1.89,-.392,.068,.55,.014,ivory);
 for(const y of [1.64,2.14])b.box(0,y,-.392,.81,.068,.014,ivory);
 for(const x of [-.37,.37])b.box(x,1.89,-.38,.04,.53,.018,0xd94b2d);
 for(const y of [1.64,2.14])b.box(0,y,-.38,.78,.04,.018,0xd94b2d);
 for(const x of [-.69,.69])for(const y of [1.64,2.33])b.rod([x,y,-.39],[x,y,-.368],.025,0x84929d);
 b.box(0,1.607,-.358,.21,.106,.1,0xd24424);
 b.ring(0,1.65,0,.308,.021,(_,j)=>j===2?0xff9d3f:0xff4c18,0,48);
 for(const x of [-.06,.06])b.rod([x,1.6,-.314],[x,1.6,-.295],.012,ivory,6);
 for(const x of [-.088,.088])b.rod([x,1.58,-.36],[x,1.645,-.207],.013,0xd7471b);
 b.box(0,.73,-.6,.16,1.48,.2,blue);
 b.box(0,.72,-.488,.077,1.3,.02,0xeb7440);
 b.box(0,.13,-.58,.48,.26,.45,blue);
 for(const y of [.29,.34,.39])b.box(0,y,-.484,.172,.021,.025,y===.34?0xff7031:ivory);
 for(const x of [-.176,.176])b.lathe(x,.26,-.451,[[0,.03],[.026,.03,0xc6dae0],[.026,0,ivory]],6);
 for(const x of [-.57,.57]){
  b.rod([0,.97,-.61],[x,1.423,-.48],.034,0xb8c6ce);
  b.box(x,1.42,-.388,.49,.087,.031,0xe3552b)
 }
 for(let i=0;i<14;i++){
  const a=i*tau/14,x=Math.cos(a)*.302,z=Math.sin(a)*.302;
  b.rod([x,1.65,z],[x,1.623,z],.011,0xe45024,5)
 }
 // Dynamic targets receive the baked sun. The booth itself casts it.
 g.add(b.mesh('paint'));
 const rope=batch(),pivot=new T.Group();pivot.position.y=1.65;g.add(pivot);
 for(let i=0;i<14;i++){
  const p=(j,k)=>{
   const a=j*tau/14,r=[.302,.269,.223,.195,.184,.201][k];
   return [r*Math.cos(a),-.02-.098*k,r*Math.sin(a)]
  };
  for(let k=0;k<5;k++){
   const j=i+(k%2)*.5,here=p(j,k),color=k===0?0xff613b:k===4?0x69caff:0xfff9e6;
   for(const d of [-1,1])rope.rod(here,p(j+d*.5,k+1),.009,color,5);
   rope.rod([here[0],here[1]+.011,here[2]],[here[0],here[1]-.011,here[2]],.014,ivory,5)
  }
 }
 pivot.add(rope.mesh('rope'));return {g,pivot}
}
// One set of dimensions for the street and for play. Never score against
// a different shape than the one a player sees when walking up to a booth.
export const scaleAt={rings:1,cans:.94,hoops:.65,dunk:1};
export const stack=[[-.38,.22],[0,.22],[.38,.22],[-.19,.66],[.19,.66],[0,1.1]];
// Local motion proxies preserve the toss/knockdown simulation. The model
// and its print use the same transforms, including while a stack collapses.
function repeat(parent,source,poses,dynamic=false){
 const parts=[];
 source.traverse(part=>{
  if(!part.isMesh)return;
  const m=new InstancedMesh(part.geometry,part.material,poses.length);
  m.receiveShadow=part.receiveShadow;m.frustumCulled=!dynamic;
  const release=()=>{part.geometry.removeEventListener('dispose',release);m.dispose()};
  part.geometry.addEventListener('dispose',release);
  parent.add(m);parts.push(m)
 });
 function sync(){
  let count=0;
  for(const pose of poses)if(pose.visible){
   pose.updateMatrix();
   for(const part of parts)part.setMatrixAt(count,pose.matrix);
   count++
  }
  for(const part of parts){
   part.count=count;part.visible=count>0;
   if(count)part.instanceMatrix.needsUpdate=true
  }
 }
 sync();return sync
}
function scoreBoard(scene,id){
 // Decals are confined to the booth, behind the throw path. Only the two
 // digit faces change. No new canvas or GPU texture when a score changes.
 const panel=new T.Group(),k=scaleAt[id];
 panel.scale.setScalar(1/k);
 panel.position.set(0,((id==='hoops'?2.98:2.67)-1.045)/k,-.93/k);
 if(id==='dunk')panel.position.set(1.16,1.62,-.18);
 scene.add(panel);
 const frame=batch();
 frame.box(0,0,0,1.12,.32,.101,blue);
 frame.box(0,0,.051,1.085,.295,.017,gold);
 for(const x of [-.517,.517])for(const y of [-.116,.116]){
  frame.rod([x,y,.056],[x,y,.069],.014,ivory,6)
 }
 panel.add(frame.mesh('paint'));
 const map=new T.CanvasTexture(signCanvas(384,96)),c=map.image.getContext('2d');
 const display=printed(new T.PlaneGeometry(1.02,.267),map,{emissiveIntensity:.86});
 display.position.z=.064;panel.add(display);let last;
 return value=>{
  if(last===value)return;
  last=value;
  c.fillStyle='#08162c';c.fillRect(0,0,384,96);
  c.textAlign='center';c.textBaseline='middle';
  c.font='900 51px sans-serif';c.fillStyle='#ffdc85';letter(c,id==='dunk'?'DUNKS':'SCORE',110,48,184,60,c.fillStyle);
  const digits=String(value).padStart(2,'0');
  for(let i=0;i<2;i++){
   const x=255+i*75;
   c.fillStyle='#28435c';c.fillRect(x-34,4,68,43);
   c.fillStyle='#1d314c';c.fillRect(x-34,49,68,43);
   c.font='bold 92px monospace';c.fillStyle='#fff6ce';letter(c,digits[i],x,48,54,67,c.fillStyle);
   c.fillStyle='#0c172c91';c.fillRect(x-34,47,68,2)
  }
  map.needsUpdate=true
 }
}
export function dressCounter(display,id){
 const root=new T.Group();root.position.set(0,1.045,-1.24);root.scale.setScalar(scaleAt[id]);display.add(root);
 const {projectile,displayHit139}=makeStage({root},id,true);
 // The practice projectile borrows the counter's existing geometry, print
 // and materials. It is a child of Display, hidden whenever a player aims.
 const flight=projectile.clone(false);
 flight.name='Practice throw';flight.visible=false;root.add(flight);
 display.practice139={root,flight,hit:displayHit139};
 const trays=[],factor=scaleAt[id],r=id==='hoops'?.189:id==='rings'?.183:.115;
 for(const sign of [-1,1]){
  const ball=new T.Group();
  ball.scale.setScalar(r/(factor*(id==='hoops'?.145:id==='rings'?.174:.1)));
  ball.position.set(sign*1.605/factor,(.07+(id==='rings'?.023:r*.91))/factor,.77/factor);
  ball.rotation.y=sign*.36;trays.push(ball);
  if(id==='rings')for(let i=1;i<4;i++){
   const next=ball.clone();next.position.y+=.049*i;trays.push(next)
  }
 }
 repeat(root,projectile,trays)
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
 const shade=idle&&hoops?null:texture(64,64,c=>{
  const g=c.createRadialGradient(32,32,2,32,32,32);
  g.addColorStop(0,'#13090ad0');g.addColorStop(1,'#170b0100');c.fillStyle=g;c.fillRect(0,0,64,64)
 });
 function shadow(r){
  const m=new T.Mesh(new T.PlaneGeometry(r,r),coastInk(shade,{transparent:true,depthWrite:false,emissiveIntensity:0,bumpScale:0}));
  m.receiveShadow=true;m.position.y=.005;m.rotation.x=-pi/2;return m
 }
 function shadows(parent,poses,r){
  repeat(parent,shadow(r),poses.map(({position:p})=>{
   const mark=new T.Group();mark.position.set(p.x,.005,p.z);mark.rotation.x=-pi/2;return mark
  }))
 }
 let goldBottle;
 const bottles=new T.Group();scene.add(bottles);
 if(rings){
  const poses=[],centers=[];
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
   centers.push([.54*i,.55*j,!i&&!j]);
   if(i||j){const pose=new T.Group();pose.position.set(.54*i,0,.55*j);poses.push(pose)}
  }
  repeat(bottles,bottle(false,idle),poses);
  goldBottle=bottle(true,idle);
  bottles.add(goldBottle,labels(centers,.108,.19,.104,true));
  shadows(bottles,[...poses,new T.Group()],.43)
 }
 let projectile;
 if(!rings)projectile=makeBall(hoops,idle);
 else {
  const m=batch();// The 151 mm inner radius clears a 45 mm lip at exactly 106 mm error.
  m.ring(0,0,0,.174,.023,i=>i%(idle?6:10)<2?ivory:0xf33626,0,idle?24:40,idle?6:8);
  m.ring(0,.015,0,.174,.009,0xffca60,0,idle?24:40,5);projectile=m.mesh('rubber')
 }
 if(id==='dunk')projectile.scale.setScalar(.62);
 let displayHit139=null;
 const ballShadow=idle?null:shadow(.46),cans3d=[],rings3d=[],updates=[];
 if(!idle)scene.add(ballShadow,projectile);
 if(cans){
  const poses=stack.map(([x,y])=>{
   const m=new T.Group();m.position.set(x,y,0);
   if(!idle){
    const shade=shadow(.77);shade.position.x=x;shade.visible=y<.3;scene.add(shade);cans3d.push({m,shade})
   }
   return m
  });
  if(idle)shadows(scene,poses.slice(0,3),.77);
  const syncCans=repeat(scene,can(idle),poses,!idle);
  updates.push(syncCans);
  if(idle){
   // Only the untouched display has these six poses. A player always
   // gets a fresh stage with independent targets and a separate score.
   let previous=0;
   displayHit139=(mask=0,t=0,spin=0)=>{
    if(!mask&&!previous)return;
    previous=mask;
    for(let i=0;i<poses.length;i++){
     const p=poses[i],[x,y]=stack[i],hit=mask&(1<<i);
     p.position.set(x,y,0);p.rotation.set(0,0,0);
     if(!hit)continue;
     // Unsupported rows begin to fall a fraction later. Slide away from
     // impact and roll up against the tray. Preserve the tin's radius.
     const age=Math.max(0,t-(i>2?(i===5?.088:.041):0));
     const roll=Math.min(1,age*3.7),sign=i%2?-1:1;
     const r=Math.min(1,age*1.47),dist=r*(2-r);
     const angle=roll*Math.PI*.5;
     const floor=.22*Math.cos(angle)+.163*Math.sin(angle);
     p.position.x+=dist*(x*.64+spin*.17+sign*.09);
     p.position.y=Math.max(floor,y+.59*age-4.9*age*age);
     p.position.z=-(.41+.105*i)*dist;
     p.rotation.set(-angle,sign*dist*.38,dist*2.31,'YXZ')
    }
    syncCans()
   }
  }
 }
 if(rings&&!idle){
  for(let i=0;i<9;i++){const m=new T.Group();m.visible=false;rings3d.push(m)}
  updates.push(repeat(scene,projectile,rings3d,true))
 }
 const net=hoops?goal():null;if(net)scene.add(net.g);
 if(hoops&&idle)displayHit139=(mask=0,t=0,spin=0)=>{
  const sway=mask?Math.sin(14*t)*Math.exp(-4*t):0;
  net.pivot.rotation.set(.28*sway,0,.15*spin*sway)
 };
 const display=idle?null:scoreBoard(scene,id);display?.('0');
 function sync(score){
  display?.(score);for(const update of updates)update()
 }
 function ball(pos){
  projectile.position.copy(pos);
  ballShadow.visible=projectile.visible&&Math.abs(pos.z)<1.27&&Math.abs(pos.x)<2.08&&pos.y>0&&id!=='dunk';
  if(ballShadow.visible){ballShadow.position.set(pos.x,.005,pos.z);ballShadow.material.opacity=clamp(1-pos.y*.4,.12,.95)}
 }
 let dead=false;
 function destroy(){
  if(dead)return;dead=true;
  const garbage=new Set();
  scene.traverse(o=>{
   if(o.geometry){garbage.add(o.geometry);garbage.add(o.material);if(o.material.map&&!o.material.userData.coastShared)garbage.add(o.material.map)}
  });
  scene.clear();
  for(const item of garbage)item.dispose();
  court.dispose()
 }
 return {V,sync,displayHit139,ballShadow,bottles,goldSpent(used){goldBottle?.material.color.setHex(used?0x525e73:0xffffff)},screen,atZ,atY,ball,projectile,cans3d,rings3d,net,destroy}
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
