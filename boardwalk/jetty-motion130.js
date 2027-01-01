// Units are metres, seconds and radians. The hand controller and HUD remain
// in tech42. The drive simulation owns no clocks or network state.
const {abs,sin,cos,sign,min,max}=Math;
const clamp=(x,a,b)=>max(a,min(b,x)),toward=(x,y,step)=>x+clamp(y-x,-step,step);
const rate=(dt,hz)=>1-Math.exp(-dt*hz);
const wheelbase=.328,track=.26;

export function jettyState130(x,y,z,owner){
 return {x,y,z,heading:owner.yaw,homeX:owner.x,homeZ:owner.z,
  speed:0,steer:0,yawRate:0,reverseWait:0,air:0,vy:0,landed:0,
  pitch:0,bank:0,lift:0,liftRate:0,slope:0,camber:0,
  view:owner.yaw+.64,lastView:null,orbit:0,travel:0}
}
export function jump130(c){
 if(!c||c.air>0||c.vy||c.landed>0)return false;
 c.vy=3.98;c.liftRate=.12;return true
}

export function pressure130(b){
 const p=typeof b==='number'?b:b?.value??(b?.pressed?1:0);
 return Number.isFinite(p)?clamp((p-.016)/.984,0,1):0
}

// Reverse engages only after a deliberate hold at rest. Analog braking wins
// over throttle when squeezing both triggers. No wheelspin or braking in flight.
function drive(c,t,gas,brake,boost,steer){
 c.steer+=(steer-c.steer)*rate(t,17);
 if(c.air>0)return;
 const positive=gas>0&&!brake,negative=brake>0;
 const before=c.speed;
 if(negative&&before>=0){
  c.speed=max(0,before-t*(1.25+16*brake));
  c.reverseWait=before>0||gas?0:c.reverseWait+t;
  if(c.reverseWait>=.27)c.speed=-t*7*brake
 }else if(positive&&before<0){
  c.reverseWait=0;c.speed=min(0,before+t*(1.25+16*gas))
 }else if(negative||positive){
  const level=negative?brake:gas;
  const goal=negative?-3.05*level:(boost?10.45:6.6)*level;
  const accel=negative?8:boost?24:13.8;
  c.reverseWait=0;
  c.speed=toward(before,goal,t*(abs(goal)>abs(before)?accel*(.18+.82*level):6.5))
 }else{
  c.reverseWait=0;c.speed=toward(before,0,t*(2.75+.32*abs(before)))
 }
 // A short wheelbase turns tightly at walking speed. Reduce steering lock
 // progressively at speed, limiting lateral acceleration on boost.
 const speed=abs(c.speed);
 const curvature=1.5/Math.sqrt(1+(speed/2.43)**2);
 const yaw=clamp(c.steer*curvature*c.speed,-21/max(1,speed),21/max(1,speed));
 c.yawRate+=(yaw-c.yawRate)*rate(t,18);
 if(speed<.01)c.yawRate=0
}

function step(c,t,gas,brake,boost,steer,owner,valid,water,lip,ground){
 const before=c.speed;
 drive(c,t,gas,brake,boost,steer);
 let oldY=c.y;
 const heading=c.heading+c.yawRate*t*(c.air>0?.36:1);
 const length=(c.speed+before)*.5*t;
 if(abs(length)>.000001){
  const x=c.x+sin(heading)*length,z=c.z-cos(heading)*length;

  // A blocked rail or shop wall stops the truck. A missing surface
  // calls it back. Over water the deck, pier and marina are still dry.
  const f=valid(x,z,c.y,.26);
  if(!f||f[2]||!Number.isFinite(f[0])||f[0]-c.y>.23){
   if(!f&&(water(x,z)||ground&&!ground(x,z,c.y))||f&&!Number.isFinite(f[0]))return 'recover';
   c.speed=0;c.yawRate=0
  }else{
   if(!c.air&&!c.vy&&!c.landed&&length>0&&c.speed>2.3&&lip){
    const lift=lip(x,z,c.x,c.z,sin(heading)*c.speed,-cos(heading)*c.speed,Math.max(c.y,f[0]),2.3);
    if(lift){oldY=f[0];c.vy=clamp(lift*(.48+.035*c.speed),2.35,5.65);c.liftRate=.11}
   }
   if(c.y-f[0]>.23&&!c.vy&&!c.air)return 'recover';
   c.x=x;c.z=z;c.y=f[0];c.heading=heading;c.travel+=length
  }
 }
 if(c.air>0||c.vy){
  c.air+=c.vy*t-7.9*t*t+(oldY-c.y);
  c.vy-=15.8*t;
  if(c.air<=0){
   c.air=0;c.liftRate=-min(.48,abs(c.vy)*.135);c.vy=0;c.landed=.12
  }
 }else if(abs(oldY-c.y)>.003){
  c.liftRate+=clamp((oldY-c.y)*4,-.12,.12)
 }
 c.landed=max(0,c.landed-t);
 const accel=clamp((c.speed-before)/t,-18,18);
 const grip=c.air===0;
 const pitch=grip?.0025*accel+c.slope:clamp(.048*c.vy,-.15,.17);
 const bank=grip?.0036*c.speed*c.yawRate+c.camber:0;
 c.pitch+=(pitch-c.pitch)*rate(t,grip?13:9);
 c.bank+=(bank-c.bank)*rate(t,10);
 // Damped spring travel is integrated independently of the tires.
 c.liftRate+=(-510*c.lift-21*c.liftRate)*t;
 c.lift=clamp(c.lift+t*c.liftRate,-.013,.012)
}

function surface(c,valid){
 const sx=sin(c.heading),cz=cos(c.heading);
 const contact=(dx,dz)=>{
  const f=valid(c.x+dx,c.z+dz,c.y,.26);
  return f&&!f[2]&&abs(f[0]-c.y)<.08?f[0]:c.y
 };
 const grade=(dx,dz,span)=>clamp((contact(dx,dz)-contact(-dx,-dz))/span,-.115,.115);
 c.slope=grade(sx*wheelbase/2,-cz*wheelbase/2,wheelbase);
 c.camber=grade(cz*track/2,sx*track/2,track)
}
export function jettyStep130(c,dt,gas,brake,steer,boost,yaw,owner,valid,water,lip,ground){
 if(!Number.isFinite(c.x+c.y+c.z+c.air+c.speed+c.heading+c.vy))return 'recover';
 dt=clamp(dt,0,.09);c.travel=0;
 const n=Math.ceil(dt*100);
 for(let i=0;i<n;i++){
  const reason=step(c,dt/n,gas,brake,boost,steer,owner,valid,water,lip,ground);
  if(reason)return reason
 }
 if(!c.travel&&!c.air){
  const f=valid(c.x,c.z,c.y,.26);
  if(!f||f[2]||!Number.isFinite(f[0])||abs(f[0]-c.y)>.24)return 'recover'
 }
 if(!c.air&&(c.travel||!c.sampled)){
  surface(c,valid);c.sampled=true
 }
 // Retain manual camera orbit. Re-centre behind the car only when moving.
 const delta=c.lastView==null?0:yaw-c.lastView;
 c.lastView=yaw;
 c.orbit=abs(delta)>.00001?1.32:max(0,c.orbit-dt);
 c.view+=delta;
 if(!c.orbit&&abs(c.speed)>.04){
  // Keep the driver out of the opening sight line. As the truck drives
  // away, the initial three-quarter shot becomes a straight chase view.
  const shoulder=.64*clamp((3.35-Math.hypot(c.x-owner.x,c.z-owner.z))/1.28,0,1);
  const d=c.heading+shoulder-c.view;
  c.view+=Math.atan2(sin(d),cos(d))*rate(dt,min(6,2+abs(c.speed)))
 }
 c.wheelTurn=Math.atan(c.steer*wheelbase*1.5/Math.sqrt(1+(c.speed/2.43)**2))
}
