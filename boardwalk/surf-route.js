import {freeSea,onSea} from './seas.js?v=14bd4bd3';
// The rack and red-and-white launch are part of the original coast. Route
// to the open side of each prop rather than walking into its collision box.
import * as T from './three.js?v=18a1fb25';
import {directions,bearing148} from './directions.js?v=14bd4bd3';
import * as street from './land.js?v=14bd4bd3';
import {surfer} from './surfer.js?v=dda5d428';
export const rack={x:39.635,z:12.5},npc={x:37,z:12.25},launch={x:49,z:32.65},boat={x:57,z:59},compass={x:54.8,z:51.1};
const launchZ=33.36,dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const clip=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));

const swimLine=z=>Math.max(0,z-33)*.318+49;
// A flared stretch of open water between the beached dinghy and the hull.
// There are no jumps or ground collision checks in the water.
export function seaFloor(x,z){
 if(onSea(x,z)||x>=45.2&&x<=63.5&&z>=32.25&&z<=51.58)return [0,'water']
}
export const waterPose=pose=>pose==='swim'||pose==='paddle';
export function surfRoute(env){
 const {m,cam,blocked,inside,face,audio,changed}=env;
 const lights=[{x:43.2,z:40},{x:61.8,z:43.8},{x:49.5,z:52.75}];
 const art=surfer({...env,rack,npc,launch,boat,compass,lights});
 const direct=directions(street);
 let stage='idle',afloat=false,welcomed=false,lastHello=-100,landed=false,ashore=false;
 const beacon=()=>['lamp1','lamp2','lamp3'].indexOf(stage);
 const riding=()=>stage==='paddle'||beacon()>=0;
 const landing=()=>stage==='swim'||stage==='sail_home';
 const carrying=()=>stage==='carry'||stage==='rescue_carry';
 const taking=()=>stage==='accepted'||stage==='rescue';
 const target=()=>lights[beacon()]||compass;
 const sea=freeSea(env,()=>!afloat&&!riding()&&!landing()&&!carrying(),()=>stage==='rescue'||stage==='report'?lights:[]);
 function focus(p){
  const a=Math.atan2(p.x-m.x,m.z-p.z);
  m.yaw=a;face(a)
 }
 function pushOff(){
  if(inside()||!riding()||afloat||sea.wet||!atLaunch())return false;
  afloat=true;ashore=false;
  m.z=Math.max(m.z,launchZ);m.y=0;focus(target());changed();audio.cue?.('land');return true
 }
 function atLaunch(){return Math.abs(m.x-launch.x)<=2.65&&m.z>=31.9&&m.z<=33.16}
 function set(next){
  if(next===stage)return;
  const hadBoard=carrying();stage=next;
  if(riding()&&hadBoard&&pushOff())return;
  if(afloat&&(landing()||beacon()>=0)){
   focus(landing()?launch:target());audio.cue?.('accent')
  }
  // A stage refresh from another tab must not strand a player off the land mesh.
  if(!riding()&&!landing()&&afloat&&m.z<=33.15)afloat=false;
  if(!landing()){ashore=false;landed=false}
  changed()
 }
 function advance(p,dx,dz){
  if(sea.wet)return sea.move(dx,dz);
  const toward=riding();
  // Open the rescue channel past the old swim lane. The near edge
  // narrows towards the launch. Stay clear of the red boat and dinghy.
  const relay=beacon()>=0||stage==='sail_home';
  const z=clip(p.z+dz,32.5,relay?54.25:51.4);
  const center=swimLine(z),radius=3.1+Math.min(4.4,(z-32)*.45);
  const left=relay?Math.max(41.25,46.35-(z-33)*1.35,41.25+Math.max(0,z-50)*1.05):Math.max(45.8,center-radius);
  const right=relay?Math.min(64.4,51.65+(z-33)*1.65,64.4-Math.max(0,z-47.9)*2.4):Math.min(63,center+radius);
  let x=clip(p.x+dx,left,right);
  let nextZ=toward&&p.z>=launchZ?Math.max(z,launchZ):z;
  if(beacon()>=0||stage==='sail_home')for(const b of lights){
   // Slide round the mooring. Stop close enough to reach the switch.
   const ax=x-b.x,az=nextZ-b.z,d=Math.hypot(ax,az);
   if(d<1.18&&d>.0001){x=b.x+1.18*ax/d;nextZ=b.z+1.18*az/d}
  }
  p.x=x;p.z=nextZ;
  if(!toward&&z<=33.08){
   afloat=false;ashore=true;audio.cue?.('land');changed()
  }
 }
 function near(){
  if(inside()||sea.wet)return null;
  const choice=(id,label)=>({id,label,name:label,surf:true});
  if(afloat){
   if(beacon()>=0&&dist(m,target())<2.65)return choice(stage,'Light buoy '+(beacon()+1));
   return stage==='paddle'&&dist(m,compass)<2.7?choice('boat','Grab compass'):null
  }
  if(taking()&&dist(m,rack)<2.12)return choice('rack','Take surfboard');
  if((carrying()||riding())&&atLaunch())return choice('launch','Launch board');
  if(landing()&&(atLaunch()||ashore))return choice('shore','Step ashore');
  if(dist(m,npc)<2.6)return choice('surfer',stage==='return'?'Give compass':stage==='report'?'Report to Kai':'Talk to Kai');
  return null
 }
 function goal(){
  if(inside())return null;
  let to={x:36.18,z:11.86},label='Kai by the surfboards';
  if(taking()){to={x:39.4,z:m.z>12.5?13.6:11.38};label='Surfboard rack'}
  if(carrying()||riding()||landing()||afloat){to=launch;label='Beach launch'}
  if(riding()&&afloat){to=target();label=beacon()<0?'Compass by the red boat':'Rescue buoy '+(beacon()+1)+' of 3'}
  const dest=sea.wet?{x:m.x<0?-20:20,z:32,hint:"Swim around the pier to shore"}:afloat?to:direct(m,stage+label,to.x,to.z);
  return {...to,label,hint:dest.hint||label,aim:dest,angle:bearing148(cam,m,dest),meters:Math.round(dist(m,to))}
 }
 function tick(t,dt){
  const here=!inside(),d=dist(m,npc);
  if(!here||d>5)welcomed=false;
  if(here&&!blocked()&&!welcomed&&d<3.3&&t-lastHello>2.5){
   // Never guess which quest a returning player is on before the RPC arrives.
   const cue=api.greet?.();
   if(cue){welcomed=true;lastHello=t;audio.kai?.(cue.voice,cue.greeting)}
  }
  if(here&&ashore&&!landed&&landing()&&!blocked()){
   landed=true;api.landed?.()
  }
  const pose=!here?'idle':api.rejoin||carrying()?'carry':taking()?'accepted':
   landing()&&!afloat?(ashore?'return':'shore'):beacon()>=0||stage==='sail_home'?'paddle':
   stage==='rescued'?'done':stage==='done'?'idle':stage==='report'?'return':stage;
  const progress=env.touring?.()?0:!here?-1:beacon()>=0?beacon():
   ['rescue','rescue_carry'].includes(stage)?0:['sail_home','report','rescued'].includes(stage)?3:-1;
  art.tick(t,dt,pose,progress,!!env.touring?.(),sea.wet)
 }
 const api={set,near,goal,tick,advance,sea,relaunch:pushOff,resume:pushOff,
  get rejoin(){return riding()&&!afloat},get stage(){return stage},
  get wet(){return afloat||sea.wet},get pose(){return inside()?'idle':sea.wet?'swim':afloat?riding()||stage==='sail_home'?'paddle':'swim':carrying()||this.rejoin?'carry':'idle'},
  peer:(a,s,t)=>art.peer?.(a,s,t),remove:a=>art.remove?.(a),dispose:()=>art.dispose()
 };
 return api
}
