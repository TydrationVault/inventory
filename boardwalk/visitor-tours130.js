// The room clock selects a complete outing. Slot IDs never depend on which
// guests are visible. Consecutive outings share an endpoint, so a late join
// needs one small timetable, never a replay of the day's pedestrian traffic.
import {wheelStand,itemWheelStand,vaultCenter} from './layout.js?v=0728212e06';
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
 rings:[-1.11,67.55,-1.6,"watch"],
 prizes:[1.1,71.4,1.55,"shop"],
 cans:[-0.82,77,-1.57,"watch"],
 hoops:[-1.11,83.4,-1.4,"watch"],
 market:[2.4800000000000004,83.38,1.6,"shop"],
 neck:[0.11,97.42,-1],
 wheel:[6.398158588604603,106.02193575034634,1.6,"wheel"],
 item:[5.7781585886046045,113.05193575034635,1.6,"wheel"],
 stage:[-4.18,107.62,-1.6,"stage"],
 hub:[-0.45,114,0],
 fish:[-7.6,139.44,0,"dock"],
 fishR:[5.5,139.44,0,"dock"],
 sand:[-15.2,9.5,0,"sand"],
 build:[-46.75,9.5,1.5,"sand"],
 volley:[-30.5,18.11,0,"volley"],
 team:[-42.5,18.11,0,"volley"],
 beach:[-13.5,22,0.5],
 beachN:[-16.2,34,1.6],
 dune:[-20.15,51.65,-1.6],
 marina:[-42.8,57,0,"dock"],
 boats:[-51.5,72.35,0,"dock"],
 ferry:[-33.1,91.4,0,"dock"],
 dock:[-58.9,51.5,-1.2,"dock"],
 castle:[12.9,7.5,-1.6,"sand"],
 tiki:[21.28,15.82,3.14,"drink"],
 school:[36.52,17.83,3.14,"surf"],
 coast:[42.33,33.01,1.5,"surf"],
 surf:[39.62,43.43,0,"surf"],
 spray:[13.5,16.5,-1.6],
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
 ["cans","hoops"],
 ["hoops","market"],
 ["market","neck"],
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
 ["build","team"],
 ["team","volley"],
 ["volley","beach",[-27.5,19.3]],
 ["beach","sand"],
 ["volley","sand"],
 ["beach","beachN"],
 ["beachN","dune"],
 ["dune","marina",[-38,51],[-42.8,54.2]],
 ["marina","dock",[-42.8,54.2],[-49,51]],
 ["dock","build",[-48.9,10.5]],
 ["marina","boats",[-42.8,72.35]],
 ["boats","ferry",[-42.8,72.35],[-42.8,91.4]],
 ["ferry","marina",[-42.8,91.4]],
 ["picnic","build",[-55,-3.8]],
 ["east","castle",[36,-3.8],[36,4.1]],
 ["castle","tiki",[19,17.56]],
 ["tiki","school"],
 ["school","coast"],
 ["coast","surf"],
 ["surf","board"],
 ["board","sun"],
 ["sun","spray",[4,21],[14,17.56]],
 ["spray","castle"],
 ["tiki","spray"],
 ["sun","beachN",[10,34.96]],
 ["sun","water",[14,34.96],[10,47]],
 ["water","board",[33.71,44.7]],
 ["surf","tide",[52,42],[62,51]],
 ["tide","sunset"],
 ["sunset","coast"],
 ["water","tide",[56,58]],
 ["school","east",[36,-3.8]],
 ["gate","castle",[2,17.56],[10,17.56],[9,10.5]],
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
function outing(id,home,goal,round,tree,period,pace){
 const random=ticket130(id,round),visited=new Set([home]),way=[];
 let point=home,distance=0,previous=null;
 const budget=period*pace*.77;
 function follow(edge){
  way.push(edge);visited.add(edge.b);distance+=edge.length;previous=point;point=edge.b
 }
 // Try unworn paths first. Leave room for the walk back, even after a
 // long detour. Only reverse at a dead end or when a loop is complete.
 for(let i=0;i<18;i++){
  let best=null,score=-Infinity;
  for(const edge of roads.get(point)){
   if(edge.b===previous&&roads.get(point).length>1)continue;
   const roundTrip=distance+edge.length+tree.distance.get(edge.b);
   if(roundTrip>budget+38)continue;
   const weight=random()-(visited.has(edge.b)?1.1:0);
   if(weight>score){best=edge;score=weight}
  }
  if(!best)break;
  follow(best);
  if(distance+tree.distance.get(point)>budget-16&&way.length>=5)break;
  if(point===home&&distance>budget*.7)break
 }
 while(point!==goal)follow(tree.next.get(point));
 const pauses=way.map(({b},i)=>{
  if(demos[b])return b==='stage'?13:9;
  if(i===way.length-1||way[i+1]?.b===way[i].a||stops[b][3])return 6+random()*5;
  return random()>.46?2.5+random()*3.5:0
 });
 const total=pauses.reduce((a,b)=>a+b,0);
 const rest=clamp(1-distance/(period*pace))*period;
 const target=Math.max(Math.min(period*.35,Math.max(25,rest)),Math.min(52,total));
 const dwells=pauses.map((pause,i)=>{
  const k=way[i].b,min=k==='stage'?11:demos[k]?7.5:0;
  return Math.max(min,Math.min(15,pause*target/total))
 });
 const pauseTime=dwells.reduce((a,b)=>a+b,0);
 const speed=distance/(period-pauseTime);
 const agenda=[];let time=0;
 for(const [i,e] of way.entries()){
  for(const part of e.path){
   const start=time;
   time+=part.length/speed;
   agenda.push({part,start,end:time,rest:0})
  }
  if(!pauses[i])continue;
  const stop=stops[e.b], [x,z,look,topic='view']=stop;
  const [stand,key]=demos[e.b]||[];
  const rest=dwells[i],start=time;
  time+=rest;
  const yaw=stand?Math.atan2(stand.x-x,stand.z-z):look;
  agenda.push({x,z,yaw,travelYaw:e.path.at(-1).heading,start,end:time,rest,activity:{stop,stand,key,topic,destination:e.b}})
 }
 return {agenda,speed}
}
// Over a long visit every slot can reach every attraction. Consecutive
// anchors are neighbors on a broad walk around the coast. Detours in
// between are independent for each walker, and never depend on page age.
const promenade=('west post tech arena paws city bench palm chat snacks picnic build team volley beach beachN dune marina boats ferry dock sand spray sun board water tide sunset coast surf school tiki castle ocean overlook gifts east gate pier view rings prizes cans hoops market neck wheel item hub fishR fish stage neck market rings view pier gate snacks').split(' ');
const trees=new Map(promenade.map(k=>[k,returnTree(k)]));
function tour(start,id){
 const period=219+id%7*7,pace=1.24+.07*(id%5);
 const offset=promenade.indexOf(start),direction=id%2?1:-1;
 const anchor=lap=>promenade[((offset+lap*direction)%promenade.length+promenade.length)%promenade.length];
 let round,agenda,index=0;
 return {topic:'view',pace,circuit:true,sand673:id>=37,interval:period,at(t,m){
  const clock=t+id*117.432,lap=Math.floor(clock/period),sec=clock-lap*period;
  if(round!==lap){
   round=lap;
   const home=anchor(lap),goal=anchor(lap+1);
   const trip=outing(id,home,goal,lap,trees.get(goal),period,pace);
   agenda=trip.agenda;this.pace=trip.speed;index=0
  }
  if(sec<agenda[index].start)index=0;
  while(index<agenda.length-1&&sec>=agenda[index].end)index++;
  const a=agenda[index],elapsed=sec-a.start;
  m.activity=a.activity;m.remaining=a.end-sec;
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
