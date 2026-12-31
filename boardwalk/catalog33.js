import {entry,stores} from './store-layout6817.js';
import {aisles33} from './aisles33.js';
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
// Categories consolidate physical racks. Keep their original keys for
// opening at a shelf and for the collection headings inside All items.
const zones81=[
 ['Head',[['head','Hats & Beanies'],['glasses','Sunglasses']]],
 ['Tops & Jackets',[['tees','Tees & Tanks','mtees','wtees'],['shirts','Shirts & Flannels','mshirts'],
  ['hoodies','Hoodies','mknit','wknit'],['jackets','Jackets','mjackets','wjackets']]],
 ['Outfits & Bottoms',[['dresses','Dresses','wdresses'],['swim','Swimwear','wswim'],['bottoms','Bottoms','mshorts','mpants','wbottoms']]],
 ['Accessories',[['bags','Bags & Charms'],['shoes','Footwear']]]
];
const zone81=new Map(),category81=new Map();
function add81(zone,[key,title,...racks]){
 if(!racks.length)racks.push(key);
 zone81.set(key,{zone,title,icon:section36[racks[0]]?.icon});
 for(const rack of racks)category81.set(rack,key)
}
for(const [zone,rows] of zones81)for(const row of rows)add81(zone,row);
for(const p of Object.values(section36))if(!category81.has(p.key))add81('More',[p.key,p.title]);
const rank81=new Map([...category81.keys(),'featured'].map((key,i)=>[key,i]));
function heading81(key){
 const rack=section36[key];
 if(!rack)return 'Outfits';
 return rack.group==='Accessories'?zone81.get(key).title:rack.group+' '+rack.title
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
 const names=city?new Map([['all','All items'],...[...zone81].map(([key,p])=>[key,p.title])]):
  new Map(aisles33.filter(p=>p.shop===shop).map(p=>[p.department,p.name]));
 const node=make('div',null,'s17 catalog33 '+shop),rail=make('nav'),main=make('div',null,'main33'),bar=make('div',null,'filters33');
 const title=make('div',null,'heading33'),rack=make('div',null,'rack33'),head=make('h3'),number=make('span'),search=make('input'),foot=make('div',null,'foot33');
 let stopCards;
 const w=sheet(shop,stores[shop].name,node,()=>stopCards?.());if(!w)return;
 node.append(rail,main,foot);main.append(bar,title,rack);title.append(head,number);
 const route=names.has(state.department)?state.department:city&&category81.get(state.department)||names.keys().next().value;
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
 if(city){
  const groups=new Map();
  for(const option of [...picker.options]){
   const def=zone81.get(option.value);if(!def)continue;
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
  rail.append(fits)
 }
 const sort=select('Sort by',[['default','Default'],['low','Price ↑'],['high','Price ↓'],['name','A – Z']],state.sort||'default',reset);
 search.type='search';search.placeholder='Search all '+goods.length+' styles';search.value=state.query||'';search.setAttribute('aria-label',search.placeholder);search.oninput=reset;
 bar.append(picker,search,...(city?[filter]:[]),sort);
 let group;
 for(const [k,label] of names){
  const sect=city&&zone81.get(k),zone=sect?.zone;
  if(zone&&group!==zone){group=zone;rail.append(make('strong',group,'section36'))}
  const b=button(label,()=>go(k));b.dataset.section=k;b.prepend(icon(sect?.icon||k,city));
  if(!city)b.append(make('small',goods.filter(p=>department(p)===k).length));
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
  const groupOf=p=>city?category81.get(department(p)):department(p);
  if(city){
   const shown=new Set(['all',...goods.filter(match).map(groupOf)]);
   if(!shown.has(active))active='all';
   picker.value=q?'all':active;
   for(const option of picker.options)option.hidden=option.disabled=!shown.has(option.value);
   for(const b of rail.querySelectorAll('[data-section]'))b.hidden=!shown.has(b.dataset.section);
   for(const b of rail.querySelectorAll('[data-fit]'))b.setAttribute('aria-pressed',String(b.dataset.fit===filter.value))
  }
  const all=city&&active==='all';
  const results=goods.filter(p=>match(p)&&(q?[p.name,names.get(groupOf(p)),section36[department(p)]?.title,p.trail37,section36[department(p)]?.group,p.slot==='keychain'?'charms clips':p.slot,...(featuredSets33[p.sku]?.pieces||[])].join(' ').toLowerCase().includes(q):all||groupOf(p)===active));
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
  // A stable sort keeps the chosen order inside each department.
  if(all&&!q)results.sort((a,b)=>rank81.get(department(a))-rank81.get(department(b)));
  head.textContent=q?'Search results':names.get(active);
  if(city)head.dataset.group=q?'':zone81.get(active)?.zone||'';
  number.textContent=results.length+(results.length===1?' style':' styles');
  for(const b of rail.querySelectorAll('button[data-section]'))b.setAttribute('aria-pressed',String(!q&&b.dataset.section===active));
  stopCards?.();
  rack.replaceChildren();
  const pics=[];
  const shown=city?results:results.slice(0,limit),grouped=all&&!q,heads=new Map();
  const first=!restore||state.selected?null:grouped&&state.section&&(
   results.find(p=>p.sku===state.sku)||results.find(p=>department(p)===state.section));
  for(const p of shown){
   const dept=department(p);
   if(grouped&&!heads.has(dept)){
    const line=make('h4',heading81(dept),'dept81');
    line.dataset.zone=zone81.get(groupOf(p))?.zone||'';
    line.append(make('small',results.filter(r=>department(r)===dept).length));
    heads.set(dept,line);rack.append(line)
   }
   const figure=make('figure'),tile=button('',()=>{
    inspect(p,snapshot(p.sku))
   });
   tile.dataset.sku=p.sku;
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
  if(results.length>shown.length)rack.append(button('Show more',()=>{const y=rack.scrollTop;limit+=24;paint();rack.scrollTop=y;rememberScroll()},'more33'));
  if(!results.length)rack.append(button('No matches · Clear filters',()=>{filter.value='all';go(active)},'more33'));
  rack.scrollTop=restore?state.scroll||0:0;
  // Open at the shelf the player is standing at. Hats stay above it and
  // shoes below it, so the whole store is still one scroll away.
  const near=restore&&state.scroll===undefined&&heads.get(state.section);
  if(near)rack.scrollTop+=near.getBoundingClientRect().top-rack.getBoundingClientRect().top-3;
  if(city)stopCards=cityCards712(kit,rack,pics);
  else cards19(kit,pics);
  rememberScroll()
 }
 paint(true);
 const current=[...rail.children].find(b=>b.dataset.section===active);
 if(current)rail.scrollTop=state.rail??Math.max(0,current.offsetTop-rail.offsetTop-rail.clientHeight/2);
 rememberScroll();
 if(city&&(state.sku||state.section)||globalThis.BWPad?.mode()==='pad')rack.querySelector('[data-primary654]')?.focus({preventScroll:true})
}

export const catalogStyles33=`
#bw .boutique17:has(.catalog33) .bw-card{width:min(96vw,1000px);max-width:1000px;background:linear-gradient(135deg,#103959,#0a1b34 65%);overflow:hidden}
#bw .boutique17:has(.catalog33) .bw-scroll{padding:0}
#bw .boutique17 .catalog33{--mint:#94f4e0;--tint:#174f5f;--studio:#387088;grid-template-columns:190px minmax(0,1fr);gap:0}
#bw .boutique17:has(.catalog33.city) .bw-card{background:#0F2137;border-color:#35516c}
#bw .boutique17 .catalog33.city{grid-template-columns:235px minmax(0,1fr);--mint:#F5C97B;--tint:#162C46}
#bw .catalog33.city nav{background:#0F2137;scrollbar-width:thin;scrollbar-color:#425a75 transparent}
#bw .catalog33.city nav button{white-space:nowrap;overflow-wrap:normal;box-shadow:none;text-shadow:none}
#bw .catalog33.city nav button[hidden]{display:none}
#bw .catalog33.city nav button:is(:hover,:focus-visible){background:#162C46;border-color:#5b7187}
#bw .catalog33.city nav button[aria-pressed=true]{background:#162C46;border-color:#F5C97B;color:#F5C97B}
#bw .catalog33.city :is(button,input,select):focus-visible{outline:2px solid #F5C97B;outline-offset:-2px}
#bw .catalog33.city nav .fits81{display:grid;grid-template-columns:.8fr .92fr 1.28fr;gap:2px;background:#162C46;padding:3px;border-radius:12px;margin-bottom:6px}
#bw .catalog33.city nav .fits81 button{padding:5px 1px;min-height:35px;font-size:13px;border-radius:9px;justify-content:center}
#bw .catalog33.city nav .fits81 button[aria-pressed=true]{background:#F5C97B;color:#0F2137}
#bw .catalog33.city .section36{color:#F5C97B}
#bw .catalog33.city .filters33 select{
 appearance:none;-webkit-appearance:none;color-scheme:dark;padding-right:21px;
 background:#0F2137 url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6'%3E%3Cpath d='M1 1l4 4 4-4' fill='none' stroke='%23F5C97B' stroke-width='1.5'/%3E%3C/svg%3E") right 7px center no-repeat
}
#bw .catalog33 .section36,#bw .catalog33.city h3[data-group]:not([data-group=""])::before{font:800 11px/1.4 system-ui;color:#eaca87;letter-spacing:.13em;text-transform:uppercase}
#bw .catalog33 .section36{padding:13px 7px 4px}
#bw .catalog33.city h3[data-group]:not([data-group=""])::before{content:attr(data-group);display:block}
#bw .catalog33.city .heading33 h3{font-size:17px;line-height:1.17;text-wrap:balance}
#bw .catalog33 .heading33 span{white-space:nowrap}
#bw .catalog33.city nav button{padding:8px 7px}
#bw .catalog33.city nav button svg{flex:none}
#bw .catalog33 .charm36{position:absolute;left:9px;top:8px;color:#feecbe;background:#072838e6;border-radius:5px;font:700 10px/1.5 system-ui;padding:3px 6px}
#bw .catalog33 .rack33 button span+.charm36{display:none}
#bw .catalog33 .rack33 .eva36 figure{--studio:#54737c}
#bw .catalog33 .rack33 .cosmic36 figure{--studio:#3c387d}
#bw .catalog33.paws{--mint:#ffd2a3;--tint:#71443f;--studio:#69536a}
#bw .catalog33 nav{display:flex;flex-direction:column;background:#03132754;overflow:auto;gap:2px;padding:8px;border-right:1px solid #ffffff1c}
#bw .catalog33 nav,#bw .catalog33 .main33{box-sizing:border-box;height:min(65svh,662px);min-height:0}
#bw .catalog33 nav button{display:flex;align-items:center;gap:8px;font-size:13px;text-align:left;min-height:39px;flex:none;background:transparent;border:1px solid transparent;color:#d0e5f4}
#bw .catalog33 nav button[aria-pressed=true]{background:var(--tint);color:var(--mint);border-color:var(--mint)}
#bw .catalog33 nav button small{margin-left:auto;opacity:.76}
#bw .catalog33 svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linejoin:round;stroke-linecap:round}
#bw .catalog33 .main33{display:grid;grid-template-rows:auto auto minmax(0,1fr);padding:14px 14px 0;gap:10px}
#bw .catalog33 .filters33{display:flex;gap:7px}
#bw .catalog33 .picker33{display:none}
#bw .catalog33 input,#bw .catalog33 select{width:100%;min-width:0;padding:7px 10px;background:#081c31;font-size:14px;border:1px solid #436582;color:#f5faff;min-height:39px;border-radius:10px}
#bw .catalog33 input{cursor:text;font-size:16px;font-weight:500}
#bw .catalog33 input::placeholder{color:#aec6d8}
#bw .catalog33 select{font-weight:700;cursor:pointer;width:auto;flex-shrink:0;min-width:105px;padding-right:22px}
#bw .catalog33 .heading33,#bw .catalog33 .foot33{display:flex;align-items:center;justify-content:space-between;gap:8px}
#bw .catalog33 .heading33 span{color:var(--mint);font-weight:700}
#bw .catalog33 .foot33{grid-column:1/-1;padding:10px 15px;background:#07172aab;border-top:1px solid #ffffff26}
#bw .catalog33 .foot33 button{padding-inline:22px;flex-shrink:0}
#bw .catalog33 .rack33{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));grid-auto-rows:max-content;align-content:start;gap:10px;padding:3px 4px 12px;overflow:auto;overscroll-behavior:contain;scrollbar-color:#417591 transparent}
#bw .catalog33 .rack33 .dept81{grid-column:1/-1;display:flex;align-items:baseline;gap:8px;margin:14px 4px 0;padding-bottom:6px;border-bottom:1px solid #ffffff26;color:#fff;font:800 16px/1.25 system-ui}
#bw .catalog33 .rack33 .dept81:first-child{margin-top:2px}
#bw .catalog33 .rack33 .dept81 small{margin-left:auto;color:var(--mint);font:700 13px/1.25 system-ui}
#bw .catalog33 .rack33 button{position:relative;display:flex;flex-direction:column;align-items:stretch;text-align:left;gap:6px;background:linear-gradient(#1a3b55,#122c45);border-color:#355677;border-radius:14px;padding:5px 5px 10px}
#bw .catalog33 .rack33 button:is(:hover,:focus-visible){border-color:var(--mint);background:var(--tint)}
#bw .catalog33 figure{flex:none;display:grid;place-items:center;aspect-ratio:304/276;width:100%;background:radial-gradient(ellipse at 50% 57%,var(--studio),#192f49 93%);border-radius:10px;overflow:hidden}
#bw .catalog33 canvas{width:100%;display:block}
#bw .catalog33 .live35{position:absolute;right:8px;top:9px;background:#091d32ed;font-weight:750;line-height:1.3;font-style:normal;font-size:10px;letter-spacing:.015em;color:#d2fcff;padding:4px 7px;border-radius:10px;border:1px solid var(--spark35);pointer-events:none}
#bw .catalog33 figure i{width:24px;height:24px;border-radius:50%}
#bw .catalog33 .rack33 button b,#bw .catalog33 .rack33 button small{margin:0 4px;line-height:1.27}
#bw .catalog33 .rack33 button small{margin-top:auto;color:#ffda83;font-size:13px}
#bw .catalog33 .rack33 button span + .live35{right:7px;font-size:9px;padding:3px 4px}
@media(max-width:390px){#bw .catalog33 .rack33 button span + .live35{top:auto;bottom:8px;right:7px;font-size:0}#bw .catalog33 .rack33 button span + .live35::after{content:'✦';font-size:11px}}
#bw .catalog33 .rack33 button span{position:absolute;top:9px;left:9px;color:var(--mint);font-size:11px;background:#071c31f7;border-radius:6px;padding:3px 6px}
#bw .catalog33 .rack33 .more33{grid-column:1/-1;align-items:center;justify-content:center}
@media(max-width:896px){#bw .catalog33 .rack33{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(max-width:710px){
 #bw .boutique17 .catalog33{display:block}
 #bw .catalog33 nav{display:none}
 #bw .catalog33 .main33{padding:9px 8px 0;height:min(67svh,640px);gap:7px}
 #bw .catalog33 select.picker33{display:block;color:var(--mint);flex:1;min-width:0;text-overflow:ellipsis}
 #bw .catalog33.city input{flex:1 0 100%}
 #bw .catalog33.city select[aria-label='Fit']{min-width:80px;width:80px}
 #bw .catalog33.city select[aria-label='Sort by']{min-width:92px;width:92px}
 #bw .catalog33.city .heading33 h3{font-size:15px}
 #bw .catalog33 .filters33{flex-wrap:wrap}
 #bw .catalog33 input{order:-1}
 #bw .catalog33 h3{font-size:18px}
 #bw .catalog33 select{padding:5px;min-width:88px;min-height:38px;font-size:13px}
 #bw .catalog33 .rack33{grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}
 #bw .catalog33 .foot33{font-size:11px;padding:8px}
 #bw .catalog33 .foot33 button{font-size:12px;padding-inline:10px}
 #bw .catalog33 .rack33 button{font-size:13px}
}
@media(max-width:374px){
 #bw .catalog33.city .filters33{display:grid;grid-template-columns:minmax(0,1fr) 92px}
 #bw .catalog33.city .filters33 :is(input,select){width:100%;min-width:0}
 #bw .catalog33.city .filters33 select[aria-label='Sort by']{order:-1}
}
`;
