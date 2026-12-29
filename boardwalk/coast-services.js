import * as T from './three.js?v=18a1fb25';
import {vehicleBody} from './coast-vehicles.js';
import {buildGarage} from './coast-garage.js';
import {marinaOrigin,wharfRailLines} from './public-rails.js';

// The harbormaster office is set into an L, with the wider gable towards
// the beach and the projecting service wing looking east down the slips.
// Dimensions below are local to marinaOrigin. Heights are above sea level.
const pi=Math.PI,tau=2*pi,sides=[-1,1],floor=.86;
const navy='paint:#113851',blue='paint:#1d678b',sea='paint:#18888c',teal='paint:#46adac';
const ivory='paint:#fff3d5',cream='wood:#ffeac4',gold='paint:#f5b746',coral='paint:#df4e33';
const pine='wood:#edb370',oak='wood:#d39258',cedar='wood:#954d2d',walnut='wood:#663824';
const bronze='metal:#b87739',brass='metal:#f5bd5d',steel='metal:#3b5967',rope='rope:#f2c889';
const bulb='glow:#ffd783',glass='glass:#508da3';

function lantern(b){
 b.box(0,0,0,.19,.294,.175,bulb);
 for(const i of sides)for(const j of sides)b.box(i*.094,.006,j*.086,.02,.308,.02,navy);
 b.box(0,-.16,0,.243,.051,.231,brass);
 b.box(0,.168,0,.268,.052,.264,navy);
 b.tube(0,.192,0,0,.298,0,.137,.044,brass,6);
 b.box(0,.359,0,.051,.14,.051,navy);
 b.box(0,.434,0,.126,.051,.138,brass)
}

function lifeRing(b){
 // Four white wraps follow the tube, rather than floating blocks.
 const x=0,y=0,z=0,r=.263,t=.071;
 b.torus(x,y,z,r,t,'rubber:#ff5735',0,0,0,16);
 const at=(a,v)=>[x+(r+t*1.047*Math.cos(v))*Math.cos(a),
                   y+(r+t*1.047*Math.cos(v))*Math.sin(a),z+t*1.047*Math.sin(v)];
 for(let i=0;i<4;i++){
  const a=i*pi/2+pi/4;
  for(let j=0;j<4;j++){
   const l=pi*j/4,h=l+pi/4;
   b.quad(at(a-.197,l),at(a+.197,l),at(a+.197,h),at(a-.197,h),'fabric:#fff6d8')
  }
  const p=a+pi/4;
  b.box(x+.31*Math.cos(p),y+.31*Math.sin(p),z-.069,.061,.061,.15,brass)
 }
}

// Uprights mount on the outside of the deck. Keep every inch of the
// narrow landward path clear. The only break in the rail is the gangway.
function bollard(b){
 b.tube(0,-.44,0,0,.965,0,.092,.079,cedar,8);
 b.tube(0,.868,0,0,.989,0,.105,.109,navy,8);
 b.tube(0,.981,0,0,1.015,0,.114,.114,brass,8);
 b.tube(0,1.011,0,0,1.04,0,.078,.067,bulb,8);
 for(const h of [.297,.689])b.tube(0,h,0,0,h+.099,0,.101,.101,rope,8)
}
function cable(b){
 b.box(.5,.988,0,1.025,.1,.158,pine);
 for(let i=0;i<4;i++){
  const h=t=>.34-.117*Math.sin(pi*t/4);
  b.tube(i/4,h(i),0,(i+1)/4,h(i+1),0,.024,.024,rope,5)
 }
}
function wharf(b){
 const l=-4.7,r=4.8,z=-3.65,Z=4.35;
 // Tidal piles under the beams. The cap overlaps the bearer so that no
 // daylight shows through the stringer at water level.
 b.caster(true);
 b.box(.05,.617,.35,9.5,.315,8,walnut);

 for(const x of [-4.473,-1.75,1.72,4.562]){
  b.box(x,.365,.35,.338,.218,7.96,cedar);
  for(const v of [-3.399,.346,4.097]){
   b.box(x,-.639,v,.334,1.995,.334,cedar);
   b.caster(false);
   b.box(x,.197,v,.429,.186,.429,steel);
   b.box(x,.097,v,.421,.048,.421,brass);
   b.caster(true)
  }
 }
 b.caster(false);
 const stains=[oak,'wood:#d59b60','wood:#c98e59','wood:#e1a668','wood:#dd995e'];
 for(let i=0;i<25;i++){
  const a=z+(i+.5)*.32;
  const splice=(i*11%13)*.177-1.146;
  for(const [left,right] of [[l,splice],[splice,r]]){
   b.box((left+right)/2,.813,a,right-left-.011,.094,.311,stains[(i+(left===l?0:3))%5])
  }
 }

 for(const s of sides){
  b.box(.05,.591,.35+s*3.997,9.5,.151,.065,navy);
  b.box(.05,.714,.35+s*3.996,9.5,.057,.068,pine);
  b.box(.05+s*4.749,.59,.35,.053,.147,8,navy)
 }
 const ends=new Set();
 function line(x,a,X,A,n){
  const dx=(X-x)/n,dz=(A-a)/n,yaw=-Math.atan2(dz,dx);
  for(let i=0;i<=n;i++){
   const px=x+dx*i,pz=a+dz*i,k=px.toFixed(3)+','+pz.toFixed(3);
   if(!ends.has(k)){
    ends.add(k);b.repeat('Harbour bollards',px,floor,pz,0,bollard)
   }
   if(i<n)b.repeat('Wharf handrails',px,floor,pz,yaw,cable,[Math.hypot(dx,dz),1,1])
  }
 }
 for(const run of wharfRailLines)line(...run)
}

// Six-pane sashes on the landward, seaward and track sides. Local +Z
// faces the viewer.
function sash(b){
 b.box(0,0,-.05,1.008,1.312,.1,navy);
 b.box(0,0,.003,.919,1.199,.03,glass);
 for(const s of sides){
  b.box(.482*s,0,.024,.078,1.331,.077,ivory);
  b.box(0,.626*s,.024,.944,.084,.066,ivory);
  b.box(0,.226*s,.044,.903,.027,.022,ivory)
 }
 b.box(0,0,.044,.031,1.178,.021,ivory);
 b.box(0,.707,.011,1.145,.085,.119,navy);
 b.box(0,-.704,.011,1.156,.087,.13,oak);
 b.box(0,-.657,.016,1.18,.028,.122,pine);
 for(const s of sides)b.box(s*.393,-.759,.011,.088,.071,.088,navy)
}
function porthole(b){
 b.tube(0,0,-.034,0,0,.003,.281,.292,navy,16);
 b.tube(0,0,.002,0,0,.034,.276,.261,brass,16);
 b.tube(0,0,.034,0,0,.047,.201,.201,'glass:#264a68',16);
 for(let j=0;j<8;j++)b.box(.235*Math.cos(j*pi/4),.235*Math.sin(j*pi/4),.039,.021,.021,.012,bronze)
}
function stormDoor(b){
 b.box(0,1.139,-.05,1.092,2.286,.104,navy);
 for(let j=0;j<6;j++)b.box((j-2.5)*.142,1.091,.011,.136,2.074,.054,sea);
 for(const s of sides)b.box(s*.48,1.154,.034,.097,2.306,.081,ivory);
 b.box(0,2.287,.041,1.15,.107,.123,ivory);
 b.box(0,.128,.049,.852,.137,.031,brass);
 b.box(.33,1.043,.059,.071,.234,.046,bronze);
 b.box(.287,1.064,.085,.144,.036,.038,brass);
 b.tube(0,1.683,.04,0,1.683,.085,.236,.236,brass,16);
 b.tube(0,1.683,.085,0,1.683,.091,.181,.181,'glass:#173c53',16);
 for(const y of [.515,2.006])b.box(-.401,y,.055,.199,.06,.043,navy)
}

function shell(b){
 // Main body [-71.48,-67.76] × [56.23,61.07]. Boarded walls are inset
 // so the shallow exterior mouldings stay inside the collision outline.
 b.caster(true);
 b.box(-1.32,2.391,0,3.482,3.062,4.586,navy);
 for(const z of [-.471,1.971])b.box(1.232,2.216,z,1.73,2.712,.132,navy);
 b.box(1.219,1.351,.75,1.708,.972,2.485,navy);
 b.caster(false);
 function clapboard(x,z,w,len,angle,h,rows,wing=false){
  const step=h/rows;
  for(let i=0;i<rows;i++){
   const d=i<4?i%2?blue:navy:i===4?teal:wing?i%3?sea:'paint:#208b90':i%3?cream:'wood:#f4d7aa';
   b.box(x,floor+step*(i+.5),z,w,step+.005,len,d,angle[0],0,angle[1])
  }
 }
 for(const s of sides){
  clapboard(-1.32,2.327*s,3.5,.058,[-s*.055,0],3.005,17);
  clapboard(1.236,.75+s*1.295,1.679,.052,[-s*.054,0],2.692,15,true);
  clapboard(-1.32+1.773*s,0,.051,4.701,[0,s*.054],3.013,17);
  b.box(-1.32,1.624,s*2.357,3.501,.067,.063,ivory);
  b.box(-1.32+s*1.787,1.624,0,.061,.067,4.72,ivory);
  for(const t of sides){
   const x=-1.32+s*1.787,z=t*2.346;
   b.box(x,2.391,z,.145,3.062,.143,ivory);
   b.box(x,1.123,z,.151,.521,.148,blue);
   b.box(x,1.379,z,.154,.059,.15,brass)
  }
 }
 // West windows look towards the ATV course. A ship's bell hangs by
 // the recessed side door, where the veranda turns round the corner.
 for(const z of [-1.506,.001,1.497])b.repeat('Marina sash',-3.132,2.493,z,-pi/2,sash);
 for(const s of sides)b.repeat('Marina sash',-1.32+1.083*s,2.49,-2.366,pi,sash,[.886,1,1]);
 b.repeat('Marina doors',-1.32,floor,-2.367,pi,stormDoor);
 b.repeat('Marina doors',.511,floor,-1.504,pi/2,stormDoor);
 for(const s of sides)b.repeat('Marina sash',-1.32+.934*s,2.446,2.366,0,sash);
 b.repeat('Marina portlights',1.316,2.721,-.577,pi,porthole);
 b.repeat('Marina portlights',1.316,2.721,2.077,0,porthole);
 for(const s of sides){
  const a=.75+1.275*s;
  b.box(2.048,2.212,a,.146,2.704,.159,ivory);
  b.box(1.218,1.634,.75+1.331*s,1.75,.07,.038,ivory);
  b.repeat('Marina life ring',1.296,2.004,.75+1.382*s,s<0?pi:0,lifeRing)
 }
 b.repeat('Marina life ring',-1.32,2.181,2.347,0,lifeRing);
 b.tube(.546,3.274,-.883,.946,3.274,-.883,.038,.038,bronze);
 b.tube(.83,3.074,-.883,.83,3.26,-.883,.12,.057,brass,10);
 b.tube(.83,3.055,-.883,.83,3.088,-.883,.139,.139,bronze,10);
 b.tube(.83,2.944,-.883,.83,3.059,-.883,.02,.02,rope,5)
}

function roof(b){
 // Two perpendicular shingle roofs. The projecting wing runs underneath
 // the high roof so the tiles meet along the two real valley lines.
 const slate=['shingle:#1a5b73','shingle:#256879','shingle:#265e71'];
 function gable(X,Z,rise,run,edge,north,south,wing=false){
  const angle=Math.atan2(rise,run),L=Math.hypot(rise,run),top=edge+rise;
  const pos=(u,y,v)=>wing?[X+v,y,Z+u]:[X+u,y,Z+v];
  const beam=(u,y,v,w,h,d,m,a=0)=>{
   if(wing)b.box(X+v,y,Z+u,d,h,w,m,a);
   else b.box(X+u,y,Z+v,w,h,d,m,0,0,-a)
  };
  const end=(north+south)/2,len=south-north;
  b.caster(true);
  for(const s of sides)beam(s*run*.5,edge+rise*.5,end,L,.117,len,navy,s*angle);
  b.caster(false);
  for(const s of sides){
   // Staggered slate courses with a raised lip and narrow shadow below.
   const rows=wing?4:6,step=run/rows;
   for(let j=0;j<rows;j++){
    const a=j*step*s,c=(j+1)*step*s,h=top-rise*j/rows+.071,H=top-rise*(j+1)/rows+.107;
    const n=wing?4:8,span=len/n;
    for(let i=0;i<=n;i++){
     const shift=(i-.5*(j%2))*span;
     const z0=Math.max(north,north+shift+.004),z1=Math.min(south,north+shift+span-.004);
     if(z1<=z0)continue;
     b.quad(pos(a,h,z0),pos(a,h,z1),pos(c,H,z1),pos(c,H,z0),slate[(i+2*j)%3]);
     b.quad(pos(c,H,z0),pos(c,H,z1),pos(c,H-.047,z1),pos(c,H-.047,z0),navy)
    }
   }
   const board=(a,c)=>{
    beam(s*run,edge,(a+c)/2,.098,.146,c-a,ivory);
    beam(s*run,edge-.057,(a+c)/2,.116,.053,c-a,blue)
   };
   if(!wing&&s===1){board(north,-.546);board(2.082,south)}
   else board(north,south);
   // Exposed tails return from the drip edge to the wall plate.
   for(let i=0;i<(wing?4:8);i++){
    const v=north+.14+i*(len-.28)/(wing?3:7);
    if(!wing&&s===1&&v>-.62&&v<2.11)continue;
    beam(s*(run-.366),edge+.366*rise/run-.131,v,.816,.105,.093,oak,s*angle)
   }
  }
  beam(0,top+.087,end,.19,.087,len+.063,sea);
  for(const side of wing?[1]:sides){
   const v=side===1?south:north;
   const back=wing?2.084:side*2.348;
   const foot=wing?1.352:1.835,low=top-foot*rise/run;
   b.tri(pos(-foot,low-.051,back),pos(foot,low-.051,back),pos(0,top,back),blue);
   if(!wing){
    beam(0,low+.022,back,3.655,.096,.112,ivory);
    b.repeat('Marina portlights',X,low+.381,back+side*.039,side>0?0:pi,porthole);
    for(const d of sides)beam(.719*d,low+.315,back+side*.048,.757,.068,.076,sea,-d*.885)
   }
   for(const d of sides){
    beam(d*run/2,edge+rise/2+.027,v,L+.038,.172,.104,ivory,d*angle);
    beam(d*run/2,edge+rise/2+.11,v,L+.044,.044,.128,sea,d*angle);
    beam(d*run/2,edge+rise/2-.049,v+side*(wing?.042:.054),L,.043,.047,navy,d*angle)
   }
  }
 }
 gable(-1.32,0,1.376,2.259,3.693,-2.744,2.744);
 gable(0,.75,.926,1.626,3.407,-.355,2.554,true);
 // Louvered cupola with a hipped cap, copper seams and finial.
 const X=-1.32,Z=-.267;
 b.box(X,4.977,Z,.847,.386,.884,navy);
 b.box(X,5.104,Z,.913,.096,.953,cream);
 b.box(X,5.316,Z,.721,.372,.704,navy);
 for(const s of sides){
  for(const t of sides)b.box(X+s*.364,5.326,Z+t*.36,.085,.401,.094,ivory);
  for(let i=0;i<4;i++){
   b.box(X,5.177+i*.084,Z+s*.364,.68,.048,.076,teal,s*.44);
   b.box(X+s*.364,5.177+i*.084,Z,.074,.047,.695,teal,0,0,-s*.44)
  }
  b.tri([X-.512,5.547,Z+s*.513],[X+.512,5.547,Z+s*.513],[X,5.764,Z],blue);
  b.tri([X+s*.512,5.547,Z-.513],[X+s*.512,5.547,Z+.513],[X,5.764,Z],navy);
  for(const t of sides)b.tube(X+s*.513,5.551,Z+t*.511,X,5.765,Z,.015,.013,brass,5)
 }
 b.box(X,5.532,Z,1.036,.091,1.039,ivory);
 b.tube(X,5.736,Z,X,5.84,Z,.059,.021,brass)
}

function coil(b){
 for(let j=0;j<3;j++)b.torus(0,.034+j*.055,0,.193-.013*j,.031,rope,pi/2,0,0,12);
 b.tube(-.143,.138,.051,-.256,.029,.138,.024,.024,rope,6)
}
function anchor(b){
 b.torus(0,.297,0,.073,.019,brass,0,0,0,10);
 b.box(0,0,0,.052,.478,.047,brass);
 b.box(0,.153,0,.324,.043,.039,brass);
 for(const s of sides){
  b.box(s*.154,-.177,0,.339,.051,.048,brass,0,0,s*.389);
  b.tri([s*.225,-.086,.026],[s*.329,-.044,.026],[s*.303,-.184,.026],brass)
 }
}
function serviceHatch(b){
 // A broad recessed counter between louvered shutters.
 for(const s of sides){
  b.box(1.963,2.175,.75+s*1.018,.188,2.586,.094,ivory);
  b.box(1.976,2.536,.75+s*1.156,.182,1.484,.234,navy);
  for(let j=0;j<10;j++)b.box(2.079,1.986+j*.127,.75+s*1.155,.044,.077,.184,teal,0,0,.162);
  b.box(1.961,1.392,.75+s*1.155,.231,.954,.366,ivory)
 }
 b.box(1.953,3.286,.75,.209,.423,2.719,navy);
 for(let i=-3;i<=3;i++)b.box(2.072,3.229,.75+.285*i,.05,.219,.249,glass);
 b.box(2.088,3.076,.75,.109,.076,2.064,ivory);
 b.box(1.991,1.836,.75,.317,.124,2.649,cedar);
 b.box(1.982,1.932,.75,.391,.079,2.687,pine);
 for(let j=-6;j<=6;j++)b.box(2.088,1.319,.75+.148*j,.051,.729,.137,j%3?blue:sea);
 for(const h of [.949,1.676])b.box(2.128,h,.75,.034,.063,1.975,ivory);
 b.repeat('Marina anchor',2.145,1.278,.75,pi/2,anchor);
 b.repeat('Marina anchor',-2.651,3.446,2.371,0,anchor);
 // Interior logbook desk, depth chart with a dotted passage and rolled maps.
 b.box(.567,2.438,.732,.113,1.229,1.762,oak);
 b.box(.636,2.445,.732,.058,1.112,1.653,'paint:#93d2c8');
 b.tri([.672,1.921,-.075],[.672,1.921,.751],[.672,2.764,-.075],cream);
 b.tri([.672,2.989,1.549],[.672,2.164,1.549],[.672,2.989,.759],cream);
 for(let i=0;i<7;i++)b.box(.689,2.094+i*.122,.127+i*.19,.011,.022,.103,coral,-.534);
 b.box(1.241,1.901,.75,1.134,.079,2.376,oak);
 b.box(1.054,1.917,1.588,.396,.579,.403,walnut);
 for(let j=0;j<4;j++)b.box(1.268,1.997+j*.076,1.588,.039,.069,.418,oak);
 for(const s of sides)b.box(1.294,2.106,1.588+.167*s,.031,.346,.043,bronze);
 for(let j=0;j<3;j++)b.tube(1.053,2.162,1.576,1.067,2.721-j*.108,1.371+j*.195,.056,.052,ivory);
 for(let j=0;j<3;j++){
  b.box(1.841,2.011+j*.071,.069,.255,.069,.475,[blue,coral,navy][j]);
  b.box(1.972,2.011+j*.071,.069,.018,.043,.437,ivory)
 }
 b.repeat('Coils of line',1.798,1.97,1.383,0,coil);
 b.repeat('Coils of line',1.067,1.944,.229,.513,coil);
 // Matching ignition fobs hang from the chart desk at the rental counter.
 for(const [i,c] of [teal,gold,coral].entries()){
  const z=1.04+i*.184;
  b.tube(1.58,1.96,z,1.58,2.294,z,.015,.015,brass,6);
  b.tube(1.58,2.293,z,1.698,2.293,z,.015,.015,brass,6);
  b.torus(1.672,2.253,z,.043,.007,brass,0,pi/2,0,10);
  b.box(1.672,2.152,z,.038,.142,.078,c);
  b.box(1.695,2.158,z,.01,.019,.055,ivory)
 }
 // A brass bell and its press button.
 b.tube(2.031,1.973,.505,2.031,1.994,.505,.091,.095,navy);
 b.ball(2.031,2.019,.505,.08,.061,.08,brass,10);
 b.tube(2.031,2.067,.505,2.031,2.105,.505,.013,.031,brass);
 // Cast nameboard across the hatch and matching lettering over both gables.
 b.box(2.552,3.596,.75,.14,.597,2.422,navy);
 b.sign('MARINA RENTALS',2.636,3.596,.75,2.309,.512,'#0f3a51','#ffe4ac',pi/2);
 // Match the rental panels on the beach. All three faces share one
 // engraving and remain above the lanterns and service opening.
 b.box(2.552,3.074,.75,.117,.398,2.35,navy);
 b.sign('JET SKIS • BOATS',2.622,3.074,.75,2.26,.35,'#125354','#fff1cc',pi/2);
 for(const s of sides){
  b.box(-1.32,3.439,s*2.502,2.962,.569,.124,navy);
  b.sign('MARINA RENTALS',-1.32,3.439,s*2.577,2.776,.482,'#0f3a51','#ffe4ac',s>0?0:pi);
  b.box(-1.32,2.934,s*2.502,2.35,.398,.117,navy);
  b.sign('JET SKIS • BOATS',-1.32,2.934,s*2.572,2.26,.35,'#125354','#fff1cc',s>0?0:pi);
  for(const d of sides){
   b.box(-1.32+d*1.184,3.439,s*2.408,.131,.416,.116,oak);
   b.box(-1.32+d*1.089,3.791,s*2.499,.072,.255,.084,bronze)
  }
  b.box(2.259,3.524,.75+s*.927,.465,.248,.087,cedar);
  b.box(2.093,3.122,.75+s*1.206,.17,.13,.196,navy);
  b.repeat('Harbour lanterns',2.099,2.721,.75+s*1.206,pi/2,lantern,.87);
  for(const d of sides){
   const x=-1.32+d*1.612;
   b.box(x,3.279,s*2.405,.171,.161,.201,navy);
   b.repeat('Harbour lanterns',x,2.857,s*2.451,s>0?0:pi,lantern)
  }
 }
}

export function buildServices(kit){
 buildGarage(kit);
 const b=kit.build('Marina',marinaOrigin[0],0,marinaOrigin[1]);
 wharf(b);shell(b);roof(b);serviceHatch(b);
 // Retain the first active ski at (-51,64). The second ski is on a
 // lift cradle inside the same slip, clear of the bow-out lane.
 const u=-47.6-marinaOrigin[0],v=64-marinaOrigin[1];
 for(const x of [-.91,.91]){
  b.box(u+x,-.096,v,.175,.248,1.455,navy);
  for(const s of sides)b.box(u+x,.043,v+s*.631,.158,.36,.126,gold)
 }
 for(const s of sides)b.box(u,-.006,v+s*.321,2.45,.08,.123,steel);
 const wharfGroup=b.finish(),rack=new T.Group();
 rack.name='Marina • jet ski service cradle';
 rack.position.set(u,.168,v);
 rack.rotation.y=-pi/2;wharfGroup.add(rack);
 const display=vehicleBody(rack,true,kit.signal,0x00a29f);
 display.animate(0,0,false,{beaching:true})
}
