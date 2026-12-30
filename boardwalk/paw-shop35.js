// Salty Paws studio patterns. The product is a hollow assembly with bound
// edges and a lining. All webbing, hardware and piping share one indexed draw.
// The dog's nose points along +X, the shopper sees the +Z side.
import {outdoor37} from './trail-forms37.js';
import {Color} from './three.js?v=18a1fb25';
import {style33} from './paws-stock33.js';
const {sin,cos,PI,abs,min,max}=Math,tau=PI*2;
const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];
const sub=(a,b)=>add(a,b,-1);
const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
const unit=p=>{const n=Math.hypot(...p)||1;return p.map(x=>x/n)};
const mix=(a,b,t)=>a+t*(b-a);
const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
function spline(nodes){
 const n=nodes.length-1;
 return t=>{
  const f=max(0,min(1,t))*n,i=min(n-1,f|0),a=f-i;
  const p=nodes[max(i-1,0)],q=nodes[i],r=nodes[i+1],s=nodes[min(i+2,n)];
  return q.map((v,j)=>v+.5*a*(r[j]-p[j]+a*(2*p[j]-5*v+4*r[j]-s[j]+a*(-p[j]+3*v-3*r[j]+s[j]))))
 }
}
const shade=(hex,role=0)=>[...new Color(hex).toArray(),role];
const tint=(c,k,r=c[3])=>[c[0]*k,c[1]*k,c[2]*k,r];
const blend=(a,b,t,role=0)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t),role];
const nickel=shade('#c0ccd2',1),gum=shade('#252a31',2),mark=shade('#f3f2e8',2),liner=shade('#39383c'),black=shade('#131821',2);
export function pawShop35(b,p,x,z){
 const cut=p.trail37,edition=p.variant37||0,wall=p.wall35,style=cut?({trail:2,mesh:3,saddle:6,float:1,wind:9,fleece:10,puffer:11,slicker:4,nylon:1,neoprene:5,led:9}[cut]||0):style33(p),lit=p.price>=8000,dye=shade(p.color);
 const night=blend(tint(dye,.11),gum,.57),tone=lit?blend(tint(dye,.39),gum,.4):dye;
 const led=blend(dye,mark,.08,3),edge=blend(tone,mark,.085),deep=tint(tone,.62);
 const pos=[],nrm=[],col=[],faces=[],roles=[],uv=[];
 function grid(n,m,fn,cloth,wrap=false,loop=false){
  const start=roles.length,stride=m+1;
  for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
   const t=i/n,u=j/m,v=fn(t,u),c=typeof cloth==='function'?cloth(t,u):cloth;
   pos.push(v[0]+x,v[1]+1.185,v[2]+z);
   col.push(c[0],c[1],c[2]);roles.push(c[3]);uv.push(t,u);
   const k=start+i*stride+j;
   if(i&&j)faces.push(k-stride-1,k-1,k,k-stride-1,k,k-stride)
  }
  const diff=(i,j)=>{i*=3;j*=3;return [pos[i]-pos[j],pos[i+1]-pos[j+1],pos[i+2]-pos[j+2]]};
  // Lay the weave along the actual lengths of curved seams. The packed
  // studio UV runs to 2.4 world units, enough for a complete collar.
  let length=0,breadth=0;
  for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
   const k=start+i*stride+j;
   if(!wall){
    const mid=k+(m>>1);
    if(!j&&i)length+=Math.hypot(...diff(mid,mid-stride));
    breadth=j?breadth+Math.hypot(...diff(k,k-1)):0;
    uv[2*k]=min(1,length*.42);uv[2*k+1]=min(1,breadth*.42)
   }
   const dx=diff(k+stride*(i<n?1:wrap?1-n:0),k+stride*(i?-1:wrap?n-1:0));
   let dy=diff(k+(j<m?1:loop?1-m:0),k-(j?1:loop?1-m:0));
   // A lathed cap converges to one point. At its center take the tangent
   // of the next ring, otherwise shader normalization produces black fans.
   if(loop&&Math.hypot(...dy)<1e-8){
    const near=k+(i<n?stride:-stride);
    dy=diff(near+(j<m?1:1-m),near-(j?1:1-m))
   }
   nrm.push(...unit(cross(dx,dy)))
  }
 }
 // Rounded piping sweeps and molded fittings in a product's local frame.
 function pipe(fn,r,c,n=12,m=6){
  const pts=[],U=[],V=[];
  for(let i=0;i<=n;i++)pts.push(fn(i/n));
  for(let i=0;i<=n;i++){
   const d=unit(sub(pts[min(n,i+1)],pts[max(i-1,0)]));
   V.push(unit(cross(d,i?U[i-1]:abs(d[1])>.94?[1,0,0]:[0,1,0])));
   U.push(unit(cross(V[i],d)))
  }
  grid(n,m,(t,u)=>{
   const i=Math.round(t*n);
   return add(add(pts[i],U[i],r*cos(u*tau)),V[i],r*sin(u*tau))
  },c,false,true)
 }
 function stroke(A,points,r,c,n=1){
  const path=spline(points);pipe(t=>A(...path(t)),r,c,(points.length-1)*n,wall?4:7)
 }
 function frame(A,w,h,d,r,c){
  const pts=[];
  for(let i=0;i<4;i++)for(let j=0;j<=2;j++){
   const a=(i+j/2)*PI/2;
   pts.push([(i===0||i===3?1:-1)*(w-r)+r*cos(a),(i<2?1:-1)*(h-r)+r*sin(a),d])
  }
  pts.push(pts[0]);stroke(A,pts,r*.69,c)
 }
 function plate(A,w,h,d,th,c,r=min(w,h)*.32){
  const rim=[],steps=wall?1:2;
  for(let i=0;i<4;i++)for(let j=0;j<=steps;j++){
   const a=(i+j/steps)*PI/2;
   rim.push([(i===0||i===3?1:-1)*(w-r)+r*cos(a),(i<2?1:-1)*(h-r)+r*sin(a)])
  }
  const n=rim.length,q=wall?0:min(.28,.22*th/min(w,h)),profile=wall?[[1,-.5],[1,.5]]:[[1-q,-.5],[1,-.34],[1,.32],[1-q,.5]];
  grid(n,profile.length-1,(t,u)=>{
   const [a,j]=rim[Math.round(t*n)%n],[k,l]=profile[Math.round((profile.length-1)*u)];
   return A(a*k,j*k,d+th*l)
  },c,true);
  for(const s of [1,-1]){
   const first=roles.length;
   for(let i=0;i<n;i++){
    const [a,j]=rim[i],v=A(a*(1-q),j*(1-q),d+th*.5*s);
    pos.push(x+v[0],1.185+v[1],z+v[2]);
    col.push(c[0],c[1],c[2]);roles.push(c[3]);uv.push(.5+a/(2*w),.5+j/(2*h));
    if(i>1)faces.push(first,first+i-1,first+i)
   }
   const k=first*3,pt=j=>pos.slice(k+j*3,k+j*3+3);
   const normal=unit(cross(sub(pt(n/4),pt(0)),sub(pt(3*n/4),pt(0))));
   for(let i=0;i<n;i++)nrm.push(...normal)
  }
 }
 function dRing(A,scale=1){
  const F=(a,b,d)=>A(a*scale,b*scale,d*scale);
  const q=[[0,-.053,.003],[0,.053,.003],[.009,.06,.009]];
  for(let i=0;i<=10;i++)q.push([.026+.043*sin(i*PI/10),.056*cos(i*PI/10),.016+.023*sin(i*PI/10)]);
  q.push([.009,-.06,.009],q[0]);
  stroke(F,wall?q.filter((_,i)=>i<3||i%2||i===q.length-1):q,.008,nickel);
  if(!wall)stroke(F,[[0,-.052,.009],[-.005,0,.013],[0,.052,.009]],.003,edge,4)
 }
 // x of a local frame runs along the web, y is across, z is outward.
 function buckle(A,scale,base=deep){
  const F=(u,v,d)=>A(u*scale,v*scale,d*scale);
  const hinge=blend(base,gum,.32,2);
  if(wall){
   plate(F,.079,.051,.006,.021,hinge,.012);
   plate((u,v,d)=>F(u+.017,v,d),.048,.052,.016,.024,base,.012);return
  }
  plate(F,.068,.052,.007,.023,hinge,.011);
  const housing=(u,v,d)=>F(u+.02,v,d);
  plate(housing,.053,.052,.016,.024,base,.017);
  const plug=(u,v,d)=>F(u-.05,v,d);
  plate(plug,.016,.051,.012,.019,base,.006);
  for(const side of [-1,1]){
   const tab=(u,v,d)=>F(u-.029,v+side*.036,d);
   plate(tab,.024,.013,.021,.016,tint(base,.63),.009);
   const end=(u,v,d)=>F(u+side*.072,v,d);
   frame(end,.016,.045,.009,.009,hinge)
  }
  if(!wall)for(let i=0;i<3;i++)stroke(F,[[.039+i*.008,-.029,.028],[.045+i*.008,0,.03],[.039+i*.008,.029,.028]],.0019,hinge,3)
 }
 function badge(A,s=1){
  const F=(a,b,c)=>A(a*s,b*s,c*s);
  plate(F,.049,.025,.004,.008,night,.006);
  if(!wall)frame(F,.046,.022,.008,.0025,edge);
  for(let i=0;i<2;i++)stroke(F,[[-.032,.002-i*.011,.01],[-.016,.001-i*.011,.01],[.003,.01-i*.011,.01],[.02,.004-i*.011,.01],[.031,.006-i*.011,.01]],.0027,mark,wall?1:3)
 }
 function binding(A,n,trim=edge,pad=.009,inside=liner,shade=tone){
  const count=wall?2:8;
  const shape=(t,v,h)=>A(t,v,h-pad*.33*Math.pow(abs(v),6));
  grid(n,count,(t,u)=>shape(t,2*u-1,0),shade);
  grid(n,wall?2:4,(t,u)=>shape(t,2*u-1,-pad),inside);
  for(const s of [-1,1]){
   grid(n,1,(t,u)=>shape(t,s,-u*pad),trim);
   if(wall)grid(n,1,(t,u)=>shape(t,s*(.86+.14*u),.001),trim);
   else pipe(t=>shape(t,s,-pad*.3),.51*pad,trim,n,6);
   if(!wall)grid(n,1,(t,u)=>shape(t,s*(.91+.019*u),.0009),blend(trim,mark,.18))
  }
  for(const end of [0,1])grid(wall?2:6,1,(t,u)=>shape(end,2*t-1,-u*pad),trim)
 }
 function collar(){
  const rx=.355,rz=.28;
  const at=(a,w,h)=>[(rx+h)*sin(a),w+.007*cos(a*3),(rz+h)*cos(a)];
  const A=(t,w,h)=>at(t*tau,.061*w,h);
  const mount=(a,shift=0)=>(u,v,h)=>at(a+u/rx,v,h+shift);
  const n=wall?28:80;
  if(cut==='rope'){
   // The woven core is round and flexible. A flat landing keeps the
   // buckle, forged ring and sewn badge clear of the hand splice.
   const tube=(q,r=.029,d=.015,f=0)=>t=>{
    const a=tau*(.302+t*.506),theta=t*tau*13+q;
    return at(a,r*cos(theta),d*sin(theta)+f)
   };
   pipe(t=>at(tau*(.302+t*.506),0,-.002),.042,deep,wall?20:58,wall?6:10);
   for(let j=0;j<3;j++)pipe(tube(j*tau/3),.023,j===1?lit?led:mark:j?deep:tone,wall?41:108,wall?5:8);
   if(!wall)pipe(tube(.28,.035,.022,.01),.004,lit?led:mark,156,5);
   binding((t,v,d)=>at(tau*(.79+t*.54),v*.054,d),wall?18:53,lit?led:deep,.015,deep,tone);
   for(const s of [-1,1])for(const a of [1.855,1.91])pipe(t=>at(s>0?a:-1.267+a-1.855,.059*cos(tau*t),.043*sin(tau*t)),.009,gum,wall?10:22,5);
  }else binding(A,n,lit?led:deep,cut==='neoprene'?.028:.012,blend(tone,liner,.34));
  // Folded return and the keeper that locks the sliding end.
  grid(wall?8:26,4,(t,v)=>at(.99+t*(cut==='rope'?.829:1.66),(v-.5)*.117,.006),deep);
  for(const a of [.99,cut==='rope'?1.747:2.57]){
   const F=mount(a,.006);
   frame(F,.031,.063,0,.009,night);
   stroke(F,[[0,-.062,.004],[0,.062,.004]],.007,night)
  }
  const lock=mount(-.74,.003);
  buckle(lock,1.19,blend(tone,gum,.17,2));
  const ring=mount(-.25,.008);
  dRing(ring,.92);
  const anchor=(u,v,h)=>ring(u-.03,v,h);
  plate(anchor,.035,.052,.002,.012,deep,.004);
  if(!wall)for(const s of [-1,1])stroke(anchor,[[-.024,.038*s,.008],[.024,-.038*s,.008]],.0013,edge);
  badge(mount(.31),1.22);
  if(!wall){
   for(const s of [-1,1])for(let i=0;i<128;i++){
    const a=tau*i/128;if(cut==='rope'&&a>1.89&&a<5.04)continue;
    grid(1,1,(t,u)=>at(a+.031*t,s*(.049+u*.0021),.0015),blend(tone,mark,.18))
   }
  }
  if(cut==='neoprene'){
   // Soft rolled lining, wider than the shell. Reinforced reflective bar.
   for(const s of [-1,1])pipe(t=>at(t*tau,.052*s,-.022),.018,deep,n,wall?5:10);
   for(let j=0;j<12;j++)grid(1,1,(u,v)=>at(.522+j*.074+u*.03,-.019+u*.039+.01*v,.004),mark)
  }
  if(cut==='rope')return;
  if(cut==='led'&&edition===0){
   for(let s of [-1,1])pipe(t=>at(t*tau,.018*s,.002),.008,led,n,wall?4:6);
   const F=mount(.758,.007);plate(F,.036,.051,.004,.015,black);frame(F,.021,.019,.011,.006,led);
   return
  }
  if(lit){
   if(style===8||cut==='led'&&edition===1)for(let i=0;i<30;i++)stroke(mount(i*tau/30,.003),[[-.012,-.024,0],[.014,0,0],[-.012,.024,0]],.004,led);
   else for(const s of [-1,1]){
    const path=(t,z=0)=>at(t*tau,s*.019+z+(style===7?0:.015*sin(t*tau*(style===9?7:14))),.002);
    if(wall)grid(64,1,(t,v)=>path(t,(v-.5)*.008),led);
    else pipe(path,.004,led,136,6)
   }
  }else if(style===3){
   const c=blend(tone,mark,.46);
   for(let i=0;i<24;i++){
    const a=tau*i/24;
    grid(2,1,(t,u)=>at(a+.035*t,(t-.5)*.072+u*.005,.002),c);
    for(const s of [-1,1])for(const h of [-1,0,1])grid(2,1,(t,u)=>
     at(a+.018+s*t*.086,.018*h+.017*t+u*(.001+.009*sin(t*PI)),.002),c)
   }
  }else if(style===4){
   for(const s of [-1,1])grid(wall?72:216,1,(t,u)=>
    at(t*tau,s*.016*sin(t*tau*24)+.009*(u-.5),.002+.0013*s*cos(t*tau*24)),s===1?edge:mark)
  }else if([1,2,5].includes(style)){
   const c=style===5?mark:blend(tone,mark,.48);
   for(const s of [-1,1])grid(n,1,(t,u)=>at(t*tau,s*.031+u*.006,.002),c);
   if(style===2)for(let i=0;i<44;i++)for(let j=0;j<2;j++)grid(1,1,(t,u)=>at((i+(j+t)*.5)*tau/44,(u+j-1)*.029,.002),c);
   if(style===1&&edition===0)grid(n,1,(t,u)=>at(t*tau,(u-.5)*.03,.002),c)
  }else if(style===6)for(let i=0;i<48;i++)grid(wall?3:6,1,(t,u)=>
   at(i*tau/48+.029*cos(t*PI),(.001+.009*sin(t*PI))*(2*u-1),.002),mark)
 }
 function harness(){
  const active=lit?led:style===1?night:edge;
  const broad=style===6||style===8,thin=style===3||!cut&&style===2;
  const width=thin?.032:broad?.041:.038;
  const rgb=style===3?blend(dye,mark,.24):tone;
  // The soft top piece curves over the shoulders. Scallops cradle both
  // strap ends and leave open space for the dog's neck and legs.
  const saddle=(t,v,d)=>{
   const px=mix(-.191,.138,t)+(.018*cos(t*PI))*v*v;
   const pz=v*(.092+(broad?.052:.046)*sin(t*tau)**2);
   return [px,.223+.015*t-.044*(t-.45)**2-2.82*pz*pz+d,pz*(1+4.7*d)]
  };
  binding(saddle,wall?12:28,active,.014,liner,blend(rgb,mark,.09));
  const chest=(t,v,d)=>{
   const side=smooth((t-.53)/.44),rear=1-smooth(t/.43),w=.056+rear*.102+side*.103;
   const y=-.221+.091*side+.019*rear+.007*cos(PI*t),h=(.07*rear+.078*side+.012)*v*v;
   return [mix(-.221,.239,t)+.034*cos(PI*t)*v*v+.018*side**4,h+y-d,v*w*(1+4*d)]
  };
  binding(chest,wall?14:34,lit?led:deep,.018,liner,tone);
  // Turn the shoulder and belly tapes around differently sloped paths.
  // The return folds over the slider, with a second run and bartack detail.
  for(const side of [1,-1])for(const front of [true,false]){
   const nodes=front?
    [[.058,.172,.112],[.083,.147,.153],[.135,.084,.187],[.19,-.002,.194],[.212,-.041,.174],[.217,-.091,.117]]:
    [[-.108,.182,.091],[-.139,.134,.16],[-.178,.045,.198],[-.201,-.039,.196],[-.176,-.129,.15],[-.153,-.17,.106]];
   const path=spline(nodes);
   const A=(t,w,h)=>{
    const a=path(t),dir=unit(sub(path(t+.004),path(t-.004)));
    const normal=unit([front?.13:-.04,a[1],a[2]]),across=unit(cross(normal,dir));
    // Taper the inserted tab so the cut corners disappear into its lining.
    const taper=.51+.49*smooth(t/.17)*smooth((1-t)/.18);
    const at=add(add(a,across,w*width*taper),unit(cross(dir,across)),h);
    at[2]*=side;return at
   };
   const R=(t,scale=1)=>(u,v,h)=>A(t+u*scale/.43,v*scale/width,h*scale+.004);
   binding(A,wall?9:22,deep,.007,deep,rgb);
   if(lit||style===3||style===2){
    for(const s of [-1,1]){
     if(wall)grid(8,1,(t,u)=>A(t,s*(.62+.24*u),.002),lit?led:mark);
     else pipe(t=>A(t,s*.77,.002),lit?.0034:.0026,lit?led:mark,20,6)
    }
   }
   const t=front?.63:.713;
   if(front||style===6){
    grid(wall?2:5,wall?1:3,(a,w)=>A(t-.144+a*.162,(w*2-1)*1.16,.007),blend(tone,mark,.09));
    if(!wall)for(const q of [-.14,.016])pipe(w=>A(t+q,(w*2-1)*1.07,.008),.003,edge,6,4);
    if(!wall)for(const d of [-1,1])pipe(w=>A(t-.13+.12*w,d*(w*2-1)*.88,.008),.0014,deep,5,4)
   }
   const adjust=R(t+.061,width/.042);
   frame(adjust,.022,.047,.004,.008,night);
   stroke(adjust,[[0,-.043,.006],[0,.043,.006]],.0046,night);
   if(!front)buckle(R(.265),width/.057,style===6?tint(deep,.57,2):night);
   if(front&&!wall)frame(R(.302),.011,width+.004,.002,.005,night)
  }
  if(cut==='mesh'||cut==='trail'){
   // Ventilated spacer fabric and a softly shaped sternum support.
   for(const side of [-1,1]){
    const panel=(t,v,h)=>{
     // Follow the fore strap from its adjuster down to the belly. Only
     // the inside edge rises to meet the Y-shaped sternum panel.
     const q=.5+.5*v,w=.024+.079*sin(t*PI),a=.09+t*.13;
     const z=.153+.043*sin(t*PI)-.041*t;
     return [a+w*q,.142-.242*t-.073*q*(1-t),(z+.029*sin(t*PI)-q*q*(.009+.062*sin(t*PI))+h)*side]
    };
    binding(panel,wall?9:21,lit?led:deep,cut==='mesh'?.009:.017,night,tone);
    if(cut==='mesh'){
     if(!wall)for(let j=0;j<7;j++)for(let k=0;k<4;k++){
      const a=.125+j*.121,r=.346*(k-1.24)+.069*(j%2);
      grid(4,3,(u,v)=>panel(a+.022*cos(u*tau)*v,r+.094*sin(u*tau)*v,.003),night,true)
     }
    }else for(const s of [-1,1])pipe(t=>panel(t,s*.69,.001),.0038,lit?led:mark,wall?9:19,5)
   }
  }
  if(cut==='saddle')for(const side of [-1,1]){
   // Separate panniers with turned-under side gussets, a padded flap,
   // front stash pocket, zip pull and two independent webbing closures.
   const pocket=(a,v,h)=>[-.081+a,.031+v,side*(.209+h-.78*v*v)];
   plate(pocket,.176,.117,.006,.106,deep,.04);
   const facia=(a,v,h)=>pocket(a,v-.028,.057+h);
   plate(facia,.161,.074,.008,.034,tone,.027);
   frame(facia,.159,.072,.023,.006,lit?led:deep);
   const flap=(a,v,h)=>pocket(a,v+.073,.07+h);
   plate(flap,.176,.047,0,.027,edge,.021);
   pipe(t=>flap((t-.5)*.337,-.03,.017),.004,lit?led:mark,3,5);
   for(const s of [-1,1]){
    const buckleSeat=(a,v,h)=>pocket(.105*s+a,v,.09+h);
    plate(buckleSeat,.021,.095,0,.013,night,.007);
    buckle((a,v,h)=>buckleSeat(v,a-.017,h+.008),.467,gum)
   }
   badge((a,v,h)=>facia(a,v,h+.026),.943);
   if(edition>0)frame((a,v,h)=>flap(a-.061,v-.025,h+.025),.01,.022,0,.005,nickel)
  }
  if(cut==='saddle'||cut==='trail'){
   const lift=spline([[-.17,.202,0],[-.147,.288,0],[-.091,.301,0],[.042,.301,0],[.074,.222,0]]);
   pipe(lift,.011,gum,wall?12:25,wall?5:8);pipe(t=>lift(.31+.384*t),.017,active,8,6)
  }
  // D ring on top webbing. A separate lower ring is sewn to the chest.
  const bridge=(a,h,d)=>saddle((a+.191)/.329,h/.172,d);
  const F=(u,v,h)=>bridge(-.106-u,v,h+.018);
  grid(4,4,(t,v)=>F(-.118*t,(v*2-1)*.039,-.008),deep);
  dRing(F,.92);
  if(!wall)for(const s of [-1,1])stroke(F,[[-.01,-.027*s,-.006],[-.065,.027*s,-.006]],.0014,edge);
  const front=(u,v,h)=>bridge(.053+u,v,h+.002);
  badge(front,1.17);
  dRing((a,v,h)=>[.259+h,-.126-a,v],.65);
  if(style===4||style===5||style===8)for(const s of [-1,1])for(let i=0;i<6;i++)
   pipe(t=>saddle(.024+.147*i+.136*t,s*(.56+.21*sin(t*PI)),.002),.0028,active,6,4);
 }
 function jacket(){
  const life=style===1,slick=style===4,puff=style===11;
  const shell=lit?tint(tone,.85):tone,piping=lit?led:life?mark:deep;
  // Half pattern from the back zipper to the belly. Each foreleg has
  // a real opening, bound inside and out, between the front and rear panels.
  const cut=(q,t,d=0,s=1)=>{
   const a=cos(q),c=sin(q),tail=-.392+.302*smooth((q-.58)/2.18);
   const stretch=.004*cos(q*4+t*23)*sin(PI*t)**2;
   const stitch=puff?.023*Math.pow(abs(sin(t*PI*7)),.66):life?.017*Math.abs(sin(t*15)):.002*cos(t*45);
   const path=spline([
    [tail,.042+.158*a,.127*c],
    [mix(tail,.11,.52),.005+.208*a,.166*c],
    [.073,-.022+.242*a,.194*c],
    [.224-.111*a,-.012+.233*a,.187*c],
    [.274-.133*a,.139+.122*a,.17*c]
   ]);
   const o=path(t),neck=smooth((t-.746)*4),h=stretch+stitch+d;
   return [o[0]-h*.76*a*neck,o[1]+h*(1-neck*.38)*a,o[2]*s+h*s*c]
  };
  const hole=(u,f)=>[2.23-.68*cos(PI*u),.562+f*.196*sin(PI*u)];
  const n=wall?6:15;
  for(const side of [-1,1]){
   const A=(q,t,d)=>cut(q,t,d,side);
   const panels=(nx,ny,fn)=>{
    grid(nx,ny,(u,v)=>A(...fn(u,v),0),shell);
    grid(max(3,nx>>1),ny,(u,v)=>A(...fn(u,v),-.012),night)
   };
   panels(wall?12:28,n,(t,q)=>[q*1.55,t]);
   panels(wall?8:24,wall?2:5,(t,q)=>[mix(2.91,PI,q),t]);
   for(const f of [-1,1]){
    const edge=u=>hole(u,f);
    panels(wall?6:14,n,(v,u)=>{
     const [q,t]=edge(u);
     return [q,mix(f<0?0:1,t,v)]
    });
    grid(n,2,(u,v)=>A(...edge(u),-.012*v),deep);
    pipe(u=>A(...edge(u),-.004),.0093,piping,n,wall?4:7)
   }
   grid(2,n,(u,v)=>A(v*PI,0,-.012*u),night);
   pipe(u=>A(u*PI,0,-.005),.009,piping,wall?10:28,wall?4:6);
   if(!wall)pipe(u=>A(.069,u,.001),.004,shell,22);
   // Sewn dorsal and chest strap with reinforced webbing and a buckle.
   const belt=(t,w,d)=>A(t*PI,.307+w*.037,.011+d);
   binding(belt,wall?9:23,tint(gum,1.22),.007,black,gum);
   const fore=(t,w,d)=>A(t*1.29,.309+t*.657+w*.041,.012+d);
   binding(fore,wall?8:16,tint(gum,1.23),.007,black,gum);
   const pad=(u,v,h)=>A(1.267+v*4.71,.313+u*1.9,h+.012);
   buckle(pad,.45,gum);
   frame((u,v,h)=>A(.719+v*3.77-u*2,.611+u*1.41+v*1.5,h+.016),.012,.027,.004,.005,black);
   if(!wall){
    badge((u,v,h)=>A(.97-v*5,.158+u*1.28,.001+h),.79);
    for(const s of [-1,1])for(let i=0;i<16;i++)
     grid(1,1,(u,v)=>A(.744+(i+u*.56)*.049,.332+s*v*.002,.015),night)
   }
   if(slick||lit)pipe(u=>A(mix(.32,1.42,u),.047,.003),.004,piping,16);
   if(puff)for(let j=1;j<6;j++)pipe(u=>A(u*1.47,j/7,-.001),.0021,deep,wall?7:16,4);
   if(p.trail37==='wind'||slick){
    // Storm yoke and raised reflective seam.
    const slash=(t,w,h)=>A(.071+t*1.296,.114+w*.079+(slick?0:.097*t),.01+h);
    binding(slash,wall?7:16,piping,.006,night,slick?shell:edge);
    pipe(t=>slash(t,.78,.004),.005,lit?led:mark,wall?8:19,6)
   }
   if(p.trail37==='fleece'){
    binding((t,w,h)=>A(.053+t*1.52,.037+w*.046,.007+h),wall?9:17,night,.006,night,deep);
    for(let j=0;j<4;j++)pipe(t=>A(.109+t*1.233,.012+j*.021,.009),.0035,edge,wall?8:17,5)
   }
   if(life){
    // Segmented high buoyancy foam with reflective side rails.
    const a=(t,v,d)=>A(t*1.24+.196,.144+v*.119,.027+d);
    binding(a,wall?8:19,deep,.023,night,tone);
    for(const s of [-1,1])pipe(t=>a(t,.69*s,.001),.009,lit?led:mark,wall?8:19,6);
    binding((t,w,d)=>A(t*PI,.092+w*.031,.031+d),wall?10:22,black,.008,night,gum);
    buckle((u,v,h)=>A(1.12+v*4,.091+u*1.6,.034+h),.381,gum);
    if(edition>0)badge((u,v,h)=>a(.612-3.1*v,u*11.7,.004+h),.741);
    pipe(t=>A(.35+t*1.117,.926,.006),.009,lit?led:mark,12,6)
   }
   if(life)for(const h of [.118,.203])grid(2,12,(t,u)=>A(.154+1.177*u,h+t*.029,.029),mark)
  }
  // The neck opening rises from the chest along the dog's neck axis.
  const collar=(u,v,h)=>{
   const t=v*.5+.5,j=tau*u,a=cos(j),d=sin(j),r=.174+.007*cos(t*tau*1.2)+h;
   return [.274+.055*t-a*.757*r,.139+.087*t+a*.69*r,d*r]
  };
  binding(collar,wall?15:48,piping,.017,night,shell);
  if(slick||p.trail37==='fleece'){
   for(const v of [.43,.69])pipe(t=>collar(t,v,.007),slick?.007:.012,lit?led:edge,wall?15:38,6)
  }
  grid(wall?12:32,3,(u,v)=>cut(.076*(v*2-1),u,.007),black);
  if(!wall)for(let j=0;j<40;j++)grid(1,1,(u,v)=>cut((u-.5)*.071,(j+v*.48)/40,.012),tint(nickel,.62));
  if(life){
   const handle=spline([cut(0,.149,.018),[-.26,.301,0],[-.201,.309,0],[-.063,.307,0],cut(0,.461,.018)]);
   pipe(handle,.018,gum,wall?12:24,wall?5:8);pipe(t=>handle(.347+.323*t),.022,lit?led:night,8,8);
   if(!wall)for(const s of [-1,1])pipe(t=>add(handle(.323+.411*t),[0,.015,.013*s]),.002,mark,7,5)
  }
  const C=(a,b,h)=>add(cut(0,life?.474:.308,.021),[a,h,b]);
  plate(C,.026,.033,0,.013,gum,.004);
  dRing((a,b,h)=>C(-a,b,h+.007),.604);
  const pull=(a,b,h)=>add(cut(0,.855,.008),[a,h+.47*a,b]);
  plate(pull,.027,.015,0,.014,black);
  frame((a,b,d)=>pull(a-.035,b,d+.003),.028,.011,.003,.005,nickel)
 }
 if(cut&&!['harness','collar','apparel'].includes(p.slot)){
  outdoor37(p,{pipe,grid,badge,plate,dRing,buckle,binding,stroke,frame,night,dye,edge,tone,led,deep,lit,wall,shade,blend,spline,mix,mark,liner,black,nickel,gum});
 }else if(p.slot==='harness')harness();
 else if(p.slot==='collar')collar();
 else jacket();
 // The shelf placement and the orbit camera share a centered pivot.
 if(cut){
  const low=[Infinity,Infinity,Infinity],high=[-Infinity,-Infinity,-Infinity];
  for(let i=0;i<pos.length;i++){const k=i%3;low[k]=min(low[k],pos[i]);high[k]=max(high[k],pos[i])}
  for(let k=0;k<3;k++){
   const offset=[x,1.185,z][k]-(high[k]+low[k])/2;
   for(let i=k;i<pos.length;i+=3)pos[i]+=offset
  }
 }
 b.patch35(pos,nrm,col,faces,roles,uv)
}
