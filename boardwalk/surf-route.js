import {lookout689 as post689} from './rescue-layout689.js';
import {missionSea} from './ocean-layout.js';
import {wet24} from './mission-route24.js';
import {instructor,meetKai,loanBoard,rackApproach,atSchool} from './school-layout.js';
import {expedition} from './voyage5163.js?v=2612271115';
import {patrol515} from './patrol515.js?v=2612271115';
import {freeSea,onSea} from './seas.js?v=2612271115';
// The rack and red-and-white launch are part of the original coast. Route
// to the open side of each prop rather than walking into its collision box.
import * as T from './three.js?v=18a1fb25';
import {directions,bearing148} from './directions.js?v=2612271115';
import * as street from './land.js?v=2612271115';
import {surfer} from './surfer.js?v=2612271115';
export const rack=loanBoard,npc=instructor,launch={x:72,z:59.65},boat=missionSea.recovery,compass=missionSea.compass;
const launchZ=60.36,dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const clip=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));


// A flared stretch of open water between the beached dinghy and the hull.
// There are no jumps or ground collision checks in the water.
export function seaFloor(x,z){
 if(onSea(x,z)||x>=45.2&&x<=83.5&&z>=59.25&&z<=compass.z+1)return [0,'water']
}
export const waterPose=pose=>pose==='sail'||pose==='ski'||pose==='surfboard'||pose==='kayak'||pose==='rescue'||pose==='swim'||pose==='paddle';
export function surfRoute(env){
 const {m,cam,blocked,inside,face,audio,changed}=env;
 const lights=missionSea.lights;
 const art=surfer({...env,rack,npc,launch,boat,compass,lights});
 const direct=directions(street);
 const patrol=patrol515(env);
 let stage='idle',afloat=false,welcomed=false,lastHello=-100,landed=false,ashore=false;
 const mast={x:74.7,z:58.8},mack={x:post689.approach[0],z:post689.approach[1]};
 let hailed=false,lastHail=-120;
 const beacon=()=>['lamp1','lamp2','lamp3'].indexOf(stage);
 const riding=()=>stage==='paddle'||beacon()>=0;
 const landing=()=>stage==='swim'||stage==='sail_home';
 const carrying=()=>stage==='carry'||stage==='rescue_carry';
 let pendingBoard=null;
 // Keep RPC stage names separate from the visible equipment. The compass
 // and buoy runs both bring the same board all the way back to their NPC.
 const holding=()=>carrying()||stage==='return'||stage==='report'||landing()&&!afloat||
  (pendingBoard==='take'||pendingBoard==='take_lights')&&taking()||riding()&&!afloat;
 const taking=()=>stage==='accepted'||stage==='rescue';
 const target=()=>lights[beacon()]||compass;
 const canWade=()=>!afloat&&!riding()&&!landing()&&!carrying()&&!voyage.riding;
 const sea=freeSea(env,canWade,()=>[]);
 const voyage=expedition(env,sea,direct);
 function focus(p){
  const a=Math.atan2(p.x-m.x,m.z-p.z);
  m.yaw=a;face(a)
 }
 function pushOff(){
  if(inside()||!riding()||afloat||sea.wet||!atLaunch())return false;
  afloat=true;ashore=false;
  m.z=Math.max(m.z,launchZ);m.y=0;focus(target());changed();audio.cue?.('land');return true
 }
 function atLaunch(){return Math.abs(m.x-launch.x)<=2.65&&m.z>=58.9&&m.z<=60.16}
 function set(next){
  patrol.set(next);
  if(next===stage)return;
  const hadBoard=carrying();stage=next;voyage.set(next);
  if(riding()&&hadBoard&&pushOff())return;
  if(afloat&&(landing()||beacon()>=0)){
   focus(landing()?launch:target());audio.cue?.('accent')
  }
  // A stage refresh from another tab must not strand a player off the land mesh.
  if(!riding()&&!landing()&&afloat&&m.z<=60.15)afloat=false;
  if(!landing()){ashore=false;landed=false}
  changed()
 }
 function advance(p,dx,dz){
  if(voyage.riding)return voyage.move(p,dx,dz);
  if(patrol.riding)return;
  if(sea.wet)return sea.move(dx,dz);
  // Briefly settle in the wash while placing or lifting the lesson board.
  const h=env.player.model?.group.userData.lessonTransfer?.hand61;
  if(h>0&&h<1){
   const pace=1-.98*Math.min(1,Math.min(h,1-h)*6);
   dx*=pace;dz*=pace
  }
  const toward=riding();
  // Open the rescue channel past the old swim lane. The near edge
  // narrows towards the launch. Stay clear of the red boat and dinghy.
  const relay=beacon()>=0||stage==='sail_home';
  const z=clip(p.z+dz,59.5,relay?107:compass.z+.81);

  const left=relay?Math.max(41,70-(z-60)*1.42):Math.max(51,70-(z-60)*.7);
  const right=Math.min(73,73-(z-60)*.13);
  let x=clip(p.x+dx,left,right);
  let nextZ=toward&&p.z>=launchZ?Math.max(z,launchZ):z;
  for(let i=beacon();i>=0&&i<lights.length;i++){
   const b=lights[i];
   // Slide round the mooring. Stop close enough to reach the switch.
   const ax=x-b.x,az=nextZ-b.z,d=Math.hypot(ax,az);
   if(d<1.18&&d>.0001){x=b.x+1.18*ax/d;nextZ=b.z+1.18*az/d}
  }
  p.x=x;p.z=nextZ;
  if(!toward&&z<=60.08){
   afloat=false;ashore=true;audio.cue?.('land');changed()
  }
 }
 function near(){
  if(inside())return null;
  const job=voyage.near();if(job||voyage.riding)return job||null;
  const offer=patrol.near();
  if(patrol.riding)return offer;
  if(sea.wet)return null;
  if(offer)return offer;
  const choice=(id,label)=>({id,label,name:label,surf:true});
  if(afloat){
   if(beacon()>=0&&dist(m,target())<2.65)return choice(stage,'Light buoy '+(beacon()+1));
   return stage==='paddle'&&dist(m,compass)<2.7?choice('boat','Grab compass'):null
  }
  if(taking()&&dist(m,rack)<2.12)return choice('rack','Take surfboard');
  if((carrying()||riding())&&atLaunch())return choice('launch','Launch board');
  if(stage==='mend'&&dist(m,mast)<2.45)return choice('sailboat','Patch the sail');
  if(patrol.atMack(2.6))return choice('mack','Talk to Mack');
  if(atSchool(m))return null;
  if(dist(m,npc)<2.6)return choice('surfer',stage==='return'?'Give compass':stage==='mended'?'Show the repair':'Talk to Kai');
  return null
 }
 function goal(){
  if(inside())return null;
  const trip=voyage.goal();if(trip)return trip;
  let to={x:meetKai[0],z:meetKai[1]},label='Kai by the surfboards';
  const swimming=sea.wet&&!sea.lower;
  if(['lights','report','rescued','patrol','saved','hero','atv','kit','drive','ski','swimmer','dock'].includes(stage)){
   const route=patrol.goal(swimming);if(route)return route
  }
  if(['lights','report','rescued','patrol','saved','hero'].includes(stage)){to=mack;label='Mack · Lifeguard station'}
  if(stage==='mend'){to=mast;label='Patch the sailboat at the waterline'}
  if(taking()){to=rackApproach;label='Surfboard rack'}
  if(carrying()||riding()||landing()||afloat){to=launch;label='Beach launch'}
  if(riding()&&afloat){to=target();label=beacon()<0?'Compass by the red boat':'Rescue buoy '+(beacon()+1)+' of 3'}
  // Kai’s board follows a convex, marked launch channel, distinct from
  // the swimmer mask. Approach each switch until it activates.
  const dest=afloat?{...to,path24:[wet24(m),wet24(to)]}:direct(m,stage+label,to.x,to.z,canWade(),swimming);
  return {...to,label,hint:dest.hint||label,aim:dest,angle:bearing148(cam,m,dest),meters:Math.round(dest.meters24??dist(m,to))}
 }
 function tick(t,dt){
  patrol.tick(t,dt);voyage.tick(t);
  audio.engine516?.(inside()?null:patrol.vehicle,patrol.velocity/Math.max(1,patrol.speed),patrol.state);
  const here=!inside(),d=dist(m,npc);
  const gap=patrol.atMack(3.75)?0:patrol.atMack(5)?4:6;
  if(!here||gap>5)hailed=false;
  if(here&&!blocked()&&!hailed&&gap<3.75&&t-lastHail>6&&!patrol.riding){
   const cue=api.greet?.('mack');
   if(cue){hailed=true;lastHail=t;audio.mack?.((cue.voice||'').replace(/^mack-/,''))}
  }
  if(!here||d>5)welcomed=false;
  if(here&&!blocked()&&!welcomed&&d<3.3&&t-lastHello>2.5){
   // Never guess which quest a returning player is on before the RPC arrives.
   const cue=api.greet?.('kai');
   if(cue){welcomed=true;lastHello=t;audio.kai?.(cue.voice,cue.greeting)}
  }
  // Normal returns become ashore in advance(). Also finish on reaching
  // the launch after a refresh mid-return, without a second interaction.
  if(here&&landing()&&!afloat&&!landed&&atLaunch())ashore=true;
  if(here&&ashore&&!landed&&landing()&&!blocked()&&api.landed){
   landed=true;api.landed?.()
  }
  const pose=!here?'idle':voyage.inMission||stage==='voyager'||stage==='diver'?'done':api.rejoin||carrying()?'carry':taking()?'accepted':
   landing()&&!afloat?(ashore?'return':'shore'):beacon()>=0||stage==='sail_home'?'paddle':
   ['report','lights','rescued','atv','kit','drive','patrol','ski','swimmer','dock','saved','hero','sailed'].includes(stage)?'done':stage==='done'?'idle':stage;
  const progress=here&&!env.touring?.()&&beacon()>=0&&afloat?beacon():stage==='sail_home'&&afloat?3:-1;
  art.tick(t,dt,pose,progress,!!env.touring?.(),sea.wet&&!sea.wading&&sea.depth<.45,api.sailFixed515?'sailed':stage,voyage.riding,api.pose,stage,pendingBoard)
 }
 const api={set,near,goal,tick,set boardPending25(v){pendingBoard=v||null},set navigation(v){env.navigation=!!v;art.navigation=!!v},advance,sea,patrol,voyage,relaunch:pushOff,resume:pushOff,
  get rejoin(){return riding()&&!afloat},get stage(){return stage},
  get wet(){return voyage.riding||patrol.riding||afloat||sea.wet},
  get pose(){
   if(inside())return 'idle';
   if(voyage.riding)return 'sail';
   if(patrol.pose)return patrol.pose;
   if(afloat)return 'paddle';
   if(holding()&&(!sea.wet||sea.lower))return 'carry';
   return sea.wet?sea.wading?'wade':'swim':'idle'
  },
  peer(a,s,t,dt){voyage.peer(a,s,t);art.peer?.(a,s,t);patrol.peer(a,s,t,dt)},remove(a){voyage.remove(a);art.remove?.(a);patrol.remove(a)},dispose(){voyage.dispose();patrol.dispose();art.dispose()}
 };
 return api
}
