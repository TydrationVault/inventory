import {crossWake683} from './impact683.js';
import {boardWater25} from './board-water25.js';
import {terrain,bridgeClear,bridgeUV,bridgeJump,C as bridgeCos,S as bridgeSin,tables,onTrack62,coastRise689} from './terrain518.js';
import {courses,beside} from './courses518.js';
import {pickup,pitRadius} from './garage-layout.js';
const dirt=(x,z)=>x<=pickup[0]+pitRadius&&z>.35&&z<=59.65+coastRise689(x)&&(onTrack62(x,z)||beside(courses.atv.entry,x,z,pitRadius+.44));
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
 if(kind==='surfboard')return 2.66;
 if(kind==='atv')return 10.54;
 if(kind==='ski')return boosted?13.26:11.90;
 return (kind==='kayak'?2.8:6.63)*(boosted?2:1)
}
export function createRide(kind,{x,z,yaw=0,speed=0,shoreRide=false}){
 return {kind,x,z,yaw,speed,steer:0,slip:0,vx:sin(yaw)*speed,vz:-cos(yaw)*speed,
  y:0,vy:0,bank:0,pitch:0,lean:0,air:false,airTime:0,ramp:false,weight:0,trim:0,stand:0,preload:0,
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
 if(!canGo(x,z,s.kind,s))return false;
 if(s.shoreRide&&z>=shoreline+coastRise689(x))return true;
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
 else force=gas<0?1.83:jet?(boost?6.2:5.10):(2.74+2.58*gas);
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
function liftQuad(s,ground,vy){
 s.air=true;s.airTime=0;s.y=ground;s.vy=vy;s.takeoffs++;s.spring=0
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
 if(road&&!s.air&&ground>4.28){
  const [u,v]=bridgeUV(s.x,s.z);
  const along=-(s.vx*bridgeCos-s.vz*bridgeSin)*Math.sign(u),passed=bridgeJump.lip-abs(u);
  if(passed>=0&&passed<along*STEP&&along>4.5&&abs(v)<bridgeJump.shoulder)
   liftQuad(s,ground,along*bridgeJump.slope*(1+.12*min(1,along/10.54)))
 }
 if(!s.air)for(const q of ramps){
  const x=s.x-q.x,z=s.z-q.z,dx=q.dx??q.side,dz=q.dz??0;
  const d=x*dx+z*dz-q.length,along=s.vx*dx+s.vz*dz;
  if(d<0||d>=along*STEP||along<1.7||abs(x*dz-z*dx)>q.width*.5)continue;
  // A takeoff uses the actual 1.43 lip derivative of the sculpted
  // dirt. A glancing approach or feathered edge gives less vertical lift.
  const slopeAtLip=road?1.43*clamp(ground/q.height,0,1):1;
  liftQuad(s,ground,along*q.height/q.length*slopeAtLip*(1+.09*min(1,along/10.54)));break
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
// The longer hull tracks through the same swell while staying seated.
// Its flat-water strokes and lateral resistance still apply off the face.
const kayakFace660={};
function paddle(s,gas,boost,t){
 const f=surfFace(s.x,s.z,t,kayakFace660);
 const heading=cos(s.yaw),depth=clamp(1+f.offset/f.span,0,1);
 const face=f.height>.36&&f.offset>-(s.kayakSurf?.99:.87)*f.span&&f.offset<.32;
 const same=Math.abs(f.crestZ-(s.kayakCrest??-1000))<.52;
 const ride=face&&(s.kayakSurf&&same&&heading>-.27&&s.speed>1.38||
  gas>.28&&heading>.49&&s.vz< -1.05&&f.offset<-.2);
 const caught=ride&&!s.kayakSurf;
 s.kayakSurf=ride;s.kayakCrest=f.crestZ;
 const goal=gas*(gas<0?1.65:rentalSpeed('kayak',boost));
 const braking=gas*s.speed<0;
 let v=toward(s.speed,goal,STEP*(braking?4.1:abs(gas)>.02?(boost?2.9:2.1):.41+.39*abs(s.speed)));
 if(ride){
  const slope=6*depth*(1-depth)*f.height/f.span;
  const trim=(heading+f.slope*sin(s.yaw))/hypot(1,f.slope);
  const pickup=caught?Math.min(.31,Math.max(0,f.speed+s.vz)*.091):0;
  const push=(.56+7.65*slope)*trim*(.43+.57*max(0,gas));
  const drag=.33+.047*abs(s.speed);
  v=clamp(s.speed+pickup+STEP*(push-drag*s.speed+max(0,gas)*.98+min(0,gas)*4.8),0,6.65)
 }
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
export function wipeByVisitor671(s){
 if(s?.kind!=='surfboard'||s.boardStep||s.mode===2)return false;
 wipeout(s);s.wipe=2.22;
 return true
}
// A stroke must already be moving the board shoreward as the face arrives.
// Dynamics use the same signed crest distance, tangent and height as the mesh.
const face61={};
export function leaveWave(s){
 // Preserve the world velocity and heading through the handoff. The wave
 // can pass under us during recovery without causing a second pop-up.
 s.mode=0;s.gliding=false;s.recover=.88;s.lip61=false;s.hop=false;s.lowPace=0;s.bottomLoad=0
}
function surf(s,gas,t){
 if(s.mode===2){
  s.wipe-=STEP;
  if(s.wipe<=0){s.mode=0;s.recover=1.25;s.wipe=0}
  return
 }
 s.recover=max(0,s.recover-STEP);
 const f=surfFace(s.x,s.z,t,face61);
 const pressing=gas>.15;
 if(!s.mode&&s.z>65&&s.recover<=0&&gas>.25&&-s.vz>.9&&cos(s.yaw)>.50&&
    f.offset<-.2&&f.offset>-.68*f.span&&f.height>.55){
  s.mode=1;s.gliding=false;s.rest=0;s.hop=false;s.lowPace=0;s.waveZ=f.crestZ;s.bottomLoad=0
 }
 if(s.mode===1){
  s.rest+=STEP;
  const pace=hypot(s.vx,s.vz);
  const changedSet=abs(f.crestZ-s.waveZ)>f.speed*STEP+.5;
  s.waveZ=f.crestZ;
  const pastCrest=f.offset>.59,offFace=f.offset< -f.span||f.height<.20;
  if(pastCrest||offFace||changedSet)s.gliding=true;
  // Only a board moving across the lower face can set its rail again.
  // The rebound supplies no automatic steering and never rotates the board.
  const entering=f.speed+s.vz-f.slope*s.vx;
  if(s.gliding&&pressing&&!s.air&&f.height>.43&&pace>1.45&&
     f.offset>-.96*f.span&&f.offset<-.15*f.span&&entering>1.18&&cos(s.yaw)>-.12)
   s.gliding=false;
  const stalled=pace<(s.gliding?1.65:1.12)||s.gliding&&s.vz>1.28&&cos(s.yaw)<-.53;
  s.lowPace=stalled?(s.lowPace||0)+STEP:0;
  if(!s.air&&(s.rest>.55&&s.lowPace>(s.gliding?.36:.51)||gas<-.29)){
   if(s.z<=boardBeach.stand&&s.vz<0){stepOffBoard(s);return}
   leaveWave(s)
  }
 }
 // Let the rider finish the push-up while the wave picks up the board.
 s.stance=toward(s.stance,s.mode,STEP*(s.mode?1.78:2.02));
 s.boosting=s.mode===0&&s.paddleBurst>0;
 if(s.mode!==0)s.paddleBurst=0;
 const pull=stroke65(s,STEP,s.mode?0:gas,s.boosting);
 if(s.mode===1){
  const draw=clamp((gas-.15)/.85,0,1);
  const pace=hypot(s.vx,s.vz);
  const onFace=!s.gliding&&f.offset<=.59&&f.offset> -f.span&&f.height>.20;
  const yawRate=s.air?2.40:onFace?3.55:2.92;
  s.rate=close(s.rate,s.steer*yawRate*(.76+.24*min(1,pace/3)),15);
  s.yaw+=STEP*s.rate;
  if(s.air){
   const drift=atan2(s.vx,-s.vz);
   const edge=turn(drift,s.yaw);
   const steer=s.steer*clamp(abs(edge)*.48,0,.75)*STEP;
   s.vx=sin(drift+steer)*pace;s.vz=-cos(drift+steer)*pace;
   s.lean=close(s.lean,s.steer*.33,6);
   return
  }
  let vx=s.vx,vz=s.vz;
  const S=sin(s.yaw),C=cos(s.yaw);
  if(onFace&&pressing){
   // A trim down the face converts the slope into board speed. Riding
   // uphill works against that gradient. W alone adds no flat-water thrust.
   const face=clamp(1+f.offset/f.span,0,1);
   const slope=6*face*(1-face)*f.height/f.span;
   const alignment=(C+f.slope*S)/hypot(1,f.slope);
   const takeoff=max(0,1-s.rest/.72)*max(0,f.speed+vz)*1.4;
   const force=draw*(alignment*(alignment<0?.72+5.5*slope:1.92+8.25*slope)+takeoff*max(0,alignment));
   vx+=STEP*S*force;
   vz-=STEP*C*force
  }
  // Standing over the board keeps it planing after it outruns the
  // crest. Releasing forward settles the board into the water again.
  const drag=s.gliding?(pressing?.25+.026*pace:.91+.061*pace)
   :(pressing?.136:1.12)+.040*pace;
  const remain=Math.exp(-STEP*drag);
  // A carve redirects momentum. Projecting velocity onto the board's
  // nose here would brake it even when the rider has a clean rail.
  const drift=atan2(vx,-vz);
  const edge=turn(drift,s.yaw);
  const course=drift+clamp(edge*(s.gliding?3.35:4.85),-3.70,3.70)*STEP;
  const carry=hypot(vx,vz)*remain;
  s.vx=sin(course)*carry;
  s.vz=-cos(course)*carry;
  s.lean=close(s.lean,s.steer*.50+.23*signed(s.rate*.66),8);
  s.bottomLoad=max(0,(s.bottomLoad||0)-STEP);
  if(pressing&&onFace&&f.offset<-.45*f.span&&pace>4.15&&s.vz<-1.5)s.bottomLoad=2.9;
  const up=s.vz-f.slope*s.vx;
  s.lip61=pressing&&onFace&&s.bottomLoad>0&&!s.hop&&carry>3.62&&f.height>.60&&
    f.offset>-1.72&&f.offset<.12&&up>-.16&&cos(s.yaw)<.53;
 }else{
  const push=s.boosting&&gas>.15;
  const power=gas*(gas<0?1.40:rentalSpeed('surfboard'));
  const stroke=push?.92+.64*pull:pull;
  // Stroke timing is independent of speed. Water drag eases a released
  // board to a stop and damps lateral inertia after a peel.
  const v=close(s.speed,power*stroke,push?4.25:abs(gas)>.03?2.56:1.54);
  s.rate=close(s.rate,s.steer*(3.20-.20*min(3,abs(v))),14);
  s.yaw+=s.rate*STEP;
  const S=sin(s.yaw),C=cos(s.yaw),slide=close(s.slip,0,3.1);
  s.vx=v*S+slide*C;s.vz=-v*C+slide*S;
  s.lean=close(s.lean,.13*s.steer,8)
 }
}
// The nose is 1.33 m ahead of the pivot. Even at full speed the
// board stops completely in the wash before the first foot steps off.
// Enter farther offshore so a tiny reversal cannot repeat the mount.
export const boardBeach={stop:63.1,launch:64.55,stand:65.1};
const easeBoard=t=>(t=clamp(t,0,1),t*t*(3-2*t));
export function carryBoard(s){
 s.boardStep='carry';s.hand61=s.stance=1;s.stow=0;
 s.y=-shoreDepth(s.z);s.pitch=s.bank=0;s.vx=s.vz=s.speed=s.slip=0
}
export function stepOffBoard(s,stow=false){
 if(s.boardStep==='stow'||s.boardStep==='land'||s.boardStep==='coast')return;
 const deep=s.z>boardBeach.stand;
 if(s.boardStep==='carry'){
  if(stow){s.boardStep='stow';s.stepAge=.43*(s.stow||0)}
  return
 }
 if(s.boardStep==='launch'){
  s.boardStep='land';s.stepAge=s.hand61*1.32;
  return
 }
 if(s.air){s.exitOnLanding=true;return}
 // Bleed off horizontal momentum first, keeping the current stance.
 // Never call leaveWave here. Its correct open-ocean recovery is prone.
 s.boardStep='coast';s.stepAge=0;s.deepExit=deep;
 s.brakeTime=clamp(.30+.035*hypot(s.vx,s.vz),.30,.68);
 s.coastX=s.vx;s.coastZ=s.vz;
 s.steer=s.rate=s.paddleBurst=0;s.boosting=s.exitOnLanding=false;
 s.mode=s.wipe=0;s.hand61=0;s.lip61=s.gliding=s.hop=false
}
function walkBoard(s,canGo,ramps,t){
 const releasing=s.boardStep==='launch',lifting=s.boardStep==='land';
 if(s.boardStep==='coast'){
  const u=clamp((s.stepAge+=STEP)/s.brakeTime,0,1);
  const coast=1-easeBoard(u);
  s.vx=s.coastX*coast;s.vz=s.coastZ*coast;
  contact(s,canGo,ramps);
  s.speed=s.vx*sin(s.yaw)-s.vz*cos(s.yaw);
  s.lean=close(s.lean,0,8);s.effort65=close(s.effort65||0,0,8);
  hull(s,t,true);
  if(u===1&&!s.air){
   s.boardStep='land';s.stepAge=0;s.deepExit=s.z>boardBeach.stand;
   s.startStance=s.stance
  }
  return
 }
 if(s.boardStep==='stow'){
  s.stow=clamp((s.stepAge+=STEP)/.43,0,1);
  s.vx=s.vz=s.speed=0;
  return
 }
 if(releasing||lifting){
  const u=clamp((s.stepAge+=STEP)/1.32,0,1);
  const h=s.hand61=releasing?1-u:u;
  const up=easeBoard(h/.29),step=easeBoard((h-.31)/.33);
  s.stance=up+(1-up)*(lifting?s.startStance||0:0);
  s.vx=s.vz=s.speed=s.slip=s.lean=s.steer=s.rate=0;
  s.effort65=0;
  // Keep the board on the actual swell as we plant the first foot.
  const surface=boardWater25(s.x,s.z,PI-s.yaw,t,boardSurface25);
  const depth=s.deepExit?.92:shoreDepth(s.z);
  s.y=surface.y*(1-step)-depth*step;
  s.pitch=surface.pitch*(1-step);s.bank=surface.bank*(1-step);
  if(u===1){
   if(releasing){
    s.boardStep='';s.recover=1.1;s.sampled=false;
    s.effort65=.15;s.stroke65=0;s.walkX=s.walkZ=0
   }else if(s.deepExit){
    s.boardStep='stow';s.stow=1
   }else carryBoard(s)
  }
  return
 }
 // A new pickup unfolds under the arm, the reverse of putting it away.
 if(s.stow)s.stow=max(0,s.stow-STEP/.43);
 const carrySpeed=5.3125-2.45*easeBoard((s.z-59.8)/4.55);
 const speed=carrySpeed*min(1,hypot(s.walkX||0,s.walkZ||0));
 s.vx=close(s.vx,(s.walkX||0)*carrySpeed,15);
 s.vz=close(s.vz,(s.walkZ||0)*carrySpeed,15);
 if(speed>.14)s.yaw+=turn(s.yaw,atan2(s.vx,-s.vz))*(1-Math.exp(-STEP*17));
 contact(s,canGo,ramps);s.y=-shoreDepth(s.z);s.speed=hypot(s.vx,s.vz);
 if(s.z>boardBeach.launch&&s.vz>.18){
  s.boardStep='launch';s.stepAge=0;s.startStance=0;
  s.vx=s.vz=s.speed=0
 }
}
function takeoff(s,up,t,crest){
 // Take off where a rising hull begins to outrun the wave. The
 // incoming breaker is sampled from the exact same face as the board.
 // A normal throttle can clear a breaking lip; on the straight, boost
 // builds a larger impulse. Small offshore chop never steals steering.
 const rear=max(0,-s.weight),forward=max(0,s.weight);
 // A crest gives the hull its impulse. Loading the bow then pulling
 // back releases extra lift. Weight alone cannot launch on flat water.
 if(!s.air&&s.rest<=0&&s.speed>4.7&&crest>.22&&s.waterSpeed>1.04-.53*rear&&up<s.waterSpeed-.16){
  const f=surfFace(s.x,s.z,t,face61);
  const crossing=s.vz-f.slope*s.vx;
  if(f.height>.56&&abs(f.offset)<1.4&&crossing>1.65){
   const kick=rear*(1.1+.108*s.speed+1.12*s.preload);
   s.vy=clamp((.52*s.waterSpeed+.187*crossing)*(1-.47*forward)+kick,1.25,7.05);
   s.air=true
  }else if(s.speed>8.1&&crest>.35&&s.waterSpeed>1.48&&abs(s.steer)<.22){
   s.vy=min(4.8,(s.waterSpeed+.035*s.speed)*(1-.4*forward)+rear*1.85);
   s.air=true
  }
 }
 if(s.air){s.airTime=0;s.takeoffs++;s.preload=0}
}
const boardSurface25={};
function hull(s,t,board){
 const x=s.x,z=s.z,S=sin(s.yaw),C=cos(s.yaw);
 const surface=board&&boardWater25(x,z,PI-s.yaw,t,boardSurface25);
 const h=board?surface.y:waterHeight(x,z,t);
 const n=!board&&waterHeight(x+S*.87,z-C*.87,t),b=!board&&waterHeight(x-S*.87,z+C*.87,t);
 const l=!board&&waterHeight(x-C*.44,z-S*.44,t),r=!board&&waterHeight(x+C*.44,z+S*.44,t);
 const pace=abs(s.speed),plane=board?0:min(1,pace/6.3);
 const wake=crossWake683(s,s.vx,s.vz,STEP);
 const water=wake+(board?h:.6*h+.2*(n+b)),rise=.041*plane;
 const crest=water+rise;
 s.ramp=false;
 const up=s.sampled?clamp((water-s.previousWater)/STEP,-3.8,3.8):0;
 s.sampled=true;s.previousWater=water;
 const slope=atan2(b-n,1.74);
 let pitch=board?surface.pitch:slope-(.034*plane+.143*max(0,s.load)*(1-.84*plane));
 if(wake>.05&&!s.air)pitch-=clamp(up/(pace+3)*.45,-.29,.29);
 let bank=(board?surface.bank:atan2(l-r,.88))+s.lean*(board?.43:.39);
 if(!board){
  s.weight=close(s.weight,signed(s.trim||0),8.8);
  if(!s.air)s.preload=max(s.weight,s.preload*Math.exp(-STEP*1.28));
  pitch+=s.weight*(.08+.15*plane);
  s.rest=max(0,s.rest-STEP);
  s.splash=max(0,s.splash-STEP*1.86)
 }
 if(s.air){
  s.airTime+=STEP;s.y+=STEP*s.vy-.5*gravity*STEP*STEP;s.vy-=gravity*STEP;
  if(!board){
   pitch=clamp(-.79*atan2(s.vy,pace+1.05)+.33*s.weight,-.73,.65);
   bank=s.bank*.88
  }
  if(s.y<=crest&&s.vy<=0){
   if(s.kind==="surfboard"&&s.mode===1&&s.vy< -1.12&&abs(s.lean)>.86)wipeout(s);
   s.air=false;s.landings++;s.y=crest;
   if(board&&s.mode===1){
    const f=surfFace(s.x,s.z,t,face61);
    if(f.height>.33&&f.offset<.38&&f.offset>-.98*f.span){
     s.gliding=false;s.lowPace=0;s.waveZ=f.crestZ
    }
   }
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
  if(s.kick683&&s.mode!==2&&!s.beaching){
   s.vy=min(6.8,s.kick683*(board?.73:.49)*(board?1:1-.24*s.weight));
   s.air=true;s.airTime=0;s.takeoffs++;s.preload=0
  }else if(!board&&wake<.04)takeoff(s,up,t,crest)
 }
 if(!board){
  s.stand=close(s.stand,s.air?1:0,s.air?23:10);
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
  else if(!s.hop&&!s.air&&s.lip61&&h>.24){
   const f=surfFace(x,z,t,face61);
   const uphill=f.speed+s.vz-f.slope*s.vx;
   const kick=clamp(uphill*.87,0,6.45)/(1+f.slope*f.slope);
   // Convert speed into height along the crest normal. The moving lip
   // also carries the board shoreward without changing its heading.
   s.vz-=kick;s.vx+=kick*f.slope;
   s.air=true;s.hop=true;s.takeoffs++;s.airTime=0;
   s.vy=clamp(.54+uphill*.315+pace*.197+max(0,s.waterSpeed)*.19,1.88,5.42)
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
  s.steer=close(s.steer,Math.sign(axis)*amount*(.83+.17*amount),14)
 }else s.steer=close(s.steer,signed(steer),s.kind==='ski'?21:11.55);
 s.throttle=gas=signed(gas);s.contact*=.957;
 const jet=s.kind==='ski',board=s.kind==='surfboard',kayak=s.kind==='kayak';
 if(s.kind==='atv')s.dirt=ramps===tables&&dirt(s.x,s.z);
 if(board){
  s.paddleCooldown=max(0,(s.paddleCooldown||0)-STEP);
  s.paddleBurst=max(0,(s.paddleBurst||0)-STEP);
  if(boost&&!s.paddleBurstHeld&&!s.mode&&!s.boardStep&&gas>.15&&!s.paddleCooldown){
   s.paddleBurst=.86;s.paddleCooldown=3.0
  }
  s.paddleBurstHeld=boost;
 }
 // Even a last-second launch off a wake must touch down in water.
 if(board&&s.air&&s.vz<0&&s.z<boardBeach.stop+3){
  s.vz=max(s.vz,-max(0,s.z-boardBeach.stop)*4.2)
 }
 if(board&&!s.boardStep&&!s.air&&s.mode!==2&&s.vz<-.001){
  // The distance integral of 1-smoothstep(0,1,t) is exactly 0.5.
  const brake=clamp(.30+.035*hypot(s.vx,s.vz),.30,.68);
  if(s.z<=boardBeach.stop-s.vz*brake*.5)stepOffBoard(s)
 }
 if(board&&s.boardStep){walkBoard(s,canGo,ramps,time);return s}
 if(s.air&&(kayak||board&&!s.mode)){
  s.yaw+=s.steer*1.45*STEP
 }else if(kayak)paddle(s,gas,boost,time);
 else if(s.beaching)coast(s,jet);
 else if(board)surf(s,gas,time);else powered(s,gas,boost,jet);
 const speed=hypot(s.vx,s.vz);
 if(speed>cap){s.vx*=cap/speed;s.vz*=cap/speed}
 const wasAir=s.air;
 contact(s,canGo,ramps);
 const S=sin(s.yaw),C=cos(s.yaw);
 s.speed=s.vx*S-s.vz*C;s.slip=s.vx*C+s.vz*S;
 if(abs(s.yaw)>PI)s.yaw=atan2(S,C);
 if(board&&s.exitOnLanding&&!s.air)stepOffBoard(s);
 if(s.shoreRide&&!board&&!kayak&&!s.air&&(s.beaching||(jet?s.z<=shoreline:s.z>=shoreline+1.05+coastRise689(s.x)))){
  groundRide(s,jet)
 }else if(jet||board||kayak)hull(s,time,board||kayak);else{
  quad(s,ramps);
  // Landing in the park's sand must leave the rider able to steer back
  // onto the course. The pit road and park perimeter still bound rentals.
  if(wasAir&&!s.air)s.recoverAtv=!canGo(s.x,s.z,s.kind);
  else if(s.recoverAtv&&canGo(s.x,s.z,s.kind))s.recoverAtv=false
 }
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
  const value=s.kind==='surfboard'&&i===6?(s.stow?.10+s.stow:s.boardStep==='coast'?.004:s.mode||s.boardStep||abs(s.throttle)<=.035?.001:Math.sign(s.throttle)*(s.boosting?.003:.002)):
   s.kind==='surfboard'&&i===8&&s.hand61?-s.hand61:s.kind!=='surfboard'&&i===8?(s.beaching?-1:s.air?1:0):
   s.kind==='ski'&&i===7?(abs(s.weight)<.022?s.splash:
    // A negative ski spray value carries both trim and splash for peers.
    -(1+Math.round(s.splash*23)*61+Math.round(30+s.weight*30))/1000):s[k];
  return clamp(Math.round(scales[i]*value),-1500,1500)
 })
}
export function readRide(s,packet,dt){
 if(!Array.isArray(packet)||packet.length!==9||!packet.every(Number.isFinite))return false;
 const w=1-Math.exp(-dt*17);
 for(let i=0;i<fields.length;i++){
  const k=s.kind==='ski'&&i===7?'splash':fields[i],target=clamp(packet[i],-1500,1500)/scales[i];
  if(s.kind==='ski'&&i===7){
   const packed=-packet[7]-1;
   s.weight+=((packed>=0?(packed%61-30)/30:0)-s.weight)*w;
   if(packed>=0){s.splash+=(min(1,Math.floor(packed/61)/23)-s.splash)*w;continue}
  }
  s[k]+=(target-s[k])*w
 }
 if(s.kind==='surfboard'){
  const h=clamp(-packet[8]/900,0,1);
  s.hand61=s.hand61==null?h:s.hand61+(h-s.hand61)*w;
  if(abs(s.hand61-h)<.002)s.hand61=h;
  s.boardStep=packet[6]===4?'coast':s.hand61===1?'carry':s.hand61?'land':'';
  s.deepExit=s.z>boardBeach.stand;
  const stow=clamp((packet[6]-100)/1000,0,1);
  s.stow=abs(stow-(s.stow||0))<.02||dt>=1?stow:(s.stow||0)+(stow-(s.stow||0))*w;
  s.mode=packet[8]>0?2:packet[7]>480?1:0;s.wipe=max(0,s.wipe);
  // Older players only transmit speed. New clients distinguish active
  // strokes from a gliding board even on the first packet from rest.
  const effort=s.boardStep?0:packet[6]===0?clamp(s.speed*.68,-1,1):abs(packet[6])<2?0:Math.sign(packet[6]);
  s.compression=0;
  stroke65(s,Math.min(dt,.09),s.mode||s.hand61?0:effort,packet[6]===0?abs(s.speed)>1.44:abs(packet[6])===3)
 }
 else{
  s.beaching=packet[8]<0;
  s.wipe=s.stance=0
 }
 s.air=s.kind==='ski'?packet[8]>0:s.kind==='atv'&&s.y>terrain(s.x,s.z,s.y)+.15;s.roll=(s.roll+s.speed*dt/.305)%(2*PI);
 if(s.kind==='ski')s.stand+=((s.air?1:0)-s.stand)*(1-Math.exp(-dt*(s.air?23:10)));
 if(s.kind==='atv'){
  s.dirt=dirt(s.x,s.z);s.slip=-s.lean*abs(s.speed)*.11;
  for(let i=0;i<4;i++){
   const dx=i<2?-.445:.445,dz=i%2?.635:-.635;
   s.wheels[i]=s.air?-.065:clamp(dz*sin(s.pitch)-dx*sin(s.bank)+s.compression,-.143,.154)
  }
 }
 return true
}
