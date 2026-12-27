import {coastalKit} from './coast-kit.js';
import {courses} from './courses518.js';

// The rental departs the sheltered slip broadside. From its turn into
// open water there are six paired stations on two straight lines. The
// orange course gates alone mark the race, well beyond the last pair.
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
 const gate=color==='orange',m=gate?'paint:#ff7929':color==='red'?'paint:#ee3330':'paint:#18d576';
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
 },gate?1.08:1)
}
export function jetCourse(scene,signal){
 const kit=scene[Symbol.for('boardwalk.shoreKit')]||coastalKit(scene,signal);
 const b=kit.build('Marina • race channel'),gates=courses.ski.gates,line=5;
 b.caster(false);
 for(const {red,green} of channelPairs()){
  mark(b,...red,'red');mark(b,...green,'green')
 }
 for(let i=1;i<gates.length;i++){
  const n=gates.length,[x,z]=gates[i],[X,Z]=gates[(i+1)%n];
  const [p,q]=gates[i-1],l=Math.hypot(X-p,Z-q);
  for(const side of [-1,1])mark(b,x+side*(Z-q)*line/l,z-side*(X-p)*line/l,'orange')
 }
 const [x,z]=gates[0],h=3.7;
 for(const s of [-1,1]){
  const a=z+line*s;
  b.tube(x,-.42,a,x,h+.75,a,.113,.089,ink);
  b.tube(x,-.25,a,x,.44,a,.393,.274,'paint:#ff782b');
  b.tube(x,.44,a,x,.53,a,.274,.257,cream);
  b.tube(x,h+.728,a,x,h+.886,a,.113,.078,'glow:#ffde93')
 }
 for(let i=0;i<20;i++)for(let j=0;j<2;j++)
  b.box(x,h+.32*j,z-line+line*(i+.5)/10,.07,.32,line/10,(i+j)%2?ink:cream);
 return b.finish()
}
