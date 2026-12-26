// Mack's beach patrol. Geometry is batched per moving part. Vehicle seats
// are attached to the same local pivot as the rider, on every client.
import * as T from './three.js?v=18a1fb25';
import {batch,sign} from './tackle.js?v=e83d9f95';
import {dispose} from './person.js?v=e83d9f95';
import * as street from './land.js?v=e83d9f95';
import {directions,bearing148} from './directions.js?v=e83d9f95';
const mack={x:-30,z:16.3},atv={x:-25.8,z:15.7},ski={x:-31,z:32.04},swimmer={x:18,z:81},dock={x:-31,z:33.54},kai={x:35,z:12};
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
// The new sand route is separate from the deck above it. Only an ATV
// uses this layer, so a rider and a pedestrian can cross at the same X/Z.
const atvPath=[
 [-30,16.3],[-25.8,15.7],[-25.4,17.38],[-18.66,17.57],[-6.8,23],[-5.2,23],[5.2,23],[6.8,23],[18,21.7],[25.5,20.8],[35,12]
],seaPath=[[-31,33.54],[-24,55],[-20,68],[-13.5,75.4],[-6.5,79.3],[4,80.1],[18,81]];
const routePoints=path=>path.map(([x,z])=>({x,z})),road=routePoints(atvPath),channel=routePoints(seaPath);
const obstacle516=[
 // Original tower, chairs, shade poles, dinghy, sculpture at the water,
 // surf rack, Kai. Include tire clearance and the rear equipment box.
 [-24.19,-14.81,10.27,15.94],[-32.19,-27.8,17.55,27.44],[-22.26,-19.52,20.66,23.04],
 [-10.58,-9.42,26.42,27.58],[20.84,23.16,16.5,18.95],
 [12.84,15.16,28.47,30.95],[32.96,33.38,26.54,26.66],
 [36.8,37.2,12.05,12.45],[38.28,40.99,12.05,12.95]
];
function bikeLane(x,z){
 if(x< -36||x>36||z<10.7||z>31.89)return false;
 if(Math.abs(x)<5.15)return z>22.16&&z<23.86;
 for(const [a,b,c,d] of obstacle516)if(x>a-.94&&x<b+.94&&z>c-.94&&z<d+.94)return false;
 return true
}
function channelLane(x,z){
 // The round platform ends at z=76, with the beach at z=33.
 // Keep clear of hulls, dock supports and casting points.
 return x>=-35.4&&x<=35.4&&z>=33.49&&z<=82.79&&
  (z>59.9||Math.abs(x)>5.47)&&x*x+(z-60)**2>18.14**2
}
function travel516(p,dx,dz,water){
 const valid=water?channelLane:bikeLane;
 const count=Math.ceil(Math.hypot(dx,dz)/.07);
 if(!Number.isFinite(count)||count>120)return;
 for(let i=0;i<count;i++){
  const x=p.x+dx/count,z=p.z+dz/count;
  if(valid(x,p.z))p.x=x;
  if(valid(p.x,z))p.z=z
 }
}
// Aim at the farthest unobstructed turning point in the direction of travel.
// Navigation recomputes on deviation so missing a gate doesn't cost a restart.
function pilot516(){
 let last;
 const detours=routePoints([[-34,15.2],[-34,29.7],[-25,29.7],[-19,29.7],[-12,24.5],[-13.8,30],[-7.6,29.9],
  [9,30],[9,25],[18,30],[17,14],[27,14],[28,25],[30,30],[35,30],
  [-25.2,42],[25,42],[26,66],[-28,69],[17,40],[-17,40]]);
 return (m,stage)=>{
  if(last?.stage===stage&&distance(last,m)<.54&&distance(m,last.dest)>.55)return last.dest;
  const water=stage==='swimmer'||stage==='dock',valid=water?channelLane:bikeLane;
  const steps=water?channel:road,order=(stage==='kit'||stage==='swimmer')?[...steps].reverse():steps;
  const clear=(a,b)=>{
   const n=Math.ceil(distance(a,b)/.13);
   for(let i=1;i<=n;i++)if(!valid(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n))return false;
   return true
  };
  let dest;
  for(const q of order){
   if(!clear(m,q))continue;
   if(q!==order[0]&&distance(m,q)<.23)continue;
   dest=q;break
  }
  if(!dest){
   // A player can explore the opposite side of the pier or double back
   // behind lounge chairs. Rejoin the marked lane around the nearest corner.
   let cost=Infinity;
   for(const a of detours){
    if(!valid(a.x,a.z)||!clear(m,a))continue;
    for(const b of order){
     const d=distance(m,a)+distance(a,b)+distance(b,order[0]);
     if(d<cost&&clear(a,b)){cost=d;dest=a}
    }
   }
  }
  dest=dest||order[0];
  let hint=water?stage==='swimmer'?'Round the pier and look for a waving swimmer':'Follow the buoys back to the beach':
   Math.abs(dest.x)<8?'Ride between the flags under the pier':stage==='kit'?'Collect the kit from Kai':'Deliver the kit at the tower steps';
  dest={x:dest.x,z:dest.z,hint};last={x:m.x,z:m.z,stage,dest};
  return dest
 }
}
function markers516(parent){
 const b=batch();
 // Two checkered standards at either end of the clear gap between piles.
 for(const side of [-1,1]){
  const x=side*5.22;
  for(const f of [-1,1]){
   const z=23.02+f*1.55;
   b.tube(x,.018,z,x,1.75,z,.045,.028,ink);
   b.tube(x,1.75,z,x,1.81,z,.065,.05,gold);
   b.tube(x,.04,z,x,.286,z,.144,.1,red);
   for(let i=0;i<6;i++)for(let j=0;j<4;j++){
    const start=z+f*i*.119,h=1.234+j*.118;
    b.panel([x,h,start],[x,h+.12,start],[x,h+.12,start+f*.12],[x,h,start+f*.12],(i+j)%2?white:red)
   }
  }
  const entrance=node(parent,'Quad crossing',4.04*side,2.24,23.02);
  entrance.rotation.y=-side*PI/2;
  sign(entrance,2.58,.274,0,0,0,'ATV   •   UNDERPASS')
 }
 // Path paint rests just above the sand, with an unbroken gap at turns.
 for(let i=1;i<road.length;i++){
  const a=road[i-1],c=road[i],n=distance(a,c),x=(c.x-a.x)/n,z=(c.z-a.z)/n;
  for(let j=.46;j<n-.3;j+=1.08)for(const f of [-1,1]){
   const corner=(e,d)=>[a.x+(j+e)*x-z*f*d,.022,a.z+(j+e)*z+x*f*d];
   b.panel(corner(0,.689),corner(0,.764),corner(.56,.764),corner(.56,.689),white)
  }
 }
 const markers=[];
 for(const {x,z} of channel.slice(1,-1)){
  const r=Math.hypot(x,z-60);
  const n=node(parent,'Rescue buoy',x+x*1.8/r,0,z+(z-60)*1.8/r),h=batch();
  h.tube(0,-.07,0,0,.18,0,.352,.313,red,14);
  h.tube(0,.18,0,0,.305,0,.313,.233,white,14);
  h.tube(0,.305,0,0,.45,0,.233,.148,red,14);
  h.tube(0,.41,0,0,.956,0,.044,.032,ink);
  h.tube(0,.866,0,0,.978,0,.089,.087,gold);
  h.mesh(n);markers.push(n)
 }
 b.mesh(parent,true);
 return t=>markers.forEach((n,i)=>{n.position.y=.028+.039*sin(2*t+i);n.rotation.z=.077*cos(2.2*t+i)})
}




function guard(parent){
 const figure=node(parent,'Mack · Lifeguard',mack.x,1.804,21.47);
 const body=node(figure,'Captain of the beach'),b=batch();
 const skin=0xd98958,bronze=0xaf5635,hair=0x582c29;
 b.tube(0,.9,0,0,1.45,0,.17,.327,skin,12);
 for(const g of [-1,1]){
  oval(b,.103*g,.105,.06,.096,.077,.179,ink);
  oval(b,.103*g,.144,.065,.089,.068,.17,skin);
  b.box(.103*g,.193,.096,.18,.035,.065,red);
  b.tube(.104*g,.153,0,.111*g,.49,0,.065,.088,skin,10);
  b.tube(.111*g,.49,0,.099*g,.76,0,.089,.12,skin);
  b.tube(.123*g,.61,0,.1*g,.953,0,.124,.135,red,12);
  b.box(.234*g,.751,0,.023,.267,.085,white);
  oval(b,.171*g,1.402,.134,.203,.128,.161,skin);
  oval(b,.335*g,1.449,0,.163,.155,.145,skin);
  b.tube(.374*g,1.405,0,.498*g,1.165,.107,.108,.094,skin);
  oval(b,.438*g,1.3,.07,.127,.145,.12,skin);
  b.tube(.497*g,1.165,.107,.285*g,1.011,.166,.093,.065,skin);
  oval(b,.279*g,1.009,.169,.091,.093,.079,skin);
  b.tube(.416*g,1.103,.132,.37*g,1.063,.139,.082,.079,g>0?ink:gold);
  b.tube(.177*g,1.527,.115,0,1.216,.329,.014,.014,ink,5)
 }
 b.tube(0,.921,0,0,.972,0,.226,.222,white,12);cross(b,.121,.739,.132,.07,white);
 b.box(0,1.19,.334,.052,.092,.044,gold);b.tube(0,1.41,0,0,1.693,0,.157,.139,skin);
 b.mesh(body);
 const head=node(body,'The quiff',0,1.741,.03),f=batch();
 oval(f,0,0,0,.197,.243,.191,skin,14);oval(f,0,.151,-.036,.222,.159,.202,hair);
 for(const g of [-1,1]){
  oval(f,.19*g,-.005,0,.038,.063,.029,skin);
  oval(f,.088*g,.011,.158,.104,.077,.05,gold);
  oval(f,.088*g,.011,.165,.098,.071,.054,ink);
  f.tube(.125*g,.041,.214,.077*g,.049,.217,.01,.006,aqua,5);
  f.tube(0,-.071,.195,.127*g,-.10,.165,.039,.02,hair)
 }
 f.box(0,.028,.181,.061,.028,.038,ink);oval(f,0,-.039,.19,.042,.047,.037,skin);
 oval(f,0,-.116,.154,.093,.033,.019,white);
 oval(f,-.05,.199,.091,.211,.122,.146,hair);oval(f,-.121,.26,.088,.147,.087,.107,bronze);
 f.mesh(head);
 const label=node(parent,'Mack sign',mack.x,4.26,21.1);sign(label,2.31,.433,0,0,0,'Mack · Missions');
 return (m,t,dt,cam)=>{
  const angle=Math.atan2(m.x-mack.x,m.z-21.47),d=distance(m,mack);
  const diff=(d<17?angle:1.91)-figure.rotation.y;
  figure.rotation.y+=Math.atan2(sin(diff),cos(diff))*(1-Math.exp(-dt*5));
  body.scale.y=1+.007*sin(3*t);
  head.rotation.x=.074*sin(t*2)+.095*Math.max(0,sin(t*5.8))*(d<4?1:0);
  head.rotation.y=.105*sin(t*1.91);
  label.scale.setScalar(Math.min(2.9,1+.066*Math.max(0,d-5)));label.position.y=4.26+(label.scale.y-1)*.95;
  label.rotation.y=PI+Math.atan2(cam.position.x-mack.x,cam.position.z-21.1)
 }
}
function survivor(parent,aboard){
 const group=node(parent,aboard?'Rescued swimmer':'Stranded swimmer'),b=batch(),skin=0x9e5636;
 if(!aboard)buoy(b,0,.015,0,.36,true);
 b.tube(0,-.198,0,0,.236,0,.137,.195,brass);
 for(const g of [-1,1]){
  b.box(g*.074,.111,.116,.124,.26,.129,gold);
  b.box(g*.074,.058,.184,.138,.039,.01,white);
  if(aboard){
   b.tube(g*.16,.203,0,g*.218,.025,.235,.067,.052,skin);
   b.tube(g*.218,.025,.235,g*.174,.041,.46,.054,.036,skin);
   oval(b,g*.174,.041,.46,.051,.049,.066,skin,8);
   b.tube(g*.083,-.179,0,g*.241,-.237,.305,.097,.081,ink);
   b.tube(g*.241,-.237,.305,g*.295,-.543,.181,.077,.051,skin);
   oval(b,g*.295,-.546,.222,.049,.052,.092,ink,8)
  }
 }
 b.tube(0,.21,0,0,.36,0,.077,.069,skin);
 oval(b,0,.422,.007,.155,.183,.144,skin);
 oval(b,0,.529,-.014,.168,.125,.164,ink);
 oval(b,.067,.622,-.05,.088,.101,.077,ink);
 for(const g of [-1,1])oval(b,g*.056,.428,.139,.015,.027,.017,ink,6);
 oval(b,0,.36,.142,.039,.017,.012,white);
 b.mesh(group);
 if(!aboard){
  const f=batch(),arm=node(group,'Wave',-.166,.198,0);
  f.tube(0,0,0,-.12,.24,0,.055,.049,skin);
  f.tube(-.12,.24,0,-.093,.456,0,.051,.034,skin);
  oval(f,-.093,.477,0,.052,.073,.039,skin);
  f.mesh(arm);
  const c=batch();c.tube(.154,.182,.007,.318,.034,.187,.059,.044,skin);c.mesh(group);
  group.userData.wave=arm
 }
 return group
}

function vehicle(parent,boat){
 const base=node(parent,boat?'Patrol jet ski':'Medic ATV'),b=batch(),wheels=[],y=boat?.63:.68;
 const offset=boat?-.055:0;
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
   const wheel=node(base,'Tread',g*.445,.305,end*.635),w=batch();
   w.tube(-.14,0,0,.14,0,0,.285,.285,rubber,20);
   for(let i=0;i<18;i++){
    const t=tau*i/18;
    w.tube(-.125,.271*sin(t),.271*cos(t),.125,.271*sin(t+.19),.271*cos(t+.19),.039,.039,ink,5)
   }
   w.tube(.134*g,0,0,.158*g,0,0,.179,.172,steel,16);
   w.tube(.154*g,0,0,.166*g,0,0,.12,.12,ink,10);
   w.tube(.164*g,0,0,.185*g,0,0,.071,.064,brass);
   w.mesh(wheel);wheels.push(wheel);
   b.box(g*.413,.658,end*.646,.423,.076,.627,red);
   b.box(g*.413,.67,end*.964,.428,.05,.023,white)
  }
  b.tube(0,1.05+offset,.522,g*.31,1.05+offset,.522,.024,.024,steel);
  b.tube(g*.227,1.05+offset,.522,g*.391,1.05+offset,.522,.039,.04,rubber);
  b.tube(g*.171,y+.011,.876,g*.171,y+.012,.965,.069,.073,white,12)
 }
 b.tube(0,.439,.53,0,1.055+offset,.522,boat?.153:.078,.048,ink,10);
 b.box(0,1.063+offset,.52,.171,.073,.112,red);
 b.box(0,y-.193,boat?-.403:-.076,.3,.357,boat?1.346:.8,red);
 b.box(0,y-.032,boat?-.438:-.036,.363,.114,boat?1.378:.63,ink);
 oval(b,0,y+.016,0,.178,.066,.33,rubber,12);
 if(boat){
  b.tube(0,.233,.806,0,.755,.784,.344,.224,red);
  b.tube(0,.724,.774,0,.906,.661,.214,.162,ink);
  b.tube(0,.875,.672,0,.921,.655,.15,.131,aqua);
  b.box(0,.379,-1.293,.55,.07,.12,steel);
  b.box(0,.138,-1.387,.203,.101,.045,red)
 }else{
  b.box(0,.765,-.733,.706,.17,.45,ink);
  b.tube(-.41,.42,.988,.41,.42,.988,.055,.055,steel);
  b.box(0,.566,1.005,.355,.181,.022,red);cross(b,0,.567,1.025,.092,white);
  for(const x of [-.281,.281])b.box(x,.579,-1.027,.167,.081,.035,red)
 }
 b.mesh(base);
 const cargo=node(base,'Rescue kit',0,.863,-.737),caseB=batch();
 caseB.box(0,.073,0,.56,.348,.353,scarlet);
 caseB.box(0,.166,0,.576,.028,.37,white);
 cross(caseB,0,.054,-.181,.106,white);
 caseB.box(0,.292,0,.204,.055,.056,ink);caseB.mesh(cargo);cargo.visible=false;
 let rear,wake;
 if(boat){
  rear=survivor(base,true);rear.position.set(0,.907,-.664);rear.visible=false;
  wake=node(base,'Foam');const foam=batch();
  for(const g of [-1,1])for(let i=0;i<21;i++){
   const x=g*(.432+.031*i+.056*sin(i*4.1)),z=.372-i*.18,h=.032+.09*Math.max(0,.6-i*.029);
   foam.tri([x-.055,h,z],[x+.057,h,z+.14],[x+g*.055,h+.035,z-.17],i%2?0xbaeeff:0xffffff)
  }
  foam.mesh(wake,true);wake.visible=false
 }
 return {base,boat,animate(t,speed,passenger){
  for(const w of wheels)w.rotation.x=base.userData.roll||0;
  if(boat){
   base.position.y=.027*sin(t*3.75);base.rotation.z=.025*cos(t*1.75);base.rotation.x=-.044*Math.min(speed/7,1);
   wake.visible=speed>.6;wake.position.z=.1*sin(t*19);
   rear.visible=passenger
  }else cargo.visible=passenger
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
 const guide=pilot516(),float=markers516(root);
 let velocity=0,previousX=m.x,previousZ=m.z;
 const direct=directions(street),updateGuard=guard(root),mark=tracker(root),lost=survivor(root,false);
 lost.position.set(swimmer.x,0,swimmer.z);
 const garage=vehicle(root,false),mooring=vehicle(root,true),riders=new Map();
 garage.base.position.set(atv.x,0,atv.z);garage.base.rotation.y=1.22;
 mooring.base.position.set(dock.x,0,dock.z);mooring.base.rotation.y=-.81;
 const stageTarget={lights:mack,report:mack,rescued:mack,atv,kit:kai,drive:mack,patrol:mack,ski,swimmer,dock,saved:mack,hero:mack};
 const label=new Map([[atv,'Patrol ATV'],[ski,'Jet ski by the water'],[kai,'Rescue kit from Kai'],[mack,'Mack at Beach Patrol'],[swimmer,'Stranded swimmer'],[dock,'Return to the launch']]);
 let stage='idle',mount=null;
 const atMack=(r=2.57)=>distance(m,mack)<r||(Math.abs(m.x+30)<.49&&m.z>=17.59&&m.z<21.21);
 const bike=()=>stage==='kit'||stage==='drive',jet=()=>stage==='swimmer'||stage==='dock';
 const rejoin=()=>!mount&&(bike()||jet());
 const target=()=>rejoin()?(bike()?atv:ski):stageTarget[stage]||mack;
 function near(){
  if(inside())return null;
  const action=(id,label)=>({id,name:label,label,surf:true});
  if(mount==='atv'){
   if(stage==='kit'&&distance(m,{x:37,z:12.25})<3.38)return action('surfer','Pick up kit');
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
  const dest=mount?guide(m,stage):direct(m,'patrol'+stage+name,entry.x,entry.z);
  return {...p,label:name,hint:dest.hint||name,aim:dest,angle:bearing148(cam,m,dest),meters:Math.round(distance(m,p))}
 }
 function steerTo(dest){
  const angle=Math.atan2(dest.x-m.x,m.z-dest.z);
  m.yaw=angle;face(angle)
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
  previousX=m.x;previousZ=m.z;steerTo(goal().aim);
  audio?.cue?.('land');changed();return true
 }
 function set(next){
  if(next===stage)return;
  const previous=stage;stage=next;
  if(mount==='atv'&&!bike()||mount==='ski'&&!jet()){
   if(mount==='ski'){m.x=ski.x;m.z=ski.z;m.y=0;steerTo(mack)}
   mount=null;changed()
  }
  if(!mount&&(previous==='atv'&&next==='kit'||previous==='ski'&&next==='swimmer'))resume();
  else if(mount&&next==='dock')steerTo(goal().aim);
  else if(mount&&next==='drive')steerTo(goal().aim)
 }
 function advance(p,dx,dz){
  if(mount)travel516(p,dx,dz,mount==='ski')
 }
 function remove(a){
  const ride=riders.get(a);if(!ride)return;
  dispose(ride.base);riders.delete(a)
 }
 function peer(a,s,t,dt=.016){
  if(!a?.pivot)return;
  if(!['atv','ski','rescue'].includes(s)){remove(a);return}
  const boat=s!=='atv';
  if(riders.has(a)&&riders.get(a).boat!==boat)remove(a);
  if(!riders.has(a))riders.set(a,vehicle(a.pivot,boat));
  const ride=riders.get(a),speed=a.speed||0,base=ride.base;
  base.userData.roll=((base.userData.roll||0)+speed*Math.min(dt,.08)/.313)%tau;
  ride.animate(t,speed,s==='rescue'||(a===player?stage==='drive':!!a.medic515));
 }
 function tick(t,dt){
  root.visible=!inside();float(t);
  velocity=mount&&dt>0?Math.min(api.speed,Math.hypot(m.x-previousX,m.z-previousZ)/dt):0;
  previousX=m.x;previousZ=m.z;
  if(!root.visible){remove(player);return}
  updateGuard(m,t,dt,cam);
  garage.base.visible=mount!=='atv';mooring.base.visible=mount!=='ski';
  if(mooring.base.visible)mooring.animate(t,0,false);
  lost.visible=stage==='swimmer';
  if(lost.visible){
   lost.position.y=.055+.073*sin(3*t);
   lost.rotation.y=Math.atan2(m.x-swimmer.x,m.z-swimmer.z);
   lost.userData.wave.rotation.z=.48*sin(6*t)
  }
  peer(player,api.pose,t,dt);
  mark.visible=!!stageTarget[stage]&&stage!=='hero'&&!env.touring?.();
  if(mark.visible){
   const point=target(),q=mount&&distance(m,point)>6?guide(m,stage):point===ski?dock:point;
   mark.position.set(q.x,(q===mack?5.16+.99*Math.min(2.3,.083*Math.max(0,distance(m,q)-5)):q===kai?3.22+.99*Math.min(1.9,.066*Math.max(0,distance(m,q)-5)):q===swimmer?1.47:1.78)+.12*sin(4*t),q===mack?21.3:q.z);
   mark.rotation.y=Math.atan2(cam.position.x-q.x,cam.position.z-q.z);
   mark.scale.setScalar(Math.min(2.5,1+.028*distance(m,q)))
  }
 }
 const api={near,goal,set,tick,resume,peer,remove,advance,atMack,
  get rejoin(){return rejoin()},get stage(){return stage},get riding(){return !!mount},
  get vehicle(){return mount},get velocity(){return velocity},
  get speed(){return mount==='atv'?3.54:3.89},
  get pose(){return mount==='ski'&&stage==='dock'?'rescue':mount},
  dispose(){for(const a of riders.keys())remove(a);dispose(root)}
 };
 return api
}


