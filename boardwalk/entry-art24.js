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
// Gold sunrise and sail, with hand-cut curves for the hull, sails and waves.
function sail(g,x,y,r){
 g.save();g.translate(x,y);g.scale(r,r);
 g.lineWidth=.046;g.strokeStyle=gold;g.beginPath();g.arc(0,0,1,0,2*Math.PI);g.stroke();
 g.beginPath();g.arc(0,0,.928,0,2*Math.PI);g.clip();
 g.fillStyle=ink;g.fillRect(-1,-1,2,2);
 g.fillStyle='#faaf5e';g.beginPath();g.arc(.38,-.282,.282,0,2*Math.PI);g.fill();
 g.fillStyle=cream;g.beginPath();g.moveTo(-.115,-.787);g.lineTo(-.115,.137);
 g.lineTo(-.705,.137);g.quadraticCurveTo(-.418,-.452,-.115,-.787);g.fill();
 g.fillStyle='#7ae4d1';g.beginPath();g.moveTo(-.039,-.689);
 g.quadraticCurveTo(.324,-.321,.467,.121);g.lineTo(-.039,.121);g.fill();
 g.fillStyle=gold;g.beginPath();g.moveTo(-.75,.23);g.lineTo(.68,.184);g.lineTo(.51,.361);g.lineTo(-.619,.382);g.fill();
 for(const [Y,color] of [[.474,'#78d5d0'],[.598,'#1d848b'],[.756,'#105972']]){
  g.fillStyle=color;g.beginPath();g.moveTo(-1,Y);g.bezierCurveTo(-.4,Y-.23,.276,Y+.207,1,Y-.09);
  g.lineTo(1,1);g.lineTo(-1,1);g.fill()
 }
 g.restore()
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
export function greeting(g,side){
 enamel(g,1440,532);
 sail(g,209,183,124);
 g.font='bold 152px Georgia,serif';
 letter(g,'Welcome Center',852,140,1024,160,cream,5);
 g.font='bold 67px Arial,sans-serif';
 letter(g,'M A P   &   T O U R',852,273,597,63,gold,3);
 for(const s of [-1,1]){
  g.fillStyle=gold;g.fillRect(852+s*317-(s<0?127:0),271,127,4);
  diamond(g,852+s*465,273,13)
 }
 g.fillStyle='#075363';g.fillRect(32,340,1376,149);
 g.fillStyle=gold;g.fillRect(32,337,1376,6);g.fillRect(718,372,4,88);
 // The streetward and seaward views have different left and right routes.
 for(const dir of [-1,1]){
  const label=side<0?(dir<0?'Tiki Bar':'Pier'):(dir<0?'Cottage':'Arena');
  g.font='bold 91px Arial,sans-serif';
  letter(g,label,720+dir*290,416,435,87,cream,3);
  g.save();g.translate(720+dir*586,416);g.scale(dir,1);
  g.strokeStyle=gold;g.lineWidth=16;g.lineCap='round';g.lineJoin='round';
  g.beginPath();g.moveTo(-48,0);g.lineTo(39,0);g.moveTo(4,-35);g.lineTo(39,0);g.lineTo(4,35);g.stroke();g.restore()
 }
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
