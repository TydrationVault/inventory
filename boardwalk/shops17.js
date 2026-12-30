import {staff32} from './staff32.js';
import {person,dispose} from './person.js?v=18cdd21ccb';
import * as T from './three.js?v=18a1fb25';
import {stores,products,desks,entry,mirrors,extras} from './store-layout6817.js';
import {storesArt} from './store-art17.js';
import {inspect19,palette19,cards19,colorName} from './inspect19.js';
import {receipts19} from './receipt19.js';
import {BWPad} from './pad.js?v=430d7eecf9';
const money=n=>Number(n).toLocaleString('en-US')+' tickets';
const style=`
#bw .boutique17 .bw-card{width:min(96vw,540px);max-width:540px;background:linear-gradient(145deg,#113553,#091932);color:#efffff;border:1px solid #408ca7}
#bw .boutique17 .bw-scroll{padding:14px;overflow-y:auto;overscroll-behavior:contain}
#bw .boutique17 .s17{display:grid;gap:12px;font:500 14px/1.45 system-ui;color:#d4eaf4;text-align:left}
#bw .s17 :is(h3,p,figure){margin:0}
#bw .s17 h3{color:white;font:bold 22px/1.16 system-ui}
#bw .s17 button,#bw .s17 input{font:700 14px system-ui;border-radius:11px;min-height:43px;border:1px solid #5685a2;background:#0d2943;color:#fff;cursor:pointer;box-sizing:border-box;min-width:0;padding:8px;touch-action:manipulation}
#bw .s17 button:focus-visible,#bw .s17 input:focus-visible{outline:3px solid #94ffdf;outline-offset:2px}
#bw .s17 button:hover{border-color:#91ffff}
#bw .s17 button:disabled{opacity:.62;cursor:default}
#bw .s17 button.gold{background:linear-gradient(#ffe297,#ffbd4a);color:#0d2541;border-color:#ffedb2}
#bw .s17 button.active{background:#8aebdc;color:#0b2840}
#bw .s17 .strip{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
#bw .s17 .strip>button{flex:auto}
#bw .s17 .price{font-size:17px;color:#ffdd8c}
#bw .s17 .swatches{display:grid;grid-template-columns:repeat(6,1fr);gap:6px}
#bw .s17 .swatches button{min-height:35px;border:2px solid #ffffff36;box-shadow:inset 0 -5px #08173222}
#bw .s17 .swatches button[aria-pressed=true]{box-shadow:0 0 0 2px white,inset 0 0 0 2px #08243e}
#bw .s17 .tone{display:grid;grid-template-columns:58px 1fr;gap:8px}
#bw .s17 .tone input[type=text]{font:600 16px monospace;letter-spacing:.1em}
#bw .s17 .tone input[type=color]{padding:3px;width:100%}
#bw .s17 .turntable{position:relative;height:clamp(154px,28svh,282px);background:radial-gradient(ellipse at 50% 30%,#547692,#263f62 58%,#132d49);border-radius:16px;overflow:hidden;border:1px solid #89ddff42}
#bw .s17 .turntable canvas{width:100%;height:100%;touch-action:none}
#bw .s17 .turntable button{position:absolute;bottom:9px;right:10px;padding:6px 14px;min-height:38px}
#bw .s17 .card17{display:grid;align-items:center;grid-template-columns:34px 1fr auto;gap:10px;padding:9px;border-radius:13px;background:#173856;border:1px solid #5886ac59}
#bw .card17 i{background:var(--dye);width:30px;height:30px;border:1px solid #fff6;border-radius:50%;box-shadow:inset 0 -6px #02192a22}
#bw .card17 b{color:white;font-size:15px}
#bw .card17 small{display:block;color:#ade9ee}
#bw .s17 .items17{display:grid;gap:7px;max-height:48svh;overflow:auto;overscroll-behavior:contain;scroll-padding:7px;padding:4px}
#bw .shopHint17{position:absolute;bottom:26%;left:50%;transform:translateX(-50%);z-index:38;background:linear-gradient(#ffe492,#ffbf43);color:#102945;border:1px solid #fff0bd;box-shadow:0 3px 20px #06153160;padding:12px 17px;border-radius:15px;font:850 15px/1.2 system-ui;max-width:82%;width:max-content;cursor:pointer;pointer-events:auto;touch-action:manipulation}
#bw .shopHint17[hidden],#bw:has(.bw-win) .shopHint17,#bw:has(.shopHint17:not([hidden])) .bw-use{display:none!important}
#bw .s17 [role=status]{font-weight:600;color:#ffce8c}
#bw .s17 [role=status]:empty{display:none}
@media(max-height:690px){#bw .s17 .turntable{height:132px}#bw .boutique17 .s17{gap:7px}#bw .s17 .swatches button{min-height:30px}}
#bw .s17 .turntable{isolation:isolate;background:radial-gradient(ellipse at 46% 30%,#6b9caa,#244967 64%,#173451);height:clamp(201px,35svh,320px)}
#bw .s17 .stageMsg19{position:absolute;top:42%;left:6%;width:88%;text-align:center;pointer-events:none;color:#ffffff}
#bw .s17 .zoom19{position:absolute;display:grid;gap:6px;right:9px;bottom:10px}
#bw .s17 .zoom19 button{position:static;width:49px;padding:4px;min-height:39px;font-size:18px;border-color:#94c4dc75;background:#081c35cb}
#bw .s17 .zoom19 button:nth-child(2){font-size:13px}
#bw .s17 .choice19{display:grid;gap:10px}
#bw .s17 .wheel19{flex:none;position:relative;width:107px;aspect-ratio:1;border-radius:50%;cursor:crosshair;box-shadow:0 0 0 3px #fff3;touch-action:none;background:radial-gradient(closest-side,white,transparent),conic-gradient(from 90deg,red,yellow,lime,cyan,blue,magenta,red)}
#bw .s17 .wheel19:before{content:'';position:absolute;inset:0;border-radius:50%;background:#000;opacity:var(--shade)}
#bw .s17 .wheel19 i{position:absolute;display:block;width:12px;height:12px;border:2px solid #fff;transform:translate(-50%,-50%);border-radius:50%;box-shadow:0 0 0 1.5px #102334;pointer-events:none}
#bw .s17 .hsv19{display:flex;align-items:center;gap:20px;padding:6px;background:#031c2f61;border-radius:15px}
#bw .s17 .rgb19{flex:1;min-width:0}
#bw .s17 .rgb19 label{display:grid;gap:7px;grid-template-columns:12px 1fr 30px;align-items:center;height:36px;font-weight:800;font-size:13px}
#bw .s17 .rgb19 input{min-height:30px;min-width:0;width:100%;height:30px;padding:0;cursor:ew-resize;margin:0;touch-action:none}
#bw .s17 .rgb19 output{text-align:right;font-variant-numeric:tabular-nums}
#bw .s17 .dyeName19{display:flex;align-items:center;gap:6px;color:white}
#bw .s17 .dyeName19:before{content:'';width:15px;height:15px;background:var(--selected);border-radius:50%;border:1px solid #bbedf4}
#bw .s17 .inspectBar19{font-size:12px;color:#a7d4e6}
#bw .s17 .add19{display:grid;grid-template-columns:auto 1fr;gap:8px}
#bw .s17 .add19 button{min-height:48px}
#bw .s17 .add19 .gold{font-size:16px}
#bw .s17 .section19{font:800 12px system-ui;text-transform:uppercase;letter-spacing:.08em;color:#86eddf;padding:9px 0 3px}
#bw .s17 .card17{grid-template-columns:31px minmax(0,1fr) auto}
#bw .s17 .card17 button{max-width:125px}
#bw .s17 .card17 .new19{margin-left:6px}
#bw .s17 progress{width:100%;height:10px;accent-color:#6ae7db;display:block;margin-top:5px}
#bw .s17 .timer19{font-variant-numeric:tabular-nums;color:#ffd16e;font-weight:800}
#bw .receipt19 .dyeFallback19{height:45px;width:45px;border-radius:50%;box-shadow:inset 0 -8px 8px #00142644}
#bw .s17 .try19{position:absolute;left:8px;right:auto;bottom:9px;max-width:58%;z-index:2;font-size:14px;color:#082a3b;background:#95f0dc}
#bw .s17 .try19[aria-pressed=true]{background:#ffd87b}
#bw .s17 .cartNote19{font-size:13px;color:#aceedc;display:flex;align-items:center;gap:5px}
#bw .s17 .cartNote19 button{margin-left:auto;min-height:34px;padding:5px 12px}
#bw .s17 .card17 .strip{max-width:154px;gap:5px}
#bw .s17 .section19:first-child{padding-top:0}
@media(min-width:740px){
 #bw .boutique17:has(.inspect19) .bw-card{width:min(92vw,808px);max-width:808px}
 #bw .s17.inspect19{display:grid;grid-template-columns:minmax(0,1.04fr) minmax(0,1fr);grid-template-rows:auto auto 1fr auto auto auto;gap:12px 20px;padding:4px}
 #bw .s17.inspect19 .turntable{grid-column:1;grid-row:1/7;height:auto;min-height:min(49svh,390px)}
 #bw .s17.inspect19>:not(.turntable){grid-column:2}
 #bw .s17 .swatches button{min-height:40px}
}
@media(max-width:539px){
 #bw .boutique17 .bw-scroll{padding:10px}
 #bw .s17 .card17{gap:6px;padding:8px;grid-template-columns:24px 1fr auto}
 #bw .s17 .card17 i{width:21px;height:21px}
 #bw .s17 .card17 button{font-size:13px;padding:7px;max-width:97px}
 #bw .s17 .card17 .strip{max-width:83px}
 #bw .s17 .card17 b{font-size:14px}
 #bw .s17 .turntable{height:clamp(165px,27svh,226px)}
 #bw .s17 .wheel19{width:clamp(78px,26vw,101px)}
 #bw .s17 .hsv19{gap:13px}
 #bw .s17 .rgb19 label{height:32px}
 #bw .s17 .price{font-size:15px}
 #bw .s17 .choice19,#bw .s17.inspect19{gap:8px}
 #bw .s17 h3{font-size:19px}
 #bw .s17 .add19{position:sticky;bottom:-10px;background:#0d2840;padding:5px 0}
}

#bw .boutique17:has(.catalog26) .bw-card{width:min(96vw,878px);max-width:878px}
#bw .s17.catalog26{grid-template-columns:minmax(0,1fr);gap:10px}
#bw .catalog26 .switch26{display:grid;gap:6px;grid-template-columns:repeat(6,minmax(0,1fr))}
#bw .catalog26 .switch26 button{font-size:13px;padding:6px;line-height:1.15;min-height:40px}
#bw .catalog26 .rack26{display:grid;max-height:min(56svh,570px);grid-template-columns:repeat(4,minmax(0,1fr));overflow:auto;overscroll-behavior:contain;grid-auto-rows:max-content;gap:9px;padding:5px;scroll-padding:6px;align-content:start}
#bw .catalog26 .rack26 button{display:flex;flex-direction:column;align-items:stretch;text-align:left;gap:5px;padding:5px 5px 9px;background:linear-gradient(#214461,#102844);border-color:#42617b;transition:background .16s,border-color .16s}
#bw .catalog26 .rack26 button:is(:hover,:focus-visible){border-color:#80f6d7;background:#18575f}
#bw .catalog26 .rack26 button b{padding:3px 4px;line-height:1.23}
#bw .catalog26 .rack26 small{padding:0 4px;color:#ffdb84;margin-top:auto;font-size:13px}
#bw .catalog26 figure{background:radial-gradient(ellipse at 50% 60%,#497490,#213d61 86%);width:100%;flex:none;aspect-ratio:304/276;display:grid;place-items:center;overflow:hidden;border-radius:8px}
#bw .catalog26 figure i{width:28px;height:28px;border-radius:50%}
#bw .catalog26 canvas,#bw .s17 .photo26 canvas{width:100%;display:block}
#bw .s17 .card17:has(.photo26){grid-template-columns:55px minmax(0,1fr) auto}
#bw .s17 .photo26{aspect-ratio:304/276;background:#244764;border-radius:7px;display:grid;place-items:center}
#bw .s17 .cartNote19 button.browse26{margin-left:0}
#bw .s17 .cartNote19:has(.browse26){flex-wrap:wrap;justify-content:space-between}
#bw .s17 .cartNote19:has(.browse26) button{padding:4px 7px}
#bw .catalog26 .browseFoot26{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:8px;color:#a5efdf;font-weight:700}
#bw .catalog26 input{width:100%;max-width:100%;font-size:16px;background:#081d33;cursor:text}
#bw .catalog26 input::placeholder{color:#b3d0e4}
@media(max-width:700px){
 #bw .catalog26 .rack26{grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;max-height:49svh}
 #bw .catalog26 .switch26{grid-template-columns:repeat(3,minmax(0,1fr))}
 #bw .catalog26 .switch26 button{font-size:12px;min-height:34px}
 #bw .s17 .card17:has(.photo26){grid-template-columns:39px minmax(0,1fr) auto}
}
@media(max-height:590px){#bw .catalog26 .switch26{grid-template-columns:repeat(6,minmax(0,1fr))}#bw .catalog26 .rack26{max-height:46svh}#bw .catalog26 .switch26 button{min-height:30px}}

`;
const stock=[...products,...extras,...mirrors,...desks];
const desc={leash:'Deploy the lead from Salty Paws gear to walk your dog. It reels in for Fetch and rides.',toy:'Equip in Salty Paws gear, then throw it for your dog to retrieve.',groom:'A 30-minute service for your active dog. The color applies to the grooming finish.',back:'Replaces your cape while worn. Remove the pack to restore it.',set:'A matching outfit with coordinated headwear, top, bottom and footwear.',bed:'A place for your dog to settle.',treat:'A reusable treat pouch for your dog.'};
const sections26={
 head:'Hats',accessory:'Neck & leis',top:'Shirts',tank:'Tank tops',outer:'Hoodies & jackets',back:'Backpacks',
 shorts:'Shorts',pants:'Pants',skirts:'Skirts',dresses:'Dresses',shoes:'Shoes & sandals',set:'Outfit sets'
};
const department26=p=>p.area26||({hoodie:'outer',jacket:'outer',tank:'tank',skirt:'skirts',jeans:'pants',shorts:'shorts'}[p.sku])||
 ({glasses:'accessory',hat:'head'}[p.slot])||p.slot;
const designs26=Object.values(entry).filter(i=>i.shop==='city');
function make(tag,text,cls=''){
 const el=document.createElement(tag);el.className=cls;if(text!=null)el.textContent=text;return el
}
function button(text,cb,cls=''){const b=make('button',text,cls);b.type='button';b.onclick=cb;return b}
function strip(...nodes){const line=make('div',null,'strip');line.append(...nodes);return line}
export function shops17(o){
 const {scene,cam,canvas,root,signal,player,m,meId,others,attach,openWin,notice,send,ready,rpc}=o;
 const kit=scene[Symbol.for('boardwalk.shoreKit')],doors=storesArt(o),data=new Map(),pending=new Set(),revision=new Map(),loading=new Set();
 const css=make('style',style),hint=button('',()=>ask(),'shopHint17');hint.hidden=true;root.append(css,hint);
 const carts={paws:[],city:[]},orders={},tokens={},empty=[];
 let open=null,clock=0,refresh=0,lastHint='',press=null;
 const feedback=receipts19({...o,equip,colorName,view:shop=>{if(shop==='bag'){globalThis.BWBag?.view19?.();return}inventory(shop)},renderCards:pics=>cards19(kit,pics)});
 const memory='bw.shop19.pending.'+meId+'.';
 const saveOrder=(shop,id)=>{try{if(id)localStorage.setItem(memory+shop,id);else localStorage.removeItem(memory+shop)}catch{}};
 // The payment and the receipt have separate lifetimes. Never resubmit a cart
 // to restore a celebration. Only the authenticated server can return a sale.
 const shown=new Set(),acknowledging=new Set();
 let spaPending=null,refreshBrowser=null,nextInbox=0,checking=false;
 async function presented(id){
  if(signal.aborted||acknowledging.has(id))return;
  acknowledging.add(id);
  try{
   const {error}=await rpc('bw_presented20',{p_request:id});
   if(error)throw error;
   if(!signal.aborted)shown.delete(id)
  }catch{
   if(!signal.aborted)setTimeout(()=>{if(!signal.aborted)nextInbox=0},8000)
  }finally{acknowledging.delete(id)}
 }
 const delivered=new Set();
 function success(shop,id,items,total,replay=false){
  if(signal.aborted||delivered.has(id))return;
  const paid=items.map(i=>({...i}));
  const current=tokens[shop]===id;
  if(current){
   carts[shop]=[];delete tokens[shop];
   try{if(open?.el?.isConnected)open.close()}catch{}
  }
  const spa=!replay&&paid.find(x=>x.slot==='groom');
  delivered.add(id);
  feedback.record({shop,id,total,rows:paid,presented:()=>{shown.add(id);presented(id)},after:inspect=>{
   if(!spa||signal.aborted)return;
   if(inspect&&open?.el?.isConnected)spaPending=spa;
   else o.town?.dogs?.groom19?.(spa)
  }});
  try{if(localStorage.getItem(memory+shop)===id)saveOrder(shop,null)}catch{}
  invalid(meId);pending.add(meId);
  load([meId]).then(()=>{if(!signal.aborted&&pending.has(meId))refresh=0});
 }
 function restore(r){
  if(signal.aborted||!r?.ok||!r.id||!Object.hasOwn(stores,r.shop)||!r.cart?.length||!Number.isInteger(r.paid)||r.paid<=0)return false;
  const {id,shop}=r;
  if(delivered.has(id)){
   if(shown.has(id))presented(id);
   return true
  }
  const paid=r.cart.map(i=>({...entry[i.sku],color:i.color}));
  if(paid.some(i=>i.shop!==shop||!/^#[a-f0-9]{6}$/i.test(i.color)))return false;
  // Use the historical paid total even if a catalog price has changed.
  if(orders[shop]?.id===id)orders[shop].done(r);
  else success(shop,id,paid,r.paid,tokens[shop]!==id);
  return true
 }
 async function recover(shop,id){
  if(!id||signal.aborted)return false;
  try{
   const {data:r}=await rpc('bw_shop19_status',{p_request:id});
   return r?.shop===shop&&r.id===id&&restore(r)
  }catch{return false}
 }
 async function reconcile(){
  if(checking||signal.aborted)return;
  checking=true;nextInbox=Infinity;feedback.resume();
  try{
   const {data:receipts,error}=await rpc('bw_receipts20',{});
   if(signal.aborted)return;
   if(error||!Array.isArray(receipts))throw Error('No receipt list');
   if(!ready()||document.hidden){nextInbox=clock+1;return}
   for(const r of receipts)restore(r);
   if(receipts.length>=16)nextInbox=clock+10
  }catch{nextInbox=clock+45}
  finally{checking=false}
 }
 const recheck=()=>{nextInbox=0};
 window.addEventListener('online',recheck,{signal});
 window.addEventListener('pageshow',recheck,{signal});
 const expired=row=>row.until&&row.until<=Date.now();
 const rows=id=>(data.get(id)||empty).filter(r=>!expired(r));
 const gear=id=>data.get(id)?.filter(r=>r.worn&&!expired(r))||empty;
 function apply(id,list){
  const before=JSON.stringify(gear(id).filter(r=>r.shop==='city'));
  const next=list.filter(v=>v.uid===id&&Object.hasOwn(entry,v.sku)&&/^#[a-f0-9]{6}$/i.test(v.color)).map(v=>({...entry[v.sku],...v,color:v.color.toLowerCase()}));
  data.set(id,next);o.town?.dogs?.gear20?.(id);if(id===meId)feedback.update(next);
  if(before!==JSON.stringify(gear(id).filter(r=>r.shop==='city'))){
   const actor=id===meId?player:others.get(id);
   if(actor)attach(actor,{}).catch(()=>{})
  }
  if(id===meId)document.dispatchEvent(new CustomEvent('bw:store24'))
 }
 const invalid=id=>revision.set(id,(revision.get(id)||0)+1);
 async function load(ids){
  ids=ids.filter(id=>id&&id.length===36&&(!loading.has(id)));
  if(!ids.length)return;
  const versions=ids.map(id=>revision.get(id)||0);
  ids.forEach(id=>loading.add(id));
  try{
   const {data:result,error}=await rpc('bw_shop17_list',{p_people:ids});
   if(signal.aborted||error||!Array.isArray(result))return;
   ids.forEach((id,i)=>{
    if((revision.get(id)||0)!==versions[i]||id!==meId&&!others.has(id))return;
    apply(id,result);pending.delete(id);
    if(id===meId)refreshBrowser?.()
   })
  }catch{}finally{ids.forEach(id=>loading.delete(id))}
 }
 function sheet(shop,title,body,close){
  const w=openWin({title,cls:'boutique17',node:body,onClose:()=>{if(open===w)open=null;close?.();if(spaPending)queueMicrotask(()=>{if(!open&&spaPending&&!signal.aborted){o.town?.dogs?.groom19?.(spaPending);spaPending=null}})}});
  open=w;return w
 }
 function rowCard(row,subtitle,b,pics){
  const node=make('div',null,'card17'),i=make('i'),n=make('div');
  i.style.setProperty('--dye',row.color);n.append(make('b',row.name),make('small',subtitle));
  if(pics&&row.shop==='city'){
   const thumb=make('figure',null,'photo26');pics.push([row,thumb]);node.append(thumb)
  }else node.append(i);
  node.append(n,b);return node
 }
 function inside(shop){return Math.abs(m.x-stores[shop].x)<5.06&&m.z< -28.46&&m.z> -44.54&&Math.abs(m.y)<.4}
 function atDesk(shop){return inside(shop)&&Math.abs(m.x-stores[shop].x)<2.44&&m.z< -39.6&&m.z> -43.63}
 async function equip(row,on){
  const {data:d,error}=await rpc('bw_shop17_wear',{p_sku:row.sku,p_color:row.color,p_on:on});
  if(error||!d?.ok||!Array.isArray(d.items))throw Error(d?.message||d?.reason||'Could not save that change.');
  if(signal.aborted)return [];
  invalid(meId);pending.delete(meId);apply(meId,d.items);send({t:'shop17',op:'look'});return gear(meId)
 }
 const rowKey=i=>i.sku+':'+i.color;
 function inventory(shop='city'){
  const node=make('div',null,'s17'),list=make('div',null,'items17'),status=make('p');list.dataset.padScroll='';status.role='status';
  let observer,interval,flush,marks=[],checking=false,seek=true;
  function sendRead(){
   clearTimeout(flush);
   if(!marks.length)return;
   const p_items=marks.splice(0,64);
   if(marks.length)flush=setTimeout(sendRead,180);
   rpc('bw_shop19_seen',{p_items}).catch(()=>{})
  }
  const w=sheet(shop,'My purchases',node,()=>{refreshBrowser=null;observer?.disconnect();clearInterval(interval);sendRead()});if(!w)return;
  const shopBtn=k=>button(stores[k].name,()=>inventory(k),shop===k?'active':'');
  const paws=shopBtn('paws'),city=shopBtn('city');
  function counts(){
   for(const [b,k] of [[paws,'paws'],[city,'city']]){
    const n=feedback.newCount(k);b.textContent=stores[k].name+(n?' · '+n+' new':'')
   }
  }
  node.append(strip(paws,city),make('p',shop==='city'?'Choose a piece to wear over your saved outfit.':'Choose gear for your dog or equip a toy to play Fetch.'),list,status);
  if(inside(shop))node.append(button('View cart',()=>cart(shop)));
  function paint(){
   observer?.disconnect();clearInterval(interval);list.replaceChildren();counts();
   const timers=[],pics=[],ordered=rows(meId).filter(r=>r.shop===shop).sort((a,b)=>Number(!!b.unread)-Number(!!a.unread)||b.gained-a.gained);
   observer=new IntersectionObserver(changes=>{
    if(!list.isConnected||document.hidden||open!==w||document.querySelector('dialog.receipt19[open]'))return;
    for(const c of changes)if(c.isIntersecting&&c.intersectionRatio>=.55&&list.contains(c.target)){
     const row=ordered.find(t=>rowKey(t)===c.target.dataset.item);
     if(!row?.unread)continue;
     row.unread=false;observer.unobserve(c.target);marks.push({sku:row.sku,color:row.color,stamp:Math.floor(row.gained)});
     clearTimeout(flush);flush=setTimeout(sendRead,250);
     const current=rows(meId).find(x=>rowKey(x)===rowKey(row)&&x.gained===row.gained);
     if(current)current.unread=false;
     feedback.update(rows(meId));counts()
    }
   },{threshold:[.55]});
   const groups=shop==='city'?['unisex','female','male'].map(fit=>[
    {male:'Male fits',female:'Female fits',unisex:'Unisex'}[fit],
    ordered.filter(row=>(row.fit26||window.bwFits22?.fit('city',row.sku)||'unisex')===fit)
   ]):[
    ['Wearable Gear',ordered.filter(r=>!['toy','groom','bed','treat'].includes(r.slot))],
    ['Active Grooming Buffs',ordered.filter(r=>r.slot==='groom')],
    ['Equipable Toys',ordered.filter(r=>r.slot==='toy')],
    ['Supplies & beds',ordered.filter(r=>['treat','bed'].includes(r.slot))]];
   for(const [title,group] of groups){
    if(!group.length)continue;
    list.append(make('div',title,'section19'));
    for(const row of group){
     const toy=row.slot==='toy',treatment=row.slot==='groom';
     const b=treatment?make('span','','timer19'):button(row.slot==='leash'?(row.worn?'Stow leash':'Deploy leash'):toy?(row.worn?'Stow toy':'Equip in Hand'):(row.worn?'Take off':'Equip'),async()=>{
      if(checking)return;checking=true;b.disabled=true;status.textContent='Saving…';
      try{
       await equip(row,!row.worn);
       if(open===w){
        const offset=list.scrollTop;sendRead();paint();list.scrollTop=offset;
        list.querySelector('[data-item="'+rowKey(row)+'"] button')?.focus({preventScroll:true});
        status.textContent=row.name+(row.slot==='leash'?(row.worn?' stowed':' ready · Walk with your dog'):row.worn?' removed':toy?(row.sku==='rope'?' in hand · Choose Tug-of-War or Throw toy':' in hand · Click or choose Throw toy'):' equipped')
       }
      }catch(e){status.textContent=e.message}finally{b.disabled=false;checking=false}
     },row.worn?'active':'');
     if(!treatment)b.setAttribute('aria-label',b.textContent+' '+row.name+' '+colorName(row.color));
     const card=rowCard(row,colorName(row.color)+(treatment?' · Active':row.worn?toy?' · In hand':' · Equipped':''),b,pics);card.dataset.item=rowKey(row);
     if(treatment){
      const bar=make('progress');bar.max=1800000;bar.setAttribute('aria-label',row.name+' time remaining');
      card.querySelector('small').after(bar);timers.push([row.until,b,bar])
     }
     list.append(card);
     if(row.unread){card.classList.add('fresh23');card.querySelector('b').append(make('span','NEW','new19'));observer.observe(card)}
    }
   }
   if(pics.length)cards19(kit,pics);
   if(seek&&ordered[0]?.unread){
    const first=Array.from(list.querySelectorAll('.fresh23')).find(n=>n.dataset.item===rowKey(ordered[0]));
    if(first)requestAnimationFrame(()=>{
     if(!seek||open!==w||!list.contains(first))return;
     seek=false;first.scrollIntoView({block:'center',inline:'nearest'});
     const target=first.querySelector('button')||first;
     if(target===first)target.tabIndex=-1;
     target.focus({preventScroll:true})
    })
   }
   if(timers.length){
    const tick=()=>{for(const [until,b,bar] of timers){
     const remain=Math.max(0,until-Date.now()),t=Math.ceil(remain/1000);bar.value=remain;
     b.textContent=Math.floor(t/60)+':'+String(t%60).padStart(2,'0');
     if(!remain){feedback.update(rows(meId));paint();break}
    }};interval=setInterval(tick,1000);tick()
   }
   if(!list.children.length)list.append(make('p','Your purchases from '+stores[shop].name+' will appear here.'))
  }
  refreshBrowser=()=>{if(open===w&&!checking)paint()};
  if(data.has(meId)&&!pending.has(meId))paint();
  else{
   list.textContent='Checking your purchases…';
   pending.add(meId);
   load([meId]).then(()=>{if(open===w&&pending.has(meId)&&!loading.has(meId))list.textContent='Refreshing your purchases…'})
  }
 }
 // The physical display opens its original product. Browse the complete
 // collection from that product, a fitting room or the cashier.
 function browseButton(p){
  return button('Browse '+designs26.length+' styles',()=>catalog26(p?department26(p):'top'),'browse26 active')
 }
 function catalog26(area){
  const node=make('div',null,'s17 catalog26'),nav=make('div',null,'switch26'),rack=make('div',null,'rack26');
  const w=sheet('city','City N Surf',node);if(!w)return;
  const foot=make('div',null,'browseFoot26'),count=make('span'),search=make('input');
  foot.append(count,button('Cart ('+carts.city.length+')',()=>cart('city'),'gold'));
  search.type='search';search.placeholder='Search all '+designs26.length+' styles';search.setAttribute('aria-label',search.placeholder);
  rack.dataset.padScroll='';count.setAttribute('aria-live','polite');
  node.append(nav,search,rack,foot);
  function paint(){
   const query=search.value.trim().toLowerCase();
   for(const child of nav.children){
    const active=!query&&child.dataset.area===area;
    child.classList.toggle('active',active);child.setAttribute('aria-pressed',String(active))
   }
   const pics=[],items=designs26.filter(p=>query?(p.name+' '+sections26[department26(p)]).toLowerCase().includes(query):department26(p)===area);
   rack.replaceChildren();rack.scrollTop=0;
   for(const p of items){
    const tile=button('',()=>item(p)),preview=make('figure');
    const fit=p.fit26==='female'?' · Female fit':'';
    tile.dataset.sku=p.sku;tile.append(preview,make('b',p.name),make('small',money(p.price)+fit));
    rack.append(tile);pics.push([p,preview])
   }
   count.textContent=(query?'Matches':sections26[area])+' · '+items.length;
   if(pics.length)cards19(kit,pics);
   else rack.append(make('p','No matching styles.'))
  }
  for(const [key,label] of Object.entries(sections26)){
   const tab=button(label,()=>{area=key;search.value='';paint()});
   tab.dataset.area=key;nav.append(tab)
  }
  search.oninput=paint;paint()
 }
 function fittingRoom(){
  const node=make('div',null,'s17'),stage=make('figure',null,'turntable'),items=carts.city.slice();
  const help=make('p',items.length?'Preview the pieces in your cart together. The latest choice for each slot takes priority.':'See your current look here. Add a piece to your cart to try it on with your outfit.');
  let model,trying=!!items.length;
  const toggle=button('My outfit',()=>{trying=!trying;render()},'active');
  node.append(stage,help,strip(button('Close',()=>w.close()),browseButton(),button('My Character',()=>{w.close();window.BW6?.avatar()}),...(items.length?[toggle]:[])));
  const w=sheet('city','Fitting room',node,()=>model?.end());if(!w)return;
  model=inspect19(stage,kit,{shop:'city',mirror:true},o,()=>gear(meId));
  function render(){toggle.textContent=trying?'Show saved outfit':'Try on cart';model.dye('',true,trying?items:[])}
  render()
 }
 function item(p,previous){
  const shop=p.shop,items=carts[shop],node=make('div',null,'s17 inspect19'),info=make('p'),stage=make('figure',null,'turntable');
  const choice=make('div',null,'choice19'),premium=shop==='city'||p.price>=4000;
  let model,trying=false,current=p.color;
  info.role='status';
  const buy=button(previous?'Save color':'Add to Cart',()=>{
   const color=current;
   if(orders[shop]){info.textContent='Checkout in progress.';return}
   if(!/^#[a-f0-9]{6}$/.test(color))return;
   if(items.some(i=>i!==previous&&i.sku===p.sku&&i.color===color)||rows(meId).some(i=>i.sku===p.sku&&i.color===color)){
    info.textContent='That color is already yours or in the cart.';return
   }
   if(p.slot==='groom'&&rows(meId).some(t=>t.slot==='groom')){info.textContent='A treatment is active. Check its timer under My purchases.';return}
   if(!previous&&items.length>=16){info.textContent='The cart holds 16 items.';return}
   const row={...p,color};
   if(previous)items[items.indexOf(previous)]=row;
   else if(p.slot==='groom'&&items.some(i=>i.slot==='groom'))items[items.findIndex(i=>i.slot==='groom')]=row;
   else items.push(row);
   delete tokens[shop];
   if(previous)return cart(shop);
   w.close();notice(p.name+' added · '+items.length+' in cart · '+money(items.reduce((a,b)=>a+b.price,0))+' · Pay at the cashier')
  },'gold');
  const line=make('div',items.length+' in cart · '+money(items.reduce((a,b)=>a+b.price,0)),'cartNote19');
  if(shop==='city'){
   line.replaceChildren(browseButton(p));
   line.append(button('Cart ('+items.length+')',()=>cart(shop)))
  }else line.append(button('Cart',()=>cart(shop)));
  const actions=make('div',null,'add19');actions.append(button('Close',()=>previous?cart(shop):w.close()),buy);
  const hint=make('p',(p.area26==='dresses'?'A coordinated top and skirt worn together.':p.sku==='rope'?'Equip in hand for Tug-of-War or Fetch.':desc[p.slot]||'Choose a shade and pay at the cashier.')+' Drag to spin. Pinch, scroll or use the right stick to zoom.','inspectBar19');
  if(shop==='city'&&window.bwFits22)hint.prepend((p.fit26==='female'?'Female fit':window.bwFits22.label('city',p.sku))+' · ');
  node.append(strip(make('h3',p.name),make('b',money(p.price),'price')),stage,choice,hint,info,line,actions);
  const w=sheet(shop,stores[shop].name,node,()=>model?.end());if(!w)return;
  model=inspect19(stage,kit,p,o,()=>gear(meId));
  if(premium){
   const toggle=button('Try It On',()=>{
    trying=!trying;toggle.setAttribute('aria-pressed',String(trying));toggle.textContent=trying?'View item':'Try It On';model.dye(current,trying)
   },'try19');toggle.setAttribute('aria-pressed','false');stage.append(toggle)
  }
  palette19(choice,p,previous?.color||p.color,color=>{current=color;info.textContent='';model.dye(color,trying)})
 }
 function cart(shop){
  if(orders[shop])return notice('Checkout is still in progress.');
  const items=carts[shop],node=make('div',null,'s17'),list=make('div',null,'items17'),status=make('p');list.dataset.padScroll='';status.role='status';
  const w=sheet(shop,stores[shop].name+' · Cart',node);if(!w)return;
  const total=items.reduce((sum,row)=>sum+row.price,0);
  const pics=[];
  const remove=row=>{items.splice(items.indexOf(row),1);delete tokens[shop];cart(shop)};
  for(const row of items){
   const group=strip(button('Color',()=>item(row,row)),button('Remove',()=>remove(row)));
   list.append(rowCard(row,colorName(row.color)+' · '+money(row.price),group,pics))
  }
  if(pics.length)cards19(kit,pics);
  if(!items.length)list.append(make('p','Select a display to choose your color and add an item.'));
  const pay=button('Pay '+money(total),()=>{
   if(!atDesk(shop)||orders[shop]||!items.length)return;
   if(globalThis.BWActivities?.deny(shop,notice))return;
   const id=tokens[shop]??=crypto.randomUUID();
   const done=(msg)=>{
    if(orders[shop]?.id!==id)return;
    clearTimeout(orders[shop].check);clearTimeout(orders[shop].deadline);delete orders[shop];
    if(msg.ok){
     success(shop,id,items,total)
    }else{
     if(!msg.message||/confirm payment/i.test(msg.message))setTimeout(()=>{if(!signal.aborted)recover(shop,id)},1200);
     const text=msg.message||'Check your gear before retrying this cart.';
     if(open===w){status.textContent=text;pay.disabled=false;list.querySelectorAll('button').forEach(b=>b.disabled=false)}else notice(text)
    }
   };
   saveOrder(shop,id);
   orders[shop]={id,done,check:setTimeout(()=>recover(shop,id),2300),deadline:setTimeout(async()=>{
    if(!await Promise.race([recover(shop,id),new Promise(r=>setTimeout(()=>r(false),5000))]))done({})
   },15000)};
   status.textContent='Checking out…';pay.disabled=true;
   list.querySelectorAll('button').forEach(b=>b.disabled=true);
   if(!send({t:'shop17',op:'pay',shop,id,total,cart:items.map(({sku,color})=>({sku,color}))}))done({message:'Reconnect to check out.'})
  },'gold');
  pay.disabled=!items.length||!!orders[shop];
  node.append(list,status,strip(button('My gear',()=>inventory(shop)),atDesk(shop)&&items.length?pay:button('Keep shopping',()=>w.close(),'gold')));
  if(shop==='city')node.prepend(browseButton());
  if(!atDesk(shop)&&items.length)node.prepend(make('p','Walk to the cashier at the back to pay '+money(total)+'.'))
 }
 function show(p){
  if(!p||!inside(p.shop)||!ready())return false;
  if(globalThis.BWActivities?.deny(p.shop,notice))return true;
  if(orders[p.shop]){notice('Checkout is in progress.');return true}
  document.exitPointerLock?.();p.desk?cart(p.shop):p.mirror?fittingRoom():item(p);return true
 }
 function ask(){return show(find())}
 function find(){
  if(m.z> -28.46||!ready()||m.x> -31.92&&m.x< -29.3&&m.z> -40.6&&m.z< -37.45)return null;
  let best=null,d=Infinity;
  for(const p of stock){
   if(!inside(p.shop))continue;
   if(p.desk){if(atDesk(p.shop))return p;continue}
   const range=Math.hypot(m.x-p.x,m.z-p.z);
   if(range>=2.12)continue;
   const forward=((p.x-m.x)*(m.x-cam.position.x)+(p.z-m.z)*(m.z-cam.position.z))/(Math.max(.01,range)*Math.max(.01,Math.hypot(m.x-cam.position.x,m.z-cam.position.z)));
   const score=range-.77*forward;
   if(score<d){d=score;best=p}
  }
  return best
 }
 // Analytic hit test against padded display volumes in view space. Keep swipes for orbiting.
 function click(e){
  if(!press||press.id!==e.pointerId)return;
  const t=press;press=null;
  if(Math.hypot(e.clientX-t.x,e.clientY-t.y)>8||!ready())return;
  const rect=canvas.getBoundingClientRect(),locked=document.pointerLockElement===canvas;
  const u=locked?0:(e.clientX-rect.left)/rect.width*2-1,v=locked?0:1-(e.clientY-rect.top)/rect.height*2;
  const a=Math.tan(cam.fov*Math.PI/360),dir=new T.Vector3(u*a*cam.aspect,v*a,-1).normalize().applyQuaternion(cam.quaternion);
  const eye=cam.position;
  let dist=Infinity,choice=null;
  for(const p of stock){
   if(!inside(p.shop)||p.desk&&!atDesk(p.shop))continue;
   const h=p.desk?.95:p.slot==='back'?.64:p.shop==='paws'?.81:p.slot==='set'?1.95:1.93;
   const d=p.desk?1.93:p.slot==='set'?.46:p.shop==='paws'?.56:.41;
   const [height,dx,dz]=p.hit19||[h,d,p.desk?.54:d];
   const axes=[[p.x,dx],[p.y+height*.5-(p.desk?.89:0),height*.5],[p.z,dz]];
   let lo=0,hi=dist;
   for(const [i,[mid,r]] of axes.entries()){
    const k='xyz'[i],n=dir[k]||1e-8,r0=(mid-r-eye[k])/n,r1=(mid+r-eye[k])/n;
    lo=Math.max(lo,Math.min(r0,r1));hi=Math.min(hi,Math.max(r0,r1))
   }
   if(lo<=hi&&lo<dist){dist=lo;choice=p}
  }
  if(choice){
   e.stopPropagation();
   if(e.pointerType==='touch'){
    // Some browsers send a second compatibility click to the new dialog.
    const stop=ev=>{if(Math.hypot(ev.clientX-e.clientX,ev.clientY-e.clientY)<12){ev.preventDefault();ev.stopImmediatePropagation()}};
    window.addEventListener('click',stop,{capture:true,once:true,signal});
    setTimeout(()=>window.removeEventListener('click',stop,true),385)
   }
   show(choice)
  }
 }
 canvas.addEventListener('pointerdown',e=>{if(m.z< -28.46&&e.button===0)press={x:e.clientX,y:e.clientY,id:e.pointerId}},{signal});
 canvas.addEventListener('pointerup',click,{signal});
 function receive(msg){
  if(msg.op==='look'&&others.has(msg.id)){invalid(msg.id);pending.add(msg.id)}
  if(msg.op==='result'){
   for(const order of Object.values(orders))if(msg.id===order.id)return order.done(msg);
   if(msg.ok&&!delivered.has(msg.id))recheck()
  }
 }
 const crew=[];
 for(const [key,shop] of Object.entries(stores)){
  const paws=key==='paws';
  const uniform={body:paws?'fem':'masc',build:'average',hair:paws?'ponytail':'quiff',
   skin:paws?'#ba805e':'#e3a679',hairColor:paws?'#391f15':'#935339',
   top:paws?'polo':'tee',topColor:paws?'#1cafa3':'#f27648',bottom:'jeans',
   bottomColor:paws?'#214160':'#324468',shoes:'sneakers',shoeColor:'#f9f5ed'};
  person(uniform,signal).then(mdl=>{
   if(signal.aborted){dispose(mdl.group);return}
   mdl.group.name=shop.name+' • Cashier';
   mdl.group.position.x=shop.x;mdl.group.position.z=-43.49;
   mdl.animate32=staff32(mdl,signal);mdl.store32=key;
   scene.add(mdl.group);crew.push(mdl);mdl.update(0,0,0)
  }).catch(e=>{if(!signal.aborted)console.warn('Shop staff',e)})
 }
 signal.addEventListener('abort',()=>{for(const a of crew){a.group.removeFromParent();dispose(a.group)}},{once:true});
 function tick(dt){
  doors(dt);
  for(const a of crew){
   const g=a.group,dx=m.x-g.position.x,dz=m.z-g.position.z;
   g.visible=doors.visible32(a.store32);
   if(g.visible){a.animate32(cam,dt);g.rotation.y+=((dz>0&&dz<6?Math.min(.71,Math.max(-.71,Math.atan2(dx,dz))):0)-g.rotation.y)*(1-Math.exp(-dt*6))}
  }
  clock+=dt;
  if(clock>=nextInbox&&!checking&&!document.hidden&&ready())reconcile();
  if(clock>=refresh){
   if(data.get(meId)?.some(r=>r.unread&&expired(r))){feedback.update(rows(meId));for(const r of data.get(meId))if(expired(r))r.unread=false}
   const ids=[meId,...others.keys()];
   for(const id of data.keys())if(!ids.includes(id)){data.delete(id);revision.delete(id)}
   for(const id of ids)if(!data.has(id))pending.add(id);
   for(const id of pending)if(!ids.includes(id))pending.delete(id);
   if(pending.size)load([...pending].slice(0,24));
   refresh=clock+1.3
  }
  const p=find(),key=BWPad.hint('interact','E');
  const label=p?[key,p.desk?'Checkout':p.mirror?'Fitting room':'View Item',p.desk?carts[p.shop].length+' in cart':''].filter(Boolean).join(' • '):'';
  if(label!==lastHint){hint.hidden=!label;hint.textContent=label;lastHint=label}
 }
 async function stowToy22(){
  o.town?.dogs?.cancelAim22?.();o.town?.dogs?.cancelTug?.();
  try{
   if(!data.has(meId)){
    const version=revision.get(meId)||0;
    const {data:list,error}=await rpc('bw_shop17_list',{p_people:[meId]});
    if(signal.aborted||version!==(revision.get(meId)||0))return;
    if(error||!Array.isArray(list))throw Error();
    apply(meId,list)
   }
   const held=gear(meId).find(item=>item.slot==='toy');
   if(held)await equip(held,false)
  }catch{
   if(!signal.aborted)notice('Sweeping now. Toy storage could not sync. Check your pet gear when you reconnect.')
  }
 }
 const api={
  entry26:sku=>entry[sku],
  closet24:()=>rows(meId).filter(r=>r.shop==='city'),
  paws24:()=>rows(meId).filter(r=>r.shop==='paws'),
  equip24:equip,gallery24:pics=>cards19(kit,pics),colorName24:colorName,
  seen24:marks=>{feedback.update(rows(meId));return rpc('bw_shop19_seen',{p_items:marks})},
  stowToy22,feedback,open:inventory,recheck,gear,owns:sku=>rows(meId).some(i=>i.sku===sku),ask,receive,tick};
 globalThis.bwStreet17=api;
 signal.addEventListener('abort',()=>{if(globalThis.bwStreet17===api)delete globalThis.bwStreet17;css.remove();hint.remove();for(const o of Object.values(orders)){clearTimeout(o.check);clearTimeout(o.deadline)}},{once:true});
 return api
}
