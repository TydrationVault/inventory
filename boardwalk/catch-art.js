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
// The open-water section of the fish book. All art stays on-device.
const glimmer=(x,y,r,t=pearl)=>path('M'+x+' '+(y-r)+'l'+r*.24+' '+r*.76+' '+r*.76+' '+r*.24+'-'+r*.76+' '+r*.24+'-'+r*.24+' '+r*.76+'-'+r*.24+'-'+r*.76+'-'+r*.76+'-'+r*.24+' '+r*.76+'-'+r*.24+'Z',t);
const glowStars=(a,b)=>glimmer(a,b,10)+glimmer(a+17,b-11,5,gold)+dot(a-22,b+5,3,pearl);
Object.assign(species,{
 moonfin:['#423292','#47dbff','#e7fffe','#ece1a4',39,'M42 76Q65 15 135 28Q110 37 119 83Z','crescent',()=>path('M78 62Q57 105 101 105Q57 129 59 82Z','#fff8bf')+glimmer(111,88,10)+repeat(5,i=>dot(78+i*11,114-i*2,2.5,pearl))],
 glass_koi:['#7d4e9b','#f0c6ff','#f7ffff','#a6f7f2',31,soft,'fork',()=>path('M46 60Q76 86 56 94T62 133L94 129Q73 107 99 88T89 54Z','#ff795f')+dot(116,94,10,'#ffae66')+glimmer(67,78,13)+glimmer(127,84,8)],
 ember_shark:['#401c47','#df4147','#ffd476','#ff7729',32,'M51 78Q57 48 54 22Q82 33 90 74Z','crescent',()=>repeat(3,i=>stripe('M'+(39+7*i)+' 85l5 18','#612036',3.5,.95))+path('M7 99H43L39 110H15Z',ink)+path('M13 100l3 7 4-7 5 6 5-6 5 4 4-4Z',pearl)+path('M77 71L88 94 99 79 102 98 114 85 126 96L119 66Z','#ffdc67')]
});
const fxDefs=(a,b,c)=>'<defs>'+grad('body',a,b,c)+grad('fin',c,b,a)+grad('metal','#fffdd6','#ffd567','#c46c27')+'</defs>';
function ray(){
 return fxDefs('#2841a6','#20cacf','#ffeecc')+
 stripe('M104 99Q133 143 153 156Q180 177 185 150',ink,7,1)+stripe('M104 99Q133 143 153 156Q180 177 185 150','#68fff2',3,1)+
 path('M20 79Q20 54 47 50Q87 49 127 8Q126 44 144 77Q146 94 111 114Q75 121 35 176Q36 134 14 107Q5 95 20 79Z',shade,ink,4)+
 path('M24 85Q58 74 119 23L93 69 143 77 92 100 43 158 49 107 18 104Z','#9e60e9','none',0,.78)+
 path('M48 93L89 53 108 82 78 110Z','#8afffa',ink,2)+path('M62 92L88 63 99 81 77 101Z','#1b65af')+eye(27,78,7,gold)+eye(31,106,6,gold)+glowStars(133,120)
}
function billfish(ghost){
 return fxDefs(...(ghost?['#3b2566','#9264ed','#acffe5']:['#0b3650','#327dc2','#cbf5ff']))+
 path(ghost?'M52 86Q65 28 139 39L127 87Z':'M54 89L85 45 91 83Z',fin,ink,4)+
 path('M1 118L49 95Q77 62 147 83L177 49Q165 88 189 110L148 98Q86 136 48 107Z',shade,ink,4)+
 path('M73 105Q94 115 106 145L77 127 64 105Z',fin,ink,3)+
 repeat(6,i=>stripe('M'+(79+10*i)+' 81l5 15',ghost?'#90ffed':gold,3,.9))+
 stripe('M46 106Q79 118 149 94',pearl,3)+eye(60,96,6,ghost?'#c4fff7':gold)+(ghost?glowStars(129,44):'')
}
function serpent(kind){
 const levi=kind===2,dragon=kind>0;
 const trim=levi?gold:kind?'#fb8efe':'#65ffff';
 return fxDefs(...(levi?['#082047','#187fc0','#52ffe0']:kind?['#270e42','#8827c3','#ff6ac7']:['#071b64','#514ad4','#52ffff']))+
 path('M43 63Q76 56 91 85C129 166 157 103 139 66Q158 66 170 25L173 71L190 85L151 102C124 191 74 145 54 99Z',fin,ink,3)+
 (dragon?path('M38 60L46 25 64 53 105 14 87 56 122 53 91 78 112 111 67 94Z',levi?metal:fin,ink,4):'')+
 path('M9 90Q25 42 69 60C107 74 84 145 138 128Q166 118 149 81Q189 116 152 147C120 177 80 153 65 130L46 128L63 105 16 115 34 96Z',shade,ink,5)+
 path('M11 95L51 88 73 107 43 105 20 117 27 102Z','#260d37',ink,3)+
 path('M18 96L26 106 31 94 38 100 44 92 51 101 57 98 50 91Z',pearl)+
 eye(40,78,7,levi?'#ff8542':trim)+stripe('M32 64Q48 77 64 59',trim,5,1)+
 path('M65 94Q93 102 108 83L106 106 124 113 94 124 75 116Z',fin,ink,3)+
 repeat(5,i=>dot(87+i*11,127+Math.sin(i*.58)*17,4-i*.32,trim))+
 (levi?path('M20 59L5 26 29 36 43 9 51 37 83 24 66 53Z',metal,ink,3)+dot(41,41,6,'#19fafd',1)+glowStars(148,36):glowStars(61,36))
}
function squid(){
 const tentacle=(d,c)=>stripe(d,ink,17,1)+stripe(d,c,10,1)+('<path d="'+d+'" fill="none" stroke="#ffd6b7" stroke-width="4" stroke-dasharray=".2 9"/>');
 return fxDefs('#682354','#e34870','#ffb866')+
 ['M65 104C12 110 54 24 16 60','M123 104C176 90 134 30 173 55','M61 111C36 119 35 156 11 132','M123 106Q145 160 178 125','M69 117Q48 180 30 155','M115 120Q141 185 157 157','M84 117Q58 156 82 173','M105 112C129 142 85 153 107 176'].map((d,i)=>tentacle(d,i%2?'#be4469':'#ed6651')).join('')+
 path('M56 91Q30 9 96 12Q160 11 134 90Q138 133 96 135Q49 130 56 91Z',shade,ink,5)+
 path('M69 53Q75 21 106 23Q84 39 84 62Z',pearl,'none',0,.46)+eye(72,87,13,gold)+eye(115,87,13,gold)+
 path('M50 64L93 79 138 62 122 82 92 87 63 80Z',ink)+path('M85 107Q96 93 106 107L98 127Z',metal,ink,3)+glimmer(121,41,10)
}
function whale(sun){
 return fxDefs(...(sun?['#773042','#f38330','#ffdb63']:['#80a7cb','#ffffef','#90d6ed']))+
 (sun?dot(88,71,54,gold)+repeat(14,i=>{const a=i*Math.PI/7;return dot(88+61*Math.cos(a),71+61*Math.sin(a),3,gold)}):stripe('M41 63Q51 12 18 28M41 63Q45 11 70 16M43 62Q60 26 75 36','#70efff',6,.95))+
 path('M10 92Q9 51 39 50Q103 49 129 89Q161 104 153 65Q125 63 119 29Q137 28 157 46Q168 23 187 26Q183 53 168 64C188 122 132 156 66 149Q5 144 10 92Z',shade,ink,4)+
 path('M10 104Q37 125 106 112Q131 112 154 103Q118 156 50 141Q18 135 10 104Z',pearl,ink,3)+
 stripe('M16 102Q49 121 76 103',ink,3,1)+path('M87 107Q104 112 127 158Q84 151 78 114Z',fin,ink,3)+
 eye(65,91,9,sun?'#ffe483':'#49b8ed')+(sun?glowStars(103,72):stripe('M27 64l7 19m4-20l4 13','#6689a8',3))
}
Object.assign(draw,{prism_ray:ray,swordfish:()=>billfish(false),ghost_marlin:()=>billfish(true),storm_eel:()=>serpent(0),kraken:squid,moby_dick:()=>whale(false),sun_whale:()=>whale(true),abyss_dragon:()=>serpent(1),leviathan:()=>serpent(2)});
for(let i=1;i<=5;i++){
 const tint=['','#f3cd77','#63eb99','#57adff','#b59aff','#ff9b42'][i];
 const rim=()=>repeat(i,j=>glimmer(94+(j-(i-1)/2)*23,174,10,tint));
 draw['tackle-rod-'+i]=()=>pole().replaceAll('#ffd469',tint)+rim();
 draw['tackle-bait-'+i]=()=>bait().replaceAll('#5de5ef',tint).replaceAll('#b03155',tint)+rim()
}

// The upper-level lures have their own silhouettes. Keep the tier stars visible at bag size.
const crownRim=(level,tint)=>repeat(level,j=>glimmer(96+(j-(level-1)/2)*22,178,9,tint));
draw['tackle-rod-6']=()=>pole().replaceAll('#ffd469','#81ffda').replaceAll('#547d94','#867cfb').replaceAll('#ff5837','#0fc7d6')+
 stripe('M39 66Q50 26 76 25T129 12','#5df6cb',5,.85)+stripe('M42 75Q59 36 78 33T124 19','#b388ff',3,.9)+glowStars(111,84)+crownRim(6,'#6effce');
draw['tackle-rod-7']=()=>pole().replaceAll('#547d94','#f6ac1a').replaceAll('#ff5837','#c94ded').replaceAll('#8cdaff','#ffc54a')+
 path('M98 124L92 89 111 103 123 73 136 102 157 86 146 123Z',shade,ink,4)+
 path('M100 113H147V124H100Z',metal,ink,3)+dot(123,105,9,ink)+dot(123,104,6,'#22f5df')+glowStars(30,27)+crownRim(7,'#ffe27e');
draw['tackle-bait-6']=()=>fxDefs('#6041dc','#63d4ff','#8dffda')+
 repeat(5,i=>{const x=47+i*24,stroke='M'+x+' 83c-22 32 30 28 1 64q-5 6 4 12';return stripe(stroke,ink,12,1)+stripe(stroke,i%2?'#e798ff':'#6df2ef',6,1)})+
 path('M22 89C10 9 130-20 165 57Q176 79 167 95Q148 116 126 95Q113 119 95 96Q74 116 57 96Q35 115 22 89Z',shade,ink,5)+
 path('M45 55Q53 20 108 22Q68 33 61 62Z',pearl,'none',0,.65)+glimmer(137,66,11,'#fff7c0')+glowStars(15,20)+crownRim(6,'#6effce');
draw['tackle-bait-7']=()=>fxDefs('#7ee9ff','#a897ff','#fcffdd')+
 repeat(14,i=>{const a=i*Math.PI/7,x=96+56*Math.cos(a),y=85+56*Math.sin(a);return stripe('M'+x+' '+y+'l'+20*Math.cos(a)+' '+20*Math.sin(a),gold,7,.96)})+
 dot(96,85,55,ink)+dot(96,85,50,metal)+dot(96,85,42,ink)+dot(96,85,39,shade)+dot(82,70,14,pearl,.9)+
 stripe('M138 115Q160 164 121 158Q107 154 113 137',ink,12,1)+stripe('M138 115Q160 164 121 158Q107 154 113 137',gold,6,1)+
 glimmer(113,92,17,pearl)+glowStars(9,23)+crownRim(7,'#ffe27e');

// Keep the same badges in the bag, home wardrobe and shops.
const sparks152=(n,c)=>repeat(n,i=>glimmer(96+(i-(n-1)/2)*18,178,8,c));
draw['tackle-rod-8']=()=>pole().replaceAll('#547d94','#d22c1d').replaceAll('#ff5837','#fe9e37').replaceAll('#8cdaff','#ffd057')+
 repeat(12,i=>{const a=i*Math.PI/6,x=Math.cos(a),y=Math.sin(a);return stripe('M'+(131+x*26)+' '+(104+y*26)+'l'+x*12+' '+y*12,gold,6,1)})+
 dot(131,104,26,ink)+dot(131,104,21,'#fe4f25')+dot(131,104,15,'#ffe35f')+glowStars(40,61)+sparks152(8,gold);
draw['tackle-rod-9']=()=>pole().replaceAll('#547d94','#6c46cd').replaceAll('#ff5837','#e092ff').replaceAll('#8cdaff','#a0ffff')+
 stripe('M84 85Q111 128 169 67','#d6a0ff',6,1)+glimmer(131,101,39,'#79f6ff')+glimmer(131,101,19,pearl)+glowStars(67,29)+sparks152(9,'#e29aff');
draw['tackle-bait-8']=()=>fxDefs('#f12a4b','#ff8727','#ffdf5e')+
 repeat(5,i=>stripe('M'+(58+i*19)+' 108q19 17 0 26t4 24',i%2?'#ff7035':gold,10,1))+
 path('M44 99Q51 58 79 41L97 9L115 38Q152 64 148 99Q99 144 44 99Z',shade,ink,6)+eye(78,82,11,pearl)+eye(117,82,11,pearl)+glowStars(33,43)+sparks152(8,gold);
draw['tackle-bait-9']=()=>fxDefs('#18e2f4','#a980fc','#ffceef')+
 path('M48 87Q65 38 174 17L132 46L154 42L121 81L150 71L105 111Z',shade,ink,5)+
 stripe('M86 126q4 43-29 32q-18 -7 -11 -20',gold,7,1)+
 dot(76,99,44,ink)+dot(76,99,39,shade)+glimmer(76,99,30,pearl)+glowStars(36,36)+sparks152(9,'#9bfffc');
draw['glass-bubble']=()=>fxDefs('#0ba79e','#68ecc1','#d7ffff')+
 path('M41 39H151Q175 39 175 69V109Q175 133 150 133H77L37 157L44 132Q17 128 17 101V69Q17 39 41 39Z',shade,ink,7)+
 repeat(3,i=>dot(61+i*35,86,9,ink))+glowStars(107,24);
function cloak152(color,lite,mark){
 return fxDefs('#171838',color,'#29193b')+path('M53 15Q96 39 139 15L173 150L129 166L96 157L63 166L19 150Z',shade,lite,6)+
 path('M53 15Q96 39 139 15L146 50Q96 73 46 50Z',color,lite,5)+dot(96,41,14,ink)+glimmer(96,41,11,pearl)+mark+glimmer(49,127,9,lite)+glimmer(144,139,8,pearl)
}
draw['manta-cape']=()=>cloak152('#096786','#56ffdc',path('M36 72Q58 89 83 78L89 69L96 75L104 69L110 78Q134 89 156 72Q154 93 120 109L96 133L72 109Q38 93 36 72Z',ink,pearl,4)+glimmer(96,98,17,'#56ffdc'));
draw['phoenix-cape']=()=>cloak152('#e24421','#ffc144',path('M96 90L85 69L101 77L109 95L153 61L137 96L149 93L116 119L126 141L96 127L66 141L76 119L43 93L55 96L39 61L83 95Z',gold,pearl,3));
draw['eclipse-cape']=()=>cloak152('#7033ca','#ffb6f0',dot(96,103,36,pearl)+dot(102,98,31,ink)+glimmer(102,101,24,'#ffaefd')+stripe('M48 128Q114 121 145 83','#b4eeff',6,1));

draw['hoops-skill-cape']=()=>cloak152('#1845c3','#70e0ff',dot(96,95,30,'#ff9528')+stripe('M67 95H125M96 66V124M77 74Q98 95 77 116M115 74Q94 95 115 116',ink,4,1)+stripe('M58 126H134',pearl,6,1));
draw['cans-skill-cape']=()=>cloak152('#b92536','#ffbf42',[[96,83],[76,119],[116,119]].map(([x,y])=>path('M'+(x-16)+' '+(y-18)+'h32v36h-32Z',pearl,ink,3)+path('M'+(x-15)+' '+(y-11)+'h30v22h-30Z','#fb484f')+glimmer(x,y,9,pearl)).join(''));
draw['rings-skill-cape']=()=>cloak152('#ab2281','#ff92db',path('M88 66H104V86L111 96V137H81V96L88 86Z','#11c6b8',pearl,3)+stripe('M72 85C31 95 65 108 114 94Q155 80 119 80M70 109C29 123 72 130 124 119Q154 112 125 106',gold,7,1));
const tidalMark6812=()=>path('M56 82L79 98L96 68L113 98L136 82L125 114H67Z','#ff2149',pearl,4)+
 path('M96 88L103 100L96 112L89 100Z','#125ced','#9dffff',2)+stripe('M58 126Q69 117 81 126T105 126T132 126','#b5ffff',5,1);
// Continuous neon rail, split tail and suspended plasma cell.
draw['tydal-sovereign']=()=>'<defs>'+grad('shell','#127499','#0d2e59','#050c29')+
 '<linearGradient id="rim"><stop stop-color="#20edff"/><stop offset=".46" stop-color="#8cfff7"/><stop offset=".79" stop-color="#ffe77e"/><stop offset="1" stop-color="#ffac30"/></linearGradient>'+
 '<radialGradient id="flux"><stop stop-color="white"/><stop offset=".35" stop-color="#6ffbff"/><stop offset=".58" stop-color="#01deff"/><stop offset="1" stop-color="#2852ac" stop-opacity="0"/></radialGradient></defs>'+
 '<g transform="rotate(-22 96 96)">'+dot(95,128,32,'url(#flux)')+dot(95,128,11,pearl)+
 stripe('M77 124Q95 149 113 124','#70f9ff',3,1)+stripe('M9 128H54M3 137H28M12 144H38','#31efff',3)+
 path('M12 78L78 68Q151 61 182 79L168 100Q157 118 92 117L14 109L30 95Z',ink,'url(#rim)',6)+
 path('M11 74L94 63Q151 58 183 78Q159 108 93 106L21 99L36 89Z','url(#shell)','url(#rim)',4)+
 stripe('M37 79L99 71Q145 66 166 78L126 91','#4beeff',3,1)+
 stripe('M43 95L95 98L130 96','#d6ffff',2,1)+
 path('M51 80L74 77L82 90L57 91ZM114 74L132 73L142 82L121 88Z','#07192b','#7297b5',2)+
 glimmer(99,84,15,gold)+glimmer(99,84,8)+glimmer(43,125,8)+'</g>'+
 glimmer(62,48,9)+glimmer(148,38,13,gold)+glimmer(166,113,7,'#43faff');
draw['tidal-cape']=()=>cloak152('#125cef','#ff2247',tidalMark6812());
draw['tidal-crown']=()=>fxDefs('#1bdfff','#1455e8','#100b63')+
 path('M21 48L54 76L65 36L96 75L127 36L138 76L171 48L151 141H41Z',shade,ink,7)+
 path('M19 53L66 94L96 23L126 94L173 53L151 124H41Z','#ff2247',pearl,5)+
 path('M97 64L119 96L97 126L75 96Z',shade,'#aefaff',6)+
 path('M39 119Q96 136 153 119V147Q96 164 39 147Z',shade,pearl,5)+
 [20,65,96,127,172].map((x,i)=>dot(x,[49,35,22,35,49][i],8,pearl)).join('')+
 glimmer(96,96,14,pearl)+glimmer(55,137,8,pearl)+glimmer(137,137,8,pearl);
draw['tidefinder-cape']=()=>cloak152('#005153','#ffc751',dot(90,103,31,gold)+dot(90,103,25,ink)+stripe('M110 80L136 55',gold,8,1)+path('M70 99L80 89H100L110 99L90 119Z','#38ecd0',pearl,3)+stripe('M70 99H110',pearl,2,1));
for(const [i,c] of ['#ffb531','#2de8d6'].entries())draw['finder'+(i+1)]=()=>stripe('M49 141L132 45L157 64',ink,17,1)+stripe('M49 141L132 45L157 64','#b5dbe3',9,1)+stripe('M85 101L130 46L159 66',c,14,1)+path('M90 46L115 23L142 46L114 73Z',ink,c,6)+stripe('M104 45L113 49L121 40',c,4,1)+path('M14 145a41 19 0 1 0 82 0a41 19 0 1 0 -82 0','none',ink,14)+path('M14 145a41 19 0 1 0 82 0a41 19 0 1 0 -82 0','none',c,6)+stripe('M124 93Q151 111 124 129M140 79Q177 111 140 144',c,5,1);
draw['fishing-skill-cape']=()=>cloak152('#005777','#52ffec',path('M68 105Q98 57 149 88Q137 117 100 116L87 125L82 115L68 110L49 123V89Z','#3ff7df',pearl,3)+dot(125,92,6,ink)+stripe('M54 137Q76 121 103 135Q129 146 147 117',pearl,4,1));

import {itemWheelRewards517} from './wheelrewards517.js?v=517wheel1';
const wheelArt517=new Map(itemWheelRewards517.map(({key,icon})=>[key,icon]));
export const keys=Object.freeze([...Object.keys(species),...Object.keys(draw)]);
const cache=new Map();
export function icon(key){
 if(wheelArt517.has(key))return wheelArt517.get(key);
 if(key==='mastery-cape')return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><defs><linearGradient id="t" x2="0" y2="1"><stop stop-color="#132a54"/><stop offset=".48" stop-color="#0d9289"/><stop offset="1" stop-color="#092443"/></linearGradient></defs><path fill="url(#t)" stroke="#ffcb58" stroke-width="3" d="M24 9 Q48 20 72 9 L87 78 69 86 48 82 26 86 9 78Z"/><path stroke="#41eed8" stroke-width="3" fill="none" d="M14 66q16 15 34 0 18 15 34 0M15 72q16 15 33 0 17 15 33 0"/><circle cx="48" cy="42" r="16" fill="#072b49" stroke="#ffcb58" stroke-width="2"/><path fill="#ffe07e" d="M48 19l5 17 17 6-17 5-5 17-5-17-17-5 17-6Z"/><circle cx="48" cy="42" r="5" fill="#28ddce"/></svg>');
 if(typeof key==='string'&&key.startsWith('story-'))return "art/fair/boardwalk-champion.svg"; // titles from the stories (5.17)
 if(["lagoon-bubble","sunset-bubble","orchid-bubble","striped-rod","boardwalk-champion","sand-master"].includes(key))return "art/fair/"+key+".svg";
 if(["cove-club-cap","cove-club-jersey","cove-club-shorts","cove-club-skaters","stormline-beanie","stormline-hoodie","stormline-track-pants","stormline-high-tops","carnival-sunglasses","balloon-pin","striped-jacket","ringmaster-hat","sand-crown"].includes(key))return "art/fair/"+key+".webp";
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
