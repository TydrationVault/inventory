// Local +Z is the playing side. The wheels remain at the original spindle
// height and depth, with the player reaching the same point on the rim.
import {coastalKit} from './coast-kit.js';

const pi=Math.PI,tau=2*pi,sides=[-1,1],pegRadius=1.218;
const walnut='wood:#965539',oak='wood:#c58650',cedar='wood:#b45334',ebony='wood:#673930',
 brass='metal:#ffc457',gold='metal:#ffd982',bronze='metal:#ac602e',chrome='metal:#b8e2ef',
 steel='metal:#496880',coral='paint:#f64930',
 pearl='paint:#fcf2cf',lit='glow:#fff098',blue='glass:#5de0fd',black='metal:#172538';
const carnival={
 dark:'paint:#102e48',base:'paint:#126082',bright:'paint:#ef4633',rim:brass,edge:bronze,plank:cedar,
 lining:'fabric:#a81f3b',wood:walnut
};
const moonstone={
 dark:'paint:#302549',base:'paint:#674699',bright:'paint:#24cbbd',rim:chrome,edge:steel,plank:oak,
 lining:'fabric:#6d3494',wood:ebony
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

// An extruded curved stave. Section orientation follows each tangent, so
// the brass moulding and its wooden core turn together without open joints.
function scroll(b,path,n,width,depth,fill,edge,line){
 const rows=[];
 for(let i=0;i<=n;i++){
  const t=i/n,[x,y,z]=path(t);
  const [a,d]=path(t-.0001),[A,D]=path(t+.0001);
  const length=Math.hypot(A-a,D-d),w=width*(1-.19*t),u=(d-D)/length*w,h=(A-a)/length*w;
  const p=(r,q)=>[x+u*r,y+h*r,z+q*depth];
  rows.push([p(-.73,1),p(.73,1),p(1,.59),p(1,-.72),p(.73,-1),p(-.73,-1),p(-1,-.72),p(-1,.59),p(-.16,1.013),p(.16,1.013)])
 }
 const face=[fill,edge,fill,edge,fill,edge,fill,edge];
 for(let i=0;i<n;i++){
  const a=rows[i],c=rows[i+1];
  for(let j=0;j<8;j++){
   const k=(j+1)%8;
   b.quad(a[j],a[k],c[k],c[j],face[j])
  }
  if(line)b.quad(a[8],a[9],c[9],c[8],line)
 }
 for(const row of [rows[0],rows[n]])for(let j=1;j<7;j++)b.tri(row[0],row[j],row[j+1],edge)
}
function pedestal(b,p,item){
 // Two curved A-frames. Open space between the legs and under the
 // spindle keeps the water and the pier visible through the structure.
 function boot(k){
  k.tube(0,0,0,0,.064,0,.206,.198,p.edge,10);
  k.tube(0,.064,0,0,.099,0,.203,.202,p.rim,10);
  k.tube(0,.099,0,0,.169,0,.197,.135,p.wood,10);
  k.tube(0,.169,0,0,.209,0,.145,.147,p.rim,10);
  for(let j=0;j<6;j++){
   const a=j*pi/3,x=Math.sin(a)*.157,z=Math.cos(a)*.157;
   k.tube(x,.078,z,x,.13,z,.025,.024,p.edge,6)
  }
 }
 b.caster(false);
 for(const s of sides){
  const foot=s*1.046;
  for(const k of sides){
   const heel=-.82+.591*k;
   b.repeat('Pedestal • anchored ferrules',foot,0,heel,0,boot);
   const leg=t=>[s*(1.046-.974*t+.111*Math.sin(pi*t)),.174+1.65*t,-.82+.591*k*(1-t)];
   scroll(b,leg,7,.106,.077,k>0?p.wood:p.base,p.rim,k>0?p.rim:null);
   b.tube(s*.66,.794,-1.188,s*.66,.794,-.452,.038,.038,p.edge,7)
  }
  // Outer scrolls sweep up alongside the rim and roll back into
  // a small volute. Pearl and sun badges distinguish the two sides.
  const arm=t=>{
   const a=t*pi*.67;
   return [s*(1.035+.533*Math.sin(a)),.196+1.312*(1-Math.cos(a)), -.329-.329*t]
  };
  scroll(b,arm,14,.079,.064,p.base,p.rim,item?blue:gold);
  const [top,H,depth]=arm(1);
  b.torus(top,H,depth+.079,.082,.023,p.rim,0,0,0,12);
  b.ball(top,H,depth+.089,.064,.064,.038,item?blue:lit,8);
  const x=s*1.585,Y=.774+(item?.26:0);
  if(s>0){
   const tip=t=>{
    const a=t*pi*1.62,d=.223-.176*t;
    return [x-s*d*Math.cos(a),Y+d*Math.sin(a),-.238]
   };
   scroll(b,tip,10,.039,.041,p.bright,p.rim);
   const [u,y,z]=tip(1);
   b.ball(u,y,z,.063,.067,.053,item?blue:lit,8);
   b.tube(s*1.116,.36,-.252,s*1.413,Y+.074,-.242,.048,.041,p.edge,7);
  }
  b.tube(top,H,depth,s*.886,2.178,-.321,.046,.041,p.rim,7);
  // The central upright supports the marquee behind the axle.
  b.tube(s*.107,1.762,-.789,s*.646,3.494,-.263,.072,.061,p.wood,8);
  b.tube(s*.629,3.468,-.259,s*.626,3.478,.081,.069,.067,p.rim,8)
 }
 b.tube(-.813,.604,-.365,.813,.604,-.365,.057,.056,p.rim,9);
 b.tube(-.813,.604,-1.274,.813,.604,-1.274,.046,.046,p.edge,9);
 // Suspended shield above a deep arch, with the pier visible below.
 scroll(b,t=>[(t-.5)*1.807,.417-.197*Math.sin(pi*t),-.348],14,.072,.051,p.plank,p.rim,p.rim);
 b.tube(0,.257,-.429,0,.257,-.207,.188,.177,p.rim,16);
 b.tube(0,.257,-.206,0,.257,-.186,.149,.142,p.dark,16);
 if(item)facet(b,0,.258,-.181,.083,.124,blue,chrome);
 else star(b,0,.257,-.181,.114,brass,gold,8);
 b.tube(0,1.78,-1.007,0,1.78,-.271,.222,.178,p.edge,18);
 for(const z of [-.997,-.766,-.452])b.tube(0,1.78,z,0,1.78,z+.045,.236,.237,p.rim,16);
 b.tube(0,1.78,-1.029,0,1.78,-1.011,.118,.118,p.base,10);
 b.torus(0,1.78,-.338,1.23,.045,p.rim,0,0,0,48);
 for(let i=0;i<12;i++){
  const a=tau*i/12,s=Math.sin(a),c=Math.cos(a);
  b.tube(s*.199,1.78+c*.199,-.507,s*1.236,1.78+c*1.236,-.343,.051,.039,i%2?p.rim:p.base,6)
 }
}

function crown(b,p,item){
 // A freestanding, cut-out marquee above the pointer. The original
 // live canvas is flush with its front. The pin lights follow the crest.
 function lamp(k){
  k.tube(0,0,-.018,0,0,.003,.043,.038,p.rim,7);
  k.ball(0,0,.018,.03,.03,.029,item?blue:lit,7)
 }
 b.caster(false);
 function at(u,side){
  const t=Math.abs(u),bend=item?.069*Math.cos(u*pi*2.5):.088*(1-t*t);
  return [1.528*u,3.65+side*(.417+(side>0?.072:.009)+bend*(side>0?1:.18)),.124]
 }
 for(const s of sides){
  for(let i=0;i<24;i++){
   const f=i/12-1,g=(i+1)/12-1;
   const a=at(f,s),c=at(g,s),m=(a,d,z)=>[a[0],a[1]+s*d,z];
   b.quad(a,c,[c[0],3.65,.124],[a[0],3.65,.124],p.dark);
   b.quad(m(a,0,-.062),m(c,0,-.062),[c[0],3.65,-.062],[a[0],3.65,-.062],p.base);
   b.quad(a,c,m(c,.049,.141),m(a,.049,.141),p.rim);
   b.quad(m(a,.049,.141),m(c,.049,.141),m(c,.049,-.062),m(a,.049,-.062),p.edge);
   if(!item&&s>0)b.quad(m(a,.055,.125),m(c,.055,.125),m(c,.102,.126),m(a,.102,.126),p.bright)
  }
  for(let i=-9;i<=9;i++){
   if(s<0&&i===0)continue;
   const [x,y]=at(i/9.44,s);
   b.repeat('Marquee • opal lenses',x,y+s*.023,.154,0,lamp)
  }
  const x=s*1.527;
  b.quad(at(s,-1),at(s,1),[x,at(s,1)[1],-.062],[x,at(s,-1)[1],-.062],p.edge);
  // Pointed, symmetric wing tips, never extending into the player.
  for(let j=0;j<4;j++){
   const y=3.429+j*.163;
   b.tri([x,y-.098,.101],[x,y+.136,.101],[s*(1.69+.042*j),y+.131,.101],j%2?p.base:p.bright);
   b.tube(x,y-.108,.109,s*(1.69+.042*j),y+.131,.109,.024,.012,p.rim,6)
  }
  if(item)facet(b,1.591*s,3.681,.141,.099,.232,blue,chrome);
  else star(b,1.608*s,3.672,.14,.139,gold,brass)
 }
 const [,cap]=at(0,1);
 if(item){
  for(let i=-2;i<=2;i++){
   const h=.177-.031*Math.abs(i);
   facet(b,.145*i,cap+.057-.037*Math.abs(i),.129,.072,h,blue,p.rim)
  }
 }else{
  b.tube(0,cap+.061,-.014,0,cap+.061,.153,.168,.168,p.rim,16);
  b.tube(0,cap+.061,.154,0,cap+.061,.168,.145,.145,p.dark,16);
  star(b,0,cap+.061,.169,.127,lit,gold,8)
 }
 // The leather tongue hangs from the bottom of the arch.
 b.tube(0,3.228,-.181,0,3.228,.104,.082,.073,p.edge,10)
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
 pedestal(b,p,item);crown(b,p,item);prizes(b,p,item);drum(b,p);
 b.finish();rotor(kit,face,pegs,p,item);pointer(kit,face,pegs,p)
}
