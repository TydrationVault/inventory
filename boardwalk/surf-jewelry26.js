// Curved individual petals with a rolled outer edge and a raised pollen center.
// Local Z is the flower normal. The leaf and petal tangents follow the strand.
const {sin,cos,PI,abs,max,min}=Math,tau=2*PI;
const butter=0x1ffc653,cream=0x2fff9dc,leaf=0x266948,reed=0x69bc6d;
function petal(b,p,n,t,r,angle,color,slim=false){
 const [x,y,z]=p,a=cos(angle),d=sin(angle);
 const side=[a*t[0],d,a*t[2]],up=[-d*t[0],a,-d*t[2]];
 const width=slim?.22:.41;
 b.bands([[0,.04,.03],[.35,width*.81,.091],[.69,width,.119],[.9,width*.72,.086],[1,0,0]],color,6,1,([u,v,w])=>{
  const bend=w+.25*v*v+.11*u;
  return [x,y,z].map((c,k)=>c+r*(v*side[k]+u*up[k]+bend*n[k]))
 })
}
export function flower(b,p,a,r,c,count=5,offset=0){
 const n=[sin(a),0,cos(a)],t=[cos(a),0,-sin(a)];
 for(let i=0;i<count;i++)petal(b,p,n,t,r,tau*i/count+offset,c);
 const core=p.map((v,k)=>v+n[k]*.14*r);
 b.orb(...core,r*.23,r*.23,r*.23,butter,8,4)
}
export function garland26(b,style,dye,fit){
 const {cut,design}=style,{main,dark,light,contrast}=dye;
 const flowers=['petal','double','leaf'].includes(cut),seed=design;
 const count=flowers?(cut==='double'?26:22):32;
 const drop=cut==='shell'?.139:flowers?.203:.244;
 const sx=fit?.width33||1,sz=fit?.depth33||1;
 // Keep flowers, beads and pendants round on narrow and broad bodies.
 // The string is allowed to flex, each individual ornament is rigid.
 function ornament(start,anchor){
  if(!fit)return;
  const [x,y,z]=anchor;
  const scale=max(.82,min(1.12,Math.sqrt(sx*sz)));
  b.shape(start,(X,Y,Z)=>[x+(X-x)*scale/sx,y+(Y-y)*scale,z+(Z-z)*scale/sz])
 }
 const path=(offset,a)=>{
  const front=cos(a),x=(.12+.025*offset)*sin(a),u=max(front,0);
  const y=.118-.027*offset-.042*(front+1)*.5-(drop-.042)*u*u;
  const d=fit?(front>0?fit.front(x,y,.079):fit.rear(x,y,.068)):front>0?.117:.093;
  const shoulder=fit?.withPack&&abs(x)>.08?.013:0;
  const z=(front>0?1:-1)*min((d+((flowers?.022:.012)+shoulder)/sz)*(1+offset*.09),abs(front)*.308);
  return [x,y,z]
 };
 for(let j=0;j<(cut==='double'?2:1);j++){
  const loop=Array.from({length:65},(_,i)=>path(j,tau*i/64));
  b.cord(loop,flowers?.006:.0035,flowers?leaf:cut==='nut'?dark:butter,6);
  for(let i=0;i<count;i++){
   const a=tau*(i+(j?.48:0))/count,p=path(j,a);
   const start=b.mark();
   if(flowers){
    const normal=[sin(a),0,cos(a)],t=[cos(a),0,-sin(a)];
    const radius=cut==='double'?.021:cut==='leaf'?.025:.029;
    const alt=seed===3?0xff9843:seed===6?butter:seed===4?light:seed===8?0xffbb62:cream;
    if(cut==='leaf'){
     for(let s of [-1,1])petal(b,p,normal,t,.034,s*1.02+.19,i%2?main:s>0?reed:light,true);
    }else{
     if(i%2===0)petal(b,p,normal,t,radius*1.28,.68+i*1.414,i%4?reed:leaf,true);
     flower(b,p,a,radius,(i+j)%3?main:alt,seed===6?8:seed===4?4:seed===2?6:5,.46*i)
    }
   }else{
    const bead=cut==='nut'?.012:cut==='shell'?.011:cut==='moon'?.009:.005;
    b.orb(...p,bead,bead*(cut==='shell'?1.4:1),bead,(seed===14?i%4:i%3)?main:cut==='moon'?cream:butter,8,4)
   }
   ornament(start,p)
  }
 }
 const [x,y,link]=path(0,0),h=y-.046;
 const z=fit?max(link,...[h+.024,h,h-.031,h-.058].map(v=>fit.front(.025,v,.075)+.014/sz)):link;
 if(['surf','star','moon','fin'].includes(cut)){
  if(z-link>.005)b.cord([[0,y,link],[0,y-.009,z]],.004,butter,6);
  const start=b.mark();
  b.orb(0,y-.009,z,.01,.015,.01,butter,8,5);
  if(cut==='surf'){
   b.orb(x,h-.012,z,.021,.056,.008,main,16,10);
   b.cord([[0,h+.041,z+.004],[0,h-.012,z+.01],[0,h-.064,z+.004]],.002,contrast,6)
  }else if(cut==='star'){
   for(let j=0;j<5;j++){
    const a=tau*j/5;b.cord([[0,h,z],[.028*sin(a),h+.028*cos(a),z]],.009,main,7)
   }
   b.gem(0,h,z+.01,.012,.012,butter);
  }else if(cut==='moon'){
   b.orb(0,h,z,.034,.034,.009,butter,16,7);
   b.orb(0,h,z+.008,.029,.029,.015,main,16,7);
   b.gem(0,h,z+.024,.011,.017,cream)
  }else{
   b.cord([[-.042,h+.019,z],[0,h,z],[.042,h+.019,z]],.007,cream,8);
   b.gem(0,h,z+.002,.029,.037,main)
  }
  ornament(start,[x,y,z])
 }
}
export function hats26(b,p,dye,original){
 const {cut,design}=p,{main,dark,light,contrast}=dye;
 const {bands,orb,cord}=b;
 const loop=(y,w,d)=>Array.from({length:37},(_,i)=>[w*sin(tau*i/36),y,d*cos(tau*i/36)-.006]);
 if(cut==='western'){
  // Upturned brim with a stitched welt and a pinched, creased crown.
  const w=design===3?.216:.196;
  const rows=[[.153,.097,.116],[.15,w-.01,.191],[.154,w,.198],[.161,w,.198],
   [.165,w-.009,.191],[.167,.108,.123],[.183,.108,.121],[.229,.102,.114],
   [.259,.098,.106],[.281,.09,.097],[.284,.082,.094],[.256,.056,.076],[.252,0,0]];
  bands(rows.map(([y,x,z])=>[y,x,z,0,-.006]),j=>j===2||j===3?dark:j>10?dark:main,48,1,([x,y,z],a,j)=>{
   const brim=j>0&&j<5;
   const curl=brim?.072*abs(sin(a))**4-.019*cos(a):j>7?-.014*cos(a*2):0;
   const crease=j>6?.18*max(0,sin(a*3-PI/2))*max(0,cos(a)):0;
   return [x*(1-crease),y+curl,z]
  });
  bands([[.165,.109,.124,0,-.006],[.169,.11,.125,0,-.006],[.19,.11,.124,0,-.006],[.194,.108,.121,0,-.006]],
    j=>j===2?dark:butter,36);
  for(const side of [-1,1])cord(Array.from({length:97},(_,i)=>{
   const t=tau*i/96;
   return [.112*sin(t),.175+.003*side*sin(16*t),.126*cos(t)-.006]
  }),.0021,side>0?butter:0x1e5a68d,5);
  for(let i=-3;i<=3;i++){
   const a=.39*i;
   b.gem(.111*sin(a),.18,.126*cos(a)-.006,i===0?.018:.006,i===0?.014:.006,i===0?main:butter)
  }
  return
 }
 if(cut==='trucker'||cut==='dad'){
  const high=cut==='trucker',crown=high?.282:.257,patch=high?cream:dark;
  const rows=[[.15,.099,.119],[.158,.103,.122],[.178,.105,.124],
   [high?.231:.206,high?.104:.097,high?.122:.114],
   [high?.263:.232,high?.094:.081,high?.112:.094],
   [crown-.006,high?.071:.047,high?.083:.056],[crown,0,0]];
  bands(rows.map(([y,w,d])=>[y,w,d,0,-.006]),(j,i)=>j===1?dark:high&&cos(tau*i/36)<.45?dark:main,36,1,null,
   high?(i,j)=>j<3||j>5||i<6||i>=30:null);
  if(high){
   // Weave two crossing sets of ribbons on the same ellipses as the
   // crown, leaving the front six panels solid for the patch.
   const point=(a,r)=>{
    const k=Math.min(4,r|0),t=r-k;
    const [y,x,z]=rows[k].map((n,i)=>n+(rows[k+1][i]-n)*t);
    return [x*sin(a),y,z*cos(a)-.006]
   };
   const lo=PI/3,hi=tau-lo;
   for(const sign of [-1,1])for(let i=-6;i<=54;i++){
    const strip=[];
    for(let j=0;j<=12;j++){
     const a=lo+(hi-lo)/48*(i+j*sign*.5);
     if(a<lo-.012||a>hi+.012)continue;
     strip.push([point(max(lo,a-.012),2+j/4),point(min(hi,a+.012),2+j/4)])
    }
    if(strip.length>1)b.ribbon(strip,sign>0?main:dark)
   }
   for(let j=0;j<2;j++)cord(Array.from({length:29},(_,i)=>point(lo+i*(hi-lo)/28,j?5:2)),.0027,main,5);
  }
  for(let i=0;i<6;i++){
   const a=(i+.5)*tau/6;
   const seam=rows.map(([y,w,d])=>[(w+.001)*sin(a),y,(d+.001)*cos(a)-.006]);
   cord(seam,.0017,high?light:dark,5);
   orb(...seam[4],.004,.003,.004,contrast,7,4)
  }
  // Double stitch around a curved bill. Brim follows brow line.
  const curve=x=>(high?.009:.024)*(x/.094)**2;
  bands([[.148,.091,.068,0,.111],[.153,.096,.072,0,.112],[.159,.094,.071,0,.112],[.159,0,0,0,.112]],
   j=>j===1?dark:main,32,.8,([x,y,z])=>[x,y-curve(x),z]);
  for(let j=0;j<2;j++)cord(Array.from({length:25},(_,i)=>{
   const a=PI*(i/24-.5),x=(.088-.005*j)*sin(a);
   return [x,.16-curve(x),.112+(.066-.005*j)*cos(a)]
  }),.00115,j?light:dark,5);
  orb(0,crown,-.006,.011,.006,.011,main);
  const front=high?.12:.114,y=high?.211:.194,embroidery=b.mark();
  if(high){
   b.cushion(0,y,front,.095,.049,.007,patch);
   b.cushion(0,y,front+.004,.086,.041,.005,main);
   // Stitched sun setting into a wave.
   orb(-.011,y+.004,front+.008,.014,.013,.003,butter,12,6)
  }
  for(let j=0;j<2;j++)cord(Array.from({length:17},(_,i)=>[(i-8)*.004,y-.011+.008*j+.005*sin(i*.51),front+(high?.012:.003)]),.0026,cream,5);
  if(p.accessory36){
   // Press the two woven badge layers, piping and embroidery to the
   // actual crown. The front panel leans back as it rises and its
   // curvature changes between the short and trucker patterns.
   b.shape(embroidery,(x,y,z)=>{
    let k=1;
    while(k<rows.length-1&&rows[k][0]<y)k++;
    const a=rows[k-1],r=rows[k],t=Math.max(0,Math.min(1,(y-a[0])/(r[0]-a[0])));
    const depth=h=>h[2]*Math.sqrt(Math.max(0,1-(x/h[1])**2));
    const surface=depth(a)*(1-t)+depth(r)*t-.006;
    return [x,y,surface+(high?.001:.0001)+(z-front)*(high?.65:.39)]
   })
  }
  return
 }
 if(cut==='cap')original(b,'cap',dye);
 if(cut==='sun')original(b,'sun',dye);
 if(cut==='flora'){
  cord(loop(.185,.108,.127),.009,leaf);
  for(let i=0;i<14;i++){
   const a=tau*i/14;
   flower(b,[.104*sin(a),.182,.129*cos(a)-.006],a,.032,i%3?main:cream,5,.34*i)
  }
  return
 }
 if(cut==='flat'||cut==='visor'){
  bands([[.157,.104,.119],[.167,.107,.123],[.193,.103,.121],[.196,.103,.12]],main,36);
  bands([[.151,.098,.066,0,.098],[.159,.101,.073,0,.098],[.164,0,0,0,.105]],design===8?light:dark,28,.78);
  if(cut==='flat')bands([[.188,.105,.12],[.244,.095,.104],[.261,.076,.091],[.272,0,0]],main,26,.92)
 }
 if(cut==='pom'||cut==='beanie'){
  bands([[.144,.106,.124],[.161,.11,.128],[.19,.11,.129],[.194,.104,.123],[.226,.101,.117],[.261,.084,.093],[.28,.051,.059],[.291,0,0]],j=>j<=2?dark:main,36);
  for(let i=0;i<2;i++)cord(loop(.166+.013*i,.111,.13),.0033,i?contrast:main);
  if(cut==='pom')orb(0,.306,0,.044,.042,.044,main)
 }
 if(['fedora','boater','sailor','bucket'].includes(cut)){
  const w=cut==='bucket'?.149:cut==='sailor'?.137:.188;
  const height=cut==='bucket'?.114:cut==='sailor'?.186:.157;
  bands([[.16,.099,.116],[height,w,w],[height+.009,w,w],[.172,.108,.124],[.235,.101,.117],[.253,.088,.106],[cut==='fedora'?.216:.253,0,0]],j=>j===1?dark:main,36);
  for(let j=0;j<3;j++)cord(loop(.177+j*.007,.108,.126),.004,j===1?contrast:dark)
 }
 if([1,6,9].includes(design))flower(b,[.066,.196,.094],.65,.03,design===1?cream:main,6);
 if([4,5,8,13].includes(design))b.gem(0,.176,.125,.016,.015,butter)
}
