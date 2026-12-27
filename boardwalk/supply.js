import {market149 as supplyArc,trainer149 as petArc} from './layout.js?v=0728212e06';
// Pier Supply · local +Z faces the promenade, local X runs along the counter.
// All fixtures batch into a single draw per material. Pip's animated pieces
// rotate around actual joints, independently of camera or view distance.
import * as T from './three.js?v=18a1fb25';
import {batch,signInk,sign as plaque} from './tackle.js?v=2612271115';

const navy=0x0d3244,teal=0x107672,mint=0x40c4ad,sea=0x126568,gold=0xffbd44,
 ivory=0xfff5da,wood=0xad5c35,cedar=0xe29d5c,red=0xed5140,white=0xffffff,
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
function board(parent,label,w,h,x,y,z){
 const c=document.createElement('canvas');c.width=1024;c.height=Math.round(c.width*h/w);
 const g=c.getContext('2d'),W=c.width,H=c.height;
 const fill=g.createLinearGradient(0,0,0,H);fill.addColorStop(0,'#165267');fill.addColorStop(1,'#061f36');
 g.fillStyle=fill;g.fillRect(0,0,W,H);
 g.strokeStyle='#ffc65b';g.lineWidth=7;g.beginPath();if(g.roundRect)g.roundRect(6,6,W-12,H-12,18);else g.rect(6,6,W-12,H-12);g.stroke();
 g.lineWidth=2;g.strokeRect(17,17,W-34,H-34);
 for(const i of [70,W-70]){
  g.beginPath();
  for(let j=0;j<10;j++){
   const a=j*pi/5,R=j%2?15:34;g.lineTo(i+Math.sin(a)*R,H*.5-Math.cos(a)*R)
  }
  g.closePath();g.fillStyle='#ffc55b';g.fill()
 }
 g.textAlign='center';g.textBaseline='middle';
 g.font='900 '+Math.round(H*.66)+'px Georgia,serif';
 g.fillStyle='#b57124';g.fillText(label,W*.5,H*.55+6,W-243);
 g.fillStyle='#ffedb7';g.fillText(label,W*.5,H*.55,W-243);
 const m=new T.Mesh(new T.PlaneGeometry(w,h),signInk(c));
 m.position.set(x,y,z);parent.add(m)
}
function stock(b){
 // Boombox with twin woofers, brass knobs, handle and antenna.
 const x=-1.12,y=1.255,z=-.27;
 b.box(x,y,z,.737,.425,.29,navy);
 b.box(x,y,z+.15,.70,.39,.018,0x33898a);
 b.box(x,y+.31,z,.45,.04,.058,navy);
 for(const k of [-1,1]){
  b.box(x+.209*k,y+.26,z,.038,.13,.05,navy);
  b.box(x+.19*k,y-.225,z,.1,.06,.18,dark);
  for(const [r,o,col] of [[.132,.166,gold],[.113,.178,dark],[.081,.19,0x30516a],[.039,.199,navy]]){
   b.tube(x+.194*k,y,z+o,x+.194*k,y,z+o+.012,r,r,col,14)
  }
 }
 b.box(x,y,z+.18,.09,.13,.02,navy);
 for(let i=-1;i<=1;i++)b.box(x,y+i*.037,z+.2,.066,.018,.012,i?ivory:gold);
 b.tube(x-.26,y+.22,z-.08,x-.38,y+.57,z-.08,.018,.009,grey);
 for(let i=0;i<3;i++)b.tube(x+i*.08-.06,y+.204,z+.087,x+i*.08-.06,y+.243,z+.087,.028,.025,i===0?red:gold);
 // A little top hat and a gift parcel.
 b.tube(1.16,1.045,z,1.16,1.105,z,.34,.32,navy,16);
 b.tube(1.16,1.1,z,1.16,1.56,z,.211,.26,navy,16);
 b.tube(1.16,1.11,z,1.16,1.24,z,.226,.24,red,16);
 b.tube(1.16,1.528,z,1.16,1.559,z,.265,.267,gold,16);
 badge(b,1.16,1.178,z+.243,.07,yellow);
 for(const [u,v,c] of [[-.92,1.55,red],[-1.32,1.55,mint],[1.07,1.55,gold],[1.31,1.9,red]]){
  b.box(u,v+.166,-1.25,.328,.33,.32,c);
  b.box(u,v+.17,-1.25,.065,.34,.327,ivory);
  b.box(u,v+.309,-1.25,.347,.058,.34,ivory);
  for(const k of [-1,1])oval(b,u+.05*k,v+.366,-1.25,.055,.034,.038,gold,6,4)
 }
}
function booth(parent){
 const b=batch(),lit=batch();
 // Keep Pip and the stock in reach. Extend the back and awning to
 // the same 2.50 m depth as the fair stands.
 b.box(0,.47,-1.26,3.41,.93,2.41,teal);
 for(let i=-8;i<=8;i++)b.box(i*.196,.48,-.045,.182,.82,.07,i%2?0x1f887d:teal);
 b.box(0,.09,-1.25,3.48,.15,2.49,navy);
 b.box(0,.181,-1.25,3.5,.044,2.497,gold);
 b.box(0,.89,-1.25,3.5,.126,2.496,wood);
 b.box(0,.97,-1.25,3.55,.12,2.5,cedar);
 b.box(0,.909,-1.25,3.55,.033,2.5,gold);
 b.box(0,1.91,-2.445,3.42,1.78,.067,sea);
 for(let k=-7;k<=7;k++)b.box(k*.221,1.826,-2.4,.21,1.61,.05,teal);
 for(const k of [-1,1]){
  for(const v of [-2.39,-.124]){
   b.box(k*1.666,1.85,v,.121,1.765,.115,navy);
   for(const y of [1.1,2.41,2.54])b.box(k*1.666,y,v,.155,.074,.161,gold)
  }
  b.box(k*1.163,1.504,-1.687,1.018,.09,1.46,cedar);
  b.box(k*1.163,1.467,-.946,1.018,.042,.035,gold);
  b.tube(k*1.65,2.18,-.122,k*1.29,2.585,-.122,.036,.036,cedar);
  b.box(1.15*k,.515,-.006,.73,.035,.028,gold);
  badge(b,k*1.15,.52,.015,.148,gold);
 }
 // Striped wedge awning and individually scalloped valances.
 const N=11;
 for(let i=0;i<N;i++){
  const a=3.56*(i/N-.5),d=a+3.56/N,col=i%2?ivory:mint;
  b.panel([a,2.68,0],[d,2.68,0],[d,3.03,-1.22],[a,3.03,-1.22],col);
  b.panel([a,3.03,-1.22],[d,3.03,-1.22],[d,2.68,-2.5],[a,2.68,-2.5],col);
  const middle=(a+d)/2;
  for(let n=0;n<6;n++){
   const point=j=>[middle-(d-a)*.5*Math.cos(pi*j/6),2.57-.105*Math.sin(pi*j/6),-.002];
   b.tri([middle,2.57,-.002],point(n),point(n+1),col)
  }
  b.box(middle,2.625,-.039,d-a,.11,.078,col);
  oval(lit,middle,2.551,.014,.039,.039,.027,0xffdb7a,7,4)
 }
 for(const u of [-1.78,1.78])b.tri([u,2.68,0],[u,2.68,-2.5],[u,3.03,-1.22],ivory);
 for(const u of [-1.22,1.22])b.box(u,3.02,-.45,.087,.776,.085,navy);
 b.box(0,3.379,-.462,3.42,.652,.102,navy);
 b.box(0,.53,-.003,1.47,.465,.052,navy);
 board(parent,'PIER SUPPLY',3.38,.623,0,3.38,-.407);
 // Match the Ring Toss endcap from the pier approach.
 const side=new T.Group();side.position.set(-1.849,2.67,-1.24);side.rotation.y=pi/2;parent.add(side);
 b.box(-1.795,2.67,-1.24,.104,.54,2.32,navy);
 plaque(side,2.28,.51,0,0,-.01,'Pier Supply');
 board(parent,'PIP',1.426,.426,0,.53,.025);
 stock(b);
 b.mesh(parent);lit.mesh(parent,true)
}
export function supply(scene){
 const root=new T.Group();root.name='Pier Supply';root.position.set(supplyArc.x,2,supplyArc.z);root.rotation.y=supplyArc.yaw;scene.add(root);
 booth(root);
 const pip=new T.Group();pip.name='Pip the gull';pip.position.set(0,1.036,-.486);root.add(pip);
 const feet=batch();
 for(const k of [-1,1]){
  feet.tube(.137*k,.044,-.016,.133*k,.272,-.016,.035,.04,orange);
  oval(feet,.139*k,.043,.066,.091,.045,.13,orange);
  for(const i of [-1,0,1])oval(feet,.139*k+i*.069,.039,.134,.046,.036,.081,yellow,7,4)
 }
 feet.mesh(pip);
 const body=new T.Group(),head=new T.Group();pip.add(body);body.add(head);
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

