// 6.4: geometry, routes, and the visitor dot all use the same world metres.
// Label anchors are percentages, with leader lines to the actual landmarks.
import {rentals} from './beach.js?v=7f56554600'
import {route62,tables} from './terrain518.js'
import {courseEdges,jetGates,jumps} from './jet-course-layout.js'
import {lightStation} from './ocean-layout.js'
import {bayPoints} from './dock.js?v=7f56554600'
const pages=[
 ['All',[-176,-57,286,276],[
  ['welcome','Welcome Center',21,10],['arena','Arena',87,10],
  ['atvShop','ATV Rentals',47,19],['tiki','Tiki Bar',86,26],
  ['marina','Marina',15,44],['rentals','Beach Rentals',43,37],['surfSchool','Surf School',86,42],
  ['rings','Ring Toss',44,53],['bait','Fishing',85,58],['vaultlive','The Vault',64,72],
  ['atvTrack64','ATV track',15,24],['skiTrack64','Jet ski race',15,67],['light64','Lighthouse',84,91]
 ]],
 ['Pier',[-33,58,71,70],[
  ['rings','Ring Toss',18,15],['prizes','Prize Shop',76,10],['dotGuide','Dot',88,24],
  ['cans','Can Knockdown',18,30],['market','Pier Supply',70,31],
  ['hoops','Hoop Shot',18,45],['bait','Bait & Tackle',84,45],
  ['laser','Laser Challenger',18,60],['trainer','Pet Trainer',74,60],
  ['wheel516','Prize Wheel',18,77],['itemwheel517','Item Wheel',81,77],['vaultlive','The Vault',49,92]
 ]],
 ['Beach',[-98,-9,194,107],[
  ['atvShop','ATV Rentals',15,11],['sand','Sand contest',38,12],['tiki','Tiki Bar',72,11],
  ['quad','ATV pickup',13,29],['volley64','Volleyball',37,31],['coconut64','Coco #4 · Palm',84,29],
  ['mackGuide','Mack',22,47],['kaiGuide','Kai',54,44],['surfSchool','Surf School',82,47],
  ['marina','Marina',13,63],['rentals','Beach Rentals',39,60],['surfLaunch','East surf',86,65],
  ['skiLaunch','Jet skis',13,79],['surfWest','West surf',38,77],['kayakLaunch','Kayaks',62,71],
  ['mooredBoat','Fishing boat',26,93],['sailboat','Sailboat',83,86]
 ]],
 ['Town',[-64,-47,129,65],[
  ['cottage','Cottage',14,14],['beach_house','Beach House',41,13],['arena','Arena',64,16],['starter','Starter Home',87,13],
  ['juniperGuide','Juniper',85,42],['snacks64','Sundaes & Snacks',21,54],['souvenirs64','Souvenirs',56,54],
  ['welcome','Welcome Center',42,84],['telescope64','Telescope',79,79]
 ]],
 ['Tracks',[-174,-21,284,235],[
  ['atvShop','ATV Rentals',43,12],['atvTrack64','ATV start',16,39],['quad','ATV pickup',68,16],
  ['marina','Marina',52,34],['skiLaunch','Jet ski pickup',45,49],
  ['skiTrack64','Jet ski start',16,60],['light64','Lighthouse',83,64]
 ]]
]
const directory=[
 ['Pier & games',['rings','cans','hoops','laser','prizes','market','dotGuide','trainer','wheel516','itemwheel517','vaultlive','bait','compassRose','jumpSpot','pierMiddle',...bayPoints.flatMap(({retired},i)=>retired?[]:['bay'+(i+1)])]],
 ['Beach & ocean',['rentals','marina','atvShop','surfSchool','kaiGuide','mackGuide','sand','tiki','coconut64','volley64','quad','skiLaunch','surfWest','surfLaunch','kayakLaunch','mooredBoat','sailboat','beachEast','beachWest','beachFarWest','buoy1','redBoat','beacon','pierBack','westMark','gearEast','gearMid','gearFar']],
 ['Shore Street & promenade',['welcome','starter','cottage','beach_house','arena','juniperGuide','snacks64','souvenirs64','telescope64']],
 ['Race courses',['atvTrack64','skiTrack64','light64','atvShop','marina','quad','skiLaunch']]
]
const names={
 beachEast:'East beach',beachWest:'West beach',beachFarWest:'Far west beach',bait:'Bait & Tackle · Marlow',market:'Pier Supply · Pip',
 trainer:'Pet Trainer · Rosie',tiki:'Tiki Bar · Coco',arena:'The Arena · Coach Rook',marina:'Marina · Jet ski rentals',
 rentals:'Beach Rentals · Kayaks & boards',surfSchool:'Surf School · Boards',coconut64:'Coconut palm · Coco #4',
 atvTrack64:'ATV track · Start & finish',skiTrack64:'Jet ski race · Lighthouse loop'
}
function el(tag,cls,t=''){
 const b=document.createElement(tag);b.className=cls;b.textContent=t;if(tag==='button')b.type='button';return b
}
const dirt=route62.filter((_,i)=>i%3===0).map(p=>[p.x,p.z])
const water=[jetGates[0],...courseEdges(0,4)[0]]
const trace=pts=>'M'+pts.map(([x,z])=>x.toFixed(1)+' '+z.toFixed(1)).join('L')+'Z'
function atlas(box){
 const house=(x,z)=>'<use href="#house64" x="'+x+'" y="'+z+'"/>'
 return '<svg aria-hidden="true" viewBox="'+box.join(' ')+'" preserveAspectRatio="none">'+
 '<defs><linearGradient id="sea64" x2="0" y2="1"><stop stop-color="#47d5c6"/><stop offset=".4" stop-color="#178fad"/><stop offset="1" stop-color="#105287"/></linearGradient>'+
 '<pattern id="tide64" width="20" height="14" patternUnits="userSpaceOnUse"><path d="M2 6q2-1.8 4 0t4 0" stroke="#d1faff66" stroke-width=".78" fill="none"/></pattern>'+
 '<pattern id="plank64" width="4" height="2" patternUnits="userSpaceOnUse"><rect width="4" height="2" fill="#cd854d"/><path stroke="#f4c785" stroke-width=".5" d="M0 0H4"/></pattern>'+
 '<g id="house64"><rect x="-7" y="-3" width="14" height="9" rx="1" fill="#fff4d9"/><path d="M-8 -1L-6 -6H6L8 -1Z" fill="#b14d40"/><path d="M-4 1h3v3h-3zM1 1h4v5H1z" fill="#356b81"/></g>'+
 '<g id="palm64"><path d="M0 0Q1-3 0-5" fill="none" stroke="#9e682d" stroke-width="1"/><path fill="#269160" d="M0-5Q-2-10-6-6L-1-5Q-5-5-4-1L0-4Q4-1 4-2Q4-5 1-5L6-6Q3-9 0-5Z"/></g></defs>'+
 '<rect x="-360" y="57" width="720" height="360" fill="url(#sea64)"/><rect x="-360" y="57" width="720" height="360" fill="url(#tide64)"/>'+
 '<rect x="-360" y="-105" width="720" height="165" fill="#f5d795"/><path d="M-300 60H300" stroke="#e2ffea" stroke-width="2"/>'+
 '<rect x="-310" y="-105" width="620" height="104" fill="#8bb577"/><path d="M-290-18H290" stroke="#516578" stroke-width="15"/><path d="M-290-18H290" stroke="#fff5be" stroke-width=".8" stroke-dasharray="6 4"/>'+
 '<rect x="-124" y="-9.4" width="214" height="8.5" fill="url(#plank64)"/>'+
 [-85,-64,-43,-22,0,22,43,65,86].map(x=>house(x,-34)).join('')+
 '<g stroke="#8f5c36" stroke-width=".7" fill="url(#plank64)"><path d="M-3-4H3V66H6V86H28V77H33V99H28V90H6V96H3V101H-3V96H-6V66H-3Z"/><circle cx="0" cy="109" r="10"/><path d="M-66 58H-50V64H-61V69H-50V72H-61V75H-50V78H-64V64H-66Z"/><rect x="20" y="-1" width="4" height="50"/></g>'+
 '<circle cx="0" cy="109" r="4" fill="#f3d78c" stroke="#765331" stroke-width=".65"/>'+
 [[-3.7,69],[3.7,69],[-3.7,77],[3.7,77],[-3.7,85],[3.7,83],[-3.7,93],[3.7,93]].map(([x,z],i)=>'<rect x="'+(x-1.8)+'" y="'+(z-2.4)+'" width="3.6" height="4.8" rx=".65" fill="'+['#ba504b','#654983','#168e86','#9f6745'][i%4]+'" stroke="#fff4c7" stroke-width=".4"/>').join('')+
 [[-69,26],[-66,58],[rentals.x,rentals.z],[22,11],[22,47]].map(([x,z])=>house(x,z)).join('')+
 [[-58,40],[-15,12],[-26,39],[14,31],[35,40],[47,22],[65,45],[70,28],[80,13]].map(([x,z])=>'<use href="#palm64" x="'+x+'" y="'+z+'"/>').join('')+
 '<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="'+trace(dirt)+'" stroke="#9a6345" stroke-width="9"/><path d="'+trace(dirt)+'" stroke="#ffd17d" stroke-width=".9" stroke-dasharray="3 3"/><path d="M-107 37L-89 23" stroke="#663f30" stroke-width="8"/><path d="M-107 37L-89 23" stroke="#e6ad64" stroke-width="6"/>'+
 '<path d="'+trace(water)+'" stroke="#093952" stroke-width="6"/><path d="'+trace(water)+'" stroke="#fff5b2" stroke-width="2" stroke-dasharray="4 4"/>'+
 '<path d="M-36 70q20 4 30 0M-39 79q20 4 30 0M-36 88q20 4 30 0" stroke="#b1ffef" stroke-width="1.3"/></g>'+
 [...jumps,...tables].map(({x,z})=>'<circle cx="'+x+'" cy="'+z+'" r="2.1" fill="#ff953d" stroke="#fff1bd" stroke-width=".85"/>').join('')+
 '<g transform="translate('+lightStation.x+' '+lightStation.z+')"><ellipse rx="7" ry="3" fill="#093c5e"/><path d="M-4 0L-2-10H2L4 0Z" fill="white"/><path d="M-3-6h6v3h-6zM-4-10l4-4 4 4z" fill="#e54943"/></g></svg>'
}
export function chart(s,{pick,title,area,extra,tourAction}){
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
 const note=el('span','',s.navOff?'Turn on Tutorials to see route arrows.':s.town.tourGuide?'Your route follows the welcome stops.':'Pick a stop for directions.')
 hint.append(note)
 board.append(nav,tools,body,hint,list)
 // Preview the racing lines without routing a pedestrian over water or
 // through a closed ATV barrier. Riders can target the actual starting gate.
 function destination(key){
  const vehicle=world.surf?.patrol?.vehicle
  if(key==='atvTrack64'&&vehicle!=='atv')return 'atvShop'
  if(key==='skiTrack64'&&vehicle!=='ski')return 'marina'
  return key
 }
 function link(k,label,cls){
  const key=destination(k),b=el('button',cls,label)
  b.dataset.stop=key;b.dataset.place=k;b.title=name(k)+(key===k?'':' · Start at '+name(key))
  b.setAttribute('aria-current',String(s.target===key));b.onclick=()=>pick(key)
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
  if(i===4)list.append(el('p','trackNote64','Orange dots mark jumps. Choose a race to find its rental counter, or its start line if you’re riding.'))
  for(const [n,[title,places]] of directory.entries()){
   if(i&&n!==i-1)continue
   const group=el('section','group64')
   const hd=el('h3','',title);group.append(hd)
   for(const key of places){
    if(!available(key)||!i&&n===3&&['atvShop','marina','quad','skiLaunch'].includes(key))continue
    const b=link(key,name(key),'place64')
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
 if(s.target){
  const stop=el('button','stop18','Stop directions');stop.onclick=()=>pick(null);hint.append(stop)
 }
 if(extra.length){const q=el('details','');q.append(el('summary','','Mission routes'),...extra);board.insertBefore(q,list)}
 return board
}
