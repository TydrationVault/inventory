// Presentation only. Never write an account balance or retry a transaction here.
const amount = n => Number.isSafeInteger(n) && n >= 0
const number = n => amount(n) ? n.toLocaleString('en-US') : '—'
export function balances43(v) {
 const node=document.createElement('button'), root=v.el, signal=v.ac.signal
 node.type='button'; node.className='funds43'; node.dataset.feature='activities'
 node.setAttribute('aria-haspopup','dialog')
 node.innerHTML='<span><svg aria-hidden="true" viewBox="0 0 32 32"><g transform="rotate(-18 16 16)"><path fill="#ffc452" stroke="#fff3ad" stroke-width="1.8" d="M3 6h26v7q-6 3 0 6v7H3v-7q6-3 0-6z"/><path stroke="#945821" stroke-dasharray="3 2" stroke-width="2" d="M21 7v18"/><path fill="#ae6518" d="m13 10 1.8 4 4.2.5-3 3 1 4-4-2-4 2 1-4-3-3 4.2-.5z"/></g></svg><b>—</b><small>Tickets</small></span><span><i aria-hidden="true"></i><b>—</b><small>Pearls</small></span>'
 const [gold,pearl]=node.querySelectorAll('b')
 const tag='bw.gains43.'+v.id
 let seen=new Set(),tickets,pearls,active=false,epoch=0,readT=0,readP=0
 const compact=new Intl.NumberFormat('en-US',{notation:'compact',maximumFractionDigits:1})
 const shown=n=>n>=1000000?compact.format(n):number(n)
 const pending=[]
 try{seen=new Set(JSON.parse(sessionStorage.getItem(tag)||'[]').slice(-100))}catch{}
 const live=()=>!signal.aborted&&v.inside
 function settle(t,p,stamp=++epoch){
  if(!live())return
  if(amount(t)&&stamp>=readT){readT=stamp;if(t!==tickets){tickets=t;gold.textContent=shown(t)}}
  if(amount(p)&&stamp>=readP){readP=stamp;if(p!==pearls){pearls=p;pearl.textContent=shown(p)}}
  const desc=number(tickets)+' Tickets, '+number(pearls)+' Pearls. Open Wallet'
  if(node.title!==desc){node.title=desc;node.setAttribute('aria-label',desc)}
 }
 function gain(n,key){
  if(!live()||!amount(n)||!n||key&&seen.has(key))return
  if(key){
   seen.add(key);if(seen.size>100)seen.delete(seen.values().next().value)
   try{sessionStorage.setItem(tag,JSON.stringify([...seen]))}catch{}
  }
  pending.push(n)
 }
 // Wait for the world HUD. Never put a counter over a checkout or a timed run.
 function flush(){
  if(!pending.length||active||document.hidden||!live()||(v.hold?.size&&!(v.hold.size===1&&v.hold.has("chat")))||v.win||v.menu||!node.offsetWidth||document.querySelector('dialog[open],.askwrap.open'))return
  const end=gold.getBoundingClientRect(),deck=root.getBoundingClientRect()
  if(!end.width)return
  const n=pending.shift(),pop=document.createElement('div')
  pop.setAttribute('role','status');pop.className='gain43'
  pop.textContent='+'+number(n)+' '+(n===1?'Ticket':'Tickets')
  active=true;root.append(pop)
  const x=end.left+end.width/2-deck.left-deck.width*.5,y=end.top+end.height/2-deck.top-deck.height*.36
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  const path=reduced?[{opacity:0},{opacity:1,offset:.15},{opacity:1,offset:.9},{opacity:0}]:[
   {transform:'translate(-50%,-50%) scale(.55)',opacity:0},
   {transform:'translate(-50%,-50%) scale(1.12)',opacity:1,offset:.15},
   {transform:'translate(-50%,-50%) scale(1)',opacity:1,offset:.53},
   {transform:'translate(calc(-50% + '+x+'px),calc(-50% + '+y+'px)) scale(.22)',opacity:0}]
  function done(){
   pop.remove();active=false
   if(live()&&!reduced)gold.animate?.([{color:'#fff',transform:'scale(1.22)'},{transform:'scale(1)'}],{duration:260})
  }
  if(pop.animate)pop.animate(path,{duration:1400,easing:'ease-in-out'}).finished.then(done,done)
  else setTimeout(done,1300)
 }
 function accepted(name,p,d,stamp,retry=false){
  if(!d?.ok||!live()||(!retry&&(d.replay||d.replayed)))return
  const round=name==='game_finish'||name==='bw_laser_finish661'||name==='bw_dunk140'
  const id=p.p_req||p.p_request||p.p_round
  let reward
  switch(name){
   case 'game_finish':case 'bw_laser_finish661':reward=d.tickets;break
   case 'bw_dunk140':reward=d.paid;break
   case 'bw_wheel516':if((d.fresh||retry)&&p.p_req)reward=d.paid;break
   case 'bw_claim38':case 'surf_step':case 'premium_ticket_redeem':case 'premium_ticket_batch':reward=d.paid;break
   case 'bw_detect173':if(p.p_action==='sell')reward=d.value;break
   case 'bw_coast_action516':if(p.p_action==='deliver')reward=15;break
   case 'dog_train':if(d.learned)reward=d.reward;break
   case 'ticket_exchange':reward=d.added_tickets??d.got??d.added;break
   case 'quest517_claim':reward=(d.paid?.tickets||0)+(d.paid?.refund||0);break
   case 'bw_resale40':case 'bw_paws_resale41':if(p.p_request)reward=d.amount;break
  }
  // Arcade finishes return winnings in tickets and the current total in balance.
  const t=round?d.balance:d.state?.tickets??d.tickets
  settle(t,d.state?.pearls??d.pearls,stamp)
  gain(reward,id&&name+':'+id)
 }
 signal.addEventListener('abort',()=>{node.remove();root.querySelectorAll('.gain43').forEach(n=>n.remove());pending.length=0},{once:true})
 return {node,settle,accepted,gain,flush,stamp:()=>++epoch,get tickets(){return tickets}}
}
