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
@media(prefers-reduced-motion:reduce){#bw .hb18-next .q517-story,#bw .hb18-finish .q517-yay{animation:none}}
`;
const welcome={
 kai:['First day here? I’ll show you around!','Hey, over here by the boards!','Catch a wave with me?'],
 mack:['Fancy a shift on beach patrol?','I need another pair of eyes out here.','See those buoys? Let’s talk safety.'],
 dot:['Think you can beat my high score?','Want to try a few carnival games?','Ever spun the Ticket Wheel?'],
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
export function harborSpeech({S,known,sorted,current,hint,lockLine,signal}){
 const style=document.createElement('style');style.textContent=css;document.head.append(style);
 const last=new Map();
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
    lines=[how||s.text,move==='Wave'?'Give me a wave!':'Show me '+move+'!',s.text]
   }else if(/backpack|bag|inventory/i.test(s.text+' '+how)){
    lines=['Try Menu, then Backpack.',s.text,how||'Need your gear? Look in your Backpack.']
   }else lines=[s.text,how&&how.length<90?how:'Next up… '+s.text,'Almost there! '+s.text]
  }else if(!p.done)lines=welcome[id];
  else lines=q?.state==='open'?[...banter[id],'Up for another story?']:banter[id];
  const i=((last.get(key)??-1)+1)%lines.length;last.set(key,i);return lines[i]
 }
 // Speak only on an actual world interaction. Rendering the Harbor Book,
 // refreshing quest state and walking past a counter must stay silent.
 function speak(id){
  if(!Object.hasOwn(welcome,id))return;
  const valid=()=>{
   const p=known(id);
   return !signal.aborted&&(Number(p.done)||0)<(Number(p.total)||15)
  };
  if(valid())S.town.env517?.audio?.questGreeting?.(id,sorted(id)[0]?.state,valid,()=>{
   if(id==='pip')S.town.pipSpeaking=true
  })
 }
 signal.addEventListener('abort',()=>style.remove(),{once:true});
 return {choose,speak}
}
