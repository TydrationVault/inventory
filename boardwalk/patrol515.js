import {moor} from './fishing-route5166.js?v=18cdd21ccb';
// Mack's beach patrol. Geometry is batched per moving part. Vehicle seats
// are attached to the same local pivot as the rider, on every client.
import * as T from './three.js?v=18a1fb25';
import {batch,sign,signInk} from './tackle.js?v=2612271115';
import {person,dispose} from './person.js?v=18cdd21ccb';
import {rentalBoard173} from './surfer.js?v=2612271115';
import {rentals} from './beach.js?v=7f56554600';
import * as street from './land.js?v=2612271115';
import {directions,bearing148} from './directions.js?v=2612271115';
const boostFactor=2;
export function rentalSpeed(kind,boosted){
 return (kind==='surfboard'?4.72:kind==='atv'?5.27:6.65)*(boosted?boostFactor:1)
}
const boardShore173={x:-27.5,z:32.04},boardWater173={x:-27.5,z:33.89};
const seaRide173=kind=>kind==='ski'||kind==='surfboard';
const mack={x:-35,z:16.3},atv={x:-30.8,z:15.7},ski={x:-31,z:32.04},swimmer={x:18,z:81},dock={x:-31,z:33.54},kai={x:35,z:12};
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
 [-35,16.3],[-30.8,15.7],[-25.4,17.38],[-18.66,17.57],[-6.8,23],[-5.2,23],[5.2,23],[6.8,23],[18,21.7],[25.5,20.8],[35,12]
],seaPath=[[-31,33.54],[-24,55],[-20,68],[-13.5,75.4],[-6.5,79.3],[4,80.1],[18,81]];
const routePoints=path=>path.map(([x,z])=>({x,z})),road=routePoints(atvPath),channel=routePoints(seaPath);
const obstacle516=[
 // Original tower, chairs, shade poles, dinghy, sculpture at the water,
 // surf rack, Kai. Include tire clearance and the rear equipment box.
 [rentals.x-2,rentals.x+2,rentals.z-.9,rentals.z+.86],[-37.19,-32.8,17.55,27.44],[10.45,12.18,20.35,21.01],[-22.26,-19.52,20.66,23.04],
 [-10.58,-9.42,25.61,27.58],[20.84,23.16,16.5,18.95],
 [12.84,15.16,28.47,30.95],[32.96,33.38,26.54,26.66],
 [36.8,37.2,12.05,12.45],[38.28,40.99,12.05,12.95]
];
const beachLine=33.09; // same waterline as freeSea
function bikeLane(x,z,renting=false){
 if(!renting&&z>31.89)return false;
 if(renting)for(const r of street.quadRamps){
  if(x*r.side>Math.abs(r.lip)-.32&&x*r.side<Math.abs(r.x)&&Math.abs(z-r.z)<r.width/2+.08)return false
 }
 if(z>moor.start-.92&&Math.abs(x-moor.x)<2.14)return false;
 if(!street.quadClear(x,z))return false;
 for(const [a,b,c,d] of obstacle516)if(x>a-.94&&x<b+.94&&z>c-.94&&z<d+.94)return false;
 return true
}
function channelLane(x,z,renting=false){
 if(z<moor.bow+1.5&&Math.abs(x-moor.x)<3.42)return false;
 // The round platform ends at z=76, with the beach at z=33.
 // Keep clear of hulls, dock supports and casting points.
 return x>=-35.4&&x<=35.4&&z>=(renting?beachLine-.07:33.49)&&z<=82.79&&
  (z>59.9||Math.abs(x)>5.47)&&x*x+(z-60)**2>18.14**2&&(x-32)**2+(z-61)**2>3.93**2
}
function travel516(p,dx,dz,water,renting=false,launch=null){
 const valid=water?channelLane:bikeLane;
 const count=Math.ceil(Math.hypot(dx,dz)/.07);
 if(!Number.isFinite(count)||count>120)return;
 for(let i=0;i<count;i++){
  // Test the ramp and the perimeter at the same fine step as the
  // obstacles. A fast frame can't skip a ramp or launch through a wall.
  if(launch&&launch(p,dx/count,dz/count))return;
  const x=p.x+dx/count,z=p.z+dz/count;
  if(valid(x,p.z,renting))p.x=x;
  if(valid(p.x,z,renting)){
   const crossing=renting&&(water?z<beachLine:z>=beachLine);
   if(crossing&&water&&street.valid(p.x,z)?.[1]!=='sand')continue;
   p.z=z;
   if(crossing)return true
  }
 }
}
// Aim at the farthest unobstructed turning point in the direction of travel.
// Navigation recomputes on deviation so missing a gate doesn't cost a restart.
function pilot516(){
 let last;
 const detours=routePoints([[-37,15.2],[-32,29.7],[-25,29.7],[-19,29.7],[-12,24.5],[-13.8,30],[-7.6,29.9],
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
  // If the rider picked another bay, finish that crossing instead of
  // pointing diagonally through a piling toward the checkered course.
  if(!water&&Math.abs(m.x)<5.85){
   const z=3.02+4*street.clamp(Math.round((m.z-3.02)/4),0,7);
   const exit={x:Math.sign(order[0].x)*6.8,z};
   if(clear(m,exit))dest=exit;
   else if(Math.abs(z-m.z)>.12&&clear(m,{x:m.x,z}))dest={x:m.x,z}
  }
  if(!dest)for(const q of order){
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
   Math.abs(dest.x)<8?(Math.abs(dest.z-23.02)<.5?'Ride between the flags under the pier':'Ride through the gap between the posts'):stage==='kit'?'Collect the kit from Kai':'Deliver the kit at the tower steps';
  dest={x:dest.x,z:dest.z,hint};last={x:m.x,z:m.z,stage,dest};
  return dest
 }
}
function markers516(parent){
 const flags=node(parent,'ATV course');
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
  const entrance=node(flags,'Quad crossing',4.04*side,2.24,23.02);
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
 b.mesh(flags,true);
 return (t,on,water)=>{flags.visible=on;markers.forEach((n,i)=>{n.visible=water;if(!water)return;n.position.y=.028+.039*sin(2*t+i);n.rotation.z=.077*cos(2.2*t+i)})}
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
  sign(face,2.36,.38,0,.557,-.71,'SURF    •    ATV    •    JET SKI');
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
 const figure=node(parent,'Mack · Lifeguard',mack.x,1.804,21.47);
 let model,clock=0;
 person({guard517:true,body:'masc',build:'athletic',hair:'wavy',skin:'#bc764d',hairColor:'#613422',mouth:'grin',top:'tank',bottom:'shorts',bottomColor:'#de2436',glasses:'shades',glassesColor:'#091935',shoes:'sandals',shoeColor:'#172535',neck:'pendant'},signal).then(v=>{
  if(signal?.aborted)return dispose(v.group);
  figure.add(v.group);model=v;
  const badge=batch();cross(badge,.138,.718,.154,.064,white);badge.mesh(figure,true)
 }).catch(()=>{});
 const label=node(parent,'Mack sign',mack.x,4.26,21.1);sign(label,2.31,.433,0,0,0,'Mack · Missions');
 return (m,t,dt,cam)=>{
  const angle=Math.atan2(m.x-mack.x,m.z-21.47),d=distance(m,mack);
  const diff=(d<17?angle:1.91)-figure.rotation.y;
  figure.rotation.y+=Math.atan2(sin(diff),cos(diff))*(1-Math.exp(-dt*5));
  clock+=dt;
  if(model){model.act(d<5&&clock%6<1.56?'wave':null,clock%6);model.update(dt,0,0)}
  label.scale.setScalar(Math.min(2.9,1+.066*Math.max(0,d-5)));label.position.y=4.26+(label.scale.y-1)*.95;
  label.rotation.y=PI+Math.atan2(cam.position.x-mack.x,cam.position.z-21.1)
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
function vehicle(parent,boat,signal,paint){
 const red=paint||0xe93438;
 const base=node(parent,paint?(boat?'Leisure jet ski':'Beach ATV'):boat?'Patrol jet ski':'Medic ATV'),b=batch(),wheels=[],y=boat?.63:.68;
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
 return {base,boat,animate(t,speed,passenger){
  for(const w of wheels)w.rotation.x=base.userData.roll||0;
  if(boat){
   const f=Math.min(1,speed/4.9);
   base.position.y=.027*sin(t*3.75)+f*(.042+.023*sin(t*6.6));
   base.rotation.z=.025*cos(t*1.75)+f*(base.userData.bank||0);
   base.rotation.x=-.061*f;
   wake.visible=speed>.6;wake.position.z=.1*sin(t*19);
   if(wake.visible){
    wake.scale.set(.8+f*.4,.88+f*.21,.75+.52*f);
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

// Each launch face uses the same endpoints as the wheel contact solver.
// Keep the lettering flush to the treads, clear of both opposing flight paths.
function buildRamps12(root){
 const g=node(root,'ATV • Stunt ramps'),frame=batch(),arrows=batch();
 const deck=document.createElement('canvas');deck.width=1024;deck.height=768;
 const c=deck.getContext('2d'),verts=[],uv=[],lampPos=[],lampPhase=[],lampColor=[];
 const steelBlue=0x334c5e,rim=0xbdd5d4,dark=0x101e2d;
 const colors=[['#ffb638','#fc6725',0xffae26,0xe9561f],['#5ef7ed','#039dbe',0x46eadd,0x00778b]];
 let grain=37;
 function rand(){grain=grain*16807%2147483647;return grain/2147483647}
 // A single atlas for the enamel deck, rubber tread and caution markings.
 for(let n=0;n<2;n++){
  const [bright,deep]=colors[n];c.save();c.translate(512*n,0);
  c.beginPath();c.rect(0,0,512,768);c.clip();
  const paint=c.createLinearGradient(0,0,0,768);
  paint.addColorStop(0,'#224157');paint.addColorStop(.54,'#0d2231');paint.addColorStop(1,'#1c3446');
  c.fillStyle=paint;c.fillRect(0,0,512,768);
  for(const s of [-1,1]){
   // Scored tire tracks, coloured lane boundary and launch chequers.
   c.save();c.translate(256,0);c.scale(s,1);
   c.fillStyle='#162c3b';c.fillRect(63,0,71,768);
   c.fillStyle='#304556';
   for(let j=-1;j<93;j++){
    c.beginPath();c.moveTo(65,j*9);c.lineTo(100,j*9+4);c.lineTo(132,j*9);
    c.lineWidth=2;c.strokeStyle='#0a1925';c.stroke();
    c.translate(0,2);c.strokeStyle='#304a59';c.stroke();c.translate(0,-2)
   }
   c.fillStyle=bright;c.fillRect(215,0,7,768);
   c.fillStyle=deep;c.fillRect(228,0,28,768);
   c.fillStyle='#0a1c2b';
   for(let y=0;y<768;y+=49){
    c.beginPath();c.moveTo(228,y-8);c.lineTo(256,y+11);c.lineTo(256,y+33);c.lineTo(228,y+14);c.fill()
   }
   c.restore()
  }
  for(let j=0;j<2;j++)for(let i=0;i<18;i++){
   c.fillStyle=(i+j)%2?'#091b2b':'#fff9e3';c.fillRect(40+i*24,11+j*22,24,22)
  }
  for(let y=75;y<760;y+=75){
   c.fillStyle='#ffffff18';c.fillRect(41,y,430,1);c.fillStyle='#000c16';c.fillRect(41,y+1,430,2);
   for(const x of [52,460]){c.beginPath();c.arc(x,y-6,3.3,0,tau);c.fillStyle='#879297';c.fill()}
  }
  // Wide climbing chevrons and a shadowed, high-contrast route name.
  const polygon=(y,h,w,k,col)=>{
   c.fillStyle=col;c.beginPath();c.moveTo(256,y);
   for(const [u,v] of [[w,k],[w,k+h],[0,h],[-w,k+h],[-w,k]])c.lineTo(256+u,y+v);
   c.closePath();c.fill()
  };
  for(const y of [283,392,501]){
   polygon(y+10,61,177,83,'#091624');polygon(y+6,54,176,83,deep);
   polygon(y,47,176,83,bright);polygon(y,6,176,83,'#fffde7')
  }
  c.save();c.translate(0,-411);c.fillStyle='#071a2c';c.fillRect(39,487,434,178);
  c.fillStyle=bright;c.fillRect(39,487,434,5);c.fillRect(39,660,434,5);
  c.textAlign='center';c.font='900 44px Arial,sans-serif';
  c.fillText(n?'LAND ON':'CROSS THE',256,550,380);
  c.fillStyle='#fffde9';c.font='900 116px Arial,sans-serif';c.fillText(n?'DECK':'PIER',256,647,381);c.restore();
  for(const x of [57,402]){c.fillStyle=bright;c.fillRect(x,694,53,8);c.fillRect(x,710,53,8)}
  polygon(683,16,93,40,bright);
  for(let i=0;i<4100;i++){
   c.fillStyle=i%2?'#040e1e30':'#fff1c819';c.fillRect(rand()*512,rand()*768,1+rand()*2,1+rand()*5)
  }
  c.restore()
 }
 for(const q of street.quadRamps){
  const {x,z,side,width,height,lip}=q,w=width/2,len=Math.abs(x-lip);
  const n=q.deck?1:0,[,,trim,accent]=colors[n];
  // Local coordinates are distance up the slope, lateral offset, height.
  const P=(t,u,y=height*t)=>[x+(lip-x)*t,y,z-side*u];
  const beam=(a,b,d,col)=>frame.tube(...a,...b,d,d,col,6);
  const corners=[[0,-w],[0,w],[1,w],[1,-w]];
  for(const i of [0,1,2,0,2,3]){
   const [t,u]=corners[i];verts.push(...P(t,u,height*t+.016));
   uv.push((n+.003+.994*(u/w+1)*.5)/2,.002+.996*t)
  }
  // Outer steel channels, diagonal braces, gussets and running lights.
  for(const s of [-1,1]){
   const u=w*s,rail=(t,dy)=>P(t,u,height*t+dy);
   frame.panel(rail(0,.016),rail(1,.016),rail(1,-.17),rail(0,-.17),dark);
   beam(rail(.018,.017),rail(1,.017),.034,trim);
   beam(rail(.085,-.15),rail(1,-.15),.033,steelBlue);
   beam(P(.083,u,.075),P(1,u,.075),.066,dark);
   for(const t of [.33,.66,1]){
    const foot=P(t,u,.088),joint=rail(t,-.086);
    beam(foot,joint,.055,steelBlue);
    frame.box(...foot,.22,.15,.21,dark);
    frame.box(...joint,.171,.197,.122,accent);
    beam(rail(t,-.071),P(t,u+s*.079,height*t-.071),.036,rim);
    beam(P(Math.max(.088,t-.32),u,.1),rail(t,-.147),.041,trim)
   }
   for(let i=0;i<9;i++){
    const a=i/9+.015,b=(i+1)/9-.017;
    const strip=[P(a,u-s*.024,a*height+.046),P(b,u-s*.024,b*height+.046),
      P(b,u-s*.096,b*height+.046),P(a,u-s*.096,a*height+.046)];
    for(const j of [0,1,2,0,2,3]){
     lampPos.push(...strip[j]);lampPhase.push(i/9);lampColor.push(...(n?[.12,.86,.96]:[1,.4,.04]))
    }
   }
   // Reflective approach arrows in the sand keep the line clear even
   // when looking over the handlebars. No upright obstacles at takeoff.
   for(const t of [-.17,-.35]){
    const v=(a,b)=>P(t+a/len,b*s,.019);
    arrows.panel(v(0,0),v(-.23,.57),v(-.33,.57),v(-.1,0),trim)
   }
  }
  for(const t of [.33,.66,1]){
   beam(P(t,-w,.088),P(t,w,.088),.058,steelBlue);
   beam(P(t,-w,t*height-.063),P(t,w,t*height-.063),.066,rim)
  }
  for(const s of [-1,1])beam(P(1,-s*w,.097),P(1,s*w,height-.137),.048,accent);
  frame.panel(P(0,-w,-.043),P(0,w,-.043),P(1,w,height-.049),P(1,-w,height-.049),dark)
 }
 const geometry=points=>{
  const shape=new T.BufferGeometry();
  shape.setAttribute('position',new T.BufferAttribute(new Float32Array(points),3));return shape
 };
 frame.mesh(g);arrows.mesh(g,true);
 const top=geometry(verts);top.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2));
 g.add(new T.Mesh(top,signInk(deck,{side:T.DoubleSide})));
 const edge=geometry(lampPos),clock={value:0};
 edge.setAttribute('phase',new T.BufferAttribute(new Float32Array(lampPhase),1));
 edge.setAttribute('tint',new T.BufferAttribute(new Float32Array(lampColor),3));
 g.add(new T.Mesh(edge,new T.ShaderMaterial({
  uniforms:{clock},side:T.DoubleSide,
  vertexShader:`attribute float phase;attribute vec3 tint;uniform float clock;varying vec3 ink;
   void main(){float p=fract(clock-phase);ink=mix(.56*tint,vec3(1.,1.,.88),1.-smoothstep(0.,.39,p));gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:'varying vec3 ink;void main(){gl_FragColor=vec4(ink,1.);}'
 })));
 return {update(t,active){g.visible=active;if(active)clock.value=t*1.55}}
}

export function patrol515(env){
 let jumps12;
 const {scene,player,m,inside,face,cam,changed,audio}=env,root=node(scene,'Beach patrol');
 rentalStand(root);
 const guide=pilot516(),float=markers516(root);
 let velocity=0,previousX=m.x,previousZ=m.z;
 const direct=directions(street),updateGuard=guard(root,env.signal),mark=tracker(root),lost=survivor(root,'float',env.signal);
 lost.position.set(swimmer.x,0,swimmer.z);
 const garage=vehicle(root,false),mooring=vehicle(root,true),riders=new Map();
 garage.base.position.set(atv.x,0,atv.z);garage.base.rotation.y=1.22;
 mooring.base.position.set(dock.x,0,dock.z);mooring.base.rotation.y=-.81;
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
 const label=new Map([[atv,'Patrol ATV'],[ski,'Jet ski by the water'],[kai,'Rescue kit from Kai'],[mack,'Mack at Beach Patrol'],[swimmer,'Stranded swimmer'],[dock,'Return to the launch']]);
 let stage='idle',mount=null,rental=null,stunt=null,deckReturn=null,coast=null,resetNumber=0;
 // The existing mission vehicle remains free. Bookings never advance its stage.
 // A successful deck landing briefly makes that exact spot a return
 // point. Boarding still goes through the existing booking verification.
 function deckRetry(){
  return !!deckReturn&&!inside()&&!mount&&!player.air?.flying&&performance.now()<deckReturn.until&&
   distance(m,deckReturn)<=2&&m.y>3&&street.valid(m.x,m.z)?.[1]==='wood'
 }
 function pickup(kind){
  return !inside()&&!mount&&!player.air?.flying&&(kind==='surfboard'?distance(m,boardShore173)<1.8&&m.z>30.65:kind==='ski'?distance(m,ski)<2.18&&m.z>30.94:kind==='atv'&&(distance(m,atv)<2.38||deckRetry()))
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
  const active=!!held&&!coast&&timeLeft()>0;
  if(active&&!rental.held)audio.cue?.('accent');
  rental.held=active
 }
 // Reuse the original booking and its deadlines. Dropping out of a stunt
 // puts the rider beside the vehicle, so they don't stand inside its mesh.
 function returnToStart(mounted){
  const boat=mount==='ski';
  const start=mount==='surfboard'?(mounted?boardWater173:boardShore173):mounted?(boat?dock:atv):boat?ski:{x:atv.x+1.6,z:atv.z};
  stunt=coast=deckReturn=null;
  velocity=0;rental.held=false;
  previousX=m.x=start.x;previousZ=m.z=start.z;m.y=0;m.moving=false;
  resetNumber++;
  steerTo(mount==='surfboard'?{x:-27.5,z:45}:mounted?(boat?channel[1]:road[2]):boat?dock:atv)
 }
 function respawn(){
  if(!rental||!mount||inside())return false;
  if(timeLeft()<=0){dismount(true);return false}
  returnToStart(true);
  audio.cue?.('land');if(seaRide173(mount))audio.splash?.();
  changed();return true
 }
 function dismount(expired=false,crossed=false,deck=false){
  if(!rental)return;
  const {finish}=rental;
  const safe=seaRide173(mount)?channelLane:bikeLane;
  const recover=!crossed&&!deck&&(stunt||coast||!Number.isFinite(m.x+m.z)||!safe(m.x,m.z,true));
  const water=!recover&&(crossed?mount==='atv':seaRide173(mount));
  if(recover)returnToStart(false);
  mount=null;rental=null;velocity=0;
  if((crossed&&!water)||recover)audio.cue?.('land');
  finish(water,expired,crossed,deck);changed()
 }

 const atMack=(r=2.57)=>distance(m,mack)<r||(Math.abs(m.x+35)<.49&&m.z>=17.59&&m.z<21.21);
 const bike=()=>stage==='kit'||stage==='drive',jet=()=>stage==='swimmer'||stage==='dock';
 const rejoin=()=>!mount&&(bike()||jet());
 const target=()=>rejoin()?(bike()?atv:ski):stageTarget[stage]||mack;
 function near(){
  if(inside())return null;
  if(rental)return null;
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
  if(rental){
   if(['idle','done','sailed','hero','lights','rescued','patrol','voyager','diver'].includes(next)){stage=next;return}
   dismount()
  }
  const previous=stage;stage=next;
  if(mount==='atv'&&!bike()||mount==='ski'&&!jet()){
   if(mount==='ski'){m.x=ski.x;m.z=ski.z;m.y=0;steerTo(mack)}
   mount=null;changed()
  }
  if(!mount&&(previous==='atv'&&next==='kit'||previous==='ski'&&next==='swimmer'))resume();
  else if(mount&&next==='dock')steerTo(goal().aim);
  else if(mount&&next==='drive')steerTo(goal().aim)
 }
 // Only a powered launch changes layers. Normal rentals still use the
 // two signed ramp destinations and roll off at the waterline.
 function freeArc(dx,dz,height){
  return {free:true,heading:Math.atan2(dx,dz),speed:api.speed,height,flight:6,arc:27.6*boostFactor}
 }
 function launch(p,dx,dz){
  const boat=mount==='ski';
  if(!boat&&enterRamp(p,dx,dz))return true;
  if(!rental.held)return false;
  const x=p.x+dx,z=p.z+dz;
  // Leave from an open boundary, not the piles, stair foot or mooring.
  const edge=boat?Math.abs(x)>35.4||z>82.79||z<beachLine:
   x< -38||x>36||Math.abs(x)>5.48&&(z<2.84||z>=beachLine);
  if(!edge)return false;
  stunt={age:0,y:0,tilt:0,u:0,roll:0,...freeArc(dx,dz,0)};
  changed();return true
 }
 // Free flight has no map clamp. Launch momentum survives releasing the
 // sprint key. At the end of the arc, ride freely until a valid return
 // to the course, a manual reset, or the original booking expires.
 function stepFree(s,dt,ax,az){
  if(!s.started){
   s.started=true;
   dt=Math.min(dt,s.age-s.roll);
   if(s.r){m.x=s.r.lip;m.z=s.r.z}
  }
  const u=s.u=Math.min(1,(s.age-s.roll)/s.flight);
  const stick=Math.min(1,Math.hypot(ax,az));
  if(stick>.015){
   const turn=Math.atan2(ax,az)-s.heading,rate=dt*(u<1?1.25:5.6);
   s.heading+=street.clamp(Math.atan2(sin(turn),cos(turn)),-rate,rate)
  }
  if(u===1){
   const target=api.speed*stick;
   s.speed+=(target-s.speed)*(1-Math.exp(-dt*6));
   if(s.speed<.005)s.speed=0
  }
  m.x+=sin(s.heading)*s.speed*dt;
  m.z+=cos(s.heading)*s.speed*dt;
  s.y=s.height*(1-u)+s.arc*u*(1-u);
  s.tilt=-Math.atan2((s.arc*(1-2*u)-s.height)/s.flight,s.speed)*Math.min(1,(1-u)*12);
  if(u<1)return;
  const boat=mount==='ski';
  if(!s.landed){s.landed=true;audio.cue?.('land')}
  if((boat?m.z>=beachLine&&channelLane(m.x,m.z,true):m.z<beachLine&&bikeLane(m.x,m.z,true))){
   stunt=null;m.y=0;changed()
  }
 }
 function enterRamp(p,dx,dz){
  for(const r of street.quadRamps){
   const run=(p.x-r.x)*r.side;
   if(dx*r.side>=0||run<0||run>Math.abs(dx)||Math.abs(dz)>Math.abs(dx)*1.45)continue;
   const z=p.z+dz*run/Math.abs(dx);
   if(Math.abs(z-r.z)>r.width*.42)continue;
   p.x=r.x;p.z=z;
   const speed=api.speed;
   stunt={r,y:0,tilt:0,age:0,u:0,startZ:z,span:Math.abs(r.x-r.lip),
    roll:2*Math.abs(r.x-r.lip)/(speed+(r.deck?8.5:12)),flight:r.deck?1.23:1.96};
   if(rental.held)Object.assign(stunt,freeArc(-r.side,0,r.height));
   changed();return true
  }
 }
 function stepStunt(dt,ax=0,az=0){
  const s=stunt;if(!s)return;
  const {r}=s;
  if(timeLeft()<=0){dismount(true);return}
  if(!Number.isFinite(dt+ax+az)||dt<=0)return;
  if(!s.free&&s.age<s.roll&&rental.held)Object.assign(s,freeArc(-r.side,0,r.height));
  s.age+=dt;
  if(s.age<s.roll){
   const t=s.age/s.roll;
   const u=t*(1-.24*(1-t));
   m.x=r.x+(r.lip-r.x)*u;m.z=s.startZ+(r.z-s.startZ)*u;
   s.y=r.height*u;
   s.tilt=-Math.atan2(r.height,s.span)*Math.min(1,u*4);
   return
  }
  if(s.free)return stepFree(s,dt,ax,az);
  const u=s.u=Math.min(1,(s.age-s.roll)/s.flight);
  const landing=r.deck?0:-r.side*14.1;
  const endY=r.deck?2+street.lift517(r.z):0,arc=r.deck?2.95:6.3;
  // Side control has a bounded footprint so steering never sends a
  // landing into a light pole, telescope or the beach-bar steps.
  m.x=r.lip+(landing-r.lip)*u;
  m.z=street.clamp(m.z+az*dt*2.1,r.z-1.13,r.z+1.13);
  s.y=r.height+(endY-r.height)*u+4*arc*u*(1-u);
  const slope=Math.atan2(endY-r.height+4*arc*(1-2*u),Math.abs(landing-r.lip));
  const launch=Math.atan2(r.height,s.span);
  s.tilt=-(launch+(slope-launch)*Math.min(1,u*6))*Math.min(1,(1-u)*7);
  if(u!==1)return;
  stunt=null;m.y=endY;audio.cue?.('land');
  if(r.deck&&timeLeft()>0)deckReturn={x:m.x,z:m.z,until:performance.now()+Math.min(20000,timeLeft())};
  if(r.deck||timeLeft()<=0)dismount(timeLeft()<=0,false,r.deck);
  else changed()
 }
 function stepCoast(dt){
  if(!coast)return;
  const u=Math.min(1,(coast.age+=dt)/.22);
  const z=coast.z+(coast.end-coast.z)*(1-(1-u)**1.4);
  // Stay in the same clear corridor as the crossing. Never skid from
  // open sand into chairs, a piling or the charter ramp.
  const clear=mount==='atv'||street.valid(m.x,z)?.[1]==='sand';
  if(clear)m.z=z;
  if(!clear||u===1){
   const expired=timeLeft()<=0;
   coast=null;dismount(expired,true)
  }
 }
 function advance(p,dx,dz){
  if(stunt||coast||!mount)return;
  if(rental&&timeLeft()<=0){dismount(true);return}
  if(travel516(p,dx,dz,seaRide173(mount),!!rental,rental&&mount!=='surfboard'?launch:null)){
   coast={age:0,z:p.z,end:beachLine+(seaRide173(mount)?-.95:1)}
  }
 }
 function remove(a){
  const ride=riders.get(a);if(!ride)return;
  dispose(ride.base);riders.delete(a)
 }
 function peer(a,s,t,dt=.016){
  carry(a,s==="rescueCarry"||a===player&&stage==="saved",t);
  if(!a?.pivot)return;
  if(!['atv','ski','rescue','surfboard'].includes(s)){remove(a);return}
  const boat=s!=='atv';
  if(riders.has(a)&&(riders.get(a).boat!==boat||!!riders.get(a).board!==(s==='surfboard')))remove(a);
  if(!riders.has(a))riders.set(a,s==='surfboard'?rentalBoard173(a.pivot):vehicle(a.pivot,boat,env.signal));
  const ride=riders.get(a),speed=a.speed||0,base=ride.base;
  const heading=a.pivot.rotation.y,turn=heading-(base.userData.prevYaw??heading);
  base.userData.prevYaw=heading;
  const bank=Math.max(-.22,Math.min(.22,Math.atan2(sin(turn),cos(turn))*.092/Math.max(.005,dt)));
  base.userData.bank=(base.userData.bank||0)*.76+.24*bank;
  if(ride.board&&a.model?.group)a.model.group.userData.boardBank173=base.userData.bank;
  base.userData.roll=((base.userData.roll||0)+speed*Math.min(dt,.08)/.313)%tau;
  ride.animate(t,boat&&a.tilt12?0:speed,s==='rescue'||(a===player?stage==='drive':!!a.medic515));
 }
 function tick(t,dt){
  if(rental&&timeLeft()<=0)dismount(true);
  const showRamps=!!rental&&mount==='atv'&&!inside();
  if(showRamps&&!jumps12)jumps12=buildRamps12(root);
  if(jumps12)jumps12.update(t,showRamps);
  root.visible=!inside();float(t,bike()||stage==='atv',jet()||stage==='ski'||mount==='ski');
  velocity=mount&&dt>0?Math.min(api.speed,Math.hypot(m.x-previousX,m.z-previousZ)/dt):0;
  previousX=m.x;previousZ=m.z;
  if(!root.visible){remove(player);return}
  updateGuard(m,t,dt,cam);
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
   const point=target(),q=mount&&distance(m,point)>6?guide(m,stage):point===ski?dock:point;
   mark.position.set(q.x,(q===mack?5.16+.99*Math.min(2.3,.083*Math.max(0,distance(m,q)-5)):q===kai?3.22+.99*Math.min(1.9,.066*Math.max(0,distance(m,q)-5)):q===swimmer?1.47:1.78)+.12*sin(4*t),q===mack?21.3:q.z);
   mark.rotation.y=Math.atan2(cam.position.x-q.x,cam.position.z-q.z);
   mark.scale.setScalar(Math.min(2.5,1+.028*distance(m,q)))
  }
 }
 const api={near,goal,set,tick,pickup,board,dismount,timeLeft,get rented(){return !!rental},resume,peer,remove(a){carry(a,false,0);remove(a)},advance,atMack,
  get rejoin(){return rejoin()},get stage(){return stage},get riding(){return !!mount},
  get vehicle(){return mount},get velocity(){return velocity},
  deckRetry,boost,stepCoast,get coasting(){return !!coast},stepStunt,get stunt(){return stunt},
  respawn,get resetNumber(){return resetNumber},
  get boosting(){return !!rental?.held},
  get boostLabel(){return !rental?'':rental.held?'Boosting':'Boost'},
  get speed(){return rental?rentalSpeed(mount,rental.held):mount==='atv'?3.54:3.89},
  get pose(){return stage==='saved'?'rescueCarry':mount==='ski'&&stage==='dock'?'rescue':mount},
  dispose(){for(const g of carried.values())dispose(g);carried.clear();for(const a of riders.keys())remove(a);dispose(root)}
 };
 return api
}


