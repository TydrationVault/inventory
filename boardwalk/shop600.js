/* All values here are for display. The checkout service prices the order independently. */
(() => {
 const packs=[
  [1000,99,"Welcome Pack","Once per account"],
  [4500,499,"Pocket Change","For the pier"],
  [9500,999,"Boardwalk Bundle","Dog + collar"],
  [20000,1999,"Cottage Pack","One Cottage"],
  [50000,4999,"Beach House Pack","One Beach House"]
 ];
 const vaults=["paid","clothing","premium","premium_clothing"];
 const prices=[[1,5,10,15,25,50],[199,899,1699,2499,3999,7499],[699,3149,5999,8799,13999,26299]];
 function price(k,n,pack=false){
  if(!Number.isSafeInteger(n))return null;
  if(k==="tickets"){
   if(pack)return packs.find(x=>x[0]===n)?.[1]??null;
   return n>=1000&&n<=1000000&&n%10===0?Math.ceil(n/9):null
  }
  if(!vaults.includes(k)||n<1||n>100)return null;
  const cents=prices[k.startsWith("premium")?2:1],dp=[0];
  for(let i=1;i<=100;i++)dp[i]=Math.min(...prices[0].map((size,j)=>size>i?Infinity:dp[i-size]+cents[j]));
  return Math.min(...dp.slice(n))
 }
 const usd=n=>"$"+(n/100).toFixed(2),num=n=>n.toLocaleString("en-US");
 // Display only. The account service quotes each eligible copy against the
 // original payment, excluding extra openings from the paid quantity.
 function resale(cents,qty){
  if(!Number.isSafeInteger(cents)||!Number.isSafeInteger(qty)||cents<1||qty<1)return null;
  return Math.floor(9*cents/(2*qty))
 }
 const resaleRule="Eligible items from verified paid openings sell for 50% of the price per opening at 9 Tickets per cent, rounded down. Free and bonus openings have no Ticket resale value. Selling removes the copy. Choose one payout per copy.";
 const resaleNote=(cents,qty)=>num(resale(cents,qty))+" Tickets per eligible copy. "+resaleRule;
 let stripeLoad;
 function stripe(){
  if(window.Stripe)return Promise.resolve(window.Stripe);
  if(!stripeLoad)stripeLoad=new Promise((resolve,reject)=>{
   const s=document.createElement("script");s.src="https://js.stripe.com/endive/stripe.js";
   s.onload=()=>resolve(window.Stripe);s.onerror=()=>{stripeLoad=null;s.remove();reject(Error("Payment form unavailable. Check your connection."))};document.head.append(s)
  });
  return stripeLoad
 }
 window.BWCatalog6={packs,vaults,price,resale,resaleRule,resaleNote};
 window.makeShop6=function({visit,api,sb,hub,track,node,button,dialog,account,toast,inventory,sync}){
  let current=null,order=null,queued=null;
  const state=()=>visit()?.welcome6;
  // Only the server can confirm an order. Keep the last eight unresolved IDs
  // per player so a reload can retry even after a long interruption.
  const watching=new Map(),settled=new Set(),limit=8;
  let owner=null,pending=[];
  function saved(uid){
   if(owner!==uid){owner=uid;pending=[]}
   try{
    const a=JSON.parse(localStorage.getItem("bw6.receipts."+uid)||"[]");
    if(Array.isArray(a))pending=a.filter(id=>typeof id==="string"&&/^cs_(test|live)_\w{1,200}$/.test(id)).slice(-limit)
   }catch{}
   return pending
  }
  function remember(uid,id,keep){
   pending=saved(uid).filter(x=>x!==id);
   if(keep)pending=[...pending,id].slice(-limit);
   try{localStorage.setItem("bw6.receipts."+uid,JSON.stringify(pending))}catch{}
  }
  function watch(id,uid,immediate=false){
   if(!id||uid!==api.me()||settled.has(id)||(!immediate&&watching.has(id)))return;
   // Replacing this token cancels old timers and responses already in flight.
   const token={};
   watching.set(id,token);
   remember(uid,id,true);
   let attempt=0;
   const valid=()=>watching.get(id)===token&&uid===api.me()&&visit()?.inside;
   async function poll(){
    if(!valid())return;
    let result;
    try{result=(await sb.rpc("shop_receipt600",{p_session:id})).data}catch{}
    if(!valid())return;
    if(result?.paid||result?.expired){
     watching.delete(id);
     if(queued?.id===id)queued=null;
     if(!result.paid){remember(uid,id,false);return}
     watching.set(id,token);
     for(let i=0;i<80&&!window.bwReceipts19;i++){
      await new Promise(resolve=>setTimeout(resolve,250));
      if(!valid())return
     }
     watching.delete(id);
     settled.add(id);
     if(settled.size>32)settled.delete(settled.values().next().value);
     if(order?.id===id){order.paid=true;order.host.close()}
     // Payment is already committed. Present the receipt before unrelated lookups.
     const vault=result.kind==="vault"?"paid":vaults.includes(result.kind)?result.kind:null;
     if(uid!==api.me()||!visit()?.inside)return;
     const label=result.kind==="tickets"?"tickets":hub.names(result.kind==="vault"?"paid":result.kind)+" Vault"+(result.qty===1?"":"s");
     if(window.bwReceipts19)window.bwReceipts19.record({id:"shop600:"+id,cash26:true,detail:vault?"Saved in My Bag · Vaults":"Added to your account",rows:[{vault,qty:result.qty,
      name:num(result.qty)+" "+label,art:result.kind==="tickets"?"ticket":null,symbol:result.kind==="tickets"?"🎟️":"🔐"}]});
     else if(vault)window.bwVaults21.fallback(vault,result.qty);
     else toast("Added "+num(result.qty)+" "+label+"!",true);
     if(window.bwReceipts19)remember(uid,id,false);
     for(const fn of [sync,()=>window.BWBag.refresh(),()=>state()?.refresh()])Promise.resolve().then(()=>{if(uid===api.me())return fn()}).catch(()=>{});
     track("credited",result.kind,result.qty);
     if(current?.open)current.redraw?.();return
    }
    if(++attempt<52)setTimeout(poll,attempt<10?1100:attempt<20?3200:15000);
    else watching.delete(id)
   }
   poll()
  }
  function resume(){
   watching.clear();
   const uid=api.me();
   if(!uid||!visit()?.inside)return;
   for(const id of saved(uid))watch(id,uid)
  }
  window.addEventListener("online",resume);
  async function checkout(k,n,pack=false){
   if(globalThis.BWActivities?.deny('shop',toast))return;
   const cents=price(k,n,pack);
   if(cents==null||order||!visit()?.inside)return;
   const uid=api.me();
   if(window.BWGuest.isGuest()){
    current?.close();return account("create",()=>checkout(k,n,pack))
   }
   const signature=[uid,k,n,pack].join("/");
   if(!queued||signature!==queued.signature||Date.now()-queued.at>20*60000)queued={signature,req:crypto.randomUUID(),at:Date.now()};
   const req=queued;
   current?.close();
   const host=dialog("Secure checkout",()=>{
    if(order?.host!==host)return;
    const previous=order;order=null;previous.widget?.destroy();
    if(!previous.paid&&!previous.completed)track("checkout_closed",k,n)
   });
   order={host};
   const body=host.body;
   const name=k==="tickets"?"tickets":hub.names(k)+" Vault"+(n>1?"s":"");
   body.append(node("h3",num(n)+" "+name+" · "+usd(cents)+" USD"));
   if(k!=="tickets")body.append(node("p",resaleNote(cents,n)));
   body.append(node("p","Waiting for Stripe…"));
   track("checkout",k,n);
   const active=()=>host.open&&order?.host===host&&uid===api.me();
   try{
    const [Stripe,reply]=await Promise.all([stripe(),sb.functions.invoke("create-checkout",{body:{kind:k==="paid"?"vault":k,qty:n,pack,embedded:true,request_id:req.req}})]);
    if(!active())return;
    const data=reply.data;
    if(reply.error||!data?.client_secret||!data.session_id||!data.publishable_key){
     let err=data?.error;try{err=(await reply.error.context.json()).error}catch{}
     throw Error(typeof err==="string"&&err.length<165?err:"Checkout unavailable. Try again in a moment.")
    }
    const id=req.id=order.id=data.session_id;
    const widget=await Stripe(data.publishable_key).createEmbeddedCheckoutPage({
     fetchClientSecret:async()=>data.client_secret,
     onComplete(){
      if(active()){
       order.completed=true;body.replaceChildren(node("h3","Confirming your purchase…"),node("p","You can keep playing. Your balance will update when payment is confirmed."),button("Keep playing",()=>host.close()))
      }
      watch(id,uid,true)
     }
    });
    if(!active()){widget.destroy();return}
    order.widget=widget;
    const mount=node("div",null,"bw6-payment");
    body.lastChild.replaceWith(node("small","Pay by card or use an available wallet. Apple Pay and Google Pay appear on eligible devices."),mount);widget.mount(mount);watch(id,uid)
   }catch(error){
    if(!active())return;
    body.lastChild.textContent=error.message||"Couldn’t start checkout.";
    body.append(button("Back to Shop",()=>{
     // The dialog cleanup clears the active checkout on its asynchronous close event.
     host.addEventListener("close",()=>{if(uid===api.me())shop(k==="tickets"?"Tickets":"Vaults",k)},{once:true});
     host.close()
    }))
   }
  }
  async function shop(tab="Featured",which="paid",target=0){
   if(!visit()?.inside||order||globalThis.BWActivities?.deny('shop',toast))return;
   current?.close();const uid=api.me(),visitAtOpen=visit();
   const host=current=dialog("Pier Shop",()=>{if(current===host)current=null});
   host.classList.add("bw6-store");
   let home=null,available=null,failed=false,kind=vaults.includes(which)?which:"paid";
   const nav=node("nav",null,"bw6-tabs"),strip=node("small","Checking balance…","bw6-balance"),out=host.body;
   host.querySelector("header").after(nav);
   host.querySelector("header h2").after(strip);
   function go(to,key){tab=to;if(key)kind=key;paint()}
   for(const t of ["Featured","Vaults","Tickets","Homes","Pets"])nav.append(button(t,()=>go(t)));
   const lead=(h,p)=>{out.append(node("h3",h),node("p",p))};
   const grid=()=>{const g=node("div",null,"bw6-grid");out.append(g);return g};
   function card(g,h,p,fn,tag,img){
    const b=button("",fn,"bw6-card");if(img){const image=node("img");image.alt="";image.src=img;b.append(image)}
    b.append(node("b",h),node("span",p));if(tag)b.append(node("small",tag));g.append(b);return b
   }
   function custom(k,initial){
    const tickets=k==="tickets",min=tickets?1000:1,max=tickets?1000000:100,step=tickets?10:1;
    const row=node("div",null,"bw6-picker"),amount=node("input"),slider=node("input"),hint=node("small"),label=tickets?"tickets":"vaults";
    Object.assign(amount,{type:"number",inputMode:"numeric",min,max,step,value:initial,required:true});amount.setAttribute("aria-label","Custom "+label);
    const buy=button("",()=>checkout(k,amount.valueAsNumber),"bw6-gold");
    function edit(q){amount.value=String(q);update()}
    function change(d){edit(Math.min(max,Math.max(min,(amount.valueAsNumber||min)+d)))}
    const minus=button("−",()=>change(-step)),plus=button("+",()=>change(step));
    row.append(minus,amount,plus,buy);out.append(node("h3","Custom "+label),row);
    if(tickets){Object.assign(slider,{type:"range",min,step,max:Math.max(50000,initial),value:initial});slider.setAttribute("aria-label","Choose tickets");slider.oninput=()=>edit(slider.valueAsNumber);out.append(slider)}
    out.append(hint);
    function update(){
     const n=amount.valueAsNumber,c=price(k,n);
     buy.disabled=c===null;minus.disabled=n<=min;plus.disabled=n>=max;
     buy.textContent=c===null?"Check amount":"Buy · "+usd(c);
     if(c==null){hint.textContent=tickets?"Enter 1,000 to 1,000,000 in steps of 10.":"Choose 1 to 100 whole vaults.";return}
     slider.max=Math.max(50000,n);slider.value=n;
     const suggestion=tickets?packs.find(([q,a])=>q>=n&&a<=c&&(q!==1000||available)):prices[0].map(q=>[q,price(k,q)]).find(([q,a])=>q>n&&a<=c);
     hint.textContent=tickets?"9 tickets per cent. The total rounds up to the next cent.":num(resale(c,n))+" Tickets per eligible copy on resale.";
     if(suggestion){const [q,a]=suggestion;hint.append(button("Get "+num(q)+" for "+usd(a),()=>checkout(k,q,tickets),"bw6-link"))}
    }
    amount.oninput=update;update()
   }
   function paint(){
    out.replaceChildren();out.scrollTop=0;
    for(const b of nav.children)b.setAttribute("aria-pressed",String(b.textContent===tab));
    track("preview",tab==="Vaults"?kind:tab);
    if(tab==="Featured"){
     const cover=button("","", "bw6-feature");
     cover.onclick=()=>go("Homes");cover.append(node("small","SHORE STREET"),node("b","A place by the sea"),node("span","Tour all three homes →"));out.append(cover);
     const g=grid();
     card(g,"Open a vault","Clothing and collectibles",()=>go("Vaults"),"From $1.99","vault-opening/safe-premium.webp");
     card(g,"Ticket packs","Earn in play or top up",()=>go("Tickets"),available?"Welcome · $0.99":"See prices","home/nav_shop.webp");
     card(g,"Meet the dogs","Preview five companions",()=>go("Pets"),"7,500 tickets each","boardwalk/dog-golden.webp");
     card(g,"My Vaults","Open your saved Vaults",()=>{host.close();window.BWBag.view19("Vaults")},"Open inventory","vault-opening/safe.webp")
    }
    if(tab==="Tickets"){
     lead("Take your pick","Win tickets at games and wheels, or buy a pack. All prices in USD.");
     const g=grid();
     for(const [n,c,name,badge] of packs){
      if(n===1000&&available!==true)continue;
      const b=card(g,num(n)+" tickets",name+" · "+usd(c),()=>checkout("tickets",n,true),badge);
      if(n===1000)b.classList.add("welcome23")
     }
     if(target)out.append(node("p","You need "+num(target)+" more tickets. Custom orders round up to the next 10, minimum 1,000."));
     custom("tickets",Math.max(1000,Math.ceil(target/10)*10))
    }
    if(tab==="Vaults"){
     const types=node("div",null,"bw6-kinds");out.append(types);
     for(const k of vaults){
      const b=button(hub.names(k),()=>go("Vaults",k));b.prepend(hub.cover(k));b.setAttribute("aria-pressed",String(k===kind));types.append(b)
     }
     const saved=button("Open saved Vaults",()=>{host.close();window.BWBag.view19("Vaults",kind)});
     const owned=grid();owned.append(saved,button("My collection",()=>{host.close();inventory()}));
     const wear=kind.includes("clothing");
     lead(hub.names(kind)+" Vaults",(wear?"One random wearable per opening.":"Open for a random collectible or reward.")+(kind.startsWith("premium")?" Premium openings are purchase only.":" Earn a free Normal opening every 6 hours."));
     out.append(node("small",resaleRule));
     const odds=node("details");odds.append(node("summary","View prizes and odds"));odds.ontoggle=()=>{if(odds.open&&!odds.querySelector("section"))odds.append(hub.preview(kind))};out.append(odds);
     const g=grid();
     for(const n of prices[0]){
      const cents=price(kind,n),pct=Math.floor(100*(1-cents/n/price(kind,1)));
      card(g,n+" × "+(n===1?"Single":"Bundle"),usd(cents),()=>checkout(kind,n),(pct?"Save "+pct+"% · ":"")+"Resale "+num(resale(cents,n))+" Tickets each")
     }
     custom(kind,3)
    }
    if(tab==="Homes"||tab==="Pets"){
     if(!home){lead(failed?"Couldn’t check your account":"Checking your collection…","");if(failed)out.append(button("Retry",refresh));return}
     const pets=tab==="Pets";
     lead(pets?"Find a companion":"Shore Street",pets?"Finish the trainer’s lesson to adopt. Custom collars cost 750 tickets. Trail collars at Salty Paws start at 1,200.":"Take a free walking tour before you decide. Owning a Cottage gives you 20,000 tickets of credit toward a Beach House.");
     const gridEl=grid();
     const rows=pets?home.breeds:home.homes;
     for(const h of rows||[]){
      const key=h.key,owned=pets?home.dogs?.some(d=>d.breed===key):h.owned;
      const name=pets?h.name:({starter:"Starter Home",cottage:"Cottage",beach_house:"Beach House"})[key];
      const text=pets?"Meet "+name:({starter:"4 displays · 2 guests",cottage:"15 displays · 6 guests",beach_house:"43 displays · 12 guests"})[key];
      const pct=h.price==null?0:Math.max(0,h.price-home.tickets);
      const action=()=>{host.close();state()?.open(key,pets)};
      const b=card(gridEl,name,owned?"Owned":h.price==null?"Unavailable":h.price?num(h.price)+" tickets":"Free",action,text,pets?"boardwalk/dog-"+({german_shepherd:"shepherd",golden_retriever:"golden",french_bulldog:"frenchie"}[key]||key)+".webp":null);
      if(!pets)b.append(node("span",owned?"Visit →":"Tour or unlock →"));
      if(!owned&&pct){
       const row=node("div",null,"bw6-deficit");row.append(node("b",num(pct)+" tickets to go"),button("Buy missing tickets",()=>{target=pct;go("Tickets")}),button("Keep earning",()=>{host.close();state()?.earn()}));
       // Keep the missing tickets with the home or dog they belong to.
       const slot=node("div",null,"bw6-slot31");gridEl.append(slot);slot.append(b,row)
      }
     }
    }
   }
   async function refresh(){
    const [h,w]=await Promise.allSettled([sb.rpc("home_state"),window.BWGuest.isGuest()?Promise.resolve({data:false}):sb.rpc("shop_starter600")]);
    if(!host.open||uid!==api.me()||visitAtOpen!==visit())return;
    home=h.value?.data?.ok?h.value.data:null;available=w.value?.data===true;
    strip.textContent=home?num(home.tickets)+" tickets":"Balance unavailable";failed=!home;
    if(!out.querySelector("input:focus")&&!out.querySelector("details[open]"))paint()
   }
   host.redraw=refresh;paint();refresh()
  }
  let help23;
  function ticketHelp(shortfall=0){
   const v=visit(),uid=api.me();
   if(!v?.inside||!uid||order||help23?.open)return;
   const panel=help23=dialog("Don't have enough tickets? Go here...",()=>{if(help23===panel)help23=null});
   panel.classList.add("short23");
   const live=()=>panel.open&&v===visit()&&uid===api.me()&&!v.ac?.signal.aborted;
   const short=Number.isSafeInteger(shortfall)&&shortfall>0?shortfall:0;
   const hint=node("p","Checking nearby activities…"),place=node("strong"),distance=node("small");
   hint.setAttribute("role","status");
   const route=button("",()=>choose(place.dataset.key),"route23");
   route.hidden=true;route.dataset.primary654="";
   const arrow=node("span","➤","pointer23"),where=node("span");
   arrow.setAttribute("aria-hidden","true");where.append(place,distance);route.append(arrow,where);
   const pack=node("div",null,"pack23");
   pack.append(node("span","Welcome Pack"),node("b","1,000 Tickets"),node("strong","$0.99"),node("small","Once per account"));
   pack.hidden=true;
   const store=button("Open Ticket Shop",()=>{
    if(!live()||globalThis.BWActivities?.deny("shop",toast))return;
    panel.close();shop("Tickets","paid",short)
   },"bw6-gold");
   const back=button("Back",()=>panel.close(),"bw6-link");
   if(short)panel.body.append(node("strong",num(short)+" more tickets needed","gap23"));
   panel.body.append(hint,route,pack,store,back);
   const open=k=>globalThis.BWActivities?.open(k)!==false;
   store.hidden=!open("shop");
   const names={rings:"Ring Toss",cans:"Can Knockdown",hoops:"Hoop Shot",laser:"Laser Challenger",wheel516:"Ticket Wheel"};
   function locate(options){
    const town=v.world?.town||api.flag("town514");
    const p=v.world?.snapshot?.();
    let best;
    for(const k of options){
     if(!Object.hasOwn(names,k)||!open(k))continue;
     const at=town?.points?.[k],d=town?.route?.(k);
     const meters=d?.meters??(at&&p?Math.hypot(at[0]-p.x,at[1]-p.z):Infinity);
     if(Number.isFinite(meters)&&(!best||meters<best.meters))best={key:k,meters,angle:d?.angle}
    }
    return best
   }
   function choose(key){
    if(!live()||!key)return;
    if(!open(key))return check();
    current?.close();panel.close();
    v.win?.close();
    state()?.ticketRoute?.(key);
    toast("Follow the arrow to "+names[key])
   }
   async function check(){
    if(!live())return;
    route.hidden=pack.hidden=true;hint.textContent="Checking nearby activities…";
    try{
     const {data,error}=await sb.rpc("bw_ticket_options23");
     if(!live())return;
     if(error||!Array.isArray(data?.available))throw Error();
     store.hidden=data.shop!==true||!open("shop");
     pack.hidden=store.hidden||data.welcome!==true||window.BWGuest?.isGuest?.();
     const best=locate(data.available);
     if(!best){
      hint.textContent="No free ticket games are available right now. Check back soon or open Quests for more ways to earn.";
      return
     }
     const {key,meters,angle}=best;
     hint.textContent="Earn tickets for free nearby";
     place.textContent=names[key];place.dataset.key=key;
     distance.textContent=Math.round(meters)+" m · Show the way";
     arrow.style.transform="rotate("+((angle||0)-Math.PI/2)+"rad)";
     route.hidden=false;
     if(window.BWPad?.mode()==="pad"&&panel.contains(document.activeElement))route.focus({preventScroll:true})
    }catch{
     if(live()){
      hint.textContent="Couldn’t check which games are open.";
      const retry=button("Check again",()=>{retry.remove();check()});hint.after(retry)
     }
    }
   }
   check()
  }
  return {shop,resume,ticketHelp}
 }
})();
