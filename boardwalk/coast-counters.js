import {pierY} from './promenade-layout.js';
// Both shops use their gameplay service origins. Local +Z faces the aisle.
import {market149,shopBuilt} from './layout.js?v=0728212e06';
import {counter} from './dock.js?v=7f56554600';

const pi=Math.PI,sides=[-1,1];
const oak='wood:#ba7243',pine='wood:#f9c582',cedar='wood:#9b5538',bark='wood:#684332',
 sand='paint:#fff2cb',brass='metal:#ffc465',bronze='metal:#ba7b41',gun='metal:#30475b',
 chrome='metal:#daede8',copper='metal:#ed8545',cord='rope:#f4c891',lit='glow:#ffe496',
 navy='paint:#14384f',sea='paint:#08777b',mint='paint:#46c7ab',teal='paint:#099997',
 cherry='paint:#e34742',tomato='paint:#ff704d',sky='paint:#65bbda',gold='paint:#ffc244',
 sail='fabric:#fff1d7',rubber='rubber:#243045',glass='glass:#79d5ed';

function board(b,title,x,y,z,w,h,bg,turn=0){
 const c=Math.cos(turn),s=Math.sin(turn);
 const beam=(u,v,d,W,H,D,m)=>b.box(x+c*u+s*d,y+v,z-s*u+c*d,W,H,D,m,0,turn);
 beam(0,0,-.055,w+.067,h+.074,.101,bark);
 for(const side of sides)beam(0,side*(h/2+.011),-.026,w+.087,.033,.041,brass);
 b.sign(title,x,y,z,w,h,bg,'#fff5cf',turn)
}
// Enamel letters set directly into the nameplate and wayfinding signs.
// These short cast letters use the existing metal tile, no extra textures.
const cast={
 P:['11110','10001','10001','11110','10000','10000','10000'],
 I:['11111','00100','00100','00100','00100','00100','11111'],
 F:['11111','10000','10000','11110','10000','10000','10000'],
 S:['01111','10000','10000','01110','00001','00001','11110'],
 H:['10001','10001','10001','11111','10001','10001','10001'],
 N:['10001','11001','11001','10101','10011','10011','10001'],
 G:['01111','10000','10000','10111','10001','10001','01110']
};
function enamel(b,label,x,y,z,size,turn=0){
 const c=Math.cos(turn),s=Math.sin(turn);
 const point=(u,v)=>[x+c*u*size,y+v*size,z-s*u*size];
 for(let i=0;i<label.length;i++)for(let j=0;j<7;j++){
  const bits=cast[label[i]][j];
  for(let k=0;k<5;k++)if(bits[k]==='1'){
   const u=7*(i-label.length/2)+k+1,v=2.5-j;
   let n=1;while(bits[k+n]==='1')n++;
   b.quad(point(u,v),point(u+n,v),point(u+n,v+1),point(u,v+1),brass);k+=n-1
  }
 }
}

function lamp(b){
 b.tube(0,.111,0,0,.236,0,.016,.016,bronze,5);
 b.tube(0,.091,0,0,.161,0,.117,.037,gun,8);
 b.tube(0,.078,0,0,.101,0,.116,.118,brass,8);
 b.tube(0,-.083,0,0,.081,0,.069,.079,lit,8);
 for(const s of sides)b.box(.08*s,0,0,.014,.195,.024,gun);
 b.tube(0,-.121,0,0,-.079,0,.056,.094,bronze,8)
}
function wall(b,w,h,tints){
 // Solid timber backing and proper clapboards on both sides. Keep the
 // handrail clear on the ocean side and bake the shadow from the core.
 b.caster(true);
 b.box(0,h/2,-2.402,w-.084,h,.144,tints[0]);
 b.caster(false);
 const n=Math.round(h/.196),pitch=h/n;
 for(let j=0;j<n;j++){
  const tint=tints[j%tints.length],y=(j+.5)*pitch;
  b.box(0,y,-2.484,w-.074,pitch-.006,.032,tint);
  b.box(0,y,-2.318,w-.106,pitch-.006,.032,tint)
 }
 for(const x of [-1,0,1])b.box(x*(w*.5-.149),h/2,-2.291,.079,h,.036,oak)
}
function counterTop(b,w,depth,y){
 b.caster(true);
 b.box(0,y-.088,-depth*.5,w,.156,depth,cedar);
 b.caster(false);
 const pitch=depth/Math.ceil(depth/.161);
 for(let j=0;j<depth/pitch-.1;j++)
  b.box(0,y-.016,-(j+.5)*pitch,w,.032,pitch-.005,j%3?pine:oak);
 b.box(0,y-.081,-.008,w,.027,.016,brass)
}
function picket(b,w,h,tint,accent){
 b.caster(true);b.box(0,h*.5,-.241,w-.122,h,.292,navy);b.caster(false);
 const n=Math.floor(w/.176),pitch=(w-.179)/n;
 for(let j=0;j<n;j++)
  b.box(pitch*(j+.5-n/2),h/2,-.078,pitch-.008,h-.014,.064,j%2?tint:accent);
 b.box(0,.079,-.08,w-.062,.147,.121,navy);
 b.box(0,.165,-.051,w-.043,.034,.081,brass)
}

// PIP'S TRADING POST
// A flared copper hip roof around a row of amber clerestory windows.
function tradingRoof(b){
 const tier=(w,d,y)=>[[-w,y,-1.25+d],[w,y,-1.25+d],[w,y,-1.25-d],[-w,y,-1.25-d]];
 const a=tier(1.76,1.231,2.694),c=tier(1.377,.831,3.124),e=tier(1.444,.863,3.371),f=tier(1.149,.565,3.602);
 b.caster(true);
 b.box(0,2.626,-1.25,3.543,.136,2.465,navy);
 b.box(0,3.244,-1.25,2.764,.239,1.667,navy);
 for(let j=0;j<4;j++){
  const k=(j+1)%4;
  b.quad(a[j],a[k],c[k],c[j],j%2?'shingle:#166e73':'shingle:#20a199');
  b.quad(e[j],e[k],f[k],f[j],copper)
 }
 b.quad(...f,copper);b.caster(false);
 for(let j=0;j<4;j++){
  const k=(j+1)%4;
  for(const [u,v] of [[a,c],[e,f]])b.tube(...u[j],...v[j],.018,.017,brass,6);
  b.tube(...f[j],...f[k],.021,.021,brass,6)
 }
 for(const s of sides){
  for(let j=-4;j<=4;j++)b.box(j*.282,3.244,-1.25+s*.836,.258,.153,.017,j%2?lit:glass);
  for(let j=-2;j<=2;j++)b.box(s*1.385,3.244,-1.25+j*.282,.021,.153,.254,lit);
  b.box(0,3.361,-1.25+s*.841,2.848,.047,.039,brass);
  b.box(s*1.721,2.661,-1.25,.108,.039,2.498,brass);
  b.box(0,2.661,-1.25+s*1.229,3.516,.039,.036,brass);

 }
 // Four curved segments per stripe, with a weighted scalloped hem.
 const point=(i,j)=>[-1.638+i*3.276/13,2.807-.305*(j/4)**2,-.027+.834*j/4];
 for(let i=0;i<13;i++){
  const m=i%2?sail:'fabric:#24bea6';
  for(let j=0;j<4;j++)b.quad(point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1),m);
  const hem=k=>[-1.638+(i+k/6)*3.276/13,2.453-.063*Math.sin(k*pi/6),.807];
  b.quad(point(i,4),point(i+1,4),hem(6),hem(0),m);
  for(let j=0;j<6;j++)b.tri(hem(0),hem(j),hem(j+1),m);
  if(i%2===0)b.ball(hem(3)[0],2.471,.815,.024,.024,.018,lit,6)
 }
 board(b,'PIER SUPPLY',0,3.046,.862,3.207,.529,'#0a3a54');
 for(const s of sides)b.box(1.337*s,2.94,-.227,.068,.51,.272,cedar)
}
function parcel(b){
 b.box(0,.146,0,.295,.292,.28,cherry);
 b.box(0,.255,0,.313,.058,.307,tomato);
 b.box(0,.15,0,.048,.306,.321,sand);
 b.box(0,.298,0,.321,.022,.053,sand);
 for(const s of sides)b.ball(s*.05,.338,0,.063,.035,.033,brass,6)
}
function radio(b,x,y,z){
 b.box(x,y,z,.719,.419,.276,navy);
 b.box(x,y,z+.142,.694,.387,.016,mint);
 b.box(x,y+.318,z,.442,.042,.051,navy);
 for(const s of sides){
  b.box(x+s*.201,y+.256,z,.042,.131,.051,navy);
  b.box(x+s*.217,y-.221,z,.093,.024,.178,rubber);
  const p=x+s*.196;
  b.tube(p,y,z+.148,p,y,z+.171,.141,.14,brass,14);
  b.tube(p,y,z+.172,p,y,z+.197,.126,.121,rubber,14);
  b.tube(p,y,z+.198,p,y,z+.19,.079,.11,gun,12);
  b.ball(p,y,z+.198,.049,.049,.018,chrome,8)
 }
 b.box(x,y,z+.154,.093,.209,.022,navy);
 for(let i=-2;i<=2;i++)b.box(x,y+.039*i,z+.169,i?.056:.074,.023,.021,i?lit:tomato);
 b.tube(x-.213,y+.19,z-.081,x-.324,y+.54,z-.081,.015,.007,chrome,5);
 for(let i=-1;i<=1;i++)b.tube(x+.077*i,y+.202,z+.084,x+.077*i,y+.238,z+.084,.024,.027,i?brass:cherry,7)
}
function stock(b){
 radio(b,-1.082,1.269,-.276);
 const x=1.071,z=-.359;
 b.tube(x,1.038,z,x,1.097,z,.332,.317,navy,16);
 b.tube(x,1.096,z,x,1.526,z,.202,.252,navy,16);
 b.tube(x,1.113,z,x,1.221,z,.215,.226,cherry,16);
 b.tube(x,1.511,z,x,1.548,z,.256,.252,brass,16);
 b.ball(x,1.171,z+.224,.052,.055,.021,brass,8);
 // Shelves behind the gull carry parcels, tin cans and folded towels.
 for(const s of sides){
  const X=s*1.062;
  for(const y of [1.408,1.962]){
   b.box(X,y,-1.901,1.089,.068,.799,oak);
   b.box(X,y,-1.504,1.115,.037,.034,brass);
   for(const t of sides)b.box(X+.407*t,y-.092,-2.084,.056,.407,.045,cedar,.98)
  }
  for(let j=0;j<3;j++)b.repeat('Ribboned parcels',X+.342*(j-1),s<0?1.442:1.996,-1.704,.05*(j-1),parcel,j===1?1.06:.926);
  for(let j=0;j<3;j++){
   const u=X+.329*(j-1),tint=[gold,teal,cherry][j];
   if(s===1){
    b.tube(u,1.442,-1.717,u,1.754,-1.717,.12,.12,tint,10);
    for(const y of [1.462,1.743])b.tube(u,y,-1.717,u,y+.017,-1.717,.124,.124,brass,10);
    b.box(u,1.61,-1.596,.118,.096,.018,sand)
   }else{
    for(let k=0;k<3;k++)b.box(u,2.052+k*.106,-1.723,.296,.101,.393,k===1?sail:tint)
   }
  }
 }
}
function dockCrate(b){
 for(const s of sides){
  for(let i=0;i<3;i++){
   b.box(0,.061+.11*i,s*.189,.509,.096,.027,i===1?oak:pine)
   b.box(s*.243,.061+.11*i,0,.027,.096,.357,cedar)
  }
  for(const t of sides){
   b.box(s*.222,.174,t*.17,.046,.346,.046,bark)
   b.box(s*.219,.17,t*.207,.035,.34,.016,bronze)
  }
 }
 b.box(0,.236,.205,.155,.063,.013,navy)
 b.box(0,.236,.216,.112,.024,.012,brass)
}
function outfitter(b){
 const edge=1.25
 for(const s of sides){
  const x=edge*s
  // Folded side shutters frame a glazed transom on each return.
  const y=2.255
  for(const z of [-.533,-.965,-1.397,-1.829]){
   b.box(x,y,z,.046,.246,.409,glass)
   b.box(x,y,z+.204,.075,.28,.032,pine)
  }
  for(const h of [y-.153,y+.145]){
   b.box(x,h,-1.226,.121,.068,2.107,cedar)
   b.box(x+s*.063,h+.009,-1.226,.017,.023,2.054,brass)
  }
  for(const z of [-.208,-2.213])b.box(x,1.715,z,.084,1.337,.078,pine)
  for(let j=0;j<7;j++)b.box(x,1.153+.133*j,-2.029,.063,.116,.359,sky,0,0,s*.24)
  b.box(s*(edge-.159),.868,.003,.14,.181,.068,cedar)
  b.ball(s*(edge-.159),.868,.042,.034,.034,.019,brass,7)
 }
 {
  // Separate lapped copper caps, curved ribs and a raised mahogany valance.
  const point=(i,z,h)=>[1.604*Math.sin(i*pi/22),1.625+1.604*Math.cos(i*pi/22)+h,z]
  for(let j=-7;j<7;j++){
   for(const z of [-2.346,-1.805,-1.231,-.656,-.118]){
    b.quad(point(j,z-.064,.026),point(j+1,z-.064,.026),point(j+1,z+.034,.056),point(j,z+.034,.056),bronze)
   }
   b.tube(...point(j,.087,.059),...point(j+1,.087,.059),.044,.044,brass,6)
  }
  for(const s of sides){
   b.box(s*1.254,2.368,-1.247,.17,.285,2.473,cedar)
   b.box(s*1.254,2.452,-1.247,.199,.056,2.498,brass)
   b.box(s*1.254,2.287,-.125,.123,.28,.116,pine)
   b.repeat('Pier cargo • copper latches',s*.81,.268,-1.262,.018*s,dockCrate,.941)
   for(let j=0;j<4;j++){
    const x=s*(.896+.086*j)
    b.tube(x,2.61,-.1,x,2.282-(j%3)*.043,-.1,.009,.009,cord,4)
    b.ball(x,2.254-(j%3)*.043,-.1,.029,.061,.028,[lit,tomato,sand][j%3],6)
   }
  }
 }
}

// The soffits and the frames of these two canopies deliberately extend
// past the service face. All projecting structure is above head height.
function brassSkirt(b,w){
 for(const y of [.167,.853]){
  b.box(0,y,.017,w-.054,.065,.061,bark)
  b.box(0,y+.015,.052,w-.112,.017,.017,brass)
 }
 for(const s of sides){
  const x=s*(w/2-.126)
  b.box(x,.512,.02,.138,.793,.109,navy)
  for(const y of [.226,.741])b.ball(x,y,.076,.04,.041,.027,brass,7)
  b.box(x,.837,.063,.18,.117,.099,cedar,0,0,s*.46)
 }
}
function supplyCanopy(b){
 // A fluted canvas awning on curved brass battens, with broad timber
 // struts beneath the copper hip roof and a small pilot's wheel.
 for(let j=-3;j<=3;j++){
  const x=j*.54
  b.box(x,2.632,.354,.089,.139,.942,oak)
  b.box(x,2.602,.79,.105,.133,.127,brass)
  b.box(x,2.722,.356,.026,.029,.86,chrome)
 }
 for(const s of sides){
  b.box(s*1.645,2.316,.219,.102,.91,.094,cedar,.852)
  b.box(s*1.645,2.553,.616,.146,.122,.199,brass)
  b.box(s*1.223,2.966,.737,.132,.725,.125,cedar)
 }
 b.box(0,2.692,.779,3.562,.169,.141,navy)
 b.box(0,2.797,.771,3.6,.048,.169,brass)
 b.box(0,3.58,.753,.139,.795,.117,oak)
 for(const r of [.295,.21])b.torus(0,3.766,.846,r,.023,brass,0,0,0,22)
 b.tube(0,3.766,.782,0,3.766,.834,.258,.258,sea,22)
 for(let j=0;j<8;j++){
  const a=j*pi/4,x=Math.cos(a),y=Math.sin(a)
  b.tube(0,3.766,.844,.342*x,3.766+.342*y,.844,.013,.022,brass,5)
  b.ball(.351*x,3.766+.351*y,.844,.036,.036,.046,pine,7)
 }
 b.ball(0,3.766,.852,.083,.083,.05,lit,10)
 // Small flag staffs and swallowtails behind the fascia.
 for(const s of sides){
  const x=s*1.061
  b.tube(x,3.551,-1.243,x,4.395,-1.243,.022,.016,brass,7)
  b.ball(x,4.399,-1.243,.046,.046,.046,lit,8)
  const u=x+s*.435,y=4.206
  b.quad([x,y-.119,-1.241],[u,y-.123,-1.206],[x+.28*s,y,-1.22],[x,y+.012,-1.241],s===1?sea:cherry)
  b.quad([x,y,-1.244],[x+.28*s,y,-1.22],[u,y+.112,-1.206],[x,y+.119,-1.244],s===1?mint:tomato)
 }
}
function modelShip(b){
 // A tiny sloop with rigging, a painted keel and two distinct sails.
 b.box(0,.03,0,.519,.059,.199,navy)
 b.box(0,.106,0,.368,.113,.146,cedar)
 b.box(0,.165,0,.475,.046,.168,tomato)
 for(const s of sides)b.box(s*.222,.128,0,.137,.057,.141,oak,0,0,s*.65)
 b.tube(-.017,.16,0,-.017,.599,0,.015,.01,brass,6)
 b.tri([-.041,.212,0],[-.041,.557,0],[-.253,.212,.022],sail)
 b.tri([.004,.211,0],[.243,.211,.025],[.004,.535,0],sky)
 b.tri([-.017,.554,0],[.143,.585,-.022],[-.017,.614,0],cherry)
 b.box(0,.069,.079,.118,.044,.024,brass)
}
function anglersArch(b){
 // The Bait & Tackle canopy is a deep curved skiff hull with wood
 // knees, warm plank soffits and a carved jumping billfish crest.
 const p=(i,z,h=0)=>[1.604*Math.sin(i*pi/22),1.625+1.604*Math.cos(i*pi/22)+h,z]
 for(let j=-7;j<7;j++){
  b.quad(p(j,.059),p(j+1,.059),p(j+1,.684),p(j,.684),j%2?sea:'metal:#15768a')
  b.quad(p(j,.692,-.059),p(j+1,.692,-.059),p(j+1,.059,-.059),p(j,.059,-.059),j%2?oak:cedar)
  b.tube(...p(j,.057,.012),...p(j,.695,.012),.013,.013,brass,6)
  for(const z of [.314,.665]){
   b.tube(...p(j,z,-.091),...p(j+1,z,-.091),.043,.043,pine,6)
  }
  b.tube(...p(j,.677),...p(j+1,.677),.041,.041,copper,6)
 }
 for(const s of sides){
  b.box(s*1.211,2.352,.265,.11,.887,.127,cedar,.838)
  b.box(s*1.246,2.516,.271,.169,.118,.913,pine)
  b.box(.302*s,3.245,.639,.042,.248,.143,bronze)
 }
 board(b,'BAIT & TACKLE',0,2.878,.756,2.88,.522,'#083755')
 b.ball(.024,3.473,.727,.459,.168,.105,'metal:#2da4ac',17)
 b.ball(.05,3.414,.777,.37,.089,.077,sail,12)
 b.tri([-.368,3.478,.731],[-.682,3.717,.721],[-.57,3.473,.731],brass)
 b.tri([-.368,3.478,.731],[-.57,3.473,.731],[-.688,3.306,.702],copper)
 b.tri([-.151,3.59,.723],[.096,3.61,.723],[-.248,3.825,.711],copper)
 b.tri([.031,3.474,.842],[-.293,3.363,.856],[-.056,3.497,.85],brass)
 b.tube(.379,3.493,.729,.874,3.607,.751,.054,.004,brass,7)
 b.ball(.323,3.509,.804,.038,.038,.029,navy,8)
 b.ball(.328,3.515,.831,.014,.014,.012,lit,7)
 for(let j=-2;j<=2;j++)b.box(-.15+.066*j,3.552,.825,.025,.088,.014,brass,0,0,.34)
}
function anglersStock(b){
 // Separate front rod rack, reels and leaders above an open bait crate.
 b.repeat('Pier cargo • copper latches',-.781,1.039,-.344,0,dockCrate,1.118)
 for(let j=0;j<3;j++){
  const x=-.957+j*.165,y=1.323,h=2.132+.128*Math.sin(j*1.81)
  b.repeat('Cork handled rods',x,y,-.351,0,rod,(h-y)/1.552)
  b.tube(x+.012,y+.214,-.35,x+.012,h-.031,-.35,.004,.003,chrome,4)
  b.ball(x,1.472,-.256,.058,.058,.02,j===1?teal:brass,9)
  b.tube(x,1.343,-.351,x,1.512,-.351,.026,.026,pine,7)
 }
 b.box(-.795,1.676,-.33,.601,.051,.047,cedar)
 for(const x of [-1.07,-.528])b.box(x,1.513,-.35,.036,.343,.054,oak)
 b.repeat('Latched tackle boxes',-.259,1.04,-.264,.071,tackleTin,.846)

}

// Small-scale merchandise silhouettes, shared between the display bays.
function readingLight(b){
 b.tube(0,0,0,0,.058,0,.158,.133,bronze,14);
 b.ball(0,.169,0,.083,.147,.083,teal,12);
 b.tube(0,.219,0,0,.566,0,.026,.021,brass);
 b.tube(0,.303,0,0,.531,0,.196,.105,sail,15);
 for(let i=0;i<12;i++){
  const a=i*pi/6,x=Math.sin(a),z=Math.cos(a);
  b.tube(x*.197,.305,z*.197,x*.11,.53,z*.11,.006,.004,pine,4)
 }
 b.tube(0,.284,0,0,.302,0,.176,.179,lit,14);
 b.ball(0,.572,0,.036,.034,.036,brass,7)
}
function dogBowl(b,x,y,z,paint){
 b.tube(x,y,z,x,y+.145,z,.217,.18,paint,16);
 b.torus(x,y+.15,z,.165,.025,chrome,pi/2,0,0,16);
 b.tube(x,y+.144,z,x,y+.151,z,.137,.137,navy,14);
 for(let i=0;i<8;i++)b.ball(x+.088*Math.cos(pi*i/4),y+.154,z+.068*Math.sin(pi*i/4),.027,.024,.027,bark,6)
}
function chart(b,x,y,z){
 // Framed sunset over water in marquetry.
 b.box(x,y,z,.738,.519,.055,bark);
 b.box(x,y,z+.033,.673,.455,.014,gold);
 b.tube(x+.129,y+.063,z+.043,x+.129,y+.063,z+.051,.101,.101,sail,14);
 for(let j=0;j<3;j++)b.box(x,y-.04-.072*j,z+.059,.672,.075,.024,[mint,sea,navy][j]);
 b.tri([x-.128,y+.19,z+.074],[x-.126,y-.057,z+.074],[x-.292,y-.057,z+.074],sail);
 b.tri([x-.103,y+.14,z+.074],[x-.105,y-.057,z+.074],[x+.015,y-.057,z+.074],cherry);
 b.box(x-.13,y-.086,z+.069,.354,.037,.019,cedar)
}
function detector(b,x,y,z){
 b.torus(x,y+.194,z,.176,.026,gun,0,0,0,18);
 b.tube(x,y+.245,z,x,y+1.274,z,.029,.021,navy);
 b.tube(x,y+1.157,z,x+.193,y+1.363,z,.035,.043,rubber);
 b.box(x,y+1.031,z+.044,.243,.198,.087,tomato);
 b.box(x,y+1.057,z+.091,.186,.083,.017,lit);
 for(const i of [-1,0,1])b.ball(x+.061*i,y+.967,z+.091,.017,.018,.018,gun,7)
}
function sideShop(b,s,end,back){
 // Each return has its own green metal roof and fluted sunshade.
 const left=1.723,span=end-left,center=s*(left+.5*span),depth=-back;
 const roof=(x,z)=>[x,2.956+Math.min(.79,-z*.275),z];
 for(let j=0;j<14;j++){
  const x=s*(left+span*j/14),X=s*(left+span*(j+1)/14);
  b.quad(roof(x,.009),roof(X,.009),roof(X,back+.045),roof(x,back+.045),j%3?'shingle:#117d82':'shingle:#158b8e');
  b.tube(...roof(x,.021),...roof(x,back+.043),.019,.018,brass,6);
  const X0=Math.min(x,X),X1=Math.max(x,X),m=j%2?sail:'fabric:#24bea6';
  b.quad([X0,2.948,.016],[X1,2.948,.016],[X1,2.721,.402],[X0,2.721,.402],m);
  b.box((x+X)/2,2.647,.396,X1-X0-.003,.155,.024,m);
  b.ball((x+X)/2,2.596,.399,(X1-X0)*.483,.106,.015,m,7)
 }
 b.box(center,2.874,back/2,span,.124,depth-.057,navy);
 b.box(center,2.957,-.041,span,.073,.153,brass);
 b.box(center,3.325,back+.126,span,.766,.169,teal);
 b.tri(roof(s*end,0),roof(s*end,back+.054),[s*end,2.946,back+.054],navy);
 b.tube(...roof(s*end,0),...roof(s*end,back+.054),.033,.033,brass,7);
 b.box(end*s,2.714,back/2,.091,.467,depth-.167,navy);
 board(b,'PIER SUPPLY',(end+.076)*s,2.712,back/2,2.565,.439,'#0a3a54',s*pi/2);
 for(const u of [left+.086,left+span/2,end-.079]){
  const x=s*u;
  for(const z of [-.133,back+.249]){
   b.box(x,1.485,z,.132,2.799,.151,navy);
   for(const h of [.169,1.093,2.432,2.736])b.box(x,h,z,.189,.072,.192,brass)
  }
  b.box(x,2.715,back/2,.097,.137,depth+.099,oak);
  b.box(x,2.512,.085,.063,.61,.063,cedar,.869);
  b.repeat('Pier canopy lamps',x,2.218,.218,0,lamp,1.12)
 }
 // A dry goods shelf and a raised center display in each half.
 for(let j=0;j<2;j++){
  const x=s*(left+span*(.25+j*.5)),w=span/2-.153;
  b.box(x,.522,-.026,w,.603,.056,navy);
  for(const h of [.269,.764])b.box(x,h,.013,w-.059,.026,.027,brass);
  for(const u of [-1,1]){
   b.box(x+u*.66,.53,.038,.472,.043,.026,brass);
   b.box(x+u*.59,.444,.038,.327,.027,.026,mint)
  }
  b.torus(x,.517,.049,.187,.027,brass,0,0,0,16);
  b.tube(x,.517,.036,x,.517,.059,.165,.164,teal,16);
  b.tri([x,.664,.061],[x-.083,.45,.061],[x+.084,.45,.061],sand);
  b.box(x,.405,.063,.237,.025,.016,brass);
  for(const h of [1.011,1.611,2.212]){
   b.box(x,h,back+.475,w,.068,.577,pine);
   b.box(x,h,back+.776,w,.049,.041,brass);
   b.box(x,h-.05,back+.731,w-.096,.024,.029,lit);
   for(let i=-2;i<=2;i++){
    const u=x+.381*i,v=back+.492,tint=[cherry,mint,gold,sky,tomato][i+2];
    if(h<1.1)b.repeat('Ribboned parcels',u,h+.034,v,-.081*i,parcel,1.044);
    else if(h<2){
     if(s<0)for(let d=0;d<3;d++)b.box(u,h+.106+.116*d,v,.334,.112,.41,d===1?sail:tint);
     else{
      b.tube(u,h+.034,v,u,h+.427,v,.128,.117,tint,10);
      b.tube(u,h+.416,v,u,h+.482,v,.125,.125,brass,10);
      b.box(u,h+.263,v+.11,.146,.088,.034,sail)
     }
    }else if(i%2)b.repeat('Pier lamps',u,h+.034,v,0,readingLight,.904);
    else b.repeat('Miniature sloops',u,h+.034,v,.062*i,modelShip,.849)
   }
  }
  b.box(x,.629,-1.539,w-.101,1.252,.807,cedar);
  b.box(x,1.265,-1.539,w,.077,.883,pine);
  b.box(x,1.245,-1.092,w,.032,.04,brass);
  const v=-1.541;
  if(s<0&&!j){
   for(const i of [-1,0,1])b.repeat('Pier lamps',x+i*.612,1.304,v,0,readingLight,i?1.068:1.461);
   chart(b,x,1.344,-.416);
   for(const i of sides)b.repeat('Ribboned parcels',x+i*.657,1.036,-.34,.064*i,parcel,1.07)
  }else if(s<0){
   b.repeat('Miniature sloops',x,1.304,v,.17,modelShip,1.933);
   for(const i of sides)b.repeat('Miniature sloops',x+i*.679,1.304,v,-i*.3,modelShip,.79);
   radio(b,x,1.248,-.324);
   for(const i of sides)b.repeat('Pier cargo • copper latches',x+i*.685,1.036,-.337,.045*i,dockCrate,.849)
  }else if(!j){
   for(const i of [-1,0,1]){
    const X=x+i*.569,finish=[tomato,teal,gold][i+1];
    dogBowl(b,X,1.036,-.344,finish);
    b.repeat('Pier cargo • copper latches',X,1.304,v,.037*i,dockCrate,1);
    b.torus(X,1.896,v,.204,.034,finish,0,0,0,17);
    b.tube(X,1.479,v-.037,X,2.109,v-.037,.015,.015,gun,5);
    b.box(X,1.715,v+.036,.074,.083,.04,brass)
   }
  }else{
   for(let i=-1;i<=1;i++){
    detector(b,x+i*.529,1.304,v);
    b.repeat('Latched tackle boxes',x+i*.624,1.036,-.33,.033*i,tackleTin,1.1)
   }
  }
 }
 for(let i=1;i<=4;i++)b.repeat('Cork handled rods',s*(end-.158),1.036,-.21-i*.562,s*pi/2,rod,.935);
 b.box(s*(end-.116),1.03,back/2,.231,.114,depth-.16,pine);
 b.box(s*(end-.113),.54,back/2,.139,.973,depth-.187,sea);
 b.box(s*(end-.113),1.31,back/2,.126,.062,depth-.297,brass)
}
function tradingPost(kit){
 const b=kit.build('Pier Supply • Pip’s trading post',market149.x,pierY,market149.z);
 const w=shopBuilt,depth=market149.depth;
 b.caster(true);
 b.box(0,1.479,.111-depth,w-.16,2.937,.176,sea);
 b.caster(false);
 picket(b,w-.045,.879,sea,teal);
 counterTop(b,w-.058,.874,1.036);
 for(const s of sides){
  sideShop(b,s,.5*w-.114,-depth);
  b.box(s*1.656,1.598,-.123,.157,3.18,.153,navy);
  for(const y of [.127,1.129,2.391,2.506])b.box(s*1.656,y,-.123,.202,.072,.194,brass);
  for(let i=-1;i<=1;i++)b.box(s*1.13,.489+i*.093,-.047,i?.491:.669,.036,.044,brass)
 }
 b.box(0,.517,-.039,1.203,.534,.059,navy);
 for(const y of [.291,.742])b.box(0,y,-.013,1.145,.027,.021,brass);
 enamel(b,'PIP',0,.517,-.005,.046);
 // A taller central lantern tower makes room above Pip's animated cap.
 b.box(0,.648,-1.611,3.322,.778,1.621,cedar);
 b.box(0,1.016,-1.611,3.328,.04,1.646,pine);
 b.box(0,2.038,-2.424,3.4,2.568,.144,teal);
 for(let j=-7;j<=7;j++)b.box(j*.216,2.16,-2.327,.208,2.211,.061,j%2?sea:teal);
 stock(b);brassSkirt(b,3.55);
 // Mount the lantern tower high enough for a clear view of Pip.
 const roof={
  caster:b.caster,
  quad:(...pts)=>b.quad(...pts.slice(0,4).map(([x,y,z])=>[x,y+.82,z]),pts[4]),
  tri:(...pts)=>b.tri(...pts.slice(0,3).map(([x,y,z])=>[x,y+.82,z]),pts[3]),
  tube:(x,y,z,X,Y,Z,...rest)=>b.tube(x,y+.82,z,X,Y+.82,Z,...rest)
 };
 for(const key of ['box','sign','ball','torus'])roof[key]=(...a)=>{
  a[key==='sign'?2:1]+=.82;b[key](...a)
 };
 tradingRoof(roof);supplyCanopy(roof);
 b.box(0,3.055,-2.926,3.478,.189,1.12,navy);
 b.box(0,3.234,-2.878,3.478,.087,1.17,brass);
 b.box(0,3.162,-.169,3.433,.156,.126,brass);
 for(const s of sides)b.box(1.646*s,3.178,-1.273,.108,.441,2.24,navy);
 const group=b.finish(market149.width/shopBuilt);group.rotation.y=market149.yaw;return group
}

// MARLOW’S SHED
function barrelRoof(b){
 const p=(j,z,offset=0)=>{const t=(j-7)*pi/22;return [1.604*Math.sin(t),1.625+1.604*Math.cos(t)+offset,z]};
 b.caster(true);
 for(let j=0;j<14;j++){
  const m=j%3?'metal:#1b6f83':'metal:#269196';
  b.quad(p(j,-2.496),p(j+1,-2.496),p(j+1,.058),p(j,.058),m);
  b.quad(p(j,-2.496,-.066),p(j+1,-2.496,-.066),p(j+1,.058,-.066),p(j,.058,-.066),navy)
 }
 b.caster(false);
 for(let j=0;j<=14;j++)b.tube(...p(j,-2.498),...p(j,.06),.018,.018,gun,5);
 for(const z of [-2.458,.021]){
  for(let j=0;j<14;j++){
   b.tri([0,z>0?2.638:2.417,z],p(j,z,-.042),p(j+1,z,-.042),sea);
   b.tube(...p(j,z),...p(j+1,z),.032,.032,brass,6);
   b.tube(...p(j,z,-.081),...p(j+1,z,-.081),.04,.04,cedar,6)
  }
 }
 anglersArch(b);
}
function landingNet(b){
 // Diamond mesh clipped to the circular hoop. Flat woven ribbons use
 // two triangles per strand, with the handle behind the mesh.
 b.tube(0,-1.132,-.021,0,-.236,-.021,.027,.024,oak,7);
 b.tube(0,-.382,-.021,0,-.233,-.021,.033,.033,bronze,7);
 b.torus(0,0,0,.259,.016,pine,0,0,0,18);
 for(let i=-4;i<=4;i++){
  const d=.052*i,w=Math.sqrt(.259**2-d*d);
  for(const s of sides){
   const p=(x,y)=>[(x-y)*.707,s*(y+x)*.707,-.009];
   b.quad(p(-w,d-.004),p(w,d-.004),p(w,d+.004),p(-w,d+.004),cord)
  }
 }
}
function rod(b){
 b.tube(0,0,0,0,1.552,0,.015,.005,gun,6);
 b.tube(0,0,0,0,.389,0,.024,.022,pine,7);
 b.tube(0,.192,.042,0,.192,.111,.068,.068,navy,10);
 b.tube(0,.192,.11,0,.192,.125,.049,.049,brass,10);
 b.tube(0,.192,.125,.045,.149,.164,.011,.011,chrome,5);
 b.ball(.043,.142,.167,.017,.017,.017,rubber,6);
 for(const y of [.509,.832,1.153,1.49]){
  b.tube(0,y,0,0,y+.034,0,.016,.016,copper,6);
  b.torus(.022,y+.017,0,.012,.005,chrome,pi/2,0,0,7)
 }
}
function tackleTin(b){
 b.box(0,.085,0,.451,.161,.269,navy);
 b.box(0,.181,0,.47,.049,.283,tomato);
 for(const s of sides){
  b.box(s*.149,.143,.141,.045,.076,.018,brass);
  b.box(s*.098,.229,0,.025,.054,.027,gun)
 }
 b.box(0,.253,0,.214,.023,.029,gun)
}
function markerBuoy(b){
 // Cork float, painted bands, and a single hanging rope.
 b.tube(0,-.211,0,0,.391,0,.013,.011,cord,6);
 b.tube(0,-.16,0,0,-.083,0,.041,.083,tomato,8);
 b.tube(0,-.083,0,0,-.009,0,.083,.084,sand,8);
 b.tube(0,-.009,0,0,.041,0,.084,.076,tomato,8);
 b.tube(0,.041,0,0,.129,0,.076,.026,sand,8);
 b.tube(0,.13,0,0,.149,0,.026,.024,brass,8)
}
function baitShed(kit){
 const b=kit.build('Bait & Tackle • Marlow’s shed',counter.x,pierY,counter.z);
 wall(b,2.782,2.451,[cedar,oak,cedar]);
 barrelRoof(b);outfitter(b);brassSkirt(b,2.79);
 // Preserve the original badge plane at +.044 and 1.04 m counter top.
 picket(b,2.79,.887,sea,teal);
 counterTop(b,2.796,.66,1.04);
 b.box(0,.54,-.014,.832,.697,.081,navy);
 for(const s of sides){
  for(let j=-1;j<=1;j++)b.box(s*.784,.54+j*.078,-.034,j?.344:.536,j?.019:.028,.046,brass);
  b.tube(s*1.129,.54,-.047,s*1.129,.54,.004,.064,.057,brass,10);
  for(const z of [-.136,-2.352]){
   const x=s*1.257;
   b.box(x,1.18,z,.137,2.339,.149,oak);
   for(const y of [.146,.963,2.093,2.214])b.box(x,y,z,.179,.071,.186,brass);
   for(let j=0;j<3;j++)b.box(x,1.314+.037*j,z,.153,.032,.166,cord)
  }
  b.box(s*1.248,.549,-1.349,.093,.983,2.119,cedar);
  for(let j=0;j<11;j++)b.box(s*1.307,.509,-.224-j*.204,.043,.944,.197,j%2?sea:teal);
  b.box(s*1.254,.979,-1.323,.213,.122,2.15,pine);
  b.box(s*1.267,.124,-1.251,.19,.172,2.321,navy);
  b.box(s*1.345,.567,-1.241,.072,.422,1.915,navy);
  for(const y of [.371,.757])b.box(s*1.382,y,-1.241,.013,.029,1.919,brass);
  enamel(b,'FISHING',s*1.389,.561,-1.241,.036,s*pi/2);
  b.repeat('Bait shed lanterns',s*1.146,2.025,.489,0,lamp,1.122);
  b.box(s*1.146,2.373,.489,.054,.272,.054,gun);
  b.box(s*1.247,2.192,-1.256,.101,.089,2.259,oak);
  for(let i=0;i<3;i++){
   const k=1.047-i*.158;
   b.repeat('Painted lobster floats',s*1.248,2.162-.388*k,-1.943+i*.194,0,markerBuoy,k)
  }
 }
 // Leave the central sightline open for the keeper and his nameplate.
 // Raised service floor and a three-rod rack behind Marlow's opposite
 // shoulder. A second row of tackle boxes goes below the landing net.
 b.box(0,.135,-1.49,2.41,.27,1.78,oak);
 for(const y of [.641,1.392])b.box(-.771,y,-2.167,.701,.087,.203,pine);
 for(let j=0;j<3;j++)b.repeat('Cork handled rods',-.973+.197*j,.668,-2.038,0,rod,1-.029*j);
 b.box(-.771,1.387,-2.01,.72,.055,.069,brass);
 b.box(.642,.869,-2.064,1.093,.068,.44,pine);
 for(const x of [.382,.902])b.repeat('Latched tackle boxes',x,.908,-2.027,0,tackleTin,.955);
 b.repeat('Landing nets',-.149,2.009,-2.197,0,landingNet,.947);
 b.repeat('Landing nets',.935,1.777,-2.197,0,landingNet,.793);
 anglersStock(b);
 // A rope coil and a bucket of vivid cork floats.
 {
  const x=.903;
  b.tube(x,1.04,-.33,x,1.307,-.33,.112,.148,navy,12);
  b.tube(x,1.292,-.33,x,1.334,-.33,.159,.159,brass,12);
  for(let j=-1;j<=1;j++){
   const u=x+.104*j,h=j?1.476:1.578;
   b.tube(x,1.211,-.33,u,h+.051,-.33,.009,.006,cord,5);
   b.ball(u,h,-.33,.036,.069,.036,j?tomato:sand,8);
   b.tube(u,h-.026,-.33,u,h-.008,-.33,.037,.038,j?sand:cherry,8)
  }
 }
 for(let i=0;i<3;i++)b.torus(.394,1.063+i*.039,-.285,.147,.023,cord,pi/2,0,0,13);
 b.box(.394,1.11,-.138,.047,.119,.042,sea);
 const group=b.finish();group.rotation.y=counter.yaw;return group
}

export function buildCounters(kit){
 return [tradingPost(kit),baitShed(kit)]
}
