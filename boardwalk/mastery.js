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
export function mastery(group){
 const tex=new T.CanvasTexture(textile("Mastery Cape"));tex.anisotropy=4;
 const mat=new T.ShaderMaterial({uniforms:{map:{value:tex},clock:{value:0},spread:{value:0},flying:{value:0},fold:{value:0}},
  side:T.DoubleSide,
  vertexShader:`
  uniform float clock,spread,flying,fold;
  varying vec2 st;varying float shade;
  void main(){
   float x=position.x, v=position.y, collar=position.z;
   float w=abs(x), f=sin(12.*x+v*3.+clock*2.);
   float a=clock*4.-v*5.+x*2.;
   float trailing=(.14+.43*spread+.53*flying+.27*fold)+.077*sin(a)*v;
   float length=mix(1.10-.19*w*w-.034*cos(8.*x),.22-.11*w*w,collar);
   float d=length*v;
   float width=.226+mix(v*(.152+.055*spread+.23*flying),.073*v,collar);
   float ripple=(.018+.01*flying)*f+.032*sin(a)*v;
   float x1=x*width+v*v*.037*sin(a*.64);
   float y=.109-d*cos(trailing)-.046*w*w;
   float z=-.115-.115*smoothstep(0.,.29,v)-d*sin(trailing)+v*ripple+.052*w*w-.056*collar;
   if(collar>.5)z+=.068*v;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(x1,y,z,1.);
   shade=.915+.089*f+.021*cos(20.*x+v*2.);
   st=uv;
  }`,
  fragmentShader:`
  uniform sampler2D map;
  uniform float clock,flying;
  varying vec2 st;varying float shade;
  void main(){
   vec3 c=texture2D(map,st).rgb;
   float t=fract(clock*.24),beam=1.-smoothstep(.01,.066,abs(st.x*.24+st.y-(t*1.5-.10)));
   float thread=smoothstep(.44,.92,c.r);
   c*=mix(shade,1.,.45*thread);
   gl_FragColor=vec4(c+vec3(1.,.88,.64)*(thread*(.09*flying+beam*.36)),1.);
  }`});
 const p=[],uv=[],index=[];
 for(const collar of [0,1]){
  const rows=collar?6:20,cols=32;
  for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
   const x=j/cols,y=i/rows,a=p.length/3;
   if(i&&j)index.push(a-cols-2,a-1,a,a-cols-2,a,a-cols-1);
   p.push(2*x-1,y,collar);
   uv.push(x,1-(collar?879+y*144:1+y*865)/1024)
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(p),3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2));g.setIndex(index);
 const cape=new T.Mesh(g,mat);cape.matrixAutoUpdate=cape.frustumCulled=false;cape.name='Mastery Cape';group.add(cape);
 return (spine,time,walk,run,lift,crouched,water,name='Mastery Cape')=>{
  if(spine&&cape.name!==name){cape.name=name;tex.image=textile(name);tex.needsUpdate=true}
  cape.visible=!!spine&&!water;if(!cape.visible)return;
  cape.matrix.fromArray(spine);cape.matrixWorldNeedsUpdate=true;
  const u=mat.uniforms;u.clock.value=time;u.spread.value=walk*(.5+.5*run);u.flying.value=lift;u.fold.value=crouched
 }
}
