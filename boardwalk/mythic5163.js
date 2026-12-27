// Coil, swept plates, membrane fins and hinged-looking jaws are modeled
// directly around a spine. Coordinates are shared by owner and visitors.
import {batch} from './tackle.js?v=18cdd21ccb';
const pi=Math.PI,sin=Math.sin,cos=Math.cos,tau=2*pi;
function oval(b,x,y,z,u,v,w,color,tilt=0,n=16){
 function p(i,j){
  const s=sin(j*pi/10),a=u*s*cos(i*tau/n),d=v*cos(j*pi/10);
  return [x+cos(tilt)*a-sin(tilt)*d,y+sin(tilt)*a+cos(tilt)*d,z+w*s*sin(i*tau/n)]
 }
 for(let i=0;i<n;i++)for(let j=0;j<10;j++)b.panel(p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1),color)
}
function wyrm(root,key){
 const b=batch(),white=0xffefcd;
 const [scale,night,plate,crest,fin,gleam,belly,eye]=({
   'sea serpent':[0x098575,0x073546,0x10a284,0xe5b453,0x14c898,0x84ffd0,0xcad896,0xfd6130],
   'pearl dragon':[0xf5dce1,0xad889e,0xfff2d9,0xcf8e50,0xffaaa2,0xb7f9ff,0xffedc4,0x11a2bd],
   'golden dragon':[0xc37828,0x702e16,0xfccc58,0xfcd471,0xcb450f,0xffefa2,0xffe5af,0x22dcc2],
   'ice dragon':[0x61a4e1,0x0c5179,0xc3ecff,0xe1ffff,0x37ccfc,0xe2ffff,0xd9e1ed,0x75ffff],
   'dragon':[0x96322a,0x431325,0xd5491d,0xeba640,0xe57e18,0xffcb61,0xf2b969,0xecfb70]
 })[key]||[0x173f72,0x081632,0x2b6395,0x8098b8,0x008ade,0x28e2ff,0x6b97a5,0x52f8ff];
 // The tail passes in front of the second coil, then dives behind it.
 const knots=[[.172,.638,0,.079],[.045,.633,-.038,.086],[-.133,.595,-.066,.086],[-.232,.509,-.044,.079],[-.214,.413,.019,.071],[-.088,.343,.099,.069],[.078,.312,.133,.067],[.197,.265,.074,.064],[.215,.179,-.022,.058],[.129,.102,-.092,.046],[-.028,.111,-.118,.034],[-.159,.163,-.097,.024],[-.265,.14,-.023,.008]];
 const end=knots.length-1;
 function axial(t){
  t=Math.max(0,Math.min(end,t));
  const i=Math.floor(t),h=t-i,[a,b,c,d]=[-1,0,1,2].map(j=>knots[Math.max(0,Math.min(end,i+j))]);
  return b.map((p,j)=>p+.5*h*((c[j]-a[j])+h*((2*a[j]-5*p+4*c[j]-d[j])+h*(3*p-a[j]-3*c[j]+d[j]))))
 }
 const sections=[];
 for(let i=0;i<=84;i++){
  const t=i/7,[x,y,z,r]=axial(t),a=axial(t-.01),b=axial(t+.01);
  const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l=Math.hypot(dx,dy),d=Math.hypot(l,dz);
  sections.push((angle,k=1)=>{const u=k*r*cos(angle),v=k*r*sin(angle);return [x+dy/l*u-dx/l*dz/d*v,y-dx/l*u-dy/l*dz/d*v,z+v*l/d]})
 }
 const N=22;
 for(let i=0;i<84;i++)for(let j=0;j<N;j++){
  const p=sections[i],q=sections[i+1],a=tau*j/N,d=tau*(j+1)/N;
  const bellyBand=cos((a+d)/2)<-.63;
  b.panel(p(a),q(a),q(d),p(d),bellyBand?belly:scale);
  if(i%2||i>78)continue;
  const j0=(a+d)*.5,k=sections[i+2](j0,1.035),v=q(j0,1.112);
  b.tri(p(a),p(d),v,bellyBand?belly:((i+j)%4===0?crest:plate));
  b.tri(p(a),v,k,bellyBand?belly:scale);b.tri(k,v,p(d),bellyBand?crest:plate)
 }
 // Pleated fins have solid rays, blue leading edges and scalloped tips.
 for(const [from,to,side,sz] of [[2,27,0,.138],[32,55,pi,.072],[71,83,0,.092],[70,83,pi,.132]]){
  for(let i=from;i<to;i++){
   function edge(i){
    const len=.019+sz*Math.pow(Math.max(0,sin(pi*(i-from)/(to-from))),.7)*(1-.20*((i-from)%4));
    const u=sections[Math.min(84,i+3)](side),v=sections[i](side),h=sections[i](side,0);
    const l=len/Math.hypot(v[0]-h[0],v[1]-h[1]);return [u[0]+l*(v[0]-h[0]),u[1]+l*(v[1]-h[1]),u[2]]
   }
   const a=sections[i](side,.94),v=edge(i),d=edge(i+1);
   b.panel(a,v,d,sections[i+1](side,.94),(i-from)%4===0?plate:fin);
   b.tube(...v,...d,.0024,.0024,gleam,4);
   if((i-from)%4===0)b.tube(...a,...v,.011,.0017,night,6)
  }
 }
 oval(b,.169,.634,0,.101,.086,.097,scale);
 oval(b,.253,.674,0,.117,.045,.075,plate,.14,22);
 oval(b,.258,.661,0,.108,.025,.071,night,.15);
 oval(b,.238,.565,0,.11,.032,.071,night,-.48);
 oval(b,.237,.55,0,.116,.023,.073,scale,-.48);
 oval(b,.208,.612,0,.041,.032,.055,fin);
 for(const s of [-1,1]){
  for(let i=0;i<9;i++){
   const x=.224+.016*i,h=.016+.012*(i%3===0?1:.22);
   b.tube(x,.63+(x-.214)*.19,s*(.061-.002*i),x-.007,.63+(x-.214)*.19-h,s*(.061-.002*i),.008,.0004,white,7);
   b.tube(x-.029,.588-(x-.224)*.48,.053*s,x-.036,.588-(x-.224)*.48+h*.8,.055*s,.007,.0004,white,6)
  }
  oval(b,.231,.674,.073*s,.03,.021,.014,night,.12);
  oval(b,.233,.676,.083*s,.017,.009,.008,eye,.15,12);
  oval(b,.239,.679,.089*s,.005,.005,.002,white);
  oval(b,.193,.701,.073*s,.079,.013,.017,crest,-.24);
  for(let i=0;i<4;i++){
   const x=.194-i*.023,y=.689-i*.033;
   b.tube(x,y,.064*s,x-.07,y+.036-i*.013,.118*s,.019,.008,plate);
   b.tube(x-.07,y+.036-i*.013,.118*s,x-.142,y+.084-i*.027,.144*s,.009,.0001,crest);
  }
  oval(b,.328,.703,.042*s,.012,.006,.01,night);
  if(key==='pearl dragon')oval(b,.279,.409,0,.085,.085,.085,white,0,24);
 }
 const m=b.mesh(root);m.name='Scaled sea dragon';m.position.x=-.012;
 return t=>{m.rotation.y=.063*sin(1.3*t)}
}
function kraken(root){
 const b=batch(),red=0x9a1531,wine=0x4a132b,salmon=0xff987a;
 oval(b,0,.518,0,.155,.221,.146,red,.23,26);
 oval(b,0,.399,0,.194,.122,.16,0xca3241);
 for(const s of [-1,1]){
  oval(b,.094*s,.451,.124,.051,.04,.048,wine);
  oval(b,.095*s,.447,.141,.04,.032,.041,0xffcf47);
  oval(b,.094*s,.448,.179,.027,.007,.008,0x210f2e,-s*.2)
 }
 for(let j=0;j<8;j++){
  const angle=tau*j/8+.21;
  function p(i){
   const h=i/26,k=angle+h*.7,v=h*(5.12+.43*sin(j));
   const x=.12+.27*sin(v*.54),y=.36-.265*sin(v)+.05*cos(j*5)*v*.46;
   return [x*cos(k),y,x*sin(k)]
  }
  const r=i=>.052*Math.pow(1-i/27,1.2);
  for(let i=0;i<26;i++){
   const a=p(i),d=p(i+1);
   b.tube(...a,...d,r(i),r(i+1),i%4?red:0xb52142,10);
   if(i%2===1)b.tube(a[0],a[1]-.68*r(i),a[2],a[0],a[1]-1.32*r(i),a[2],r(i)*.34,r(i)*.56,salmon,8)
  }
 }
 b.mesh(root);return t=>root.rotation.y=.115*sin(t)
}
export function mythic(root,key){
 if(key==='the kraken')return kraken(root);
 if(['leviathan','sea serpent','pearl dragon','ice dragon','golden dragon','dragon'].includes(key))return wyrm(root,key);
 return null
}
