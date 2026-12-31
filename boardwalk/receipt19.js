import {burst26 as shower} from './burst26.js';
// One receipt surface for all successful purchases. Never submit an order from here.
function el(t,c,v){const n=document.createElement(t);n.className=c;if(v!=null)n.textContent=v;return n}
const css=`
#bw [data-feature] .new19,#bw .s17 .new19{display:inline-flex;align-items:center;justify-content:center;background:#ffda59;color:#112344;box-shadow:0 0 9px #ffc149bd;border:1px solid #fff4aa;border-radius:20px;padding:3px 6px;font:950 10px/1 system-ui;white-space:nowrap;pointer-events:none}
#bw [data-feature] .new19{position:absolute;bottom:91%;left:50%;transform:translate(-50%,4px);z-index:4;animation:light19 1.65s ease-in-out infinite}
#bw .news19{padding:7px 10px;background:#133956;border-radius:13px;border:1px solid #4e858c;display:flex;align-items:center;gap:12px;margin:5px 0}
#bw .fresh23{outline:2px solid #ffdb73!important;outline-offset:-2px;box-shadow:inset 0 0 16px #ffc44b30,0 0 9px #e3bd5126;scroll-margin-block:12px}
#bw .news19 strong{display:block;font:bold 14px/1.25 system-ui}
#bw .news19 small{color:#8ef1d6}
#bw .receipt19{position:fixed;inset:0;box-sizing:border-box;max-height:92dvh;max-width:95vw;margin:auto;width:540px;padding:0;background:#072942;color:white;overflow:hidden;border:1px solid #89dce2;border-radius:26px;box-shadow:0 18px 84px #02102288;font:600 14px/1.35 system-ui}
#bw .receipt19[open]{display:block;z-index:2147483600;overflow:visible;pointer-events:auto}
#bw .receipt19.rich20{border:2px solid #ffe7a2;box-shadow:0 12px 75px #00101ef2,0 0 38px #ffca5440}
#bw .rich20 .gift19{background:radial-gradient(ellipse at 50% 35%,#377690,#112948 78%);border-color:#eac477c2}
#bw .rich20 .gift19 b{font-size:17px;color:#ffe4a5}
#bw .recBody19,#bw .fast19>div{position:relative;z-index:1}
#bw .receipt19.cash26{box-shadow:0 14px 80px #030a1ac9,0 0 56px #ffca5566,0 0 0 5px #fff0be29}
#bw .receipt19.cash26::backdrop{background:radial-gradient(ellipse at center,#2a829b70,#05142dda 80%)}
#bw .receipt19.cash26 .recBody19{background:radial-gradient(ellipse at 50% -20%,#148f98,#133e63 47%,#071932 92%)}
#bw .receipt19.cash26 small{color:#ffdf82;letter-spacing:.19em;font-weight:900}
#bw .cash26 .gift19{position:relative;overflow:hidden;box-shadow:inset 0 0 30px #7fffe73d}
@media(prefers-reduced-motion:no-preference){
 #bw .cash26 .gift19:after{content:'';position:absolute;inset:0;background:linear-gradient(112deg,transparent 33%,#fff9cb44,transparent 64%);animation:glint26 1.6s ease-out 2 both;pointer-events:none}
 #bw .cash26 .picture19{animation:present26 .6s ease-out both}
}
@keyframes glint26{from{transform:translateX(-120%)}to{transform:translateX(120%)}}
@keyframes present26{from{transform:scale(.55) rotate(-8deg)}65%{transform:scale(1.06)}}
#bw .receipt19::backdrop{background:#021324aa;backdrop-filter:blur(5px)}
#bw .recBody19{border-radius:inherit;overflow:hidden;display:flex;flex-direction:column;max-height:91dvh;padding:clamp(13px,3vh,26px);box-sizing:border-box;gap:14px;text-align:center;background:radial-gradient(ellipse at 50% -22%,#338d9f,#10385a 45%,#081d34 82%)}
#bw .recBody19>div:first-child{flex:none}
#bw .receipt19 h2{font:950 italic clamp(22px,6.5vw,37px)/1 system-ui;letter-spacing:-.04em;margin:7px 0;text-shadow:0 3px #092948}
#bw .recBody19 small{font:900 12px/1.25 system-ui;letter-spacing:.13em;text-transform:uppercase;color:#ffe28b}
#bw .recDetail19{color:#c2e7f6;font-size:14px}
#bw .gifts19{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;overflow-y:auto;min-height:0;overscroll-behavior:contain;padding:4px}
#bw .gift19{display:flex;flex-direction:column;align-items:center;gap:5px;border-radius:15px;box-sizing:border-box;background:linear-gradient(#224f71,#142c48);border:1px solid #78bdd26b;padding:9px 6px;width:calc(33.33% - 7px);font:750 14px/1.2 system-ui}
#bw .gift19:only-child{width:min(100%,268px)}
#bw .gift19:only-child .picture19{height:clamp(100px,24dvh,212px)}
#bw .gift19 .picture19{width:100%;height:clamp(68px,15dvh,120px);display:grid;place-items:center;background:radial-gradient(ellipse at center,#75c3d448,transparent 73%)}
#bw .picture19 :is(canvas,img){display:block;max-width:100%;max-height:100%;width:100%;height:inherit;object-fit:contain;filter:drop-shadow(0 5px 5px #06162650)}
#bw .gift19 span{color:#abd8eb;font-size:12px}
#bw .gift19 .shade19{width:12px;height:12px;display:inline-block;border-radius:50%;border:1px solid white;margin-right:4px;vertical-align:-2px}
#bw .recActions19{display:flex;justify-content:center;gap:8px;flex-wrap:wrap}
#bw :is(.recActions19,.gift19) button{flex:1 1 auto;min-height:42px;font:800 14px system-ui;padding:8px 12px;color:white;border-radius:12px;border:1px solid #6999ae;background:#173e5d;cursor:pointer}
#bw .gift19 button{width:96%;margin-top:auto;flex:0 0 auto;color:#abf8e4;font-size:13px;padding:6px}
#bw .recActions19 .view19{background:#ffcf62;border-color:#ffea9e;color:#092338}
#bw .receipt19 button:focus-visible,#bw .receipt19 button:hover{outline:2px solid #92ffed;outline-offset:1px}
#bw .receipt19 button:disabled{opacity:.7}


#bw .fast19{position:absolute;left:50%;top:16%;transform:translateX(-50%);background:linear-gradient(110deg,#0e5c71,#0a2146);display:flex;align-items:center;gap:12px;border-radius:18px;padding:11px 18px;width:max-content;max-width:76vw;border:1px solid #73efd7;color:white;box-shadow:0 12px 42px #06162988;z-index:90;pointer-events:none;overflow:hidden}
#bw .fast19 strong{display:block;color:#ffdb6a;text-transform:uppercase;font:bold 13px system-ui;letter-spacing:.06em}
#bw .fast19 .picture19,#bw .news19 .picture19{flex:none;width:46px;height:46px}

@keyframes light19{50%{box-shadow:0 0 16px 3px #ffc149be;background:#fff3a3}}
@media(max-width:540px){#bw .gift19{width:calc(50% - 6px)}#bw .recBody19{gap:10px}#bw .recActions19 button{font-size:13px}}
@media(prefers-reduced-motion:reduce){#bw [data-feature] .new19{animation:none}}`;
// A purchase can be a service or a consumable as well as a wearable.
export function pictogram(row,host){
 if(row.vault){
  const pic=el("img","");pic.alt=row.name;pic.style.cssText="width:100%;height:100%;object-fit:contain";
  pic.src="vault-opening/safe"+(row.vault.startsWith("premium")?"-premium":"")+".webp";
  host.replaceChildren(pic);return
 }
 const asset=k=>{try{return globalThis.BWBag?.icon19?.(k)}catch{return ''}};
 let ico=row.art&&asset(row.art);
 const pic=el('canvas','');pic.width=pic.height=176;host.replaceChildren(pic);
 const c=pic.getContext('2d');c.textAlign='center';c.textBaseline='middle';
 const shape=row.symbol||(/dog|treat|collar|bowl|paw/i.test(row.name)?'🐾':/drink|fizz|tea|punch|bar/i.test(row.name)?'🥤':/rod|bait|lure/i.test(row.name)?'🎣':/house|cottage/i.test(row.name)?'🏠':/vault/i.test(row.name)?'🔐':'🎟️');
 pic.setAttribute('aria-label',row.name);
 c.font='108px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",system-ui';
 const mark=c.measureText(shape),fallback=c.measureText('\u{10ffff}');
 if(mark.width===fallback.width&&mark.actualBoundingBoxAscent===fallback.actualBoundingBoxAscent){
  // A missing emoji font must never leave the receipt with a tofu box.
  c.save();c.translate(88,88);c.rotate(-.17);c.fillStyle='#59e1ce';
  c.beginPath();c.roundRect(-57,-10,114,75,10);c.fill();
  c.fillStyle='#a6fcf0';c.fillRect(-65,-30,130,26);c.fillStyle='#ffce63';c.fillRect(-10,-30,20,95);
  c.strokeStyle='#ffce63';c.lineWidth=10;
  for(const side of [-1,1]){c.beginPath();c.ellipse(side*20,-44,23,12,side*-.6,0,Math.PI*2);c.stroke()}
  c.restore();
  if(!ico&&shape==='🎟️')ico=asset('ticket')
 }else{c.fillStyle='#ffde88';c.fillText(shape,88,90)}
 if(ico){
  const img=el('img','');img.alt=row.name;img.onload=()=>host.replaceChildren(img);img.src=ico
 }
}
export function receipts19({meId,signal,root,audio,notice,renderCards,view,equip,colorName}){
 const host=root.closest('#bw')||root,tag='bw.purchases19.'+meId;
 function read(){try{return JSON.parse(localStorage.getItem(tag))||{}}catch{return {}}}
 let {pending=[],seen=[]}=read(),active=null,fast=null,street=[],queue=[],observer;
 const key=i=>i.sku+':'+(i.original44||i.color);
 const save=()=>{try{localStorage.setItem(tag,JSON.stringify({pending,seen:seen.slice(-180)}))}catch{}};
 const newCount=shop=>street.filter(r=>r.shop===shop&&r.unread&&(!r.until||r.until>Date.now())).length;
 function paint(){
  for(const [id,n] of [['edit6',newCount('city')],['dogs',newCount('paws')],['bag',newCount('city')+newCount('paws')+pending.reduce((n,r)=>n+(r.vault?Number(r.qty)||1:1),0)]]){
   const target=host.querySelector('[data-feature="'+id+'"]');if(!target)continue;
   let badge=target.querySelector('.new19');
   if(!n){badge?.remove();target.removeAttribute('aria-description');continue}
   if(!badge){badge=el('i','new19');target.append(badge)}
   badge.textContent='NEW '+n;target.setAttribute('aria-description',n+' new purchases')
  }
 }
 const style=el('style','',css);host.append(style);
 function sound(valid){try{audio?.unlock148?.(valid)}catch{}}
 // Short confirmations for timed services leave both sticks and the camera live.
 function banner(r){
  fast?.remove();const v=fast=el('div','fast19'),img=el('div','picture19'),a=el('div','');
  pictogram(r,img);a.append(el('strong','','Purchase complete!'),document.createTextNode(r.name+' · '+r.detail));
  v.append(img,a);v.role='status';host.append(v);shower(v,50,'blast19');sound(()=>v.isConnected);setTimeout(()=>v.remove(),3200)
 }
 // Keep the visual receipt independent of accessory and menu callbacks.
 function safely(fn){try{fn()}catch(e){console.warn('Checkout presentation',e?.message)}}
 function show(receipt){
  if(signal.aborted)return;
  if(active||document.hidden){queue.push(receipt);return}
  const {shop,rows,total,detail,after}=receipt;
  const dlg=el('dialog','receipt19'),body=el('div','recBody19'),top=el('div',''),tiles=el('div','gifts19'),actions=el('div','recActions19');
  const first=rows[0],streetSale=!!shop,prior=document.activeElement;
  const cash=receipt.cash26===true;
  if(cash)dlg.classList.add('cash26');
  const rich=cash||total>=10000||rows.length>3;
  if(rich)dlg.classList.add('rich20');
  const heading=el('h2','','PURCHASE COMPLETE!');
  dlg.setAttribute('aria-label','Purchase complete');dlg.append(body);
  top.append(el('small','',cash?'✦  THANK YOU!  ✦':'✦  Congrats!  ✦'),heading,el('div','recDetail19',detail||rows.length+(rows.length===1?' item':' items')+'  •  '+Number(total).toLocaleString('en-US')+' tickets'));
  const fitNote=first.vault&&window.bw70?.vaultNote(first.vault);
  if(fitNote)top.append(el("div","recDetail19",fitNote));
  const btn=(target,text,go,c='')=>{const x=el('button',c,text);x.type='button';x.onclick=go;target.append(x);return x};
  const status=el('div','recDetail19');status.role='status';status.hidden=true;
  const pics=[];
  for(const r of rows){
   const g=el('div','gift19'),image=el('div','picture19');
   g.append(image,el('b','',r.name));tiles.append(g);
   if(!streetSale){safely(()=>pictogram(r,image));continue}
   const shade=el('span',''),dot=el('i','shade19');dot.style.backgroundColor=r.color;
   shade.append(dot,document.createTextNode(colorName(r.color)));g.append(shade);pics.push([r,image]);
   if(window.bw70?.blocked(r)){g.append(el('span','bw70note',window.bw70.notice));continue}
   if(r.trail37==='tent'){g.append(el('span','','Place outdoors from Animal'));continue}
   if(r.slot==='groom'){g.append(el('span','','30 min service'));continue}
   const b=btn(g,'Equip Now',async()=>{
    // Send immediately. Serialize changes to avoid races between different
    // colors of one slot, without holding the frame for the next rig.
    if(tiles.ariaBusy==='true'||signal.aborted)return;
    tiles.ariaBusy='true';status.hidden=true;b.textContent='Equipping…';
    const controls=[...tiles.querySelectorAll('button')],previous=controls.map(x=>x.disabled);
    controls.forEach(x=>x.disabled=true);
    try{
     const list=await equip(r,true);
     if(signal.aborted||!dlg.isConnected)return;
     for(const x of controls){const used=list.some(t=>key(t)===x.dataset.key&&t.worn);x.textContent=used?'Equipped ✓':'Equip Now';x.disabled=used}
    }catch(e){
     b.textContent='Equip Now';controls.forEach((x,i)=>x.disabled=previous[i]);status.hidden=false;status.textContent=e.message
    }finally{tiles.ariaBusy='false'}
   });
   b.dataset.key=key(r);b.setAttribute('aria-label','Equip Now · '+r.name);
  }
  let acknowledged=false;
  function mark(){
   if(acknowledged||signal.aborted||document.hidden||!dlg.open||!dlg.isConnected||!dlg.getClientRects().length)return;
   acknowledged=true;
   safely(()=>receipt.presented?.())
  }
  function close(inspect=false,openNow=false){
   if(active!==cancel)return;
   mark();active=null;dlg.close?.();dlg.remove();
   if(signal.aborted)return;
   safely(()=>globalThis.BWBag?.hold19?.(false));
   if(openNow)safely(()=>globalThis.bwVaults21.open(first.vault));
   else if(inspect&&cash&&first.art==='ticket')safely(()=>BWK._.S?.welcome6?.wallet());
   else if(inspect&&first.vault)safely(()=>globalThis.BWBag.view19("Vaults",first.vault));
   else if(inspect&&(board||gadget))safely(()=>globalThis.BWBag.view19('All',null,
    [...pending.filter(r=>r.art===first.art),...pending.filter(r=>r.art!==first.art)].map(r=>({...r}))));
   else if(inspect)safely(()=>shop&&shop!=='bag'?view(shop):globalThis.BWBag.view19('Gear'));
   else if(prior?.isConnected)safely(()=>prior.focus({preventScroll:true}));
   safely(()=>after?.(inspect));drain()
  }
  function cancel(){close()}
  const board=first.art==='tydal-sovereign';
  const gadget=!board&&globalThis.BWTech42?.item(first.art);
  const direct=gadget?btn(actions,'Equip now',()=>{close();if(typeof BWK!=="undefined")BWK._?.S?.win?.close();globalThis.BWTech42?.equip(first.art)},'view19'):board?btn(actions,'Ride now',()=>{close();globalThis.BWBag?.ride29?.()},'view19'):
   first.vault&&btn(actions,'Open Vault',()=>close(false,true),'view19');
  const more=btn(actions,cash&&first.art==='ticket'?'View Wallet':'View in Inventory',()=>close(true),direct?'':'view19');
  btn(actions,direct?'Save for Later':'Continue',cancel).setAttribute('aria-label','Close');
  body.append(top,tiles,status,actions);dlg.oncancel=e=>{e.preventDefault();cancel()};dlg.onkeydown=e=>e.stopPropagation();
  active=cancel;host.append(dlg);
  safely(()=>globalThis.BWBag?.hold19?.(true));
  try{dlg.showModal()}catch{dlg.open=true}
  safely(()=>(direct||more).focus({preventScroll:true}));
  safely(()=>shower(dlg,cash?300:rich?192:118,'blast19'));
  const valid=()=>dlg.isConnected&&!signal.aborted;
  if(cash&&audio?.thanks26)safely(()=>audio.thanks26(valid));else sound(valid);
  if(pics.length)safely(()=>renderCards(pics));
  // A hidden tab or a navigation before the first paint is not a presentation.
  let start;
  function visible(t){
   if(acknowledged||signal.aborted||!dlg.isConnected)return;
   if(document.hidden||!dlg.getClientRects().length)start=undefined;
   else if(t-(start??=t)>=550)mark();
   if(!acknowledged)requestAnimationFrame(visible)
  }
  requestAnimationFrame(visible)
 }
 function drain(){
  if(!active&&!document.hidden&&queue.length)show(queue.shift())
 }
 function record(order){
  if(signal.aborted||!order)return;
  const {id,shop,rows,quick}=order;
  // A street receipt can be outstanding on the server even if an older
  // client saved a local ID before rendering its dialog.
  if(!rows?.length||!shop&&id&&seen.includes(id))return;
  if(!shop&&id){seen.push(id);seen=seen.slice(-180)}
  if(shop){
   for(const row of rows){street=street.filter(i=>key(i)!==key(row));street.push({...row,unread:true})}
  }else {
   const group=crypto.randomUUID();
   pending.unshift(...rows.map(({name,art,symbol,detail,vault,qty})=>({name,art,symbol,vault,qty,detail:detail||order.detail,ref:crypto.randomUUID(),group,cash26:order.cash26===true,show20:!quick})));
   if(!quick)order={...order,presented:()=>finishGroup(group)}
  }
  save();safely(paint);quick?banner(rows[0]):show(order)
 }
 function finishGroup(group){
  for(const row of pending)if(row.group===group)row.show20=false;
  save()
 }
 const missed=[...new Set(pending.filter(r=>r.show20).map(r=>r.group))].reverse();
 function resume(){
  while(missed.length){
   const group=missed.shift(),rows=pending.filter(r=>r.group===group);
   if(rows.length)show({rows,cash26:rows[0].cash26,detail:rows[0].detail||'Saved to your account',presented:()=>finishGroup(group)})
  }
 }
 document.addEventListener('visibilitychange',drain,{signal});
 // Never clear unseen purchases behind an overlay or in a closed visit.
 // Direct intent is immediate. Briefly scrolling past a row is not a read.
 function watch39(live,mark){
  const pending=new Map();
  function clear(node){
   clearTimeout(pending.get(node));pending.set(node,0)
  }
  function stop(node){
   clearTimeout(pending.get(node));pending.delete(node);io?.unobserve(node);
   for(const name of events)node.removeEventListener(name,interact,true)
  }
  function read(node){
   if(!pending.has(node)||signal.aborted||document.hidden||active||!node.isConnected||!live(node)||document.querySelector('dialog.receipt19[open]'))return;
   stop(node);node.classList.remove('fresh23','unread24','fresh24');
   node.querySelector('.new19,.new24')?.remove();
   mark(node)
  }
  const events=['pointerenter','pointerdown','focusin','click'];
  function interact(e){
   if(e.type==='pointerenter'&&e.target!==e.currentTarget)return;
   read(e.currentTarget)
  }
  const io=typeof IntersectionObserver==='function'&&new IntersectionObserver(entries=>{
   for(const e of entries){
    const n=e.target;
    if(!pending.has(n))continue;
    clear(n);
    if(e.isIntersecting&&e.intersectionRatio>=.55)pending.set(n,setTimeout(()=>read(n),1500))
   }
  },{threshold:.55})||null;
  return {observe(node){
   if(signal.aborted||pending.has(node))return;
   pending.set(node,0);io?.observe(node);
   for(const name of events)node.addEventListener(name,interact,true)
  },disconnect(){for(const node of pending.keys())stop(node);io?.disconnect()}}
 }
 function bag(node,include=()=>true){
  if(!pending.some(r=>!r.vault&&include(r))||!node)return;
  const box=el('div','');box.style.gridColumn='1/-1';
  box.append(el('b','','New purchases'));
  const io=watch39(node=>box.contains(node),node=>{
   viewed([node.dataset.ref]);node.removeAttribute('aria-label')
  });
  observer?.disconnect();observer=io;
  for(const r of pending){
   if(r.vault||!include(r))continue;
   const item=el('div','news19 fresh23'),img=el('div','picture19'),text=el('div','');
   item.tabIndex=0;item.dataset.ref=r.ref;text.append(el('strong','',r.name),el('small','',r.detail||'Purchased'));pictogram(r,img);
   item.append(img,text);box.append(item);io.observe(item)
  }
  node.append(box);
  const first=box.querySelector('.news19');
  if(first){first.setAttribute('aria-label','New purchase · '+first.innerText)}
 }
 function seenVault(kind){
  if(signal.aborted||!kind)return;
  const before=pending.length;
  pending=pending.filter(r=>r.vault!==kind);
  if(before!==pending.length){save();paint()}
 }
 // Resolve from this account's live unread state, independent of badge DOM timing.
 function inspect(id){
  if(id==='bag'&&pending.length&&globalThis.BWBag){
   globalThis.BWBag.open({tab:'Items',fresh:pending.map(r=>({...r}))});
   return true
  }
  return false
 }
 function viewed(refs){
  if(signal.aborted||!refs.length)return;
  pending=pending.filter(r=>!refs.includes(r.ref));save();paint()
 }
 const api={record,bag,paint,watch39,seenVault,newCount,resume,inspect,viewed,unread43:()=>pending.map(r=>({...r})),stopBag43:()=>{observer?.disconnect();observer=null},update:rows=>{street=rows;paint()}};
 globalThis.bwReceipts19=api;
 signal.addEventListener('abort',()=>{active?.();observer?.disconnect();style.remove();fast?.remove();queue=[];if(globalThis.bwReceipts19===api)delete globalThis.bwReceipts19},{once:true});
 return api
}
