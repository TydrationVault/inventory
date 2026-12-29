import {boardWater25} from './board-water25.js';
import {support,jumps,lip,heave} from './jet-course-layout.js';
import {terrain,bridgeClear,tables,onTrack62} from './terrain518.js';
import {courses,beside} from './courses518.js';
const dirt=(x,z)=>x< -66&&z>.35&&z<=59.65&&(onTrack62(x,z)||beside(courses.atv.entry,x,z,2.73));
import {shoreDepth} from './shore-depth20.js';
import {waterHeight,surfFace,stroke65} from './waves518.js';

// Deterministic model shared by human and visitor riders. +yaw turns right
// from -Z. The lateral velocity is in the rider frame, positive to the right.
const {sin,cos,hypot,abs,atan2,min,max,PI}=Math;
export const STEP=1/120;
const clamp=(x,lo,hi)=>max(lo,min(x,hi)),signed=x=>clamp(x,-1,1);
const close=(a,b,k)=>a+(b-a)*(1-Math.exp(-STEP*k));
const toward=(a,b,d)=>a+clamp(b-a,-d,d);
const turn=(a,b)=>atan2(sin(b-a),cos(b-a));
const cap=13.26,gravity=9.81;
export function rentalSpeed(kind,boosted=false){
 if(kind==='surfboard')return boosted?3.08:2.24;
 return (kind==='kayak'?2.8:kind==='atv'?5.27:6.63)*(boosted?2:1)
}
export function createRide(kind,{x,z,yaw=0,speed=0,shoreRide=false}){
 return {kind,x,z,yaw,speed,steer:0,slip:0,vx:sin(yaw)*speed,vz:-cos(yaw)*speed,
  y:0,vy:0,bank:0,pitch:0,lean:0,air:false,airTime:0,ramp:false,
  compression:0,spring:0,roll:0,wheels:[0,0,0,0],struts:[0,0,0,0],
  shoreRide,beaching:false,stranded:false,splash:0,waterSpeed:0,sampled:false,
  mode:0,stance:0,wipe:0,hop:false,recover:0,rest:0,impact:0,accumulator:0,
  takeoffs:0,landings:0,falls:0,throttle:0,rate:0,load:0,contact:0}
}
function rampHeight(x,z,ramps){
 for(const q of ramps){
  const run=(x-q.x)*q.side;
  if(run>=0&&run<=q.length&&abs(z-q.z)<=q.width*.5)return q.height*run/q.length
 }
 return 0
}
function clear(s,x,z,canGo,ramps){
 if(!canGo(x,z,s.kind))return false;
 if(s.shoreRide&&z>=shoreline)return true;
 // Treat a high lip as a wall from behind or from the side.
 if(s.kind==='atv'&&ramps===tables)return bridgeClear(x,z,s.y)&&terrain(x,z,s.y)<=s.y+.28;
 return s.kind!=='atv'||rampHeight(x,z,ramps)<=s.y+.28
}
// A watercraft has no front axle. Find a clear course along the actual
// hull or dock, including diagonal edges, instead of resolving X and Z
// separately. Probe the immediate step and a short look-ahead so a
// head-on approach glides round the bow without sticking at its tip.
function glance652(s,dt,canGo,ramps){
 const speed=hypot(s.vx,s.vz);
 if(!speed)return false;
 const heading=atan2(s.vx,-s.vz),reverse=s.speed<0?-1:1;
 const hand=abs(s.steer)>.08?Math.sign(s.steer)*reverse:s.escape652||1;
 for(let i=1;i<=18;i++)for(let side=0;side<2;side++){
  const bend=(side?-hand:hand)*i*PI/18,angle=heading+bend;
  const dx=sin(angle),dz=-cos(angle);
  const retained=.54+.46*max(0,cos(bend)),pace=speed*retained;
  const x=s.x+dt*pace*dx,z=s.z+dt*pace*dz;
  if(!clear(s,x,z,canGo,ramps)||!clear(s,s.x+.14*dx,s.z+.14*dz,canGo,ramps))continue;
  s.x=x;s.z=z;s.vx=pace*dx;s.vz=pace*dz;
  // Ease the bow onto the new course independently of the camera.
  s.escape652=Math.sign(bend);s.guide652=angle+(reverse<0?PI:0);
  s.deflect652=.24;
  return speed*sin(min(PI/2,abs(bend)))
 }
 return false
}
function contact(s,canGo,ramps){
 const distance=hypot(s.vx,s.vz)*STEP,n=max(1,Math.ceil(distance/.058)),dt=STEP/n;
 let hit=0;
 for(let i=0;i<n;i++){
  const x=s.x+s.vx*dt,z=s.z+s.vz*dt;
  if(clear(s,x,z,canGo,ramps)){s.x=x;s.z=z;continue}
  if(s.kind==='ski'&&!s.beaching){
   const glancing=glance652(s,dt,canGo,ramps);
   if(glancing!==false){hit=max(hit,glancing);continue}
  }
  // Keep the component tangent to a contact, never advance through a
  // corner, and allow the next reverse input to release the front axle.
  const slideX=clear(s,x,s.z,canGo,ramps),slideZ=clear(s,s.x,z,canGo,ramps);
  if(slideX&&(!slideZ||abs(s.vx)>=abs(s.vz))){
   hit=max(hit,abs(s.vz));s.x=x;s.vz=0;s.vx*=.976
  }else if(slideZ){
   hit=max(hit,abs(s.vx));s.z=z;s.vx=0;s.vz*=.976
  }else{
   hit=max(hit,hypot(s.vx,s.vz));s.vx=s.vz=0;break
  }
 }
 s.impact=hit;
 if(hit>1)s.contact=min(1,hit*.16)
}
function motor(s,gas,boost,jet){
 const v=s.speed,goal=gas<0?gas*(jet?1.56:1.96):gas*rentalSpeed(s.kind,boost);
 let force;
 if(abs(gas)<.024)force=jet?.16+abs(v)*.21:.47+abs(v)*.34;
 else if(gas*v<-.01)force=jet?5.35:7.15*(.25+.75*abs(gas));
 else if(abs(v)>abs(goal))force=jet?1.45:2.62;
 else force=gas<0?1.83:jet?(boost?4.9:3.36):(boost?5.32:2.74);
 const speed=toward(v,goal,force*STEP);
 s.load=close(s.load,signed((speed-v)/(STEP*(jet?3.2:4.3))),7);
 return speed
}
function powered(s,gas,boost,jet){
 if(s.air)return;
 const v=motor(s,gas,boost,jet),pace=abs(v);
 // Steering and throttle are independent. A moving ski keeps rudder
 // authority with the throttle released. The same lock is available
 // with and without boost, including when accelerating out of contact.
 const authority=max(min(1,abs(gas)*1.55),.82*min(1,pace/.65));
 const rate=jet?s.steer*2.50*authority*Math.sign(v||gas):
  v*Math.tan(.596*s.steer/(1+(pace/6.36)**1.53))/1.27;
 s.rate=close(s.rate,rate,jet?15.8:13.8);
 if(pace<.01&&!gas)s.rate=0;
 s.yaw+=STEP*s.rate;
 if(jet&&s.deflect652>0){
  s.deflect652-=STEP;
  const adjust=turn(s.yaw,s.guide652);
  if(abs(adjust)<.038||s.speed*gas<-.01)s.deflect652=0;
  else s.yaw+=clamp(adjust*.145,-.068,.068)
 }else if(jet)s.escape652=0;
 const S=sin(s.yaw),C=cos(s.yaw);
 // Preserve lateral momentum in the new local frame. Tires bite again
 // as the handlebars straighten; a hull sheds lateral speed more slowly.
 const grip=jet?(s.deflect652>0?1.8:5.65):(s.dirt?12.1:15.2)-(s.dirt?6.12:6.23)*min(1,abs(s.rate)*pace/9);
 const drift=(s.vx*C+s.vz*S)*Math.exp(-grip*STEP);
 s.vx=S*v+C*drift;s.vz=-C*v+S*drift;
 const turnLoad=signed(s.rate*v/(jet?9:10));
 s.lean=close(s.lean,turnLoad,7.4)
}
function quad(s,ramps){
 const road=ramps===tables,S=sin(s.yaw),C=cos(s.yaw);
 const height=(x,z)=>road?terrain(x,z,s.y):rampHeight(x,z,ramps);
 const ground=height(s.x,s.z);
 // Sample the whole wheelbase so each axle meets the crest at a different
 // time. Keep the suspension on the near layer at the bridge abutments.
 const front=height(s.x+.635*S,s.z-.635*C),rear=height(s.x-.635*S,s.z+.635*C);
 const slope=clamp((front-rear)/1.27,-.74,.74);
 const roll=(height(s.x+.38*C,s.z+.38*S)-height(s.x-.38*C,s.z-.38*S))/.76;
 let tilt=-atan2(slope,1);
 if(!s.air)for(const q of ramps){
  const d=(s.x-q.lip)*q.side,along=s.vx*q.side;
  if(d<0||d>=along*STEP||along<1.7||abs(s.z-q.z)>q.width*.5)continue;
  s.air=true;s.airTime=0;s.y=ground;
  // A takeoff uses the actual 1.43 lip derivative of the sculpted
  // dirt. A glancing approach or feathered edge gives less vertical lift.
  const slopeAtLip=road?1.43*clamp(ground/q.height,0,1):1;
  s.vy=along*q.height/q.length*slopeAtLip;
  s.takeoffs++;s.spring=0;break
 }
 s.ramp=ground>.001;
 if(s.air){
  s.airTime+=STEP;
  s.y+=s.vy*STEP-.5*gravity*STEP*STEP;s.vy-=gravity*STEP;
  tilt=-atan2(s.vy,abs(s.speed)+2.35)*.6*Math.sign(s.speed);
  if(s.y<=ground){
   s.air=false;s.landings++;
   // Landing energy is relative to the downslope under the tires.
   s.spring=clamp((s.speed*slope-s.vy)*.66,0,3.65);s.y=ground;s.vy=0
  }
 }else s.y=ground;
 // A sprung body floats over minor rollers while unloaded wheels extend.
 // Compression and rebound damping are distinct to keep landings weighty.
 const load=s.air?-.023:clamp((ground-(front+rear)*.5)*.64,-.036,.077);
 s.spring+=(191*(load-s.compression)-(s.spring>0?14:18)*s.spring)*STEP;
 s.compression=clamp(s.compression+s.spring*STEP,-.042,.143);
 s.pitch=close(s.pitch,tilt-(s.air?0:.086*s.load)+.035*s.contact,17);
 s.bank=close(s.bank,-.133*s.lean-(s.air?0:clamp(atan2(roll,1),-.46,.46)),12);
 s.roll=(s.roll+s.speed*STEP/.305)%(2*PI);
 // Each hub follows its own patch of dirt, including diagonal approaches
 // with a single wheel on the ramp. Axle springs move relative to the body.
 for(let i=0;i<4;i++){
  const dx=i<2?-.445:.445,dz=i%2?.635:-.635;
  const x=s.x-dx*C+dz*S,z=s.z-dx*S-dz*C;
  const h=height(x,z);
  const rut=.012*sin(1.26*x+.8*z)+.009*sin(3.12*z-x*1.93);
  const gap=h+rut-s.y+dz*sin(s.pitch)-dx*sin(s.bank)+s.compression;
  const axle=s.air?-.108:clamp(gap,-.143,.154);
  const v=s.struts[i]+=((axle-s.wheels[i])*1480-s.struts[i]*52)*STEP;
  s.wheels[i]=clamp(s.wheels[i]+v*STEP,-.145,.16)
 }
}
// Paddle strokes can turn a stationary kayak. Ease off the throttle and
// the hull glides straight, with stronger resistance to sideways drift.
function paddle(s,gas,boost){
 const goal=gas*(gas<0?1.65:rentalSpeed('kayak',boost));
 const braking=gas*s.speed<0;
 const v=toward(s.speed,goal,STEP*(braking?4.1:abs(gas)>.02?(boost?2.9:2.1):.41+.39*abs(s.speed)));
 s.rate=close(s.rate,s.steer*(1.95-.077*abs(v)),11);
 s.yaw+=s.rate*STEP;
 const S=sin(s.yaw),C=cos(s.yaw),slip=close(s.slip,-.17*v*s.rate,8.3);
 s.vx=v*S+slip*C;
 s.vz=-v*C+slip*S;
 s.lean=close(s.lean,.21*s.steer*min(1,abs(v)/2),8)
}
function wipeout(s){
 s.mode=2;s.wipe=1.57;s.stance=0;s.air=false;s.vy=0;
 s.vx=s.vz=s.speed=s.slip=0;s.falls++
}
// A stroke must already be moving the board shoreward as the face arrives.
// Dynamics use the same signed crest distance, tangent and height as the mesh.
const face61={};
function leaveWave(s){
 // Preserve the world velocity and heading through the handoff. The wave
 // can pass under us during recovery without causing a second pop-up.
 s.mode=0;s.gliding=false;s.recover=.85;s.lip61=false;s.hop=false;s.carve=0
}
function surf(s,gas,boost,t){
 if(s.mode===2){
  s.wipe-=STEP;
  if(s.wipe<=0){s.mode=0;s.recover=1.25;s.wipe=0}
  return
 }
 s.recover=max(0,s.recover-STEP);
 const f=surfFace(s.x,s.z,t,face61);
 const pressing=gas>.15,turning=abs(s.steer);
 if(!s.mode&&s.z>65&&s.recover<=0&&gas>.23&&-s.vz>.45&&cos(s.yaw)>.39&&
    f.offset<.24&&f.offset>-.68*f.span&&f.height>.55){
  s.mode=1;s.gliding=false;s.rest=0;s.hop=false;s.carve=0;s.returnTurn=0
 }
 if(s.mode===1){
  s.rest+=STEP;
  const pastCrest=f.offset>.78,offFace=f.offset< -f.span||f.height<.12;
  if(pastCrest||offFace)s.gliding=true;
  s.returnTurn=max(0,(s.returnTurn||0)-STEP);
  const entering=f.speed+s.vz-f.slope*s.vx;
  // The approaching face can engage the rail again during a cutback.
  // Catch it low on the face, before the rider crosses the crest.
  if(s.gliding&&!s.air&&pressing&&s.rest>.8&&f.height>.46&&
     f.offset>-.94*f.span&&f.offset<-.31*f.span&&entering>2.1&&
     (s.vz>-.42||cos(s.yaw)<.48&&abs(s.vx)>1.65)){
   const side=abs(s.vx)>.9?Math.sign(s.vx):Math.sign(s.steer)||Math.sign(s.vx)||1;
   const roomOnFace=clamp((13-side*(s.x+23))/14,.10,1);
   s.returnYaw=side*(.27+.75*roomOnFace);
   s.returnTurn=.84;
   s.gliding=false;s.carve=0
  }
  if(!s.air&&(hypot(s.vx,s.vz)<1.35&&s.rest>.7||gas<-.3))leaveWave(s)
 }
 // Let the rider finish the push-up while the wave picks up the board.
 s.stance=toward(s.stance,s.mode,STEP*(s.mode?1.78:2.02));
 s.boosting=!!boost;
 const pull=stroke65(s,STEP,s.mode?0:gas,boost);
 if(s.mode===1){
  if(s.air)return;
  const draw=clamp((gas-.15)/.85,0,1);
  const pace=hypot(s.vx,s.vz);
  const onFace=!s.gliding&&f.offset<=.78&&f.offset> -f.span&&f.height>.12;
  // Turn the board with the rail and ease the velocity around behind it.
  // On the face, a committed turn can aim across the slope and out
  // through the shoulder. On flat water the same board drifts farther.
  if(turning>.56&&s.steer*s.carve>=0)s.carve+=Math.sign(s.steer)*STEP;
  else s.carve=toward(s.carve,0,STEP*3.35);
  const cut=clamp((abs(s.carve)-.55)/1.0,0,1);
  const heading=Math.sign(s.steer)*(1.27+.68*cut)*turning;
  const yawRate=onFace?2.12:1.02;
  const rejoining=s.returnTurn>0;
  const desiredYaw=s.gliding?s.yaw+s.steer*.76:rejoining?s.returnYaw:heading;
  s.rate=close(s.rate,clamp(turn(s.yaw,desiredYaw)*5,-(rejoining?3.65:yawRate),rejoining?3.65:yawRate),9);
  s.yaw+=STEP*s.rate;
  let vx=s.vx,vz=s.vz;
  const S=sin(s.yaw),C=cos(s.yaw);
  if(onFace&&pressing){
   if(rejoining){
    // A loaded rail turns the incoming speed down the face. The moving
    // swell adds forward drive while the board finishes its turn.
    const rebound=atan2(vx,-vz);
    const redirected=rebound+clamp(turn(rebound,s.returnYaw)*7,-4.6,4.6)*STEP;
    vx=sin(redirected)*pace;
    vz=-cos(redirected)*pace;
    vz-=STEP*4.6*draw
   }
   // The moving swell gives the board its initial push. After that,
   // forward speed comes from the face slope and the rider's trim.
   const takeoff=max(0,1-s.rest/.74);
   vz-=STEP*takeoff*max(0,f.speed+1.65+vz)*8.3;
   const face=clamp(1+f.offset/f.span,0,1);
   const slope=6*face*(1-face)*f.height/f.span;
   const downhill=3.15+min(3.2,slope*9.81);
   vx+=STEP*S*draw*(boost?3.75:2.88);
   vz-=STEP*max(-.34,C)*draw*(downhill+(boost?1.55:0));
  }
  // Standing over the board keeps it planing after it outruns the
  // crest. Releasing forward settles the board into the water again.
  const drag=s.gliding? (pressing?.035+.009*pace:.83+.058*pace)
   :(pressing?.23:1.5)+.047*pace;
  const remain=Math.exp(-STEP*drag);
  // A carve redirects momentum. Projecting velocity onto the board's
  // nose here would brake it even when the rider has a clean rail.
  const drift=atan2(vx,-vz);
  const edge=turn(drift,s.yaw);
  const course=drift+clamp(edge*(s.gliding?3.6:4.6),-2.7,2.7)*STEP;
  const carry=hypot(vx,vz)*remain;
  s.vx=sin(course)*carry;
  s.vz=-cos(course)*carry;
  s.lean=close(s.lean,s.steer*.53+.27*signed(s.rate*.66),8);
  s.lip61=onFace&&boost&&!s.hop&&cut>.68&&f.offset>-1.6&&f.height>.83&&s.z>65;
  if(onFace&&!rejoining&&cut>.96&&turning>.56&&!s.lip61)s.gliding=true;
 }else{
  const power=gas*(gas<0?1.40:rentalSpeed('surfboard',boost));
  // Stroke timing is independent of speed. Water drag eases a released
  // board to a stop and damps lateral inertia after a peel.
  const v=close(s.speed,power*pull,abs(gas)>.03?2.34:1.54);
  s.rate=close(s.rate,s.steer*(1.98-.125*min(3,abs(v))),8.2);
  s.yaw+=s.rate*STEP;
  const S=sin(s.yaw),C=cos(s.yaw),slide=close(s.slip,0,3.1);
  s.vx=v*S+slide*C;s.vz=-v*C+slide*S;
  s.lean=close(s.lean,.13*s.steer,8)
 }
}
// Walk with the board on the dry beach. Separate get-off and get-on
// depths prevent repeated mounting when standing in the wash.
function walkBoard(s,gas,boost,canGo,ramps){
 const releasing=s.boardStep==='launch',lifting=s.boardStep==='land';
 if(releasing||lifting){
  const u=clamp((s.stepAge+=STEP)/.91,0,1);
  s.hand61=releasing?1-u:u;
  s.stance=1-clamp((.60-s.hand61)*2,0,1);
  s.vx=s.vz=s.speed=s.slip=s.lean=0;
  s.y=close(s.y,-shoreDepth(s.z)*s.hand61,11);
  s.pitch=close(s.pitch,0,11);s.bank=close(s.bank,0,11);
  if(u===1){
   s.boardStep=releasing?'':'carry';
   if(releasing){s.recover=1.1;s.sampled=false;s.effort65=1}
  }
  return
 }
 const carrySpeed=boost?5.3125:3.65;
 const speed=carrySpeed*min(1,hypot(s.walkX||0,s.walkZ||0));
 s.vx=close(s.vx,(s.walkX||0)*carrySpeed,15);
 s.vz=close(s.vz,(s.walkZ||0)*carrySpeed,15);
 if(speed>.14)s.yaw+=turn(s.yaw,atan2(s.vx,-s.vz))*(1-Math.exp(-STEP*17));
 contact(s,canGo,ramps);s.y=-shoreDepth(s.z);s.speed=hypot(s.vx,s.vz);
 if(s.z>62.65&&s.vz>.18){s.boardStep='launch';s.stepAge=0}
}
// A ski rides on three lengthwise samples, with a separate pair across
// the chine for roll. Launch at the *physical* lip rather than when the
// forward sample falls past it. Reverse/side approaches cannot catapult.
function takeoff(s,up,t,crest){
 let closeRamp=false;
 for(const j of jumps){
  const x=s.x-j.x,z=s.z-j.z;
  if(x*x+z*z>21*21)continue;
  const along=x*j.s+z*j.c,w=abs(x*j.c-z*j.s);
  const forward=s.vx*j.s+s.vz*j.c;
  // Keep the approach to a ramp planted. A swell should never take
  // priority over the lip in the final second of the run-up.
  if(w<j.width+.8&&along<j.half+1.35&&along> -j.half-1.35-max(0,forward))closeRamp=true;
  if(forward<1.6||w>j.width-.25||along<j.half||along-forward*STEP>=j.half)continue;
  const rise=(lip(j.half,j)-lip(j.half-.01,j))/.01;
  s.vy=forward*rise+(heave(j.x,j.z,t)-heave(j.x,j.z,t-STEP))/STEP;
  s.y=lip(j.half,j)+heave(j.x,j.z,t)+.041;
  s.pitch=-atan2(rise,1);
  s.air=true;break
 }
 // Take off where a rising hull begins to outrun the wave. The
 // incoming breaker is sampled from the exact same face as the board.
 // A normal throttle can clear a breaking lip; on the straight, boost
 // builds a larger impulse. Small offshore chop never steals steering.
 if(!s.air&&!closeRamp&&s.rest<=0&&s.speed>4.7&&crest>.22&&s.waterSpeed>1.04&&up<s.waterSpeed-.16){
  const f=surfFace(s.x,s.z,t,face61);
  const crossing=s.vz-f.slope*s.vx;
  if(f.height>.56&&abs(f.offset)<1.4&&crossing>1.65){
   s.vy=clamp(.63*s.waterSpeed+.125*crossing,.9,4.35);
   s.air=true
  }else if(s.speed>8.1&&crest>.35&&s.waterSpeed>1.48&&abs(s.steer)<.22){
   s.vy=min(2.5,s.waterSpeed+.035*s.speed);
   s.air=true
  }
 }
 if(s.air){s.airTime=0;s.takeoffs++}
}
const boardSurface25={};
function hull(s,t,board){
 const x=s.x,z=s.z,S=sin(s.yaw),C=cos(s.yaw);
 const surface=board&&boardWater25(x,z,PI-s.yaw,t,boardSurface25);
 const h=board?surface.y:waterHeight(x,z,t);
 const n=!board&&waterHeight(x+S*.87,z-C*.87,t),b=!board&&waterHeight(x-S*.87,z+C*.87,t);
 const l=!board&&waterHeight(x-C*.44,z-S*.44,t),r=!board&&waterHeight(x+C*.44,z+S*.44,t);
 const pace=abs(s.speed),plane=board?0:min(1,pace/6.3);
 const water=board?h:.6*h+.2*(n+b),rise=.041*plane;
 const crest=(board?water:support(x,z,t,water))+rise;
 s.ramp=crest>water+rise+.001;
 const up=s.sampled?clamp((water-s.previousWater)/STEP,-3.8,3.8):0;
 s.sampled=true;s.previousWater=water;
 const slope=s.ramp?atan2(support(x-S*.39,z+C*.39,t,b)-support(x+S*.39,z-C*.39,t,n),.78):atan2(b-n,1.74);
 let pitch=board?surface.pitch:slope-(.034*plane+.143*max(0,s.load)*(1-.84*plane));
 let bank=(board?surface.bank:atan2(l-r,.88))+s.lean*(board?.43:.39);
 if(!board){
  s.rest=max(0,s.rest-STEP);
  s.splash=max(0,s.splash-STEP*1.86)
 }
 if(s.air){
  s.airTime+=STEP;s.y+=STEP*s.vy-.5*gravity*STEP*STEP;s.vy-=gravity*STEP;
  if(!board){
   pitch=-.79*atan2(s.vy,pace+1.05);
   bank=s.bank*.88
  }
  if(s.y<=crest&&s.vy<=0){
   if(board&&s.vy< -1.12&&abs(s.lean)>.86)wipeout(s);
   s.air=false;s.landings++;s.y=crest;
   if(!board){
    const impact=clamp(up-s.vy,1.25,7);
    s.spring=.6*impact;s.splash=clamp(impact/5,.35,1);
    s.rest=.52
   }
   s.vy=0
  }
 }else{
  s.y=crest;s.waterSpeed=close(s.waterSpeed,up,19);
  s.vy=s.waterSpeed;
  if(!board)takeoff(s,up,t,crest)
 }
 if(!board){
  // Buoyancy damps the landing once, with no artificial timeout in air.
  s.spring+=(-152*s.compression-15*s.spring)*STEP;
  s.compression=clamp(s.compression+s.spring*STEP,-.026,.135)
 }
 s.pitch=board&&!s.air?pitch:close(s.pitch,pitch,13.7);
 s.bank=board&&!s.air?bank:close(s.bank,bank,9.6);
 if(board&&s.mode===1){
  // A glancing pass beside a solid keeps its tangential velocity.
  // Direct hits still wipe out. Foam and crest height are never walls.
  if(s.impact>3.1){
   if(hypot(s.vx,s.vz)>.68*s.impact)leaveWave(s);
   else wipeout(s)
  }
  else if(!s.hop&&!s.air&&s.rest>.68&&pace>2.32&&s.lip61&&h>.24){
   s.air=true;s.hop=true;s.takeoffs++;s.airTime=0;s.vy=min(3.15,1.14+pace*.32);s.vz-=.6
  }
 }
}

// At the waterline propulsion cuts out. Retain both components of velocity
// through the skid, including sideways drift. Solid props still use contact().
const shoreline=60.09;
function coast(s,jet){
 const pace=hypot(s.vx,s.vz);
 const drag=jet?4.65+.036*pace*pace:7.2+.34*pace*pace;
 const remaining=pace>.04?max(0,1-STEP*drag/pace):0;
 s.vx*=remaining;s.vz*=remaining;
 s.rate=close(s.rate,0,9);s.yaw+=s.rate*STEP;
 s.lean=close(s.lean,0,7);s.load=0;s.throttle=0
}
function groundRide(s,jet){
 const pace=hypot(s.vx,s.vz);
 s.beaching=true;s.ramp=false;s.air=false;s.vy=0;s.spring=0;s.splash=0;
 s.y=close(s.y,jet?.213:-min(.58,(s.z-shoreline)*.39),14);
 s.pitch=close(s.pitch,(jet?.009:.018)*s.speed,10);
 s.bank=close(s.bank,jet?.067:0,8);
 s.compression=close(s.compression,0,12);
 if(!jet)s.roll=(s.roll+s.speed*STEP/.305)%(2*PI);
 if(pace<.04){
  s.stranded=true;s.vx=s.vz=s.speed=s.slip=s.rate=0
 }
}
const open=()=>true,flat=[];
export function stepRide(s,steer,gas,boost,time,canGo=open,ramps=flat){
 if(s.kind==='surfboard'&&!s.boardStep){
  const axis=signed(steer),amount=max(0,(abs(axis)-.035)/.965);
  s.steer=close(s.steer,Math.sign(axis)*amount*(.62+.38*amount),8.5)
 }else s.steer=close(s.steer,signed(steer),s.kind==='ski'?21:11.55);
 s.throttle=gas=signed(gas);s.contact*=.957;
 const jet=s.kind==='ski',board=s.kind==='surfboard',kayak=s.kind==='kayak';
 if(s.kind==='atv')s.dirt=ramps===tables&&dirt(s.x,s.z);
 if(board&&s.boardStep){walkBoard(s,gas,boost,canGo,ramps);return s}
 if(kayak)paddle(s,gas,boost);
 else if(s.beaching)coast(s,jet);
 else if(board)surf(s,gas,boost,time);else powered(s,gas,boost,jet);
 const speed=hypot(s.vx,s.vz);
 if(speed>cap){s.vx*=cap/speed;s.vz*=cap/speed}
 contact(s,canGo,ramps);
 const S=sin(s.yaw),C=cos(s.yaw);
 s.speed=s.vx*S-s.vz*C;s.slip=s.vx*C+s.vz*S;
 if(abs(s.yaw)>PI)s.yaw=atan2(S,C);
 if(board&&s.z<=60.60&&s.vz<0&&!s.air){
  s.mode=0;s.wipe=0;s.boardStep='land';s.stepAge=0;s.hand61=0;s.stance=max(s.stance,.02)
 }
 if(s.shoreRide&&!board&&!kayak&&!s.air&&(s.beaching||(jet?s.z<=shoreline:s.z>=shoreline+1.05))){
  groundRide(s,jet)
 }else if(jet||board||kayak)hull(s,time,board||kayak);else quad(s,ramps);
 return s
}
export function driveRide(s,dt,steer,gas,boost,time,canGo=open,ramps=flat){
 if(!Number.isFinite(dt+gas+steer+time)||dt<=0)return s;
 s.accumulator+=min(dt,.25);
 while(s.accumulator>=STEP-1e-10){
  s.accumulator-=STEP;
  stepRide(s,steer,gas,boost,time-s.accumulator,canGo,ramps)
 }
 return s
}

// The room relays a compact, bounded animation sample. Movement and
// checkpoint validation always use the separate authoritative x/z stream.
const fields=['speed','pitch','bank','steer','lean','y','compression','stance','wipe'];
const scales=[100,1000,1000,1000,1000,200,1000,1000,900];
export function packRide(s){
 // The two board-only pose channels are free on motor vehicles. Preserve
 // packet length, sign bounds, legacy board wipeouts and the reset marker.
 return s&&fields.map((k,i)=>{
  // Compression is unused on boards. Send paddle effort with a small
  // sentinel so peers can distinguish an idle board from a legacy packet.
  const value=s.kind==='surfboard'&&i===6?(s.mode||s.boardStep||abs(s.throttle)<=.035?.001:Math.sign(s.throttle)*(s.boosting?.003:.002)):
   s.kind==='surfboard'&&i===8&&s.hand61?-s.hand61:s.kind!=='surfboard'&&i===8?(s.beaching?-1:s.air?1:0):
   s.kind==='ski'&&i===7?s.splash:s[k];
  return clamp(Math.round(scales[i]*value),-1500,1500)
 })
}
export function readRide(s,packet,dt){
 if(!Array.isArray(packet)||packet.length!==9||!packet.every(Number.isFinite))return false;
 const w=1-Math.exp(-dt*17);
 for(let i=0;i<fields.length;i++){
  const k=s.kind==='ski'&&i===7?'splash':fields[i],target=clamp(packet[i],-1500,1500)/scales[i];
  s[k]+=(target-s[k])*w
 }
 if(s.kind==='surfboard'){s.mode=packet[8]>0?2:packet[7]>480?1:0;s.hand61=clamp(-packet[8]/900,0,1);s.wipe=max(0,s.wipe);
  // Older players only transmit speed. New clients distinguish active
  // strokes from a gliding board even on the first packet from rest.
  const effort=packet[6]===0?clamp(s.speed*.68,-1,1):abs(packet[6])<2?0:Math.sign(packet[6]);
  s.compression=0;
  stroke65(s,Math.min(dt,.09),s.mode||s.hand61?0:effort,packet[6]===0?abs(s.speed)>1.44:abs(packet[6])===3)
 }
 else{
  s.beaching=packet[8]<0;
  s.wipe=s.stance=0
 }
 s.air=s.kind==='ski'?packet[8]>0:s.kind==='atv'&&s.y>terrain(s.x,s.z,s.y)+.15;s.roll=(s.roll+s.speed*dt/.305)%(2*PI);
 if(s.kind==='atv'){
  s.dirt=dirt(s.x,s.z);s.slip=-s.lean*abs(s.speed)*.11;
  for(let i=0;i<4;i++){
   const dx=i<2?-.445:.445,dz=i%2?.635:-.635;
   s.wheels[i]=s.air?-.065:clamp(dz*sin(s.pitch)-dx*sin(s.bank)+s.compression,-.143,.154)
  }
 }
 return true
}
