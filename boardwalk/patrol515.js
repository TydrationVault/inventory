import {styleVisitor} from './visitor-closet24.js';
import {staff32} from './staff32.js';
import {bindHead24} from './nameplates24.js';
import {lookout689 as post689} from './rescue-layout689.js';
import {routeAround24,wet24} from './mission-route24.js';
import {medic25,rescue25,unload25} from './handoffs25.js';
import {meetKai,atSchool,schoolSpot} from './school-layout.js';
import {floatPose,floatInstances} from './sea-motion.js';
import {markerLayer,faceMarker} from './guide-markers18.js';
import {coastalKit} from './coast-kit.js';
import {courts} from './shore-layout.js';
import {pickup as pit,pitYaw} from './garage-layout.js';
import {terrain} from './terrain518.js';
import {tracks,tireDust} from './coast-trails.js';
import {vehicleBody} from './coast-vehicles.js';
import {rideWater,rentalGo} from './seas.js';
import {carryBoard,stepOffBoard,createRide,driveRide,packRide,readRide,rentalSpeed,wipeByVisitor671} from './ride518.js';
import {waveHeight,roomTime518,surfFace} from './waves518.js';
export {rentalSpeed};
// Mack's beach patrol. Geometry is batched per moving part. Vehicle seats
// are attached to the same local pivot as the rider, on every client.
import * as T from './three.js?v=18a1fb25';
import {batch} from './tackle.js?v=2612271115';
import {person,dispose} from './person.js?v=18cdd21ccb';
import {rentalBoard173} from './surfer.js?v=2612271115';
import {rentalKayak23} from './kayak23.js';
import {TANDEM,tandemKayak,bowClear} from './tandem-kayak.js';
import {rentals,surfLaunch,surfWest,kayakLaunch,atRentalDesk,rentalsApproach} from './beach.js?v=7f56554600';
import * as street from './land.js?v=2612271115';
import {directions,bearing148} from './directions.js?v=2612271115';
const point23=([x,z])=>({x,z});
const mack={x:post689.approach[0],z:post689.approach[1]},atv={x:pit[0],z:pit[1]},ski={x:-51,z:66},swimmer={x:38,z:135},dock={x:-51,z:64},kai={x:meetKai[0],z:meetKai[1]};
const pickups={atv,ski,surfboard:point23(surfLaunch),surfWest:point23(surfWest),kayak:point23(kayakLaunch)};
const launches={atv,ski:dock};
for(const k of ['surfboard','surfWest'])launches[k]=pickups[k];
launches.kayak={x:pickups.kayak.x,z:61.2};
const {PI,cos,sin}=Math,tau=PI*2,distance=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z);
const ink=0x102b40,red=0xe93438,white=0xfff8df,gold=0xffc335;
function node(parent,name,x=0,y=0,z=0){
 const g=new T.Group();g.name=name;g.position.set(x,y,z);parent.add(g);return g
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
const road=[atv,[-62,pit[1]],[-62,24],[-62,29.5],[-59.4,32.8],[-58.1,37],[-57.7,40],[-54,40],
 [-48,44],[-37,44],[-26,44],[-18,44],[-12,46.1],
 [-4,46.1],[5.5,46.1],[10,44],[15,42.3],[22,41.45],[36,42.55],kai];
const channel=[dock,[-57,64],[-61,78],[-61,103],[-27,123],[-18,152],[15,154],swimmer];
const points=route=>route.map(p=>Array.isArray(p)?{x:p[0],z:p[1]}:p);
const bikeLane=(x,z)=>street.quadClear(x,z);
// Prefer the aisle behind the courts and the broad opening beyond the
// sand sculptures. Keep detours possible without routing through a plinth.
const [[courtX,courtZ]]=courts;
const tightApproach=(x,z)=>Math.abs(x-courtX)<12.4&&Math.abs(z-courtZ)<14.4||
 x> -48&&x< -20&&z>1&&z<8;
const channelLane=(x,z)=>rideWater(x,z,'ski');
export function pilot516(){
 let last;
 const via=points([...road,[47,40],[53,35.5],[60.2,24],mack]);
 const plans={kit:[via,kai],drive:[via,mack],dock:[points(channel),dock],swimmer:[points(channel),swimmer]};
 const graphs={};
 return (m,stage)=>{
  const water=stage==='swimmer'||stage==='dock',valid=water?channelLane:bikeLane;
  // For the mounted ATV the pier crossing is at sand level. Each
  // point describes the segment starting there, including the moving origin.
  const layer=(p,q)=>!water&&q&&Math.min(p.x,q.x)<5&&Math.max(p.x,q.x)>-5?{...p,under:true}:p;
  const origin=water?wet24(m):{x:m.x,z:m.z};
  if(last?.stage===stage&&distance(last,m)<.58&&distance(m,last.dest)>.7){
   last.dest.path24[0]=layer(origin,last.dest.path24[1]);return last.dest
  }
  const [waypoints,goal]=plans[stage]||plans.kit;
  const clear=(a,b)=>{
   const n=Math.ceil(distance(a,b)/.24);
   const keepClear=!water&&!tightApproach(a.x,a.z);
   for(let i=1;i<=n;i++){
    const x=a.x+(b.x-a.x)*i/n,z=a.z+(b.z-a.z)*i/n;
    if((keepClear&&tightApproach(x,z))||!valid(x,z))return false
   }
   return true
  };
  // Cache shortest remaining distances for each mission leg. Directional
  // hints can then rejoin after a detour without pointing through the pier.
  if(!graphs[stage]){
   const nodes=[goal,...waypoints.filter(p=>p!==goal&&valid(p.x,p.z))];
   const remaining=nodes.map(()=>Infinity),next=[],done=new Set();remaining[0]=0;
   for(;;){
    let j=-1;
    for(let i=0;i<nodes.length;i++)if(!done.has(i)&&remaining[i]<(j<0?Infinity:remaining[j]))j=i;
    if(j<0)break;
    done.add(j);
    for(let i=0;i<nodes.length;i++){
     const d=remaining[j]+distance(nodes[i],nodes[j]);
     if(!done.has(i)&&d<remaining[i]&&clear(nodes[i],nodes[j])){remaining[i]=d;next[i]=j}
    }
   }
   graphs[stage]=nodes.map((p,i)=>{
    const path=[];
    for(let k=i;k!=null;k=next[k])path.push(water?wet24(nodes[k]):nodes[k]);
    return {p,cost:remaining[i],path}
   }).filter(q=>Number.isFinite(q.cost))
  }
  let aim=goal,best=Infinity,path24;
  for(const {p,cost,path} of graphs[stage]){
   const d=distance(m,p);
   if(p!==goal&&d<1.2||cost+d>=best||!clear(m,p))continue;
   aim=p;best=cost+d;path24=path
  }
  if(!path24){
   // An off-course rider may have no line of sight to the marked nodes.
   // Search outward from that actual position instead of cutting across a pier.
   const lane=water||tightApproach(m.x,m.z)?valid:(x,z)=>!tightApproach(x,z)&&valid(x,z);
   const path=routeAround24(m,goal,lane,water?2.4:1.16);
   path24=water?path.map(wet24):path;
   aim=path24[0]||goal;
   best=0;let prev=m;
   for(const p of path24){best+=distance(prev,p);prev=p}
  }
  const hint=water?stage==='swimmer'?'Round the pier to the swimmer':'Head back to the marina':
   Math.abs(aim.x)<12?'Ride under the pier':stage==='kit'?'Collect the kit from Kai':'Deliver the kit at the tower steps';
  const path=[origin,...path24];
  const dest={...aim,hint,path24:water?path:path.map((p,i)=>layer(p,path[i+1])),meters24:best||distance(m,goal)};last={x:m.x,z:m.z,stage,dest};
  return dest
 }
}
function markers516(parent){
 const b=coastalKit(parent).build('Rescue channel');
 const anchors=channel.slice(1,-1);
 const body=u=>{
  const tube=(y,Y,r,R,m)=>u.tube(0,y,0,0,Y,0,r,R,m,12);
  // Keep the reflective band and amber lens visible above the chop.
  tube(-.18,.12,.34,.405,'paint:#21364a');
  tube(.12,.29,.405,.354,'paint:#ef4433');
  tube(.29,.456,.354,.261,'paint:#fff8e7');
  tube(.456,.636,.261,.166,'paint:#ef4433');
  tube(.636,.918,.116,.096,'metal:#21364a');
  tube(.721,.809,.12,.116,'paint:#fff8e7');
  tube(.918,1.134,.132,.134,'glow:#ffca4a');
  tube(1.134,1.217,.143,.057,'metal:#21364a')
 };
 for(const [x,z] of anchors)b.repeat('Rescue markers',x,0,z,0,body);
 const g=b.finish(),pose=floatInstances(g.getObjectByName('Rescue markers'),anchors);
 return (t,active)=>{g.visible=active;if(active)pose(roomTime518()%86400)}
}

// The boarding point is on the dry finger. The hull floats in the slip
// alongside it. Only mark a reserved launch, never the walking route.
function boardingSpot(parent,kayak=false){
 const b=batch();
 function dot(x,z,r,y){
  b.tube(x,y,z,x,y+.013,z,r+.048,r+.048,0x473620,20);
  b.tube(x,y+.014,z,x,y+.021,z,r,r,0xffdb31,20)
 }
 if(kayak){
  dot(pickups.kayak.x,pickups.kayak.z,.5,.026);
  const spot=b.mesh(parent,true);spot.name='Beach Rentals · kayak launch';return spot
 }
 dot(ski.x,ski.z,.34,.89);
 const spot=b.mesh(parent,true);spot.name='Marina · active launch';spot.visible=false;
 return spot
}
function guard(parent,signal,scene){
 const figure=node(parent,'Mack · Lifeguard',post689.x,2.65,post689.figureZ);
 let model,animate,clock=0;
 person(styleVisitor({guard517:true,body:'masc',build:'athletic',hair:'wavy',skin:'#bc764d',hairColor:'#613422',mouth:'grin',top:'tank',bottom:'shorts',bottomColor:'#de2436',glasses:'shades',glassesColor:'#091935',shoes:'sandals',shoeColor:'#172535',neck:'pendant'},23,'guard'),signal).then(v=>{
  if(signal?.aborted)return dispose(v.group);
  animate=staff32(v,signal);figure.add(v.group);model=v;
  const badge=batch();cross(badge,.138,.718,.154,.064,white);badge.mesh(figure,true)
 }).catch(()=>{});
 bindHead24(scene,'mack',out=>parent.visible&&model?.crown(out));
 return (m,t,dt,cam)=>{
  const angle=Math.atan2(m.x-post689.x,m.z-post689.figureZ),d=distance(m,mack);
  const diff=(d<17?angle:0)-figure.rotation.y;
  figure.rotation.y+=Math.atan2(sin(diff),cos(diff))*(1-Math.exp(-dt*5));
  clock+=dt;
  if(model){model.act(d<5&&clock%6<1.56?'wave':null,clock%6);animate(cam,dt)}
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
  person(styleVisitor({body:'fem',build:'average',skin:'#975635',hair:'ponytail',hairColor:'#23181b',top:'jersey',topColor:'#ffa026',accent:'#ffe681',bottom:'shorts',bottomColor:'#172944',shoes:'sandals',shoeColor:'#102c47'},24,'surf'),signal).then(v=>{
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
 const base=node(parent,paint?(boat?'Leisure jet ski':'Beach ATV'):boat?'Patrol jet ski':'Medic ATV');
 const shell=vehicleBody(base,boat,signal,paint),dust=boat?null:tireDust(base);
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
 return {base,boat,rear,kit:base.getObjectByName("Rescue kit"),release:shell.release,animate(t,speed,passenger,motion){
  shell.animate(t,speed,passenger,motion);
  if(dust)dust(t,motion);
  if(boat){
   const f=Math.min(1,speed/12.9);
   if(!motion){
    base.position.y=waveHeight(base.position.x,base.position.z,roomTime518()%86400);
    base.rotation.z=.025*cos(t*1.75);
    base.rotation.x=.016*sin(t*2.2)
   }
   const plume=motion?.splash>.015?motion.splash:0;
   wake.visible=!motion?.air&&!motion?.beaching&&!motion?.ramp&&(speed>.6||plume>0);
   wake.rotation.set(-(motion?.pitch||0)*.83,0,-(motion?.bank||0)*.7);
   wake.position.set(0,motion?.air?-.056:0,.1*sin(t*19));
   if(wake.visible){
    wake.scale.set(.8+f*.4,.88+f*.21,.69+1.02*f);
    const {position:pts,droplet}=spray.geometry.attributes;
    for(let i=0;i<pts.count/3;i++){
     const m=i%2?-1:1;
     if(i<80&&plume>0){
      // Replace the ordinary bow spray for the impact. Reuse the same
      // buffer and draw. A fast fan rises, widens, then falls and fades.
      const a=1-plume,x=m*(.45+(1.72+.58*cos(i*5.14))*a);
      const y=.19+(1.1+.58*sin(i*8.61))*4*a*plume;
      pts.setXYZ(i*3,x,y,.29+.66*cos(i*2.84)-a*2.27);
      droplet.setXY(i*3,.07+.1*plume+.03*cos(i*1.7),Math.min(1,plume*1.7))
     }else if(i<80){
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
  }
 }}
}
function tracker(parent){
 const g=node(parent,'Patrol beacon'),b=batch();
 for(const s of [-1,1]){
  const p=(x,y,z)=>[s*x,y,z];
  b.panel(p(0,-.212,0),p(.41,.135,0),p(.41,.34,0),p(0,-.004,0),ink);
  for(const n of [-.014,.014])b.panel(p(0,-.146,n),p(.359,.16,n),p(.359,.245,n),p(0,-.061,n),gold)
 }
 b.mesh(g,true);return markerLayer(g)
}

export function patrol515(env){
 const {scene,player,m,inside,face,cam,changed,audio}=env,root=node(scene,'Beach patrol');
 const boarding=boardingSpot(root),trails=tracks(scene,root);
 const guide=pilot516(),float=markers516(root);
 let state=null;
 const direct=directions(street),updateGuard=guard(root,env.signal,scene),mark=tracker(root),lost=survivor(root,'float',env.signal);
 lost.position.set(swimmer.x,0,swimmer.z);
 const garage=vehicle(root,false,env.signal),mooring=vehicle(root,true,env.signal),riders=new Map();
 garage.base.position.set(atv.x,0,atv.z);garage.base.rotation.y=Math.PI-pitYaw;
 mooring.base.position.set(dock.x,0,dock.z);mooring.base.rotation.y=-PI/2;
 const kayakDot=boardingSpot(root,true);
 function display(k){
  const deck=rentalBoard173(root,true);
  deck.position.set(pickups[k].x,1.14,pickups[k].z+.72);
  deck.rotation.set(-PI/2+.18,0,.08);
  return deck
 }
 const eastDeck=display('surfboard'),westDeck=display('surfWest');
 const carried=new Map();
 function carry(a,on,t){
  let girl=carried.get(a);
  if(!on){if(girl){dispose(girl);carried.delete(a)}return}
  if(!girl){girl=survivor(a.pivot,'carry',env.signal);carried.set(a,girl)}
  girl.visible=true;girl.userData.tick(t);girl.rotation.set(-.08,0,.033*sin(t*3));girl.position.set(0,1.07+.016*sin(t*8),-.30);
  if(a===player)unload25(girl,a.model?.group.userData.missionPose)
 }
 const stageTarget={lights:mack,report:mack,rescued:mack,atv,kit:kai,drive:mack,patrol:mack,ski,swimmer,dock,saved:mack,hero:mack};
 const label=new Map([[atv,'Patrol ATV'],[ski,'Jet ski · Marina launch'],[kai,'Rescue kit from Kai'],[mack,'Mack at Beach Patrol'],[swimmer,'Stranded swimmer'],[dock,'Return to the launch']]);
 let stage='idle',mount=null,rental=null,resetNumber=0;
 // Both launch racks now serve the same lighthouse break. Without a preferred
 // shore, an existing booking can still collect a board at either rack.
 function pad(kind,key){
  if(kind!=='surfboard')return kind;
  return key==='surfWest'||(!key&&distance(m,pickups.surfWest)<distance(m,pickups.surfboard))?'surfWest':'surfboard'
 }
 function pickup(kind,key){
  const point=pickups[pad(kind,key)];
  return !!point&&!inside()&&!mount&&!player.air?.flying&&
   (kind!=='ski'||street.valid(m.x,m.z)?.[1]==='wood')&&distance(m,point)<(kind==='atv'?2.38:kind==='ski'?2.18:1.92)
 }
 function board(kind,remaining,finish,reboard=false,key,counter65=''){
  // Counter pickup is restricted to the same two surf desks as the shop.
  // Never grant an arbitrary remote mount or bypass an existing rental.
  const atDesk=kind==='surfboard'&&!reboard&&(counter65==='surfSchool'&&atSchool(m)||
   counter65==='rentals'&&atRentalDesk(m));
  // The host calls reboard only after verifying a still-active booking.
  if(!['atv','ski','surfboard','kayak'].includes(kind)||!(remaining>0&&remaining<=(kind==='atv'||kind==='surfboard'?660000:360000))||rejoin()||
   inside()||mount||player.air?.flying||(!reboard&&!atDesk&&!pickup(kind,key)))return false;
  rental={finish,pad:pad(kind,key),held:false,end:performance.now()+remaining,clock:Date.now()+remaining};
  mount=kind;
  if(atDesk){
   // Keep counter pickups on walkable sand or the flush wooden paths.
   // The school porch itself is raised, so pick up at the foot of its ramp.
   const onSand=boardClear(m.x,m.z,kind);
   const where=onSand?{x:m.x,z:m.z}:counter65==='surfSchool'?{x:schoolSpot.x,z:43.5}:point23(rentalsApproach);
   place(where,m.yaw);
   carryBoard(state);state.stow=.999;
   if(player.model?.group)player.model.group.userData.ride518=state;
   changed();return true
  }
  return respawn(null,!reboard&&kind==='surfboard'&&boardClear(m.x,m.z,kind))
 }
 const lineup652={};
 function surfStatus652(s){
  if(!s||s.boardStep==='carry')return 'Carrying';
  if(s.boardStep==='launch')return 'Launching';
  if(s.boardStep)return 'Stepping off';
  if(s.mode===1)return s.gliding?'Gliding':'Carve';
  if(s.mode===2)return 'Recover';
  if(s.paddleBurst>0)return 'Paddle burst';
  if(s.x>45&&s.x<98){
   if(s.z<129&&cos(s.yaw)<-.4)return 'Break '+Math.ceil(129-s.z)+' m';
   if(s.z>=129&&s.z<=145&&cos(s.yaw)<.4)return 'Face shore';
   if(s.z>=125&&s.z<=145&&cos(s.yaw)>=.4){
    // Time a moving start for the next actual swell. Two slots per
    // set are empty, so paddling blindly can waste most of the ride.
    const f=surfFace(s.x,s.z,roomTime518()%86400,lineup652);
    let delay=-f.offset/f.speed,slot=f.slot;
    while(delay<-.02||slot>2){delay+=36/f.speed;slot=(slot+1)%5}
    return delay<=1.9?'Paddle in':'Wait '+Math.ceil(delay-1.9)+' s'
   }
  }
  return 'Paddle'
 }
 function remaining62(){
  return rental?Math.min(rental.end-performance.now(),rental.clock-Date.now()):0
 }
 function extendRental(remaining){
  if(!rental||!(remaining>0&&remaining<=(mount==='atv'||mount==='surfboard'?660000:360000)))return false;
  rental.end=performance.now()+remaining;rental.clock=Date.now()+remaining;
  return true
 }
 function timeLeft(){
  return Math.max(0,remaining62()+ (rental?.grace||0))
 }
 // Extra time belongs to the active race only. Never reset either rental clock.
 function racing62(elapsed){
  if(!rental)return;
  if(elapsed==null){delete rental.grace;return}
  const extra=street.clamp(300000-elapsed-remaining62(),0,180000);
  rental.grace=rental.grace==null?extra:Math.min(extra,rental.grace)
 }
 function boost(held){
  if(!rental||rental.exiting)return;
  const active=(mount==='ski'||mount==='kayak'||mount==='surfboard')&&!!held&&!state?.beaching&&timeLeft()>0;
  if(active&&!rental.held&&mount!=='surfboard')audio.cue?.('accent');
  rental.held=active
 }
 // Neither returning to a gate nor manually respawning replaces the
 // booking. Rebuild the dynamics so throttle, tumble and slip start at zero.
 function place(point,yaw){
  m.x=point.x;m.z=point.z;m.y=point===ski||point.z===65.4?.86:0;m.yaw=yaw;m.moving=false;
  state=mount?createRide(mount,m):null;
  if(TANDEM&&mount==='kayak')state.tandem='stern';
  if(state)state.shoreRide=!!rental&&(mount==='atv'||mount==='ski');
  if(mount==='atv'){state.y=point.y??terrain(m.x,m.z);m.y=state.y}
  resetNumber++;face(yaw)
 }
 function respawn(gate,here=false){
  if(!rental||!mount||inside()||rental.exiting)return false;
  if(timeLeft()<=0){dismount(true);return false}
  const start=gate&&Number.isFinite(gate.x+gate.z+gate.yaw)?gate:null;
  // Beside the rack, pick the board up where you stand.
  place(start||(here?{x:m.x,z:m.z}:launches[rental.pad]),start?start.yaw:here?m.yaw:mount==='atv'?pitYaw:mount==='ski'?-PI/2:PI);
  rental.held=false;
  if(mount==='surfboard'){
   carryBoard(state);state.stow=.999;
  }
  // Never solve the first frame against the state of an earlier rental.
  if(player.model?.group)player.model.group.userData.ride518=state;
  audio.cue?.('land');if(mount!=='atv'&&mount!=='surfboard')audio.splash?.();
  changed();return true
 }
 function dismount(expired=false,stay=false){
  if(!rental)return;
  if(mount==='surfboard'&&state&&!inside()){
   // Delay only the visual handoff. The booking ends on its original
   // clock and steering is disabled during the exit.
   rental.held=false;rental.exiting=true;rental.expired=expired||rental.expired;
   stepOffBoard(state,true);return
  }
  finishRide(expired,stay)
 }
 function finishRide(expired,stay){
  const {finish,pad}=rental,kind=mount;
  const safe=stay&&!state?.stranded;
  const wet=safe&&(kind==='kayak'||kind==='surfboard'&&m.z>60.09);
  mount=null;rental=null;
  if(safe){
   if(kind==='atv'&&state){
    // The upper and lower tracks cross. Probe from the tyre contact height,
    // not the (zero-height) animation root or the apex of a jump.
    const y=terrain(m.x,m.z,state.y),c=cos(m.yaw),s=sin(m.yaw);
    let found=false;
    for(const [side,along] of [[-.88,0],[.88,0],[-.88,.52],[.88,.52],[-.88,-.52],[.88,-.52],[0,0]]){
     const x=m.x+side*c+along*s,z=m.z+side*s-along*c,floor=street.valid(x,z,y);
     if(!floor||Math.abs(floor[0]-y)>.42)continue;
     m.x=x;m.z=z;m.y=floor[0];found=true;break
    }
    if(!found){m.x=atv.x;m.z=atv.z;m.y=0}
   }
   state=null;m.moving=false;resetNumber++
  }
  else place(kind==='ski'?{...ski,y:.86,z:65.4}:pickups[pad],kind==='ski'?-PI/2:0);
  if(kind==='atv'){
   // Seed the first walking frame on that same floor, even if the rider
   // returned before the vehicle's first render or timed out mid-jump.
   player.position.y=m.y;
   if(player.model?.group)delete player.model.group.userData.ride518
  }
  audio.cue?.('land');
  finish(wet,expired,false,kind==='ski'||kind==='surfboard'&&!wet&&street.valid(m.x,m.z)?.[1]==='wood');changed()
 }
 const atMack=(r=2.57)=>distance(m,mack)<r||post689.onSteps(m.x,m.z);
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
 function goal(swimming=false){
  if(inside())return null;
  const p=target(),name=label.get(p);
  // Route to an accessible shoulder instead of the collision under Mack.
  const entry=p;
  const dest=mount&&!rental?guide(m,stage):direct(m,p===ski?'skiLaunch':'patrol'+stage+name,entry.x,entry.z,true,swimming);
  return {...p,label:name,hint:dest.hint||name,aim:dest,angle:bearing148(cam,m,dest),meters:Math.round(dest.meters24??distance(m,p))}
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
 function boardClear(x,z,kind){
  if(z>=60.44)return rideWater(x,z,kind);
  const ground=street.valid(x,Math.min(60.075,z),0);
  return !!ground&&ground[0]<.29&&(ground[1]==='sand'||
   ground[1]==='wood'&&ground[0]<=.03&&z<59&&x>4)
 }
 function drive(dt,steer,gas,padCarve=false,walkX=0,walkZ=0,trim=0){
  if(!mount||!state)return;
  if(rental&&timeLeft()<=0&&!rental.exiting){dismount(true);if(!state)return}
  const {landings,falls,beaching,stranded}=state;
  const burst=state.paddleBurst||0;
  state.walkX=walkX;state.walkZ=walkZ;
  const before=state.boardStep;
  const clear=mount==='surfboard'?boardClear:state.tandem?(x,z,k,s)=>rideWater(x,z,k)&&bowClear(s,s.yaw,rideWater,x,z):state.shoreRide?rentalGo:mount==='atv'?bikeLane:rideWater;
  state.trim=mount==='ski'?trim:0;
  state.padCarve=mount==='ski'&&padCarve;
  const heading=state.yaw;
  driveRide(state,dt,steer,gas,!!rental?.held,roomTime518()%86400,clear,street.quadRamps);
  // The long bow may not swing through a pier or a moored hull.
  if(state.tandem&&!bowClear(state,heading,rideWater)){state.yaw=heading;state.rate=0}
  if(mount==='surfboard'&&state){
   if(state.boardStep==='carry'&&rental.exiting)stepOffBoard(state,true);
   if(state.stow>=1){
    m.x=state.x;m.z=state.z;m.yaw=state.yaw;
    finishRide(!!rental.expired,true);return
   }
  }
  if(!burst&&state.paddleBurst>0)audio.cue?.('accent');
  if(before!==state.boardStep&&mount==='surfboard'){
   if(state.boardStep==='launch')audio.splash?.();
   if(state.boardStep==='carry')audio.cue?.('land')
  }
  if(!beaching&&state.beaching){
   rental.held=false;
   if(mount==='atv')audio.splash?.()
  }
  m.x=state.x;m.z=state.z;m.yaw=state.yaw;
  if(state.landings!==landings&&mount==='atv')audio.cue?.('land');
  if(state.landings!==landings&&mount==='ski')audio.jetImpact?.(state.splash);
  if(state.falls!==falls)audio.splash?.();
  if(!stranded&&state.stranded)changed();
  if(player.model?.group)player.model.group.userData.ride518=state
 }
 function remove(a){
  const ride=riders.get(a);if(!ride)return;
  if(a.model?.group)delete a.model.group.userData.ride518;
  if(ride.tandem)delete a.pivot.userData.tandem;
  a.pivot.rotation.set(0,a.pivot.rotation.y,0);
  if(a.spot)a.spot.rotation.set(-PI/2,0,0);
  riders.delete(a);
  // Leave the vehicle standing while its rider steps off. The garage and
  // the marina slip already show their own copy.
  const p=ride.last,home=ride.motion?.kind==='ski'?dock:atv;
  if(p&&a.model?.mounting&&(ride.motion?.kind==='atv'||ride.motion?.kind==='ski')&&root.visible&&a.pivot.visible&&
     Math.hypot(a.pivot.position.x-p.x,a.pivot.position.z-p.z)<2.6&&Math.hypot(home.x-p.x,home.z-p.z)>2.2){
   root.add(ride.base);ride.base.position.copy(p);ride.base.quaternion.copy(ride.turn);
   parked.push({ride,left:1})
  }else{ride.release?.();dispose(ride.base)}
 }
 const parked=[];
 function clearParked(dt){
  for(let i=parked.length-1;i>=0;i--){
   const p=parked[i];
   if((p.left-=dt)>0)continue;
   p.ride.release?.();dispose(p.ride.base);parked.splice(i,1)
  }
 }
 function peer(a,s,t,dt=.016){
  carry(a,s==='rescueCarry'||a===player&&stage==='saved',t);
  if(!a?.pivot)return;
  if(!['atv','ski','rescue','surfboard','kayak'].includes(s)){remove(a);return}
  const boat=s!=='atv',kind=s==='rescue'?'ski':s;
  if(riders.has(a)&&riders.get(a).motion.kind!==kind)remove(a);
  if(!riders.has(a)){
   const model=s==='kayak'?(TANDEM?tandemKayak:rentalKayak23)(a.pivot):s==='surfboard'?rentalBoard173(a.pivot):vehicle(a.pivot,boat,env.signal);
   model.motion=createRide(kind,a.pivot.position);if(model.tandem)model.motion.tandem='stern';riders.set(a,model)
  }
  const ride=riders.get(a),motion=a===player?state:a.state518||ride.motion;
  if(!motion)return;
  if(a!==player&&!a.state518){
   dt=street.clamp(t-(ride.previous??(t-dt)),.001,.09);ride.previous=t;
   motion.x=a.position.x;motion.z=a.position.z;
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
   const h=.022+terrain(a.position.x,a.position.z,motion.y)-a.pivot.position.y;
   a.spot.position.set(h*sin(motion.bank),h*cos(motion.bank)*cos(motion.pitch),-h*sin(motion.pitch));
   a.spot.scale.setScalar(1-.16*Math.min(1,Math.max(0,motion.y)));
   a.spot.visible=!motion.ramp&&!motion.beaching
  }
  ride.animate(t,Math.abs(motion.speed),s==='rescue'||(a===player?stage==='drive':!!a.medic515),motion,a);
  if(boat||kind==='atv'){
   (ride.last??=new T.Vector3()).copy(a.pivot.position);(ride.turn??=new T.Quaternion()).copy(a.pivot.quaternion)
  }
  if(a===player&&!rental){
   if(ride.kit)medic25(ride.kit,a.model,stage);
   if(ride.rear)rescue25(ride,lost,a,t)
  }
 }
 function tick(t,dt){
  trails.frame(t);clearParked(dt);
  if(rental&&!rental.exiting&&timeLeft()<=0)dismount(true);
  root.visible=!inside();float(t,jet()||stage==='ski');
  if(!root.visible){remove(player);return}
  updateGuard(m,t,dt,cam);
  boarding.visible=(stage==='ski'||api.skiReserved===true)&&mount!=='ski'&&distance(m,ski)<35;
  garage.base.visible=mount!=='atv';mooring.base.visible=mount!=='ski';
  eastDeck.visible=rental?.pad!=='surfboard';
  westDeck.visible=rental?.pad!=='surfWest'&&distance(m,pickups.surfWest)<68;
  kayakDot.visible=api.kayakReserved===true&&mount!=='kayak'&&distance(m,pickups.kayak)<68;
  if(mooring.base.visible)mooring.animate(t,0,false);
  lost.visible=stage==='swimmer';
  if(lost.visible){
   floatPose(lost,roomTime518()%86400,swimmer.x,swimmer.z,.055,.8);
   lost.rotation.y=Math.atan2(m.x-swimmer.x,m.z-swimmer.z);
   lost.userData.tick(t);
   for(const b of lost.children)if(b.userData.start25){b.visible=true;b.position.copy(b.userData.start25)}
  }
  peer(player,api.pose,t,dt);
  const key=env.guideKey?.();
  mark.visible=!rental&&env.navigation!==false&&(!key||key==='surfer')&&!!stageTarget[stage]&&stage!=='hero'&&!env.touring?.();
  if(mark.visible){
   const point=target(),q=mount&&distance(m,point)>6?guide(m,stage):point;
   mark.position.set(q.x,(q===mack?6.02+.99*Math.min(2.3,.083*Math.max(0,distance(m,q)-5)):q===kai?3.22+.99*Math.min(1.9,.066*Math.max(0,distance(m,q)-5)):q===swimmer?1.47:1.78)+.12*sin(4*t),q===mack?post689.signZ:q.z);
   mark.position.y+=.23*faceMarker(mark,cam,.82)
  }
 }
 const api={
  get canStepOff(){return !!rental&&!rental.exiting&&mount==='surfboard'&&!state.boardStep&&!state.air&&state.mode!==2},
  stepOff(){
   if(!api.canStepOff)return;
   rental.held=false;stepOffBoard(state);changed()
  },
  near,goal,set,tick,pickup,board,dismount,timeLeft,extendRental,racing62,get overtime(){return !!rental?.grace&&remaining62()<=0},get rented(){return !!rental},resume,peer,remove(a){carry(a,false,0);remove(a)},atMack,
  get rejoin(){return rejoin()},get stage(){return stage},get riding(){return !!mount},
  get pickup23(){return rental&&pickups[rental.pad]},
  get level518(){return state?.y||0},get vehicle(){return mount},get velocity(){return state?Math.hypot(state.vx,state.vz):0},
  boost,drive,get state(){return state},packet:()=>packRide(state),
  visitorWipe671(){
   if(!wipeByVisitor671(state))return false;
   if(rental)rental.held=false;
   changed();return true
  },
  get stunt(){return mount==='atv'&&(state?.ramp||state?.air)?{y:state.y,tilt:state.pitch,u:Math.min(1,state.airTime)}:null},
  respawn,get resetNumber(){return resetNumber},
  get beaching19(){return !!(rental&&state?.beaching)},
  get stranded19(){return rental&&state?.stranded?mount:null},
  get boosting(){return !!rental?.held||!!rental&&(mount==='atv'||mount==='surfboard')&&state?.throttle>.9&&state.speed>1},
  get surfStatus(){return mount==='surfboard'?surfStatus652(state):mount==='kayak'&&state?.kayakSurf?'Riding the swell':''},
  get boostLabel(){
   if(!rental)return '';
   if(mount==='surfboard'&&state&&!state.mode&&!state.boardStep)
    return state.paddleBurst>0?'Bursting':state.paddleCooldown>0?'Burst · '+Math.ceil(state.paddleCooldown)+'s':'Paddle Burst';
   return mount==='ski'||mount==='kayak'?(rental.held?'Boosting':'Boost'):''
  },
  get speed(){return rentalSpeed(mount,true)},
  get pose(){return stage==='saved'?'rescueCarry':mount==='ski'&&stage==='dock'?'rescue':mount},
  dispose(){trails.dispose();clearParked(Infinity);for(const g of carried.values())dispose(g);carried.clear();for(const a of riders.keys())remove(a);garage.release();mooring.release();dispose(root)}
 };
 return api
}


