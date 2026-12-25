// Four timber kiosks around the outside of the pier. The open middle belongs to players.
import * as T from './three.js?v=989f8261';
import {kiosks} from './layout.js?v=989f8261';
import {batch} from './tackle.js?v=989f8261';
export const loadGame=()=>import('./games.js?v=989f8261');

const ivory=0xfff0ce,gold=0xffb744,pale=0xffea88,navy=0x12364c,wood=0x985036,cedar=0xd58448,red=0xdb4338,blue=0x3194b8,mint=0x42b9ab;
const tau=Math.PI*2;
function sign(group,k){
 const board=document.createElement('canvas');
 board.width=896;board.height=160;
 const g=board.getContext('2d');
 const stripe=g.createLinearGradient(0,0,0,160);stripe.addColorStop(0,'#244961');stripe.addColorStop(1,'#10283c');
 g.fillStyle=stripe;g.fillRect(0,0,896,160);
 g.strokeStyle='#f8bb57';g.lineWidth=5;g.beginPath();g.roundRect(7,7,882,146,16);g.stroke();
 g.lineWidth=2;g.beginPath();g.roundRect(16,16,864,128,10);g.stroke();
 g.fillStyle='#ffdc76';
 for(const x of [64,832]){
  g.beginPath();
  for(let i=0;i<10;i++){const t=(i-2.5)*Math.PI/5,r=i%2?13:31;g.lineTo(x+r*Math.cos(t),80+r*Math.sin(t))}
  g.closePath();g.fill()
 }
 g.font='900 94px Georgia,serif';g.textBaseline='middle';g.textAlign='center';
 g.fillStyle='#060f22';g.fillText(k.name,448,89,664);
 g.fillStyle='#fff1c9';g.fillText(k.name,448,84,664);
 const map=new T.CanvasTexture(board);map.colorSpace=T.SRGBColorSpace;
 const text=new T.Mesh(new T.PlaneGeometry(3.96,.707),new T.MeshBasicMaterial({map}));
 text.position.set(0,3.18,.36);group.add(text)
}
function ring(b,x,y,z,r,w,color,vertical=false,n=20){
 const at=a=>[x+r*Math.sin(a),y+(vertical?r*Math.cos(a):0),z+(vertical?0:r*Math.cos(a))];
 for(let i=0;i<n;i++)b.tube(...at(i*tau/n),...at((i+1)*tau/n),w,w,color,5)
}
function ball(b,x,y,z,r,color,n=9){
 let Y=y-r,R=.001;
 for(let i=1;i<=6;i++){
  const t=i*Math.PI/6,ny=y-r*Math.cos(t),nr=Math.max(.001,r*Math.sin(t));
  b.tube(x,Y,z,x,ny,z,R,nr,color,n);Y=ny;R=nr
 }
}
function prizes(b){
 // Show the actual hat, sunglasses and balloon pin at the counter.
 for(const x of [-1.34,0,1.34]){
  b.tube(x,1.03,-1.35,x,1.45,-1.35,.061,.05,cedar);
  b.tube(x,1.06,-1.35,x,1.12,-1.35,.28,.24,wood);
  b.tube(x,1.43,-1.35,x,1.49,-1.35,.33,.35,gold,16)
 }
 b.tube(0,1.49,-1.35,0,1.55,-1.35,.53,.52,navy,20);
 b.tube(0,1.55,-1.35,0,2.22,-1.35,.32,.408,navy,20);
 b.tube(0,1.565,-1.35,0,1.76,-1.35,.336,.36,red,20);
 for(const [y,r] of [[1.56,.34],[1.76,.36],[2.21,.41]])b.tube(0,y,-1.35,0,y+.024,-1.35,r,r,gold,20);
 b.tube(0,1.66,-1,0,1.66,-.93,.09,.092,gold,10);
 b.tube(.22,1.68,-1.18,.48,2.29,-1.24,.025,.08,red,7);
 for(const side of [-1,1]){
  const x=-1.34+.22*side;
  b.tube(x,1.72,-1.42,x,1.72,-1.29,.192,.192,blue,14);
  ring(b,x,1.72,-1.28,.192,.032,red,true,14);
  b.tube(x-.085,1.74,-1.24,x,1.835,-1.24,.015,.017,ivory);
  const bx=1.34+.145*side,by=1.99-.055*side;
  b.tube(1.34,1.45,-1.35,bx,by,-1.35,.014,.014,gold);
  ball(b,bx,by,-1.35,.184,side===1?mint:red,10);
  ball(b,bx-.055,by+.08,-1.2,.027,ivory,6)
 }
 b.box(-1.34,1.8,-1.29,.138,.04,.025,gold);
 for(const x of [-1.57,-1.16,1.16,1.57]){
  const h=Math.abs(x)>1.2?.31:.24;
  b.box(x,1+h/2,-.27,h,h,h,Math.abs(x)>1.2?mint:red);b.box(x,1+h/2,-.27,.05,h+.012,h+.015,gold);b.box(x,1+h,-.27,h+.02,.04,h+.02,gold)
 }
}
function games(b,k){
 if(k.id==='rings'){
  for(let j=0;j<3;j++){
   const z=-.92-.47*j,y=1+j*.18;
   b.box(0,y-.09,z,3.66,.18,.47,wood);b.box(0,y-.04,z+.23,3.68,.05,.02,gold);
   for(let i=-1;i<=1;i++){
    const x=i*.64,c=!i&&j===1?gold:mint;
    b.tube(x,y,z,x,y+.27,z,.088,.084,c);
    b.tube(x,y+.27,z,x,y+.36,z,.084,.041,c);
    b.tube(x,y+.36,z,x,y+.51,z,.041,.037,c);
    b.tube(x,y+.48,z,x,y+.52,z,.05,.05,ivory);
    b.tube(x,y+.1,z,x,y+.21,z,.091,.09,ivory)
   }
  }
  for(let i=0;i<3;i++)ring(b,-1.45,1.04+.054*i,-.28,.19,.025,i===1?ivory:gold,false,14);
  ring(b,1.37,1.23,-.27,.21,.029,gold,true);
 }else if(k.id==='cans'){
  for(const x of [-1.16,0,1.16]){
   for(let i=0;i<3;i++)for(let j=0;j<3-i;j++){
    const X=x+.345*(j-(2-i)/2),y=1.05+i*.355;
    b.tube(X,y,-1.6,X,y+.35,-1.6,.144,.144,i===1?red:ivory,12);
    for(const h of [0,.324])b.tube(X,y+h,-1.6,X,y+h+.026,-1.6,.151,.151,0xa2bfd4,12);
    b.tube(X,y+.126,-1.6,X,y+.22,-1.6,.146,.146,i===1?ivory:red,12)
   }
  }
  for(const x of [-.31,0,.31])ball(b,x,1.17,-.31,.14,0xffbe4d);
 }else if(k.id==='hoops'){
  b.box(0,2.09,-2.05,1.67,1.02,.12,ivory);b.box(0,2.09,-1.983,1.53,.9,.02,navy);
  b.box(0,2.09,-1.968,1.46,.83,.02,ivory);b.box(0,1.99,-1.946,.64,.435,.02,red);b.box(0,1.99,-1.925,.56,.36,.02,ivory);
  ring(b,0,1.8,-1.55,.36,.037,red,false,22);
  for(let i=0;i<10;i++){
   const p=(j,h,r)=>[Math.sin(j*tau/10)*r,h,-1.55+Math.cos(j*tau/10)*r];
   for(const d of [-1,1])b.tube(...p(i,1.78,.35),...p(i+d,1.32,.22),.011,.009,ivory,4)
  }
  for(const x of [-1.39,1.39]){ball(b,x,1.28,-.41,.247,0xf57826,14);ring(b,x,1.28,-.41,.25,.012,navy,true,16);ring(b,x,1.28,-.41,.25,.012,navy,false,16)}
 }else prizes(b)
}
function build(scene,k){
 const group=new T.Group();group.name=k.name;group.position.set(k.x,2,k.z);group.rotation.y=k.yaw;scene.add(group);
 const b=batch(),lit=batch();
 b.box(0,.47,-1.25,4.5,.94,2.5,k.paint);
 for(let i=-8;i<=8;i++)b.box(i*.257,.5,.013,.242,.84,.035,i%2?k.paint:k.trim);
 b.box(0,.08,-1.25,4.53,.16,2.54,navy);b.box(0,.895,-1.25,4.54,.056,2.55,gold);
 b.box(0,.978,-1.25,4.65,.11,2.71,wood);
 b.box(0,1.018,-1.25,4.67,.054,2.74,cedar);
 b.box(0,1.88,-2.42,4.46,1.8,.11,k.paint);
 for(let i=-8;i<=8;i++)b.box(i*.249,1.84,-2.35,.233,1.66,.032,i%2?k.paint:k.trim);
 for(const x of [-2.15,2.15])for(const z of [-2.37,-.09]){
  b.box(x,1.93,z,.15,1.94,.15,ivory);
  for(const h of [1.11,2.58])b.box(x,h,z,.195,.12,.195,gold);
  b.tube(x,2.22,z,x*.8,2.76,z,.047,.064,cedar);
 }
 // Sloped canvas roof with a scalloped edge on every stripe.
 for(let i=0;i<15;i++){
  const x=-2.4+.32*i,X=x+.32,col=i%2?ivory:k.trim;
  b.panel([x,2.79,.28],[x,3.35,-1.12],[X,3.35,-1.12],[X,2.79,.28],col);
  b.panel([x,3.35,-1.12],[x,2.79,-2.65],[X,2.79,-2.65],[X,3.35,-1.12],col);
  b.box(x+.16,2.733,.27,.32,.13,.038,col);
  for(let j=0;j<6;j++){
   const p=m=>[x+.16+.16*Math.cos(m*Math.PI/6),2.67-.122*Math.sin(m*Math.PI/6),.276];
   b.tri([x+.16,2.67,.276],p(j),p(j+1),col)
  }
  ball(lit,x+.16,2.686,.31,.033,0xffed97,5)
 }
 b.box(0,3.18,.253,4.12,.82,.18,navy);
 b.box(0,3.62,.26,4.16,.064,.215,gold);
 for(const x of [-2,2])for(const y of [2.93,3.18,3.43])ball(lit,x,y,.365,.038,pale,5);
 games(b,k);sign(group,k);
 const booth=b.mesh(group);booth.castShadow=true;booth.receiveShadow=true;
 lit.mesh(group,true);
 return group
}
export function fairground(scene){
 const stalls=kiosks.map(k=>build(scene,k));
 return {update(dt,t,me){for(let i=0;i<stalls.length;i++){
  const k=kiosks[i];stalls[i].visible=me.z>6&&Math.abs(me.x-k.x)<56
 }},dispose(){/* Shared scene cleanup releases merged meshes and canvas maps. */}}
}
