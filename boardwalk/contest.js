import {liveRows,portrait,drawFace,votes} from './sand-scores.js?v=0728212e06';
import {preview,names} from './preview.js?v=3985dc5a66';
import {sandExample} from './sand-model.js?v=18f5be870a';
import {setBeach} from './sand-themes.js?v=18a1fb25';
import {openStudio} from './sand-studio.js?v=430d7eecf9';

const layout=`<style>
:host{position:absolute;inset:0;display:grid;place-items:center;background:radial-gradient(ellipse at 50% 0,#176474,#0a2741 60%,#051728);font:15px/1.35 Arial,sans-serif;color:#fff;text-align:left;overflow:auto;overscroll-behavior:contain;padding:calc(9px + env(safe-area-inset-top)) 10px calc(9px + env(safe-area-inset-bottom));pointer-events:auto}
*{box-sizing:border-box} :host([hidden]),[hidden]{display:none!important}
main{display:flex;flex-direction:column;gap:12px;width:min(100%,720px);min-width:0;height:min(100%,800px);min-height:465px}
header,nav,footer,.browse,.buttons{display:flex;gap:8px;align-items:center}
header div{flex:1}h1,h2,p{margin:0}h1,h2{font:700 clamp(22px,4vw,32px)/1.15 Georgia,serif;color:#ffe1a1}
h2{font-size:clamp(19px,3vw,25px);color:#fff}
small,#count{display:block;font-size:12px;font-weight:bold;color:#87ece3;letter-spacing:.08em;text-transform:uppercase}
button{font:700 15px Arial,sans-serif;border:1px solid #7eafb65c;color:#f2ffff;background:#123c54;min-height:44px;min-width:44px;cursor:pointer;border-radius:13px;padding:8px 14px;touch-action:manipulation}
button:hover{border-color:#ffe693}button:disabled{cursor:default;opacity:.58}button:focus-visible,button.pad{outline:3px solid #ffcd62;outline-offset:2px}
nav{background:#031b2d8c;padding:4px;border-radius:15px;gap:4px}
nav button{border:0;background:none;flex:1;min-height:40px;padding:7px}
[aria-pressed=true]{background:#20576a;color:#acfdf1}
#build{background:linear-gradient(#ffe8a1,#ffbe45);border-color:#ffe09c;color:#362208;flex:1.25;min-height:48px;font-size:17px}
#vote{background:#106859;border-color:#5ab7a2;flex:1;min-height:48px}
#vote:disabled,#build:disabled{opacity:1;background:#153b4c;border-color:#88adc15c;color:#b9ddd9}
#close,#refresh,.browse button{padding:0;font-size:24px;line-height:1}
section{flex:1;display:flex;flex-direction:column;gap:10px;min-height:0;text-align:center}
#scene{position:relative;flex:1;min-height:130px;overflow:hidden;background:#46a8bf;border:1px solid #ace0d9a8;border-radius:22px}
#art{position:absolute;inset:0;background:radial-gradient(ellipse 41% 15% at 50% 71%,#03264099,transparent)}#count,#turn{position:absolute;pointer-events:none;padding:6px 11px;background:#082338cd;border-radius:30px;color:white;font-size:12px}#count{top:12px;left:12px;max-width:42%}#builder{position:absolute;pointer-events:none;right:10px;top:10px;max-width:52%;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;font-weight:700;font-size:14px;padding:5px 11px;color:#ffedc6;border:1px solid #ffda8b;background:#08283ce8;border-radius:22px}#turn{bottom:10px;right:12px}
.browse div{flex:1;min-width:0;overflow-wrap:anywhere}
#meta,#message{font-size:14px;color:#b7d7e5}
#message{min-height:1.35em;text-align:center;color:#ffe39a}
#rules{flex:1;overflow:auto;background:#092336aa;border:1px solid #346479;border-radius:20px;padding:clamp(14px,3vw,26px);color:#deeff8;line-height:1.48}
#rules h2{margin-bottom:8px}#rules b{display:block;margin-top:14px;color:#82ece2}#rules strong{color:#ffdb8d}
footer{justify-content:center}
#report{font-size:13px;background:transparent;color:#d3e6ee;padding:6px 9px}
@media(max-width:480px),(max-height:650px){main,section{gap:7px}header,footer{gap:5px}button{padding:6px 9px;font-size:14px}#build{font-size:15px}#message,#meta{font-size:13px}h1{font-size:21px}small{font-size:11px}#count,#turn{font-size:11px;padding:5px 8px}}
nav button{padding:7px 3px;font-size:clamp(12px,3.4vw,15px)}
#live::before{content:"";display:inline-block;vertical-align:2px;width:7px;height:7px;border-radius:50%;background:#7bfad3;margin-right:5px}
#leaders{flex:1;min-height:120px;display:flex;flex-direction:column;gap:10px;padding:clamp(9px,3vw,20px);border:1px solid #397288;border-radius:20px;background:linear-gradient(156deg,#103d51,#061b31 70%)}
#leaders h2{color:#ffe3a9}
#leaders p{font-size:13px;color:#bee3e8;line-height:1.45;margin-top:4px}
#rows{flex:1;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;min-height:0;padding:4px;display:flex;flex-direction:column;gap:7px}
.rank{display:grid;grid-template-columns:2.4em clamp(40px,10vw,54px) minmax(0,1fr) auto .6em;align-items:center;gap:clamp(4px,1.2vw,12px);padding:9px 12px;text-align:left;flex:none;background:#133850}
.rank bdi,.rank em{display:block;font-style:normal;text-overflow:ellipsis;overflow:hidden;white-space:nowrap;line-height:1.4}
.rank em{color:#c4dfeb;font-size:.84em;font-weight:400}
.rank canvas{width:100%;height:auto;display:block}
.rank i{font-style:normal;text-align:center;color:#b8e5e8;font-variant-numeric:tabular-nums}
.rank strong{font-size:1.1em;font-variant-numeric:tabular-nums;color:#8aefdb;text-align:center}
.rank small{font-size:10px;letter-spacing:.03em;color:inherit}
.rank>span:last-child{color:#b8e5e8;font-size:21px}
.rank[data-rank="1"]{background:linear-gradient(122deg,#664722,#233b46);border-color:#ffce75}
.rank[data-rank="1"] strong,.rank[data-rank="1"] i{color:#ffdf9d}
#scoreEmpty{text-align:center;padding:16px 0}
@media(max-width:400px){.rank{font-size:13px;padding:7px 5px;grid-template-columns:2em 37px minmax(0,1fr) auto .6em}#leaders{padding:8px 4px}#leaders div:first-child{padding:0 6px}}
#scene .spin{position:absolute;top:50%;transform:translateY(-50%);font:24px/1 system-ui;border-radius:50%;background:#052337d9;color:#ffe195;border:1px solid #ffdb8488;padding:0;width:44px;height:44px}
#scene .spin:hover{background:#0b354b;border-color:#ffdf99}
#ccw{left:7px}#cw{right:7px}
#faceBar{display:flex;gap:8px}
#faceBar button{flex:1}
#saveFront{background:linear-gradient(#ffe8a1,#ffbe45);color:#35210d;border-color:#ffcf70}
#saveFront:disabled{opacity:1;background:#153b4c;color:#b9ddd9;border-color:#88adc15c}
@media(max-width:410px){#turn{max-width:94%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}}
@media(max-height:610px){#scene{min-height:105px}#turn{padding:3px 8px;bottom:4px}#count,#builder{top:4px;padding:3px 8px}#message:empty{display:none}}

main nav button,main #report{font-size:var(--caption691,13px);overflow-wrap:anywhere}
main footer button,main footer #build,#faceBar button{font-size:var(--copy691,15px);min-height:var(--row691,46px)}
main #message,main #meta{font-size:var(--caption691,13px)}
main section{overflow:auto;overscroll-behavior:contain;touch-action:pan-y}
main section>*:not(#scene){flex-shrink:0}
</style>
<main>
<header><div><h1>Sand Sculptures</h1><small id="timer">Checking the tide…</small></div><button id="refresh" aria-label="Refresh"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:middle"><path d="M20 11a8 8 0 1 0-1 5M20 4v7h-7"/></svg></button><button id="close" aria-label="Close">×</button></header>
<nav><button id="gallery">Gallery</button><button id="live" aria-label="Live standings">Live</button><button id="winners">Winners</button><button id="rulesTab">Rules</button></nav>
<section>
<div id="scene"><div id="art"></div><span id="count"></span><bdi id="builder" hidden></bdi><button class="spin" id="ccw" aria-label="Rotate sculpture left" title="Rotate left (Q)">↶</button><button class="spin" id="cw" aria-label="Rotate sculpture right" title="Rotate right (E)">↷</button><span id="turn">Drag to turn</span></div>
<div id="faceBar" hidden><button id="flip">Flip 180°</button><button id="saveFront" disabled>Save front</button></div>
<div class="browse"><button id="prev" aria-label="Previous">‹</button><div aria-live="polite"><h2 id="name"></h2><p id="meta"></p></div><button id="next" aria-label="Next">›</button></div>
</section>
<div id="leaders" hidden>
<div><h2 id="scoreTitle">Live standings</h2><p id="scoreHint"></p></div>
<p id="scoreEmpty" hidden></p>
<div id="rows"></div>
</div>
<article id="rules" hidden tabindex="0">
<h2>A new contest every 48 hours</h2>
<b>Build</b>Try the practice steps, then start with fresh sand. Choose Mound and tap the sand to raise it. Pick a tower or decoration and tap where you want it. Use Undo to try again.
<b>Choose a beach</b>The arrows change the scenery and title. Your sculpture stays as you made it. Gallery pieces are for viewing only.
<b>Enter</b>Your design locks when you enter. To change which side faces the boardwalk, open My entry, drag the sculpture or choose Flip 180°, then Save front. Your votes stay with you. One valid entry earns <strong>50 tickets</strong> at the end of the contest, on top of any prize.
<b>Vote</b>Pick your favorite sculpture. You can change your vote until the end. You can’t vote for your own entry. Each sculpture shows its builder. Open Live to see the current votes and select a builder to view their sculpture. The results become final when voting closes.
<b>Prizes</b>First place wins <strong>250 tickets</strong>, the permanent Sand Master title, the featured spot on the beach and the Golden Sand Crown until the next winner. Find the crown and title in your Bag.
<p>Second place earns <strong>150 tickets</strong>. Third place earns <strong>75 tickets</strong>.</p>
<b>Ties</b>The earlier entry wins. Every place needs at least one vote. If no one places, the crown stays with the last winner.
</article>
<p id="message" role="status"></p>
<footer><button id="report" hidden>Report</button><button id="vote" hidden>Vote</button><button id="build" disabled>Build</button></footer>
</main>`;
export function contest({host,player,username,close,light,cue,publish,rpc}){
 const panel=document.createElement('div'),root=panel.attachShadow({mode:'open'});
 root.innerHTML=layout;host.append(panel);
 const q=s=>root.querySelector(s),el=id=>q('#'+id),say=t=>el('message').textContent=t;
 const tabs=['gallery','winners','rulesTab','live'],ac=new AbortController(),reported=new Set();
 let page=0,index=0,data,until,loading=false,dead=false,editing=false,editor,view,shown,confirm=false,expired=false,frame;
 const list=()=>!data?.on?[]:page===0?data.entries:data.previous.length?data.previous:data.winner?[data.winner]:[];
 const current=()=>list()[index];
 function clear(){view?.();view=null;shown=null}
 const step=Math.PI/8,wrap=n=>((n%16)+16)%16;
 const own=()=>page===0&&current()?.mine===true&&data?.on&&!expired;
 const front=()=>wrap(Math.round((view?.angle()||0)/step));
 const saved=()=>current()?.facing??0;
 function controls(){
  const mine=own(),changed=front()!==saved();
  el('faceBar').hidden=!mine;
  el('saveFront').disabled=!mine||!view||loading||!changed;
  el('flip').disabled=el('ccw').disabled=el('cw').disabled=!view||loading;
  el('art').style.pointerEvents=loading?'none':'';
 }
 function turn(n){
  if(!view||loading||page>=2)return;
  view.face(wrap(front()+n)*step);controls();say('')
 }
 async function saveFront(){
  if(!view||!own()||loading||front()===saved())return;
  const entry=current(),heading=front(),round=data.round;
  stamp++;loading=true;confirm=false;say('Saving…');draw();
  try{
   const res=await rpc('sand_face51612',{p_round:round,p_entry:entry.id,p_facing:heading});
   if(dead)return;
   if(!res?.ok||res.facing!==heading)throw Error('Check the contest and try again.');
   entry.facing=res.facing;
   publish?.(data);cue?.('point');say('Front saved for everyone.');
  }catch(e){
   if(!dead)say(e.message||'Couldn’t save. Try again.')
  }finally{
   loading=false;
   if(!dead){draw();clock()}
  }
 }
 let rankKey='',seen;
 function showRanks(){
  const rows=liveRows(data),box=el('rows');
  const title=!data?'Checking the tide…':!data.on?'Contest paused':!rows.length?'No entries yet':rows[0].rank?'Live standings':'Waiting for the first vote';
  el('scoreTitle').textContent=title;
  el('scoreHint').textContent=rows.length?'Select a builder to see their sculpture. Earlier entries win ties.':'';
  el('scoreEmpty').hidden=!!rows.length;
  el('scoreEmpty').textContent=!data||!data.on?'':'Build a sculpture to join this round.';
  const key=JSON.stringify([data?.round,rows.map(r=>[r.id,r.username,r.votes,r.avatar,r.wear,r.mine,data.vote===r.id])]);
  if(key===rankKey)return;rankKey=key;
  const last=root.activeElement?.dataset?.entry,scroll=box.scrollTop;
  seen?.disconnect();box.replaceChildren();
  const portraits=new Map();
  if(typeof IntersectionObserver==='function')seen=new IntersectionObserver(updates=>{
   for(const e of updates)if(e.isIntersecting){seen.unobserve(e.target);portraits.get(e.target)?.()}
  },{root:box,rootMargin:'80px'});
  const node=(tag,text='')=>{const n=document.createElement(tag);n.textContent=text;return n};
  for(const row of rows){
   const b=node('button'),pic=node('canvas'),who=node('span'),score=node('strong',row.votes.toLocaleString());
   b.className='rank';b.dataset.entry=row.id;b.dataset.rank=row.rank||'';
   const desc=row.mine?'You · ':data.vote===row.id?'Your vote · ':'';
   who.append(node('bdi',row.username),node('em',desc+names[row.name]));
   score.append(node('small',row.votes===1?'vote':'votes'));
   b.setAttribute('aria-label',(row.rank?'Rank '+row.rank+', ':'')+row.username+', '+desc+names[row.name]+', '+votes(row.votes)+'. View entry');
   pic.width=pic.height=144;pic.setAttribute('aria-hidden','true');
   const g=pic.getContext('2d');
   drawFace(g,72,72,68,row);
   const load=()=>portrait(row).then(img=>{
    if(img&&b.isConnected&&key===rankKey){drawFace(g,72,72,68,row,img);pic.dataset.ready='yes'}
   });
   b.append(node('i',row.rank?'#'+row.rank:'—'),pic,who,score,node('span','›'));
   box.append(b);
   if(seen){portraits.set(pic,load);seen.observe(pic)}else load();
   b.onclick=()=>{
    const i=data.entries.findIndex(e=>e.id===row.id);if(i<0)return;
    index=i;page=0;confirm=false;say('');draw();(el('vote').disabled?el('gallery'):el('vote')).focus()
   };
   if(last===row.id)b.focus({preventScroll:true})
  }
  box.scrollTop=scroll;
  if(last&&!root.activeElement)el('live').focus()
 }
 function draw(){
  if(dead||editing)return;
  const entries=list(),item=current(),gallery=page===0,rules=page===2;
  const enabled=data?.on&&!expired&&!loading;
  tabs.forEach((t,i)=>el(t).setAttribute('aria-pressed',String(i===page)));
  const board=page===3;
  el('rules').hidden=!rules;q('section').hidden=rules||board;
  el('leaders').hidden=!board;
  el('refresh').disabled=loading;
  el('prev').disabled=el('next').disabled=loading||entries.length<2;
  const mineAt=data?.entries?.findIndex(e=>e.mine)??-1;
  el('build').disabled=!enabled||(data.submitted&&(mineAt<0||(gallery&&index===mineAt)));
  el('build').textContent=mineAt>=0?'My entry':data?.submitted?'Entered':'Build';
  const mine=gallery?item?.mine:!!username&&item?.username===username,chosen=gallery&&item&&data.vote===item.id;
  el('vote').hidden=!gallery||!item||mine;
  el('vote').disabled=!enabled||mine||chosen;
  el('vote').textContent=mine?'Your entry':chosen?'Your vote':data?.vote?'Change vote':'Vote';
  el('report').hidden=rules||board||!item||mine;
  el('report').disabled=!enabled||reported.has(item?.id);
  el('report').textContent=reported.has(item?.id)?'Reported':confirm?'Confirm report':'Report';
  if(rules||board){clear();if(board)showRanks();return}
  el('builder').hidden=!item?.username;
  el('builder').textContent=item?.username?'By '+item.username:'';
  el('count').textContent=item?(gallery?'Entry ':item.place?'Podium ':'Champion ')+(index+1)+' / '+entries.length:'View only · Example';
  el('name').textContent=item?names[item.name]:!data?'Sand gallery':!data.on?'Contest paused':gallery?(data.submitted?'No entries on display':'Be the first to build'):'No winners yet';
  el('meta').textContent=item?gallery?(mine?'Your sculpture is on display.':chosen?'You can change your vote until the end.':'Vote for your favorite sculpture.')
    :(item.place?['','1st','2nd','3rd'][item.place]+' · '+item.username+' · '+item.votes+(item.votes===1?' vote':' votes')+' · '+item.tickets+' tickets':'Reigning champion · '+item.username)
    :!data?'':!data.on?'Check back later.':gallery?(data.submitted?'Your entry is locked for this round.':'Choose Build to practice and start with fresh sand.'):'Results appear after voting closes.';
  if(gallery&&item){
   const row=data.standings?.find(r=>r.id===item.id);
   if(row)el('meta').textContent=(row.rank?'#'+row.rank+' · ':'')+votes(row.votes)+(mine?' · Your entry':chosen?' · Your vote':'')
  }
  const key=(item?.id||'sample')+'@'+saved();
  if(key!==shown){
   setBeach(el('scene'),item?.name??0);
   const design=item?.design||sandExample;
   try{
    if(view)view.show(design);else view=preview(el('art'),design,light);
    view.face(saved()*step);
    view.onTurn=()=>{controls();if(own()&&!loading)say('')};
    shown=key
   }
   catch{clear();say('Preview unavailable. Reopen the gallery to retry.')}
  }
  controls()
 }
 function clock(){
  if(dead||editing||!data)return;
  const time=Math.max(0,Math.ceil((until-performance.now())/1000));
  el('timer').textContent=!data.on?'Paused':!time?'Voting closed':Math.floor(time/3600)+'h '+Math.floor(time%3600/60)+'m '+time%60+'s left';
  if(data.on&&!time&&!expired&&!loading){expired=true;refresh()}
 }
 let refreshing=false,stamp=0;
 async function refresh(id=current()?.id,notice='',quiet=false){
  if(dead||editing||loading)return;
  if(quiet&&(refreshing||confirm||document.hidden||page===2))return;
  const version=++stamp;
  if(!quiet){loading=true;confirm=false;say('Loading…');draw()}
  else refreshing=true;
  try{
   const state=await rpc('sand_state5165',{});
   if(dead||editing||version!==stamp||quiet&&confirm)return;
   if(quiet)id=current()?.id;
   const changed=data&&state.round!==data.round;
   data=state;
   const rest=Date.parse(data.ends)-Date.parse(data.now);
   until=performance.now()+Math.max(0,rest);expired=rest<=0;
   if(expired&&data.on)notice='Round closing. Refresh to see results.';
   index=Math.max(0,list().findIndex(e=>e.id===id));
   publish?.(data);
   if(changed||!quiet||el('message').dataset.retry)say(changed?'A new contest has started.':notice);
   delete el('message').dataset.retry
  }catch{if(!dead&&version===stamp){
   el('message').dataset.retry='1';
   say(quiet?'Updates paused. Retrying…':'Couldn’t load the contest. Use Refresh to retry.')
  }}
  finally{
   if(quiet)refreshing=false;else loading=false;
   if(!dead&&version===stamp&&!editing){draw();clock()}
  }
 }
 function browse(n){
  if(loading||page>=2||list().length<2)return;
  index=(index+n+list().length)%list().length;confirm=false;say('');draw()
 }
 function select(n){if(loading)return;page=n;index=0;confirm=false;say('');draw()}
 async function act(report){
  const item=current();
  if(dead||!item||loading||expired||!data.on||page===2||(!page&&item.mine))return;
  if(report&&!confirm){confirm=true;say('Send this sculpture to a moderator for review?');draw();return}
  stamp++;loading=true;confirm=false;say('Saving…');draw();
  let retry=false,saved=false,note='';
  try{
   const res=await rpc(report?'sand_report':'sand_vote',{p_round:data.round,p_entry:item.id});
   if(dead)return;
   if(report){reported.add(item.id);note='Thanks. Your report was sent.'}
   else{data.vote=res.vote;saved=true;note='Vote saved.';cue?.('point')}
  }catch(e){note=e.message||'Please try again.';retry=['missing','ended','off'].includes(e.why)}
  finally{loading=false;if(!dead){if(retry||saved)refresh(item.id,note);else{say(note);draw();clock()}}}
 }
 function build(){
  if(loading||!data?.on||expired||data.submitted||editing)return;
  const round=data.round;
  let posted;
  stamp++;editing=true;panel.hidden=true;clear();
  try{
   editor=openStudio({container:host,player,round,cue,light,
    submit:async(name,design)=>{
     const res=await rpc('sand_enter',{p_round:round,p_name:name,p_design:design});
     if(dead)return;
     posted=res.id;data.submitted=true
    },
    close(){
     if(dead)return;
     editing=false;editor=null;panel.hidden=false;page=0;index=0;
     refresh(posted,posted?'Entered! Your sculpture is on the beach.':'');
     el('gallery').focus()
    }})
  }catch{editing=false;panel.hidden=false;draw();say('Couldn’t open the studio. Try again.')}
 }
 tabs.forEach((t,i)=>el(t).onclick=()=>select(i));
 el('ccw').onclick=()=>turn(-1);el('cw').onclick=()=>turn(1);
 el('flip').onclick=()=>turn(8);el('saveFront').onclick=saveFront;
 el('build').onclick=()=>{
  if(!data?.submitted)return build();
  const at=data.entries.findIndex(e=>e.mine);
  if(at>=0&&!loading){index=at;page=0;confirm=false;say('');draw();el('flip').focus()}
 };el('prev').onclick=()=>browse(-1);el('next').onclick=()=>browse(1);
 el('close').onclick=close;el('refresh').onclick=()=>refresh();
 el('vote').onclick=()=>act(false);el('report').onclick=()=>act(true);
 function focus(step,pad=false){
  const all=Array.from(root.querySelectorAll('button:not(:disabled),article')).filter(b=>b.getClientRects().length);
  if(!all.length)return;
  const i=all.indexOf(root.activeElement),next=all[(Math.max(i,0)+step+all.length)%all.length];
  q('.pad')?.classList.remove('pad');if(pad)next.classList.add('pad');next.focus()
 }
 function back(){if(confirm){say('');confirm=false;draw()}else close()}
 window.addEventListener('keydown',e=>{
  if(editing||dead||host.parentElement?.inert||e.ctrlKey||e.metaKey||e.altKey)return;
  e.stopImmediatePropagation();
  if(e.key==='Escape'){e.preventDefault();if(!e.repeat)back()}
  if(e.key==='Tab'){e.preventDefault();focus(e.shiftKey?-1:1)}
  if(page<2&&(e.code==='KeyQ'||e.code==='KeyE')){e.preventDefault();turn(e.code==='KeyQ'?-1:1)}
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();browse(e.key==='ArrowRight'?1:-1)}
 },{capture:true,signal:ac.signal});
 let held=null;
 function pad(){
  if(dead)return;
  frame=requestAnimationFrame(pad);
  if(editing||host.parentElement?.inert){held=null;return}
  const g=window.BWPad?.current(),padMode=window.BWPad?.mode()==='pad';
  const msg=own()?(padMode?'Right stick to turn · Save front':'Drag to turn · Front faces the boardwalk'):padMode?'D-pad to move · Right stick to turn':'Drag to turn';
  if(el('turn').textContent!==msg)el('turn').textContent=msg;
  if(!g||document.hidden){held=null;return}
  const keys=g.buttons.map(b=>b?.pressed),press=k=>keys[k]&&held&&!held[k];
  if(!held){held=keys;if(padMode&&root.activeElement?.matches('button'))root.activeElement.classList.add('pad');return}
  const stick=window.BWPad.direction(g,'sandContest');
  if(press(1))back();
  else if(press(0)){if(root.activeElement)root.activeElement.click();else focus(1,true)}
  else if(press(4)||press(5))browse(press(4)?-1:1);
  else if(press(12)||press(14)||stick==='up'||stick==='left')focus(-1,true);
  else if(press(13)||press(15)||stick==='down'||stick==='right')focus(1,true);
  if(dead||editing)return;
  if(page>=2)el(page===3?'rows':'rules').scrollTop+=Math.abs(g.axes[3])>.2?g.axes[3]*9:0;
  else if(!loading&&Math.abs(g.axes[2])>.2)view?.turn(g.axes[2]*.05);
  held=keys
 }
 const ticker=setInterval(clock,1000),poll=setInterval(()=>refresh(undefined,'',true),12000);refresh();el('gallery').focus();pad();
 return ()=>{dead=true;ac.abort();clearInterval(ticker);clearInterval(poll);seen?.disconnect();cancelAnimationFrame(frame);editor?.();clear();panel.remove()}
}
