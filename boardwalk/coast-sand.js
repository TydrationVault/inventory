import {signCanvas} from './sign-resolution.js';
import {letter} from './label-art.js';
import * as T from './three.js?v=18a1fb25';
import {coastalKit} from './coast-kit.js';
import {coastInk} from './coast-finish.js';
import {sandDisplays,sandSign,welcome,welcomeRise,marquee,dais} from './beach.js?v=7f56554600';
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
 const top=marquee.y+marquee.height/2,base=marquee.y-marquee.height/2;
 p.box(0,base/2+.077,0,.169,base,.169,cedar);
 p.box(0,.165,0,.229,.337,.219,stone);
 p.box(0,.349,0,.242,.079,.233,bronze);
 for(const y of [.417,.613,base-.265,base-.111])p.box(0,y,0,.192,.044,.19,gold);
 p.tube(0,top-.019,0,0,top+.051,0,.115,.092,bronze,8);
 p.ball(0,top+.105,0,.082,.079,.082,gold,8);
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
// Keep the Welcome Center interaction at its existing landmark. Both
// approaches share a single trim and ink atlas, with no hanging signs.
function welcomeFace(parent){
 const canvas=signCanvas(900,1080,false,4),g=canvas.getContext('2d');
 const pos=[],uv=[];
 for(const side of [-1,1]){
  const row=side>0?1:0;
  g.save();g.translate(0,row*540);
  const bg=g.createLinearGradient(0,0,0,540);
  bg.addColorStop(0,'#105366');bg.addColorStop(1,'#082035');g.fillStyle=bg;g.fillRect(0,0,900,540);
  g.strokeStyle='#ffce80';g.lineWidth=5;g.strokeRect(13,13,874,514);
  g.font='bold 116px Georgia,serif';
  letter(g,'Welcome Center',450,133,812,110,'#fff6dc',5);
  g.font='bold 73px Arial,sans-serif';
  letter(g,'Map  ·  Tour',450,270,602,74,'#ffdc95',4);
  g.fillStyle='#167477';g.fillRect(28,352,844,160);
  g.fillStyle='#ffdc95';g.fillRect(28,347,844,5);g.fillRect(448,380,4,102);
  // Facing offshore, east is on the left. Facing town, west is on the left.
  for(const dir of [-1,1]){
   const text=side<0?(dir<0?'Tiki Bar':'Pier'):(dir<0?'Cottage':'Arena');
   g.font='bold 73px Arial,sans-serif';
   letter(g,text,450+dir*153,430,251,71,'#fff8e0',3);
   g.save();g.translate(450+dir*356,430);g.scale(dir,1);
   g.strokeStyle='#ffdc95';g.lineWidth=15;g.lineCap='round';g.lineJoin='round';
   g.beginPath();g.moveTo(-34,0);g.lineTo(34,0);g.moveTo(4,-30);g.lineTo(34,0);g.lineTo(4,30);g.stroke();g.restore()
  }
  g.restore();
  for(const [u,v] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
   pos.push((u-.5)*side*1.662,(v-.5)*.997,side*.084);
   uv.push(u,(1-row+v)/2)
  }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.BufferAttribute(new Float32Array(pos),3));
 geo.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2));
 geo.computeVertexNormals();
 const panel=new T.Mesh(geo,coastInk(canvas,{emissiveIntensity:.49}));
 panel.name='Welcome Center · Map and tour';panel.position.y=1.414+welcomeRise;parent.add(panel)
}
function plinth(b,r,h,featured){
 const tint=featured?navy:aqua;
 for(const [a,c,u,v,m] of [[.006,.047,0,.016,stone],[.047,h-.085,.016,.025,tint],
  [h-.085,h-.04,.025,.035,featured?gold:cream],[h-.04,h,.035,.04,tint],[h,h+.055,.04,.1,'sand:#ffd590']])
  b.tube(0,a,0,0,c,0,r-u,r-v,m,32)
}
function championBase(p){
 // Fluted turquoise drum with two projecting gilded cornices, a sandstone
 // footing and a sand bed carrying the winning model at its original yaw.
 const R=dais.radius;
 for(const [y,Y,r,q,m] of [
  [0,.112,R,R,stone],[.112,.181,R,R-.086,bronze],[.181,.221,R-.086,R-.08,brass],
  [.221,.283,R-.08,R-.201,navy],[.283,1.011,R-.201,R-.201,aqua],
  [1.011,1.085,R-.201,R-.052,navy],[1.085,1.168,R-.052,R-.052,gold],
  [1.168,dais.top,R-.052,R-.101,'sand:#ffd590']
 ])p.tube(0,y,0,0,Y,0,r,q,m,48)
}
export function exhibit(scene){
 const kit=scene[Symbol.for('boardwalk.shoreKit')]||coastalKit(scene);
 const [X,Z]=sandSign,{y:Y,width:W,height:H,post}=marquee;
 const b=kit.build('Sand Sculptures · Podiums and leaderboard',X,0,Z);b.caster(false);
 for(let i=0;i<sandDisplays.length;i++){
  const [x,z]=sandDisplays[i];
  if(i)b.repeat('Sand display stands',x-X,0,z-Z,0,p=>plinth(p,1.16,.19,false));
  else b.repeat('Champion plinth',x-X,0,z-Z,0,championBase)
 }
 for(const x of [-post,post])b.repeat('Stone-footed cedar posts',x,0,0,0,stanchion);
 bevel(b,Y,0,W,H,.171,.107);
 const panelZ=.119;
 for(let i=-9;i<=9;i++){
  const x=i*.332,y=Y-H/2+.001;
  b.tri([x-.157,y,0],[x+.157,y,0],[x,y-.322,0],['fabric:#ff644d',cream,aqua][(i+9)%3])
 }
 // Slim warm lights along the crown only. Nothing crosses the printed face.
 const pearl=p=>p.ball(0,0,0,.046,.046,.046,brass,7);
 for(let i=-10;i<=10;i++)b.repeat('Sand crown lamps',i*.294,Y+H/2+.019,0,0,pearl);
 const middle=sandDisplays[0][0]-X,ground=sandDisplays[0][1]-Z;
 const flute=p=>{
  p.box(0,.65,0,.085,.753,.072,navy);
  p.box(0,.65,.042,.019,.721,.032,gold);
  p.ball(0,.655,.065,.053,.053,.038,brass,7)
 };
 for(let i=0;i<40;i++){
  const angle=Math.PI*i/20,s=Math.sin(angle),c=Math.cos(angle);
  if(Math.abs(s)>.79)b.repeat('Plinth fluting',middle+1.807*s,0,ground+1.807*c,angle,flute)
 }
 for(const side of sides){
  const z=ground+side*dais.offset;
  bevel(b,.62,z,dais.width,1.141,.078,.085,middle);
  for(const x of [-1.41,1.41]){
   b.box(middle+x,.594,z-side*.411,.126,1,.767,cedar);
   b.box(middle+x,.112,z-side*.125,.19,.224,.304,bronze)
  }
 }
 const fixtures=b.finish();
 const panel=print(fixtures,'Sand Sculptures · Live standings',0,Y,panelZ,W-.336,H-.336,1536,390);
 const champion=print(fixtures,'Champion',middle,.62,ground+dais.offset+.097,dais.width-.151,.99,960,313);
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
 welcomeFace(greeting);
 function turn(mesh,side,z){
  mesh.position.z=side*z;mesh.rotation.y=side<0?Math.PI:0
 }
 return {panel,greeting,champion,orient(cam){
  turn(panel,cam.position.z<Z?-1:1,panelZ);
  turn(champion,cam.position.z<Z+ground?-1:1,dais.offset+.097);
  champion.position.z+=ground
 }}
}
