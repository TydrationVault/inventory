// Five and a half metre open-cockpit double. One rotomoulded shell, two
// moulded seats and two feathered paddles, each a single atlas-finished
// draw. All positions share the stern paddler's waterline pivot, +Z bow.
import * as T from './three.js?v=18a1fb25';
import {batch} from './tackle.js?v=2612271115';
import {weather} from './coast-finish.js';

// Distance between the two seats, and how far the pair sit below the
// height of the old single seat. poses.js uses the same drop.
export const SEAT=1.62,DROP=.085;
const {PI,cos,sin,min,max,abs,hypot,sqrt}=Math,sides=[-1,1];
const cream=0xf4ead6,ink=0x15242f,rubber=0x25323a,pad=0x2f4450,teal=0x0f8d92,metal=0xc3cdd0,cord=0xf2e6c4;
const mid=.80,half=2.75,flat=.78;
const smooth=(x,a,b)=>{const t=max(0,min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
const ease=(v,a)=>{
 for(let i=1;i<a.length;i++)if(v<=a[i][0]||i===a.length-1){
  const p=a[i-1],q=a[i],P=a[i-2]||p,Q=a[i+1]||q,h=q[0]-p[0],t=max(0,min(1,(v-p[0])/h));
  const m=(q[1]-P[1])/(q[0]-P[0]||1)*h,n=(Q[1]-p[1])/(Q[0]-p[0]||1)*h;
  return (2*t**3-3*t*t+1)*p[1]+(t**3-2*t*t+t)*m+(3*t*t-2*t**3)*q[1]+(t**3-t*t)*n
 }
};
// Half beam from midships to either stem. The bow is a little finer.
const beam=[[0,.428],[.9,.424],[1.3,.398],[1.7,.336],[2.1,.236],[2.45,.127],[2.66,.052],[2.75,.014]];
const width=z=>{const d=z-mid;return ease(abs(d)*(d>0?1.015:.985),beam)};
const rise=z=>{const d=max(0,abs(z-mid)-flat);return .056*d*d};
const sheer=z=>.135+rise(z)*1.12;
const crown=z=>.135*(1-.62*smooth(abs(z-mid),1.45,half));
function deck(x,z){
 const w=width(z);
 return sheer(z)+crown(z)*max(0,1-(x/w)**2)**.72
}
// Moulded colour runs from sun yellow amidships to coral at both ends.
const sun=new T.Color(0xffc62e),amber=new T.Color(0xff8a1f),coral=new T.Color(0xe8402c),shade=new T.Color();
function fade(z){
 const u=smooth(abs(z-mid),.95,2.65);
 return shade.copy(sun).lerp(amber,min(1,u*2)).lerp(coral,max(0,u*2-1)).getHex()
}
// Average the normals of faces that meet at a shallow angle. Edges of the
// coaming and hardware stay crisp, and the shell reads as one moulding.
function mould(mesh,limit=.62){
 const g=mesh.geometry,p=g.attributes.position,n=g.attributes.normal,face=[],spots=new Map();
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();
 for(let i=0;i<p.count;i+=3){
  a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1).sub(a);c.fromBufferAttribute(p,i+2).sub(a);
  const f=b.cross(c).toArray(),l=hypot(...f)||1;face.push([f[0]/l,f[1]/l,f[2]/l,l]);
  for(let j=0;j<3;j++){
   const k=Math.round(p.getX(i+j)*2500)+','+Math.round(p.getY(i+j)*2500)+','+Math.round(p.getZ(i+j)*2500);
   let s=spots.get(k);if(!s)spots.set(k,s=[]);s.push(i/3)
  }
 }
 for(let i=0;i<p.count;i++){
  const k=Math.round(p.getX(i)*2500)+','+Math.round(p.getY(i)*2500)+','+Math.round(p.getZ(i)*2500);
  const f=face[Math.floor(i/3)];let x=0,y=0,z=0;
  for(const j of spots.get(k)){
   const q=face[j];
   if(q[0]*f[0]+q[1]*f[1]+q[2]*f[2]<limit)continue;
   x+=q[0]*q[3];y+=q[1]*q[3];z+=q[2]*q[3]
  }
  const l=hypot(x,y,z)||1;n.setXYZ(i,x/l,y/l,z/l)
 }
 return mesh
}
// Skin a run of equal-length rings. Panels face outward for rings that
// turn clockwise seen from the bow.
function skin(b,rings,color,closed=true){
 for(let i=1;i<rings.length;i++){
  const p=rings[i-1],q=rings[i],n=p.length;
  for(let k=0;k<(closed?n:n-1);k++){
   const l=(k+1)%n;b.panel(p[k],p[l],q[l],q[k],typeof color==='function'?color(i,k):color)
  }
 }
}
function pipe(b,points,r,color,n=7){
 for(let i=1;i<points.length;i++)b.tube(...points[i-1],...points[i],r,r,color,n)
}
const wells=[0,SEAT].map(z=>({z:z-.055,a:.312,l:.735}));
// Fuller than an ellipse, so knees and hips have room at the sides.
const rim=(w,t,k=1)=>{
 const c=cos(t),s=sin(t);
 return [w.a*k*Math.sign(c)*abs(c)**.8,w.z+w.l*(1-(1-k)*w.a/w.l)*Math.sign(s)*abs(s)**.86]
};
const open=(w,z)=>{
 const v=abs(z-w.z)/w.l;
 return v>=1?0:w.a*(max(0,1-v**(2/.86)))**.4
};
function shell(parent){
 const b=batch(),rows=[];
 for(let i=0;i<=15;i++)rows.push(mid-half+(i/15)*(wells[0].z-wells[0].l-mid+half));
 for(const [i,w] of wells.entries()){
  for(let j=1;j<=18;j++)rows.push(w.z-w.l*cos(j*PI/18));
  if(!i)for(let j=1;j<4;j++)rows.push(w.z+w.l+(wells[1].z-wells[1].l-w.z-w.l)*j/4)
 }
 rows.push(wells[1].z-wells[1].l);
 for(let i=1;i<=15;i++)rows.push(wells[1].z+wells[1].l+(i/15)*(mid+half-wells[1].z-wells[1].l));
 rows.sort((p,q)=>p-q);
 const lines=rows.filter((z,i)=>!i||z-rows[i-1]>.0004);
 // Round bilge with a shallow keel, up to the seam between the shells.
 const under=lines.map(z=>{
  const w=width(z),top=sheer(z),low=-.158+rise(z)*.93,out=[];
  for(let k=-7;k<=7;k++){
   const u=k/7,s=Math.sign(u)*sin(abs(u)*PI/2)**.86;
   const h=(1-cos(abs(u)*PI/2)**.82);
   out.push([w*s*(1-.03*(1-abs(u))),low+(top-.014-low)*h-(abs(u)<.06?.012:0),z])
  }
  return out
 });
 skin(b,under,(i,k)=>k<3||k>10?cream:teal,false);
 // Rolled seam strip. It stands proud of both halves like a real weld.
 for(const s of sides){
  skin(b,lines.map(z=>{
   const w=width(z),y=sheer(z);
   return [[s*w*.998,y-.016,z],[s*(w+.011),y-.011,z],[s*(w+.013),y,z],[s*(w+.007),y+.011,z],[s*w*.985,y+.013,z]]
  }),ink,false);
  skin(b,lines.map(z=>{
   const w=width(z),hole=max(0,...wells.map(q=>open(q,z))),out=[];
   for(let k=0;k<=9;k++){
    const u=1-(k/9)**.8*(1-hole/w),x=u*w*.988;
    out.push([s*x,deck(x,z)+.006,z])
   }
   return out
  }),i=>fade(lines[i]),false)
 }
 // Close the bilge at both stems, then wrap each tip in a rubber bumper.
 for(const s of sides){
  const z=mid+s*half,r=under[s<0?0:lines.length-1],c=[0,sheer(z),z];
  for(let k=1;k<r.length;k++)b.tri(r[k-1],r[k],c,cream);
  const rings=[];
  for(let i=0;i<=7;i++){
   const v=i/7,at=z-s*.19*(1-v),grow=.012*smooth(v,0,.2),end=v===1;
   rings.push(Array.from({length:16},(_,k)=>{
    const q=k*PI/8,C=cos(q),S=sin(q);
    return end?[.012*C,sheer(z)+.012+.02*S,z+s*.02]:
     [(width(at)+grow+.004)*Math.sign(C)*abs(C)**.7,sheer(at)+(S>0?crown(at)+grow+.004:.075)*Math.sign(S)*abs(S)**.9,at]
   }))
  }
  skin(b,rings,ink);const tip=rings.at(-1),o=[0,sheer(z)+.012,z+s*.024];
  for(let k=0;k<16;k++)b.tri(o,tip[k],tip[(k+1)%16],ink)
 }
 for(const w of wells){
  const turn=40,ring=(k,h)=>Array.from({length:turn},(_,i)=>{
   const [x,z]=rim(w,i*2*PI/turn,k);return [x,typeof h==='function'?h(x,z):h,z]
  });
  const top=(x,z)=>deck(x,z);
  // Coaming, with a soft edge trim, then the inside of the moulding.
  skin(b,[ring(1.055,(x,z)=>top(x,z)-.004),ring(1.04,(x,z)=>top(x,z)+.036),ring(1.065,(x,z)=>top(x,z)+.047),ring(1.045,(x,z)=>top(x,z)+.058),ring(.985,(x,z)=>top(x,z)+.055),ring(.965,(x,z)=>top(x,z)+.03)],ink);
  skin(b,[ring(.965,(x,z)=>top(x,z)+.032),ring(.95,.2),ring(.9,.1),ring(.8,.058)],0xb57c1f);
  const floor=ring(.8,.058);for(let i=0;i<turn;i++)b.tri([0,.05,w.z],floor[i],floor[(i+1)%turn],0x9a6b20);
  // Floor grips under the heels.
  for(const s of sides)for(let i=0;i<4;i++)b.box(s*.125,.066,w.z+.38+.045*i,.12,.012,.018,rubber);
  const at=w.z-.13;
  // Moulded pan. It dishes under the hips and rolls over at the front.
  const pan=[];
  for(let i=0;i<=8;i++){
   const v=i/8,z=at-.17+.37*v,edge=.166+.022*sin(PI*v),lip=v>.8?(v-.8)*.13:0,out=[];
   for(let k=0;k<=8;k++){
    const u=k/4-1;out.push([edge*u,.27-DROP-.016+.03*u*u*(1-.6*v)-lip+.012*max(0,.25-v)*4,z])
   }
   for(let k=8;k>=0;k--){const u=k/4-1;out.push([edge*.9*u,.064+.012*(1-abs(u)),z+(v-.5)*.02])}
   pan.push(out)
  }
  skin(b,pan,(i,k)=>k>1&&k<6?pad:ink);
  for(const e of [pan[0],pan.at(-1)])for(let k=0;k<8;k++)b.panel(e[k],e[k+1],e[16-k],e[17-k],ink);
  for(let i=0;i<3;i++)b.box(0,.27-DROP-.008,at-.07+.085*i,.19,.006,.012,ink);
  // Padded backrest: two foam bolsters on a curved plate, with straps.
  const back=[];
  for(let i=0;i<=10;i++){
   const v=i/10,y=.215+.245*v,edge=.178*(1-.34*v**3)*(.86+.14*smooth(v,0,.25)),z=at-.185-.055*v,f=.022*sin(PI*min(1,max(0,v*1.02)))**.5,out=[];
   for(let k=0;k<=8;k++){const u=k/4-1;out.push([edge*u,y,z+.052*u*u+f*(1-.55*(abs(u)<.1))*(1-u**6)])}
   for(let k=8;k>=0;k--){const u=k/4-1;out.push([edge*u,y,z+.052*u*u-.02])}
   back.push(out)
  }
  skin(b,back,(i,k)=>k>8?ink:i===5||i===6?teal:k===0||k===7?ink:pad);
  for(const e of [back[0],back.at(-1)])for(let k=0;k<8;k++)b.panel(e[k],e[k+1],e[16-k],e[17-k],ink);
  for(const s of sides){
   // Webbing from the bolster to a deck buckle ahead of the hips.
   const A=[s*.165,.34,at-.17],B=[s*.289,.262,w.z+.16];
   b.panel(A,[A[0],A[1]+.026,A[2]],[B[0],B[1]+.022,B[2]],B,ink);
   b.box(B[0],B[1]+.01,B[2],.012,.036,.044,metal);
   // Adjustable foot brace on its alloy rail.
   b.box(s*.252,.142,w.z+.45,.014,.026,.34,metal);
   b.box(s*.226,.15,w.z+.535,.05,.09,.022,ink);
   for(let i=0;i<3;i++)b.box(s*.226,.12+.03*i,w.z+.522,.046,.009,.008,rubber)
  }
 }
 const on=(x,z,h=.012)=>[x,deck(x,z)+h,z];
 // Crossed shock cord fore and aft, through low deck fittings.
 for(const [from,dir,n] of [[wells[1].z+wells[1].l+.17,1,4],[wells[0].z-wells[0].l-.13,-1,2]]){
  for(let i=0;i<n;i++){
   const z=from+dir*.19*i,Z=z+dir*.19,x=min(.235,width(z)*.66),X=min(.235,width(Z)*.66);
   for(const s of sides){
    const pts=[];for(let k=0;k<=6;k++){const t=k/6;pts.push(on(s*(x+(-X-x)*t),z+(Z-z)*t,.011+(s>0?.005:0)))}
    if(i<n-1)pipe(b,pts,.0048,cord,5);
    b.tube(...on(s*x,z,0),...on(s*x,z,.016),.019,.014,ink,10);
    b.tube(...on(s*x,z,.014),...on(s*x,z,.019),.007,.006,metal,8)
   }
  }
 }
 // Sealed oval stern hatch with a raised lid, ribs and two buckled straps.
 const hz=-1.36,oval=(k,h)=>Array.from({length:28},(_,i)=>{
  const x=.165*k*cos(i*PI/14),z=hz+.215*k*sin(i*PI/14);return [x,deck(x*.4,hz+(z-hz)*.7)+h,z]
 });
 const lid=[oval(1.13,-.03),oval(1.1,.014),oval(1.03,.02),oval(1,.016),oval(.98,.036),oval(.9,.046),oval(.5,.052)];
 skin(b,lid,i=>i<4?ink:rubber);
 const last=lid.at(-1),hc=[0,deck(0,hz)+.054,hz];for(let i=0;i<28;i++)b.tri(hc,last[i],last[(i+1)%28],rubber);
 for(const dz of [-.085,.085]){
  const pts=[];for(let k=0;k<=8;k++){const x=-.2+.05*k;pts.push([x,max(deck(x,hz+dz)+.01,abs(x)<.165?deck(x*.4,hz+dz*.7)+.052:0),hz+dz])}
  for(let k=1;k<pts.length;k++){const p=pts[k-1],q=pts[k];b.panel([p[0],p[1],p[2]-.013],[p[0],p[1],p[2]+.013],[q[0],q[1],q[2]+.013],[q[0],q[1],q[2]-.013],teal)}
  b.box(.07,deck(.03,hz)+.06,hz+dz,.046,.012,.036,ink)
 }
 // Rope grab handles through both stems, and a stern drain plug.
 for(const s of sides){
  const z=mid+s*(half-.2),y=deck(0,z);
  pipe(b,[[-.055,y+.016,z],[-.05,y+.058,z+s*.06],[.05,y+.058,z+s*.06],[.055,y+.016,z]],.006,cord,6);
  b.tube(-.05,y+.059,z+s*.06,.05,y+.059,z+s*.06,.014,.014,ink,10);
  for(const x of sides)b.tube(x*.055,y-.004,z,x*.055,y+.018,z,.013,.011,ink,8)
 }
 b.tube(...on(.03,mid-half+.36,-.002),...on(.03,mid-half+.36,.013),.022,.018,ink,12);
 // Carry handles beside each seat, where a second pair of hands lifts.
 for(const w of wells)for(const s of sides){
  const y=sheer(w.z)+.02,x=s*(width(w.z)+.012);
  pipe(b,[[x,y,w.z-.1],[x+s*.017,y-.02,w.z-.07],[x+s*.017,y-.02,w.z+.07],[x,y,w.z+.1]],.0085,ink,7)
 }
 // Paddle keepers for the spare on the starboard deck.
 for(const z of [1.02,2.42]){
  const x=rest.x;b.tube(...on(x,z,-.002),...on(x,z,.02),.024,.021,ink,10)
 }
 const hull=weather(mould(b.staticMesh(parent)),'paint');
 hull.name='Sunbreak double • hull';
 return hull
}
// Where the bow paddle lies when nobody is using it: along the side deck.
const rest={x:-.352,z:1.72};
const blade=[[.775,.018],[.815,.037],[.9,.071],[1.0,.09],[1.1,.093],[1.18,.08],[1.226,.054],[1.24,.022]];
function paddle(parent,tint){
 const b=batch();
 b.tube(-.79,0,0,.79,0,0,.0155,.0155,0x26313a,14);
 for(const s of sides){
  b.tube(.2*s,0,0,.4*s,0,0,.0185,.0185,rubber,14);
  b.tube(.4*s,0,0,.412*s,0,0,.0195,.0165,metal,14);
  b.tube(.69*s,0,0,.703*s,0,0,.032,.03,ink,16);
  b.tube(.703*s,0,0,.709*s,0,0,.03,.016,ink,16);
  // Spooned blade. The ribs curl toward the power face and the edge
  // narrows, with a rounded spine that fades out before the tip.
  const at=(i,k,f)=>{
   const [x,r]=blade[i],u=k/4-1,t=i/(blade.length-1);
   return [s*x,r*u+(s>0?.006:-.006)*t,.021*u*u-.03*sin(PI*t)*.55+f*(.0065*(1-u*u)+.0022)+(f>0?.011*(1-t)*max(0,1-abs(u)*3):0)]
  };
  for(const f of sides)skin(b,blade.map((_,i)=>Array.from({length:9},(_,k)=>at(i,k,f))),i=>i>5?cream:tint,false);
  for(let i=1;i<blade.length;i++)for(const k of [0,8])b.panel(at(i-1,k,1),at(i,k,1),at(i,k,-1),at(i-1,k,-1),ink);
  b.panel(at(7,0,1),at(7,8,1),at(7,8,-1),at(7,0,-1),ink)
 }
 b.tube(-.012,0,0,.012,0,0,.019,.019,metal,14);
 const o=weather(mould(b.staticMesh(parent)),'paint');
 o.name='Sunbreak double • paddle';
 return o
}
// One moulding serves every double on the water. The geometry outlives any
// single rental, so a new rider never pays for building it again.
let moulds;
function cast(parent,i){
 if(!moulds){
  const bench=new T.Group();moulds=[shell(bench),paddle(bench,0xf4582f),paddle(bench,teal)];
  for(const m of moulds){m.removeFromParent();m.geometry.userData.shared34=true}
 }
 const from=moulds[i],mat=from.material.clone();mat.userData={...from.material.userData};
 const mesh=new T.Mesh(from.geometry,mat);mesh.name=from.name;mesh.receiveShadow=true;
 parent.add(mesh);return mesh
}
export function tandemKayak(parent){
 const base=new T.Group();base.name='Sunbreak double kayak';parent.add(base);
 cast(base,0);
 const stern=cast(base,1),bow=cast(base,2);
 stern.position.set(0,.77-DROP*.5,.258);
 const axis=new T.Vector3(1,0,0),dir=new T.Vector3();
 const parkP=new T.Vector3(rest.x,deck(rest.x,rest.z)+.046,rest.z),parkQ=new T.Quaternion().setFromEuler(new T.Euler(PI/2,0,PI/2,'YXZ'));
 parkQ.setFromAxisAngle(new T.Vector3(0,1,0),-PI/2).multiply(new T.Quaternion().setFromAxisAngle(axis,PI/2));
 bow.position.copy(parkP);bow.quaternion.copy(parkQ);
 const held=new T.Quaternion();
 function grip(o,p,z,w=1){
  dir.set(p[3],p[4],p[5]);
  if(dir.lengthSq()<.001)return;
  held.setFromUnitVectors(axis,dir.normalize());dir.set(p[0],p[1],p[2]+z);
  if(w>=1){o.position.copy(dir);o.quaternion.copy(held)}
  else{o.position.lerpVectors(parkP,dir,w);o.position.y+=.16*sin(PI*w);o.quaternion.slerpQuaternions(parkQ,held,w)}
 }
 const ride={base,boat:true,kayak:true,tandem:true,animate(t,speed,passenger,motion){
  // Draw from the final two solved palm centres, never from a second clock.
  if(motion?.paddle23)grip(stern,motion.paddle23,0)
 },
 // w runs from the paddle on its deck keepers to the bow paddler's hands.
 bow(p,w){
  if(p&&w>0)grip(bow,p,SEAT,smooth(w,0,1));
  else{bow.position.copy(parkP);bow.quaternion.copy(parkQ)}
 }};
 // The seat module finds the shell through its driver, on every client.
 parent.userData.tandem=ride;
 return ride
}
