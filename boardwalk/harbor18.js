// Harbor Book, handoffs and local NPC speech. No new render targets or scene meshes.
const css=`
#bw .hb18-book .bw-scroll{scroll-padding-top:62px}
#bw .hb18-tabs{display:grid;grid-template-columns: .78fr 1.18fr 1.12fr;position:sticky;top:0;z-index:1;box-shadow:0 4px 12px #0003;gap:2px}
#bw .hb18-tabs button{min-width:0;padding:6px 3px;font-size:clamp(12px,3.45vw,15px);border-radius:11px;line-height:1.15}
#bw .hb18-tabs button[aria-pressed=true]{box-shadow:inset 0 -2px 0 #80ead5}
#bw .hb18-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
#bw .hb18-grid button.q517-who{display:grid;grid-template-columns:1fr;grid-template-rows:auto 1fr;justify-items:center;align-content:start;text-align:center;gap:8px;padding:12px 7px;min-width:0}
#bw .hb18-grid .q517-face{width:clamp(54px,16vw,74px);height:clamp(54px,16vw,74px)}
#bw .hb18-grid .q517-info{width:100%;gap:6px;grid-template-rows:auto 1fr auto}
#bw .hb18-grid .q517-info b{font-size:15px;line-height:1.22}
#bw .hb18-grid .q517-bar{gap:5px;min-width:0}
#bw .hb18-grid progress{min-width:0;width:100%}
#bw .hb18-fold{background:#081f35;border-radius:14px;border:1px solid #365770}
#bw .hb18-fold summary{font-size:14px;cursor:pointer;font-weight:700;color:#cedfe9;padding:15px 10px}
#bw .hb18-fold>div{padding:0 7px 8px}
#bw .hb18-note{display:flex;align-items:flex-start;gap:11px;padding:14px;border:1px solid #3a637d;background:linear-gradient(120deg,#143d56,#0c263d);border-radius:15px}
#bw .hb18-note>span{display:grid;place-items:center;background:#0a253b;border-radius:12px;color:#ffdb8a;width:38px;height:38px;flex:none}
#bw .hb18-note svg{width:23px;height:23px}
#bw .hb18-note p{color:#d6e8f3;margin:0;font-size:14px;line-height:1.42}
#bw .hb18-finish .bw-card{width:min(440px,100%)}
#bw .hb18-finish header h2{font-size:clamp(18px,5.1vw,24px)}
#bw .hb18-finish .q517-yay{gap:11px}
#bw .hb18-finish .q517-pay{justify-content:center;gap:7px}
#bw .hb18-finish .q517-chip{font-size:16px;color:#ffdf92;line-height:1.28;padding:6px 10px}
#bw .hb18-next .q517-story,#bw .hb18-finish .q517-yay{animation:hb18-rise .26s ease-out}
@keyframes hb18-rise{from{transform:translateY(8px);opacity:.2}}
#bw .hb18-speech{position:absolute;left:0;top:0;z-index:5;width:min(270px,74vw);font:800 clamp(15px,2vw,19px)/1.25 Inter,system-ui,sans-serif;color:#fffaf0;text-align:center;pointer-events:none;text-shadow:-1px -1px 1px #00162e,1px -1px 1px #00162e,-1px 1px 1px #00162e,1px 1px 1px #00162e,0 2px 4px #001329;overflow-wrap:anywhere;will-change:transform}
#bw .hb18-speech[hidden]{display:none!important}
@media(prefers-reduced-motion:reduce){#bw .hb18-next .q517-story,#bw .hb18-finish .q517-yay{animation:none}}
`;
const welcome={
 kai:['First day here? I’ll show you around!','Hey, over here by the boards!','Catch a wave with me?'],
 mack:['Fancy a shift on beach patrol?','I need another pair of eyes out here.','See those buoys? Let’s talk safety.'],
 dot:['Think you can beat my high score?','Want to try a few carnival games?','Ever spun the Prize Wheel?'],
 coco:['How about a cold drink?','Come meet the locals!','Fancy a little island flavor?'],
 marlow:['Come cast a line with me.','I know where the fish are biting.','Have you tried fishing off the pier?'],
 pip:['Looking for something to wear?','Let’s get your bag sorted.','Come see what’s new at Pier Supply!'],
 juniper:['Ready to pick up your keys?','Let’s find you a place to call home.','Have you checked out the homes yet?'],
 rook:['Ready for your first round?','Come on in, let’s practice!','Let’s see that fighting stance!'],
 rosie:['Want to meet the pups?','One of the dogs wants to say hi!','We’ve got room for another trainer.']
};
const banter={
 kai:['Perfect swell today!','Last one in buys the next round!'],
 mack:['Coast is clear!','Look out for each other out there.'],
 dot:['One more ring and the round is mine!','Hear that? Another high score!'],
 coco:['The coconut special is my favorite.','You’ve got sand in your shoes again.'],
 marlow:['The one that got away was THIS big!','The gulls are after my bait again.'],
 pip:['That color suits you.','Come by for a browse anytime.'],
 juniper:['How’s the decorating going?','Nothing beats the view from home.'],
 rook:['Keep those feet moving!','Remember to dodge!'],
 rosie:['I’m finding paw prints everywhere!','Did somebody say walk?']
};
export function harborSpeech({S,A,folk,known,sorted,current,hint,lockLine,signal,T}){
 const style=document.createElement('style');style.textContent=css;document.head.append(style);
 const root=S.v.el,town=S.town,word=document.createElement('span');
 word.className='hb18-speech';word.hidden=true;word.setAttribute('role','status');root.append(word);
 const last=new Map(),probe=new T.Vector3();
 const context=id=>{
  const p=known(id),q=sorted(id)[0],s=q?.state==='active'?current(q):null;
  return {p,q,s,key:[id,p.unlocked,q?.id,q?.state,s?.i].join('/')}
 };
 function choose(id,{p,q,s,key}=context(id)){
  let lines;
  if(!p.unlocked){
   const name=p.unlock_by?.name;
   lines=[name?'Go see '+name+' first!':welcome[id][0],lockLine(p),welcome[id][1]]
  }else if(q?.state==='ready'){
   lines=['You did it! Come get your reward.','Nice work! I’ve got a prize for you.','Ready to collect? Come on over!']
  }else if(s){
   const how=hint(s),emote=s.ways?.find(w=>w.event==='emote')?.match?.key;
   if(emote||s.event==='emote'){
    const move=typeof emote==='string'?emote[0].toUpperCase()+emote.slice(1):'an emote';
    lines=[how||'Pick '+move+' in Emotes!',move==='Wave'?'Give me a wave! Try Emotes.':'Show me '+move+' in Emotes!',s.text]
   }else if(/backpack|bag|inventory/i.test(s.text+' '+how)){
    lines=['Try Menu, then Backpack.',s.text,how||'Need your gear? Look in your Backpack.']
   }else lines=[s.text,how&&how.length<90?how:'Next up… '+s.text,'Almost there! '+s.text]
  }else if(!p.done)lines=welcome[id];
  else lines=q?.state==='open'?[...banter[id],'Up for another story?']:banter[id];
  const i=((last.get(key)??-1)+1)%lines.length;last.set(key,i);return lines[i]
 }
 let near='',check=0,expires=0,frame=0,utterance=null,projected=null,view=null,inside=false;
 function hush(){
  cancelAnimationFrame(frame);frame=0;word.hidden=true;
  if(utterance){
   const u=utterance;utterance=null;
   if(window.speechSynthesis?.speaking&&u===playing)try{speechSynthesis.cancel()}catch{}
  }
 }
 let playing=null;
 function read(line,id){
  const audio=S.v.set,voices=window.speechSynthesis;
  if(!audio||audio.muted||!voices||voices.speaking||voices.pending||!window.SpeechSynthesisUtterance)return;
  try{
   // Restrict narration to an installed English voice. Never send text to a speech service.
   const voice=voices.getVoices().find(v=>v.localService&&v.lang.startsWith('en'));
   const volume=Math.min(1,(audio.master??80)*(audio.effects??75)/10000);
   if(!voice||volume<=0)return;
   const u=new SpeechSynthesisUtterance(line);
   u.voice=voice;u.lang=voice.lang;u.volume=volume;
   u.pitch=1+(Object.keys(folk).indexOf(id)%5-2)*.08;
   u.onstart=()=>{playing=u};
   u.onend=u.onerror=()=>{if(playing===u)playing=null;if(utterance===u)utterance=null};
   utterance=u;voices.speak(u)
  }catch{}
 }
 function project(){
  const now=performance.now(),cam=view;
  if(!projected||!cam||inside!==!!window.hall516?.inside||expires<=now||signal.aborted||S.panel||document.hidden){hush();return}
  const [x,y,z]=projected;
  probe.set(x,y+.56,z).project(cam);
  // Draw only over the person on screen. The compass owns the upper strip.
  const w=root.clientWidth,h=root.clientHeight,top=(1-probe.y)*.5*h;
  word.hidden=probe.z>1||probe.z< -1||Math.abs(probe.x)>1||top>h||top<95;
  if(!word.hidden){
   const dx=Math.min(w*.37,135)+3,left=Math.min(w-dx,Math.max(dx,w*(1+probe.x)*.5));
   word.style.transform='translate3d('+Math.round(left)+'px,'+Math.round(top)+'px,0) translate(-50%,-100%)';
   word.style.opacity=Math.min(1,(expires-now)/500)
  }
  frame=requestAnimationFrame(project)
 }
 function tick(blocked){
  const now=performance.now();
  if(S.surf?.active||blocked||town.room||S.panel||document.hidden){if(frame)hush();return}
  if(now<check)return;check=now+220;
  const env=town.env517,m=env?.m;
  const inHall=!!window.hall516?.inside,coach=inHall&&window.hall516.coach18?.();
  let id='',dist=5.4;
  if(inHall){
   if(coach){id='rook';dist=0}
  }else if(env?.cam?.isCamera&&m)for(const k in folk){
   if(k==='rook')continue;
   const xy=town.points[folk[k].key];if(!xy)continue;
   const d=Math.hypot(xy[0]-m.x,xy[1]-m.z);
   if(d<dist){dist=d;id=k}
  }
  if(!id){near='';if(frame)hush();return}
  const ctx=context(id);
  if(ctx.key===near||dist>4.6)return;
  hush();near=ctx.key;inside=inHall;view=coach?.camera||env.cam;projected=coach?.position||folk[id].mark;
  const line=choose(id,ctx);
  word.textContent=line;expires=now+4650;project();read(line,id)
 }
 signal.addEventListener('abort',()=>{hush();style.remove();word.remove()},{once:true});
 return {choose,tick}
}
