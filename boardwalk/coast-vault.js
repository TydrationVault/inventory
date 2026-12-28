// A bank vault on a four-tier apron. The bearing centre faces the
// walkway and stays fixed when the featured player or camera changes.
import * as T from './three.js?v=18a1fb25';
const tau=2*Math.PI,both=[-1,1],cos=Math.cos,sin=Math.sin;
const navy='paint:#132f52',blue='paint:#245d79',dark='metal:#182739',steel='metal:#708da0',
 rim='metal:#d4e7e3',gold='metal:#ffc357',honey='metal:#f1923c',bronze='metal:#995728',
 aqua='glass:#65faff',pink='glass:#fc56c1',light='glow:#ffe7a6';
export const axis=2.514;
function circle(b,x,y,z,h,r,R,m,n=44){
 b.tube(x,y,z,x,y,z+h,r,R,m,n)
}
function bolt(p){
 circle(p,0,0,0,.045,.055,.054,dark,6);
 circle(p,0,0,.045,.018,.041,.038,rim,6);
 p.box(0,0,.064,.054,.009,.006,steel)
}
function footing(b){
 const side=3.68,depth=3.61;
 const point=(a,r,y)=>[r*side*sin(a),y,-1.54+r*depth*cos(a)];
 // Separate risers, bronze nosings and striped stone treads. The outer
 // semicircle matches the stage solid used by movement and the camera.
 for(let j=0;j<4;j++){
  const r=1-j*.064,y=j*.18;
  for(let i=0;i<48;i++){
   const a=(i/48-.5)*Math.PI,c=a+Math.PI/48;
   const wall=(Y,H,R,S,m)=>b.quad(point(a,R,y+Y),point(c,R,y+Y),point(c,S,y+H),point(a,S,y+H),m);
   wall(.002,.128,r,r,j%2?navy:blue);
   wall(.126,.156,r,r-.003,gold);
   wall(.156,.18,r-.003,r-.013,bronze);
   wall(.18,.18,r-.013,j<3?r-.067:.013,i%2?'stone:#87a7a9':'stone:#9bb9bc');
   if(!(i%2)&&j%2){
    const m=(a+c)/2;
    b.repeat('Vault • riser lights',...point(m,r,.074+y),m,p=>{
     circle(p,0,0,-.067,.112,.042,.04,gold,7);
     circle(p,0,0,.046,.018,.029,.029,light,7)
    })
   }
  }
  b.box(0,y+.092,-1.575,r*7.334,.183,.071,dark)
 }
 b.box(0,.359,-1.644,6.94,.714,.097,navy)
}
function fins(b){
 for(const side of both){
  // Receding stepped wings, folded art-deco ribs and copper sill caps.
  for(let j=0;j<4;j++){
   const x=side*(2.128+.319*j),top=4.424-.562*j,z=.023-.292*j;
   b.caster(true);b.box(x,(top+.329)/2,z-.39,.367,top-.329,.782,j%2?navy:blue);b.caster(false);
   b.box(x,top,z-.372,.422,.157,.835,gold);
   b.box(x,top-.166,z-.363,.382,.119,.851,dark);
   b.box(x,(top+.639)/2,z+.022,.172,top-.998,.087,bronze);
   b.box(x,(top+.571)/2,z+.068,.05,top-1.13,.032,j%2?pink:aqua);
   for(const h of [.673,.962,top-.482])b.box(x,h,z+.04,.282,.044,.117,gold)
  }
  // Fluted column and cut keystone under the upper marquee.
  const x=2.643*side;
  b.box(x,3.04,-.96,.429,4.772,.416,steel);
  for(const j of [-1,0,1])b.box(x+j*.117,2.96,-.736,.06,4.282,.101,j?dark:gold);
  for(const [y,w,m] of [[.847,.638,dark],[1.024,.58,gold],[4.412,.529,bronze],[4.656,.626,gold],[4.826,.715,blue],[5.09,.81,dark]])
   b.box(x,y,-.957,w,.17,.592,m)
 }
 b.caster(true);
 b.box(0,5.867,-.464,6.12,1.013,1.282,navy);
 b.caster(false);
 for(const y of [5.395,6.336])b.box(0,y,-.448,6.255,.108,1.373,gold);
 for(const side of both){
  b.box(side*3.027,5.864,-.439,.213,1.023,1.371,bronze);
  for(let j=0;j<3;j++)b.box(side*(2.923-.12*j),5.859,.221,.053,.793-j*.157,.079,gold);
  for(let j=0;j<6;j++)circle(b,side*3.021,5.492+j*.15,.192,.131,.038,.029,light,7)
 }
 // Recessed backing for the dynamic live/opening status.
 b.box(0,5.081,-.027,4.467,.699,.634,navy);
 for(const s of both)b.box(0,5.081+s*.351,.287,4.517,.048,.084,bronze)
}
function shell(b){
 b.caster(true);circle(b,0,axis,-1.603,1.326,2.001,2.081,navy,54);b.caster(false);
 for(const [z,h,r,R,m] of [[-.323,.178,2.11,2.067,bronze],[-.146,.142,2.06,2.06,gold],
  [-.006,.086,2.029,1.974,dark],[.079,.077,1.952,1.923,steel],[.161,.05,1.882,1.891,gold],
  [.217,.03,1.805,1.805,dark],[.248,.029,1.569,1.56,blue],[.275,.02,1.368,1.362,dark]])
  circle(b,0,axis,z,h,r,R,m,54);
 // Three protected tubes behind the moving combination ring.
 for(const [j,r] of [1.813,1.976,2.119].entries()){
  for(let i=0;i<34;i++){
   const point=k=>[sin(k)*r,axis+cos(k)*r,.264-.072*j];
   const a=(i/34-.5)*3.927;
   b.tube(...point(a),...point(a+3.927/34),.044,.044,[gold,aqua,pink][j],6)
  }
 }
 for(const side of both){
  for(let i=0;i<3;i++){
   const x=side*(1.749+i*.147);
   b.box(x,1.285,.149,.114,1.238,.167,bronze);
   b.box(x,1.285,.246,.055,1.243,.045,[gold,aqua,pink][i])
  }
  for(const y of [axis-.839,axis+.839]){
   const x=side*1.492;
   b.box(x,y,.31,.317,.531,.486,dark);
   for(const h of [-.149,0,.149])b.tube(x,y+h-.061,.57,x,y+h+.063,.57,.134,.134,h?gold:steel,10)
  }
 }
 // Radiating fan on the chamber wall revealed by the articulated door.
 for(let j=0;j<28;j++){
  const a=tau*j/28;
  b.box(.961*sin(a),axis+.961*cos(a),.299,.067,.711,.012,j%2?blue:steel,0,0,-a)
 }
}
const pinX=1.528,lockRing='Vault • sliding deadbolts';
const gunmetal='metal:#273e59',polished='metal:#f6ebcf',enamel='paint:#1d5788';
function lockingPin(p){
 // Built upright at the centre of its guide, with a polished plunger.
 p.tube(0,-.285,0,0,.212,0,.078,.078,rim,12);
 p.tube(0,.212,0,0,.251,0,.078,.061,steel,12);
 p.box(0,-.015,.046,.157,.219,.1,bronze);
 p.box(0,-.016,.102,.121,.189,.038,gold);
 circle(p,0,-.02,.121,.023,.041,.037,dark,6);
 p.box(0,-.02,.145,.044,.009,.005,polished)
}
function doorFace(b){
 const x=-pinX;
 // Thick steel door, with an actual recessed navy well. Each ring has a
 // wall and a chamfer, so the lip still catches light at grazing angles.
 for(const [z,h,r,R,m] of [[-.214,.036,1.418,1.531,steel],[-.178,.213,1.531,1.531,gunmetal],
  [.035,.06,1.531,1.452,rim],[.095,.026,1.451,1.412,bronze],[.121,.023,1.404,1.365,navy],
  [.144,.025,1.28,1.26,gunmetal],[.168,.02,1.053,1.025,enamel],[.188,.011,.98,.968,dark]])
  circle(b,x,0,z,h,r,R,m,64);
 for(const [r,z,d,m] of [[1.48,.096,.024,gold],[1.29,.15,.026,rim],[1.064,.19,.047,bronze],
    [1.023,.223,.03,polished],[.963,.205,.013,aqua],[.91,.193,.016,steel],[.47,.199,.014,enamel]])
   b.torus(x,0,z,r,d,m,0,0,0,56);
 for(let i=0;i<24;i++){
  const a=tau*i/24+tau/48,c=cos(a),s=sin(a);
  b.repeat('Vault • machined bolts',x+1.374*s,1.374*c,.141,0,bolt)
 }
 for(let i=0;i<8;i++){
  const a=tau*(i+.5)/8,s=sin(a),c=cos(a);
  b.box(x+1.272*s,1.272*c,.195,.254,.429,.105,dark,0,0,-a);
  for(const r of [1.075,1.436]){
   b.box(x+r*s,r*c,.287,.241,.09,.192,steel,0,0,-a);
   b.box(x+r*s,r*c,.389,.216,.052,.031,polished,0,0,-a)
  }
  b.repeat(lockRing,x+1.315*s,1.315*c,.286,0,lockingPin)
 }
 for(let i=0;i<64;i++){
  const a=tau*i/64,h=i%4?.042:.082;
  b.box(x+.855*sin(a),.855*cos(a),.215,.018,h,.019,i%4?steel:gold,0,0,-a)
 }
 // Armoured rear, exposed only after the door clears the casing.
 circle(b,x,0,-0.2158,0.0064,1.334,1.365,dark,48);
 circle(b,x,0,-0.2182,0.0069,1.135,1.189,enamel,48);
 b.torus(x,0,-0.2176,1.216,0.0092,bronze,0,0,0,48);
 b.torus(x,0,-0.2187,1.091,0.0069,rim,0,0,0,48);
 for(let i=0;i<8;i++){
  const a=tau*(i+.5)/8,s=sin(a),c=cos(a);
  b.tube(x+.34*s,.34*c,-0.2225,x+1.026*s,1.026*c,-0.2225,0.0108,0.0097,steel,10);
  circle(b,x+.92*s,.92*c,-0.2327,0.0166,.093,.088,bronze,10);
  circle(b,x+.92*s,.92*c,-0.2351,0.0069,.069,.071,polished,6)
 }
 circle(b,x,0,-0.2291,0.013,.457,.493,bronze,32);
 circle(b,x,0,-0.235,0.0096,.318,.353,gunmetal,32);
 circle(b,x,0,-0.2396,0.0086,.173,.181,gold,8);
 // Spindle and bearing fixed to the door. The wheel turns on this axle.
 circle(b,x,0,.195,.066,.405,.351,bronze,36);
 circle(b,x,0,.261,.053,.342,.319,rim,36);
 circle(b,x,0,.314,.246,.197,.177,steel,24)
}
function wheelFace(b){
 // Restore the original safe's eight tapered brass spokes, octagonal
 // handrail and blue hub. The wheel is raised off the lockwork.
 const k=1.422,hub='glass:#4de7ff';
 for(let i=0;i<8;i++){
  const a=i*tau/8,s=sin(a),c=cos(a),u=sin(a+tau/8),v=cos(a+tau/8);
  b.tube(0,0,0,k*.558*s,k*.558*c,0,k*.042,k*.061,gold,14);
  b.tube(.465*k*s,.465*k*c,0,.465*k*u,.465*k*v,0,k*.047,k*.047,polished,12);
  b.tube(.522*k*s,.522*k*c,0,.555*k*s,.555*k*c,0,.094,.09,bronze,12);
  b.ball(.56*k*s,.56*k*c,0,.092,.092,.092,honey,10);
  circle(b,.465*k*s,.465*k*c,.031,.057,.065,.061,bronze,10);
  circle(b,.465*k*s,.465*k*c,.088,.024,.046,.038,gold,8)
 }
 circle(b,0,0,-.091*k,.186*k,k*.225,k*.207,bronze,32);
 circle(b,0,0,.095*k,.025*k,.207*k,.185*k,gold,32);
 circle(b,0,0,.12*k,.024*k,.155*k,.144*k,enamel,32);
 b.torus(0,0,.121*k,k*.159,.018,hub,0,0,0,32);
 circle(b,0,0,.145*k,.056,.116,.094,polished,8);
 circle(b,0,0,.145*k+.056,.018,.069,.063,gold,8)
}
function deadboltDrive(door){
 const pins=door.getObjectByName(lockRing),pose=new T.Group();
 let last=-1;
 const move=amount=>{
  if(amount===last)return;
  last=amount;
  for(let i=0;i<8;i++){
   const a=(i+.5)*tau/8,r=1.315-.193*amount;
   pose.position.set(-pinX+r*sin(a),r*cos(a),.286);pose.rotation.z=-a;
   pose.updateMatrix();pins.setMatrixAt(i,pose.matrix)
  }
  pins.instanceMatrix.needsUpdate=true
 };
 move(0);pins.computeBoundingSphere();return move
}
function chase(b){
 for(let i=0;i<36;i++){
  const a=tau*i/36;
  b.repeat('Vault • chaser pearls',1.702*sin(a),1.702*cos(a),0,0,p=>{
   circle(p,0,0,-.036,.079,.063,.06,bronze,6);
   circle(p,0,0,.043,.018,.047,.046,light,6)
  },i%6===0?1:.68)
 }
}
// The wall safe and both pier machines share the complete lock assembly,
// including the same pivot, eight moving deadbolts, spindle and capstan.
export function vaultLock(part,body,depth=.549){
 const door=part('Vault • laminated door',doorFace,body,pinX,0,depth);
 const wheel=part('Vault • capstan',wheelFace,door,-pinX,0,.594);
 return {door,wheel,retract:deadboltDrive(door)}
}
export function vaultMachine(kit,anchor,personal){
 const stage=new T.Group();stage.rotation.y=Math.PI;anchor.add(stage);
 stage.name=personal?'Private safe':'The Vault • bank';
 function part(name,make,parent,x=0,y=0,z=0){
  const p=anchor.position,b=kit.build(name,p.x,p.y,p.z);
  b.caster(false);make(b);
  const mesh=b.finish();parent.add(mesh);mesh.position.set(x,y,z);return mesh
 }
 part('Vault • stepped portal',b=>{
  if(personal){
   // Bring the private pedestal down to deck level. Its half-height
   // platform sits alongside the fixed tiers while preserving the sightline.
   for(const [y,h,r,R,m] of [[-.99,.155,2.12,2.14,navy],[-.835,.138,2.14,2.081,gold],
    [-.697,.49,2.074,1.894,blue],[-.207,.132,1.892,2.07,aqua],[-.075,.081,2.07,2.14,gold],
    [0,.667,2.14,1.917,navy]])b.tube(0,y,0,0,y+h,0,r,R,m,32);
   b.tube(0,.658,0,0,.736,0,1.988,1.941,gold,32)
   b.box(0,5.081,-.027,3.924,.842,.634,navy)
  }else{footing(b);fins(b)}
  shell(b)
 },stage);
 const body=new T.Group();body.position.y=axis;stage.add(body);
 const lock=vaultLock(part,body);
 const halo=part('Vault • running lights',chase,stage,0,axis,.349);
 return {stage,body,...lock,halo}
}
