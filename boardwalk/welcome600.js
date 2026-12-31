/* Welcome tour. Only server receipts advance the pier route. Local preferences
   remember dismissed tips, never authorize inventory or payment. */
window.startWelcome6=function({game,sb,hub,me,sync,logout,readProfile}){
 const api=game.api,visit=()=>game._.S,guest=window.BWGuest;
 const node=(tag,text,cls)=>{const el=document.createElement(tag);if(text!=null)el.textContent=text;if(cls)el.className=cls;return el};
 const button=(name,fn,cls)=>{const el=node("button",name,cls);el.type="button";if(typeof fn==="function")el.onclick=fn;return el};
 const read=k=>{try{return localStorage.getItem(k)}catch{return null}};
 const remember=(k,t="1")=>{try{localStorage.setItem(k,t)}catch{}};
 let pointerModule;
 const guidePointer=()=>pointerModule??=import("./point654.js");
 const prefs=k=>"bw6."+api.me()+"."+k;
 const enabled=()=>window.BWTutorial?.enabled()===true;
 const active=new Set();
 let session=crypto.randomUUID(),tip=null,tour=null,toastTimer,busy=false;
 function track(action,product="",qty=0){
  if(!api.me())return;
  Promise.resolve(sb.rpc("bw_metric600",{p_visit:session,p_event:action,p_detail:product,p_qty:Number.isSafeInteger(qty)?qty:0})).catch(()=>{})
 }
 function toast(text,cheer=false){
  document.querySelector(".bw6-toast")?.remove();
  const note=node("div",text,"bw6-toast");note.setAttribute("role","status");
  (document.querySelector("dialog[open]")||document.body).append(note);
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>note.remove(),4800);
  if(cheer){
   window.BWBag?.confetti10?.(visit()?.el);
   try{
    const audio=api.audio();if(!audio||api.get("muted"))return;
    const oscillator=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime;
    oscillator.frequency.setValueAtTime(620,t);oscillator.frequency.exponentialRampToValueAtTime(1240,t+.16);
    gain.gain.setValueAtTime(.16*api.get("effects")*api.get("master")/10000,t);
    gain.gain.exponentialRampToValueAtTime(.0001,t+.42);
    oscillator.connect(gain).connect(audio.destination);oscillator.start();oscillator.stop(t+.44)
   }catch{}
  }
 }
 function dialog(title,cleanup,soft=false){
  const d=node("dialog",null,"bw6-dialog"+(soft?" bw6-soft":""));
  const head=node("header"),body=d.body=node("div",null,"bw6-body"),x=button("×",()=>d.close(),"bw6-x");
  d.setAttribute("aria-label",title);x.setAttribute("aria-label","Close");
  head.append(node("h2",title),x);d.append(head,body);
  const v=visit();
  if(document.pointerLockElement)document.exitPointerLock?.();
  const held="bw6-"+crypto.randomUUID();
  const hold=on=>{if(v&&v===visit())api.hold(held,on)};
  const origin=document.activeElement;
  active.add(d);document.body.append(d);
  if(soft){
   d.addEventListener("focusin",()=>hold(true));
   d.addEventListener("focusout",()=>queueMicrotask(()=>hold(d.contains(document.activeElement))));
   d.show();document.activeElement?.blur()
  }else{
   hold(true);d.showModal();
   if(window.BWPad?.mode()==="pad")requestAnimationFrame(()=>{
    if(!d.open||document.activeElement!==x)return;
    const buttons=[...d.body.querySelectorAll("button,input,select")].filter(control=>!control.disabled&&control.offsetWidth);
    (buttons.find(control=>control.matches(".bw6-gold,[data-primary654]"))||buttons[0])?.focus({preventScroll:true})
   })
  }
  d.addEventListener("close",()=>{active.delete(d);hold(false);d.remove();cleanup?.();
   if(!soft&&v&&v===visit()&&origin?.isConnected&&!document.querySelector("dialog[open]")&&v.win?.el.contains(origin))origin.focus({preventScroll:true})},{once:true});
  d.addEventListener("keydown",e=>{if(soft&&e.key==="Escape")d.close();e.stopPropagation()});
  return d
 }
 function clearDialogs(){for(const d of active)d.close()}
 function inventory(){window.bwVaultInventory144?.({})}
 const {shop,resume,ticketHelp}=window.makeShop6({visit,api,sb,hub,node,button,dialog,toast,account,track,inventory,sync});
 function formError(error){return typeof error?.message==="string"&&error.message.length<180?error.message:"Couldn’t finish that request. Try again."}
 function signupAvatar(form){
  const prior=me()?.avatar?.island70;
  let selected=prior?.body==="female"?"female":"male";
  const options=node("div",null,"bw70-choose");
  options.setAttribute("role","group");options.setAttribute("aria-label","Choose an avatar");
  options.append(node("style",`
   .bw6-account .bw70-choose{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}
   .bw6-account .bw70-choose>span{grid-column:1/-1;font-size:14px}
   .bw6-account .bw70-choose button{display:flex;align-items:center;justify-content:center;gap:7px;min-width:0;padding:4px 6px;font-weight:750}
   .bw6-account .bw70-choose img{width:clamp(34px,12vw,46px);height:42px;object-fit:cover;object-position:50% 9%;border-radius:9px}
  `),node("span","Choose an avatar · Switch anytime"));
  const choices=["male","female"].map(body=>{
   const b=button(body==="male"?"Male":"Female",()=>{
    selected=body;
    for(const option of choices)option.setAttribute("aria-pressed",String(option===b))
   });
   b.setAttribute("aria-pressed",String(body===selected));
   const img=node("img");img.alt="";img.draggable=false;img.onerror=()=>img.remove();
   img.src="boardwalk/avatars/"+body+"/portrait.webp";b.prepend(img);return b
  });
  const draft=window.bw70.signupDraft();
  const customize=button("Customize my avatar",()=>draft.customize(customize,selected,body=>{
   choices[body==="female"?1:0].click()
  }));
  customize.style.gridColumn="1/-1";customize.style.minHeight="44px";
  options.append(...choices,customize);form.append(options);
  return Object.assign(()=>draft.get(selected),{bindGuest:draft.bindGuest})
 }
 function account(mode="auto",after){
  if(busy)return;
  clearDialogs();
  if(mode==="auto")mode=guest.isGuest()?"create":"mine";
  if(mode==="mine")return api.settings43?.();
  const save=mode==="save",reg=mode!=="login";
  const d=dialog(save?"Save Your Progress & Loot!":reg?"Create Account":"Welcome back",()=>{if(!game.on&&!busy&&!after&&!document.querySelector("dialog[open]"))location.replace("./")},save);
  d.classList.add("bw6-account");
  const f=node("form"),err=node("p",null,"bw6-error");err.setAttribute("role","alert");
  if(reg)d.body.append(node("p",after?"Create an account first so your purchase stays with you.":"Make a quick account to keep your items, tickets and quests. Guest progress can be lost when you leave."));
  else if(guest.isGuest()&&me())d.body.append(node("p","Signing in switches to your saved character. Temporary loot stays with the guest."));
  function field(label,name,type,auto){
   const l=node("label",label),i=node("input");Object.assign(i,{name,type,autocomplete:auto,required:true});
   if(type!=="password"){i.autocapitalize="none";i.spellcheck=false}
   l.append(i);f.append(l);return i
  }
  const email=reg?field("Email","email","email","email"):null,user=field("Username","username","text","username"),pass=field("Password","password","password",reg?"new-password":"current-password");
  if(reg){
   user.placeholder="3–30 characters";pass.placeholder="At least 6 characters"
  }
  const chosen=reg?signupAvatar(f):null;
  const submit=button(reg?"Create Account":"Sign in",null,"bw6-gold");submit.type="submit";
  f.append(err,submit);d.body.append(f);
  if(me()&&guest.isGuest())d.body.append(button("Continue as Guest",()=>{d.close();track("save_later")}));
  if(!reg){
   const forgot=node("a","Forgot password?");forgot.href="game.html?forgot=1";d.body.append(forgot)
  }
  d.body.append(button(reg?"Already registered? Sign in":"Create a new account",()=>account(reg?"login":"create",after),"bw6-link"));
  f.onsubmit=async e=>{
   e.preventDefault();if(busy)return;busy=true;submit.disabled=true;err.textContent="";
   d.oncancel=e=>e.preventDefault();d.querySelectorAll("button").forEach(b=>b.disabled=true);
   try{
    const uid=api.me();
    if(reg){
     guest.valid(user.value,pass.value);
     const recovery=email.value.trim();
     if(!/^[^@\s,;<>]+@[^@\s,;<>]+\.[^@\s,;<>]+$/.test(recovery)||/@players\.tydrationvault\.com$/i.test(recovery))throw Error("Enter a valid email for password resets.");
     chosen.bindGuest(me()||await guest.start());
     await guest.register({username:user.value.trim(),password:pass.value,email:recovery,island70:chosen()});
     track("registered")
    }else await guest.signIn({username:user.value.trim(),password:pass.value});
    pass.value="";d.close();await Promise.allSettled([sync(),tour?.refresh()]);
    if(uid&&uid!==api.me()&&game.on){
     if(after)sessionStorage.setItem("bw6.returnShop","1");
     location.replace("game.html?join=1");return
    }
    if(!game.on)await join(reg||!!after);
    toast(reg?"Congrats, welcome to The Boardwalk!":"Welcome back!",true);
    if(after)setTimeout(after,120)
   }catch(ex){
    err.textContent=formError(ex);
    err.scrollIntoView({block:"nearest"})
   }
   finally{busy=false;d.oncancel=null;d.querySelectorAll("button").forEach(b=>b.disabled=false)}
  };
  if(!save)(email||user).focus()
 }
 async function signOut(){
  if(guest.isGuest())return account("create");
  if(busy)return;
  busy=true;
  try{await logout();location.replace("./")}catch{toast("Sign out failed. Please try again.")}finally{busy=false}
 }
 function avatar(){visit()?.welcome6?.avatar()}
 function removeTip(){
  tip?.remove();tip=null;

 }
 function say(key,title,copy,actions=[],target,animate){
  const parent=visit()?.el;if(!parent||!enabled())return;
  const actionLabels=JSON.stringify(actions.map(([label])=>label));
  if(tip?.dataset.key===key&&tip.isConnected&&tip.dataset.actions===actionLabels&&
     tip.querySelector("b + span")?.textContent===copy&&tip.querySelector("b")?.textContent===title)return;
  removeTip();tip=node("aside",null,"bw6-tip");tip.dataset.key=key;tip.dataset.actions=actionLabels;tip.setAttribute("aria-live","polite");
  if(["wheel516","vaultlive","itemwheel517","meetKai","move","look","controller"].includes(key)){
   const stop=key==="meetKai"?"kaiGuide":key;
   tip.dataset.guide=["wheel516","vaultlive","itemwheel517","kaiGuide"].includes(stop)&&window.BWTutorial?.at(stop)?"arrived":"route"
  }
  if(target)tour?.point("instruction",target,key);
  if(animate){
   const hand=node("span",null,"bw6-hand "+animate);
   hand.innerHTML='<svg viewBox="0 0 48 56" fill="#ffefd2" stroke="#643c26" stroke-width="2.6" stroke-linejoin="round"><path d="M16 27V7a4 4 0 0 1 8 0v14a4 4 0 0 1 8 0v3a4 4 0 0 1 7 2v2a4 4 0 0 1 6 3v9l-7 12H19L4 33c-3-6 3-9 7-5l5 5z"/></svg>';
   tip.append(hand)
  }
  tip.append(node("b",title),node("span",copy));
  for(const [label,cb] of actions)tip.append(button(label,()=>{removeTip();cb()}));
  const panel=key.startsWith("settings")?parent.querySelector(".bw-settings .bw-scroll"):null;
  if(panel)panel.prepend(tip);else parent.append(tip)
 }
 const kaiStop="kaiGuide";
 // Skip a closed station until it opens again. Never mark a stop complete.
 const open=id=>globalThis.BWActivities?.open(id)!==false;
 const nextStop=flags=>stops.find(([key,id])=>!flags[key]&&open(id)&&
  (id!=='vaultlive'||flags.prize||open('wheel516')));
 const stops=[
  ["prize","wheel516","Spin the Ticket Wheel","Choose Spin for free tickets and your first vault."],
  ["vault","vaultlive","Open your first vault","Choose Collectible, then Open Vault to reveal your prize."],
  ["item","itemwheel517","Spin the Prize Wheel","Spin for a prize. Find it in Backpack."]
 ];
 const tabs=[
  ["Sound","Proximity voice is on by default after the waiting period. Your mic starts on push to talk. Mute or adjust audio here. Use Players to mute, block or report someone."],
  ["Camera","Adjust swipe, mouse and controller sensitivity."],
  ["Display","Try lighter graphics if movement feels slow."],
  ["Controls","Check key bindings and customize your controller."],
 ];
 function mount(v){
  if(tour?.v===v)return;
  unmount();session=crypto.randomUUID();
  const t=tour={v,start:performance.now(),step:null,rev:0,next:0,flags:{},menu:0};
  const live=()=>tour===t&&visit()===v&&v.inside;
  const seen=k=>read(prefs(k))==="1";
  const mark=k=>{remember(prefs(k));removeTip()};
  const dismiss=k=>[["Got it",()=>mark(k)]];
  const touch=()=>window.BWPad?.mode ? window.BWPad.mode()==="touch" : matchMedia("(pointer:coarse)").matches;
  const isPad=()=>window.BWPad?.mode()==="pad";
  const root=v.el;
  let pointers;
  guidePointer().then(module=>{if(live())pointers=module.tutorialPointer(root)}).catch(()=>{});
  const controlIn=(scope,selector)=>[...scope.querySelectorAll(selector)].find(b=>b.offsetWidth&&!b.disabled&&!b.closest('[hidden]'));
  t.point=(channel,selector,key,done)=>{
   const target=selector&&controlIn(root,selector);
   pointers?.show(channel,target,key,2,done);
  };
  function welcomeCue(stop,guide,onOverlay){
   if(!pointers)return;
   if(!guide){
    pointers.show("welcome",null);pointers.show("instruction",null);return
   }
   let target=null;
   const id=stop?.[1];
   const panel=v.win?.el||document.querySelector("#wvDialog516[open]");
   if(id&&panel){
    const title=panel.getAttribute("aria-label")||panel.querySelector("h2,h3")?.textContent||"";
    if(id==="wheel516"&&/ticket wheel/i.test(title))target=controlIn(panel,".wh516-btn");
    if(id==="itemwheel517"&&/prize wheel/i.test(title))target=[...panel.querySelectorAll("button")].find(b=>!b.disabled&&b.offsetWidth&&/^spin/i.test(b.textContent.trim()));
    if(id==="vaultlive"&&/vault/i.test(title))target=controlIn(panel,'button[data-vl="paid"],button[data-vault="paid"]')||
     [...panel.querySelectorAll("button")].find(b=>!b.disabled&&b.offsetWidth&&/^Open Vault/i.test(b.textContent.trim()));
   }
   if(id&&!onOverlay)target=controlIn(root,'button[data-station="'+id+'"]');
   if(!stop&&!onOverlay&&ctrlAvailable())target=controlIn(root,'[data-station="surfer"],[data-station="kaiGuide"]');
   pointers.show("welcome",target,target&&[id,target.dataset.vl,target.dataset.station,target.textContent.trim()].join("|"),3)
  }
  function ctrlAvailable(){
   const ctrl=window.BWTutorial,quest=ctrl?.quest();
   return !nextStop(t.flags)&&open('stories')&&!t.flags.kai&&(!quest||quest.id!=="kai-01"||quest.state==="open")&&ctrl?.at(kaiStop)
  }

  const shopButton=button("Shop",()=>{if(!root.querySelector(".bw512-tour"))shop()},"bw6-shop");
  shopButton.innerHTML='<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 8h16l1 13H3zM8 10V6a4 4 0 0 1 8 0v4"/></svg>Shop';
  shopButton.dataset.feature="shop6";shopButton.title="Shop";root.append(shopButton);t.launch=shopButton;
  track("entered");resume();
  try{const dest=sessionStorage.getItem("bw6.returnShop");
   if(dest){
    sessionStorage.removeItem("bw6.returnShop");
    if(dest==="tickets")shop("Tickets");
    else if(["paid","vault","clothing","premium","premium_clothing"].includes(dest))shop("Vaults",dest==="vault"?"paid":dest);
    else shop()
   }}catch{}
  t.refresh=async()=>{
   if(!live())return;
   const rev=++t.rev;
   try{
    const data=await guest.status();if(!live()||rev!==t.rev)return;
    if(!data){t.next=performance.now()+5000;return}
    t.flags=data;t.next=performance.now()+12000;
    if(!data.intro||data.hustle&&!data.guest)t.next=Infinity;
    update()
   }catch{if(live()&&rev===t.rev)t.next=performance.now()+5000}
  };
  t.input=(moving,run,looking)=>{
   if(!enabled()||!live()||!t.flags.intro||!api.free()||!tip)return;
   if(tip.dataset.key==="move"&&moving){mark("move");track("move");return}
   if(tip.dataset.key==="look"&&looking){mark("look");track("look")}
  };
  t.saved=()=>{if(t.flags.mack){mark("avatar");t.upsell=true}};
  t.changed=()=>{t.next=performance.now()+100};
  t.stepMenu=()=>{
   if(!v.menu)return false;
   if(!t.menu)t.menu=1;
   const i=t.menu-1,tab=tabs[i];
   if(!tab)return false;
   const selector="#bw-tab-"+i;
   const selected=root.querySelector(selector)?.getAttribute("aria-selected")==="true";
   const next=()=>{if(i===tabs.length-1){mark("settings");t.menu=0}else t.menu++};
   t.point("instruction",selected?null:selector,"settings"+i,next);
   say("settings"+i,tab[0],tab[1],selected?[[i===tabs.length-1?"Done":"Next",next]]:[]);return true
  };
  const now=()=>performance.now();
  function update(){
   if(!live())return;
   const f=t.flags,ctrl=window.BWTutorial;
   const blocked=Array.from(active).some(d=>d.open)||document.querySelector("dialog[open]")||v.win||v.award10||root.querySelector(".bw513-live,.bw511-arcade,.bw512-tour");
   shopButton.inert=!!v.win?.el?.classList.contains("bw512-tour");
   shopButton.hidden=!!(blocked||v.menu||root.classList.contains("choosing18")||window.hall516?.fighting||root.querySelector(".bw-load:not([hidden])"));
   if(!ctrl)return;
   const stop=nextStop(f);
   const guide=f.intro&&enabled();
   const story=ctrl.quest();
   const startedStates=["active","ready","done"];
   const kaiStarted=f.kai||startedStates.includes(f.quests?.["kai-01"])||
     (story?.id==="kai-01"&&startedStates.includes(story.state));
   const findingKai=!stop&&!kaiStarted&&open('stories');
   const route=guide?(stop?.[1]||(findingKai?kaiStop:null)):null;
   if(t.step!==route||t.ctrl!==ctrl){ctrl.route(route);t.step=route;t.ctrl=ctrl;if(route)track("stop",route)}
   welcomeCue(stop,guide&&!document.hidden,blocked);
   if(v.win?.el?.matches(".bw512-tour,.greeting46")){removeTip();pointers?.show("instruction",null);return}
   if(v.win?.el.classList.contains("nav43")&&guide){
    removeTip();
    const id=f.mack&&!seen("avatar")?"edit6":f.kai&&!f.mack&&!seen("settings")?"settings":null;
    t.point("instruction",id&&'.nav43 [data-feature="'+id+'"]',"dest"+id);return
   }
   if(!f.intro||blocked||document.hidden){pointers?.show("instruction",null);removeTip();return}
   if(!guide){removeTip();return}
   if(v.menu){
    if(f.kai&&!seen("settings"))t.stepMenu();else removeTip();
    return
   }
   if(t.menu){mark("settings");t.menu=0}
   if(!api.free()){removeTip();return}
   if(!stop&&f.guest&&!seen("save")&&(f.kai||now()-t.start>=180000)){
    mark("save");track("save_shown");account("save");return
   }
   if(stop){
    const [k,id,title,info]=stop;
    const binding=window.BWPad?.hint?.("interact","E")||"E";
    const prefix=!ctrl.at(id)?"":isPad()?"Press "+binding+" to interact. ":
      touch()?"Tap the station button. ":"Press "+binding+" to interact. ";
    const short=matchMedia("(max-width:760px) and (max-height:800px),(pointer:coarse) and (max-height:800px)").matches;
    const cue=touch()?"Tap":("Press "+binding);
    const hint=id==="vaultlive"?"Open":"Spin";
    return say(id,short?(prefix?cue+" → "+hint:title):title,short?"":prefix+info,[[short?"Skip":"Skip tutorial",()=>{if(live()&&enabled())ctrl.toggle()}]])
   }
   if(!kaiStarted&&!open('stories')){pointers?.show('instruction',null);removeTip();return}
   if(!seen("controller")&&!f.kai&&(isPad()||touch()))mark("controller");
   if(!seen("controller")&&!f.kai)return say("controller","Controller support","Playing on PC? You can plug in and play with a controller anytime!",[["Find Kai",()=>{mark("controller");t.changed()}],["Dismiss",()=>mark("controller")]]);
   if(!f.kai){
    const mobile=touch()&&!isPad(),short=mobile&&matchMedia("(max-height:800px)").matches;
    if(!seen("move"))return say("move",short?"Drag the left joystick":"On your way to Kai",short?"":isPad()?"Move the left stick to walk.":mobile?"Drag the left joystick to walk.":"Press W, A, S or D to walk.",[["Skip",()=>mark("move")]],null,mobile?"drag":"");
    if(!seen("look"))return say("look",short?"Swipe on the right to turn":"Look around",short?"":isPad()?"Turn with the right stick.":mobile?"Swipe on the right to turn the camera.":"Drag with the mouse to turn your camera.",[["Skip",()=>mark("look")]],null,mobile?"swipe":"");
    if(findingKai)return say("meetKai",short?(ctrl.at(kaiStop)?"Talk to Kai":"Find Kai at Surf School"):"Meet Kai at Surf School",short?"":ctrl.at(kaiStop)?
      "Choose Talk to Kai, then Accept First Footprints.":"Follow the gold route to Surf School.");
    removeTip();return
   }
   if(!f.mack&&!seen("settings")){
    t.point("instruction",'[data-feature="menu"]',"open-settings");
    return say("menufalse","On your way to Mack","Choose Menu → Settings to adjust voice, sound and controls.")
   }
   if(f.mack&&!seen("avatar")){
    t.point("instruction",'[data-feature="menu"]',"open-avatar");
    return say("avatarfalse","Make your look your own",isPad()?"Open "+window.BWPad.prompt("menu")+" → Edit Avatar. Pick a style and save it.":"Choose Menu → Edit Avatar. Pick a style and save it.")
   }
   pointers?.show("instruction",null);
   if(!open('shop')){removeTip();return}
   if(t.upsell&&open('vaultlive'))return say("outfits","New looks and décor","Did you know you can buy Collectible and Clothing Vaults anytime in the Shop, on the pier, or from your inventory for new outfits and house decor?",[["Shop",()=>{t.upsell=false;shop("Vaults")}],["Got it",()=>t.upsell=false]]);
   if(f.mack&&!f.decor&&open("homes")&&!seen("home"))return say("home","Meet Juniper on Shore Street","Your Starter Home is free. Enter and open Displays to place your first item.",[["Find homes",()=>{mark("home");v.world.town.homeCommand("homes")}],...dismiss("home")]);
   if(f.decor&&!f.hustle&&f.quests?.["dot-01"]&&!seen("tickets"))return say("hustle","Ticket Hustle","Did you know you can buy Tickets anytime in the Shop—starting at $0.99?",[["Ticket Shop",()=>{mark("tickets");shop("Tickets")}],["Keep earning",()=>mark("tickets")]]);
   removeTip()
  }
  t.pulse=now();t.update=update;t.timer=setInterval(()=>{
   if(!live()||document.hidden)return;
   if(now()-t.pulse>=60000){t.pulse=now();track("play")}
   if(now()>t.next){t.next=Infinity;t.refresh()}
   const done=window.BWTutorial?.done()?.length;
   if(t.done!==done){t.done=done;t.changed()}
   update()
  },240);
  if(v.welcomeStart654)t.flags=v.welcomeStart654;
  t.refresh()
 }
 function unmount(){
  if(!tour)return;
  clearInterval(tour.timer);tour.launch?.remove();tour=null;removeTip();clearDialogs()
 }
 window.addEventListener("bw-tutorial-change",()=>{removeTip();tour?.update()});
 api.on("in",(_,v)=>mount(v));api.on("out",unmount);
 const errorScreen=err=>{
  const landing=document.getElementById("welcomeBoot");
  landing.hidden=false;landing.replaceChildren(node("h2","Couldn’t reach the pier"),node("p",formError(err)),button("Try again",()=>join()),button("Back",()=>location.replace("./")))
 };
 function checkoutReturn(){
  const query=new URLSearchParams(location.search);
  if(["store","checkout","receipt","payment","paid","trained","wardrobe_receipt","wardrobe_back","back"].some(k=>query.has(k)))return true;
  try{return !!sessionStorage.getItem("bw6.returnShop")}catch{return false}
 }
 // A cached page can return with its original JS heap and a half-read
 // profile. Stop this entry before world creation, then reconcile on restore.
 let joining,paused,waiting;
 addEventListener('pagehide',()=>{
  if(waiting?.id&&!game.on){
   paused=waiting;
   waiting.stop.abort()
  }
 });
 addEventListener('pageshow',()=>{
  const last=paused;paused=null;
  if(!last)return;
  Promise.resolve(joining).then(()=>{
   if(!game.on&&!joining&&last.id&&me()?.id===last.id)join(last.skip)
  })
 });
 function join(skipGreeting=false){
  if(joining)return joining;
  if(game.on)return;
  const attempt=waiting={skip:skipGreeting,stop:new AbortController()};
  joining=enter(skipGreeting,attempt).finally(()=>{waiting=null;joining=null});return joining
 }
 async function enter(skipGreeting,attempt){
  const landing=document.getElementById("welcomeBoot");
  try{
   if(!me())await guest.start();
   const id=me()?.id;
   if(!id)throw Error("Couldn’t start your player. Please try again.");
   // An incomplete account read never means the player chose Classic.
   let failures=0;
   while(me()?.id===id&&me().part5171){
    if(!failures){
     landing.hidden=false;
     landing.replaceChildren(node("p","Reconnecting to your saved avatar…"),node("a","Back to the pier"));
     landing.lastChild.href="./"
    }else await new Promise(resolve=>{
     const wake=()=>{clearTimeout(timer);removeEventListener("online",wake);resolve()};
     const timer=setTimeout(wake,Math.min(12000,500*2**Math.min(failures-1,5)));
     addEventListener("online",wake,{once:true})
    });
    if(me()?.id!==id||!me().part5171)break;
    try{await readProfile()}catch{ /* Retry while this account is active. */ }
    if(!failures++)console.warn("[Boardwalk] Retrying incomplete avatar profile")
   }
   if(me()?.id!==id)throw Error("Your sign-in changed. Please try again.");
   attempt.id=id;
   const signal=attempt.stop.signal;
   const safe=()=>!signal.aborted&&me()?.id===id&&!guest.isGuest()&&!game.on&&!checkoutReturn();
   if(!skipGreeting&&safe()){
    for(let retry=0;;retry++){
     let status;
     try{status=await window.bw70.returning95(id,safe)}catch{}
     if(signal.aborted||game.on)return;
     if(!safe())break;
     // Disabled/held are explicit server answers. A failed read never
     // grants Classic access or counts as a completed welcome.
     if(['saved','seen','new','held','disabled'].includes(status))break;
     if(retry>=2||status==='retry'||status==='reload')throw Error("Couldn’t confirm your saved avatar. Please try again.");
     landing.hidden=false;
     landing.replaceChildren(node("p","Reconnecting to your saved avatar…"),node("a","Back to the pier"));
     landing.lastChild.href="./";
     await new Promise(resolve=>{
      const wake=()=>{clearTimeout(timer);removeEventListener("online",wake);signal.removeEventListener("abort",wake);resolve()};
      const timer=setTimeout(wake,600*(retry+1));
      addEventListener("online",wake,{once:true});
      signal.addEventListener("abort",wake,{once:true})
     });
     if(!safe())break
    }
   }
   if(signal.aborted||game.on)return;
   if(me()?.id!==id)throw Error("Your sign-in changed. Please try again.");
   history.replaceState(history.state,"","game.html?join=1");
   game.enter(false,true);if(!game.on)throw Error("Please reload to enter.");
   landing.hidden=true
  }catch(error){
   if(attempt.stop.signal.aborted)return;
   errorScreen(error);
   landing.querySelector("button")?.focus()
  }
 }
 async function boot(){
  const query=new URLSearchParams(location.search);
  if(!query.has("join")&&!query.has("signin6"))return;
  if(query.has("signin6")&&(!me()||guest.isGuest()))account(query.get("signin6")==="create"?"create":"login");else await join()
 }
 window.BW6={account,signOut,shop,ticketHelp,avatar,boot,join,track,input:(...a)=>tour?.input(...a),saved:()=>tour?.saved(),changed:()=>tour?.changed(),intro:()=>tour?.flags,inventory};
};
