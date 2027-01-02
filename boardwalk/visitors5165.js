import {styleVisitor} from './visitor-closet24.js';
import {pierY,promenadeY,westEdge146,eastEdge146} from './promenade-layout.js';
import {createCycle682,poseCycle682} from './cycle682.js';
import {vaultTurns,visitorKey} from './visitor-vault22.js';
import {stepVisitor} from './visitor-motion20.js';
import {visitors16} from './guests16.js';
import {ticket130} from './visitor-tours130.js';
import {roomTime518} from './waves518.js';
import {paceRider} from './riders518.js';
// Local visitors follow complete trips. They share player rigs and the
// walking surface, but never acquire a player ID or call a game action.
import * as T from './three.js?v=18a1fb25';
import {person,dispose} from './person.js?v=18cdd21ccb';
import {kiosks,market149,vaultCenter} from './layout.js?v=0728212e06';
import {leisureCraft} from './patrol515.js?v=2612271115';
import {surfVisitors} from './visitor-surf.js';
import {overheard,actorVoice} from './conversation64.js';
export {overheard};
import {transport,publicPedestrian131} from './traffic5165.js?v=2612271115';
import {mobile} from './coast-performance.js';
import {sculpture,sandExample} from './sand-model.js?v=18f5be870a';
import {activity139} from './visitor-activities139.js';
import * as words from './people517.js?v=2612271115';

const PI=Math.PI,tau=2*PI;
const clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,n)),smooth=n=>(n=clamp(n),n*n*(3-2*n));
const around=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
const looks=[
 ['fem','#985c3b','#2d1c19','ponytail','#f58b46','#176986','flannel','shorts','average'],
 ['masc','#b87a58','#35261c','short','#61cfe0','#21364a','tee','shorts','slim',.739],
 ['masc','#edb089','#b0a698','short','#0f5e68','#e8d0aa','polo','shorts','broad'],
 ['fem','#d5966d','#3e271f','wavy','#fff4cd','#aa3d38','tank','shorts','athletic'],
 ['fem','#eab78a','#6f451f','bob','#df5553','#1f527c','tee','jeans','slim',.81],
 ['masc','#b37453','#241c1c','quiff','#fcac36','#183043','hoodie','shorts','athletic'],
 ['fem','#78462d','#21191b','pixie','#468a82','#f2e1cb','tank','shorts','average'],
 ['masc','#c28158','#2c2120','short','#4f78ba','#b5935b','hoodie','shorts','slim',.76],
 ['fem','#d59261','#46231b','ponytail','#b16cc1','#2d4165','tee','jeans','average',.696],
 ['masc','#935133','#251d18','short','#efca4b','#1b4474','tank','shorts','athletic'],
 ['fem','#d99b70','#41271d','ponytail','#fb7353','#132d4a','tank','shorts','athletic'],
 ['masc','#ad6144','#211919','short','#139491','#f1dca1','tee','shorts','average'],
 ['fem','#784325','#251a17','bob','#a257bc','#e0f1ec','tee','shorts','athletic'],
 ['masc','#a25a3e','#332215','short','#c76832','#2d443e','tee','shorts','athletic'],
 ['fem','#e9b78e','#52342a','ponytail','#5787a1','#242734','tee','shorts','athletic']
];
function character(scene,signal,id,contact,share){
 const [body,skin,hairColor,hair,topColor,bottomColor,top,bottom,build,s=1]=looks[id];
 const root=new T.Group();root.scale.setScalar(s);root.visible=false;
 root.name='Visitor • '+id;scene.add(root);
 const actor={root,id,s,age:0,sample:new T.Vector3(),last:new T.Vector3(),fresh:true};
 const options=styleVisitor({body,skin,hairColor,hair,topColor,bottomColor,top,bottom,build,...(s<.87?{facial:'none'}:{})},id,share?'walk':id>=11?'atv':'surf');
 actor.appearance671=options;
 person(options,signal,true).then(avatar=>{
  if(signal.aborted){dispose(avatar.group);return}
  actor.model=avatar;
  root.add(avatar.group);
  share?.(id,avatar,options);
  if(contact)root.add(contact(.99,.68,.39))
 }).catch(err=>{if(!signal.aborted)console.warn('Visitor unavailable',err.message)});
 return actor
}
function visible(g,cam,dt,radius=.47,d=120){
 if(g.punchReturn667?.place){g.root.visible=false;return false}
 const p=g.root.position,v=g.sample.copy(p);v.y+=.95;v.applyMatrix4(cam.matrixWorldInverse);
 const depth=-v.z,margin=radius+1.1,proj=cam.projectionMatrix.elements;
 // Keep near rigs warm through a fast orbit, even on frames between
 // simulation steps. The renderer still clips geometry behind the lens.
 const range2=v.lengthSq();
 g.root.visible=!!g.model&&(range2<100||(depth>-.35&&depth<d&&Math.abs(v.x)<depth/proj[0]+margin&&Math.abs(v.y)<depth/proj[5]+margin));
 if(!g.root.visible){g.fresh=true;return false}
 g.age+=dt;
 // Only the distant skeletal pose runs less often. Motion, visibility and
 // interactive visitors still update at their usual cadence, even in zoom.
 const live=g.nudge25||g.punchWindup||g.punchReturn667||g.busy25||g.react||cam.userData.telescope518;
 const zoom=Math.max(1,cam.zoom);
 const band=live?1:range2>2025*zoom*zoom?4:range2>400*zoom*zoom?2:1;
 // Spread the first pose refresh across frames when a group comes into view.
 if(g.fresh||g.poseBand!==band){
  g.poseBand=band;g.poseInterval=(1+g.id%band)/60;
  if(g.fresh)return true
 }
 if(g.age<g.poseInterval-.0001)return false;
 g.poseInterval=band/60;
 return true
}
function animate(g,t,walk,motion,stage=''){
 const p=g.root.position,model=g.model,dt=g.fresh?.03:Math.min(.143,g.age);
 const dist=walk&&!g.fresh?Math.min((g.punchReturn667?8.65:g.recover130?4.1:2.6/g.s)*dt,g.last.distanceTo(p)/g.s):0;
 model.group.userData.chaseRun671=!!g.recover130||!!g.punchReturn667&&!g.punchReturn667.swim;
 model.surf(g.punchWindup?'':stage,t);model.act(motion?.kind||null,motion?.t||0);
 const route=g.punchReturn667;
 const air=route?.air?{flying:true,age:route.airAge,lift:.75,v:route.up}:undefined;
 model.update(dt,dist,dt>0?dist/dt:0,air,g.duck||0);
 g.last.copy(p);g.age=0;g.fresh=false
}
const local=(k,x,z)=>[k.x+x*k.c+z*k.s,k.z-x*k.s+z*k.c];

export function itinerary(stop,booth,i){
 const offset=i===0?0:i===1?.83:i===2?-.86:1.54;
 // Keep the same side of the steps at each landing. Friends fan out
 // when they reach the planks, then form a semicircle at the booth.
 const entry=stop+.54;
 // Use the open stair aisle east of the snack stand. The old centerline
 // at -19.36 crossed the counter before reaching the promenade.
 const shore=stop>0?5.43:stop<-10?-15.6:-3.66;
 const centre=stop>0?.97:stop<-10?-.81:.04;
 const x=centre+offset*.57;
 const steps=[[entry,-18.72],[entry,-17.12],[entry+offset*.55,-15.66],[entry+offset*.55,-9.72],
 [shore+offset*.55,-9.72],[shore+offset*.55,-9.4],[shore+offset*.55,-6],[shore+offset*.55,-4.85],[x,-3.56],[x,1],[x,8],[x,39],[x,59],[x,65],[x-.69,booth.z-3],
  local(booth,offset*.8,3.61),local(booth,[-1.14,1.14,-1.67,1.67][i],i<2?1.4:2.42)];
 return trail(steps)
}
// A walk along straight pieces, measured once.
export function trail(steps){
 const route=[];
 let length=0;
 for(const [x,z] of steps){
  const last=route.at(-1);
  if(last)length+=Math.hypot(x-last.x,z-last.z);
  route.push({x,z,d:length})
 }
 function walk(distance){
  const t=clamp(distance,0,length);
  let i=1;while(i<route.length-1&&route[i].d<t)i++;
  const l=route[i-1],r=route[i],u=(t-l.d)/Math.max(.0001,r.d-l.d);
  return [l.x+(r.x-l.x)*u,l.z+(r.z-l.z)*u]
 }
 return {walk,length,route}
}
function steering(g,base,yaw,dt,locals,crowd){
 const speed=stepVisitor(g,base[0],base[1],yaw,dt,crowd,locals);
 if(g.placed)g.root.rotation.y=g.heading;
 return speed>.08
}
// What people do on the round dock and by the stairs besides playing. Every spot is off the shooting lanes, shop counters,
// fishing bays and doors.
const west=kiosks[1],south=kiosks[0],north=kiosks[2];
export const haunts={
 photo:{at:[[-2.46,104.05],[-3.48,104.68]],face:[[-3.48,104.68],[-2.46,104.05]],stay:[11,18],say:'photo'},
 icecream:{at:[market149.at(-3.14,2.24),market149.at(-1.88,2.39)],face:[[market149.x,market149.z]],stay:[21,30],say:'scoop'},
 fishing:{at:[[3.6,148],[4.52,146.7]],face:[[3.6,155],[3.6,148]],stay:[36,50],say:'fish'},
 stage:{at:[vaultCenter.at(-2.17,3.14),vaultCenter.at(2.17,3.14),vaultCenter.at(-2.95,3.49),vaultCenter.at(2.95,3.49)],face:[[vaultCenter.x,vaultCenter.z]],stay:[16,25],say:'stage'},
 gull:{at:[[-2.86,102.32],[-3.77,103.81]],face:[[-10,109],[-10,103.3]],stay:[13,18],say:'gull'},
 shop:{at:[market149.at(-1.47,1.97),market149.at(.63,2.27)],face:[[market149.x,market149.z]],stay:[12,20],say:'shop'},

 talk:{at:[[2,90.69],[2.85,91.13]],face:[[2.85,91.13],[2,90.69]],stay:[14,22],say:'talk'},
 rings:{at:[local(south,1.9,3.96),local(south,2.5,3.15)],face:[[south.x,south.z]],stay:[14,20],say:'watch'},
 cans:{at:[local(west,-1.63,3.94),local(west,1.47,3.78)],face:[[west.x,west.z]],stay:[14,20],say:'watch'},
 hoops:{at:[local(north,-1.93,3.88),local(north,-1.02,4.44)],face:[[north.x,north.z]],stay:[14,20],say:'watch'}
};
export const beaches={
 drink:{at:[[20.32,14.66],[23.68,14.66]],face:[[22,12.5]],stay:[13,17],say:'drink'},
 castle:{at:[[40.15,8.7],[41,7.95]],face:[[41,7.95],[40.15,8.7]],stay:[16,24],say:'sand'},
 cove:{at:[[-6.5,7.5],[-5.75,6.65],[-5.21,8.09],[-6.23,8.49]],face:[[-5.75,6.65],[-6.5,7.5],[-6.23,8.49],[-5.21,8.09]],stay:[16,24],say:'sand'}
};
export function excursion(route,booth,i,kind,slot){
 const place=haunts[kind]||beaches[kind],spot=place.at[slot],face=place.face[slot%place.face.length],offset=i===0?0:i===1?.83:i===2?-.86:1.54;
 let steps,from=route.length;
 if(kind==='fishing'){
  const x=i?.51:-.47;
  steps=[route.walk(from),local(booth,offset*.8,3.58),[x,97.42],[x,114],[x,139.24],[spot[0],144],spot]
 }else if(haunts[kind])steps=[route.walk(route.length),local(booth,offset*.8,3.58),[0,spot[1]],spot];
 else{
  from=route.route.find(p=>p.z===-4.85).d;const x=spot[0]>0?36:-8;
  const lane=x+offset*.7;
  steps=[route.walk(from),[lane,-3.3],[lane,3.4]];
  if(kind==='drink'){
   // Use the wooden approach, climb the front steps side by side, then
   // fan out on the deck. The exit replays this path in reverse.
   const apron=17.56+offset*.53,door=22+(slot? .44:-.44);
   steps.push([lane,apron],[door,apron],[door,16.16],[door,14.66])
  }else if(kind==='cove')steps.push([-7+offset*.3,5.4+offset*.3]);
  steps.push(spot)
 }
 const t=trail(steps);
 // Back from an outing they wait clear of the throw line, where the walk home starts.
 return {...t,kind,spot,face,from,hub:haunts[kind]?t.route[1].d:0}
}
// Reuse the sand studio's authored castle and its per-stroke boundaries.
// One tiny, non-interactive practice sculpture at each family spot. Build
// this during scene setup, never while someone walks onto the beach.
function fort139(group,signal,place){
 // Skip tall flags and palms where the builders' hands are working.
 const studio={},fort=sculpture(sandExample.filter(([tool])=>tool!==7&&tool!==9),studio);
 const mesh=fort.children[0],steps=studio.offsets;
 const [[x,z],[u,v]]=place.at;
 fort.name='Sand studio • shared beach fort';fort.visible=false;
 fort.position.set((x+u)*.5,.001,(z+v)*.5);
 fort.rotation.y=Math.atan2(z-v,u-x);
 fort.scale.setScalar(.211);
 group.add(fort);
 signal.addEventListener('abort',()=>{
  mesh.geometry.dispose();mesh.material.dispose();fort.removeFromParent()
 },{once:true});
 let previous=-1;
 return (since,duration)=>{
  fort.visible=since>0&&since<duration+21;
  if(!fort.visible)return;
  // Sink the completed fort into the sand once the builders are
  // back on the promenade. The start and end use room time, so a
  // late joiner sees the same completed steps as other visitors.
  fort.position.y=.001-.46*smooth((since-duration-17)/4);
  const fraction=smooth((since-.7)/(duration-3.1));
  const built=1+Math.floor((steps.length-2)*fraction);
  if(built!==previous){
   mesh.geometry.setDrawRange(0,steps[built]/3);previous=built
  }
 }
}
function party(scene,signal,contact,speech,crowd,social,stop,startBooth,members){
 const size=2,group=new T.Group(),activity=activity139(scene,signal);
 // Keep all nine stable network slot IDs and clothing donors. A party
 // only disembarks as a pair and stays together until boarding again.
 const desktop139=members[0]===2,enabled=!(desktop139&&mobile());
 const fort=desktop139?null:fort139(group,signal,stop>0?beaches.castle:beaches.cove);
 const games=kiosks.slice(0,3),base=games.indexOf(startBooth);
 const shuttle={period:40,opening:0,delay:0};
 scene.add(group);
 let people=[];
 const roster=members.map(id=>{
  const g=character(group,signal,id,contact,social.share);
  g.desktop139=desktop139;crowd.push(g);return g
 });
 // A shuttle tour is a multiple of the timetable. Each group gets a
 // different slot at the booths and a different sequence every outing.
 // Rejoining the room reconstructs just this trip at its current stop.
 const pace=1.58,cycle=4.7,breakTime=2.1;
 let state,age,booth,roundLength,shots,hold=0,clearing=0,lap,schedule,firstScoop;
 function plan(n){
  const random=ticket130(200+base,n);
  // Select the outing from shared room time. Repeat companions change
  // only while on the bus. A child's partner is always an adult.
  const pair=members.length===2?[0,1]:members.length===3?[0,n%3===0?1:2]:
    n%3===0?[0,1]:n%3===1?[0,2]:[1,3];
  people=pair.map(i=>roster[i]);
  const family=people.some(g=>g.s<.87);
  for(const g of roster){
   const here=people.includes(g);
   if(here)g.arrival139=Math.abs(n);
   g.guardian139=here&&family&&g.s>=.87;
   g.superPunch668=here&&!family;
   if(!here){g.root.visible=false;g.placed=false;g.fresh=true;g.react=null}
  }
  // A non-repeating succession of one- and two-stop advances avoids
  // putting every family on the same three-game rotation.
  booth=games[(base+Math.floor(n*Math.SQRT2)%3+3)%3];
  group.name='Visitors • '+booth.name;
  shots=booth.id==='rings'?9:5;roundLength=cycle*shots;
  const open=Object.keys(haunts).filter(k=>k!==booth.id&&k!=='fishing');
  const fishing=(n+base)%6===1;
  // Alternate a game-day itinerary with longer visits to activities.
  // A day at the fishing rail needs no stop to play on the approach.
  const beachDay=stop!==-19.97&&!fishing&&(n+base)%3!==1;
  // Reserve a location per pair. The shared random stream runs only at
  // plan time, never on a camera-dependent draw, conversation or throw.
  const beach=beachDay?(stop>0?(random()<.5?'castle':'drink'):'cove'):null;
  let outing=0,journey=0,toBeach=0,shore=0,home=0,kind,stay;
  for(const [i,g] of people.entries()){
   const route=g.route=itinerary(stop,booth,i);
   if(i%2===0){
    kind=fishing?'fishing':open[Math.floor(random()*open.length)];
    const [min,max]=haunts[kind].stay;stay=min+random()*(max-min)
   }
   const trip=g.outing=excursion(route,booth,i,kind,i%2);
   trip.stay=stay;trip.say=haunts[kind].say;
   const pier=g.pier=route.route.at(-2).d,entry=g.entry=route.route.find(p=>p.z===-4.85).d;
   journey=Math.max(journey,route.length/pace+i*.76);
   outing=Math.max(outing,(2*trip.length-trip.hub)/pace+i*.7+stay);
   const leave=(size-1-i)*.77;
   toBeach=Math.max(toBeach,leave+(pier-entry)/pace);
   home=Math.max(home,leave+(entry-1.72-i*.995)/pace);
   g.beach=null;
   if(beach&&i<beaches[beach].at.length){
    const away=g.beach=excursion(route,booth,i,beach,i);
    away.stay=beaches[beach].stay[0]+(n%5);away.say=beaches[beach].say;
    shore=Math.max(shore,2*away.length/pace+away.stay+i*.7)
   }
  }
  schedule=[];let elapsed=0;
  function add(name,seconds,leg){
   schedule.push({name,start:elapsed,end:elapsed+seconds,leg});elapsed+=seconds
  }
  add('out',journey+2.1);
  if(!fishing)add('play',(beachDay?roundLength:2*roundLength+breakTime));
  // Leave time for the walk to the beach. Do not send a family
  // to the other end of the pier when their stop is on the sand.
  const visit=beach&&elapsed+toBeach+shore+home+7<8*shuttle.period;
  if(!visit||elapsed+outing+toBeach+shore+home+8<8*shuttle.period)add('outing',outing+1);
  firstScoop=Infinity;
  if(visit){
   add('back',toBeach+1,1);
   if(beach!=='drink')firstScoop=elapsed+people[0].beach.length/pace;
   add('beach',shore+1)
  }
  add('back',home+(visit?0:toBeach)+2,visit?2:0);
  // Walk through the doors of the next shuttle, with a short wait on
  // the sidewalk, then stay out of the scene until the next visit.
  add('wait',Math.ceil((elapsed+2)/shuttle.period)*shuttle.period-elapsed);
  add('board',size*.76+.52);
  add('arrive',Infinity);
  lap=n;state=null;hold=clearing=0
 }
 function timetable(now){
  const span=9*shuttle.period;
  const clock=now-shuttle.opening-base*3*shuttle.period;
  let n=Math.floor(clock/span),sec=clock-n*span;
  // Preserve a locally delayed door opening without resetting a whole
  // outing. Once on the walkway, return to the shared target.
  if(shuttle.delay&&sec<shuttle.delay+5){
   sec-=shuttle.delay;
   if(sec<0){n--;sec+=span}
  }
  if(lap!==n)plan(n);
  const when=schedule.find(s=>sec<s.end);
  age=sec-when.start;
  if(fort)fort(sec-firstScoop,people[0].beach?.stay||0);
  if(state!==when.name){
   state=when.name;group.userData.state=state;
   for(const g of people){
    g.lag=g.sat=0;g.released=-1;
    g.trip=state==='outing'?g.outing:state==='beach'?g.beach:null;
    g.from=when.leg===2?g.entry:g.pier;
    g.to=when.leg===1||state==='beach'?g.entry:0
   }
  }
 }
 function tick(t,dt,cam,locals,quiet,self,paint=true,room=roomTime518()){
  if(!enabled)return;
  timetable(room);
  if(paint)activity.reset();
  // The whole group steps to the wings before someone reaches the throw
  // line. A short hold prevents circling players from starting a new shot.
  const active=cam.userData.activeBooth===booth.id;
  const occupied=active||globalThis.BWActivities?.open(booth.id)===false||locals.some((p,i)=>{
   if(!p||Math.abs(p.y-pierY)>1.38)return false;
   const dx=p.x-booth.x,dz=p.z-booth.z,side=dx*booth.c-dz*booth.s,front=dx*booth.s+dz*booth.c;
   return Math.abs(side)<2.54&&front>-.32&&front<((i===0&&quiet)?5.15:4.18)
  });
  hold=occupied?2.5:Math.max(0,hold-dt);
  clearing=clamp(clearing+(hold?1:-1)*dt,0,2.16);
  const yielding=hold>0||clearing>0;
  const home=state==='back'||state==='wait'||state==='board';
  const second=age>=roundLength+breakTime,roundTime=second?age-roundLength-breakTime:age;
  const playing=state==='play'&&!yielding&&roundTime<roundLength;
  const phase=roundTime%cycle,turn=Math.floor(roundTime/cycle)+(second?shots:0),shooter=second?1:0;
  group.userData.round=playing?(second?2:1):0;
  const [targetX,targetZ]=local(booth,0,-1);
  for(const [i,g] of people.entries()){
   // Let a wave finish, then ease back into the group's shared progress.
   // Reactions seen by only one player must not delay the rest of a tour.
   const busy=i===shooter&&playing,r=!busy&&g.react&&t>=g.react.start?g.react:null;
   g.busy25=busy||state==='board'||state==='arrive';
   if(g.react&&t>=g.react.end)g.react=null;
   if(r&&!g.guardian139&&people[1-i].s>=.87&&g.s>=.87&&state!=='play'&&state!=='wait'&&state!=='board')g.lag=Math.min(2,g.lag+dt);
   else if(g.lag>0)g.lag=Math.max(0,g.lag-.37*dt);
   const queue=1.72+(people[1].s<.87?1-i:i)*.995,off=i*.76,arrival=age-off-g.lag;
   const root=g.root,len=g.route.length;
   if(state==='arrive'||state==='out'&&age<off||state==='board'&&age>queue/pace){
    root.visible=false;g.fresh=true;g.placed=false;g.react=null;continue
   }
   // Keep the queue on the sidewalk. Everyone passes through the same
   // open sliding door in sequence rather than appearing at the destination.
   const progress=state==='out'?Math.min(len,arrival*pace):
    state==='back'?Math.max(g.to||queue,g.from-pace*Math.max(0,age-(size-1-i)*.77-g.lag)):
    state==='wait'?queue:state==='board'?clamp(queue-pace*age,0,queue):len;
   const base=g.route.walk(progress),look=g.route.walk(progress+(home?-.77:.75));
   // On an outing: walk there, stay a while, walk back.
   const away=(state==='outing'||state==='beach')&&g.trip;let since=-1;
   if(state==='beach'&&!away){const p=g.route.walk(g.to);base[0]=p[0];base[1]=p[1]}
   if(away){
    const u=age-i*.7-g.lag,there=away.length/pace;since=u-there;
    const d=u<there?Math.max(0,u*pace):since<away.stay?away.length:Math.max(away.hub,away.length-(since-away.stay)*pace);
    const a=away.walk(d),b=away.walk(d+(since<0?.75:-.75));
    base[0]=a[0];base[1]=a[1];look[0]=b[0];look[1]=b[1];
    if(since>=away.stay)since=-1
   }
   // Pull out of the booth in two small groups. Blend the last metres of
   // the walk with those same positions so departing friends never snap
   // back to the counter if it is still in use.
   // Make room on the same side as the rest of the family. Nobody
   // stands across the throw line from their guardian while it is busy.
   const side=base[1]<booth.z-5?-1:booth.id==='rings'?-1:1;
   // Teammates notice the player a fraction of a second apart. Stay
   // outside the throwing lane all the way to the return path.
   const retreat=active,d=len-progress;
   const blend=smooth((clearing-.22-.13*i)/1.49)*smooth(retreat?(10-d)/6:1-d/5.4);
   if(blend>0&&state!=='outing'&&state!=='beach'){
    // Walk around the camera before merging back into the plaza,
    // including at the farthest mastery shooting line.
    const wing=local(booth,side*(i?2.94:2.73),2.16+1.02*i+(retreat?Math.min(1.69,d):0));
    base[0]+=(wing[0]-base[0])*blend;base[1]+=(wing[1]-base[1])*blend
   }
   const stopped=state==='play'||!home&&progress>=len&&!away&&state!=='beach';
   let yaw=stopped?Math.atan2(targetX-base[0],targetZ-base[1]):Math.atan2(look[0]-base[0],look[1]-base[1]);
   if(since>=0)yaw=Math.atan2(away.face[0]-root.position.x,away.face[1]-root.position.z);
   else if(away&&Math.hypot(look[0]-base[0],look[1]-base[1])<.05||state==='beach'&&!away)yaw=root.rotation.y;
   const partner=people[1-i],other=partner.root.position;
   // Conversation faces the actual partner, even when a passing player
   // has shifted their mark. Look back at the view between exchanges.
   const conversing=since>=0&&(away.kind==='talk'||away.kind==='photo'||
    ['icecream','drink','shop','castle','cove'].includes(away.kind)&&since>5&&since%11<5)||
    state==='wait'&&age>1&&age%14<6;
   if(conversing&&partner.placed)yaw=Math.atan2(other.x-root.position.x,other.z-root.position.z);
   if(r)yaw=Math.atan2(r.x-root.position.x,r.z-root.position.z);
   // Let the real angler have the rail. Back up as a pair and watch.
   const angler=since>=0&&away.kind==='fishing'&&locals.some(q=>q&&q.y>pierY-1.6&&
    Math.abs(q.x-3.6)<4&&q.z>144);
   if(angler){base[0]=i?6.32:5.3;base[1]=143.7;yaw=0}
   if(!busy&&partner.placed&&!partner.nudge25&&!partner.punchReturn667&&
      !g.nudge25&&!g.punchReturn667&&state!=='board'&&state!=='play'&&
      g.placed){
    const gap=Math.hypot(other.x-root.position.x,other.z-root.position.z);
    if(gap>2.45&&Math.hypot(base[0]-other.x,base[1]-other.z)>gap){
     base[0]=root.position.x;base[1]=root.position.z;
     yaw=Math.atan2(other.x-base[0],other.z-base[1])
    }
   }
   const moving=steering(g,base,yaw,dt,locals,social.walkers);
   if(!g.placed){root.visible=false;continue}
   const arrived=Math.hypot(root.position.x-base[0],root.position.z-base[1])<.26&&!moving&&Math.abs(around(yaw,g.heading))<.32;
   g.duck=away||state==='beach'?0:smooth(1-progress/1.27);
   g.still=!moving&&!busy&&(since>=0||state==='play'||state==='wait');
   if(since>=0&&arrived&&!r&&away.kind==='stage'&&g.model)
    social.requestVault(g,away,t,away.stay-since,self,quiet,locals[0]);
   if(!paint){g.age+=dt;continue}
   const update=visible(g,cam,dt);
   if(g.s<.87&&(!partner.model||!partner.placed)){
    root.visible=false;g.fresh=true
   }
   if(!root.visible)continue;
   let act=null,pose=null;
   if(since>=0&&arrived&&!r){
    const u=since,left=away.stay-since;
    if(away.kind==='stage'){
     const age=t-away.started;
     if(age>=0&&age<1.1)pose={role:'day',age:t,motion:{browse:1,pull:age/1.1}};
     else if(age>=4.6&&age<6.6)act={kind:'clap',t:age-4.6};
     else if(self?.rare?.(root.position)>=0)act={kind:'cheer',t:u%2.85}
    }
    else if(away.kind==='gull'){const n=(u+i*2.1)%4.6;if(n<1.61)act={kind:{id:'cans',phase:n<.36?'aim':n<.94?'wind':'follow',progress:clamp(n<.94?(n-.36)/.58:(n-.94)/.67),x:0,y:.4}}}

    else if(away.kind==='castle'||away.kind==='cove'){if(left>.4&&u>.2)pose={role:'builder',age:t+i*1.3,dig139:Math.min(1,(u-.2)/.88,(left-.4)/.86)}}
    else if(away.kind==='photo'&&i&&u%7.76>1.35&&u%7.76<3.68)act={kind:'wave',t:(u%7.76)-1.35};
    else if(conversing&&away.kind!=='photo'&&u%7<1.5)act={kind:'laugh',t:u%7};
    else if(away.kind==='shop'){if((u+i*3)%8.2<1.8)act={kind:'point',t:(u+i*3)%8.2}}
    else if(['rings','cans','hoops'].includes(away.kind)&&(u+i*2.2)%5.4<1.9)act={kind:(Math.floor((u+i*2.2)/5.4)+i)%2?'clap':'cheer',t:(u+i*2.2)%5.4};
    if(u>1.2&&left>3&&!['icecream','photo','drink','fishing'].includes(away.kind))speech.say(g,conversing?'talk':away.say)
   }
   const rig=g.model.group.userData;
   const clear=!r&&!g.nudge25&&!g.punchWindup&&!g.punchReturn667;
   const pitcher=i===shooter&&playing&&arrived&&clear;
   const event=activity.plan(g,{booth,playing:playing&&clear&&arrived,pitcher,phase,turn,round:lap,shooter:i===shooter,
     away:since>=0&&arrived&&clear&&!angler&&!(i&&(away.kind==='fishing'||away.kind==='photo'))?away.kind:null,
     since,slot:i,remaining:away?.stay-since});
   if(event?.act)act=event.act;
   if(event?.pose)pose=event.pose;
   if(pose||g.posed){rig.beachPose=pose;g.posed=!!pose}
   rig.cup149=!!event?.cup;rig.sip150=event?.sip||0;
   if(r&&!moving){act={kind:r.kind,t:t-r.start};if(r.say&&speech.say(g,r.say,r.urgent)){r.used?.();r.say=null}}
   if(!g.nudge25&&g.celebrate658&&t<g.celebrate658.end)act={kind:g.celebrate658.kind,t:Math.max(0,t-g.celebrate658.start)};
   if(update||act||pose||event)animate(g,t,moving,act,g.punchReturn667?.swim?'swim':'');
   activity.draw(g,event);
   if(event?.topic)speech.say(g,event.topic,true);
   else if(pitcher&&phase<.75){
    speech.say(g,'game')
   }else if(state==='out'&&!i&&age>1&&g.root.position.z<51){
    speech.say(g,g.root.position.z<(g.id===2?9:-6)?'start':'view')
   }else if(state==='back'&&!i)speech.say(g,g.root.position.z>24?'home':'leave');
   else if(state==='wait'&&i===1)speech.say(g,'leave')
  }
 }
 return {size,stop,tick,shuttle,people:roster}
}
// These four actors are the existing beach visitors. They only draw when
// near the camera. Riding the same fixed-step pilot lap never consumes a
// player's local steering, contact, or race inputs.
function rider(scene,signal,contact,id,side,sea){
 const g=character(scene,signal,id,null),actor=g.root;
 const paint=[0x0d95a2,0xe89b1e,0x2b70c1,0xb34c89][id-9];
 const vehicle=new T.Group(),craft=leisureCraft(vehicle,signal,paint,sea);
 const kind=sea?'ski':'atv',sample=paceRider(kind,side>0?.07:.57);
 vehicle.name='Course visitor · '+kind;scene.add(vehicle);
 const shade=sea?null:contact(1.58,2.55,.53);if(shade)vehicle.add(shade);
 return (t,dt,cam)=>{
  const state=sample(roomTime518(),scene.userData.heats19?.[kind],side);
  if(!state){vehicle.visible=actor.visible=false;return}
  const y=state.y-state.compression;
  actor.position.set(state.x,y,state.z);
  const animateNow=visible(g,cam,dt,1.62,cam.userData.telescope518?250:85);
  vehicle.visible=actor.visible;
  if(!actor.visible)return;
  vehicle.position.copy(actor.position);
  actor.rotation.set(state.pitch,Math.PI-state.yaw,state.bank,'YXZ');
  vehicle.rotation.copy(actor.rotation);
  if(shade)shade.visible=y<.09;
  if(!animateNow)return;
  craft.animate(t,state.speed,false,state);
  g.model.group.userData.ride518=state;
  animate(g,t,false,null,kind)
 }
}
// Match the four running routes' turn centres, but take a wider arc.
// The room clock drives both bicycles, including after a late join.
export function cycleTour146(side){
 const west=westEdge146+2.9,east=eastEdge146-2.9,R=2.03;
 const cruise=4.36,slow=1.83,blend=2.4;
 const delta=cruise-slow,straight=(east-west+blend*delta)/cruise;
 const turn=PI*R/slow,half=straight+turn,length=2*(east-west+PI*R);
 const wheelRate=tau*Math.round(length/(.342*tau))/length;
 const crankRate=tau*Math.round(length*1.55/tau)/length;
 // Stay on the outside of each runner at both ends and at the two
 // shorter return loops. Merge beside the kiosks and welcome counter.
 const front=-3.86+R,back=-3.86-R;
 const seaward=[
  [west,front],[west+9,-2.49],[-41,-2.49],[-32,front],[-23,-2.49],
  [-1,-2.49],[7.65,-3.55],[16.3,front],[18,front],[27,-2.49],[east-9,-2.49],[east,front]
 ];
 const landward=[
  [west,back],[west+9,-5.23],[-124,-5.23],[-112,-6.61],[-104,-6.61],
  [-92,-5.23],[-80,-4.98],[-72,-4.98],[-62,-5.23],[-41,-5.23],
  [-32,back],[-28,-5.59],[-22.8,-4.32],[-16.8,-4.32],[-7,-5.23],[8,-5.23],
  [14,-5.552],[18,back],[27,-5.23],[40,-4.98],[82,-4.98],
  [94,-5.23],[east-9,-5.23],[east,back]
 ];
 function lane(x,dir){
  const line=dir>0?seaward:landward;
  let i=1;while(i<line.length-1&&x>line[i][0])i++;
  const [x0,z0]=line[i-1],[x1,z1]=line[i];
  return z0+(z1-z0)*smooth((x-x0)/(x1-x0))
 }
 return {interval:half*2,at(t,m){
  const clock=((t+(side<0?half:0))%(half*2)+half*2)%(half*2);
  const dir=clock<half?1:-1,start=dir>0?west:east,end=dir>0?east:west;
  const sec=clock%half,corner=sec>=straight;
  let d;
  if(corner){
   const u=(sec-straight)/turn*PI;
   m.speed=slow;d=east-west+R*u;
   m.x=end+dir*R*Math.sin(u);m.z=-3.86+dir*R*Math.cos(u);
   m.yaw=dir*PI/2-u
  }else{
   const edge=Math.min(sec,straight-sec),u=Math.min(1,edge/blend);
   m.speed=slow+delta*u;
   const travel=edge*m.speed-.5*delta*blend*u*u;
   d=sec<straight/2?travel:east-west-travel;
   m.x=start+dir*d;m.z=lane(m.x,dir);
   m.yaw=dir*PI/2+Math.atan((lane(m.x+.05,dir)-lane(m.x-.05,dir))*10)
  }
  const near=corner?1:smooth(1-Math.min(sec,straight-sec)/.32);
  const arc=d+(dir<0?length*.5:0);
  m.y=promenadeY;m.steer=-near*Math.atan(1.042/R)/.49;
  m.lean=-near*Math.atan(slow*slow/(9.81*R));
  m.crank=(arc*crankRate)%tau;m.roll=(arc*wheelRate)%tau;
  return m
 }}
}
// Reuse rental bike geometry, the rider's real foot/hand targets and the
// visitor fitting queue. No rental, player, race or network state is created.
function cyclist(scene,signal,contact,side){
 const route=cycleTour146(side),state={alreadyRiding:true};
 const g=character(scene,signal,side>0?13:14,null);
 const vehicle=new T.Group();scene.add(vehicle);
 const cycle=createCycle682(vehicle,signal);
 vehicle.traverse(o=>{o.castShadow=false});
 const shade=contact(.71,1.82,.38);
 vehicle.add(shade);
 signal.addEventListener('abort',()=>vehicle.removeFromParent(),{once:true});
 return (t,dt,cam,room)=>{
  route.at(room,state);
  g.root.position.set(state.x,state.y,state.z);
  const range=scene.userData.lightGraphics?.()||mobile()?53:85;
  const refresh=visible(g,cam,dt,1.75,cam.userData.telescope518?250:range);
  vehicle.visible=g.root.visible;
  if(!vehicle.visible)return state;
  g.root.rotation.set(0,PI-state.yaw,state.lean,'YXZ');
  // The contact patch follows the bars through a turn but stays flat.
  shade.position.set(state.x,state.y+.028,state.z);
  shade.rotation.set(-PI/2,PI-state.yaw,0,'YXZ');
  cycle.update(state,false,g.model.look123?.island70.stature);
  if(refresh){
   poseCycle682(g,state);
   animate(g,t,false,null,'atv')
  }
  return state
 }
}
// Who notices the player, and how. Reads only what is on this screen: a wave, a splash, a catch, a perfect round, a cape, a dog.
const replies={
 splash:['cheer','laugh','point'],bigcatch:['cheer','clap','point'],catch:['clap','thumbs'],perfect:['cheer','clap'],
 round:['clap','thumbs'],rare:['cheer','clap','point'],cape:['thumbs'],dog:['thumbs']
};
const lasts={wave:2.4,cheer:2.7,clap:2.3,laugh:2.4,point:2.1,thumbs:1.9};
function society(scene,parties,speech){
 const crowd=parties.flatMap(p=>p.people),seen={};
 let hail=null,wet=false,high=0,lastX=0,lastZ=0,speed=0,started=null,calm=0;
 const near=(me,g)=>Math.hypot(g.root.position.x-me.x,g.root.position.z-me.z);
 function answer(g,t,kind,say,me,delay=0,extra={}){
  g.react={kind,start:t+delay,end:t+delay+lasts[kind],x:me.x,z:me.z,say,urgent:true,...extra};g.met=t
 }
 // The nearest few who are in view, free, and not in the middle of a throw.
 function call(t,me,range,count,fn){
  const free=crowd.filter(g=>g.root.visible&&g.placed&&!g.react&&near(me,g)>1.6&&near(me,g)<range&&Math.abs(g.root.position.y-me.y)<2.3).sort((a,b)=>near(me,a)-near(me,b));
  free.slice(0,count).forEach(fn);return free.length
 }
 return {
  tick(t,dt,cam,me,quiet,self){
   if(!me)return;
   started??=t;
   const v=dt>0?Math.hypot(me.x-lastX,me.z-lastZ)/dt:0;speed+=(Math.min(v,6)-speed)*Math.min(1,dt*5);lastX=me.x;lastZ=me.z;
   high=Math.max(high-dt*1.4,me.y);
   if(self?.busy)return;
   // Somebody waves: up to two wave back.
   const kind=self?.kind||null;
   if(kind!==hail){hail=kind;if(kind==='wave')call(t,me,9,2,(g,i)=>answer(g,t,'wave','wave',me,.45+.4*i))}
   // Off the pier and into the water
   const swim=!!self?.wet;
   if(swim&&!wet&&high>.9)words.note('splash');
   wet=swim;
   const event=words.due();
   if(event&&replies[event.kind]){
    const act=replies[event.kind],range=event.kind==='splash'?26:15;
    call(t,me,range,3,(g,i)=>answer(g,t,act[i%act.length],event.kind,me,.15+.38*i))
   }
   if(quiet)return;
   // First look at a cape or a dog, then not again for a long while.
   for(const [k,on] of [['cape',self?.cape],['dog',self?.dog]])if(on&&t-(seen[k]??-999)>420&&t-started>6)
    if(call(t,me,4.6,1,g=>answer(g,t,replies[k][0],k,me)))seen[k]=t;
   // Someone the player nearly bumps into
   if(speed>.9&&t-(seen.aside??-999)>50)for(const g of crowd)if(g.root.visible&&!g.react&&near(me,g)<.86&&Math.abs(g.root.position.y-me.y)<.6){if(speech.say(g,'aside',true))seen.aside=t;break}
   // Standing about for a moment: a useful tip about something this player has not tried.
   calm=speed<.35?calm+dt:0;
   if(calm>2.5&&t-started>35)for(const g of crowd){
    if(!g.root.visible||!g.placed||g.react||near(me,g)<1.6||near(me,g)>7.5||Math.abs(g.root.position.y-me.y)>.9)continue;
    const tip=words.hint(t,me.x,me.z);if(!tip)break;
    answer(g,t,'point',tip.text,tip,0,{used:tip.used,end:t+3.3});calm=-9;break
   }
  }
 }
}
export function visitors(scene,signal,contact,audio,shoreTalk){
 const speech=overheard(scene,audio),crowd=[],social={requestVault:vaultTurns()};
 const extras=visitors16(scene,signal,speech,social.requestVault,audio);
 social.share=extras.share;
 const parties=[party(scene,signal,contact,speech,crowd,social,18.94,kiosks[0],[0,1]),party(scene,signal,contact,speech,crowd,social,-19.97,kiosks[2],[2,3,4]),party(scene,signal,contact,speech,crowd,social,-4.46,kiosks[1],[5,6,7,8])];
 Object.assign(social,society(scene,parties,speech));
 const walkers=social.walkers=[...crowd,...extras.walkers];
 // Quest characters are created separately by the harbor story system.
 for(const visitor of walkers)visitor.superPunch668=!(visitor.guardian139||visitor.s<.87);
 const drive=transport(scene,contact,parties);
 const riders=[
  rider(scene,signal,contact,11,-1,false),rider(scene,signal,contact,12,1,false)];
 const bikes=[cyclist(scene,signal,contact,1),cyclist(scene,signal,contact,-1)];
 const surfing=surfVisitors(scene,i=>character(scene,signal,[10,5,3][i]),visible,animate);
 let pending=[],lastParty=-Infinity,localPraise=-Infinity;
 function queue(g,topic,t,delay=0){
  if(!g)return;
  pending.push({g,topic,at:t+delay,until:t+delay+3.1});
  if(pending.length>3)pending=pending.slice(-3)
 }
 function nearbyAdults(me,range){
  const distance=g=>(g.root.position.x-me.x)**2+(g.root.position.z-me.z)**2;
  return walkers.filter(g=>g.placed&&g.root.visible&&g.model&&!g.nudge25&&actorVoice(g)>=0&&
   Math.abs(g.root.position.y-me.y)<1.8&&distance(g)<range*range).sort((a,b)=>distance(a)-distance(b))
 }
 function react(time,me,self){
  const age=self?.celebration658?.()??-1,beat=time-age;
  if(age>=0&&age<2.5&&Math.abs(lastParty-beat)>.60){
   lastParty=beat;
   const people=nearbyAdults(me,13).filter(g=>g.root.position.z>98);
   people.slice(0,9).forEach((g,i)=>{
    const start=time+i*.075;
    g.celebrate658={kind:i%2?'clap':'cheer',start,end:start+2.83}
   });
   queue(people[0],'vault',time,.37)
  }
  while(pending.length){
   const q=pending[0];
   const p=q.g.root.position;
   const d=Math.hypot(me.x-p.x,me.z-p.z);
   if(time>q.until||d>13||Math.abs(p.y-me.y)>2){pending.shift();continue}
   if(time<q.at)return;
   if(audio?.chatter?.(q.g.voiceKey||visitorKey(q.g),Math.max(.29,.84-.046*d),false,q.topic))pending.shift();
   return
  }
 }
 const delta=1/60;
 let remainder=0,lastRoom,lastTick;
 // Keep a short pair of simulation samples for rendering at 90/120/240 Hz.
 for(const g of crowd){g.src=new T.Vector3();g.dest=new T.Vector3()}
 const advance=(time,dt,cam,me,others,quiet,self)=>{
  const room=roomTime518(),locals=[me];
  if(others)for(const a of others.values()){
   const p=publicPedestrian131(a);if(p)locals.push(p)
  }
  // Reserve moving space for both cyclists in the pedestrian solver.
  for(const ride of bikes)locals.push(ride(time,dt,cam,room));
  self?.nudge25?.attach(walkers);
  speech.start(time,quiet,cam,self?!!self.busy||!!self.nudge25?.reacting:quiet,me,self?.dog);
  drive(dt,me,others,time);
  social.tick(time,dt,cam,me,quiet,self);
  let resume=lastRoom!=null&&(room-lastRoom>2||room<lastRoom-.5);
  // A new client has no earlier sample to interpolate. Never invent
  // several steps before its join time based on the first render's dt.
  remainder=lastTick==null||resume?delta:remainder+dt;
  if(remainder>=delta-1e-8)for(const g of crowd)if(g.placed){
   g.root.position.copy(g.dest);g.root.rotation.y=g.ry
  }
  while(remainder>=delta-1e-8){
   remainder=Math.max(0,remainder-delta);
   for(const g of crowd){
    if(resume&&!g.nudge25&&!g.punchWindup&&!g.punchReturn667){g.placed=false;g.fresh=true}
    g.showing=g.placed;g.src.copy(g.root.position);g.py=g.root.rotation.y
   }
   // Quantize once at the start of the step. Millisecond clock jitter
   // must not send clients to opposite sides of a passing pedestrian.
   const observed=Math.round((room-remainder)*60);
   const frame=lastTick!=null&&Math.abs(observed-lastTick-1)<=1?lastTick+1:observed;
   lastTick=frame;
   extras.advance(time-remainder,delta,locals,walkers,quiet,self,cam,frame/60,resume);
   for(const party of parties)party.tick(time-remainder,delta,cam,locals,quiet,self,remainder<delta-1e-8,frame/60);
   lastRoom=room;resume=false;
   for(const g of crowd)if(g.placed){g.dest.copy(g.root.position);g.ry=g.root.rotation.y}
  }
  const alpha=remainder/delta;
  for(const g of crowd)if(g.placed&&g.showing){
   g.root.position.copy(g.src).lerp(g.dest,alpha);g.root.rotation.y=g.py+alpha*(g.ry-g.py)
  }
  for(const g of crowd)if(g.placed&&g.nudge25?.lift)g.root.position.y+=g.nudge25.lift;
  for(const ride of riders)ride(time,dt,cam,locals);
  surfing(time,dt,cam,roomTime518()%86400);
  extras(time,dt,cam,locals,crowd,quiet,self?.kind==='sit',alpha);
  shoreTalk?.(speech,time,me,quiet);
  for(const g of crowd)if(g.placed)speech.say(g,'pass');
  react(time,me,self);
  if(!pending.length)speech.draw(cam);
 }
 // The position packet references the same stable slot as a Super Punch.
 // This list only contains passersby. Quest givers live in a separate system.
 advance.sprayWalkers673=walkers;
 advance.vaultCheer654=(position,tier)=>{
  const t=performance.now()/1000;
  if(t-localPraise<3.5||['legendary','mythic'].includes(tier))return false;
  const actor=nearbyAdults(position,11)[0];if(!actor)return false;
  const d=Math.hypot(position.x-actor.root.position.x,position.z-actor.root.position.z);
  if(!audio?.chatter?.(actor.voiceKey||visitorKey(actor),Math.max(.31,.83-.05*d),false,'vault'))return false;
  localPraise=t;return true
 };
 return advance

}
