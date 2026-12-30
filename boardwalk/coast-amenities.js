// Shore Street • service windows face the pedestrian lane. The blue viewers,
// seats and cruisers share geometry across the full length of the front.
import {stands,arbors,seats,bins,cycles,scopes23} from './amenity-layout.js';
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
  b.ball(0,.119,0,.074,.073,.074,flavor==='berry'?pink:flavor==='mint'?mint:cream,9);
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
function fascia(b,p,y,z,w,paint,bg){
 b.caster(false);
 b.box(0,y,z,w+.18,w/4+.16,.116,teak);
 b.box(0,y,z+.036,w+.113,w/4+.102,.096,brass);
 b.box(0,y,z+.078,w+.049,w/4+.048,.06,paint);
 b.sign(p.label.toUpperCase(),0,y,z+.11,w,w/4,bg,'#fff5d9');
 for(const s of both)for(const t of both)b.ball((w/2+.055)*s,y+t*(w/8+.046),z+.086,.018,.018,.014,steel,7)
}
function stool(b){
 b.caster(false);
 b.tube(0,0,0,0,.057,0,.205,.194,dark,16);
 b.tube(0,.057,0,0,.692,0,.061,.044,steel,10);
 b.torus(0,.24,0,.158,.019,brass,pi/2,0,0,14);
 for(const s of both)b.tube(0,.24,0,.16*s,.24,0,.013,.013,steel);
 b.tube(0,.655,0,0,.716,0,.225,.253,brass,16);
 b.ball(0,.732,0,.259,.085,.259,'fabric:#da3459',14)
}
function parlor(b,p){
 const jam='paint:#a42b4e',berry='paint:#ec5366',linen='fabric:#fff6d2',stripe='fabric:#e55368';
 // Racetrack-shaped diner cabinet with a metal footrail and an L return.
 for(const [h,t,r,m] of [[.082,.163,.772,jam],[.535,.757,.75,berry],[.212,.05,.768,cream],[.857,.061,.766,cream],[.97,.125,.795,brass],[1.035,.105,.827,cream]]){
  b.box(0,h,.207,2.156,t,2*r,m);
  for(const s of both)b.tube(1.078*s,h-t/2,.207,1.078*s,h+t/2,.207,r,r,m,22)
 }
 for(const s of both){
  b.box(s*1.49,1.782,-.792,.15,1.48,.143,jam);
  b.tube(s*1.665,1.06,.565,s*1.665,2.687,.565,.056,.058,brass,12);
  b.tube(s*1.665,1.842,.565,s*1.525,1.842,.906,.032,.032,brass);
  b.torus(s*1.525,1.856,.908,.065,.019,brass,pi/2,0,0,12)
 }
 b.box(0,.495,-.745,3.012,.99,.432,jam);
 b.box(0,1.004,-.537,3.21,.075,.785,cream);
 b.box(-1.561,.532,1.112,.488,1.015,1.143,jam);
 b.box(-1.561,1.023,1.131,.648,.123,1.281,cream);
 b.box(-1.561,.928,1.131,.628,.067,1.249,brass);
 for(const [x,z] of [[-2.28,.355],[-2.28,1.33],[1.381,1.473]])b.repeat('Soda fountain stools',x,0,z,0,stool);
 b.caster(false);
 for(let j=-5;j<=5;j++)b.box(j*.176,.519,.962,.109,.457,.016,j%2?jam:pink);
 // Curved scalloped sunshade and rolled, illuminated eaves.
 b.caster(true);
 for(let i=0;i<36;i++){
  const a=i*pi/18,c=a+pi/18,u=(a+c)/2,m=i%2?linen:stripe;
  const at=(v,r,h)=>[2.18*r*sin(v),h,.071+1.34*r*cos(v)];
  b.quad(at(a,1,2.601),at(c,1,2.601),at(c,.695,3.036),at(a,.695,3.036),m);
  b.tri(at(a,.695,3.036),at(c,.695,3.036),[0,3.201,.071],jam);
  b.caster(false);
  b.quad(at(a,1,2.468),at(c,1,2.468),at(c,1,2.601),at(a,1,2.601),m);
  b.tri(at(a,1,2.47),at(u,1,2.367),at(c,1,2.47),m);
  b.tube(...at(a,1,2.602),...at(c,1,2.602),.024,.024,cream);
  if(i%2)b.ball(...at(a,.965,2.438),.041,.041,.041,light,7);
  b.caster(true)
 }
 b.caster(false);
 // A waffle cone with intersecting diagonal ridges crowns the canopy.
 b.tube(0,3.171,.066,0,3.987,.066,.094,.377,oak,22);
 for(let i=0;i<12;i++)for(const s of both){
  const pt=t=>[(.095+.284*t)*sin(i*pi/6+s*t*1.58),3.171+.814*t,.066+(.095+.284*t)*cos(i*pi/6+s*t*1.58)];
  for(let j=0;j<5;j++)b.tube(...pt(j/5),...pt((j+1)/5),.014,.015,birch,5)
 }
 b.ball(0,4.109,.066,.43,.367,.43,pink,16);
 b.ball(-.083,4.384,.08,.321,.277,.309,cream,14);
 b.ball(-.128,4.676,.095,.109,.101,.105,cherry,10);
 b.tube(-.12,4.73,.1,-.039,4.931,.06,.017,.01,sea);
 // Chalk specials board sits within the curved counter return.
 b.box(.069,.54,.995,1.321,.538,.05,birch);
 b.box(.069,.54,1.027,1.25,.476,.032,dark);
 b.sign('CONES  •  5 TICKETS',.069,.54,1.047,1.211,.303,'#14343b','#ffeecc');
 treats(b);
 fascia(b,p,2.915,1.37,2.551,jam,'#9f2248');
 // Separate shade over the stool bay, offset to the street side.
 b.tube(-3.669,0,0,-3.669,2.956,0,.05,.043,oak);
 b.tube(-3.669,0,0,-3.669,.115,0,.272,.213,steel,14);
 for(let i=0;i<14;i++){
  const v=a=>[-3.669+1.184*sin(a),2.469,1.184*cos(a)];
  b.tri(v(i*pi/7),v((i+1)*pi/7),[-3.669,2.956,0],i%2?linen:'fabric:#16a9a0');
  b.tube(-3.669,2.835,0,...v(i*pi/7),.019,.014,birch,5)
 }
}
function basket(b){
 b.caster(false);
 b.tube(0,0,0,0,.211,0,.136,.222,oak,12);
 for(let j=1;j<=4;j++)b.torus(0,.055*j,0,.139+.021*j,.015,rope,pi/2,0,0,12);
 for(let j=0;j<6;j++){
  const a=j*pi/3,x=.11*sin(a),z=.11*cos(a);
  for(let k=-2;k<=2;k++)b.tube(x,.215,z,x+.094*sin(a+.31*k),.31-.009*k*k,z+.094*cos(a+.31*k),.009,.031,j%2?cream:pink,5)
 }
}
function pavilion(b,p){
 const verdigris='metal:#267b7e';
 // Four turned columns carry an airy, open-gable timber trellis.
 for(const s of both){
  for(const t of both){
   const x=s*1.743,z=t*.901;
   post(b,x,z,2.778,oak);
   b.tube(x,2.117,z,x-s*.561,2.684,z,.077,.069,teak,7);
   for(let j=0;j<4;j++)b.torus(x,.309+.045*j,z,.111,.025,rope,pi/2,0,0,10);
   b.tube(x,2.419,z,x,2.529,z,.148,.129,verdigris,8)
  }
  b.box(0,2.714,s*.901,4.247,.187,.174,teak);
  b.box(s*1.734,2.821,0,.148,.148,2.484,oak);
  b.box(1.484*s,1.27,-.782,.081,2.537,.121,teak);
  b.box(.793*s,1.032,.719,1.524,.114,.571,birch,0,.062*s);
  for(const x of [.257,1.349]){
   b.box(x*s,.501,.721,.09,1.002,.414,teak);
   b.box(x*s,.157,.721,.13,.082,.51,verdigris)
  }
  const x=s*2.075;
  b.box(x,.833,.084,.627,.09,1.536,oak,0,s*.279);
  for(const z of [-.414,.582]){
   b.box(x+(z-.084)*s*.277,.418,z,.382,.806,.139,teak,0,s*.279);
   b.repeat('Woven shell baskets',x+(z-.084)*s*.277,.88,z,0,basket)
  }
 }
 b.box(0,3.427,0,4.384,.191,.172,sea);
 for(let i=-5;i<=5;i++){
  const x=.422*i;
  for(const s of both)b.box(x,3.13,s*.652,.095,.117,1.498,oak,s*.449);
  b.box(x,2.799,0,.104,.094,2.842,birch)
 }
 b.caster(false);
 for(const s of both){
  for(let i=1;i<=3;i++)b.box(0,3.506-i*.169,s*.342*i,4.355,.054,.125,sea,s*.449);
  for(let j=0;j<10;j++){
   const pos=f=>[s*1.75,1.313-.183*sin(f*pi),-.914+f*1.834];
   b.tube(...pos(j/10),...pos((j+1)/10),.031,.031,rope,6)
  }
  // Wind chimes, shell drops and gull-wing brackets.
  const x=s*1.414;
  b.tube(x,2.802,1.029,x,2.392,1.029,.013,.013,rope);
  b.tube(x,2.379,1.029,x,2.416,1.029,.17,.152,brass,12);
  for(let j=-2;j<=2;j++){
   const end=1.84+.047*(j+2),u=x+j*.064;
   b.tube(u,2.402,1.029,u,2.29,1.029,.009,.009,rope,5);
   b.tube(u,2.291,1.029,u,end,1.029,.02,.021,j%2?brass:steel,7);
   b.ball(u,end-.054,1.029,.032,.039,.029,j%2?sea:cream,6)
  }
  b.tube(s*.906,2.821,.977,s*.906,3.133,1.44,.039,.039,brass)
 }
 souvenirs(b);
 fascia(b,p,3.076,1.402,2.438,verdigris,'#115067')
}
function kiosk(kit,p){
 const b=kit.build('Promenade • '+p.label,p.x,p.y,p.z);
 if(p.kind==='snacks')parlor(b,p);else pavilion(b,p);
 b.finish()
}
export function buildAmenities(kit){
 for(const p of stands)kiosk(kit,p);
 for(const x of arbors)arbor(kit,x);
 const b=kit.build('Promenade • public amenities');
 for(const [name,list,build] of [['Cobalt viewers',scopes23,viewer],['Ocean benches',seats,bench],['Sorting bins',bins,barrel],['Beach cruisers',cycles,cycleRack]])
  for(const p of list)b.repeat(name,p.x,p.y,p.z,p.angle,build);
 const group=b.finish();
 // Instance order follows scopes23. The prompt verifies the live instance
 // transform instead of trusting a global coordinate after leaving a world.
 return group.getObjectByName('Cobalt viewers')
}
