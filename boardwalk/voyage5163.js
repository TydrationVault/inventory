import {lookout689 as post689} from './rescue-layout689.js';
import {sail25,helm25} from './sail25.js';
import {waterPlanner24,wet24,gearDepth24} from './mission-route24.js';
import {meetKai} from './school-layout.js';
import {recovery25} from './handoffs25.js';
import {narrows,recoveryHull,navigationMarkers,platform,cradle,recoveryGear,diveFloor,diveGarden} from './coast-dive.js';
import {markerLayer,faceMarker} from './guide-markers18.js';
import {fleetModels,sailingModel} from './coast-boats.js';
import {weather} from './coast-finish.js';
import {flags,oceanHulls,missionSea} from './ocean-layout.js';
import {floatPose} from './sea-motion.js';
import {roomTime518} from './waves518.js';
// Kai’s repaired sailboat and Mack’s recovery dive share the same landmark.
// Route stages and payouts are checkpointed by surf_step, not by these props.
import * as T from './three.js?v=18a1fb25';
import {batch} from './tackle.js?v=2612271115';
import {dispose} from './person.js?v=c4d75a3f08';
import {bearing148} from './directions.js?v=2612271115';

const {cos,sin,PI}=Math, tau=2*PI, gold=0xffbd39, cream=0xfff7da,ink=0x092b45,
 air=0x56dadd,red=0xd33e37,wood=0x9e633c,steel=0x8097a2;
// Only afloat obstacles in Kai's east sailing area. The dinghy on
// the beach vanishes while sailing and must never repel the launch.
const sailingObstacles=oceanHulls.filter(([x,z])=>x>30&&z>70)
 .map(([a,b,c,d,r])=>[a,b,c,d,r+3.06]);
const fleet=new WeakMap(),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function sailLane24(x,z){
 return x>=40&&x<=87&&z>=63.1&&z<=205&&!sailingObstacles.some(([a,b,c,d,r])=>{
  const u=c-a,v=d-b,t=clamp(((x-a)*u+(z-b)*v)/(u*u+v*v||1),0,1);
  return (x-a-u*t)**2+(z-b-v*t)**2<(r+.06)**2
 })
}
const point=(x,z,desc,depth=0)=>({x,z,desc,depth});
const tower=missionSea.buoy,slip=point(74.7,58.8,'Beside the patched sailboat');
const boat=point(...missionSea.tanks,'Surface at the yellow tanks');
const sites={
 slip,port:point(47,121,'First pennant · Pier side'),
 offshore:point(72,188,'Second pennant · Seaward side'),
 cargo:point(44.5,184,'Last pennant · Lost gear'),
 moor:point(73,65,'Bring the boat to the landing'),
 logbook:point(...meetKai,'Kai · Surfboard rack'),
 scuba:boat,case:point(...missionSea.gearEast,'Orange case',gearDepth24.gearEast),
 reel:point(...missionSea.gearMid,'Yellow reel',gearDepth24.gearMid),recorder:point(...missionSea.gearFar,'Red recorder',gearDepth24.gearFar),stow:boat,
 debrief:point(...post689.approach,'Mack · Lifeguard tower')
};
const sailing=['port','offshore','cargo','moor'],salvage=['case','reel','recorder'];
const swimStops=['scuba',...salvage,'stow'],launch=sites.moor;
function node(parent,name,x=0,y=0,z=0){
 const g=new T.Group();g.name=name;g.position.set(x,y,z);parent.add(g);return g
}
// The last scenery block contains the two dive buoys, four sailboats
// and the recovery launch. Remove the old faces before compactCoast.
export function moveFleet(xyz,colors,normals,idx,scene){
 if(xyz.length!==330882*3)return idx;
 let cursor=0;
 for(let i=0;i<idx.length;i+=3){
  const a=idx[i];
  if(a>=311033&&a<312725||a>=318233&&a<330882)continue;
  idx[cursor++]=a;idx[cursor++]=idx[i+1];idx[cursor++]=idx[i+2];
 }
 fleet.set(scene,{...fleetModels(scene),boat:recoveryHull(scene),house:recoveryHull(scene,true),markers:navigationMarkers(scene)});
 return idx.subarray(0,cursor)
}
function skiff(actor){
 const deck=node(actor.pivot,'Beacon Run');
 // Boat points along +Z in actor space. Keep the helm behind the mast.
 const craft=node(deck,'Sailboat',0,-.76,.981);craft.rotation.y=PI;
 const ship=sailingModel(craft),helm=helm25(ship,actor.pivot);
 let time,heading=actor.pivot.rotation.y;
 const b=batch(),wake=node(deck,'Stern wake');
 for(let k=0;k<2;k++)for(let j=0;j<28;j++){
  const s=k?1:-1,x=s*(.58+j*.031+.034*cos(j*4.55)),z=.56-.13*j,y=.027+.009*sin(j);
  b.tri([x-.06,y,z],[x+.07,y,z+.125],[x+.037*s,y+.051,z-.181],j%4?cream:0x8cdadd)
 }
 weather(b.mesh(wake,true),'paint');
 return {deck,helm,animate(t){
  if(t===time)return;
  const dt=time==null?0:clamp(t-time,0,.12),turn=actor.pivot.rotation.y-heading;
  const steer=dt>0?clamp(.145*Math.atan2(sin(turn),cos(turn))/dt,-.41,.41):0;
  ship.helm25.rotation.z+=(steer-ship.helm25.rotation.z)*(1-Math.exp(-12*dt));
  time=t;heading=actor.pivot.rotation.y;
  const f=clamp((actor.speed||0)/5,0,1);deck.rotation.z=.021*sin(2.3*t)+f*.023*cos(t);deck.rotation.x=-.025*f+.01*sin(t*2.8);
  deck.position.y=.035*sin(t*2.43);wake.visible=f>.05;wake.scale.z=.84+.26*f+.074*sin(t*9)
 }}
}
function bottle(b,x,y,z,scale=1){
 const tube=(lo,hi,r,R,c)=>b.tube(x,y+lo*scale,z,x,y+hi*scale,z,r*scale,R*scale,c,14);
 tube(-.29,-.26,.073,.094,ink);tube(-.26,.21,.094,.094,0xffcc23);tube(.21,.257,.094,.059,gold);
 tube(.257,.281,.059,.024,steel);tube(.281,.318,.025,.025,steel);
 for(const h of [-.174,.125])tube(h,h+.047,.097,.097,ink);
 b.tube(x-.048*scale,y+.305*scale,z,x+.047*scale,y+.305*scale,z,.014*scale,.014*scale,red)
}
function scuba(a){
 const b=batch(),h=batch(),black=0x05152b;
 b.box(0,-.049,-.137,.347,.446,.081,ink);
 // A fitted neoprene hood covers the hair cut-out of hats stowed on deck.
 function hood(i,j){
  const a=tau*i/28,w=j/11,b=(1.82-.52*cos(a))*w;
  return [.119*sin(a)*sin(b),.117+.154*cos(b),-.014+.146*cos(a)*sin(b)]
 }
 for(let i=0;i<28;i++)for(let j=0;j<11;j++){
  const edge=(i===0||i===27||i===13||i===14);
  h.panel(hood(i,j),hood(i+1,j),hood(i+1,j+1),hood(i,j+1),j===10?black:edge?gold:ink)
 }
 for(const k of [-1,1]){
  bottle(b,k*.099,-.042,-.219,.971);
  b.tube(k*.143,.145,-.13,k*.15,.186,.02,.023,.023,ink);
  b.tube(k*.15,.186,.02,k*.151,.147,.109,.023,.023,ink);
  b.tube(k*.151,.147,.109,k*.136,.097,.142,.023,.023,ink);
  b.tube(k*.136,.097,.142,k*.134,-.201,.146,.023,.023,ink);
  b.box(k*.135,.041,.152,.056,.047,.041,steel);
  b.tube(k*.134,-.201,.146,0,-.201,.17,.022,.022,ink);
  // Each lens has a silicone seal, yellow bevel and blue mirrored glass.
  const x=k*.061;
  h.tube(x,.101,.087,x,.101,.124,.069,.071,black,12);
  h.tube(x,.101,.124,x,.101,.136,.071,.066,gold,12);
  h.tube(x,.101,.136,x,.101,.145,.06,.055,0x0b5974,12);
  h.panel([x-.042,.112,.146],[x-.019,.134,.146],[x+.017,.134,.146],[x-.029,.088,.146],air);
  h.tube(.117*k,.1,.116,.11*k,.093,-.104,.018,.018,ink)
 }
 h.tube(0,.019,.12,0,.017,.168,.041,.034,steel);
 h.tube(0,.017,.168,0,.017,.177,.03,.029,black);
 // Curved mouthpiece and a high-visibility dry tip above the temple.
 const pipe=[[0,.017,.153],[-.088,.007,.147],[-.137,.026,.102],[-.149,.064,.052],[-.152,.267,-.027],[-.152,.324,-.068],[-.152,.382,-.077]];
 for(let i=1;i<pipe.length;i++){
  const r=i===6?.022:.016;
  h.tube(...pipe[i-1],...pipe[i],r,r,i===6?red:i>=4?gold:ink,10)
 }
 h.tube(-.152,.367,-.075,-.152,.376,-.076,.023,.023,cream,10);
 function flipper(){
  const f=batch();
  // Flexible, swept blades. The heel cup fits over the existing shoe.
  f.tube(0,-.052,-.076,0,-.047,.204,.071,.086,ink,12);
  f.tube(0,-.049,.109,0,-.049,.14,.088,.089,gold,12);
  for(const k of [-1,1]){
   const heel=[.073*k,-.104,.11],tip=[.128*k,-.083,.601],mid=[0,-.105,.551];
   f.panel([0,-.11,.105],heel,tip,mid,0x1595ad);
   f.tube(...heel,...tip,.013,.008,ink);
   f.tube(...mid,...tip,.008,.01,gold);
   f.tube(.032*k,-.101,.161,.059*k,-.096,.567,.011,.007,gold);
   f.panel([.021*k,-.094,.175],[.056*k,-.079,.16],[.105*k,-.078,.534],[.079*k,-.088,.524],gold)
  }
  return f.mesh(a.group)
 }
 const rig=b.mesh(a.group),mask=h.mesh(a.group),left=flipper(),right=flipper();
 rig.name='Twin scuba tanks';mask.name='Dive mask and snorkel';left.name='Left fin';right.name='Right fin';
 const anchors=[[left,'LeftFoot',2.62],[right,'RightFoot',3.7],[rig,'Spine2',4.21],[mask,'Head',4.71]];
 for(const [mesh] of anchors){mesh.matrixAutoUpdate=false;weather(mesh,'rubber')}
 return {a,remove(){for(const [mesh] of anchors)dispose(mesh);a.group.userData.diveKit=false},update(age=10){
  for(const [mesh,bone,start] of anchors){
   const matrix=a.mount?.(bone);mesh.visible=!!matrix&&age>=start;
   if(!mesh.visible)continue;
   mesh.matrix.fromArray(matrix);
   const slide=clamp((start+.20-age)/.20,0,1)**2;
   if(slide&&mesh!==mask)mesh.matrix.multiply(mesh.matrix.clone().makeTranslation(0,slide*(mesh===rig?.22:.04),slide*(mesh===rig?-.1:.094)));
   mesh.matrixWorldNeedsUpdate=true
  }
 }}
}
// The landing is in open water and remains within the retry radius of
// the tanks. Only surf_step advances the saved mission or awards items.
function boarding(env,rig,done){
 const {player,m,audio,cam}=env;
 const pivot=player.pivot,origin=pivot.position.clone(),yaw=rig.rotation.y,facing=pivot.rotation.y;
 const at=(x,y,z)=>new T.Vector3(x*cos(yaw)+z*sin(yaw),y,z*cos(yaw)-x*sin(yaw)).add(rig.position).setY(y);

 const land=at(-1.15,0,-2.55),towardCase=Math.atan2(sites.case.x-land.x,land.z-sites.case.z);
 let last=-1;
 const drawn={position:new T.Vector3(),quaternion:new T.Quaternion()},tilt=new T.Euler();
 const model=player.model;
 const splash=node(rig,'Dive spray',-1.11,-rig.position.y,-2.6),foam=batch();
 for(let j=0;j<44;j++){
  const a=j*2.4,r=.27+.47*(j%9)/9,h=.08+.57*(.5+.5*cos(j*3.61));
  foam.tube(r*sin(a),h,r*cos(a),1.08*r*sin(a),h+.057,1.08*r*cos(a),.022,.01,j%4?cream:air,5)
 }
 weather(foam.mesh(splash),'glow');splash.visible=false;
 return {
  title(t){return t<1.89?'Boarding the red boat':t<4.16?'Fitting the fins':t<5.37?'Tanks, mask and snorkel':t<6.5?'Diving in':'Ready to explore'},
  pose(t){
   model.group.userData.divePrep=t;model.group.userData.diveKit=t>=4.71;
   // The bones are solved before the shot moves the pivot. Tell the solver
   // where the body will be drawn.
   this.place(t,drawn.position,drawn.quaternion);model.group.userData.drawn25=drawn
  },
  place(t,point,turn){
   const ease=(a,b)=>{const u=clamp((t-a)/(b-a),0,1);return u*u*(3-2*u)};
   const climb=ease(.45,1.81),spin=ease(1.62,2.17);
   const run=ease(5.29,6.16),u=clamp(t-5.89,0,1.19),strike=ease(6.65,7.24),step=ease(5.86,6.88);
   // Turn out of the splash toward the first recovery marker. Returning
   // control here keeps the follow camera clear of the red hull.
   const h=.94*model.group.scale.y,angle=yaw+PI*spin+.425*step-(yaw+.425+towardCase)*strike;
   const tip=1.87*ease(5.83,6.64)-.47*strike;
   const floor=.329+rig.position.y,center=floor+h+u*(2.08-4.905*u);
   const y=t<5.89?-1.35+(1.35+floor)*climb:Math.max(-.36,center)*(1-strike)-h*cos(tip);
   const z=-.987+1.08*ease(1.13,1.85)-.39*run;
   const path=clamp(u,0,.85)+(u>.85?.15*ease(6.74,7.08):0);
   const pos=at(-1.15*path,y,z-2.253*path);
   pos.x-=h*sin(tip)*sin(angle);pos.z-=h*sin(tip)*cos(angle);
   point.copy(origin).setY(-1.35).lerp(pos,ease(0,.48));
   turn.setFromEuler(tilt.set(tip,angle+Math.atan2(sin(facing-angle),cos(facing-angle))*(1-ease(0,.48)),0,'YXZ'));
  },
  frame(t){
   const ease=(a,b)=>{const u=clamp((t-a)/(b-a),0,1);return u*u*(3-2*u)};
   const prep=ease(1.86,2.41)*(1-ease(5.05,5.74)),strike=ease(6.65,7.24),step=ease(5.86,6.88);
   this.place(t,pivot.position,pivot.quaternion);
   // Frame the whole figure when stepping onto the stern, push in to
   // see the mask go on, then track the jump from the side.
   const f=clamp(.84/cam.aspect,1,1.91),rise=ease(.2,1.93),wide=ease(5.13,6.4);
   const look=at(-.95*step,.33+(.94+rig.position.y)*rise-.13*prep-(1.26+rig.position.y)*ease(6.23,6.98),-.69+.69*rise-2.44*step);
   look.lerp(origin,.65*(1-ease(0,1)));look.y+=.34*strike;
   cam.position.copy(at((1.65-.66*prep+1.41*wide)*f,1.86+(.49+rig.position.y)*rise-(.93+rig.position.y)*step,-(2.94-.53*prep)*f-1.74*step));
   cam.position.y+=.52*strike;
   cam.lookAt(look);
   if(t>=6.56&&last<6.56)audio.splash?.();
   const spray=ease(6.53,7.21);
   splash.visible=spray>0&&spray<1;
   splash.scale.set(.34+spray,1.12*sin(spray*PI),.34+spray);
   last=t
  },
  end(ok){
   dispose(splash);delete model.group.userData.divePrep;delete model.group.userData.drawn25;
   if(ok){
    if(last<6.56)audio.splash?.();
    Object.assign(m,{x:land.x,z:land.z,yaw:towardCase});
    player.face=m.yaw;env.face(m.yaw);env.changed()
   }
   done(ok)
  }
 }
}
function pennant(parent){
 const n=node(parent,'Bearing pennant'),b=batch();
 b.tube(0,.06,0,0,2.34,0,.029,.017,ink);
 for(const d of [-1,1]){
  b.tri([.032,1.7,d*.019],[1.16,1.996,d*.019],[.032,2.3,d*.019],gold);
  b.tri([.125,1.841,d*.025],[.736,1.996,d*.025],[.125,2.151,d*.025],ink)
 }
 b.tube(0,.01,0,0,.16,0,.252,.184,gold);const v=(a,r)=>[r*sin(a),.057,r*cos(a)];
 for(let i=0;i<24;i++){
  const a=tau*i/24,c=a+.193;
  b.panel(v(a,2.34),v(a,2.4),v(c,2.4),v(c,2.34),gold)
 }
 weather(b.mesh(n),'paint');
 return markerLayer(n,810)
}
function pointer(parent){
 const g=node(parent,'Recovery bearing'),b=batch();
 for(const f of [-1,1]){
  b.panel([0,0,0],[.292*f,.29,0],[.292*f,.476,0],[0,.182,0],ink);
  b.panel([0,.059,.012],[.277*f,.335,.012],[.277*f,.414,.012],[0,.14,.012],gold)
 }
 weather(b.mesh(g),'glow');return markerLayer(g)
}
export function expedition(env,sea,direct){
 const {scene,m,player,face,cam,changed,inside,audio}=env;
 const root=node(scene,'Beacon Run · Deep Recovery'),boats=new Map(),ships=fleet.get(scene),dry=ships?.dry;
 const stand=cradle(root),transom=platform(root),beacon=narrows(root,tower);
 const cargo=salvage.map(k=>recoveryGear(root,k,sites[k])),flag=pennant(root),arrow=pointer(root);
 const gear=Object.fromEntries(salvage.map((k,i)=>[k,cargo[i].g]));
 const hooks=scene.userData.recovery518={sites,stand,transom,beacon,boat:ships?.boat,gear,flag};
 // Convert rig offsets once. The stern platform, whitewater and wheelhouse
 // will rock as one rigid unit without jittering the navigation targets.
 const moored=ships?.redBoat;
 const offset=part=>part.position.clone().sub(moored.position)
  .applyAxisAngle(new T.Vector3(0,1,0),-moored.rotation.y);
 const hullOffset=moored&&offset(ships.boat),rackOffset=moored&&offset(transom);
 if(moored){
  for(const part of [moored,transom,ships.boat])part.rotation.reorder('YXZ')
 }
 const attach=(part,p)=>{
  part.position.copy(p).applyQuaternion(moored.quaternion).add(moored.position);
  part.quaternion.copy(moored.quaternion)
 };
 let wreck,garden;
 let active='',riding=false,equipment=null,episode=null,awaiting=false;
 const needsShip=()=>sailing.includes(active),rejoin=()=>needsShip()&&!riding;
 const suit=()=>salvage.includes(active)||active==='stow'||awaiting;
 function startDive(){
  if(episode||awaiting||active!=='scuba'||!player.model||near()?.id!=='scuba')return;
  return episode=boarding(env,transom,ok=>{episode=null;awaiting=ok})
 }
 function settleDive(){awaiting=false}
 function target(){return sites[rejoin()?'slip':active]}
 function outbound(){return riding&&active==='offshore'&&m.z<sites.port.z-3.35}
 function near(){
  const t=target();if(!t||inside())return;
  const id=rejoin()?'slip':active;
  if(id==='logbook'||id==='debrief')return;
  if(id==='slip'){
   if(sea.wet||gap(t,m)>2.17)return
  }else if(riding){
   if(gap(t,m)>3.35)return
  }else if(!sea.swim()||gap(t,m)>2.42||Math.abs(sea.depth-t.depth)>(t.depth?1.47:.47))return;
  return {surf:true,id,label:t.desc,name:t.desc}
 }
 const sailPath=waterPlanner24(sailLane24,1.6);
 let outboundLeg;
 function goal(){
  const to=target();if(!to)return;
  let aim,hint=to.desc;
  if(riding){
   // The larger hull cannot use the swimmer shortcuts. Rejoining at the
   // landing passes the first pennant, then continues out to the objective.
   const leg=outbound(),path24=sailPath(m,leg?sites.port:to);
   if(leg){
    outboundLeg??=sailPath(sites.port,sites.offshore);
    hint='Follow the pennants out past the surf'
   }
   const path=leg?[...path24,...outboundLeg]:path24;
   let meters24=0,prev=m;
   for(const p of path){meters24+=gap(prev,p);prev=p}
   aim={...(path[0]||to),path24:[wet24(m),...path],meters24}
  }else{
   const swimming=sea.wet&&!sea.lower;
   aim=direct(m,'voyage '+active,to.x,to.z,true,swimming,to.depth);
   hint=aim.hint||hint;
   if(swimming&&swimStops.includes(active)){
    if(to.depth){
     const delta=to.depth-sea.depth;
     hint=(delta>1.47?'Dive':delta< -1.47?'Rise':to.desc)+' · '+sea.depth.toFixed(1)+' / '+to.depth.toFixed(1)+' m deep'
    }else if(sea.depth>.47)hint='Rise beside the red boat'
   }
  }
  return {...to,hint,aim,angle:bearing148(cam,m,aim),meters:Math.round(aim.meters24??gap(m,to)),label:to.desc}
 }
 // Align the last push with the exact route heading used on commit.
 function departure(){
  const t=active==='moor'?sites.moor:active==='cargo'?sites.cargo:sites.port;
  return Math.atan2(t.x-launch.x,t.z-launch.z)
 }
 const rig=sail25(env,dry,departure);
 function pose25(a,pose,time){
  if(!a.model)return;
  const data=a.model.group.userData;
  if(pose==='sail'){
   peer(a,pose,time);
   data.sail25=boats.get(a).helm()
  }else if(a===player){
   data.sail25=rig.pose();
   if(data.sail25)data.drawn25=rig.frame;else if(data.drawn25===rig.frame)data.drawn25=null
  }else data.sail25=null
 }
 function launchShip(){
  if(!needsShip()||riding||inside()||sea.wet||gap(m,slip)>2.32)return false;
  riding=true;m.x=launch.x;m.z=launch.z;m.y=0;
  m.yaw=Math.atan2(sin(departure()),-cos(departure()));player.face=m.yaw;face(m.yaw);
  if(!rig.active)audio.splash?.();
  if(dry)dry.visible=false;
  rig.settle();
  env.refresh?.();changed();return true
 }
 function set(stage){
  if(active===stage)return;
  const was=active;active=stage;
  if(riding&&!needsShip()){
   riding=false;Object.assign(m,{x:slip.x,y:0,z:slip.z,yaw:-.29});
   player.face=m.yaw;face(m.yaw);audio.cue?.('land');if(dry)dry.visible=true;
   env.refresh?.();changed()
  }else if(was==='slip'&&active==='port')launchShip();
  else if(riding||suit()||active==='debrief')audio.cue?.('accent')
 }
 function move(p,dx,dz){
  if(!riding)return;
  // Keep the hull off both the round dock and the patrol channel. Slide
  // along obstructions instead of sticking the rudder against a corner.
  const segments=Math.ceil(Math.hypot(dx,dz)/.09);
  if(segments>128||!segments)return;
  for(let n=0;n<segments;n++){
   p.x=clamp(p.x+dx/segments,40,87);
   p.z=clamp(p.z+dz/segments,63.1,205);
   for(const [x,z,X,Z,r] of sailingObstacles){
    const u=clamp(((p.x-x)*(X-x)+(p.z-z)*(Z-z))/((X-x)**2+(Z-z)**2||1),0,1);
    const a=p.x-x-(X-x)*u,b=p.z-z-(Z-z)*u,d=Math.hypot(a,b);
    if(d<r&&d>.0001){p.x+=a*(r/d-1);p.z+=b*(r/d-1)}
   }
  }
 }
 function remove(a){const vessel=boats.get(a);if(vessel){dispose(vessel.deck);boats.delete(a)}}
 function peer(a,stage,t){
  if(stage!=='sail')return remove(a);
  if(!boats.has(a))boats.set(a,skiff(a));
  boats.get(a).animate(t)
 }
 function unmount(){
  if(!equipment)return;
  equipment.remove();equipment=null
 }
 function tick(t){
  root.visible=!inside();
  peer(player,riding?'sail':'',t);
  const clock=roomTime518()%86400;
  if(moored){
   for(const s of ships.floaters)floatPose(s,clock,s.position.x,s.position.z,-.9,.71);
   floatPose(ships.house,clock,ships.house.position.x,ships.house.position.z,0,.414);
   floatPose(moored,clock,missionSea.recovery.x,missionSea.recovery.z,0,.32);
   attach(ships.boat,hullOffset);attach(transom,rackOffset);
   ships.markers(clock)
  }
  floatPose(beacon,clock,tower.x,tower.z,0,.161);
  const nearGarden=sea.depth>.32&&Math.abs(m.x-flags[0][0])<23&&Math.abs(m.z-flags[0][1])<23;
  if(!garden&&nearGarden)garden=diveGarden(root);
  if(garden)garden.visible=nearGarden;
  if((suit()||episode)&&sea.swim()&&player.model){
   if(equipment?.a!==player.model){unmount();equipment=scuba(player.model)}
   const age=player.model.group.userData.divePrep;
   player.model.group.userData.diveKit=age==null||age>=4.71;
   equipment.update(age)
  }else unmount();
  const nearBottom=sea.depth>.32&&Math.abs(m.x-missionSea.wreck[0])<35&&Math.abs(m.z-missionSea.wreck[1])<34;
  if(!wreck&&nearBottom)wreck=hooks.wreck=diveFloor(root);
  if(wreck)wreck.visible=nearBottom;
  recovery25(cargo,salvage.indexOf(active),active,player.model,t,transom);
  const key=env.guideKey?.();
  const p=outbound()?sites.port:target(),nav=env.navigation!==false&&!env.touring?.()&&(!key||key==='surfer');
  flag.visible=!!(p&&riding&&nav);
  if(flag.visible){
   flag.position.set(p.x,.018,p.z);
   flag.rotation.set(0,Math.atan2(cam.position.x-p.x,cam.position.z-p.z),0,'YXZ');
   floatPose(flag,clock,p.x,p.z,.018,.84)
  }
  arrow.visible=!!(p&&nav&&!episode&&!rig.active);
  if(!arrow.visible)return;
  const deep=p.depth>0&&sea.depth>.3;
  arrow.position.set(p.x,riding?2.82:deep?-p.depth+.43:p===slip?2.34:p===boat?1.93:active==='debrief'?5.85:active==='logbook'?4.02:1.35,p.z);
  arrow.position.y+=.09*sin(2.56*t);
  faceMarker(arrow,cam,.584,26,deep?38:52)
 }
 return {near,goal,set,startDive,settleDive,pose25,frame25:rig.camera,settleSail25:rig.settle,get cinematic25(){return rig.active},get episode(){return episode},resume:launchShip,move,peer,remove,tick,get rejoin(){return rejoin()},get riding(){return riding},get inMission(){return !!sites[active]},get gear(){return suit()},dispose(){if(scene.userData.sail25===rig)delete scene.userData.sail25;if(scene.userData.recovery518===hooks)delete scene.userData.recovery518;unmount();for(const a of boats.keys())remove(a);dispose(root)}}
}
