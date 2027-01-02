import {styleVisitor} from './visitor-closet24.js';
import {lookout689 as post689} from './rescue-layout689.js';
import {missionSea} from './ocean-layout.js';
import {moor} from './fishing-route5166.js?v=18cdd21ccb';
import {pierY} from './promenade-layout.js';
// 5.17 • Boardwalk Stories. Nine people, fifteen stories each.
// The account service owns every step, payout and unlock. This module only
// shows them, reports the few things the server cannot see and points the way.
import * as T from './three.js?v=18a1fb25';
import {person,dispose} from './person.js?v=18cdd21ccb';
import {bindHead24,head24,plate24,face24,lift24} from './nameplates24.js';
import {crewBadge,signInk} from './tackle.js?v=2612271115';
import * as land from './land.js?v=2612271115';
import {bayPoints,centerZ,radius as hubRadius,marlowSpot} from './dock.js?v=7f56554600';
import {market149,trainer149,kiosks,dotStand,dotApproach} from './layout.js?v=0728212e06';

import {harborSpeech} from './harbor18.js';
import {introductions,recommendation,trail16} from './story-path16.js';
import {markerScale} from './guide-markers18.js';
import {events159,isEvent,lines as events,css as css159} from './event-quests.js';
const PI=Math.PI,ORDER=['kai','pip','marlow','dot','coco','mack','juniper','rosie','rook'];
const prizes=kiosks.find(k=>k.id==='prizes');
const beside=(k,u,v)=>[k.x+u*k.c+v*k.s,k.z-u*k.s+v*k.c];
// Guide to the public face. Dot stays on the plinth behind the till.
const [dotX,dotZ]=dotStand;
// key: the arrow's stop. mark: the badge above the person. shop: titles of the
// windows that belong to this person.
export const folk={
 kai:{name:'Kai',role:'Surfer',key:'kaiGuide',mark:[45.7,3.72,43.8],shop:['Kai the surfer','Kai · First errand'],learn:'Walking, camera, map, swimming and emotes'},
 pip:{name:'Pip',role:'Pier Supply',key:'market',mark:[market149.x-.67,pierY+4.76,market149.z],shop:['Pier Supply'],back:'Back to the shop',learn:'Bag, outfits, wallets, vaults, selling and trade ups'},
 marlow:{name:'Marlow',role:'Bait & Tackle',key:'bait',mark:[marlowSpot.x,pierY+2.84,marlowSpot.z],shop:['Bait & Tackle'],back:'Back to the shop',learn:'Casting, hooking, bait, bays, daily goals and gear'},
 dot:{name:'Dot',role:'Arcade host',key:'dotGuide',shop:['Prize Shop'],back:'Open Prize Shop',mark:[dotX,pierY+2.98,dotZ],learn:'Booths, stars, distances, Ticket Wheel, prizes and capes'},
 coco:{name:'Coco',role:'Tiki Bar',key:'tiki',mark:[22,4.02,14.85],shop:['Tiki Bar'],back:'Back to the drinks',learn:'Drinks, chat, emotes, friends, trades and sand art'},
 mack:{name:'Mack',role:'Lifeguard',key:'mackGuide',mark:[post689.x,6.36,post689.signZ],shop:['Mack the lifeguard'],learn:'ATV, jet ski, ramps, buoys and beach safety'},
 juniper:{name:'Juniper',role:'Home guide',key:'juniperGuide',mark:[48.8,2.98,-26.6],learn:'Homes, displays, room style, guests and music'},
 rosie:{name:'Rosie',role:'Pet trainer',key:'trainer',mark:[trainer149.x-.46,2.88,trainer149.z],shop:['Pet Trainer'],back:'Back to the dogs',learn:'Dog care, Fetch, treats and adoption inside Salty Paws'},
 // Hosts the event quests. She stands at the gazebo, but her page works from anywhere.
 isla:{name:'Isla',role:'Event host',key:'welcome',mark:[7.7,2.5,-3.8],learn:'Every event on the Boardwalk'},
 rook:{name:'Coach Rook',role:'Arena trainer',key:'arena',mark:[-43,4.55,-26.6],learn:'Fighters, moves, shield, dodge, ultimates and 1v1'}
};
const newcomers={
 dot:{x:dotX,z:dotZ,y:pierY+.18,home:prizes.yaw,talk:3.94,beside:[prizes.x,prizes.z],label:'Dot  ·  Arcade',
  look:{body:'fem',build:'average',skin:'#8d5a3b',hair:'pigtails',hairColor:'#2a1a22',mouth:'grin',top:'jersey',topColor:'#f04e6a',accent:'#ffd257',bottom:'shorts',bottomColor:'#1d3f74',shoes:'hightops',shoeColor:'#ffd257',hat:'headset',hatColor:'#19b0a8'}},
 juniper:{x:48.8,z:-26.6,y:0,home:-.42,talk:2.2,beside:[43,-27.2],label:'Juniper  ·  Homes',
  look:{body:'fem',build:'curvy',skin:'#e0a77d',hair:'bun',hairColor:'#8b3f22',mouth:'smile',top:'flannel',topColor:'#c4553c',accent:'#fff1d2',bottom:'overalls',bottomColor:'#365a7c',shoes:'boots',shoeColor:'#7a4a2c',glasses:'round',glassesColor:'#5a3a22'}}
};
// New stops for the arrow: [x, z, reach, title, how to find it, extra].
// sea: out in the water, the arrow leads to the beach first. deck: only counts
// up on the pier, never from the sand below it.
export const stops={
 cannons:[2.4,30.4,3,'Water cannons','At the very start of the pier, one on each side.','deck'],
 coconut64:[34.88,40.65,1.65,'Coconut palm · Coco #4','On the sand between Coco’s Tiki Bar and the water’s edge.'],
 dotGuide:[...dotApproach,2.6,'Dot · Arcade host','At the center of the Prize Shop counter.','deck'],
 juniperGuide:[48.05,-25.75,2.6,'Juniper · Home guide','Across Shore Street, on the sidewalk right of the Starter Home.'],
 beachEast:[30,58,4,'Water’s edge','The end of the sand on Kai’s side.'],
 beachWest:[61.6,58.6,4,'Water’s edge below Mack','Face the ocean from Mack’s steps and walk toward the beach umbrellas.'],
 beachFarWest:[-111,58.8,5,'Far end of the beach','Follow the shore past the marina toward the end of the track.'],
 compassRose:[0,centerZ,4,'The big compass','In the floor in the middle of the round pier.','deck'],
 pierMiddle:[0,81,3.5,'Middle of the pier','Walk through the arch and along the planks.','deck'],
 jumpSpot:[2.25,97.5,2.2,'Jump spot','At the pier rail on the Tiki Bar side.','deck'],
 buoy1:[missionSea.lights[0].x,missionSea.lights[0].z,4.5,'Buoy 1','In the water off Kai’s beach.','sea'],
 redBoat:[missionSea.compass.x,missionSea.compass.z,5,'The red boat','Head out beyond the waves, just inside the red boat’s stern.','sea'],
 beacon:[missionSea.buoy.x,missionSea.buoy.z-3,5,'Striped beacon','Look beyond Lighthouse Break, to the left of the red recovery boat.','sea'],
 pierBack:[0,bayPoints[0].z+7,5,'Beyond the fishing pier','Swim out to the open water beyond the fishing spots.','sea'],
 westMark:[61.6,84,4.5,'Open water off Mack’s beach','Straight out from the beach umbrellas across from Mack’s tower.','sea'],
 mooredBoat:[moor.x,moor.z,3,'Moored fishing boat','Walk up the marina ramp. Turn left at the last slip and cross the short gangway.'],
 sailboat:[74.7,58.8,3.5,'Kai’s sailboat','On the sand near the water, past the surfboards.'],
 gearEast:[...missionSea.gearEast,4,'Sunken gear 1','On the seabed near the red boat.','sea'],
 gearMid:[...missionSea.gearMid,4,'Sunken gear 2','On the seabed past the red boat.','sea'],
 gearFar:[...missionSea.gearFar,4,'Sunken gear 3','On the seabed, the farthest one.','sea'],
 ...Object.fromEntries(bayPoints.map(({x,z,number},i)=>['bay'+(i+1),[x,z,2.2,'Fishing Bay '+number,'Walk past the compass between the Vault and the wheels. Follow the fishing pier to the numbered marks.','deck']]))
};

const BOOK='Harbor Book';
export const looks517=Object.fromEntries(Object.entries(newcomers).map(([k,v])=>[k,v.look]));
const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const uuid=()=>crypto.randomUUID();
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));

/* ---------- people and badges in the world ---------- */
function badgeInk(kind){
 const c=document.createElement('canvas');c.width=c.height=128;
 const g=c.getContext('2d'),new_=kind==='new',lock=kind==='lock';
 g.translate(64,64);
 if(kind==='check'){
  g.lineCap=g.lineJoin='round';
  g.beginPath();g.moveTo(-42,1);g.lineTo(-13,32);g.lineTo(44,-34);
  g.lineWidth=30;g.strokeStyle='#082439';g.stroke();
  g.lineWidth=19;g.strokeStyle='#ffdc39';g.stroke();
  g.lineWidth=5;g.strokeStyle='#fff39c';g.stroke();
  return signInk(c,{transparent:true,depthWrite:false,depthTest:false,fog:false,emissiveIntensity:.7})
 }
 if(!lock){
  // Same coin as the compass arrow: dark rim, gold or mint face.
  g.beginPath();g.arc(0,0,58,0,2*PI);g.fillStyle='#06263c';g.fill();
  const f=g.createLinearGradient(0,-50,0,50);
  (new_?['#fff3bb','#ffc33f','#e08a1d']:['#dffff0','#5fe0b0','#168a72']).forEach((k,i)=>f.addColorStop(i/2,k));
  g.beginPath();g.arc(0,0,48,0,2*PI);g.fillStyle=f;g.fill();
  g.fillStyle='#07263b';g.font='900 84px Georgia,serif';g.textAlign='center';g.textBaseline='middle';
  const mark=new_?'!':'?',m=g.measureText(mark);
  g.textBaseline='alphabetic';
  g.fillText(mark,0,(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)*.5)
 }else{
  g.beginPath();g.arc(0,0,40,0,2*PI);g.fillStyle='#0b2b42d9';g.fill();
  g.strokeStyle='#8fb0c4';g.lineWidth=5;g.stroke();
  g.fillStyle='#c6dbe8';g.fillRect(-16,-4,32,24);
  g.lineWidth=6;g.strokeStyle='#c6dbe8';g.beginPath();g.arc(0,-5,11,PI,0);g.stroke()
 }
 const brass=g.createLinearGradient(0,-54,0,54);
 brass.addColorStop(0,'#fff8d2');brass.addColorStop(.47,'#ffd26b');brass.addColorStop(1,'#aa611d');
 g.strokeStyle=brass;g.lineWidth=4;g.beginPath();g.arc(0,0,lock?46:53,0,PI*2);g.stroke();
 return signInk(c,{transparent:true,depthWrite:false,depthTest:false,fog:false,emissiveIntensity:.7})
}
function crew(env,onReady,town){
 const {scene,cam,m,signal,refresh}=env;
 const root=new T.Group();root.name='Stories';scene.add(root);
 const followPath=trail16(root,env,town);
 const knownPeople=new Set(ORDER.map(id=>folk[id].key));
 town.personTargets65=Object.fromEntries(ORDER.map(id=>{
  const {key,mark:[x,,z]}=folk[id];return [key,{x,z}]
 }));
 const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
 const ink={},plane=new T.PlaneGeometry(.62,.62),marks={},figures=[],probe=new T.Vector3();
 let stopped=false,states={},quiet=false,clock=0;
 for(const id of ORDER){
  const [x,y,z]=folk[id].mark,mesh=new T.Mesh(plane,ink.new??=badgeInk('new'));
  mesh.position.set(x,y,z);mesh.visible=false;mesh.renderOrder=815;mesh.name='Story badge • '+id;root.add(mesh);
  marks[id]={mesh,y,kind:null}
 }
 // Head sockets are registered by the renderer that owns each pose.
 for(const [id,caption,w,h] of [
  ['kai','Kai · Missions',1.91,.35],['mack','Mack · Missions',2.03,.36],
  ['pip','Pip',.82,.29],['coco','Coco',.97,.29],
  ['marlow','Marlow',1.18,.307],['rosie','Rosie',1.06,.30],
  ['dot',newcomers.dot.label,1.78,.34],['juniper',newcomers.juniper.label,1.87,.34]
 ]){
  marks[id].label=plate24(root,crewBadge,caption,w,h)
 }
 for(const [id,d] of Object.entries(newcomers)){
  const body=new T.Group();
  body.position.set(d.x,d.y,d.z);body.rotation.y=d.home;body.name=folk[id].name;root.add(body);
  const shade=new T.Mesh(new T.CircleGeometry(.36,16),new T.MeshBasicMaterial({color:0x07364b,opacity:.27,transparent:true,depthWrite:false}));
  shade.rotation.x=-PI/2;shade.position.y=.016;body.add(shade);
  const f={id,d,body,model:null,near:false,wave:0,age:0,solid:null};figures.push(f);
  bindHead24(scene,id,out=>body.visible&&f.model?.crown(out))
  person(styleVisitor(d.look,id==='dot'?40:41,'staff'),signal).then(p=>{
   if(stopped||signal?.aborted)return dispose(p.group);
   f.model=p;body.add(p.group);refresh?.();onReady?.(id)
  }).catch(e=>{if(!signal?.aborted)console.warn('Story figure',e.message)})
 }
 function seen(x,y,z,far,margin){
  probe.set(x,y,z).applyMatrix4(cam.matrixWorldInverse);
  const depth=-probe.z,P=cam.projectionMatrix.elements;
  return depth>-.4&&depth<far&&Math.abs(probe.x)<depth/P[0]+margin&&Math.abs(probe.y)<depth/P[5]+margin
 }
 function tick(t,dt){
  clock+=dt;followPath(t,quiet,knownPeople.has(town.guideKey18));
  for(const f of figures){
   const {x,y,z,home}=f.d,d=Math.hypot(m.x-x,m.z-z);
   // Never close a footprint around somebody who already stands on it.
   if(f.id!=='dot'&&!f.solid&&f.model&&d>.62)f.solid=land.addSolid517([x-.2,x+.2,z-.2,z+.2,y,y+1.83]);
   const show=!quiet&&!!f.model&&seen(x,y+1.1,z,48,1.6);
   if(f.body.visible!==show)f.body.visible=show;
   if(!show)continue;
   const close=d<6.2&&Math.abs(m.y-y)<1.4;
   if(close&&!f.near)f.wave=1.94;
   f.near=close;
   const aim=close?wrap(Math.atan2(m.x-x,m.z-z)-home):0;
   const turn=wrap(home+(f.id==='dot'?Math.max(-.82,Math.min(.82,aim)):aim)-f.body.rotation.y);
   f.body.rotation.y+=turn*(1-Math.exp(-dt*5));
   f.age+=dt;
   if(f.age>=1/60-.0001){
    f.model.act(f.wave>0?'wave':null,1.94-f.wave);
    f.wave=Math.max(0,f.wave-f.age);f.model.update(f.age,0,0);f.age=0
   }
  }
  for(const id of ORDER){
   const b=marks[id],{mesh,label}=b;
   if(label){
    const [x,y,z]=folk[id].mark;
    const range=id==='mack'?53:id==='rosie'?24:40;
    const head=!quiet&&seen(x,y-1,z,range+3,3.4)&&head24(scene,id,probe);
    label.visible=!!head&&face24(label,head,cam,range);
    // Quest icons follow the moving plate and never cover its text.
    if(label.visible)mesh.position.copy(label.position);
    else mesh.position.set(x,y,z)
   }
   const selected=town.aim148&&town.guideKey18;
   const check=(town.guideOff17||town.minimized65)&&town.questPerson===id;
   if((town.guideOff17||town.minimized65)?!check:town.tourGuide){mesh.visible=false;continue}
   const focus=check||selected===folk[id].key;
   if(!b.kind&&!focus){mesh.visible=false;continue}
   const {x,z}=mesh.position,d=Math.hypot(m.x-x,m.z-z);
   // Track the selected story across the bay. Keep secondary badges local
   // so they don't compete with the objective or another mission's arrow.
   const range=focus?350:selected?11:b.kind==='lock'?20:55;
   const show=!quiet&&d>(check?-.01:focus?2.25:4.6)&&d<range&&
    !(selected==='surfer'&&(id==='kai'||id==='mack'))&&seen(x,b.y,z,range+12,focus?9:1.7);
   if(mesh.visible!==show)mesh.visible=show;
   if(!show)continue;
   mesh.material=check?(ink.check??=badgeInk('check')):b.kind?ink[b.kind]:ink.new;
   mesh.renderOrder=focus?840:815;
   const s=markerScale(cam,mesh.position,.62,focus?29:b.kind==='lock'?14:21,focus?51:38);
   mesh.scale.setScalar(s);
   const bob=reducedMotion.matches?0:.038*Math.sin(clock*2.6);
   if(label?.visible)lift24(mesh.position,cam,label.userData.h24*label.scale.y*.5+.31*s+.086+bob);
   else mesh.position.y=b.y+Math.max(0,s-1)*.4+bob;
   mesh.quaternion.copy(cam.quaternion)
  }
 }
 return {tick,inside24(t,b){followPath(t,b||quiet,true)},
  near(){
   for(const {d,id,model} of figures){
    if(!model||Math.abs(m.y-d.y)>1.2)continue;
    const dx=d.x-m.x,dz=d.z-m.z,r=Math.hypot(dx,dz);
    // Facing somebody who is closer than the neighboring door or counter means
    // them, a step earlier too. Otherwise the neighbor keeps its own zone.
    const [nx,nz]=d.beside,facing=(dx*Math.sin(m.yaw)-dz*Math.cos(m.yaw))/(r||1)>.8&&r<Math.hypot(nx-m.x,nz-m.z);
    if(r>d.talk+(facing?2.3:0))continue;
    // Center talks to Dot. Both wings open shopping directly, with
    // the same stories available inside. Never interact through a wall.
    if(id==='dot'&&!prizes.near(m,1.27,2.62))continue;
    return {id:'person517',person:id,town:true,label:'Talk to '+folk[id].name,name:folk[id].name,x:d.x,y:d.y,z:d.z}
   }
   return null
  },
  set(next){
   states=next;
   for(const id of ORDER){
    const b=marks[id],kind=states[id]||null;
    if(b.kind===kind)continue;
    b.kind=kind;
    if(kind)b.mesh.material=ink[kind]??=badgeInk(kind);else b.mesh.visible=false
   }
  },
  set quiet(v){
   if(quiet===!!v)return;quiet=!!v;
   if(quiet)for(const id of ORDER)marks[id].mesh.visible=false
  },
  stop(){
   stopped=true;
   for(const f of figures)f.solid?.();
   for(const k in ink){ink[k].map.dispose();ink[k].dispose()}
   dispose(root)
  }
 }
}

/* ---------- which account calls can move which kind of step ---------- */
const CALLS={
 fish_cast:'fish_cast',fish_reel:'fish_landed',fish_recover:'fish_landed',fish_kit:'fish_kit kit_taken',bait_daily:'bait_free',
 fish_sell_pearls:'fish_sold gear_level',order_pearl_claim:'goal_claimed gear_level',fish_upgrade:'gear_level gear_bought bait_bought',
 game_finish:'round_done',bw_laser_finish517:'round_done',bw_laser_finish5172:'round_done',bw_laser_finish661:'round_done',bw_wheel516:'wheel',bw_dunk140:'round_done',bw_purchase:'prize_bought bait_bought gear_bought',bw_claim_cape515:'cape_claimed prize_bought',
 trainer_lesson:'dog_lesson',dog_train:'trick',dog_practice:'trick trick_practice',dog_feed:'dog_fed',dog_name:'dog_named collar',
 collar_ticket_buy:'collar dog_named',hm_ticket_buy:'dog_adopted home_owned',treat_give153:'treat_given',treat_buy153:'treat_bought treats_bought',
 food_daily:'dog_food food_taken',food_buy:'dog_food food_taken',home_show:'shown unshown',home_armor515:'statue',home_armor524:'statue',home_prefs:'home_style',home_use:'home_moved home_owned',
 pier_buy:'decor_bought',pier_set:'decor_placed',wear_set:'worn',wear_off:'worn',bw_equip:'worn',bw_tiki_buy:'drink',bw_tiki_sip:'sip drink',
 bw_coast_action516:'rental boarded ride_ended errand',vault_open_result:'vault_opened',claim_signup_vault:'vault_opened free_claimed',free_vault_claim_all:'vault_opened free_claimed',
 sell_item:'sold_item',trade_up:'traded_up',ticket_exchange:'exchanged',bw_drop5164:'dropped',bw_pick5164:'picked_up',
 fight_finish:'fight_done hero_level',fight_leave:'fight_done',tutorial_finish:'tutorial_done fight_done',claim_starter_hero:'fighter_owned',buy_hero:'fighter_owned',hero_upgrade:'hero_level',
 sand_enter:'sand_entry',sand_vote:'sand_vote',surf_step:'story_step',pvp_confirm:'fight_done',fight_tick_51611:'fight_done',pvp_tick_51611:'fight_done'
};
const LOCAL=new Set(['visit','swim','dive','jump_in','sit','emote','open','looked','ran','practice_hit','watched','said_hello','home_enter','setting','ride']);

export function quests517(kit,first){
 const {A,S,show,btn,card,text,label,box,el,mark,track,tell,close,num,lessons,confetti,receipt}=kit;
 const ac=new AbortController(),on={signal:ac.signal},root=S.v.el,town=S.town;
 const alive=()=>!ac.signal.aborted&&kit.live(S);
 let st=null,quests=[],by=new Map(),people=new Map(),skew=0;
 let pulling=false,again=false,last=0,timer=0,wake=0,panel=null,drawPanel=null,every=0;
 const reqs=new Map();

 /* ---------- state ---------- */
 const list=v=>Array.isArray(v)?v:[];
 // What a beginner in the ring has to know on top of the short line.
 const SWING=' Hit them once first, then they swing back.',CAST=' The button shows its own name. Too close? Take a step back first.';
 const TIPS={'rook-04|0':SWING,'rook-07|0':SWING,'rook-12|0':SWING,'rook-14|1':SWING,'rook-15|1':SWING,'rook-08|0':CAST,'rook-12|2':CAST,'rook-09|0':CAST,'rook-15|2':CAST,'mack-06|0':' Run up and down until it is done.'};
 // Keep the account's authored stories, ids and facts intact. Only adapt
 // directions shown by this client to its menu names and rental sites.
 function menuWords(line){
  if(typeof line!=='string')return line;
  return line.replace('The first aid kit is with Kai, on the wrong side of the pier.', 'Kai has the first aid kit by Surf School.')
   .replace(/Use the Map button/g,'Open Map')
   .replace(/between (?:the )?Prize Shop and Bait & Tackle/gi,'beside the Prize Shop')
   .replace(/between (?:the )?(?:Prize Shop and Pier Supply|Pier Supply and (?:the )?Prize Shop)/gi,'at the Prize Shop counter')
   .replace(/fishing pier (?:beside|next to|by) (?:the )?(?:bait shop|Bait & Tackle)/gi,'fishing pier beyond the compass')
   .replace(/(?:behind the round pier|behind the Vault|past the round pier)/gi,'beyond the fishing pier')
   .replace(/Beach Rentals (?:by|next to|beside) (?:Mack|the lifeguard tower)/gi,'Beach Rentals beside Surf School')
   .replace(/(?:the )?third dock/gi,'the last marina slip')
   .replace(/Open the Map\b/g,'Open Map')
   .replace(/([Oo])pen your bag\b/g,(_,c)=>c+'pen Backpack')
   .replace(/\byour bag\b/gi,'your Backpack').replace(/the bag\b/gi,'the Backpack')
   .replace(/Open How to play, for any question/g,'Open Quests → How to Play')
   .replace(/Open the player list/g,'Open Players')
   .replace(/in the Home menu/g,'in Home')
 }
 function normal(q){
  const s={available:'open',waiting:'wait',needs:'wait'}[q.state]||q.state||'';
  const steps=list(q.steps).map((p,i)=>{
   const need=Number(p.need)||1,have=Math.min(need,Number(p.have??p.n)||0);
   const ways=list(p.ways),visit=ways.find(w=>w.event==='visit')?.match?.place;
   // Old cards did not expose the vehicle of a paid boarding step.
   const rental=ways.find(w=>w.event==='rental')?.match;
   const board=rental?.phase==='board'?rental.kind:i===0?({'mack-07':'atv','mack-10':'ski'})[q.id]:null;
   const discover=q.id==='mack-01'&&i===3;
   const either=q.id==='mack-15'&&i===3;
   const where=discover?'skiLaunch':board==='atv'?'atvShop':board==='ski'||either?'marina':p.where||(typeof visit==='string'&&!['kai-12','pip-13'].includes(q.id)?visit:null);
   const text=discover?'Find the jet skis at the marina':menuWords(p.text);
   const event=p.event||ways[0]?.event;
   const lesson=event==='dog_lesson'?(ways.find(w=>w.event===event)?.match?.step||
      (q.id==='rosie-01'?'greet':q.id==='rosie-02'?(i===0?'sit':'reward'):null)):null;
   return {...p,board,either,discover,text,where,i,need,have,tip:TIPS[q.id+'|'+(p.i??i)]||'',npc:q.person,event,lesson,done:!!p.done||have>=need}
  });
  return {...q,offer:menuWords(q.offer),teaches:menuWords(q.teaches),state:s,steps,reward:q.reward||{},claimAt:q.claim_in_ms>0?Date.now()+q.claim_in_ms:0}
 }
 // Some steps can be done in more than one way. Show the one that is furthest.
 function best(s){
  let top={have:s.have,need:s.need};
  if(!s.done)for(const w of list(s.ways).slice(1)){
   const need=Number(w.need)||1,have=Math.min(need,Number(w.have)||0);
   if(have/need>top.have/top.need)top={have,need}
  }
  return top
 }
 function take(d){
  st=d;skew=Date.parse(d.now)-Date.now()||0;remember(d);
  quests=list(d.quests).map(normal);by=new Map(quests.map(q=>[q.id,q]));
  if(pickup64&&!wants64())pickup64=null;
  choice26=recommendation(new Map([...by].filter(([,q])=>!isEvent(q))),list(d.done).filter(k=>!k.startsWith('isla-')),d.last_story||recent26);
  {const t=tracked();town.questPerson=(t&&!isEvent(t)?t:choice26)?.person||null}
  // Server stop identities supersede this device's cache, including after a
  // reset or a visit made on another device. Older cards still use the cache.
  for(const q of quests)if(q.state==='active')for(const s of q.steps)if(tour(s)){
   const seen=s.ways.find(w=>w.event==='visit')?.seen;
   (been[q.id]||={})[s.i]=Array.isArray(seen)?[...seen]:beenAt(q,s).slice(0,s.have)
  }
  people=new Map(list(d.people).map(p=>[p.id,p]));
  const badges={};
  for(const id of ORDER){
   const p=people.get(id);
   badges[id]=!p?null:!p.unlocked?'lock':ofPerson(id).some(q=>q.state==='ready')?'ready':ofPerson(id).some(q=>q.state==='open')?'new':null
  }
  badge=badges;world?.set(badges);if(started)hallPaint();
  arm();watch();
  const map=root.querySelector('.map516');
  map?.classList.toggle('q517-dot',Object.values(badges).includes('ready'))
 }
 const ofPerson=id=>quests.filter(q=>q.person===id);
 const current=q=>q.steps.find(s=>!s.done);
 const opensAt=q=>Date.parse(q.opens_at)-skew;
 const known=id=>people.get(id)||{id,unlocked:false};
 const nameOf=id=>known(id).name||folk[id]?.name||id;
 let badge={},started=false;
 // One reading after something that can count, at most every two seconds.
 function pull(){
  if(!alive())return Promise.resolve(false);
  if(pulling){again=true;return pulling}
  clearTimeout(timer);timer=0;
  return pulling=(async()=>{
   try{
    const {data,error}=await rawRpc('quest517_state');
    if(!alive()||error)return false;
    if(!data?.ok){if(data?.why==='off')kit.end();return false}
    const old=by,was=mark517();take(data);news(old);if(was!==mark517())redraw();else hud();return true
   }catch{return false}
   finally{
    pulling=false;last=Date.now();
    if(again){again=false;soon()}
   }
  })()
 }
 const mark517=()=>JSON.stringify([st?.tracked,st?.titles,st?.showcase?.ways,st?.showcase?.claimed,st?.done,quests.map(q=>[q.id,q.state,q.steps.map(s=>[s.have,best(s).have])]),[...people.values()].map(p=>[p.unlocked,p.done])]);
 function soon(ms=180){
  if(timer||!alive())return;
  timer=setTimeout(()=>{timer=0;pull()},Math.max(ms,last+2000-Date.now()))
 }
 // A story that opens later wakes up once, by itself.
 function arm(){
  clearTimeout(wake);
  const next=Math.min(...quests.filter(q=>q.state==='wait').map(opensAt).filter(Number.isFinite));
  const ms=next-Date.now();
  if(ms<864e5)wake=setTimeout(()=>{if(document.hidden)wake=0;else pull()},Math.max(1500,ms+900))
 }
 const waitingKinds=()=>{
  const kinds=new Set();
  for(const q of quests)if(q.state==='active')for(const s of q.any_order?q.steps:[current(q)])
   if(s&&!s.done)for(const w of list(s.ways))kinds.add(w.event);
  return kinds
 };
 let ev159=null;
 const rawRpc=sb.rpc.bind(sb),before=sb.rpc;
 // Listen to the calls the game already makes. The request itself, its answer
 // and its errors pass through untouched.
 function heard(name,...rest){
  const call=before.call(sb,name,...rest),kinds=CALLS[name];
  if(!kinds||typeof call?.then!=='function')return call;
  const then=call.then.bind(call);
  call.then=(ok,no)=>then(r=>{
   try{if(!r?.error)ev159?.called(name,rest[0],r?.data)}catch{}
   try{if(!r?.error&&r?.data?.ok!==false){const want=waitingKinds();if(kinds.split(' ').some(k=>want.has(k)))soon()}}catch{}
   return ok?ok(r):r
  },no);
  return call
 }
 sb.rpc=heard;

 /* ---------- messages about progress ---------- */
 const said=[];
 function news(old){
  for(const q of quests){
   const p=old.get(q.id);
   if(!p||p.state!=='active')continue;
   if(q.state==='ready'){said.push([q.id,isEvent(q)?'Event done · '+q.title+' · Collect in Quests':'Story done · Go back to '+nameOf(q.person),true]);continue}
   for(const s of q.steps){
    const o=p.steps[s.i];
    if(!o||o.done)continue;
    const a=best(o),b=best(s);
    if(b.have/b.need>a.have/a.need)said.push([q.id,s.text+(b.need>1?' · '+num(b.have)+' of '+num(b.need):' · Done'),s.done])
   }
  }
  const t=tracked(),o=t&&old.get(t.id);
  // The arrow walks along with the followed story: on to the next stop, and
  // back to its person at the end. A stop the player chose stays.
  if(t&&o){
   const moved=o.state==='active'&&(t.state!==o.state||current(o)?.i!==current(t)?.i);
   const mine=[led,aim(o),folk[t.person].key,...targets(current(o))];
   // A finished step always points again, also when the next one is at the
   // same place. A step without a place takes the old arrow away.
   if(moved&&!S.surf?.active&&(!S.target||mine.includes(S.target)))lead517(aim(t))
  }
 }
 function speakUp(){
  if(!said.length)return;
  const latest=new Map();for(const n of said.splice(0))latest.set(n[0],n);
  for(const [id,line,big] of latest.values()){
   if(big||folded||id!==tracked()?.id)receipt(line);
   else{pulse()}
  }
 }

 /* ---------- what to do next ---------- */
 function tracked(){
  const t=by.get(st?.tracked);
  if(t&&(t.state==='active'||t.state==='ready'))return t;
  return quests.find(q=>q.state==='ready'&&!isEvent(q))||quests.find(q=>q.state==='ready')||quests.find(q=>q.state==='active'&&!q.optional)||quests.find(q=>q.state==='active')||null
 }
 const valid=k=>k&&(Object.hasOwn(town.points,k)||k==='surfer')?k:null;
 // Stories about fish start at the shop until the free rod is in the bag.
 let led=null,rodless=false;
 const lead517=k=>{led=k||null;kit.aim(led)};
 // Offline fallback for cards sent by older servers.
 const SEEN='bw_been517_'+S.id;
 let been={};
 try{been=JSON.parse(localStorage.getItem(SEEN))||{}}catch{}
 const tour=s=>{const p=s?.need>1&&list(s.ways).find(w=>w.event==='visit')?.match?.place;return Array.isArray(p)?p:null};
 if(been.id)been={[been.id]:been.at||{}};
 const beenAt=(q,s)=>list(been[q.id]?.[s.i])||[];
 // True while a step needs a beach mission that has not been started yet.
 const idle=s=>s?.event==='story_step'&&!!S.surf&&!S.surf.active&&!!folk[s.npc];
 let riding=null;
 function missionCheck(){
  const on=!!S.surf?.active;if(on===riding)return;
  const first=riding===null;riding=on;if(first)return;
  const t=tracked(),s=t?.state==='active'?current(t):null;
  if((s?.event==='story_step'||!on&&t?.state==='ready')&&(!S.target||S.target===led||S.target==='surfer'))lead517(aim(t));
  shownKey=''
 }
 function visited(q,s,k){
  const at=(been[q.id]||={})[s.i]||=[];if(!at.includes(k))at.push(k);
  try{localStorage.setItem(SEEN,JSON.stringify(been))}catch{}
  const t=tracked();
  if(t?.id===q.id&&current(t)?.i===s.i&&!S.navOff&&!S.surf?.active&&(!S.target||S.target===led||S.target===k))lead517(aim(t))
 }
 const pickup23={atv:'quad',ski:'skiLaunch',surfboard:'surfLaunch'};
 const discovery23=['skiLaunch','marina'];
 function vehicle23(){
  const ride=A.world()?.surf?.patrol;
  return S.coast?.rental23||(ride?.rented?ride.vehicle:null)
 }
 const booths26=['rings','hoops','cans','laser'];
 const anyBooth26=s=>list(s?.ways).some(w=>w.event==='round_done'&&w.match&&!w.match.game);
 function targets(s){
  if(anyBooth26(s))return booths26;
  if(s?.discover||s?.board==='ski')return discovery23;
  if(s?.either)return ['marina','skiLaunch','atvShop','quad'];
  if(s?.board==='atv')return ['atvShop','quad'];
  return tour(s)||[]
 }
 // Only redirect the obsolete pin saved by earlier releases. It is never a
 // visit trigger for jet skis, even when the cached step says 'rentals'.
 function oldRentalPin(s){
  return S.target==='rentals'&&!S.navTouched&&(s?.discover||s?.board||s?.either)
 }
 function nearest23(keys){
  const me=A.world()?.snapshot?.();
  const range=k=>{const p=town.points[k];return p&&me?Math.hypot(p[0]-me.x,p[1]-me.z):0};
  const best=keys.filter(valid).sort((a,b)=>range(a)-range(b))[0];
  // Keep the current bearing across the bisector to avoid aim jitter.
  return best&&keys.includes(S.target)&&valid(S.target)&&range(S.target)<=range(best)+1?S.target:best
 }
 function retarget23(){
  const q=tracked(),s=q?.state==='active'?current(q):null;
  if(!s||S.navOff||town.room||town.entering||S.surf?.active||window.hall516?.inside)return;
  const keys=targets(s);
  if(!keys.length||S.target&&S.target!==led&&!keys.includes(S.target)&&!oldRentalPin(s))return;
  const k=aim(q);if(k&&k!==S.target)lead517(k)
 }
 function aim(q){
  if(q.state!=='active')return isEvent(q)?null:folk[q.person].key;
  const s=current(q);if(!s)return null;
  // A mission starts at its person. Its own route takes over from there.
  if(idle(s))return folk[s.npc].key;
  if(anyBooth26(s))return nearest23(booths26)||valid(s.where);
  if(s.discover)return vehicle23()==='ski'?'skiLaunch':nearest23(discovery23);
  if(s.either){
   const kind=vehicle23();
   return kind==='ski'||kind==='atv'?valid(pickup23[kind]):nearest23(['marina','atvShop'])
  }
  if(s.board&&vehicle23()===s.board)return valid(pickup23[s.board]);
  const stopsLeft=tour(s);
  if(stopsLeft)return nearest23(stopsLeft.filter(k=>!beenAt(q,s).includes(k)))||null;
  if(/^bay\d/.test(s.where||'')&&A.flag('rod517')?.()===false&&(s.event==='fish_landed'||list(s.ways).some(w=>w.event==='fish_landed'))){rodless=true;return 'bait'}
  return valid(s.where)
 }
 function rodCheck(){
  if(!rodless||!A.flag('rod517')?.())return;
  rodless=false;const t=tracked();
  if(t&&(!S.target||S.target==='bait'))lead517(aim(t))
 }
 // Follow the same unlocked cards as the Harbor Book. Never start a second
 // story system, overwrite a selected errand, or force a paid activity.
 let recent26=null,choice26=null;
 const opening=()=>choice26;
 const past517=()=>list(st?.done).length>0&&(kit.errand?.()?.state||'offer')==='offer';
 function nextUp(){
  // The story the player follows keeps the line. A finished one waits as a mark.
  const t=tracked(),errand=kit.errand?.();
  if(t?.state==='ready'){
   const here=close2(t.person);
   if(isEvent(t))return {q:t,here,title:'Collect your reward',sub:'“'+t.title+'” is done.',key:null};
   return {q:t,here,title:here?'Collect your reward from '+nameOf(t.person):'Go back to '+nameOf(t.person),sub:'“'+t.title+'” is done. Collect your reward.',key:folk[t.person].key}
  }
  if(!t&&errand?.on&&errand.state!=='offer')return {errand:true,title:errand.state==='purchased'?'Bring the twine to Kai':'Help Kai with sail twine',sub:'First errand · Kai pays 15 tickets',key:errand.key};
  if(t){
   const s=current(t),key=aim(t);
   const destination=({skiLaunch:'the first slip',marina:'the marina'})[key];
   const title=t.id==='rosie-01'&&s?.event==='sit'?'Sit beside Biscuit at the Pet Trainer':s?.discover&&destination?'Find jet skis at '+destination:s?.text||t.title;
   return {q:t,title,sub:t.title+' · '+(isEvent(t)?ev159?.label(t).name||'Event':nameOf(t.person))+count(s),how:s&&hint(s),key}
  }
  const n=opening();
  if(n)return {q:n,title:n.id==='kai-01'?'Meet Kai at Surf School':nameOf(n.person)+' has a story for you',sub:'Available · Talk to '+nameOf(n.person)+' to accept “'+n.title+'”.',key:folk[n.person].key};
  const wait=quests.filter(q=>q.state==='wait'&&q.opens_at&&!isEvent(q)).sort((a,b)=>opensAt(a)-opensAt(b))[0];
  if(wait)return {q:wait,title:'“'+wait.title+'” opens soon',sub:'With '+nameOf(wait.person),clock:wait};
  return {title:'Every page is full',sub:st.book?.all_done||'All nine people know your name.'}
 }
 const count=s=>{const b=s&&best(s);return b?.need>1?' · '+num(b.have)+' / '+num(b.need):''};
 function pay(r){
  const out=[];
  if(r.tickets)out.push(num(r.tickets)+' Tickets');
  if(r.refund)out.push(num(r.refund)+' cost refund');
  if(r.pass38||r.passRefund38)out.push(num((r.pass38||0)+(r.passRefund38||0))+' Day Pass');
  if(r.stamps38)out.push(num(r.stamps38)+' stamps');
  if(r.pending38)out.push(num(r.pending38)+' Tickets saved for later');
  if(r.pearls)out.push(num(r.pearls)+' Pearls');
  if(r.treats)out.push(r.treats+(r.treats===1?' dog treat':' dog treats'));
  if(r.bait)out.push(r.bait+' Bait');
  if(r.xp)out.push(num(r.xp)+' XP');
  if(r.item_vault)out.push('Item Vault opening');
  if(r.clothing_vault)out.push('Clothing Vault opening');
  if(r.title)out.push(typeof r.title==='string'&&r.title!=='true'?'Title “'+r.title+'”':'A title to wear');
  if(r.all_title)out.push('Title “'+r.all_title+'”');
  return out.join(' + ')
 }

 /* ---------- hints for the device in use ---------- */
 const KEYS={interact:'E',jump:'Space',jog:'Shift',run:'Shift',crouch:'C',emote:'G',chat:'Enter',guide:'U',menu:'Esc',bag:'B',homes:'H',vault:'V',door:'L',back:'Esc',pets:'P',zoomin:'Scroll',zoomout:'Scroll'};
 const FACE={A:0,B:1,X:2,Y:3,LB:4,RB:5,LT:6,RT:7};
 function device18(){
  return window.BWPad?.mode?.()||(matchMedia('(pointer:coarse)').matches?'touch':'kb')
 }
 // The exact same step, button mapping and label drive the hints, touch
 // target and physical shortcuts. Keep the wheel and chat outside the step.
 const poses26={wave:'Wave',dance:'Dance',laugh:'Laugh',clap:'Clap',cheer:'Cheer',point:'Point',thumbs:'Give a Thumbs Up',sit:'Sit'};
 function pose26(s){
  const w=s?.ways?.find(o=>o.event==='emote'||o.event==='sit')||s;
  if(w?.event==='sit')return 'sit';
  if(w?.event!=='emote')return null;
  const k=w.match?.key;
  if(!Array.isArray(k))return Object.hasOwn(poses26,k)?k:'wave';
  const moves=[...new Set(k)].filter(key=>Object.hasOwn(poses26,key));
  const seen=new Set(list(w.seen));
  return moves.find(key=>!seen.has(key))
 }
 function pad26(){
  const p=window.BWPad,b=p?.button?.('emote')??12;
  // With the standard layout, Down is a shortcut and Up still opens the
  // wheel. Never steal a custom binding from another action.
  return b===12&&(p?.button?.('chat')??13)===13?13:b
 }
 function text26(k){
  const mode=device18(),b=pad26();
  const trigger=mode==='touch'?'Tap':mode!=='pad'?'Press '+KEYS.emote:
   b===13?'Press Down on D-Pad':'Press '+(window.BWPad?.prompt?.('emote')||'D-pad up');
  return trigger+' to '+poses26[k]
 }
 const action26=el('button','q517-emote26'),finished26=new WeakSet();
 action26.type='button';action26.hidden=true;
 action26.style.cssText='position:absolute;z-index:46;left:50%;top:60%;transform:translate(-50%,-50%);width:max-content;max-width:min(84%,430px);min-height:52px;padding:12px 21px;border:2px solid #fff0ac;border-radius:28px;background:linear-gradient(#fff0a1,#ffc450);box-shadow:0 3px 14px #071e3bcc,0 0 16px #ffce5866;color:#11283c;font:800 clamp(16px,2vw,19px)/1.25 system-ui;text-align:center;pointer-events:auto;touch-action:manipulation;cursor:pointer';
 root.append(action26);
 function available26(){
  const q=tracked(),s=q?.state==='active'?current(q):null;
  const k=pose26(s);
  if(!k||!kit.play26||finished26.has(s)||!loose()||!within(s.where)||S.request||S.petGuide||town.entering||A.flag('fishing'))return;
  if(!window.hall516?.inside&&A.world()?.surf?.wet)return;
  if(root.classList.contains('choosing18')||root.classList.contains('vl-on')||root.querySelector('.bws-chat:not([hidden]),.bw512-tour,.bw513-live,.bw511-arcade,.bw-pan:not([hidden]),.hcard:not([hidden])'))return;
  return k
 }
 function paint26(){
  const k=available26();
  if(action26.hidden!==!k)action26.hidden=!k;
  if(!k)return;
  const text=text26(k);
  if(text!==action26.textContent)action26.textContent=text
 }
 function quick26(edge){
  if(edge&&!edge(pad26()))return false;
  const k=available26();
  return !!k&&kit.play26(k)
 }
 action26.onpointerdown=e=>e.stopPropagation();
 action26.onclick=e=>{e.stopPropagation();quick26()};
 function hint(s){
  if(!s)return '';
  if(idle(s))return 'Talk to '+nameOf(s.npc)+', choose Missions, then Start Quest.';
  const mode=device18(),pad=mode==='pad',touch=mode==='touch',inHall=!!window.hall516?.inside;
  const how=s.how,way=s.ways?.[0],match=way?.match||{},event=s.event||way?.event;
  const menu=(row,shortcut)=>pad&&shortcut?shortcut:(touch?'Tap ':'Choose ')+row;
  const bag=menu('Backpack','Press {bag}'),book=menu('Menu → Quests','Press {menu} → Quests');
  const wallet=menu('the Ticket or Pearl balance','Press {menu} → More → Wallet');
  const map=pad?'Press {menu} → More → Map':touch?'Tap Map':'Press M or choose Map';
  const first=by.get('kai-01')?.steps.includes(s);
  const raw=typeof how==='string'?how:how?.[pad?'pad':touch?'touch':'kb']||how?.kb||how?.touch||'';
  const more=event==='shown'?(list(s.ways).length>5?' Themes: sea, beach, food, sports, toys, animals, garden or yellow.':'')+' Already on display? Put it up once more and it counts.':s.tip||'';
  if(s.lesson){
   const verb={greet:'Say hello',sit:'Ask for Sit',reward:'Give a treat'}[s.lesson];
   return (touch?'Tap Pet Trainer':pad?'Press '+(window.BWPad?.prompt?.('interact')||'X')+' at Pet Trainer':'Press E at Pet Trainer')+', then choose '+verb+'.'
  }
  // Two ways to finish: explain both. The pose alone hides what the story teaches.
  const move=pose26(s),both=move&&list(s.ways).some(w=>!['emote','sit'].includes(w.event));
  if(move&&!both)return text26(move)+'.';
  let line=raw;
  if(first&&event==='looked'){
   line=(pad?'Move the right stick sideways':touch?'Swipe sideways on the right':'Drag sideways or use the left or right arrow key')+' for about a third of a turn.'
  }else if(s.discover){
   line='Walk to the first slip at the marina or visit the rental counter. No rental needed.'
  }else if(s.either){
   line='Visit the marina for a jet ski or ATV Rentals for an ATV. Ride, then choose End Ride.'
  }else if(s.board&&vehicle23()===s.board){
   line='Your rental is ready. Follow the arrow to your ride and choose Ride.'
  }else if(s.board==='ski'){
   line='Choose Jet ski at the marina. Head to the first slip and choose Ride.'
  }else if(s.board==='atv'){
   line='Rent an ATV, then follow the arrow to the marked quad by the garage.'
  }else if(event==='open'){
   switch(match.window){
    case 'bag': line=pad||touch?bag+'.':'Press B or choose Backpack.';break;
    case 'myvault': line=bag+', then Collectibles & Boosters.';break;
    case 'cooler': line=bag+', then Fish.';break;
    case 'map': line=map+(first?'. Find Beach Rentals, then close Map.':'. Pick a pin to follow it.');break;
    case 'howto': line=book+', then How to Play.';break;
    case 'book': line=book+'.';break;
    case 'players': line=menu('Menu → Players','Press {menu} → Players')+'.';break;
    case 'chat': line=touch?'Tap Chat at the bottom left.':pad?'Press {menu} → Lobby chat.':'Press Enter or click Chat at the bottom left.';break;
    case 'inbox': line=touch?'Tap Chat at the bottom left, then Inbox.':pad?'Press {menu} → Inbox.':'Press Enter, then click Inbox.';break;
    case 'controls': line=menu('Menu → Settings → Controls','Press {menu} → Settings → Controls')+'.';break;
    case 'voice': line=menu('Menu → Settings → Sound','Press {menu} → Settings → Sound')+'. Read Proximity voice.';break;
    case 'wallet': line=wallet+'.';break;
    case 'exchange': line=wallet+', then Exchange.';break
   }
  }else if(event==='setting'){
   const camera=match.key==='camera',tab=camera?'Camera':'Sound';
   line=menu('Menu → Settings → '+tab,'Press {menu} → Settings → '+tab)+'. '+(camera?'Adjust '+(pad?'Controller':touch?'Touch':'Mouse')+' speed.':'Move a sound slider.')
  }else if(event==='rental'&&match.phase==='end'&&!match.kind){
   line='Visit the marina for a jet ski or ATV Rentals for an ATV. Ride, then choose End Ride.'
  }else if(event==='worn'){
   line=bag+', then Wear. Pick a piece and choose Wear now.'
  }else if(event==='said_hello'&&touch){
   line='Tap Chat at the bottom left, type hello, then tap Send.'
  }else if(event==='traded_up'){
   line=menu('Menu → Settings → Leave')+'. On the website, open My Vault and choose Trade Up.'
  }
  line=line.replace(/^Tap the bag/i,'Tap Backpack')
   .replace(/^Bag, /,bag+', ')
   .replace(/(At home )tap Home menu/,'$1tap Home')
   .replace(/^Tap Guide to/,'Tap Tutorials to')
   .replace(/^Tap your dog or the paw/,'Tap your dog or Animal')
   .replace(/^Select your dog or the paw/,'Choose your dog or Animal')
   .replace(/^Open Map,/,map+',')
   .replace(/on the Map\./g,'in Map.')
   .replace(/a booth on the round pier/g,'a game booth along the pier')
   .replace(/Tap the speech bubble/g,'Tap Chat at the bottom left');
  line=line.replace(/\{(\w+)\}/g,(all,k)=>pad?(window.BWPad?.prompt?.(Object.hasOwn(FACE,k)?FACE[k]:k)||k):KEYS[k]||k);
  // The direct button stays first (5.18.26). The other way follows when it is short.
  if(both)line=text26(move)+'.'+(line&&!line.includes('Menu')?' Or: '+line:'');
  return line+more
 }

 /* ---------- pieces of the windows ---------- */
 const face=id=>{const n=el('span','q517-face');n.style.setProperty('--n',ORDER.indexOf(id));n.setAttribute('aria-hidden','true');return n};
 const chip=(t,cls='')=>el('span','q517-chip '+cls,t);
 const isla159=()=>{const n=el('img','q517-face isla159');n.src='boardwalk/isla46.webp';n.alt='';return n};
 function rewards(r){const n=box('q517-pay');for(const t of pay(r).split(' + ').filter(Boolean))n.append(chip(t));return n}
 function clock(q){
  const n=el('b','q517-clock');n.dataset.opens=String(opensAt(q));tickClock(n);return n
 }
 function tickClock(n){
  const s=Math.max(0,Math.ceil((Number(n.dataset.opens)-Date.now())/1000)),h=Math.floor(s/3600),d=Math.floor(h/24);
  const t=s<=0?'Opening…':d>0?d+'d '+h%24+'h':h>0?h+'h '+String(Math.floor(s%3600/60)).padStart(2,'0')+'m':Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
  if(n.textContent!==t)n.textContent=t;
  return s
 }
 function stepsOf(q,brief=false){
  const ol=el('ol','q517-steps'),now=q.state==='active'?current(q):null;
  for(const s of q.steps){
   const li=el('li',s.done?'done':q.state==='active'&&(q.any_order||s===now)?'now':'');
   li.append(box('q517-line2',el('span','',s.text),best(s).need>1&&q.state!=='open'?el('b','',num(best(s).have)+' / '+num(best(s).need)):null));
   if(!s.done&&!brief&&(q.state!=='active'||q.any_order||s===now)){const h=hint(s);if(h){const small=el('small','',h);small.dataset.how=s.i;li.append(small)}
    const places=q.state==='active'&&tour(s);
    if(places){
     const at=beenAt(q,s),row=box('q517-places');
     for(const k of places){const on=at.includes(k),c=chip((on?'✓ ':'')+(lessons[k]?.[0]||k),on?'ready':'');c.setAttribute('aria-label',c.textContent.replace('✓ ','')+(on?', done':', still open'));row.append(c)}
     li.append(row)
    }
   }
   if(li.className==='now')li.setAttribute('aria-current','step');
   ol.append(li)
  }
  return ol
 }
 function buttons(q){
  const row=box('q517-row'),mine=tracked()?.id===q.id,key=aim(q);
  if(key)row.append(btn('Show me the way',()=>{follow(q);track(key)},'primary'));
  if(!mine)row.append(btn('Track',()=>{follow(q);redraw()}));
  return row.childNodes.length?row:null
 }
 function follow(q){
  if(!st||st.tracked===q.id)return;
  st.tracked=q.id;town.questPerson=q.person;fold(false);hud(true);
  return rawRpc('quest517_track',{p_quest:q.id}).then(()=>{},()=>{})
 }
 function lockLine(p){
  const u=p.unlock_by||{};
  return 'Finish “'+(u.title||'an earlier story')+'” with '+(u.name||nameOf(u.person)||'a friend')+' to meet '+(p.name||nameOf(p.id))+'.'
 }
 function story(q,here){
  const n=box('q517-story');n.dataset.state=q.state;n.dataset.quest=q.id;
  const mine159=isEvent(q)&&ev159?.label(q);
  const head=box('q517-head',box('q517-name',el('small','',mine159?mine159.name+' · '+({active:'In progress',ready:'Ready to collect',open:'New'})[q.state]:({active:'In progress',ready:'Ready to collect',open:'New story',wait:'Opens later'})[q.state]||'Story'),el('b','',q.title)),el('span','q517-n',mine159?mine159.part:q.n+' / 15'));
  n.append(head);
  if(q.state==='wait'){
   if(q.needs){
    n.append(text('First finish “'+q.needs.title+'” with '+(q.needs.name||nameOf(q.needs.person))+'.'));
    if(folk[q.needs.person]&&q.needs.person!==q.person)n.append(btn('Find '+nameOf(q.needs.person),()=>track(folk[q.needs.person].key)))
   }else n.append(box('q517-row q517-wait',el('span','','Opens in'),clock(q)));
   return n
  }
  if(q.state==='ready'){
   n.append(rewards(q.reward));
   if(here||close2(q.person)){
    const b=guard(btn('Collect · '+pay(q.reward).split(' + ')[0],e=>claim(q,e.currentTarget),'primary')),ms=(q.claimAt||0)-Date.now();
    n.append(b);
    if(ms>0){
     const until=q.claimAt+120,tick=()=>{
      const left=Math.ceil((until-Date.now())/1000);
      if(left>0){b.textContent='Almost there… '+Math.floor(left/60)+':'+String(left%60).padStart(2,'0');setTimeout(()=>b.isConnected&&tick(),Math.max(50,(until-Date.now())%1000||1000));return}
      b.disabled=false;b.textContent='Collect · '+pay(q.reward).split(' + ')[0];b.focus({preventScroll:true})
     };
     b.disabled=true;tick()
    }
   }
   else n.append(text('Go back to '+nameOf(q.person)+' to collect.'),btn('Show me the way',()=>{follow(q);track(folk[q.person].key)},'primary'));
   return n
  }
  if(q.state==='open'){
   // A story starts with its person, face to face.
   if(!here)n.append(text('Walk to '+nameOf(q.person)+' first. Then '+nameOf(q.person)+' tells you the story and you can accept it.'));
   if(here)n.append(el('p','q517-say','“'+(q.offer||'I have something for you.')+'”'));
   else if(q.teaches)n.append(text(q.teaches));
   n.append(stepsOf(q,true),rewards(q.reward));
   if(q.optional&&!mine159)n.append(el('small','q517-opt','Extra story. You can skip it, the next one opens anyway.'));
   if(here){
    const start=btn(mine159?'Start quest':'Accept',e=>accept(q,e.currentTarget),'primary');
    n.append(box('q517-row',kit.acceptButton?.(start)||guard(start),mine159?btn('Show me first',()=>{track(q.steps[0].where);if(S.panel)close()}):btn('Not now',close)))
   }
   else n.append(btn('Show me the way',()=>{track(folk[q.person].key);if(S.panel)close()},'primary'));
   return n
  }
  n.append(stepsOf(q),rewards(q.reward));
  if(here&&idle(current(q)))n.append(btn('Go to the mission',()=>{follow(q);kit.missions(q.person)},'primary'));
  else{const row=buttons(q);if(row)n.append(row)}
  if(mine159)n.append(btn('Put this event back',()=>ev159.drop(q),'q517-drop'));
  return n
 }
 const guard=b=>kit.guarded?kit.guarded(b):b;
 // The service sends finished stories as ids. Their names stay on this device.
 const names={};try{Object.assign(names,JSON.parse(localStorage.getItem('bw_story517')||'{}'))}catch{}
 function remember(d){
  let fresh=false;
  for(const q of list(d.quests))if(q.title&&names[q.id]!==q.title){names[q.id]=q.title;fresh=true}
  if(fresh)try{localStorage.setItem('bw_story517',JSON.stringify(names))}catch{}
 }
 function finished(id){
  const done=list(st.done).filter(k=>k.startsWith(id+'-')),n=done.length;if(!n)return null;
  const d=el('details','q517-past'),ul=el('ul','');d.append(el('summary','','Finished stories · '+n),ul);
  for(const k of done)ul.append(el('li','',names[k]||'Story '+Number(k.split('-')[1])));
  return d
 }
 function week(id){
  const w=st.showcase;if(id!=='juniper'||!w)return null;
  const top=list(w.ways).map(o=>({...o,have:Math.min(o.need,Number(o.have)||0)})).sort((a,b)=>b.have/b.need-a.have/a.need)[0]||{have:0,need:1},n=box('q517-story');
  n.dataset.state=w.claimed?'wait':w.ready?'ready':'active';
  n.append(box('q517-head',box('q517-name',el('small','','Showcase of the week'),el('b','',w.name)),el('span','q517-n',top.have+' / '+top.need)));
  if(w.line)n.append(el('p','q517-say','“'+w.line+'”'));
  if(w.text&&!w.claimed)n.append(text(w.text));
  const c=el('b','q517-clock');c.dataset.opens=String(Date.parse(w.ends_at)-skew);tickClock(c);
  n.append(box('q517-row q517-wait',el('span','',w.claimed?'Done. Next theme in':'Ends in'),c));
  if(w.claimed)return n;
  n.append(rewards({tickets:w.tickets}));
  if(w.ready)n.append(guard(btn('Collect · '+num(w.tickets)+' tickets',e=>claim({id:'showcase',person:'juniper',title:w.name,reward:{tickets:w.tickets}},e.currentTarget),'primary')));
  return n
 }

 /* ---------- windows ---------- */
 const rank={ready:0,active:1,open:2,wait:3};
 const sorted=id=>ofPerson(id).filter(q=>Object.hasOwn(rank,q.state)).sort((a,b)=>rank[a.state]-rank[b.state]||a.n-b.n);
 function open(title,parts,back,redo){
  const w=show(title,parts,back,()=>{if(panel===w){panel=drawPanel=null;clearInterval(every);every=0}});
  if(!w)return null;
  w.el.classList.add('q517');panel=w;drawPanel=redo;
  clearInterval(every);every=0;
  if(w.body.querySelector('[data-opens]'))every=setInterval(()=>{
   let due=false;for(const n of w.body.querySelectorAll('[data-opens]'))if(!tickClock(n))due=true;
   if(due)soon(900)
  },1000);
  w.body.querySelector('.primary')?.focus({preventScroll:true});
  return w
 }
 function redraw(){
  hud(true);
  if(!panel||!drawPanel||S.panel!==panel||busy||moving)return;
  const top=panel.body.scrollTop,lit=document.activeElement?.textContent;
  drawPanel();
  if(panel){panel.body.scrollTop=top;[...panel.body.querySelectorAll('button')].find(b=>b.textContent===lit)?.focus({preventScroll:true})}
 }
 const voices=harborSpeech({S,known,sorted,current,hint,lockLine,signal:ac.signal});
 function hello(p,here){
  const line=voices.choose(p.id);
  const n=box('q517-hello',face(p.id),box('q517-words',el('b','',nameOf(p.id)),el('small','',p.role||folk[p.id].role),here||!p.unlocked?el('p','q517-line3','“'+line+'”'):text(folk[p.id].learn)));
  if(!p.unlocked)n.classList.add('locked');
  return n
 }
 function body(id,here){
  const p=known(id),parts=[hello(p,here)];
  if(id==='rosie'&&!here&&!town.offPets&&kit.companions44)parts.push(kit.companions44());
  if(!p.unlocked){
   const u=p.unlock_by||{};
   parts.push(box('q517-lock',mark('flag'),text(lockLine(p))));
   if(u.person&&folk[u.person])parts.push(btn('Show me the way to '+nameOf(u.person),()=>track(folk[u.person].key),'primary'));
   return parts
  }
  parts.push(box('q517-bar',meter(p),el('small','',(p.done||0)+' of '+(p.total||15)+' stories')));
  if(id==='coco'&&list(st?.done).includes('coco-04')){
   parts.push(btn('Replay the coconut climb · Just for fun',()=>{close();track('coconut64')}))
  }
  const all=sorted(id),spool=id==='kai'&&here&&kit.errand?.(),errand=spool&&(spool.state!=='offer'||list(st?.done).includes('juniper-01'))?spool:null;
  // A reward to collect comes first, then the errand, then the stories.
  for(const q of all)if(q.state==='ready')parts.push(story(q,here));
  const firstHere=all.find(q=>introductions.includes(q.id)&&q.state!=='ready');
  if(firstHere)parts.push(story(firstHere,here));
  if(errand){
   const n=box('q517-story q517-errand');n.dataset.state=errand.state==='offer'?'open':'active';
   n.append(box('q517-head',box('q517-name',el('small','','First errand'),el('b','','A spool for the sail'))),
    text(errand.state==='purchased'?'You have the twine. Give it to Kai for 15 tickets.':'Bring Kai sail twine. Pip sells it for 10 tickets, Kai pays you 15.'),
    btn(errand.state==='purchased'?'Give Kai the twine':errand.state==='offer'?'Review the errand':'Continue the errand',errand.open,'primary'));
   parts.push(n)
  }
  for(const q of all)if(q!==firstHere&&q.state!=='ready')parts.push(story(q,here));
  if(!all.length)parts.push(text((p.done||0)>=(p.total||15)?'You finished every story with '+nameOf(id)+'.':'Nothing new right now. Check the Harbor Book for the next step.'));
  parts.push(week(id),finished(id));
  return parts.filter(Boolean)
 }
 function meter(p){
  const n=el('progress','');n.max=Number(p.total)||15;n.value=Number(p.done)||0;n.setAttribute('aria-label',(p.done||0)+' of '+(p.total||15)+' stories done');return n
 }
 const titles={kai:'Kai the surfer',mack:'Mack the lifeguard'};
 function talk(id,after){
  if(!st||!folk[id])return;
  if(id==='isla')return book('events');
  const redo=()=>talk(id);
  const parts=body(id,true);
  if(after)parts.splice(0,1,...after);
  if(folk[id].back)parts.push(btn(folk[id].back,()=>kit.shop(id)));
  parts.push(btn(BOOK,()=>book()));
  const w=open(titles[id]||nameOf(id)+(folk[id].shop?' · '+folk[id].role:''),parts,null,redo);
  if(w&&close2(id))w.el.dataset.questDialogue676=id;
  if(w&&(id==='kai'||id==='mack'))tabs(w,id,'stories');
  // Count the conversation as before. The step-specific greeting stays visible.
  if(w&&!after)rawRpc('quest517_talk',{p_person:id}).then(()=>{},()=>{});
  if(!after&&!busy&&Date.now()-last>2500)pull();
  return w
 }
 function personPage(id,back=book){
  open(nameOf(id),body(id,false),back,()=>personPage(id,back))
 }
 function guide18(){
  const n=nextUp(),q=n.q,first=q?.id==='kai-01'&&!list(st?.done).includes(q.id);
  if(first&&!n.key&&S.target===folk.kai.key)n.key=S.target;
  return {...n,step:q?.state==='active'?current(q):null,first}
 }
 function direct18(n){
  if(n.q&&['active','ready'].includes(n.q.state))follow(n.q);
  fold(false);
  if(n.key)track(n.key);
  else{close();lead517(null);hud(true)}
 }
 function book(tab='active'){
  if(!st)return;
  const pages=[['active','Active'],...(ev159?[['events','Events']]:[]),['people','Characters'],['help','How to Play']];
  if(!pages.some(([key])=>tab===key))tab='active';
  const tabs=box('q517-tabs hb18-tabs'),redo=()=>book(tab);
  tabs.setAttribute('role','group');tabs.setAttribute('aria-label','Harbor Book sections');
  for(const [key,title] of pages){
   const b=btn(title,()=>{if(key!==tab)book(key)});
   if(key==='events'&&(ev159.ready||quests.some(q=>isEvent(q)&&q.state==='ready')))b.append(el('i','dot159'));
   b.dataset.page=key;b.setAttribute('aria-pressed',String(tab===key));tabs.append(b)
  }
  const parts=[tabs],grid=tab==='people';
  if(tab==='events')parts.push(...ev159.page());
  else if(tab==='help'){
   const mode=device18();
   const controls=mode==='touch'?'Use the left stick to walk. Drag to look around. Tap the action button to interact.':
    mode==='pad'?'Use the left stick to walk and the right stick to look. Follow the button hint near an activity.':
    'Walk with WASD. Drag to look around. Press E to interact and Space to jump.';
   for(const [icon,title,detail] of [
    ['compass','Move and explore',controls],
    ['flag','Follow a story','Choose Active, then Show Me the Way. Turn Tutorials on for gold arrows, or off for a yellow check above your quest giver. Return to collect your reward.'],
    ['shelf','Find your tools',mode==='pad'?'Open Menu for Quests. Choose More for Map and Wallet. Use Backpack for items and Emotes for gestures.':'Use Map, Backpack and Animal on the HUD. Open Menu for Emotes and Quests. Find Controls in Settings. Chat is at the bottom left. In the Arena, use the smiley for Emotes.'],
    ['vault','Tickets and Pearls','Spend Tickets on rides and prizes. Sell fish for Pearls and spend them at Bait & Tackle.'],
    ['game','On the pier','Play carnival games, go fishing or try a ticket wheel. Find the Vault on the right of the compass and the fishing pier straight ahead.'],
    ['guests','Beyond the pier','Rent a ride on the beach, train at the Arena or decorate your home. The Characters tab shows who can help.']
   ])parts.push(box('hb18-note',boxIcon(icon),box('q517-info',el('b','',title),el('p','',detail))));
   if(kit.stations)parts.push(btn('All activities',kit.stations))
  }else{
   if(!grid){
    const journey=S.adventure46?.card(redo);if(journey)parts.push(journey);
    const n=guide18(),top=box('q517-next',el('small','',n.q?.state==='active'?'Current quest':'Up next'),el('b','',n.title),n.sub?el('p','',n.sub):null,n.how?el('p','q517-how',n.how):null);
    if(n.clock)top.append(clock(n.clock));
    if(n.here)top.append(btn(isEvent(n.q)?'Collect reward':'Collect with '+nameOf(n.q.person),()=>talk(n.q.person),'primary'));
    else if(n.key||n.step)top.append(btn('Show Me the Way',()=>direct18(n),'primary'));
    parts.push(top)
   }
   const rows=box('q517-people'+(grid?' hb18-grid':'')),locked=box('q517-people');
   for(const id of ORDER){
    const p=known(id),mine=ofPerson(id),b=btn('',()=>personPage(id,redo),'q517-who');
    b.dataset.person=id;
    const status=badge[id]==='ready'?'Ready':mine.some(q=>q.state==='active')?'Active':badge[id]==='new'?'New':(p.done||0)>=(p.total||15)?'Done':'';
    const role=p.unlocked?p.role||folk[id].role:grid?lockLine(p).split(' to meet ')[0]+'.':lockLine(p);
    const info=box('q517-info',grid?el('b','',nameOf(id)):box('q517-line2',el('b','',nameOf(id)),status&&p.unlocked?chip(status,status.toLowerCase()):null),el('small','',role));
    info.append(box('q517-bar',meter(p),el('small','',(p.done||0)+'/'+(p.total||15))));
    if(!p.unlocked)b.classList.add('locked');
    b.append(face(id),info);if(!grid)b.append(el('span','t14-chev','›'));
    (grid||p.unlocked?rows:locked).append(b)
   }
   parts.push(box('q517-sub',el('b','',grid?'Characters':'Your crew'),el('span','',num(ORDER.reduce((n,id)=>n+(Number(known(id).done)||0),0))+' of '+num(ORDER.reduce((n,id)=>n+(Number(known(id).total)||15),0))+' done')),rows);
   if(locked.childElementCount){
    const more=el('details','hb18-fold');
    more.append(el('summary','','Upcoming Characters (Locked)'),locked);parts.push(more)
   }
   if(grid&&list(st.titles).length){
    const row=box('q517-titles');
    for(const t of st.titles){const b=btn(t.name,()=>wearTitle(t));b.setAttribute('aria-pressed',String(!!t.on));row.append(b)}
    parts.push(label('Your titles · Pick one to wear'),row)
   }
  }
  const w=open(BOOK,parts,null,redo);
  if(w){w.el.classList.add('hb18-book');w.body.querySelector('[aria-pressed=true][data-page]')?.focus({preventScroll:true})}
  if(Date.now()-last>2500)pull()
 }
 function boxIcon(key){
  const icon=el('span');icon.setAttribute('aria-hidden','true');icon.append(mark(key));return icon
 }
 async function wearTitle(t){
  if(busy)return;
  try{
   const r=await send('quest517_title',{p_title:t.on?null:t.key},null,panel);if(!alive())return;
   for(const o of st.titles)o.on=!t.on&&o===t;
   kit.wear(r.wear);receipt(t.on?'Title put away':t.name+' · Everyone can see it now');redraw();soon()
  }catch(e){if(alive())tell(e.message)}
 }
 function howto(){book('help')}
 // Kai and Mack keep their missions. One row switches between both.
 function tabs(w,id,at){
  if(!st||!w?.body.isConnected||w.body.querySelector('.q517-tabs'))return;
  const n=box('q517-tabs'),b=badge[id],fresh=b==='new'?' · New':b==='ready'?' · Ready':'';
  n.setAttribute('role','group');n.setAttribute('aria-label',nameOf(id));
  const a=btn('Stories'+fresh,()=>{if(at!=='stories')talk(id)}),m=btn('Missions',()=>{if(at!=='missions')kit.missions(id)});
  a.setAttribute('aria-pressed',String(at==='stories'));m.setAttribute('aria-pressed',String(at==='missions'));
  n.append(a,m);
  const t=w.body.querySelector('.t14')||w.body,back=t.querySelector(':scope>.t14-back');
  if(back)back.after(n);else t.prepend(n)
 }
 // A shop opens as fast as before. Its keeper's stories are one slim row on top.
 function shopRow(w,id){
  if(!st||w.body.querySelector('.q517-shop'))return;
  const p=known(id),b=badge[id],act=ofPerson(id).find(q=>q.state==='active');
  const row=btn('',()=>talk(id),'q517-shop');
  row.dataset.kind=b||'';
  row.append(face(id),box('q517-info',el('b','',!p.unlocked?nameOf(id)+'’s stories':b==='ready'?nameOf(id)+' · Collect your reward':b==='new'?'Story · 1 new':act?'Story · '+act.title:nameOf(id)+'’s stories'),
   el('small','',!p.unlocked?lockLine(p):act&&b!=='ready'&&b!=='new'?(current(act)?.text||'')+count(current(act)):(p.done||0)+' of '+(p.total||15)+' stories')),el('span','t14-chev','›'));
  w.body.prepend(row)
 }
 function opened({title,api:w}){
  if(!w||panel===w)return;
  // Report the preview on open, even if closed before the next HUD sample.
  if(title==='Name & collar')happened('open','window','collar');
  for(const id of ORDER)if(folk[id].shop?.includes(title)){
   if(close2(id)&&w.el)w.el.dataset.questDialogue676=id;
   if(id==='kai'||id==='mack'){queueMicrotask(()=>tabs(w,id,'missions'));return}
   if(w.body.childElementCount&&!w.body.querySelector('.q517-shop'))queueMicrotask(()=>w.body.isConnected&&shopRow(w,id));
   return
  }
 }
 // The Arena has its own menu. The coach's stories sit above the fighters.
 function hall(menu){
  if(!st||!menu)return;
  hallRow=document.createElement('button');
  hallRow.type='button';hallRow.className='wide q517-hall';hallRow.onclick=()=>talk('rook');
  hallPaint();menu.after(hallRow)
 }
 let hallRow=null;
 function hallPaint(){
  const p=known('rook'),b=badge.rook,n=hallRow;if(!n)return;
  n.dataset.kind=b||'';
  n.textContent=!p.unlocked?'Coach Rook’s stories · Later':b==='ready'?'Story · Collect your reward':b==='new'?'Story · 1 new':'Coach Rook’s stories'
 }

 /* ---------- accept and collect ---------- */
 let busy=false,moving=false;
 const request=(what,id)=>{const k=what+id;if(!reqs.has(k))reqs.set(k,uuid());return reqs.get(k)};
 // Guide pins mark walkable approaches, not the actor. Mack stands 6.4 m
 // past the foot of his stairs. Use the same talk zones for visits, emotes
 // and the whole hand-in animation, including time with a dialogue open.
 function byActor(id,p){
  const f=folk[id];
  return !!f&&!!p&&!p.inside&&!window.hall516?.inside&&
   (Math.hypot(p.x-f.mark[0],p.z-f.mark[2])<=2.6||!!kit.at?.(f.key))
 }
 function close2(id){
  if(id==='isla')return true;
  if(id==='rook')return !!window.hall516?.inside;
  const p=A.world()?.snapshot?.(),f=folk[id];
  if(!f||!p||p.inside||window.hall516?.inside)return false;
  const at=newcomers[id],pin=town.points[f.key];
  const x=at?.x??pin?.[0],z=at?.z??pin?.[1];
  return Math.hypot(p.x-x,p.z-z)<6||byActor(id,p)
 }
 // A lost answer is not a failure. The same request goes out again after 1, 3
 // and 8 seconds. The service recognizes it and never pays or starts twice.
 async function send(name,args,b,w){
  const was=b?.textContent;
  busy=true;w?.el.setAttribute('aria-busy','true');if(b)b.disabled=true;
  try{
   for(const wait of [0,1000,3000,8000]){
    if(wait){if(b)b.textContent='Checking…';await new Promise(ok=>setTimeout(ok,wait));if(!alive())break}
    let a;try{a=await rawRpc(name,args)}catch{continue}
    if(a.error||!a.data){if(a.status>=400&&a.status<500&&a.status!==408&&a.status!==429)break;continue}
    if(a.data.ok)return a.data;
    throw Object.assign(Error(a.data.reason||'Please try again.'),{why:a.data.why||'server',paid:a.data.paid})
   }
   throw Object.assign(Error('We’re still waiting for an answer. Nothing is lost. Check your connection, then try again.'),{why:'network'})
  }finally{busy=false;w?.el.removeAttribute('aria-busy');if(b){b.disabled=false;b.textContent=was}}
 }
 async function storyAction(q,w,start){
  const atDesk=()=>alive()&&panel===w&&S.panel===w&&(q.id==='showcase'||close2(q.person));
  if(!w||!atDesk())return false;
  if(isEvent(q))return true;
  busy=true;w.el.style.visibility='hidden';
  try{
   const target=folk[q.person].mark;
   const ok=await A.world().job517(start?'story_start':'story_finish',start?3050:3300,
    start?'Reading the story map':'Handing in the story',atDesk,target&&[target[0],target[2]]);
   return ok&&atDesk()
  }catch(error){
   console.warn('Story interaction interrupted',error);
   if(atDesk())tell('That interaction was interrupted. Try again.');
   return false
  }finally{busy=false;w.el.style.visibility=''}
 }
 async function accept(q,b){
  if(busy||globalThis.BWActivities?.deny('stories',tell))return;
  if(!close2(q.person))return tell('Move a little closer to '+nameOf(q.person)+'.');
  const w=panel;let r;
  if(!await storyAction(q,w,true)||globalThis.BWActivities?.deny('stories',tell))return;
  try{r=await send('quest517_accept',{p_quest:q.id,p_req:request('a',q.id)},b,w)}
  catch(e){
   if(e.why!=='network')reqs.delete('a'+q.id);
   await pull();if(!alive())return;
   // The start went through even though its answer never arrived.
   if(!['active','ready'].includes(by.get(q.id)?.state)){tell(e.message);return}
  }
  if(!alive())return;
  moving=true;if(r?.tracked===q.id)st.tracked=q.id;await follow(q);await pull();moving=false;window.BW6?.changed();
  const now=by.get(q.id);
  if(S.panel!==w){const to=now&&aim(now);if(to&&!S.navOff)lead517(to);return}
  if(now?.state==='ready'&&close2(q.person))return talk(q.person);
  const s=now&&current(now),key=now&&aim(now);
  if(idle(s)&&close2(q.person)){lead517(key);return kit.missions(q.person)}
  close();
  lead517(key&&q.person!==personAt(key)?key:null);
  teach(now||q);
  if(s&&!key)receipt('Story started · '+s.text)
 }
 const personAt=key=>ORDER.find(id=>folk[id].key===key);
 async function claim(q,b){
  if(busy)return;
  if(q.id!=='showcase'&&!close2(q.person))return tell('Move a little closer to '+nameOf(q.person)+'.');
  const w=panel,bye=q.done_text;let r;
  if(!await storyAction(q,w,false))return;
  try{r=await send('quest517_claim',{p_quest:q.id,p_req:request('c',q.id)},b,w)}
  catch(e){
   if(e.why!=='network'&&e.why!=='done')reqs.delete('c'+q.id);
   await pull();if(!alive())return;
   if(e.why!=='done'&&!list(st.done).includes(q.id)){tell(e.message);return}
   r={ok:true,replayed:true,unlocked:[],paid:e.paid}
  }
  if(!alive())return;
  for(let i=said.length;i--;)if(said[i][0]===q.id)said.splice(i,1);
  if([folk[q.person].key,led].includes(kit.target()))lead517(null);
  S.v.money43?.accepted('quest517_claim',{p_req:request('c',q.id)},r);
  kit.balance(r);window.BWPass38?.refresh();
  // If every receipt was lost, the book can confirm completion without
  // a balance. A normal claim or a known payout already refreshes the bag.
  if(r?.replayed&&!r.paid&&!Number.isFinite(r.tickets)&&list(st.done).includes(q.id)){
   const wallet=S.v.money43,uid=S.id;
   if(wallet&&uid&&uid===A.me()){
    const before=S.data?.tickets,coast=S.coast?.tickets;
    const stamp=wallet.stamp();
    rawRpc('bw_state').then(({data,error})=>{
     if(error||!data?.ok||!alive()||uid!==A.me()||wallet!==S.v.money43)return;
     if(!Number.isSafeInteger(data.tickets)||data.tickets<0||!Number.isSafeInteger(data.pearls)||data.pearls<0)return;
     // Both quest and coast caches can change without advancing the HUD.
     if(before!==S.data?.tickets||coast!==S.coast?.tickets)return;
     wallet.settle(data.tickets,data.pearls,stamp);
     if(wallet.tickets===data.tickets)kit.balance({tickets:data.tickets})
    }).catch(()=>{})
   }
  }
  if(isEvent(q))ev159?.claimed(q);else if(q.id!=='showcase')recent26=q.id;
  const island46=q.id==='kai-01'?S.adventure46?.start(true):null;
  moving=true;await pull();moving=false;
  if(!S.target){const t=tracked(),e=kit.errand?.();if(t)lead517(aim(t));else if(e?.on&&e.state!=='offer')kit.aim(e.key)}
  // If the answer to a claim was lost, the refreshed book still owns the handoff.
  const errand=kit.errand?.(),go=errand?.on&&errand.state!=='offer'?null:opening();
  const handoff=list(st.done).includes(q.id)&&!tracked();
  if(handoff&&go?.state==='active'&&!S.target&&!S.surf?.active&&!S.navOff)lead517(aim(go));
  if(S.panel!==w&&S.panel){receipt(r.paid?'+ '+pay(r.paid):'Already in your bag',true);return}
  // The next card leads to its person. Accept appears once you stand there.
  const next=island46?null:isEvent(q)?(ev159?.pick(q)?.q||null):tracked()||go;
  const free=q.id==='juniper-01'&&!next;
  const forward=island46?()=>{
   const reward=S.panel;
   void island46.then(ok=>{
    if(alive()&&reward===S.panel){if(ok)S.adventure46.info(book);else book()}
   })
  }:next?()=>{
   const offer=by.get(next.id);
   if(!offer||!['open','active','ready'].includes(offer.state)){book();return}
   const w=open(isEvent(offer)?'Events':nameOf(offer.person)+' · '+folk[offer.person].role,[story(offer,offer.state==='open'&&close2(offer.person))],null,null);
   w?.el.classList.add('hb18-next')
  }:null;
  const result=celebrate18(q.title,r.paid,forward,free?'Explore the Boardwalk':'Close',{from:q.person,line:bye,to:next&&!isEvent(next)&&by.get(next.id)?.state==='open'&&next.person!==q.person?next.person:null});
  try{A.world()?.unlock148?.(()=>alive()&&S.panel===result)}catch{}
 }

 function celebrate18(title,paid,next,finish='Close',talk=null){
  if(!alive())return null;
  const lines=Array.isArray(paid)?paid:typeof paid==='string'?[paid]:paid?pay(typeof paid==='number'?{tickets:paid}:paid).split(' + ').filter(Boolean):[];
  const prizes=box('q517-pay');
  for(const line of lines)prizes.append(chip(/^\d/.test(line)?'+'+line:line));
  const card=box('q517-yay',el('b','',title),lines.length?prizes:text('Already in your bag'));
  card.setAttribute('role','status');
  if(paid?.treats_as_tickets)card.append(text(num(paid.treats_as_tickets)+' Tickets for extra treats, including any saved for later.'));
  // The goodbye line sends the player to the next person.
  if(talk?.line&&folk[talk.from])card.append(box('q517-hello',talk.from==='isla'?isla159():face(talk.from),box('q517-words',el('b','',nameOf(talk.from)),el('p','q517-line3','“'+talk.line+'”'))));
  if(talk?.to&&folk[talk.to])card.append(text('Next: Meet '+nameOf(talk.to)));
  const action=btn(next?'Continue to Next Quest':finish,()=>{
   if(!next)return close();
   action.disabled=true;
   try{next()}finally{action.disabled=false}
  },'primary');
  const w=open('Quest Complete! Congrats!',[card,action],null,null);
  if(w){
   w.el.classList.add('hb18-finish');
   if(lines.length)confetti?.(w.el);
   w.body.scrollTo?.(0,0)
  }
  return w
 }

 /* ---------- one-time help ---------- */
 const lessonsFor={
  shown:['story.display','Put an item on display','Walk up to a frame or table in your home and use it. Pick an item from your Vault, then confirm.','You keep the item. Take it down or move it at any time.'],
  dive:['story.dive','Dive below the waves','Swim out until the water is deep. Hold Crouch or Dive to go down, Jump or Rise to come up.','You can’t drown. Swim to the beach to walk out.'],
  picked_up:['story.drop','Drop an item, pick it up','Choose Backpack, pick an item and choose Drop. It stays on the ground for 5 minutes. Walk up to it and reclaim it.','Nobody else around? Taking back your own drop counts.'],
  practice_hit:['story.practice','Practice costs nothing','Enter The Arena, talk to Coach Rook and choose Practice. No rest timer, no XP, nothing to lose.','Try one move at a time. The story line counts each one.']
 };
 const seenCards=new Set();
 function teach(q){
  if(!q||introductions.slice(0,6).includes(q.id))return;
  const say=(key,title,info,tip,kicker=nameOf(q.person)+' · Story')=>{
   if(seenCards.has(key))return;seenCards.add(key);
   window.bwRead149?.({key,version:1,valid:()=>alive()&&A.world()&&!S.panel,title,text:info,detail:tip,kicker,label:'Got it'})
  };
  const mode=device18();
  say('story.book','Your story line','The arrow at the top shows the next step. Expand it for directions.',
   mode==='pad'?'Use Menu → Quests.':mode==='touch'?'Tap Menu → Quests for details.':'Choose Menu → Quests for details.');
  const s=current(q),l=s&&lessonsFor[s.event];
  if(l)say(...l)
 }

 /* ---------- the line below the compass ---------- */
 const line=el('button','q517-track'),dot=el('i',''),words=el('span',''),n2=el('b',''),extra=el('em','','?'),foldB=el('button','q517-fold');
 const tray=box('q517-hud',line,foldB);
 line.type=foldB.type='button';line.append(dot,words,n2,extra);extra.hidden=true;extra.setAttribute('role','img');foldB.innerHTML='<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M6 15l6-6 6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
 tray.hidden=true;root.append(tray);
 let folded=false,shownKey='';
 try{folded=localStorage.getItem('bw_fold517_'+S.id)==='1'}catch{}
 function fold(v){
  if(folded===v)return;folded=v;shownKey='';
  try{localStorage.setItem('bw_fold517_'+S.id,v?'1':'0')}catch{}
 }
 // The Arena hall counts as the open world here. Fights do not.
 const hallFree=()=>{const v=S.v;return !!window.hall516?.inside&&!window.hall516.fighting&&!v.win&&!v.menu&&!v.award10&&!v.door149&&!v.read149&&!v.padText};
 const loose=()=>A.free()||hallFree();
 line.onclick=()=>{if(!loose())return;if(folded){fold(false);hud(true)}else book()};
 foldB.onclick=()=>{fold(true);hud(true)};
 function pulse(){tray.classList.remove('hit');void tray.offsetWidth;tray.classList.add('hit')}
 let stood='';
 function place(){
  // Below the compass card or the rental clock, whichever is lower.
  let y=0;
  for(const n of [S.tip,root.querySelector('.rideHUD12')])if(n&&!n.hidden&&n.offsetHeight)y=Math.max(y,n.offsetTop+n.offsetHeight);
  const key=y+'/'+tray.offsetHeight;if(key===stood)return;stood=key;
  root.style.setProperty('--q517-h',tray.offsetHeight+'px');
  if(y)root.style.setProperty('--q517-y',Math.round(y+6)+'px');else root.style.removeProperty('--q517-y')
 }
 // On a wide screen the chat leaves room, so arrow and story line stay.
 const wide=matchMedia('(min-width:1200px) and (min-height:640px) and (pointer:fine)'),room=()=>root.classList.toggle('q517-wide',wide.matches);
 wide.addEventListener('change',room);room();
 const sizes=typeof ResizeObserver==='function'?new ResizeObserver(place):null;
 sizes?.observe(S.tip);sizes?.observe(tray);
 const ride=root.querySelector('.rideHUD12');if(ride)sizes?.observe(ride);
 // Practice only: one still line under the fight display. Real fights and
 // duels stay clear.
 let ring=null,rung='';
 function drill(){
  const run=typeof ARENA!=='undefined'?ARENA:null,on=!!(run?.practice&&!run.guest&&!run.over&&!(run.tut&&!run.tut.done));
  const steps=on?quests.filter(q=>q.person==='rook'&&(q.state==='active'||q.state==='ready')):[],q=steps.find(q=>q.state==='active')||steps[0];
  if(!q){if(ring&&!ring.hidden)ring.hidden=true;return}
  const host=document.getElementById('fi2hud');if(!host)return;
  if(!ring){ring=box('q517-ring',el('span'),el('b'));ring.setAttribute('role','status')}
  if(ring.parentNode!==host)host.append(ring);
  const s=q.state==='active'?current(q):null,b=s&&best(s),key=[q.id,q.state,s?.i,b?.have].join('|');
  ring.hidden=false;if(key===rung)return;rung=key;
  ring.classList.toggle('done',!s);
  ring.firstChild.textContent=s?s.text:'Story done · Go back to Coach Rook';
  ring.lastChild.textContent=b?.need>1?num(b.have)+' / '+num(b.need):''
 }
 function hud(force){
  if(!alive())return;
  paint26();
  drill();
  const busyNow=!st||!loose()||!!A.flag('fishing')||!!S.request||!!S.petGuide||!!town.entering;
  const explore=!tracked()&&!opening()&&list(st?.done).includes('juniper-01')&&!kit.errand?.()?.on;
  const inactive=busyNow||explore||root.classList.contains('vl-on');
  const hide=inactive||!!S.navOff||!!town.tourGuide;
  if(tray.hidden!==hide){tray.hidden=hide;root.classList.toggle('q517-on',!hide);if(!hide){place();watch()}}
  if(world)world.quiet=!!root.querySelector('.bw512-tour,.bw513-live');
  if(inactive)return;
  // Guide visibility affects presentation only. Keep active story triggers
  // and claim receipts running while the player explores without a trail.
  rodCheck();missionCheck();speakUp();
  if(hide)return;
  const adventure=S.adventure46?.title;
  const n=adventure?{title:adventure,errand:true}:nextUp(),q=n.q,s=q?.state==='active'?current(q):null;
  const kind=n.errand?'go':q?.state==='ready'?'ready':q?.state==='active'?'go':q?.state==='open'?'new':'later';
  let b=s&&best(s);
  // Meters are sent in larger parts. Count along here in between.
  if(s?.event==='ran'&&trail?.ran>=10)b={need:b.need,have:Math.min(b.need-1,b.have+Math.floor(trail.ran/10)*10)};
  const waiting=quests.find(x=>x.state==='ready'&&x!==q);
  const key=[q?.id,q?.state,s?.i,b?.have,folded,n.title,waiting?.id].join('|');
  if(key===shownKey&&!force)return;shownKey=key;
  tray.dataset.kind=kind;tray.classList.toggle('folded',folded);
  // Nothing to do right now: keep the view clear.
  if(kind==='later'){tray.hidden=true;root.classList.remove('q517-on');return}
  if(kind==='new')dot.innerHTML='<svg viewBox="0 0 4 10" aria-hidden="true" fill="currentColor"><rect x=".9" width="2.2" height="6" rx="1.1"/><circle cx="2" cy="8.65" r="1.25"/></svg>';
  else dot.textContent=kind==='ready'?'?':'';
  words.textContent=folded?'':n.title;
  n2.textContent=!folded&&b?.need>1?num(b.have)+'/'+num(b.need):'';n2.hidden=!n2.textContent;
  line.setAttribute('aria-label',folded?'Show story line':'Harbor Book. '+n.title+(b?.need>1?', '+b.have+' of '+b.need:''));
  extra.hidden=!waiting;if(waiting)extra.setAttribute('aria-label','Reward ready at '+nameOf(waiting.person));
  foldB.hidden=folded;foldB.setAttribute('aria-label','Fold story line away')
 }

 /* ---------- things only this device can see ---------- */
 let sampler=0,trail=null;
 const sent=new Map();
 function localSteps(){
  const out=[];
  for(const q of quests)if(q.state==='active')for(const s of q.any_order?q.steps:[current(q)]){
   if(!s||s.done)continue;
   list(s.ways).forEach((w,i)=>{if(w.client&&LOCAL.has(w.event))out.push({q,s,i,kind:w.event,match:w.match||{},need:w.need||s.need,have:Number(i?w.have:s.have)||0})})
  }
  return out
 }
 function watch(){
  const want=localSteps().length>0||quests.some(q=>q.state==='active'&&(current(q)?.board||current(q)?.either));
  if(want&&!sampler){trail={at:performance.now(),stay:new Map()};sampler=setInterval(sample,350)}
  else if(!want&&sampler){clearInterval(sampler);sampler=0;trail=null}
 }
 const fits=(want,v)=>want==null||want==='*'||(Array.isArray(want)?want.includes(v):want===v);
 // One report per step and value. When the service asks for a little more
 // time, the same report goes out once more after that wait.
 function report(l,detail,which=''){
  const v=Object.values(detail)[0],key=[l.q.id,l.s.i,l.i,l.kind,l.kind==='ran'?'':v??'',l.need>1?which:''].join('|');
  const next=sent.get(key);if(next===true||next>Date.now())return false;
  sent.set(key,Date.now()+6000);
  rawRpc('quest517_event',{p_kind:l.kind,p_detail:detail,p_req:uuid()}).then(({data,error})=>{
   if(!alive())return;
   const wait=Math.min(60000,Number(data?.wait_ms)||0),hits=list(data?.counted);
   if(error||!data||!wait&&!data.ok){sent.set(key,Date.now()+6000);return}
   if(wait&&!hits.length){
    sent.set(key,Date.now()+wait+60000);
    setTimeout(()=>{if(!alive())return;sent.delete(key);if(localSteps().some(o=>o.q.id===l.q.id&&o.s.i===l.s.i&&o.i===l.i))report(l,detail,which)},wait+150);
    return
   }
   // Moves, jogs and dives count again. A place, a window or an emote counts once.
   const again=l.kind==='ran'?5000:v==null&&l.need>1?1500:l.kind==='practice_hit'?450:0;
   if(l.kind==='visit'){
    // One RPC can credit several stories, but a cooldown or replay can also
    // return zero. Never invent credit for an unconfirmed step.
    const confirmed=o=>hits.some(h=>h.quest===o.q.id&&h.step===o.s.i);
    sent.set(key,Date.now()+(confirmed(l)?8000:2600));
    if(!confirmed(l))soon(250);
    for(const o of localSteps())if(o.kind==='visit'&&confirmed(o)&&tour(o.s)?.includes(v))visited(o.q,o.s,v)
   }else if(l.kind==='emote'||l.kind==='sit'){
    // Remember confirmed moves immediately for distinct-emote objectives.
    // A reconnect gets the same set from the server. A missed report must
    // not permanently disable a key on the client.
    const hit=hits.find(h=>h.quest===l.q.id&&h.step===l.s.i),w=by.get(l.q.id)?.steps[l.s.i]?.ways?.[l.i];
    if(hit&&Array.isArray(l.match.key)&&w)w.seen=[...new Set([...list(w.seen),v])];
    sent.set(key,hit?true:Date.now()+500);
    if(!hit)soon(250)
   }else sent.set(key,again?Date.now()+again:true);
   counted(hits);
  },()=>sent.set(key,Date.now()+5000));
  return true
 }
 // The answer already holds the new number. Read everything again only when a
 // step or a story is complete.
 function counted(hits){
  let full=false;
  for(const h of hits){
   const q=by.get(h.quest),s=q?.steps.find(s=>s.i===h.step);if(!s)continue;
   if(h.ready||h.have>=h.need){if(pose26(s))finished26.add(s);full=true;continue}
   const main=h.need===s.need,w=main?s:list(s.ways).find(w=>w.need===h.need);
   if(w&&h.have>(Number(w.have)||0)){w.have=h.have;if(main&&s.ways?.[0]?.event!=='ran')said.push([q.id,s.text+' · '+num(h.have)+' of '+num(h.need),false])}
  }
  if(full){paint26();soon(120)}else if(hits.length)hud()
 }
 // A wave or a seat counts at the place the story names, not anywhere else.
 function within(place){
  if(!place)return true;
  const p=A.world()?.snapshot?.();if(!p)return false;
  if(place==='starter'&&p.inside&&town.owner&&!town.room?.preview)return true;
  if(window.hall516?.inside)return place==='arena';
  const pt=town.points[place];if(!pt)return true;
  return !p.inside&&(Math.hypot(p.x-pt[0],p.z-pt[1])<=Math.max(4,stops[place]?.[2]||4)||byActor(personAt(place),p)||!!kit.at?.(place))
 }
 // which: tells two dogs or two waves apart when a story asks for several.
 let told=0;
 function happened(kind,key,value,preview,which){
  let hit=false,near=false,away='';
  for(const l of localSteps())if(l.kind===kind&&(!key||fits(l.match[key],value))&&(preview==null||l.match.preview==null||l.match.preview===preview)){
   if((kind==='emote'||kind==='sit')&&!within(l.s.where)){away||=l.s.where;continue}
   near=true;hit=report(l,key?{[key]:value}:{},which)||hit
  }
  // The right move at the wrong place: say where it belongs, now and then.
  if(away&&!near&&Date.now()-told>1e4){
   told=Date.now();
   A.say(away==='starter'?'Do this at home.':away==='arena'?'Do this inside The Arena.':'Do this closer to '+(lessons[away]?.[0]||'the place in your story')+'.')
  }
  return hit
 }
 // What the player has open right now, by the names the stories use.
 const TITLES={'Map · Choose a stop':'map','Boardwalk Guide':'guide','Players':'players','Boardwalk wallet':'wallet','Activities':'howto','How to play':'howto','Pier Supply':'pipshop','Prize Shop':'prizes','Shore Street':'homes','Wardrobe':'wardrobe','My Character':'wardrobe','Room style':'roomstyle','Home shelves':'shelves','Beach Rentals':'rentals','Food bowls':'dogfood','Dog treats':'treats','Adopt a dog':'dogs','Pet preview':'dogs','My Vault':'myvault','Displays':'displays','Private inbox':'inbox','Sand sculptures':'sand','Guests & privacy':'guests','Ticket exchange':'exchange','Backpack':'bag','Name & collar':'collar','Pier Pressure':'plaque'};
 const TACKLE={Quests:'fishgoals',Guide:'fishguide',Gear:'gear',Sell:'sell'},SET=['voice','','','controls'];
 function windowsOpen(){
  const out=[],w=S.v.win;
  if(S.v.menu){
   out.push('settings');const i=[...S.v.panel?.querySelectorAll('[role=tab]')||[]].findIndex(t=>t.getAttribute('aria-selected')==='true');
   if(SET[i])out.push(SET[i])
  }
  if(root.querySelector('.bws-chat:not([hidden])'))out.push('chat');
  if(w){
   const t=w.el.getAttribute('aria-label')||'',c=w.el.classList;
   if(TITLES[t])out.push(TITLES[t]);
   if(t===BOOK){out.push('book');if(w.body.querySelector('[data-page=help][aria-pressed=true]'))out.push('howto')}
   if(t==='Bait & Tackle'){const k=TACKLE[w.body.querySelector('.bf510-tabs [aria-pressed=true]')?.textContent];if(k)out.push(k)}
   if(t==='Backpack'){
    const k=w.body.querySelector('.bb-tabs [aria-pressed=true]')?.textContent;
    if(k==='Fish')out.push('cooler');if(k?.startsWith('Collectibles')||k?.startsWith('Vaults'))out.push('myvault')
   }
   if(t==='Prize Shop'&&w.body.querySelector('.crest515')?.offsetWidth)out.push('capes');
   if(t==='The Vault'&&w.body.querySelector('.wv-odds,.wv-summary')?.offsetWidth)out.push('odds')
  }
  if(document.querySelector('#wvDialog516 :is(.wv-odds,.wv-summary)')?.offsetWidth)out.push('odds');
  const h=document.getElementById('hall516');
  if(window.hall516?.inside&&h){
   const tab=h.querySelector('.hTabs [aria-pressed=true]')?.textContent;
   if(tab==='Fight')out.push('trainerfight');if(tab==='Fighters')out.push('fighters');
   if(h.querySelector('.hboards')?.offsetWidth)out.push('standings')
  }
  return [...new Set([...out,...kit.windows?.()||[]])]
 }
 // One proximity rule for the visit sampler and the visible 'Here' marker.
 function reached23(k,p,inHall){
  if(inHall)return k==='arena';
  const pt=town.points[k];if(!pt||!p||p.inside)return false;
  const [,,reach=3,,,kind]=stops[k]||[];
  if(kind==='deck'&&!(p.y>1.4))return false;
  if(k==='skiLaunch'||k==='marina')return !!kit.at?.(k)||p.y>.5&&Math.hypot(p.x-pt[0],p.z-pt[1])<=(k==='skiLaunch'?2.2:2);
  const away=Math.hypot(p.x-pt[0],p.z-pt[1]);
  const actor=personAt(k);
  return away<=reach||Math.round(away)<=Math.min(3,reach)||(actor?byActor(actor,p):!!kit.at?.(k))
 }
 // The only visit that needs a physical interaction. Neither reaching the
 // guide pin nor completing the second chop awards this step.
 let climbing64=null,pickup64=null;
 function wants64(){
  const q=by.get('coco-04'),s=q?.state==='active'&&current(q);
  return !!s&&s.ways?.some(w=>w.event==='visit'&&w.client&&w.match?.place==='coconut64')
 }
 function nearPalm64(){
  if(!alive()||town.room||window.hall516?.inside)return false;
  const p=A.world()?.snapshot?.();
  return p&&!p.inside&&Math.abs(p.y)<.65&&Math.hypot(p.x-34.88,p.z-39.4)<=2.45
 }
 function coconut64(){
  if(!nearPalm64())return;
  const label=climbing64?climbing64.label:pickup64?(pickup64.busy?'':'Save coconut pickup'):
    wants64()?'Climb coconut palm':list(st?.done).includes('coco-04')?'Replay coconut climb':'';
  if(label)return {id:'coconut64',town:true,label}
 }
 async function savePalm64(){
  const pending=pickup64;
  if(!pending||pending.busy||!alive()||!wants64())return;
  pending.busy=true;
  try{
   // Retrying after a lost response reuses the same request id. The
   // normal story hand-in is still the only operation that pays tickets.
   const result=await send('quest517_event',{p_kind:'visit',p_detail:{place:'coconut64'},p_req:pending.req});
   if(!alive())return;
   counted(list(result.counted));
   if(await pull()&&!wants64()){pickup64=null;return}
   if(result.wait_ms){
    pending.busy=false;
    setTimeout(()=>{if(alive()&&pending===pickup64&&wants64()){pending.req=uuid();savePalm64()}},Math.min(60000,+result.wait_ms)+160);
    return
   }
  }catch{if(await pull()&&!wants64()){pickup64=null;return}}
  pending.busy=false;
  if(alive())tell('The coconut is safe. Choose Save coconut pickup at the palm to retry.')
 }
 function usePalm64(){
  if(!coconut64())return;
  if(climbing64)return climbing64.press();
  if(pickup64)return savePalm64();
  if(globalThis.BWActivities?.deny('coconut64',tell))return;
  const freePlay=!wants64();
  const valid=()=>nearPalm64()&&(freePlay?list(st?.done).includes('coco-04'):wants64());
  climbing64=A.world()?.palm64(valid,ok=>{
   climbing64=null;
   if(!ok||!valid())return;
   if(freePlay){tell('Coconut picked up! Hatchet returned.');return}
   pickup64={req:uuid(),busy:false};
   tell('Coconut picked up! Coco’s hatchet was returned.');
   savePalm64()
  })
 }
 function visits23(steps,p,inHall){
  const sentHere=new Set();
  for(const l of steps)if(l.kind==='visit'){
   const m=l.match.place,places=m==null||m==='*'?Object.keys(town.points):[].concat(m);
   const options=l.s.discover?discovery23:places;
   for(const k of options){
    if(k==='coconut64')continue;
    if(tour(l.s)&&beenAt(l.q,l.s).includes(k))continue;
    if(!(l.s.discover&&k==='skiLaunch'&&vehicle23()==='ski')&&!reached23(k,p,inHall))continue;
    // Pre-migration Mack cards know only the original discovery event.
    const place=places.includes(k)?k:places[0];
    if(!sentHere.has(place)){sentHere.add(place);report(l,{place})}
    if(l.s.discover)break
   }
  }
 }
 function sample(){
  if(!alive()||document.hidden||window.__VCHK?.pending)return;
  const w=A.world(),p=w?.snapshot?.();if(!p)return;
  const now=performance.now(),dt=Math.min(1.2,(now-trail.at)/1000),sea=w.surf?.sea,pose=w.surf?.pose||'idle';
  trail.at=now;
  const steps=localSteps(),has=k=>steps.some(l=>l.kind===k),inHall=!!window.hall516?.inside;
  if(has('open'))for(const k of windowsOpen())happened('open','window',k,null,k==='dogs'?root.querySelector('.dp46-heading')?.textContent:'');
  retarget23();
  if(has('visit'))visits23(steps,p,inHall);
  if(!inHall){
   const wet=!!sea?.wet&&pose==='swim'&&!p.h29;
   if(p.jump!==trail.jump){if(trail.jump!=null)trail.jumped=now;trail.jump=p.jump}
   if(!wet&&p.y>.8)trail.high=now;
   if(wet&&!trail.wet&&(now-(trail.jumped||-1e9)<2400||now-(trail.high||-1e9)<1800))happened('jump_in');
   trail.wet=wet;
   if(wet){
    trail.swam=(trail.swam||0)+dt;if(trail.swam>1.2)happened('swim');
    // One dive is one trip below. Come up before the next one counts.
    if(sea.depth>.7){if(!trail.down&&happened('dive'))trail.down=true}else if(sea.depth<.35)trail.down=false
   }
   if(Number.isFinite(trail.x)&&!wet){
    const d=Math.hypot(p.x-trail.x,p.z-trail.z);
    if(has('ran')&&p.moving&&pose==='idle'&&!p.h29&&d<9)trail.ran=(trail.ran||0)+d
   }
   trail.x=p.x;trail.z=p.z;
   for(const l of steps)if(l.kind==='ran'){
    const m=trail.ran||0;
    if(m>=Math.min(60,l.need-l.have)&&report(l,{meters:Math.ceil(m)}))trail.ran=0
   }
  }
  if(inHall&&window.hall516.pose==='sit'&&has('sit'))happened('sit');
  if(has('looked')){
   const c=town.env517?.cam,a=inHall?window.hall516.heading:c?Math.atan2(c.matrixWorld.elements[8],c.matrixWorld.elements[10]):null;
   if(Number.isFinite(a)){
    if(trail.look!=null&&trail.hall===inHall)trail.turned=(trail.turned||0)+Math.abs(wrap(a-trail.look));
    trail.look=a;trail.hall=inHall;if(trail.turned>1.9)happened('looked')
   }
  }
  if(has('home_enter')){const r=town.room;if(r&&!town.entering)happened('home_enter','home',r.key,!!r.preview)}
  if(has('ride')&&w.surf?.patrol?.riding){
   if(w.surf.patrol.stunt)happened('ride','action','ramp');
   trail.boost=w.surf.patrol.boosting?(trail.boost||0)+dt:0;if(trail.boost>=2)happened('ride','action','boost')
  }
  if(has('ride')){const n=w.surf?.patrol?.resetNumber;if(trail.reset!=null&&n>trail.reset)happened('ride','action','respawn');trail.reset=n}
  if(has('watched')){
   const arena=inHall&&/sit|rail/.test(window.hall516.pose||''),stage=!!root.querySelector('.bw513-live')||S.v.el.classList.contains('vl-on');
   for(const [k,v] of [['arena',arena],['stage',stage]]){const t=v?(trail.stay.get('@'+k)||0)+dt:0;trail.stay.set('@'+k,t);if(t>=4)for(const l of localSteps())if(l.kind==='watched'){const key=l.match.what!=null?'what':'place';if(fits(l.match[key],k))report(l,{[key]:k})}}
  }
 }
 function wire(m){
  if(!m)return;
  ev159?.wire(m);
  if(m.t==='act'&&m.k){happened('emote','key',m.k,null,Math.floor(performance.now()/1500));if(m.k==='sit')happened('sit')}
  if(m.t==='say')happened('said_hello')
 }
 const sets={master:'sound',music:'sound',ocean:'sound',effects:'sound',footsteps:'sound',muted:'sound',mouse:'camera',touch:'camera',stick:'camera',invertY:'camera',deadzone:'camera',light:'display',showFps:'display'};
 let setBefore={...S.v.set};
 function setting(next){
  for(const k in sets)if(next?.[k]!==setBefore[k])happened('setting','key',sets[k]);
  setBefore={...next}
 }

 /* ---------- start and stop ---------- */
 for(const [k,[x,z,,title,find]] of Object.entries(stops)){town.points[k]=[x,z];lessons[k]=[title,find,'compass',find]}
 const newName=!lessons.welcome;
 if(newName)lessons.welcome=['Welcome Guide','Meet Isla in the blue gazebo beside the binoculars at the pier entrance.','compass','Talk to Isla to see the map, find an activity or learn the controls.'];
 // The shared router handles the entire trip, including beach entries,
 // the pier jump, and the swim to the actual marker.
 // Only where the account service already knows the event quests.
 if(list(first?.people).some(p=>p.id==='isla'))ev159=events159({S,A,town,id:S.id,rawRpc,quests:()=>quests,current,pull,alive,counted,redraw,tell,receipt,accept,done:()=>list(st?.done),
  balance:r=>{S.v.money43?.settle?.(r.tickets);kit.balance(r)},
  watched:v=>{for(const l of localSteps())if(l.kind==='watched'&&l.match.what===v)report(l,{what:v})},
  ui:{el,box,btn,text,num,chip,story,show,rewards,follow,track:k=>{if(S.panel)close();track(k)},guard:b=>guard(b),pay}});
 if(ev159){const style=el('style','',css159);root.append(style)}
 const world=town.env517?crew(town.env517,null,town):null;
 town.people517=world;
 window.addEventListener('bwinputchange',()=>{
  paint26();
  if(!panel)return;
  for(const n of panel.body.querySelectorAll('[data-how]')){
   const q=by.get(n.closest('[data-quest]')?.dataset.quest),h=q&&hint(q.steps[n.dataset.how]);if(h)n.textContent=h
  }
 },on);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&alive()){if(!wake)arm();if(waitingKinds().size&&Date.now()-last>20000)soon()}},on);
 // Fight events of the player's own practice and AI fights. Nothing is sent
 // unless an active story asks for exactly this move.
 function fought(run,e){
  if(run?.pvp||!sampler||!localSteps().some(l=>l.kind==='practice_hit'))return;
  if(e==='jump')return happened('practice_hit','move','jump');
  if(e.a===0&&['attack','element','ultimate'].includes(e.t)&&(e.d>0||e.r==='hit'||e.r==='crit'))happened('practice_hit','move',e.t);
  if(e.a===1&&['attack','element','ultimate'].includes(e.t)){
   if(e.r==='block'||e.r==='full')happened('practice_hit','move','shield');
   else if(e.r==='miss'||e.r==='dodge'||e.way)happened('practice_hit','move','dodge')
  }
 }
 function indoor24(scene){
  if(S.navOff)return null;
  const q=tracked()||opening(),s=q?.state==='active'?current(q):null;
  const w=s?.ways||[],action=s?.event,goal=S.target||(!s&&q?folk[q.person]?.key:s?.where);
  const field=w[0]?.match||{};
  if(scene==='arena'){
   if(goal&&goal!=='arena')return 'door';
   if(!goal||pose26(s)||action==='looked')return null;
   if(action==='watched')return 'seat';
   if(field.window==='standings')return 'standings';
   if(field.mode==='pvp')return 'duel';
   return 'coach'
  }
  const r=town.room;
  if(!r)return null;
  if(action==='home_enter'&&s.where&&r.key!==s.where)return 'door';
  if(goal&&!['starter','cottage','beach_house'].includes(goal))return 'door';
  if(!s)return null;
  if(action==='open'&&['displays','shelves','wardrobe','petbed','vault'].includes(field.window))return field.window;
  if(w.some(a=>a.event==='statue'))return 'statue';
  if(action==='shown'){
   // Coffee table uses persisted display ID 1 in all three homes.
   const slot=field.slot==='table'?'1':field.slot;
   return (slot!=null&&r.slots?.find(v=>v.id===String(slot)))||'display'
  }
  if(action==='decor_placed')return 'shelves';
  return null
 }
 // Only a live server objective may light the in-game goal. Prefer the
 // tracked story when one round is eligible for more than one active quest.
 function round26(game){
  if(!alive()||!booths26.includes(game))return null;
  const legacy={'dot-02':['cans',6],'dot-04':['hoops',4],'dot-05':['rings']};
  for(const q of [tracked(),...quests]){
   // Ticket Hustle counts cumulative earnings across games, never a score per round.
   if(q?.state!=='active'||q.id==='dot-01')continue;
   for(const s of q.any_order?q.steps:[current(q)]){
    if(!s||s.done)continue;
    for(const w of list(s.ways)){
     if(w.event!=='round_done')continue;
     const [booth,min]=legacy[q.id]||[];
     const m=w.match||{game:booth,score:{min}};
     if(m.game&&![m.game].flat().includes(game))continue;
     const metric=m.score?.min?'score':m.stars?.min?'stars':'round';
     return {id:q.id,title:q.title,text:s.text,game,metric,goal:Number(m[metric]?.min)||1,distance:Number(m.distance?.min)||0}
    }
   }
  }
  return null
 }
 window.quests517={round26,quick26,indoor24,greet:voices.speak,howto,emote:k=>wire({t:'act',k}),fought,hall,talk,book,windows:windowsOpen,net:m=>ev159?.net(m),did:(w,x)=>ev159?.did(w,x),events:()=>book('events')};
 take(first);started=true;last=Date.now();
 return {hud,talk,book,get hasEvents(){return !!ev159},howto,opened,wire,setting,guide18,greet:voices.speak,coconut64,usePalm64,celebrate18,refresh:()=>soon(),
  done:()=>[...list(st?.done)],
  // A player's Sit and Biscuit's Sit cue are separate story actions.
  biscuit27(){
   const q=tracked(),s=q?.state==='active'?current(q):null;
   if(!s||s.where!=='trainer')return null;
   return q.id==='rosie-01'&&s.event==='sit'?'playerSit':s.lesson
  },
  lessonSaved27(){if(alive())pull().then(ok=>{if(!ok&&alive())soon(500)})},
  collar26(){
   if(list(st?.done).includes('rosie-13'))return 'unlocked';
   const q=by.get('rosie-13');
   return q?.state==='active'&&current(q)?.ways?.some(w=>w.event==='open'&&w.match?.window==='collar')?'preview':'locked'
  },
  get badges(){return badge},
  // Stories open first at Kai and Mack unless one of their missions is under way.
  first(id,mission){
   if(!st||!known(id).unlocked&&!ofPerson(id).length)return false;
   const b=badge[id];
   if(b!=='ready'&&(mission||b!=='new'&&!ofPerson(id).some(q=>q.state==='active')))return false;
   talk(id);return true
  },
  mapMark(k,b){
   const id=personAt(k),kind=id&&badge[id];
   if(kind&&kind!=='lock'){const n=el('span','q517-pin '+kind,kind==='new'?'!':'?');n.setAttribute('aria-label',kind==='new'?'New story':'Reward ready');b.append(n)}
   return b
  },
  // On entry the followed story wins over the first errand and old arrows.
  // Somebody who has finished stories is past an errand that never started.
  leads(k){const t=tracked();return k===undefined?!!t||!!opening()||past517():!!t&&aim(t)===k},
  entry(){
   const t=tracked();if(S.surf?.active)return;
   const first=by.get('kai-01'),errand=kit.errand?.();
   if(first&&['active','ready'].includes(first.state)&&(!t||t===first)&&
      !S.navTouched&&!S.v.world?.surf?.patrol?.rented&&!(errand?.on&&errand.state!=='offer')){
    fold(false);
    lead517(aim(first)||folk.kai.key);hud(true);return
   }
   if(!t){
    const q=opening(),e=kit.errand?.();
    if(e?.on&&e.state!=='offer')return;
    if(!q&&past517()&&S.target==='kaiGuide')lead517(null);
    return
   }
   // A return to the world can follow a server-side booking/boarding
   // acknowledgement. Don't restore a completed step's pickup pin.
   const stale=oldRentalPin(current(t))||!S.navTouched&&t.steps.some(s=>s.done&&(s.where===S.target||targets(s).includes(S.target)||oldRentalPin(s)));
   if(!S.target||stale||['kaiGuide','market','cans','wheel516'].includes(S.target)||targets(current(t)).includes(S.target))lead517(aim(t))
  },
  get opening(){return introductions.includes(opening()?.id)||introductions.includes(tracked()?.id)},
  get firstSteps(){return opening()?.id==='kai-01'&&!tracked()},
  stops:()=>Object.keys(stops),
  arrived(k,m){
   const q=tracked(),s=q?.state==='active'?current(q):null;
   if(q?.state==='ready'&&folk[q.person].key===k)return close2(q.person);
   if(s?.event==='visit'&&(s.where===k||targets(s).includes(k)))return reached23(k,A.world()?.snapshot?.(),!!window.hall516?.inside);
   return k==='dotGuide'||k==='juniperGuide'?town.near?.()?.person===personAt(k):k.startsWith('bay')&&stops[k]?bayPoints[A.world()?.nearby?.()?.spot]?.number===bayPoints[Number(k.slice(3))-1]?.number:!!stops[k]&&m<=Math.min(3,stops[k][2])
  },
  // Most new stops have nothing to press. Null keeps the normal words.
  here(k){
   if(!stops[k]||k.startsWith('bay')||town.near())return null;
   if(k==='coconut64')return coconut64()?.label||'Coco’s fourth story';
   if(k==='dotGuide'||k==='juniperGuide')return 'Walk closer to '+nameOf(personAt(k));
   return k.startsWith('gear')?'Right below you':'This is the spot'
  },
  // Home doors clear the arrow. Outside again it goes on with the story.
  outside(){const t=tracked();if(t&&!S.target&&!town.room&&!S.navOff)lead517(aim(t))},
  // Walking off keeps the arrow while the step has not counted yet.
  keeps(k){
   const t=tracked(),s=t&&current(t);if(!t)return !!opening()&&aim(opening())===k;
   if(t.state==='active'&&s&&tour(s))return tour(s).includes(k)&&!beenAt(t,s).includes(k);
   if(k!==aim(t))return false;
   return t.state==='ready'||!!s&&!s.done
  },
  used(k){
   if(k.id==='bed')happened('open','window','petbed');
   if(k.person)voices.speak(k.person)
  },
  closed(){
   // Friends, trades and messages arrive on their own channels.
   const want=waitingKinds();if(['friend','friend_asked','trade_done','message_sent','sand_vote','sand_entry','vault_opened','worn'].some(k=>want.has(k))&&Date.now()-last>4000)soon(600)
  },
  stop(){
   ac.abort();ev159?.stop();climbing64?.cancel();clearTimeout(timer);clearTimeout(wake);clearInterval(every);clearInterval(sampler);
   if(sb.rpc===heard)sb.rpc=before;
   sizes?.disconnect();tray.remove();action26.remove();ring?.remove();root.classList.remove('q517-on');root.style.removeProperty('--q517-y');root.style.removeProperty('--q517-h');
   root.querySelector('.map516')?.classList.remove('q517-dot');
   town.people517=null;world?.stop();
   for(const k in stops){delete town.points[k];delete lessons[k]}
   if(newName)delete lessons.welcome;wide.removeEventListener('change',room);root.classList.remove('q517-wide');
   if(window.quests517?.talk===talk)delete window.quests517
  }
 }
}
