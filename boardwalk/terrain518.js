// 6.2. The two crossings share X/Z but never the riding surface.
// North and south doubles launch along +X. Gates match the room.
export const circuit=[[-78,16],[-88,20],[-98,30],[-108,40],[-152,44],[-142,54],[-116,54],[-88,54],[-78,44],[-88,40],[-98,30],[-108,20],[-152,16],[-142,6],[-116,6],[-88,6]];
const abs=Math.abs,cap=a=>Math.min(1,Math.max(0,a)),ease=a=>{a=cap(a);return a*a*(3-2*a)};
export const width62=5.24,bridgeAngle=35*Math.PI/180,C=Math.cos(bridgeAngle),S=Math.sin(bridgeAngle);
export const bridgeXZ=(u,v)=>[-98+u*C-v*S,30-u*S-v*C];
export function bridgeUV(x,z){return [(x+98)*C-(z-30)*S,-(x+98)*S-(z-30)*C]}
export const bridgeJump=Object.freeze({lip:4.05,start:6,rise:.49,shoulder:3.55,slope:1.54*.49/1.95});
export function deck(u){
 const a=abs(u);
 if(a>bridgeJump.start)return 3.92*ease((16.7-a)/10.7);
 if(a<bridgeJump.lip)return 3.92+bridgeJump.rise*ease(a/bridgeJump.lip);
 const t=(bridgeJump.start-a)/(bridgeJump.start-bridgeJump.lip);
 return 3.92+bridgeJump.rise*t*t*(1.46-.46*t)
}
export const tables=[54,6].flatMap(z=>[
 {x:-139.4,z,side:1,length:4.8,height:1.24,width:8.8,lip:-134.6,end:-126.3,deck:false},
 {x:-108.5,z,side:1,length:5.1,height:1.66,width:8.8,lip:-103.4,end:-93.15,deck:false}
]);
export const cornerLights=[1,-1].flatMap(k=>[1,-1].map(s=>[k<0?-155:-76,30+26*s,k<0?-149:-81,30+20*s]));
export const floods=[...tables.map(({lip,z})=>[lip,z===6?.4:59.6,lip,z]),...cornerLights,
 ...[18.25,41.75].map(z=>[-129,z<30?23.9:36.1,-129,z]),
 ...[-1,1].map(k=>[...bridgeXZ(5.5*k,-4.05*k),...bridgeXZ(6.5*k,0)])];
export const gantry=[[-78-width62,16],[-78+width62,16]];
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
 row(-79,14,0,1);
 for(const side of [1,-1]){
  const high=side===1;
  bend(-98+16.7*C,30-side*16.7*S,-C,side*S,3.39,2.66,24,high?4.2:width62);
  rows.at(-1).high=high;
  for(let j=1;j<=29;j++){
   const d=16.7-10.7*j/29;
   row(-98+d*C,30-side*d*S,-C,side*S,high,high?4.2:width62)
  }
  if(!high)for(let j=1;j<32;j++){
   const d=6-12*j/32;
   row(-98+d*C,30-side*d*S,-C,side*S,false,4.65+.59*ease(abs(d)/6))
  }
  row(-98-6*C,30+side*6*S,-C,side*S,high,high?4.2:width62,high);
  for(let j=1;j<=29;j++){
   const d=6+10.7*j/29;
   row(-98-d*C,30+side*d*S,-C,side*S,high,high?4.2:width62)
  }
  // Long return run into a constant-radius western hairpin. The shallow
  // rollers are low enough to absorb on the suspension at cruising speed.
  const back=30+side*11.75;
  bend(-119.5,back,-1,0,2.82,3.25,24);
  for(let i=1;i<=90;i++)row(-119.5-i*26.5/90,back,-1,0);
  const z=30+side*24;
  bend(-152.125,30+side*17.875,0,side,3.383,3.383,28);
  bend(-146,z,1,0,3.383,3.383,28);
  // Sample each lip explicitly so visible takeoff position matches physics.
  let from=-146;
  for(const to of [...tables.filter(r=>r.z===z).flatMap(r=>[r.x,r.lip,r.end]),-87]){
   const n=Math.ceil((to-from)/.32);
   for(let j=1;j<=n;j++)row(from+(to-from)*j/n,z,1,0);
   from=to
  }
  bend(-79,30+side*16,0,-side,4.418,4.418,36)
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
export function tabletop(x){
 const r=x< -117?tables[0]:tables[1];
 if(x<r.x||x>r.end)return 0;
 if(x<r.lip){
  const t=(x-r.x)/r.length;
  return r.height*t*t*(1.57-.57*t)
 }
 return r.height*ease((r.end-x)/(r.end-r.lip))
}
export const bermEdge=-73.65;
export const inAtvPark=(x,z)=>x>=-159.3&&x<=bermEdge&&z>=.95&&z<59.6;
export function terrain(x,z,feet=0){
 if(x< -159.6||x>bermEdge||z<.42||z>59.58)return 0;
 const u=abs((x+98)*C-(z-30)*S),v=abs((x+98)*S+(z-30)*C);
 if(v<4.36&&u<16.7){
  if(u<=6&&feet<2.72)return 0;
  const crown=deck(u);
  return crown+(u>6?.105*Math.sin(Math.PI*(u-6)/10.7)*v*v/15:0)
 }
 const end=abs(z-30),side=abs(end-24);
 const top=tabletop(x)*ease((5.25-side)/1.17);
 const west=x< -141;
 const r=west?Math.hypot(end-17.875,x+146):Math.hypot(end-16,x+87);
 const radius=west?6.125:8;
 const berm=1.12*ease((r-radius+.44)/5)*ease((radius+6.4-r)/1.9)*
  (west?ease((-141-x)/5):ease((end-12)/5)*ease((x+90)/4));
 const entry=1-ease((x+85)/6)*ease((21-z)/5);
 const rollers=x< -122&&x> -143&&end<16.86?.135*ease((4.9-abs(end-11.75))/1.8)*
  ease((-122-x)/3)*ease((x+143)/3)*(1-Math.cos(1.27*(x+122))):0;
 return Math.max(top,berm*entry*ease((29.58-end)/1.7)*ease((bermEdge-x)/1.53),rollers)
}
export function bridgeClear(x,z,feet,r=.62){
 const u=abs((x+98)*C-(z-30)*S),v=abs((x+98)*S+(z-30)*C);
 if(u>16.7+r||v>4.32+r)return true;
 if(u<=6&&feet<2.72)return u<6-r&&Math.hypot(u-5.5,v-3.85)>.24+r;
 if(u<15.12&&abs(v-4.05)<r+.1)return feet>=deck(u)+1.03;
 if(u<6+r&&feet<2.72)return false;
 return true
}
