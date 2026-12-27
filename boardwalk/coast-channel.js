import {coastalKit} from './coast-kit.js';
import {courses} from './courses518.js';

const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);

// Round the approach corners in the same signed-off corridor used by the
// return timer and HUD. Each *pair* is sampled on a common perpendicular,
// so markers never cross the skier's line through a bend.
export function channelPairs(points=courses.ski.entry){
 const path=[points[0]];
 for(let i=1;i<points.length-1;i++){
  const a=points[i-1],c=points[i],d=points[i+1];
  const u=mix(c,a,Math.min(.47,5/distance(c,a)));
  const v=mix(c,d,Math.min(.47,5/distance(c,d)));
  for(let j=0;j<=14;j++){
   const f=j/14;
   path.push(mix(mix(u,c,f),mix(c,v,f),f))
  }
 }
 path.push(points[points.length-1]);
 const arc=[0];
 for(let i=1;i<path.length;i++)arc.push(arc[i-1]+distance(path[i-1],path[i]));
 function at(t){
  if(t<=0)return path[0];
  const i=arc.findIndex(s=>s>=t);
  return i<0?path[path.length-1]:mix(path[i-1],path[i],(t-arc[i-1])/(arc[i]-arc[i-1]))
 }
 const pairs=[];
 // The first buoys flank the ski in its slip. The final pair exits into
 // the two orange gate markers without hiding the chequered starting line.
 const last=arc[arc.length-1]-4.9,n=Math.ceil(last/4.64);
 for(let i=0;i<=n;i++){
  const t=i*last/n,[x,z]=at(t),a=at(t-1.78),d=at(t+1.78);
  const w=1.357+1.193*Math.max(0,Math.min(1,(t-4)/11,(last-t)/10));
  const k=w/distance(a,d),dx=(d[0]-a[0])*k,dz=(d[1]-a[1])*k;
  pairs.push({red:[x+dz,z-dx],green:[x-dz,z+dx]})
 }
 return pairs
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
