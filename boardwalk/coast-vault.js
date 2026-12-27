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
function doorFace(b){
 // Relative to the hinge on the right. Raised knurling and heavy radial
 // locking dogs remain visible in profile during the opening stroke.
 const x=-1.528;
 for(const [z,h,r,R,m] of [[-.217,.23,1.548,1.566,steel],[.014,.079,1.561,1.483,rim],
  [.094,.03,1.436,1.428,navy],[.123,.053,1.33,1.319,honey],[.173,.032,1.236,1.216,steel],
  [.204,.015,.996,.986,blue],[.219,.043,.793,.774,bronze],[.26,.029,.701,.701,dark]])
  circle(b,x,0,z,h,r,R,m,48);
 b.torus(x,0,.221,1.16,.043,gold,0,0,0,44);
 b.torus(x,0,.227,.902,.03,rim,0,0,0,40);
 for(let i=0;i<24;i++){
  const a=tau*i/24,c=cos(a),s=sin(a);
  b.repeat('Vault • machined bolts',x+1.38*s,1.38*c,.127,0,bolt);
  if(!(i%3)){
   b.box(x+1.142*s,1.142*c,.239,.176,.514,.109,bronze,0,0,-a);
   b.box(x+1.138*s,1.138*c,.302,.128,.382,.078,gold,0,0,-a);
   b.box(x+1.247*s,1.247*c,.351,.087,.064,.047,rim,0,0,-a)
  }
 }
 for(let i=0;i<60;i++){
  const a=tau*i/60,h=i%5?.069:.134;
  b.box(x+.823*sin(a),.823*cos(a),.26,.023,h,.022,i%5?rim:gold,0,0,-a)
 }
}
function wheelFace(b){
 b.torus(0,0,.017,.637,.066,gold,0,0,0,32);
 b.torus(0,0,.023,.568,.028,rim,0,0,0,28);
 for(let i=0;i<6;i++){
  const a=i*tau/6,s=sin(a),c=cos(a);
  b.tube(.12*s,.12*c,0,.716*s,.716*c,0,.069,.046,honey,8);
  b.tube(.713*s,.713*c,0,.795*s,.795*c,0,.079,.072,gold,8);
  b.ball(.807*s,.807*c,0,.08,.08,.082,rim,7)
 }
 circle(b,0,0,-.274,.344,.232,.225,dark,18);
 circle(b,0,0,.072,.085,.246,.207,gold,18);
 circle(b,0,0,.158,.032,.149,.132,light,18)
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
 const door=part('Vault • laminated door',doorFace,body,1.528,0,.549);
 const wheel=part('Vault • capstan',wheelFace,door,-1.528,0,.456);
 const halo=part('Vault • running lights',chase,stage,0,axis,.349);
 return {stage,body,door,wheel,halo}
}
