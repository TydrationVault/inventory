// The rack and red-and-white launch are part of the original coast. Route
// to the open side of each prop rather than walking into its collision box.
import * as T from './three.js?v=18a1fb25';
import {directions} from './directions.js?v=18a1fb25';
import * as street from './land.js?v=7dd02151';
import {surfer} from './surfer.js?v=7dd02151';
export const rack={x:39.635,z:12.5},npc={x:37,z:12.25},launch={x:49,z:32.65},boat={x:57,z:59},compass={x:54.8,z:51.1};
const launchZ=33.36,dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const clip=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));

const swimLine=z=>Math.max(0,z-33)*.318+49;
// A flared stretch of open water between the beached dinghy and the hull.
// There are no jumps or ground collision checks in the water.
export function seaFloor(x,z){
 if(x>=45.2&&x<=63.5&&z>=32.25&&z<=51.58)return [0,'water']
}
export const waterPose=pose=>pose==='swim'||pose==='paddle';
export function surfRoute(env){
 const {m,cam,blocked,inside,face,audio,changed}=env;
 const art=surfer({...env,rack,npc,launch,boat,compass});
 const direct=directions(street);
 let stage='idle',afloat=false,welcomed=false,lastHello=-100,landed=false,ashore=false;
 function focus(p){
  const a=Math.atan2(p.x-m.x,m.z-p.z);
  m.yaw=a;face(a)
 }
 function pushOff(){
  if(inside()||stage!=='paddle'||afloat||!atLaunch())return false;
  afloat=true;ashore=false;
  // Enter at walking pace. Never broadcast a jump across the map.
  m.z=Math.max(m.z,launchZ);m.y=0;focus(compass);changed();audio.cue?.('land');return true
 }
 function atLaunch(){return Math.abs(m.x-launch.x)<=2.65&&m.z>=31.9&&m.z<=33.16}
 function set(next){
  if(next===stage)return;
  const previous=stage;stage=next;
  if(next==='paddle'&&previous==='carry'&&pushOff())return;
  if(next==='swim'&&afloat){focus(launch);audio.cue?.('accent')}
  if(!waterPose(stage)&&afloat){
   // An account update during a swim should never strand a player beyond
   // the land mesh. Keep a swimming pose until the shore is reached.
   if(m.z<=33.15)afloat=false
  }
  if(next!=='swim'){ashore=false;landed=false}
  changed()
 }
 function advance(p,dx,dz){
  const toward=stage==='paddle';
  const z=clip(p.z+dz,32.5,51.4);
  const center=swimLine(z),radius=3.1+Math.min(4.4,(z-32)*.45);
  p.x=clip(p.x+dx,Math.max(45.8,center-radius),Math.min(63,center+radius));
  p.z=toward&&p.z>=launchZ?Math.max(z,launchZ):z;
  if(!toward&&z<=33.08){
   afloat=false;ashore=true;audio.cue?.('land');changed()
  }
 }
 function near(){
  if(inside())return null;
  const choice=(id,label)=>({id,label,name:label,surf:true});
  if(afloat)return stage==='paddle'&&dist(m,compass)<2.7?choice('boat','Grab compass'):null;
  if(stage==='accepted'&&dist(m,rack)<2.12)return choice('rack','Take surfboard');
  if((stage==='carry'||stage==='paddle')&&atLaunch())return choice('launch','Launch board');
  if(stage==='swim'&&(atLaunch()||ashore))return choice('shore','Step ashore');
  if(dist(m,npc)<2.6)return choice('surfer',stage==='return'?'Give compass':'Talk to Kai');
  return null
 }
 function goal(){
  if(inside())return null;
  let to={x:36.18,z:11.86},label='Kai by the surfboards';
  if(stage==='accepted'){to={x:39.4,z:m.z>12.5?13.6:11.38};label='Surfboard rack'}
  if(stage==='carry'||waterPose(stage)||afloat){to=launch;label='Beach launch'}
  if(stage==='paddle'&&afloat){to=compass;label='Compass by the red boat'}
  const dest=afloat?to:direct(m,stage+label,to.x,to.z);
  const v=new T.Vector3(dest.x,1.05,dest.z).applyMatrix4(cam.matrixWorldInverse);
  return {...to,label,hint:dest.hint||label,angle:Math.atan2(v.x,-v.z),meters:Math.round(dist(m,to))}
 }
 function tick(t,dt){
  const here=!inside(),d=dist(m,npc);
  if(!here||d>5)welcomed=false;
  if(here&&!blocked()&&!welcomed&&d<3.3&&t-lastHello>9){
   welcomed=true;lastHello=t;audio.kai?.();api.greet?.()
  }
  if(here&&ashore&&!landed&&stage==='swim'&&!blocked()){
   landed=true;api.landed?.()
  }
  art.tick(t,dt,here?(api.rejoin?'carry':stage==='swim'&&!afloat?(ashore?'return':'shore'):stage):'idle')
 }
 const api={set,near,goal,tick,advance,relaunch:pushOff,resume:pushOff,
  get rejoin(){return stage==='paddle'&&!afloat},get stage(){return stage},
  get wet(){return afloat},get pose(){return inside()?'idle':afloat?stage==='paddle'?'paddle':'swim':stage==='carry'||this.rejoin?'carry':'idle'},
  peer:(a,s,t)=>art.peer?.(a,s,t),remove:a=>art.remove?.(a),dispose:()=>art.dispose()
 };
 return api
}
