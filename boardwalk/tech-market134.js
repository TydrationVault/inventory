import {techItems42 as stock,techItem42,techIcon42} from './tech-items42.js';

// Use the City N Surf catalog, item page and cart styles already loaded by
// shops17. The shelf photos are the existing WebPs. No new renderers or rigs.
const css=`
#bw .browse42,#bw .hand42{display:none!important}
#bw .market134 .purchase122 button[hidden]+button{grid-column:1/-1}
#bw .market134 .s17 img{display:block;width:100%;height:100%;object-fit:contain;pointer-events:none}
#bw .market134 .s17 .rack33 figure img{width:92%;height:92%;min-width:0;min-height:0}
#bw .market134 .image122 figure img{position:absolute;inset:0;padding:3%;box-sizing:border-box}
#bw .market134 .card17 .photo26{width:46px;height:46px}
#bw .market134 .card17:has(.photo26){grid-template-columns:46px minmax(0,1fr) auto}
#bw .market134 .s17 .step128{padding:6px 10px}
#bw .market134 .s17 button.gold,#bw .market134 .s17 button.gold:is(:hover,:active,:focus,:disabled){
 background:linear-gradient(#ffe39a,#f5bf62)!important;border:1px solid #ffdb91;color:#112139!important;opacity:1;filter:none;
 -webkit-tap-highlight-color:transparent;-webkit-text-fill-color:#112139}
#bw .market134 .s17 button.gold:is(:hover,:active,:focus-visible){box-shadow:inset 0 0 0 2px #fff2be}
#bw .market134 .s17 button.gold:disabled{background:#ecd4a6!important;cursor:default}
#bw .market134 .wallet128 button{padding:5px 9px;border-radius:8px;background:#284361;border:1px solid #6386a4;color:white;font:600 15px system-ui}
#bw .market134 .s17 .foot33 span{color:#d4eaf4;font-weight:500}
#bw .market134 .s17 .foot33 button{white-space:normal}
#bw .market134 .s17 .rack33 button:focus{outline:2px solid #ffdb91;outline-offset:-3px}
@media(min-width:1151px){
 #bw .market134 .rack33 button[data-sku] figure{height:clamp(95px,calc(39dvh - 151px),220px);aspect-ratio:auto}
}
@media(max-width:600px){
 #bw .market134 .s17 .card17:has(.photo26){grid-template-columns:46px minmax(0,1fr)}
 #bw .market134 .s17 .foot33 button{max-width:58%}
 #bw .market134 .s17 .foot33{gap:6px}
 #bw .market134 .s17 .foot33 span{overflow-wrap:anywhere}
}
@media(max-width:540px){
 #bw .market134 .rack33{padding-block:8px;row-gap:8px;grid-auto-rows:max(140px,calc((100% - 8px)/2))}
 #bw .market134 .rack33 button[data-sku] figure{min-height:0;flex:1;aspect-ratio:auto}
}
@media(max-width:540px) and (min-height:800px){
 #bw .market134 .rack33{grid-auto-rows:max(140px,calc((100% - 16px)/3))}
}
`;
const money=n=>n.toLocaleString('en-US')+' tickets';
const sum=rows=>rows.reduce((n,r)=>n+r.tickets,0);
const el=(tag,cls='',...nodes)=>{
 const n=document.createElement(tag);n.className=cls;n.append(...nodes);return n
};
function button(text,action,cls=''){
 const b=el('button',cls,text);b.type='button';b.onclick=action;return b
}
function select(label,choices,value,change){
 const s=el('select');s.ariaLabel=label;
 for(const [key,name] of choices)s.add(new Option(name,key));
 s.value=value;s.onchange=()=>change(s.value);return s
}
function photo(row,cls=''){
 const img=el('img');img.alt='';img.decoding='async';img.src=techIcon42(row.key);
 return el('figure',cls,img)
}
function primary(b){
 b.dataset.primary654='';b.focus({preventScroll:true})
}
const departments=[['All','All Items'],['Play','Play'],['Devices','Devices'],['Rides','Rides']];
const symbols={
 All:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 Play:'M6 6h12c2 0 3 3 4 10 0 4-2 5-5 2l-2-2H9l-2 2c-3 3-5 2-5-2C3 9 4 6 6 6zM6 11h4M8 9v4m7-1h.1m2-2h.1',
 Devices:'M4 15V5a2 2 0 0 1 2-2h12v4M4 15v3a2 2 0 0 0 2 2h4m2-9a2 2 0 0 1 2-2h5a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-5a2 2 0 0 1-2-2zM16 18h1',
 Rides:'M9 16a4 4 0 1 1-8 0 4 4 0 1 1 8 0M23 16a4 4 0 1 1-8 0 4 4 0 1 1 8 0M5 16l5-8h6l-4 8H5m7 0-3-10H6m13 10L15 4h3'
};
function icon(dept){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg'),path=document.createElementNS(svg.namespaceURI,'path');
 svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
 path.setAttribute('d',symbols[dept]);svg.append(path);return svg
}
const sorts=[['default','Default'],['low','Price Low-High'],['high','Price High-Low'],['name','A-Z']];
const comparators={low:(a,b)=>a.tickets-b.tickets,high:(a,b)=>b.tickets-a.tickets,name:(a,b)=>a.name.localeCompare(b.name)};

export function techMarket134({active,openWin,equip,getKey,notice,read,remember,inside}){
 // Cart is scoped to one player visit. Tech inventory allows one of each.
 const cart=new Set(),requests=new Map();
 let window134=null,busy=false,paying=null;
 function open(section,focus){
  if(!active()||window134)return false;
  if(busy){notice('Checkout is still in progress.');return true}
  if(globalThis.BWActivities?.deny('tech',notice))return true;
  document.exitPointerLock?.();
  const body=el('div'),w=openWin({title:'Tyde Tech',cls:'boutique17 market134',node:body,onClose(){
   if(window134===w)window134=null
  }});
  if(!w)return false;
  window134=w;
  const live=()=>active()&&window134===w;
  const head=w.el.querySelector('header'),close=head.querySelector('[data-x]');
  const balance=el('strong'),wallet=el('div','wallet128',el('span','','Your balance'),balance);
  head.after(wallet,el('style','',css));
  let selected=focus?.key,scroll=null,dept='All',sort='default',query='',fresh=false,refresh;
  const owned=new Set();
  function snapshot(data){
   owned.clear();
   for(const r of data.items)if(r.qty>0&&techItem42(r.key)){
    owned.add(r.key);cart.delete(techItem42(r.key));requests.delete(r.key)
   }
   balance.textContent=money(data.tickets);fresh=true
  }
  async function load(){
   balance.textContent='Checking…';
   try{
    const data=await BWBag.state();if(!live())return;
    snapshot(data);refresh()
   }catch{
    if(live())balance.replaceChildren(button('Retry balance',load))
   }
  }
  async function charge(key,tickets,id){
   try{
    return await BWBag.rpc('bw_purchase',{p_key:key,p_req:id,p_currency:'tickets',p_packs:1,p_cost:tickets})
   }catch(e){
    if(!active()||!['network','server'].includes(e.why))throw e;
    // A lost reply may follow a committed purchase. Read the receipt and
    // refresh the real bag, never grant an item from a local pending key.
    const check=await BWBag.rpc('bw_tech_receipt42',{p_key:key,p_req:id});
    if(!active()||check.order?.key!==key||check.order.paid!==tickets)throw e;
    const data=await BWBag.state();
    if(!data.items.some(i=>i.key===key&&i.qty>0))throw e;
    return {...check.order,tickets:data.tickets}
   }
  }
  function page(title,classes,content,back){
   w.el.classList.toggle('product122',classes==='inspect19');
   w.el.classList.toggle('checkout128',classes==='basket128');
   w.el.ariaLabel='Tyde Tech · '+title;
   const heading=el('h2','',title);
   head.replaceChildren(heading,close);
   if(back){
    const b=button(classes==='inspect19'?'Back':'← Back',back,'back122');
    b.dataset.return148='';head.prepend(b)
   }
   body.className='s17 '+classes;body.replaceChildren(...content);w.body.scrollTop=0;
   return heading
  }
  function catalog(message=''){
   const rail=el('nav'),filters=el('div','filters33'),rack=el('div','rack33');
   rail.ariaLabel='Departments';rack.dataset.padScroll='';
   const main=el('div','main33',filters,rack),foot=el('div','foot33'),status=el('span','',message||'Choose an item to view it.');
   status.role='status';
   const goCart=button('',()=>{scroll=rack.scrollTop;basket(false)},'gold');
   foot.append(status,goCart);
   const head=page('TYDE TECH','catalog33',[rail,main,foot]);
   const title=el('span','collection115');head.append(title);
   function choose(key){dept=key;picker.value=key;search.value=query='';draw()}
   const picker=select('Department',departments,dept,choose);picker.className='picker33';
   const search=el('input');search.type='search';search.value=query;search.oninput=()=>{query=search.value;draw()};
   const sorter=select('Sort by',sorts,sort,k=>{sort=k;draw()});
   const number=el('span');number.role='status';filters.append(picker,search,sorter,number);
   for(const [k,name] of departments){
    const b=button(name,()=>choose(k));b.dataset.section=k;b.prepend(icon(k));rail.append(b)
   }
   refresh=()=>{
    goCart.textContent='Cart ('+cart.size+')'+(cart.size?' · '+money(sum([...cart])):'');
    for(const tile of rack.querySelectorAll('[data-sku]')){
     const row=techItem42(tile.dataset.sku);
     tile.querySelector('span')?.remove();
     if(cart.has(row)||owned.has(row.key))tile.append(el('span','',cart.has(row)?'In cart':'Owned'))
    }
   };
   function draw(restore=false){
    const q=query.trim().toLowerCase();
    const shown=stock.filter(r=>(dept==='All'||r.section===dept)&&(r.name+' '+r.section).toLowerCase().includes(q));
    if(comparators[sort])shown.sort(comparators[sort]);
    title.textContent=dept==='All'?'All Items':dept+' Collection';
    search.ariaLabel=search.placeholder='Search '+(dept==='All'?'all items':dept.toLowerCase())+'…';
    number.textContent=shown.length+(shown.length===1?' item':' items');
    for(const b of rail.children)b.setAttribute('aria-pressed',String(b.dataset.section===dept));
    rack.replaceChildren();
    for(const row of shown){
     const tile=button('',()=>{selected=row.key;scroll=rack.scrollTop;detail(row)});
     tile.dataset.sku=row.key;tile.append(photo(row),el('b','',row.name),el('small','',money(row.tickets)));rack.append(tile)
    }
    if(!shown.length)rack.append(button('No matches · Clear filters',()=>choose('All'),'more33'));
    refresh();
    if(!restore){rack.scrollTop=0;return}
    const key=selected||shown.find(r=>r.section===section)?.key;
    const tile=rack.querySelector('[data-sku="'+key+'"]')||rack.firstElementChild;
    primary(tile);
    if(scroll!=null)rack.scrollTop=scroll;
    else rack.scrollTop=tile.offsetTop-rack.firstElementChild.offsetTop
   }
   draw(true)
  }
  function detail(row){
   const {key,name,tickets}=row;
   const image=el('div','image122',photo(row,'turntable'));
   const label=el('div','name122',el('h3','',name)),title=el('div','title122',label,el('b','price',money(tickets)));
   const actions=el('div','purchase122'),extras=el('p','inspectBar19');
   const content=el('div','details122',title,el('p','',row.description),extras,actions);
   const h=page('Tyde Tech','inspect19',[image,content],()=>catalog());
   const brand=el('div','brand122');h.before(brand);brand.append(h,el('span','',row.section));
   const showCart=button('',()=>basket(false));
   const action=button('',()=>{
    if(!live()||!fresh||busy)return;
    if(owned.has(key)){w.close();equip(key);return}
    if(cart.has(row)){basket(false);return}
    cart.add(row);catalog(name+' added to cart.')
   },'gold');
   actions.append(showCart,action);
   refresh=()=>{
    const have=owned.has(key);
    extras.textContent=['volt-bike','tydal-sovereign','rc-car'].includes(key)?'Take it outside from Backpack → Gear & Outfits.':'Find it in Backpack → Gear & Outfits.';
    if(have){
     label.append(el('span','fit122','Owned'));
     extras.after(button('Backpack → Gear & Outfits',()=>{w.close();BWBag.open({tab:'Gear'})}))
    }
    showCart.textContent='Cart ('+cart.size+')';
    action.textContent=!fresh?'Checking…':have?(getKey()===key?'Pack away':key==='tydal-sovereign'?'Ride now':'Equip now'):cart.has(row)?'View cart':'Add to Cart';
    action.disabled=!fresh;showCart.hidden=cart.has(row)
   };
   refresh();primary(action)
  }
  function basket(review,message=''){
   const list=el('div','lines128'),status=el('p','',message),label=el('small'),cost=el('strong');
   status.role='status';list.dataset.padScroll='';
   const reviewAt=performance.now();
   const pay=button(review?'Buy':'Checkout',event=>{
    // A rapid double tap on Checkout is not a separate confirmation.
    if(review&&event.detail&&performance.now()-reviewAt<380)return;
    if(!live()||busy||pay.disabled||!cart.size)return;
    if(!inside()){status.textContent='Step inside Tyde Tech to check out.';return}
    if(globalThis.BWActivities?.deny('tech',notice))return;
    if(!review)return basket(true);
    checkout()
   },'gold');
   const footer=el('div','sum128',el('div','',label,cost),pay);
   const h=page(review?'Review order':'Cart','basket128',[list,status,footer],()=>{
    if(!busy)review?basket(false):catalog()
   });
   h.prepend(el('small','','Tyde Tech'));
   const back=head.firstElementChild;
   refresh=()=>{
    list.replaceChildren();
    for(const row of cart){
     const actions=el('div','qty128');
     const line=el('div','card17',photo(row,'photo26'),el('div','',el('b','',row.name),el('small','',money(row.tickets))),actions);
     const qty=el('b','','Qty 1');
     if(review)actions.append(qty,el('strong','',money(row.tickets)));
     else{
      const remove=button('Remove',()=>{
       const next=line.nextElementSibling||line.previousElementSibling;
       cart.delete(row);line.remove();totals();
       (next?.querySelector('button')||back).focus({preventScroll:true})
      },'remove128');
      remove.ariaLabel='Remove '+row.name;actions.append(remove,el('div','step128',qty))
     }
     list.append(line)
    }
    totals()
   };
   function totals(){
    if(!cart.size)list.append(el('p','','Your cart is empty. Go back to choose an item.'));
    label.textContent='Total · '+cart.size+(cart.size===1?' item':' items');
    cost.textContent=money(sum([...cart]));
    pay.disabled=!fresh||!cart.size||busy
   }
   refresh();primary(pay.disabled?back:pay);
   // The current server checks each distinct tech item under the player's
   // lock. Confirm the complete balance first. Keep one replay ID per item
   // and remove only acknowledged purchases, even if the window closes.
   async function checkout(){
    busy=true;pay.disabled=back.disabled=true;
    pay.textContent='Checking…';status.textContent='Checking your balance…';
    const bought=[];
    let failure='';
    try{
     const rows=[...cart],data=await BWBag.state();
     if(!live())return;
     snapshot(data);
     if(rows.length!==cart.size)throw Error('Already owned items removed. Review the new total.');
     if(data.tickets<sum(rows))throw Error('You need '+(sum(rows)-data.tickets).toLocaleString('en-US')+' more tickets.');
     for(const row of rows){
      if(!live()||!inside())break;
      const {key,tickets}=row;
      const pending=read()[key]?.id||requests.get(key);
      const id=pending||crypto.randomUUID();
      if(pending){
       const previous=await BWBag.rpc('bw_tech_receipt42',{p_key:key,p_req:id});
       if(!live()||!inside())break;
       // A confirmed item can since have been sold. Never reuse that old
       // purchase result as today's wallet balance or inventory snapshot.
       if(previous.order){
        requests.delete(key);
        if(read()[key]?.id===id)remember(key,null);
        throw Error('Your earlier order was paid. Check your gear before buying again.')
       }
      }
      requests.set(key,id);remember(key,{id,at:Date.now()});paying={key,id};
      status.textContent='Purchasing '+row.name+'…';
      try{
       const sale=await charge(key,tickets,id);
       if(!active())return;
       if(sale?.key!==key||sale.paid!==tickets)throw Error('Check your inventory before trying again.');
       bought.push({row,id});cart.delete(row);requests.delete(key);
       balance.textContent=money(sale.tickets)
      }catch(error){
       if(error.why&&!['network','server','signin'].includes(error.why)){
        if(read()[key]?.id===id)remember(key,null);
        requests.delete(key)
       }
       throw error
      }finally{paying=null}
     }
    }catch(e){failure=e.message||'Could not verify your order. Check your inventory.'}
    finally{busy=false}
    if(!active())return;
    if(live()){
     if(!cart.size&&bought.length)w.close();
     else basket(false,failure||'Return to Tyde Tech to finish checkout.')
    }
    if(bought.length){
     const total=sum(bought.map(b=>b.row));
     globalThis.bwReceipts19?.record({id:'bw_purchase:'+bought[0].id,total,
      detail:money(total)+(cart.size?' · '+cart.size+' left in your cart':' · Backpack → Gear & Outfits'),
      rows:bought.map(({row})=>({art:row.key,name:row.name,qty:1}))});
     for(const {row,id} of bought){
      owned.add(row.key);
      if(read()[row.key]?.id===id)remember(row.key,null)
     }
    }
   }
  }
  catalog();load();return true
 }
 // BWBag normally shows one receipt per RPC. Defer this checkout's receipts
 // until the whole list is processed. Other callers and recovery stay intact.
 return {open,get busy(){return busy},collect:(key,id)=>paying?.key===key&&paying.id===id}
}
