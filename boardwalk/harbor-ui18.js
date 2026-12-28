import { coach } from './coaching18.js'
export { chart } from './chart18.js'

const glyphs={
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
 account6:'M3 21v-2a6 6 0 0 1 6-6h6a6 6 0 0 1 6 6v2M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
 players:'M13 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M2 20q0-6 7-6t7 6M17 5q6 3 0 6m1 3q4 1 4 6',
 dogs:'M5 9v1M10 5v2M15 5v2M20 9v1M12 12C7 12 1 22 12 19 23 22 17 12 12 12Z',
 activities:'M2 7l16-4v4M2 8h20v4a2 2 0 0 0 0 4v4H2v-4a2 2 0 0 0 0-4zM15 10v2m0 4v2',
 leave:'M10 4H4v16h6m-1-8h12m-5-5 5 5-5 5',
 home:'M2 11 12 2l10 9M5 9v12h14V9M10 21v-7h4v7', more:'M6 9l6 6 6-6'
}
function icon(id){
 const v=document.createElementNS('http://www.w3.org/2000/svg','svg')
 v.setAttribute('aria-hidden','true');v.setAttribute('viewBox','0 0 24 24')
 v.innerHTML='<path d="'+(glyphs[id]||glyphs.menu)+'" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"/>'
 return v
}
function el(tag,cls,label=''){
 const x=document.createElement(tag);x.className=cls;x.textContent=label
 if(tag==='button')x.type='button'
 return x
}
function set(n,t){if(n.textContent!==t)n.textContent=t}
export function mount(s,{A,guide,openMap,book,canManage,manage,at,updateHUD}){
 const root=s.v.el,find=sel=>root.querySelector(sel),click=sel=>find(sel)?.click()
 const toggle=el('button','toggle18','Menu'),list=el('nav','list18'),shell=el('div','shell18')
 toggle.setAttribute('aria-label','Menu');toggle.prepend(icon('menu'));list.setAttribute('aria-label','Boardwalk menu');list.id='actions18'
 toggle.setAttribute('aria-controls',list.id);toggle.setAttribute('aria-expanded','false')
 list.hidden=true;shell.append(toggle,list)
 const panel=el('div','tracker18'),head=el('button','step18'),range=el('b','meters18'),label=el('span','line18'),arrow=el('span','needle18'),details=el('div','more18'),sub=el('strong',''),how=el('span',''),go=el('button','','Open Harbor Book')
 arrow.append(s.arrow);head.append(arrow,range,label,icon('more'));details.append(sub,how,go)
 head.setAttribute('aria-controls','routeDetails18');details.id='routeDetails18'
 const bar=el('div','route27')
 bar.append(head)
 panel.append(bar,details);panel.hidden=true;root.append(panel,shell);root.classList.add('tidy18')
 const rows={},signal=s.v.ac.signal,cuing=coach(root,s)
 function expand(open){details.hidden=!open;head.setAttribute('aria-expanded',String(open))}
 expand(false)
 head.onclick=()=>expand(details.hidden)
 function show(on){
  if(on)expand(false)
  list.hidden=!on;toggle.setAttribute('aria-expanded',String(on));root.classList.toggle('choosing18',on)
  if(on){list.scrollTop=0;sync()}
 }
 toggle.onclick=()=>{closeChat();show(list.hidden)}
 const add=(id,name,action)=>{
  const b=rows[id]=el('button','row18',name);b.dataset.feature=id;b.prepend(icon(id))
  b.onclick=()=>{show(false);action();sync()};list.append(b);return b
 }
 const hall=()=>window.hall516?.inside?window.hall516:null
 const status=el('div','crew20'),online=el('button','online20'),total=el('b',''),admin=el('button','owner20')
 online.append(icon('players'),total,el('span','','Players Online'))
 online.setAttribute('aria-haspopup','dialog')
 online.onclick=()=>{show(false);if(hall())hall().showPlayers12();else click('.bw-room')}
 admin.append(icon('owner'),el('span','','Owner Controls'))
 admin.setAttribute('aria-label','Owner Controls');admin.setAttribute('aria-haspopup','dialog')
 admin.onclick=()=>{show(false);if(canManage?.())manage()}
 admin.hidden=true;status.append(online,admin);root.append(status)
 add('book','Harbor Book',book)
 add('arena','Arena activities',()=>hall()?.hallMenu())
 add('map','Map',()=>openMap())
 add('home','Home menu',guide)
 add('bag','Backpack',()=>click('.bb-launch'))
 add('emote','Emotes',()=>hall()?hall().emotes517():click('.bw-tools [aria-label="Emotes"]'))
 const state=el('span','status18')
 // Keep temporary pier stops separate from tracked stories. Releasing one
 // resumes the underlying objective without resetting progress or settings.
 const stops=new Set(['wheel516','vaultlive','itemwheel517'])
 const routeControl=s.town.questPath27=window.BWTutorial={
  get on(){return !s.navOff},
  enabled:()=>!s.navOff,
  toggle:()=>s.coast.toggle(),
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
 add('guide','Tutorials',routeControl.toggle).append(state)
 rows.guide.setAttribute('aria-label','Tutorials')
 add('dogs','My dogs',()=>s.paw.click())
 add('activities','Activities & wallet',guide)
 const people=el('small','')
 add('players','Players',()=>online.click()).append(people)
 add('settings','Settings',()=>click('.bw-top [data-a="menu"]'))
 add('edit6','Edit Your Avatar',()=>window.BW6.avatar())
 add('shop6','Shop',()=>window.BW6.shop())
 add('account6','My Account',()=>window.BW6.account())
 add('controls','Controls',()=>{click('.bw-top [data-a="menu"]');click('#bw-tab-3')})
 add('exit','Exit Arena',()=>hall()?.leave())
 add('leave','Leave Boardwalk',()=>click('.bw-top [data-a="leave"]'))
 // Use the existing menu actions so shortcuts share the same permissions,
 // dialogue lifecycle and controller focus as the full menu.
 const quick=el('nav','quick63'),bindings=new Map(),steering=new Set(),quickLife=new AbortController()
 quick.setAttribute('aria-label','Quick access')
 const shortcuts=[['map','Map','M'],['bag','Backpack','B'],['emote','Emotes','G'],['dogs','Dogs','P'],['book','Quests','Q']]
 for(const [id,title,key] of shortcuts){
  const b=el('button','shortcut63')
  b.dataset.open=id;b.title=title+' ('+key+')'
  b.setAttribute('aria-label',title);b.setAttribute('aria-keyshortcuts',key)
  b.append(icon(id),el('span','',title),el('kbd','',key))
  b.onclick=()=>{closeChat();expand(false);rows[id].click()}
  quick.append(b);bindings.set('Key'+key,b)
 }
 quick.hidden=true;root.append(quick)
 function closeChat(){
  click('.bws-chat:not([hidden]) [aria-label="Minimize chat"]')
 }
 let lastSteer=-Infinity
 window.addEventListener('keydown',e=>{
  if(/^Key[WASD]$/.test(e.code)){steering.add(e.code);return}
  const b=bindings.get(e.code)
  // G already has press, hold, release and contextual emote handling.
  if(!b||e.code==='KeyG'||quick.hidden||b.hidden||e.defaultPrevented||e.repeat||e.isComposing||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return
  if(e.target?.closest?.('input,textarea,select,[contenteditable]:not([contenteditable=false]),[role="textbox"],[role="dialog"]')||!A.free()||A.flag('fishing')||s.v.world?.tools173?.flying)return
  if(e.code==='KeyQ'&&(steering.size||performance.now()-lastSteer<115))return
  e.preventDefault();e.stopImmediatePropagation();b.click()
 },{signal:quickLife.signal,capture:true})
 window.addEventListener('keyup',e=>{if(steering.delete(e.code))lastSteer=performance.now()},{signal:quickLife.signal,capture:true})
 window.addEventListener('blur',()=>steering.clear(),{signal:quickLife.signal})
 let hudPercent
 function scaleHud(){
  const value=s.v.set.hudSize??100
  if(hudPercent!==value){
   hudPercent=value
   root.style.setProperty('--hud63',String(value/100))
  }
 }
 scaleHud()
 function outside(e){
  if(!list.hidden&&!shell.contains(e.target))show(false)
  if(!details.hidden&&!panel.contains(e.target))expand(false)
 }
 function keys(e){
  if(list.hidden&&details.hidden)return
  if(e.key==='Escape'){
   e.preventDefault();e.stopImmediatePropagation()
   const target=list.hidden?head:toggle;expand(false);show(false);target.focus({preventScroll:true})
  }else if(!list.hidden&&['ArrowDown','ArrowUp'].includes(e.key)){
   e.preventDefault();e.stopImmediatePropagation()
   const a=Object.values(rows).filter(x=>!x.hidden),i=a.indexOf(document.activeElement)
   a[(i<0?0:i+a.length+(e.key==='ArrowUp'?-1:1))%a.length]?.focus()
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
 const resizer=new ResizeObserver(()=>{
  chatSize()
  if(!panel.hidden)root.style.setProperty('--clear18',Math.ceil(head.offsetHeight+10)+'px')
 });resizer.observe(root);resizer.observe(head)
 const stick=find('[data-bw-stick]');if(stick)resizer.observe(stick)
 window.visualViewport?.addEventListener('resize',chatSize,{signal})
 window.addEventListener('boardwalk-hall-change',chatSize,{signal})
 function sync(){
  scaleHud()
  const chatting=!!find('.bws-chat:not([hidden])')
  const arena=hall(),inside=!!s.town.room,free=arena?(!arena.fighting&&!arena.menuOpen&&!s.v.win&&!s.v.menu):A.free()||chatting
  const busy=!!find('.bw512-tour,.bw513-live,.bw511-arcade,.bw-pan,#hall516 .hcard:not([hidden])')
  const count=String(s.v.lobby?.length||s.v.people?.size+1||1)
  if(total.textContent!==count){
   set(total,count);online.setAttribute('aria-label',count+' Players Online · This session')
  }
  status.hidden=!free||busy
  const allowed=!!canManage?.()
  if(admin.hidden===allowed)admin.hidden=!allowed
  if((!free||busy)&&!list.hidden)show(false)
  shell.hidden=!free||busy||(!arena&&!chatting&&!!find('.bw-top')?.hidden)
  quick.hidden=shell.hidden||!list.hidden||!details.hidden||!!arena||!!s.town.room?.preview||!!s.v.world?.tools173?.flying
  if(!list.hidden){
   rows.book.hidden=!s.quests;rows.home.hidden=!inside
   rows.arena.hidden=rows.exit.hidden=!arena;rows.leave.hidden=!!arena
   rows.guide.hidden=false;rows.map.hidden=false;rows.activities.hidden=!!(arena||inside)
   rows.dogs.hidden=!!arena||s.paw.hidden
   set(state,s.navOff?'Off':'On');set(people,find('.bw-room span')?.textContent||'')
   rows.guide.setAttribute('aria-pressed',String(!s.navOff))
  }
  const n=s.town.tourGuide?{}:s.quests?.guide18?.()||{},route=!arena&&!s.tip.hidden,active=find('.q517-hud:not([hidden])')
  cuing.sync(n)
  panel.hidden=(!route&&!active)||(!s.request&&s.navOff)||!free||busy||(!list.hidden&&root.clientWidth<780)
  if(panel.hidden){if(!details.hidden)expand(false);return}
  const own=!!(route&&(s.town.tourGuide||s.request||s.petGuide||inside||s.target&&n.key!==s.target&&!n.step?.ways?.some(w=>w.match?.place===s.target)))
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
  const id=[s.target,n.q?.id,n.q?.state,n.step?.i].join('|')
  if(previous!==id){expand(false);previous=id}
  const change=[instruction,dist,next,action,n.sub,n.how,dir,own].join('|')
  if(change!==last){
   last=change;set(range,dist);range.hidden=!dist;set(label,instruction)
   head.title=instruction;arrow.classList.toggle('idle18',!dir&&!s.petGuide)
   set(sub,(own?name:n.sub)||action||'Your route')
   set(how,[!own&&action!==instruction?action:'',!own&&n.how,next].filter((x,i,a)=>x&&x!==instruction&&a.indexOf(x)===i).join(' · '))
   set(go,own?'View destination':'Open Harbor Book')
   go.onclick=()=>{expand(false);own||!s.quests?s.tip.click():book()}
  }
 }
 return {sync,dispose(){if(s.town.questPath27===routeControl)delete s.town.questPath27
  if(window.BWTutorial===routeControl)delete window.BWTutorial
  s.town.tourGuide=s.town.questPerson=null
  quickLife.abort();quick.remove();resizer.disconnect();cancelAnimationFrame(reflow);cuing.dispose();panel.remove();shell.remove();status.remove();root.classList.remove('tidy18','choosing18')
  document.removeEventListener('pointerdown',outside,true);window.removeEventListener('keydown',keys,true);window.visualViewport?.removeEventListener('resize',chatSize)}}
}
