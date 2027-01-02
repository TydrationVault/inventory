// Seat the original animated emblems against the fitted upper. Shift their
// pivots with them so the motion remains local to the player's foot.
const smooth=(x,a,b)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
export function seatTrim158(art,g,row){
 const id=row.sku;
 if(!art.pos.length)return;
 const {pos:p,motion516:m}=art;
 for(let i=0;i<p.length/3;i++){
  const j=i*3,k=i*4,s=Math.sign(p[j]),z=p[j+2],x=Math.abs(p[j])-.12-.04*z,y=p[j+1];
  let X=x,Y=y,Z=z;
  if(id==='N032'){
   X*=.824;Y=.099+(y-.105)*.76;Z=.89*z+.002
  }else if(id==='P042'){
   Y=.072+.64*(y-.078);Z=z+.004;
   if(m)m[k+1]=.004
  }else if(id==='P046'||id==='P088'){
   Z=.7*(z+.065)-.062;X*=.895;
   if(m&&m[k]===8){m[k+1]=s*.12+.78*(m[k+1]-s*.112);m[k+2]*=.69;m[k+3]=-.058}
  }else if(id==='P047'){
   const taper=1-.48*smooth(z,.119,.173);
   X*=.85*taper;Y=.001+(y-.0055)*.58;Z=z
  }else if(id==='P044'&&i%(p.length/6)>=24){
   X=x*.94;Y=.025+(y-.026)*.78;Z=.051+(z-.054)*1.035;
  }else if(id==='N149'&&m?.[k]===3){
   X=x*.85;Y=.024+(y-.022)*.77;m[k+1]=.004
  }
  p[j]=s*(.120+.04*Z+X);p[j+1]=Math.max(.0004,Y);p[j+2]=Z
 }
 if(id==='P047'){
  // Preserve ground contact at the tips of the spikes, below the outsole.
  const upper=g.attributes.position;
  for(let i=0;i<upper.count;i++){
   const y=upper.getY(i);
   upper.setY(i,y+.0058*(1-smooth(y,.022,.071)))
  }
 }
 if(id!=='N149'&&id!=='P044')return;
 // Use the exact curved court welt for each original tap plate or
 // illuminated platform. Inherit the toe rocker and the sewn heel cup.
 const p0=[],uv=[],tri=[],motion=[];
 const parts=p.length/6,per=g.attributes.position.count/2;
 const q=g.attributes.position;
 for(let side=0;side<2;side++){
  const a=parts*side;
  const idx=new Map();
  for(let i=a+24;i<a+parts;i++){
   idx.set(i,p0.length/3);p0.push(...p.subarray(3*i,3*i+3));uv.push(...art.uv.subarray(2*i,2*i+2));
   if(m)motion.push(...m.subarray(4*i,4*i+4))
  }
  const d=p0.length/3;
  for(let j=0;j<art.idx.length;j+=3){
   const i=art.idx[j];if(!idx.has(i))continue;
   tri.push(idx.get(i),idx.get(art.idx[j+1]),idx.get(art.idx[j+2]))
  }
  // The extremal ring of each sole is 40 samples round the foot.
  // The court last always emits the left pair of panels first.
  const n=40,foot=q.getX(0)*p[3*a]<0?per:0;
  for(let ring=0;ring<5;ring++)for(let j=0;j<n;j++){
   const i=foot+3*n+j,s=Math.sign(q.getX(i)),z=q.getZ(i),x=q.getX(i)-s*.12;
   const k=[.967,1.003,1.015,1.009,.969][ring];
   const y=q.getY(i)+[.001,.002,.004,.010,.012][ring]*(id==='P044'?1.79:1.);
   p0.push(s*.12+x*k,y,.057+(z-.057)*k);
   uv.push(art.uv[2*a],art.uv[2*a+1]);if(m)motion.push(0,0,0,0);
   if(ring){
    const h=d+ring*n+j,t=d+ring*n+(j+1)%n;
    if(s>0)tri.push(h-n,h,t-n,t-n,h,t);else tri.push(h-n,t-n,h,t-n,t,h)
   }
  }
 }
 art.pos=new Float32Array(p0);art.idx=new Uint16Array(tri);art.uv=new Float32Array(uv);
 if(m)art.motion516=new Float32Array(motion)
}
