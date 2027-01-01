import {balances43} from './balances43.js'
import { coach } from './coaching18.js'
export { chart } from './chart18.js'

const glyphs={
 items128:'M3 8l9-5 9 5v9l-9 5-9-5z M3 8l9 5 9-5 M12 13v9 M7.5 5.5l9 5v4',
 cup150:'M6 7h12l-2 14H8zM4 7h16M13 7l2-5h4M8 12h8',
 chat:'M3 4h18v13H9l-6 4zM8 9h8M8 13h5',
 private:'M3 5h18v14H3zM3 6l9 7 9-7',
 bait:'M15 4v11a6 6 0 0 1-12 0v-4l4 4M15 2a2 2 0 1 0 .01 0',
 market:'M3 9l2-6h14l2 6q-2 4-6 1-3 3-6 0-4 3-6-1M5 12v9h14v-9M10 21v-6h4v6',
 tiki:'M4 5h16l-8 9zM12 14v6M7 21h10M8 2l4 7',
 prizes:'M7 3h10v5q0 6-5 6T7 8zM7 5H3q0 6 5 6m9-6h4q0 6-5 6m-4 4v5m-5 1h10',
 exit:'M10 4H4v16h6m-1-8h12m-5-5 5 5-5 5',
 owner:'M12 2 3 6v5q0 7 9 11 9-4 9-11V6zM8 12l3 3 5-6',
 arena:'M3 18h18M3 8h18M5 5v16m14-16v16M5 13h14',
 menu:'M3 6h18M3 12h12M3 18h18', book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 map:'M2 6l7-3 6 3 7-3v15l-7 3-6-3-7 3zM9 3v15M15 6v15',
 bag:'M5 21a2 2 0 0 1-2-2v-8a9 8 0 0 1 18 0v8a2 2 0 0 1-2 2zM9 4a3 3 0 0 1 6 0M7 19v-6h10v6M10 8h4',
 emote:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M8 9v1m8-1v1M7.5 14Q12 20 16.5 14',
 settings:'M3 6h4m4 0h10M3 12h10m4 0h4M3 18h4m4 0h10M7 4v4h4V4zM13 10v4h4v-4zM7 16v4h4v-4z',
 controls:'M7 5h10q4 0 5 12-1 5-6-1H8q-5 6-6 1Q3 5 7 5ZM6 10h4m-2-2v4m7-1v.2m3-2v.2',
 guide:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M7 17l3-7 7-3-3 7z',
 edit6:'M4 18l1-4L16 3l5 5-11 11-6 1zM14 5l5 5M13 21h8',
 shop6:'M3 10l2-7h14l2 7M3 10q2 5 6 0 3 5 6 0 4 5 6 0M5 13v8h14v-8M10 21v-6h4v6',
 players:'M13 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M2 20q0-6 7-6t7 6M17 5q6 3 0 6m1 3q4 1 4 6',
 dogs:'M12 10.2C9.6 10.2 8.5 12 6.2 14.3C2.2 18.4 4 23.3 8.2 22C11.3 21 12.7 21 15.8 22C20 23.3 21.8 18.4 17.8 14.3C15.5 12 14.4 10.2 12 10.2Z M4 6a2.4 3.6 -24 1 0 .01 0Z M9 1a2.45 3.75 -9 1 0 .01 0Z M15 1a2.45 3.75 9 1 0 .01 0Z M20 6a2.4 3.6 24 1 0 .01 0Z',
 activities:'M2 7l16-4v4M2 8h20v4a2 2 0 0 0 0 4v4H2v-4a2 2 0 0 0 0-4zM15 10v2m0 4v2',
 leave:'M10 4H4v16h6m-1-8h12m-5-5 5 5-5 5',
 home:'M2 11 12 2l10 9M5 9v12h14V9M10 21v-7h4v7', more:'M6 9l6 6 6-6'
}
function icon(id){
 const v=document.createElementNS('http://www.w3.org/2000/svg','svg')
 v.setAttribute('aria-hidden','true');v.setAttribute('viewBox','0 0 24 24')
 v.innerHTML='<path d="'+(glyphs[id]||glyphs.menu)+'" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"/>'
 if(id==='dogs'){v.firstChild.setAttribute('fill','currentColor');v.firstChild.setAttribute('stroke','none')}
 return v
}
function el(tag,cls,label=''){
 const x=document.createElement(tag);x.className=cls;x.textContent=label
 if(tag==='button')x.type='button'
 return x
}
function set(n,t){if(n.textContent!==t)n.textContent=t}
export function mount(s,{A,guide,openWallet,openMap,book,canManage,manage,at,updateHUD}){
 const root=s.v.el,find=sel=>root.querySelector(sel),click=sel=>find(sel)?.click()
 const shell=el('div','shell18'),quick=el('nav','quick63'),tools=el('nav','tools65')
 quick.setAttribute('aria-label','Gameplay');tools.setAttribute('aria-label','Shop, profile and preferences')
 const panel=el('div','tracker18'),head=el('button','step18'),range=el('b','meters18'),label=el('span','line18'),arrow=el('button','needle18 toggle65'),details=el('div','more18'),sub=el('strong',''),how=el('span',''),go=el('button','','Open Harbor Book')
 arrow.append(s.arrow);head.append(range,label,icon('more'));details.append(sub,how,go)
 head.setAttribute('aria-controls','routeDetails18');details.id='routeDetails18'
 const bar=el('div','route27')
 const compact=el('button','closed65','Quests')
 compact.hidden=true
 bar.append(arrow,head,compact)
 let minimized=false
 function minimize(on){
  minimized=on
  s.town.minimized65=on
  expand(false);arrow.hidden=head.hidden=on;compact.hidden=!on
  panel.classList.toggle('compact65',on)
 }
 arrow.title='Hide quest directions'
 compact.title='Show quest directions'
 arrow.setAttribute('aria-label',arrow.title)
 compact.setAttribute('aria-label',compact.title)
 arrow.onclick=()=>{
  if(s.route125&&!s.request){expand(false);s.tip.click();return}
  minimize(true);compact.focus({preventScroll:true})
 }
 compact.onclick=()=>{minimize(false);arrow.focus({preventScroll:true})}
 panel.append(bar,details);panel.hidden=true;root.append(panel,shell);root.classList.add('tidy18')
 const rows={},signal=s.v.ac.signal,cuing=coach(root,s)
 function expand(open){details.hidden=!open;head.setAttribute('aria-expanded',String(open))}
 expand(false)
 head.onclick=()=>expand(details.hidden)
 // One visible action per destination. Buttons and keyboard shortcuts use
 // the same handler so permissions, tutorial targets and controller focus agree.
 const add=(id,name,action,label=name,group=quick)=>{
  const b=rows[id]=el('button','shortcut63')
  b.dataset.feature=id;b.title=name;b.setAttribute('aria-label',name)
  b.append(icon(id),el('span','',label))
  b.onclick=()=>{closeChat();expand(false);if(id==='dogs'||!window.bwReceipts19?.inspect?.(id))action();sync()};group.append(b);return b
 }
 const hall=()=>window.hall516?.inside?window.hall516:null
 const status=el('div','crew20'),admin=el('button','owner20')
 const money=s.v.money43??=balances43(s.v)
 money.node.onclick=()=>{closeChat();expand(false);openWallet();sync()}
 money.node.hidden=true;root.append(money.node)
 admin.title='Owner Controls';admin.append(icon('owner'),el('span','','Owner'))
 admin.setAttribute('aria-label','Owner Controls');admin.setAttribute('aria-haspopup','dialog')
 admin.onclick=()=>{closeChat();expand(false);if(canManage?.())manage()}
 admin.hidden=true;status.append(admin);shell.append(status)
 const nav=add('menu','Menu',()=>click('.bw-top [data-a="menu"]'),'Menu',shell)
 nav.classList.add('toggle18');nav.setAttribute('aria-haspopup','dialog')
 // Secondary destinations use this same handler from Menu and their hotkeys.
 const secondary=document.createDocumentFragment()
 add('map','Map',openMap)
 add('bag','Backpack',()=>click('.bb-launch'))
 add('items128','Items',()=>A.flag('items128')?.()).setAttribute('aria-haspopup','dialog')
 add('dogs','Animal',()=>s.paw.click())
 // The menu keeps its public roster. Only mount this shortcut while the
 // verified owner and the active visit are the same account.
 const ownerHere=()=>!!canManage?.()&&s.v.id===A.me()&&!signal.aborted
 const roster=add('players','Players',()=>{if(ownerHere())actions.players()},'Players',secondary)
 const online=el('b','')
 roster.classList.add('online20');roster.setAttribute('aria-haspopup','dialog');roster.append(online)
 add('arena','Arena activities',()=>hall()?.hallMenu(),'Arena')
 add('book','Quests',book,'Quests',secondary)
 add('emote','Emotes',()=>hall()?hall().emotes517():click('.bw-tools [aria-label="Emotes"]'),'Emotes',tools)
 // The first inventory snapshot already includes the pass. Only fetch separately if needed.
 const passTimer39=setTimeout(()=>{
  if(!signal.aborted&&!window.BWPass38?.value?.())window.BWPass38?.refresh?.()
 },1200);
 signal.addEventListener('abort',()=>clearTimeout(passTimer39),{once:true})
 add('home','Home menu',guide,'Home',tools)
 add('exit','Exit Arena',()=>hall()?.leave(),'Exit',tools)
 // Keep temporary pier stops separate from tracked stories. Releasing one
 // resumes the underlying objective without resetting progress or settings.
 const stops=new Set(['wheel516','vaultlive','itemwheel517','kaiGuide'])
 const routeControl=s.town.questPath27=window.BWTutorial={
  get on(){return !s.navOff},
  enabled:()=>s.tutorialOn125??!s.navOff,
  toggle:()=>s.v.tutorialToggle125?.(),
  quest:()=>s.quests?.guide18()?.q||null,
  done:()=>s.quests?.done()||[],
  at:key=>stops.has(key)&&!!at(key),
  route(key){
   if(key!=null&&!stops.has(key))return false
   const value=key||null
   if(value!==s.town.tourGuide){
    s.town.tourGuide=value
    updateHUD()
   }
   return true
  }
 }
 add('guide','Tutorials',routeControl.toggle,'Tutorials',secondary)
 const bindings=new Map(),bindLabels=new Map(),steering=new Set(),quickLife=new AbortController()
 const padBindings={items128:'door',menu:'menu',bag:'bag',emote:'emote',dogs:'pets',guide:'guide'};
 for(const id of ['menu','guide'])rows[id].append(el('kbd',''));
 const refreshKeys=()=>{
  const map=window.BWPad,mode=map?.mode()||'keyboard',pad=mode==='pad'?map.current():null;
  if(root.dataset.hudInput!==mode)root.dataset.hudInput=mode;
  const owner=s.v.world?.sovereignOwned?.();
  const q=owner?'J':'Q';
  if(rows.book&&bindLabels.get('book')!==q){
   bindings.delete('Key'+bindLabels.get('book'));bindLabels.set('book',q);
   bindings.set('Key'+q,rows.book);rows.book.setAttribute('aria-keyshortcuts',q)
  }
  for(const [id,tile] of Object.entries(rows)){
   const badge=tile.querySelector('kbd');if(!badge)continue;
   const key=pad&&owner&&id==='bag'?'':pad?(padBindings[id]?map.prompt(padBindings[id],pad):''):mode==='touch'?'':bindLabels.get(id);
   if(bindLabels.has(id)){
    const title=tile.getAttribute('aria-label')+(key?' ('+key+')':'');
    if(tile.title!==title)tile.title=title
   }
   if(badge.hidden!==!key)badge.hidden=!key;
   if(key)set(badge,key.replace('D-pad ','D-'));
  }
  const badge=find('.chat515 kbd');
  if(badge){const key=pad?map.prompt('chat',pad):mode==='touch'?'':'Enter';if(badge.hidden!==!key)badge.hidden=!key;if(key)set(badge,key.replace('D-pad ','D-'))}
 };
 window.addEventListener('bwinputchange',refreshKeys,{signal:quickLife.signal});
 for(const [id,key] of [['map','M'],['bag','B'],['items128','I'],['emote','G'],['dogs','P'],['book','Q']]){
  const b=rows[id]
  b.dataset.open=id;b.title+=' ('+key+')';b.setAttribute('aria-keyshortcuts',key)
  b.append(el('kbd','',key));bindLabels.set(id,key);bindings.set('Key'+key,b)
 }
 refreshKeys();
 quick.hidden=tools.hidden=true;root.append(quick,tools);window.bwReceipts19?.paint()
 function closeChat(){
  click('.bws-chat:not([hidden]) [aria-label="Minimize chat"]')
 }
 let lastSteer=-Infinity
 window.addEventListener('keydown',e=>{
  if(/^Key[WASD]$/.test(e.code)){steering.add(e.code);return}
  const b=bindings.get(e.code)
  // G already has press, hold, release and contextual emote handling.
  if(!b||e.code==='KeyG'||quick.hidden||b.hidden||e.defaultPrevented||e.repeat||e.isComposing||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey&&e.code!=='KeyI')return
  if(e.target?.closest?.('input,textarea,select,[contenteditable]:not([contenteditable=false]),[role="textbox"],[role="dialog"]')||!(A.hudFree22?.()??A.free())||A.flag('fishing')||s.v.world?.tools173?.flying)return
  if(e.code==='KeyI'&&s.v.fishKey==='KeyI'&&A.flag('fishingHere5166')?.())return
  if(e.code==='KeyQ'&&(steering.size||performance.now()-lastSteer<115))return
  e.preventDefault();e.stopImmediatePropagation();b.click()
 },{signal:quickLife.signal,capture:true})
 window.addEventListener('keyup',e=>{if(steering.delete(e.code))lastSteer=performance.now()},{signal:quickLife.signal,capture:true})
 window.addEventListener('blur',()=>steering.clear(),{signal:quickLife.signal})
 let hudPercent
 function scaleHud(){
  const value=s.v.set.hud730?.scale??s.v.set.hudSize??100
  if(hudPercent!==value){
   hudPercent=value
   // Dialogs are mounted on body and minigames host their own shadow roots.
   // One inherited preference reaches them without scaling the world canvas.
   document.documentElement.toggleAttribute('data-hud-plus730',value>150)
   document.documentElement.style.setProperty('--hud63',String(Math.round(value*10)/1000))
  }
 }
 scaleHud()
 function outside(e){
  if(!details.hidden&&!panel.contains(e.target))expand(false)
 }
 function keys(e){
  if(!details.hidden&&e.key==='Escape'){
   e.preventDefault();e.stopImmediatePropagation();expand(false);head.focus({preventScroll:true})
  }
 }
 document.addEventListener('pointerdown',outside,{signal,capture:true})
 window.addEventListener('keydown',keys,{signal,capture:true})
 let last='',previous='',reflow=0
 function chatSize(){
  cancelAnimationFrame(reflow)
  reflow=requestAnimationFrame(()=>{
   const stick=find(hall()?'.hstick':'[data-bw-stick]'),deck=root.getBoundingClientRect()
   const height=stick&&stick.offsetHeight>0?deck.bottom-stick.getBoundingClientRect().top+13:0
   if(height>0){
    root.style.setProperty('--joy18',Math.ceil(height)+'px')
    root.style.setProperty('--stickRight18',Math.ceil(stick.getBoundingClientRect().right-deck.left+8)+'px')
   }
  })
 }
 let rental65
 // The heading, amount and gear label can wrap differently with each
 // language or binding. Reserve the space actually drawn at this zoom.
 const boxes691=new Map()
 function watch691(node,key){
  if(!node)return
  boxes691.set(node,key)
  resizer.observe(node)
 }
 const resizer=new ResizeObserver(()=>{
  const height691=node=>Math.ceil(node.getBoundingClientRect().height)
  const space691=(key,height)=>{
   const space=height?(height+6)+'px':'0px'
   if(root.style.getPropertyValue(key)!==space)root.style.setProperty(key,space)
  }
  const rails=Math.max(height691(quick),height691(shell)+height691(tools)+(tools.offsetHeight?5:0))
  space691('--railsH691',rails)
  for(const [node,key] of boxes691){
   space691(key,height691(node))
   if(!node.isConnected){resizer.unobserve(node);boxes691.delete(node)}
  }
  // Offset sizes are in the HUD's own coordinate system, before user zoom.
  for(const [node,name] of [[rental65,'--rental65'],[panel,'--track65']]){
   const h=node?.offsetHeight||0,space=(h?h+5:0)+'px'
   if(root.style.getPropertyValue(name)!==space)root.style.setProperty(name,space)
  }
  chatSize()
  if(!panel.hidden)root.style.setProperty('--clear18',Math.ceil(bar.offsetHeight+10)+'px')
 });resizer.observe(root);resizer.observe(head);resizer.observe(panel)
 resizer.observe(quick);resizer.observe(shell);resizer.observe(tools)
 watch691(panel,'--questH691');watch691(money.node,'--walletH691')
 let gear691=find('.hand42');watch691(gear691,'--gearH691')
 watch691(find('.mic5164'),'--micH691')
 const additions691=new MutationObserver(changes=>{
  for(const change of changes)for(const el of change.addedNodes){
   if(el.nodeType===1&&el.classList.contains('mic5164'))watch691(el,'--micH691')
  }
 })
 additions691.observe(root,{childList:true})
 const stick=find('[data-bw-stick]');if(stick)resizer.observe(stick)
 window.visualViewport?.addEventListener('resize',chatSize,{signal})
 window.addEventListener('boardwalk-hall-change',chatSize,{signal})
 // One short, uninterrupted hint per visit. The HUD already owns this clock.
 const desktop44=matchMedia('(pointer:fine) and (hover:hover) and (min-width:901px)')
 const blocked44='dialog[open],.askwrap.open,.bw6-toast,.bw6-tip,.bw-win,.bw-pan,.t14-lesson,.bw-note:not([hidden]),.bw512-tour,.guideTour46,.bw-pad-keys,.vcHelp12,.gain43,.bw6-welcome,.bw6-dialog[open],.q517-talk,.bw6-coach'
 let tip44,quiet44=0,shown44=0,next44=0
 function fullscreenTip44(clear){
  const v=s.v,now=performance.now()
  if(v.didFullscreen44||now<next44)return
  next44=now+220
  if(!desktop44.matches||!clear||!v.inside||v.hold?.size||v.menu||v.win||document.hidden||document.fullscreenElement||document.webkitFullscreenElement||
     matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches||
     innerHeight>=screen.height-2&&innerWidth>=screen.width-2||document.querySelector(blocked44)){
   quiet44=shown44=0
   if(tip44){tip44.remove();tip44=null}
   return
  }
  if(!quiet44)quiet44=now
  if(now-quiet44<8500)return
  if(!tip44){
   tip44=document.createElement('aside')
   tip44.className='fullscreen44';tip44.setAttribute('role','status')
   tip44.innerHTML='Did you know you can press <kbd>F11</kbd> for fullscreen? Try it!'
   root.append(tip44);shown44=now
  }else if(now-shown44>6500){
   tip44.remove();tip44=null;v.didFullscreen44=true
  }
 }

 function sync(){
  scaleHud();refreshKeys()
  if(!gear691?.isConnected){gear691=find('.hand42');watch691(gear691,'--gearH691')}
  if(!rental65?.isConnected){rental65=find(".rideHUD12");if(rental65)resizer.observe(rental65)}
  const store=find('button.bw6-shop')
  if(store&&store.parentNode!==tools)tools.prepend(store)
  const chatting=!!find('.bws-chat:not([hidden])')
  const {v}=s,w=v.world,arena=hall(),inside=!!s.town.room
  const free=arena?(!arena.fighting&&!arena.menuOpen&&!v.win&&!v.menu):(A.hudFree22?.()??A.free())||chatting
  const inGame=!!(v.win?.el?.matches('.bw512-tour,.bw513-live,.bw511-arcade')&&!v.menu&&!v.door149&&!v.padText&&!v.read149&&!v.award10)
  const riding=!!(w?.mobility682?.busy()||w?.water673?.busy()&&!w.water673.normal140?.()||w?.launch674?.busy()||w?.tidal?.busy())
  const compact=inGame&&!v.win?.el?.hasAttribute("data-playing140")||w?.tidal?.busy()||w?.launch674?.busy()||w?.water673?.busy()&&!w.water673.normal140?.()
  shell.classList.toggle('game22',inGame)
  const busy=!!find('.bw512-tour,.bw513-live,.bw511-arcade,.bw-pan,#hall516 .hcard:not([hidden])')
  const hidestatus39=!!(!free||busy||riding)
  if(status.hidden!==hidestatus39)status.hidden=hidestatus39
  const allowed=ownerHere()
  if(allowed){
   if(roster.parentNode!==quick)quick.append(roster)
   const count=String(v.lobby?.length||v.people.size+1)
   if(online.textContent!==count){
    set(online,count)
    roster.title='Players · '+count+' online'
    roster.setAttribute('aria-label',roster.title)
   }
  }else if(roster.parentNode===quick)roster.remove()
  if(admin.hidden===allowed)admin.hidden=!allowed
  const hideshell39=!!(!inGame&&(!free||busy||(!arena&&!chatting&&!!find('.bw-top')?.hidden)))
  if(shell.hidden!==hideshell39)shell.hidden=hideshell39
  const tucked=shell.hidden||!!compact||!details.hidden||!!s.v.world?.tools173?.flying
  if(quick.hidden!==tucked){quick.hidden=tucked;tools.hidden=tucked}
  const hideMoney=tucked||!!arena||riding||!!find('.rideHUD12:not([hidden])')
  if(money.node.hidden!==hideMoney)money.node.hidden=hideMoney
  if(!hideMoney)money.flush()
  fullscreenTip44(!hideMoney&&!chatting&&!inside&&free&&!s.ticketStop&&!s.town.tourGuide)
  if(!tucked){
   const hide=(id,v)=>{if(rows[id].hidden!==v)rows[id].hidden=v}
   hide('book',!s.quests);hide('home',!inside||!!arena)
   hide('arena',!arena);hide('exit',!arena)
   hide('items128',!!(arena||riding||inside||w?.surf?.patrol?.riding||w?.surf?.voyage?.riding||A.flag('fishing')))
   hide('dogs',!!arena||riding);hide('emote',riding)
   const active=String(routeControl.enabled())
   if(rows.guide.getAttribute('aria-pressed')!==active){
    rows.guide.setAttribute('aria-pressed',active)
    rows.guide.title='Tutorials '+(routeControl.enabled()?'on':'off')
   }
  }
  const n=s.ticketStop||s.town.tourGuide?{}:s.quests?.guide18?.()||{},route=!arena&&!s.tip.hidden,active=find('.q517-hud:not([hidden])')
  cuing.sync(n)
  const hidepanel39=!!((!route&&!active)||(!s.request&&!s.ticketStop&&s.navOff)||!free||busy||riding)
  if(panel.hidden!==hidepanel39)panel.hidden=hidepanel39
  if((s.navOff||s.ticketStop)&&minimized)minimize(false)
  if(panel.hidden){if(!details.hidden)expand(false);return}
  const own=!!(route&&(s.ticketStop||s.town.tourGuide||s.request||s.petGuide||inside||s.target&&n.key!==s.target&&!n.step?.ways?.some(w=>w.match?.place===s.target)))
  const name=route?s.hint.textContent.replace(/\s*· Here$|\s*\d+ m$/,'').trim():''
  const next=route?s.next.textContent:'',dir=route&&s.tip.classList.contains('nav148-track')
  const dist=dir&&s.range.parentNode===s.hint&&!s.range.hidden?s.range.textContent:''
  const action=own||!n.title?name:n.title
  let instruction=action
  if(dist&&/under|opening/i.test(next)&&/pier/i.test(next))instruction='Follow sand under pier to '+name.split(' the ')[0]
  else if(!own&&n.first&&n.q?.state==='open')instruction=dist?'Meet Kai at Surf School':'Kai · First Footprints'
  else if(!own&&n.q?.state==='open'&&name)instruction='Meet '+(/^(.+) has a story for you$/.exec(n.title||'')?.[1]||name.split(' the ')[0])
  else if(own&&dist&&next&&!/arrow|follow|look for|walk to|head toward/i.test(next)&&next.length<30)instruction=next+' · '+name
  if(!instruction||instruction==='Meet ')instruction=action||next
  const stop=s.route125&&!s.request
  const id=[s.route125?.key,s.target,n.q?.id,n.q?.state,n.step?.i].join('|')
  if(previous!==id){expand(false);previous=id}
  const change=[instruction,dist,next,action,n.sub,n.how,dir,own,!!stop].join('|')
  if(change!==last){
   last=change;set(range,dist);range.hidden=!dist;set(label,instruction)
   head.title=instruction;arrow.classList.toggle('idle18',!dir&&!s.petGuide)
   set(sub,(own?name:n.sub)||action||'Your route')
   set(how,[!own&&action!==instruction?action:'',!own&&n.how,next].filter((x,i,a)=>x&&x!==instruction&&a.indexOf(x)===i).join(' · '))
   arrow.title=stop?'Cancel directions':'Hide quest directions'
   arrow.setAttribute('aria-label',arrow.title)
   set(go,stop?'Cancel directions':own?'View destination':'Open Harbor Book')
   go.onclick=()=>{expand(false);own||!s.quests?s.tip.click():book()}
  }
 }
 const actions=s.v.nav43={
  icon,book:()=>s.quests?book():A.flag('stories517')?.(),emote:()=>rows.emote.click(),
  players:()=>hall()?hall().showPlayers12():click('.bw-room'),guide:routeControl.toggle,
  map:openMap,bag:()=>rows.bag.click(),dogs:()=>rows.dogs.click()
 }
 return {sync,dispose(){if(s.v.nav43===actions)delete s.v.nav43
  tip44?.remove();money.node.remove()
if(s.town.questPath27===routeControl)delete s.town.questPath27
  if(window.BWTutorial===routeControl)delete window.BWTutorial
  s.town.minimized65=false;s.town.tourGuide=s.town.questPerson=null
  const store=tools.querySelector('button.bw6-shop');if(store)root.append(store)
  document.documentElement.removeAttribute('data-hud-plus730')
  document.documentElement.style.removeProperty('--hud63')
  additions691.disconnect();boxes691.clear()
  quickLife.abort();quick.remove();tools.remove();resizer.disconnect();cancelAnimationFrame(reflow);cuing.dispose();panel.remove();shell.remove();status.remove();root.classList.remove('tidy18','choosing18')
  document.removeEventListener('pointerdown',outside,true);window.removeEventListener('keydown',keys,true);window.visualViewport?.removeEventListener('resize',chatSize)}}
}
