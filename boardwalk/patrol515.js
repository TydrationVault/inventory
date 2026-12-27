import {rideWater} from './seas.js';
import {createRide,driveRide,packRide,readRide,rentalSpeed} from './ride518.js';
import {waveHeight,roomTime518} from './waves518.js';
export {rentalSpeed};
// Mack's beach patrol. Geometry is batched per moving part. Vehicle seats
// are attached to the same local pivot as the rider, on every client.
import * as T from './three.js?v=18a1fb25';
import {batch,sign} from './tackle.js?v=2612271115';
import {person,dispose} from './person.js?v=18cdd21ccb';
import {rentalBoard173} from './surfer.js?v=2612271115';
import {rentals} from './beach.js?v=7f56554600';
import * as street from './land.js?v=2612271115';
import {directions,bearing148} from './directions.js?v=2612271115';
const boardShore173={x:65,z:59.04},boardWater173={x:65,z:61.2};
const mack={x:-50,z:43.3},atv={x:-66,z:35},ski={x:-54,z:61},swimmer={x:18,z:135},dock={x:-54,z:64},kai={x:61,z:45};
const pickups={atv,ski,surfboard:boardShore173},launches={atv,ski:dock,surfboard:boardWater173};
const {PI,cos,sin}=Math,tau=PI*2,distance=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z);
const ink=0x102b40,rubber=0x172334,red=0xe93438,white=0xfff8df,scarlet=0xb91730,
 teal=0x097b8b,aqua=0x57e5ea,gold=0xffc335,brass=0xf59223,steel=0x849ca6;
function node(parent,name,x=0,y=0,z=0){
 const g=new T.Group();g.name=name;g.position.set(x,y,z);parent.add(g);return g
}
function oval(b,x,y,z,w,h,d,col,n=10){
 const point=(i,j)=>{const u=i*tau/n,v=j*PI/6;return [x+w*cos(u)*sin(v),y+h*cos(v),z+d*sin(u)*sin(v)]};
 for(let i=0;i<n;i++)for(let j=0;j<6;j++)b.panel(point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1),col)
}
function cross(b,x,y,z,r,col){
 b.box(x,y,z,r*1.7,r*.57,.014,col);b.box(x,y,z,r*.57,r*1.7,.015,col)
}
function buoy(b,x,y,z,r,flat=false){
 const p=i=>flat?[x+r*cos(tau*i/24),y,z+r*sin(tau*i/24)]:[x+r*cos(tau*i/24),y+r*sin(tau*i/24),z];
 for(let i=0;i<24;i++)b.tube(...p(i),...p(i+1),r*.24,r*.24,i%6<=1?white:red,8)
}
// The rescue path is a separate layer under the pier. Rider navigation
// tests the same collision mask as the physics, never a second set of huts.
const road=[atv,[-67,10],[-48,10],[-48,31],[-37,31],[-37,42],[-37,55],[5,55],[50,55],kai];
const channel=[dock,[-43,64],[-27,74],[-23,118],[-15,132],[0,136],swimmer];
const points=route=>route.map(p=>Array.isArray(p)?{x:p[0],z:p[1]}:p);
const bikeLane=(x,z)=>street.quadClear(x,z);
const channelLane=(x,z)=>rideWater(x,z,'ski');
export function pilot516(){
 let last;
 const via=points([...road,[-68,24],[-61,11],[-58,24],[-51,32],[-51,43],[-45,41],[-40,42],[-41,53],[-37,27],[15,35],[27,42],[52,48],[60,54]]);
 const plans={kit:[via,kai],drive:[via,mack],dock:[points(channel),dock],swimmer:[points(channel),swimmer]};
 const graphs={};
 return (m,stage)=>{
  if(last?.stage===stage&&distance(last,m)<.58&&distance(m,last.dest)>.7)return last.dest;
  const water=stage==='swimmer'||stage==='dock',valid=water?channelLane:bikeLane;
  const [waypoints,goal]=plans[stage]||plans.kit;
  const clear=(a,b)=>{
   const n=Math.ceil(distance(a,b)/.24);
   for(let i=1;i<=n;i++)if(!valid(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n))return false;
   return true
  };
  // Cache shortest remaining distances for each mission leg. Directional
  // hints can then rejoin after a detour without pointing through the pier.
  if(!graphs[stage]){
   const nodes=[goal,...waypoints.filter(p=>p!==goal&&valid(p.x,p.z))];
   const remaining=nodes.map(()=>Infinity),done=new Set();remaining[0]=0;
   for(;;){
    let j=-1;
    for(let i=0;i<nodes.length;i++)if(!done.has(i)&&remaining[i]<(j<0?Infinity:remaining[j]))j=i;
    if(j<0)break;
    done.add(j);
    for(let i=0;i<nodes.length;i++){
     const d=remaining[j]+distance(nodes[i],nodes[j]);
     if(!done.has(i)&&d<remaining[i]&&clear(nodes[i],nodes[j]))remaining[i]=d
    }
   }
   graphs[stage]=nodes.map((p,i)=>({p,cost:remaining[i]})).filter(q=>Number.isFinite(q.cost))
  }
  let aim=goal,best=Infinity;
  for(const {p,cost} of graphs[stage]){
   const d=distance(m,p);
   if(p!==goal&&d<1.2||cost+d>=best||!clear(m,p))continue;
   aim=p;best=cost+d
  }
  const hint=water?stage==='swimmer'?'Round the pier to the swimmer':'Head back to the marina':
   Math.abs(aim.x)<12?'Drive along the shore under the pier':stage==='kit'?'Collect the kit from Kai':'Deliver the kit at the tower steps';
  const dest={...aim,hint};last={x:m.x,z:m.z,stage,dest};
  return dest
 }
}
function markers516(parent){
 const b=batch(),g=node(parent,'Rescue channel');
 for(const {x,z} of points(channel).slice(1,-1)){
  b.tube(x,-.15,z,x,.18,z,.352,.313,red,14);
  b.tube(x,.18,z,x,.305,z,.313,.233,white,14);
  b.tube(x,.305,z,x,.45,z,.233,.148,red,14);
  b.tube(x,.41,z,x,.956,z,.044,.032,ink);
  b.tube(x,.866,z,x,.978,z,.089,.087,gold)
 }
 b.mesh(g);return (t,active)=>{g.visible=active;g.position.y=.039*sin(2*t)}
}

// The boarding point is on the dry finger. The hull floats in the slip
// alongside it. Bake the gold trail into one unlit mesh so it reads at night.
function boardingSpot(parent){
 const b=batch();
 function dot(x,z,r,y){
  b.tube(x,y,z,x,y+.013,z,r+.048,r+.048,0x473620,20);
  b.tube(x,y+.014,z,x,y+.021,z,r,r,0xffdb31,20)
 }
 for(let i=0;i<5;i++)dot(-62,54.7+i*1.28,.17,.068+Math.min(.86,(.7+i*1.28)*.86/6));
 for(let i=0;i<6;i++)dot(-62+1.27*i,61,.19,.89);
 dot(ski.x,ski.z,.59,.89);
 const spot=b.mesh(parent,true);spot.name='Marina · yellow pickup dots';
 return spot
}
function rentalStand(parent){
 // Canopy, cedar counter, painted fins, spare helmets and two life rings.
 const kiosk=node(parent,'Beach Rentals',rentals.x,0,rentals.z),b=batch();
 const pine=0xaa6744,wood=0xdb9860;
 b.box(0,.11,0,3.96,.22,1.57,pine);
 for(let i=0;i<24;i++)b.box((i-11.5)*.161,.52,0,.154,.88,1.38,i%2?teal:0x188d93);
 b.box(0,.97,0,4,.114,1.58,wood);
 b.box(0,2.89,0,4.07,.68,.135,ink);
 const back=node(kiosk,'Waterfront');
 back.rotation.y=PI;
 for(const face of [kiosk,back]){
  sign(face,4.02,.624,0,2.89,-.07,'BEACH RENTALS');
  sign(face,2.36,.38,0,.557,-.71,'ATV    •    JET SKI');
  const ring=batch();buoy(ring,-1.56,.55,-.713,.263);ring.mesh(face)
 }
 for(const g of [-1,1]){
  for(const x of [-1.85,1.85]){
   b.tube(x,.96,.62*g,x,2.58,.62*g,.073,.063,pine);
   for(let j=0;j<3;j++)b.tube(x,1.97+j*.068,.62*g,x,2.03+j*.068,.62*g,.074,.074,white)
  }
  for(let i=0;i<14;i++){
   const x=(i-7)*.317,X=x+.318,c=i%2?0xf07446:white;
   b.panel([x,2.534,0],[X,2.534,0],[X,2.373,g*1.135],[x,2.373,g*1.135],c);
   b.panel([x,2.38,g*1.135],[X,2.38,g*1.135],[X,2.246,g*1.135],[x,2.246,g*1.135],c)
  }
  const x=g*1.25;
  oval(b,x,1.257,.07,.24,.27,.241,g>0?gold:red);
  oval(b,x,1.241,.212,.221,.12,.16,ink);
  b.tube(x-.176,1.28,.309,x+.063,1.28,.373,.013,.008,aqua)
 }
 b.box(0,1.07,0,.69,.13,.51,ink);
 b.box(0,1.32,.03,.54,.378,.063,teal);
 for(const g of [-1,1])b.box(0,1.32,g*.035+.03,.47,.31,.015,0x68d5cc);
 b.mesh(kiosk).castShadow=true
}

function guard(parent,signal){
 const figure=node(parent,'Mack · Lifeguard',mack.x,1.804,mack.z+5.17);
 let model,clock=0;
 person({guard517:true,body:'masc',build:'athletic',hair:'wavy',skin:'#bc764d',hairColor:'#613422',mouth:'grin',top:'tank',bottom:'shorts',bottomColor:'#de2436',glasses:'shades',glassesColor:'#091935',shoes:'sandals',shoeColor:'#172535',neck:'pendant'},signal).then(v=>{
  if(signal?.aborted)return dispose(v.group);
  figure.add(v.group);model=v;
  const badge=batch();cross(badge,.138,.718,.154,.064,white);badge.mesh(figure,true)
 }).catch(()=>{});
 const label=node(parent,'Mack sign',mack.x,4.26,mack.z+4.8);sign(label,2.31,.433,0,0,0,'Mack · Missions');
 return (m,t,dt,cam)=>{
  const angle=Math.atan2(m.x-mack.x,m.z-mack.z-5.17),d=distance(m,mack);
  const diff=(d<17?angle:1.91)-figure.rotation.y;
  figure.rotation.y+=Math.atan2(sin(diff),cos(diff))*(1-Math.exp(-dt*5));
  clock+=dt;
  if(model){model.act(d<5&&clock%6<1.56?'wave':null,clock%6);model.update(dt,0,0)}
  label.scale.setScalar(Math.min(2.9,1+.066*Math.max(0,d-5)));label.position.y=4.26+(label.scale.y-1)*.95;
  label.rotation.y=PI+Math.atan2(cam.position.x-mack.x,cam.position.z-mack.z-4.8)
 }
}
// Load one jointed swimmer per visible rescue. Idle rental vehicles
// never allocate a passenger or update an invisible skeleton.
function survivor(parent,mode,signal){
 const floating=mode==='float',group=node(parent,floating?'Stranded swimmer':'Rescued swimmer');
 if(floating){const b=batch();buoy(b,0,.015,0,.36,true);b.mesh(group)}
 const pose={mode,age:0};
 let model,last=0,loading=false,retry=-1;
 function load(){
  loading=true;
  person({body:'fem',build:'average',skin:'#975635',hair:'ponytail',hairColor:'#23181b',top:'jersey',topColor:'#ffa026',accent:'#ffe681',bottom:'shorts',bottomColor:'#172944',shoes:'sandals',shoeColor:'#102c47'},signal).then(v=>{
   if(signal?.aborted||!group.parent||!parent.parent)return dispose(v.group);
   model=v;
   v.group.userData.rescuePose=pose;
   v.group.position.y-=v.height*(floating?.628:.548);
   v.update(0,0,0);
   group.add(v.group)
  }).catch(e=>{
   if(!signal?.aborted){loading=false;retry=performance.now()+4000;console.warn('Patrol swimmer',e.message)}
  });
 }
 group.userData.tick=t=>{
  if(!model&&!loading&&!signal?.aborted&&performance.now()>retry)load();
  if(!model||t-last<1/45&&t>=last)return;
  pose.age=t;model.update(Math.max(0,Math.min(.08,t-last)),0,0);last=t
 };
 return group
}

// Civilian craft share the moulded hull and wake with the rental. They
// never create a passenger, a rescue kit or a patrol interaction.
export function leisureCraft(parent,signal,paint,boat=true){
 return vehicle(parent,boat,signal,paint)
}
// All four treads use one material and one draw. Their four local pivots
// still steer, roll and compress independently; only the uniforms move.
function runningGear(base){
 const b=batch();
 for(const g of [-1,1])for(const end of [-1,1]){
  const x=g*.445,z=end*.635;
  const tube=(a,y,c,d,Y,f,...rest)=>b.tube(x+a,y+.305,c+z,x+d,Y+.305,f+z,...rest);
  tube(-.14,0,0,.14,0,0,.285,.285,rubber,18);
  for(let i=0;i<15;i++){
   const t=tau*i/15;
   tube(-.125,.271*sin(t),.271*cos(t),.125,.271*sin(t+.19),.271*cos(t+.19),.039,.039,ink,4)
  }
  tube(.134*g,0,0,.158*g,0,0,.179,.172,steel,12);
  tube(.154*g,0,0,.166*g,0,0,.12,.12,ink,10);
  tube(.164*g,0,0,.185*g,0,0,.071,.064,brass)
 }
 const mesh=b.mesh(base),axles={value:new Float32Array(4)},angles={value:new Float32Array([1,0,1,0])};
 mesh.name='Independent suspension';
 mesh.material.onBeforeCompile=shader=>{
  shader.uniforms.hubs518=axles;shader.uniforms.axle518=angles;
  shader.vertexShader='uniform vec4 hubs518,axle518;\n'+shader.vertexShader
   .replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
     vec3 hub=vec3(.445*sign(position.x),.305,.635*sign(position.z));
     int hubIndex=(hub.x>0.?2:0)+(hub.z>0.?1:0);
     vec2 lock=hub.z>0.?axle518.zw:vec2(1.,0.);
     mat3 suspension=mat3(lock.x,0.,-lock.y,0.,1.,0.,lock.y,0.,lock.x)
      *mat3(1.,0.,0.,0.,axle518.x,axle518.y,0.,-axle518.y,axle518.x);
     objectNormal=suspension*objectNormal;`)
   .replace('#include <begin_vertex>',`#include <begin_vertex>
     transformed=hub+suspension*(transformed-hub);
     transformed.y+=hubs518[hubIndex];`)
 };
 // A single instanced-looking dust trail. The GPU recycles the particles
 // without changing the geometry or allocating a texture during a landing.
 const geometry=new T.BufferGeometry(),indices=[];
 for(let i=0;i<40;i++)indices.push(-1,-.6,i,1,-.6,i,0,1.14,i);
 geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(indices),3));
 const plume={value:new Float32Array(4)};
 const dust=new T.Mesh(geometry,new T.ShaderMaterial({
  uniforms:{plume},transparent:true,depthWrite:false,
  vertexShader:`uniform vec4 plume;varying vec3 mist;
   void main(){
    float i=position.z,g=mod(i,2.)*2.-1.;
    float age=fract(plume.x*1.88+i*.618);
    vec3 origin=vec3(g*(.443+age*(.34+.18*sin(i)))-plume.w*age,
      .064+age*(.4+.28*cos(i*2.)),(mod(i,4.)>1.?.635:-.635)-plume.z*age);
    vec4 p=modelViewMatrix*vec4(origin,1.);
    p.xy+=position.xy*(.15+.59*age);
    gl_Position=projectionMatrix*p;
    mist=vec3(position.xy,plume.y*(1.-age));
   }`,
  fragmentShader:`varying vec3 mist;
   void main(){
    gl_FragColor=vec4(.9,.735,.512,(1.-smoothstep(.04,.48,length(mist.xy)))*mist.z);
   }`
 }));
 dust.visible=false;dust.name='Roost';base.add(dust);
 return (t,s)=>{
  const roll=s?.roll||0,lock=-.51*(s?.steer||0);
  angles.value[0]=cos(roll);angles.value[1]=sin(roll);
  angles.value[2]=cos(lock);angles.value[3]=sin(lock);
  if(s?.wheels)axles.value.set(s.wheels);
  dust.visible=!!s&&!s.air&&(Math.abs(s.speed)>1.4||s.compression>.01);
  if(dust.visible){
   const p=plume.value;
   p[0]=t;p[1]=Math.min(.71,.023*Math.abs(s.speed)+.24*Math.abs(s.slip)+5*s.compression);
   p[2]=s.speed*.25;p[3]=-s.slip*.37
  }
 }
}
function vehicle(parent,boat,signal,paint){
 const red=paint||0xe93438;
 const base=node(parent,paint?(boat?'Leisure jet ski':'Beach ATV'):boat?'Patrol jet ski':'Medic ATV'),b=batch(),y=boat?.63:.68;
 const offset=boat?-.055:0;
 const bars=node(base,'Steering',0,1.05+offset,.522),handles=batch();
 const tyres=boat?null:runningGear(base);
 // Tapered nose, moulded two-person saddle, footwells and bumpers.
 const rails=boat?[[-1.42,.371,.28],[-1.18,.387,.331],[-.76,.19,.312],[-.43,.181,.307],[.14,.184,.301],[.355,.198,.29],[.515,.394,.503],[.94,.344,.615],[1.306,.087,.514],[1.344,.014,.5]]:
  [[-1.021,.308,.58],[-.766,.485,.666],[-.282,.254,.645],[.401,.265,.615],[.554,.497,.798],[.885,.465,.758],[1.005,.324,.554]];
 for(let i=1;i<rails.length;i++){
  const curve=(idx,g,j)=>{
   const [z,w,h]=rails[idx];
   return [w*g*[.6,1,1.023,.93][j],[boat?-.143:.325,h-.117,h-.064,h][j],z]
  };
  for(const g of [-1,1]){
   for(let j=0;j<3;j++)b.panel(curve(i-1,g,j),curve(i,g,j),curve(i,g,j+1),curve(i-1,g,j+1),[ink,white,red][j]);
   if(i===1||i===rails.length-1){
    const n=i===1?0:i;
    b.panel(curve(n,g,0),curve(n,-g,0),curve(n,-g,3),curve(n,g,3),ink)
   }
  }
  b.panel(curve(i-1,-1,3),curve(i-1,1,3),curve(i,1,3),curve(i,-1,3),red)
 }
 for(const g of [-1,1]){
  b.box(g*.304,boat?.173:.264,boat?-.257:.075,.255,.056,boat?1.337:.68,rubber);
  if(boat)b.box(g*.404,.17,-.257,.063,.069,1.341,red);
  if(!boat)for(const end of [-1,1]){
   b.box(g*.413,.658,end*.646,.423,.076,.627,red);
   b.box(g*.413,.67,end*.964,.428,.05,.023,white)
  }
  handles.tube(0,0,0,g*.31,0,0,.024,.024,steel);
  handles.tube(g*.227,0,0,g*.391,0,0,.039,.04,rubber);
  b.tube(g*.171,y+.011,.876,g*.171,y+.012,.965,.069,.073,white,12)
 }
 b.tube(0,.439,.53,0,1.055+offset,.522,boat?.153:.078,.048,ink,10);
 handles.box(0,.013,0,.171,.073,.112,red);handles.mesh(bars);
 b.box(0,y-.193,boat?-.403:-.076,.3,.357,boat?1.346:.8,red);
 b.box(0,y-.032,boat?-.438:-.036,.363,.114,boat?1.378:.63,ink);
 oval(b,0,y+.016,0,.178,.066,.33,rubber,12);
 if(boat){
  // Flared chines taper from the broad rear swim platform to the bow.
  // Rounded bump strip wraps around the bow above a deep V-shaped hull.
  const chines=[[-1.49,.407,.185],[-1.38,.493,.204],[-1,.536,.21],[-.44,.545,.219],[.18,.55,.26],[.67,.528,.333],[.9,.468,.39],[1.12,.354,.446],[1.34,.175,.463],[1.41,0,.47]];
  for(const g of [-1,1]){
   const section=([z,w,h])=>[[0,-.216+Math.max(0,z-.75)*.66,z],[w*g*.91,h-.131,z],[w*g,h-.048,z],[w*g,h,z],[w*g*.79,h+.056,z]];
   for(let i=1;i<chines.length;i++){
    const a=section(chines[i-1]),c=section(chines[i]);
    for(let k=0;k<4;k++)b.panel(a[k],a[k+1],c[k+1],c[k],[ink,white,ink,red][k]);
    b.tube(...a[3],...c[3],.017,.017,rubber,7);
    if(i===1)b.panel(a[0],a[3],[0,a[3][1],a[3][2]],[0,.04,a[3][2]],ink)
   }
   b.panel([0,.779,.921],[g*.258,.743,.922],[g*.185,.937,.741],[0,.996,.694],0x1d4d61);
   b.tube(g*.185,.937,.741,0,.996,.694,.014,.014,steel);
   b.tube(g*.176,.809,.873,g*.331,.815,.75,.02,.031,ink);
   oval(b,g*.327,.827,.75,.092,.047,.054,red);
   oval(b,g*.327,.827,.729,.076,.038,.043,0x75abbd);
   b.panel([g*.432,.385,.51],[g*.426,.366,.603],[g*.339,.485,1.127],[g*.377,.487,.882],gold);
   b.tube(g*.386,.258,-.811,g*.416,.305,-.379,.028,.028,rubber);
   b.tube(g*.348,.373,-1.23,g*.24,.567,-.994,.024,.024,ink)
  }
  b.tube(0,.167,-1.381,0,.16,-1.53,.112,.101,rubber,14);
  b.tube(0,.167,-1.528,0,.167,-1.539,.079,.079,steel,14);
  oval(b,0,.654,-.752,.202,.087,.391,ink,18);
  b.tube(0,.233,.806,0,.755,.784,.344,.224,red);
  b.tube(0,.724,.774,0,.906,.661,.214,.162,ink);
  b.tube(0,.875,.672,0,.921,.655,.15,.131,aqua);
  b.box(0,.379,-1.293,.55,.07,.12,steel);
  b.box(0,.138,-1.387,.203,.101,.045,red)
 }else{
  for(const g of [-1,1]){
   b.tube(.323*g,.687,.621,.38*g,.51,.994,.041,.041,ink);
   b.tube(.32*g,.686,.76,.32*g,.686,.982,.09,.085,rubber,12);
   b.tube(.32*g,.686,.98,.32*g,.686,.997,.075,.074,white,12);
   b.tube(g*.376,.767,-.968,g*.376,.82,-.51,.021,.021,steel);
   b.tube(g*.395,.368,-.238,g*.402,.367,.378,.037,.037,steel)
  }
  b.tube(-.376,.767,-.968,.376,.767,-.968,.021,.021,steel);
  b.box(0,.765,-.733,.706,.17,.45,ink);
  b.tube(-.41,.42,.988,.41,.42,.988,.055,.055,steel);
  b.box(0,.566,1.005,.355,.181,.022,red);if(!paint)cross(b,0,.567,1.025,.092,white);
  for(const x of [-.281,.281])b.box(x,.579,-1.027,.167,.081,.035,red)
 }
 b.mesh(base);
 let cargo;
 if(!paint){
 cargo=node(base,'Rescue kit',0,.863,-.737);const caseB=batch();
 caseB.box(0,.073,0,.56,.348,.353,scarlet);
 caseB.box(0,.166,0,.576,.028,.37,white);
 cross(caseB,0,.054,-.181,.106,white);
 caseB.box(0,.292,0,.204,.055,.056,ink);caseB.mesh(cargo);cargo.visible=false
 }
 let rear,wake,spray;
 if(boat){
  if(!paint){rear=survivor(base,'ski',signal);rear.position.set(0,.761,-.556);rear.visible=false}
  // Each splash has a soft edge. One transparent draw combines
  // propeller churn, bow ripples and the thin trailing spray.
  wake=node(base,'Foam');wake.visible=false;
  const pts=new T.BufferGeometry(),count=172,uv=[];
  for(let i=0;i<count;i++)uv.push(-.96,-.56,.96,-.56,0,1.12);
  pts.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2));
  pts.setAttribute('position',new T.BufferAttribute(new Float32Array(count*9),3));
  pts.setAttribute('droplet',new T.BufferAttribute(new Float32Array(count*6),2));
  spray=new T.Mesh(pts,new T.ShaderMaterial({
   transparent:true,depthWrite:false,
   vertexShader:`attribute vec2 droplet;
    varying vec3 mist;
    void main(){
     vec4 p=modelViewMatrix*vec4(position,1.);
     p.xy+=uv*droplet.x;
     gl_Position=projectionMatrix*p;
     mist=vec3(uv,droplet.y);
    }`,
   fragmentShader:`varying vec3 mist;
    void main(){
     float a=(1.-smoothstep(.085,.495,length(mist.xy)))*mist.z;
     gl_FragColor=vec4(.85,.979,1.,a);
    }`
  }));
  spray.frustumCulled=false;wake.add(spray)
 }
 return {base,boat,animate(t,speed,passenger,motion){
  bars.rotation.y=-.43*(motion?.steer||0);
  if(tyres)tyres(t,motion);
  if(boat){
   const f=Math.min(1,speed/12.9);
   if(!motion){
    base.position.y=waveHeight(base.position.x,base.position.z,roomTime518()%86400);
    base.rotation.z=.025*cos(t*1.75);
    base.rotation.x=.016*sin(t*2.2)
   }
   wake.visible=speed>.6;
   wake.rotation.set(-(motion?.pitch||0)*.83,0,-(motion?.bank||0)*.7);
   wake.position.set(0,motion?.air?-.056:0,.1*sin(t*19));
   if(wake.visible){
    wake.scale.set(.8+f*.4,.88+f*.21,.69+1.02*f);
    const {position:pts,droplet}=spray.geometry.attributes;
    for(let i=0;i<pts.count/3;i++){
     const m=i%2?-1:1;
     if(i<80){
      const a=(t*(1.07+f)*(.85+.15*cos(i*3.11))+i*.317)%1;
      const x=m*(.36+(.48+.23*cos(i*7))*a),y=.12+f*(.87+.45*sin(i*7))*a*(1-a)*2.4,z=a*(-1.46-.6*f)-.215-.64*sin(i*3.47);
      pts.setXYZ(i*3,x,y,z);
      droplet.setXY(i*3,.043+.024*(1-a)+.019*cos(i*3.3),.8*(1-a*a))
     }else{
      const a=(t*.86+i*.381966)%1,tail=i>139;
      const x=tail?m*(.036+a*(.34+.21*sin(i*23.46))):m*(.34+.89*a+.088*sin(i*2.16));
      pts.setXYZ(i*3,x,.086+.04*cos(i*6.1+t*3),tail?-1.15-3.12*a:.057-3.88*a);
      droplet.setXY(i*3,(tail?.22:.18)+a*.173,.52*(1-a)*(.71+.27*cos(i*1.44)))
     }
     for(let j=1;j<3;j++){
      pts.copyAt(i*3+j,pts,i*3);droplet.copyAt(i*3+j,droplet,i*3)
     }
    }
    pts.needsUpdate=droplet.needsUpdate=true
   }
   if(rear){if(passenger)rear.userData.tick(t);rear.visible=!!passenger}
  }else if(cargo)cargo.visible=passenger
 }}
}
function tracker(parent){
 const g=node(parent,'Patrol beacon'),b=batch();
 for(const s of [-1,1]){
  const p=(x,y,z)=>[s*x,y,z];
  b.panel(p(0,-.212,0),p(.41,.135,0),p(.41,.34,0),p(0,-.004,0),ink);
  for(const n of [-.014,.014])b.panel(p(0,-.146,n),p(.359,.16,n),p(.359,.245,n),p(0,-.061,n),gold)
 }
 b.mesh(g,true);return g
}

export function patrol515(env){
 const {scene,player,m,inside,face,cam,changed,audio}=env,root=node(scene,'Beach patrol');
 rentalStand(root);
 const boarding=boardingSpot(root);
 const guide=pilot516(),float=markers516(root);
 let state=null;
 const direct=directions(street),updateGuard=guard(root,env.signal),mark=tracker(root),lost=survivor(root,'float',env.signal);
 lost.position.set(swimmer.x,0,swimmer.z);
 const garage=vehicle(root,false),mooring=vehicle(root,true),riders=new Map();
 garage.base.position.set(atv.x,0,atv.z);garage.base.rotation.y=-PI/2;
 mooring.base.position.set(dock.x,0,dock.z);mooring.base.rotation.y=PI/2;
 const rentalDeck173=rentalBoard173(root,true);
 rentalDeck173.position.set(boardShore173.x,1.14,boardShore173.z+.72);
 rentalDeck173.rotation.set(-PI/2+.18,0,.08);
 const carried=new Map();
 function carry(a,on,t){
  let girl=carried.get(a);
  if(!on){if(girl){dispose(girl);carried.delete(a)}return}
  if(!girl){girl=survivor(a.pivot,'carry',env.signal);carried.set(a,girl)}
  girl.visible=true;girl.userData.tick(t);girl.rotation.set(-.08,0,.033*sin(t*3));girl.position.set(0,1.07+.016*sin(t*8),-.30)
 }
 const stageTarget={lights:mack,report:mack,rescued:mack,atv,kit:kai,drive:mack,patrol:mack,ski,swimmer,dock,saved:mack,hero:mack};
 const label=new Map([[atv,'Patrol ATV'],[ski,'Jet ski · Yellow dock marker'],[kai,'Rescue kit from Kai'],[mack,'Mack at Beach Patrol'],[swimmer,'Stranded swimmer'],[dock,'Return to the launch']]);
 let stage='idle',mount=null,rental=null,resetNumber=0;
 function pickup(kind){
  const point=pickups[kind];
  return !!point&&!inside()&&!mount&&!player.air?.flying&&
   (kind!=='ski'||street.valid(m.x,m.z)?.[1]==='wood')&&distance(m,point)<(kind==='atv'?2.38:kind==='ski'?2.18:1.92)
 }
 function board(kind,remaining,finish,reboard=false){
  // The host calls reboard only after verifying a still-active booking.
  if(!['atv','ski','surfboard'].includes(kind)||!(remaining>0&&remaining<=300000)||rejoin()||
   inside()||mount||player.air?.flying||(!reboard&&!pickup(kind)))return false;
  rental={finish,held:false,end:performance.now()+remaining,clock:Date.now()+remaining};
  mount=kind;
  return respawn()
 }
 function timeLeft(){
  return rental?Math.max(0,Math.min(rental.end-performance.now(),rental.clock-Date.now())):0
 }
 function boost(held){
  if(!rental)return;
  const active=!!held&&timeLeft()>0;
  if(active&&!rental.held)audio.cue?.('accent');
  rental.held=active
 }
 // Neither returning to a gate nor manually respawning replaces the
 // booking. Rebuild the dynamics so throttle, tumble and slip start at zero.
 function place(point,yaw){
  m.x=point.x;m.z=point.z;m.y=point===ski?.86:0;m.yaw=yaw;m.moving=false;
  state=mount?createRide(mount,m):null;
  resetNumber++;face(yaw)
 }
 function respawn(gate){
  if(!rental||!mount||inside())return false;
  if(timeLeft()<=0){dismount(true);return false}
  const start=gate&&Number.isFinite(gate.x+gate.z+gate.yaw)?gate:null;
  place(start||launches[mount],start?start.yaw:mount==='atv'?-PI/2:mount==='ski'?PI/2:PI);
  rental.held=false;
  audio.cue?.('land');if(mount!=='atv')audio.splash?.();
  changed();return true
 }
 function dismount(expired=false){
  if(!rental)return;
  const {finish}=rental,kind=mount;
  mount=null;rental=null;
  place(pickups[kind],kind==='ski'?-PI/2:0);
  audio.cue?.('land');
  finish(false,expired,false,kind==='ski');changed()
 }
 const atMack=(r=2.57)=>distance(m,mack)<r||(Math.abs(m.x-mack.x)<.49&&m.z>=mack.z+1.29&&m.z<mack.z+4.91);
 const bike=()=>stage==='kit'||stage==='drive',jet=()=>stage==='swimmer'||stage==='dock';
 const rejoin=()=>!mount&&(bike()||jet());
 const target=()=>rejoin()?(bike()?atv:ski):stageTarget[stage]||mack;
 function near(){
  if(inside())return null;
  if(rental)return null;
  const action=(id,label)=>({id,name:label,label,surf:true});
  if(mount==='atv'){
   if(stage==='kit'&&distance(m,kai)<2.25)return action('surfer','Pick up kit');
   if(stage==='drive'&&distance(m,mack)<3.3)return action('mack','Deliver kit');
   return null
  }
  if(mount==='ski'){
   if(stage==='swimmer'&&distance(m,swimmer)<3.17)return action('swimmer','Rescue swimmer');
   if(stage==='dock'&&distance(m,dock)<3.38)return action('dock','Land jet ski');
   return null
  }
  if((stage==='atv'||bike())&&distance(m,atv)<2.75)return action('atv',bike()?'Resume ATV ride':'Ride ATV');
  if((stage==='ski'||jet())&&distance(m,ski)<2.64)return action('ski',jet()?'Resume jet ski':'Ride jet ski');
  if(atMack())return action('mack','Talk to Mack');
  return null
 }
 function goal(){
  if(inside())return null;
  const p=target(),name=label.get(p);
  // Route to an accessible shoulder instead of the collision under Mack.
  const entry=p;
  const dest=mount?guide(m,stage):direct(m,p===ski?'skiLaunch':'patrol'+stage+name,entry.x,entry.z);
  return {...p,label:name,hint:dest.hint||name,aim:dest,angle:bearing148(cam,m,dest),meters:Math.round(distance(m,p))}
 }
 function steerTo(dest){
  const angle=Math.atan2(dest.x-m.x,m.z-dest.z);
  m.yaw=angle;state=mount?createRide(mount,m):null;face(angle)
 }
 function resume(){
  if(inside()||!rejoin())return false;
  const water=jet(),point=water?ski:atv;
  if(distance(m,point)>2.9)return false;
  mount=water?'ski':'atv';
  const start=water?dock:stage==='drive'?kai:atv;
  m.x=start.x;m.y=0;m.z=start.z;
  if(water&&stage==='dock'){
   // Recover the return leg with the passenger already aboard.
   m.x=swimmer.x;m.z=swimmer.z
  }
  resetNumber++;steerTo(goal().aim);
  audio?.cue?.('land');changed();return true
 }
 function set(next){
  if(next===stage)return;
  if(rental){
   if(['idle','done','sailed','hero','lights','rescued','patrol','voyager','diver'].includes(next)){stage=next;return}
   dismount()
  }
  const previous=stage;stage=next;
  if(mount==='atv'&&!bike()||mount==='ski'&&!jet()){
   if(mount==='ski'){m.x=ski.x;m.z=ski.z;m.y=.86;steerTo(mack);resetNumber++}
   mount=null;state=null;changed()
  }
  if(!mount&&(previous==='atv'&&next==='kit'||previous==='ski'&&next==='swimmer'))resume();
  else if(mount&&next==='dock')steerTo(goal().aim);
  else if(mount&&next==='drive')steerTo(goal().aim)
 }
 function drive(dt,steer,gas){
  if(!mount||!state)return;
  if(rental&&timeLeft()<=0){dismount(true);return}
  const {landings,falls}=state;
  driveRide(state,dt,steer,gas,!!rental?.held,roomTime518()%86400,mount==='atv'?bikeLane:rideWater,street.quadRamps);
  m.x=state.x;m.z=state.z;m.yaw=state.yaw;
  if(state.landings!==landings&&mount==='atv')audio.cue?.('land');
  if(state.falls!==falls)audio.splash?.();
  if(player.model?.group)player.model.group.userData.ride518=state
 }
 function remove(a){
  const ride=riders.get(a);if(!ride)return;
  if(a.model?.group)delete a.model.group.userData.ride518;
  a.pivot.rotation.set(0,a.pivot.rotation.y,0);
  if(a.spot)a.spot.rotation.set(-PI/2,0,0);
  dispose(ride.base);riders.delete(a)
 }
 function peer(a,s,t,dt=.016){
  carry(a,s==='rescueCarry'||a===player&&stage==='saved',t);
  if(!a?.pivot)return;
  if(!['atv','ski','rescue','surfboard'].includes(s)){remove(a);return}
  const boat=s!=='atv',kind=s==='rescue'?'ski':s;
  if(riders.has(a)&&(riders.get(a).boat!==boat||!!riders.get(a).board!==(s==='surfboard')))remove(a);
  if(!riders.has(a)){
   const model=s==='surfboard'?rentalBoard173(a.pivot):vehicle(a.pivot,boat,env.signal);
   model.motion=createRide(kind,a.pivot.position);riders.set(a,model)
  }
  const ride=riders.get(a),motion=a===player?state:a.state518||ride.motion;
  if(!motion)return;
  if(a!==player&&!a.state518){
   dt=street.clamp(t-(ride.previous??(t-dt)),.001,.09);ride.previous=t;
   if(!readRide(motion,a.ride518,a.snap518?1:dt)){
    motion.speed=a.speed||0;
    motion.roll+=motion.speed*dt/.305;
    motion.y=boat?waveHeight(a.position.x,a.position.z,roomTime518()%86400):0
   }
   a.snap518=false
  }
  if(a.model?.group)a.model.group.userData.ride518=motion;
  a.pivot.position.y=motion.y-motion.compression;
  a.pivot.rotation.set(motion.pitch,a.pivot.rotation.y,motion.bank,'YXZ');
  if(a.spot&&!boat){
   // Undo the chassis transform for the tyre shadow on the ground.
   a.spot.rotation.set(-PI/2-motion.pitch,0,-motion.bank,'ZXY');
   const h=.022-a.pivot.position.y;
   a.spot.position.set(h*sin(motion.bank),h*cos(motion.bank)*cos(motion.pitch),-h*sin(motion.pitch));
   a.spot.scale.setScalar(1-.16*Math.min(1,Math.max(0,motion.y)));
   a.spot.visible=!motion.ramp
  }
  ride.animate(t,Math.abs(motion.speed),s==='rescue'||(a===player?stage==='drive':!!a.medic515),motion)
 }
 function tick(t,dt){
  if(rental&&timeLeft()<=0)dismount(true);
  root.visible=!inside();float(t,jet()||stage==='ski');
  if(!root.visible){remove(player);return}
  updateGuard(m,t,dt,cam);
  boarding.visible=mount!=='ski'&&distance(m,ski)<68;
  garage.base.visible=mount!=='atv';mooring.base.visible=mount!=='ski';rentalDeck173.visible=mount!=='surfboard';
  if(mooring.base.visible)mooring.animate(t,0,false);
  lost.visible=stage==='swimmer';
  if(lost.visible){
   lost.position.y=.055+.073*sin(3*t);
   lost.rotation.y=Math.atan2(m.x-swimmer.x,m.z-swimmer.z);
   lost.userData.tick(t)
  }
  peer(player,api.pose,t,dt);
  mark.visible=!rental&&env.navigation!==false&&!!stageTarget[stage]&&stage!=='hero'&&!env.touring?.();
  if(mark.visible){
   const point=target(),q=mount&&distance(m,point)>6?guide(m,stage):point;
   mark.position.set(q.x,(q===mack?5.16+.99*Math.min(2.3,.083*Math.max(0,distance(m,q)-5)):q===kai?3.22+.99*Math.min(1.9,.066*Math.max(0,distance(m,q)-5)):q===swimmer?1.47:1.78)+.12*sin(4*t),q===mack?mack.z+5:q.z);
   mark.rotation.y=Math.atan2(cam.position.x-q.x,cam.position.z-q.z);
   mark.scale.setScalar(Math.min(2.5,1+.028*distance(m,q)))
  }
 }
 const api={near,goal,set,tick,pickup,board,dismount,timeLeft,get rented(){return !!rental},resume,peer,remove(a){carry(a,false,0);remove(a)},atMack,
  get rejoin(){return rejoin()},get stage(){return stage},get riding(){return !!mount},
  get vehicle(){return mount},get velocity(){return state?Math.hypot(state.vx,state.vz):0},
  boost,drive,get state(){return state},packet:()=>packRide(state),
  get stunt(){return mount==='atv'&&(state?.ramp||state?.air)?{y:state.y,tilt:state.pitch,u:Math.min(1,state.airTime)}:null},
  respawn,get resetNumber(){return resetNumber},
  get boosting(){return !!rental?.held},
  get boostLabel(){return !rental?'':rental.held?'Boosting':'Boost'},
  get speed(){return rentalSpeed(mount,true)},
  get pose(){return stage==='saved'?'rescueCarry':mount==='ski'&&stage==='dock'?'rescue':mount},
  dispose(){for(const g of carried.values())dispose(g);carried.clear();for(const a of riders.keys())remove(a);dispose(root)}
 };
 return api
}


