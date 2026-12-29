import {support} from './land.js?v=2612271115';
import {inside673} from './cannon-zone673.js';

// The Worker decides whether a burst hit and owns the 30-second immunity.
// Locally this layer only plays confirmed impacts. It never originates a
// punch, disables a wallet, or starts the pursuing visitor state machine.
const recovery=4020;
function walker(g){
 return g?.superPunch668===true&&g.route&&g.placed&&g.model&&g.s>=.87&&
  !g.bench&&!g.ball&&!g.busy25&&!g.motion?.seat&&!g.punchWindup&&
  !g.nudge25&&!g.punchReturn667&&!(g.task>0)&&!(g.duck>.15)
}
export function sprayPoint673(x,z){
 const level=support(x,z)?.[0];
 const y=Number.isFinite(level)?Math.max(-.42,Math.min(4.5,level)):0;
 return {x,z,y:y+.85}
}
export function soaked673({player,meId,others,ambient,signal,cancelAction}){
 const falls=new Map();
 const crowd=ambient.sprayWalkers673;
 function targets(side){
  const list=[];
  if(signal.aborted)return list;
  for(let slot=0;slot<crowd.length;slot++){
   const g=crowd[slot];
   if(!walker(g)||!g.root.visible)continue;
   const {x,y,z}=g.root.position;
   if(y<=4.5&&y>=-.42&&inside673(side,x,z))list.push({slot,x,z})
  }
  return list
 }
 function hit({id,slot,x,z,side}){
  if(signal.aborted||!inside673(side,x,z))return false;
  const len=Math.hypot(x-2.4*side,z-29);
  const dx=len<.0001?side:(x-2.4*side)/len,dz=len<.0001?0:(z-29)/len;
  const at=Date.now();
  if(id!=null&&id!==''){
   const actor=String(id)===meId?player:others.get(String(id));
   if(!actor||actor.removed||actor.punchCatch672||actor.punchRecoil669)return false;
   if(actor===player)cancelAction();
   actor.punchRecoil669={at,dx,dz,wet:false,place:0,water673:true};
   return true
  }
  if(!Number.isInteger(slot)||slot<0||slot>=crowd.length)return false;
  const g=crowd[slot];
  if(!walker(g))return false;
  const q=g.root.position;
  // Older itineraries may be at a different stop on a spectator's client.
  // Do not drag walkers across two different levels of the pier.
  const y=support(x,z,q.y)?.[0];
  if(!Number.isFinite(y)||Math.abs(q.y-y)>.48||Math.hypot(q.x-x,q.z-z)>3.2)return false;
  // Other clients may have stepped around a passerby on a different side.
  // Reconcile all interpolation samples at the server-confirmed sand spot.
  for(const v of [g.root.position,g.position,g.previous,g.src,g.dest,g.last])v?.set(x,y,z);
  const s=Math.sin(g.heading),c=Math.cos(g.heading);
  const pose={age:0,retaliation:true,forward:dx*s+dz*c,side:dx*c-dz*s};
  g.speed=g.vx=g.vz=0;
  g.punchWindup=true;g.nudge25=pose;
  if(g.motion)g.motion.nudge25=pose;
  if(g.model.group)g.model.group.userData.nudge25=pose;
  falls.set(g,{at,pose});
  return true
 }
 function tick(){
  const now=Date.now();
  for(const [g,{pose,at}] of falls){
   pose.age=Math.max(0,now-at)/1000;
   if(!signal.aborted&&now-at<recovery&&g.nudge25===pose)continue;
   if(g.nudge25===pose){delete g.nudge25;delete g.punchWindup}
   if(g.motion?.nudge25===pose)delete g.motion.nudge25;
   if(g.model?.group?.userData.nudge25===pose)delete g.model.group.userData.nudge25;
   falls.delete(g)
  }
 }
 signal.addEventListener('abort',tick,{once:true});
 return {targets,hit,tick}
}
