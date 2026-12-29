import {floatInstances} from './sea-motion.js';
import {jumps,lip,heave,courseEdges,halfLane} from './jet-course-layout.js';
import {coastalKit} from './coast-kit.js';
import {courses} from './courses518.js';

// Guide the rider out of the narrow slip before bending toward the
// checker. Put each pair on the tangent of the actual entry segment.
export function channelPairs(points=courses.ski.entry){
 const pairs=[];
 // The final segment already has race buoys leading into the arch.
 for(let i=1;i<points.length-2;i++){
  const [x,z]=points[i],[X,Z]=points[i+1],dx=X-x,dz=Z-z;
  const len=Math.hypot(dx,dz),k=halfLane/len;
  const u=x+dx*.48,v=z+dz*.48;
  pairs.push({red:[u+dz*k,v-dx*k],green:[u-dz*k,v+dx*k]})
 }
 return pairs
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
 const h=4.14,span=halfLane+.32;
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
 const tile=(span*2-1.03)/26;
 for(let i=0;i<26;i++)for(let j=0;j<2;j++)
  p.box((i-12.5)*tile,h+.246+.35*j,0,tile,.35,.073,(i+j)%2?ink:cream);
}
function jump(p,j){
 const {width,half:h,big}=j,curve=u=>lip(u,j),n=big?28:15;
 for(let i=0;i<n;i++){
  const a=2*h*i/n-h,b=a+2*h/n,r=Math.atan2(curve(b)-curve(a),b-a);
  const tint=big?(i%2?'paint:#a54323':'paint:#be5527'):(i%2?'paint:#118795':'paint:#13788b');
  p.box(0,(curve(a)+curve(b))/2-.071,(a+b)/2,2*width,.14,(b-a)/Math.cos(r)+.006,tint,-r)
 }
 const count=big?8:5;
 for(const d of [-1,1]){
  const x=d*(width-.055);
  p.tube(x,-.08,-h+.38,x,-.08,h-.27,.255,.287,ink,10);
  for(let i=0;i<count;i++){
   const a=h*(2*i/count-1),b=a+2*h/count;
   p.tube(x,curve(a)+.03,a,x,curve(b)+.03,b,.061,.061,i%2?cream:yellow);
   if(i===0)continue;
   p.tube(x,-.08,a,x,-.08,a+.18,.291,.291,amber);
   p.tube(x,.02,a,x,curve(a),a,.066,.066,metal);
   if(big&&i>=3)p.tube(x,curve(a)-.07,a,x,.01,b,.056,.056,metal)
  }
  for(let i=0;i<(big?6:3);i++){
   const a=h-1.07-i*(big?1.35:1.19);
   const q=(x,z)=>[x,curve(z)+.033,z];
   p.quad(q(0,a+.75),q(.68*width*d,a),q(.68*width*d,a-.34),q(0,a+.41),big?aqua:yellow)
  }
 }
 p.box(0,curve(h)*.5,h-.05,2*width-.08,curve(h)+.03,.106,ink);
 p.box(0,curve(h)-.08,h+.02,2*width-.03,.12,.048,amber)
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
 const ramps=[['Floating kickers',jumps.filter(j=>!j.big)],['Offshore jump',jumps.filter(j=>j.big)]];
 for(const [name,list] of ramps)for(const j of list)b.repeat(name,j.x,0,j.z,j.yaw,p=>jump(p,j));
 // Skim the surface just before the turns. Each double arrow follows
 // the outgoing leg rather than pointing back toward the last gate.
 const turns=[];
 for(let i=1;i<gates.length;i++){
  const [x,z]=gates[i],[u,v]=gates[(i+1)%gates.length],yaw=Math.atan2(u-x,v-z);
  turns.push([x,z,yaw]);
  b.repeat('Sailing line',x,0,z,yaw,p=>{
   for(const j of [-.64,.64])for(const side of [-1,1]){
    const q=(a,h,d)=>[side*a,h,j+d];
    const arrow=[q(0,.68,.72),q(1.45,.30,-.1),q(1.45,.30,-.55),q(0,.68,.27)];
    p.quad(...(side>0?arrow:arrow.reverse()),yellow)
   }
  })
 }
 const group=b.finish(),bob=(name,coords,gain)=>floatInstances(group.getObjectByName(name),coords,gain);
 const animate=[bob('Sailing line',turns,.96),bob('red channel marks',pairs.map(p=>p.red),.87),bob('green channel marks',pairs.map(p=>p.green),.87),
  bob('Port • coral',left,.86),bob('Starboard • aqua',right,.86),bob('Finish',[[x,z,yaw]],.41)];
 // Share the coast atlas but tint only these two emissive batches.
 for(const [name,color] of [['Port • coral',0xff4b15],['Starboard • aqua',0x06ffd6]]){
  const batch=group.getObjectByName(name),m=batch.material.clone();
  m.emissive.setHex(color);m.emissiveIntensity=1.65;
  batch.material=m;signal.addEventListener('abort',()=>m.dispose(),{once:true})
 }
 const courseSigns=group.getObjectByName('Sailing line'),lit=courseSigns.material.clone();
 lit.emissive.setHex(0xffbb38);lit.emissiveIntensity=1.14;lit.side=2;
 courseSigns.material=lit;courseSigns.castShadow=false;
 signal.addEventListener('abort',()=>lit.dispose(),{once:true});
 const moving=ramps.map(([name,list])=>[group.getObjectByName(name).instanceMatrix,list]);
 group.userData.wave=t=>{
  for(const run of animate)run(t);
  for(const [mat,list] of moving){
   for(let i=0;i<list.length;i++)mat.array[16*i+13]=heave(list[i].x,list[i].z,t);
   mat.needsUpdate=true
  }
 };
 return group
}
