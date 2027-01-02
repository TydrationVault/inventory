// Event quests: 78 short quests in 17 lines, hosted by Isla, plus Today's Three.
// The account service owns every step, goal and reward. This file watches what
// the player does on the Boardwalk, reports it, and suggests what to try next.
// [line, name, stop, what it is, cost to take part, switch in the activity list]
export const lines=[
 ["rush", "TYDAL RUSH", "tidal", "The obstacle course over the water", 10, "tidal"],
 ["golf", "Shipwreck Shores", "shores146", "Mini golf around the old wreck", 0, "golf"],
 ["dirt", "Dirt Kings", "atvShop", "ATVs, ramps and two fast laps", 200, "atvrace"],
 ["sky", "Sky High", "compassRose", "Catapult, parasail, tube and cannons", 50, "launch"],
 ["waves", "Wave School", "surfSchool", "Surfboards, kayaks and jet skis", 100, "surfboard"],
 ["dig", "Beach Treasure", "sand", "Sweep the sand for buried finds", 0, "detect"],
 ["midway", "Midway Mayhem", "rings", "Every game on the pier", 0, "games"],
 ["lucky", "Lucky Spins", "wheel516", "Two free wheels, all day long", 0, "wheel516"],
 ["beach", "The Perfect Beach Day", "snacks64", "Ice cream, volleyball and a view", 5, "snacks"],
 ["cruise", "Cruise Control", "ebike", "E-bikes, boats and an easy breeze", 25, "bike"],
 ["dogs", "Best in Show", "saltyPaws", "Walks, fetch and bath time", 0, "pets"],
 ["arena", "Main Event", "arena", "Fights, crowds and one Super Punch", 0, "arena"],
 ["style", "Shore Street Style", "citySurf", "Shops, outfits and a little runway", 0, "city"],
 ["reel", "Reel Talk", "bait", "Fishing with a little swagger", 0, "fishing"],
 ["castle", "Sand & Glory", "sand", "Build it, show it, get the votes", 0, "sand"],
 ["people", "Better Together", "welcome", "Say hi, share something, make a friend", 0, "chat"],
 ["grand", "The Grand Tour", "welcome", "One big goal across every event", 0, "welcome"]
];
const byKey=new Map(lines.map(l=>[l[0],l]));
export const host='isla';
export const isEvent=q=>q?.person===host;
export const lineOf=q=>byKey.get(String(q?.id||'').split('-')[1]);
const partOf=q=>Number(String(q.id).split('-')[2])||1;
const sizeOf=key=>({castle:3,people:3,grand:2})[key]||5;
// What each thing somebody does belongs to, for "have you ever tried it".
const lineFor={rushstart:'rush',rush:'rush',hole:'golf',golf:'golf',golfpar:'golf',race:'dirt',atv:'dirt',glide:'sky',cannon:'sky',parasail:'sky',tube:'sky',
 wave:'waves',surf:'waves',kayak:'waves',ski:'waves',find:'dig',splash:'midway',pop:'midway',booths:'midway',prizewheel:'lucky',wheel:'lucky',cone:'beach',scope:'beach',
 ebike:'cruise',cruiser:'cruise',crew:'cruise',fetch:'dogs',spa:'dogs',dog:'dogs',punch:'arena',bout:'arena',fishing:'reel'};
const rides=new Set(['surf','kayak','ski','atv','ebike','cruiser','dog']);
const calls={game_finish:'booths',bw_laser_finish661:'booths',bw_wheel516:'wheel',bw_tiki_buy:'bar',fish_reel:'fishing',fight_finish:'bout'};
const list=v=>Array.isArray(v)?v:[];
const DAY=864e5;

export function events159(kit){
 const {S,A,town,id,rawRpc,quests,current,pull,alive,ui}=kit;
 const {el,box,btn,text,num,chip,story,show,rewards,follow,track,guard}=ui;
 const ac=new AbortController();

 /* ---------- memory: what this player has tried, on this device ---------- */
 const slot='bw_events159_'+id;
 let log={};try{log=JSON.parse(localStorage.getItem(slot))||{}}catch{}
 log.did||={};log.skip||={};
 const save=()=>{try{localStorage.setItem(slot,JSON.stringify(log))}catch{}};
 function remember(what){
  const key=lineFor[what];if(!key)return;
  const l=log.did[key]||=[0,0];l[0]++;l[1]=Date.now();log.last=key;save()
 }

 /* ---------- reports ---------- */
 let daily=null,asking=null,asked=0;
 const has=(want,v)=>want==null||want==='*'||(Array.isArray(want)?want.includes(v):want===v);
 // Only what an open step or one of today's goals can use is sent.
 function wanted(kind,what){
  for(const q of quests())if(isEvent(q)&&q.state==='active')for(const s of q.any_order?q.steps:[current(q)])
   if(s&&!s.done)for(const w of list(s.ways))if(w.event===kind&&(w.match?.event==='*'||has(w.match?.what,what)))return true;
  return list(daily?.goals).some(g=>!g.done&&g.have<g.need&&g.kind===kind&&has(g.match?.what,what))
 }
 const meters={},busy=new Set();
 async function send(kind,detail,tries=0){
  const key=detail.what;if(busy.has(key))return;
  busy.add(key);let wait=0,again=tries;
  try{
   const {data,error}=await rawRpc('bw_event159',{p_kind:kind,p_detail:detail,p_req:crypto.randomUUID()});
   if(!alive())return;
   if(error||!data)wait=4000,again++;
   else if(data.wait_ms&&!list(data.counted).length){if(data.why==='result'||kind==='did')wait=Math.min(60000,data.wait_ms)+200,again++}
   else{if(data.ok&&list(data.counted).length)kit.counted(data.counted);if(daily)touch(kind,detail)}
  }catch{wait=5000;again++}
  finally{busy.delete(key)}
  if(wait&&again<6)setTimeout(()=>{if(alive()&&wanted(kind,key))send(kind,detail,again)},wait)
 }
 function touch(kind,d){
  if(list(daily?.goals).some(g=>!g.done&&g.have<g.need&&g.kind===kind&&has(g.match?.what,d.what)))today(true,500)
 }
 function did(what,extra){
  if(!alive())return;
  remember(what);
  if(wanted('did',what))send('did',{what,...extra})
 }
 function rode(what,m){
  if(!(m>0)||m>40)return;
  const r=meters[what]||={m:0,all:0,at:0,told:false};r.m+=m;r.all+=m;
  if(!r.told&&r.all>=60){r.told=true;did(what==='dog'?'dog':what)}
 }
 // One report every few seconds. The last meters of a ride go out after it ends.
 function flush(){
  const now=Date.now();
  for(const what in meters){
   const r=meters[what];
   if(r.m<5||now-r.at<6500||busy.has(what))continue;
   if(!wanted('rode',what)){r.m=0;continue}
   r.at=now;const sent=Math.min(240,Math.floor(r.m));r.m-=sent;send('rode',{what,meters:sent})
  }
 }

 /* ---------- watching ---------- */
 // Rides and attractions announce themselves on the room channel. Nothing is asked of them.
 let crew=null,run=null;
 function net(m){
  if(!m||!alive())return;
  const me=S.v.id;
  if(m.t==='tidal6812'){
   if(m.op==='start'&&m.id&&run!==m.id){run=m.id;did('rushstart')}
   if(m.op==='win'||m.op==='paid31')did('rush')
  }else if(m.t==='race518'){if(m.done===true&&m.kind==='atv')did('race')}
  else if(m.t==='mobility682'){
   const s=m.state||m.s;
   if(s&&list(s.riders).some(r=>r.id===me))crew=list(s.riders).filter(r=>r.id).length>1?crew||{at:Date.now()}:null
  }
 }
 function called(name,args,data){
  if(!data||data.ok===false||data.replayed)return;
  if(name==='bw_item_wheel517'){if(args?.p_req)did('prizewheel')}
  else if(name==='bw_detect173'){if(args?.p_action==='dig'&&data.found)did('find')}
  else if(name==='bw_scoop6810')setTimeout(()=>did('cone'),3600);
  else if(calls[name]){if(name==='bw_wheel516'&&!args?.p_req||name==='fish_reel'&&!data.caught)return;remember(calls[name]);if(daily)later()}
 }
 let lateAt=0;
 const later=()=>{clearTimeout(lateAt);lateAt=setTimeout(()=>today(true),1400)};
 const state={};
 function held(key,on,now,need){
  // True once, when something has gone on for long enough.
  if(!on){delete state[key];return false}
  const s=state[key]||={at:now,hit:false};
  if(!s.hit&&now-s.at>=need){s.hit=true;return true}
  return false
 }
 function ended(key,on,now,need){
  // True once, when something long enough is over.
  const at=state[key];
  if(on){if(!at)state[key]=now;return false}
  delete state[key];return !!at&&now-at>=need
 }
 let old=null;
 function look(){
  if(!alive()||document.hidden)return;
  const w=A.world(),p=w?.snapshot?.();if(!p)return;
  const now=performance.now(),patrol=w.surf?.patrol,mob=w.mobility682,me={id:S.v.id};
  const inHall=!!window.hall516?.inside,out=!p.inside&&!inHall;
  const d=old&&out&&now-old.at<1600?Math.hypot(p.x-old.x,p.z-old.z):0;old={x:p.x,z:p.z,at:now};
  const step=d<24?d:0,vehicle=patrol?.riding?patrol.vehicle:null,bike=!!mob?.cycling22?.(),aboard=!!mob?.riding?.(me);
  if(step>.05){
   if(vehicle==='surfboard')rode('surf',step);else if(vehicle)rode(vehicle,step);
   else if(bike)rode('ebike',step);else if(aboard)rode('cruiser',step);
   else if(p.moving&&!p.h29){
    const dog=town.dogs?.mine;
    if(dog?.visible&&dog.position&&Math.hypot(dog.position.x-p.x,dog.position.z-p.z)<7&&!w.surf?.sea?.wet)rode('dog',step)
   }
  }
  flush();
  if(held('wave',vehicle==='surfboard'&&patrol.state?.mode===1,now,1100))did('wave');
  if(crew&&aboard&&Date.now()-crew.at>15000&&!crew.told){crew.told=true;did('crew')}
  const water=w.water673,tour=!!water?.flying?.();
  if(ended('parasail',tour&&!!water.parasailing?.(),now,25000))did('parasail');
  if(ended('tube',tour&&!water.parasailing?.(),now,20000))did('tube');
  if(ended('cannon',!!water?.active?.()&&!tour,now,4000))did('cannon');
  if(ended('glide',!!w.launch674?.active?.(),now,8000))did('glide');
  if(held('scope',!!town.env517?.cam?.userData?.telescope518,now,2600))did('scope');
  const court=town.points.volley64;
  if(court&&held('volley',out&&!p.moving&&Math.hypot(p.x-court[0],p.z-court[1])<13,now,6000)){delete state.volley;kit.watched('volley')}
  // The dog brings the toy back through this call. It is replaced when the town starts again.
  if(town.fetched17&&!town.fetched17.seen159){
   const back=town.fetched17,next=(...a)=>{did('fetch');return back(...a)};next.seen159=true;town.fetched17=next
  }
  if(town.dogs?.groom19&&!town.dogs.groom19.seen159){
   const wash=town.dogs.groom19,next=(...a)=>{const ok=wash(...a);if(ok)setTimeout(()=>did('spa'),2200);return ok};next.seen159=true;town.dogs.groom19=next
  }
 }
 const eye=setInterval(look,450);
 const wire=m=>{if(m?.t==='punch667')did('punch')};

 /* ---------- what to try next ---------- */
 const walkTo=key=>{const at=town.points[key],me=A.world()?.snapshot?.();return at&&me?Math.hypot(at[0]-me.x,at[1]-me.z):80};
 const shut=l=>globalThis.BWActivities?.open?.(l[5])===false;
 const offers=()=>quests().filter(q=>isEvent(q)&&q.state==='open'&&lineOf(q)&&!shut(lineOf(q)));
 const money=()=>Number(S.data?.tickets??S.coast?.tickets)||0;
 // A little different every day and for every player, the same while the page is open.
 const dice=s=>{let h=2166136261;for(const c of s+id+new Date().toDateString())h=Math.imul(h^c.charCodeAt(0),16777619);return (h>>>0)/4294967296};
 function rate(q){
  const l=lineOf(q),n=partOf(q),seen=log.did[l[0]],far=walkTo(l[2]),cost=l[4];
  let v=dice(q.id)*12,why='';
  const say=(add,line)=>{v+=add;if(line&&add>(say.top||0)){say.top=add;why=line}};
  if(l[0]==='grand')return {v:-50,why:'The long one'};
  if(!seen&&n===1)say(30,'You’ve never tried this one');
  else if(seen){const days=(Date.now()-seen[1])/DAY;if(days>3)say(Math.min(18,days*2),'It’s been a while')}
  say(26*Math.exp(-far/55),far<28?'Right next to you':far<70?'Just a short walk':'');
  if(n>1)say(6+n*2.5,n===sizeOf(l[0])?'The big finale of this line':'You’re on part '+n+' of '+sizeOf(l[0]));
  if(log.last===l[0])say(-10);
  if(cost&&money()<cost&&!Number(window.BWPass38?.value?.()?.available))say(-60);
  else if(!cost)say(4,'Free to play');
  const skipped=log.skip[q.id];if(skipped)say(-45*Math.exp(-(Date.now()-skipped)/DAY));
  return {v,why:why||'A good one for today'}
 }
 function pick(after){
  const rows=offers().map(q=>({q,...rate(q)}));
  // Finish a line that is going well, otherwise change the scenery.
  if(after){const next=rows.find(r=>lineOf(r.q)===lineOf(after));if(next&&partOf(next.q)<=3)next.v+=22}
  return rows.sort((a,b)=>b.v-a.v)[0]||null
 }

 /* ---------- today's three ---------- */
 const why={fav:'Your favorite',start:'A nice warm-up',new:'Something new',back:'It’s been a while',wild:'Wild card',weekend:'Weekend headliner · double pay',swap:'Swapped in'};
 function today(force,ms=0){
  if(ms)return void setTimeout(()=>today(force),ms);
  if(asking)return asking;
  if(!force&&daily&&Date.now()-asked<60000)return Promise.resolve(daily);
  return asking=(async()=>{
   try{
    const {data,error}=await rawRpc('bw_daily159');asked=Date.now();
    if(!alive()||error||!data?.ok)return daily;
    const before=daily;take(data);
    if(before?.day===data.day)for(const g of daily.goals){
     const o=before.goals.find(x=>x.slot===g.slot&&x.key===g.key);
     if(o&&o.have<o.need&&g.have>=g.need)kit.receipt('Daily goal done · '+g.text,true);
    }
    kit.redraw();return daily
   }catch{return daily}finally{asking=null}
  })()
 }
 const take=d=>{daily={...d,goals:list(d.goals)}};
 const claims={};
 async function claim(g,b){
  if(b.disabled)return;b.disabled=true;b.textContent='Checking…';
  const day=daily.day,key=day+g.slot,req=claims[key]||=crypto.randomUUID();
  for(const wait of [0,1500,4000]){
   if(wait)await new Promise(ok=>setTimeout(ok,wait));if(!alive())return;
   let r;try{r=await rawRpc('bw_daily159_claim',{p_day:day,p_slot:g.slot,p_req:req})}catch{continue}
   if(r.error||!r.data)continue;
   const d=r.data;if(d.state?.ok)take(d.state);
   if(!d.ok&&!d.state){kit.tell(d.reason||'Please try again.');break}
   if(d.ok){
    kit.balance({tickets:d.tickets,paid:d.paid});
    const extra=d.paid?.streak?' · '+d.paid.streak+' day streak':'';
    kit.receipt(d.all?'All three done!'+extra+(ui.pay(d.paid)?' · '+ui.pay(d.paid):''):ui.pay(d.paid)||'Collected',true)
   }
   kit.redraw();return
  }
  if(b.isConnected){b.disabled=false;b.textContent='Collect'}
 }
 async function swap(g,b){
  b.disabled=true;
  try{const {data}=await rawRpc('bw_daily159_swap',{p_slot:g.slot});if(!alive())return;if(data?.ok)take(data);else kit.tell(data?.reason||'Please try again.')}catch{}
  kit.redraw()
 }
 function dailyCard(){
  if(!daily?.goals.length)return null;
  const n=box('ev159-today'),done=daily.goals.filter(g=>g.done).length,s=daily.streak;
  n.append(box('ev159-head',box('',el('small','','Today’s Three'),el('b','',done===3?'All done. See you tomorrow!':done?done+' of 3 done':'Three goals, picked for you')),
   s?el('span','ev159-streak',s+(s===1?' day':' days')):null));
  const ol=el('ol','');
  for(const g of daily.goals){
   const li=el('li',g.done?'done':g.have>=g.need?'ready':''),line=box('ev159-goal',box('',el('small','',why[g.why]||''),el('b','',g.text)));
   if(g.done)line.append(el('span','ev159-tick','✓'));
   else if(g.have>=g.need)line.append(btn('Collect '+g.pay,e=>claim(g,e.currentTarget),'primary'));
   else line.append(btn('Go',()=>track(g.where)));
   li.append(line);
   if(!g.done){
    const bar=el('progress','');bar.max=g.need;bar.value=g.have;bar.setAttribute('aria-label',g.have+' of '+g.need);
    li.append(box('q517-bar',bar,el('small','',num(g.have)+' / '+num(g.need))));
    if(!g.have){const row=box('ev159-how',el('small','',g.how));if(daily.swap)row.append(btn('Swap',e=>swap(g,e.currentTarget),'ev159-swap'));li.append(row)}
   }
   ol.append(li)
  }
  n.append(ol);
  const left=7-(s%7);
  n.append(el('small','ev159-foot',done===3?'Come back tomorrow to keep your streak. Missing one day a week is fine.':'Finish all three for '+daily.bonus+' extra tickets. '+(left===7&&s?'A clothing opening every 7 days.':left+(left===1?' day':' days')+' to a free clothing opening.')));
  return n
 }

 /* ---------- the Events page ---------- */
 let openLine=null;
 function page(){
  const parts=[],all=quests().filter(isEvent),running=all.filter(q=>q.state==='ready').concat(all.filter(q=>q.state==='active')),finished=new Set(kit.done());
  void today();
  const card=dailyCard();if(card)parts.push(card);
  for(const q of running)parts.push(story(q,true));
  const best=running.length<6?pick():null;
  if(best){
   const l=lineOf(best.q),n=box('ev159-pick');
   const photo=el('img','');photo.src='boardwalk/isla46.webp';photo.alt='';photo.width=photo.height=54;
   n.append(box('ev159-head',photo,box('',el('small','','Isla’s pick · '+best.why),el('b','',best.q.title))),el('p','','“'+best.q.offer+'”'),
    box('q517-pay',chip(l[1]),l[4]?chip('From '+l[4]+' tickets'):chip('Free'),...ui.pay(best.q.reward).split(' + ').filter(Boolean).map(t=>chip(t,'gold'))),
    box('q517-row',guard(btn('Start quest',e=>kit.accept(best.q,e.currentTarget),'primary')),btn('Something else',()=>{log.skip[best.q.id]=Date.now();save();kit.redraw()})));
   parts.push(n)
  }
  const total=lines.reduce((n,l)=>n+sizeOf(l[0]),0),count=[...finished].filter(k=>k.startsWith(host+'-')).length;
  parts.push(box('q517-sub',el('b','','All events'),el('span','',count+' of '+total+' done')));
  const grid=box('ev159-grid');
  for(const l of lines){
   const size=sizeOf(l[0]),n=[...finished].filter(k=>k.startsWith(host+'-'+l[0]+'-')).length,q=all.find(q=>lineOf(q)===l);
   const b=btn('',()=>{openLine=openLine===l[0]?null:l[0];kit.redraw()},'ev159-line');
   b.setAttribute('aria-expanded',String(openLine===l[0]));b.dataset.line=l[0];
   const dots=box('ev159-dots');dots.setAttribute('role','img');dots.setAttribute('aria-label',n+' of '+size+' done');
   for(let i=0;i<size;i++)dots.append(el('i',i<n?'on':q?.state==='active'&&i===n?'now':''));
   b.append(el('b','',l[1]),el('small','',shut(l)?'Closed right now':n>=size?'Complete':l[3]),dots);
   if(n>=size)b.classList.add('full');
   grid.append(b);
   if(openLine===l[0]){
    const more=box('ev159-open');
    if(shut(l))more.append(text('This event is closed right now. Your progress is safe.'));
    else if(n>=size)more.append(text('You finished every quest here.'),btn('Show me the way',()=>track(l[2])));
    else if(q)more.append(story(q,true));
    else more.append(text('Finish “First Footprints” with Kai first.'));
    grid.append(more)
   }
  }
  parts.push(grid);return parts
 }
 // The card of one event quest: started and collected from anywhere.
 function label(q){const l=lineOf(q);return {name:l?.[1]||'Event',part:partOf(q)+' / '+sizeOf(l?.[0])}}
 async function drop(q){
  try{const {data}=await rawRpc('bw_event159_drop',{p_quest:q.id});if(!alive())return;if(!data?.ok)kit.tell(data?.reason||'Please try again.')}catch{}
  await pull();kit.redraw()
 }
 const first=setTimeout(()=>today(),9000);
 return {net,called,wire,did,page,pick,label,drop,today,claimed:q=>{log.last=lineOf(q)?.[0];save();later()},
  get ready(){return list(daily?.goals).some(g=>!g.done&&g.have>=g.need)},
  stop(){ac.abort();clearInterval(eye);clearTimeout(first);clearTimeout(lateAt)}}
}
export const css=`
#bw .hb18-tabs{grid-template-columns:.78fr .86fr 1.24fr .92fr}
#bw .hb18-tabs button{font-size:clamp(12px,3.3vw,15px);overflow-wrap:normal}
#bw :is(.ev159-today,.ev159-pick){display:grid;gap:11px;border-radius:16px;padding:14px}
#bw .ev159-today{background:linear-gradient(155deg,#124a5e,#0c2b46 72%);border:1px solid #6bd0c4}
#bw .ev159-pick{background:linear-gradient(135deg,#4a3714,#1a3044 62%);border:1px solid #e8bf6a}
#bw .ev159-head{display:flex;align-items:center;gap:12px;min-width:0}
#bw .ev159-head>div{display:grid;gap:3px;min-width:0;flex:1}
#bw .ev159-head small{color:#9be7dd;font-size:12.5px;font-weight:800;letter-spacing:.3px}
#bw .ev159-pick .ev159-head small{color:#ffcf73}
#bw .ev159-head b{font:700 19px/1.22 var(--t2-serif,Georgia,serif);color:#fff;overflow-wrap:anywhere}
#bw .ev159-head img{flex:none;width:54px;height:54px;border-radius:50%;object-fit:cover;border:2px solid #ffd98a}
#bw .ev159-pick p{margin:0;color:#e5eff7;font-size:14.5px;line-height:1.45}
#bw .ev159-streak{flex:none;border-radius:999px;padding:6px 11px;background:#ffc94f;color:#17283a;font-weight:800;font-size:13px}
#bw .ev159-today ol{list-style:none;margin:0;padding:0;display:grid;gap:9px}
#bw .ev159-today li{display:grid;gap:7px;background:#0a2640c7;border:1px solid #3d6f86;border-radius:13px;padding:10px 11px}
#bw .ev159-today li.ready{border-color:#8be6c2;background:#0d4a48}
#bw .ev159-today li.done{opacity:.72}
#bw .ev159-goal{display:flex;align-items:center;gap:10px;justify-content:space-between}
#bw .ev159-goal>div{display:grid;gap:2px;min-width:0}
#bw .ev159-goal small{color:#9be7dd;font-size:12px;font-weight:750}
#bw .ev159-goal b{color:#fff;font-size:15px;line-height:1.28}
#bw .ev159-goal .t14-btn{flex:none;width:auto;min-width:64px;min-height:44px;padding:8px 14px}
#bw .ev159-tick{flex:none;width:34px;height:34px;display:grid;place-items:center;border-radius:50%;background:#8be6c2;color:#06302b;font-weight:900;font-size:18px}
#bw .ev159-how{display:flex;align-items:center;justify-content:space-between;gap:10px}
#bw .ev159-how small{color:#b9d4e9;font-size:13px;line-height:1.35}
#bw .ev159-how .ev159-swap{flex:none;width:auto;min-height:44px;padding:6px 12px;font-size:13px;background:none;border-color:#4a7896}
#bw .ev159-foot{color:#bfe0e6;font-size:13px;line-height:1.4}
#bw .ev159-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;grid-auto-flow:dense}
#bw .ev159-line{display:grid;grid-template-columns:minmax(0,1fr);gap:5px;align-content:start;text-align:left;justify-items:start;width:100%;min-height:96px;padding:12px;border-radius:14px;background:#0c2b46;border:1px solid #3d6480;color:#fff}
#bw .ev159-line[aria-expanded=true]{border-color:#ffd063;background:#143a57}
#bw .ev159-line.full{border-color:#6fdcb0}
#bw .ev159-line b{font-size:15px;line-height:1.25}
#bw .ev159-line small{color:#b9d4e9;font-size:12.5px;line-height:1.35;font-weight:500}
#bw .ev159-dots{display:flex;gap:5px;margin-top:auto;padding-top:4px}
#bw .ev159-dots i{width:11px;height:11px;border-radius:50%;border:2px solid #7f9fb5}
#bw .ev159-dots i.on{background:#6fdcb0;border-color:#6fdcb0}
#bw .ev159-dots i.now{border-color:#ffd063;background:#ffd06366}
#bw .ev159-open{grid-column:1/-1}
#bw .q517-chip.gold{background:#3a2f17;border-color:#a9813c;color:#ffe3a1}
#bw .ev159-pick .q517-chip:not(.gold){background:#143a57;border-color:#4a7896;color:#cbe6f7}
#bw .hb18-tabs button{position:relative}
#bw .dot159{position:absolute;top:5px;right:6px;width:9px;height:9px;border-radius:50%;background:#8be6c2}
#bw .isla159{object-fit:cover;border-radius:50%;background:none}
#bw .q517-drop{justify-self:start;width:auto;min-height:44px;padding:6px 2px;background:none;border:0;color:#a9c6da;font-size:13px;text-decoration:underline}
@media(min-width:700px){#bw .ev159-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
`;
