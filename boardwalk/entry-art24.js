// Art direction shared by the two sides of the Welcome Center, the Tier 3
// listing and the inside of the porch. Rasterize once on the existing signs.
import {letter} from './label-art.js';
const cream='#fff5dc',gold='#ffcf7b',ink='#062437';
function enamel(g,w,h){
 const bg=g.createLinearGradient(0,0,w,h);
 bg.addColorStop(0,'#11596b');bg.addColorStop(.5,'#082c45');bg.addColorStop(1,'#051b30');
 g.fillStyle=bg;g.fillRect(0,0,w,h);
 for(const [pad,tint,edge] of [[.024,gold,.012],[.045,'#c19155',.004]]){
  const b=pad*h,d=h*.048;
  g.strokeStyle=tint;g.lineWidth=edge*h;g.beginPath();
  g.moveTo(b+d,b);g.lineTo(w-b-d,b);g.lineTo(w-b,b+d);g.lineTo(w-b,h-b-d);
  g.lineTo(w-b-d,h-b);g.lineTo(b+d,h-b);g.lineTo(b,h-b-d);g.lineTo(b,b+d);
  g.closePath();g.stroke()
 }
}
function diamond(g,x,y,r){
 g.fillStyle=gold;g.beginPath();
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4,s=r*(i%2?.31:1);
  g.lineTo(x+s*Math.cos(a),y+s*Math.sin(a))
 }
 g.closePath();g.fill()
}
export function listing(g,w,h,name){
 enamel(g,w,h);
 g.font='bold 39px Arial,sans-serif';
 letter(g,'T I E R   3',w/2,59,212,44,gold);
 for(const s of [-1,1]){
  g.fillStyle=gold;g.fillRect(w/2+124*s-(s<0?173:0),58,173,3);
  diamond(g,w/2+318*s,59,13)
 }
 g.font='900 123px Arial,sans-serif';
 letter(g,'FOR SALE',w/2,154,w*.84,112,cream,5);
 g.font='bold 67px Georgia,serif';
 letter(g,name,w/2,256,572,62,gold,3)
}
// A single postcard texture serves both faces of the welcome board.
export function greeting(g){
 const W=1440,H=532,horizon=319,navy='#0d2038',sun=316;
 const grad=(a,b,colors)=>{
  const t=g.createLinearGradient(0,a,0,b);
  colors.forEach((c,i)=>t.addColorStop(i/(colors.length-1),c));return t
 };
 const line=(x,y,u,v,color,w)=>{
  g.beginPath();g.strokeStyle=color;g.lineWidth=w;g.moveTo(x,y);g.lineTo(u,v);g.stroke()
 };
 const disk=(x,y,r,color)=>{
  g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()
 };
 g.save();g.lineCap='round';
 g.fillStyle=grad(0,horizon,['#11284b','#485084','#c35d85','#fc8559','#ffca78']);g.fillRect(0,0,W,horizon);
 const glow=g.createRadialGradient(sun,299,72,sun,299,327);
 glow.addColorStop(0,'#ffda97');glow.addColorStop(.36,'#ffab6280');glow.addColorStop(1,'#fe844f00');
 disk(sun,299,327,glow);
 disk(sun,289,100,grad(190,330,['#fffce1','#ffdf87']));
 for(const y of [258,273,294,309]){
  line(190,y,446,y,'#ff9c6080',2+(y-250)/15)
 }
 g.fillStyle=grad(horizon,H,['#a7496e','#533c72','#235572','#093752']);g.fillRect(0,horizon,W,H-horizon);
 line(0,horizon,W,horizon,'#873e69',4);
 for(let n=0;n<38;n++){
  const y=horizon+4+n*5.45,x=sun+20*Math.sin(n*3.82),d=(109-2.4*n)*(1+.21*Math.cos(n*5));
  line(x-d,y,x+d,y,n%4?'#ffba6c':'#ffebb0',2.85);
  const z=37+(n*109)%1290;
  line(z,y,z+63,y,'#ffeed84a',2.5)
 }
 // Two gulls and the silhouette of the lit pier on the horizon.
 for(const [x,y,r] of [[288,125,27],[357,98,18],[400,145,14]]){
  g.strokeStyle=navy;g.lineWidth=4;g.beginPath();g.moveTo(x-r,y);
  g.quadraticCurveTo(x-.27*r,y-.21*r,x,y+.31*r);g.quadraticCurveTo(x+.28*r,y-.32*r,x+r,y-.28*r);g.stroke()
 }
 line(658,442,1440,442,navy,17);
 for(let i=0;i<13;i++){
  const x=675+i*64;
  line(x,442,x-5,524,navy,11);line(x,440,x+39,510,navy,6);
  if(!(i%3)){
   line(x,442,x,395,navy,6);disk(x,391,7,gold)
  }
 }
 function palm(x,y,k){
  g.save();g.translate(x,y);g.scale(k,Math.abs(k));g.fillStyle=navy;
  g.beginPath();g.moveTo(-103,450);g.quadraticCurveTo(-81,117,-9,0);
  g.lineTo(9,0);g.quadraticCurveTo(-48,139,-61,450);g.fill();
  for(const [a,l] of [[-2.3,166],[-1.5,132],[-.68,152],[-.11,163],[.6,149],[1.24,155],[2.08,139],[2.8,135]]){
   g.save();g.rotate(a);
   g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(l*.53,-72,l,0);
   for(let i=10;i>=1;i--){
    const j=i/11;
    g.lineTo(l*j,-23*j*(1-j)+6);g.lineTo(l*j-2,-81*j*(1-j));
   }
   g.fill();g.restore()
  }
  g.restore()
 }
 palm(140,139,.96);palm(1357,122,-.84);
 // Bright lettering with a dark keyline stays readable against the sun.
 const title=(s,x,y,w,size,font)=>{
  g.save();g.textAlign='center';g.lineJoin='round';g.font=font+' '+size+'px Georgia, serif';
  g.strokeStyle=navy;g.lineWidth=size*.107;g.strokeText(s,x,y,w);
  g.fillStyle=grad(y-size*.63,y,[cream,'#ffd488']);g.fillText(s,x,y,w);g.restore()
 };
 title('Welcome to the',837,171,666,99,'bold');
 title('Boardwalk',825,352,887,194,'italic bold');
 for(const x of [464,1209])diamond(g,x,137,16);
 g.strokeStyle=navy;g.lineWidth=28;g.strokeRect(5,5,W-10,H-10);
 g.strokeStyle=gold;g.lineWidth=8;g.strokeRect(20,20,W-40,H-40);
 g.restore()
}
export function exitPanel(g){
 enamel(g,1024,200);
 g.font='bold 102px Georgia,serif';
 letter(g,'EXIT TO PIER',512,100,706,94,cream,4);
 for(const s of [-1,1])diamond(g,512+s*412,100,39)
}

// Both views of the same double door use the same proportions. The outside
// leaves rotate with the existing hinges. The interior handle stays inside
// the door's flat collision envelope. These pieces share the parent batches.
export function villaLeaf(box,tube,x,y,z,w,h,side,interior){
 const [walnut,oak,navy,brass,sky,sea,foam]=interior?
  [0x683622,0xa35a36,0x133445,0xe7ac5a,0x6ca1b1,0x3d6878,0x92c0c3]:
  ['wood:#693821','wood:#ab653d','paint:#113142','metal:#e7ac5a','glass:#6ca1b1','glass:#3d6878','glass:#92c0c3'];
 const p=(u,v,d,W,H,D,c)=>box(x+w*u,y+h*v,z+d,w*W,h*H,D,c);
 p(0,.5,0,.99,.996,.074,walnut);
 // Recessed lites over a field of narrow teak boards, edged in brass.
 p(0,.5,.037,.897,.938,.019,oak);
 p(0,.633,.046,.721,.612,.018,brass);
 p(0,.633,.055,.695,.6,.018,navy);
 p(0,.63,.065,.632,.561,.012,sea);
 p(0,.727,.072,.632,.366,.009,sky);
 p(0,.849,.077,.632,.12,.008,foam);
 p(0,.786,.082,.662,.016,.015,navy);
 p(0,.63,.083,.026,.564,.016,navy);
 p(0,.187,.047,.736,.252,.022,walnut);
 for(let i=-2;i<=2;i++)p(.139*i,.187,.058,.13,.224,.013,oak);
 for(const v of [.037,.314,.951])p(0,v,.052,.898,.009,.012,brass);
 const u=-side*.409,a=x+w*u,b=y+h*.44;
 p(u,.44,.059,.058,.339,.025,navy);
 for(const j of [-1,1]){
  const Y=b+j*h*.142;
  tube(a,Y,z+.073,a,Y,z+.144,.034,.024,brass,8)
 }
 tube(a,b-h*.154,z+.144,a,b+h*.154,z+.144,.021,.021,brass,10)
}
