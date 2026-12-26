import * as T from './three.js?v=18a1fb25';
// The two layers share an embroidered atlas. Drawn once per page.
let art;
function stitch(){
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
 const tex=new T.CanvasTexture(art??=stitch());tex.anisotropy=4;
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
 return (spine,time,walk,run,lift,crouched,water)=>{
  cape.visible=!!spine&&!water;if(!cape.visible)return;
  cape.matrix.fromArray(spine);cape.matrixWorldNeedsUpdate=true;
  const u=mat.uniforms;u.clock.value=time;u.spread.value=walk*(.5+.5*run);u.flying.value=lift;u.fold.value=crouched
 }
}
