import {deckIntent,offerLadder,riderClock,handoff,busyText} from './cruiser-rider52.js';
import {world} from './cruiser-arc52.js';
import {aroundLanding52} from './cruiser-landing52.js';
import {protect737,report737,unwind737,refresh737} from './activity-recovery737.js';
import {cycleFall21} from './cycle-fall21.js';
import {bikeNear682,createCycle682,installCycleStand682,driveCycle22,cycleView22,poseCycle682,dismount683} from './cycle682.js';
import {berths682,cruiser682,drive682,carryHull6812,deck682,deckMove682,seat682,poseBoat682,board682,swimExit682,stern682,ladderNear682,hullPoint682,alignHull682} from './cruiser682.js';

const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
const heading=s=>s.kind==='boat'?Math.PI-s.yaw:s.yaw;
const smoothKeys=['x','y','z','yaw','pitch','lean','steer','lift','trim'];
function motion(s){
 const {x,y,z,yaw,speed,steer,lean,wet,pitch,lift,trim}=s;
 return {x,y,z,yaw,speed,steer,lean,wet,pitch,lift,trim,air:!!s.suspension683?.air}
}
const by=(s,id)=>s?.riders.find(r=>r.id===id);
const spare=s=>[1,2,3].filter(i=>!s.riders.some(r=>r.seat===i));
const names=['Take helm','Co-pilot','Rear right','Rear left'];
const clock=n=>Math.floor(n/60)+':'+String(n%60).padStart(2,'0');
const unit6812=t=>clamp(t,0,1);
const smooth6812=t=>{t=unit6812(t);return t*t*(3-2*t)};
const angle6812=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
function point6812(b,r){
 if(r.seat>=0)return seat682(b,r.seat);
 return {...deck682(b,r.u,r.v),yaw:Math.PI-r.yaw}
}
// The approach, deck walk and descent share this path in reverse for
// reboarding. Keep the wet transfer on the actual ladder through swell.
export function sternTrip682(b,r,swim,water){
 const chair=r.seat>=0;
 const q=point6812(b,r);
 const start=chair?[r.seat%2?.793:-.793,r.seat>=2?-1.92:.018]:[r.u,r.v];
 const route=[start];
 if(Math.abs(start[0])>.02)route.push([0,start[1]]);
 if(start[1]>-3.03)route.push([0,-3.105]);
 route.push([stern682.u,-3.198]);
 let total=0;
 const path=route.map(([u,v],i)=>{
  const prev=route[i-1]||[u,v];
  total+=Math.hypot(u-prev[0],v-prev[1]);
  return {u,v,at:total}
 });
 const settle=chair?545:0,walk=420+total*520,steps=Math.max(2,Math.round(total/.46));
 return {b,swim,startYaw:q.yaw-b.yaw,seat:r.seat,water:{...water},path,steps,total,walk,settle,ms:settle+walk+3130}
}
function walkStern682(a,b,r,j,now){
 const p=j.stern,boat=b||p.b,ladder=stern682;
 const elapsed=clamp(now-j.at,0,p.ms),t=p.swim?elapsed:p.ms-elapsed;
 if(p.only)return rideLadder52(a,boat,p,t/p.ms);
 const seated=p.settle?1-smooth6812(t/p.settle):0;
 const advance=unit6812((t-p.settle)/p.walk);
 const stride=Math.min(1,advance*7,(1-advance)*7);
 const at=(advance<.1?5*advance*advance:advance>.9?.9-5*(1-advance)**2:advance-.05)/.9*p.total;
 // Round off the path only inside the clear centre aisle.
 function sample(q){
  for(let i=1;i<p.path.length;i++){
   const end=p.path[i],start=p.path[i-1];
   if(q<=end.at||i===p.path.length-1){
    const t=unit6812((q-start.at)/Math.max(.001,end.at-start.at));
    return [start.u+(end.u-start.u)*t,start.v+(end.v-start.v)*t]
   }
  }
 }
 const [xa,za]=sample(at),[x0,z0]=sample(at-.27),[x1,z1]=sample(at+.27);
 const corner=Math.min(1,at/.27,(p.total-at)/.27);
 const x=xa+corner*(x1+x0-2*xa)*.14,z=za+corner*(z1+z0-2*za)*.14;
 let yaw=Math.atan2(x1-x0,z1-z0)+(p.swim?0:Math.PI);
 yaw+=angle6812(yaw,p.startYaw)*(1-smooth6812(advance/.18));
 yaw+=angle6812(yaw,0)*smooth6812((advance-.84)/.16);
 const age=unit6812((t-p.settle-p.walk)/3130);
 return rideLadder52(a,boat,p,age,x,z,yaw,stride,seated,at)
}
function rideLadder52(a,boat,p,age,x=handoff.u,z=handoff.v,yaw=0,stride=0,seated=0,at=0){
 const ladder=stern682;
 const hands=smooth6812(age/.14)*(1-smooth6812((age-.88)/.12));
 const out=smooth6812((age-.79)/.21);
 const drop=smooth6812((age-.09)/.80);
 const y=.595*(1-drop)-1.13*drop;
 const back=smooth6812((age-.038)/.225);
 const scale=a.model?.group?.scale.y||1,tall=smooth6812((scale-.686)/.445);
 const targetZ=z-(z+3.855+.154*tall)*back;
 const point=hullPoint682(boat,x-.038*hands,y,targetZ);
 const target=p.water;
 point.x+=(target.x-point.x)*out;point.z+=(target.z-point.z)*out;
 const pivot=a.pivot;
 a.position.set(point.x,point.y,point.z);
 alignHull682(pivot,boat,yaw);
 a.face=Math.PI-boat.yaw-yaw;
 const m=a.model,data=m?.group?.userData;
 if(!data)return;
 const old=data.mount673;
 data.mount673={boatStep:{step:p.steps*Math.PI*at/p.total,stride,seated,stern:true,wheel:p.seat===0,
  ladder:age?{age,hands,y,back,drop,out,x:x-.038*hands,z:targetZ,hardware:ladder}:null}};
 try{m.surf?.('idle',0);m.update(0,0,0)}
 finally{if(old===undefined)delete data.mount673;else data.mount673=old}
}

// Preserve the seat at both ends of a transfer. Walk upright through
// the centre aisle and plant each foot before settling into the chair.
export function transfer6812(a,b,r,j,now){
 if(j.stern)return walkStern682(a,b,r,j,now);
 const p=j.from,q=r?point6812(b,r):{...a.position,yaw:Math.PI-a.face};
 const u=unit6812((now-j.at)/j.ms),out=j.seated,inSeat=r?.seat>=0;
 const start=out?.22:0,stop=inSeat?.78:1;
 const t=smooth6812((u-start)/(stop-start));
 const seated=out?1-smooth6812(u/.27):inSeat?smooth6812((u-.73)/.27):0;
 const stride=Math.sin(Math.PI*t),step=j.steps*Math.PI*t;
 const dx=q.x-p.x,dz=q.z-p.z;
 // Lower into the water feet first. While reboarding, climb to rail
 // height before crossing the gunwale. There is no diving animation.
 const lift=j.swim?smooth6812((t-.59)/.41):j.climb?smooth6812(t/.41):t;
 const rail=(j.swim||j.climb)?.23:.063;
 const aisle=j.via!=null,half=j.split??.5,walk=aisle?Math.min(1,t/half):t,last=aisle?Math.max(0,(t-half)/(1-half)):0;
 const via=aisle?deck682(b||j.hull,0,j.via):q;
 // Step up onto the gunwale and down again between the dock and the deck.
 const over=j.rail==null?0:.36*Math.exp(-(((t-j.rail)/.13)**2));
 a.position.set(p.x+(via.x-p.x)*walk+(q.x-via.x)*last,
  p.y+(q.y-p.y)*lift+over+stride*(rail+.034*Math.abs(Math.sin(step))),
  p.z+(via.z-p.z)*walk+(q.z-via.z)*last);
 let travel=Math.atan2(dx,dz);
 if(aisle){
  travel=Math.atan2(via.x-p.x,via.z-p.z);
  travel+=angle6812(travel,Math.atan2(q.x-via.x,q.z-via.z))*smooth6812((t-half+.12)/.24)
 }
 const yaw=p.yaw+angle6812(p.yaw,travel)*smooth6812(t/.32)+angle6812(travel,q.yaw)*smooth6812((t-.68)/.32);
 a.face=Math.PI-yaw;a.pivot.rotation.set(0,yaw,0,'YXZ');
 const model=a.model,data=model?.group?.userData;if(!data)return;
 const old=data.mount673;
 data.mount673={boatStep:{step,stride,seated,climb:j.climb}};
 try{model.surf?.('idle',0);model.update(0,0,0)}
 finally{if(old===undefined)delete data.mount673;else data.mount673=old}
}
export function mobility682(o){
 const {scene,root,signal,openWin,meId,player,others,m,send,notice}=o;
 const clock52=riderClock();
 let seq52=0,brush52=false,blockedUntil52=0;
 const aboard52=(b)=>!!b?.transfer52?.session;
 const stairs52=(b)=>!!b?.transfer52?.busy;
 function loadTransfers52(b,now,events=b.transfer52?.events,first=false){
  if(!aboard52(b))return;
  for(const e of events||[]){
   if(!e||e.owner!==b.owner||e.session!==b.transfer52.session)continue;
   const j=clock52.read(e,now);
   if(!j)continue;
   if(e.rider===meId&&pending==='transfer52'&&e.seq===seq52)pending='';
   if(j.end){
    // Mark a historical landing as played without moving a rejoining swimmer.
    if(first)continue;
    if(transfers.get(e.rider)?.token52===e.id)transfers.delete(e.rider);
    if(e.rider===meId&&e.reason==='blocked')notice('Landing blocked. You stayed on deck.');
    if(j.land){
     if(e.rider===meId)o.land(j.land);
     if(e.plan&&e.elapsed>=e.ms-.1)o.splash52?.(j.land.x,j.land.z);
    }
    continue
   }
   const stern=j.plan?null:{b,only:true,ms:j.ms,swim:j.kind==='down',
     seat:-1,total:1,steps:0,water:world(b,j.water.u,j.water.v)};
   const known52=transfers.get(j.rider)?.token52===j.id;
   transfers.set(j.rider,{b,at:j.start,ms:j.ms,token52:j.id,swim:j.kind==='down',stern,plan:j.plan});
   if(j.rider===meId&&j.plan?.blocked&&!known52)notice('No safe landing there. Jumping in place.')
  }
 }
 const rides=new Map(),art=new Map(),restoreList=[],transfers=new Map(),falls=new Map();
 function crossing(id,old,b,before,r,now,exit){
  const actor=id===meId?player:others.get(id);
  if(!actor||transfers.get(id)?.token52)return;
  const from=before?point6812(old,before):{...actor.position,yaw:Math.PI-actor.face};
  const q=r?point6812(b,r):exit;
  const distance=q&&Math.hypot(q.x-from.x,q.z-from.z);
  // Desk purchases and expired rentals may teleport between different
  // parts of the map. Never walk across open water to reach the marina.
  if(!(distance<7.6))return;
  const climb=!before&&from.y<.45;
  if(climb)from.y=Math.max(from.y,-.82);
  // The room still chooses seats and handles the active booking.
  // Only an actual ladder approach should enter this transfer, never
  // a marina desk purchase, expiration or dry step onto the dock.
  const wet=!!exit?.wet,hull=wet?old:b,water=wet?exit:from;
  if(!aboard52(hull)&&(wet||climb)&&hull&&(before||r)&&ladderNear682(hull,water.x,water.z)){
   const stern=sternTrip682(hull,before||r,wet,water);
   transfers.set(id,{from,at:now,ms:stern.ms,climb,seated:before?.seat>=0,swim:wet,stern});
   return
  }
  // Keep to the centre aisle. A straight line between a seat and the deck
  // or the dock would pass through the chairs and the console.
  const vessel=b||old,seatV=q=>q?.seat>=0?(q.seat>=2?-1.92:.018):null;
  let via=null,split=.5,rail=null,walk=distance;
  if(!wet&&!climb&&vessel?.kind==='boat'){
   const dry=!before||!r;
   via=dry?-.875:seatV(r)??seatV(before);
   if(via!=null){
    const mid=deck682(vessel,0,via),one=Math.hypot(mid.x-from.x,mid.z-from.z),two=Math.hypot(mid.x-q.x,mid.z-q.z);
    split=clamp(one/Math.max(.01,one+two),.08,.92);walk=one+two;
    if(dry){
     const shore=before?q:from,c=Math.cos(vessel.yaw),d=Math.sin(vessel.yaw);
     const side=Math.abs((shore.x-vessel.x)*c-(shore.z-vessel.z)*d);
     if(side>1.5)rail=before?split+(1-split)*1.33/side:split*(1-1.33/side)
    }
   }
  }else if(r?.seat>=0&&distance>1.8)via=-.875;
  transfers.set(id,{from,at:now,ms:clamp(640+walk*370,860,3000),climb,via,split,rail,hull:vessel,
   seated:before?.seat>=0,swim:!!exit?.wet,steps:Math.max(2,Math.round(walk/.61))})
 }
 installCycleStand682(scene,signal);
 const hulls=berths682.map(()=>cruiser682(scene,signal));
 const boats=()=>berths682.map((p,i)=>[...rides.values()].find(s=>s.berth===i)||{...p,berth:i,speed:0,steer:0});
 const aboard=id=>{for(const s of rides.values())if(by(s,id))return s};
 const own=()=>rides.get(meId),on=()=>aboard(meId),seat=()=>by(on(),meId)?.seat;
 let stopping=false,receiptUntil=0,receiptText="",rearHeading;
 const atDock=s=>s?.kind==='boat'&&Math.hypot(s.x-berths682[s.berth].x,s.z-berths682[s.berth].z)<1.8;
 const parked=(renew=false)=>!!own()&&(!renew||own().until-Date.now()<=60000)&&!on()&&!falls.has(meId)&&!transfers.has(meId)&&o.outside();
 const rearGuest=s=>s?.kind==='bike'&&s.owner===meId&&by(s,meId)?.seat===0&&s.riders.find(r=>r.seat===1);
 let sync=0,wait=0,sent=0,pending='',snap=false,prev='',lastTag='',near=null;
 const busy=()=>!!(on()||falls.has(meId)||transfers.has(meId)||pending==='start'||pending==='board'||pending==='transfer52'||pending==='water'||pending==='park');
 const style=document.createElement('style'),hud=document.createElement('div');
 style.textContent=`
 #bw:has(.mob682[data-active]:not([hidden])) .bw-use{visibility:hidden}
 .mob682{position:absolute;display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:6px;z-index:24;left:50%;transform:translateX(-50%);bottom:calc(96px + env(safe-area-inset-bottom));width:max-content;max-width:min(70%,670px);padding:6px 8px;background:#051e36ed;border:1px solid #80c8db80;border-radius:17px;box-shadow:0 4px 18px #03172c52;color:white;font:700 14px/1.25 system-ui;text-align:center}
 .mob682[hidden]{display:none!important}.mob682 span{padding:0 6px;color:#ffde8c}
 .mob682 button,.mobPick682 button{font:inherit;padding:10px 13px;min-height:42px;border:1px solid #84dbdd77;border-radius:11px;background:#12495f;color:white;cursor:pointer;touch-action:manipulation}
 .mob682 .go,.mobPick682 .gold{color:#092949;background:linear-gradient(#fff1b2,#ffc958);border-color:#ffeaad}
 .mob682 .end{background:#552d40;border-color:#ef99ab99}.mob682 small{flex-basis:100%;color:#c0e3ee;font-size:12px}
 .mob682.prompt{padding:0;border-radius:24px}.mob682.prompt button{border-radius:24px;font-size:16px;padding:12px 22px}
 .mobPick682{display:grid;gap:12px;padding:8px;line-height:1.45}.mobPick682 .price{font-size:23px;color:#ffdb7f}
 @media(max-width:740px),(pointer:coarse){.mob682{top:var(--top18,calc(8px + env(safe-area-inset-top)));bottom:auto;gap:4px;max-width:min(444px,calc(100% - 18px));box-sizing:border-box;font-size:12px;padding:5px}.mob682 button{min-height:44px;padding:7px 9px}.mob682.prompt{top:auto;bottom:32%;max-width:80%} #bw.tidy18:has(.mob682:not([hidden],.prompt)){--mobileRide65:calc(var(--mobH682,61px) / var(--ui63))!important}.mob682 small{font-size:11px}.mob682 span{padding:0 3px}}
 .mob682.ending684{border:2px solid #ffd36e;padding:8px 10px;gap:8px}
 .mob682.ending684 span{font-size:18px;font-variant-numeric:tabular-nums}
 .mob682 .go.renew684{padding:13px 21px;font-size:19px;font-weight:800;min-height:54px;box-shadow:0 2px 10px #ffcb5040}
 .mob682 .charge684{flex-basis:100%;border-radius:10px;background:#104852;color:#fff3ae;font-size:19px;font-weight:800;padding:7px 8px}
 @media(max-width:740px),(pointer:coarse){
  .mob682.ending684{gap:4px;padding:5px}
  .mob682.ending684 span{font-size:14px}
  .mob682 .go.renew684{flex-basis:100%;order:-1;font-size:17px;padding:8px;min-height:46px}
  .mob682 .charge684{font-size:16px;padding:5px}
 }
 `;
 hud.className='mob682';hud.hidden=true;root.append(style,hud);
 const packet=(op,extra={})=>send({t:'mobility682',op,...extra});
 const request=protect737(request737,error=>{
  report737(o,'mobility','request',error);
  if(signal.aborted)return;
  pending='';sync=0;
  notice('Ride interrupted. Checking your rental.')
 });
 async function request737(op,extra,fare){
  if(pending)return;
  const kind=op==='start'?extra.kind:op==='extend'?own()?.kind:
   op==='board'&&extra.owner!==meId?rides.get(extra.owner)?.kind:
   op==='seatMode'&&extra.duo?'bike':null;
  if(kind&&globalThis.BWActivities?.deny(kind,notice))return;
  if(op==='start'||op==='extend'){
   const fee=kind==='bike'?25:100;
   const valid=()=>!signal.aborted&&!pending&&fare.button.isConnected&&
    (op==='extend'?kind===own()?.kind&&own().until-Date.now()<=60000:!own());
   if(!kind||!fare||!await window.bwFare38(kind+(op==='extend'?'_extend':''),fee,kind==='bike'?'E-bike':'Cruiser',notice,{...fare,valid})||!valid())return;
   fare.close()
  }
  pending=op;wait=Date.now()+14500;
  if(!packet(op,extra)){pending='';notice('Reconnect to the Boardwalk to continue.');sync=0}
 }
 function choose(title,details,actions,base=0){
  const panel=document.createElement('div');panel.className='rent673 mobPick682';
  for(const [i,text] of details.entries()){const p=document.createElement('div');p.textContent=text;if(!i)p.className='price';panel.append(p)}
  const win=openWin({title,node:panel});if(!win)return false;
  const priced=[];let price=base;
  function changed(total){
   price=total;
   panel.firstElementChild.textContent=details[0]+(price>base?' · '+(price-base)+' due · '+price+' total':'');
   for(const [b,label] of priced)b.textContent=label+' · Pay '+price+' Tickets'
  }
  [...actions,['Cancel',()=>{}]].forEach(([label,fn],i)=>{
   const b=document.createElement('button');b.textContent=label;
   if(!i){b.className='gold';b.setAttribute('data-primary654','')}
   if(base&&i<actions.length){
    priced.push([b,label]);
    b.onclick=()=>{if(panel.isConnected&&!b.disabled)fn({price,button:b,changed,close:win.close})}
   }else b.onclick=()=>{if(panel.isConnected&&!b.disabled){b.disabled=true;win.close();fn()}};
   panel.append(b)
  });
  if(base)changed(base);
  return true
 }
 function rent(kind){
  if(globalThis.BWActivities?.deny(kind,notice))return true;
  const bike=kind==='bike',fee=bike?25:100;
  return choose(bike?'E-Bike Rentals':'Marina cruiser',[
    fee+' · 5 minutes · Day pass first',
    bike?'Ride the boardwalk or the dirt ATV track. Stop to pick up one free passenger, or ride solo. Park and remount for free. Deep water ends the ride and costs the driver 10 extra tickets. Any penalty the pass cannot cover is due when you confirm your next rental.':
    'Take the helm and bring up to three passengers for free. Stop to walk around, swim or pick up friends. Everyone returns to the marina when the rental ends.',
    'Extend for '+fee+' tickets per 5 minutes. You decide each time.'
  ],bike?[
   ['Two seats',fare=>request('start',{kind,duo:true},fare)],
   ['Ride solo',fare=>request('start',{kind,duo:false},fare)]
  ]:[['Board',fare=>request('start',{kind},fare)]],fee)
 }
 function find(){
  if(on()||transfers.has(meId)||falls.has(meId)||pending||!o.outside())return null;
  const s=own();
  if(!s&&o.ready()){
   let best=null,distance=2.8;
   for(const b of rides.values()){
    if(b.kind!=='bike'||!b.duo||b.riders.length!==1||b.riders[0].seat!==0||b.until<=Date.now()||Math.abs(b.speed)>.8||b.air||b.wet)continue;
    const d=Math.hypot(m.x-b.x,m.y-b.y,m.z-b.z);
    if(d<=distance){best=b;distance=d}
   }
   if(best)return best;
   if(bikeNear682(m))return 'bike'
  }
  if(s?.kind==='bike'&&!s.riders.length&&s.until>Date.now()&&o.ready()&&
     Math.hypot(m.x-s.x,m.y-s.y,m.z-s.z)<=2.8)return 'remount';
  if(!o.ready()&&!o.swimming())return null;
  for(const b of rides.values())if(b.kind==='boat'&&b.until>Date.now()&&(!s||s===b)&&board682(b,m.x,m.z)&&
     (!o.swimming()||ladderNear682(b,m.x,m.z))&&
     (s===b||b.riders.length< (by(b,b.owner)?4:3)&&spare(b).length))return b;
  return null
 }
 function launch52(b,kind,dir={}){
  if(!aboard52(b)||pending||transfers.has(meId))return;
  if((kind==='up'||kind==='down')&&stairs52(b))return notice(busyText);
  request('transfer52',{owner:b.owner,session:b.transfer52.session,seq:++seq52,kind,...dir})
 }
 function ask(){
  if(falls.has(meId)||transfers.has(meId))return true;
  const k=find();
  if(!k)return false;
  if(k==='bike')return rent(k);
  if(k==='remount'){request('board',{owner:meId,seat:0});return true}
  if(k.owner!==meId&&globalThis.BWActivities?.deny(k.kind,notice))return true;
  if(k.kind==='bike'){
   const actions=[['Hop on for free',()=>request('board',{owner:k.owner,seat:1})]];
   if(bikeNear682(m))actions.push(['Rent my own e-bike',()=>rent('bike')]);
   return choose('Ride together',[(others.get(k.owner)?.username||'E-bike')+' · Free passenger seat',
    clock(Math.ceil((k.until-Date.now())/1000))+' left. The driver steers. You can hop off at any time.'],actions)
  }
  if(k.kind==='boat'&&aboard52(k)&&o.swimming()){
   launch52(k,'up');return true
  }
  if(k.owner===meId){request('board',{owner:meId,seat:0});return true}
  return choose('Join the boat',['Passenger · Free',clock(Math.ceil((k.until-Date.now())/1000))+' left on this rental. Pick your seat.'],
   spare(k).map(i=>[names[i],()=>request('board',{owner:k.owner,seat:i})]))
 }
 function swim(){
  const s=on(),r=by(s,meId);if(!r||s.kind!=='boat')return;
  const p=swimExit682(s,r.u??(r.seat%2?.8:-.8),r.v??(r.seat>=2?-1.92:0),boats());
  if(p)request('swim',p);else notice('The ladder is blocked. Move to clear water.')
 }
 function command(action,expected){
  if(falls.has(meId)||transfers.has(meId))return;
  const s=on()||own();if(action==='ask')return ask();
  // Eject without interrupting movement or a pending extension. The
  // room validates the driver and passenger and broadcasts both changes.
  if(action==='kick'||action==='aux'&&rearGuest(s)){
   const guest=rearGuest(s);
   if(!guest||expected&&guest.id!==expected)return false;
   if(!packet('kick',{guest:guest.id}))notice('Reconnect to the Boardwalk to continue.');
   return true
  }
  if(!s||pending||stopping)return;
  if(action==='dock'&&(s.kind!=='boat'||!on()||Math.abs(s.speed)>.8||!atDock(s)))return;
  if(action==='deck'&&s.kind==='boat'&&seat()===0&&(Math.abs(s.speed)>.8||s.lift>.01)){
   // Keep integrating through touchdown before unlocking the deck.
   stopping=true;return
  }
  if(s.kind==='bike'&&s!==own()){
   if(action==='end')return request('hopOff');
   return
  }
  if(s.kind==='bike'&&action==='aux'&&on()&&s.until>Date.now()){
   return request('seatMode',{duo:!s.duo})
  }
  if(s.kind==='bike'&&action==='end'&&on()&&s.until>Date.now()){
   if(s.suspension683?.air)return notice('Land before parking your e-bike.');
   if(s.wet)return notice('Ride onto dry land to park your e-bike.');
   // Commit the actual stopping point between the normal 95 ms samples.
   const last=motion(s);
   if(JSON.stringify(last)!==prev)packet('move',last);
   return request('park')
  }
  if(action==='extend'&&(s!==own()||s.until-Date.now()>60000))return;
  if(action==='ladder'&&s.kind==='boat'&&aboard52(s)&&on()){
   const r=by(s,meId);
   if(!offerLadder(r))return notice('Walk to the back ladder.');
   return launch52(s,'down')
  }
  // Controller south is also polled as Jump in controls.js. Leave it to
  // that pipeline while walking the deck, or the rider would leave twice.
  if(action==='swim'&&aboard52(s)&&seat()===-1)return;
  if((action==='swim'||action==='end'&&s!==own())&&aboard52(s))return notice('Walk to the back ladder to swim.');
  if(action==='end'&&s!==own())return Math.abs(s.speed)<.8?swim():notice('Wait for the boat to stop.');
  if(action==='swim'&&s.kind==='bike')return;
  if(action==='swim')return on()&&Math.abs(s.speed)<.8?swim():notice('Stop the boat first.');
  if(action==='aux'){
   if(s.kind!=='boat'||!on())return;
   if(s===own()&&seat()===0&&s.riders.some(q=>q.seat===-1))return request('seatCrew');
   return
  }
  if(action==='sit')return request('sit',{seat:s.owner===meId?0:spare(s)[0]});
  if(action==='extend'&&globalThis.BWActivities?.deny(s.kind,notice))return;
  if(action==='extend')return choose('Extend rental',['5 more minutes · '+(s.kind==='bike'?25:100)+' tickets','Unused time carries over.'],[['Extend',fare=>request('extend',null,fare)]],s.kind==='bike'?25:100);
  if(action==='end'&&s.kind==='boat')return choose('Return boat?',['End this cruise','Everyone on board will return to the marina.'],[['Return boat',()=>request('end')]]);
  request(action)
 }
 function primary(){
  if(falls.has(meId)||transfers.has(meId))return true;
  if(!on())return ask();
  const s=on();
  if(s.kind==='bike'&&s!==own()){command('end');return true}
  if(s.until<=Date.now()){if(s===own())command('extend');return true}
  if(s!==own()&&seat()!==-1&&by(s,s.owner)?.seat===0){notice('The driver needs to leave the helm first.');return true}
  if(aboard52(s)&&offerLadder(by(s,meId))){command('ladder');return true}
  command(s.kind==='bike'?'end':seat()===-1?'sit':'deck');return true
 }
 const shell=root.closest('#bw');
 const size=new ResizeObserver(()=>shell?.style.setProperty('--mobH682',(hud.offsetHeight+6)+'px'));size.observe(hud);
 signal.addEventListener('abort',()=>{size.disconnect();shell?.style.removeProperty('--mobH682')},{once:true});
 hud.onclick=e=>{const b=e.target.closest('button');if(b)command(b.dataset.action,b.dataset.guest)};
 function panel(now){
  if(falls.has(meId)){near=null;hud.hidden=true;lastTag='';return}
  near=find();
  const s=on()||own(),r=by(s,meId),mine=s?.owner===meId,bike=s?.kind==='bike';
  const n=s?Math.ceil((s.until-now)/1000):0,stopped=s&&Math.abs(s.speed)<.8,moored=atDock(s);
  const walking=s?.riders.some(q=>q.seat===-1);
  const parked=bike&&!r;
  const distance=parked?Math.round(Math.hypot(m.x-s.x,m.z-s.z)):0;
  const receipt=mine&&bike&&now<receiptUntil;
  const pad=globalThis.BWPad,controller=pad?.mode()==='pad',guest=rearGuest(s);
  const tag=[offerLadder(r),stairs52(s),stairs52(near),aboard52(s),controller&&(near||s)?pad.current()?.id:'',pad?.mode?.(),pad?.revision,guest?.id,stopping,transfers.has(meId),receipt,s?.owner,r?.seat,near?.owner||near?.kind||!!near,s?.duo,s?.riders.length,r?.leaving,n,stopped,moored,pending,walking,o.outside(),controller,distance].join('/');
  if(tag===lastTag)return;lastTag=tag;
  hud.toggleAttribute('data-active',!!(near||r||pending));hud.hidden=!(near||s||pending)||!o.outside();hud.className='mob682';hud.replaceChildren();
  if(hud.hidden)return;
  const label=(text,el='span')=>{const b=document.createElement(el);b.textContent=text;hud.append(b);return b};
  const button=(op,text,cl='')=>{const b=label(text,'button');b.dataset.action=op;b.className=cl;return b};
  const touch=pad?.mode?.()==='touch'||!pad&&matchMedia('(pointer:coarse)').matches;
  const hint=(i,k='')=>controller?pad.prompt(pad.forDefault(i))+' · ':!touch&&k?k+' · ':'';
  const key=hint(2,'E');
  const kick=()=>{button('kick',hint(13,'K')+'Kick Off Bike','end').dataset.guest=guest.id};
  if(transfers.get(meId)?.plan){hud.hidden=true;return}
  if(transfers.get(meId)?.stern){label(transfers.get(meId).swim?'Stepping down the ladder…':'Climbing aboard…');return}
  if(stopping){label('Slowing to walk the deck…');return}
  if(transfers.has(meId)){label(!r||r.seat<0?'Stepping off…':'Boarding…');return}
  if(pending){if(guest&&pending==='extend')kick();label(pending==='water'?'Bike lost · 10 ticket penalty':'One moment…');return}
  if(near&&o.swimming()&&aboard52(near)){
   hud.classList.add('prompt');if(stairs52(near))label(busyText);else button('ask',key+'Climb the ladder','go');return
  }
  if(!s&&near){hud.classList.add('prompt');button('ask',key+(near==='bike'?'Rent e-bike · 25 tickets':near.kind==='bike'?'Hop on e-bike · Free':'Board as passenger'),'go');return}
  if(!s)return;
  if(receipt){const paid=label(receiptText,'small');paid.className='charge684';paid.setAttribute('role','status')}
  if(mine&&bike&&n<=60)hud.classList.add('ending684');
  label((bike?(mine?s.riders.length>1?'E-bike · 2/2':'E-bike':'Rear seat'):mine?'Cruiser':'Passenger')+' · '+(n>0?clock(n):'Time up · '+Math.max(0,n+30)+'s'));
  if(near)button('ask',key+(parked?'Ride again':'Reboard'),'go');
  if(n>0&&r&&!bike){
   if(aboard52(s)&&offerLadder(r)){
    if(stairs52(s))label(busyText);
    else button('ladder',key+'Use swim ladder','go')
   }
   else if(r.seat===-1)button('sit',key+(mine?'Take helm':'Sit down'),'go');
   else if(mine||stopped&&by(s,s.owner)?.seat!==0)button('deck',key+(stopped?'Walk deck':'Stop & walk'),'go');
   if(stopped&&!aboard52(s))button('swim',hint(0)+'Swim ladder');
   if(stopped&&aboard52(s)&&r.seat===-1&&!offerLadder(r))label('Walk to the back ladder to swim','small');
   if(mine&&r.seat===0&&walking)button('seatCrew',hint(13)+'Seat passengers');
   if(moored&&stopped)button('dock',hint(12)+'Step ashore');
  }
  if(bike&&r&&!mine){
   if(r.leaving)label('Hopping off on landing');
   else button('end',key+'Hop off','end')
  }
  if(guest)kick();
  else if(bike&&mine&&r&&s.riders.length===1&&n>0){
   button('aux',hint(13)+(s.duo?'Close seat':'Open seat'),s.duo?'':'go')
  }
  if(mine&&n<=60)button('extend',hint(3)+'+5 min · '+(bike?25:100)+' tickets',bike?'go renew684':'go');
  if(mine)button('end',bike?(!parked&&n>0?key+'Park bike':hint(1)+'Return bike'):hint(1)+'Return boat','end');
  if(n<=0)label(mine?'Extend to keep riding.':'Waiting for the driver to renew.','small');
  else if(r?.seat===0&&walking)label('Waiting for passengers to sit down','small');
  else if(!r&&!near)label(parked?'Parked · '+distance+' m':'Swim to the stern ladder · '+Math.round(Math.hypot(m.x-s.x,m.z-s.z))+' m','small');
  else if(bike&&mine&&r&&s.duo&&s.riders.length===1&&stopped)label('Passenger seat open · A friend can hop on nearby','small');
  else if(r?.seat===0&&n>286)label(controller?pad.prompt(pad.forDefault(7))+' accelerate · '+pad.prompt(pad.forDefault(6))+' brake · Left stick steer':touch?'Use the joystick to drive':'W accelerate · S brake / reverse · A D steer','small')
 }
 function remove(id){
  for(const [rid,j]of transfers)if(j.token52&&j.b?.owner===id){transfers.delete(rid);clock52.release(rid)}
  rides.delete(id);art.get(id)?.dispose();art.delete(id);lastTag=''
 }
 function receive(msg){
  // Validate a snapshot before removing the previous good seats. Malformed
  // data must not poison aboard(), which is also read by the world HUD.
  if((msg.op==='sync'||msg.states!=null)&&!Array.isArray(msg.states))throw new TypeError('Invalid ride snapshot');
  for(const state of msg.states||(msg.s?[msg.s]:[])){
   if(!state?.owner||!Array.isArray(state.riders)||state.riders.some(r=>!r?.id)||
      state.kind==='boat'&&!berths682[state.berth])throw new TypeError('Invalid ride seats')
  }
  const now=Date.now(),was=on(),role=seat();
  if(msg.op==='crash21'){
   const bike=msg.s;
   if(bike?.kind==='bike')for(const r of bike.riders){
    if(r.id===meId||others.has(r.id))falls.set(r.id,cycleFall21(bike,r.seat===1))
   }
   return
  }
  if(msg.op==='error'){
   if(msg.transfer52){
    const {seq,ack}=msg.transfer52;
    if(seq!==seq52||pending!=='transfer52')return;
    if(Number.isSafeInteger(ack))seq52=Math.max(seq52,ack);
   }
   notice(msg.message);pending='';sync=msg.transfer52?0:now+1800
  }
  if(msg.op==='paid'){
   refresh737(o,'mobility',false);
   if(msg.kind==='bike'&&['start','extend'].includes(msg.action)){
    receiptUntil=now+4200;receiptText='E-bike · '+(msg.action==='extend'?'+5 min':'5 min ride')
   }
   if(msg.action==='water')notice(msg.due?'Bike lost · '+msg.due+' tickets due next rental.':'Bike lost in deep water · 10 tickets');
   if(msg.recovered)notice(msg.recovered+' tickets collected for an earlier water loss.');
   pending=''
  }
  if(msg.op==='remove'){if(own()?.owner===msg.owner){pending='';receiptUntil=0}remove(msg.owner)}
  if(msg.op==='land'&&!clock52.legacy(msg))return;
  if(msg.op==='land'){
   if(msg.kicked)notice('The driver dropped you off and closed the rear seat.');
   if(was?.kind==='boat'&&!msg.transferId)crossing(meId,was,null,by(was,meId),null,now,msg);
   if(was)was.riders=was.riders.filter(r=>r.id!==meId);
   // Look back at the launch from outside its hull on splashdown.
   if(msg.wet&&was?.kind==='boat')o.land({...msg,yaw:Math.atan2(was.x-msg.x,msg.z-was.z)});
   else if(falls.has(meId))o.land(falls.get(meId).end);
   else o.land(was?.kind==='bike'&&(pending==='park'||role===1)?dismount683(msg,role===1):msg);
   pending=''
  }
  if(msg.op==='sync')for(const id of rides.keys())if(!msg.states.some(s=>s.owner===id))remove(id);
  for(const raw of msg.states||[msg.s]){
   if(!raw)continue;
   const b=rides.get(raw.owner),s={pitch:0,lean:0,steer:0,lift:0,trim:0,...raw,until:now+raw.ms};
   // Personal sync includes denied requests even at an unchanged revision.
   const snapshot=s.transfer52;
   if(snapshot){
    if(Number.isSafeInteger(snapshot.ack))seq52=Math.max(seq52,snapshot.ack);
    for(const e of snapshot.events||[])if(e.rider===meId&&Number.isSafeInteger(e.seq))seq52=Math.max(seq52,e.seq)
   }
   if(aboard52(b)&&aboard52(s)&&b.transfer52.session===s.transfer52.session&&
      b.transfer52.revision>=s.transfer52.revision){
    // Reusing a snapshot must not reset the per-hull swell filters. A
    // repeated sync may still carry a fresher elapsed time for a rider.
    if(b.transfer52.revision===s.transfer52.revision)loadTransfers52(b,now,s.transfer52.events);
    continue
   }
   for(const [id,j] of transfers){
    if(!j.token52||j.b.owner!==s.owner)continue;
    if(!aboard52(s)||j.b.transfer52.session!==s.transfer52.session||msg.op==='sync'&&!s.transfer52.events?.some(e=>e.id===j.token52)){
     transfers.delete(id);clock52.release(id);
     if(id===meId&&pending==='transfer52')pending=''
    }
   }
   loadTransfers52(s,now,snapshot?.events,!b||b.transfer52?.session!==snapshot?.session);
   // A new cruise from the dock beside it boards on foot as well.
   if(!b&&s.kind==='boat'&&msg.op==='state')for(const rider of s.riders)crossing(rider.id,null,s,null,rider,now);
   if(b?.kind==='boat'&&s.kind==='boat'){
    if(!msg.correct)carryHull6812(b,s);
    if(msg.op==='state'&&!msg.correct){
     for(const old of b.riders){
      if(old.id===meId||by(s,old.id)||s.transfer52?.events?.some(j=>j.rider===old.id))continue;
      const target=others.get(old.id)?.target;
      if(target)crossing(old.id,b,null,old,null,now,{...target,wet:target.y<.4})
     }
     for(const rider of s.riders){
      const old=by(b,rider.id);
      if(rider.seat!==old?.seat&&!s.transfer52?.events?.some(j=>j.rider===rider.id))crossing(rider.id,b,s,old,rider,now)
     }
    }
   }
   const a=by(b,meId),r=by(s,meId);
   // Corrections reset the position, not the vertical impulse of a jump.
   // A parked bike and a fresh remount both start with clean suspension.
   if(msg.correct&&s.kind==='bike'&&r&&a&&s.air&&b.suspension683?.air)
    s.suspension683={...b.suspension683,floor:undefined};
   if(b&&b.kind===s.kind&&!msg.correct&&s.ms>0){
    if(a?.seat===0&&r?.seat===0&&!s.riders.some(q=>q.seat<0)){
     for(const k of [...smoothKeys,'speed','roll','crank','wet','deep','suspension683','clock22','up683','alt683','lastLip683','rest683','previous683','cool6812'])s[k]=b[k]
    }else if(r?.seat!==0&&a?.seat!==0&&Math.hypot(s.x-b.x,s.z-b.z)<5){
     s.goal={};
     for(const k of smoothKeys){s.goal[k]=s[k];s[k]=b[k]}
     s.goal.yaw=b.yaw+Math.atan2(Math.sin(s.goal.yaw-b.yaw),Math.cos(s.goal.yaw-b.yaw));
     s.roll=b.roll;s.crank=b.crank;
     // Share one bracket between both seats. Fit the span to recent
     // packet cadence, keeping occasional jitter out of the drivetrain.
     s.from={};for(const k of smoothKeys)s.from[k]=s[k];
     s.sample=now;s.span=clamp(now-(b.sample??now-100),75,145);
     if(s.kind==='bike'){
      s.age22=0;
      s.span=(b.span??100)*.75+s.span*.25
     }
    }
    if(a?.seat===-1&&r?.seat===-1&&!s.transfer52?.events?.some(j=>j.rider===meId))Object.assign(r,a)
   }
   if(rearGuest(b)&&!rearGuest(s)&&!s.duo&&r?.seat===0)notice('Passenger dropped off. Rear seat closed.');
   rides.set(s.owner,s);
   if(pending==='park'&&s.owner===meId&&!r||pending==='hopOff'&&r?.leaving||pending==='seatMode'&&s.owner===meId)pending='';
   if(r&&pending!=='extend'&&pending!=='end'&&pending!=='water'&&(!a||r.seat!==a.seat))pending=''
  }
  if((msg.correct&&pending==='water')||(msg.op==='state'&&pending==='seatCrew'))pending='';
  if(was?.kind==='bike'&&on()?.kind!=='bike'){
   poseCycle682(player,null);
   player.model?.surf?.('idle',0);
   player.pivot.rotation.set(0,Math.PI-player.face,0,'XYZ');
   player.speed=0;player.lastX=m.x;player.lastZ=m.z
  }
  if(!!was!==!!on()||role!==seat()){
   rearHeading=null;snap=!!on()&&seat()!==-1;sent=0;prev='';o.transition()
  }
  panel(now)
 }
 function step(dt,x,z,jump,yaw){
  const now=Date.now();
  for(const [id,j] of transfers){
   if(!j.token52){if(now>=j.at+j.ms)transfers.delete(id);continue}
   // A late snapshot samples the end pose. Only the room commits a landing.
   if(now>j.at+j.ms+600&&now>=blockedUntil52){sync=0;blockedUntil52=now+1000}
  }
  for(const [id,f] of falls){
   // Delivery of the impact, land and final empty-seat state can span
   // more than one paint. Cancel only a fresh mount after dismounting.
   const onBoard=aboard(id);
   if(!onBoard)f.off=true;
   if(!f.step(dt)||id!==meId&&!others.has(id)||f.off&&onBoard)falls.delete(id)
  }
  if(wait&&pending&&now>=wait){pending='';sync=0}
  if(now>=sync&&o.outside())sync=now+(packet('sync')?8500:1400);
  for(const s of rides.values()){
   if(s.until+30000<=now&&sync-now>900)sync=now+500;
   if(s.goal&&s.from){
    const bike=s.kind==='bike',x0=s.x,z0=s.z;
    const t=unit6812((bike?s.age22+=dt*1000:now-s.sample)/s.span);
    for(const k of smoothKeys)s[k]=s.from[k]+t*(s.goal[k]-s.from[k]);
    if(bike){
     // Spin by actual rendered travel. A stopped or delayed network
     // sample must not leave the rear tyre or pedals rotating in place.
     const dx=s.x-x0,dz=s.z-z0;
     const travel=Math.hypot(dx,dz)*Math.sign(dx*Math.sin(s.yaw)-dz*Math.cos(s.yaw));
     s.roll=((s.roll||0)+travel/.342)%(2*Math.PI);
     s.crank=((s.crank||0)+Math.min(9*dt,Math.max(0,travel)*1.55))%(2*Math.PI)
    }
   }
   if(s.kind==='bike'){
    if(!art.has(s.owner))art.set(s.owner,createCycle682(scene,signal));
   }
  }
  const s=on(),r=by(s,meId),all=boats();
  if(stopping&&(s?.kind!=='boat'||r?.seat!==0||now>=s.until))stopping=false;
  const crossingNow=transfers.get(meId);
  if(r&&snap){
   if(crossingNow){
    crossingNow.yaw??=yaw;
    yaw=crossingNow.yaw+angle6812(crossingNow.yaw,heading(s))*smooth6812((now-crossingNow.at)/crossingNow.ms)
   }else{yaw=heading(s);snap=false}
  }
  // Follow steering while preserving the rear rider's camera orbit.
  if(s?.kind==='bike'&&r?.seat===1){
   if(rearHeading!=null)yaw+=angle6812(rearHeading,s.yaw);
   rearHeading=s.yaw
  }else rearHeading=null;
  if(!x&&!z)brush52=false;
  if(r&&now<s.until&&!pending&&!crossingNow&&o.outside()&&(r.seat!==0||!s.transfer52?.movingLocked)){
   let move;
   if(r.seat===0&&!s.riders.some(q=>q.seat<0)){
    const was=heading(cycleView22(s));
    if(s.kind==='bike')driveCycle22(s,dt,x,-z,Math.max(0,z));
    else if(stopping)drive682(s,dt,0,1,1,all);
    else drive682(s,dt,x,-z,z,all);
    yaw+=s.kind==='bike'?angle6812(was,cycleView22(s).yaw):heading(s)-was;
    s.yaw%=Math.PI*2;
    move=motion(s);
    if(s.kind==='bike'&&s.impact21&&!move.air&&!s.wet&&!s.deep){
     // Send the pre-deflection speed at the last safe point. The room
     // confirms both seats together and keeps the rental parked here.
     if(packet('move',{...move,...s.impact21})){
      s.speed=0;request('park',{crash21:true});move=null
     }
    }
   }else if(r.seat===-1){
    const c=Math.cos(yaw),d=Math.sin(yaw),vx=(x*c-z*d)*2.35,vz=(x*d+z*c)*2.35;
    const {u,v}=r;deckMove682(s,r,dt,vx,vz);
    if(stairs52(s))Object.assign(r,aroundLanding52(r.u,r.v));
    r.walk=Math.hypot(u-r.u,v-r.v)/Math.max(.001,dt);
    if(r.walk>.05)r.yaw=Math.atan2(vx,-vz);
    move={u:r.u,v:r.v,walk:r.walk>.05,yaw:r.yaw};
    if(aboard52(s)){
     const intent=deckIntent(s,r,x,z,yaw,jump);
     if(!intent||intent.kind!=='step'||!brush52){
      brush52=intent?.kind==='step';
      if(intent){
       // Order the last accepted foot sample before the transfer request.
       if(packet('move',move)){move=null;launch52(s,intent.kind,{du:intent.du,dv:intent.dv})}
       else notice('Reconnect to the Boardwalk to continue.')
      }
     }
    }else if(jump)notice('Deck jumps need a room update.')
   }
   const ready=stopping&&!s.lift&&Math.abs(s.speed)<.12;
   if(move&&(now>=sent||s.deep||ready)){
    const k=JSON.stringify(move);
    if(prev!==k||s.deep){
     if(packet('move',move)){
      prev=k;sent=now+95;
      if(s.deep){pending='water';wait=now+14500}
     }
    }
   }
   if(ready){stopping=false;request('deck')}
  }
  o.audio?.cycleSound684?.(s?.kind==='bike'&&now<s.until&&o.outside()?s:null);
  all.forEach((b,i)=>hulls[i].update(b,m,o.prefs?.light));
  for(const [id,b] of art){
   const v=rides.get(id);
   const driver=v.riders.find(r=>r.seat===0)?.id;
   const model=(driver===meId?player:others.get(driver))?.model;
   b.update(cycleView22(v),id===meId&&!v.riders.length&&o.outside(),model?.group?.userData.stature716)
  }
  panel(now);return yaw
 }
 function pre(a){
  const s=aboard(a.id),r=by(s,a.id);
  poseCycle682(a,s?.kind==='bike'?cycleView22(s):null,r?.seat===1);
  const f=falls.get(a.id),data=a.model?.group?.userData;
  if(f&&data){
   // Seed the solver with the actual saddle pose, including rear pegs.
   if(f.mounted){data.cycle682=f.mounted;f.mounted=null}
   a.model.surf?.('idle',0);data.tidalDoll=f.doll;return {walk:0}
  }
  if(data?.tidalDoll?.cycle21)delete data.tidalDoll;
  if(transfers.get(a.id)?.plan){
   const q=clock52.at(a.id,Date.now())?.sample;
   if(q){a.model?.surf?.('idle',0);return {walk:q.walk,air:q.air,deck52:true}}
  }
  if(transfers.has(a.id)){a.model?.surf?.('idle',0);return {walk:0}}
  if(!r)return;
  if(s.kind==='bike')return {walk:0};
  a.model?.surf?.('idle',0);
  return {walk:r.seat===-1?r.walk||0:0}
 }
 function pose(a){
  const b=cycleView22(aboard(a.id)),r=by(b,a.id),j=transfers.get(a.id),f=falls.get(a.id),data=a.model?.group?.userData;
  // Name the current stage for the short joint blend in mount-step.js.
  if(data){
   const stage=j?j.plan?'jump':'cross':r&&b.kind==='boat'?r.seat<0?'deck':'seat'+r.seat:'';
   if((data.boat22||'')!==stage)data.boat22=stage
  }
  if(!r&&!j&&!f)return;
  // Preserve the Euler angles themselves. A quaternion round trip can leave
  // a half turn in X/Z when the next walking frame only writes yaw.
  const pos=a.position.clone(),rot=a.pivot.rotation.clone(),face=a.face,visible=a.spot.visible;
  restoreList.push(()=>{a.position.copy(pos);a.pivot.rotation.copy(rot);a.face=face;a.spot.visible=visible});
  a.spot.visible=false;
  if(f){
   a.position.copy(f.position);
   a.pivot.rotation.set(0,Math.PI-f.end.yaw,0,'YXZ');
   a.face=f.end.yaw;
   return
  }
  if(j?.plan){
   const q=clock52.at(a.id,Date.now())?.sample,boat=b||j.b;
   if(!q||!boat)return;
   const p=hullPoint682(boat,q.u,q.y,q.v);
   const yaw=j.plan.yaw,turn=Math.PI-yaw-boat.yaw;
   a.position.set(p.x,p.y,p.z);alignHull682(a.pivot,boat,turn);a.face=yaw;
   return
  }
  if(j)return transfer6812(a,b,r,j,Date.now());
  if(b.kind==='bike'){
   a.position.set(b.x,b.y,b.z);
   a.pivot.rotation.set(b.pitch||0,Math.PI-b.yaw,b.lean||0,'YXZ')
  }
  else if(r.seat>=0)poseBoat682(a,b,r.seat);
  else{const p=deck682(b,r.u,r.v);a.position.set(p.x,p.y,p.z);a.pivot.rotation.set(0,Math.PI-r.yaw,0,'YXZ')}
 }
 function restore(){unwind737(restoreList,o,'mobility')}
 function recover737(){
  // Drop only the temporary rider pose. Keep the rental and ask the
  // authoritative room for its current state, never a fresh purchase.
  if(!busy())return;
  const s=on();
  if(s)s.riders=s.riders.filter(r=>r.id!==meId);
  transfers.delete(meId);falls.delete(meId);rearHeading=null;
  pending='';stopping=snap=false;prev=lastTag='';sync=Date.now()+2000;hud.hidden=true;
  o.transition();
  if(s?.kind==='bike')poseCycle682(player,null);
  player.pivot.rotation.set(0,Math.PI-player.face,0,'XYZ');
  player.speed=0;player.lastX=m.x;player.lastZ=m.z;
  notice('Ride interrupted. Checking your rental.')
 }
 function place(cam,yaw,pitch,radius){
  const s=cycleView22(on()),j=transfers.get(meId),f=falls.get(meId);
  if(!s&&!j&&!f){
   art.get(meId)?.face(cam);
   if(!o.swimming())return false;
   // Shorten the camera boom when orbiting a swimmer near either hull.
   const target=player.position.clone();target.y+=.61;
   const end=cam.position,dx=end.x-target.x,dz=end.z-target.z;
   let clear=1;
   for(const b of boats()){
    if(Math.hypot(b.x-target.x,b.z-target.z)>15)continue;
    const c=Math.cos(b.yaw),d=Math.sin(b.yaw);
    for(let i=1;i<=32*clear;i++){
     const t=i/32,x=target.x+dx*t-b.x,z=target.z+dz*t-b.z;
     const u=x*c-z*d,v=x*d+z*c;
     if(Math.abs(u)<1.62&&v> -3.31&&v<3.54&&target.y+(end.y-target.y)*t<2.08){
      clear=Math.max(.08,t-.075);break
     }
    }
   }
   if(clear>=1)return false;
   end.lerp(target,1-clear);end.y+=1.6*(1-clear);
   cam.lookAt(target);cam.updateMatrixWorld();return true
  }
  const p=player.position.clone(),bike=f||s?.kind==='bike',walk=seat()===-1;
  const u=j?smooth6812((Date.now()-j.at)/j.ms):1;
  const chair=s&&!bike&&!walk?u:j?.seated?1-u:0;
  if(!bike&&chair){
   const hull=s||own();
   if(hull){p.x+=(hull.x-p.x)*chair;p.z+=(hull.z-p.z)*chair}
  }
  const tandem=bike&&s?.riders.length>1;
  if(tandem){p.x-=.32*Math.sin(s.yaw);p.z+=.32*Math.cos(s.yaw)}
  p.y+=f?f.aim:tandem?1.19:bike?1.08:1.05-.41*chair;
  const range=clamp((radius||4)*(tandem?1.5:bike?1.28:1.02+1.10*chair)*(cam.aspect<.88?1.22:1),2,13);
  const tilt=clamp(pitch+(walk?.15:.13),-.12,1.28),d=Math.cos(tilt)*range;
  const eye=p.clone();eye.x-=Math.sin(yaw)*d;eye.z+=Math.cos(yaw)*d;eye.y+=Math.sin(tilt)*range;
  if(bike)eye.lerp(p,1-clamp(o.fraction(p,eye),.16,1));
  cam.position.copy(eye);cam.lookAt(p);cam.updateMatrixWorld();return true
 }
 signal.addEventListener('abort',()=>{restore();hud.remove();style.remove()},{once:true});
 // The pet follower must use the rendered chassis, including the passenger
 // seat, while the player's walking capsule remains at the rental station.
 function petBike22(id){
  const b=aboard(id);
  return b?.kind==='bike'&&!b.deep&&!falls.has(id)?cycleView22(b):null
 }
 return {recover737,step,pre,pose,place,restore,busy,parked,ask,primary,command,receive,petBike22,cycling22:()=>on()?.kind==='bike',driving:()=>seat()===0,
  riding:a=>!!aboard(a.id)||falls.has(a.id)||transfers.has(a.id),reset:()=>{clock52.clear();brush52=false;rearHeading=null;stopping=false;transfers.clear();falls.clear();sync=0;pending='';prev=''},rentBoat:()=>rent('boat'),interacting:()=>!!near||busy()}
}
