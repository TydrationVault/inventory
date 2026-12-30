import {tier34} from './pbr34.js';
import {model33} from './paws-design33.js';
import {toyKind33,style33} from './paws-stock33.js';
const {sin,cos,PI}=Math,ink='metal:#14293d',gold='metal:#e0ad56',silver='metal:#b9c9cd',linen='paint:#fff4db';
const pigment=s=>'paint:'+s;
const hoop=(b,x,y,z,w,d,r,c)=>{for(let j=0;j<18;j++){
 const a=PI*j/9,t=PI*(j+1)/9;
 b.tube(x+w*cos(a),y,z+d*sin(a),x+w*cos(t),y,z+d*sin(t),r,r,c,6)
}};
// The object origins stay level with the shared .91 m plinth in previews.
// Pegboard, grooming and basket displays use these same sculpted objects.
export function petDisplay(b,p,x,z){
 const c=pigment(p.color),v=style33(p),side=x<0?1:-1;
 if(['apparel','bowl'].includes(p.slot)||p.slot==='charm'&&v)return model33(b,p,{x,y:p.slot==='charm'?1.455:.91,z,scale:p.slot==='charm'?.248:p.slot==='bowl'?1.29:1,display:true});
 const k=p.slot==='toy'?toyKind33(p.sku):p.slot==='groom'?p.sku:
   ['collar','designer'].includes(p.sku)?p.sku:p.slot;
 const {tube,ball,torus,box}=b;
 const rod=(u,y,v,U,Y,V,r,t,m,n=12)=>tube(x+u,y,z+v,x+U,Y,z+V,r,t,m,n);
 const bulb=(u,y,v,w,h,d,m,n=12)=>ball(x+u,y,z+v,w,h,d,m,n);
 const level=tier34(p),hardware=level?(v===4?'metal:#efa379':gold):silver;
 // Counter samples and the inspection studio use identical geometry.
 const release=(u,y,w,scale=1)=>{
  const block=(a,h,d,l,H,D,shade)=>box(x+u+scale*a,y+scale*h,z+w+scale*d,l*scale,H*scale,D*scale,shade);
  block(0,0,0,.035,.091,.064,ink);
  block(0,0,.086,.035,.088,.062,ink);
  for(const sign of [-1,1]){
   block(.006,sign*.033,.043,.028,.025,.041,hardware);
   block(0,sign*.042,.043,.036,.012,.163,ink)
  }
  block(0,0,.043,.024,.017,.045,hardware);
  for(let i=0;i<3;i++)block(.018*side,0,-.013+.012*i,.008,.041,.005,hardware)
 };
 const dRing=(u,y,w,r)=>{
  const pt=t=>[u,y+r*.33+r*sin(PI*t),w+r*cos(PI*t)];
  for(let j=0;j<12;j++)rod(...pt(j/12),...pt((j+1)/12),.011,.011,hardware,7);
  rod(...pt(0),...pt(1),.011,.011,hardware,8);
  box(x+u,y+.009,z+w,.032,.044,.049,ink)
 };
 if(k==='charm'){
  torus(x,1.454,z,.062,.017,gold,0,1.57);
  rod(0,1.371,0,0,1.257,0,.133,.221,c,8);
  rod(0,1.257,0,0,.987,0,.221,.002,c,8)
 }else if(k==='tennis'){
  bulb(0,1.185,0,.242,.242,.242,c,24);
  const seam=a=>{
   const wave=v===3?.48:sin((v===2?5:2)*a)*.78;
   return [.242*sin(wave),1.185+.242*cos(wave)*sin(a),.242*cos(wave)*cos(a)]
  };
  for(let i=0;i<48;i++)rod(...seam(PI*i/24),...seam(PI*(i+1)/24),.008+v*.002,.008+v*.002,linen,6);
  if(v===3)for(let i=0;i<5;i++){
   const a=2*PI*i/5;
   const path=n=>[.243*sin(n*PI/18),1.185+.243*cos(n*PI/18)*sin(a),.243*cos(n*PI/18)*cos(a)];
   for(let j=-9;j<9;j++)rod(...path(j),...path(j+1),.016,.016,i%2?gold:linen,7)
  }
 }else if(k==='chew'){
  rod(0,1.18,-.33,0,1.18,.33,.092,.092,c);
  for(const s of [-1,1])for(const v of [-1,1])bulb(0,1.18+.083*s,v*.295,.108,.117,.133,c);
  for(const v of [-1,1])rod(0,1.18,v*.135,0,1.18,v*.171,.094,.095,linen);
  if(v)for(const s of [-1,1])rod(0,1.18,s*.08,0,1.18,s*.118,.094,.095,v===5?'paint:#e34c48':gold)
 }else if(k==='rope'){
  for(const [j,col] of [c,linen,v===7?'rope:#5c2236':'rope:#293e68'].entries()){
   const strand=a=>[.039*sin(a*30+j*2.094),1.18+.04*cos(a*30+j*2.094),a];
   for(let i=-11;i<11;i++)rod(...strand(i*.024),...strand((i+1)*.024),.036,.036,col,6);
   for(const v of [-1,1]){
    bulb(.019*j,1.17+.019*j,v*(.225+.025*j),.096,.083,.079,col,9);
    rod(0,1.18,v*.29,0,1.18+.06*(j-1),v*.425,.028,.042,col,7)
   }
  }
 }else if(k==='treat'&&v!==0&&v!==2){
  const w=v===1?.191:.247;
  box(x,1.159,z,.158,.42,w*2,c);
  for(const j of [-1,1]){
   box(x,1.166,z+w*j,.15,.411,.014,ink);
   for(let k=-1;k<2;k++)box(x,1.368+.015*k,z,.175,.007,w*2+.021,linen)
  }
  box(x,1.342,z,.176,.021,w*2,ink);box(x,.964,z,.173,.042,w*2,ink);
  if(v===1)torus(x,1.278,z+w,.091,.021,gold,0,1.57);
  bulb(side*.083,1.139,0,.018,.057,.068,linen);
  for(let j=-1;j<=1;j++)bulb(side*.083,1.225-.013*Math.abs(j),.054*j,.021,.031,.02,linen)
 }else if(k==='treat'){
  for(const [y,Y,w,W,col] of [[.91,.955,.135,.17,ink],[.955,1.23,.17,.169,c],[1.23,1.29,.172,.17,ink],[1.29,1.335,.17,.133,c],[1.335,1.35,.134,.132,gold]])
   rod(0,y,0,0,Y,0,w,W,col,18);
  torus(x,1.297,z-.16,.058,.014,gold,0,1.57);
  torus(x,1.351,z,.121,.017,ink,1.57);
  bulb(side*.172,1.13,0,.031,.071,.083,linen);
  for(let j=-1;j<2;j++)bulb(side*.177,1.211,j*.052,.017,.028,.023,linen);
  for(let j=0;j<6;j++)bulb(.064*sin(j*2.44),1.34+.036*sin(j),.071*cos(j*2.44),.037,.049,.034,'paint:#bc7744')
 }else if(k==='bed'&&(v===2||v===3)){
  const cover='fabric:'+p.color;
  box(x,1.008,z,.741,.152,.94,cover);
  for(const s of [-1,1]){
   rod(s*.341,1.034,-.458,s*.341,1.034,.458,.082,.082,cover,16);
   rod(-.341,1.034,s*.458,.341,1.034,s*.458,.084,.084,cover,16);
   if(v===3)rod(-.341,1.164,s*.458,.341,1.164,s*.458,.095,.095,'fabric:#fcf5d7',18)
  }
  for(let i=-1;i<2;i++)for(let j=-2;j<=2;j++){
   bulb(i*.188,1.082,j*.16,.148,.065,.125,v===3?cover:'fabric:#ffedcc',12);
   bulb(i*.188,1.145,j*.16,.021,.008,.021,v===2?cover:linen,8)
  }
 }else if(k==='bed'){
  const velvet='fabric:'+p.color;
  bulb(0,1.04,0,.414,.128,.548,velvet,22);
  bulb(0,1.126,0,.339,.088,.447,v===5?'fabric:#b2cfff':'fabric:#fff2d9',22);
  for(let j=0;j<22;j++){const t=j*PI/11;bulb(.31*cos(t),1.172+(v===4?.073*cos(10*t):0),.435*sin(t),.123,.131,.132,velvet,10)}
  hoop(b,x,1.27,z,.354,.493,.012,v===5?'glow:#9ee5ff':gold);
  for(let u=-1;u<=1;u++)for(let w=-1;w<=1;w++)bulb(.131*u,1.205-(u*u+w*w)*.009,.164*w,.017,.009,.017,velvet,7)
 }else if(k==='softbrush'||k==='shorecomb'){
  const brush=k==='softbrush';
  rod(0,1.205,0,0,1.489,0,.053,.029,c);
  rod(0,1.31,0,0,1.34,0,.051,.049,gold);
  torus(x,1.518,z,.039,.011,gold,0,1.57);
  if(brush){
   bulb(0,1.118,0,.067,.182,.131,c,18);
   for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)if((i*i+j*j)<12)
    rod(-.033,1.118+i*.043,j*.031,-.122,1.118+i*.043,j*.031,.012,.007,linen,7)
  }else{
   box(x,1.203,z,.07,.098,.408,c);
   for(let i=-8;i<=8;i++)rod(0,1.17,i*.023,0,.959,i*.023,.01,.006,silver,8)
  }
 }else if(k==='breezemist'||k==='glowmist'){
  rod(0,.918,0,0,.95,0,.158,.188,gold,20);
  rod(0,.95,0,0,1.217,0,.188,.157,c,20);
  rod(0,1.217,0,0,1.315,0,.157,.079,c,20);
  rod(0,1.315,0,0,1.363,0,.082,.082,gold);
  rod(0,1.363,0,0,1.421,0,.053,.053,ink);
  rod(0,1.421,0,0,1.421,.186,.046,.031,gold);
  for(const s of [-1,1]){
   rod(.171*s,1.088,0,.187*s,1.088,0,.084,.084,linen,14);
   bulb(.192*s,1.088,0,.018,.055,.055,c)
  }
 }else if(k==='bath'){
  rod(0,.952,0,0,1.29,0,.203,.22,c);
  rod(0,1.29,0,0,1.36,0,.22,.088,linen);
  rod(0,1.36,0,0,1.394,0,.091,.09,gold);
  rod(0,1.394,0,0,1.46,0,.026,.026,ink);
  rod(0,1.46,0,0,1.46,.117,.033,.022,ink);
  bulb(.192,1.142,0,.041,.107,.107,linen);bulb(-.192,1.142,0,.041,.107,.107,linen);
  for(let i=0;i<9;i++)bulb(.177*cos(i*2),1.02+.062*sin(i*3),.204*sin(i*2),.078,.073,.081,linen,10)
 }else if(k==='trim'){
  for(const d of [-1,1]){
   torus(x,1.411,z+d*.098,.098,.018,c,0,1.57);
   rod(0,1.32,d*.066,0,1.19,0,.024,.027,ink);
   rod(0,1.19,0,0,.871,-d*.097,.04,.004,silver)
  }
  rod(-.063,1.19,0,.063,1.19,0,.036,.036,gold)
 }else if(k==='nails'){
  rod(0,.91,0,0,1.24,0,.157,.137,c,20);
  rod(0,1.24,0,0,1.26,0,.129,.113,gold);
  rod(0,1.26,0,0,1.471,0,.09,.077,ink);
  for(const s of [-1,1])bulb(.138*s,1.081,0,.017,.062,.062,linen)
 }else if(k==='sparkle'){
  bulb(0,1.12,0,.165,.193,.218,'glow:'+p.color,18);
  for(let i=0;i<8;i++){
   const a=i*PI/4;
   rod(0,1.1,0,.218*cos(a),1.116,.254*sin(a),.05,0,gold,5)
  }
  rod(0,1.30,0,0,1.35,0,.093,.089,gold);
  rod(0,1.35,0,0,1.41,0,.04,.06,linen);
  rod(0,1.377,0,0,1.38,.295,.032,.014,gold);
  bulb(0,1.38,.295,.062,.071,.107,c)
 }else if(k==='leash'){
  // An oval padded handle with a rolled lining, stitched coil and
  // a forged spring clip. Keep the front of the peg open.
  const cable=(a,r,h,u)=>[u,1.19+h*cos(a),r*sin(a)];
  for(const i of [-1,0,1]){
   const r=.149+.031*i,h=.164+.031*i;
   for(let j=0;j<24;j++){
    const pt=t=>cable(t*PI/12,r,h,.008*i);
    rod(...pt(j),...pt(j+1),.017,.017,i===1&&j%5===0&&v?v===5?'glow:#9be8ff':linen:c,7)
   }
  }
  const loop=a=>[0,1.351+.176*sin(a),-.058+.108*cos(a)];
  for(let j=0;j<16;j++){
   rod(...loop(j*PI/16),...loop((j+1)*PI/16),.019,.019,c,8);
   rod(...loop(j*PI/16).map((n,k)=>k?n-.009*(k===1):n+.011*side),...loop((j+.63)*PI/16).map((n,k)=>k?n-.009*(k===1):n+.011*side),.004,.004,linen,6)
  }
  rod(0,1.351,-.171,0,1.351,.055,.023,.024,ink);
  for(const w of [-.162,.048])rod(0,1.351,w-.011,0,1.351,w+.011,.025,.025,hardware);
  release(.018*side,1.216,.105,.72);
  rod(0,1.18,.184,0,1.044,.21,.022,.022,c);
  rod(0,1.061,.207,0,1.002,.218,.023,.023,hardware);
  torus(x,.968,z+.218,.041,.009,hardware,0,1.57);
  rod(0,1.026,.22,0,.987,.264,.006,.008,ink)
 }else if(k==='harness'){
  const neon=level===2?'glow:'+p.color:v===3?gold:linen;
  // Two tapered, hollow tapes with dimensional edge binding and
  // diagonal shoulder connections. No solid disks across the leg holes.
  for(const u of [-1,1]){
   const at=(j,d,r=0)=>{
    const a=j*PI/16;
    return [x+u*(.16+d+.037*sin(a)),1.2+(.216+r)*cos(a),z+(.189+r)*sin(a)]
   };
   for(let j=0;j<32;j++){
    for(const r of [0,.026])b.quad(at(j,-.041,r),at(j,.041,r),at(j+1,.041,r),at(j+1,-.041,r),r?c:ink);
    for(const f of [-1,1]){
     b.quad(at(j,f*.041,0),at(j+1,f*.041,0),at(j+1,f*.041,.026),at(j,f*.041,.026),ink);
     b.tube(...at(j,f*.03,.026),...at(j+1,f*.03,.026),.005,.005,neon,5)
    }
    if(v===2&&j%2===0)b.tube(...at(j,-.023,.027),...at(j+.67,.023,.027),.006,.006,linen,5)
   }
   for(const f of [-1,1]){
    rod(u*.17,1.378,.117*f,0,1.165,.213*f,.041,.038,c,10);
    rod(u*.17,1.39,.149*f,0,1.17,.247*f,.009,.009,neon,7)
   }
  }
  box(x,1.42,z,.376,.041,.094,ink);
  box(x,1.44,z,.363,.016,.063,c);
  for(const f of [-1,1]){
   box(x,1.166,z+f*.21,.186,.093,.047,ink);
   box(x,1.166,z+f*.233,.091,.074,.022,hardware)
  }
  release(.224*side,1.217,-.055,1.17);
  dRing(0,1.45,0,.055);
  if(level)for(const t of [-1,1])rod(.233*side,1.186+t*.028,0,.25*side,1.186+t*.028,0,.009,.009,hardware)
 }else{
  const fancy=k==='designer';
  for(let i=0;i<36;i++){
   const at=(n,y,r=.273)=>[x+r*cos(n*PI/18),y,z+r*sin(n*PI/18)];
   b.quad(at(i,1.12),at(i,1.236),at(i+1,1.236),at(i+1,1.12),c);
   b.quad(at(i+1,1.12,.268),at(i+1,1.236,.268),at(i,1.236,.268),at(i,1.12,.268),ink)
  }
  for(const h of [1.12,1.236])torus(x,h,z,.273,.009,fancy?gold:linen,PI/2,0,0,26);
  if(v===1||v===5)torus(x,1.178,z,.273,.014,v===5?'glow:#cef5ff':linen,PI/2,0,0,36);
  if(v===2||v===3||v===4)for(let i=0;i<24;i++){
   const mark=(j,y)=>[.279*cos(j*PI/12),y,.279*sin(j*PI/12)];
   const tilt=v===3?.27:v===4?.5:0;
   for(const s of [-1,1])if(v!==2||s===(i%2?1:-1))
    rod(...mark(i,1.178),...mark(i+tilt*(v===4?s:1),1.178+.046*s),v===2?.032:.011,v===2?.032:.011,linen,6)
  }
  if(v===6)for(let i=0;i<20;i++)bulb(.275*sin(i*PI/10),1.18,.275*cos(i*PI/10),.024,.024,.024,linen,10);
  if(fancy)for(let i=0;i<16;i++)bulb(.275*sin(i*PI/8),1.183,.275*cos(i*PI/8),.025,.025,.025,gold,8);
  release(side*.241,1.178,-.177,.98);
  dRing(-side*.274,1.218,0,.052);
  if(level)for(let i=0;i<36;i++){
   for(const h of [1.14,1.216]){
    const st=j=>[.277*cos(j*PI/18),h,.277*sin(j*PI/18)];
    rod(...st(i),...st(i+.56),.0029,.0029,linen,4)
   }
  }
  if(fancy)for(let i=0;i<72;i++)for(const f of [-1,1]){
   const cord=j=>[.284*cos(j*PI/36),1.178+f*.019*sin(j*PI/3),.284*sin(j*PI/36)];
   rod(...cord(i),...cord(i+1),.006,.006,hardware,6)
  }
  torus(x+side*.278,1.09,z,.041,.009,hardware,0,1.57);
  bulb(.287*side,1,0,.024,.078,.081,hardware);bulb(.305*side,1,0,.018,.054,.054,c)
 }
}
