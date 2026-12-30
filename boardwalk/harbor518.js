import {fishingT,castingRails} from './fishing-pier25.js';
import {swimLadders} from './courses518.js';
import {rampHeight,pierY} from './promenade-layout.js';
import {pierPlan} from './layout.js?v=0728212e06';
import {railSections,marinaGangway,fishingRails} from './public-rails.js';
// Timber details shared by the main pier, marina and six casting bays.
// Every position is in metres. The walking shapes in fishing-route5166
// remain authoritative, including the ladder openings and boat gangway.
import {fingers,moor,marinaL,marinaR,bridgeEnd} from './fishing-route5166.js?v=18cdd21ccb';

export const oak='wood:#db9458',cedar='wood:#a96740',dark='wood:#71432e',pine='wood:#f0b970',
 navy='paint:#17455b',blue='paint:#287992',iron='metal:#354d5e',gold='metal:#edb259',
 cream='paint:#fff1c9',amber='glow:#ffc55c',rope='rope:#ffd797';
const boards=['wood:#dda063','wood:#cd8e55','wood:#eca568','wood:#de9b5e','wood:#d59054','wood:#dfa46b'];
const halfPi=Math.PI/2;

// Long boards have a 9 mm expansion joint with the dark joist showing
// through. Alternate cuts stagger the end joints along a run. The coastal
// kit instances all these coloured boxes using the same physical atlas.
export function course(b,l,r,z,Z,y,Y,seed){
 const slope=-Math.atan2(Y-y,Z-z),h=.078;
 const length=Math.hypot(Y-y,Z-z)-.009;
 let x=l,k=0;
 while(x<r-.01){
  const width=r-x;
  const cut=k?4.53:2.68+(seed*19%17)*.12;
  const w=width-cut<1.04?width:cut;
  const stain=boards[(seed*31+k*11+Math.floor(seed/7))%boards.length];
  b.box(x+w/2,(y+Y-h*Math.cos(slope))/2,(z+Z-h*Math.sin(slope))/2,
   w-.009,h,length,stain,slope);
  x+=w;k++
 }
}
export function decking(b,l,r,z,Z,y=pierY){
 const w=r-l,x=(l+r)/2,v=(z+Z)/2;
 b.caster(true);
 b.box(x,y-.201,v,w,.25,Z-z,dark);
 b.caster(false);
 b.box(x,y-.339,v,w+.042,.105,Z-z+.042,navy);
 const n=Math.round((Z-z)/.378),d=(Z-z)/n;
 for(let j=0;j<n;j++)course(b,l,r,z+d*j,z+d*(j+1),y,y,j)
}

// Piles meet the sloping seabed. A dark steel shoe, rolled copper band and
// oversized cap timber read at water height without obstructing a swimmer.
export function pile(b,x,z,y=pierY){
 const foot=-Math.min(9.4,Math.max(.44,(z-60)*.4+.3));
 b.caster(true);
 b.box(x,(y+foot-.309)/2,z,.365,y-foot-.309,.365,cedar);
 b.caster(false);
 b.box(x,y-.44,z,.475,.229,.475,iron);
 b.box(x,y-.56,z,.432,.061,.432,gold);
 if(y>1)b.box(x,.296,z,.383,.144,.383,navy)
}

export function baluster(b,x,y,z,yaw=0){
 b.box(x,y+.48,z,.147,.965,.147,cedar,0,yaw);
 b.box(x,y+.089,z,.201,.178,.201,iron,0,yaw);
 b.box(x,y+.899,z,.179,.144,.179,blue,0,yaw);
 b.box(x,y+.923,z,.192,.036,.192,gold,0,yaw)
}
export function span(b,x,y,z,X,Y,Z){
 const dx=X-x,dy=Y-y,dz=Z-z,L=Math.hypot(dx,dy,dz);
 const midX=(x+X)*.5,midY=(y+Y)*.5,midZ=(z+Z)*.5;
 // Yaw into the XZ plane. For a sloped rail along Z, build down the
 // local Z axis to avoid coupling pitch and roll.
 for(const h of [.332,.61,.984]){
  const high=h>.9,H=high?.095:.068,W=high?.167:.076;
  if(dx===0)b.box(x,midY+h,midZ,W,H,L+.025,high?pine:oak,-Math.atan2(dy,dz));
  else b.box(midX,midY+h,midZ,L+.025,H,W,high?pine:oak,0,-Math.atan2(dz,dx))
 }
}
export function rail(b,x,z,X,Z,y=pierY,Y=y){
 b.caster(false);
 for(const [a,c,A,C,h,H] of railSections(x,z,X,Z,y,Y)){
  const n=Math.max(1,Math.ceil(Math.hypot(A-a,C-c)/2.75));
  for(let i=0;i<=n;i++){
   const u=i/n;
   baluster(b,a+(A-a)*u,h+(H-h)*u,c+(C-c)*u);
  }
  span(b,a,h,c,A,H,C)
 }
}

export function cleat(b){
 b.box(0,.025,0,.359,.05,.138,iron);
 for(const s of [-1,1]){
  b.box(s*.076,.086,0,.053,.136,.07,gold,0,0,-s*.166);
  b.box(s*.117,.158,0,.271,.049,.075,iron,0,0,s*.091);
  b.box(s*.139,.055,0,.026,.016,.035,gold)
 }
 b.torus(0,.095,0,.087,.022,rope,halfPi,0,0,8)
}

// Assemble each ladder in the local frame of its deck lip. +Z points
// out to sea, and the grips, reflective collars and footplates stay
// above the crest. The rungs continue below the trough of the waves.
function ladder(b,h){
 const steel='metal:#dceef2',orange='paint:#ff5830',grip='rubber:#1d4658';
 b.caster(false);
 for(const x of [-.49,.49]){
  // Stainless tubing with a rolled return and amber handgrip.
  const tube=(a,z,A,Z,r,m)=>b.tube(x,a,z,x,A,Z,r,r,m,6);
  tube(-h-1.05,.20,.54,.20,.051,steel);
  tube(.524,.20,.702,.122,.053,steel);
  tube(.688,.133,.79,-.035,.053,steel);
  tube(.78,-.015,.78,-.299,.064,amber);
  tube(.79,-.28,.688,-.448,.053,steel);
  tube(.702,-.437,.524,-.515,.053,steel);
  tube(.54,-.515,-.109,-.515,.051,steel);
  for(const y of [-.085,.32]){
   tube(y-.084,.2,y+.084,.2,.059,orange);
   tube(y+.084,.2,y+.13,.2,.058,cream)
  }
  b.tube(x,-.107,-.515,x,.048,-.515,.131,.097,iron,8);
  tube(.049,-.515,.082,-.515,.081,gold);
  b.box(x,-.264,.103,.074,.093,.249,iron)
 }
 for(let y=-.16;y>=-h-1.01;y-=.32){
  b.box(0,y,.2,.986,.069,.185,gold);
  b.box(0,y+.041,.2,.756,.014,.133,grip);
  b.box(0,y,.296,.427,.033,.011,amber)
 }
 // All remaining landings have inlaid grip strips.
 for(let i=-2;i<=2;i++)b.box(.143*i,.012,-.525,.084,.022,.384,i%2?gold:cream)
}

export function buildLadders(kit){
 const b=kit.build('Swimming • exit ladders');
 for(const [x,z,X,Z] of swimLadders){
  const h=x<=-30?moor.height:rampHeight(z);
  const type=x<=-30?'marina':'pier';
  b.repeat('Ladder • '+type,x,h,z,Math.atan2(x-X,z-Z),k=>ladder(k,h))
 }
 b.finish()
}

export function buildHarbor(kit){
 const b=kit.build('Marina • dock fingers');
 const H=moor.height,left=marinaL,right=marinaR;
 decking(b,left,right,60,99,H);
 for(const [z,east,west] of fingers){
  for(const [a,c,end] of [[west,left,-1],[right,east,1]]){
   decking(b,a,c,z-.94,z+.94,H);
   const X=end<0?a:c;
   // Side-mounted mooring lights keep the swim ladder approach usable.
   for(const d of [-1,1]){
    const x=X-.244*end,h=z+.791*d;
    pile(b,x,h,H);
    b.box(x,H+.285,h,.218,.59,.218,cedar);
    b.box(x,H+.515,h,.232,.065,.232,gold);
    b.box(x,H+.62,h,.24,.143,.24,'glow:#fff0b3')
   }
   b.box((a+c)/2,.702,z-.96,c-a,.17,.06,navy);
   b.box((a+c)/2,.77,z-.96,c-a,.03,.061,gold);
   for(const x of [a+1.3,c-1.3])b.repeat('Slip cleats',x,H,z-.69,0,cleat);
  }
  for(const x of [left+.3,right-.3])pile(b,x,z,H)
 }
 decking(b,right,moor.x+bridgeEnd,moor.z-.94,moor.z+.94,H);
 for(let i=0;i<24;i++)course(b,left,right,54+i/4,54+(i+1)/4,H*i/24,H*(i+1)/24,i);
 b.box((left+right)/2,H/2-.177,57.025,right-left,.229,Math.hypot(6,H),dark,-Math.atan(H/6));
 for(const line of marinaGangway)rail(b,...line);
 b.finish()
}

export function fishingPier(b,railingStrand){
 // The first plank tucks under the curved rim to prevent coplanar shimmer.
 decking(b,-2,2,118.68,119,pierY-.006);
 decking(b,-2,2,119,fishingT.back);
 decking(b,-fishingT.half,fishingT.half,fishingT.back,fishingT.front);
 for(const line of fishingRails)rail(b,...line);
 // Low cap timber clears the rod and line. Short stanchions, cleats
 // and brass markers sit between anglers, leaving the ladder open.
 const top=pierY+fishingT.cap;
 for(const [x,z,X] of castingRails){
  const mid=(x+X)/2,w=Math.abs(X-x),side=Math.sign(x);
  b.box(mid,pierY+.158,z,w,.115,.104,cedar);
  b.box(mid,top-.113,z,w,.102,.153,navy);
  b.box(mid,top-.029,z,w,.058,.178,pine);
  for(const v of [.90,3.6,7.2]){
   const u=side*v;
   b.box(u,pierY+.244,z,.145,.488,.148,cedar);
   b.box(u,pierY+.067,z,.198,.134,.179,iron);
   b.box(u,pierY+.334,z,.169,.043,.164,gold);
   b.box(u,top-.085,z-.083,.195,.063,.024,amber)
  }
 }
 for(const x of fishingT.xs){
  const side=Math.sign(x);
  b.box(x,top-.090,fishingT.rail-.080,.40,.042,.017,amber);
  b.repeat('Casting bay cleats',x+side*1.18,top,fishingT.rail,0,cleat)
 }
 const H=pierY,pi=Math.PI;
 const ocean='paint:#0e324a',gold2='metal:#ffbe58',coral='paint:#ef6636',white='glow:#fff6cf';
 const Z=119.32,Y=H+3.48;
 for(const s of [-1,1]){
  const X=1.91*s;
  b.box(X,H+2.09,Z,.257,4.18,.252,cedar);
  b.box(X,H+.478,Z,.30,.956,.30,ocean);
  for(const dh of [.064,.82,.952,3,3.97,4.18])b.box(X,H+dh,Z,.32,.058,.32,gold2);
  b.box(X,H+4.346,Z,.205,.29,.205,white);
  b.box(X,H+4.51,Z,.29,.06,.29,ocean);
  b.box(X,H+4.55,Z,.21,.04,.21,gold);
  const end=138.14;
  b.box(X,H+1.954,end,.147,3.908,.147,cedar);
  b.box(X,H+3.946,end,.196,.079,.196,gold);
  b.box(X,H+.39,end,.21,.78,.21,ocean);
  railingStrand(b,[X,Z,H,H+3.93],[X,end,H,H+3.884],12);
  for(const z of [122,129,135])b.box(s*1.811,H+.983,z,.052,.043,1.273,amber);
  const t=X*.919;
  b.torus(t,H+1.34,Z-.161,.316,.067,coral,0,0,0,32);
  for(let k=0;k<4;k++){
   const a=k*pi*.5+pi*.25;
   b.box(t+.314*Math.cos(a),H+1.34+.314*Math.sin(a),Z-.16,.139,.132,.138,cream,0,0,a)
  }
  b.box(s*1.447,H+2.74,Z,.119,1.27,.172,cedar,0,0,-s*.78)
 }
 for(const [w,h,d,c] of [[4.55,1.009,.252,ocean],[4.472,.946,.283,gold2],[4.35,.839,.302,ocean]]){
  b.box(0,Y,Z,w,h,d,c)
 }
 b.sign('FISHING PIER',0,Y,Z-.156,3.53,.664,'#0e324a','#fff0b4',pi);
 for(const s of [-1,1]){
  b.box(s*1.951,Y,Z-.17,.171,.171,.06,gold2,0,0,pi/4)
  b.box(s*1.951,Y,Z-.21,.082,.082,.04,white,0,0,pi/4)
 }
}
