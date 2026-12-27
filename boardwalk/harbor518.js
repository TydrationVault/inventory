import {swimLadders} from './courses518.js';
import {rampHeight} from './promenade-layout.js';
import {pierPlan} from './layout.js?v=0728212e06';
// Timber details shared by the main pier, marina and six casting bays.
// Every position is in metres. The walking shapes in fishing-route5166
// remain authoritative, including the ladder openings and boat gangway.
import {fingers,moor} from './fishing-route5166.js?v=18cdd21ccb';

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
export function decking(b,l,r,z,Z,y=2){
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
export function pile(b,x,z,y=2){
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
export function rail(b,x,z,X,Z,y=2,Y=y){
 const d=Math.hypot(X-x,Z-z);
 // Cut the same 1.76 m opening around each swim-up point. Interpolate
 // both cut ends on an incline so balusters still meet the planks.
 if(d>1.76&&Math.max(z,Z)>60)for(const [u,v] of swimLadders){
  const f=((u-x)*(X-x)+(v-z)*(Z-z))/(d*d);
  if(f*d<=.88||(1-f)*d<=.88)continue;
  const xAt=t=>x+(X-x)*t,zAt=t=>z+(Z-z)*t,yAt=t=>y+(Y-y)*t;
  if(Math.hypot(xAt(f)-u,zAt(f)-v)>.15)continue;
  const a=f-.88/d,c=f+.88/d;
  rail(b,x,z,xAt(a),zAt(a),y,yAt(a));
  rail(b,xAt(c),zAt(c),X,Z,yAt(c),Y);
  return
 }
 const n=Math.ceil(d/2.75);
 b.caster(false);
 for(let i=0;i<=n;i++){
  const u=i/n;
  baluster(b,x+(X-x)*u,y+(Y-y)*u,z+(Z-z)*u);
 }
 span(b,x,y,z,X,Y,Z)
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
 const graded=h>2;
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
  // High sockets accommodate the 16% grade on the shore-side pier.
  b.tube(x,-.107,-.515,x,graded?.113:.048,-.515,.131,.097,iron,8);
  tube(graded?.114:.049,-.515,graded?.147:.082,-.515,.081,gold);
  b.box(x,-.264,.103,.074,.093,.249,iron)
 }
 for(let y=-.16;y>=-h-1.01;y-=.32){
  b.box(0,y,.2,.986,.069,.185,gold);
  b.box(0,y+.041,.2,.756,.014,.133,grip);
  b.box(0,y,.296,.427,.033,.011,amber)
 }
 // Flat landings have inlaid grip strips. On the inclined landing
 // mark the top step itself to keep both handed versions instanced.
 if(graded)b.box(0,-.114,.203,.49,.012,.084,cream);
 else for(let i=-2;i<=2;i++)b.box(.143*i,.012,-.525,.084,.022,.384,i%2?gold:cream)
}

export function buildLadders(kit){
 const b=kit.build('Swimming • exit ladders');
 for(const [x,z,X,Z] of swimLadders){
  const h=x<-40?moor.height:rampHeight(z);
  const type=x<-40?'marina':h>2?'shore':'pier';
  b.repeat('Ladder • '+type,x,h,z,Math.atan2(x-X,z-Z),k=>ladder(k,h))
 }
 b.finish()
}

export function buildHarbor(kit){
 const b=kit.build('Marina • dock fingers');
 const H=moor.height,center=moor.x-7,left=center-1.5,right=center+1.5;
 decking(b,left,right,60,78.1,H);
 for(const [z,X] of fingers){
  const end=z===67?moor.pierEnd:z+1.1;
  // The narrow slips use short cross boards. Preserve the open launch
  // and the gangway leading to the charter boat at moor.stern.
  const l=z-1.1,w=X-right,length=end-l;
  const n=Math.round(w/.347);
  b.caster(true);
  b.box((X+right)/2,H-.2,(end+l)/2,w,.25,length,dark);
  b.caster(false);
  b.box((X+right)/2,H-.339,(end+l)/2,w,.105,length+.042,navy);
  for(let j=0;j<n;j++)b.box(right+w*(j+.5)/n,H-.039,(end+l)/2,
   length-.009,.078,w/n-.009,boards[(j+z)%boards.length],0,halfPi);
  pile(b,X-.25,z,H);pile(b,center-.4,z,H);
  for(const s of [-1,1]){
   const tip=Math.min(end-.223,z+s*.8);
   b.box(X-.11,H+.022,tip,.126,.044,.33,gold);
   b.box(X-.11,H+.052,tip,.098,.02,.256,amber)
  }
  b.repeat('Slip cleats',X-.941,H,z-.953,0,cleat)
 }
 b.caster(false);
 for(let i=0;i<24;i++)course(b,left,right,54+i/4,54+(i+1)/4,H*i/24,H*(i+1)/24,i);
 b.box(center,H/2-.177,57.025,3,.229,Math.hypot(6,H),dark,-Math.atan(H/6));
 for(const s of [-1,1]){
  const x=center+s*1.5;
  rail(b,x,54,x,60,0,H)
 }
 b.finish()
}

export function fishingPier(b){
 decking(b,pierPlan.edge,28,86,90);
 decking(b,28,33,77,99);
 rail(b,pierPlan.railEdge,86.1,28.12,86.1);
 rail(b,pierPlan.railEdge,89.9,28.12,89.9);
 for(const z of [77.12,98.88]){
  rail(b,28.12,z,28.12,z<86?86.10:89.90);
  rail(b,28.12,z,32.87,z)
 }
 for(const z of [79,82,85,91,94,97]){
  b.box(32.91,2.098,z,.176,.196,2.68,navy);
  b.box(32.91,2.213,z,.176,.038,2.68,oak);
  for(const d of [-1,1])b.box(32.91,2.239,z+d*1.218,.129,.016,.166,amber);
  b.repeat('Casting bay cleats',32.91,2.233,z-.909,halfPi,cleat)
 }
 for(const z of [77.43,83,88,93,98.57])for(const x of [28.42,32.58])pile(b,x,z);
}
