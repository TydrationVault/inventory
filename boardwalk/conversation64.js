// A passerby is eligible once per encounter. Pick one nearby adult at the
// end of the frame, after both the instanced and individual rigs have moved.
import {visitorKey} from './visitor-vault22.js';
const masculine=new Set([1,2,5,7,9,11]);
export function actorVoice(g){
 const id=g.id||0;
 if(g.voiceKey)return ({shore3:0,shore4:3,shore5:1,shore6:2})[g.voiceKey];
 const look=g.style??id;
 if(g.s<.87)return -1;
 const low=g.model?.voice153?g.model.voice153==='male':masculine.has(look);
 return (low?0:1)+2*((Math.floor(id/6)+look+(g.style==null?1:0))%2)
}
export function overheard(scene,audio){
 let now=0,me,quiet=true,next=2,previous=-1,best=null,score=Infinity;
 const history=new Map();
 function start(time,muted,camera,blocked=muted,listener){
  now=time;me=listener;quiet=!!(muted||blocked||document.hidden||!listener);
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
  const rank=d2+(voice===previous?30:0)-(urgent?4:0);
  if(rank>=score)return false;
  score=rank;best={voice,h,d2};
  return true
 }
 function draw(){
  if(!best||quiet)return;
  const {voice,h,d2}=best;
  // Do not queue sound after leaving a guest while a clip is loading.
  const ok=audio?.passerby64?.(voice,.83-.072*Math.sqrt(d2));
  if(ok){
   h.played=true;h.spoke=now;previous=voice;
   next=now+13+Math.random()*9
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
