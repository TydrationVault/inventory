// Wheelbase 1.04 m. One shared geometry per rigid assembly. Bikes face +Z
// in avatar space, with the back and front axles .342 m off the surface.
import {crankRadius716} from './cycle-fit716.js';
import * as T from './three.js';
import {MeshStandardMaterial} from './coast-pbr.js';

const tau=Math.PI*2, sides=[-1,1],V=T.Vector3;
const tire=0x17212c, navy=0x123448, copper=0xf18c38, sun=0xffcc58, rim=0x43596c,
 silver=0xdce4e7, brake=0xadbbcb, ink=0x0e1926, red=0xff3528, blue=0x00b2bf,
 seat=0x743e34, flax=0xffefd4;

// Revolution profiles share a ring along smooth joins, duplicating only
// at colour changes. Bake the tube, spoke, hub and frame parts at creation.
function parts(){
 const p=[],t=[],i=[],palette=new Map();
 function sweep(a,b,profile,n=10,squash=1){
  const start=new V(...a),axis=new V(...b).sub(start),length=axis.length();
  axis.normalize();
  const u=new V().crossVectors(Math.abs(axis.x)>.9?new V(0,1,0):new V(1,0,0),axis).normalize();
  const v=new V().crossVectors(axis,u).multiplyScalar(squash);
  function ring([h,r],colour){
   if(!palette.has(colour))palette.set(colour,new T.Color(colour));
   const base=p.length/3,c=palette.get(colour);
   const origin=start.clone().addScaledVector(axis,h*length);
   for(let j=0;j<n;j++){
    const a=tau*j/n,w=r*Math.cos(a),d=r*Math.sin(a);
    p.push(origin.x+u.x*w+v.x*d,origin.y+u.y*w+v.y*d,origin.z+u.z*w+v.z*d);
    t.push(c.r,c.g,c.b)
   }
   return base
  }
  let last,coat;
  for(let m=1;m<profile.length;m++){
   const c=profile[m][2],k=c===coat?last:ring(profile[m-1],c),l=ring(profile[m],c);
   for(let j=0;j<n;j++){
    const next=(j+1)%n;
    if(profile[m-1][1])i.push(k+j,k+next,l+next);
    if(profile[m][1])i.push(k+j,l+next,l+j)
   }
   last=l;coat=c
  }
 }
 function rod(a,b,r,c,n=8){
  sweep(a,b,[[0,0],[0,r,c],[1,r,c],[1,0,c]],n)
 }
 function finish(){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(new Float32Array(p),3));
  g.setAttribute('color',new T.BufferAttribute(new Float32Array(t),3));
  g.setIndex(i);g.computeVertexNormals();g.computeBoundingSphere();
  return g
 }
 return {sweep,rod,finish}
}

function wheel(){
 const {sweep,rod,finish}=parts();
 const x=[-.05,0,0],y=[.05,0,0];
 sweep(x,y,[[.32,.25],[.27,.276,rim],[.18,.282,silver],[.10,.298,tire],[.11,.311,tire],
  [.14,.317,flax],[.22,.331,tire],[.36,.342,tire],[.64,.342,tire],[.78,.331,tire],
  [.86,.317,tire],[.89,.311,flax],[.9,.298,tire],[.82,.282,tire],[.73,.276,silver],
  [.68,.25,rim],[.32,.25,navy]],40);
 sweep(x,y,[[-.25,0],[-.25,.024,silver],[0,.035,ink],[.18,.052,rim],[.82,.052,navy],[1,.035,rim],[1.25,.024,ink],[1.25,0,silver]],16);
 sweep(x,y,[[.041,.042],[.041,.098,brake],[.098,.098,brake],[.098,.042,brake]],20);
 for(let j=0;j<20;j++){
  const a=tau*j/20,b=a+(j%2?.37:-.37),r=j%10===0;
  const end=[0,Math.cos(a)*.252,Math.sin(a)*.252];
  const start=[j%2?.03:-.03,Math.cos(b)*.04,Math.sin(b)*.04];
  rod(start,end,.0036,silver,4);
  if(r)rod([0,end[1]*.68,end[2]*.68],[0,end[1]*.915,end[2]*.915],.012,sun,6)
 }
 return finish()
}
function chassis(){
 const {rod,sweep,finish}=parts();
 // Battery down tube, step-through frame and charge stripe.
 const bb=[0,.345,.016],joint=[0,.667,-.11];
 sweep(bb,[0,.786,.439],[[0,.049],[.16,.062,navy],[.195,.065,flax],[.252,.064,sun],
  [.785,.063,blue],[.83,.063,flax],[.907,.056,blue],[1,.04,blue]],12);
 rod([0,.477,.054],[0,.738,.31],.039,ink);
 rod([0,.638,-.105],[0,.793,.424],.024,blue);
 rod([0,.765,.344],[0,.786,.417],.025,sun);
 rod(bb,joint,.039,blue);
 rod(joint,[0,.805,-.161],.023,silver);
 rod([0,.648,-.104],[0,.689,-.118],.044,ink);
 rod([0,.683,.442],[0,.856,.424],.047,blue);
 rod([0,.842,.424],[0,.878,.419],.047,copper);
 // Low leather touring seat with contrasting welt.
 for(const [y,r,c] of [[.777,.030,navy],[.79,.031,sun],[.803,.031,seat]])
  sweep([0,y,-.275],[0,y,-.018],[[0,0],[.05,r*.81,c],[.2,r,c],[.42,r*.965,c],[.78,r*.4,c],[.94,r*.32,c],[1,0,c]],14,3.52);
 // A raised, sprung pillion over the rear hub. The shell, brass piping,
 // upholstery and grab handles all bake into the static chassis.
 for(const [y,r,c] of [[.787,.054,navy],[.806,.056,sun],[.821,.055,seat]])
  sweep([0,y,-.858],[0,y,-.35],[[0,0],[.025,.5*r,c],[.08,.95*r,c],
   [.21,r,c],[.76,.97*r,c],[.91,.83*r,c],[.98,.5*r,c],[1,0,c]],16,2.68);
 for(let j=0;j<6;j++){
  const z=-.75+.063*j;
  sweep([-.116,.853,z],[.116,.853,z],[[0,0],[.06,.01,seat],[.36,.023,0x945443],
   [.64,.023,0x945443],[.94,.01,0x945443],[1,0,seat]],10,1.27)
 }
 // Padded passenger backrest with a sun-coloured welt. Keep the stays
 // behind the hips and inside the grips. No additional mesh or draw call.
 const rearLeft=[-.166,1.048,-.89],rearRight=[.166,1.048,-.89];
 sweep(rearLeft,rearRight,[[0,0],[.025,.035,navy],[.065,.05,navy],
  [.085,.052,sun],[.13,.054,seat],[.87,.054,seat],[.915,.052,sun],
  [.935,.05,navy],[.975,.035,navy],[1,0,navy]],16,1.75);
 sweep([-.119,1.046,-.936],[.119,1.046,-.936],
  [[0,0],[.05,.011,navy],[.1,.014,flax],[.9,.014,red],[.95,.011,flax],[1,0,navy]],10,1.23);
 for(const d of sides){
  const brace=[d*.116,1.043,-.894];
  rod([d*.079,.748,-.831],brace,.016,blue);
  rod([d*.231,1.016,-.79],brace,.014,brake);
  rod([d*.108,.958,-.876],brace,.018,sun);
  const rear=[d*.073,.342,-.543],stay=[d*.035,.64,-.125];
  rod(rear,stay,.018,blue);rod(rear,[d*.064,.345,.018],.023,blue);
  const rack=[d*.079,.748,-.831],nose=[d*.079,.748,-.348];
  rod(rear,rack,.021,blue);rod(rear,nose,.017,navy);
  rod(rack,nose,.023,blue);rod(nose,stay,.018,blue);
  const back=[d*.231,1.016,-.79],end=[d*.231,1.016,-.55];
  rod(rack,back,.017,brake);
  rod(end,[d*.132,.764,-.535],.017,brake);
  sweep(back,end,[[0,.017],[.16,.017,brake],[.19,.023,sun],[.82,.022,navy],
   [.85,.023,sun],[1,.017,brake]],10);
  // The passenger has fixed pegs clear of both the chain and the pedals.
  rod([d*.083,.342,-.543],[d*.16,.337,-.449],.021,brake);
  sweep([d*.137,.337,-.449],[d*.29,.337,-.449],
   [[0,0],[0,.018,brake],[.17,.021,brake],[.88,.024,ink],[.96,.024,sun],[1,0,navy]]);
  rod([d*.103,.727,-.831],[d*.103,.771,-.838],.013,copper);
  if(d===-1)for(const y of [-.06,.06])rod([d*.082,.342+y,-.543],[d*.082,.345+1.53*y,.016],.005,ink,5)
 }
 for(const z of [-.83,-.556,-.362])rod([-.08,.748,z],[.08,.748,z],.019,navy);
 rod([-.068,.731,-.845],[.068,.731,-.845],.024,red);
 // Rear hub motor, crank motor casing and chain guard.
 rod([-.067,.342,-.543],[.067,.342,-.543],.076,rim,20);
 rod([-.079,.345,.016],[.079,.345,.016],.098,navy,20);
 rod([-.088,.345,.016],[.088,.345,.016],.079,silver,18);
 rod([-.093,.345,.016],[.093,.345,.016],.058,navy,18);
 return finish()
}
function fork(){
 const {rod,sweep,finish}=parts();
 // Pivot is at z=.499, matching the steering targets in poses.js.
 for(const d of sides){
  const axle=[.072*d,.342,0],brace=[.059*d,.661,-.058];
  sweep(axle,brace,[[0,.019],[.46,.026,navy],[.52,.028,sun],[.81,.017,silver],[1,.022,blue]]);
  rod(brace,[0,.692,-.061],.023,blue);
  // Raised, swept-back bars keep the far grip within reach at full lock.
  rod([0,1.009,-.051],[d*.119,1.021,-.066],.016,silver);
  rod([d*.119,1.021,-.066],[d*.183,1.134,-.187],.016,silver);
  rod([d*.176,1.134,-.187],[d*.212,1.134,-.187],.02,ink);
  rod([d*.22,1.134,-.124],[d*.308,1.134,-.116],.008,brake);
  rod([d*.189,1.134,-.187],[d*.222,1.134,-.124],.01,ink);
  rod([d*.207,1.134,-.187],[d*.325,1.134,-.187],.021,seat);
  rod([d*.32,1.134,-.187],[d*.331,1.134,-.187],.022,sun)
 }
 rod([0,.857,-.08],[0,1.017,-.05],.023,navy);
 rod([-.054,1.017,-.05],[.054,1.017,-.05],.026,ink);
 rod([0,.827,-.076],[0,.828,.036],.055,navy,18);
 rod([0,.827,.031],[0,.827,.044],.052,sun,18);
 rod([0,.827,.044],[0,.827,.052],.042,flax,18);
 return finish()
}
function pedals(radius=.144){
 const {rod,finish}=parts();
 for(const d of sides){
  rod([d*.1,0,0],[d*.118,d*radius,0],.015,brake);
  rod([d*.101,d*radius,0],[d*.209,d*radius,0],.021,ink);
  rod([d*.146,d*radius,0],[d*.175,d*radius,0],.022,copper)
 }
 return finish()
}

let cache;
function acquire(){
 cache??={frame:chassis(),bars:fork(),wheel:wheel(),pedal:pedals(),material:new MeshStandardMaterial({vertexColors:true,roughness:.47,metalness:.16}),count:0};
 cache.count++;return cache
}
function release(){
 if(--cache.count>0)return;
 for(const part of ['frame','bars','wheel','pedal','material'])cache[part].dispose();
 cache=null
}
// Only the renter sees this marker. It stays readable down the street
// without allocating a new label each frame or lighting up other bikes.
function parkingArrow(){
 const c=document.createElement('canvas');c.width=384;c.height=192;
 const ctx=c.getContext('2d');
 ctx.lineWidth=8;ctx.lineJoin='round';ctx.strokeStyle='#ffe084';
 ctx.fillStyle='#0b2742';ctx.beginPath();ctx.roundRect(5,5,374,84,39);ctx.fill();ctx.stroke();
 ctx.fillStyle='#fff8da';ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.font='800 53px system-ui';ctx.fillText('Your e-bike',192,46,324);
 ctx.strokeStyle='#0b2742';ctx.fillStyle='#ffda50';ctx.beginPath();
 ctx.moveTo(117,103);ctx.lineTo(192,137);ctx.lineTo(267,103);
 ctx.lineTo(267,136);ctx.lineTo(192,186);ctx.lineTo(117,136);ctx.closePath();
 ctx.fill();ctx.stroke();
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
 const icon=new T.Mesh(new T.PlaneGeometry(1,.5),new T.MeshBasicMaterial({map,transparent:true,toneMapped:false,depthWrite:false,depthTest:false,fog:false}));
 icon.renderOrder=25;
 return icon
}
export function createCycle682(scene,signal){
 const holder=new T.Group(),asset=acquire();
 function mount(on,key,x=0,y=0,z=0){
  const m=new T.Mesh(asset[key],asset.material);
  m.castShadow=m.receiveShadow=true;
  m.position.set(x,y,z);on.add(m);return m
 }
 holder.name='Shore Street • electric cruiser';holder.visible=false;scene.add(holder);
 const frame=mount(holder,'frame'),bars=mount(frame,'bars',0,0,.499);
 const front=mount(bars,'wheel',0,.342,0),rear=mount(frame,'wheel',0,.342,-.543);
 const crank=mount(frame,'pedal',0,.345,.016);
 // A short arm is local to this bicycle. Never mutate the shared
 // geometry. Reuse the fitted assembly until the driver changes size.
 let done=false,arrow,radius=.144,fitted=null;
 function update(s,marker=false,inches){
  holder.visible=!!s&&!s.deep&&!(s.kind==='bike'&&!s.riders?.length&&s.until<=Date.now());
  if(!holder.visible){if(arrow)arrow.visible=false;return}
  if(marker){
   if(!arrow){arrow=parkingArrow();scene.add(arrow)}
   arrow.position.set(s.x,s.y+1.78+Math.sin(performance.now()*.004)*.045,s.z)
  }
  if(arrow)arrow.visible=!!marker;
  holder.position.set(s.x,s.y??0,s.z);holder.rotation.y=Math.PI-s.yaw;
  frame.rotation.set(s.pitch||0,0,s.lean||0);
  bars.rotation.y=-.49*(s.steer||0);
  rear.rotation.x=front.rotation.x=s.roll||0;
  const next=crankRadius716(inches);
  if(next!==radius){
   radius=next;
   fitted?.dispose();
   fitted=radius<.144?pedals(radius):null;
   crank.geometry=fitted||asset.pedal
  }
  crank.rotation.x=s.crank||0
 }
 function dispose(){
  if(done)return;done=true;holder.removeFromParent();fitted?.dispose();release();
  if(arrow){arrow.removeFromParent();arrow.geometry.dispose();arrow.material.map.dispose();arrow.material.dispose()}
  signal?.removeEventListener('abort',dispose)
 }
 if(signal?.aborted)dispose();else signal?.addEventListener('abort',dispose,{once:true});
 function face(cam){
  if(!arrow?.visible)return;
  // Hold the marker near 15% of the screen height as the player zooms.
  const depth=cam.position.distanceTo(arrow.position);
  const width=Math.min(.3,.54*cam.aspect)*depth/cam.projectionMatrix.elements[5];
  arrow.scale.setScalar(width);
  arrow.position.y+=width*.25;
  arrow.quaternion.copy(cam.quaternion)
 }
 return {update,dispose,face}
}

import {bikePavilion} from './coast-rest.js';
export function installCycleStand682(scene,signal){
 const {x,z}=bikePavilion;
 const sign=document.createElement('canvas');sign.width=1536;sign.height=308;
 const ctx=sign.getContext('2d');
 const shade=ctx.createLinearGradient(0,0,0,308);
 shade.addColorStop(0,'#184a54');shade.addColorStop(1,'#092542');
 ctx.fillStyle=shade;ctx.fillRect(0,0,1536,308);
 ctx.lineWidth=5;ctx.strokeStyle='#f7c672';ctx.strokeRect(12,12,1512,284);
 // Wheel and bolt badge. Large high-contrast lettering remains readable
 // from the far side of the street and in the night-time light cycle.
 ctx.lineWidth=13;ctx.strokeStyle='#45dfd7';ctx.beginPath();ctx.arc(161,154,102,0,tau);ctx.stroke();
 ctx.beginPath();ctx.moveTo(166,59);ctx.lineTo(103,168);ctx.lineTo(154,168);
 ctx.lineTo(132,248);ctx.lineTo(219,133);ctx.lineTo(166,133);ctx.lineTo(207,59);ctx.closePath();
 ctx.fillStyle='#ffd369';ctx.fill();
 ctx.fillStyle='#fff4d1';ctx.textBaseline='middle';ctx.font='900 161px Arial, sans-serif';
 ctx.fillText('E-BIKE RENTALS',299,163,1179);
 const tex=new T.CanvasTexture(sign);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 const material=new T.MeshBasicMaterial({map:tex,toneMapped:false});
 const g=new T.PlaneGeometry(3.803,.751),group=new T.Group();
 const screen=document.createElement('canvas');screen.width=230;screen.height=206;
 const lcd=screen.getContext('2d');
 lcd.fillStyle='#102c3c';lcd.fillRect(0,0,230,206);
 lcd.fillStyle='#5fe6cd';lcd.fillRect(0,122,230,84);
 lcd.lineWidth=9;lcd.strokeStyle='#fbd26d';
 for(const x of [58,172]){
  lcd.beginPath();lcd.arc(x,79,31,0,tau);lcd.stroke()
 }
 lcd.lineWidth=7;lcd.strokeStyle='#fff0d3';
 lcd.beginPath();lcd.moveTo(58,79);lcd.lineTo(91,39);lcd.lineTo(148,39);lcd.lineTo(111,79);
 lcd.closePath();lcd.moveTo(111,79);lcd.lineTo(84,23);lcd.moveTo(67,23);lcd.lineTo(99,23);
 lcd.moveTo(172,79);lcd.lineTo(142,17);lcd.lineTo(165,17);lcd.stroke();
 lcd.font='900 66px Arial, sans-serif';lcd.fillStyle='#102c3c';lcd.textAlign='center';lcd.fillText('RENT',115,187);
 const face=new T.CanvasTexture(screen);face.colorSpace=T.SRGBColorSpace;
 const panel=new T.MeshBasicMaterial({map:face,toneMapped:false}),reader=new T.PlaneGeometry(.289,.261);
 group.name='Shore Street • E-Bike Rentals';scene.add(group);
 const fleet=[];
 for(const d of sides){
  const fascia=new T.Mesh(g,material);fascia.rotation.y=d>0?0:Math.PI;
  fascia.position.set(x,2.976,z+1.657*d);group.add(fascia);
  if(d>0){
   const terminal=new T.Mesh(reader,panel);
   terminal.position.set(x+1.062,1.28,z+1.106);group.add(terminal)
  }
  const cycle=createCycle682(group);
  cycle.update({x:x-.161*d,y:.386,z:z+.674*d,yaw:d*Math.PI/2});
  fleet.push(cycle)
 }
 let done=false;
 function dispose(){
  if(done)return;done=true;group.removeFromParent();fleet.forEach(c=>c.dispose());
  tex.dispose();material.dispose();g.dispose();face.dispose();panel.dispose();reader.dispose();
  signal?.removeEventListener('abort',dispose)
 }
 if(signal?.aborted)dispose();else signal?.addEventListener('abort',dispose,{once:true});
 return {dispose}
}
