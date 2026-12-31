// Private returner flow. No auto-start, shared storage, RPC bindings or feature flag in the shell.
// See CONTRACT.md for the authenticated read and transactional commit requirements.
let flight;
const validBody=body=>body==='male'||body==='female';
const text=value=>typeof value==='string'&&value.trim().length>0;
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const interrupted=()=>new Error('The welcome could not be confirmed.');
function validRevision(value){
 return text(value)||(Number.isSafeInteger(value)&&value>=0);
}
async function timed(work,signal,ms){
 const local=new AbortController();
 let expiry,interrupt;
 const until=new Promise((_,fail)=>{
  interrupt=()=>{local.abort();fail(interrupted())};
  expiry=setTimeout(interrupt,ms);
  signal?.addEventListener('abort',interrupt,{once:true});
 });
 try{
  if(signal?.aborted)throw interrupted();
  return await Promise.race([work(local.signal),until])
 }finally{
  clearTimeout(expiry);signal?.removeEventListener('abort',interrupt)
 }
}
// Unequipped, unsaved items still being fitted remain owned and do not gate the welcome.
function gates(row){
 return row?.status==='eligible'&&text(row.rollout)&&validRevision(row.revision)&&
   row.backupVerified===true&&row.equippedVerified===true&&row.savedVerified===true&&validBody(row.matched?.body)
}
// Both figures use the editor's stage, lights, RAF and WebGL context.
// Wait for the matched look before starting an optional, cancelable companion.
function intro({stage,active,avatar,wear,city17,looks,light,person,view,choose,readyLayers}){
 const other=active==='male'?'female':'male';
 const abort=new AbortController(),picture=document.createElement('img');
 picture.alt='';picture.className='meet-other';picture.draggable=false;
 picture.src=new URL('./'+other+'/portrait.webp',import.meta.url);
 const hits=document.createElement('div');
 hits.className='meet-pick';
 stage.dataset.pair=active;
 for(const body of ['male','female']){
  const hit=document.createElement('button');
  hit.type='button';hit.value=body;hit.tabIndex=-1;
  hit.setAttribute('aria-hidden','true');
  // The keyboard and gamepad use the same choices in the editor's body row.
  hit.onclick=()=>choose(body);
  hits.append(hit)
 }
 stage.append(picture,hits);
 let secondary,started=false,primary,timeout,pressureTimer;
 // The second figure shares this stage and never upgrades from its
 // distant rig in light mode. Save Data and very small devices opt out.
 const compact=light||navigator.deviceMemory<=4;
 function constrained(){
  if(navigator.connection?.saveData||navigator.deviceMemory<=3)return true;
  // An optional warning signal only. Heap size cannot measure GPU memory.
  const heap=globalThis.performance?.memory;
  return heap?.jsHeapSizeLimit>0&&heap.usedJSHeapSize>=heap.jsHeapSizeLimit*.82
 }
 function pressure(){
  if(abort.signal.aborted)return;
  const redraw=!!secondary;
  fallback();
  if(redraw)view()
 }
 function fallback(){
  clearTimeout(timeout);clearInterval(pressureTimer);abort.abort();
  secondary?.dispose();secondary=null;
  picture.hidden=false;
  stage.dataset.paired='picture';
 }
 async function start(actor,scene){
  if(started||abort.signal.aborted)return;
  started=true;
  if(constrained()){fallback();return}
  const config={signal:abort.signal};
  globalThis.addEventListener('memorypressure',pressure,config);
  navigator.connection?.addEventListener?.('change',()=>{if(constrained())pressure()},config);
  if(globalThis.performance?.memory)pressureTimer=setInterval(()=>{if(constrained())pressure()},1800);
  const {voice22,...otherLook}=looks[other];
  const data={...avatar,wear,city17,voice22,light70:!!compact,edit705:false,
   far70:!!compact,island70:{...otherLook,body:other}};
  try{
   // The optional figure must never keep a retry loop alive after an action.
   timeout=setTimeout(fallback,compact?6000:10500);
   if(actor.far70){
    await Promise.race([actor.models34,new Promise(ok=>abort.signal.addEventListener("abort",ok,{once:true}))]);
    if(abort.signal.aborted)return
   }
   if(constrained()){fallback();return}
   const peer=await person(data,abort.signal);
   // The emergency loader can briefly install a bare model while its
   // real equipment retries. Leave the portrait up until gear is present.
   while(!abort.signal.aborted&&peer.active703&&!peer.active703.strap42?.('Left'))
    await new Promise(wake=>setTimeout(wake,120));
   const ready=await readyLayers(peer,abort.signal);
   if(abort.signal.aborted){peer.dispose();return}
   if(!ready||constrained()){peer.dispose();fallback();return}
   secondary=peer;
   clearTimeout(timeout);
   scene.add(peer.group);
   // Use the same idle with a small phase offset.
   for(let i=0;i<5;i++)peer.update(.07,0);
   stage.dataset.paired='moving';
   picture.hidden=true;
   view();
   if(peer.far70)peer.models34?.then(async ok=>{
    if(ok&&secondary===peer&&await readyLayers(peer,abort.signal)&&secondary===peer)view()
   })
  }catch{if(!abort.signal.aborted)fallback()}
 }
 function layout(actor,camera){
  primary=actor;
  const h=Math.max(actor.height,secondary?.height||actor.height);
  const extent=Math.max(h*1.19,h*.958/camera.aspect);
  const separation=Math.min(extent*camera.aspect*.226,h*.262);
  const half=extent*camera.aspect*.5;
  const y=h*.5,d=extent/(2*Math.tan(camera.fov*Math.PI/360));
  camera.position.set(0,y,d);camera.lookAt(0,y,0);
  const sign=active==='male'?-1:1;
  for(const [model,side] of [[actor,sign],[secondary,-sign]]){
   if(!model)continue;
   model.group.position.x=side*separation;
   model.group.rotation.y=-side*.095
  }
  stage.style.setProperty('--pair-gap',(separation/half*50)+'%');
  stage.style.setProperty('--pair-height',100*h/extent+'%')
 }
 return {layout,start,fallback,update(dt){secondary?.update(dt,0)},close(){
  fallback();stage.removeAttribute('data-pair');stage.removeAttribute('data-paired');
  if(primary){primary.group.position.x=0;primary.group.rotation.y=0}
  picture.remove();hits.remove();
  stage.style.removeProperty('--pair-gap');stage.style.removeProperty('--pair-height')
 }}
}

// Read-only outfit labels come from the same look already passed to the editor.
// Keep the base option hidden when an equipped garment occupies its slot.
function equipment(panel,{avatar,wear,city17},gearLabel){
 const slots={set:'Full outfit',hat:'Headwear',glasses:'Glasses',earrings:'Earrings',neck:'Necklace',top:'Top',bottom:'Bottoms',shoes:'Shoes',watch:'Watch',bracelet:'Bracelet',back:'Cape',pack:'Backpack',keychain:'Keychain',title:'Title',bubble:'Chat bubble'};
 const items=new Map(),slot=k=>k==='head'?'hat':k;
 for(const [key,value] of Object.entries(wear))if(text(value))items.set(slot(key),value);
 for(const row of city17)if(row?.slot)items.set(row.slot==='back'?'pack':slot(row.slot),text(row.name)?row.name:'City N Surf');
 for(const k of ['hat','glasses','earrings','neck','top','bottom','shoes','watch','bracelet']){
  if(items.has(k)||items.has('set')&&['hat','glasses','top','bottom','shoes'].includes(k))continue;
  const v=avatar[k];
  if(!text(v)||v==='none')continue;
  let label;
  try{label=gearLabel?.(k,v)}catch{}
  items.set(k,text(label)?label:v[0].toUpperCase()+v.slice(1).replace(/[_-]/g,' '))
 }
 const heading=document.createElement('h2'),message=document.createElement('p');
 heading.textContent='Your gear';
 message.textContent=items.size?'Your gear stays equipped when you save.':'You’re wearing the original outfit.';
 const list=document.createElement('dl');
 list.className='meet-kit';list.setAttribute('aria-label','Equipped gear');
 for(const k of [...new Set([...Object.keys(slots),...items.keys()])]){
  if(!items.has(k))continue;
  const term=document.createElement('dt'),label=document.createElement('dd');
  term.textContent=Object.hasOwn(slots,k)?slots[k]:'Item';
  label.textContent=items.get(k);label.dataset.kitRow='';label.tabIndex=0;
  list.append(term,label)
 }
 panel.append(heading,message);
 if(items.size)panel.append(list)
}

function frame(dlg,row,gearLabel){
 const pending=row.pending;
 dlg.dataset.meet='';
 const q=key=>dlg.querySelector(key);
 q('#editTitle70').textContent='Meet Your New Avatar';
 q('[data-close]').hidden=true;
 q('[data-save]').textContent='Save & Play';
 const help=q('.e70-help');
 help.hidden=true;
 const note=document.createElement('div');
 note.className='e70-match';
 note.textContent='';
 const items=Array.isArray(pending)?pending.filter(text):[];
 if(items.length){
  const toggle=document.createElement('button'),list=document.createElement('div');
  toggle.textContent='Being fitted for your new avatar ('+items.length+')';
  toggle.setAttribute('aria-expanded','false');
  toggle.setAttribute('aria-controls','meetPending');
  list.id='meetPending';list.hidden=true;
  const names=document.createElement('ul'),nav=document.createElement('div');
  nav.className='e70-line';
  names.setAttribute('aria-live','polite');
  const prev=document.createElement('button'),next=document.createElement('button');
  prev.textContent='Previous';next.textContent='Next';
  let page=0;
  const pages=Math.ceil(items.length/3);
  const show=index=>{
   page=(index+pages)%pages;
   names.replaceChildren(...items.slice(page*3,page*3+3).map(name=>{
    const li=document.createElement('li');li.textContent=name;return li
   }));
   names.scrollIntoView({block:'nearest'})
  };
  prev.onclick=()=>show(page-1);next.onclick=()=>show(page+1);
  nav.append(prev,next);nav.hidden=pages<2;
  list.append(names,nav);
  toggle.onclick=()=>{
   list.hidden=!list.hidden;
   toggle.setAttribute('aria-expanded',String(!list.hidden));
   if(!list.hidden)show(page)
  };
  note.append(toggle,list)
 }
 const panel=q('[data-panel=gear]');
 equipment(panel,row,gearLabel);
 if(items.length)panel.append(note);
 const style=document.createElement('style');
 style.textContent=`
 #bwEditor70[data-meet]{width:100%!important;height:100dvh!important;max-width:100%;max-height:100dvh;border-radius:0;border:0}
 #bwEditor70[data-meet] .e70-match{color:#d4edf9;padding:8px 2px 12px;font-size:15px;line-height:1.4;overflow-wrap:anywhere}
 #bwEditor70[data-meet] .e70-match>button{display:block;width:100%;color:#8bffdb;margin-top:6px}
 #bwEditor70[data-meet] .e70-match ul{margin:6px 0;padding-left:20px}
 #bwEditor70[data-meet] [hidden]{display:none!important}
 #bwEditor70[data-meet] .e70-title h1{line-height:1.15}
 #bwEditor70 [data-pair]{--pair-gap:22.6%;--pair-height:84%;--left:calc(50% - var(--pair-gap));--right:calc(50% + var(--pair-gap));--main:var(--left);--alternate:var(--right)}
 #bwEditor70 [data-pair=female]{--main:var(--right);--alternate:var(--left)}
 #bwEditor70 [data-pair] :is(.e70-turn,.e70-zoom,.e70-rule){display:none!important}
 #bwEditor70 [data-pair] img{height:calc(var(--pair-height) * 1.08);width:100%;padding:0;object-fit:contain;position:absolute;inset:50% auto auto var(--main);transform:translate(-50%,-50%)}
 #bwEditor70 [data-pair] img.meet-other{left:var(--alternate)}
 #bwEditor70 [data-pair] .e70-shadow{width:39%;height:5%;left:var(--main);bottom:calc((100% - var(--pair-height)) / 2 - 3%);transform:translateX(-50%);background:radial-gradient(ellipse,#4bf9d9bd,transparent 68%)}
 #bwEditor70 [data-pair]::before{content:"";position:absolute;height:5%;width:36%;left:var(--alternate);bottom:calc((100% - var(--pair-height)) / 2 - 3%);transform:translateX(-50%);background:radial-gradient(ellipse,#012442af,transparent 70%)}
 #bwEditor70 [data-pair] .meet-pick{position:absolute;inset:0;display:flex;z-index:2}
 #bwEditor70 [data-pair] .meet-pick button{flex:1;border:0;padding:0;background:none;box-shadow:none;border-radius:0}
 #bwEditor70[data-meet] [data-body] button[aria-pressed=true]::before{content:"✓ ";color:#75ffe1}
 #bwEditor70[data-meet] button:focus{outline:3px solid #fff;outline-offset:-3px}
 #bwEditor70[data-meet] [data-save]:focus{outline-color:#102742}
 #bwEditor70[data-meet] [data-panel=gear] h2{margin:4px 0}
 #bwEditor70[data-meet] [data-panel=gear] p{margin:0 0 10px;font-size:15px;color:#c9f1fc}
 #bwEditor70[data-meet] .meet-kit{display:grid;grid-template-columns:minmax(90px,1fr) minmax(0,2fr);margin:0 0 10px;padding:0 10px;border-radius:12px;background:#112e4e;color:#e5ffff;font-size:15px}
 #bwEditor70[data-meet] .meet-kit :is(dt,dd){margin:0;padding-block:12px;border-bottom:1px solid #7ca8ba4d;overflow-wrap:anywhere}
 #bwEditor70[data-meet] .meet-kit dt{color:#a8dedf;padding-right:7px}
 #bwEditor70[data-meet] .meet-kit :nth-last-child(-n+2){border:none}
 #bwEditor70[data-meet] .meet-kit :is(dt,dd):focus{outline:2px solid #fff;outline-offset:-2px}
 @media(min-width:881px) and (min-aspect-ratio:4/5) and (min-height:686px){
  #bwEditor70[data-meet] [data-tabs]{grid-template-columns:repeat(6,minmax(0,1fr))}
  #bwEditor70[data-meet] [data-tabs] [data-tab=gear]{grid-column:span 2}
  #bwEditor70[data-meet] [data-tab=beard]{white-space:normal}
 }
 #bwEditor70[data-meet] [data-tab=gear]{scroll-snap-align:end}
 #bwEditor70[data-meet] [data-panel=gear] .e70-match{padding-top:4px}
 #bwEditor70[data-meet] .meet-kit :is(dt,dd){scroll-margin-block:8px}
 #bwEditor70[data-meet] .edit70 .e70-stage[data-pair]:has(.e70-zoom) .e70-shadow{bottom:calc((100% - var(--pair-height)) / 2 - 3%)}
 #bwEditor70[data-meet][data-model] [data-tabs] [data-tab=gear] .e70-picture{background-size:140%;background-position:center 30%;background-color:#1d4960}
 @media(min-width:881px) and (min-aspect-ratio:4/5) and (min-height:686px){
  #bwEditor70[data-meet][data-model=female] [data-tabs]{grid-template-columns:repeat(5,minmax(0,1fr))}
  #bwEditor70[data-meet][data-model=female] [data-tabs] [data-tab=gear]{grid-column:span 1}
 }

 `;
 dlg.append(style);
 return conflict=>{
  const close=q('[data-close]');
  close.hidden=false;close.textContent='Return';
  close.title='Leave without retrying. We’ll check your saved look next time.';
  if(conflict){
   // After another session saves there is no writable draft. Keep Return
   // as the only action instead of offering a disabled yellow Retry Save.
   q('[data-save]').hidden=true;
   q('[data-reset]').hidden=true;
   close.title='Return to load your saved look.';
   for(const action of dlg.querySelectorAll('button,input'))if(action!==close)action.disabled=true;
   // The editor writes a generic error in its own catch after this callback.
   // Keep a separate message when a conflict requires an authoritative refresh.
   const message=document.createElement('span');
   message.textContent='Your saved look changed. Return to load it safely.';
   message.setAttribute('role','alert');
   q('[role=status]').hidden=true;
   q('.e70-message').append(message)
  }else q('[data-save]').textContent='Retry Save'
 }
}
async function returning(host){
 const {account,safe,normalize,read,commit,signal}=host;
 const user=account();
 const available=()=>!signal?.aborted&&account()===user&&safe()===true;
 const guard=()=>{if(!available())throw interrupted()};
 if(!text(user)||!available()||!signal||typeof host.receipt!=='function'||typeof commit!=='function')return 'deferred';
 const get=async()=>{
  guard();
  const row=await timed(s=>read({signal:s}),signal,5000);
  guard();
  if(row?.account!==user)throw interrupted();
  return row
 };
 const row=await get();
 if(['new','seen','held','disabled'].includes(row.status))return row.status;
 if(!gates(row))return 'held';
 const match=normalize(row.matched);
 if(!validBody(match?.body)||!row.avatar||!row.wear||!Array.isArray(row.city17))return 'held';
 // Import only when the returning account and its current equipment are certified.
 const {edit}=await timed(()=>import('./editor.js'),signal,8000);
 guard();
 if(document.getElementById('bwEditor70'))return 'deferred';
 let draft,confirmed,failure=false,stale=false,failedUI;
 function check(receipt){
  guard();
  if(!receipt||receipt.status!=='seen'||receipt.account!==user||receipt.rollout!==row.rollout||
    receipt.requestId!==draft.requestId||!same(normalize(receipt.avatar?.island70),draft.look)||
    (draft.voice22!==undefined&&receipt.avatar?.voice22!==draft.voice22))throw interrupted();
  confirmed=receipt
 }
 async function write(choice){
  guard();
  const look=normalize(choice),voice=choice?.voice22;
  if(!validBody(look?.body)||voice!==undefined&&!['auto','male','female'].includes(voice))throw interrupted();
  if(stale)throw interrupted();
  const unchanged=draft&&same(draft.look,look)&&draft.voice22===voice;
  if(draft){
   // A lost reply may hide a successful commit. Read before attempting another write.
   const state=await get();
   if(state.status==='seen'){
    stale=true;
    if(!unchanged)throw interrupted();
    check(state);
    return
   }
   if(!gates(state)||state.rollout!==row.rollout||state.revision!==row.revision){
    stale=true;throw interrupted()
   }
  }
  if(!unchanged){
   draft={rollout:row.rollout,revision:row.revision,requestId:crypto.randomUUID(),look};
   if(voice!==undefined)draft.voice22=voice
  }
  guard();
  check(await timed(s=>commit(structuredClone(draft),{signal:s}),signal,8000))
 }
 const save=async choice=>{
  try{await write(choice)}
  catch(error){
   failure=true;
   failedUI?.(stale);
   throw error
  }
 };
 const modal=edit({
  body:match.body,avatar:{...row.avatar,island70:match},wear:row.wear,city17:row.city17,
  light:host.light,deadzone:host.deadzone,islandOnly:true,intro,signupOther:normalize(row.other),save
 });
 const dlg=document.getElementById('bwEditor70');
 if(!dlg)throw interrupted();
 // On logout the shell aborts this flight. A save in progress first has to
 // unwind the editor's inert guard before the dialog can be dismissed.
 let timer;
 const dismiss=()=>{
  if(!dlg.isConnected)return;
  if(dlg.inert){timer=setTimeout(dismiss,20);return}
  dlg.querySelector('[data-close]').click()
 };
 try{
  failedUI=frame(dlg,row,host.gearLabel);
  signal?.addEventListener('abort',dismiss,{once:true});
  if(!available())dismiss();
  const saved=await modal;
  guard();
  // B or Esc before any failure accepts the server's match. After a failed
  // attempt, Return/B/Esc always exits without overwriting the player's draft.
  if(!saved&&!failure)await write(match)
 }finally{
  clearTimeout(timer);signal?.removeEventListener('abort',dismiss)
 }
 if(stale&&!confirmed)return 'reload';
 if(!confirmed)return 'retry';
 guard();
 // Apply the authoritative row only. Never rerun the save to refresh the shell.
 try{await timed(s=>host.receipt(confirmed,{signal:s}),signal,4000)}
 catch{return 'reload'}
 return 'saved'
}
export function meet(host){
 if(host?.enabled!==true)return Promise.resolve('disabled');
 if(flight)return flight.host===host?flight.result:Promise.resolve('deferred');
 const result=Promise.resolve().then(()=>returning(host)).catch(()=>'retry').finally(()=>{flight=null});
 flight={host,result};
 return result
}
