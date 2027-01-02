import {G,cap,cup,r,mass} from './greens.js';
export const hz=600,dt=1/hz;
// Metres/second at first inward crossing. Neither proximity nor braking
// while already over the opening can turn a fast pass into a holed putt.
export const captureLimit=1.12;
export const captures=(before,after,speed,grounded)=>grounded&&before>=cup&&after<cup&&speed<captureLimit;
// [sliding friction, deceleration in m/s², restitution on landing]
export const lies={turf:[.196,.675,.32],rough:[.32,1.52,.15],stone:[.137,.349,.63],wood:[.162,.452,.49],sand:[.49,3.91,.06]};
export const surfaces={metal:[.84,.08],brick:[.71,.18],wood:[.62,.22],stone:[.76,.14],sand:[.29,.52]};
export const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
export const lineTo=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0]);
const {sqrt,abs,max,min,hypot,sin,cos,PI,atan2}=Math;
// Invert the same slide, roll and stop rules as the two-axis simulation.
// This one-dimensional calibration runs once per strike, never per frame.
// No rails, hazards, cup attraction or changes of direction enter the solve.
function flatRoll(speed,lie){
 const slide=G*lie[0]*dt,drag=lie[1]*dt
 let x=0,spin=0,rest=0
 for(let i=0;i<25*hz;i++){
  const slip=speed-spin
  if(abs(slip)>1e-7){
   const impulse=min(slide,max(0,slip-drag)/3.5)
   speed-=impulse;spin+=impulse*2.5
  }
  speed=max(0,speed-drag)
  if(abs(slip)<=3.5*slide+drag)spin=speed
  x+=speed*dt
  if(!speed&&!spin)break
  if(speed<.009&&spin<.018){if(++rest>=18)break}else rest=0
 }
 return x
}
export function velocity(power,gap,lie=lies.turf){
 const target=gap*power/100
 if(!target)return 0
 // Rolling distance is approximately quadratic in launch speed. Correct
 // for the initial skid, finite timestep and low-speed cut-off as well.
 let speed=sqrt(2*lie[1]*target)
 for(let i=0;i<8;i++){
  const run=flatRoll(speed,lie)
  if(abs(run-target)<1e-8)break
  speed=run?speed*sqrt(target/run):speed*1.5
 }
 return min(11,speed)
}
function launch(h,from,power,angle){
 const gap=distance(from,h.end),range=gap*power/100,[x,z]=from
 const dx=cos(angle),dz=sin(angle),gate=h.loop
 const surface=h.materialAt?.(x,z)
 const lie=lies[surface]||lies.turf
 let speed
 if(lie!==lies.turf&&h.materialAt(x+dx*range,z+dz*range)!==surface){
  // Budget the first patch up to its edge, then normal turf. Avoid a
  // power jump when another percent would just clear sand or rough.
  let lo=0,hi=range
  for(let i=0;i<18;i++){
   const m=(lo+hi)/2
   if(h.materialAt(x+dx*m,z+dz*m)===surface)lo=m;else hi=m
  }
  speed=hypot(velocity(100,lo,lie),velocity(100,range-lo))
 }else speed=velocity(power,gap,lie)
 // Include the work of a net ascent, starting only at the foot of a ramp.
 // The downhill side, rebounds and actual landings remain fully simulated.
 if(h.ramps?.length){
  const climb=max(0,min(h.floor(...h.end),h.floor(x+range*dx,z+range*dz))-h.floor(x,z))
  if(climb>0)speed=sqrt(speed*speed+2*G*climb)
 }
 if(gate&&x<gate.x&&dx>0){
  // Allow for the vertical circuit only when shooting into the approach.
  // Build up the extra energy beyond the entrance. Short taps stay linear.
  const approach=(gate.x-x)/dx
  if(range>approach&&abs(z+dz*approach+gate.offset)<=gate.half){
   const t=cap((range-approach)/(h.end[0]-gate.x))
   const full=6*G*(gate.R-r)+5.2*approach
   speed=sqrt(speed*speed+max(0,full-speed*speed)*t*t)
  }
 }
 return min(11,speed)
}
export function shoot(h,from,power,angle,phase=0,record=true){
 if(!h||!Number.isFinite(power+angle+phase)||power<=0||power>100||!Array.isArray(from)||!h.enclose(...from))throw Error('Invalid golf shot');
 // Ball centre and spin. wx and wz store contact speeds on the two rolling axes.
 const f=h.floor,[cx,cz]=h.end,events=[],frames=[],start=from.slice(),flat=lies.turf,initial=launch(h,start,power,angle);
 let [x,z]=start,y=f(x,z)+r,u=initial*cos(angle),v=initial*sin(angle),w=0,wx=0,wz=0,spin=0,air=false,rest=0,creeping=0,fail='',overCup=false,stop=0,holed=false,tick=0,last=-100,sides=0;
 const gate=h.loop
 let riding=null,bank=gate&&from[0]>=gate.x?1:-1
 const passages=[]
 const emit=(type,k=0)=>{if(record)events.push({t:tick*dt,type,k,x,z,y})};
 const frame=()=>{if(record)frames.push([tick*dt,x,y,z,wx/r,wz/r,spin])};
 const lose=kind=>{if(!fail){fail=kind;stop=tick+2*hz;emit(kind,1)}};
 function hit(nx,nz,kind,dx=0,dz=0){
  const nu=u-dx,nv=v-dz,d=nx*nu+nz*nv;
  if(d>=0)return;
  const [e,grip]=surfaces[kind], impulse=-(1+e)*d;
  const drag=cap((nv*nx-nu*nz-r*spin)/3.5,-grip*impulse,grip*impulse);
  u+=impulse*nx+drag*nz;v+=impulse*nz-drag*nx;spin+=2.5*drag/r;
  const before=hypot(nu,nv),after=hypot(u-dx,v-dz);
  if(after>before){u=dx+(u-dx)*before/after;v=dz+(v-dz)*before/after}
  if(tick-last>16&&d<-.075){emit(kind,-d);last=tick}
 }
 frame();emit('putt',hypot(u,v));
 // 1/600 s fixed substeps, maximum translation 18.4 mm (< one radius).
 for(tick=1;tick<=hz*25;tick++){
  const oldX=x,oldZ=z,oldY=y,base=f(x,z),t=tick*dt;
  if(riding){
   // Advance a rolling sphere on the inside surface, including the lateral
   // lead between the two channels. Its centre runs one radius inside.
   const b=riding,R=gate.R-r,offset=gate.offset,sgn=b.side
   const finish=clear=>{
    if(clear)bank=-sgn
    if(record)passages.push({begin:b.begin,end:t,side:sgn,clear,peak:min(b.peak,2*PI)})
    x=gate.x+bank*.00001;y=r;z=bank*offset+b.cross
    u=bank*abs(b.speed);wx=u;v=wz=b.drift;w=0;air=false;riding=null
    emit(clear?'loopExit':'rollback',abs(u))
   }
   if(b.drop){
    // A ball that loses normal force falls under gravity. It cannot pass
    // to the exit channel through the hollow middle of the loop.
    const d=b.drop
    d.dy-=G*dt;d.x+=d.dx*dt;d.y+=d.dy*dt
    x=gate.x-sgn*d.x;y=r+d.y
    z=sgn*offset+b.cross+d.lead*cap(d.y/d.high)
    if(d.x>=0&&d.y<R&&hypot(d.x,d.y-R)>=R){
     b.q=atan2(d.x,R-d.y);b.speed=Math.min(0,(d.dx*cos(b.q)+d.dy*sin(b.q))*.74)
     b.drop=null;emit('land',abs(d.dy))
    }else if(d.y<=0){
     b.speed=abs(d.dx)*.68;finish(false)
     // Return to the entrance runway, conserving the projected travel.
     x+=sgn*max(0,-d.x);emit('land',abs(d.dy))
    }
   }else{
    const q=b.q,lead=.5*offset*sin(.5*q),arc=hypot(R,lead)
    const normal=b.speed*b.speed*R/(arc*arc)+G*cos(q)
    if(normal<0&&b.speed>0&&q<PI){
     const tangential=b.speed*R/arc
     b.drop={x:R*sin(q),y:R*(1-cos(q)),dx:tangential*cos(q),dy:tangential*sin(q),high:R*(1-cos(q)),lead:z-sgn*offset-b.cross}
    }else{
     // Bearing resistance grows under load. Gravity reverses weak putts.
     // Scale rolling resistance near rest to prevent stiction at the tangent.
     const drag=(.19+.031*max(0,normal))*min(1,abs(b.speed)*9)
     let speed=b.speed-dt*(5/7)*G*R*sin(q)/arc
     speed-=Math.sign(speed)*min(abs(speed),dt*drag)
     b.q+=(b.speed+speed)*.5*dt/arc;b.speed=speed
     b.peak=max(b.peak,b.q)
     b.drift*=Math.exp(-2.5*dt);b.cross+=dt*b.drift
     if(abs(b.cross)>gate.half-r){
      b.cross=Math.sign(b.cross)*(gate.half-r);b.drift*=-.55
      emit('metal',abs(b.drift))
     }
     if(b.q>=2*PI)finish(true)
     else if(b.q<=0||abs(speed)<.0005&&b.q<.002)finish(false)
     else{
      x=gate.x-sgn*R*sin(b.q);y=r+R*(1-cos(b.q))
      z=-sgn*gate.center(b.q)+b.cross
      wx=-sgn*speed*cos(b.q);wz=b.drift-sgn*speed*lead/arc
     }
    }
   }
   if(tick%5===0||!riding)frame()
   continue
  }
  let speed=hypot(u,v);
  if(air||fail){
   const drag=.00036/mass*hypot(speed,w);
   w-=(G+w*drag)*dt;u-=(drag*u+spin*v*.00027)*dt;v-=(drag*v-spin*u*.00027)*dt;
   y+=w*dt
  }else{
   // Sliding contact transitions continuously to rolling a solid sphere, I=2mr²/5.
   const lie=lies[h.materialAt?.(x,z)]||flat,mu=G*lie[0],resist=lie[1]
   let slip=hypot(u-wx,v-wz);
   if(slip>1e-7){
    let k=min(max(0,1-resist*dt/slip)/3.5,mu*dt/slip),a=k*(u-wx),b=k*(v-wz);u-=a;v-=b;wx+=a*2.5;wz+=b*2.5
   }
   const gx=(f(x+.002,z)-f(x-.002,z))*250,gz=(f(x,z+.002)-f(x,z-.002))*250,g=G*5/7/(1+gx*gx+gz*gz);
   u-=gx*g*dt;v-=gz*g*dt;
   speed=hypot(u,v);
   let k=max(0,1-dt*resist/max(.000001,speed));u*=k;v*=k;
   // A completed sliding impulse locks the contact patch through rolling drag.
   if(slip<=(3.5*mu+resist)*dt){wx=u;wz=v}
   w=u*gx+v*gz;
   spin*=.996
  }
  speed=hypot(u,v);
  if(speed>11){u*=11/speed;v*=11/speed}
  x+=u*dt;z+=v*dt;
  let ground=f(x,z);
  if(fail){
   if(fail==='out'){
    // The paved walkway is just below the carpet. Let a missed ball roll clear.
    if(y<r-.022){y=r-.022;w=abs(w)>.35?abs(w)*.31:0;const k=max(0,1-2.8*dt/max(.00001,hypot(u,v)));u*=k;v*=k}
   }else{y=max(-.19,y);u*=.966;v*=.966}
   if(tick>=stop)break;
   if(tick%5===0)frame();continue
  }
  if(!air){
   if(w>.09&&base+w*dt-ground>.00023){air=true;y=oldY+w*dt;emit('lift',w)}
   else y=ground+r
  }
  const hazard=h.hazard?.(x,z);
  if(hazard&&y<=ground+.041){lose(hazard);continue}
  if(air&&y<=ground+r&&h.enclose(x,z)){
   const approach=w-(ground-base)/dt;
   if(approach<-.42)emit('land',-approach);
   y=ground+r;w=max(0,-approach*(lies[h.materialAt?.(x,z)]||flat)[2]);
   if(w<.27)air=false;
  }
  for(let b of h.bins.get(Math.floor(x*2))||[]){
   if(y-r>ground+b.height)continue;
   const a=cap(((x-b.ax)*b.dx+(z-b.az)*b.dz)*b.inv),dx=x-b.ax-b.dx*a,dz=z-b.az-b.dz*a,m2=dx*dx+dz*dz;
   if(m2<r*r&&m2>0){const d=sqrt(m2),nx=dx/d,nz=dz/d;x+=nx*(r-d+.000001);z+=nz*(r-d+.000001);hit(nx,nz,b.kind)}
  }
  for(const o of h.posts||[]){
   const dx=x-o[0],dz=z-o[1],d2=dx*dx+dz*dz,R=o[2]+r;
   if(d2<R*R&&y-r<ground+(o[4]||1)){let d=sqrt(d2)||1; x=o[0]+dx/d*R;z=o[1]+dz/d*R;hit(dx/d,dz/d,o[3]||'wood')}
  }
  if(h.rotor){
   const {x:px,z:pz,H,R,rate,n}=h.rotor;
   if(abs(x-px)<.12&&abs(z-pz)<R+r){
    for(let j=0;j<n;j++){
     const a=(t+phase)*rate+j*2*PI/n,b=sin(a),c=cos(a),l=cap((z-pz)*b+(H-y)*c,0,R);
     const dz=z-pz-b*l,dy=y-H+c*l,dx=x-px,d=hypot(dx,dz);
     if(abs(dy)<.12&&d<.095&&l>0){
      let nx=d?dx/d:1,nz=d?dz/d:0;x=px+nx*.095;z=pz+b*l+nz*.095;hit(nx,nz,'wood',0,rate*c*l)
     }
    }
   }
  }
  if(gate&&(x-gate.x)*bank<=0){
   // The only transfer across this plane is a complete circuit. This
   // guard also applies to hard banks, airborne shots and repeat attempts.
   const lateral=z-bank*gate.offset
   if(!air&&abs(lateral)<=gate.half-r+1e-7&&u*bank<0&&y<=r+.002){
    x=gate.x;y=r
    riding={side:bank,begin:t,speed:abs(u),drift:v,cross:lateral,q:0,peak:0}
    emit('loop',abs(u));frame();continue
   }
   x=gate.x+bank*r;hit(bank,0,'metal')
  }
  if(!h.enclose(x,z)){
   if(x<-.105){lose('out');continue}
   if(y-r>ground+.085||air){lose(h.water?'water':'out');continue}
   x=oldX;z=oldZ;u*=-.42;v*=-.42;wx=u;wz=v;sides++;
  }
  let d=hypot(x-cx,z-cz);
  const before=hypot(oldX-cx,oldZ-cz),entry=hypot(u,v,w);
  if(captures(before,d,entry,!air&&y-ground<=r+.001)){
   holed=true;emit('entry',entry);frame();break
  }
  if(before>=cup&&d<cup)overCup=true;
  if(overCup&&d>=cup){
   overCup=false;
   if(!air){emit('rim',entry);w=min(.41,entry*.106);air=true}
  }
  // Grass fibres hold a creeping ball at rest. Require sustained low
  // translation AND low contact speed so a turnaround still rolls back.
  if(!air&&d>cup&&hypot(u,v)<.029&&hypot(wx,wz)<.031&&h.materialAt(x,z)==='turf'){
   if(++creeping>=Math.round(.32*hz)){wx=wz=spin=0;break}
  }else creeping=0
  if(!air&&hypot(u,v)<.009&&hypot(wx,wz)<.018&&d>cup){if(++rest>=18)break}else rest=0;
  if(tick%5===0)frame()
 }
 if(holed){
  // Continue with the incoming velocity inside the cup. The inner wall,
  // not a horizontal spring toward its centre, arrests the ball.
  emit('cup',1);
  for(let i=1;i<=24;i++){
   tick+=5;const a=i/120;
   const dx=x+u/120-cx,dz=z+v/120-cz,d=hypot(dx,dz)||.000001;
   const k=min(1,(cup-r)/d);
   x=cx+dx*k;z=cz+dz*k;
   if(k<1){const q=max(0,(u*dx+v*dz)/(d*d));u-=1.21*q*dx;v-=1.21*q*dz}
   y=f(cx,cz)+r-min(.128,.5*G*a*a);frame()
  }
 }else frame();
 if(tick>=25*hz&&!fail&&!holed){fail='recover';emit('recover')}
 if(![x,y,z,u,v,w].every(Number.isFinite))throw Error('Non-finite golf state');
 return {start,passages,end:fail?start:holed?h.end.slice():[x,z],fail,holed,duration:tick*dt,frames,events,sides}
}
export function sample(frames,t){
 if(t>=frames[frames.length-1][0]-1e-10)return frames[frames.length-1].slice();if(t<=0)return frames[0].slice();
 let a=0,b=frames.length-1;
 while(b-a>1){const n=(a+b)>>1;if(frames[n][0]<=t)a=n;else b=n}
 let p=frames[a],q=frames[b],f=cap((t-p[0])/(q[0]-p[0]||1));
 return p.map((x,i)=>x+(q[i]-x)*f)
}
