import {visitorCues40} from './visitor-cues40.js';
// A passerby is eligible once per encounter. Pick one nearby adult at the
// end of the frame, after both the instanced and individual rigs have moved.
import {roomTime518} from './waves518.js';
import {visitorKey} from './visitor-vault22.js';
const masculine=new Set([1,2,5,7,9,11]);
export function actorVoice(g){
 const id=g.id||0;
 if(g.s<.87)return -1;
 if(g.voiceKey)return ({shore3:0,shore4:3,shore5:1,shore6:2})[g.voiceKey];
 const look=g.style??id;
 // One performer for the whole outing. New arrivals on later
 // shuttles can use the full cast, even on the smaller mobile roster.
 const cast=g.arrival139??(g.cast139??=Math.floor(roomTime518()/21600));
 const low=g.model?.voice153?g.model.voice153==='male':masculine.has(look);
 return (low?0:1)+2*((cast+Math.floor(id/3)+look)%(low?3:4))
}
const spoken139=new Set(['ringsWin','ringsLoss','cansWin','cansLoss','hoopsWin','hoopsLoss','volley','game','talk','fish','photo','scoop','drink','gull','jog','beach','pier','shop','bench','sand','dog','ride']);
export function overheard(scene,audio){
 let now=0,me,withDog=false,quiet=true,next=2,previous=-1,best=null,score=Infinity;
 const history=new Map();
 function start(time,muted,camera,blocked=muted,listener,dog=false){
  now=time;me=listener;withDog=!!dog;quiet=!!(muted||blocked||document.hidden||!listener);
  audio?.hushVisitors?.(quiet);
  best=null;score=Infinity
 }
 function say(g,topic,urgent=false){
  if(quiet||!g.root.visible||!g.model)return false;
  const p=g.root.position;
  if(Math.abs(me.y-p.y)>1.55)return false;
  const d2=(me.x-p.x)**2+(me.z-p.z)**2;
  if(d2>36)return false;
  const id=g.voiceKey||visitorKey(g),voice=actorVoice(g);
  if(!(voice>=0))return false;
  let h=history.get(id);
  if(!h){h={near:-Infinity,spoke:-Infinity,played:false};history.set(id,h)}
  if(now-h.near>5)h.played=false;
  h.near=now;
  if(h.played||now<next||now-h.spoke<70)return false;
  const rank=d2+(voice===previous?10:0)-(urgent?8:0)-(spoken139.has(topic)?14:0);
  if(rank>=score)return false;
  const game=['volley','playBall','wheel','stage','watch','round','vault'].includes(topic);
  const context=spoken139.has(topic)?topic:topic==='playBall'?'volley':withDog?'dog':game?'game':
   p.x>75&&p.z>5?'ride':p.z>65?'pier':p.z< -9?'shop':
   p.z>0&&(p.x< -30||p.x>35)?'ride':p.z>6?'beach':'hello';
  score=rank;best={voice,h,d2,context};
  return true
 }
 function draw(){
  if(!best||quiet)return;
  const {voice,h,d2,context}=best;
  // Do not queue sound after leaving a guest while a clip is loading.
  const ok=audio?.passerby64?.(voice,.83-.072*Math.sqrt(d2),context);
  if(ok){
   h.played=true;h.spoke=now;previous=voice;
   next=now+61
  }else next=now+.32;
  best=null
 }
 return {start,say,draw}
}
// A shuffled deck per performer. No repeat across deck boundaries.
export function voiceLines64(){
 const decks=Array.from({length:4},()=>({left:[],last:-1}));
 return (speaker,consume=false)=>{
  const d=decks[speaker];if(!d)return;
  if(!d.left.length){
   d.left=[0,1,2,3];
   for(let i=3;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [d.left[i],d.left[j]]=[d.left[j],d.left[i]]
   }
   if(d.left[3]===d.last)[d.left[0],d.left[3]]=[d.left[3],d.left[0]]
  }
  const k=d.left.at(-1);
  if(consume)d.last=d.left.pop();
  return 'crowd64-'+speaker+'-'+k
 }
}

// Two lazy audio banks, shared between related speakers. Draw without
// replacement across each cast, preferring lines that match the location.
export function conversation40(){
 const casts={};
 return (speaker,topic,consume=false)=>{
  const sex=speaker%2?'f':'m',bank=visitorCues40[sex];
  const cast=casts[sex]??={recent:[],turn:0};
  if(consume){
   if(cast.next==null){cast.turn++;return}
   if(cast.next!=null){
    cast.recent.push(cast.next);
    if(cast.recent.length>12)cast.recent.shift();
    cast.turn++;cast.next=null
   }
   return
  }
  if(cast.turn%4===3)return; // Retain the established passerby recordings.
  const good=bank.map((_,i)=>i).filter(i=>!cast.recent.includes(i));
  const local=good.filter(i=>topic==='rush'?i===17:bank[i][2]===topic&&i!==17);
  const general=good.filter(i=>['hello','shop','beach','pier','game','ride'].includes(bank[i][2])&&i!==17);
  const matches=local.length?local:general;
  const i=cast.next=matches[Math.floor(Math.random()*matches.length)];
  const [offset,length]=bank[i];
  return {key:'visitor-'+sex+'40',offset,length,rate:[.99,1.01,1.045,.96][speaker]}
 }
}
