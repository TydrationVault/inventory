// Local +Z is the playing side. The wheels remain at the original spindle
// height and depth, with the player reaching the same point on the rim.
import {coastalKit} from './coast-kit.js';

const pi=Math.PI,tau=2*pi,sides=[-1,1],pegRadius=1.218;
const brass='metal:#ffc457',gold='metal:#ffd982',bronze='metal:#ac602e',chrome='metal:#b8e2ef',
 steel='metal:#496880',coral='paint:#f64930',
 pearl='paint:#fcf2cf',lit='glow:#fff098',blue='glass:#5de0fd',black='metal:#172538';
const carnival={
 dark:'metal:#10233b',base:'metal:#174976',bright:'glow:#47ebff',rim:gold,edge:'metal:#365378',
 lining:'glow:#008abb',wood:black
};
const moonstone={
 dark:'metal:#21153e',base:'metal:#452581',bright:'glow:#c670ff',rim:chrome,edge:'metal:#6542a0',
 lining:'glow:#6d18ba',wood:black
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

// Low chamfered feet carry a paired set of light rails. Both kiosks
// keep their original spindle, pin spacing and hand contact surface.
function pedestal(b,p,item){
 const neon=item?'glow:#38fbff':'glow:#ffe485';
 b.caster(true);
 b.box(0,.091,-.75,3.24,.18,1.28,p.dark);
 b.box(0,.144,-.74,3.31,.055,1.32,p.rim);
 b.box(0,.205,-.74,3.24,.078,1.28,p.base);
 for(const side of sides){
  const xyz=(x,y,z)=>[side*x,y,z];
  for(const [a,c] of [[[1.34,.223],[1.60,1.1]],[[1.60,1.1],[1.60,2.35]],[[1.60,2.35],[1.28,3.45]]]){
   for(const [z,r,mat] of [[-.53,.16,p.base],[-.39,.061,p.dark],[-.345,.029,p.bright]]){
    b.tube(...xyz(...a,z),...xyz(...c,z),r,r,mat,8)
   }
  }
  b.tube(side*1.182,.244,-1.11,0,1.78,-.725,.115,.14,p.edge,8);
  for(const y of [1.11,2.36]){
   b.tube(side*1.605,y,-.72,side*1.605,y,-.33,.17,.17,p.edge,8);
   facet(b,side*1.605,y,-.298,.085,.128,p.bright,neon)
  }
 }
 b.box(0,1.85,-.692,.239,3.37,.26,p.edge);
 b.tube(0,1.78,-.909,0,1.78,-.309,.36,.39,p.rim,24);
 b.tube(0,1.78,-.928,0,1.78,-.91,.28,.29,p.dark,24);
 b.torus(0,1.78,-.93,.277,.026,p.bright,0,0,0,24);
 for(const [z,r,t,m] of [[-.195,1.415,.148,p.dark],[-.018,1.427,.089,p.base],[-.105,1.546,.029,p.rim],[-.265,1.531,.027,neon]])
  b.torus(0,1.78,z,r,t,m,0,0,0,64)
}
function crown(b,p,item){
 const neon=item?'glow:#42fbff':'glow:#ffe485';
 b.box(0,3.65,-.19,3.27,.869,.63,p.dark);
 b.box(0,3.65,.128,3.16,.817,.036,p.rim);
 for(const side of sides){
  const x=side*1.59;
  b.box(x,3.65,.135,.065,.84,.045,p.bright);
  for(const y of [3.38,3.65,3.92]){
   facet(b,side*1.691,y,.044,.097,.127,p.bright,neon);
   b.box(side*1.678,y,-.161,.167,.22,.387,p.edge)
  }
  b.tube(x,4.08,-.161,side*.33,4.238,-.161,.049,.049,p.rim,8);
  b.tube(x,4.08,-.103,side*.33,4.238,-.103,.018,.018,p.bright,8)
 }
 b.tube(0,4.201,-.41,0,4.201,.118,.25,.25,p.dark,8);
 b.torus(0,4.201,.113,.22,.025,p.bright,0,0,0,24);
 if(item)facet(b,0,4.201,.121,.129,.174,neon,p.bright);
 else star(b,0,4.201,.121,.191,neon,p.rim)
}
function prizes(b,p,item){
 // One small fluted podium on the left, opposite the player's reach.
 const x=-1.574,z=-.246;
 for(const [y,Y,r,R,m] of [[0,.068,.263,.251,p.edge],[.068,.107,.26,.26,p.rim],
  [.107,.226,.247,.159,p.wood],[.226,.714,.158,.141,p.base],[.714,.789,.147,.221,p.rim],
  [.789,.851,.213,.249,p.wood],[.851,.891,.263,.263,p.rim],[.891,.921,.25,.229,p.lining]])
   b.tube(x,y,z,x,Y,z,r,R,m,16);
 for(let i=0;i<10;i++){
  const u=Math.sin(i*tau/10),v=Math.cos(i*tau/10);
  b.tube(x+.165*u,.22,z+.165*v,x+.144*u,.706,z+.144*v,.012,.012,p.rim,5)
 }
 if(item){
  const point=(i,r,h)=>[x+r*Math.sin(i*pi/7),h,z+r*Math.cos(i*pi/7)];
  for(let i=0;i<14;i++){
   const tip=n=>point(n,.206,n%2?1.233:1.066);
   b.quad(point(i,.153,.938),point(i+1,.153,.938),tip(i+1),tip(i),i%2?brass:gold);
   if(i%2)b.ball(...tip(i),.028,.034,.028,blue,7)
  }
  for(const y of [.944,1.007])b.torus(x,y,z,y<1?.16:.171,.018,brass,pi/2,0,0,16);
  facet(b,x,1.036,z+.172,.037,.059,blue,p.rim)
 }else{
  for(let i=0;i<5;i++){
   const h=.922+i*.049;
   b.tube(x-.079,h,z,x-.079,h+.037,z,.104,.104,gold,12);
   b.tube(x-.079,h+.037,z,x-.079,h+.049,z,.102,.102,bronze,12)
  }
  b.tube(x+.071,1.071,z+.071,x+.071,1.071,z+.128,.142,.142,brass,16);
  b.tube(x+.071,1.071,z+.129,x+.071,1.071,z+.147,.122,.122,bronze,16);
  star(b,x+.071,1.071,z+.148,.097,lit,gold);
  for(let i=0;i<3;i++){
   const a=x-.092+i*.087,h=1.242+.048*i,d=z-.048-i*.046;
   b.box(a,h,d,.287,.169,.031,i%2?coral:gold,0,0,-.177+i*.176);
   for(const s of sides)for(let j=0;j<4;j++)b.box(a+s*.112,h+.036*j-.052,d+.017,.012,.021,.008,p.dark)
  }
 }
}
function drum(b,p){
 b.caster(true);
 b.tube(0,1.78,-.321,0,1.78,.06,1.31,1.31,p.dark,56);
 b.tube(0,1.78,-.286,0,1.78,-.243,1.34,1.34,p.rim,56);
 b.tube(0,1.78,-.032,0,1.78,.055,1.336,1.336,p.edge,64);
 b.caster(false);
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
  // Closely paired pins mark the two edges of the 1.8° gold wedge.
  if(i===0||i===pegs.length-1){
   const px=x*pegRadius,py=y*pegRadius;
   b.tube(px,py,.007,px,py,.156,.016,.013,p.edge,8);
   b.tube(px,py,.156,px,py,.165,.016,.016,lit,8)
  }else b.repeat('Metal stop pins',x*pegRadius,y*pegRadius,0,0,peg);
  // Low raised seams, matching the exact sectors on the illustrated face.
  const edge=(r,w,d)=>[x*r+y*w*.53,y*r-x*w*.53,d];
  b.quad(edge(.359,-.006,.004),edge(1.158,-.006,.004),edge(1.158,.006,.004),edge(.359,.006,.004),p.rim);
  const span=(pegs[i+1]??pegs[0]+tau)-a;
  // Only the 0.5% sector is too narrow for another bulb between its pegs.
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
 // Pivot above the rolling rim. The stitched leather tip reaches the pins, while
 // the narrower bright tongue remains visible in front of their caps.
 const support=kit.build('Pointer bearing',0,3.229,.216);
 support.caster(false);
 support.tube(0,0,-.147,0,0,-.008,.102,.097,p.edge,14);
 support.tube(0,0,.011,0,0,.053,.067,.067,p.rim,14);
 support.tube(0,0,.054,0,0,.063,.035,.035,black,10);
 support.finish();
 const b=kit.build('Hinged indicator',0,3.229,.216);
 b.caster(false);
 const leather='fabric:#b45432',cut='wood:#60301e';
 const point=(s,t,z)=>[s*(.094-.073*t),-.318*t,z];
 for(const s of sides){
  b.quad(point(s,0,-.009),point(s,1,-.009),point(s,1,.039),point(s,0,.039),cut);
  const z=s<0?-.01:.039;
  b.quad(point(-1,0,z),point(-1,1,z),point(1,1,z),point(1,0,z),leather)
 }
 b.quad(point(-1,1,-.009),point(-1,1,.039),point(1,1,.039),point(1,1,-.009),black);
 for(const s of sides)for(let i=0;i<6;i++){
  const t=.193+.121*i;
  b.tube(...point(s*.769,t,.042),...point(s*.769,t+.068,.042),.0046,.0046,pearl,5)
 }
 b.tri([-.028,-.08,.041],[.028,-.08,.041],[0,-.274,.041],p.edge);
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
 // narrow gold sector. Late joins and replays use identical deflection.
 face.userData.turn=(angle,reduced=quiet.matches)=>{
  face.rotation.z=-angle;
  let swing=0;
  if(!reduced)for(let i=0;i<pegs.length;i++){
   const phase=angle+pegs[i],d=phase-tau*Math.round(phase/tau);
   const span=travel[i];
   const lead=i===pegs.length-1?.012:.043;
   if(d< -lead||d>=span)continue;
   const rise=span*.287;
   if(d<rise){
    const t=(d+lead)/(rise+lead);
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
 const b=kit.build(item?'Moonstone • Prize Wheel':'Sunburst • Ticket Wheel');
 pedestal(b,p,item);crown(b,p,item);prizes(b,p,item);drum(b,p);
 b.finish();rotor(kit,face,pegs,p,item);pointer(kit,face,pegs,p)
}
