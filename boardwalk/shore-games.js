// All scenery uses the coast texture atlas. Reuse the repeated trim and
// geometry on each beach without adding lights, shadows or frame updates.
import {courts,courtYaw,courtBenches,duneCenters,dunePalms,driftwood,duneLogs} from './shore-layout.js';
import {sandRise} from './coast-tide.js';

import {hubBoxes,hubRoofs,paths,cabins,umbrellas} from './hub-layout.js';
import solids,{roofs} from './solids.js?v=0728212e06';
import {footprint,placementGrid} from './placement.js';

// Validate each fixture before instancing: the combined world-space
// bounds of both beaches would incorrectly block the intervening pier.
// Reuse one successful reservation across room changes.
let reserved=false;
function checkPlacements(){
 if(reserved)return;
 const plan=placementGrid();
 function reserve(id,boxes){
  if(!plan.place(id,boxes,.04))throw Error(id+' conflicts with '+plan.conflict(id,boxes,.04));
 }
 const own=new Set([...hubBoxes,...hubRoofs]);
 reserve('Existing buildings and furniture',[...solids,...roofs].filter(b=>!own.has(b)&&b[3]>0&&b[2]<60));
 reserve('Walkway',paths.map(b=>b.concat([.01,2.27])));
 for(const [i,[x,z]]of courts.entries())reserve('Court '+i,[footprint(x,z,0,4.54,8.04,2.94)]);
 for(const [i,[x,z]]of courtBenches.entries())reserve('Court bench '+i,[footprint(x,z,0,.425,1.36,1)]);
 for(const [i,[x,z,a]]of cabins.entries())reserve('Cabana '+i,[footprint(x,z,0,1.59,1.46,3.35,a)]);
 for(const [i,[x,z]]of umbrellas.entries())reserve('Parasol '+i,[footprint(x,z,0,1.51,1.51,2.92)]);
 for(const [i,[x,z,a,k]]of dunePalms.entries())reserve('Palm '+i,[footprint(x,z,0,.26*k,.26*k,4.64*k,a)]);
 for(let i=0;i<duneLogs.length;i+=3)reserve('Driftwood '+i,duneLogs.slice(i,i+3));
 reserved=true
}

const pine='wood:#f0c47f',teak='wood:#a05c37',oak='wood:#ce8550',silver='metal:#b4c2cb',
 navy='paint:#18536a',coral='paint:#df5236',sun='paint:#ffb938',rope='rope:#ebc381',
 tape='fabric:#fff7de',mesh='rope:#253f4d',line='rope:#ff6d38',twine='rope:#815438';
const sides=[-1,1],tau=Math.PI*2;
const rod=(b,p,q,r,m,n=6)=>b.tube(...p,...q,r,r,m,n);
function court(b){
 // Full 16 × 8 metre court. The sideline rope and its thin white inner
 // piping sit on the sand, so runners step over them without collision.
 for(const s of sides){
  rod(b,[-8,.026,4*s],[8,.026,4*s],.033,line);
  rod(b,[-8,.028,3.956*s],[8,.028,3.956*s],.015,tape,5);
  rod(b,[8*s,.026,-4],[8*s,.026,4],.033,line);
  rod(b,[7.956*s,.028,-4],[7.956*s,.028,4],.015,tape,5);
  for(const e of sides){
   const x=e*8,z=s*4;
   b.tube(x,-.029,z,x,.073,z,.067,.058,teak,8);
   b.tube(x,.073,z,x,.087,z,.058,.037,sun,8)
  }
  const z=4.36*s;
  b.tube(0,-.057,z,0,2.724,z,.139,.112,oak,10);
  b.tube(0,.002,z,0,.292,z,.18,.158,teak,10);
  b.tube(0,.254,z,0,.357,z,.163,.152,coral,10);
  b.tube(0,.357,z,0,.414,z,.152,.149,tape,10);
  b.tube(0,2.551,z,0,2.714,z,.129,.129,navy,10);
  b.tube(0,2.714,z,0,2.793,z,.146,.109,pine,10);
  for(const y of [1.346,2.421]){
   for(let k=-1;k<=1;k++){
    const h=y+k*.033;
    b.tube(0,h,z,0,h+.027,z,.152,.154,rope,9)
   }
   rod(b,[0,y,z],[0,y,4.06*s],.019,twine);
   b.box(.147,y,z,.033,.089,.097,silver)
  }
  b.box(0,1.892,s*4.061,.04,1.125,.057,tape);
  // Flexible red and cream antenna on the two edges of the net.
  for(let i=0;i<7;i++)rod(b,[0,2.39+.076*i,s*4.067],[0,2.466+.076*i,s*4.067],.017,i%2?tape:coral)
 }
 // Bow the mesh slightly between posts. The top tape and every vertical
 // strand follow the same parabola. Thin woven strips use a single draw.
 const lift=z=>.078*((z/4.06)**2-1);
 const strands=56;
 for(let j=0;j<=strands;j++){
  const z=8.12*j/strands-4.06,h=lift(z);
  b.box(0,1.881+h,z,.011,1.063,.012,mesh)
 }
 for(let j=0;j<8;j++){
  const z=-4.06+j*1.015,z2=z+1.015;
  for(let i=0;i<=8;i++){
   const y=1.344+.135*i;
   rod(b,[0,y+lift(z),z],[0,y+lift(z2),z2],i===8?.037:i===0?.023:.0065,i===8?tape:i===0?rope:mesh,i===8?7:4)
  }
  const v=2.358;
  rod(b,[0,v+lift(z),z],[0,v+lift(z2),z2],.024,navy,5)
 }
}
function courtBench(b){
 for(const s of sides){
  const x=s*1.091;
  b.box(x,.24,0,.118,.112,.66,teak);
  b.box(x,.47,-.325,.115,1.018,.109,teak);
  for(const k of sides){
   const z=k*.204;
   b.box(x,.216,z,.125,.454,.129,oak);
   b.box(x,.066,z,.146,.118,.144,navy);
   b.box(x,.391,z,.135,.067,.151,silver)
  }
  b.box(x,.394,0,.108,.057,.641,teak)
 }
 for(let i=0;i<5;i++)b.box(0,.431,-.244+.127*i,2.72,.067,.113,i%2?pine:oak);
 for(let i=0;i<3;i++){
  const y=.612+.138*i;
  b.box(0,y,-.285,2.72,.119,.041,i===2?navy:pine);
  for(const s of sides)rod(b,[s*1.091,y,-.273],[s*1.091,y,-.256],.019,silver)
 }
 b.box(0,.209,-.06,2.242,.092,.076,teak)
}

function fanPalm(b){
 const bark=['wood:#a45c36','wood:#be8352','wood:#d8955e','wood:#8b5837'];
 const trunk=t=>[.641*t*t-.149*t,4.68*t-.057,.167*t*t],n=16;
 for(let i=0;i<n;i++){
  const t=i/n,r=.231-.119*t;
  b.tube(...trunk(t),...trunk((i+.92)/n),r*.941,r*1.04,bark[i%3],8);
  b.tube(...trunk((i+.912)/n),...trunk((i+1.013)/n),r*1.18,r*.917,bark[3],8)
 }
 const [x,y,z]=trunk(1);
 for(let j=0;j<5;j++)b.ball(x+.162*Math.cos(j*1.24),y-.123,z+.162*Math.sin(j*1.24),.113,.153,.115,'wood:#8c6027',6);
 // Split leaflets give the silhouettes gaps and cast different highlights
 // on the two halves. A short folded rib hides the seams at the crown.
 const tint=['leaf:#347955','leaf:#63aa56','leaf:#87b843','leaf:#279460'];
 for(let j=0;j<13;j++){
  const a=2.4*j,u=Math.cos(a),v=Math.sin(a);
  const r=j<4?1.635:2.13+.37*Math.sin(3.7*j),height=j<4?1.08:j<9?-.16:-.969;
  const at=(t,k=0)=>{
   const width=.305*k*Math.sin(Math.PI*t);
   return [x+u*r*t-v*width,y+1.007*Math.sin(2.882*t)+height*t-.48*Math.abs(width),z+v*r*t+u*width]
  };
  rod(b,at(0),at(.244),.026,tint[j%4],4);
  for(let i=0;i<8;i++){
   const t=i/8,w=(i+1)/8;
   for(const s of sides)b.quad(at(t),at(w),at(Math.min(.997,w+.063),s),at(t+.082,s*.78),tint[(j+(s<0?0:1))%4])
  }
 }
}
function sunbleachedLog(b){
 const silverwood='wood:#ae9477',core='wood:#e1bf92',bark='wood:#88705c';
 const knots=[[-1.32,.141,.116,.086],[-.631,.204,-.037,.186],[.515,.185,.067,.175],[1.31,.116,-.021,.118]];
 for(let i=1;i<knots.length;i++){
  const [x,y,z,r]=knots[i-1],[u,v,w,R]=knots[i];
  b.tube(x,y,z,u,v,w,r,R,i===2?silverwood:core,9);
  for(let k=0;k<4;k++){
   const a=k*1.161+.318;
   const p=(x,y,z,d)=>[x,y+Math.sin(a)*d,z+Math.cos(a)*d];
   rod(b,p(x,y,z,r*.94),p(u,v,w,R*.94),.014,k%2?core:bark,4)
  }
 }
 b.tube(-.318,.219,.028,-.674,.392,-.121,.097,.048,bark,7);
 b.tube(-.674,.392,-.121,-.701,.406,-.132,.042,.038,core,7);
 b.tube(.183,.146,.113,.508,.27,.286,.081,.034,silverwood,7);
 b.tube(1.31,.116,-.021,1.316,.116,-.021,.096,.096,bark,8)
}
// Keep low grasses out of doorways, gaming surfaces and planks.
const noGrass=[...paths,...solids.filter(q=>q[4]<.59&&q[2]<60&&q[3]>0),
 ...courts.map(([x,z])=>[x-4.12,x+4.12,z-8.12,z+8.12])];
const onSand=(x,z)=>!noGrass.some(([l,r,t,b])=>x>l-.22&&x<r+.22&&z>t-.22&&z<b+.22);
export function sportsAndDunes(kit,tuft){
 checkPlacements();
 const west=kit.build('Beach walk • Twin volleyball courts');
 for(const [x,z] of courts)west.repeat('Beach volleyball nets and lines',x,0,z,courtYaw,court);
 for(const [x,z,a] of courtBenches)west.repeat('Courtside timber benches',x,0,z,a,courtBench);
 west.finish();
 const b=kit.build('Beach walk • Dune islands');
 const add=(id,x,z,a,make,k)=>{
  if(make!==tuft||onSand(x,z))b.repeat(id,x,sandRise(x,z),z,a,make,k)
 };
 for(const [x,z,a,k] of dunePalms)add('Coconut palms',x,z,a,fanPalm,k);
 for(const [x,z,a,k] of driftwood)add('Salt-worn driftwood',x,z,a,sunbleachedLog,k);
 // Grass follows the rendered triangles. Open spaces between arcs stay
 // available for digging and are not marked as solid obstacles.
 for(const [n,[u,v]] of duneCenters.entries()){
  for(let j=0;j<18;j++){
   const a=.18*j+.91*n,r=2.24+.64*Math.sin(j*7.86+n);
   add('Sea oat arcs',u+1.12*r*Math.cos(a),v+.693*r*Math.sin(a),a,tuft,.744+.312*Math.sin(j*1.72))
  }
 }
 for(const [x,z] of dunePalms){
  for(let i=0;i<6;i++){
   const a=tau*i/6;
   add('Sea oat arcs',x+.469*Math.cos(a),z+.469*Math.sin(a),a,tuft,.646+.142*Math.cos(i*1.8))
  }
 }
 // Salt-tolerant grass takes root on the lee side of the logs, along
 // court sidelines and beyond the three stair landings. Same draw batch.
 const beds=[...driftwood.map(([x,z,a,k])=>[x+.58*Math.sin(a),z+.58*Math.cos(a),a,k]),
  ...courts.flatMap(([x,z])=>sides.flatMap(s=>[[x-1.14,z+s*8.73,.12,.81],[x+4.82,z+s*7.42,1.42,.7],[x-4.84,z+s*7.47,-1.14,.68]])),
  ...[-55,-8.65,36].flatMap(x=>sides.map(s=>[x+3.87*s,2.73,.93*s,.87]))];
 for(const [i,[x,z,yaw,size]] of beds.entries())for(let j=-3;j<=3;j++){
  const u=j*.27*size,v=.185*Math.sin(1.91*j+i);
  add('Sea oat arcs',x+u*Math.cos(yaw)+v*Math.sin(yaw),z-u*Math.sin(yaw)+v*Math.cos(yaw),i+.768*j,tuft,size*(.78+.206*Math.sin(i+j)))
 }
 return b.finish()
}
