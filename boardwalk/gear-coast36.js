// Shared display and bone-space accessory builders. A protected color carries
// its semantic channel in the high byte (metal, lining, LED or mirror).
import {hats26} from './surf-jewelry26.js';
import {capKnit35,shades35} from './outfitter35.js';
const {PI,sin,cos,max,min,abs,pow,sqrt}=Math,tau=PI*2;
const gold=0x1d6a558,steel=0x1a6aeab,onyx=0x222292b,sand=0x2f4e4c8,almond=0x2ceb184,cedar=0x27d4d37,coral=0x2d36849;
const led=c=>0x3000000|(c&0xffffff),mirror=c=>0x4000000|(c&0xffffff);
const tint=(a,b,t)=>[0,8,16].reduce((n,i)=>n|(Math.round((a>>i&255)*(1-t)+(b>>i&255)*t)<<i),0);
const range=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n,i));
const sides=[-1,1];

export function hat36(b,p,d,old){
 const {cut,edition35:style}=p;
 const {bands,orb,cord,cushion}=b;
 if(cut==='beanie')return capKnit35(b,p,d);
 if(cut==='dad'||cut==='trucker'){
  const high=cut==='trucker',lit=p.price>=8000;
  hats26(b,p,d,old);
  if(high){
   // Contrast piping on trucker caps follows the edge of the bill.
   cord(range(32,t=>{const a=PI*(t-.5),x=.096*sin(a);return [x,.154-.009*(x/.094)**2,.113+.072*cos(a)]}),.0016,lit?led(d.light):style==='spray'?sand:cedar,6)
  }
  if(style==='salt'||style==='spray')cord(range(14,t=>[.095*(2*t-1),.161-.005*cos(PI*t),.111-.039*(2*t-1)**2]),.0033,style==='salt'?almond:coral);
  if(style==='sun'||lit)orb(.018,high?.224:.206,high?.132:.115,.009,.009,.002,lit?led(d.light):coral,14,6);
  return
 }
 // The brim curves away from the eyes and gently rises at the side seams.
 const straw=cut==='straw',wide=style==='rose',surf=style==='forest';
 const W=straw?(wide?.231:.211):surf?.172:.154,D=W*(straw?1:.99);
 const y=straw?.15:.119;
 const cloth=d.main,welt=straw?style==='salt'?onyx:wide?coral:cedar:surf?almond:style==='coral'?sand:d.dark;
 const bend=(a,t)=>t*((straw?.012:.007)*sin(3*a+.437)-.006*cos(a)-.004*cos(2*a));
 const loop=(h,w,r,t=0)=>range(48,u=>[w*sin(u*tau),h+bend(u*tau,t),-.007+r*cos(u*tau)]);
 const rows=[[.158,.103,.125],[y,W,D],[y+.006,W,D],[.168,.11,.128],[.198,.108,.123],[.234,.104,.116],[.249,.098,.111],[.254,.087,.101],[.251,.048,.054],[.257,0,0]];
 bands(rows.map(([h,w,r])=>[h,w,r,0,-.007]),(j,k)=>j===2?welt:j===4?welt:straw&&k%3===1?tint(cloth,almond,.24):cloth,72,1,([x,h,z],a,i)=>[x,h+bend(a,i===1||i===2?1:0),z]);
 const n=straw?13:4;
 for(let i=0;i<n;i++){
  const t=(i+1)/n;
  const r=.11+(W-.11)*t,s=.128+(D-.128)*t,h=.169+t*(y+.006-.168);
  cord(loop(h,r,s,t),straw?.0015:.001,straw?i%2?tint(cloth,0xffdfae,.47):d.dark:i===3?welt:d.light,4)
 }
 if(straw){
  for(let i=0;i<6;i++)cord(loop(.201+i*.007,.108-i*.00068,.124-i*.0011),.0015,i%2?d.light:cloth,4);
  for(const dir of sides)cord(range(81,u=>[.111*sin(u*tau),.183+.003*dir*cos(u*tau*18),-.007+.127*cos(u*tau)]),.002,dir<0?almond:welt,5)
 }else{
  for(const dir of sides)for(let i=0;i<2;i++)orb(dir*(.067+i*.017),.216,.085-i*.016,.004,.004,.004,steel,8,4);
  cord(loop(.232,.105,.118),.0014,d.light,5);
  cord(loop(.25,.097,.111),.0015,d.dark,5)
 }
 cushion(0,.182,.121,.042,.024,.005,straw?welt:onyx);
 cord([[-.015,.18,.125],[-.008,.186,.125],[.004,.179,.125],[.012,.184,.125]],.0014,straw?almond:sand,6)
}

const glassTones={
 cedar:[0x33201b,0x674331,0xb07d48],smoke:[0x141c23,0x333c3e,0x645957],moss:[0x152125,0x265144,0x98a58a],
 polar:[0x102c40,0x1879ab,0x19445c],mist:[0x1d3047,0x346580,0x81c1ca],flare:[0x762935,0xed6a3a,0xefa85e],
 plum:[0x2c1829,0x623d50,0xca8173],tide:[0x373497,0x1dd0e3,0x3c62a6]
};
export function eyewear36(b,p,d){
 if(p.cut==='sport')return shades35(b,p,d);
 const {bands,cord,orb}=b,avi=p.cut==='aviator',way=p.cut==='way',skin=p.price>=8000?led(d.light):p.fabric34==='gold'?gold:steel;
 const hue=glassTones[p.edition35],y=.104,c=d.main;
 const shape=avi?.79:way?.56:.885,thick=avi?.0019:way?.00455:.00355;
 const z=x=>.119-.027*(x/.09)**2;
 const tortoise=way?(p.edition35==='moss'?0x2909450:0x2c58149):0;
 for(const s of sides){
  const point=(u,v,t=0)=>{
   // Offset the lowest arc towards the temple for the teardrop aviator.
   const x=s*(.042+.0355*u*(1+(avi?.19:way?.09:.015)*v)+(avi?-.005:.003)*v);
   return [x,y+v*(avi?.029:way?.026:.028)+(avi?u*.002:0),z(x)+t]
  };
  const curve=x=>Math.sign(x)*pow(abs(x),shape);
  const edge=a=>point(curve(cos(a)),curve(sin(a)));
  bands(range(20,t=>{
   const v=2*t-1;
   return [v,pow(max(0,1-pow(abs(v),2/shape)),shape/2),.0019]
  }),j=>mirror(tint(hue[j<10?0:1],hue[j<10?1:2],j<10?j/10:(j-10)/10)),24,1,([x,v,t])=>point(x,v,t+.0013*(1-x*x)));
  cord(range(52,t=>edge(t*tau)),thick,c,9);
  if(way)for(let i=0;i<24;i++){
   const a=tau*(i+.13*sin(11*i))/24;
   cord(range(3,t=>edge(a+(.054+.044*sin(i*4.96))*t)).map(([x,h,v])=>[x,h,v+.0031]),i%3?.0023:.0028,i%2?tortoise:0x2412519,5)
  }
  const anchor=point(.91,.51);
  const temple=[anchor,[s*.086,y+.013,.082],[s*.09,y+.011,.046],[s*.091,y+.006,.006],[s*.09,y-.001,-.015],[s*.084,y-.018,-.035]];
  cord(temple,avi?.0021:.0041,c,8);
  cord(temple.slice(-3),.0036,avi?onyx:c,7);
  cord([[s*.089,y+.013,.077],[s*.092,y+.012,.06]],.0024,skin,6);
  orb(anchor[0],anchor[1],anchor[2]+thick,.0024,.002,.0017,skin,8,4);
  orb(.011*s,y-.005,.112,.003,.008,.005,avi?sand:d.dark,10,6)
 }
 if(avi){
  cord(range(10,t=>[(2*t-1)*.021,y+.023+.001*sin(t*PI),.12]),.0017,c,7);
  cord(range(12,t=>[(2*t-1)*.009,y+.009+.005*sin(t*PI),.12]),.002,c,7)
 }else{
  cord(range(16,t=>[(2*t-1)*.011,y+.007+.009*sin(t*PI),.12]),way?.005:.0038,c,8)
 }
}

// Single diagonal chest strap, laid on the fitted garment's actual contour.
export function slingStrap36(b,fit,d,{y,z,w,h,depth}){
 const {cord,ribbon}=b;
 const anchor=[-.33*w,y+.349*h,z+.013],end=[.424*w,y-.288*h,z+.019];
 const seam=(v)=>{
  if(!fit)return [anchor,[-.113+v,y+.141,-.069],[-.082+v,y+.176,-.114],[.111+v,y-.042,-.14],[.152+v,y-.104,-.081],end];
  const F=fit.front,R=fit.rear,shoulder=-.119+v;
  let peak=.083;
  for(let i=.085;i<=.153;i+=.005)if(F(abs(shoulder),i,0)>.022&&R(abs(shoulder),i,0)>.022)peak=i;
  const points=[anchor,[-.09+v,.034,-depth-.012],[shoulder,.071,-max(.081,R(abs(shoulder),.071,0)+.01)],
   [shoulder,peak-.005,-.059],[shoulder,peak+.004,-.022],[shoulder,peak+.006,.014],[shoulder,peak,.034]];
  for(let i=0;i<=26;i++){
   const t=i/26,X=-.119+.247*t+v*(.68+.32*(1-t)),Y=peak-.01-t*(peak+.141)+t*v*.85;
   points.push([X,Y,max(.03,F(abs(X),Y,0),F(abs(X)+.01,Y,0),F(abs(X)-.008,Y,0))+.013])
  }
  points.push([.152,-.163+v,.069],[.174,-.177+v,.024],[.176,-.182+v,-.026],[.161,-.195+v,-.085],end);
  return points
 };
 const left=seam(-.018),right=seam(.018);
 ribbon(left.map((a,i)=>[a,right[i]]),d.dark);
 cord(left,.0032,onyx,6);cord(right,.0032,onyx,6);
 for(const s of sides)cord(seam(s*.012),.00135,d.light,5);
 // The two clips on a sling share one diagonal strap. Sample its centre
 // line on either side of the adjuster so both stay on the actual webbing.
 if(fit){
  const line=seam(0);
  fit.frontClips42={Left:line[27],Right:line[14]}
 }
 const middle=fit?22:3;
 for(const j of [middle-1,middle])cord([left[j],right[j]],.004,steel,6);
 for(const line of [left,right])cord(line.slice(middle-1,middle+1),.004,steel,6)
}

// All packs expose a seat for the same detachable quick clip. Offsets are
// derived before torso stretch compensation so clipping and the bag share
// a local transform even on petite and broad bodies. A legacy bag with a
// raised front pocket uses a longer tab. Models inherit the same bounds.
export function hook36(b,style,{w,h,d,y,z,f}){
 const cut=style?.cut;
 const face=(!style?.custom35?1.01:cut==='dry'?.66:cut==='board'||cut==='fin'||cut==='satchel'||cut==='camera'?.86:.771)*d;
 const height=y+h*(cut==='sling'?.11:cut==='dry'?.105:.192),X=f*w*.30,tip=z+f*face;
 b.cord([[X,height+.025,z+.207*d*f],[X,height+.018,z+.471*d*f],[X,height+.009,tip-.006*f],[X,height-.006,tip]],.013,onyx,8,.004);
 for(const s of sides)b.cord([[X+s*.009,height+.016,z+.476*d*f],[X+s*.009,height+.011,tip-.004*f],[X+s*.009,height-.006,tip+.0019*f]],.0014,almond,5);
 b.orb(X,height+.002,tip+.004*f,.0035,.0035,.0025,steel,9,5);
 return {X,Y:height-.008,Z:tip+.004*f,f,scale:min(1.07,max(.79,h/.331))}
}

export function tag36(b,p,d,socket){
 const {bands,cord,orb,cushion}=b,c=d.main,lux=p.price>=8000,hardware=p.cut==='compass'||p.cut==='shaka'?gold:steel;
 const stroke=lux?led(d.light):sand;
 const ring=(x,y,z,r,rim,metal,side=false)=>cord(range(24,t=>[
   x+(side?0:r*sin(t*tau)),y+r*cos(t*tau),z+(side?r*sin(t*tau):0)
 ]),rim,metal,7);
 const start=b.mark();
 // D-shaped spring gate with a pivot pin, metal keeper and jump ring.
 cord([[-.01,.004,0],[.01,.004,0],[.011,-.004,0],[.008,-.009,0],[0,-.012,0],[-.008,-.009,0],[-.011,-.004,0],[-.01,.004,0]],.0021,hardware,7);
 ring(0,-.017,.004,.008,.00175,hardware,true);
 ring(0,-.028,.009,.007,.0019,hardware);
 cushion(0,-.036,.009,.014,.01,.006,hardware);
 const Y=-.069,Z=.011;
 if(p.cut==='surf'){
  const blade=[[-.055,.009,.003],[-.05,.016,.004],[-.023,.019,.005],[.012,.018,.005],[.038,.011,.004],[.05,.004,.003],[.054,0,0]];
  bands(blade.map(([v,a,k])=>[Y+v-.014,a,k,0,Z]),j=>j===1?d.dark:c,22,.78);
  for(const s of sides)cord(blade.map(([v,a,k])=>[s*a,Y+v-.014,Z+.001]),.0015,stroke,6);
  cord([[0,Y-.064,Z+.004],[0,Y-.016,Z+.005],[0,Y+.034,Z+.004]],.00155,cedar,6);
  for(let i=0;i<3;i++)cord([[-.018,Y-.015-i*.005,Z+.001],[0,Y-.022-i*.005,Z+.006],[.018,Y-.015-i*.005,Z+.001]],.002,i===1?coral:stroke,6);
  // A droplet of wax at the nose and twin fins on the back.
  orb(0,Y+.012,Z+.006,.006,.006,.0017,lux?led(d.light):almond);
  for(const s of sides)orb(s*.008,Y-.055,Z-.006,.0025,.008,.0045,d.dark,8,6)
 }else if(p.cut==='compass'){
  orb(0,Y,Z,.034,.034,.009,gold,24,8);orb(0,Y,Z+.006,.031,.031,.008,c,24,8);
  ring(0,Y,Z+.01,.032,.0032,gold);
  for(let i=0;i<16;i++){
   const a=tau*i/16,edge=r=>[r*sin(a),Y+r*cos(a),Z+.0125];
   cord([edge(i%4?.026:.022),edge(.029)],i%4?.00074:.00145,sand,5)
  }
  for(const s of sides){
   b.ribbon([[[0,Y,Z+.015],[s*.005,Y-s*.002,Z+.015]],[[.008*s,Y+.023*s,Z+.014],[.008*s,Y+.023*s,Z+.014]]],s>0?coral:almond);
   b.ribbon([[[0,Y,Z+.015],[-s*.005,Y+s*.002,Z+.015]],[[.008*s,Y+.023*s,Z+.014],[.008*s,Y+.023*s,Z+.014]]],s>0?0x297301d:sand)
  }
  orb(0,Y,Z+.016,.004,.004,.003,gold,9,5)
 }else if(p.cut==='turtle'){
  // Enamel shell, a hexagonal center scute and articulated flipper shapes.
  orb(0,Y+.022,Z,.013,.014,.008,c,12,7);
  for(const s of sides){
   orb(s*.008,Y+.028,Z+.006,.0026,.0028,.0017,onyx,7,5);
   for(const rear of [false,true]){
    const dir=rear?-1:1,h=rear?.019:.029;
    bands(range(8,t=>[t,h*.255*sin(t*PI),.0037*sin(t*PI)]),c,10,1,([x,t,v])=>[
     s*(.014+h*t+x),Y+dir*(.008+.014*sin(2.1*t)-.005*t*t-x),Z+v-.006*t
    ])
   }
  }
  orb(0,Y-.009,Z+.003,.021,.026,.009,hardware,16,8);orb(0,Y-.009,Z+.006,.019,.024,.009,c,16,8);
  const hex=range(6,t=>[.009*sin(t*tau),Y-.009+.012*cos(t*tau),Z+.014]);
  cord(hex,.00125,almond,6);
  for(const [x,y,z] of hex.slice(1))cord([[x,y,z],[x*1.93,Y-.009+(y-Y+.009)*1.93,Z+.01]],.001,almond,5)
 }else if(p.cut==='rope'){
  // Dual-strand paracord weave with a curved spring clip at its free end.
  for(const s of sides)cord([[s*.006,-.035,Z],[s*.006,-.089,Z]],.004,onyx,7);
  for(let i=0;i<9;i++)for(const s of sides){
   const h=-.04-.0055*i;
   cord([[s*.006,h,Z-.005],[s*.012,h,Z],[s*.008,h-.002,Z+.006],[0,h-.003,Z+.004]],.0032,s>0?c:d.light,6)
  }
  cord([[-.012,-.103,Z],[-.012,-.095,Z],[-.008,-.088,Z],[.009,-.088,Z],[.015,-.097,Z],[.015,-.106,Z],[.01,-.113,Z],[-.007,-.113,Z],[-.012,-.108,Z]],.003,hardware,8);
  cord([[-.012,-.098,Z],[-.012,-.109,Z]],.0025,c,7)
 }else{
  // Raised thumb, folded index through ring fingers and extended pinky.
  const stroke=(x,y,z,r)=>orb(x,y,z,r,r,r,c,9,6);
  orb(0,Y-.005,Z,.022,.024,.009,c,14,8);
  for(const s of sides){
   const points=s<0?[[-.012,Y-.01,Z],[-.027,Y,Z],[-.034,Y+.014,Z]]:[[.015,Y-.003,Z],[.027,Y+.003,Z],[.038,Y+.018,Z]];
   const r=s<0?.008:.005;cord(points,r,c,10);stroke(...points[2],r);
   cord([[s*.016,Y-.002,Z+.006],[s*.014,Y+.004,Z+.005]],.001,d.dark,5)
  }
  for(let j=-1;j<=1;j++){
   const x=j*.011,h=Y+.008-Math.abs(j)*.004;
   orb(x,h,Z+.007,.006,.013,.006,c,10,6);
   cord([[x-.004,h-.003,Z+.012],[x,h-.005,Z+.013],[x+.004,h-.003,Z+.012]],.001,cedar,5)
  }
  cushion(0,Y-.024,Z,.026,.011,.014,gold);
  cord([[0,-.038,Z],[0,Y+.012,Z+.004]],.0033,hardware,8);
  orb(0,Y+.012,Z+.004,.004,.004,.004,hardware)
 }
 if(socket){
  const {X,Y:y,Z:z,f,scale}=socket;
  b.shape(start,(u,v,w)=>[X+u*f*scale,y+v*scale,z+f*w*scale])
 }
}

// Shared anatomical shoe last in metres. On the shop rail only the
// separation of the pair changes. Every dyeable area is neutral on the
// skinned mesh, so the same buffers can be shared by all custom colors.
// A common low-profile last for the store pair, articulated shoes and
// featured streetwear. Measurements are in metres in the foot bind frame.
export function court41(b,p,d,fitted,side){
 const {bands,cord,orb,ribbon}=b,{cut}=p;
 const cosmic=p.bundle36==='cosmic',high=cut==='hightops',slip=cut==='skate',
       run=cut==='runners',lit=p.price>=8000||cosmic,loose=slip&&p.edition35!=='ink';
 const start=b.mark(),base=d.main,rubber=0x2fbf7ee,line=0x2fffdf2;
 const edge=lit?led(0x5defff):run?onyx:0x2252b32;
 const tab=lit?edge:['coral','surf'].includes(p.edition35)?coral:p.edition35==='olive'?almond:onyx;
 const H=high?.139:cosmic?.125:run?.110:slip?.093:.099;
 const h=cut==='platform'?.036:run?.024:cosmic?.022:.019;
 // A rounded heel, narrowed instep and broad ball break into an oblique
 // toe. A small rocker lifts the tip without changing ground contact.
 const curve=x=>Math.sign(x)*pow(abs(x),.77);
 const rocker=z=>2.16*max(0,z-.128)**2;
 const last=(a,y,w,front,back)=>{
  const v=curve(cos(a)),z=.5*(front+back+(front-back)*v);
  const waist=1-.086*Math.exp(-(((z-.012)/.043)**2))+.034*sin(z*15);
  const x=w*curve(sin(a))*waist;
  return [x-.004*v*max(0,(z-.088)/.092),y+rocker(z),z-.006*max(0,v)*sin(a)]
 };
 const sole=[[0,.001],[0,.92],[.002,.986],[.004,1],[h-.007,1],[h-.006,.998],[h-.003,.998],[h-.002,.992],[h,.977],[h,0]];
 bands(sole.map(([y,w])=>[y,w,w]),i=>i<3?onyx:i===6?edge:rubber,40,1,
  ([x,y,z],a,i)=>{const f=sole[i][1];return last(a,y,.054*f,.057+.130*f,.057-.130*f)});
 // Each upper row defines height, half-beam, toe and heel position.
 // Eyestays, grommets, side panels and stitch lines sample these rows.
 const rows=[[h-.002,.050,.181,-.067],[h+.007,.051,.182,-.068],
  [h+.017,.051,.179,-.067],[h+.026,.050,.166,-.066],
  [h+.032,.049,.140,-.064],[h+.040,.048,.118,-.062],
  [h+.051,.046,.094,-.059],[h+.063,.044,.076,-.057],
  [H-.005,.042,.064,-.054],[H,.041,.059,-.051],
  [H+.002,.038,.056,-.048],[H-.001,.034,.052,-.044],
  [H-.021,.033,.046,-.04],[h+.004,.001,.001,0]];
 if(cut==='platform')for(let i=2;i<8;i++)rows[i][0]-=.014*(i-1)/6;
 const surface=(q,a,r=0)=>{
  const i=min(rows.length-2,Math.floor(q)),v=q-i;
  const [y,w,front,back]=rows[i].map((x,j)=>x+(rows[i+1][j]-x)*v);
  const [x,Y,z]=last(a,y,w,front,back),t=cos(a);
  // Dip below the ankle, rise into the padded tongue and heel stay.
  const u=max(0,min(1,(q-5.7)/2.8));
  const rim=.007*t*t+(loose?.002:.009)*max(0,t)**6-.008;
  return [x+r*sin(a),Y+u*rim+r*.65,z+t*r]
 };
 bands(rows.map(([y])=>[y,1,1]),i=>i>10?onyx:i===10?tab:base,40,1,
  (v,a,i)=>surface(i,a));
 const trim=(n,fn,r,c)=>cord(range(n,fn),r,c,4);
 for(const k of sides){
  // Double row of topstitch around the lace panel, ending in the quarters.
  const eyeline=(t,off)=>surface(3.84+t*4.71,k*(.54+.181*t+off),.0013);
  for(const off of [0,.07]){
   trim(13,t=>eyeline(t,off),.00072,line);
   trim(8,t=>surface(3.84-.32*(1-t*t),k*t*(.54+off),.0012),.00073,line)
  }
  trim(16,t=>surface(1.13+6.89*t,k*(1.17+.408*t),.001),.0009,line);
  trim(18,t=>surface(8.8,k*(.84+2.3*t),.0011),.0011,lit?edge:rubber);
  if(loose){
   ribbon(range(10,t=>[eyeline(.42+.36*t,.088),eyeline(.39+.418*t,.37-.126*t)]),onyx);
   trim(9,t=>eyeline(.39+.418*t,.37-.126*t),.00095,rubber)
  }
  if(run||cosmic||high)trim(16,t=>surface(2.04+4*t,k*(1.014+1.93*t),.0025),.0027,tab);
  trim(9,t=>surface(.4+8.1*t,k*(PI-.23),.001),.0011,line);
 }
 if(!loose){
  const count=high?7:slip?3:run?5:4;
  for(let j=0;j<count;j++){
   const u=j/(count-1),q=4.17+3.64*u,a=.396+.077*u;
   for(const k of sides){
    const eye=surface(q,a*k,.0026);
    orb(...eye,.0051,.0036,.005,p.fabric34==='leather'?gold:steel,9,5)
   }
   // Flat tapes span the tongue. Underpasses run diagonally like a
   // real lacing, the ends turn down through the final metal eyelets.
   const lace=(t,offset)=>surface(q+offset,a*(2*t-1),.0033+.0015*sin(PI*t));
   ribbon(range(12,t=>[lace(t,-.176),lace(t,.176)]),cosmic?led(0xeaffff):line);
   trim(12,t=>lace(t,0),.00155,line);
   if(j)trim(10,t=>surface(q-t*3.64/(count-1),a*(1-2*t),.0019),.00155,rubber)
  }
 }
 if(run||high)cord([[0,H-.013,-.054],[0,H+.002,-.066],[0,H+.008,-.058],[0,H,-.048]],.004,tab,6);
 b.shape(start,(x,y,z)=>[side*((fitted?.12:.066)+x+.04*z),y,z-(fitted?0:.055)])
}
export function shoes36(b,p,d,fitted=false){
 const {bands,cord,orb}=b,{cut}=p;
 if(cut!=='sandals'&&cut!=='slides'){
  for(const side of sides)court41(b,p,d,fitted,side);
  return
 }
 const woven=p.fabric34==='rope',c=d.main,welt=p.price>=8000?led(0x6eeaf4):cedar;
 const raise=.020;
 for(const s of sides){
  const start=b.mark();
  const arch=[[.0,0],[0,.951],[.003,.994],[.006,1],[.008,.993],[.011,1],[.015,1],[.018,.995],[raise-.002,.998],[raise, .955],[raise,0]];
  const profile=(x,h,v)=>{const z=.055+v*.132;return [x*(.061+.006*sin(z*14)-.004*Math.exp(-((z-.016)**2)/.00092)),h+max(0,z-.133)**2*.002*1000,z]};
  bands(arch.map(([h,w])=>[h,w,w]),j=>j<4?onyx:j===5||j===6?welt:almond,40,1,([x,h,z])=>profile(x,h,z));
  bands([[raise,.94,.94],[raise+.004,.928,.933],[raise+.004,0,0]],p.fabric34==='leather'?cedar:almond,40,1,([x,h,z])=>profile(x,h,z));
  if(cut==='sandals'){
   for(const t of sides){
    const thong=(q,off=0,a=0)=>[-.019*(1-q)+t*.055*q+off*cos(a),.065+.029*sin(2.96*q)-.046*q**5+off*sin(a)*.54,.129-.101*q+off*.4*cos(a)];
    cord(range(20,q=>thong(q)),.009,c,10,.006);
    for(const dir of sides)cord(range(39,q=>thong(q,.008,woven?tau*q*5+dir*1.57:dir>0?1.09:2.05)),.0019,woven?dir>0?sand:cedar:almond,5)
   }
   cord([[-.019,.065,.129],[-.019,.022,.129]],.0055,c,7);
   orb(-.019,.068,.129,.008,.006,.008,p.design%2?gold:c,8,5)
  }else{
   const route=(t,v,r=0)=>[-.057*cos(t*PI),.025+(.071+r-v*.28)*sin(t*PI),.077+v];
   for(let j=-4;j<=4;j++)cord(range(16,t=>route(t,j*.0075)),.006,c,7);
   for(let i=-3;i<=3;i++){
    const lines=woven?sides:[1];
    for(const dir of lines)cord(range(35,t=>route(t,i*.009+(woven?dir*.002*sin(t*tau*6):0),.006)),.00155,i%2?almond:cedar,5)
   }
  }
  // A slight outward toe follows the rig. The two windings are mirrored
  // about the character's spine without affecting the body scale.
  b.shape(start,(x,y,z)=>[s*((fitted?.120:.068)+.901*x+.036*z),y,z-(fitted?0:.055)])
 }
}
const shoeCache=new WeakMap();
export function fitShoes36(loom,x,p,skin){
 const A=x.A;
 let lasts=shoeCache.get(A);
 if(!lasts)shoeCache.set(A,lasts=new Map());
 if(!lasts.has(p.sku)){
  const b=loom();
  shoes36(b,p,{main:0xffffff},true);
  const cage=b.piece('shoes',p.sku,'Foot').A;
  const names=Array.from(A.joints,i=>A.names[i].split(':').pop());
  const left=names.indexOf('LeftFoot'),right=names.indexOf('RightFoot');
  if(left<0||right<0)return;
  const pos=[...cage.pos],uv=[...cage.uv],nrm=[...cage.nrm],idx=[...cage.idx],tags=[...cage.dye34];
  // Reuse only the fitted toes and exposed instep from the avatar's open
  // footwear. Keep their color in the skin channel, away from the straps.
  {
   const c=cage.img.getContext('2d');
   c.globalAlpha=.5;c.fillStyle='#f7f4f2';c.clearRect(0,4,4,4);c.fillRect(0,4,4,4);
   // Metal vertices read the final row, leaving the middle row for skin.
   for(let i=0;i<tags.length;i++)if(tags[i]===1)uv[2*i+1]=5/6;
  }
  if(A.open18&&(p.cut==='sandals'||p.cut==='slides')){
   const map=new Map();
   for(let i=0;i<A.idx.length;i+=3){
    if(A.uv[2*A.idx[i]+1]<.5)continue;
    for(let j=i;j<i+3;j++){
     const k=A.idx[j];
     if(!map.has(k)){
      map.set(k,tags.length);
      pos.push(...A.pos.subarray(3*k,3*k+3));nrm.push(...A.nrm.subarray(3*k,3*k+3));
      uv.push(2/cage.img.width,.5);tags.push(2)
     }
     idx.push(map.get(k))
    }
   }
  }
  const jidx=new Uint8Array(tags.length*4),wts=new Float32Array(tags.length*4);
  for(let j=0;j<tags.length;j++){jidx[4*j]=pos[3*j]>0?left:right;wts[4*j]=1}
  lasts.set(p.sku,{...A,low41:['skate','sneakers','runners','platform'].includes(p.cut),open18:true,motion516:null,img:cage.img,uv:Float32Array.from(uv),pos:Float32Array.from(pos),idx:Uint16Array.from(idx),nrm:Float32Array.from(nrm),dye34:Uint8Array.from(tags),jidx,wts,g:null,map:null,mask:null})
 }
 x.A=lasts.get(p.sku);
 x.e.twoSided=true;
 x.t[1]=skin
}
