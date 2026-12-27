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
 const n=Math.ceil(Math.hypot(X-x,Z-z)/2.75);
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

// The XZ reference is the lip of each exit, local +Z is the sea.
export function swimLadder(b,x,z,top,s=0){
 const piece=(u,y,v,w,h,d,c)=>s?b.box(x+s*v,y,z+u,d,h,w,c):b.box(x+u,y,z+v,w,h,d,c);
 b.caster(false);
 for(const side of [-1,1]){
  const u=.51*side;
  piece(u,(top-.34)/2,.166,.101,top+1.82,.105,cream);
  piece(u,top+.705,-.153,.122,.125,.74,gold);
  piece(u,top+.344,-.47,.111,.72,.116,cream);
  for(const y of [top-.13,top+.42])piece(u,y,.166,.12,.147,.126,'paint:#ed543b');
  piece(u,top+.776,-.143,.084,.026,.263,amber)
 }
 for(let y=top-.16;y> -1.09;y-=.32)piece(0,y,.166,1.032,.084,.19,gold);
 for(let k=-2;k<=2;k++)piece(k*.14,top+.015,-.598,.078,.025,.27,cream)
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
   b.box(X-.11,H+.022,z+s*.8,.126,.044,.33,gold);
   b.box(X-.11,H+.052,z+s*.8,.098,.02,.256,amber)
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
 swimLadder(b,center,78.1,H);
 b.finish()
}

export function fishingPier(b){
 decking(b,pierPlan.edge,28,86,90);
 decking(b,28,33,77,99);
 rail(b,pierPlan.railEdge,86.1,28.12,86.1);
 rail(b,pierPlan.railEdge,89.9,23.12,89.9);rail(b,24.88,89.9,28.12,89.9);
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

 swimLadder(b,24,90,2)
}
