import * as T from './three.js?v=18a1fb25';
// The two layers share an embroidered atlas. Drawn once per page.
// A single 3D cloth mesh per actor. Only the embroidered texture changes.
const fabrics=new Map();
function textile(name){
 if(fabrics.has(name))return fabrics.get(name);
 const canvas=stitch(name);fabrics.set(name,canvas);return canvas
}
function special(c,kind,paint,poly,disc,frame,gem){
 const fire=kind==='Phoenix Cape',sea=kind==='Manta Cape';
 const colors=fire?['#260e39','#861738','#fc511c','#ffac32','#fff2a3']:
  sea?['#0a1746','#06426d','#009a9c','#46fbe0','#f4ffff']:
  ['#120e37','#341960','#9348df','#f49deb','#fff2fc'];
 const [ink,base,mid,edge,silk]=colors;
 paint(ink,base,mid,ink);
 const line=(path,width,color,fill)=>{
  const p=new Path2D(path);if(fill){c.fillStyle=fill;c.fill(p)}
  c.lineWidth=width;c.strokeStyle=color;c.lineJoin='round';c.lineCap='round';c.stroke(p)
 };
 frame(13,10,486,845,24,edge);frame(11,10,490,845,6,silk);frame(33,32,446,797,5,silk);
 for(let j=0;j<12;j++)for(const x of [16,496]){
   const y=68+j*64;poly(base,[x,y-23],[x+9,y],[x,y+23],[x-9,y]);disc(x,y,3,silk)
 }
 for(let j=0;j<40;j++){
  const x=60+(j*153)%392,y=65+(j*313)%728;
  if((x-256)**2+(y-403)**2>38900)gem(x,y,4+(j*41)%14);
 }
 c.save();c.translate(256,396);
 if(fire){
  disc(0,-46,135,ink);disc(0,-46,126,edge);disc(0,-46,119,mid);
  for(const s of [-1,1]){
   c.save();c.scale(s,1);
   for(let i=0;i<5;i++){
    const x=58-6*i,y=23+24*i;
    poly(ink,[x,y],[212-i*12,-238+i*76],[190-i*11,-91+i*62],[17,95+i*18]);
    poly(i%2?edge:silk,[x,y+8],[209-i*12,-216+i*76],[181-i*11,-91+i*62],[24,92+i*18])
   }
   line('M0 51Q70 5 87 -129Q133 -12 37 106Q98 152 124 288Q33 228 0 91',8,ink,edge);
   c.restore()
  }
  line('M-19 50 Q-102 -33 -29 -120L-7 -158L1 -113Q33 -124 54 -69L15 -78Q10 -6 45 28Q57 108 0 253Q-27 176 -19 50Z',8,ink,silk);
  disc(6,-93,6,ink);line('M0 120Q-27 194 0 344Q33 203 0 120Z',7,ink,edge)
 }else if(sea){
  for(const r of [150,169]){c.strokeStyle=edge;c.lineWidth=7;c.beginPath();c.arc(0,0,r,0,2*Math.PI);c.stroke()}
  line('M0 33 Q87 185 -14 279 Q-64 338 26 367',16,ink);
  line('M0 33 Q87 185 -14 279 Q-64 338 26 367',7,edge);
  line('M-192 -143 Q-143 -57 -48 -91L-26 -141Q0 -97 26 -141L48 -91Q143 -57 192 -143Q154 -30 104 14Q55 31 0 116Q-55 31 -104 14Q-154 -30 -192 -143Z',10,silk,ink);
  for(const s of [-1,1]){
   c.save();c.scale(s,1);
   line('M18 -37 Q56 -96 142 -89L76 -31L9 56Z',5,edge,mid);
   for(let j=0;j<4;j++)disc(43+j*17,-49-j*7,6-j*.75,silk);
   disc(24,-81,5,edge);c.restore()
  }
  gem(0,0,39)
 }else{
  for(let j=0;j<16;j++){
   const r=j%4===0?185:(j%2?127:144);
   poly(edge,[0,-r],[-14,-112],[0,-90],[14,-112]);c.rotate(Math.PI/8)
  }
  disc(0,0,119,ink);disc(0,0,111,silk);disc(0,0,105,edge);disc(9,-12,95,ink);
  for(let i=0;i<2;i++){
   c.save();c.rotate(-.47);
   c.strokeStyle=i?silk:base;c.lineWidth=i?9:22;c.beginPath();
   c.ellipse(0,0,208,53,0,Math.PI*1.24,Math.PI*1.76,true);c.stroke();c.restore()
  }
  gem(0,-9,52);disc(0,0,12,silk);
  for(const [y,r] of [[-280,26],[-219,14],[229,16],[297,30]]){disc(0,y,r+5,ink);disc(0,y,r,edge);gem(0,y,r)}
 }
 c.restore();
 c.fillStyle=edge;c.fillRect(0,878,512,146);
 c.fillStyle=ink;c.fillRect(8,884,496,122);
 c.fillStyle=base;c.fillRect(16,893,480,96);
 for(let j=0;j<9;j++){disc(48+j*52,940,23,mid);gem(48+j*52,940,19)}
 disc(256,940,43,edge);disc(256,940,33,ink);gem(256,940,26)
}
// Four skill crests woven into the same cloth and collar as the prize capes.
const crests515={
 'Tidal Sovereign Cape':['#071543','#1157ed','#cc1040','#ff2248','#a9faff'],
 'Gold Prize Cape':['#ac5104','#ffbb24','#ffe78b','#fff1a2','#fffef1'],
 'Tidefinder Cape':['#071734','#073b46','#008f87','#ffcf60','#dbfff1'],
 'Fishing Mastery Cape':['#021738','#0d4580','#00a8a4','#5cffee','#f6ffff'],
 'Ring Toss Mastery Cape':['#220a49','#57096c','#f23ea9','#ff82ea','#fff1ff'],
 'Can Knockdown Mastery Cape':['#211136','#941333','#ff4649','#ffbb53','#fffdcc'],
 'Hoop Shot Mastery Cape':['#0b1643','#182b88','#236dff','#5acfff','#f4fdff']
};
function embroidered515(c,name,paint,poly,disc,frame,gem){
 const [ink,base,mid,edge,silk]=crests515[name],gold='#ffce56';
 paint(ink,base,ink,mid,ink);
 const path=(d,color,w,fill)=>{
  const p=new Path2D(d);c.lineJoin='round';c.lineCap='round';
  if(fill){c.fillStyle=fill;c.fill(p)}
  c.strokeStyle=color;c.lineWidth=w;c.stroke(p)
 };
 const rim=(x,y,r,color,w,b=1)=>{
  c.beginPath();c.ellipse(x,y,r,r*b,0,0,Math.PI*2);c.strokeStyle=color;c.lineWidth=w;c.stroke()
 };
 // Split chevron trim and sequins, with the crest centered below the hood.
 frame(11,12,490,844,23,edge);frame(12,12,488,842,6,silk);
 c.save();c.translate(256,422);
 for(const sign of [-1,1]){
  c.save();c.scale(sign,1);
  for(let i=0;i<6;i++){
   const y=-340+i*114;
   poly(ink,[237,y-46],[251,y],[237,y+46],[218,y]);poly(edge,[237,y-28],[245,y],[237,y+28],[226,y]);
   gem(237,y,12)
  }
  for(let i=0;i<4;i++){
   const y=246+46*i;
   poly(i===1?edge:ink,[0,y],[228,y-107],[228,y-76],[0,y+24]);
   path('M0 '+y+'l228 -107',i===1?silk:edge,i===1?7:3)
  }
  for(let j=0;j<3;j++){
   poly(ink,[0,-255-j*33],[229,-349-j*19],[229,-339-j*19],[0,-238-j*33]);
   path('M0 '+(-255-j*33)+'L229 '+(-349-j*19),edge,4)
  }
  for(let j=0;j<6;j++)gem(195-37*(j%3),j<3?-208-(j%3)*29:192+(j%3)*30,14-(j%3)*2);
  c.restore()
 }
 c.shadowColor=edge;c.shadowBlur=37;
 disc(0,0,185,edge);disc(0,0,176,base);disc(0,0,160,ink);c.shadowBlur=0;
 rim(0,0,187,silk,5);
 for(let i=0;i<56;i++){
  disc(0,-170,i%7===0?7:2.8,i%7===0?silk:edge);
  c.rotate(Math.PI/28)
 }
 for(let i=0;i<4;i++){
  poly(ink,[0,-173],[24,-198],[0,-243],[-24,-198]);
  poly(edge,[0,-173],[18,-198],[0,-235],[-18,-198]);gem(0,-198,19);c.rotate(Math.PI/2)
 }
 c.shadowColor=edge;c.shadowBlur=13;
 if(name==='Tidal Sovereign Cape'){
  // Twin breaking waves, a cherry enamel crown and a blue sapphire.
  c.shadowBlur=0;
  for(const side of [-1,1]){
   c.save();c.scale(side,1);
   path('M-144 55Q-152 -37 -101 -82Q-118 -31 -55 11Q-35 29 0 23L0 64Q-58 99 -144 55Z',silk,5,base);
   path('M-125 20Q-113 -3 -88 12Q-120 -28 -141 7',silk,5,silk);
   disc(-102,-101,7,silk);disc(-132,-67,4,silk);c.restore()
  }
  path('M-95 -80L-43 -40L0 -122L43 -40L95 -80L73 9H-73Z',silk,7,edge);
  path('M0 -80L19 -35L0 2L-19 -35Z',silk,4,base);
  path('M-72 25H72',edge,10);
  path('M-110 61Q-87 38 -49 61T17 61T96 61M-70 96Q-51 77 -21 96T51 96',silk,8);
  for(const x of [-95,0,95])disc(x,x?-80:-122,9,silk)
 }else if(name==='Gold Prize Cape'){
  // Sun gilding, dark enamel and a faceted ruby crown.
  disc(0,0,157,'#43264f');rim(0,0,151,gold,7);
  for(let i=0;i<24;i++){
   poly('#763646',[0,-148],[8,-70],[-8,-70]);c.rotate(Math.PI/12)
  }
  c.shadowBlur=0;
  path('M-104 -63L-53 -11L0 -98L53 -11L104 -63L76 50H-76Z',silk,6,gold);
  path('M-78 59H78V82H-78Z',silk,5,'#ffe451');
  path('M0 -42L21 -6L0 33L-21 -6Z',silk,5,'#df163c');
  for(const sign of [-1,1]){disc(103*sign,-64,13,silk);gem(51*sign,20,14)}
  disc(0,-100,12,silk)
 }else if(name==='Tidefinder Cape'){
  rim(-26,28,93,edge,14);rim(-26,28,66,silk,6);
  path('M45 -38L110 -126M-123 81Q-80 42 -35 81T76 81',edge,18);
  poly('#51ffe4',[-81,7],[-54,-21],[0,-21],[26,7],[-26,56]);path('M-81 7H26M-54 -21L-26 56L0 -21',ink,6);
  gem(93,-104,21)
 }else if(name==='Hoop Shot Mastery Cape'){
  // Hexagonal net with a fireball above the illuminated rim.
  path('M-102 43L-62 142H62L102 43M-82 43L-4 142M-30 43L44 142M30 43L76 105M82 43L4 142M30 43L-44 142M-30 43L-76 105',silk,7);
  rim(0,40,121,'#ff6320',17,.115);rim(0,38,121,'#fff6bd',5,.115);
  disc(0,-41,92,ink);disc(0,-41,86,'#ff8f24');c.shadowBlur=0;
  rim(0,-41,86,'#ffdf70',7);
  c.save();c.translate(0,-41);c.rotate(-.39);
  path('M-85 0H85M0 -85V85M-52 -65C-21 -36 -21 36 -52 65M52 -65C21 -36 21 36 52 65',ink,10);
  path('M-68 -26Q-63 -43 -55 -45M-28 -63L-18 -66',silk,7);c.restore()
 }else if(name==='Ring Toss Mastery Cape'){
  // Glass bottle through two tilted golden hoops.
  path('M-28 -136H28V-67C28 -24 56 -36 56 18V113Q56 133 33 133H-33Q-56 133 -56 113V18C-56 -36 -28 -24 -28 -67Z',silk,6,'#029995');
  path('M-33 -132H33V-114H-33Z',silk,5,'#13eac5');
  path('M-16 -94V-66Q-16 -40 -32 -33M-45 85V110','#80ffea',9);
  c.shadowBlur=0;gem(0,26,40);
  for(const [y,angle] of [[-57,-.33],[60,.21]]){
   c.save();c.translate(0,y);c.rotate(angle);
   const d='M-54 -24 C-176 -24 -176 27 0 27 C176 27 176 -24 54 -24';
   path(d,ink,26);path(d,gold,18);path(d,'#fffbc3',6);c.restore()
  }
 }else if(name==='Can Knockdown Mastery Cape'){
  // Toppling silver cans and a comet trail.
  for(let i=0;i<13;i++){
    poly(gold,[-16,90],[0,153],[16,87]);c.rotate(Math.PI*2/13)
  }
  c.shadowBlur=0;
  for(const [x,y,angle] of [[-55,53,-.16],[55,54,.16],[14,-69,.43]]){
   c.save();c.translate(x,y);c.rotate(angle);
   path('M-46 -53H46V53H-46Z',ink,10,silk);
   path('M-46 -36H46V36H-46Z',ink,6,mid);
   path('M-36 -25V22',edge,7);
   rim(0,-54,45,ink,6,.136);gem(0,0,25);c.restore()
  }
 }else{
  // Silver leaping fish, crescent tail and breaking wave.
  path('M-137 50Q-81 11 -11 66Q67 126 144 11Q130 100 21 134Q-90 150 -137 50Z',edge,7,base);
  path('M-91 88Q-43 60 2 95Q53 128 109 74',silk,7);
  path('M-86 -7Q-72 -41 -48 -64L-92 -97Q-39 -119 14 -91Q59 -114 130 -93L109 -68L140 -54Q105 4 43 15L13 51L-7 17Q-52 20 -78 6Q-115 33 -113 58Q-154 33 -139 -51Q-120 -18 -86 -7Z',silk,7,edge);
  c.shadowBlur=0;
  path('M-68 -1Q-5 -76 101 -71Q50 -45 23 -13Z',base,3,base);
  path('M57 -77Q30 -41 69 -13',ink,7);
  disc(82,-71,14,ink);disc(85,-75,5,silk);gem(-23,-19,24);
  for(const [x,y,r] of [[-91,-62,8],[-119,-83,12],[85,39,9],[98,13,5]])rim(x,y,r,edge,5)
 }
 c.restore();
 // A clasp and four needlework stars on the short top layer.
 c.fillStyle=ink;c.fillRect(0,878,512,146);frame(0,881,512,126,16,edge);
 for(const sign of [-1,1])for(let j=1;j<=4;j++)gem(256+sign*51*j,939,27-j*3)
 disc(256,940,46,edge);disc(256,940,37,base);gem(256,940,31)
}

function stitch(name){
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=1024;
 const c=canvas.getContext('2d');
 function paint(...colors){
  const g=c.createLinearGradient(0,0,0,1024);
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
  c.fillStyle=g;c.fillRect(0,0,512,1024)
 }
 function poly(color,...p){
  c.beginPath();c.moveTo(...p[0]);for(const q of p.slice(1))c.lineTo(...q);
  c.closePath();c.fillStyle=color;c.fill()
 }
 function disc(x,y,r,color){
  c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fill()
 }
 function frame(x,y,w,h,b,color){
  c.strokeStyle=color;c.lineWidth=b;c.strokeRect(x,y,w,h)
 }
 function gem(x,y,r){
  poly('#fffab8',[x,y-r],[x+r*.21,y-r*.17],[x+r*.75,y],[x+r*.21,y+r*.17],[x,y+r],[x-r*.21,y+r*.17],[x-r*.75,y],[x-r*.21,y-r*.17])
 }
 if(Object.hasOwn(crests515,name)){embroidered515(c,name,paint,poly,disc,frame,gem);return canvas}
 if(name!=='Mastery Cape'){special(c,name,paint,poly,disc,frame,gem);return canvas}
 paint('#071e38','#00887f','#095479','#0b254c');
 const gold='#ffca54',bright='#fff1a0',deep='#092844';
 // Breaking waves wrap around the split-tail hem.
 for(let i=0;i<3;i++){
  c.fillStyle=['#15c5ad','#0d808c','#08406a'][i];
  c.strokeStyle=['#a4ffe2','#5cffe1','#24e0d3'][i];c.lineWidth=7;
  c.beginPath();c.moveTo(-120,728+i*42);
  for(let x=-120;x<540;x+=148){
   const y=728+i*42;
   c.bezierCurveTo(x+64,y,x+60,y-110,x+142,y-66);
   c.bezierCurveTo(x+98,y-74,x+105,y,x+148,y)
  }
  c.lineTo(640,1024);c.lineTo(-120,1024);c.fill();c.stroke()
 }
 frame(14,14,484,842,28,gold);frame(6,6,500,861,6,bright);
 frame(31,32,450,800,8,deep);frame(39,39,434,786,4,bright);
 for(const x of [14,498])for(let y=70;y<822;y+=63)poly(deep,[x,y-11],[x+7,y],[x,y+11],[x-7,y]);
 for(const [x,y,r] of [[66,269,23],[433,310,13],[84,555,21],[130,583,10],[157,258,12],[367,257,20],[415,602,21],[188,625,14],[319,642,9],[382,520,15],[62,618,11]])gem(x,y,r);
 // Crown, swept wings and a faceted compass rose.
 c.save();c.translate(256,418);
 for(const sign of [-1,1]){
  c.save();c.scale(sign,1);
  for(let j=0;j<4;j++){
   const a=j*33,b=203-j*16;
   poly(deep,[59,-57+a],[b+7,-110+a*1.25],[b-17,-58+a*1.19],[55,-11+a]);
   poly(gold,[64,-53+a],[b,-102+a*1.25],[b-21,-63+a*1.19],[60,-18+a]);
   poly(bright,[65,-53+a],[b,-102+a*1.25],[b-13,-83+a*1.25])
  }
  c.restore()
 }
 disc(0,0,117,deep);disc(0,0,110,gold);disc(0,0,98,'#0c4f66');disc(0,0,90,'#081e44');
 for(let i=0;i<8;i++){
  const r=i%2?87:137;
  poly(bright,[0,-r],[-26,-23],[0,0]);poly('#e6982c',[0,-r],[26,-23],[0,0]);
  c.rotate(Math.PI/4)
 }
 disc(0,0,31,deep);disc(0,0,24,bright);disc(0,0,18,'#17e8cb');disc(-6,-6,7,'#f2ffff');
 poly(gold,[-55,-146],[-74,-209],[-35,-177],[0,-232],[35,-177],[74,-209],[55,-146]);
 for(const i of [-1,1])disc(i*74,-209,10,bright);
 disc(0,-232,12,bright);poly('#02b9ac',[0,-206],[12,-184],[0,-165],[-12,-184]);
 c.restore();
 c.fillStyle=gold;c.fillRect(0,878,512,146);c.fillStyle='#082949';c.fillRect(11,883,490,119);
 c.fillStyle='#0a7979';c.fillRect(19,884,474,84);
 for(let i=0;i<9;i++)gem(48+i*52,940-Math.abs(i-4)*6,14+9*(i===4));
 for(const x of [63,449]){disc(x,917,27,deep);disc(x,917,23,gold);disc(x,917,14,'#0a4261');disc(x,917,10,'#88ffe8')}
 return canvas
}
export function mastery(group,fit){
 const source=group.userData.capeSource20;
 delete group.userData.capeSource20;
 let tex=source?.map||new T.CanvasTexture(textile("Mastery Cape"));
 if(!source)tex.anisotropy=4;
 const mat=new T.ShaderMaterial({uniforms:{
  yoke:{value:new T.Vector3(...(fit?.shoulders||[.1,.085,.058]))},
  back:{value:new T.Vector3(...(fit?.middle||[.125,.103,.08]))},
  hem:{value:fit?.lower||.125},aura515:{value:new T.Vector3()},map:{value:tex},clock:{value:0},spread:{value:0},flying:{value:0},rush:{value:0},fold:{value:0}},
  side:T.DoubleSide,
  vertexShader:`
  uniform float clock,spread,flying,fold,hem,rush;
  uniform vec3 yoke,back;
  float depthAt(vec3 p,float w){
   return mix(mix(p.x,p.y,smoothstep(0.,.52,w)),p.z,smoothstep(.52,1.,w));
  }
  varying vec2 st;varying float shade;
  void main(){
   float x=position.x, v=position.y, collar=position.z;
   float w=abs(x), f=sin(12.*x+v*3.+clock*2.);
   float a=clock*4.-v*5.+x*2.;
   float trailing=(.093+.38*spread+.64*flying+.25*fold)+.046*sin(a)*v;
   float length=mix(1.07-.13*w*w-.018*cos(8.*x),.146-.041*w*w,collar);
   float d=length*v;
   float fall=smoothstep(.012,.40,d);
   float width=.172+.137*smoothstep(0.,.84,d)+d*(.038*spread+.22*flying);
   float ripple=(.011+.01*flying)*f+.023*sin(a)*v;
   float x1=x*width+v*v*.023*sin(a*.64)*fall;
   // Anchor the yoke, lift the hem and send a ripple down each side.
   float billow=rush*fall*(1.-collar);
   trailing+=billow*(.49+.073*sin(12.*clock-7.*v));
   x1+=billow*x*d*.135;
   ripple+=billow*.039*sin(7.*x+11.*clock-6.*v);
   float y=.102-d*cos(trailing)-.025*w*w;
   float surface=mix(depthAt(yoke,w),depthAt(back,w),smoothstep(0.,.074,d));
   surface=mix(surface,hem+.014-.018*w*w,smoothstep(.128,.32,d));
   float z=-surface-.015-d*sin(trailing)+fall*ripple;
   z-=.010*(1.-smoothstep(.06,.17,d))+.014*(1.-smoothstep(.08,.17,d))*w*w;
   z-=.011*smoothstep(.14,.17,back.x)*(1.-fall);
   z+=.037*(1.-smoothstep(0.,.035,d));
   z-=collar*(.004+.005*v);
   gl_Position=projectionMatrix*modelViewMatrix*vec4(x1,y,z,1.);
   shade=.915+.089*f+.021*cos(20.*x+v*2.);
   st=uv;
  }`,
  fragmentShader:`
  uniform sampler2D map;
  uniform vec3 aura515;
  uniform float clock,flying;
  varying vec2 st;varying float shade;
  void main(){
   vec3 c=texture2D(map,st).rgb;
   float t=fract(clock*.24),beam=1.-smoothstep(.01,.066,abs(st.x*.24+st.y-(t*1.5-.10)));
   float thread=smoothstep(.44,.92,c.r);
   c*=mix(shade,1.,.45*thread);
   // An animated edge light and breathing insignia, independent of daylight.
   vec2 crest=vec2((st.x-.5)*.5,st.y-.585);
   float r=length(crest),pulse=.71+.28*sin(clock*3.-r*18.);
   float rim=1.-smoothstep(.0,.046,abs(r-.185));
   float edge=1.-smoothstep(.02,.10,min(st.x,1.-st.x));
   float embroidery=smoothstep(.37,.96,max(c.r,max(c.g,c.b)));
   c+=aura515*(.23*rim+.18*edge+.20*embroidery+.10*flying)*pulse;
   gl_FragColor=vec4(c+vec3(1.,.88,.64)*(thread*(.09*flying+beam*.36)),1.);
  }`});
 const p=[],uv=[],index=[];
 for(const collar of [0,1]){
  const rows=collar?12:48,cols=32;
  for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
   const x=j/cols,y=i/rows,a=p.length/3;
   if(i&&j)index.push(a-cols-2,a-1,a,a-cols-2,a,a-cols-1);
   p.push(2*x-1,y,collar);
   uv.push(x,1-(collar?879+y*144:1+y*865)/1024)
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(p),3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2));g.setIndex(index);
 const cape=new T.Mesh(g,mat);cape.matrixAutoUpdate=cape.frustumCulled=false;cape.name='Mastery Cape';group.add(cape);
 // The exterior owns the original canvas and GPU upload. A different
 // outfit in the hall must never repaint or release that resident map.
 if(source){cape.name='';cape.userData.borrowedCape=source.map}
 return (spine,time,walk,run,lift,crouched,water,name='Mastery Cape',rush=0)=>{
  if(spine&&cape.name!==name){cape.name=name;
   if(cape.userData.borrowedCape){
    if(source.name!==name){
     delete cape.userData.borrowedCape;
     tex=new T.CanvasTexture(textile(name));tex.anisotropy=4;
     mat.uniforms.map.value=tex
    }
   }else{tex.image=textile(name);tex.needsUpdate=true}
   const rgb=crests515[name]?.[3],u=mat.uniforms.aura515.value;
   if(rgb)u.set(...[1,3,5].map(i=>parseInt(rgb.slice(i,i+2),16)/255));else u.set(0,0,0)
  }
  cape.visible=!!spine&&!water;if(!cape.visible)return;
  cape.matrix.fromArray(spine);cape.matrixWorldNeedsUpdate=true;
  const u=mat.uniforms;u.clock.value=time;u.spread.value=walk*(.5+.5*run);u.flying.value=lift;u.rush.value=rush;u.fold.value=crouched
 }
}
