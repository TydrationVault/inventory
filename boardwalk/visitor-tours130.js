// The room clock selects a complete outing. Slot IDs never depend on which
// guests are visible. Consecutive outings share an endpoint, so a late join
// needs one small timetable, never a replay of the day's pedestrian traffic.
import {kiosks,redemption,market149,wheelStand,itemWheelStand,vaultCenter} from './layout.js?v=0728212e06';
import {westEdge146,eastEdge146} from './promenade-layout.js';
export function ticket130(id,cycle){
 let state=(Math.imul(id+1,0x9e3779b1)^Math.imul(cycle,0x85ebca6b))>>>0;
 return ()=>{
  state=(state+0x6d2b79f5)>>>0;
  let x=state;x=Math.imul(x^x>>>15,x|1);
  x^=x+Math.imul(x^x>>>7,x|61);
  return ((x^x>>>14)>>>0)/4294967296
 }
}
// [x,z,look,conversation]. Links include the actual stairs, ramps, dock
// fingers and clearances around vendor counters. Street stops face stores
// from the sidewalk. A guest never walks unprotected into moving traffic.
const stops={
 west:[-84.6,-3.54,0],
 post:[-58.4,-3.6,-1],
 picnic:[-43.4,-4.24,1.5],
 snacks:[-19.27,-4.93,3.14,"snack"],
 chat:[-8,-3.6,-1,"talk"],
 gate:[0.2,-3,0],
 east:[29.49,-3.27,-1],
 gifts:[43.24,-4.89,3.14,"gift"],
 overlook:[58.1,-4.16,0],
 ocean:[72.4,-4.63,-1.2],
 city:[-17.4,-15.66,3.14,"shop"],
 palm:[5,-15.66,3],
 bench:[-4.2,-15.6,2.5],
 paws:[-27.6,-15.66,3.14,"shop"],
 arena:[-43,-15.66,3.14,"watch"],
 tech:[-59,-15.66,3.14,"shop"],
 pier:[-0.8,24.3,1.6],
 view:[0.86,51.3,1.6],
 rings:[-1.11,kiosks[0].z,-1.57,"watch"],
 prizes:[1.1,redemption.z+2.25,1.57,"shop"],
 cans:[-.82,kiosks[1].z,-1.57,"watch"],
 hoops:[-1.11,kiosks[2].z,-1.57,"watch"],
 market:[2.48,market149.z+1.46,1.57,"shop"],
 neck:[0.11,97.42,-1],
 wheel:[6.398158588604603,106.02193575034634,1.6,"wheel"],
 item:[5.7781585886046045,113.05193575034635,1.6,"wheel"],
 stage:[-4.18,107.62,-1.6,"stage"],
 hub:[-0.45,114,0],
 fish:[-7.6,139.44,0,"dock"],
 fishR:[5.5,139.44,0,"dock"],
 sand:[-15.2,9.5,0,"sand"],
 build:[-46.75,9.5,1.5,"sand"],
 volley:[-31.66,21.84,-1.49,"volley"],
 team:[-31.66,24.49,-1.7,"volley"],
 beach:[-12.2,22,0.5],
 beachN:[-12.2,34,1.6],
 dune:[-20.15,51.65,-1.6],
 marina:[-42.8,57,0,"dock"],
 boats:[-51.5,72.35,0,"dock"],
 ferry:[-33.1,91.4,0,"dock"],
 dock:[-58.9,51.5,-1.2,"dock"],
 castle:[39.55,10.7,-1.6,"sand"],
 tiki:[20.32,14.66,2.48,"drink"],
 school:[36.52,17.83,3.14,"surf"],
 coast:[42.33,33.01,1.5,"surf"],
 surf:[39.62,43.43,0,"surf"],
 spray:[13.5,17.56,-1.6],
 sun:[9.15,32.5,1.6],
 water:[27.64,56.9,0],
 tide:[61.27,57.57,0],
 sunset:[71.16,51.67,0],
 board:[22.28,42.61,0,"surf"]
};
const links=[
 ["west","post"],
 ["post","picnic"],
 ["picnic","snacks",[-25,-3.7],[-19.4,-4.7]],
 ["snacks","chat",[-19.4,-4.7]],
 ["chat","gate"],
 ["gate","east",[7.65,-3.79]],
 ["east","gifts"],
 ["gifts","overlook"],
 ["overlook","ocean"],
 ["tech","arena"],
 ["arena","paws"],
 ["paws","city"],
 ["city","bench"],
 ["bench","palm"],
 ["palm","gate"],
 ["chat","bench"],
 ["snacks","city",[-19.4,-4.7],[-25,-3.7],[-25,-9.7]],
 ["post","tech"],
 ["gate","pier"],
 ["pier","view"],
 ["view","rings"],
 ["rings","prizes"],
 ["prizes","cans"],
 ["cans","market"],
 ["market","hoops"],
 ["hoops","neck"],
 ["neck","wheel"],
 ["wheel","item"],
 ["item","hub"],
 ["hub","stage"],
 ["stage","neck"],
 ["hub","fish",[0,139.2]],
 ["fish","fishR"],
 ["fishR","hub",[0,139.2]],
 ["chat","sand"],
 ["sand","build"],
 ["build","team",[-32.07,10.72],[-31.66,15.3]],
 ["team","volley"],
 ["volley","beach",[-31.66,14.14],[-16.63,14.1],[-12.2,18.9]],
 ["beach","sand"],
 ["volley","sand",[-31.66,15.3],[-31.3,10.72],[-17.62,10.72]],
 ["beach","beachN"],
 ["beachN","dune",[-15,38.46],[-15,42.4],[-18.1,45.1]],
 ["dune","marina",[-38,51],[-42.8,54.2]],
 ["marina","dock",[-42.8,54.2],[-49,51]],
 ["dock","build",[-57.8,41.9],[-57.8,13.84],[-54.7,10.72]],
 ["marina","boats",[-42.8,72.35]],
 ["boats","ferry",[-42.8,72.35],[-42.8,91.4]],
 ["ferry","marina",[-42.8,91.4]],
 ["picnic","build",[-55,-3.8]],
 ["east","castle",[36,-3.8],[36,4.1]],
 ["castle","school",[36,10.7]],
 ["school","coast"],
 ["coast","surf"],
 ["surf","board"],
 ["board","sun"],
 ["sun","spray",[4,21],[14,17.56]],
 ["spray","school",[22,17.56]],
 ["tiki","spray",[22,14.66],[22,16.16],[22,17.56]],
 ["tiki","school",[22,14.66],[22,16.16],[22,17.56]],
 ["sun","beachN",[10,34.96]],
 ["sun","water",[14,34.96],[10,47]],
 ["water","board",[33.71,44.7]],
 ["surf","tide",[52,42],[62,51]],
 ["tide","sunset"],
 ["sunset","coast"],
 ["water","tide",[56,58]],
 ["school","east",[36,-3.8]],
 ["gate","spray",[1.5,17.56],[10,17.56]],
 ["gate","sand",[-8.65,-3.8]]
];
const demos={wheel:[wheelStand,'prizeWheelDemo20'],item:[itemWheelStand,'itemWheelDemo20'],stage:[vaultCenter]};
const nodes=Object.keys(stops),roads=new Map(nodes.map(id=>[id,[]]));
function link(a,b,via){
 let length=0,prev=stops[a];
 const path=[...via,stops[b]].map(([x,z])=>{
  const dx=x-prev[0],dz=z-prev[1],d=Math.hypot(dx,dz);
  const segment={x:prev[0],z:prev[1],dx,dz,length:d,heading:Math.atan2(dx,dz)};
  prev=[x,z];length+=d;return segment
 });
 roads.get(a).push({a,b,path,length})
}
for(const [a,b,...via] of links){link(a,b,via);link(b,a,via.reverse())}
// A shortest return tree for each anchor. Prepared once, without collision
// sampling or a map-wide route search on the render thread.
function returnTree(home){
 const distance=new Map([[home,0]]),next=new Map(),queue=[home];
 for(let i=0;i<queue.length;i++){
  const node=queue[i];
  for(const e of roads.get(node)){
   const d=distance.get(node)+e.length;
   if(d>=(distance.get(e.b)??Infinity))continue;
   distance.set(e.b,d);next.set(e.b,roads.get(e.b).find(r=>r.b===node));queue.push(e.b)
  }
 }
 return {next,distance}
}
const clamp=n=>Math.max(0,Math.min(1,n)),ease=n=>(n=clamp(n),n*n*(3-2*n));
// A visit has a purpose at each stop. Estimate the time for a conversation,
// a purchase or a rally separately from the walking time between them.
const interests={
 west:'photo',post:'pier',picnic:'snack',east:'pier',overlook:'photo',ocean:'beach',
 pier:'pier',view:'photo',beach:'beach',beachN:'photo',dune:'beach',sun:'beach',
 sand:'sand',spray:'beach',water:'beach',tide:'photo',sunset:'photo',fish:'fish',fishR:'fish'
};
const interest=k=>interests[k]||stops[k][3];
const goals=nodes.filter(interest);
const dwell={shop:21,snack:18,drink:18,watch:20,photo:12,stage:18,wheel:14,
 fish:34,sand:28,volley:26,surf:19,beach:15,dock:20,talk:22,view:10};
const runners=new Set([2,10,18,22,31,35,38]);
function outing(id,home,goal,round,period,pace,jog){
 const random=ticket130(id,round),from=trees.get(home),to=trees.get(goal);
 // Choose a different destination on the way to the next timed rendezvous.
 // Both legs follow shortest paths. Reversing direction is possible only
 // after the visitor has actually reached their chosen destination.
 const budget=(period-(jog?34:55))*pace;
 let via,score=Infinity;
 for(const k of goals){
  const a=from.distance.get(k),b=to.distance.get(k),total=a+b;
  if(a<7||b<7||total>(period-25)*pace)continue;
  const value=Math.abs(total-budget)+Math.abs(a-b)*.13+random()*66+
    (interest(home)===interest(k)||interest(k)===interest(goal)?24:0);
  if(value<score){via=k;score=value}
 }
 const way=[];
 let point=home,distance=0;
 function leg(dest){
  const tree=trees.get(dest);
  while(point!==dest){
   const e=tree.next.get(point);
   way.push(e);distance+=e.length;point=e.b
  }
 }
 if(via)leg(via);
 leg(goal);
 const marks=new Set([home,goal,via]);
 const pauses=new Map(),optional=[];
 let traversed=0;
 for(const [i,e] of way.entries()){
  traversed+=e.length;
  const name=e.b;
  if(name===via||i===way.length-1)pauses.set(i,traversed);
  else if(interest(name)&&!marks.has(name)){
   optional.push({name,i,d:traversed,rank:random()});
   marks.add(name)
  }
 }
 const rest=period-distance/pace;
 for(const o of optional.sort((a,b)=>a.rank-b.rank)){
  if(pauses.size>=Math.min(jog?3:5,Math.max(2,Math.round(rest/20))))break;
  if(o.d<10||[...pauses.values()].some(d=>Math.abs(o.d-d)<10))continue;
  pauses.set(o.i,o.d)
 }
 let time=0,total=0;
 const visits=new Map();
 for(const i of pauses.keys()){
  const topic=interest(way[i].b)||'view';
  const w=(dwell[topic]||15)*(.77+random()*.46);
  visits.set(i,{topic,w});total+=w
 }
 const maxTime=period-distance/(jog?2.74:1.66);
 const minTime=period-distance/(jog?1.88:1.12);
 const stay=Math.min(maxTime,Math.max(minTime,rest*.65+total*.35));
 const speed=distance/(period-stay),agenda=[];
 for(const [i,e] of way.entries()){
  for(const part of e.path){
   const start=time;time+=part.length/speed;
   agenda.push({part,start,end:time,rest:0})
  }
  const visit=visits.get(i);
  if(!visit)continue;
  const {topic,w}=visit,stop=stops[e.b],[x,z,look]=stop,[stand,key]=demos[e.b]||[];
  const duration139=w*stay/total,start=time;
  time+=duration139;
  const yaw=stand?Math.atan2(stand.x-x,stand.z-z):look;
  agenda.push({x,z,yaw,travelYaw:e.path.at(-1).heading,start,end:time,rest:duration139,
    activity:{stop,stand,key,topic,destination:e.b,duration139,elapsed139:0,won139:random()<.42}})
 }
 return {agenda,speed}
}
// Over a long visit every slot can reach every attraction. Consecutive
// anchors are neighbors on a broad walk around the coast. Detours in
// between are independent for each walker, and never depend on page age.
const promenade=('west post tech arena paws city bench palm chat snacks picnic build team volley beach beachN dune marina boats ferry dock sand spray sun board water tide sunset coast surf school tiki castle ocean overlook gifts east gate pier view rings prizes cans hoops market neck wheel item hub fishR fish stage neck market rings view pier gate snacks').split(' ');
const trees=new Map(nodes.map(k=>[k,returnTree(k)]));
// Two runners turn back after crossing the town centre, one on each phone
// and desktop route from each end. Two more run the full length on desktop.
// Widen the passing lanes gradually for the U-turns, keeping them clear of
// the welcome booth and cafe seating in the narrower central passage.
function shoreRun146(west,east,pace,offset){
 const radius=1.15,straight=east-west,leg=straight+radius*Math.PI;
 const interval=leg*2/pace;
 return {topic:'view',jog139:true,pace,circuit:true,sand673:false,interval,at(t,m){
  const phase=(t+offset)/interval;
  const distance=(phase-Math.floor(phase))*leg*2;
  const dir=distance<leg?1:-1,d=dir===1?distance:distance-leg;
  const start=dir===1?west:east,end=dir===1?east:west;
  if(d<straight){
   const u=Math.max(0,1-Math.min(d,straight-d)/9);
   const span=.49+(radius-.49)*ease(u);
   const slope=(radius-.49)*6*u*(1-u)*(d<straight/2?-1:1)/9;
   m.x=start+dir*d;m.z=-3.86+dir*span;
   m.yaw=Math.atan2(dir,dir*slope)
  }else{
   const a=(d-straight)/radius;
   m.x=end+dir*radius*Math.sin(a);m.z=-3.86+dir*radius*Math.cos(a);
   m.yaw=Math.atan2(dir*Math.cos(a),-dir*Math.sin(a))
  }
  m.travelYaw=m.yaw;m.jog139=true;m.walk=1;m.browse=0;m.activity=undefined;
  m.phase=distance*2*Math.PI/1.54;m.remaining=(leg-d)/pace;
  return m
 }}
}
function tour(start,id){
 const west=westEdge146+2.9,east=eastEdge146-2.9;
 if(id===2)return shoreRun146(west,18,2.31,0);
 if(id===18)return shoreRun146(-32,east,2.23,(east+32+1.15*Math.PI)/2.23);
 if(id===10)return shoreRun146(west,east,2.35,71);
 if(id===22)return shoreRun146(west,east,2.27,279);
 const jog139=runners.has(id),period=159+id%7*3,pace=jog139?2.21+.05*(id%4):1.26+.06*(id%5);
 const offset=promenade.indexOf(start),direction=id%2?1:-1;
 const anchor=lap=>promenade[((offset+(3*lap+Math.floor(lap/2))*direction)%promenade.length+promenade.length)%promenade.length];
 let round,agenda,index=0;
 return {topic:'view',jog139,pace,circuit:true,sand673:id>=37,interval:period,at(t,m){
  const clock=t+id*117.432,lap=Math.floor(clock/period),sec=clock-lap*period;
  if(round!==lap){
   round=lap;
   const home=anchor(lap),goal=anchor(lap+1);
   const trip=outing(id,home,goal,lap,period,pace,jog139);
   agenda=trip.agenda;this.pace=trip.speed;index=0
  }
  if(sec<agenda[index].start)index=0;
  while(index<agenda.length-1&&sec>=agenda[index].end)index++;
  const a=agenda[index],elapsed=sec-a.start;
  m.activity=a.activity;m.remaining=a.end-sec;
  if(a.activity)a.activity.elapsed139=elapsed;
  m.jog139=jog139&&!a.rest;
  m.travelYaw=a.rest?a.travelYaw:a.part.heading;
  if(!a.rest&&index&&elapsed<.65){
   const before=agenda[index-1],angle=before.rest?before.travelYaw:before.part.heading;
   const turn=m.travelYaw-angle;
   m.travelYaw=angle+Math.atan2(Math.sin(turn),Math.cos(turn))*ease(elapsed/.65)
  }
  if(a.rest){
   m.x=a.x;m.z=a.z;m.yaw=a.yaw;m.walk=0;
   m.browse=ease(elapsed/.45)*ease(m.remaining/.6)
  }else{
   const p=a.part,u=clamp(elapsed/(a.end-a.start));
   m.x=p.x+p.dx*u;m.z=p.z+p.dz*u;m.yaw=p.heading;m.walk=1;m.browse=0
  }
  m.phase=sec*this.pace*2*Math.PI/1.54;
  return m
 }}
}
// Preserve the historical array order for network hit slots and families.
// The last four are still appended after seated visitors and companions.
const homes=('picnic snacks post gifts overlook east west ocean pier view rings prizes neck fish tiki school surf board water tide boats ferry marina dune build volley tech arena chat paws cans coast dock beachN wheel item stage beach sand spray sun').split(' ');
const tours=homes.map(tour);
export const itineraries=tours.slice(0,34),hubTrips=tours.slice(34,37),sandWalks673=tours.slice(37);
