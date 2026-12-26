// The saved name index already travels with each sculpture. Use that index for
// scenery alone, so switching beaches never edits a player's sand or tool list.
// Sky, light, horizon, shallows, deep water, land, sun x/y and landmarks.
const beaches=[
 ['258ad0','fff0bf','168fad','4bdbd6','135579','447789',23,26,'headland beacon'], // Coral Keep
 ['259dcc','fff4bc','0b8a9b','42e3c0','135971','196665',73,21,'palms yacht'], // Turtle Cay
 ['101546','c691d4','464c9b','6e89d4','182752','282d63',81,23,'night headland'], // Moonrise Bay
 ['6262af','ffbca1','5156a6','cc90a5','313668','584971',24,31,'watch'], // Fort Seashell
 ['229edf','feffdb','1eadd6','73e4dc','1f81a3','438794',69,23,'yacht surf'], // Sandy Shores
 ['524dab','ffd0bd','7756ac','47babb','313580','534475',28,27,'isles fleet'], // Driftwood Isles
 ['63358c','ff96b4','6958ab','44cbce','21316c','482664',75,25,'arch stars'], // Mermaid Cove
 ['239b9f','f2ffbb','198883','64e1b8','0e5968','125554',34,24,'lagoon'], // Hidden Lagoon
 ['254679','eaf6f7','285c8e','1b9eb4','12315b','2c4765',27,23,'beacon surf'], // High Tide
 ['cc83af','fff5ce','916a9e','81dede','3b5f8a','956487',70,23,'arch yacht'], // Pearl Palace
 ['3986cc','f0fbff','2575b3','4ad1d5','1f4b87','2f6783',21,20,'fleet'], // Seabreeze
 ['e57846','fff399','dc8534','f5ab48','924b40','90452e',80,32,'palms'], // Golden Coast
 ['1b6283','fecc86','34778c','44b9ae','173d62','315869',22,25,'isles watch'], // Castaway Castle
 ['7d347f','ff965e','b43873','f67171','412454','4e234f',32,33,'headland yacht'], // Sunset Retreat
 ['111940','eb8768','463981','3871ae','13183b','212049',25,24,'night beacon'], // Starfish Point
 ['c06550','ffdf97','417d88','70babc','275c73','964733',74,23,'dunes']
];
const images=new Map();
function landscape(index){
 const [sky,light,sea,swell,deep,rock,x,y,setting]=beaches[index];
 const features=setting.split(' '),has=t=>features.includes(t);
 const moon=has('night'),glow=moon?'ebfaff':'fff8c8';
 // All art is local and deterministic. Paint it only on a change of theme.
 let seed=438+index;
 const rnd=n=>Math.floor((seed=seed*16807%2147483647)/2147483647*n);
 const path=(d,fill,opacity=1)=>`<path d="${d}" fill="#${fill}" opacity="${opacity}"/>`;
 const frame=body=>`<svg width="100%" height="100%" viewBox="0 0 1000 700" preserveAspectRatio="none">${body}</svg>`;
 // Preserve the aspect ratio of the sun and landmarks on narrow phone screens.
 const stamp=(cx,base,w,h,body)=>`<svg x="${cx-w/2}%" y="${base-h}%" width="${w}%" height="${h}%" viewBox="0 0 100 100" preserveAspectRatio="xMidYMax meet">${body}</svg>`;
 let art=`<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
 <defs>
 <linearGradient id="sky" x2="0" y2="100%"><stop stop-color="#${sky}"/><stop offset=".96" stop-color="#${light}"/></linearGradient>
 <linearGradient id="sea" x2="0" y2="100%"><stop stop-color="#${sea}"/><stop offset=".26" stop-color="#${swell}"/><stop offset="1" stop-color="#${deep}"/></linearGradient>
 <radialGradient id="glint" cy="0" r="1" gradientTransform="translate(.3 0) scale(.4 1)"><stop stop-color="#${glow}" stop-opacity=".66"/><stop offset="1" stop-color="#${glow}" stop-opacity="0"/></radialGradient>
 <radialGradient id="halo"><stop stop-color="#${glow}" stop-opacity=".8"/><stop offset="1" stop-color="#${glow}" stop-opacity="0"/></radialGradient>
 </defs>
 <rect width="100%" height="43%" fill="url(#sky)"/>
 <svg x="${x-24}%" y="${y-31}%" width="48%" height="62%" viewBox="0 0 100 100"><circle cx="50" cy="50" r="50" fill="url(#halo)"/></svg>
 <svg x="${x-7}%" y="${y-9}%" width="14%" height="18%" viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="#${glow}"/></svg>`;
 let skyArt='';
 if(moon||has('stars')){
  for(let i=0;i<52;i++){
   const a=rnd(1000),b=rnd(211);
   skyArt+=path(i%6?`M${a} ${b}l1.6 2 -2 1 -1.6 -2z`:`M${a} ${b}l1 6 6 1 -6 1 -1 6 -1 -6 -6 -1 6 -1z`,'ffffff',.55+.1*(i%4))
  }
 }
 for(let i=0;i<8;i++){
  const a=rnd(1200)-240,b=rnd(175)+55;
  skyArt+=path(`M${a} ${b}q36 -12 84 -12c18 -12 45 -12 66 -3q52 -3 86 11l-117 1 -29 4z`,i%3?'ffffff':light,moon?.095:.26)
 }
 // Distant headlands and mist.
 for(let i=0;i<3;i++){
  let d='M-60 302';
  for(let j=0;j<14;j++)d+=`L${j*86-44} ${278+i*10-rnd(30)}`;
  skyArt+=path(d+'V302Z',rock,.11+i*.065)
 }
 if(!moon&&!has('stars')){
  for(let i=0;i<4;i++){
   const bx=x>50?36:64;
   skyArt+=path(`M${bx*10+i*35} ${138+Math.abs(i-1)*16+rnd(13)}q10 -2 17 4q8 -9 19 -9q-12 4 -18 14q-6 -7 -18 -9`,rock,.76)
  }
 }
 art+=frame(skyArt)+'<rect y="42%" width="100%" height="58%" fill="url(#sea)"/>';
 let ocean=`<rect x="${x*10-270}" y="294" width="540" height="406" fill="url(#glint)"/>`;
 for(let i=0;i<116;i++){
  const offset=rnd(378),d=10+Math.floor(offset*.35),a=i%3?rnd(1120)-95:x*10+rnd(d*2)-d*1.45;
  const w=10+rnd(d+14);
  ocean+=path(`M${Math.floor(a)} ${296+offset}l${w} -1 -${w*.5} ${2+Math.floor(offset/78)}z`,i%3?'f8fcff':glow,i%3?.2:offset<160?.84:.34)
 }
 if(has('surf')){
  for(let i=0;i<4;i++){
   const wave=`M${-110+i%2*103} ${360+i*85}q48 -22 119 -18t135 ${i*2}t128 0t141 ${-i*4}t136 -2t159 ${i*2}t130 10t174 -7`;
   ocean+=path(wave+'v18q-76 -11 -194 -3l-205 0 -338 -4 -416 6z',deep,.26);
   ocean+=path(wave+'v5l-65 6 12 5 -129 -5 -7 4 -175 -7 -175 8 33 -5 -182 -3 -148 9 40 -7 -175 -3 -134 11z','ebfeff',.87-i*.11)
  }
 }
 art+=frame(ocean);
 const palms=path('M8 98q19 -7 32 -4Q51 54 39 38Q56 52 47 97l22 1zM40 38Q13 39 10 69Q16 59 19 60L22 51L22 55L33 46L44 40Q36 55 55 73L53 61L59 65L54 51L46 40Q59 40 73 56L75 51L81 58Q77 32 47 35Q64 26 79 33Q65 15 43 32Q25 8 9 23Q29 22 36 34Q14 25 1 47Q22 36 40 38',rock);
 const tower=path('M29 98L36 27H64L71 98Z','fff0c6')+path('M52 27H64L71 98H56Z',rock,.25)+path('M35 40H65L66 54H34ZM32 68H68L69 82H31Z','d74b43')+path('M31 32V26H36V12L50 4 64 12V26H69V32ZM45 98V88H55V98Z',rock)+path('M40 16H60V26H40Z','ffd367');
 const yacht=path('M10 80L53 14V80ZM57 28L92 79H57Z','fffae4')+path('M4 84H96L80 96H18Z',rock)+path('M57 28L72 61H57Z','fa824f');
 let coast='';
 if(has('isles')){
  coast+=path('M-40 307l55 -23 57 -43 24 2 97 68zM137 312l83 -43 46 -12 64 45 46 6zM685 310l112 -56 22 -46 52 4 61 69 82 25z',rock);
  coast+=path('M795 254l25 -46 25 40 -16 -7 -15 22 -74 25z',light,.39)
 }
 if(has('headland')||has('beacon')||has('watch')){
  coast+=path('M1000 326l-165 -6 -89 -14 60 -17 16 -23 56 -13 12 -14 41 4 57 -28 30 11z',rock);
  coast+=path('M774 300l35 -13 13 -21 56 -13 -17 10 -29 13 -6 11z',light,.44);
  if(has('headland'))coast+=path('M0 326V238l75 6 18 18 67 12 38 22 38 13z',rock)
 }
 if(has('watch'))coast+=path('M805 280v-62h12v11h14v-12h14v10h13v-51h12v12h12v-12h11v12h12v-12h10v87z',rock)+path('M880 221v-18h9v18zM833 259v-16h8v16z',glow);
 if(has('palms')||has('dunes'))coast+=path('M0 272Q83 255 157 291L266 320L-20 324Z',rock);
 if(has('dunes'))coast+=path('M0 300Q170 135 350 249Q249 190 500 292L360 302Z','efa951')+path('M0 301Q170 135 350 249Q210 194 334 298Z','b65b36');
 if(has('arch')){
  coast+=path('M0 352V181L31 154L104 167L145 209L166 264L219 322L135 319C148 195 51 196 74 340Z',rock);
  coast+=path('M30 154L104 167L145 209L166 264L219 322L158 275L94 181Z',light,.35)
 }
 if(has('lagoon')){
  coast+=path('M0 337V106L48 114L78 149L109 163L118 236L166 258L211 318ZM1000 332V116L931 140L902 183L830 196L808 230L783 242L771 283L698 305Z',rock);
  coast+=path('M925 169L899 198L845 207L844 223L817 246L813 279L735 312L840 283L857 246L852 223L900 204Z','65be69');
  coast+=path('M28 130L63 140Q54 205 103 308L48 308Q62 216 28 130Z','84e8e7')+path('M47 139Q74 275 88 306L129 307L74 319L19 312L58 302Q62 226 47 139Z','e6ffff')
 }
 art+=frame(coast);
 if(has('palms')||has('dunes'))art+=stamp(9,40,25,34,palms)+stamp(15,42,17,23,palms);
 if(has('lagoon'))art+=stamp(93,26,15,26,palms);
 if(has('beacon'))art+=stamp(87,38,18,21,tower);
 if(has('yacht'))art+=stamp(x>50?26:78,46,11,17,yacht);
 if(has('fleet'))art+=stamp(83,50,15,20,yacht)+stamp(71,46,8,13,yacht)+stamp(13,48,10,15,yacht);
 return 'url("data:image/svg+xml,'+encodeURIComponent(art+'</svg>')+'")'
}
const painted=new WeakMap();
export function setBeach(el,index){
 if(!Number.isInteger(index)||!beaches[index])index=0;
 if(painted.get(el)===index)return;
 if(!images.has(index))images.set(index,landscape(index));
 el.style.backgroundImage=images.get(index);
 el.style.backgroundSize='100% 100%';
 painted.set(el,index)
}
