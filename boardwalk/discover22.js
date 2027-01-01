import {fishingT} from './fishing-pier25.js';
// One key per actual activity. A desk and its launch count separately.
// Pickup duplicates (the two cannons and rental docks) share a key.
import {stores} from './store-layout6817.js';
import {circuit,onTrack62} from './terrain518.js';
import {pierY,promenadeY} from './promenade-layout.js';
import {towPosts688,towPostZ688,rentals,atRentalDesk,welcome,surfWest,surfLaunch,kayakLaunch,sandDisplays,sandSign,shoreAction} from './beach.js';
import {bikePavilion,bikeLaunch} from './coast-rest.js';
import {stands,viewers,pierScopes} from './amenity-layout.js';
import {schoolSpot,atSchool,instructor} from './school-layout.js';
import {garage,atCounter} from './garage-layout.js';
import {tikiSpot} from './hub-layout.js';
import {lookout689} from './rescue-layout689.js';
import {courts} from './shore-layout.js';
import {pierGate} from './solids.js';
import {lightStation,missionSea,houseboat,sloops} from './ocean-layout.js';
import {jetGates} from './jet-course-layout.js';
import {moor} from './fishing-route5166.js';
import {kiosks,popStand,wheelStand,itemWheelStand,laserStand,dunkStand,market149,redemption,dotStand,trainer149,vaultCenter,launchPost,atLaunchPost} from './layout.js';
import {counter} from './dock.js';

const near=(x,z,r)=>m=>(m.x-x)**2+(m.z-z)**2<r*r;
const room=(x,z,dx,dz)=>m=>Math.abs(m.x-x)<dx&&Math.abs(m.z-z)<dz;
const deck=m=>Math.abs(m.y-pierY)<1.25;
const pier=test=>m=>deck(m)&&test(m);
const scopes=[...viewers,...pierScopes];
const door=x=>m=>Math.abs(m.x-x)<5.06&&m.z< -28.46&&m.z> -44.54;
const coast=(id,name,x,z,top,width,test,enabled=id,axis=0)=>({id,name,x,z,top,width,test,enabled,axis});
const booth=(id,name,point,height=7.43,width=4.5,reach=2.42)=>coast(id,name,point.x,point.z,height,width,
 m=>point.near(m,reach,3.08),id,Math.abs(point.s)>.95?1:2);
const house=(id,title,x,height,offset)=>coast(id,title,x,-27.42,height,8,
 m=>m.z< -22.55&&m.z> -32&&(Math.abs(m.x-x)<4.6||Math.abs(m.x-x-offset)<1.7),'homes');
const pickup=(id,title,[x,z])=>coast(id,title,x,z,1.83,2.25,near(x,z,2.85));
const sea=(id,title,x,z,y,r)=>({...coast(id,title,x,z,y,r,near(x,z,r),null,2),ocean:true});
export const spots22=[
 ...Object.entries(stores).map(([id,{name,x}])=>coast(id,name,x,-28.28,6.67,9,door(x))),
 coast('tidal','TYDAL RUSH',97.82,30.2,6.52,8.52,m=>Math.abs(m.z-30.2)<1.7&&m.x>=96.8&&m.x<=103.5,'tidal',1),
 coast('arena','The Arena',-43,-27.48,12.97,15,room(-43,-26,4.1,3)),
 house('starter','Starter Home',43,6.68,-4.55),
 house('cottage','Cottage',22,9.31,4.55),
 house('beach_house','Beach House',0,12.2,4.55),
 coast('juniper','Juniper',48.8,-26.6,3.42,2,near(48.8,-26.6,2.6),'stories'),
 coast('trainer','Pet Trainer',trainer149.x,trainer149.z,3.38,2.35,m=>trainer149.near(m,2.16,2.93)),
 coast('bike','E-Bikes',bikePavilion.x,bikePavilion.z,3.63,4.3,room(...bikeLaunch,2.12,1.32)),
 ...stands.map(s=>coast(s.kind,s.label,s.x,s.z,s.kind==='snacks'?5.38:3.82,4.5,room(s.x,s.z,2.4,2.9))),
 coast('welcome','Welcome Guide',welcome.x,welcome.z,4.68,2.5,near(welcome.x,welcome.z,2.62)),
 coast('scope','Binoculars',viewers[4].x,viewers[4].z,2.25,1.2,m=>scopes.some(p=>Math.abs(m.y-p.y)<1&&Math.hypot(m.x-p.x,m.z-p.z)<1.8)),
 coast('sand','Sand Sculptures',...sandSign,6.2,7.8,m=>Math.abs(m.z-sandDisplays[0][1])<5&&shoreAction(m)?.id==='sand'),
 coast('tiki','Tiki Bar',tikiSpot.x,tikiSpot.z,5.24,7.3,room(22,14.65,3.65,2.1)),
 coast('mack','Mack · Missions',lookout689.x,lookout689.signZ,8.03,4.52,room(lookout689.x,11,1.62,5.15)),
 coast('volley','Beach Volleyball',...courts[0],3.4,13,room(...courts[0],10.75,13.7)),
 coast('atv','ATV Rentals',garage.x,garage.z,5.2,9,atCounter,'atv',1),
 coast('atvrace','ATV Track',...circuit[0],5.9,11,m=>m.x< -82&&onTrack62(m.x,m.z)),
 coast('rentals','Beach Rentals',rentals.x,rentals.z-3.06,5.18,8.4,atRentalDesk,null),
 coast('parasail','Parasailing',towPosts688[0],towPostZ688,4.06,4.42,room(17.05,56.8,4.05,2.8)),
 coast('tube','InnerTube',towPosts688[1],towPostZ688,4.06,4.42,room(34.35,56.8,4.05,2.8)),
 coast('school','Surf School',schoolSpot.x-.43,schoolSpot.z-2.22,6.04,7.55,atSchool,'surfboard'),
 coast('kai','Kai · Surf lessons',instructor.x,instructor.z,4.09,2.1,near(instructor.x,instructor.z,2.3)),
 coast('coconut64','Coconut palm',34.88,39.4,6.45,3.8,near(34.88,39.4,2.51)),
 pickup('kayak','Kayak launch',kayakLaunch),pickup('surfboard','Board hire',surfWest),
 coast('surf_lesson','Surf launch',...surfLaunch,1.93,2.4,near(...surfLaunch,2.85),'kai'),
 coast('marina','Marina',-49.4,58.65,6.04,7,room(-45.85,59.4,1.3,1.62),null,1),
 coast('ski','Jet skis',-51,66,3.02,4.5,room(-51,66,3.95,2.6)),
 ...[[-35.8,75.525],[-50,94.575]].map(([x,z])=>coast('boat','Boat Rentals',x,z,3.5,5.32,room(x,z-1.61,3.9,3.96))),
 coast('pier','The Pier',0,pierGate.z,pierGate.sill+2.86,7.76,pier(room(0,pierGate.z,3.67,3.83)),null),
 coast('cannon','Water cannons',0,29,pierY+2.45,5.5,pier(m=>Math.hypot(Math.abs(m.x)-2.4,m.z-29)<2.24)),
 ...kiosks.map(k=>booth(k.id,k.name,k,7.61,k.width??4.5,k.reach??2.48)),
 booth('balloons',popStand.name,popStand,7.61,popStand.width,1.82),
 booth('laser',laserStand.name,laserStand,8.15,4.6,1.64),
 booth('dunk',dunkStand.name,dunkStand,7.95,3.6,1.7),
 booth('market','Pier Supply',market149,7.65,market149.width,market149.reach),
 coast('dot','Arcade host',...dotStand,pierY+3.41,2.04,m=>redemption.near(m,1.27,2.62),'stories'),
 coast('bait','Bait & Tackle',counter.x,counter.z,7.68,4.8,pier(room(counter.x+1.27,counter.z,1.79,2.53)),'bait',1),
 booth('wheel516',wheelStand.name,wheelStand,8.72,4,1.83),
 booth('itemwheel517',itemWheelStand.name,itemWheelStand,8.72,4,1.83),
 coast('vaultlive','The Vault',vaultCenter.x,vaultCenter.z,8.75,6.2,m=>vaultCenter.near(m,2.92,4.72)&&Math.hypot(m.x-vaultCenter.x,m.z-vaultCenter.z)<4.72,'vaultlive',1),
 coast('launch','Catapult',launchPost.x,launchPost.z,5.33,1.5,atLaunchPost),
 coast('fishing','Fishing Pier',0,fishingT.center,5.66,4.2,pier(room(0,fishingT.center,fishingT.half,(fishingT.front-fishingT.back)/2))),
 sea('jet_course','Jet ski circuit',...jetGates[0],3.29,9.1),
 sea('charter','Fishing boat',moor.x,moor.z,5.23,5.5),
 sea('sailboat','Sailboat',74.7,58.8,7.01,4.75),
 sea('lighthouse','Lighthouse',lightStation.x,lightStation.z,15.71,9.8),
 sea('red_boat','Recovery boat',missionSea.recovery.x,missionSea.recovery.z,6,9.16),
 sea('beacon','Rescue beacon',missionSea.buoy.x,missionSea.buoy.z,4.02,6),
 sea('houseboat','Houseboat',houseboat.x,houseboat.z,6.4,9.38),
 ...sloops.map(([name,x,z,,key])=>sea('sloop_'+key,name,x,z,14.45,11))
];
export const indoor22=[
 coast('training','Training',-7,21.25,4.46,5.34,room(-7,19.64,3.15,1.61)),
 coast('afterglow','Afterglow',7,21.25,4.46,5.34,room(7,19.64,3.15,1.61)),
 coast('duel','1v1',0,12.55,1.45,1.38,room(0,12.55,3.15,2.66)),
 coast('standings','Standings',0,-19.09,2.72,3.38,room(0,-17.68,2,1.64),'arena'),
 ...[-1,1].map(s=>coast('ringside','Ringside',s*7.15,14.85,1.81,4.7,room(s*7.15,14.85,3.42,2.27)))
];
// Discovery history retains each server key. Only these nine destinations
// own a mesh, including one for the shared shops and one for the homes.
const fixed=(id,ids,name,options={})=>{
 const old=spots22.find(p=>p.id===id);
 return {...old,name,ids,y:options.top??old.top,...options}
};
export const destinations24=[
 fixed('school',['school','kai','surf_lesson'],'Surf School',{x:schoolSpot.x-.43,z:schoolSpot.z}),
 fixed('rentals',['rentals'],'Beach Rentals',{z:rentals.z}),
 fixed('tidal',['tidal'],'TYDAL RUSH'),
 fixed('cottage',['cottage','starter','beach_house'],'Houses',{x:22,z:-31}),
 fixed('atvrace',['atvrace','atv'],'ATV Track'),
 fixed('marina',['marina','ski','boat'],'Marina',{x:-49.4-1.32}),
 fixed('paws',['paws','city','trainer'],'Shops',{x:(stores.paws.x+stores.city.x)*.5,width:19.4}),
 fixed('arena',['arena'],'The Arena'),
 fixed('pier',['pier'],'Boardwalk')
];
const valid=new Set([...spots22,...indoor22].map(p=>p.id));

// Use local storage immediately, including offline and guest sessions. Sync a
// union with the account on join, reconnect, and after each batch of visits.
// Neither an old read nor another tab can undo a more recent local discovery.
export function discovery22(owner,signal){
 const key='bw.discover22.'+owner,seen=new Set(),confirmed=new Set();
 const guest=()=>globalThis.BWGuest?.isGuest?.();
 let delay=0,busy=false,retry=0,refresh=false,loaded=false;
 const readyBy=performance.now()+1400;
 function read(){try{return JSON.parse(localStorage.getItem(key))}catch{return []}}
 function add(rows){
  const count=seen.size;
  if(Array.isArray(rows))for(const id of rows)if(valid.has(id))seen.add(id);
  return seen.size!==count
 }
 function save(){
  add(read());
  try{localStorage.setItem(key,JSON.stringify([...seen]))}catch{}
 }
 function connected(){
  const current=globalThis.BWK?.api?.me?.();
  return !signal.aborted&&owner&&(!current||String(current)===owner)
 }
 function queue(ms){
  if(busy||delay||!connected()||!globalThis.bwDiscover22)return;
  delay=setTimeout(sync,ms)
 }
 async function sync(){
  clearTimeout(delay);delay=0;
  if(busy||!connected()||!globalThis.bwDiscover22)return;
  busy=true;refresh=false;
  let pending=0;
  try{
   const batch=[...seen].filter(id=>!confirmed.has(id));
   const rows=await globalThis.bwDiscover22(batch,owner);
   if(!connected())return;
   if(!Array.isArray(rows))throw Error('Unavailable');
   if(add(rows))save();
   for(const id of rows)if(valid.has(id))confirmed.add(id);
   loaded=true;
   if(batch.some(id=>!confirmed.has(id)))throw Error('Visit still unconfirmed');
   retry=0;
   if(confirmed.size<seen.size&&!guest())pending=550
  }catch{
   if(!guest())pending=Math.min(60000,2500*2**Math.min(5,retry++))
  }finally{
   busy=false;
   if(refresh||pending)queue(refresh?0:pending)
  }
 }
 function visit(id){
  if(!valid.has(id)||seen.has(id)||!connected())return;
  seen.add(id);save();queue(280)
 }
 function resume(){clearTimeout(delay);delay=0;refresh=true;queue(0)}
 add(read());
 loaded=!!guest()||!owner||!globalThis.bwDiscover22;
 globalThis.addEventListener('storage',e=>{if(e.key===key&&add(read()))queue(300)},{signal});
 globalThis.addEventListener('online',resume,{signal});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){if(delay)sync()}else resume()},{signal});
 signal.addEventListener('abort',()=>clearTimeout(delay),{once:true});
 if(connected())sync();
 return {visit,seen,ready:()=>loaded||performance.now()>readyBy}
}

// UI ownership stays with the HUD. Read only after structural/layout changes,
// never per marker or on animated camera transforms.
const controls='.bw-top,.bw-tools,.bw-hint,.bw-note,.shore173,.bw-use>*,.bw-mid>*,.bws-chat,.shell18,.tracker18,.chat515,.crew20,.quick63,.tools65,.funds43,.bw6-shop,.t14-tip,.q517-hud,.sip150-button,.sip150-effect,.mic5164,.rideHUD12,.mob682,.bw5142-receipt,.vcHelp12,.bf510-catch,[data-bw-stick],[data-bw-jump],[data-dive517],.bw-pan,.bw-win,.bw-load,.online168,.bws-flashes,.bw-low,.point18,.tr6812>*,.ws673>button,#hall516>.hContext,#hall516>.hdock,#hall516>.hhint';
export function reserved22(root,signal){
 const host=root?.closest('#bw')||root;
 const boxes=[],observed=new Set();
 if(!host)return ()=>boxes;
 let dirty=true;
 const sizes=new ResizeObserver(()=>{dirty=true});
 const changes=new MutationObserver(list=>{
  if(dirty)return;
  for(const {target,type,addedNodes,removedNodes,attributeName,oldValue} of list){
   if(type==='attributes'&&(target===host||observed.has(target))&&target.getAttribute(attributeName)!==oldValue){dirty=true;break}
   if(type==='childList'&&([...addedNodes,...removedNodes].some(n=>n.nodeType===1&&(n.matches(controls)||n.querySelector(controls))))){dirty=true;break}
  }
 });
 changes.observe(host,{childList:true,subtree:true,attributes:true,attributeOldValue:true,attributeFilter:['hidden','class','open','aria-expanded']});
 signal.addEventListener('abort',()=>{changes.disconnect();sizes.disconnect()},{once:true});
 return (w,h)=>{
  if(!dirty)return boxes;
  dirty=false;boxes.length=0;
  const origin=root.getBoundingClientRect();
  const next=new Set(host.querySelectorAll(controls));
  for(const item of observed)if(!next.has(item)){sizes.unobserve(item);observed.delete(item)}
  for(const item of next){
   if(!observed.has(item)){sizes.observe(item);observed.add(item)}
   const q=item.getBoundingClientRect();
   if(!q.width||!q.height||getComputedStyle(item).visibility==='hidden')continue;
   // Some HUD wrappers cover the entire screen with pointer-events disabled.
   if(q.width>w*.91&&q.height>h*.91&&getComputedStyle(item).pointerEvents==='none')continue;
   boxes.push({l:q.left-origin.left,r:q.right-origin.left,t:q.top-origin.top,b:q.bottom-origin.top})
  }
  return boxes
 }
}
