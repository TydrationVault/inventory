// Shared transfer boundary. All landing coordinates come from simulation,
// never from an untrusted client endpoint.
import {planArc,axes,world,onDeck,walkOff,calm,sampleArc,safeSegment,ladderReady} from './cruiser-arc52.js';
export const handoff={u:-.657,v:-3.198,z:-4.07,ms:1800};
export const offerLadder=r=>ladderReady(r)&&Math.abs(r.u-handoff.u)<.15&&Math.abs(r.v-handoff.v)<.096;
export const busyText='Ladder in use';
export const arrival=(b,x,z)=>{
 const c=Math.cos(b.yaw),s=Math.sin(b.yaw);
 return {u:(x-b.x)*c-(z-b.z)*s,v:(x-b.x)*s+(z-b.z)*c}
};
export function sternWater(b,open,from){
 if(!calm(b)||typeof open!=='function')return null;
 const l=handoff;
 const clear=(u,v)=>{
  if(!Number.isFinite(u+v)||Math.hypot(u,v)>5.4||Math.hypot(u-l.u,v-l.z)>.96||v>=-3.6)return false;
  for(let j=0;j<=10;j++){
   const p=world(b,l.u+(u-l.u)*j/10,-3.73+(v+3.73)*j/10);
   if(!(p.z>62&&open(p.x,p.z,b)))return false
  }
  return true
 };
 if(from){
  const {u,v}=arrival(b,from.x,from.z);
  return clear(u,v)?{u,v}:null
 }
 for(const off of [0,-.21,.21,-.38,.38])if(clear(l.u+off,l.z))return {u:l.u+off,v:l.z};
 return null
}
// Relative-velocity request. No separate device-dependent commands.
export function deckIntent(b,r,x,z,yaw,jump){
 if(!calm(b)||r?.seat!==-1||![x,z,yaw].every(Number.isFinite))return null;
 const q=axes(b,x,z,yaw),n=Math.max(1,Math.hypot(x,z));
 const d={du:q.du/n,dv:q.dv/n};
 if(jump)return {...d,kind:'jump'};
 if(walkOff(r,d))return {...d,kind:'step'};
 return null
}
export function clearanceAt(b,x,z,others,water){
 if(!(Number.isFinite(x+z)&&water(x,z)))return false;
 for(const ship of others){
  if(!ship||ship===b||ship.berth!=null&&ship.berth===b.berth)continue;
  const {u,v}=arrival(ship,x,z);
  if(Math.abs(u)<1.79&&v> -3.97&&v<4.04)return false
 }
 return true
}
// Per-booking runtime for the local authority fixture. Room integration
// must validate the booking, room membership, current movement and seat
// eligibility before dispatch. This module has no account or payment IO.
export function riderAuthority(b,session,open){
 const active=new Map(),recent=new Map(),rest=new Map(),replies=new Map();
 let ladder=null,serial=0;
 const message=(j,t,done=false)=>({...j,elapsed:Math.max(0,Math.min(j.ms,t-j.at)),done});
 const state=t=>[...active.values()].map(j=>message(j,t));
 function remember(rid,seq,reply){
  replies.set(rid,{seq,reply});return reply
 }
 function request(actor,input,t){
  const rid=actor?.id;
  if(!rid||input?.session!==session||!Number.isSafeInteger(input.seq)||input.seq<0||!Number.isFinite(t)||!(b.until>t)||b.ended)return {error:'Ride unavailable'};
  const last=replies.get(rid);
  if(last&&last.seq>=input.seq){
   if(last.seq!==input.seq)return {error:'Ride request expired'};
   const j=active.get(rid)||recent.get(rid);
   return j?.seq===input.seq?{event:message(j,t,!active.has(rid)),duplicate:true}:{...last.reply,duplicate:true}
  }
  const fail=error=>remember(rid,input.seq,{error});
  if(active.has(rid))return {error:'Transfer in progress'};
  const up=input.kind==='up',stairs=up||input.kind==='down';
  if(stairs&&ladder)return fail(busyText);
  if(t<(rest.get(rid)||0))return fail('Please wait a moment');
  const r=b.riders.find(v=>v.id===rid);
  if(!calm(b)||b.kind!=='boat'||b.paying||b.ended||!up&&(!r||r.seat!==-1||!onDeck(r.u,r.v)))return fail('Stand on the deck first');
  let p,water;
  if(stairs){
   if(up){
    const cap=rid===b.owner||b.riders.some(v=>v.id===b.owner)?4:3;
    if(r||!actor.wet||b.riders.length>=cap||!actor.canBoard)return fail('Wait for a free place');
    if(b.riders.some(v=>offerLadder(v)))return fail(busyText);
    water=sternWater(b,open,actor)
   }else{
    if(!offerLadder(r))return fail('Walk to the back ladder');
    water=sternWater(b,open)
   }
   if(!water)return fail('The ladder is blocked');
   if(!up&&b.riders.some(v=>v.id!==rid&&offerLadder(v)))return fail(busyText)
  }else{
   if(!['jump','step'].includes(input.kind))return fail('Choose jump or ladder');
   p=planArc(b,r,input,open);
   if(!p)return fail('No clear water there');
   if(p.wet)water=p.end
  }
  if(p&&ladder&&(offerLadder(r)||p.end.v< -3.06&&p.end.u<-.18))return fail(busyText);
  if(water&&[...active.values()].some(j=>j.water&&Math.hypot(j.water.u-water.u,j.water.v-water.v)<.69))return fail('Wait for clear water');
  if(p&&[...active.values()].some(j=>j.plan&&!j.plan.wet&&!p.wet&&Math.hypot(j.plan.end.u-p.end.u,j.plan.end.v-p.end.v)<.45))return fail('Wait for a clear deck');
  const next=++serial;
  const j={id:session+'/'+next,rider:rid,owner:b.owner,session,serial:next,seq:input.seq,kind:input.kind,at:t,ms:p?p.duration:handoff.ms,
   src:r?{u:r.u,v:r.v,yaw:r.yaw}:null,plan:p,water};
  if(stairs)ladder=rid;
  if(up)b.riders.push({id:rid,seat:-1,u:handoff.u,v:handoff.v,yaw:Math.PI-b.yaw,walk:0});
  else r.walk=0;
  active.set(rid,j);
  return remember(rid,input.seq,{event:message(j,t)})
 }
 function finish(j,t,reason){
  const rid=j.rider,up=j.kind==='up',r=b.riders.find(v=>v.id===rid);
  if(ladder===rid)ladder=null;
  active.delete(rid);rest.set(rid,t+(j.plan?275:2900));
  const wet=!!j.water&&!up;
  let land=null;
  if(reason==='disconnect'){
   b.riders=b.riders.filter(v=>v.id!==rid)
  }else if(r&&wet&&(j.plan?safeSegment(b,j.plan,open):sternWater(b,open,world(b,j.water.u,j.water.v)))){
   const p=world(b,j.water.u,j.water.v);
   land={t:'mobility682',op:'land',x:p.x,y:0,z:p.z,yaw:Math.atan2(b.x-p.x,p.z-b.z),wet:true,transferId:j.id};
   b.riders=b.riders.filter(v=>v.id!==rid)
  }else if(r&&!wet&&j.plan)Object.assign(r,j.plan.end,{walk:0});
  else if(r&&!wet&&up)Object.assign(r,{u:handoff.u,v:handoff.v,walk:0});
  const terminal={...j,land,reason:reason||(!land&&wet?'blocked':'complete')};
  recent.set(rid,terminal);
  return {event:message(terminal,t,true),land}
 }
 function advance(t){
  const list=[];
  for(const j of active.values())if(t>=j.at+j.ms||b.until<=t||b.ended)list.push(finish(j,t,b.until<=t||b.ended?'expiry':null));
  return list
 }
 function disconnect(rid,t){
  const j=active.get(rid);if(!j)return;
  return finish(j,t,'disconnect')
 }
 return {request,state,advance,disconnect,busy:()=>ladder!==null,frozen:()=>active.size!==0,locked:id=>active.has(id)}
}
// Monotone presentation clock. No client compares its wall clock with a
// remote wall clock. Tickets and inventory are outside this module.
export function riderClock(){
 const newest=new Map(),active=new Map(),done=new Set(),played=new Set();
 function read(j,t){
  if(!j||!j.id||!Number.isFinite(j.ms)||j.ms<=0||!Number.isFinite(j.elapsed)||!(j.serial>0)||!j.rider||!j.session)return;
  const key=JSON.stringify([j.session,j.rider]);
  if((newest.get(key)||0)>j.serial||done.has(j.id))return;
  newest.set(key,j.serial);
  const old=active.get(j.rider),known=old?.id===j.id;
  const elapsed=Math.min(j.ms,Math.max(j.elapsed,known?t-old.start:0));
  if(j.done){
   done.add(j.id);
   if(!old||known)active.delete(j.rider);
   if(j.land&&!played.has(j.id)){played.add(j.id);return {end:true,land:j.land}}
   return {end:true}
  }
  const k={...j,start:t-elapsed};active.set(j.rider,k);return k
 }
 function legacy(land){
  const id=land?.transferId;
  if(!id)return land;
  if(done.has(id)||played.has(id)||[...active.values()].some(j=>j.id===id))return;
  played.add(id);done.add(id);return land
 }
 function at(rid,t){
  const v=active.get(rid);if(!v)return;
  const elapsed=Math.max(0,Math.min(v.ms,t-v.start));
  return {...v,elapsed,sample:v.plan?sampleArc(v.plan,elapsed):null}
 }
 return {read,at,legacy,release(rid){const j=active.get(rid);if(j)done.add(j.id);active.delete(rid)},clear(){newest.clear();active.clear();done.clear();played.clear()}}
}
