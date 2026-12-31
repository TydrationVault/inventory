// Deterministic hull-space transfer shared by the room and spectator.
// The caller supplies the room’s collision oracle. Missing geometry never means water.
export const deckY=.595, walkSpeed=2.35, gravity=13.4, lift=7.35, stepEdge=-3.486;
const {abs,hypot,min,max,sin,cos}=Math;
const series=[[-2.91,1.19,.91],[-2.61,1.316,.922],[-1.64,1.382,.938],[-.42,1.414,.959],
 [.84,1.413,.982],[1.59,1.338,1.018],[2.19,1.194,1.052],[2.75,.956,1.106],
 [3.13,.714,1.143],[3.44,.395,1.164],[3.66,.026,1.175]];
const clamp=(x,a,b)=>min(b,max(a,x));
export const calm=b=>b&&[b.x,b.z,b.yaw,b.speed??0,b.lift??0].every(Number.isFinite)&&abs(b.speed||0)<=.8&&abs(b.lift||0)<=.01;
export function world(b,u,v){
 const c=cos(b.yaw),s=sin(b.yaw);
 return {x:b.x+c*u+s*v,z:b.z-s*u+c*v}
}
export function axes(b,x,z,yaw){
 const t=yaw+b.yaw,c=cos(t),s=sin(t);
 // World motion is (x cos yaw - z sin yaw, x sin yaw + z cos yaw).
 return {du:x*c-z*s,dv:x*s+z*c}
}
export function deckWidth(v){
 if(v<=-3.069)return .79;
 if(v>-.495&&v<1.145||v>-2.424&&v<-1.235||v< -2.55)return .249;
 return max(.18,1.06-.21*max(0,v-1.25)-.41*max(0,v-2.03))
}
export const onDeck=(u,v)=>Number.isFinite(u)&&Number.isFinite(v)&&v>=-3.2351&&v<=2.8891&&abs(u)<=deckWidth(v)+.001;
function gunwale(v){
 if(v< -2.91)return [1.112,.603];
 for(let n=1;n<series.length;n++){
  const [a,w,h]=series[n-1],[b,z,y]=series[n];
  if(v<=b){
   const q=clamp((v-a)/(b-a),0,1);
   return [w+(z-w)*q,v>=.75?h+(y-h)*q+.24:v>=-2.6&&v<=-1.48?1.126:h+(y-h)*q+.089]
  }
 }
 return [0,1.41]
}
function outside(u,v,pad=0){
 if(v<stepEdge-pad||v>3.66+pad)return true;
 // Expand near the tips too so a point just past the bow is not considered clear.
 const w=gunwale(clamp(v-pad,stepEdge,3.66))[0];
 return abs(u)>w+pad
}
function clearance(u,v){
 const a=abs(u),[w,rail]=gunwale(v);
 let y=deckY;
 if(a>=w-.158&&a<w+.13&&v<=3.66&&v>stepEdge)y=max(y,rail);
 if(a<.71&&v>3.032&&v<3.35)y=max(y,1.172);
 if(a<.2&&v>=3.47&&v<=3.77)y=max(y,1.414);
 if(a>.31&&a<1.23&&v< -2.575&&v> -3.05)y=max(y,1.18);
 if(u<-.81&&u>-1.12&&v< -2.955&&v> -3.75)y=max(y,1.355);
 if(a>.347&&a<1.23&&(v>-.42&&v<1.08||v>-2.35&&v<-1.43))y=max(y,1.46);
 return y
}
export const ladderReady=r=>r?.seat===-1&&onDeck(r.u,r.v)&&r.v<=-2.78&&abs(r.u)<=.7901;
export function walkOff(r,d){
 return r?.seat===-1&&onDeck(r.u,r.v)&&r.v<=-3.209&&abs(r.u)<.25&&d.dv<-.08&&abs(d.du)<-.44*d.dv
}
const hit=(y,h,vy)=>(vy+Math.sqrt(vy*vy+2*gravity*(y-h)))/gravity;
function point(plan,t){
 const {u,v,du,dv,vy,height}=plan;
 return {u:u+du*t,v:v+dv*t,y:height+(vy-.5*gravity*t)*t}
}
// Validate the complete outside segment. Sampling at under 4 cm prevents
// a distant valid endpoint authorizing a leap across a dock or a second hull.
export function safeSegment(b,plan,open){
 const T=plan.duration/1000-plan.prep,walk=plan.kind==='step'?plan.approach:0;
 if(!(T>0&&T<2&&typeof open==='function'))return false;
 const n=Math.ceil((T-walk)*max(1,hypot(plan.du,plan.dv))/.035);
 for(let i=0;i<=n;i++){
  const t=walk+(T-walk)*i/n,q=point(plan,t);
  if(!outside(q.u,q.v)&&i<n)continue;
  const p=world(b,q.u,q.v);
  if(!(p.z>62&&hypot(q.u,q.v)<=5.4&&open(p.x,p.z,b)))return false
 }
 return true
}
export function planArc(b,r,intent,open){
 if(r?.seat!==-1||!onDeck(r.u,r.v)||!calm(b)||!intent||!Number.isFinite(intent.du)||!Number.isFinite(intent.dv))return null;
 const {u,v}=r,step=intent.kind==='step',n=hypot(intent.du,intent.dv);
 if(n>1.001||step&&!walkOff(r,intent))return null;
 // Shorten only the horizontal launch near the ends to remain inside the
 // rental room's existing 5.4 m release envelope. The vertical clip is unchanged.
 const projected=n?(u*intent.du+v*intent.dv)/n:0;
 const bound=Math.sqrt(projected*projected+5.38**2-u*u-v*v)-projected;
 const scale=step?walkSpeed/max(1,n):min(walkSpeed/max(1,n),bound/(hit(deckY,0,lift)*n||1));
 const du=intent.du*scale,dv=intent.dv*scale;
 const prep=step?0:n>.14/walkSpeed?.125:.16;
 const base={kind:step?'step':'jump',u,v,height:deckY,du,dv,vy:step?0:lift,prep,yaw:r.yaw||0};
 const travel=2*lift/gravity,down=point(base,travel);
 // A walk off the transom follows the 49 cm open platform before free fall.
 if(step){
  const approach=(stepEdge-v)/dv;
  if(approach>.67||abs(u+du*approach)>.59)return null;
  base.approach=approach;base.height=deckY-.5*gravity*approach**2;base.vy=gravity*approach
 }
 const waterT=step?base.approach+hit(deckY,0,0):hit(deckY,0,lift),wet=point(base,waterT);
 const wetTarget=outside(wet.u,wet.v,.33);
 const deckTarget=!step&&onDeck(down.u,down.v);
 let blocked=!deckTarget&&!wetTarget;
 if(!step&&!blocked){
  const total=deckTarget?travel:waterT,n=Math.ceil(total*100);
  for(let i=1;i<=n;i++){
   const p=point(base,total*i/n),top=clearance(p.u,p.v);
   if(top>deckY&&p.y<top+.035){blocked=true;break}
  }
 }
 const duration=1000*(prep+(deckTarget?travel:waterT));
 const plan={...base,duration,wet:!deckTarget};
 if(!blocked&&plan.wet&&!safeSegment(b,plan,open))blocked=true;
 // Blocked jumps land back at their exact takeoff spot. Never redirect to
 // an unrelated water candidate. Walking simply remains on the platform.
 if(blocked)return step?null:{...base,du:0,dv:0,wet:false,blocked:true,duration:1000*(prep+travel),end:{u,v}};
 const q=plan.wet?wet:down;
 return {...plan,end:{u:q.u,v:q.v}}
}
export function sampleArc(plan,elapsedMs){
 const ms=clamp(elapsedMs,0,plan.duration),t=max(0,ms/1000-plan.prep),p=point(plan,t);
 const step=plan.kind==='step',onStep=step&&t<plan.approach;
 if(onStep)p.y=deckY;
 const done=ms>=plan.duration;
 if(done){p.u=plan.end.u;p.v=plan.end.v;p.y=plan.wet?0:deckY}
 const vy=onStep?0:plan.vy-t*gravity;
 return {...p,done,walk:hypot(plan.du,plan.dv),air:{
  flying:!done&&!onStep,prep704:max(0,plan.prep-ms/1000),ready704:plan.prep,
  lift:max(0,p.y-(plan.wet?0:deckY)),v:vy,age:max(0,t-(plan.approach||0)),land:done?.055:0
 }}
}
