// Offshore geometry shares the coast's indexed tiles, culling, lights and material.
export const centerZ=60, radius=16, walkRadius=15.30;
const railR=radius-.19, steps=50, turn=2*Math.PI/steps, seatZ=73.25;
const benches=[], lamps=[3,6,19,22,28.4,33.1,37.5,41.9,46.55];
const polar=(r,a,y)=>[r*Math.sin(a),y,centerZ-r*Math.cos(a)];
// Three casting bays either side of the service counter. Leave room for
// the rod swing and the full approach to both neighbouring stalls.
export const counter={x:13.73,z:centerZ},castingRadius=14.32;
// Keep receipt IDs stable for in-flight catches and the daily tour. The
// two retired IDs alias a neighbour only for guiding a saved older task.
export const castingAngles=[-.525,-.373,-.221,.221,.373,.525];
export const bayNumbers=[1,2,3,3,4,4,5,6],activeBays=[0,1,3,4,6,7];
export const bayPoints=bayNumbers.map((number,id)=>{
 const a=castingAngles[number-1];
 return {x:castingRadius*Math.cos(a),z:counter.z+castingRadius*Math.sin(a),
  yaw:Math.PI/2+a,number,retired:!activeBays.includes(id)}
});
export const lampPositions=lamps.map(i=>polar(railR,i*turn,5.39));
export const dockSolids=[
 [counter.x-.07,counter.x+1.66,centerZ-1.4,centerZ+1.4,2,5.04],
 ...benches.flatMap(x=>[
  [x-1.29,x+1.29,seatZ-.356,seatZ+.256,2,2.507,'wood'],
  [x-1.29,x+1.29,seatZ+.237,seatZ+.36,2,2.973,'wood'],
  ...[-1.11,1.11].map(t=>[x+t-.048,x+t+.048,seatZ-.33,seatZ+.35,2,2.73,'wood'])
 ]),
 ...lamps.map(i=>{const [x,,z]=polar(railR,i*turn,0);return [x-.12,x+.12,z-.12,z+.12,2,5.94]})
];

export function buildDock(p,color,norm,idx,cursor){
 // Two unused vertex blocks used to hold the old deck and the rides. The
 // intervening arch and telescopes keep their original offsets.
 let v=243711;
 const ink=0x153954,blue=0x247195,teal=0x1e687c,wood=0xae7951,cedar=0x805139,
       bark=0x513630,brass=0xd69444,gold=0xffce71,cream=0xffefd0,light=0xffeba6;
 const palette=new Map();
 function face(c,a,b,d,e){
  const n=e?4:3;
  if(v<=252739&&v+n>252739)v=265634;
  if(v+n>295868||cursor+(e?6:3)>idx.length)throw Error('Dock exceeds reserved coast geometry');
  let rgb=palette.get(c);
  if(!rgb){rgb=[c>>16,(c>>8)&255,c&255].map(k=>(k/255)**2.2);palette.set(c,rgb)}
  const u=b[0]-a[0],w=b[1]-a[1],t=b[2]-a[2],x=d[0]-a[0],y=d[1]-a[1],z=d[2]-a[2];
  const nx=w*z-t*y,ny=t*x-u*z,nz=u*y-w*x,s=127/Math.hypot(nx,ny,nz);
  const normal=[Math.round(nx*s),Math.round(ny*s),Math.round(nz*s)];
  idx[cursor++]=v;idx[cursor++]=v+1;idx[cursor++]=v+2;
  if(e){idx[cursor++]=v;idx[cursor++]=v+2;idx[cursor++]=v+3}
  for(const q of e?[a,b,d,e]:[a,b,d]){
   const k=v++*3;p.set(q,k);norm.set(normal,k);color.set(rgb,k);
  }
 }
 function box(x,y,z,w,h,d,c,angle=0){
  const sx=Math.sin(angle),cx=Math.cos(angle);
  const corners=(Y)=>[[-1,-1],[-1,1],[1,1],[1,-1]].map(([a,b])=>[x+(a*w*cx-b*d*sx)/2,Y,z+(a*w*sx+b*d*cx)/2]);
  const top=corners(y+h/2),base=corners(y-h/2);
  face(c,...top);face(c,...base.slice().reverse());
  for(let i=0;i<4;i++){
   const j=(i+1)%4;
   face(c,base[i],base[j],top[j],top[i]);
  }
 }
 function post(x,z,y,Y,r,R,c,n=8){
  const circle=(a,h,r)=>[x+r*Math.cos(a),h,z+r*Math.sin(a)];
  for(let i=0;i<n;i++){
   const a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n;
   const U=circle(a,Y,R),V=circle(b,Y,R);
   face(c,circle(a,y,r),U,V,circle(b,y,r));
   face(c,[x,Y,z],V,U);
  }
 }
 function ring(r,R,y,c,n=steps){
  for(let i=0;i<n;i++){
   const a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n;
   face(c,polar(r,a,y),polar(r,b,y),polar(R,b,y),polar(R,a,y));
  }
 }
 // The last approach plank ends at the circle's tangent. Fill the two
 // curved corners and join the rails at the actual ends of the entry arc.
 for(const side of [-1,1]){
  const q1=polar(radius,turn*side,2),q2=polar(radius,2*turn*side,2);
  const path=[[q2[0],2,44],polar(radius,0,2),q1,q2];
  if(side<0)path.splice(1,3,q2,q1,path[1]);
  face(wood,...path);
 }
 for(let i=0;i<steps;i++){
  const a=i*turn,b=(i+1)*turn,mid=(a+b)/2;
  const A=polar(radius,a,2),B=polar(radius,b,2);
  face(0xb58a60,[0,2,centerZ],polar(15,b,2),polar(15,a,2));
  face(i%2===0?wood:0xb78157,polar(15.14,a,2),polar(15.14,b,2),B,A);
  face(cedar,A,B,polar(radius,b,1.50),polar(radius,a,1.50));
  const span=2*railR*Math.sin(turn/2);
  if(i%2===0){
   const [X,,Z]=polar(15.48,a,0);
   box(X,.74,Z,.34,1.94,.34,bark,a);
   box(X,1.42,Z,.45,.19,.45,wood,a);
   box(X,.36,Z,.36,.13,.36,ink,a);
  }
  if(i<2||i>steps-3)continue;
  // Chamfered edge, blue posts, two narrow rails and a blond handrail.
  const [X,,Z]=polar(railR,a,0);
  box(X,2.47,Z,.152,.98,.152,blue,a);
  box(X,2.08,Z,.216,.16,.216,ink,a);
  box(X,2.89,Z,.176,.08,.176,brass,a);
  const [u,,w]=polar(railR*Math.cos(turn/2),mid,0);
  box(u,2.97,w,span+.022,.105,.155,0xe2b774,mid);
  for(const h of [2.33,2.62])box(u,h,w,span,.048,.048,blue,mid);
  box(u,1.86,w,span+.02,.12,.5,ink,mid);
 }
 const [endX,,endZ]=polar(railR,(steps-2)*turn,0);
 box(endX,2.47,endZ,.152,.98,.152,blue,(steps-2)*turn);
 box(endX,2.08,endZ,.216,.16,.216,ink,(steps-2)*turn);
 box(endX,2.89,endZ,.176,.08,.176,brass,(steps-2)*turn);
 ring(15,15.105,2,ink);ring(15.105,15.14,2,brass);
 // Eight-point compass rose: contrasting halves are cut from brass,
 // bleached timber and teal, with an open wood background.
 const h=2.014;
 ring(3.53,3.60,h,brass);ring(3.36,3.53,h,ink);ring(3.31,3.36,h,cream);
 ring(2.96,2.99,h,teal);
 for(let i=0;i<32;i++){
  const a=i*2*Math.PI/32,r=i%4?3.12:3.01;
  face(i%4?brass:ink,polar(3.28,a-.023,h),polar(r,a,h),polar(3.28,a+.023,h));
 }
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4,l=polar(.78,a-Math.PI/8,h),r=polar(.78,a+Math.PI/8,h),tip=polar(i%2?2.06:2.88,a,h),o=[0,h,centerZ];
  face(i%2?teal:ink,o,tip,l);face(i%2?cream:gold,o,r,tip);
 }
 post(0,centerZ,h,h+.003,.29,.29,brass,16);
 post(0,centerZ,h+.003,h+.004,.19,.19,ink,16);
 // The seating nook leaves the middle and both activity areas open.
 for(const x of benches){
  const z=seatZ;
  for(const dx of [-1.11,1.11]){
   for(const dz of [-.24,.24])box(x+dx,2.22,z+dz,.083,.44,.088,ink);
   box(x+dx,2.4,z,.09,.1,.75,teal);
   box(x+dx,2.68,z+.32,.085,.55,.08,ink);
   box(x+dx,2.55,z-.24,.074,.26,.074,ink);
   box(x+dx,2.7,z+.01,.096,.06,.68,brass);
  }
  for(let i=0;i<5;i++)box(x,2.475,z-.30+i*.125,2.58,.064,.112,i%2?wood:0xc48b53);
  for(let i=0;i<3;i++)box(x,2.616+i*.146,z+.267,2.58,.13,.06,i%2?0xb8794b:0xcb935a);
 }
 for(const i of lamps){
  const [x,,z]=polar(railR,i*turn,0);
  post(x,z,2,2.37,.18,.15,ink);
  post(x,z,2.37,5.03,.094,.065,ink);
  post(x,z,4.89,5.025,.099,.1,brass);
  // The dock lanterns share their glass and frames with the pier.
 }
 return cursor
}
