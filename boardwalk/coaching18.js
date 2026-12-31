import { tutorialPointer } from './point654.js';
// Resolve the active server-authored way, never an NPC number or story index.
// Only visible controls are marked. The ring follows the button even inside
// a scrolling card, while the pointer lives outside overflow-clipped menus.
const first=value=>Array.isArray(value)?value[0]:value
const windows={
 bag:['bag'],chat:['chat'],inbox:['chat',/^Inbox/i],controls:['controls'],map:['map'],book:['book'],howto:['book',/^How to Play/i],
 players:['players'],myvault:['bag',/^Collectibles/i],cooler:['bag',/^Fish$/i],voice:['settings',/^Sound/i],wallet:['activities',/^Boardwalk wallet/i],
 collar:['dogs',/name & collar|collar|customize/i],dogs:['dogs',/adopt|meet the dogs/i],
 guests:['home',/guests/i],wardrobe:['home',/wardrobe|my character/i],shelves:['home',/^Shelves/i],displays:['home',/^Displays/i],petbed:['home',/pet bed|dog bed/i],
 gear:['station',/^Gear$/i],fishguide:['station',/^Guide$/i],fishgoals:['station',/^Quests$/i],
 exchange:['activities',/exchange|boardwalk wallet/i],prizes:['station',/^shop|prizes/i],pipshop:['station',/^shop|pier supply/i],odds:['station',/odds|chances/i],
 fighters:['station',/^fighters/i],standings:['station',/standings|leaderboard/i],rentals:['station',/rentals/i],sand:['station',/sand|build/i]
}
const intents={
 emote:['emote'],dog_lesson:['station',/say hello|practice|sit|treat/i],fighter_owned:['station',/meet the trainer|claim starter hero|pick a fighter/i],
 story_step:['station',/missions|start quest|continue quest|repair|toolbox|fix |start |accept/i],
 food_taken:['station',/food & daily|food bowl|free bowl/i],treats_bought:['station',/treat/i],statue:['station',/armor stand/i],watched:['station',/^watch/i],fight_done:['station',/first lesson|fight ai|1v1|fight/i],decor_bought:['station',/ticket prizes|decor|furniture|purchase/i],
 decor_placed:['home',/shelves|furniture|place/i],traded_up:['leave',/^leave boardwalk/i],worn:['bag',/wear|equip|clothes|clothing|outfit/i],dropped:['bag',/^drop|items/i],sold_item:['bag',/^sell|my vault|items/i],trade_done:['players',/trade|vault/i],
 trick:['dogs',/practice|training|tricks/i],treat_given:['dogs',/treat/i],dog_fed:['dogs',/feed|food/i],collar:['dogs',/collar/i],
 drink:['drink',/order|drink/i],shown:['home',/displays|put on display/i],home_style:['home',/room style/i],goal_claimed:['station',/^claim|^quests/i],
 kit_taken:['station',/starter set|free rod/i],bait_bought:['station',/buy bait|bait pack/i],fish_sold:['station',/^sell/i],gear_level:['station',/^gear|upgrade/i],
 fish_landed:['station',/^cast|^hook|^reel/i],home_enter:['station',/^enter|^visit|^preview/i],
 round_done:['station',/play|start round/i],prize_bought:['station',/prize shop|buy/i],dog_adopted:['station',/adopt/i],sand_vote:['station',/vote/i],sand_entry:['station',/build|submit/i],
 vault_opened:['station',/^open/i],wheel:['station',/spin/i],sit:['station',/^sit/i],friend:['players',/friend/i],
 dive:['dive'],jump_in:['jump'],rental:['station',/rent|pick up|ride/i],said_hello:['chat']
}
const selectors={chat:'.chat515',jump:'[data-bw-jump]',dive:'[data-dive517]',respawn:'.rideBack12',end:'.rideEnd12',drink:'[data-station="tiki"]',station:'.bw-use button:not([hidden]),.bf510-use:not([hidden])'}
const feature=(event,match)=>{
 if(event==='open')return windows[first(match.window)]||[]
 if(event==='ride')return [{boost:'jump',respawn:'respawn'}[match.action]]
 if(event==='rental'&&match.phase==='end')return ['end']
 if(event==='setting')return ['settings',match.key==='camera'?/^Camera/i:/^Sound/i]
 return intents[event]||[]
}
export function coach(root,s){
 const cue=tutorialPointer(root);
 let last='',auto=null,trade=false;
 const visible=n=>!!(n&&!n.disabled&&n.offsetWidth&&n.offsetHeight&&getComputedStyle(n).visibility!=='hidden')
 const find=(selector,scope=root)=>Array.from(scope.querySelectorAll(selector)).find(visible)
 function followTrade(){
  const outside=tutorialPointer(document.body);
  const end=Date.now()+90000;
  let used=false;
  const timer=setInterval(()=>{
   if(Date.now()>end||document.getElementById('bw')){clearInterval(timer);outside.dispose();return}
   const button=find('#nxtu',document)||(!used?find('#navvaults,[data-go="myvault"]',document):null);
   outside.show('trade',button,button?.id,1,()=>{
    if(button.id==='nxtu'){clearInterval(timer);outside.dispose()}else used=true;
   });
  },250)
 }
 function target(n){
  const step=n.step,way=step?.ways?.[0]||step
  if(!way||s.navOff)return
  // Contextual poses have a direct prompt, including alternate solutions.
  const pose=w=>w.event==='emote'||w.event==='sit'
  if(pose(step)||step.ways?.some(pose))return
  const m=way.match||{},event=way.event||step.event,[ui,pattern]=feature(event,m),key=first(m.key)
  if(event==='practice_hit'){
   const action=first(m.move)
   if(!['shield','jump','attack','element','ultimate'].includes(action))return
   return find('#pad [data-act="'+(action==='shield'?'defend':action)+'"],#khud [data-act="'+(action==='shield'?'defend':action)+'"]',document)
  }
  if(event==='collar'||event==='open'&&m.window==='collar'){
   const panel=find('.bw-win,.bw-pan,.bws-chat,.hcard')
   if(!panel)return find('[data-station="trainer"]')
   if(panel.querySelector('.collarPreview26,[aria-label="Dog name"]'))return
   return find('[data-collar26],.dogRow5164.active,button[data-section42="6"]:not([aria-pressed=true])',panel)||
    [...panel.querySelectorAll('.dogTabs5164 button,.pipTabs button')].find(b=>visible(b)&&/^(Gear & Collar|Pets)$/.test(b.textContent)&&b.getAttribute('aria-pressed')!=='true')
  }
  if(!ui)return
  const overlay=find('.bw-win,.bw-pan,.bws-chat,.hcard,#wvDialog516')
  if(overlay){
   if(overlay.classList.contains('nav43')){
    const key=m.window==='inbox'?'private':({controls:'settings',leave:'settings',activities:'activities18',dogs:'pets',map:'map516'})[ui]||ui;
    const direct=find('[data-feature="'+key+'"]',overlay)
    if(direct)return direct
    // More is built on first use. Keep the same route as the text hint.
    if(key==='activities18'||key==='map516'&&!s.town.room&&!window.hall516?.inside)
     return find('button.next730:not(.nav148-cancel)',overlay)
    return
   }
   if(overlay.classList.contains('hcard')){
    if(event==='fighter_owned'||m.window==='fighters'){
     const pick=re=>[...overlay.querySelectorAll('button:not(.q517-hall)')].find(x=>visible(x)&&re.test(x.textContent))
     return event==='fighter_owned'?pick(/claim starter/i)||pick(/(talk to|meet) coach rook|meet the trainer/i):pick(/fighters/i)||pick(/(talk to|meet) coach rook|meet the trainer/i)
    }
    if(event==='fight_done'&&m.mode!=='pvp'){
     const pick=re=>[...overlay.querySelectorAll('button:not(.q517-hall)')].find(x=>visible(x)&&re.test(x.textContent))
     return pick(m.mode==='lesson'?/first lesson/i:/fight ai/i)||pick(/(talk to|meet) coach rook/i)
    }
    if(event==='drink')return [...overlay.querySelectorAll('button')].find(x=>visible(x)&&/fruit bar|afterglow/i.test(x.textContent)&&!x.matches('.q517-hall'))
    if(event==='watched'||event==='sit')return [...overlay.querySelectorAll('button')].find(x=>visible(x)&&/watch|take a seat/i.test(x.textContent))
   }
   if(event==='drink'){
    // Story rows repeat the full objective. Match only the shop's item ID
    // or its corresponding checkout action, never descriptive text.
    const keys=Array.isArray(m.key)?m.key:[m.key]
    const seen=Array.isArray(way.seen)?way.seen:keys.slice(0,step.have||0)
    const drink=keys.find(k=>!seen.includes(k))
    if(drink)return find('.tkMenu:not([inert]) button.tkCard[data-drink="'+CSS.escape(drink)+'"],button[data-order-drink="'+CSS.escape(drink)+'"]',overlay)||
     [...overlay.querySelectorAll('button')].find(x=>visible(x)&&x.textContent.trim()==='Back to the drinks')
    return // Never point at a purchase that may be the wrong one.
   }
   const candidates=[...overlay.querySelectorAll('button:not(.q517-shop),[role=tab],input:not([type=hidden]),select')].filter(visible)
   const match=re=>candidates.find(x=>re.test(x.textContent.trim())||re.test(x.getAttribute('aria-label')||''))
   if(event==='setting'){
    const tab=match(pattern)
    if(tab?.getAttribute('aria-selected')!=='true')return tab
    // Only a slider. The first switch here turns nearby voice chat on.
    return find('[role=tabpanel]:not([hidden]) input[type=range]:not([aria-label="Voice chat volume"])',overlay)
   }
   const exact=key||first(m.field)||({lie:'Lie down',paw:'Shake'})[m.trick]||m.trick||m.kind||m.tag||m.slot
   if(exact){
    const id=String(exact).toLowerCase()
    const item=candidates.find(b=>Object.values(b.dataset).includes(id)||b.textContent.toLowerCase().includes(id.replaceAll('-',' ')))
    if(item)return item
   }
   if(event==='dog_lesson'){
    // Both the story summary and the lesson contain the cue's words.
    // Only the live trainer action can actually advance this step.
    return find('button[data-lesson27]',overlay)||match(/^Back to the dogs$/i)
   }
   if(event==='story_step')return match(/start quest|accept quest|continue quest/i)||match(/missions/i)
   if(n.q?.id==='pip-05'&&event==='treats_bought')return match(/dog treat/i)||match(/^pets$/i)
   if(event==='said_hello')return find('input',overlay)?.value?match(/^send$/i):find('input',overlay)
   if(event==='worn'&&find('.bb-root',overlay)){
    const wear=find('.bb-equip',overlay)
    if(wear)return wear
    if(!find('.bb-tabs [aria-pressed=true]',overlay)?.textContent.includes('Gear'))return match(/^Gear/i)
    const tile=m.slot&&find('.bb-tile[data-wear18="'+CSS.escape(first(m.slot))+'"]',overlay)
    return tile||find('.bb-tile:not(:has(.bb-on))',overlay)
   }
   if(event==='fight_done')return match(({ai:/fight ai/i,pvp:/1v1/i,lesson:/first lesson/i})[m.mode]||pattern)||match(pattern)
   if(m.window==='collar')return match(pattern)||match(/my dog/i)
   if(m.window==='inbox')return find('#privateChat5162',overlay)
   if(m.window==='myvault')return find('[data-pack43=Items]',overlay)||match(pattern)
   if(event==='treat_given'&&find('[data-section42="3"]:not([aria-pressed=true])',overlay))return find('[data-section42="3"]',overlay)
   if(pattern)return match(pattern)
   return
  }
  if(window.hall516?.inside&&['station','drink','home','dogs','activities'].includes(ui)){
   if(event==='sit')return find('.hContext')||find('.hdock .gold')
   const near=find('.hContext')
   if(near&&(!pattern||pattern.test(near.textContent)))return near
   return find('[data-feature="arena"]')||find('.toggle18')
  }
  if(ui==='station'&&event!=='fish_landed'&&step.where&&step.where!==s.arrived){
   const p=s.v.world.snapshot(),goal=s.town.points[step.where]
   if(goal&&!p.inside&&Math.hypot(p.x-goal[0],p.z-goal[1])>4)return
  }
  if(['dogs','collar'].includes(m.window)||event==='trick'&&m.step==='learned'){
   const use=find('[data-station="trainer"]');if(use)return use
  }
  if(event==='statue')return find('[data-station="armor"]')
  if(m.window==='petbed')return find('[data-station="bed"]')
  if(window.BWPad?.active?.()&&(ui==='map'||ui==='activities'))return find('.toggle18')
  if(selectors[ui])return find(selectors[ui])
  const row=find('[data-feature="'+ui+'"]')
  if(row)return row
  if(ui==='home'&&!s.town.room||ui==='dogs'&&s.paw.hidden)return find(selectors.station)
  return find('.toggle18')
 }
 return {sync(n){
  const id=[n.q?.id,n.q?.state,n.step?.i,n.step?.have].join('|')
  if(id!==last){cue.reset('quest');auto=null;trade=false;last=id}
  const el=target(n)||null
  if(el&&el!==auto&&el.closest('.list18,.bw-win,.bw-pan')){
   auto=el;el.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'})
  }
  const key=[id,el?.dataset.feature,el?.dataset.station,el?.id,el?.getAttribute('aria-label')||el?.textContent.trim()].join('|');
  cue.show('quest',el,key,1,()=>{if(el?.dataset.feature==='leave')trade=true})
 },dispose(){
  cue.dispose();
  if(trade&&last.startsWith('pip-12|'))followTrade()
 }}
}
