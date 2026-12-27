import {signCanvas,signSize} from './sign-resolution.js';
import * as T from './three.js?v=18a1fb25';
import {coastalKit} from './coast-kit.js';
import {coastInk} from './coast-finish.js';
import {podiums,sandSign,welcome,welcomeRise} from './beach.js?v=7f56554600';
import {promenadeY} from './promenade-layout.js';

const navy='paint:#113e56',aqua='paint:#308f94',cedar='wood:#ae6039',oak='wood:#dc975b',
 bronze='metal:#d48344',gold='metal:#ffce6b',brass='glow:#ffdf88',
 stone='stone:#dfc099',cream='paint:#fff4c7',sides=[-1,1];

// Fit the whole string before shortening it. Measure actual glyphs, so
// wide usernames and multi-codepoint display names stay inside the inset.
export function lettering(g,text,x,y,width,px,family='Arial',min=.74){
 const label=String(text||'').normalize('NFC').trim();
 g.font='bold '+px+'px '+family;
 const size=Math.min(px,Math.floor(px*width/Math.max(1,g.measureText(label).width)));
 g.font='bold '+Math.max(Math.floor(px*min),size)+'px '+family;
 g.textAlign='center';g.textBaseline='middle';
 let value=label;
 if(g.measureText(value).width>width){
  const chars=Array.from(value);
  while(chars.length>1&&g.measureText(chars.join('')+'…').width>width)chars.pop();
  value=chars.join('')+'…'
 }
 g.fillText(value,x,y,width)
}
function print(parent,name,x,y,z,w,h,W,H){
 const canvas=signCanvas(W,H,W>1024);
 const panel=new T.Mesh(new T.PlaneGeometry(w,h),coastInk(canvas,{emissiveIntensity:.43}));
 panel.name=name;panel.position.set(x,y,z);parent.add(panel);
 return panel
}
function bevel(b,y,z,w,h,t,d,cx=0){
 // A continuous mitred ring. The print sits just proud of the metal lip
 // on both faces. No trim crosses its edge, even at oblique angles.
 b.caster(true);b.box(cx,y,z,w-.004,h-.004,d*1.46,cedar);b.caster(false);
 const corners=(r,v)=>[[cx-w/2+r,y-h/2+r,v],[cx+w/2-r,y-h/2+r,v],[cx+w/2-r,y+h/2-r,v],[cx-w/2+r,y+h/2-r,v]];
 for(const side of sides){
  const ring=(a,v,c,V,m)=>{
   const A=corners(a*t,z+side*d*v),C=corners(c*t,z+side*d*V);
   for(let i=0;i<4;i++){
    const j=(i+1)%4;
    b.quad(A[i],A[j],C[j],C[i],m)
   }
  };
  ring(0,.72,.155,.88,bronze);
  ring(.155,.88,.284,.88,gold);
  ring(.284,.88,.717,.997,oak);
  ring(.717,.997,.858,1,cedar);
  ring(.858,1,1,.995,gold);
  ring(1,.995,1.09,.734,navy);
  for(const s of sides)for(const r of sides){
   const x=cx+s*(w/2-t*.5),Y=y+r*(h/2-t*.5);
   b.tube(x,Y,z+side*d*.84,x,Y,z+side*d,t*.215,t*.153,brass,6)
  }
 }
}
function stanchion(p){
 p.box(0,1.593,0,.155,2.832,.154,cedar);
 p.box(0,.165,0,.229,.337,.219,stone);
 p.box(0,.349,0,.242,.079,.233,bronze);
 for(const y of [.417,.613,2.57,2.684])p.box(0,y,0,.192,.044,.19,gold);
 p.tube(0,4.45,0,0,4.523,0,.115,.092,bronze,8);
 p.ball(0,4.565,0,.082,.079,.082,gold,8);
 for(const s of sides){
  p.box(0,1.719,s*.073,.083,1.122,.031,aqua);
  p.box(0,1.719,s*.093,.026,.883,.01,brass)
 }
 for(let i=0;i<19;i++){
  const c=Math.cos(i*2.4),s=Math.sin(i*2.4),r=.205+.151*Math.abs(c),h=.24+.315*Math.abs(s);
  const a=[c*r*.465-.034*s,0,s*r*.465+.034*c],d=[c*r*.465+.034*s,0,s*r*.465-.034*c];
  const u=[c*r*.713-.023*s,h*.66,s*r*.713+.023*c],v=[c*r*.713+.023*s,h*.66,s*r*.713-.023*c];
  const m=['leaf:#92bb58','leaf:#bdcb68','leaf:#639754'][i%3];
  p.quad(a,d,v,u,m);p.tri(u,v,[c*r,h,s*r],m)
 }
}
function placard(panel,top,bottom){
 const canvas=panel.material.map.image,g=canvas.getContext('2d'),{width:w,height:h}=signSize(canvas);
 const bg=g.createLinearGradient(0,0,0,h);
 bg.addColorStop(0,'#105366');bg.addColorStop(1,'#082035');g.fillStyle=bg;g.fillRect(0,0,w,h);
 g.strokeStyle='#ffbf67';g.lineWidth=4;g.strokeRect(14,14,w-28,h-28);
 g.fillStyle='#fff6dc';lettering(g,top,w/2,bottom?h*.338:h*.53,w*.894,bottom?98:76,'Georgia');
 if(bottom){
  g.fillStyle='#ffcb79';g.fillRect(w*.161,h*.543,w*.678,4);
  lettering(g,bottom,w/2,h*.756,w*.8,69)
 }
 panel.material.map.needsUpdate=true
}
function plinth(b,r,h,featured){
 const tint=featured?navy:aqua;
 for(const [a,c,u,v,m] of [[.006,.047,0,.016,stone],[.047,h-.085,.016,.025,tint],
  [h-.085,h-.04,.025,.035,featured?gold:cream],[h-.04,h,.035,.04,tint],[h,h+.055,.04,.1,'sand:#ffd590']])
  b.tube(0,a,0,0,c,0,r-u,r-v,m,32)
}
export function exhibit(scene){
 const kit=scene[Symbol.for('boardwalk.shoreKit')]||coastalKit(scene);
 const [X,Z]=sandSign,Y=3.67;
 const b=kit.build('Sand Sculptures · Podiums and leaderboard',X,0,Z);b.caster(false);
 for(let i=0;i<podiums.length;i++){
  const [x,z]=podiums[i];
  if(i)b.repeat('Sand display stands',x-X,0,z-Z,0,p=>plinth(p,1.16,.19,false));
  else b.repeat('Champion plinth',x-X,0,z-Z,0,p=>plinth(p,1.66,.44,true))
 }
 for(const x of [-2,2])b.repeat('Stone-footed cedar posts',x,0,0,0,stanchion);
 bevel(b,Y,0,5.48,1.59,.138,.107);
 const panelZ=.119;
 for(let i=0;i<13;i++){
  const x=-1.86+i*.31;
  b.tri([x-.147,2.877,0],[x+.147,2.877,0],[x,2.643,0],['fabric:#ff644d',cream,aqua][i%3])
 }
 const middle=podiums[0][0]-X,ground=podiums[0][1]-Z+1.716;
 bevel(b,.29,ground,2.27,.408,.046,.073,middle);
 const fixtures=b.finish();
 const panel=print(fixtures,'Sand Sculptures · Live standings',0,Y,panelZ,5.208,1.318,1536,390);
 const champion=print(fixtures,'Champion',middle,.29,ground+.075,2.182,.32,960,141);
 const h=kit.build('Welcome Center',welcome.x,promenadeY,welcome.z);h.caster(false);
 for(const s of sides){
  const x=s*.682;
  h.box(x,.508+welcomeRise/2,0,.09,1.016+welcomeRise,.108,cedar);
  h.box(x,.076,0,.164,.153,.155,bronze);
  h.box(x,.171,0,.148,.041,.149,gold);
  h.box(x,2.019+welcomeRise,0,.136,.087,.136,oak);
  h.box(x,2.066+welcomeRise,0,.151,.026,.145,gold)
 }
 bevel(h,1.414+welcomeRise,0,1.795,1.128,.068,.076);
 const greeting=h.finish();
 const a=print(greeting,'Welcome Center',0,1.414+welcomeRise,-.084,1.662,.997,896,534);
 placard(a,'Welcome Center','Map · Tour');
 function turn(mesh,side,z){
  mesh.position.z=side*z;mesh.rotation.y=side<0?Math.PI:0
 }
 return {panel,greeting,champion,caption:text=>placard(champion,text),orient(cam){
  turn(panel,cam.position.z<Z?-1:1,panelZ);
  // Use the same ink on both faces, with legible orientation on the sand.
  turn(a,cam.position.z<welcome.z?-1:1,.084);
  turn(champion,cam.position.z<Z+ground?-1:1,.081);
  champion.position.z+=ground
 }}
}
