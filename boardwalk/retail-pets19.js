import * as T from './three.js?v=18a1fb25';
import {swap34} from './models34.js';
import {tier34,finish34} from './pbr34.js';
import {model33} from './paws-design33.js';
import {pawShop35} from './paw-shop35.js';
import {toyKind33,style33,jacket35} from './paws-stock33.js';
const {sin,cos,PI}=Math,ink='metal:#14293d',gold='metal:#e0ad56',silver='metal:#b9c9cd',linen='paint:#fff4db';
const pigment=s=>'paint:'+s;
const hoop=(b,x,y,z,w,d,r,c)=>{for(let j=0;j<18;j++){
 const a=PI*j/9,t=PI*(j+1)/9;
 b.tube(x+w*cos(a),y,z+d*sin(a),x+w*cos(t),y,z+d*sin(t),r,r,c,6)
}};
// The object origins stay level with the shared .91 m plinth in previews.
// Pegboard, grooming and basket displays use these same sculpted objects.
export function petDisplay(b,p,x,z){
 if(p.trail37||p.slot==='harness'||p.slot==='collar'||jacket35(p))return pawShop35(b,p,x,z);
 const c=pigment(p.color),v=style33(p),side=x<0?1:-1;
 if(['apparel','bowl'].includes(p.slot)||p.slot==='charm'&&v)return model33(b,p,{x,y:p.slot==='charm'?1.455:.91,z,scale:p.slot==='charm'?.248:p.slot==='bowl'?1.29:1,display:true});
 const k=p.slot==='toy'?toyKind33(p.sku):p.slot==='groom'?p.sku:
   p.slot;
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
 }
}

// These lengths include handles, clips and soft toes. All objects use +Z
// for the entrance and a ground-level origin. Field gear doesn't need a
// storefront texture atlas. The collider and dog rest point stay in meters.
const lengths37={flat:.26,braid:.26,bungee:.26,waist:.26,traffic:.26,retract:.26,tent:1.35,roll:1.15,bowl:.28,treat:.11,waste:.11,bumper:.32};
export function travel37(p,{signal}={}){
 const width=lengths37[p.trail37];
 if(!width)throw Error('Not a travel item: '+p.sku);
 const g=new T.BufferGeometry();
 pawShop35({patch35(pos,nrm,col,faces,roles,uv){
  for(const [key,values,n] of [['position',pos,3],['normal',nrm,3],['color',col,3],['uv',uv,2]])g.setAttribute(key,new T.Float32BufferAttribute(values,n));
  g.setAttribute('dye34',new T.BufferAttribute(Uint8Array.from(roles),1));g.setIndex(faces);g.userData.pawShop35=true
 }},p,0,0);
 g.computeBoundingBox();
 const span=g.boundingBox.getSize(new T.Vector3()),k=width/Math.max(span.x,span.y,span.z);
 g.translate(0,-g.boundingBox.min.y,0);g.scale(k,k,k);
 const root=new T.Group(),mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide}));
 root.name=mesh.name=p.name;root.add(mesh);mesh.receiveShadow=true;
 root.userData.deck37=p.trail37==='tent'?.087*k:p.trail37==='roll'?.107*k:0;
 finish34(mesh.material,p,'fabric',mesh);swap34(mesh,p,{signal});return root
}
