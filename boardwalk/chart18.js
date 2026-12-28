// A schematic with filter-specific scales. Buttons resolve to the same named
// stops as the walking route, independent of screen size or map zoom.
const bars=['All','Pier & Games','Beach & Ocean','Town & Arena']
const overview=[
 ['cottage','Cottage',13,12],['beach_house','Beach House',37.6,12],['arena','Arena',62.4,12],['starter','My home',87,12],
 ['atvShop','ATV Rentals',16,34],['sand','Sand contest',41,31],['tiki','Tiki Bar',70,31],
 ['marina','Marina',13,52],['rentals','Beach Rentals',38,53],['kaiGuide','Kai · Surf School',77,50],
 ['rings','Ring Toss',27,69],['bait','Fishing',75,69],['wheel516','Prize Wheel',23,84],['itemwheel517','Item Wheel',77,84],['vaultlive','The Vault',50,92]
]
const pier=[
 ['rings','Ring Toss',21,14],['prizes','Prize Shop',79,14],['dotGuide','Dot',50,21],
 ['cans','Can Knockdown',21,30],['market','Pier Supply',79,30],
 ['hoops','Hoop Shot',21,46],['bait','Bait & Tackle',79,46],
 ['laser','Laser Challenger',21,62],['trainer','Pet Trainer',79,62],
 ['wheel516','Prize Wheel',25,79],['itemwheel517','Item Wheel',75,79],['vaultlive','The Vault',50,92]
]
const beach=[
 ['atvShop','ATV Rentals',14,18],['sand','Sand contest',41,17],['tiki','Tiki Bar',68,22],
 ['quad','ATV pickup',15,35],['mackGuide','Mack',37,39],['kaiGuide','Meet Kai',85,37],
 ['marina','Marina · Jet skis',13,54],['rentals','Beach Rentals',38,54],['surfSchool','Surf School',72,52],
 ['skiLaunch','Jet ski pickup',13,70],['surfWest','West surf',37.6,70],['kayakLaunch','Kayaks',62.4,70],['surfLaunch','East surf',87,70],['mooredBoat','Fishing boat',17,86],['sailboat','Sailboat',75,86]
]
const street=[
 ['cottage','Cottage',13,22],['beach_house','Beach House',37.6,22],['arena','Arena',62.4,22],['starter','My home',87,22],
 ['welcome','Welcome Center',37,71],['juniperGuide','Juniper',83,38]
]
function el(tag,cls,t=''){
 const b=document.createElement(tag);b.className=cls;b.textContent=t;if(tag==='button')b.type='button';return b
}
function atlas(i){
 const games=i===1,town=i===3,land=i===2
 const buildings=(town?[[-8,46],[56,46],[117,46],[180,46],[257,46],[321,46],[380,46]]:[[24,11],[131,11],[230,11],[311,11]]).map(([x,y])=>'<use href="#cottage18" x="'+x+'" y="'+y+'"/>').join('')
 const palms=(town?[[45,226],[94,263],[259,226],[306,266],[344,221],[22,30],[237,43]]:[[17,93],[128,125],[158,159],[229,110],[335,119],[310,153],[110,196],[275,201],[225,187],[365,191]]).map(([x,y])=>'<use href="#palm18" x="'+x+'" y="'+y+'"/>').join('')
 const wood=games?'<path d="M145 0H235V277A73 73 0 1 1 145 277Z"/>'+[16,81,146,211].map(y=>'<rect x="103" y="'+y+'" width="174" height="46" rx="6" fill="#934f41"/><rect x="108" y="'+y+'" width="164" height="37" rx="4" fill="url(#awning18)"/>').join('')+'<path d="M154 0H226V279H154Z"/><path d="M277 163h77v-33h13v77h-13v-30h-77Z"/>':'<path d="M177 70H203V296A44 44 0 1 1 177 296Z"/><path d="M203 262h52v-12h9v38h-9v-17h-52Z"/><path d="M39 202h10v29h44v8h-44v18h44v8h-44v23H39Z"/>'
 return '<svg aria-hidden="true" viewBox="0 0 380 380" preserveAspectRatio="none">'+
 '<defs><linearGradient id="sea18" x2="0" y2="1"><stop stop-color="#42cbbf"/><stop offset="1" stop-color="#11619a"/></linearGradient>'+
 '<pattern id="tide18" width="46" height="32" patternUnits="userSpaceOnUse"><path d="M8 15q6-4 11 0t11 0" stroke="#ffffff44" stroke-width="1.7" fill="none"/></pattern>'+
 '<pattern id="plank18" width="7" height="7" patternUnits="userSpaceOnUse"><path fill="#ce8957" d="M0 0H7V7H0Z"/><path stroke="#e6ae70" d="M0 1H7"/></pattern>'+
 '<pattern id="awning18" width="14" height="13" patternUnits="userSpaceOnUse"><path fill="#ffe6a4" d="M0 0H14V13H0Z"/><path fill="#ce624d" d="M0 0H7V13H0Z"/></pattern>'+
 '<g id="palm18"><ellipse rx="10" ry="4" fill="#76573342"/><path d="M0 0Q-4-6 0-13" fill="none" stroke="#956033" stroke-width="3"/><path fill="#339167" d="M0-13Q-5-25-14-15L-3-13Q-15-14-11-4L0-12Q6-6 4-3Q14-8 3-14L14-11Q11-21 1-15Q9-24 3-25Z"/></g>'+
 '<g id="cottage18"><path d="M0 15h41v23H0Z" fill="#fff2cf"/><path d="M-5 18 3 0H40L46 18Z" fill="#b45244"/><path d="M6 22h8v9H6Zm19 0h10v16H25Z" fill="#28617a"/></g></defs>'+
 '<path fill="url(#sea18)" d="M0 0H380V380H0Z"/><path fill="url(#tide18)" d="M0 0H380V380H0Z"/>'+
 (games?'':'<path d="M-6 -6H386V'+(town?'339Q200 315-6 351':'209Q307 235 204 212T-6 218')+'Z" stroke="#d5fff2" stroke-width="6" fill="#f5d794"/>'+
 '<rect width="380" height="'+(town?165:64)+'" fill="#83af74"/>'+buildings+
 '<path d="M0 '+(town?184:58)+'h380" stroke="#506073" stroke-width="'+(town?49:15)+'"/><path d="M0 '+(town?184:58)+'h380" stroke="#fff5be" stroke-width="2" stroke-dasharray="13 10"/>'+
 '<rect y="'+(town?210:66)+'" width="380" height="'+(town?30:13)+'" fill="url(#plank18)"/>'+
 (town?'':'<path d="M65 125C-4 45-5 205 65 125S137 204 65 125" fill="none" stroke="#ae7145" stroke-width="13"/><path d="M256 89v100" stroke="url(#plank18)" stroke-width="10"/><path d="M58 194h43v18H58Z" fill="url(#awning18)"/>')+palms)+
 (town?'':'<g stroke="#8a5632" stroke-width="1.7" fill="url(#plank18)">'+wood+'</g>')+
 '<g transform="translate(350 323)"><circle r="20" fill="#0b395c88" stroke="#ffe6a4"/><path d="M0-18 5-4 15 0 4 4 0 18-4 4-15 0-5-4Z" fill="#fff1ba"/><path d="M0-18V0L5-4Z" fill="#e36149"/></g></svg>'
}
export function chart(s,{pick,title,area,extra}){
 const board=el('section','chart18'),nav=el('div','filters18'),body=el('div','atlas18'),hint=el('div','mapNote18','Choose a pin to start directions')
 board.append(nav,body,hint)
 function draw(i){
  body.innerHTML=atlas(i)
  Array.from(nav.children).forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)))
  const points=[overview,pier,beach,street][i]
  for(const [key,label,x,y] of points){
   if(!s.town.points[key]||key==='trainer'&&s.town.offPets||s.town.offHomes&&['starter','beach_house','cottage'].includes(key))continue
   const b=el('button','pin18',label)
   b.dataset.stop=key;b.title=title(key)||label;b.style.left=x+'%';b.style.top=y+'%'
   b.setAttribute('aria-current',String(s.target===key));b.onclick=()=>pick(key)
   s.quests?.mapMark(key,b);body.append(b)
  }
  const p=s.v.world.snapshot?.()
  if(p&&!p.inside&&i===0&&p.z<135&&Math.abs(p.x)<120){
   const me=el('i','me18');me.title='You are here'
   const x=p.x<0?50+p.x*.406:50+p.x*.53
   me.style.left=Math.max(3,Math.min(97,x))+'%';me.style.top=Math.max(3,Math.min(97,19+p.z*.634))+'%';body.prepend(me)
  }
 }
 bars.forEach((name,i)=>{const b=el('button','',name);b.onclick=()=>draw(i);nav.append(b)})
 draw(Math.max(0,bars.indexOf(area)))
 if(s.target){
  const stop=el('button','stop18','Stop directions');stop.onclick=()=>pick(null);hint.append(stop)
 }
 if(extra.length){const q=el('details','');q.append(el('summary','','Mission routes'),...extra);board.append(q)}
 return board
}
