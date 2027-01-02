import {controls,golfKey,padMode} from './input.js'
import {greens} from './holes.js'
import {shoot,sample,distance} from './shot.js'
import {tee} from './trail.js'
import {hudSpace} from './framing.js'
const sum=a=>a.reduce((s,k)=>s+k,0)
// Always address the next stretch of green in lane coordinates. A rebound,
// missed cup or previous player's shot has no bearing on a new address.
export function initialAim(h,from=h.start){
 const [x,z]=from,[u,v]=h.end
 if(Math.hypot(u-x,v-z)<=2.65||x>=u)return Math.atan2(v-z,u-x)
 if(h.loop&&x<h.loop.x)return Math.atan2(-h.loop.offset-z,h.loop.x-x)
 const reach=Math.min(u,x+3.2)
 let aim=Math.atan2(h.line(reach)-z,reach-x)
 // A short opening with an offset post should face the wider side of the
 // fairway. Leave the rest of the line, banks and obstacles to the player.
 for(const [px,pz,r] of h.posts||[]){
  if(px<x+.45||px>reach)continue
  const gap=r+.15
  if(Math.abs(z+Math.tan(aim)*(px-x)-pz)<gap)
   aim=Math.atan2(pz-z+(h.line(px)<pz?-gap:gap),px-x)
 }
 return aim
}
export function install({host,transport,stage,clock=()=>performance.now(),sound,enter=async()=>true,restore=()=>{},automatic=true,available=()=>true,deadzone,canvas,prefs}){
 const abort=new AbortController(),options={signal:abort.signal}
 for(const type of ['pointerdown','keydown','touchend'])window.addEventListener(type,e=>{
  if(e.isTrusted)try{sound.resume()}catch{}
 },{...options,passive:true,capture:true,once:true})
 host.innerHTML='<header hidden><div><strong></strong><span></span></div><button data-cmd="card">Scores</button><button data-cmd="exit">Leave</button></header><div class="ss-arrow" hidden></div><aside hidden></aside><section class="ss-card" hidden></section><div class="ss-msg" role="status" hidden></div>'
 const $=s=>host.querySelector(s),card=$('.ss-card'),bar=$('header'),bottom=$('aside'),arrow=$('.ss-arrow'),msg=$('.ss-msg')
 const pad=()=>{try{return window.BWPad?.current?.()||Array.from(navigator.getGamepads?.()||[]).find(g=>g?.connected)}catch{return null}}
 const usable=()=>available()&&!document.hidden&&(card.contains(document.activeElement)||!document.activeElement?.closest?.('input,textarea,select,[contenteditable=true],[role=textbox]'))
 const shotOpen=()=>!popup&&usable()
 let stance='',stancePhase='',address=0
 let pendingShot=false,aimTime=-Infinity,lastAim='',shotClock=-Infinity
 async function hit(angle,power){
  if(pendingShot)return
  const g=data.match
  pendingShot=true
  try{
   while(active&&!over)await new Promise(resolve=>setTimeout(resolve,12))
   const live=data.match
   if(live?.key===g.key&&live.revision===g.revision&&live.turn===data.id)await send('shot',{angle,power})
  }finally{pendingShot=false}
 }
 const ctrl=controls(host,hit,undefined,shotOpen,deadzone,canvas,prefs)
 const hud=hudSpace(host)
 let last=0,active=false,data={},popup='',prev='',tip='',until=0,over=false,frame=0,menu='',shot=null,follow='',handStart=-9000,here=false,offset=0,staged=false,aimed='',timer,buttons=[],selected=new Set(),entering=false
 const btn=(c,name,style='')=>'<button type="button" class="'+style+'" data-cmd="'+c+'">'+name+'</button>'
 function message(text,ms=2200){tip=text;until=clock()+ms}
 const safe=v=>String(v).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
 const player=id=>data.match?.players[id]
 function observe(fresh,rtt){
  const before=data.match,now=clock()
  data=fresh
  const measured=fresh.now-now+Math.min(100,rtt*.5)
  offset=before&&Math.abs(measured-offset)<180?offset+(measured-offset)*.18:measured
  const g=data.match
  // Event quests count a player's own finished holes, and the whole round once.
  const holes=m=>m?.players?.[data.id]?.scores?.length||0
  if(g&&before&&before.key===g.key&&holes(g)>holes(before)){
   globalThis.quests517?.did?.('hole')
   if(g.status==='finished'&&holes(g)>=greens.length){globalThis.quests517?.did?.('golf');if(sum(g.players[data.id].scores)<=sum(greens.map(h=>h.par)))globalThis.quests517?.did?.('golfpar')}
  }
  if(before&&!g){handStart=-9000;stage.release();staged=false;restore();message(before.status==='inviting'?'Invitation closed':'Round closed');popup=''}
  if(g&&!before){selected.clear();popup='';stage.arrive(g)}
  if(g&&g.status!=='inviting'&&!staged){
   staged=true;handStart=g.status==='walking'&&g.round===1&&!player(data.id).ready&&!g.players[data.id].scores.length?now:-9000
   if(handStart<0)stage.resume(g);else {stage.equip?.();sound.welcome?.()}
  }
  if(g&&before&&g.status==='walking'&&(before.status==='following'||before.round!==g.round||before.playoff!==g.playoff)){
   let stroke=before.stroke;message(stroke?.holed?'In the cup!':'Hole complete')
   if(g.playoff)message('Tie • Playoff '+g.playoff)
   stage.next()
  }
  if(g?.status==='finished'&&before?.status!=='finished'){handStart=-9000;stage.win(g.winners.includes(data.id));popup='card'}
  if(g?.status==='following'){
   const s=g.stroke,key=g.key+'-'+s.contact
   if(follow!==key){
    follow=key;shot=shoot(greens[g.round-1],s.start,s.power,s.angle,s.phase)
    shotClock=-Infinity; sound.play(shot,(now+offset-s.contact)/1000,g.round)
   }
  }else{shot=null;shotClock=-Infinity;sound.play(null,0)}
  if(!fresh.invite&&popup==='invite')popup=''
  if(fresh.invite&&!g&&popup!=='later')popup='invite';if(!fresh.invite&&popup==='later')popup=''
  if(g?.status==='aiming'&&g.turn===data.id&&before?.turn!==g.turn&&popup==='card')popup=''
  if(!g||g.status!=='aiming'||g.turn!==data.id)aimed=''
  render()
 }
 async function send(action,extra={}){
  if(over||active||(locked||pendingShot)&&action==='poll')return false
  const g=data.match
  if(['start','accept'].includes(action)){
   if(entering)return false;entering=true
   try{if(!await enter(action)){message('Finish your current activity first');if(action==='accept')popup='later';return false}}
   finally{entering=false}
  }
  clearTimeout(timer);active=true
  let fail=false,ok=false
  try{
   const sent=clock()
   const res=await transport({key:g?.key,round:g?.round,revision:g?.revision,action,...extra})
   if(!over){observe(res,clock()-sent);ok=true}
  }catch(err){
   fail=true;if(action!=='aim')message(err.message||'Reconnecting…');if(action==='shot')aimed=''
  }finally{
   active=false
   if(automatic&&!over)timer=setTimeout(()=>send(data.id?'poll':'join'),fail?1500:data.match?210:1400)
  }
  return ok
 }
 function scoreBoard(g){
  let list=g.original.map(i=>g.players[i]),me=player(data.id),done=g.status==='finished'
  const title=done?(g.solo?'Round complete':g.winners.map(i=>safe(g.players[i].name)).join(' & ')+' won'):'Scorecard'
  return '<small>SHIPWRECK SHORES</small><h2>'+title+'</h2><table><thead><tr><th>Hole</th><th>Par</th>'+list.map(p=>'<th>'+safe(p.name)+(p.left?' · left':'')+'</th>').join('')+'</tr></thead><tbody>'+
  greens.map(h=>'<tr class="'+(h.id===g.round?'current':'')+'"><td>'+h.id+'</td><td>'+h.par+'</td>'+list.map(p=>'<td>'+(p.scores[h.id-1]??(g.round===h.id&&p.strokes?p.strokes+'*':'·'))+'</td>').join('')+'</tr>').join('')+
  '<tr><th>Total</th><th>'+sum(greens.map(h=>h.par))+'</th>'+list.map(p=>'<th>'+sum(p.scores)+'</th>').join('')+'</tr></tbody></table>'+
  (done?'<p>'+(data.reward==null?'Checking tickets…':data.reward?'+'+data.reward+' tickets':'No additional tickets')+'</p>':'')+btn(done?'leave':'close',done?'Finish':'Resume','primary')
 }
 function dialog(g){
  const header='<small>THE BOARDWALK &nbsp; / &nbsp; PAR '+sum(greens.map(h=>h.par))+'</small><h2>Shipwreck Shores</h2>'
  if(popup==='invite'&&data.invite)return '<small>MINI GOLF INVITATION</small><h2>'+safe(data.invite.host)+'</h2><p>Join them for 18 holes at Shipwreck Shores?</p>'+btn('accept','Accept','primary')+btn('decline','Decline')+btn('later','Finish activity first')
  if(!g&&popup==='home')return header+'<p>18 holes by the sea · '+safe(data.who||'Player')+'</p>'+btn('solo','Play solo','primary')+btn('choose','Challenge players')+btn('close','Keep walking')
  if(!g&&popup==='choose'){
   const eligible=data.online.filter(p=>!p.playing)
   return '<small>MINI GOLF</small><h2>Invite up to four</h2>'+(eligible.length?eligible.map(p=>'<label><input type="checkbox" value="'+safe(p.id)+'" '+(selected.has(p.id)?'checked':'')+'>'+safe(p.name)+'</label>').join('')+btn('invite','Send invitations','primary'):'<p>No other players are available right now.</p>')+btn('home','Back')
  }
  if(!g)return ''
  if(popup==='exit')return '<h2>Leave the round?</h2><p>Your group can keep playing. Leaving ends your round.</p>'+btn('close','Stay','primary')+btn('leave','Leave round')
  if(g.status==='inviting'){
   const count=g.order.length
   return header+'<p>Waiting for replies · '+count+' ready</p>'+(data.id===g.host&&count>1?btn('continue','Start with '+count,'primary'):'')+btn('leave','Leave')
  }
  if(popup==='card')return scoreBoard(g)
  return ''
 }
 function render(){
  const g=data.match,me=player(data.id),now=clock(),t=now+offset,hand=!!g&&now-handStart<1740
  const h=g&&greens[g.round-1],inShot=g&&['aiming','following'].includes(g.status)
  const [x,z]=stage.pos(),goal=h?tee(h):[0,17.3],dx=goal[0]-x,dz=goal[1]-z,d=Math.hypot(dx,dz)
  here=d<(g?2.34:1.52)
  if(!g)here=!!data.id&&!!stage.near()
  if(!g&&!here&&['home','choose'].includes(popup)&&!entering&&!active)popup=''
  const html=dialog(g)
  if(menu!==html){
   const focused=card.contains(document.activeElement)?document.activeElement:null
   card.innerHTML=html;menu=html
   if(focused?.type==='checkbox')Array.from(card.querySelectorAll('input')).find(n=>n.value===focused.value)?.focus()
  }
  card.hidden=!html;card.classList.toggle('wide',popup==='card');stage.hold(!!html||!!inShot||!!hand||g?.status==='walking'&&!!me?.ready)
  if(html&&ctrl.active)ctrl.suspend()
  const activeTurn=inShot&&g.status==='aiming'&&g.turn===data.id
  host.classList.toggle('ss-focus',!!inShot&&g.turn===data.id&&!html)
  // Do not reset the viewer when 'aiming' becomes 'following', or on
  // snapshot/aim revisions. A new turn starts in its own address view.
  const key=inShot?g.key+'/'+g.round+'/'+(g.playoff||0)+'/'+g.turn:''
  if(inShot&&(key!==stance||g.status==='aiming'&&stancePhase!=='aiming')){
   address=initialAim(h,g.stroke?.start||player(g.turn).pos)
   ctrl.watch('')
  }
  stance=key;stancePhase=g?.status
  ctrl.watch(key)
  if(activeTurn){
   const key=g.key+g.round+'/'+g.revision
   if(aimed!==key&&!active&&!pendingShot){aimed=key;lastAim='';ctrl.enable(true,address,distance(me.pos||h.start,h.end))}
  }else if(ctrl.active)ctrl.enable(false)
  $('.ss-shot').hidden=!!html||!ctrl.active
  bar.hidden=!!html||!g
  if(!bar.hidden){
   let wait=g.status==='walking'?me.ready?'Waiting for your group':'Find the start':g.status==='finished'?'Complete':activeTurn?'Your putt':g.status==='following'?safe(player(g.turn).name)+' · Shot in play':safe(player(g.turn)?.name)+' to putt'
   const rem=g.deadline&&g.status!=='following'?' · '+Math.max(0,Math.ceil((g.deadline-t)/1000))+'s':''
   const title=(g.playoff?'Playoff '+g.playoff+' · ':'')+g.round+'  '+h.name+'  ·  Par '+h.par
   if($('strong').textContent!==title)$('strong').textContent=title
   const s=g.stroke
   if(s?.fail&&shot&&t>=s.contact+(shot.events.find(e=>e.type===s.fail)?.t??shot.duration)*1000)
    wait=(s.fail==='water'?'Water':s.fail==='lava'?'Lava':'Out of bounds')+' · Shot counts'
   const subtitle=wait+rem+' · '+me.strokes+(me.strokes===1?' stroke':' strokes')
   if($('header span').innerHTML!==subtitle)$('header span').innerHTML=subtitle
   $('[data-cmd=card]').disabled=hand
  }
  const walking=usable()&&(!!g||stage.near?.()!==false)&&!html&&!inShot&&!hand&&(!g||g.status==='walking'&&!me.ready&&!me.watching)
  const guidance=walking&&g&&!here
  arrow.hidden=!guidance
  if(guidance){
   const label='Hole '+h.id
   if(arrow.textContent!==label)arrow.textContent=label
  }
  let action=''
  if(walking&&here){
   const kind=window.BWPad?.mode?.()||(matchMedia('(pointer:coarse)').matches?'touch':'keys')
   const hint=kind==='pad'?(padMode(pad()||{})==='ps'?'Cross':'A'):kind==='touch'?'Tap':'E'
   action=btn(g?'ready':'home','<kbd>'+hint+'</kbd>'+(g?'Play Hole':'Golf stand'),'primary')
  }
  if(g||here)hud.fit()
  if(walking&&g){
   stage.guide(h,now/1000,here?bottom:arrow,here)
  }else{
   stage.guide(null,now/1000)
   bottom.style.removeProperty('left');bottom.style.removeProperty('top')
  }
  if(prev!==action){bottom.innerHTML=action;prev=action}
  if(popup==='later'&&data.invite&&!g){action=btn('returnInvite','Golf invitation');if(!bottom.querySelector('[data-cmd=returnInvite]'))bottom.innerHTML=action}
  else if(bottom.querySelector('[data-cmd=returnInvite]'))bottom.innerHTML=action
  bottom.hidden=!action
  msg.hidden=now>=until||!!guidance;if(!msg.hidden)msg.textContent=tip
  return {g,h,hand,inShot,age:(now-handStart)/1740,t,goal}
 }
 let locked=false
 async function command(cmd){
  if(locked||pendingShot)return
  try{sound.resume()}catch{}
  if(cmd==='returnInvite'){popup='invite';render();return}
  if(cmd==='later'){popup='later';render();return}
  if(['close','choose','home','card','exit'].includes(cmd)){popup=cmd==='close'?'':cmd;render();return}
  if(cmd==='invite'&&!selected.size){card.querySelector('h2').textContent='Choose a player first';return}
  locked=true
  try{
   while(active)await new Promise(r=>setTimeout(r,15))
   if(cmd==='solo'||cmd==='invite')await send('start',{with:cmd==='solo'?[]:[...selected]})
   else if(cmd==='accept'||cmd==='decline')await send(cmd,{key:data.invite?.key})
   else if(cmd==='ready'){
    const g=data.match
    if(g?.status!=='walking'||player(data.id)?.ready)return
    if(!stage.ready(greens[g.round-1],g,data.id)){message('Waiting for the green…');return}
    await send('ready')
   }else await send(cmd)
  }finally{locked=false}
 }
 const on=(target,name,cb)=>target.addEventListener(name,cb,options)
 on(host,'click',e=>{const c=e.target.closest?.('[data-cmd]');if(c)command(c.dataset.cmd)})
 on(host,'change',e=>{if(e.target.type==='checkbox'){const i=e.target.value;if(!e.target.checked)selected.delete(i);else if(selected.size<4)selected.add(i);else e.target.checked=false}})
 function activate(){if(!card.hidden)(card.querySelector('button:focus,input:focus')||card.querySelector('button'))?.click();else if(!bottom.hidden)bottom.querySelector('button')?.click()}
 const owns=code=>{
  if(!data.match&&card.hidden&&bottom.hidden)return false
  if(!usable())return false
  if(!card.hidden)return golfKey(code)||code==='Escape'
  if(code==='KeyQ'&&data.match)return true
  if(code==='KeyE'&&!bottom.hidden)return true
  return !!data.match&&(code==='Escape'||golfKey(code)&&!!(ctrl.active||data.match.status!=='walking'||player(data.id)?.ready||clock()-handStart<1740))
 }
 function back(){
  if(!card.hidden&&popup==='invite')return command('later')
  if(popup==='exit'||popup==='card'||popup==='home'||popup==='choose')return command('close')
  if(data.match&&data.match.status!=='finished')command('exit')
 }
 window.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||e.isComposing||!owns(e.code))return
  e.preventDefault();e.stopImmediatePropagation()
  if(e.repeat)return
  if(e.code==='Escape')back()
  else if(e.code==='KeyE'&&(!card.hidden||!bottom.hidden)||e.code==='Space'&&card.contains(e.target))activate()
 },{...options,capture:true})
 let device='',primed=false
 function draw(dt,p=pad()){
  const {g,h,hand,inShot,age,t}=render(),phase=(t-(g?.created||0))/1000
  const keys=p?.buttons?.map(k=>k.pressed||k.value>.4)||[],id=p?String(p.index??0)+'/'+p.id:''
  const use=usable()
  if(!primed||device!==id||!use)buttons=keys
  primed=use;device=id
  if(use&&(g||!card.hidden||!bottom.hidden)){
   if(!ctrl.active||!card.hidden){
    if(keys[0]&&!buttons[0])activate()
    if(!card.hidden&&((keys[12]&&!buttons[12])||(keys[13]&&!buttons[13]))){
     const nodes=Array.from(card.querySelectorAll('button:not([disabled]),input'))
     const at=nodes.indexOf(document.activeElement),step=keys[13]?1:-1
     if(nodes.length)nodes[at<0?(step>0?0:nodes.length-1):(at+step+nodes.length)%nodes.length].focus()
    }
   }
   if(keys[1]&&!buttons[1]&&(!card.hidden||inShot))back()
  }
  buttons=keys;ctrl.tick(dt,p)
  const local=!!g&&g.turn===data.id,pose=ctrl.state
  if(local&&ctrl.active&&!g.solo&&!locked&&!active&&shotOpen()&&clock()-aimTime>=170){
   const k=pose.angle+'/'+pose.power
   if(lastAim!==k){
    lastAim=k;aimTime=clock()
    send('aim',{angle:pose.angle,power:pose.power})
   }
  }
  stage.tick(clock()/1000,inShot?h.id:0,phase)
  let speed=0
  if(inShot){
   const s=g.stroke,from=s?.start||player(g.turn).pos
   const a=s?.angle??(local?pose.angle:g.aim?.angle??address),power=s?.power??(local?pose.power:g.aim?.power??0)
   const sec=s?(shotClock=Math.max(shotClock,(t-s.contact)/1000)):-1
   if(shot&&sec>=0&&sec<=shot.duration){
    const a=sample(shot.frames,sec),b=sample(shot.frames,sec-.024)
    if(Math.abs(a[2]-h.floor(a[1],a[3]))<.04)speed=Math.hypot(a[1]-b[1],a[3]-b[3])/.024
   }
   stage.stroke(h,from,a,power,shot,sec,dt,g.turn,pose.camera,local)
  }else if(hand)stage.hand(age,dt)
  else stage.idle(dt,p)
  sound.mix(speed,g?.round,inShot?shotClock:null,!!inShot)
 }
 function loop(t){draw(Math.min(.15,(t-last)/1000));last=t;frame=requestAnimationFrame(loop)}
 if(automatic){send('join');last=clock();frame=requestAnimationFrame(loop)}
 return {draw,send,command,ctrl,owns,get prompt(){return !bottom.hidden&&usable()},get data(){return data},dispose(){over=true;hud.dispose();ctrl.dispose();clearTimeout(timer);cancelAnimationFrame(frame);abort.abort();sound.dispose();stage.release();host.replaceChildren()}}
}
