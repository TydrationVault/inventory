import {entry,stores} from './store-layout6817.js';
import {sections37} from './trail37.js';
import {cityDepartment33,featuredSets33} from './city-stock26.js';
import {pawsDepartment33} from './paws-stock33.js';
import {cards19,warmRack39} from './inspect19.js';

const department=p=>p.shop==='city'?cityDepartment33(p):pawsDepartment33(p);
import {section36} from './tide36.js';
const stock=Object.values(entry).filter(p=>!p.retired36);
export function warmDepartment39(shop,id){
 warmRack39(stock.find(p=>p.shop===shop&&department(p)===id))
}
// Fit in this catalog means collection, even when the current rig can
// wear every design. Shared accessories still appear in both collections.
const fit=p=>p.fit26||'unisex';
const icons={
 tents:'M2 20L14 3M10 3l12 17H2M8 20l4-7 4 7',
 boots:'M5 4h8v7l6 3q3 1 2 6H3V4h2M3 17h18M8 8h5M8 11h5',
 life:'M5 3h4l3 6 3-6h4v5l2 2v11H3V10l2-2zM3 13h18M3 17h18M12 9v12',
 travel:'M4 7h16q2 0 2 2v10H2V9q0-2 2-2M8 7V4h8v3M7 7v12M17 7v12',
 glasses:'M1 9h3m16 0h3M3 9c0 10 8 9 8 1m2 0c0 8 8 9 8-1M3 9q4-3 8 1q1-1 2 0q4-4 8-1',
 head:'M5 14V9a7 6 0 0114 0v5M5 14c-7 3-3 6 7 6s14-3 7-6H5z',
 accessory:'M3 4c1 8 4 12 9 12s8-4 9-12M12 16l3 3-3 3-3-3z',
 back:'M9 5V2h6v3M5 21V10a7 6 0 0114 0v11zM8 20v-6h8v6M10 9h4',
 shorts:'M5 5h14l2 14h-7l-2-6-2 6H3zM6 8h12',
 pants:'M6 3h12l1 18h-5l-2-13-2 13H5zM6 6h12',
 shoes:'M3 8l4 2 4-3 4 5 5 1c2 0 2 6 0 6H3zM3 16h18M10 11l3-2',
 dresses:'M8 2l4 4 4-4 2 4-3 4 5 10H4l5-10-3-4zM9 10h6',
 skirts:'M7 4h10l4 16H3zM6 8h12M10 10L9 20M14 10l1 10',
 shirt:'M8 4a4 4 0 008 0l6 3-2 5-3-1v10H7V11l-3 1-2-5z',
 toys:'M3 12a9 9 0 1018 0 9 9 0 10-18 0M6 6q9 6 0 12M18 6q-9 6 0 12',
 groom:'M12 2l2 8 7 2-7 2-2 8-2-8-7-2 7-2zM19 2v4M17 4h4',
 beds:'M3 16v-6a3 3 0 016 0v3h6v-3a3 3 0 016 0v6q0 3-3 3H6q-3 0-3-3z',
 bowls:'M3 10h18c0 11-18 11-18 0zM7 7h10',
 paw:'M12 10c-3 0-8 6-6 9s4 0 6 0 5 3 6 0-3-9-6-9zM4 7a1.6 2 0 100 4 1.6 2 0 100-4M20 7a1.6 2 0 100 4 1.6 2 0 100-4M9 3a1.5 2 0 100 4 1.5 2 0 100-4M15 3a1.5 2 0 100 4 1.5 2 0 100-4'
};
// Departments describe physical bays. Both navigation trees route products
// by their actual SKU metadata, so a shared bay can have separate filters.
const cityZones=[
 ['Head',[['head','Hats & Beanies'],['glasses','Sunglasses']]],
 ['Jackets & Tops',[['tees','Tees & Tanks','mtees','wtees'],['shirts','Shirts & Flannels','mshirts'],
  ['hoodies','Hoodies & Sweaters','mknit','wknit'],['jackets','Jackets','mjackets','wjackets'],['swim','Swim & Cover-Ups','wswim']]],
 ['Bottoms',[['shorts','Boardshorts','mshorts'],['pants','Pants & Shorts','mpants','wbottoms'],['dresses','Dresses & Rompers','wdresses']]],
 ['Accessories',[['bags','Backpacks & Bags'],['charms','Bag Charms'],['neck','Necklaces'],['wrist','Watches & Bracelets'],['shoes','Footwear']]]
];
Object.assign(icons,{
 all:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 wrist:'M9 6l1-4h4l1 4m0 12-1 4h-4l-1-4M12 6a6 6 0 100 12 6 6 0 100-12M12 9v3l2 1',
 charms:'M6 2a4 4 0 100 8 4 4 0 100-8M8 8l4 4m3-3 2 4 5 1-4 3 1 5-4-3-5 3 1-5-4-3 5-1z',
 collar:'M2 9a10 5 0 1020 0 10 5 0 10-20 0M2 9v5q10 10 20 0V9M10 14v5h4v-5',
 leash:'M12 8c10-10 12 2 4 2l-4-2-8 11m-1-4q-3 6 4 6',
 harness:'M5 3h4l3 7 3-7h4l-2 10 3 6H4l3-6zM7 13h10',
 sun:'M2 16h20M5 19q3-2 7 0t7 0M6 14a6 6 0 0112 0M12 3v2m6 0-1 2M6 5l1 2m-5 3 2 1m18-1-2 1'
});
function navigation(shop,goods){
 const city=shop==='city',defs=new Map([['all',{title:'All Items',icon:'all'}]]),keys=new Map();
 const add=(zone,[key,title,...ids])=>{
  if(!ids.length)ids=[key];
  defs.set(key,{zone,title,icon:({neck:'accessory',bags:'back',apparel:'shirt'})[key]||section36[ids[0]]?.icon||key});
  for(const id of ids)keys.set(id,key)
 };
 if(city)for(const [zone,rows] of cityZones)for(const row of rows)add(zone,row);
 else for(const [zone,ids] of [['Walking Gear',['collar','harness','leash']],['Apparel & Water',['apparel','life','boots']],['Camp & Travel',['tents','beds','travel']]])
  for(const id of ids)add(zone,sections37.find(r=>r[0]===id));
 const groupOf=p=>!city?department(p):p.bundle36?'featured':({
  keychain:'charms',neck:'neck',watch:'wrist',bracelet:'wrist',earrings:'earrings',earring:'earrings',cape:'capes'
 })[p.slot]||keys.get(department(p))||department(p);
 for(const p of goods){
  const k=groupOf(p);
  if(!defs.has(k)&&k!=='featured')add(city?'Accessories':'Camp & Travel',[k,({earrings:'Earrings',capes:'Capes'})[k]||section36[k]?.title||k[0].toUpperCase()+k.slice(1)])
 }
 return {defs,keys,groupOf}
}
// Use the same grouping for a product reached from a rack, the grid or the cart.
export function productCategory122(product){
 if(product.bundle36||featuredSets33[product.sku])return 'Featured Sets';
 const {defs,groupOf}=navigation(product.shop,[product]);
 return defs.get(groupOf(product))?.title||'Collection'
}
function icon(name,city){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg'),path=document.createElementNS(svg.namespaceURI,'path');
 svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
 path.setAttribute('d',icons[name]||icons[city?'shirt':'paw']);svg.append(path);return svg
}
// A visible card gets a short-lived host. Removing it invalidates pending
// photo callbacks and queued 3D fallback jobs, even if the tile stays in the
// scrollable catalog or comes back into view while its sheet is decoding.
function cityCards712(kit,rack,pics){
 const rows=new WeakMap(pics.map(([p,box])=>[box,p]));
 function show(batch,box,visible){
  if(!box.isConnected||!rack.contains(box))return;
  if(!visible){box.replaceChildren();return}
  if(box.firstChild)return;
  const host=document.createElement('div');
  host.style.display='contents';box.append(host);batch.push([rows.get(box),host])
 }
 if(typeof IntersectionObserver==='function'){
  // The viewport root also clips through the rack and any outer dialog.
  const observer=new IntersectionObserver(events=>{
   const batch=[];
   for(const e of events)show(batch,e.target,e.isIntersecting&&e.intersectionRatio>=.001);
   if(batch.length)cards19(kit,batch)
  },{threshold:.001});
  for(const [,box] of pics)observer.observe(box);
  return ()=>observer.disconnect()
 }
 // Older browsers still load just the visible rows.
 let frame;
 function scan(){
  frame=0;
  const view=rack.getBoundingClientRect(),batch=[];
  for(const [,box] of pics){
   const r=box.getBoundingClientRect();
   show(batch,box,r.bottom>Math.max(0,view.top)&&r.top<Math.min(innerHeight,view.bottom)&&
    r.right>Math.max(0,view.left)&&r.left<Math.min(innerWidth,view.right))
  }
  if(batch.length)cards19(kit,batch)
 }
 const schedule=()=>{if(!frame)frame=requestAnimationFrame(scan)};
 window.addEventListener('scroll',schedule,true);window.addEventListener('resize',schedule);schedule();
 return ()=>{cancelAnimationFrame(frame);window.removeEventListener('scroll',schedule,true);window.removeEventListener('resize',schedule)}
}
export function openCatalog33({sheet,make,button,kit,shop,items,inspect,cart,owned,money,remember},state){
 const city=shop==='city',goods=stock.filter(p=>p.shop===shop);
 const {defs,keys,groupOf}=navigation(shop,goods);
 const names=new Map([...defs].map(([k,p])=>[k,p.title])),rank=new Map([...defs.keys(),'featured'].map((k,i)=>[k,i]));
 const node=make('div',null,'s17 catalog33 '+shop),rail=make('nav'),main=make('div',null,'main33'),bar=make('div',null,'filters33');
 const rack=make('div',null,'rack33'),head=make('span'),number=make('span'),search=make('input'),foot=make('div',null,'foot33');
 let stopCards;
 const w=sheet(shop,stores[shop].name,node,()=>stopCards?.());if(!w)return;
 node.append(rail,main,foot);main.append(bar,rack);
 const brand=w.el.querySelector('header h2');
 brand.textContent=stores[shop].name.toUpperCase();
 const sub=make('span',null,'collection115');sub.append(icon(city?'sun':'paw'),head,icon(city?'sun':'paw'));
 brand.append(sub);
 const route=names.has(state.department)?state.department:keys.get(state.department)||'all';
 let active=route,limit=state.limit||24;
 rail.setAttribute('aria-label','Departments');rack.dataset.padScroll='';number.role='status';
 const select=(label,options,initial,cb)=>{
  const el=make('select');el.setAttribute('aria-label',label);
  for(const [v,n] of options)el.add(new Option(n,v));
  el.value=initial;el.onchange=cb;return el
 };
 function reset(){limit=24;paint()}
 function go(k){active=k;search.value='';picker.value=k;reset()}
 const picker=select('Department',names,active,()=>go(picker.value));
 picker.className='picker33';
 {
  const groups=new Map();
  for(const option of [...picker.options]){
   const def=defs.get(option.value);if(!def?.zone)continue;
   if(!groups.has(def.zone)){const node=make('optgroup');node.label=def.zone;groups.set(def.zone,node);picker.append(node)}
   groups.get(def.zone).append(option)
  }
  picker.value=active
 }
 const filter=select('Fit',[['all','All fits'],['male','Men'],['female','Women']],state.filter||'all',reset);
 if(city){
  const fits=make('div',null,'fits81');fits.role='group';fits.setAttribute('aria-label','Collection');
  for(const option of filter.options){
   const b=button(option.value==='all'?'All':option.text,()=>{
    if(filter.value!==option.value){filter.value=option.value;reset()}
   });
   b.dataset.fit=option.value;fits.append(b)
  }
  bar.append(fits)
 }
 const sort=select('Sort by',[['default','Default'],['high','Price High-Low'],['low','Price Low-High'],['name','A-Z']],state.sort||'default',reset);
 search.type='search';search.placeholder='Search all '+goods.length+' styles';search.value=state.query||'';search.setAttribute('aria-label',search.placeholder);search.oninput=reset;
 bar.prepend(picker,search);bar.append(sort,number);
 let group;
 for(const [k,label] of names){
  const sect=defs.get(k),zone=sect?.zone;
  if(zone&&group!==zone){group=zone;rail.append(make('strong',group,'section36'))}
  const b=button(label,()=>go(k));b.dataset.section=k;b.prepend(icon(sect?.icon||k,city));

  rail.append(b)
 }
 // Store view state as plain values, never detached menus or tile nodes.
 function snapshot(selected){
  if(!selected){
   const top=rack.getBoundingClientRect().top;
   selected=Array.from(rack.children).find(b=>b.dataset.sku&&b.getBoundingClientRect().top>=top)?.dataset.sku
  }
  const prior={shop,department:active,query:search.value,filter:filter.value,sort:sort.value,
   limit,scroll:rack.scrollTop,rail:rail.scrollTop,selected,sku:state.sku};
  remember(prior);return prior
 }
 function rememberScroll(){
  if(node.isConnected)snapshot(rack.querySelector('[data-primary654]')?.dataset.sku)
 }
 rail.addEventListener('scroll',rememberScroll,{passive:true});
 rack.addEventListener('scroll',rememberScroll,{passive:true});
 const bill=items.reduce((s,p)=>s+p.price,0);
 foot.append(make('span',state.notice||(city?'Choose a style to try it on.':'Choose a style to preview it on your dog.')),button('Cart ('+items.length+')'+(bill?' · '+money(bill):''),()=>{snapshot();cart(shop)},'gold'));
 function paint(restore=false){
  const q=search.value.trim().toLowerCase();
  const match=p=>!city||filter.value==='all'||fit(p)==='unisex'||fit(p)===filter.value;
  for(const b of bar.querySelectorAll('[data-fit]'))b.setAttribute('aria-pressed',String(b.dataset.fit===filter.value));
  const all=active==='all';
  const results=goods.filter(p=>match(p)&&(all||groupOf(p)===active)&&(!q||
   [p.name,names.get(groupOf(p)),section36[department(p)]?.title,p.trail37,p.slot==='keychain'?'charms clips':p.slot,...(featuredSets33[p.sku]?.pieces||[])].join(' ').toLowerCase().includes(q)));
  const sorters={low:(a,b)=>a.price-b.price,high:(a,b)=>b.price-a.price,name:(a,b)=>a.name.localeCompare(b.name)};
  if(sorters[sort.value])results.sort(sorters[sort.value]);
  else if(all&&!q){
   // Keep each department's own shelf order.
  }
  else {
   const order=p=>state.sku===p.sku&&!q?-1:p.rail35??({
    tidetrek:0,harness:1,glacierstrap:2,trailvest:3,solarstrap:4,collar:0,pulseband:1,auroraband:2,designer:3,
    pierjacket:0,arcticjacket:1,trailjacket:2,polarjacket:3,sleeveglide:2,sleevecream:3,sleevemoon:4
   }[p.sku]??100);
   results.sort((a,b)=>order(a)-order(b))
  }
  const grouped=all&&!q&&sort.value==='default';
  if(grouped)results.sort((a,b)=>rank.get(groupOf(a))-rank.get(groupOf(b))||String(department(a)).localeCompare(department(b))||(a.rail35||0)-(b.rail35||0));
  head.textContent=all?'All Items':names.get(active)+' Collection';
  search.placeholder=all?'Search all styles...':'Search '+names.get(active).toLowerCase()+'...';
  search.setAttribute('aria-label',search.placeholder);
  number.textContent=results.length+(results.length===1?' Style':' Styles');
  for(const b of rail.querySelectorAll('button[data-section]'))b.setAttribute('aria-pressed',String(b.dataset.section===active));
  stopCards?.();
  rack.replaceChildren();
  const pics=[];
  const shown=results,heads=new Map();
  const first=!restore||state.selected?null:grouped&&state.section&&(
   results.find(p=>p.sku===state.sku)||results.find(p=>department(p)===state.section));
  for(const p of shown){
   const dept=groupOf(p)==='charms'?'charms':department(p);
   if(grouped&&!heads.has(dept)){
    const line=make('h4',dept==='featured'?'Featured Sets':city?section36[dept]?.banner||names.get(groupOf(p)):names.get(groupOf(p)),'dept81');
    heads.set(dept,line);rack.append(line)
   }
   const figure=make('figure'),tile=button('',()=>{
    inspect(p,snapshot(p.sku))
   });
   tile.dataset.sku=p.sku;
   if(p.last115)tile.classList.add('shoe115');
   if(p.bundle36)tile.classList.add(p.bundle36+'36');
   const badge=items.some(v=>v.sku===p.sku)?'In cart':owned(p.sku)?'Owned':featuredSets33[p.sku]?'Bundle only':'';
   tile.append(figure,make('b',p.name),make('small',money(p.price)));
   if(window.bw70?.blocked(p))tile.append(make('small',window.bw70.notice,'bw70note'));
   if(badge)tile.append(make('span',badge));
   if(p.slot==='keychain')tile.append(make('em','Bag charm','charm36'));
   if(p.price>=8000&&!p.bundle36){
    const led=make('em','✦ Animated','live35');tile.append(led);
    tile.style.setProperty('--spark35',p.color)
   }
   if(p.sku===(restore&&state.selected||first?.sku||results[0].sku))tile.dataset.primary654='';
   rack.append(tile);pics.push([p,figure])
  }
  if(!results.length){
   if(!goods.some(p=>groupOf(p)===active)&&!all)rack.append(make('p','No '+names.get(active).toLowerCase()+' for sale right now.','more33'));
   else rack.append(button('No matches · Clear filters',()=>{filter.value='all';go(active)},'more33'))
  }
  rack.scrollTop=restore?state.scroll||0:0;
  // Open at the shelf the player is standing at. Hats stay above it and
  // shoes below it, so the whole store is still one scroll away.
  const near=restore&&state.scroll===undefined&&heads.get(state.section);
  if(near)rack.scrollTop+=near.getBoundingClientRect().top-rack.getBoundingClientRect().top-3;
  stopCards=cityCards712(kit,rack,pics);
  rememberScroll()
 }
 paint(true);
 const current=[...rail.children].find(b=>b.dataset.section===active);
 if(current)rail.scrollTop=state.rail??Math.max(0,current.offsetTop-rail.offsetTop-rail.clientHeight/2);
 rememberScroll();
 if(city&&(state.sku||state.section)||globalThis.BWPad?.mode()==='pad')rack.querySelector('[data-primary654]')?.focus({preventScroll:true})
}

export const catalogStyles33=`
#bw .boutique17:has(.catalog33) .bw-card{--gold:#f5c97b;--brand:#ffdda1;--line:#314961;width:min(100%,1510px);max-width:1510px;height:min(96dvh,1010px);background:#0f2137;overflow:hidden;border:1px solid #465a70;box-shadow:0 16px 54px #020b1899}
#bw .boutique17:has(.catalog33.paws) .bw-card{--brand:#ffb79a}
#bw .boutique17:has(.catalog33) .bw-scroll{padding:0;overflow:hidden;min-height:0;flex:1}
#bw .boutique17:has(.catalog33) header{position:relative;display:block;background:linear-gradient(95deg,#0c1d30,#122942,#0c1d30);padding:clamp(8px,1.45svh,18px) 50px;border-bottom:1px solid var(--line)}
#bw .boutique17:has(.catalog33) header h2{margin:0;text-align:center;color:var(--brand);font:900 clamp(26px,min(5.25vw,7.65svh),80px)/1 Georgia,serif;letter-spacing:.025em;text-shadow:0 2px 0 #96663e,0 4px 7px #0006}
#bw .boutique17:has(.catalog33) header [data-x]{position:absolute;right:2%;top:50%;transform:translateY(-50%);padding:0;width:42px;height:42px;min-width:0;min-height:0;border-radius:50%;background:#192d43;border:1px solid #52677b}
#bw .collection115{display:flex;align-items:center;justify-content:center;gap:.48em;color:#ffedcc;font:800 clamp(11px,min(2vw,3svh),26px)/1.25 system-ui;letter-spacing:.04em;text-shadow:none;text-transform:uppercase;margin-top:4px}
#bw .collection115:before,#bw .collection115:after{content:'';height:1px;width:1.1em;background:var(--brand)}
#bw .collection115 svg,#bw .catalog33 svg{width:1.23em;height:1.23em;stroke:var(--brand);stroke-width:1.7;stroke-linejoin:round;stroke-linecap:round;fill:none;flex:none}
#bw .boutique17 .catalog33{height:100%;display:grid;grid-template-columns:clamp(238px,19.3vw,292px) minmax(0,1fr);grid-template-rows:minmax(0,1fr) auto;gap:0;line-height:1.25}
#bw .catalog33 :is(nav,.rack33){overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#435a71 transparent;touch-action:pan-y}
#bw .catalog33 nav{padding:0 10px 12px;background:#13273e;border-right:1px solid var(--line);grid-row:1/3}
#bw .catalog33 nav button{width:100%;display:flex;gap:.6em;padding:5px 8px;align-items:center;text-align:left;white-space:nowrap;background:#13273e;border:1px solid transparent;min-height:clamp(30px,3.77svh,44px);font:550 clamp(13px,1.09vw,16px)/1.2 system-ui;color:#f2f5fa;border-radius:8px}
#bw .catalog33 nav button:first-child{position:sticky;top:0;z-index:2;min-height:43px;box-shadow:0 2px #273e56}
#bw .catalog33 nav button[aria-pressed=true]{background:#393c3e;color:var(--gold);border-color:#a68452}
#bw .catalog33 .section36{display:block;font-size:clamp(11px,1vw,14px);font-weight:800;color:var(--gold);letter-spacing:.05em;text-transform:uppercase;border-top:1px solid var(--line);margin:6px 4px 2px;padding:8px 4px 2px}
#bw .catalog33 .main33{display:grid;grid-template-rows:auto minmax(0,1fr);min-height:0}
#bw .catalog33 .filters33,#bw .catalog33 .foot33{display:flex;align-items:center;gap:clamp(7px,1vw,18px);background:#162c46;padding:clamp(8px,1.4svh,16px) clamp(10px,1.5vw,22px);border-bottom:1px solid var(--line)}
#bw .catalog33 .filters33 :is(input,select){min-height:39px;min-width:0;padding:7px 10px;border-radius:9px;border:1px solid #51687c;background:#0f2137;color:white;font:500 14px system-ui;color-scheme:dark}
#bw .catalog33 .filters33 input{cursor:text;flex:1;font-size:16px}
#bw .catalog33 input::placeholder{color:#aebecd}
#bw .catalog33 .filters33 select{background:#223d55}
#bw .catalog33 .filters33 span{white-space:nowrap;color:#cbd7e0;font-weight:600}
#bw .catalog33 .picker33{display:none}
#bw .catalog33 .fits81{display:flex;border-radius:40px;background:#223c55;padding:3px}
#bw .catalog33 .fits81 button{border-radius:24px;background:none;border:none;min-height:33px;font-weight:600;padding:4px clamp(9px,1.2vw,19px)}
#bw .catalog33 .fits81 button[aria-pressed=true],#bw .catalog33 .foot33 .gold{background:#f5c97b;color:#0f2137}
#bw .catalog33 .rack33{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));grid-auto-rows:max-content;align-content:start;padding:clamp(10px,1.55vw,22px);gap:clamp(8px,1.1vw,16px)}
#bw .catalog33 .rack33 button{position:relative;display:flex;flex-direction:column;align-items:stretch;text-align:center;padding:0 0 8px;gap:3px;min-width:0;font:700 clamp(12px,.96vw,15px)/1.2 system-ui;border-radius:12px;background:#162c46;color:white;border:1.5px solid #b5a283;overflow:hidden}
#bw .catalog33 .rack33 button b{padding:2px 6px 0;line-height:1.22;text-wrap:balance}
#bw .catalog33 .rack33 button small{margin-top:auto;font:500 .97em/1.2 system-ui;color:#ffdfaa}
#bw .catalog33 .rack33 figure{display:grid;place-items:center;width:100%;margin:0;aspect-ratio:1.83;overflow:hidden;background:radial-gradient(ellipse at 54% 55%,#365470,#162c46 78%)}
#bw .catalog33 .rack33 figure :is(.photo692,canvas){display:block;width:95%!important;height:auto}
#bw .catalog33 .rack33 figure{grid-template:100%/100%}
#bw .catalog33 .rack33 button:not(.shoe115) figure{aspect-ratio:1.15}
#bw .catalog33 .rack33 button:not(.shoe115) figure :is(.photo692,canvas){width:92%!important}
#bw .catalog33 .rack33 figure i{width:18px;height:18px;border-radius:50%}
#bw .catalog33 .rack33 button span,#bw .catalog33 .live35{position:absolute;top:5px;left:6px;font:700 10px/1.4 system-ui;background:#081a30ef;color:var(--gold);padding:2px 6px;border-radius:6px}
#bw .catalog33 .live35{right:6px;left:auto;color:#caf4ff}
#bw .catalog33 button span+.live35{top:25px}
#bw .catalog33 .charm36{display:none}
#bw .catalog33 .rack33 .more33,#bw .catalog33 .rack33 .dept81{grid-column:1/-1;padding:10px 4px 6px;border-bottom:1px solid var(--line);color:var(--brand);font:750 14px system-ui;margin:0;text-transform:uppercase}
#bw .catalog33 .rack33 .more33{align-items:center;font-weight:500;text-transform:none;text-align:center}
#bw .catalog33 .foot33{justify-content:space-between;border-top:1px solid var(--line);border-bottom:0;font-size:clamp(14px,1.24vw,19px)}
#bw .catalog33 .foot33 button{flex:none;padding-inline:24px}
#bw .catalog33 button:hover{border-color:var(--gold);background-color:#29405b}
#bw .catalog33 :is(button,input,select):focus-visible{outline:2px solid var(--gold);outline-offset:-3px}
@media(min-width:1151px) and (min-height:730px){
 #bw .catalog33 .rack33:has(.shoe115:nth-child(15):last-child){grid-template-rows:repeat(3,minmax(147px,1fr));padding-block:11px;row-gap:12px}
 #bw .catalog33 .rack33:has(.shoe115:nth-child(15):last-child) .shoe115 figure{flex:1;min-height:0;aspect-ratio:auto}
 #bw .catalog33 .rack33:has(.shoe115:nth-child(15):last-child) .shoe115 figure .photo692{width:min(94%,20.7svh)!important}
}
@media(max-width:1150px){#bw .catalog33 .rack33{grid-template-columns:repeat(4,minmax(0,1fr))}}
@media(max-width:950px){#bw .catalog33 .rack33{grid-template-columns:repeat(3,minmax(0,1fr))}#bw .catalog33 .filters33 span{font-size:12px}}

/* Keep the shop's dense controls independent of the larger world action buttons. */
#bw .boutique17 .catalog33 nav button[data-section]{
 white-space:nowrap!important;overflow-wrap:normal;word-break:normal;flex-wrap:nowrap;
 height:auto;min-width:0;min-height:clamp(34px,4.2svh,45px)!important;
 font:550 clamp(13px,1.08vw,16px)/1.22 system-ui!important;
 padding:6px 7px!important;gap:.48em;justify-content:flex-start
}
#bw .boutique17 .catalog33 .filters33 .fits81 button[data-fit]{
 display:inline-flex;align-items:center;justify-content:center;
 font:600 14px/1 system-ui!important;white-space:nowrap;
 min-width:58px!important;min-height:32px!important;height:32px!important;
 padding:0 clamp(11px,1.12vw,18px)!important;border-radius:999px;aspect-ratio:auto
}
@media(max-width:814px){
 #bw .boutique17 .catalog33{grid-template-columns:100%}
 #bw .catalog33 nav{display:none}
 #bw .catalog33 .filters33{display:grid;grid-template-columns:minmax(0,1fr) auto}
 #bw .catalog33 .filters33 input{grid-column:1/2;grid-row:1}
 #bw .catalog33 .filters33 span{grid-column:2;grid-row:1;text-align:center}
 #bw .catalog33 .filters33 select{padding:5px;font-size:13px;width:100%}
 #bw .catalog33 .picker33{display:block;color:var(--gold)}
 #bw .catalog33 .fits81{grid-column:1/-1;grid-row:3}
 #bw .catalog33 .fits81 button{flex:1}
 #bw .catalog33 .foot33{font-size:12px}
 #bw .catalog33 .foot33 button{padding-inline:10px}
 #bw .boutique17:has(.catalog33) header [data-x]{width:36px;height:36px}
 #bw .collection115:before,#bw .collection115:after{display:none}
}
@media(max-width:540px){#bw .catalog33 .rack33{grid-template-columns:repeat(2,minmax(0,1fr))}}

`;
