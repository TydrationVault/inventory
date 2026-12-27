// Open service bay beside the start line. Distances below are in local
// metres. +Z faces the western stairs, with the pit on the track side.
import {garage as location,parked} from './garage-layout.js';
const pi=Math.PI,tau=2*pi,sides=[-1,1];
const pine='wood:#ebaf66',oak='wood:#cb834d',cedar='wood:#975437',bark='wood:#743d2f';
const ink='paint:#18344a',teal='paint:#19717e',sea='paint:#329397',cream='paint:#fff5cf';
const orange='paint:#ff722a',gold='paint:#ffbc40',red='paint:#cd3931';
const black='metal:#202e3b',iron='metal:#47566a',steel='metal:#bdcdd5',brass='metal:#f3b455';
const rubber='rubber:#1c2834',tread='rubber:#34424f',lamp='glow:#ffe6ac';


function beam(b,x,y,X,Y,z,w,d,m){
 b.box((x+X)/2,(y+Y)/2,z,Math.hypot(X-x,Y-y),w,d,m,0,0,Math.atan2(Y-y,X-x))
}

function shoe(b){
 b.box(0,.183,0,.346,.321,.346,iron);
 b.box(0,.361,0,.337,.058,.337,brass);
 for(const y of [.742,.867,2.706]){
  b.box(0,y,0,.281,.079,.281,y===.742?orange:cream)
 }
 for(const s of sides)for(const y of [.13,.251])b.tube(0,y,s*.169,0,y,s*.176,.031,.03,steel,6)
}

function lampShade(b){
 b.tube(0,.035,0,0,.224,0,.205,.063,teal,12);
 b.tube(0,.018,0,0,.056,0,.216,.208,brass,12);
 b.tube(0,-.004,0,0,.023,0,.18,.184,lamp,12);
 b.ball(0,-.021,0,.083,.085,.083,lamp,8);
 b.tube(0,.224,0,0,.466,0,.014,.017,black,6)
}

function structure(b){
 // An offset sawtooth with a glazed clerestory. The longer plane covers
 // the empty repair bay. The short high plane covers the workbench.
 for(const s of sides){
  for(const d of sides){
   b.box(s*4.16,1.576,d*1.95,.263,3.133,.263,oak);
   b.repeat('Steel column shoes',s*4.16,0,d*1.95,0,shoe)
  }
  b.box(s*4.16,3.073,0,.238,.26,4.588,cedar);
  b.box(0,2.978,s*1.95,8.836,.237,.212,oak);
  b.box(0,2.837,s*1.95,8.85,.056,.22,cedar);
  for(const x of [-4.16,4.16])beam(b,x,2.85,x-Math.sign(x)*.82,3.428,s*1.951,.131,.112,pine)
 }
 for(const [x,y,X,Y] of [[-4.7,3.19,-.684,4.884],[-.776,4.311,4.7,3.19]]){
  const pitch=Math.atan2(Y-y,X-x);
  beam(b,x,y,X,Y,0,.138,4.658,teal);
  // Raised seams and folded drip edges give the roof a readable profile
  // above the trusses without introducing extra lights or textures.
  b.caster(false);
  for(let i=-9;i<=9;i++){
   const z=i*.244;
   beam(b,x,y+.084,X,Y+.084,z,.047,.238,i%3===0?sea:teal);
   beam(b,x,y+.116,X,Y+.116,z+.111,.044,.026,'metal:#67acaf')
  }
  for(const s of sides){
   beam(b,x,y,X,Y,s*2.337,.219,.106,orange);
   beam(b,x,y+.064,X,Y+.064,s*2.398,.056,.017,cream);
   beam(b,x,y-.118,X,Y-.118,s*1.95,.182,.166,pine);
   const yAt=u=>y-.16+Math.tan(pitch)*(u-x);
   const start=x< -1?-4.14:-.74,end=x< -1?-.74:4.14;
   for(let i=0;i<3;i++){
    const a=start+(end-start)*i/3,c=start+(end-start)*(i+1)/3;
    beam(b,a,3.028,(a+c)/2,yAt((a+c)/2),s*1.95,.114,.113,oak);
    beam(b,(a+c)/2,yAt((a+c)/2),c,3.028,s*1.95,.114,.113,oak)
   }
  }
  for(let i=1;i<5;i++){
   const t=i/5;
   b.box(x+(X-x)*t,y+(Y-y)*t-.111,0,.104,.101,4.645,cedar,0,0,pitch)
  }
  // Cast from the roof and load-bearing timbers only.
  b.caster(true);
 }
 b.box(-.744,4.533,0,.104,.591,4.617,'glass:#70c3cc');
 b.box(-.744,4.902,0,.204,.193,4.784,orange);
 for(let j=-3;j<=3;j++)b.box(-.744,4.571,j*.756,.146,.597,.076,cedar);
 b.caster(false);
 for(const s of sides){
  b.box(-.744,3.853,1.95*s,.181,1.703,.18,oak);
  b.box(s*4.673,3.141,0,.13,.159,4.663,teal);
  for(const x of [-3.586,2.933])b.repeat('Enamel workshop lamps',x,2.901,2.219*s,0,lampShade)
 }
}

function nameplate(b){
 const x=-.484,z=2.271;
 b.box(x,3.307,z,5.173,.919,.146,bark);
 b.box(x,3.307,z+.077,5.046,.821,.039,ink);
 for(const s of sides){
  const X=x+s*2.251;
  b.box(x,3.307+s*.427,z+.089,5.158,.057,.072,orange);
  b.box(X,3.282,2.097,.112,.55,.403,cedar);
  for(let j=0;j<3;j++)for(let i=0;i<3;i++)
   b.box(X+(i-1)*.162,3.307+(j-1)*.162,z+.112,.162,.162,.036,(i+j)%2?ink:cream);
  for(const y of [2.998,3.616])b.tube(X,y,z+.092,X,y,z+.132,.019,.018,brass,6)
 }
 b.sign('ATV RENTALS',x,3.307,z+.11,3.84,.687,'#182e41','#ffedac');
 // The inland face reads from the sand path as well.
 b.box(x,3.291,-2.086,3.989,.721,.131,bark);
 b.sign('ATV RENTALS',x,3.291,-2.161,3.836,.639,'#182e41','#ffedac',pi)
}

function drum(b){
 b.tube(0,.016,0,0,.865,0,.315,.315,red,14);
 for(const h of [.05,.315,.59,.852])b.tube(0,h-.021,0,0,h+.021,0,.335,.335,h>.8?steel:iron,14);
 b.tube(0,.411,0,0,.557,0,.318,.318,cream,14);
 b.tube(0,.863,0,0,.884,0,.311,.311,teal,14);
 b.tube(.14,.881,.084,.14,.907,.084,.056,.052,brass,8)
}
function wrench(b){
 b.box(0,0,0,.035,.433,.024,steel);
 b.torus(0,-.25,0,.039,.013,steel,0,0,0,10);
 b.box(0,.201,0,.084,.041,.034,steel);
 for(const s of sides)b.box(s*.045,.24,0,.027,.065,.034,steel,0,0,-.32*s);
 b.tube(0,-.25,-.083,0,-.25,.028,.013,.013,brass,5)
}
function workshop(b){
 b.caster(true);
 b.box(-1.65,1.522,-1.984,4.72,3.044,.103,bark);
 b.caster(false);
 for(let j=0;j<22;j++)b.box(-3.901+j*.214,1.509,-1.922,.209,2.968,.03,j%3?oak:pine);
 // Board-and-batten siding and louvres on the inland approach.
 for(let j=0;j<9;j++)b.box(-3.914+j*.563,1.524,-2.039,.071,2.993,.037,cedar);
 for(const s of sides){
  const x=-1.65+s*1.135;
  b.box(x,1.837,-2.057,1.78,1.159,.061,ink);
  for(let j=0;j<6;j++)b.box(x,1.396+.179*j,-2.095,1.632,.136,.052,j%2?teal:sea,-.287);
  for(const d of sides){
   b.box(x+d*.858,1.839,-2.094,.062,1.173,.087,pine);
   b.box(x,1.835+.579*d,-2.094,1.848,.068,.089,pine)
  }
  b.box(-1.654,1.455+s*1.333,-2.062,4.676,.131,.064,oak)
 }
 // Ventilated tool wall above the full-depth bench.
 b.box(-2.014,1.888,-1.829,3.517,1.402,.095,ink);
 for(const y of [1.209,2.578])b.box(-2.014,y,-1.771,3.585,.073,.162,pine);
 for(let j=0;j<7;j++)b.box(-2.014,1.349+.18*j,-1.778,3.434,.027,.022,iron);
 for(let i=0;i<6;i++)b.repeat('Combination spanners',-3.475+i*.186,2.121,-1.714,0,wrench,1.199-i*.09);
 for(let i=0;i<5;i++){
  const x=-3.433+i*.224;
  b.tube(x,1.348,-1.718,x,1.524,-1.718,.039,.032,i%2?orange:teal,6);
  b.tube(x,1.522,-1.718,x,1.68,-1.718,.011,.013,steel,5)
 }
 b.box(-2.973,1.525,-1.677,1.2,.033,.097,pine);
 for(let j=0;j<3;j++)b.torus(-.891,1.907,-1.69+j*.045,.382-j*.019,.034,orange,0,0,0,17);
 b.tube(-1.253,1.903,-1.588,-1.339,1.345,-1.546,.034,.033,orange);
 b.tube(-1.339,1.345,-1.546,-1.355,1.24,-1.514,.038,.046,brass);
 b.box(-1.887,1.897,-1.716,.074,.863,.072,pine,0,0,.18);
 b.box(-1.955,2.289,-1.708,.353,.139,.113,steel,0,0,.18);
 b.box(-1.99,.496,-1.536,3.575,.94,.70,teal);
 b.box(-1.99,.967,-1.522,3.712,.127,.791,pine);
 for(let i=0;i<4;i++)for(let j=0;j<3;j++){
  const x=-3.289+i*.865,y=.212+j*.266;
  b.box(x,y,-1.181,.822,.239,.034,ink);
  b.box(x,y+.041,-1.151,.45,.031,.027,steel)
 }
 // Rolling service chest in the open bay.
 b.box(.83,.576,.396,.931,.796,.537,red);
 b.box(.83,1,.396,.977,.082,.587,black);
 for(let j=0;j<4;j++){
  b.box(.83,.292+.182*j,.674,.875,.159,.034,orange);
  b.box(.83,.321+.182*j,.703,.716,.032,.025,steel)
 }
 for(const s of sides)for(const d of sides)
  b.tube(.83+s*.349,.121,.391+d*.209,.83+s*.349,.121,.391+d*.146,.095,.095,rubber);
 for(const x of [-3.594,-2.884])b.repeat('Workshop drums',x,0,.654,0,drum)
}

function floor(b){
 // Flush boards on the checkout side. The service lane uses a ribbed
 // mat, a narrow brass threshold and two lines of enamel bay markings.
 b.caster(false);
 for(let j=0;j<17;j++){
  const z=-1.969+j*.242;
  b.box(-1.659,.009,z,5.228,.019,.238,[pine,oak,pine,cedar][j%4])
 }
 b.box(2.612,.009,-.032,3.29,.019,4.102,iron);
 for(let j=0;j<15;j++)b.box(2.612,.019,-1.879+j*.268,3.263,.005,.043,tread);
 for(const x of [1.152,4.017])for(let j=0;j<8;j++)
  b.box(x,.026,-1.821+j*.486,.114,.006,.383,gold);
 b.box(-.006,.014,2.027,8.526,.024,.063,brass)
}

function counter(b){
 b.box(-.5,.508,1.408,2.462,.944,.67,bark);
 for(let j=0;j<15;j++)b.box(-1.62+.16*j,.515,1.75,.151,.838,.044,j%3?teal:sea);
 for(const y of [.122,.887])b.box(-.5,y,1.757,2.527,.089,.066,oak);
 b.box(-.5,.989,1.41,2.6,.111,.78,pine);
 b.box(-.5,.962,1.784,2.541,.041,.027,brass);
 // Point out of the open east bay into the striped pit lane.
 for(let i=0;i<3;i++)for(const s of sides){
  const x=-.84+.275*i;
  beam(b,x,.512,x-.199,.512+s*.206,1.782,.085,.022,i===1?cream:gold)
 }
 // Card reader, stacked waivers and an off-road helmet with a sun peak.
 b.box(.371,1.087,1.388,.251,.08,.281,black);
 b.box(.371,1.183,1.384,.264,.243,.062,iron,-.524);
 b.box(.371,1.205,1.408,.214,.152,.021,'glass:#7bcadb',-.524);
 for(let j=0;j<3;j++)b.box(-.653,1.061+.013*j,1.443,.421,.012,.302,cream,0,j*.09);
 b.tube(-.741,1.102,1.483,-.493,1.102,1.355,.011,.011,ink,6);
 b.ball(-1.29,1.223,1.345,.206,.202,.229,orange,12);
 b.ball(-1.29,1.243,1.432,.214,.102,.179,'glass:#254c61',10);
 b.box(-1.29,1.353,1.477,.381,.035,.262,cream,-.065);
 b.box(-1.29,1.123,1.534,.234,.082,.131,orange);
 for(let i=-2;i<=2;i++)b.box(-1.29+i*.039,1.122,1.604,.018,.047,.013,black)
}

function wheel(b){
 const hub=(x,X,r,R,m,n=12)=>b.tube(x,0,0,X,0,0,r,R,m,n);
 hub(-.112,.112,.27,.27,rubber,16);
 hub(.11,.136,.255,.219,tread,14);
 for(let j=0;j<13;j++){
  const a=j*tau/13;
  b.box(0,.282*Math.cos(a),.282*Math.sin(a),.254,.045,.073,tread,a,.197)
 }
 hub(.134,.145,.175,.165,steel);
 hub(.143,.151,.137,.128,black);
 hub(.149,.172,.066,.06,brass,8);
 for(let i=0;i<5;i++){
  const a=i*tau/5;
  b.box(.154,.091*Math.cos(a),.091*Math.sin(a),.017,.098,.038,steel,a+.136)
 }
}
function carrier(b){
 for(const s of sides){
  b.tube(.342*s,0,-.183,.342*s,0,.183,.018,.018,black,6);
  b.tube(-.342,0,.183*s,.342,0,.183*s,.018,.018,black,6);
  for(const d of sides)b.tube(.257*s,-.148,.137*d,.28*s,0,.137*d,.024,.02,iron,5)
 }
 for(let i=-2;i<=2;i++)b.tube(.111*i,0,-.18,.111*i,0,.18,.014,.014,steel,5)
}
function fender(b){
 const rows=[[-.361,.526],[-.298,.668],[-.182,.739],[0,.774],[.182,.739],[.298,.668],[.361,.526]];
 const section=([z,h])=>[[-.211,h-.071,z],[-.211,h,z],[.099,h+.006,z],[.181,h-.026,z],
   [.195,h-.061,z],[.201,h-.082,z],[.201,h-.112,z]];
 let a=section(rows[0]);
 const colors=[ink,orange,orange,gold,cream,rubber,rubber];
 for(let i=1;i<rows.length;i++){
  const c=section(rows[i]);
  for(let j=0;j<7;j++){
   const k=(j+1)%7;
   b.quad(a[j],a[k],c[k],c[j],colors[j])
  }
  a=c
 }
}
function body(b){
 const profile=[[-1.013,.25,.565],[-.743,.295,.675],[-.307,.191,.571],[.111,.163,.536],
  [.418,.234,.741],[.735,.276,.762],[.932,.241,.677],[1.004,.18,.563]];
 const section=([z,w,h])=>[[-w*.61,.299,z],[-w,h-.111,z],[-w,h-.078,z],[0,h,z],[w,h-.078,z],[w,h-.111,z],[w*.61,.299,z]];
 const colors=[ink,cream,orange,orange,cream,ink,black];
 const rows=profile.map(section);
 for(let i=1;i<rows.length;i++){
  const a=rows[i-1],c=rows[i];
  for(let j=0;j<7;j++){
   const k=(j+1)%7;
   b.quad(a[j],a[k],c[k],c[j],colors[j])
  }
 }
 for(const r of [rows[0],rows[rows.length-1]])
  for(let j=1;j<6;j++)b.tri(r[0],r[j],r[j+1],ink);
 b.box(0,.617,-.081,.325,.157,.756,orange);
 b.ball(0,.698,-.08,.194,.078,.463,rubber,12);
 b.tube(0,.567,.539,0,1.041,.522,.073,.04,iron,8);
 b.tube(-.381,1.05,.522,.381,1.05,.522,.02,.02,steel);
 b.ball(0,1.045,.522,.117,.063,.091,orange,8);
 for(const s of sides){
  b.tube(s*.226,1.05,.522,s*.397,1.05,.522,.042,.038,rubber,8);
  b.tube(s*.209,1.046,.547,s*.354,1.019,.591,.012,.009,steel,5);
  b.box(s*.31,.259,.056,.257,.062,.612,tread);
  b.tube(s*.414,.276,-.243,s*.414,.276,.346,.024,.024,steel);
  for(let i=0;i<5;i++)b.box(s*.163,.399+i*.033,.034,.129,.015,.256,steel);
  b.tube(s*.289,.679,.813,s*.289,.679,.984,.082,.088,black,10);
  b.tube(s*.289,.679,.982,s*.289,.679,1.001,.078,.074,steel,10);
  b.tube(s*.289,.679,1,s*.289,.679,1.012,.064,.059,lamp,10);
  b.tube(s*.392,.423,.978,s*.255,.656,.816,.032,.03,iron);
  b.box(s*.177,.547,-1.018,.145,.057,.022,red);
  for(const end of sides){
   b.tube(s*.172,.612,.745*end,s*.342,.306,.628*end,.044,.041,brass,6);
   b.tube(0,.329,end*.635,s*.398,.31,end*.635,.033,.033,steel,6)
  }
 }
 b.tube(-.409,.426,.978,.409,.426,.978,.045,.045,steel);
 b.box(0,.531,1.005,.379,.138,.018,rubber);
 for(let i=-2;i<=2;i++)b.box(.065*i,.53,1.018,.018,.11,.014,steel)
}
function display(b){
 // Shared rim and tread geometry for both forecourt machines and spares.
 for(const [x,z] of parked){
  b.repeat('Parked rental ATVs',x,0,z,0,body);
  for(const s of sides){
   b.repeat('Front and rear carriers',x,.826,z+s*.731,0,carrier);
   for(const d of sides){
    const yaw=d<0?pi:0;
    b.repeat('Trail wheels',x+d*.445,.305,z+s*.635,yaw,wheel);
    b.repeat('Arched mudguards',x+d*.421,0,z+s*.635,yaw,fender)
   }
  }
 }
 for(const s of sides){
  const x=2.5+s*1.238;
  b.box(x,.806,-1.691,.108,1.61,.112,iron);
  b.box(x,.066,-1.555,.163,.121,.783,steel);
  b.box(2.5,.626+s*.364,-1.699,2.661,.092,.093,teal)
 }
 for(let j=-1;j<=1;j++){
  b.repeat('Trail wheels',2.5+j*.796,.68,-1.494,-pi/2,wheel,1.213);
  b.tube(2.5+j*.796,.68,-1.716,2.5+j*.796,.68,-1.46,.056,.053,brass)
 }
 b.box(2.5,1.266,-1.553,2.645,.083,.664,pine);
 for(let i=0;i<5;i++){
  const x=1.678+.407*i;
  b.box(x,1.432,-1.545,.246,.247,.247,i%2?teal:orange);
  b.box(x,1.449,-1.406,.171,.076,.024,cream);
  b.tube(x+.052,1.549,-1.544,x+.052,1.619,-1.544,.047,.046,black)
 }
}

// The live rental faces the entry spur. Keep a clear walking aisle
// between the three forecourt machines, then guide riders out to the right.
function apron(b){
 function bay(k){
  k.box(0,.007,0,1.73,.022,2.615,iron);
  for(const s of sides){
   k.box(s*.813,.019,0,.072,.012,2.553,cream);
   k.box(s*.447,.019,0,.405,.011,2.59,rubber);
   for(let j=0;j<10;j++)k.box(s*.447,.026,j*.225-1.018,.383,.007,.046,tread,0,.207*s);
   for(let j=-4;j<=4;j++)k.box(j*.174,.022,s*1.202,.17,.013,.165,j%2?cream:orange)
  }
 }
 for(const [x,z] of parked)b.repeat('Workshop • striped parking mats',x,0,z,0,bay);
 for(const s of sides)for(let j=0;j<4;j++){
  const x=4.44+.59*j;
  b.box(x,.041,2.475+s*.96,.477,.017,.112,j%2?cream:gold);
  b.box(x,.034,2.475+s*.96,.587,.014,.148,iron)
 }
 // Chevron paint lies flush with the sand. Stay outside the space
 // between the service counter and the two front pillars.
 function paint(k){
  const p=(x,z,h)=>[x,h,z];
  for(const s of sides)for(const [w,a,r,h,m] of [[.38,.17,.095,.016,ink],[.315,.126,.081,.022,gold]])
   k.quad(p(.12+a,0,h),p(.12-a,0,h),p(-.14-r,s*w,h),p(-.14+r,s*w,h),m)
 }
 for(const [x,z,yaw] of [[.89,2.785,0],[1.49,2.785,0],[2.15,2.73,.06],[2.84,2.68,.06],[3.52,2.59,.09],[4.24,2.51,.08]])
  b.repeat('Workshop • pickup directions',x,.044,z,yaw,paint);
 for(let j=0;j<4;j++){
  const z=2.475+(j-1.5)*.35;
  for(const s of sides)b.box(6+s*.663,.044,z,.278,.017,.093,cream)
 }
}

export function buildGarage(kit){
 const b=kit.build('ATV Rentals',location.x,0,location.z);
 floor(b);b.caster(true);structure(b);nameplate(b);workshop(b);counter(b);display(b);apron(b);
 const garage=b.finish();
 garage.rotation.y=location.yaw;
 return garage
}
