const {sin,cos,PI}=Math,ink='metal:#14293d',gold='metal:#e0ad56',silver='metal:#b9c9cd',linen='paint:#fff4db';
const pigment=s=>'paint:'+s;
const hoop=(b,x,y,z,w,d,r,c)=>{for(let j=0;j<18;j++){
 const a=PI*j/9,t=PI*(j+1)/9;
 b.tube(x+w*cos(a),y,z+d*sin(a),x+w*cos(t),y,z+d*sin(t),r,r,c,6)
}};
// The object origins stay level with the shared .91 m plinth in previews.
// Pegboard, grooming and basket displays use these same sculpted objects.
export function petDisplay(b,p,x,z){
 const c=pigment(p.color),k=p.sku,side=x<0?1:-1;
 const {tube,ball,torus,box}=b;
 const rod=(u,y,v,U,Y,V,r,t,m,n=12)=>tube(x+u,y,z+v,x+U,Y,z+V,r,t,m,n);
 const bulb=(u,y,v,w,h,d,m,n=12)=>ball(x+u,y,z+v,w,h,d,m,n);
 if(k==='tennis'){
  bulb(0,1.185,0,.242,.242,.242,c,24);
  const seam=a=>{
   const wave=sin(2*a)*.78;
   return [.242*sin(wave),1.185+.242*cos(wave)*sin(a),.242*cos(wave)*cos(a)]
  };
  for(let i=0;i<48;i++)rod(...seam(PI*i/24),...seam(PI*(i+1)/24),.008,.008,linen,6)
 }else if(k==='chew'){
  rod(0,1.18,-.33,0,1.18,.33,.092,.092,c);
  for(const s of [-1,1])for(const v of [-1,1])bulb(0,1.18+.083*s,v*.295,.108,.117,.133,c);
  for(const v of [-1,1])rod(0,1.18,v*.135,0,1.18,v*.171,.094,.095,linen)
 }else if(k==='rope'){
  for(const [j,col] of [c,linen,'rope:#293e68'].entries()){
   const strand=a=>[.039*sin(a*30+j*2.094),1.18+.04*cos(a*30+j*2.094),a];
   for(let i=-11;i<11;i++)rod(...strand(i*.024),...strand((i+1)*.024),.036,.036,col,6);
   for(const v of [-1,1]){
    bulb(.019*j,1.17+.019*j,v*(.225+.025*j),.096,.083,.079,col,9);
    rod(0,1.18,v*.29,0,1.18+.06*(j-1),v*.425,.028,.042,col,7)
   }
  }
 }else if(k==='treat'){
  for(const [y,Y,w,W,col] of [[.91,.955,.135,.17,ink],[.955,1.23,.17,.169,c],[1.23,1.29,.172,.17,ink],[1.29,1.335,.17,.133,c],[1.335,1.35,.134,.132,gold]])
   rod(0,y,0,0,Y,0,w,W,col,18);
  torus(x,1.297,z-.16,.058,.014,gold,0,1.57);
  torus(x,1.351,z,.121,.017,ink,1.57);
  bulb(side*.172,1.13,0,.031,.071,.083,linen);
  for(let j=-1;j<2;j++)bulb(side*.177,1.211,j*.052,.017,.028,.023,linen);
  for(let j=0;j<6;j++)bulb(.064*sin(j*2.44),1.34+.036*sin(j),.071*cos(j*2.44),.037,.049,.034,'paint:#bc7744')
 }else if(k==='bed'){
  const velvet='fabric:'+p.color;
  bulb(0,1.04,0,.414,.128,.548,velvet,22);
  bulb(0,1.126,0,.339,.088,.447,'fabric:#fff2d9',22);
  for(let j=0;j<22;j++){const t=j*PI/11;bulb(.31*cos(t),1.172,.435*sin(t),.123,.131,.132,velvet,10)}
  hoop(b,x,1.27,z,.354,.493,.012,gold);
  for(let u=-1;u<=1;u++)for(let w=-1;w<=1;w++)bulb(.131*u,1.205-(u*u+w*w)*.009,.164*w,.017,.009,.017,velvet,7)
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
  for(const i of [-1,0,1]){
   const s=1+.115*i;
   const curve=t=>[.01*i,1.21+.248*s*cos(t),.174*s*sin(t)];
   for(let j=0;j<20;j++)rod(...curve(j*PI/10),...curve((j+1)*PI/10),.022,.019,i===1?ink:c,6)
  }
  box(x,1.216,z+.174,.081,.109,.084,gold);
  rod(0,1.23,.174,0,.947,.212,.025,.028,c);
  torus(x,.908,z+.218,.047,.012,gold,0,1.57)
 }else if(k==='charm'){
  const gem='glow:'+p.color;
  torus(x,1.428,z,.078,.016,gold,0,1.57);
  rod(0,1.239,0,0,1.337,0,.182,.122,gem,8);
  rod(0,1.211,0,0,1.242,0,.177,.19,gold,8);
  rod(0,.957,0,0,1.21,0,0,.177,c,8);
  for(const s of [-1,1])rod(.179*s,1.218,0,0,.958,0,.009,.004,gold)
 }else if(k==='harness'){
  // Broad Y yoke and sternum buckle connect both padded neon tapes.
  const neon='glow:'+p.color;
  for(const u of [-1,1]){
   torus(x+u*.162,1.19,z,.217,.049,ink,0,1.57);
   torus(x+u*.162,1.19,z,.249,.018,neon,0,1.57);
   rod(u*.15,1.38,.091,0,1.14,.234,.051,.056,c);
   rod(u*.156,1.412,.124,0,1.143,.273,.013,.015,neon)
  }
  box(x,1.399,z,.331,.07,.098,ink);
  box(x,1.425,z,.352,.032,.066,neon);
  box(x,1.124,z+.224,.196,.14,.073,ink);
  box(x,1.124,z+.261,.119,.101,.027,neon);
  torus(x,1.46,z,.06,.014,gold)
 }else{
  const fancy=k==='designer';
  for(let i=0;i<36;i++){
   const at=(n,y,r=.273)=>[x+r*cos(n*PI/18),y,z+r*sin(n*PI/18)];
   b.quad(at(i,1.12),at(i,1.236),at(i+1,1.236),at(i+1,1.12),c);
   b.quad(at(i+1,1.12,.268),at(i+1,1.236,.268),at(i,1.236,.268),at(i,1.12,.268),ink)
  }
  for(const h of [1.12,1.236])torus(x,h,z,.273,.009,fancy?gold:linen,PI/2,0,0,26);
  if(fancy)for(let i=0;i<16;i++)bulb(.275*sin(i*PI/8),1.183,.275*cos(i*PI/8),.025,.025,.025,gold,8);
  torus(x+side*.278,1.09,z,.041,.009,gold,0,1.57);
  bulb(.287*side,1,0,.024,.078,.081,gold);bulb(.305*side,1,0,.018,.054,.054,c)
 }
}
