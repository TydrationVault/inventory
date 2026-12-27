import {floatInstances} from './sea-motion.js';
import {jumps,lip,heave,courseEdges,halfLane} from './jet-course-layout.js';
import {coastalKit} from './coast-kit.js';
import {courses} from './courses518.js';

// The rental departs the sheltered slip broadside. From its turn into
// open water there are six paired stations on two straight lines. The
// checkered arch is the only overhead span on the full offshore circuit.
export function channelPairs(points=courses.ski.entry){
 const [x,z]=points[2],[X,Z]=points[4],dx=X-x,dz=Z-z;
 const k=2.82/Math.hypot(dx,dz);
 return Array.from({length:6},(_,i)=>{
  const u=x+dx*i/5,v=z+dz*i/5;
  return {red:[u+dz*k,v-dx*k],green:[u-dz*k,v+dx*k]}
 })
}
const ink='paint:#112f46',cream='paint:#fff9dd',metal='metal:#426370';
function mark(b,x,z,color){
 const m=color==='red'?'paint:#ee3330':'paint:#18d576';
 b.repeat(color+' channel marks',x,0,z,0,p=>{
  const tube=(y,Y,r,R,c)=>p.tube(0,y,0,0,Y,0,r,R,c,8);
  tube(-.29,.058,.161,.347,ink);
  tube(.055,.169,.354,.354,m);
  tube(.165,.264,.354,.297,cream);
  tube(.262,.394,.296,.137,m);
  tube(.391,.92,.089,.077,m);
  tube(.721,.775,.09,.089,cream);
  tube(.907,.96,.168,.17,metal);
  tube(.96,1.036,.139,.138,'glow:#ffebaa');
  tube(1.035,1.235,.17,color==='red'?.036:.17,m)
 })
}
const amber='paint:#ff782b',aqua='glow:#3effeb',yellow='glow:#ffe59d';
function gate(p){
 const h=4.14,span=halfLane;
 for(const d of [-1,1]){
  const x=d*span;
  p.tube(x,-.39,0,x,.34,0,.55,.38,ink,10);
  p.tube(x,.27,0,x,.7,0,.39,.24,amber,10);
  p.tube(x,.46,0,x,.58,0,.36,.312,cream);
  p.tube(x,.67,0,x,h-.45,0,.142,.112,metal);
  for(let i=0;i<3;i++){
   const y=.77+i*(h-1.28)/3;
   p.tube(x,y,0,x,y+(h-1.28)*.27,0,.15,.15,i===1?yellow:aqua)
  }
  p.tube(x,h-.48,0,x-d*.54,h,0,.127,.11,amber);
  p.ball(x,h-.43,0,.175,.175,.175,yellow,8);
  for(const side of [-1,1])
   p.tube(x,1.81+side*.38,0,x-.46*d,1.81,0,.069,.073,yellow)
 }
 p.box(0,h,0,span*2-1.03,.155,.143,ink);
 p.box(0,h-.055,0,span*2-1.04,.073,.162,yellow);
 for(let i=0;i<30;i++)for(let j=0;j<2;j++)
  p.box((i-14.5)*.35,h+.246+.35*j,0,.35,.35,.073,(i+j)%2?ink:cream);
}
function jump(p){
 for(let i=0;i<15;i++){
  const a=5.3*i/15-2.65,b=a+5.3/15,r=Math.atan2(lip(b)-lip(a),b-a);
  p.box(0,(lip(a)+lip(b))/2-.071,(a+b)/2,4.26,.14,(b-a)/Math.cos(r)+.006,i%2?'paint:#118795':'paint:#13788b',-r);
 }
 for(const d of [-1,1]){
  const x=d*2.075;
  p.tube(x,-.08,-2.27,x,-.08,2.38,.255,.287,ink,10);
  for(const u of [-1.7,0,1.75]){
   p.tube(x,-.08,u,x,-.08,u+.18,.291,.291,amber);
   p.tube(x,.02,u,x,lip(u),u,.066,.066,metal)
  }
  for(let i=0;i<5;i++){
   const a=i*1.06-2.65,b=a+1.06;
   p.tube(x,lip(a)+.03,a,x,lip(b)+.03,b,.061,.061,i%2?cream:yellow)
  }
  for(const a of [-.8,.39,1.58]){
   const q=(x,z)=>[x,lip(z)+.026,z];
   p.quad(q(0,a+.75),q(1.44*d,a),q(1.44*d,a-.34),q(0,a+.41),yellow)
  }
 }
 p.box(0,lip(2.65)-.37,2.6,4.18,.71,.106,ink);
 p.box(0,lip(2.65)-.08,2.67,4.23,.12,.048,amber)
}
export function jetCourse(scene,signal){
 const kit=scene[Symbol.for('boardwalk.shoreKit')]||coastalKit(scene,signal);
 const b=kit.build('Marina • race channel'),gates=courses.ski.gates,pairs=channelPairs();
 b.caster(false);
 for(const {red,green} of pairs){
  mark(b,...red,'red');mark(b,...green,'green')
 }
 const [left,right]=courseEdges();
 function boundary(p,warm){
  const color=warm?'paint:#ff4820':'paint:#00c2a1';
  const ring=warm?'glow:#ff5215':'glow:#03ffe0';
  const tube=(y,Y,r,R,m)=>p.tube(0,y,0,0,Y,0,r,R,m,10);
  tube(-.19,.143,.344,.427,ink);
  tube(.14,.241,.43,.425,ring);
  tube(.24,.47,.42,.339,color);
  tube(.47,.55,.339,.313,cream);
  tube(.55,.71,.313,.195,color);
  tube(.71,.79,.212,.204,metal);
  tube(.79,1.13,.174,.174,ring);
  tube(1.13,1.184,.188,.182,ink);
  p.ball(0,1.201,0,.139,.115,.139,ring,7)
 }
 for(const [x,z] of left)b.repeat('Port • coral',x,0,z,0,p=>boundary(p,true));
 for(const [x,z] of right)b.repeat('Starboard • aqua',x,0,z,0,p=>boundary(p,false));
 const [x,z]=gates[0],[a,c]=gates.at(-1),[u,v]=gates[1],yaw=Math.atan2(u-a,v-c);
 b.repeat('Finish',x,0,z,yaw,gate);
 for(const {x,z,yaw} of jumps)b.repeat('Floating kickers',x,0,z,yaw,jump);
 const group=b.finish(),bob=(name,coords,gain)=>floatInstances(group.getObjectByName(name),coords,gain);
 const animate=[bob('red channel marks',pairs.map(p=>p.red),.87),bob('green channel marks',pairs.map(p=>p.green),.87),
  bob('Port • coral',left,.86),bob('Starboard • aqua',right,.86),bob('Finish',[[x,z,yaw]],.41)];
 // Share the coast atlas but tint only these two emissive batches.
 for(const [name,color] of [['Port • coral',0xff4b15],['Starboard • aqua',0x06ffd6]]){
  const batch=group.getObjectByName(name),m=batch.material.clone();
  m.emissive.setHex(color);m.emissiveIntensity=1.65;
  batch.material=m;signal.addEventListener('abort',()=>m.dispose(),{once:true})
 }
 const mat=group.getObjectByName('Floating kickers').instanceMatrix;
 group.userData.wave=t=>{
  for(const run of animate)run(t);
  for(let i=0;i<jumps.length;i++)mat.array[16*i+13]=heave(jumps[i].x,jumps[i].z,t);
  mat.needsUpdate=true
 };
 return group
}
