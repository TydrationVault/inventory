// The exact same course is used by the renderer, the fixed-step runner and
// authoritative replay. No rendering code or local clocks belong here.
export const WATER=1.30;
export const HZ=120;
export const RATES=Object.freeze([.72,1,1.18,1.48]);
export const FEES=Object.freeze([10,25,50,100]);
export const REWARDS=Object.freeze([50,125,250,500]);
export const LIMITS=Object.freeze([180,120,79,49]);
export const GATE=Object.freeze({x:100,z:30.2,y:.027});
export const START=Object.freeze({x:110,y:9.5,z:30.2,yaw:0});
const {min,max,hypot,sin,cos,PI,abs,sqrt}=Math;
const clamp=(v,l,h)=>max(l,min(h,v));
const pads=[],stages=[];
function pad(kind,x,z,y,w,d=w,more={}){
 const rx=kind==='blade'?hypot(w,d)*.5:w*.5;
 const rz=kind==='blade'?rx:d*.5+(kind==='shuttle'?1.65:0);
 const p={i:pads.length,kind,x,z,y,w,d,rx:rx+.08,rz:rz+.08,...more};
 pads.push(p);return p
}
function hub(x,z,y,yaw,size=3.6){
 return pad('hub',x,z,y,size,size,{yaw})
}
function stage(name){
 const p=pads[pads.length-1];
 p.stage=stages.length+1;
 stages.push({name,x:p.x,y:p.y,z:p.z,pad:p.i})
}
// Three separated lanes run through an 80 × 52 m basin. Keep the inner
// lanes clear of the outer walls even at full shuttle/sweeper extension.
const inner=12.44,center=27.4,outer=42.4;
hub(START.x,START.z,START.y,START.yaw,4);
for(let j=0;j<3;j++){
 pad('piston',j===1?109.31:110.95,25.22-4.32*j,9.23,2.12,2.12,{phase:2.45*j,round:true})
}
hub(110.6,inner,9.28,PI/2,4);
stage('Piston Steps');
for(let j=0;j<4;j++)pad('ball',116.75+6*j,inner,9.48,3.78,3.78,{phase:1.42*j,round:true});
hub(141.06,inner,9.22,PI/2,4);
stage('Crimson Bounce');
for(let j=0;j<2;j++)pad('turn',146.4+5.45*j,inner,9.28,4.04,4.04,{omega:j?-2.1:2.1,round:true,clear:j?-1:1});
stage('Rip Current');
pad('spring',156.74,inner,9.22,3.28,2.7);
hub(164.95,inner,9.68,PI,4);
stage('Launch Bay');
pad('sweep',164.95,19.84,9.41,7.35,7.35,{round:true});
hub(164.95,center,9.42,-PI/2,4.5);
stage('Sweep Shift');
pad('wall',156.85,center,9.42,11.73,2.04);
stage('Fist Bump');
pad('beam',144.24,center,9.31,12.59,1.38);
stage('Wrecking Crew');
for(let j=0;j<3;j++)pad('roller',135.23-4.275*j,center,9.58+.29*j,2.44,2.24,{omega:j===1?3.43:-3.43});
hub(121.875,center,10.18,PI,3.96);
stage('Log Jam');
pad('slide',121.875,34.9,9.16,2.22,11.06);
hub(121.875,outer,8.14,PI/2,3.96);
stage('Slipstream');
for(let j=0;j<3;j++)pad('shuttle',127.25+5.41*j,outer,8.55+.37*j,2.66,2.24,{phase:1.88*j});
stage('Switchback');
for(let j=0;j<2;j++)pad('blade',143.56+5.69*j,outer,9.39,4.12,1.65,{omega:j?-3.1:3.1,phase:j*1.35});
stage('Barrel Roll');
pad('sweep',157.275,outer,9.21,8.61,8.61,{round:true});
stage('Double Trouble');
pad('finish',166.15,outer,9.11,4.96,4.38);
export const PADS=pads,STAGES=stages;
// Both the artwork and collision solver use these fixture locations.
export function fanPose(p,s){
 return {x:p.x-s*(p.w*.5+.885),y:p.y+.66+s*.51,z:p.z-s*p.d*.25,radius:.832,front:.475,rear:.685}
}
const by=kind=>PADS.filter(p=>p.kind===kind);
const tag=(p,dx,dz,yaw,lift=1.85)=>[p.x+dx,p.y+lift,p.z+dz,yaw];
export const SIGN_PANELS=[
 tag(by('piston')[1],-3.47,0,PI/2),tag(by('ball')[1],2,-4.71,0),
 tag(by('turn')[0],2.46,-4.1,0),tag(by('spring')[0],0,-4.1,0),
 tag(by('sweep')[0],5.83,0,-PI/2),tag(by('wall')[0],0,2.54,PI,3.128),
 tag(by('beam')[0],0,3.632,PI,4.66),tag(by('roller')[1],0,-3.2,0,2.15),
 tag(by('slide')[0],-3.65,0,PI/2),tag(by('shuttle')[1],0,5.01,PI),
 tag(by('blade')[0],1.73,5.01,PI),tag(by('sweep')[1],0,5.12,PI)
];
export const COURSE_POSTS=[];
function supportPost(x,z,h,y=.12,d=.45){COURSE_POSTS.push([x,z,h,y,d])}
for(const p of PADS){
 const {x,z,y,w,d,kind}=p;
 switch(kind){
  case 'wall':case 'beam':
   for(const s of [-1,1])supportPost(x+s*(w/2-.72),z,y-.3);
   break;
  case 'slide':
   for(const s of [-1,1])supportPost(x,z+s*d*.37,y-.31-s*.755);
   break;
  case 'shuttle':
   for(const s of [-1,1])supportPost(x,z+s*1.92,y-1.1,.1,.25);
   break;
  case 'roller':
   for(const s of [-1,1])supportPost(x+s*.91,z,y-1.16,.01,.32);
   break;
  case 'ball':supportPost(x,z,y-w+.11,0,.66);break;
  case 'spring':supportPost(x,z,y-.54);break;
  case 'piston':supportPost(x,z,y-1.46,.06,.596);break;
  default:supportPost(x,z,y-.44,.09,kind==='sweep'?.91:.644)
 }
}
// Five by nine tiles on the finish platform. A touch on the green lip
// is safe, but only a grounded step onto the checks completes the run.
export const FINISH_TILE=.352;
export function onChecks(r){
 const p=pads[pads.length-1];
 return r.grounded&&r.support===p.i&&abs(r.x-p.x)<=2.5*FINISH_TILE&&
  abs(r.z-p.z)<=4.5*FINISH_TILE&&abs(r.y-p.y)<.001
}

// yaw is the direction of travel, measured from negative Z.
// Rotation around the renderer's Y axis has the opposite sign.
export function courseYaw(r){return r.lane}
// The replay seed is a time offset. Derive every change from that clock,
// never from a frame count or a stateful random source. The hash displaces
// both ends of each stroke, giving each step independent, uneven dwell times.
const strength=rate=>clamp((rate-RATES[0])/(1.36-RATES[0]),0,1);
function strokeAt(i,n){
 let h=Math.imul(n^Math.imul(i,0x2c1b3c6d),0x297a2d39);
 h=Math.imul(h^(h>>>16),0x45d9f3b);
 return .31*((h^(h>>>16))>>>0)/4294967296
}
function piston(t,p,d){
 const u=t+p.phase*.24,n=Math.floor(u/1.36),a=u-n*1.36;
 const rise=strokeAt(p.i,2*n),drop=.68+strokeAt(p.i,2*n+1);
 const v=clamp(min(a-rise,drop-a)/(.34-.13*d),0,1);
 return (.45+.30*d)*(2*v*v*(3-2*v)-1)
}
// Crossbars slide across the center of the turntables from opposite
// sides. The second pad's gap is always opposite the first.
export function ripEdge(p,t,rate=1){
 const d=strength(rate);
 return p.z+p.clear*(.05+.19*d+(.35+.43*d)*(.5+.5*sin(3.67*t+1.67*p.clear)))
}
// Side jets keep their direction for the length of each bank. Pills on
// either side of the chute pulse in phase with the jet impulse.
export function gust(p,z,t){
 const side=z<p.z?1:-1;
 return side*(.82+.18*sin(t*4.66+1.27*side))
}
export function padPose(p,t,out={},rate=1){
 let x=p.x,y=p.y,z=p.z,rot=0,sx=0,sz=0;
 switch(p.kind){
  case 'piston':y+=piston(t,p,strength(rate));break;
  case 'ball':y+=(.42+.39*strength(rate))*sin(4.04*t+p.phase);break;
  case 'turn':rot=t*p.omega;break;
  case 'blade':{
   // The third harmonic keeps the shaft close to full speed between
   // reversals, decelerating smoothly through each change of direction.
   const a=1.82*t+p.phase;
   rot=p.omega*(sin(a)-.063*sin(3*a))/1.82;break
  }
  case 'spring':{
   const d=strength(rate);
   sx=.405+.105*d+(.14+.20*d)*sin(4.16*t);
   sz=(.059+.154*d)*cos(4.16*t);break
  }
  case 'roller':rot=t*p.omega;break;
  case 'slide':sz=-2.04/p.d;sx=.138*sin(2.92*t);break;
  case 'shuttle':z+=1.65*sin(1.92*t+p.phase);sx=.18*cos(1.92*t+p.phase);break;
 }
 out.x=x;out.y=y;out.z=z;out.rot=rot;out.sx=sx;out.sz=sz;
 out.radius=p.kind==='piston'?1.035-.332*strength(rate):p.w/2;
 return out
}
// All moving strike surfaces are parameterized by the shared race clock.
export const SWEEPS=[
 {x:164.95,z:19.84,y:10.06,len:3.5,speed:2.54,phase:.22},
 {x:157.275,z:outer,y:9.88,len:4.1,speed:-2.86,phase:1.2},
 {x:157.275,z:outer,y:9.88,len:4.1,speed:-2.86,phase:1.2+PI}
];
export const PUNCHES=[161.075,157.01,152.95].map((x,i)=>({x,y:10.46,z:center+2.26,phase:i*2.26}));
export const SWINGS=[147.075,141.29].map((x,i)=>({x,y:14.36,z:center,phase:i*2.1,rate:i?2.57:2.33}));
export const sweepAngle=(h,t)=>h.phase+t*h.speed;
export const punchZ=(h,t)=>h.z-2.91*clamp((cos(t*3.91+h.phase)+.09)*1.46,0,1);
export const swingAngle=(h,t)=>1.018*sin(h.rate*t+h.phase);
export const SWING_LENGTH=4.08;

export function createRunner(tier=1){
 return {...START,rate:RATES[tier]??1,vx:0,vy:0,vz:0,grounded:true,stage:0,finished:false,wet:false,hit:null,pad:0,
  total:pads.length-1,support:0,timeOn:0,coyote:0,takeoff:-1,jumpHeld:false,lane:0,events:[],
  kick:0,pushX:0,pushZ:0,target:{x:pads[1].x,y:pads[1].y,z:pads[1].z}}
}
// The sole is tested at the pad edge itself. A separate upright hull keeps
// the runner's body away from skirts, shafts and blockers during a miss.
// This hull is invariant across cosmetics, outfits and body presets.
const BODY=.245,HEIGHT=1.75;
const poseA={},poseB={};
const depth={hub:.66,finish:.66,wall:.564,beam:.564,piston:.555,turn:.65,sweep:.65};
const fixtures=new Map();
function fixture(x,z,halfX,halfZ,low,high,guide=false,fan=false){
 // Cache local buckets once. Only nearby scenery is tested during replay.
 const ex=halfX+BODY,ez=(halfZ||halfX)+BODY;
 const entry={x,z,halfX,halfZ,low,high,ex,ez,guide,fan};
 for(let a=Math.floor((x-ex)/4);a<=Math.floor((x+ex)/4);a++){
  for(let b=Math.floor((z-ez)/4);b<=Math.floor((z+ez)/4);b++){
   const key=a*64+b;
   if(!fixtures.has(key))fixtures.set(key,[]);
   fixtures.get(key).push(entry)
  }
 }
}
function pole(x,z,h,base=.12,d=.45){
 fixture(x,z,d/2,0,base,h);
 fixture(x,z,.77*d,0,h-.35,h+.03)
}
for(const post of COURSE_POSTS)pole(...post);
for(const p of pads){
 const {x,z,y,w,d,kind}=p;
 switch(kind){
  case 'turn':
   pole(x,z-p.clear*3.42,y+1.13,.08,.372);
   fixture(x,z-p.clear*3.38,.332,.66,y+.788,y+1.452);
   break;
  case 'sweep':
   fixture(x,z,.437,0,y,y+1.102);break;
  case 'shuttle':
   fixture(x,z,.25,2.645,y-1.4,y-.95,true);break;
  case 'spring':
   fixture(x+.486,z,.8815,.991,y-1.384,y-1.156);
   for(const s of [-1,1])fixture(x+.91,z+s*.708,.115,0,y-1.33,y-.302);
   break;
  case 'slide':
   for(const s of [-1,1]){
    const k=fanPose(p,s);
    pole(k.x,k.z,k.y-.72,.08,.255);
    fixture(k.x+s*(k.front-k.rear)/2,k.z,(k.front+k.rear)/2,k.radius,k.y-k.radius,k.y+k.radius,false,true)
   }
   break;
  case 'ball':
   fixture(x,z,.555,0,1.14,3.32);break;
  case 'finish':
   for(const s of [-1,1]){
    const xx=x+w/2-.21,zz=z+s*1.84;
    pole(xx,zz,y+2.91,0,.22);
    fixture(xx,zz,.261,0,y-.17,y+1.065)
   }
   fixture(x+w/2-.21,z,.18,2.11,y+2.45,y+3.37);break;
  case 'beam':
   for(const a of [-1,1])for(const b of [-1,1]){
    const xx=x+a*(w*.5-1.15),zz=z+b*3.94;
    pole(xx,zz,SWINGS[0].y,0,.239);
    fixture(xx,zz,.26,0,1.39,10.25)
   }
   break;
  case 'wall':
   fixture(x,z+2.71,w/2,.445,y-.16,y+2.79);
   for(const h of PUNCHES)pole(h.x,z+2.71,y+.26);
   break
 }
}
for(const [i,[x,y,z,yaw]] of SIGN_PANELS.entries()){
 const X=x-.083*sin(yaw),Z=z-.083*cos(yaw),side=abs(sin(yaw))>.5;
 fixture(X,Z,side?.069:1.715,side?1.715:.069,y-.353,y+.353);
 if(i!==5&&i!==6)fixture(X,Z,.0635,0,0,y)
}
for(const s of [-1,1])pole(106.92,START.z+s*1.8,START.y-.32);
fixture(105.5,START.z,2.5,1.795,START.y-.41,START.y);

// Resolve along the smallest separating normal, keeping tangential motion.
// A moving obstacle displaces the body without injecting launch velocity.
function push(r,nx,nz,pen){
 r.x+=nx*pen;r.z+=nz*pen;
 const v=r.vx*nx+r.vz*nz;
 if(v<0){r.vx-=nx*v;r.vz-=nz*v}
}
function cylinder(r,x,z,radius){
 const dx=r.x-x,dz=r.z-z,sum=BODY+radius,d=dx*dx+dz*dz;
 if(d>=sum*sum)return;
 const length=sqrt(d);
 if(length>1e-8)push(r,dx/length,dz/length,sum-length);
 else push(r,r.vx>0?-1:1,0,sum)
}
function boxSide(r,x,z,w,d,c=1,s=0){
 const X=r.x-x,Z=r.z-z,u=c*X-s*Z,v=s*X+c*Z;
 const dx=u-clamp(u,-w,w),dz=v-clamp(v,-d,d);
 const q=dx*dx+dz*dz;
 if(q>=BODY*BODY)return;
 if(q>1e-14){
  const l=sqrt(q);
  push(r,(c*dx+s*dz)/l,(c*dz-s*dx)/l,BODY-l)
 }else if(w-abs(u)<d-abs(v)){
  const k=u<0?-1:1;
  push(r,k*c,-k*s,w-abs(u)+BODY)
 }else{
  const k=v<0?-1:1;
  push(r,k*s,k*c,d-abs(v)+BODY)
 }
}
const rips=by('turn');
// Slipstream can now be jumped. Treat the sides of the turbine as a
// horizontal cylinder. On top, slide down the housing instead of snapping
// the runner sideways to its intake. The guard is never a checkpoint.
function fanContact(r,o,dt){
 const radius=o.halfZ,cy=o.low+radius;
 const dy=clamp(cy,r.y,r.y+HEIGHT)-cy;
 const width=sqrt(max(0,radius*radius-dy*dy));
 const dx=abs(r.x-o.x),dz=r.z-o.z;
 if(abs(dz)>=width+BODY)return;
 if(abs(dy)>radius*.5&&dx<=o.halfX+BODY){
  const edge=max(0,abs(dz)-sqrt(max(0,BODY*BODY-max(0,dx-o.halfX)**2)));
  if(edge<width){
   const lip=sqrt(radius*radius-edge*edge);
   if(dy>0){
    r.y=cy+lip;r.vy=max(0,r.vy);
    r.vz+=Math.sign(dz||r.vz||1)*gravity*dt*max(.16,edge/radius);
    boundSpeed(r)
   }else{
    r.y=cy-lip-HEIGHT;r.vy=min(0,r.vy)
   }
  }
  return
 }
 boxSide(r,o.x,o.z,o.halfX,width)
}
function scenery(r,t,dt){
 const group=fixtures.get(Math.floor(r.x/4)*64+Math.floor(r.z/4));
 if(group)for(const o of group){
  if(r.y+HEIGHT<=o.low||abs(r.x-o.x)>=o.ex||abs(r.z-o.z)>=o.ez)continue;
  if(o.fan&&r.y<o.high){fanContact(r,o,dt);continue}
  if(r.y>=o.high){
   if(o.guide&&r.y<o.high+.5&&abs(r.z-o.z)<o.halfZ){
    const d=o.ex-abs(r.x-o.x)-(r.y-o.high);
    if(d>0)push(r,r.x<o.x?-1:1,0,d)
   }
   continue
  }
  // A missed shuttle falls past its narrow guide rail. Keep a body
  // approaching from above on the side of the rail it came from.
  if(o.guide&&abs(r.z-o.z)<o.halfZ){
   const s=r.x<o.x?-1:1;
   const distance=o.ex-abs(r.x-o.x);
   if(distance>0)push(r,s,0,distance)
  }else if(o.halfZ)boxSide(r,o.x,o.z,o.halfX,o.halfZ);
  else cylinder(r,o.x,o.z,o.halfX)
 }
 for(const p of rips){
  if(abs(r.x-p.x)>.6||r.y>=p.y+2.138||r.y+HEIGHT<=p.y+.102)continue;
  const edge=ripEdge(p,t,r.rate);
  boxSide(r,p.x,edge-p.clear*1.47,.283,1.47);
  if(r.y<p.y+1.297&&r.y+HEIGHT>p.y+.943)boxSide(r,p.x,edge-p.clear*3.31,.177,1.095)
 }
}
function height(p,k,x,z){
 let dx=x-k.x,dz=z-k.z;
 if(p.round){
  const d=dx*dx+dz*dz;
  if(d>k.radius*k.radius)return -100;
  if(p.kind==='ball')return k.y+sqrt(max(0,k.radius*k.radius-d))-k.radius
 }else{
  if(p.kind==='blade'){
   const c=cos(k.rot),s=sin(k.rot),X=dx;
   dx=c*X-s*dz;dz=s*X+c*dz
  }
  if(k.sx||k.sz){
   // The same YXZ transform as the tilted deck. The long chute
   // includes the extra length from its vertical drop in the mesh.
   const m=1+k.sz*k.sz;
   if(abs(dx)*sqrt(1+k.sx*k.sx/m)>p.w*.5||
    abs(dz*m+dx*k.sx*k.sz)>(p.kind==='slide'?m:sqrt(m))*p.d*.5)return -100
  }else if(abs(dx)>p.w/2||abs(dz)>p.d/2)return -100;
  if(p.kind==='roller')return k.y+sqrt(max(0,(p.d/2)**2-dz*dz))-p.d/2
 }
 return k.y+k.sx*dx+k.sz*dz
}
function sides(r,p,k,h,oldY,prevTop){
 const dx=r.x-k.x,dz=r.z-k.z;
 if(p.kind==='ball'||p.kind==='roller'){
  const ball=p.kind==='ball',radius=p.d/2,cy=k.y-radius;
  const dy=cy-clamp(cy,r.y,r.y+HEIGHT);
  if(ball&&r.y+HEIGHT>k.y-5.025){
   if(r.y<k.y-3.2965&&r.y+HEIGHT>k.y-3.944)cylinder(r,k.x,k.z,.836);
   else if(r.y<k.y-3.125)cylinder(r,k.x,k.z,.225)
  }
  if(abs(dy)>=radius||r.y>=h&&h!==-100)return;
  if(h!==-100&&dy>0){
   const underside=2*cy-h;
   if(r.y+HEIGHT>underside&&oldY+HEIGHT<=underside+(prevTop-h)+.006){
    r.y=underside-HEIGHT;r.vy=min(0,r.vy);return
   }
  }
  const rad=sqrt(max(0,radius*radius-dy*dy));
  if(ball)cylinder(r,k.x,k.z,rad);
  else boxSide(r,k.x,k.z,p.w/2,rad);
  return
 }
 if(p.kind==='piston'&&r.y<k.y-.245&&r.y+HEIGHT>k.y-2.655)cylinder(r,k.x,k.z,.376*k.radius/p.w);
 if(p.kind==='shuttle'&&r.y<k.y-.36&&r.y+HEIGHT>k.y-1.1)cylinder(r,k.x,k.z,.365);
 const top=k.y+dx*k.sx+dz*k.sz;
 const bottom=top-(depth[p.kind]??.554)*sqrt(1+k.sx*k.sx+k.sz*k.sz);
 if(r.y>=top||r.y+HEIGHT<=bottom)return;
 if(h!==-100&&oldY+HEIGHT<=bottom+prevTop-top+.002){
  r.y=bottom-HEIGHT;r.vy=min(0,r.vy);return
 }
 if(p.round)cylinder(r,k.x,k.z,k.radius);
 else{
  const a=p.kind==='blade'?k.rot:0;
  boxSide(r,k.x,k.z,p.w/2/sqrt(1+k.sx*k.sx),p.d/2/(p.kind==='slide'?1:sqrt(1+k.sz*k.sz)),cos(a),sin(a))
 }
}
function resolve(r,oldX,oldY,oldZ,base,t,dt){
 let chosen=-1,top=-100;
 // A runner can jump around the outside corner of the approach rail.
 // A catch on that walkway is still at the start, never a checkpoint.
 if(r.x>=103&&r.x<108&&abs(r.z-START.z)<=1.795&&r.y<=START.y&&oldY>=START.y-.002){
  chosen=0;top=r.y=START.y
 }
 scenery(r,t,dt);
 for(const p of pads){
  if(abs(p.x-r.x)>p.rx+BODY||abs(p.z-r.z)>p.rz+BODY)continue;
  const k=padPose(p,t,poseA,r.rate),h=height(p,k,r.x,r.z);
  if(r.y>k.y+abs(k.sx)*p.w/2+abs(k.sz)*p.d/2+.2)continue;
  const prev=padPose(p,t-dt*r.rate,poseB,r.rate);
  const before=height(p,prev,oldX,oldZ);
  const prevTop=before===-100?prev.y+prev.sx*(oldX-prev.x)+prev.sz*(oldZ-prev.z):before;
  if(h!==-100&&p.i===r.takeoff&&r.vy>0&&r.y>=prevTop-.002){
   // A rising piston or uphill roller can overtake the sole on lift-off.
   // Keep it above the deck without grounding it a second time.
   r.y=max(r.y,h);continue
  }
  const onDeck=p===base&&r.vy<=0;
  // Grounded motion can step over flush joins or the small lip on a ramp.
  // Test the sole height rather than the falling hip hull as it approaches.
  const seam=base&&abs(base.i-p.i)===1&&r.vy<=0&&abs(oldY-(h===-100?k.y+k.sx*(r.x-k.x)+k.sz*(r.z-k.z):h))<.154;
  if((seam||chosen===0&&p.i===0)&&h===-100)continue;
  if(h!==-100&&(onDeck||seam||r.y<=h+.001&&oldY>=prevTop-.002)){
   if(h>top&&(!base||base.kind!=='slide'||r.vz<=0||p.i!==base.i-1)){chosen=p.i;top=h}
  }else if(!(base?.kind==='slide'&&r.vz>0&&p.i===base.i-1))sides(r,p,k,h,oldY,prevTop)
 }
 r.grounded=chosen>=0;r.support=chosen;
 if(r.grounded){r.y=top;r.vy=0}
}
function strike(r,kind,vx,vy,vz){
 // Keep impacts local. Ragdoll momentum cannot scale with the pad
 // rotation speed or transfer a full end-of-arm velocity to the player.
 const k=min(1,4.75/hypot(vx,vz));
 vx*=k;vz*=k;vy=clamp(vy,0,2.62);
 r.hit={kind,vx,vy,vz};r.vx=vx;r.vy=vy;r.vz=vz;
 r.grounded=false;r.support=-1;r.events.push('hit')
}
function contacts(r,t){
 for(const h of SWEEPS){
  const x=r.x-h.x,z=r.z-h.z;
  if(abs(x)>h.len+.55||abs(z)>h.len+.55||r.y>h.y+.17||r.y+1.72<h.y-.19)continue;
  const a=sweepAngle(h,t),c=cos(a),s=-sin(a),k=clamp(x*c+z*s,0,h.len);
  if(hypot(x-k*c,z-k*s)<.427){
   const speed=Math.sign(h.speed)*(3.65+.27*k);
   return strike(r,'sweep',speed*s,2.28,-speed*c)
  }
 }
 for(const h of PUNCHES){
  if(abs(r.x-h.x)>.827||r.y>h.y+.55||r.y+1.69<h.y-.55)continue;
  if(r.z>punchZ(h,t)-.56&&r.z<h.z+.39)return strike(r,'punch',-.81,2.28,-4.48)
 }
 for(const h of SWINGS){
  if(abs(r.x-h.x)>1.22)continue;
  const a=swingAngle(h,t),zz=h.z+SWING_LENGTH*sin(a),yy=h.y-SWING_LENGTH*cos(a);
  const dy=yy-clamp(yy,r.y+.26,r.y+1.5);
  if(hypot(r.x-h.x,dy,r.z-zz)<1.157){
   return strike(r,'pendulum',-1.11,2.58,(cos(t*h.rate+h.phase)>0?1:-1)*4.56)
  }
 }
}

const speed=7.7,gravity=16.6;
function boundSpeed(r){
 const v2=r.vx*r.vx+r.vz*r.vz;
 if(v2>9*9){const k=9/sqrt(v2);r.vx*=k;r.vz*=k}
}
// Both a grounded press and a press on touchdown inherit motion from
// the actual support. Evaluate the same interval used to draw that pad.
function motion(r,base,dt,t){
 const step=dt*r.rate;
 const now=padPose(base,t,poseA,r.rate),before=padPose(base,t-step,poseB,r.rate);
 let dx=now.x-before.x,dz=now.z-before.z;
 if(base.kind==='roller')dz=-base.omega*step*.74;
 else if(base.omega){
  const x=r.x-base.x,z=r.z-base.z;
  const a=now.rot-before.rot,c=cos(a),s=sin(a);
  dx=x*(c-1)+z*s;dz=z*(c-1)-x*s;
  if(base.kind==='blade'){
   const slip=(.14+.22*strength(r.rate))*a*a/dt;
   r.vx+=x*slip;r.vz+=z*slip
  }
 }
 now.carryX=dx;now.carryZ=dz;
 return now
}
function takeoff(r,dt,carryX,carryZ,driveX,driveZ){
 const blade=pads[r.support]?.kind==='blade';
 r.takeoff=r.support;r.coyote=0;r.support=-1;r.grounded=false;
 const inherit=blade ? .4+.48*strength(r.rate) : .24;
 if(blade)r.kick=.07+.135*strength(r.rate);
 r.vy=6.91;r.vx+=carryX/dt*inherit;r.vz+=carryZ/dt*inherit;
 boundSpeed(r);
 r.pushX=r.vx-driveX;r.pushZ=r.vz-driveZ;
 r.events.push('jump')
}
function advance(r,dt,t,x,z,jump){
 const oldX=r.x,oldZ=r.z,oldY=r.y,base=pads[r.support],landed=!!base;
 // Keep ordinary acceleration, braking and changes of direction identical
 // on foot and in flight. Track only motion added by a platform separately.
 const gain=1-Math.exp(-19*dt);
 const driveX=r.vx+(speed*x-r.vx)*gain,driveZ=r.vz+(speed*z-r.vz)*gain;
 let carryX=0,carryZ=0;
 if(landed){
  r.timeOn+=dt;r.coyote=.04;
  const m=motion(r,base,dt,t);
  carryX=m.carryX;carryZ=m.carryZ
 }else r.coyote=max(0,r.coyote-dt);
 const slide=base?.kind==='slide',blade=base?.kind==='blade';
 if(slide){
  r.vz=min(8.7,r.vz+dt*(7.35+4*z));
  const d=strength(r.rate),wind=gust(base,r.z,t)*(4.5+6.65*d);
  r.vx=clamp(r.vx+(x*14.5+wind-poseA.sx*9)*dt,-4.5,4.5)*Math.exp(-dt*(.91-.66*d))
 }else if(blade){
  const slip=1-Math.exp(-8*dt);
  r.vx+=(speed*x-r.vx)*slip;r.vz+=(speed*z-r.vz)*slip
 }else{
  r.vx=driveX;r.vz=driveZ;
  if(!landed&&(r.pushX||r.pushZ)){
   // driveX/Z already damped all velocity by 1-gain. Restore the original
   // decay for the prop's impulse only, including the strong spring throw.
   const drag=Math.exp(-(r.kick>0?1.05:7.6)*dt),keep=drag-(1-gain);
   r.vx+=r.pushX*keep;r.vz+=r.pushZ*keep;
   r.pushX*=drag;r.pushZ*=drag
  }
  r.kick=max(0,r.kick-dt)
 }
 if(jump&&r.coyote>0){
  takeoff(r,dt,carryX,carryZ,driveX,driveZ);
  jump=false
 }else boundSpeed(r);
 const freeX=r.vx,freeZ=r.vz;
 r.x+=r.vx*dt+carryX;r.z+=r.vz*dt+carryZ;
 // Keep the entry landing behind the start line out of timed play.
 // The two open sides still let missed jumps fall clear into water.
 if(r.pad===0&&r.y>START.y-.1&&oldX>=108.12&&abs(r.z-START.z)<2.25&&r.x<108.12){
  r.x=108.12;r.vx=max(0,r.vx)
 }
 r.vy-=gravity*dt;r.y+=r.vy*dt;
 const impactSpeed=r.vy;
 resolve(r,oldX,oldY,oldZ,r.grounded?base:null,t,dt);
 // A wall which removed velocity must also stop the inherited push.
 if(r.grounded||r.vx!==freeX)r.pushX=0;
 if(r.grounded||r.vz!==freeZ)r.pushZ=0;
 if(r.grounded){
  const chosen=r.support,p=pads[chosen];
  if(base!==p){
   r.timeOn=0;
   if(!base&&impactSpeed<-2)r.events.push('land');
   if(p.kind==='slide')r.events.push('slide')
  }
  r.kick=0;r.takeoff=-1;
  if(chosen===r.pad+1&&(p.kind!=='finish'||onChecks(r))){
   r.pad=chosen;
   if(p.stage){r.stage=p.stage;r.events.push('stage')}
   if(p.kind==='finish'&&r.stage===stages.length){
    r.finished=true;r.events.push('finish')
   }
  }
  if(p.yaw!=null&&p.i<=r.pad)r.lane=p.yaw;
  if(p.kind==='ball'||p.kind==='spring'){
   const spring=p.kind==='spring',beforeX=r.vx,beforeZ=r.vz;
   r.grounded=false;r.support=-1;r.coyote=0;
   if(spring){
    // The spring's load and lateral throw depend on platform angle,
    // where the foot lands and how fast the runner arrives. Its initial
    // impulse lasts longer than an ordinary moving platform's drift.
    const k=padPose(p,t,poseA,r.rate),d=strength(r.rate),load=k.sx-.5;
    // Keep the intended jump across the gap inside its landing lane.
    r.vx=clamp(6.81+.11*r.vx-load*(3.35+7*d),4.05,8.39);
    r.vz=clamp(r.vz*.42+(r.z-k.z)*(.87+2.36*d)-k.sz*(7.2+8*d),-3.45,3.45);
    r.vy=clamp(9.42+load*(2.99+3.02*d),8.41,10.22);
    r.kick=.17+.31*d
   }else{
    const power=strength(r.rate);
    r.vx+=(r.x-p.x)*(.8+.39*power);r.vz+=(r.z-p.z)*(1.51+1.18*power);r.vy=7.29
   }
   boundSpeed(r);
   r.pushX=r.vx-beforeX;r.pushZ=r.vz-beforeZ;
   r.events.push(spring?'spring':'bounce')
  }else if(jump&&!r.finished){
   // The edge and the landing happened in this same physics step.
   // Credit the landing first, then launch once. Never queue a midair tap.
   const m=motion(r,p,dt,t);
   takeoff(r,dt,m.carryX,m.carryZ,r.vx,r.vz)
  }
 }else r.timeOn=0;
 if(!r.hit)contacts(r,t);
 if(r.y<=WATER){r.wet=true;r.events.push('splash')}
 if(r.x!==oldX||r.z!==oldZ)r.yaw=Math.atan2(r.x-oldX,oldZ-r.z)
}

export function stepRunner(r,input,dt,seconds){
 r.events.length=0;
 if(r.finished||r.wet||r.hit)return r;
 const n=max(1,hypot(input.x,input.z)),x=input.x/n,z=input.z/n;
 // A jump is an edge on this tick. An earlier mid-air tap cannot fire on landing.
 const jump=input.jump&&!r.jumpHeld;
 r.jumpHeld=!!input.jump;
 const count=max(1,Math.ceil(dt*HZ-1e-7));
 for(let i=0;i<count&&!r.hit&&!r.wet&&!r.finished;i++)advance(r,dt/count,seconds-(count-1-i)*dt*r.rate/count,x,z,i===0&&jump);
 const next=pads[min(r.pad+1,pads.length-1)];
 padPose(next,seconds,r.target,r.rate);
 if(next.kind==='turn')r.target.z+=next.clear*(1.17+.34*strength(r.rate));
 return r
}


// After a terminal hit the course keeps moving while the camera follows
// the fall. Reuse the same solids, without advancing the score or rewards.
export function stepFall27(r,dt,t){
 const {x,y,z}=r,drag=Math.exp(-(r.grounded?7:1.45)*dt);
 r.vx*=drag;r.vz*=drag;r.vy-=gravity*dt;
 r.x=clamp(r.x+r.vx*dt,99.1,176.9);r.z=clamp(r.z+r.vz*dt,5.1,54.9);
 r.y+=r.vy*dt;
 resolve(r,x,y,z,pads[r.support],t,dt)
}
