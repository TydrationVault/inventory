// One survey drives the terrain, tyre contacts, waypoint flags and racing line.
// Use the matching gate coordinates in the room and checkpoint518.
import {coastBend676} from './backdrop676.js';
export const circuit=[[-130,12.125],[-140,18.63],[-158,30],[-176,41.62],[-183,41.75],[-188,42],[-215,57],[-238,76],[-246,89],[-234,96],[-204,61],[-178,54],[-155,54],[-138,54],[-130,47.875],[-140,41.37],[-158,30],[-176,18.38],[-181,18.95],[-184,19.8],[-207,31],[-229,46],[-240,51],[-249,45],[-244,34],[-219,20],[-193,8],[-175,6],[-162,6],[-149,6],[-138,6]];
export const lap141=[...circuit.slice(2),...circuit.slice(0,2)];
export const coastRise689=x=>x< -170?coastBend676(x):0;
const abs=Math.abs,cap=a=>Math.min(1,Math.max(0,a)),ease=a=>{a=cap(a);return a*a*(3-2*a)};
export const width62=5.24,bridgeAngle=35*Math.PI/180,C=Math.cos(bridgeAngle),S=Math.sin(bridgeAngle);
export const crossingX=circuit[2][0];
export const bridgeXZ=(u,v)=>[crossingX+u*C-v*S,30-u*S-v*C];
export function bridgeUV(x,z){return [(x-crossingX)*C-(z-30)*S,-(x-crossingX)*S-(z-30)*C]}
export const bridgeJump=Object.freeze({lip:4.05,start:6,rise:.49,shoulder:3.55,slope:1.54*.49/1.95});
export function deck(u){
 const a=abs(u);
 if(a>bridgeJump.start)return 3.92*ease((16.7-a)/10.7);
 if(a<bridgeJump.lip)return 3.92+bridgeJump.rise*ease(a/bridgeJump.lip);
 const t=(bridgeJump.start-a)/(bridgeJump.start-bridgeJump.lip);
 return 3.92+bridgeJump.rise*t*t*(1.46-.46*t)
}
// Each table owns a signed run-up, a rounded leading lip and a longer
// landing cut. Takeoff velocity uses that same slope in both directions.
function jump(x,z,side,length,height,runout,dz=0){
 const dx=side*Math.sqrt(1-dz*dz);
 return {x,z,side,length,height,width:8.8,lip:x+dx*length,end:x+dx*(length+runout),
  dx,dz,runout,deck:false}
}
export function nearLip689(r,x,z,pad=0){
 const a=x-r.x,b=z-r.z,u=a*r.dx+b*r.dz;
 return u>=-pad&&u<=r.length+r.runout+pad&&Math.abs(a*r.dz-b*r.dx)<=width62+pad
}
export const tables=[
 jump(-178,41.75,-1,3.68,1.01,5.08),
 jump(-169,54,1,4.65,1.19,7.8),jump(-152.6,54,1,5.1,1.65,9.75),
 
 jump(-169.4,6,1,4.8,1.24,8.3),jump(-152.6,6,1,5.1,1.66,9.75),
 jump(-218.35,59.55,-1,4.68,1.36,8.65,.63),
 jump(-225.22,86.66,1,5.42,1.91,10.30,-.8),
 // Jump along the two diagonals in the inland return, clear of the bank.
 jump(-199.2,26.5,-1,4.65,1.18,7.24,.53),
 jump(-225.5,23.43,1,5.05,1.46,9.20,-.48)
];
export const cornerLights=[[-181,.33,-181,7],[-186,27,-184,20],[-207,39,-205,30],
 [-231,55,-229,46],[-253,53,-244,49],[-247,27,-241,32],
 [-224,15,-221,21],[-205,6,-207,14],[-125.2,54.2,-131,51],[-140,24.85,-140,18.9],[-140,35.15,-140,41.1]];
export const floods=[...tables.filter(r=>!r.dz).map(({lip,z})=>[lip,z===6?.32:z===54?59.68:z>30?35.86:24.14,lip,z]),...cornerLights,
 ...[[-188,34,-188,42],[-207,43,-207,52],[-226.65,57.22,-222.0,62.5],[-250,77,-242,80],
 [-246,103,-241,93],[-216.60,86.46,-221.97,82.32],[-188,60.6,-188,55]],
 ...[-1,1].map(k=>[...bridgeXZ(5.5*k,-4.05*k),...bridgeXZ(6.5*k,0)])];
export const gantry=[bridgeXZ(0,-4.22),bridgeXZ(0,4.22)];
// A shared survey for the road mesh, soft shoulder and visitor steering.
// Sweep out to both limits of the rental beach, with a narrower deck only
// where the upper and lower lanes share the central timber structure.
function survey(){
 const rows=[];
 function row(x,z,dx,dz,high=false,width=width62,skip=false){
  const m=Math.hypot(dx,dz);
  rows.push({x,z,dx:dx/m,dz:dz/m,high,width,skip})
 }
 function bend(x,z,dx,dz,k,l,n,width=width62){
  const p=rows.at(-1),u=p.x+p.dx*k,v=p.z+p.dz*k,U=x-dx*l,V=z-dz*l;
  for(let i=1;i<=n;i++){
   const t=i/n,a=1-t;
   const pos=(p,u,U,x)=>a*a*a*p+3*t*a*a*u+3*t*t*a*U+t*t*t*x;
   const tan=(p,u,U,x)=>a*a*(u-p)+2*a*t*(U-u)+t*t*(x-U);
   row(pos(p.x,u,U,x),pos(p.z,v,V,z),tan(p.x,u,U,x),tan(p.z,v,V,z),false,p.width+(width-p.width)*ease(t))
  }
 }
 // Sample the lip of every jump, including those facing into the
 // peninsula. Run the 3D ribbon at full resolution only on jump faces.
 function straight(to,z,dx){
  let from=rows.at(-1).x;
  const cuts=tables.filter(r=>r.z===z).flatMap(r=>[r.x,r.lip,r.end]).sort((a,b)=>(a-b)*dx);
  for(const stop of [...cuts,to]){
   if((stop-from)*dx<=0||(to-stop)*dx<0)continue;
   const n=Math.ceil(Math.abs(stop-from)/.38);
   for(let j=1;j<=n;j++)row(from+(stop-from)*j/n,z,dx,0);
   from=stop
  }
 }
 row(...circuit[0],0,1,false,4.42);
 for(const side of [1,-1]){
  const high=side===1;
  bend(-137.25,30-side*11.75,-1,0,3.383,4.004,32,4.46);
  bend(crossingX+16.7*C,30-side*16.7*S,-C,side*S,2.55,2.6,25,high?4.2:width62);
  rows.at(-1).high=high;
  for(let j=1;j<=29;j++){
   const d=16.7-10.7*j/29;
   row(crossingX+d*C,30-side*d*S,-C,side*S,high,high?4.2:width62)
  }
  if(!high)for(let j=1;j<32;j++){
   const d=6-12*j/32;
   row(crossingX+d*C,30-side*d*S,-C,side*S,false,4.65+.59*ease(abs(d)/6))
  }
  row(crossingX-6*C,30+side*6*S,-C,side*S,high,high?4.2:width62,high);
  for(let j=1;j<=29;j++){
   const d=6+10.7*j/29;
   row(crossingX-d*C,30+side*d*S,-C,side*S,high,high?4.2:width62)
  }
  const back=30+side*11.75;
  bend(-178,back,-1,0,2.66,2.43,22);
  if(high){
   // Outbound through the palm grove, bank round the tip, then sweep
   // back along the foam line. Both ends blend into parallel straights.
   straight(-187,back,-1);
   bend(-215,57,-.8,.6,12,11,49);
   bend(-238,76,-.74,.6726,10,10,92);
   bend(-246,89,0,1,5.3,6.32,31);
   bend(-234,96,.78,-.6258,6.72,5,32);
   bend(-204,61,.8,-.6,13.24,12.3,133);
   bend(-178,54,1,0,7.55,13,45);
  }else{
   // Round the palm-lined upper dune and rejoin the landward straight.
   
   bend(-200,27,-.848,.53,7.6,8.4,76);
   bend(-229,46,-.839,.544,11,10,99);
   bend(-240,51,-1,0,3.4,4.9,36);
   bend(-249,42,0,-1,4.97,4.97,40);
   bend(-240,31.4,.88,-.475,5.2,4.3,43);
   bend(-205,12.9,.901,-.434,13.4,12,111);
   bend(-178,6,1,0,10,9,67)
  }
  straight(-137.25,30+side*24,1);
  // Narrow continuously before the tight rental turn.
  for(let i=rows.length-1;i>=0&&rows[i].x>-144;i--)rows[i].width=width62-.78*ease((rows[i].x+144)/6.75);
  bend(-130,30+side*17.875,0,-side,4.004,3.383,36,4.42)
 }
 let distance=0;
 for(let i=0;i<rows.length;i++){
  if(i)distance+=Math.hypot(rows[i].x-rows[i-1].x,rows[i].z-rows[i-1].z);
  rows[i].distance=distance
 }
 return rows
}
export const route62=survey();
// Index the corridor once. Swept tyre tests query only nearby segments.
const cells=new Map(),cell=(x,z)=>Math.floor(x/4)+64*Math.floor(z/4);
for(let i=1;i<route62.length;i++){
 const a=route62[i-1],b=route62[i],dx=b.x-a.x,dz=b.z-a.z;
 const loX=Math.floor((Math.min(a.x,b.x)-6)/4),hiX=Math.floor((Math.max(a.x,b.x)+6)/4);
 const loZ=Math.floor((Math.min(a.z,b.z)-6)/4),hiZ=Math.floor((Math.max(a.z,b.z)+6)/4);
 const slice={x:a.x,z:a.z,dx,dz,inv:1/(dx*dx+dz*dz),w:(a.width+b.width)*.5};
 for(let j=loX;j<=hiX;j++)for(let k=loZ;k<=hiZ;k++){
  const id=j+64*k;
  if(!cells.has(id))cells.set(id,[]);
  cells.get(id).push(slice)
 }
}
export function onTrack62(x,z,pad=0){
 const list=cells.get(cell(x,z));
 if(!list)return false;
 for(const p of list){
  const u=x-p.x,v=z-p.z,t=cap((u*p.dx+v*p.dz)*p.inv);
  if((u-t*p.dx)**2+(v-t*p.dz)**2<=(p.w+pad)**2)return true
 }
 return false
}
function tabletop(x,z){
 for(const r of tables){
  const dx=x-r.x,dz=z-r.z;
  const edge=abs(dx*r.dz-dz*r.dx),run=dx*r.dx+dz*r.dz;
  if(edge>width62||run<0||run>r.length+r.runout)continue;
  const t=run/r.length;
  return r.height*ease((width62-edge)/1.17)*(t<1?t*t*(1.57-.57*t):ease((r.length+r.runout-run)/r.runout))
 }
 return 0
}
export const bermEdge=-124.62;
export const inAtvPark=(x,z)=>x>=-259.3&&x<=bermEdge&&z>=.95&&z<59.6+coastRise689(x);
export function terrain(x,z,feet=0){
 if(x< -259.6||x>bermEdge||z<.42||z>59.68+coastRise689(x))return 0;
 const u=abs((x-crossingX)*C-(z-30)*S),v=abs((x-crossingX)*S+(z-30)*C);
 if(v<4.36&&u<16.7){
  if(u<=6&&feet<2.72)return 0;
  const crown=deck(u);
  return crown+(u>6?.105*Math.sin(Math.PI*(u-6)/10.7)*v*v/15:0)
 }
 const end=abs(z-30);
 if(x< -229&&z>70){
  const lip=Math.hypot(x+237.4,z-88.64);
  return .92*ease((lip-7.15)/5.3)*ease((16.25-lip)/3.6)*ease((-229-x)/8)*ease((z-78)/9)
 }
 if(x< -229){
  const lip=Math.hypot(x+240,z-42);
  return .96*ease((lip-8.3)/5.81)*ease((16.2-lip)/2.6)*ease((-235-x)/5)*ease((z-28)/10)
 }
 const r=Math.hypot((end-17.875)*7.25/6.125,x+137.25),radius=7.25;
 const berm=1.12*ease((r-radius+.44)/5)*ease((radius+6.4-r)/1.9)*
  ease((end-12)/5)*ease((x+140)/4);
 const entry=1-ease((x+135)/5)*ease((21-z)/5);
 return Math.max(tabletop(x,z),berm*entry*ease((29.58-end)/1.7)*ease((bermEdge-x)/1.53))
}
export function bridgeClear(x,z,feet,r=.62){
 const u=abs((x-crossingX)*C-(z-30)*S),v=abs((x-crossingX)*S+(z-30)*C);
 if(u>16.7+r||v>4.32+r)return true;
 if(u<=6&&feet<2.72)return u<6-r&&Math.hypot(u-5.5,v-3.85)>.24+r;
 if(u<15.12&&abs(v-4.05)<r+.1)return feet>=deck(u)+1.03;
 if(u<6+r&&feet<2.72)return false;
 return true
}
