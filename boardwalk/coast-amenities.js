// Shore Street • service windows face the pedestrian lane. The blue viewers,
// seats and cruisers share geometry across the full length of the front.
import {stands,arbors,seats,bins,cycles,viewers} from './amenity-layout.js';
import {promenadeY as y} from './promenade-layout.js';

const pi=Math.PI,both=[-1,1],sin=Math.sin,cos=Math.cos;
const dark='paint:#153449',cream='paint:#fff1c9',birch='wood:#ffca87',oak='wood:#cd753f',
 teak='wood:#8f4830',rope='rope:#f1d5a5',brass='metal:#f7b751',steel='metal:#b0c7c9',
 rubber='rubber:#112437',cherry='paint:#da323e',sea='paint:#179694',light='glow:#fff0b6',
 blue='paint:#167cc0',navy='paint:#123e70',ice='paint:#8edbe7',yellow='paint:#ffc94e',
 mint='paint:#bafaac',pink='paint:#f7779b',glass='glass:#a3e4e2',purple='paint:#945390';
function post(b,x,z,h,wood){
 b.box(x,h/2,z,.162,h,.162,wood);
 b.caster(false);
 for(const [v,s,d,m] of [[.107,.212,.214,dark],[.231,.232,.051,brass],[h-.167,.199,.301,cream],[h-.327,.231,.045,birch]])
  b.box(x,v,z,s,d,s,m);
 b.caster(true)
}

function bench(b){
 for(const s of both){
  const x=.888*s;
  for(const t of both){
   b.box(x,.209,.19*t,.067,.403,.069,dark,.16*t);
   b.box(x,.032,.217*t,.118,.056,.131,dark);
   b.box(x,.555,.217*t,.048,.285,.048,dark)
  }
  b.box(x,.386,0,.102,.091,.537,dark);
  b.box(x,.69,-.01,.105,.057,.545,birch);
  b.box(x,.699,-.231,.063,.603,.052,dark,-.102);
  b.tube(x,.679,.246,x,.679,.276,.031,.031,brass,7)
 }
 for(let i=-2;i<=2;i++)b.box(0,.449,.018+i*.099,2.036,.061,.088,i%2?oak:birch);
 for(let i=0;i<3;i++){
  b.box(0,.572+i*.154,-.185-i*.026,2.03,.137,.058,i===1?oak:birch,-.166);
  for(const s of both)b.tube(s*.888,.572+i*.154,-.154-i*.026,s*.888,.572+i*.154,-.138-i*.026,.014,.014,brass,6)
 }
 b.box(0,.877,-.198,.333,.078,.018,brass,-.166);
 b.box(0,.877,-.186,.25,.024,.012,dark,-.166)
}
function barrel(b){
 b.tube(0,.021,0,0,.818,0,.244,.278,dark,12);
 for(let i=0;i<12;i++){
  const a=i*pi/6;
  b.box(.265*sin(a),.419,.265*cos(a),.121,.662,.04,i%2?birch:oak,0,a)
 }
 for(const h of [.106,.716])b.tube(0,h,0,0,h+.052,0,.291,.29,dark,12);
 b.tube(0,.758,0,0,.85,0,.304,.315,sea,12);
 b.tube(0,.849,0,0,.932,0,.312,.193,dark,12);
 b.tube(0,.929,0,0,.938,0,.182,.182,rubber,12);
 b.torus(0,.938,0,.19,.017,brass,pi/2,0,0,12);
 // Raised litter pictogram on both sides of the bin.
 for(const s of both){
  b.box(0,.426,s*.29,.213,.269,.012,sea);
  for(const j of [-1,0,1])b.box(.045*j,.401,s*.299,.029,.126,.012,cream);
  b.box(0,.496,s*.299,.151,.019,.012,cream);
  b.box(0,.522,s*.299,.055,.016,.011,cream)
 }
}
function viewer(b){
 const body='metal:#166cbb',trim='paint:#329ae4';
 // Bolted cobalt castings and a slotted brass token plate.
 b.tube(0,.012,0,0,.117,0,.269,.221,body,12);
 b.tube(0,.112,0,0,.238,0,.201,.129,navy,10);
 b.tube(0,.207,0,0,1.046,0,.12,.108,body,10);
 for(const h of [.218,.907,1.097])b.tube(0,h,0,0,h+.041,0,.136,.136,brass,10);
 for(let i=0;i<6;i++)b.tube(.212*sin(i*pi/3),.062,.212*cos(i*pi/3),.212*sin(i*pi/3),.119,.212*cos(i*pi/3),.022,.022,steel,6);
 b.tube(0,.974,0,0,1.262,0,.14,.166,body,10);
 b.box(0,1.128,-.161,.153,.219,.067,brass);
 b.box(0,1.165,-.195,.031,.097,.008,rubber);
 b.box(0,1.058,-.202,.118,.038,.025,navy);
 b.ball(0,1.486,.013,.263,.25,.239,body,12);
 for(const s of both){
  b.box(s*.205,1.35,0,.063,.359,.098,navy);
  b.tube(s*.21,1.459,0,s*.294,1.459,0,.072,.051,brass,9);
  b.tube(s*.28,1.459,.017,s*.28,1.408,-.153,.03,.033,rubber,7);
  b.tube(s*.078,1.554,-.177,s*.078,1.554,-.284,.079,.056,navy,10);
  b.tube(s*.078,1.554,-.265,s*.078,1.554,-.307,.059,.056,rubber,10);
  b.tube(s*.078,1.554,-.307,s*.078,1.554,-.309,.038,.038,glass,8);
  b.tube(s*.108,1.515,.081,s*.108,1.515,.278,.133,.109,trim,10);
  b.tube(s*.108,1.515,.264,s*.108,1.515,.295,.112,.112,brass,10);
  b.tube(s*.108,1.515,.294,s*.108,1.515,.302,.089,.089,navy,10);
  b.ball(s*.108,1.515,.302,.071,.071,.021,glass,8)
 }
 b.tube(0,1.389,-.212,0,1.389,-.234,.041,.041,brass,9)
}
function cruiser(b,x,m){
 const wheel=z=>{
  b.torus(x,.343,z,.308,.033,rubber,0,pi/2,0,14);
  b.torus(x,.343,z,.276,.015,cream,0,pi/2,0,14);
  for(let i=0;i<4;i++){
   const h=.282*sin(i*pi/4),d=.282*cos(i*pi/4);
   b.tube(x,.343+h,z+d,x,.343-h,z-d,.006,.006,steel,4)
  }
  b.tube(x-.044,.343,z,x+.044,.343,z,.035,.035,brass,6)
 };
 wheel(-.531);wheel(.531);
 for(const [a,c,d,e,r] of [[.343,-.531,.792,-.229,.017],[.343,-.531,.325,.05,.026],[.325,.05,.838,-.256,.026],[.325,.05,.781,.378,.036],[.712,-.177,.78,.37,.023],[.343,.531,.859,.341,.027]])
  b.tube(x,a,c,x,d,e,r,r,m,7);
 b.box(x,.362,-.225,.08,.071,.542,m);
 b.tube(x,.808,-.246,x,.921,-.277,.019,.019,steel,6);
 b.ball(x,.926,-.257,.092,.048,.151,teak,8);
 b.tube(x,.798,.362,x,1.063,.308,.023,.023,steel,6);
 b.tube(x-.224,1.057,.308,x+.224,1.057,.308,.019,.019,steel,6);
 for(const d of both){
  b.tube(x+d*.211,1.057,.308,x+d*.211,1.084,.191,.024,.024,teak,6);
  b.box(x+d*.106,.342,.058+.091*d,.076,.036,.084,rubber)
 }
 b.tube(x,.84,.365,x,.84,.446,.057,.051,brass,8);
 b.tube(x,.84,.446,x,.84,.454,.046,.046,light,8)
}
function cycleRack(b){
 for(const z of [-.727,-.361])b.tube(-1.382,.04,z,1.382,.04,z,.035,.035,dark,6);
 for(let i=-2;i<=2;i++){
  const x=i*.583;
  for(const z of [-.727,-.361])b.tube(x,.054,z,x,.62,z,.026,.029,steel,7);
  b.tube(x,.62,-.727,x,.62,-.361,.032,.032,sea,7)
 }
 cruiser(b,-.874,cherry);cruiser(b,.291,sea)
}

function arbor(kit,x){
 const b=kit.build('Shelter • cross-lapped cedar pergola',x,y,-6.6);
 for(const s of both){
  b.box(0,2.739,s*.999,5.967,.238,.179,teak);
  b.box(0,2.845,s*.999,6.017,.049,.192,birch);
  for(const d of both){
   post(b,s*2.75,d*.99,2.706,cream);
   b.caster(false);
   b.box(s*2.449,2.448,d*.99,.151,.857,.111,oak,0,0,s*.779);
   b.box(s*2.75,2.455,d*.687,.101,.819,.102,oak,-d*.827);
   b.tube(s*2.75,2.743,d*1.054,s*2.75,2.743,d*1.101,.033,.033,brass,7);
   b.caster(true)
  }
 }
 b.caster(false);
 for(let i=-8;i<=8;i++){
  b.box(i*.345,2.926,0,.113,.156,2.494,i%2?birch:oak);
  for(const s of both)b.box(i*.345,2.94,1.246*s,.121,.067,.066,cream)
 }
 // A scalloped woven shade, laced through the open rafters.
 for(let i=-7;i<=6;i++){
  const x=i*.345,h=2.93;
  b.quad([x,h,-.833],[x,h,.833],[x+.1725,h-.125,.833],[x+.1725,h-.125,-.833],i%2?'fabric:#f9da93':'fabric:#fbf1d1');
  b.quad([x+.1725,h-.125,-.833],[x+.1725,h-.125,.833],[x+.345,h,.833],[x+.345,h,-.833],i%2?'fabric:#f9da93':'fabric:#fbf1d1')
 }
 for(const s of both){
  b.tube(s*2.412,2.907,.772,s*2.412,2.615,.772,.015,.015,rope);
  b.tube(s*2.412,2.622,.772,s*2.412,2.477,.772,.06,.091,brass);
  b.ball(s*2.412,2.469,.772,.078,.098,.078,light,8)
 }
 b.finish()
}
// Shared between the service counter and the in-hand tasting gesture.
export function sampleModel(b,flavor){
 if(flavor==='popcorn'){
  b.tube(0,-.079,0,0,.10,0,.061,.084,cream,12);
  for(let j=0;j<6;j++){
   const a=j*pi/3;
   b.box(.072*sin(a),.011,.072*cos(a),.035,.177,.01,cherry,0,a)
  }
  b.tube(0,.09,0,0,.11,0,.089,.089,cherry,12);
  for(let i=0;i<13;i++){
   const r=i<8?.061:.026;
   b.ball(r*sin(i*2.4),i<8?.115:.141,r*cos(i*2.4),.024,.027,.024,i%3?cream:yellow,6)
  }
 }else{
  b.tube(0,-.088,0,0,.091,0,.011,.061,oak,9);
  for(let j=0;j<4;j++)b.tube(0,.016+j*.021,0,0,.025+j*.021,0,.046+j*.006,.048+j*.006,birch,9);
  b.ball(0,.119,0,.074,.073,.074,flavor==='berry'?pink:mint,9);
  b.ball(.013,.183,.003,.042,.023,.044,cream,8);
  b.ball(.014,.205,-.007,.023,.023,.023,cherry,7)
 }
}
function treats(b){
 // Polished sundae pans and waffle cones under the scooping rail.
 b.box(-.556,1.122,.742,1.803,.112,.485,steel);
 for(let i=0;i<5;i++){
  const x=-1.238+i*.339;
  b.box(x,1.181,.742,.305,.04,.439,dark);
  const flavor=[mint,pink,cream,purple,yellow][i];
  for(let j=0;j<2;j++)b.ball(x,1.198,.626+.214*j,.134,.095,.129,flavor,8)
 }
 for(const x of [-1.433,.324]){
  b.tube(x,1.187,.531,x,1.55,.795,.017,.017,steel);
  b.tube(x,1.546,.794,x,1.558,.996,.022,.022,brass)
 }
 b.tube(-1.448,1.556,.969,.336,1.556,.969,.021,.021,brass);
 for(let i=0;i<4;i++){
  const x=.507+i*.176;
  for(let j=0;j<3;j++)b.tube(x,1.089+j*.059,.741,x,1.292+j*.059,.741,.014,.078,j%2?birch:oak,8)
 }
 // Kettle and warmer, topped with takeaway popcorn on the pass.
 b.box(-.889,1.144,-.49,.96,.296,.537,cherry);
 b.box(-.889,1.934,-.49,1.037,.149,.57,cherry);
 b.box(-.889,1.851,-.49,1.01,.023,.568,brass);
 for(const x of [-1.325,-.455])for(const z of [-.71,-.265])b.tube(x,1.27,z,x,1.892,z,.022,.022,brass);
 b.tube(-.862,1.57,-.49,-.862,1.792,-.49,.148,.222,steel,10);
 b.tube(-.862,1.791,-.49,-.862,1.82,-.49,.217,.209,dark,10);
 for(let i=0;i<22;i++)b.ball(-1.25+i%8*.104,1.314+.071*sin(i*1.67),-.65+Math.floor(i/8)*.136,.079,.086,.086,i%3?cream:yellow,6);
 for(let i=0;i<3;i++)b.repeat('Popcorn cartons',.215+i*.421,1.218,-.459,0,x=>sampleModel(x,'popcorn'),1.61);
 b.repeat('Mint cone',1.339,1.189,.732,0,x=>sampleModel(x,'mint'),1.25);
 b.repeat('Strawberry cone',1.513,1.189,.732,0,x=>sampleModel(x,'berry'),1.25);
 // Sculpted ice cream hanging from the end bracket.
 for(const s of both){
  b.tube(s*1.525,1.758,.908,s*1.525,2.159,.908,.019,.132,oak,8);
  b.ball(s*1.525,2.19,.908,.162,.147,.164,s>0?mint:pink,8);
  b.ball(s*1.525,2.352,.908,.051,.047,.05,cherry,7)
 }
}
function souvenirs(b){
 for(let i=0;i<3;i++){
  const h=1.07+i*.44;
  b.box(0,h,-.622,3.105,.055,.367,birch);
  b.box(0,h+.016,-.438,3.113,.044,.03,brass);
  for(let j=0;j<5;j++){
   const x=-1.189+j*.596,bg=[navy,sea,cherry,purple][(i+j)%4];
   // Mounted postcards and tiny pennants above woven beach bags.
   if(i){
    b.box(x,h+.171,-.535,.456,.286,.036,cream);
    b.box(x,h+.173,-.513,.395,.234,.018,i===1?blue:ice);
    b.box(x,h+.094,-.499,.395,.085,.01,bg);
    b.tube(x+.112,h+.221,-.502,x+.112,h+.221,-.489,.042,.042,yellow,8);
    b.tri([x-.053,h+.125,-.49],[x-.053,h+.255,-.49],[x+.054,h+.125,-.49],cream)
   }else{
    b.torus(x,h+.266,-.607,.093,.014,rope,0,0,0,10);
    b.box(x,h+.145,-.608,.367,.224,.184,bg);
    b.box(x,h+.234,-.608,.372,.042,.196,cream);
    b.box(x,h+.126,-.507,.121,.112,.026,brass)
   }
  }
 }
 for(let j=0;j<5;j++){
  const x=.23+j*.285;
  b.tube(x,1.085,.73,x,1.144,.73,.101,.127,oak);
  b.tube(x,1.144,.73,x,1.175,.73,.121,.108,brass);
  b.ball(x,1.24,.73,.103,.118,.103,[ice,glass,sea,pink,purple][j],8);
  b.ball(x+.029,1.288,.815,.026,.028,.017,cream,6)
 }
 // Miniature hulls under full pennants, repeated in the display windows.
 for(const x of [-1.149,-.437]){
  b.tube(x,1.094,.722,x,1.793,.722,.017,.011,birch,6);
  b.tube(x,1.123,.722,x,1.26,.722,.126,.256,teak,8);
  for(const s of both)b.tri([x+s*.017,1.305,.722],[x+s*.017,1.719,.722],[x+s*.242,1.305,.722],s>0?cream:x<-.5?sea:cherry);
  b.tri([x,1.795,.722],[x,1.72,.722],[x+.132,1.76,.722],yellow)
 }
}
function kiosk(kit,p){
 const b=kit.build('Promenade • '+p.label,p.x,p.y,p.z),snack=p.kind==='snacks';
 const wall=snack?'paint:#e15161':sea,shade=snack?'fabric:#ed536b':'fabric:#158fa8',base=snack?'paint:#892940':navy;
 b.box(0,.503,0,3.447,1.003,1.828,base);
 b.box(0,1.718,-.844,3.401,1.441,.122,wall);
 for(const s of both){
  for(const d of both)post(b,1.671*s,.848*d,2.784,cream);
  b.box(s*1.699,1.765,-.42,.119,1.477,.824,wall);
  b.box(s*1.698,1.003,.388,.179,.11,1.213,birch)
 }
 b.box(0,1.023,.714,3.542,.119,.672,birch);
 b.box(0,1.021,1.051,3.567,.078,.035,brass);
 b.box(0,1.019,-.526,3.218,.063,.599,teak);
 b.caster(false);
 for(let i=-8;i<=8;i++){
  const x=i*.184;
  b.box(x,.526,.924,.173,.775,.025,i%2?wall:base);
  b.box(x,.51,-.926,.174,.766,.026,i%2?base:wall)
 }
 for(const s of both){
  b.box(0,.136,.948*s,3.316,.112,.068,cream);
  b.box(0,.877,.954*s,3.311,.048,.062,brass);
  for(let j=0;j<5;j++)b.box(s*1.773,1.323+j*.209,-.399,.054,.142,.679,cream,0,0,.206*s)
 }
 b.caster(true);
 // A rigid timber hip roof behind a pleated, scallop-edged canvas shade.
 const edge=2.826,peak=3.291,d=1.127,w=1.996;
 for(const s of both){
  b.box(0,edge-.087,s*1.081,3.965,.189,.13,base);
  b.quad([-w,edge,s*d],[w,edge,s*d],[1.184,peak,0],[-1.184,peak,0],wall);
  b.tri([s*w,edge,-d],[s*w,edge,d],[s*1.184,peak,0],base);
  b.box(s*1.896,edge-.093,0,.146,.191,2.113,cream);
  for(const t of both)b.tube(s*w,edge,t*d,s*1.184,peak,0,.042,.045,brass)
 }
 b.caster(false);
 b.tube(-1.218,peak,0,1.218,peak,0,.053,.053,brass,10);
 for(let j=0;j<15;j++){
  const x=-1.855+j*.265,m=j%2?'fabric:#fff5cc':shade;
  b.box(x,2.711,.861,.264,.048,.966,m,.318);
  b.box(x,2.503,1.319,.264,.121,.029,m);
  b.ball(x,2.451,1.319,.133,.065,.019,m,8);
  if(!(j%2))b.ball(x,2.53,1.347,.031,.031,.021,light,7)
 }
 b.box(0,2.951,1.134,2.931,.544,.128,base);
 b.sign(p.label.toUpperCase(),0,2.951,1.202,2.849,.486,snack?'#862743':'#12435d','#fff2cf');
 for(let j=-5;j<=5;j++)b.ball(j*.288,2.635,.476,.046,.051,.046,light,8);
 if(snack)treats(b);else souvenirs(b);
 b.finish()
}
export function buildAmenities(kit){
 for(const p of stands)kiosk(kit,p);
 for(const x of arbors)arbor(kit,x);
 const b=kit.build('Promenade • public amenities');
 for(const [name,list,build] of [['Cobalt viewers',viewers,viewer],['Ocean benches',seats,bench],['Sorting bins',bins,barrel],['Beach cruisers',cycles,cycleRack]])
  for(const p of list)b.repeat(name,p.x,p.y,p.z,0,build);
 b.finish()
}
