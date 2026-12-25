// Boardwalk field guide. Each icon is a self-contained, transparent vector.
// Use icon(key) as an image source in the tackle shop, bag and catch reveal.
const ink='#0a2239',pearl='#fffde9',gold='#ffd469';
const path=(d,fill='none',stroke='none',w=2,a=1)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'" opacity="'+a+'"/>';
const dot=(x,y,r,c,a=1)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" opacity="'+a+'"/>';
const grad=(id,...colors)=>'<linearGradient id="'+id+'" x2="0" y2="1">'+colors.map((c,i)=>'<stop offset="'+Math.round(i*100/(colors.length-1))+'%" stop-color="'+c+'"/>').join('')+'</linearGradient>';
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const shade='url(#body)',fin='url(#fin)',metal='url(#metal)';
const eye=(x,y,r,c)=>dot(x,y+1,r+2,ink)+dot(x,y,r,c)+dot(x-1,y,r*.74,ink)+dot(x-r*.38,y-r*.39,r*.27,'white')+dot(x+r*.34,y+r*.22,r*.11,'#7ec6ed');
const fleck=(x,y,r)=>dot(x,y,r+1.2,pearl,.65)+dot(x,y,r,ink);
const stripe=(d,c=ink,w=3,a=.65)=>path(d,'none',c,w,a);
const soft='M35 88Q44 46 68 53L74 66Q98 53 122 77L120 93Z';
const spike='M36 87L40 64 46 68 50 54 55 61 61 50 66 61 71 55 77 68Q99 57 123 75L123 90Z';
const split='M52 87L66 55Q77 57 84 82ZM90 86L104 64Q118 67 126 85Z';
const single='M59 87L73 53Q88 56 92 84Z';
const speckle=(n,y)=>repeat(n,i=>dot(41+(i*53)%98,y+((i*37)%25),1.2+(i%4)*.52,ink,.88));
// Back, flank, belly, fin. The depth, dorsal and tail profile are species-specific.
const species={
 croaker:['#715038','#e4b460','#fff0bb','#e59539',28,spike,'square',
  ()=>repeat(8,i=>stripe('M'+(51+i*11)+' 103q9 -6 4 -11t10 -16','#844d2f',2.7,.78))+stripe('M34 105Q76 90 146 93',pearl,1.6)],
 spot:['#426775','#9dbec2','#fff2cb','#ffc543',32,soft,'notch',
  ()=>repeat(12,i=>stripe('M'+(48+i*8)+' 65l12 31',ink,2.5,.48))+fleck(56,89,6.5)],
 pinfish:['#37678c','#75c1d5','#e2fef8','#ffbe23',38,'M30 86L42 54 47 57 53 44 58 53 64 42 70 49 76 43 81 51 88 46 94 54Q118 46 127 77L116 90Z','fork',
  ()=>repeat(6,i=>stripe('M'+(47+i*14)+' 54l-3 76','#20426a',6,.58))+repeat(5,i=>stripe('M30 '+(75+i*10)+'q49 -5 119 0','#ffd849',2.7,.95))+fleck(53,88,6)],
 mullet:['#1d535c','#69a9a9','#e4fff1','#5f8994',21,split,'fork',
  ()=>repeat(7,i=>stripe('M41 '+(78+i*5)+'q46 -4 109 4','#183f51',2,.8))+dot(43,91,3,ink)],
 perch:['#426582','#bacfdf','#fffddb','#f6b64a',29,spike,'notch',
  ()=>stripe('M39 96Q103 87 151 96','#fffbe3',6,.9)+stripe('M39 101Q103 92 151 99','#536984',1.8)+stripe('M52 79Q91 72 130 88',pearl,2.3)],
 herring:['#172f74','#529ee4','#c1f0ff','#7193bf',23,single,'fork',
  ()=>path('M32 100Q91 86 150 92L139 98Q86 95 37 108Z',pearl)+stripe('M47 83Q89 75 150 92','#2de9df',3,.9)],
 anchovy:['#436650','#90b295','#f1ffe6','#a2b890',16,'M68 84L80 64Q92 70 96 86Z','fork',
  ()=>stripe('M24 96Q76 90 150 95',pearl,7,1)+stripe('M26 100Q76 94 150 99','#42769d',1.5)+stripe('M10 100L35 103',ink,2.5)],
 menhaden:['#25455f','#7eaeb4','#ffefbe','#c0a268',34,'M53 80L66 45Q83 52 93 75Z','fork',
  ()=>fleck(52,86,7)+repeat(6,i=>dot(67+i*11,84+i*.6,4-i*.45,ink))+repeat(4,i=>dot(58+i*12,96,2,ink,.8))],
 bluefish:['#0f3363','#218ec0','#c0f6f4','#3376ad',26,'M42 76L52 57 70 70ZM69 79L82 50Q98 57 126 71L129 85Z','fork',
  ()=>stripe('M40 102Q86 92 151 94','#b0ffff',4,.84)+path('M11 100L15 106 19 101 22 106 25 101 29 104 34 97Z',pearl,ink,1.2)+stripe('M44 97l13 4',ink,4)],
 flounder:['#664337','#b18b51','#e7bb70','#b3753b',42,'M13 96Q43 16 110 46Q141 56 150 92Z','square',
  ()=>speckle(32,61)+speckle(27,92)+[[57,81],[92,69],[120,94],[73,115],[94,107]].map(([x,y])=>fleck(x,y,5)).join('')],
 mackerel:['#066268','#26c3bf','#e3fff5','#167f95',21,'M34 92L47 55Q58 58 77 76ZM76 86L86 60Q103 68 108 85Z','crescent',
  ()=>repeat(3,j=>repeat(9,i=>dot(48+11*i+j*4,84+j*9-i%2*3,3.2,'#b87612')+dot(49+11*i+j*4,83+j*9-i%2*3,2.6,gold)))],
 red_drum:['#813835','#ea7650','#ffe5aa','#d6573d',29,spike,'square',
  ()=>stripe('M36 99Q81 87 144 96','#ffdb95',3.4)+fleck(132,90,6.8)+fleck(119,82,2.3)],
 trout:['#205759','#70ab90','#f7edd0','#408177',24,split,'notch',
  ()=>speckle(27,72)+stripe('M36 105Q87 96 152 95','#ffe590',4)+repeat(6,i=>dot(52+i*15,99-i%2*4,2.1,ink))],
 sea_bass:['#101939','#345274','#94c2cb','#206e8a',37,'M32 78L35 48 40 57 48 38 55 47 62 35 68 45 78 38 85 49 94 42 101 54Q127 47 136 79L126 87Z','notch',
  ()=>repeat(7,i=>stripe('M'+(47+i*13)+' 52l-5 83','#091c39',8,.79))+repeat(6,j=>repeat(10,i=>path('M'+(42+i*10+j%2*4)+' '+(69+j*9)+'l4 -2 -1 4Z','#81e5ee','none',0,.85)))]
};
const tails={
 fork:'M134 91Q157 83 181 62L171 96 181 129Q155 103 134 101Z',
 crescent:'M137 91Q159 89 180 59Q155 94 180 132Q157 104 137 101Z',
 notch:'M134 90L177 68 174 95 179 119 136 101Z',
 square:'M133 90L173 73Q186 96 173 117L133 101Z'
};
function fish(key){
 const [back,side,belly,tint,h,dorsal,tail,mark]=species[key];
 const flat=key==='flounder',slim=h<=24,head=flat?16:slim?10:5;
 const body='M'+head+' 97Q'+(flat?'66 '+(96-2.12*h):'53 '+(96-2*h))+' 120 82Q134 86 147 88L148 102Q131 103 118 110Q53 '+(96+1.61*h)+' '+(head+4)+' 105Z';
 const top=96-h-4,low=96+h*.88;
 const ventral=flat?'M20 100Q72 174 133 131L149 101Z':'M78 '+(low-9)+'Q95 '+(low+14)+' 126 112L115 101Z';
 const rays=repeat(10,i=>stripe('M'+(43+i*8)+' 45l-9 40',pearl,1.4,.45));
 const dark=key==='sea_bass';
 const gill=flat?43:slim?36:41;
 const ey=flat?87:97-h*.20;
 return '<defs>'+grad('body',back,side,belly,pearl)+grad('fin',tint,back,tint)+
 '<clipPath id="fish"><path d="'+body+'"/></clipPath><clipPath id="d"><path d="'+dorsal+'"/></clipPath><clipPath id="t"><path d="'+tails[tail]+'"/></clipPath>'+
 '<pattern id="scale" x="0" y="0" width="12" height="10" patternUnits="userSpaceOnUse">'+stripe('M0 0q7 2 0 6M6 5q7 2 0 6',pearl,1.2,.44)+'</pattern></defs>'+
 '<g transform="rotate('+(flat?25:slim?21:15)+' 96 96)">'+
 path(dorsal,fin,ink,3)+'<g clip-path="url(#d)">'+rays+'</g>'+
 path(ventral,fin,ink,3)+
 (!flat?path('M40 '+(low-8)+'q8 18 28 21l-6 -22Z',tint,ink,3):'')+
 path(tails[tail],fin,ink,3)+'<g clip-path="url(#t)">'+repeat(7,i=>stripe('M143 95l38 '+(i*8-25),pearl,1.3,.4))+(key==='trout'?repeat(9,i=>dot(151+i%3*8,86+(i%3)*3+Math.floor(i/3)*7,2,ink)):'')+'</g>'+
 path(body,shade,ink,3.8)+
 '<g clip-path="url(#fish)">'+path('M38 39H150V139H38Z','url(#scale)')+mark()+
 stripe('M18 85Q69 '+(top-h*.60)+' 126 90',pearl,2.6,.52)+
 stripe('M15 103Q66 '+(low+h*.66)+' 127 103',flat?'#58391e':pearl,4,.67)+
 path('M'+gill+' '+(ey-9)+'q12 22 -8 '+(h*.76+10)+'q26 -9 8 '+(-h*.76-10),back)+
 stripe('M'+gill+' '+ey+'q5 14 -7 '+(h*.65+1),pearl,1.8,.83)+
 stripe('M'+(head-1)+' 99q12 4 20 0',ink,2.3,.98)+'</g>'+
 path('M'+(gill+5)+' 101q17 -1 33 9q-17 8 -33 -5Z',tint,ink,1.9)+
 stripe('M'+(gill+10)+' 104l17 5',pearl,1.4,.81)+
 eye(flat?35:slim?30:27,ey,flat?6:slim?6.8:8,dark?'#4ef8f6':gold)+(flat?eye(29,104,5.5,gold):'')+'</g>';
}
function pole(){
 const pole='M22 161Q102 6 175 32';
 return '<defs>'+grad('metal','#dbf9ff','#4782a8','#224969','#8cdaff')+grad('body','#faffde','#e8af55','#954215')+'</defs>'+
 stripe('M58 133L71 94 101 63 136 44 172 37L164 95','#ccf3ff',2,1)+
 stripe(pole,ink,10,1)+stripe(pole,'#547d94',5,1)+stripe(pole,pearl,1.6,.9)+
 path('M153 27Q170 28 177 30L176 34 153 32Z',gold)+
 repeat(4,i=>{const x=[71,101,136,172][i],y=[94,63,44,37][i];return dot(x,y,5.3,ink)+dot(x,y,2.6,gold)})+
 '<g transform="rotate(34 38 136)">'+
 path('M29 84H47V168H29Z',shade,ink,4)+
 path('M27 83H49V91H27ZM27 160H49V169H27ZM28 101H48V124H28Z',metal,ink,3)+
 stripe('M33 128V155',pearl,3)+
 path('M44 111L83 104V124L45 120Z',metal,ink,4)+'</g>'+
 dot(76,130,25,ink)+dot(76,130,22,metal)+dot(76,130,17,gold)+dot(76,130,14,ink)+
 repeat(7,i=>dot(76+Math.cos(i*6.283/7)*10,130+Math.sin(i*6.283/7)*10,2.4,'#80bbda'))+
 dot(76,130,5,'#ffeeac')+stripe('M76 130L104 151',ink,8,1)+stripe('M76 130L104 151',pearl,3,.85)+dot(104,151,8,ink)+dot(104,150,5,shade)+
 '<g transform="translate(-11 -12)">'+stripe('M175 102V143',ink,6,1)+stripe('M175 102V143',gold,3,1)+dot(175,120,15,ink)+dot(175,120,12,pearl)+path('M163 120A12 12 0 0 1 187 120Z','#ff5837')+dot(171,115,3,pearl)+'</g>';
}
function bait(){
 const tin='M29 79L41 145C45 171 148 171 151 145L163 79Z';
 const worms=['M64 77C19 64 67 1 98 46S149 30 154 38Q164 47 153 61','M49 82C72 60 107 93 110 57S154 38 143 82','M86 70C92 29 57 48 65 70Q82 88 114 76','M106 82C180 45 162 127 134 114S128 145 147 136'];
 const worm=i=>stripe(worms[i],'#4e1831',22,1)+stripe(worms[i],'#d24457',17,1)+stripe(worms[i],'#ff906c',12,1)+
 '<path d="'+worms[i]+'" stroke="#b03155" fill="none" stroke-linecap="butt" stroke-width="14" stroke-dasharray="1.5 8" opacity=".64"/>'+
 stripe(worms[i],"#fff3c5",3,.55);
 return '<defs>'+grad('body','#5de5ef','#1c6997','#163960')+grad('metal','#fffbd9','#638ba1','#d6f6ff')+'</defs>'+
 path(tin,shade,ink,4)+stripe('M43 140C45 164 146 164 149 140',gold,5,1)+
 path('M24 72C24 33 168 33 168 72V85C168 120 24 120 24 85Z',metal,ink,4)+
 '<ellipse cx="96" cy="72" rx="67" ry="25" fill="#08132a" stroke="#e6fcff" stroke-width="4"/>'+
 worm(0)+worm(1)+worm(2)+
 path('M57 128Q79 104 98 126L111 116V139L98 131Q79 150 57 128',gold,ink,2)+dot(68,127,2.5,ink)+worm(3);
}
const draw={rod:pole,bait,"angler-hat":hat,ticket,backpack,"fish-book":book};
export const keys=Object.freeze([...Object.keys(species),...Object.keys(draw)]);
const cache=new Map();
export function icon(key){
 if(["lagoon-bubble","sunset-bubble","orchid-bubble","striped-rod","boardwalk-champion","sand-master"].includes(key))return "art/fair/"+key+".svg";
 if(["carnival-sunglasses","balloon-pin","striped-jacket","ringmaster-hat","sand-crown"].includes(key))return "art/fair/"+key+".webp";
 if(!keys.includes(key))return '';
 if(!cache.has(key)){
  const svg='<svg xmlns="http://www.w3.org/2000/svg" width="192" height="192" viewBox="0 0 192 192" stroke-linejoin="round" stroke-linecap="round">'+(draw[key]?draw[key]():fish(key))+'</svg>';
  cache.set(key,'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg));
 }
 return cache.get(key)
}
const aqua='#3af4dd';
const kitDefs='<defs>'+grad('body','#4381ac','#123963','#0b2246')+grad('metal','#fffbc4',gold,'#c87819')+grad('fin','#31e1d8','#096e99','#043558')+'</defs>';
function hat(){
 return kitDefs+path('M8 131Q9 121 35 99L48 44Q96 22 144 44L157 99Q183 121 184 131Q179 164 96 161Q14 164 8 131Z',shade,ink,5)+
 stripe('M49 45Q96 64 143 45',aqua,2)+
 path('M39 84Q101 109 153 84L157 101Q99 132 35 101Z',fin,ink,3)+
 stripe('M35 103Q96 132 157 103',aqua,2)+
 '<path d="M14 128C19 162 173 162 178 128" fill="none" stroke="#41eada" stroke-width="3" stroke-dasharray="5 4"/>'+
 dot(96,88,32,ink)+dot(96,88,29,metal)+dot(96,88,25,shade)+
 path('M96 65L89 78H93V92Q84 91 84 82H88L81 72 74 83H78Q79 96 93 98V109H99V98Q113 96 114 83H118L111 72 104 82H108Q108 91 99 92V78H103Z',gold)+
 ['#ff666b',gold,aqua].map((c,i)=>'<g transform="translate('+(134+i*12)+' '+(99-i*5)+') rotate(-18)">'+stripe('M0 7V22q0 7 -6 1',pearl,2)+path('M0 -6Q12 4 0 17Q-11 5 0 -6',c,ink,2)+dot(0,0,2,pearl)+'</g>').join('');
}
function ticket(){
 return kitDefs+'<g transform="translate(7 7) scale(.93) rotate(-22 96 96)">'+path('M13 50H179V80a16 16 0 0 0 0 32V142H13V112a16 16 0 0 0 0 -32Z',metal,ink,5)+
 stripe('M22 71V59H170V71M22 121V133H170V121','#89411c',3)+
 repeat(7,i=>dot(125,66+i*10,2.5,ink))+
 dot(78,96,32,shade)+path('M78 71L86 87L105 89L91 102L95 120L78 111L61 120L65 102L51 89L70 87Z',metal)+
 repeat(3,i=>stripe('M141 '+(78+i*18)+'h13','#89411c',6))+'</g>'
}
function backpack(){
 return kitDefs+stripe('M74 43Q77 4 110 19Q118 22 118 43',ink,16,1)+
 path('M30 91H13V152Q15 167 47 156H145Q177 167 179 152V91Z',fin,ink,5)+
 path('M32 154V78Q31 31 96 31Q161 31 160 78V154Q158 177 96 177Q34 177 32 154',shade,ink,5)+
 path('M32 68Q34 31 96 31Q158 31 160 68V92Q95 119 32 92Z',fin,ink,4)+
 path('M51 116Q95 104 141 116V155H51Z',fin,ink,4)+
 [58,134].map(x=>stripe('M'+x+' 83v26',ink,14,1)+dot(x,96,7,metal)).join('')+
 stripe('M55 128H137',gold,4,1)+stripe('M122 130V143',pearl,4,1)+dot(96,70,18,shade)+path('M96 55L109 70L96 85L83 70Z',metal)
}
function book(){
 return kitDefs+'<g transform="translate(7 7) scale(.93) rotate(12 96 96)">'+path('M44 16H159V173H44Q25 173 25 157V32Q25 16 44 16',shade,ink,5)+
 path('M44 151H156V168H44Q27 160 44 151',pearl,ink,3)+stripe('M46 161H155','#dfae62',2)+
 stripe('M48 23V146',aqua,3)+stripe('M66 37H141M66 129H141',gold,4)+
 path('M60 80Q87 48 122 76L144 60V105L122 89Q87 113 60 80Z',metal,ink,3)+dot(77,78,4,ink)+
 stripe('M74 112q9 -8 18 0t18 0t18 0',aqua,3)+path('M114 157H134V187L124 178 114 187Z','#f56455',ink,3)+'</g>'
}
