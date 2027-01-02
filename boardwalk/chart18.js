import {fishingT} from './fishing-pier25.js';
import {PADS as rushPads} from './tidal-sim.js';
import {lookout689 as post689} from './rescue-layout689.js';
import {courtStraights,courtBends} from './court-walk6810.js';
import {resortPaths,schoolSpot} from './hub-layout.js';
import {garage,approach} from './garage-layout.js';
import {westEdge146,eastEdge146,taper146,promenadeBack,flights} from './promenade-layout.js';
import {center as golfCenter,greens,desk as golfDesk} from './golf/holes.js';
import {creek} from './golf/promenade145.js';
import {dunePalms,courts} from './shore-layout.js';
// 6.4: geometry, routes, and the visitor dot all use the same world metres.
// Label anchors are percentages, with leader lines to the actual landmarks.
import {rentals,sandDisplays} from './beach.js?v=7f56554600'
import {coastRise689,route62,tables} from './terrain518.js'
import {lightStation,missionSea,flags,sloops,houseboat} from './ocean-layout.js'
import {counter,bayPoints} from './dock.js?v=7f56554600'
import {marinaFloors,moor} from './fishing-route5166.js'
import {wheelStand,itemWheelStand,vaultCenter,market149,redemption,kiosks,popStand,laserStand,dunkStand} from './layout.js'
const pages=[
 ['All',[-264,-124,451,412],[
  ['welcome','Welcome Guide',21,9],['arena','Arena',53,9],['shores146','Mini golf',86,9],
  ['atvShop','ATV Rentals',47,22],['tiki','Tiki Bar',86,26],
  ['marina','Marina',24,43],['surfSchool','Surf School',86,43],['rentals','Beach Rentals',59,35],
  ['rings','Ring Toss',43,53],['bay1','Fishing pier',46,76],['vaultlive','The Vault',16,61],['redBoat','Red boat',84,79],
  ['atvTrack64','ATV track',15,24],['light64','Lighthouse',47,91]
 ]],
 ['Pier',[-33,58,66,94],[
  ['rings','Ring Toss',18,8],['balloons','Balloon Pop',18,20],['prizes','Prize Shop',75,9],['dotGuide','Dot',86,19],
  ['cans','Can Knockdown',18,32],['market','Pier Supply',78,32],
  ['hoops','Hoop Shot',18,44],['bait','Bait & Tackle',19,84],
  ['laser','Laser Challenger',18,56],['dunk','Dunk Tank',76,46],
  ['wheel516','Ticket Wheel',79,66],['itemwheel517','Prize Wheel',79,80],['vaultlive','The Vault',18,68],['bay1','Fishing pier',79,93]
 ]],
 ['Beach',[-98,-9,285,121],[
  ['atvShop','ATV Rentals',15,11],['sand','Sand contest',41,12],['tiki','Tiki Bar',64,11],
  ['quad','ATV pickup',12.5,27],['volley64','4v4 Volleyball',37.5,29],['coconut64','Coco #4 · Palm',87.5,20],
  ['mackGuide','Mack',87.5,9],['tidal','TYDAL RUSH',87.5,32],['kaiGuide','Kai',62.5,43],['rentals','Beach Rentals',62.5,29],
  ['marina','Marina',13,58],['surfSchool','Surf School',87,44],['surfLaunch','Surf launch',85,71],
  ['skiLaunch','Jet skis',13,74],['surfWest','Board hire',55,72],['kayakLaunch','Kayaks',54,55],
  ['mooredBoat','Fishing boat',17,90],['sailboat','Sailboat',89,56]
 ]],
 ['Town',[-85,-124,201,142],[
  ['tydeTech','Tyde Tech',13,10],['arena','Arena',13,25],['saltyPaws','Salty Paws',13,40],['citySurf','City N Surf',38,25],
  ['trainer','Trainer',38,10],['beach_house','Beach House',38,40],['cottage','Cottage',63,10],['starter','Starter Home',63,25],['shores146','Mini golf',87,10],
  ['juniperGuide','Juniper',63,40],['snacks64','Tide & Sundae',13,91],['souvenirs64','Souvenirs',87,91],
  ['ebike','E-Bikes',38,54],['welcome','Welcome Guide',38,91],['telescope64','Telescope',63,91]
 ]],
 ['Rides',[-264,-21,451,309],[
  ['atvShop','ATV Rentals',31,10],['atvTrack64','ATV start',16,39],['quad','ATV pickup',55,21],
  ['ebike','E-Bikes',74,7],['marina','Marina',52,34],['skiLaunch','Jet ski pickup',45,49],
  ['rentals','Beach Rentals',82,19],['light64','Lighthouse',47,88],['redBoat','Red boat',82,72]
 ]]
]
const directory=[
 ['Pier & games',['rings','balloons','cans','hoops','dunk','laser','prizes','market','dotGuide','wheel516','itemwheel517','vaultlive','bait','compassRose','jumpSpot','pierMiddle',...bayPoints.flatMap(({retired},i)=>retired?[]:['bay'+(i+1)])]],
 ['Beach & ocean',['rentals','marina','atvShop','surfSchool','kaiGuide','mackGuide','tidal','sand','tiki','coconut64','volley64','quad','skiLaunch','surfWest','surfLaunch','kayakLaunch','mooredBoat','sailboat','beachEast','beachWest','beachFarWest','buoy1','redBoat','beacon','pierBack','westMark','gearEast','gearMid','gearFar']],
 ['Shore Street & promenade',['welcome','trainer','ebike','tydeTech','arena','saltyPaws','citySurf','beach_house','cottage','starter','shores146','juniperGuide','snacks64','souvenirs64','telescope64']],
 ['Rides & tours',['tidal','ebike','atvTrack64','rentals','light64','atvShop','marina','quad','skiLaunch','redBoat']]
]
const names={
 shores146:'Shipwreck Shores · Mini golf',
 balloons:'Balloon Pop',dunk:'Dunk Tank',
 tydeTech:'Tyde Tech',saltyPaws:'Salty Paws',citySurf:'City N Surf',
 tidal:'TYDAL RUSH',beachEast:'East beach',beachWest:'Mack’s beach',beachFarWest:'Far west beach',bait:'Bait & Tackle · Marlow',market:'Pier Supply · Pip',
 trainer:'Salty Paws · Pet Trainer',tiki:'Tiki Bar · Coco',arena:'The Arena · Coach Rook',ebike:'E-Bike Rentals · Shore Street',marina:'Marina · Jet skis & boats',
 rentals:'Beach Rentals · Tubing, parasailing & more',surfSchool:'Surf School · Boards',surfWest:'Rental board pickup · Past Surf School',surfLaunch:'Surf launch · Kai’s lessons',coconut64:'Coconut palm · Coco #4',
 atvTrack64:'ATV track · Start & finish'
}
function el(tag,cls,t=''){
 const b=document.createElement(tag);b.className=cls;b.textContent=t;if(tag==='button')b.type='button';return b
}
const dirt=route62.filter((_,i)=>i%3===0).map(p=>[p.x,p.z])
const trace=(pts,loop=true)=>'M'+pts.map(([x,z])=>x.toFixed(1)+' '+z.toFixed(1)).join('L')+(loop?'Z':'')
// Trace the same tees, banks and deck profile as the playable scene.
const streetDeck=trace([...[westEdge146,westEdge146+taper146,eastEdge146-taper146,eastEdge146].map(x=>[x,promenadeBack(x)]),[eastEdge146,-1],[westEdge146,-1]])
function mountainGolf(){
 const [x,z]=golfCenter
 const stream=Array.from({length:88},(_,i)=>[x+creek(43-i),z-43+i])
 const turf=greens.map(h=>trace(h.ring.filter((_,i)=>i%7===0).map(p=>{
  const [a,,b]=h.world(...p);return [a,b]
 }))).join('')
 return '<g transform="translate('+x+' '+z+')"><rect x="-28" y="-45" width="56" height="90" rx="4" fill="#537948"/><path fill="#436950" d="M-28 0V-41Q-28-45-24-45H24Q28-45 28-41V0Z"/><path d="M5.8 -5.9V5.9" stroke="#ffe1a6" stroke-width="4.3"/></g>'+
  '<path fill="none" stroke="#74deec" stroke-width="2.6" d="'+trace(stream,false)+'"/><path fill="#a1d875" stroke="#edf2b8" stroke-width=".45" d="'+turf+'"/>'+
  '<use href="#house64" transform="translate('+golfDesk[0]+' '+(golfDesk[2]-3.2)+') scale(.57)"/>'
}
function atlas(box){
 const deck=([l,r,t,b])=>'<rect x="'+l+'" y="'+t+'" width="'+(r-l)+'" height="'+(b-t)+'"/>'
 const boat=(x,z,color,yaw)=>'<g transform="translate('+x+' '+z+') rotate('+(-yaw*180/Math.PI)+')"><path fill="'+color+'" stroke="#fff2cd" stroke-width=".64" d="M-1.8-4H1.8L2 1Q1.8 3 0 5Q-1.8 3-2 1Z"/><rect x="-1.2" y="-2" width="2.4" height="3.8" fill="#fcf5ce"/></g>'
 const house=(x,z)=>'<use href="#house64" x="'+x+'" y="'+z+'"/>'
 return '<svg aria-hidden="true" viewBox="'+box.join(' ')+'" preserveAspectRatio="none">'+
 '<defs><linearGradient id="sea64" x2="0" y2="1"><stop stop-color="#47d5c6"/><stop offset=".4" stop-color="#178fad"/><stop offset="1" stop-color="#105287"/></linearGradient>'+
 '<pattern id="tide64" width="20" height="14" patternUnits="userSpaceOnUse"><path d="M2 6q2-1.8 4 0t4 0" stroke="#d1faff66" stroke-width=".78" fill="none"/></pattern>'+
 '<pattern id="plank64" width="4" height="2" patternUnits="userSpaceOnUse"><rect width="4" height="2" fill="#cd854d"/><path stroke="#f4c785" stroke-width=".5" d="M0 0H4"/></pattern>'+
 '<g id="house64"><rect x="-7" y="-3" width="14" height="9" rx="1" fill="#fff4d9"/><path d="M-8 -1L-6 -6H6L8 -1Z" fill="#b14d40"/><path d="M-4 1h3v3h-3zM1 1h4v5H1z" fill="#356b81"/></g>'+
 '<g id="palm64"><path d="M0 0Q1-3 0-5" fill="none" stroke="#9e682d" stroke-width="1"/><path fill="#269160" d="M0-5Q-2-10-6-6L-1-5Q-5-5-4-1L0-4Q4-1 4-2Q4-5 1-5L6-6Q3-9 0-5Z"/></g></defs>'+
 '<rect x="-360" y="57" width="720" height="360" fill="url(#sea64)"/><rect x="-360" y="57" width="720" height="360" fill="url(#tide64)"/>'+
 '<path d="M-360 -132H360V60H-170'+Array.from({length:95},(_,i)=>'L'+(-172-i*2)+' '+(60+coastRise689(-172-i*2)).toFixed(2)).join('')+'Z" fill="#f5d795" stroke="#e2ffea" stroke-width="2"/>'+
 '<rect x="-310" y="-132" width="620" height="131" fill="#8bb577"/><path d="M-290-18H290" stroke="#516578" stroke-width="15"/><path d="M-290-18H290" stroke="#fff5be" stroke-width=".8" stroke-dasharray="6 4"/>'+
 '<path d="'+streetDeck+'" fill="url(#plank64)"/><g fill="#c7884d" stroke="#955929" stroke-width=".38">'+flights.map(deck).join('')+'</g>'+
 [0,22,43].map(x=>house(x,-34)).join('')+(box[1]<-27?mountainGolf():'')+
 '<g transform="translate(-59,-34)"><rect x="-6" y="-6" width="12" height="11.5" rx=".45" fill="#112642" stroke="#21f6ff" stroke-width=".7"/><path fill="#68ffff" d="M1-5L-3 1H0L-1 4L3-1H0Z"/></g>'+
 '<g transform="translate(-43,-34)"><path d="M-8 6V-4H-3V-6H3V-4H8V6Z" fill="#393248" stroke="#ffc95b" stroke-width=".65"/><path fill="#ffd873" d="M-6-3H6V0H-6ZM-5 1h1v4h-1zM4 1h1v4H4Z"/><path d="M-2 2H2L3 8H-3Z" fill="#c23a30"/></g>'+
 [-27.6,-17.4].map((x,i)=>'<g transform="translate('+x+' -34)"><rect x="-4.9" y="-4" width="9.8" height="9.5" rx=".7" fill="#fff4d9"/><path d="M-5 -1L-4 -6H4L5 -1Z" fill="'+(i?'#5956bc':'#21857c')+'"/><path d="M-1.5 0h3v5.5h-3Z" fill="#214969"/></g>').join('')+
 '<g stroke="#8f5c36" stroke-width=".5" fill="url(#plank64)"><path d="M-2-4H2V59H3V60.2H8.35V89.9H9.5V96H3V101H-3V96H-8.35V95.6H-12.85V90.6H-8.35V66H-3V59H-2Z"/><circle cx="0" cy="109" r="10"/><path d="M-2 118.5H2V'+fishingT.back+'H'+fishingT.half+'V'+fishingT.front+'H-'+fishingT.half+'V'+fishingT.back+'H-2Z"/>'+
 fishingT.xs.map(x=>'<circle cx="'+x+'" cy="'+fishingT.bays+'" r=".78" fill="#214b5e" stroke="#ffde88" stroke-width=".31"/>').join('')+
 '<path d="M-.55 '+fishingT.front+'v1.5m1.1 0v-1.5m0 .44h-1.1m0 .68h1.1" stroke="#f6f8ed" stroke-width=".26" fill="none"/>'+
 marinaFloors.map(deck).join('')+
 resortPaths.concat(courtStraights).map(deck).join('')+
 courtBends.map(({x,z,k,r,half})=>'<path transform="translate('+x+' '+z+') rotate('+(k*90)+')" d="M'+r+' 0A'+r+' '+r+' 0 0 1 0 '+r+'" stroke="#cd854d" stroke-width="'+(half*2)+'" fill="none"/>').join('')+'</g>'+
 '<g fill="#ffe7ae" stroke="#c86635" stroke-width=".56">'+courts.map(([x,z])=>'<g transform="translate('+x+' '+z+')"><rect x="-12" y="-6" width="24" height="12"/><path d="M0 -6.5V6.5"  stroke="#154064" stroke-width=".94"/></g>').join('')+'</g>'+
 '<rect x="98" y="4" width="80" height="52" rx="1" fill="#20c6d8" stroke="#fffbe7" stroke-width="1.25"/>'+
 '<path d="M98 30.2L'+rushPads.map(p=>p.x+' '+p.z).join('L')+'" stroke="#fff3de" stroke-width="2.7" fill="none"/>'+
 rushPads.filter(p=>p.kind==='ball').map(p=>'<circle cx="'+p.x+'" cy="'+p.z+'" r="2.12" fill="#e73847"/>').join('')+
 sandDisplays.map(([x,z],i)=>'<circle cx="'+x+'" cy="'+z+'" r="'+(i?1.65:2.15)+'" stroke="#97673a" stroke-width=".42" fill="#fff2ac"/>').join('')+
 [wheelStand,itemWheelStand,vaultCenter].map(({x,z},i)=>'<circle cx="'+x+'" cy="'+z+'" r="'+(i===2?2.4:1.7)+'" fill="'+['#d95843','#198495','#213e75'][i]+'" stroke="#ffe08e" stroke-width=".6"/>').join('')+
 boat(moor.x,moor.z,'#286784',moor.yaw)+boat(missionSea.recovery.x,missionSea.recovery.z,'#d43734',-.52)+boat(houseboat.x,houseboat.z,'#148882',houseboat.yaw)+
 sloops.map(([,x,z,yaw])=>boat(x,z,'#2782ac',yaw)).join('')+
 flags.map(([x,z])=>'<path transform="translate('+x+' '+z+')" fill="#e63732" stroke="#fff3cc" stroke-width=".53" d="M0 0V-5H4L3-3.5 4-2H0Z"/>').join('')+
 '<circle cx="0" cy="109" r="4" fill="#f3d78c" stroke="#765331" stroke-width=".65"/>'+
 [[kiosks[0],'#ba504b'],[popStand,'#e09635'],[kiosks[1],'#168e86'],[kiosks[2],'#31528e'],
  [laserStand,'#654983'],[dunkStand,'#c8453c'],[redemption,'#ab4770'],[market149,'#196566']]
  .map(([k,color])=>[Math.min(k.x,k.at(0,-(k.depth??2.5))[0]),k.z,k.depth??2.5,k.width??4.5,color]).concat([
  [counter.x-2.5,counter.z,2.5,2.85,'#9f6745']]).map(([x,z,w,h,c])=>'<rect x="'+x+'" y="'+(z-h/2)+'" width="'+w+'" height="'+h+'" rx=".55" fill="'+c+'" stroke="#fff4c7" stroke-width=".4"/>').join('')+
 '<use href="#house64" transform="translate(22,11) scale(.9375,.58333)"/>'+
 [[garage.x,garage.z],[-49.1,58.65],[post689.x,post689.z-2.2],[rentals.x,rentals.z],[schoolSpot.x,schoolSpot.z]].map(([x,z])=>house(x,z)).join('')+
 dunePalms.map(([x,z])=>'<use href="#palm64" x="'+x+'" y="'+z+'"/>').join('')+
 '<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="'+trace(approach,false)+'" stroke="#9a6345" stroke-width="4.95"/><path d="'+trace(approach,false)+'" stroke="#fff1bd" stroke-width=".56" stroke-dasharray="1.3 1.5"/><path d="'+trace(dirt)+'" stroke="#9a6345" stroke-width="9"/><path d="'+trace(dirt)+'" stroke="#ffd17d" stroke-width=".9" stroke-dasharray="3 3"/><path d="M-133 37L-115 23" stroke="#663f30" stroke-width="8"/><path d="M-133 37L-115 23" stroke="#e6ad64" stroke-width="6"/>'+
 '<path d="M44 81q24 4 45 0M44 98q27 4 50 0M43 116q27 4 55 0" stroke="#b1ffef" stroke-width="1.3"/></g>'+
 tables.map(({x,z})=>'<circle cx="'+x+'" cy="'+z+'" r="2.1" fill="#ff953d" stroke="#fff1bd" stroke-width=".85"/>').join('')+
 '<g transform="translate('+lightStation.x+' '+lightStation.z+')"><ellipse rx="7" ry="3" fill="#093c5e"/><path d="M-4 0L-2-10H2L4 0Z" fill="white"/><path d="M-3-6h6v3h-6zM-4-10l4-4 4 4z" fill="#e54943"/></g></svg>'
}
export function chart(s,{pick,title,area,extra,tourAction,companions44}){
 const board=el('section','chart18 chart64'),nav=el('div','filters18'),body=el('div','atlas18'),tools=el('div','bar64')
 const where=el('span','loc64'),hint=el('div','mapNote18'),list=el('div','places64')
 const world=s.v.world,spots=s.town.points,position=world.snapshot?.()
 const active=position&&!position.inside&&!window.hall516?.inside
 const available=k=>spots[k]&&!(k==='trainer'&&s.town.offPets||s.town.offHomes&&['starter','beach_house','cottage','juniperGuide'].includes(k))
 const name=k=>names[k]||title(k)
 const distance=k=>Math.hypot(position.x-spots[k][0],position.z-spots[k][1])
 const keys=[...new Set(directory.flatMap(d=>d[1]))].filter(available)
 const near=active&&keys.slice().sort((a,b)=>distance(a)-distance(b))[0]
 where.textContent=near?'Near '+name(near).split(' · ')[0]:'Indoor view'
 where.title=near?'Your location · '+Math.round(distance(near))+' m from '+name(near):'Head outside to follow directions'
 tools.append(where)
 if(tourAction){const tour=el('button','tour64','Watch tour');tour.onclick=tourAction;tools.append(tour)}
 const note=el('span','',s.navOff?'Pick a stop for directions. Quests will stay off.':s.town.tourGuide?'Your route follows the welcome stops.':'Pick a stop for directions.')
 hint.append(note)
 board.append(nav,tools,body,hint,list)
 // Preview the racing lines without routing a pedestrian over water or
 // through a closed ATV barrier. Riders can target the actual starting gate.
 function destination(key){
  const vehicle=world.surf?.patrol?.vehicle
  if(key==='atvTrack64'&&vehicle!=='atv')return 'atvShop'
  return key
 }
 function link(k,label,cls){
  const key=destination(k),b=el('button',cls,label)
  b.dataset.stop=key;b.dataset.place=k;b.title=name(k)+(key===k?'':' · Start at '+name(key))
  b.setAttribute('aria-current',String((s.route125?.key||s.target)===key));b.onclick=()=>pick(key,name(key))
  s.quests?.mapMark(k,b)
  return b
 }
 function draw(i){
  const [,bounds,pins]=pages[i],[ox,oz,w,h]=bounds
  const project=([x,z])=>[(x-ox)*100/w,(z-oz)*100/h]
  body.innerHTML=atlas(bounds);list.replaceChildren()
  Array.from(nav.children).forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)))
  const lines=document.createElementNS('http://www.w3.org/2000/svg','svg')
  lines.setAttribute('viewBox','0 0 100 100');lines.setAttribute('preserveAspectRatio','none');lines.setAttribute('aria-hidden','true')
  body.append(lines)
  let ink=''
  for(const [key,label,x,y] of pins){
   if(!available(key))continue
   const [a,b]=project(spots[key])
   ink+='<path d="M'+x+' '+y+'L'+a+' '+b+'" stroke="#133751" stroke-width=".42"/><circle cx="'+a+'" cy="'+b+'" r=".89" fill="#ffe57a" stroke="#183752" stroke-width=".45"/>'
   const pin=link(key,label,'pin18');pin.style.left=x+'%';pin.style.top=y+'%'
   body.append(pin)
  }
  lines.innerHTML=ink
  if(active){
   const [u,v]=project([position.x,position.z]),x=Math.max(2,Math.min(98,u)),y=Math.max(2,Math.min(98,v))
   if(u===x&&v===y||i===0){
    const me=el('i','me18');me.title=u===x&&v===y?'You are here':'You are beyond the map edge'
    me.setAttribute('role','img');me.setAttribute('aria-label',me.title)
    me.style.left=x+'%';me.style.top=y+'%';body.append(me)
    if(u!==x||v!==y)me.classList.add('edge64')
   }
  }
  if(i===4)list.append(el('p','trackNote64','Orange dots mark ATV jumps. Choose Beach Rentals for InnerTube and parasailing, visit the marina for jet skis and cruisers, or ride an e-bike from Shore Street.'))
  for(const [n,[title,places]] of directory.entries()){
   if(i&&n!==i-1)continue
   const group=el('section','group64')
   const hd=el('h3','',title);group.append(hd)
   for(const key of places){
    if(!available(key)||!i&&n===3&&['atvShop','marina','quad','skiLaunch','tidal'].includes(key))continue
    const b=link(key,name(key),'place64')
    if(key==='trainer'&&companions44){
     const dogs=companions44();dogs.alt='';dogs.loading='lazy';
     b.prepend(dogs)
    }
    if(active)b.append(el('small','',Math.round(distance(key))+' m'))
    group.append(b)
   }
   list.append(group)
  }
 }
 for(const [i,[name]] of pages.entries()){
  const b=el('button','',name);b.onclick=()=>draw(i);nav.append(b)
 }
 draw(Math.max(0,pages.findIndex(([n])=>n===area)))
 if(s.route125||s.target){
  const stop=el('button','stop18','Stop directions');stop.onclick=()=>pick(null);hint.append(stop)
 }
 if(extra.length){const q=el('details','');q.append(el('summary','','Mission routes'),...extra);board.insertBefore(q,list)}
 return board
}
