import {bindHead24} from './nameplates24.js';
import {pierY} from './promenade-layout.js';
import {market149 as supplyArc} from './layout.js?v=0728212e06';
// Pier Supply · local +Z faces the promenade, local X runs along the counter.
// The trading post and stock are in coast-counters. Pip and his animation
// stay here so removing the actor never disposes the shared scenery atlas.
import * as T from './three.js?v=18a1fb25';
import {batch} from './tackle.js?v=2612271115';

const navy=0x0d3244,teal=0x107672,gold=0xffbd44,
 red=0xed5140,white=0xffffff,
 grey=0xa8bdcb,dark=0x132233,orange=0xf58423,yellow=0xffce48,pi=Math.PI;

// Lathe a low-poly ellipsoid directly into the parent batch.
function oval(b,x,y,z,rx,ry,rz,col,n=10,rings=6){
 const p=(i,j)=>{
  const t=i*pi/rings,a=2*pi*j/n;
  return [x+rx*Math.sin(t)*Math.sin(a),y+ry*Math.cos(t),z+rz*Math.sin(t)*Math.cos(a)]
 };
 for(let i=0;i<rings;i++)for(let j=0;j<n;j++){
  const a=p(i,j),c=p(i+1,j),d=p(i+1,j+1),e=p(i,j+1);
  if(!i)b.tri(a,c,d,col);else if(i===rings-1)b.tri(a,c,e,col);else b.panel(a,c,d,e,col)
 }
}
function badge(b,x,y,z,r,c){
 for(let j=0;j<10;j++){
  const at=i=>[x+Math.sin(i*pi/5)*r*(i%2?.45:1),y+Math.cos(i*pi/5)*r*(i%2?.45:1),z];
  b.tri([x,y,z],at(j),at(j+1),c)
 }
}
export function supply(scene){
 const root=new T.Group();root.name='Pier Supply';root.position.set(supplyArc.x,pierY,supplyArc.z);root.rotation.y=supplyArc.yaw;scene.add(root);
 const pip=new T.Group();pip.name='Pip the gull';pip.position.set(0,1.036,-.486);root.add(pip);
 const feet=batch();
 for(const k of [-1,1]){
  feet.tube(.137*k,.044,-.016,.133*k,.272,-.016,.035,.04,orange);
  oval(feet,.139*k,.043,.066,.091,.045,.13,orange);
  for(const i of [-1,0,1])oval(feet,.139*k+i*.069,.039,.134,.046,.036,.081,yellow,7,4)
 }
 feet.mesh(pip);
 const body=new T.Group(),head=new T.Group();pip.add(body);body.add(head);
 bindHead24(scene,'pip',out=>head.localToWorld(out.set(0,.47,0)));
 const chest=batch();
 oval(chest,0,.432,0,.357,.337,.303,white,14,9);
 oval(chest,0,.365,.038,.354,.257,.285,0x129696,14,8);
 chest.box(0,.353,.316,.235,.163,.019,teal);
 chest.box(0,.433,.329,.251,.031,.019,gold);
 badge(chest,0,.342,.333,.042,gold);
 oval(chest,0,.682,0,.3,.092,.255,red,14,6);
 oval(chest,-.098,.647,.223,.092,.07,.056,red);
 chest.tri([-.13,.647,.239],[-.21,.51,.244],[-.03,.57,.305],red);
 chest.mesh(body);
 const wing=[];
 for(const k of [-1,1]){
  const side=batch();
  oval(side,k*.122,-.126,0,.16,.216,.127,grey,9,7);
  for(let i=0;i<3;i++){
   const u=.074*(i+1),h=.314+.038*i;
   oval(side,k*u,-h,0,.051,.141,.083,i===2?navy:0x628294,9,6);
   oval(side,k*u,-h+.014,.044,.054,.088,.055,i===2?grey:white,8,5)
  }
  const m=side.mesh(body);m.position.set(k*.263,.576,.038);m.name=k<0?'Wing':'Waving wing';wing.push(m)
 }
 const face=batch();
 oval(face,0,0,0,.387,.341,.338,white,16,11);
 // Round cheeks, navy pupils and reflected light.
 for(const k of [-1,1]){
  oval(face,k*.185,.025,.292,.057,.074,.041,dark,9,7);
  oval(face,k*.185-.013,.051,.327,.016,.019,.012,white,7,5);
  oval(face,k*.24,-.05,.251,.06,.031,.022,0xffb89f,8,5);
 }
 oval(face,0,-.059,.367,.164,.066,.177,yellow,13,7);
 oval(face,0,-.071,.48,.109,.057,.079,gold);
 for(const k of [-1,1])oval(face,.069*k,-.024,.454,.015,.014,.015,0xd06d28,6,4);
 // Skipper cap with brass trim and a centered star.
 oval(face,0,.275,-.03,.365,.187,.344,navy,14,8);
 oval(face,0,.22,.199,.337,.042,.22,0x174962,14,5);
 face.tube(0,.24,-.006,0,.275,-.006,.354,.36,gold,18);
 oval(face,0,.324,.298,.074,.079,.031,gold);
 badge(face,0,.324,.333,.061,navy);
 oval(face,0,.462,-.03,.048,.029,.047,gold);
 face.mesh(head);
 const lower=batch();oval(lower,0,.005,.116,.133,.052,.125,orange,11,6);
 const jaw=lower.mesh(head);jaw.name='Talking';jaw.position.set(0,-.127,.278);
 const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let speech=10,age=0,near=false,disposed=false;
 function tick(t=0,dt=0,active=false,talk=active&&!near){
  if(disposed)return;
  if(active&&!near)age=0;
  near=!!active;age+=Math.min(.1,Math.max(0,dt));
  speech=talk?0:speech+dt;
  const greet=speech<5.78,phase=near?age%5.2:t%7.4;
  const wave=phase<2.4?Math.min(1,phase*3,(2.4-phase)*2.7):0;
  const bob=calm?0:.019*Math.sin(3.25*t);
  body.position.y=bob;
  head.position.set(0,.904+.41*bob,0);
  head.rotation.y=calm?0:(near?.086:.235)*Math.sin(t*1.83);
  head.rotation.z=calm?0:.054*Math.sin(t*1.5);
  head.rotation.x=calm?0:.04+.036*Math.sin(t*3.25);
  jaw.rotation.x=greet?.108+.34*Math.abs(Math.sin(12*speech)):.01;
  wing[0].rotation.z=calm?-.16:-.16+.073*Math.sin(t*2.27);
  wing[1].rotation.z=calm?.16:.16+wave*(1.51+.36*Math.sin(8.3*phase))
 }
 tick(0,0,false);
 return {tick,dispose(){
  if(disposed)return;disposed=true;scene.remove(root);
  root.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()})
 }}
}

