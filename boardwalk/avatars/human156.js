// Give the hanging City cuts a human line on the male rig. The flat
// patterns keep one depth from chest to hem and carry a loose tube around
// the upper arm. Settle the cloth over the ribs, the small of the back and
// the deltoid in bind space, before the hem folds and any body build.
// The field depends on position and limb weights only, so prints, zips,
// buttons, cords, hoods and linings move together with their panel.
const clamp=x=>x<0?0:x>1?1:x;
const ease=(x,a,b)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
const mid=-.039;
// Height in metres, then the share of depth behind and ahead of the side
// seam, then width. Interpolated smoothly between rows.
const line=[
 [.86,.765,.800,.935],[.95,.760,.810,.935],[1.04,.735,.835,.925],
 [1.13,.745,.880,.930],[1.24,.800,.925,.962],[1.34,.850,.955,.990],
 [1.42,.930,.985,1],[1.49,1,1,1]
];
function grade(y,out){
 let i=0;while(i<line.length-2&&y>line[i+1][0])i++;
 const a=line[i],b=line[i+1],t=ease(y,a[0],b[0]);
 for(let k=0;k<3;k++)out[k]=a[k+1]+(b[k+1]-a[k+1])*t;
 return out
}
// Relax the corrugation of a turned short cuff. Work around each ring and
// along the arm together, and leave the seam at the armhole alone.
export function calmCuff(p,first,rows){
 const a=p.array,next=new Float32Array(rows*96);
 for(let side=0;side<2;side++){
  const base=(first+side*rows*32)*3;
  for(let pass=0;pass<5;pass++){
   for(let r=5;r<rows;r++)for(let j=0;j<32;j++){
    const i=base+(r*32+j)*3,l=base+(r*32+(j+31)%32)*3,n=base+(r*32+(j+1)%32)*3;
    const amount=.62*ease(r,4,9);
    for(let k=0;k<3;k++)next[(r*32+j)*3+k]=a[i+k]*(1-amount)+amount*.5*(a[l+k]+a[n+k]);
   }
   for(let i=5*96;i<rows*96;i++)a[base+i]=next[i]
  }
 }
}
// Round the front of the chest up to the throat. The cut carries its full
// depth to the shoulder seam, which reads as a shelf in profile.
function roundChest(z,y,x){
 const top=ease(y,1.315,1.475),limit=.150-.098*top,d=z-mid;
 const over=d-limit;
 return over>0?z-over*.74*ease(y,1.30,1.36)*(1-ease(Math.abs(x),.10,.17)):z
}
// Seat the knitted neckband of a tee on the base of the neck. The four
// turned rows start at the top edge of the chest and roll to the inside.
function neckband(p){
 const ring=[],q=[0,0,0];
 for(let j=0;j<48;j++){
  // Lower at the throat, higher at the nape, close to the neck all round.
  const a=Math.PI*j/24,c=Math.cos(a),n=Math.sin(a);
  ring.push([.0675*n,1.4835-.0115*c-.0075*Math.max(0,c)**3,-.0405+(c>0?.0665:.0590)*c])
 }
 // Drape the yoke from that band to the seventh row in one slope. The cut
 // folds back on itself behind the neck. The armhole starts at row five.
 for(let j=0;j<48;j++){
  const end=7*48+j,e=[p.getX(end),p.getY(end),p.getZ(end)];
  for(let r=0;r<7;r++){
   const t=[0,.035,.10,.22,.42,.66,.85][r],amount=r<5?1:r===5?.72:.40,i=r*48+j;
   for(let k=0;k<3;k++)q[k]=ring[j][k]+(e[k]-ring[j][k])*t;
   q[1]+=.013*Math.sin(Math.PI*t);
   p.setXYZ(i,p.getX(i)+(q[0]-p.getX(i))*amount,p.getY(i)+(q[1]-p.getY(i))*amount,p.getZ(i)+(q[2]-p.getZ(i))*amount)
  }
 }
 for(let j=0;j<48;j++){
  const [x,y,z]=ring[j],c=-.038,r=Math.hypot(x,z-c)||1;
  for(const [row,inset,rise] of [[38,.0005,.002],[37,.0045,.0085],[36,.0095,.0105],[35,.0150,.0035]])
   p.setXYZ(row*48+j,x*(1-inset/r),y+rise,z-(z-c)*inset/r)
 }
}
// Melt the ridge where the sleeve cap meets the yoke. Use the sewn
// edges themselves, so both sides of the seam move as one surface.
function blendShoulder(g,first,end){
 const p=g.attributes.position,index=g.index.array,a=p.array;
 const gain=new Map();
 for(let i=4*48;i<end;i++){
  if(i>=15*48&&i<first)continue;
  const x=Math.abs(p.getX(i)),y=p.getY(i);
  const w=ease(x,.095,.135)*(1-ease(x,.245,.300))*ease(y,1.335,1.390);
  if(w>.01)gain.set(i,w)
 }
 const near=new Map([...gain.keys()].map(i=>[i,new Set()]));
 for(let i=0;i<index.length;i+=3)for(let j=0;j<3;j++){
  const u=index[i+j],v=index[i+(j+1)%3];
  near.get(u)?.add(v);near.get(v)?.add(u)
 }
 for(let pass=0;pass<14;pass++){
  const moved=[];
  for(const [i,set] of near){
   if(!set.size)continue;
   let x=0,y=0,z=0;for(const j of set){x+=a[3*j];y+=a[3*j+1];z+=a[3*j+2]}
   const n=set.size,w=.5*gain.get(i);
   moved.push(i,a[3*i]+(x/n-a[3*i])*w,a[3*i+1]+(y/n-a[3*i+1])*w,a[3*i+2]+(z/n-a[3*i+2])*w)
  }
  for(let k=0;k<moved.length;k+=4)p.setXYZ(moved[k],moved[k+1],moved[k+2],moved[k+3])
 }
}
export function humanLine(T,g,sk,{first,span,short,thick=0,band=false,tail=false}){
 const {position:p,skinIndex:ids,skinWeight:w}=g.attributes;
 const bone=n=>sk.bones.findIndex(b=>b.name===n);
 const point=n=>new T.Vector3().setFromMatrixPosition(sk.boneInverses[bone(n)].clone().invert());
 const limbs=['Left','Right'].map(s=>{
  const a=point(s+'Arm'),b=point(s+'ForeArm'),c=point(s+'Hand');
  return {a,b,u:b.clone().sub(a).normalize(),v:c.clone().sub(b).normalize(),L:a.distanceTo(b),M:b.distanceTo(c)}
 });
 const arm=new Set(['LeftArm','RightArm','LeftForeArm','RightForeArm','LeftHand','RightHand'].map(bone));
 if(short&&short!=='tank')calmCuff(p,first,span/32);
 const q=new T.Vector3(),d=new T.Vector3(),k=[1,1,1];
 // Reach of the cloth from the bone: the deltoid and biceps plus the ease
 // of a cotton tee, a knit or a lined jacket. Anything past it settles.
 const reach=(short?.057:.060)+.012*thick;
 const body=short==='tank'?.62:1-.34*thick,sleeve=1-.40*thick;
 for(let i=0;i<p.count;i++){
  let limb=0;
  for(let j=0;j<4;j++)if(arm.has(ids.getComponent(i,j)))limb+=w.getComponent(i,j);
  limb=clamp(limb);
  q.fromBufferAttribute(p,i);
  const x=q.x,y=q.y,z=q.z;
  if(limb<1){
   grade(y,k);
   const back=1-ease(z-mid,-.030,.030),free=(1-limb)*body*(tail?1-.94*(1-ease(y,.925,1.065)):1);
   const depth=k[0]*back+k[1]*(1-back);
   q.x=x*(1-free*(1-k[2]));
   q.z=mid+(z-mid)*(1-free*(1-depth));
   if(short!=='tank'&&i<first)q.z+=(roundChest(q.z,y,x)-q.z)*(1-limb)*(short?1:.6)
  }
  if(limb>0&&short!=='tank'){
   const o=limbs[+(x<0)];
   const s=d.copy(q).sub(o.a).dot(o.u),below=s>o.L;
   const t=below?d.copy(q).sub(o.b).dot(o.v):s;
   const origin=below?o.b:o.a,axis=below?o.v:o.u;
   d.copy(q).sub(origin).addScaledVector(axis,-t);
   // Loosest take-up at the biceps, easing off over the point of the
   // shoulder and again toward the cuff of a long sleeve.
   const gain=below?(short?.25:.13*(1-ease(t,.25*o.M,.80*o.M))):
    (short?.25:.20)*ease(s,-.06,.07)*(short?1:1-.35*ease(s,.55*o.L,o.L));
   const r=d.length(),loose=r*(1-gain*sleeve*(1-.55*(short?ease(s,.34*o.L,.56*o.L):0)));
   // Leave finger room where a short sleeve ends, all the way round.
   const open=short?ease(s,.34*o.L,.56*o.L):0;
   const limit=reach+.011*open+(below?.020*ease(t,-.02,.10):.030*(1-ease(s,-.10,-.01)));
   const fitted=loose>limit?limit+(loose-limit)*.34:loose;
   if(r>1e-5)q.addScaledVector(d,(fitted/r-1)*limb*limb*(3-2*limb));
   // Lay the cap on the deltoid, continuing the slope from the neck.
   if(!below)q.addScaledVector(axis,.014*limb*sleeve*ease(s,-.09,-.01)*(1-ease(s,.02,.12)))
  }
  p.setXYZ(i,q.x,q.y,q.z)
 }
 if(band)neckband(p);
 if(short!=='tank')blendShoulder(g,first,first+2*span);
 g.computeVertexNormals()
}
