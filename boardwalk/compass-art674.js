import * as T from './three.js?v=18a1fb25';
import {switch674} from './glide674.js';
import {batch} from './tackle.js?v=2612271115';
import {centerZ} from './dock.js?v=7f56554600';
import {pierY} from './promenade-layout.js';

const {PI:pi,sin,cos}=Math, tau=2*pi, sides=[-1,1];
const ink=0x102639,rubber=0x21384a,blue=0x0c5276,sea=0x00859f,teal=0x00bec5,
 ice=0x8df4ee,white=0xfff5da,gold=0xffb73a,brass=0xe78a2c,amber=0xff7027,
 red=0xe11e26,coral=0xfe4331,wine=0x7c1429,steel=0xb0ccdc;
const ease=t=>{const a=Math.min(1,Math.max(t,0));return a*a*(3-2*a)};
const rod=(b,a,c,r,t,n=7)=>b.tube(...a,...c,r,r,t,n);
const group=(parent,name)=>{const g=new T.Group();g.name=name;parent.add(g);return g};
function ring(b,r,R,y,c,n=64){
 const p=(r,i)=>[r*sin(i*tau/n),y,r*cos(i*tau/n)];
 for(let i=0;i<n;i++)b.panel(p(r,i),p(R,i),p(R,i+1),p(r,i+1),c)
}

// Two pulsing orbital traces under a suspended launch glyph. Draw
// the vector art once. Keep normal depth testing against the pier.
function launchHologram(post){
 const c=document.createElement('canvas');c.width=c.height=768;
 const a=c.getContext('2d'),cyan='#36d8ff',hot='#ff1940';
 a.translate(384,384);
 const glow=a.createRadialGradient(0,-64,55,0,-64,318);
 glow.addColorStop(0,'#012352ea');glow.addColorStop(.72,'#030f36ba');glow.addColorStop(1,'#1a85ff00');
 a.fillStyle=glow;a.fillRect(-384,-384,768,768);a.lineJoin='round';
 function stroke(tint,w){
  a.shadowColor=tint;a.shadowBlur=24;a.strokeStyle=tint;a.lineWidth=w;a.stroke();
  a.shadowBlur=0;a.strokeStyle='#fff9f6';a.lineWidth=w*.19;a.stroke()
 }
 for(const [r,k,col] of [[233,3,cyan],[259,9,'#366bff']]){
  for(let i=0;i<k;i++){
   a.beginPath();a.arc(0,-66,r,tau*i/k+.043,tau*(i+1)/k-.043);stroke(col,k===3?14:8)
  }
 }
 for(const y of [-112,5]){
  a.beginPath();a.moveTo(-132,y+33);a.lineTo(0,y-99);a.lineTo(132,y+33);
  a.lineTo(132,y+87);a.lineTo(0,y-12);a.lineTo(-132,y+87);a.closePath();
  a.fillStyle=hot;a.fill();stroke(hot,12)
 }
 a.shadowBlur=24;a.shadowColor='#006bff';a.fillStyle='#fff';
 a.font='900 103px Arial,sans-serif';a.textAlign='center';
 a.strokeStyle='#011738';a.lineWidth=22;a.strokeText('CATAPULT',0,313,680);a.fillText('CATAPULT',0,313,680);
 a.shadowBlur=0;a.globalCompositeOperation='source-atop';a.fillStyle='#05a4ff28';
 for(let i=0;i<768;i+=8)a.fillRect(-384,i-384,768,2);
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
 const mat=new T.MeshBasicMaterial({map,transparent:true,toneMapped:false,depthWrite:false,fog:false});
 const glyph=new T.Mesh(new T.PlaneGeometry(1.83,1.83),mat);
 glyph.name='Catapult • launch hologram';post.add(glyph);
 const beam=batch();
 for(const h of [0,.082]){
  for(let j=0;j<36;j++){
   const xyz=(r,i)=>[r*sin(i*tau/36),h,r*cos(i*tau/36)];
   if(j%6!==0)beam.panel(xyz(.287+h,j),xyz(.313+h,j),xyz(.313+h,j+1),xyz(.287+h,j+1),h?0x19d9ff:0xff183b)
  }
 }
 const orbit=beam.staticMesh(post,true),minimal=matchMedia('(prefers-reduced-motion: reduce)').matches;
 orbit.position.y=1.535;
 return {face(cam){
  glyph.rotation.y=Math.atan2(cam.position.x-post.position.x,cam.position.z-post.position.z)-post.rotation.y
 },update(t,clock){
  const pulse=minimal?0:sin(clock*2.35);
  glyph.position.y=2.71+pulse*.071;
  mat.opacity=1-.95*ease(t/.16)*(1-ease((t-7.4)/.45));
  glyph.visible=mat.opacity>.08;
  orbit.rotation.y=minimal?0:clock*1.36
 }}
}
function callPost(parent){
 const post=group(parent,'Compass • launch switch');
 post.position.set(switch674.x,pierY,switch674.z);
 post.rotation.y=Math.atan2(-switch674.x,centerZ-switch674.z);
 const body=batch(),head=batch(),light=batch();
 const tube=(b,y,Y,r,R,c)=>b.tube(0,y,0,0,Y,0,r,R,c,24);
 tube(body,.001,.067,.344,.332,ink);
 tube(body,.067,.108,.321,.268,brass);
 tube(body,.108,.19,.244,.202,ink);
 tube(body,.19,.886,.162,.162,wine);
 tube(body,.25,.822,.17,.17,red);
 tube(body,.228,.261,.182,.182,gold);
 tube(body,.812,.866,.182,.182,gold);
 tube(body,.86,.937,.18,.254,rubber);
 tube(body,.937,1.17,.253,.253,coral);
 tube(body,1.078,1.166,.254,.254,wine);
 tube(body,1.153,1.197,.274,.274,gold);
 tube(body,1.197,1.22,.232,.228,ink);
 for(let i=0;i<8;i++){
  const a=i*tau/8,x=.274*sin(a),z=.274*cos(a);
  body.tube(x,.068,z,x,.108,z,.028,.024,steel,6);
  rod(body,[.168*sin(a),.285,.168*cos(a)],[.168*sin(a),.799,.168*cos(a)],.011,wine)
 }
 for(const y of [.40,.553,.706])for(const s of sides){
  rod(body,[.093*s,y,.146],[0,y+.066,.17],.022,white)
 }
 tube(head,1.216,1.328,.138,.138,steel);
 tube(head,1.256,1.316,.187,.21,wine);
 tube(head,1.316,1.402,.21,.203,red);
 tube(head,1.402,1.431,.203,.163,coral);
 ring(head,.113,.134,1.433,white,24);
 tube(light,1.087,1.129,.258,.258,0xffe393);
 ring(light,.212,.264,1.199,gold,24);
 const hologram=launchHologram(post);
 const mesh=body.staticMesh(post),button=head.staticMesh(post),beacon=light.staticMesh(post,true);
 mesh.receiveShadow=true;mesh.castShadow=true;
 return {face:hologram.face,update(t,clock){
  hologram.update(t,clock);
  // Retract the pedestal before a rear approach can cross its axis.
  post.scale.y=1-.997*ease((t-.1)/.2)*(1-ease((t-7.36)/.47));
  button.position.y=-.096*ease(t/.1)*(1-ease((t-.12)/.19));
  beacon.material.color.setScalar(t>=0?.34:.78+.21*sin(clock*4))
 }}
}

function charge(parent){
 const rings=batch(),jets=batch(),lights=batch(),shaft=batch();
 // Scale the cylinder from the bed, keeping its base above the water.
 shaft.tube(0,0,0,0,1,0,.254,.254,steel,20);
 shaft.tube(0,.815,0,0,.876,0,.272,.272,ink,20);
 shaft.tube(0,.875,0,0,.945,0,.272,.272,brass,20);
 const stem=shaft.staticMesh(parent);
 stem.position.set(0,pierY-2.57,centerZ);stem.visible=false;
 for(const r of [.81,1.32,1.84])ring(rings,r,r+.044,0,r===1.32?white:ice);
 for(let i=0;i<24;i++){
  const a=i*tau/24,r=.84+.72*(i*7%24)/24;
  const x=sin(a)*r,z=cos(a)*r;
  const h=.45+1.54*(i*11%24)/24;
  jets.tube(x,0,z,x*1.42,h,z*1.42,.046,.004,i%3?ice:gold,5);
  const pt=(d,b)=>[d*sin(a+b),.034,d*cos(a+b)];
  lights.panel(pt(3.345,-.078),pt(3.489,-.078),pt(3.489,.078),pt(3.345,.078),i%2?gold:ice)
 }
 const pulse=rings.staticMesh(parent,true),blast=jets.staticMesh(parent,true),rim=lights.staticMesh(parent,true);
 for(const m of [pulse,blast,rim]){
  m.position.set(0,pierY,centerZ);m.material.transparent=true;
  m.material.depthWrite=false;m.material.blending=T.AdditiveBlending??2;m.visible=false
 }
 return (t,y)=>{
  stem.visible=t>=2.79&&t<=7.86;
  if(stem.visible)stem.scale.y=Math.max(.18,y-stem.position.y-.21);
  const ramp=ease((t-4.8)/1.4);
  pulse.visible=t>=4.12&&t<=6.25;
  rim.visible=t>=2.54&&t<7.85;
  blast.visible=t>=6.2&&t<6.77;
  if(rim.visible)rim.material.opacity=(.55+.28*sin(t*10+ramp*7)+.15*ramp)*ease((7.85-t)/.4);
  if(pulse.visible){
   const n=((t-4.12)*1.33+ramp*1.45)%1;
   pulse.scale.setScalar(1.42-.62*n);
   pulse.material.opacity=(.48+.46*ramp)*sin(pi*n);
   pulse.position.y=y+.25-.13*n
  }
  if(blast.visible){
   const n=(t-6.2)/.57;
   blast.position.y=pierY-1.15+5*n;blast.material.opacity=1-ease(n);
   blast.scale.set(1+n,1+1.4*n,1+n)
  }
 }
}

// A two-spar gull wing folds into the central keel. A tensioned sail bows
// between battens. The swept tips and scallops have their own chord lengths.
function wing(parent,side){
 const b=batch(),s=side;
 const point=(u,v)=>{
  const bow=Math.sin(pi*u),tip=u**3,rib=Math.sin(pi*7*u)**2;
  const front=1.06-.52*u-.71*tip;
  const back=-1.05+.35*bow+.38*u+.08*rib;
  return [s*(.088+2.60*u),.32-.36*u+.12*bow+.17*tip+
    (.28-.12*u)*Math.sin(pi*v)+.074*v+.049*rib*sin(pi*v),
   back+(front-back)*v]
 };
 const tones=[coral,coral,amber,amber,gold,white,ice,teal,teal,teal,sea,sea,blue,blue];
 const tint=(x,v)=>{
  if(v===0||v===7)return ink;
  if(v===1)return gold;
  if(v===6)return white;
  if(v===5)return x<8?sea:teal;
  if(v===2)return x<4?wine:x<7?amber:blue;
  return tones[x]
 };
 const chord=[0,.045,.076,.22,.45,.717,.863,.93,1];
 for(let i=0;i<42;i++){
  const a=i/42,e=(i+1)/42;
  for(let j=0;j<chord.length-1;j++){
   const v=chord[j],w=chord[j+1];
   b.panel(point(a,v),point(e,v),point(e,w),point(a,w),tint(i/3|0,j))
  }
  rod(b,point(a,1),point(e,1),.032,ink,5);
  rod(b,point(a,0),point(e,0),.021,ink,5)
 }
 for(let i=0;i<=7;i++){
  const u=i/7;
  for(let j=1;j<chord.length;j++)rod(b,point(u,chord[j-1]),point(u,chord[j]),i%7?.012:.025,ink,5);
  const [x,y,z]=point(u,1);
  b.tube(x,y,z-.055,x,y,z+.045,.044,.029,gold,7)
 }
 for(const u of [.29,.72,.99]){
  const v=point(u,.5);
  rod(b,[s*.08,.018,.078],v,.022,ink);
  rod(b,[s*.08,.018,.078],point(u,.05),.008,steel)
 }
 rod(b,point(.29,.09),[s*.068,.14,-.88],.028,brass);
 return b.staticMesh(parent)
}

function glider(parent){
 const frame=group(parent,'Windray • compass glider'),b=batch();
 // Both handgrips share an axis, centred on the palms in poses.js.
 for(const s of sides){
  const y=1.90,z=.142,grip=[s*.447,y,z];
  rod(b,[0,2.56,.152],grip,.035,steel);
  rod(b,[0,2.74,-.365],grip,.028,ink);
  rod(b,[s*.21,y,z],[s*.49,y,z],.016,rubber,12);
  for(const x of [.21,.248,.407])rod(b,[s*(x-.008),y,z],[s*x,y,z],.020,gold,10);
  rod(b,[s*.463,y,z],[s*.514,y,z],.044,gold);
  rod(b,[s*.117,2.62,-.73],[s*.118,2.62,.57],.025,steel)
 }
 b.tube(0,2.58,-1.13,0,2.63,.56,.065,.125,blue,10);
 b.tube(0,2.63,.56,0,2.68,1.16,.13,.029,brass,10);
 b.tube(0,2.58,-.98,0,2.58,-.84,.079,.083,gold,10);
 // Central keel with a tapered rudder and a striped ridge. Its leading
 // edge rises to meet the fabric at the inboard end of each batten.
 for(const s of sides){
  const p=(x,y,z)=>[s*x,y,z];
  b.panel(p(.05,2.58,-1.12),p(.014,3.025,-1.06),p(.021,3.01,-.94),p(.045,2.68,-.16),teal);
  b.tri(p(.014,3.025,-1.06),p(.008,3.13,-1.07),p(.021,3.01,-.94),gold);
  for(let i=0;i<16;i++){
   const q=(j,x)=>p(x,2.94+.28*sin(pi*j/16)+.074*j/16,-1.05+2.11*j/16);
   b.panel(q(i,0),q(i,.089),q(i+1,.089),q(i+1,0),i===3||i===12?gold:ink);
   rod(b,q(i,.079),q(i+1,.079),.016,gold,5)
  }
 }
 b.tube(0,2.6,-.19,0,2.91,-.19,.065,.045,ink);
 b.tube(0,2.6,.91,0,2.96,.91,.062,.042,ink);
 b.staticMesh(frame);
 const leaves=sides.map(s=>wing(frame,s));
 return {frame,show(f,time){
  frame.visible=true;
  frame.position.set(f.x,f.y,f.z);
  frame.rotation.set(f.pitch||0,f.yaw,f.bank||0,'YXZ');
  const amount=ease((f.open||0)*1.4),t=ease((f.open-.09)/.91);
  frame.scale.setScalar(amount);
  frame.position.y+=2.01*(1-amount);
  leaves.forEach((leaf,i)=>{
   leaf.position.y=2.60;
   leaf.rotation.set(.03*sin(time*2.37),sides[i]*1.26*(1-t),
    sides[i]*(1.155*(1-t)+.018*sin(time*3.47)),'YXZ')
  })
 }}
}

export function compassArt674(scene,signal){
 const root=group(scene,'Compass • moving launch hardware');
 const apparatus=scene.getObjectByName('Pier • compass landing')?.userData.compass674;
 const press=callPost(root),energy=charge(root),pool=[];
 let clock=0;
 function tick(dt,seq,flights=[]){
  clock+=dt;
  const t=seq?.age??-1;
  press.update(t,clock);
  const inPocket=ease((t-2.80)/.24)*(1-ease((t-7.61)/.24));
  const open=ease((t-2.985)/1.115)*(1-ease((t-6.55)/1.115));
  const lift=t<4.1?pierY:t<=6.255?Math.min(seq.y,pierY+.16):
   pierY+.16*(1-ease((t-6.255)/.292));
  if(apparatus){
   apparatus.doors.forEach((leaf,j)=>{
    const a=(j+.5)*pi/2,d=3.44*open;
    leaf.position.set(sin(a)*d,-.263*inPocket,-cos(a)*d)
   });
   apparatus.lift.position.y=lift-pierY
  }
  energy(t,lift);
  let n=0;
  for(const f of flights){
   if(!(f.open>0))continue;
   if(!pool[n])pool.push(glider(root));
   pool[n++].show(f,clock)
  }
  for(;n<pool.length;n++)pool[n].frame.visible=false
 }
 signal?.addEventListener('abort',()=>{
  root.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()});
  root.removeFromParent()
 },{once:true});
 return {tick,face:press.face}
}
