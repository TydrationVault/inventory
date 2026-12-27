// Local +Z is the playing side. The wheels remain at the original spindle
// height and depth, with the player reaching the same point on the rim.
import {coastalKit} from './coast-kit.js';

const pi=Math.PI,tau=2*pi,sides=[-1,1],pegRadius=1.218;
const walnut='wood:#965539',oak='wood:#c58650',cedar='wood:#b45334',ebony='wood:#673930',
 brass='metal:#ffc457',gold='metal:#ffd982',bronze='metal:#ac602e',chrome='metal:#b8e2ef',
 steel='metal:#496880',coral='paint:#f64930',sail='fabric:#fff0ca',
 pearl='paint:#fcf2cf',lit='glow:#fff098',blue='glass:#5de0fd',black='metal:#172538';
const carnival={
 dark:'paint:#102e48',base:'paint:#126082',bright:'paint:#ef4633',rim:brass,edge:bronze,plank:cedar,
 stripe:'fabric:#e74837',lining:'fabric:#a81f3b',wood:walnut
};
const moonstone={
 dark:'paint:#302549',base:'paint:#674699',bright:'paint:#24cbbd',rim:chrome,edge:steel,plank:oak,
 stripe:'fabric:#1bb29a',lining:'fabric:#6d3494',wood:ebony
};

function facet(b,x,y,z,w,h,m,accent){
 const north=[x,y+h,z],east=[x+w,y,z],south=[x,y-h,z],west=[x-w,y,z],tip=[x+.021,y+.019,z+.051];
 b.tri(north,east,tip,m);b.tri(south,east,tip,accent);
 b.tri(south,west,tip,m);b.tri(north,west,tip,accent)
}
function star(b,x,y,z,r,outer,inner,points=5){
 const p=i=>{
  const a=pi*i/points,k=r*(i%2?.445:1);
  return [x+k*Math.sin(a),y+k*Math.cos(a),z]
 };
 for(let i=0;i<2*points;i++)b.tri(p(i),p(i+1),[x,y,z+.03],i%2?outer:inner)
}

function plinth(b,p,item){
 b.caster(true);
 b.box(0,.071,-.757,3.648,.142,1.706,p.wood);
 b.box(0,.283,-.722,3.486,.282,1.526,p.dark);
 b.box(0,1.842,-.996,3.291,2.851,.177,p.wood);
 b.caster(false);
 for(const y of [.172,.417])b.box(0,y,-.741,3.559,.049,1.646,p.rim);
 for(let j=-9;j<=9;j++){
  b.box(j*.173,.287,.056,.164,.174,.04,j%2?p.base:p.dark);
  b.box(j*.173,1.821,-1.095,.166,2.713,.036,j%2?p.plank:p.wood);
  b.box(j*.173,1.81,-.884,.166,2.727,.05,j%2?p.dark:p.base)
 }
 for(const s of sides){
  b.box(s*1.201,.447,-.525,.991,.059,1.221,p.plank);
  b.box(s*1.252,.445,.073,.97,.037,.026,p.rim);
  b.box(s*1.493,.58,-1.203,.354,.179,.689,p.plank);
  b.box(s*1.493,.515,-1.203,.367,.048,.726,p.rim);
  b.box(s*1.493,1.558,-1.29,.128,2.386,.109,oak,.153);
  b.box(s*.717,1.614,-1.125,.132,2.399,.089,p.wood,0,0,s*.731);
  b.box(s*1.553,2.086,-.737,.215,3.279,.301,p.plank);
  for(const y of [.69,1.77,2.84])b.box(s*1.551,y,-.376,.133,.085,.632,p.edge)
 }
 // Chased escutcheon and coloured border on the centre of the step.
 b.box(0,.299,.086,1.249,.242,.046,p.edge);
 b.box(0,.299,.113,1.183,.183,.018,p.dark);
 for(let j=-2;j<=2;j++){
  const r=j===0?.099:.057;
  if(item)facet(b,.196*j,.298,.124,r*.765,r,blue,p.rim);
  else star(b,.193*j,.289,.123,r,gold,brass)
 }
}

function columns(b,p,item){
 // Each turned pillar, collar, inlay and finial shares one geometry.
 function carved(k){
  k.box(0,1.932,-.18,.147,3.071,.327,p.wood);
  k.tube(0,.627,0,0,3.985,0,.088,.093,p.base,10);
  for(const y of [.586,3.183,3.941]){
   k.tube(0,y-.122,0,0,y-.067,0,.143,.115,p.rim,10);
   k.tube(0,y-.067,0,0,y+.045,0,.115,.115,p.wood,10);
   k.tube(0,y+.045,0,0,y+.1,0,.121,.14,p.rim,10)
  }
  for(const s of sides)k.box(.057*s,1.933,.07,.02,2.383,.025,p.rim);
  for(let i=0;i<8;i++){
   const y=.911+i*.291;
   if(item)facet(k,0,y,.091,.057,.104,i%2?lit:blue,p.rim);
   else{
    k.tube(0,y,.079,0,y,.108,.054,.058,p.edge,7);
    k.ball(0,y,.115,.042,.042,.033,lit,7)
   }
  }
  if(item)facet(k,0,3.578,.093,.117,.21,blue,p.rim);
  else star(k,0,3.565,.112,.135,gold,brass)
 }
 for(const s of sides){
  b.repeat('Turned pillars',s*1.661,0,-.113,0,carved);
  for(const y of [.485,3.285,3.976])b.box(s*1.658,y,-.417,.268,.068,1.001,p.rim);
  // Hardwood buttresses tie the spindle bearing to the frame.
  b.box(s*.654,1.278,-.527,.142,2.058,.125,p.wood,0,0,s*.742);
  b.box(s*.699,2.481,-.527,.176,2.075,.119,p.wood,0,0,-s*.742)
 }
 b.tube(0,1.78,-.887,0,1.78,-.272,.251,.184,p.edge,18);
 b.tube(0,1.78,-.323,0,1.78,-.247,.31,.31,p.rim,24)
}
function crown(b,p,item){
 b.caster(true);
 b.box(0,3.648,-.442,3.107,.827,.918,p.wood);
 b.box(0,4.084,-.63,3.648,.126,1.47,p.dark);
 b.caster(false);
 b.box(0,3.65,.081,3.154,.846,.123,p.rim);
 for(const y of [3.244,4.06])b.box(0,y,.126,3.211,.052,.046,p.edge);
 b.box(0,4.091,-.579,3.667,.04,1.389,p.rim);
 if(item){
  // Scalloped turquoise shell cornice with a pearl edge.
  for(let i=-7;i<=7;i++){
   const x=i*.235,h=.056+.037*Math.cos(i*.805);
   b.box(x,4.145+h*.5,-.465,.229,h,1.408,i%2?p.bright:p.base);
   b.ball(x,4.145+h*.5,.226,.113,h*.637,.044,i%2?chrome:blue,8)
  }
  for(const s of sides)for(let j=0;j<6;j++){
   const y=2.896-j*.089;
   b.box(s*(1.109+j*.044),y,-.473,.477,.05,.093,j%2?p.rim:p.bright,0,0,s*.403)
  }
 }else{
  // Box pleats over the ticket wheel, folded over a brass rail.
  for(let i=-7;i<=7;i++){
   const x=i*.242,m=i%2?p.stripe:sail;
   b.box(x,4.191,-.521,.238,.069,1.537,m,.016);
   b.box(x,4.147,.24,.238,.059,.037,m);
   b.box(x,4.118,.248,.232,.016,.037,p.edge)
  }
  for(const s of sides)for(let j=0;j<3;j++){
   b.box(s*1.313,3.04-j*.079,-.451,.467-j*.118,.044,.096,brass);
   b.box(s*1.54,2.725-j*.083,-.445,.059,.049,.1,p.bright)
  }
 }
}

// Miniature prizes stand in the two lower corners, clear of the rotating
// disk and of the hand that reaches from the right-hand side of the aisle.
function prizes(b,p,item){
 function display(k){
  for(const [y,Y,r,R,m] of [[0,.041,.211,.209,p.rim],[.042,.089,.195,.15,p.edge],
   [.09,.204,.15,.127,p.base],[.204,.248,.128,.181,p.wood],[.248,.284,.187,.194,p.rim],
   [.284,.303,.174,.177,p.lining]])k.tube(0,y,0,0,Y,0,r,R,m,12);
  for(let i=0;i<10;i++){
   const x=Math.sin(i*tau/10),z=Math.cos(i*tau/10);
   k.tube(.149*x,.091,.149*z,.128*x,.206,.128*z,.009,.008,p.rim,5)
  }
 }
 for(const s of sides)b.repeat('Prize podiums',s*1.271,.476,-.119,0,display);
 if(item){
  const x=1.271,y=.909,z=-.118;
  b.box(x,y,z,.24,.261,.234,p.base);
  b.box(x,.979,z,.269,.076,.257,p.bright);
  b.box(x,y,z,.041,.279,.269,pearl);
  b.box(x,y,z,.279,.279,.041,pearl);
  for(const s of sides)b.torus(x+s*.054,1.066,z,.048,.014,brass,0,0,0,10);
  const ring=(j,r,y)=>[-x+r*Math.sin(j*tau/14),y,z+r*Math.cos(j*tau/14)];
  for(let j=0;j<14;j++){
   const tip=n=>ring(n,.159,n%2?1.031:.911);
   b.quad(ring(j,.118,.796),ring(j+1,.118,.796),tip(j+1),tip(j),j%2?brass:gold);
   if(j%2)b.ball(...tip(j),.019,.025,.019,blue,7)
  }
  b.torus(-x,.802,z,.126,.016,gold,pi/2,0,0,16);
  b.torus(-x,.845,z,.133,.016,brass,pi/2,0,0,16)
 }else{
  // A ribbon of perforated tickets and a stack of gilt tokens.
  for(let i=0;i<4;i++){
   const y=.781+i*.047;
   b.tube(1.279,y,-.128,1.279,y+.036,-.128,.117,.117,i%2?gold:brass,12);
   b.tube(1.279,y+.035,-.128,1.279,y+.047,-.128,.111,.111,bronze,12)
  }
  b.tube(1.206,.902,-.068,1.206,.902,.01,.131,.131,brass,14);
  b.tube(1.206,.902,.011,1.206,.902,.028,.113,.113,bronze,14);
  star(b,1.206,.902,.029,.085,lit,gold);
  for(let i=0;i<3;i++){
   const x=-1.273+i*.044,y=.877+.045*i,z=-.079-.041*i;
   b.box(x,y,z,.284,.173,.033,i%2?coral:gold);
   for(const s of sides)for(let j=0;j<4;j++)
    b.box(x+s*.103,y+.043*j-.067,z+.016,.013,.028,.007,p.dark)
  }
  star(b,-1.273,.875,-.058,.068,coral,bronze)
 }
}
function drum(b,p){
 b.tube(0,1.78,-.321,0,1.78,.06,1.31,1.31,p.dark,56);
 b.tube(0,1.78,-.286,0,1.78,-.243,1.34,1.34,p.rim,56);
 b.tube(0,1.78,-.032,0,1.78,.055,1.336,1.336,p.edge,64);
 b.torus(0,1.78,.067,1.312,.029,p.rim,0,0,0,64)
}
function rotor(kit,face,pegs,p,item){
 const b=kit.build('Spindle, dividers and rim lights');
 b.caster(false);
 b.tube(0,0,.003,0,0,.101,.199,.166,p.edge,26);
 b.tube(0,0,.098,0,0,.132,.163,.159,p.dark,24);
 b.torus(0,0,.126,.157,.015,p.rim,0,0,0,24);
 if(item)facet(b,0,0,.134,.093,.126,blue,chrome);
 else star(b,0,0,.134,.129,gold,brass,8);
 function peg(k){
  k.tube(0,0,.007,0,0,.029,.057,.047,p.edge,10);
  k.tube(0,0,.03,0,0,.134,.025,.024,p.rim,9);
  k.tube(0,0,.133,0,0,.159,.037,.035,p.edge,9);
  k.tube(0,0,.158,0,0,.164,.028,.024,p.rim,8)
 }
 function lamp(k){
  k.tube(0,0,.003,0,0,.019,.039,.036,p.rim,7);
  k.ball(0,0,.021,.03,.03,.027,lit,7)
 }
 for(let i=0;i<pegs.length;i++){
  const a=pegs[i],x=Math.sin(a),y=Math.cos(a);
  b.repeat('Metal stop pins',x*pegRadius,y*pegRadius,0,0,peg);
  // Low raised seams, matching the exact sectors on the illustrated face.
  const edge=(r,w,d)=>[x*r+y*w,y*r-x*w,d];
  b.quad(edge(.359,-.006,.004),edge(1.158,-.006,.004),edge(1.158,.006,.004),edge(.359,.006,.004),p.rim);
  const span=(pegs[i+1]??pegs[0]+tau)-a;
  // Only the 2% sector is too narrow for another bulb between its pegs.
  if(span<.2)continue;
  const n=item?5:4;
  for(let j=1;j<n;j++){
   const angle=a+span*j/n;
   b.repeat('Glowing perimeter lamps',pegRadius*Math.sin(angle),pegRadius*Math.cos(angle),0,0,lamp)
  }
 }
 face.add(b.finish())
}

function pointer(kit,face,pegs,p){
 // Pivot above the rolling rim. The rubber tip reaches the pins, while
 // the narrower bright tongue remains visible in front of their caps.
 const support=kit.build('Pointer bearing',0,3.229,.216);
 support.caster(false);
 support.tube(0,0,-.147,0,0,-.008,.102,.097,p.edge,14);
 support.tube(0,0,.011,0,0,.053,.067,.067,p.rim,14);
 support.tube(0,0,.054,0,0,.063,.035,.035,black,10);
 support.finish();
 const b=kit.build('Hinged indicator',0,3.229,.216);
 b.caster(false);
 const point=(s,t,z)=>[s*(.094-.073*t),-.318*t,z];
 for(const s of sides){
  b.quad(point(s,0,-.009),point(s,1,-.009),point(s,1,.039),point(s,0,.039),p.rim);
  const z=s<0?-.01:.039;
  b.quad(point(-1,0,z),point(-1,1,z),point(1,1,z),point(1,0,z),p.rim)
 }
 b.quad(point(-1,1,-.009),point(-1,1,.039),point(1,1,.039),point(1,1,-.009),black);
 b.tri([-.068,-.043,.041],[.068,-.043,.041],[0,-.288,.041],coral);
 b.tri([-.013,-.091,.042],[.013,-.091,.042],[0,-.234,.042],lit);
 const tab=b.finish();
 const quiet=matchMedia('(prefers-reduced-motion: reduce)');
 const travel=pegs.map((a,i)=>{
  const previous=i===0?pegs[pegs.length-1]-tau:pegs[i-1];
  return Math.min(.186,(a-previous)*.468)
 });
 // Evaluate contact from the absolute angle, independent of frame rate.
 // The leading edge starts lifting the arm just before crossing twelve
 // o'clock. Spring travel ends before the next wedge centre, even on the
 // narrow orange sector. Late joins and replays use identical deflection.
 face.userData.turn=(angle,reduced=quiet.matches)=>{
  face.rotation.z=-angle;
  let swing=0;
  if(!reduced)for(let i=0;i<pegs.length;i++){
   const phase=angle+pegs[i],d=phase-tau*Math.round(phase/tau);
   const span=travel[i];
   if(d<-.043||d>=span)continue;
   const rise=span*.287;
   if(d<rise){
    const t=(d+.043)/(rise+.043);
    swing=.472*t*t*(3-2*t)
   }else{
    const t=(d-rise)/(span-rise);
    swing=.472*(1-t)**2*Math.cos(6.65*t)
   }
   break
  }
  tab.rotation.z=swing
 }
}
export function dressWheel(root,face,pegs,item,signal){
 const kit=coastalKit(root,signal),p=item?moonstone:carnival;
 const b=kit.build(item?'Moonstone • Item Wheel':'Sunburst • Prize Wheel');
 plinth(b,p,item);columns(b,p,item);crown(b,p,item);prizes(b,p,item);drum(b,p);
 b.finish();rotor(kit,face,pegs,p,item);pointer(kit,face,pegs,p)
}
