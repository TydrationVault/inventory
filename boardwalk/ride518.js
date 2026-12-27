import {terrain,bridgeClear,tables} from './terrain518.js';
import {courses,beside} from './courses518.js';
const dirt=(x,z)=>x< -63&&z>=4&&z<=52&&(beside(courses.atv.gates,x,z,4.34,true)||beside(courses.atv.entry,x,z,2.73));
import {waveHeight,surfSet} from './waves518.js';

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
 return (kind==='surfboard'?4.72:kind==='atv'?5.27:6.63)*(boosted?2:1)
}
export function createRide(kind,{x,z,yaw=0,speed=0}){
 return {kind,x,z,yaw,speed,steer:0,slip:0,vx:sin(yaw)*speed,vz:-cos(yaw)*speed,
  y:0,vy:0,bank:0,pitch:0,lean:0,air:false,airTime:0,ramp:false,
  compression:0,spring:0,roll:0,wheels:[0,0,0,0],struts:[0,0,0,0],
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
 // Treat a high lip as a wall from behind or from the side.
 if(s.kind==='atv'&&ramps===tables)return bridgeClear(x,z,s.y)&&terrain(x,z,s.y)<=s.y+.28;
 return s.kind!=='atv'||rampHeight(x,z,ramps)<=s.y+.28
}
function contact(s,canGo,ramps){
 const distance=hypot(s.vx,s.vz)*STEP,n=max(1,Math.ceil(distance/.058)),dt=STEP/n;
 let hit=0;
 for(let i=0;i<n;i++){
  const x=s.x+s.vx*dt,z=s.z+s.vz*dt;
  if(clear(s,x,z,canGo,ramps)){s.x=x;s.z=z;continue}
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
 else if(gas*v<-.01)force=jet?5.35:7.15;
 else if(abs(v)>abs(goal))force=jet?1.45:2.62;
 else force=gas<0?1.83:jet?(boost?4.9:3.36):(boost?5.32:2.74);
 const speed=toward(v,goal,force*STEP);
 s.load=close(s.load,signed((speed-v)/(STEP*(jet?3.2:4.3))),7);
 return speed
}
function powered(s,gas,boost,jet){
 if(s.air&&!jet)return;
 const v=motor(s,gas,boost,jet),pace=abs(v);
 // Water-jet steering is thrust limited. An ATV's wheelbase and reduced
 // high-speed lock determine its turn circle, including in reverse.
 const thrust=.063+.937*abs(gas);
 const rate=jet?s.steer*thrust*1.74*v/(1.35+pace):
  v*Math.tan(.596*s.steer/(1+(pace/5.9)**1.58))/1.27;
 s.rate=close(s.rate,rate,jet?6.65:13.8);
 if(pace<.01)s.rate=0;
 s.yaw+=STEP*s.rate;
 const S=sin(s.yaw),C=cos(s.yaw);
 // Preserve lateral momentum in the new local frame. Tires bite again
 // as the handlebars straighten; a hull sheds lateral speed more slowly.
 const grip=jet?2.23:(s.dirt?12.1:15.2)-(s.dirt?7.48:6.23)*min(1,abs(s.rate)*pace/9);
 const drift=(s.vx*C+s.vz*S)*Math.exp(-grip*STEP);
 s.vx=S*v+C*drift;s.vz=-C*v+S*drift;
 const turnLoad=signed(s.rate*v/(jet?9:10));
 s.lean=close(s.lean,turnLoad,7.4)
}
function quad(s,ramps){
 const road=ramps===tables,S=sin(s.yaw),C=cos(s.yaw);
 const height=(x,z)=>road?terrain(x,z,s.y):rampHeight(x,z,ramps);
 const ground=height(s.x,s.z);
 const slope=(height(s.x+.38*S,s.z-.38*C)-height(s.x-.38*S,s.z+.38*C))/.76;
 const roll=(height(s.x+.38*C,s.z+.38*S)-height(s.x-.38*C,s.z-.38*S))/.76;
 let tilt=-atan2(slope,1);
 if(!s.air)for(const q of ramps){
  const d=road?s.z-q.lip:(s.x-q.lip)*q.side,along=road?s.vz:s.vx*q.side;
  if(d<0||d>=along*STEP||along<1.7||(road?abs(s.x-q.x):abs(s.z-q.z))>q.width*.5)continue;
  s.air=true;s.airTime=0;s.y=ground;
  s.vy=along*q.height/q.length*(road?1.37:1);s.takeoffs++;break
 }
 s.ramp=ground>.001;
 if(s.air){
  s.airTime+=STEP;
  s.y+=s.vy*STEP-.5*gravity*STEP*STEP;s.vy-=gravity*STEP;
  tilt=-atan2(s.vy,abs(s.speed)+2.35)*.6*Math.sign(s.speed);
  if(s.y<=ground){
   s.air=false;s.landings++;
   s.spring=min(3.18,-s.vy*.69);s.y=ground;s.vy=0
  }
 }else s.y=ground;
 s.spring+=(-198*s.compression-16*s.spring)*STEP;
 s.compression=clamp(s.compression+s.spring*STEP,-.027,.135);
 s.pitch=close(s.pitch,tilt-(s.air?0:.086*s.load)+.035*s.contact,17);
 s.bank=close(s.bank,-.133*s.lean-(s.air?0:atan2(roll,1)),12);
 s.roll=(s.roll+s.speed*STEP/.305)%(2*PI);
 // Each hub follows its own patch of dirt, including diagonal approaches
 // with a single wheel on the ramp. Axle springs move relative to the body.
 for(let i=0;i<4;i++){
  const dx=i<2?-.445:.445,dz=i%2?.635:-.635;
  const x=s.x-dx*C+dz*S,z=s.z-dx*S-dz*C;
  const h=height(x,z);
  const rut=.012*sin(1.26*x+.8*z)+.009*sin(3.12*z-x*1.93);
  const gap=h+rut-s.y+dz*sin(s.pitch)-dx*sin(s.bank)+s.compression;
  const axle=s.air?-.079:clamp(gap,-.143,.154);
  const v=s.struts[i]+=((axle-s.wheels[i])*1480-s.struts[i]*52)*STEP;
  s.wheels[i]+=v*STEP
 }
}
function wipeout(s){
 s.mode=2;s.wipe=1.57;s.stance=0;s.air=false;s.vy=0;
 s.vx=s.vz=s.speed=s.slip=0;s.falls++
}
function surf(s,gas,boost,t){
 if(s.mode===2){
  s.wipe-=STEP;
  if(s.wipe<=0){s.mode=0;s.recover=1.25;s.wipe=0}
  return
 }
 s.recover=max(0,s.recover-STEP);
 const front=surfSet(s.x,s.z-.47,t),back=surfSet(s.x,s.z+.47,t);
 const face=(back-front)/.94;
 if(!s.mode&&s.z>66.4&&s.recover<=0&&face>.085&&(front+back)>.17){
  s.mode=1;s.rest=0;s.hop=false
 }
 if(s.mode===1){
  s.rest+=STEP;
  if(s.z<62.5||s.rest>5.8){s.mode=0;s.recover=1.15}
 }
 s.stance=close(s.stance,s.mode,6);
 const carving=s.mode===1;
 const trim=carving?clamp(s.steer*1.14,-1.14,1.14):PI+s.steer*1.03;
 // Catch the swell and pivot down the face. Carving adds a controlled
 // side component. At the beach roll back to prone and face out to sea.
 s.rate=close(s.rate,clamp(turn(s.yaw,trim)*(carving?3.45:3.72),-4.6,4.6),11);
 s.yaw+=s.rate*STEP;
 const push=carving?max(0,face)*9:0;
 const target=carving?clamp(2.62+push+.76*gas+(boost?1.87:0),1.05,7.22):
  gas*(boost?3.25:2.14);
 const S=sin(s.yaw),C=cos(s.yaw);
 s.vx=close(s.vx,target*S,carving?4.2:3.1);
 s.vz=close(s.vz,-target*C*(carving?.81:1)-(carving?.72:0),carving?5:3.1);
 s.lean=close(s.lean,s.steer*s.stance,8)
}
function hull(s,t,board){
 const x=s.x,z=s.z,S=sin(s.yaw),C=cos(s.yaw);
 const h=waveHeight(x,z,t);
 const n=waveHeight(x+S*.87,z-C*.87,t),b=waveHeight(x-S*.87,z+C*.87,t);
 const l=waveHeight(x-C*.44,z-S*.44,t),r=waveHeight(x+C*.44,z+S*.44,t);
 const pace=abs(s.speed),plane=board?0:min(1,pace/6.3);
 const crest=.6*h+.2*(n+b)+.041*plane,previous=s.y;
 const slope=atan2(b-n,1.74);
 const pitch=slope-(board?.028: .034*plane+.143*max(0,s.load)*(1-.84*plane));
 s.pitch=close(s.pitch,pitch,13.7);
 s.bank=close(s.bank,atan2(l-r,.88)+s.lean*(board?.43:.39),9.6);
 // A planing hull can leave a crest when support drops away beneath it.
 const up=clamp((crest-previous)/STEP,-2.7,2.7);
 if(!board&&!s.air&&pace>10.48&&s.vy>.49&&up<s.vy-.079&&s.rest<=0){
  s.air=true;s.takeoffs++;s.airTime=0;s.vy=min(1.74,s.vy+.38)
 }
 if(!board)s.rest=max(0,s.rest-STEP);
 if(s.air){
  s.airTime+=STEP;s.y+=STEP*s.vy-.5*gravity*STEP*STEP;s.vy-=gravity*STEP;
  if(s.y<crest&&s.vy<0||s.airTime>.48){
   if(board&&s.vy< -1.12&&abs(s.lean)>.86)wipeout(s);
   s.air=false;s.landings++;s.y=crest;s.vy=0;
   if(!board)s.rest=.21
  }
 }else{
  s.y=crest;s.vy=close(s.vy,up,26)
 }
 if(board&&s.mode===1){
  if(s.impact>3.1)wipeout(s);
  else if(!s.hop&&!s.air&&s.rest>.68&&pace>3.16&&up<0&&h>.247){
   s.air=true;s.hop=true;s.takeoffs++;s.airTime=0;s.vy=.65+pace*.151
  }
 }
}
const open=()=>true,flat=[];
export function stepRide(s,steer,gas,boost,time,canGo=open,ramps=flat){
 s.steer=close(s.steer,signed(steer),s.kind==='surfboard'?7.2:11.55);
 s.throttle=gas=signed(gas);s.contact*=.957;
 const jet=s.kind==='ski',board=s.kind==='surfboard';
 if(s.kind==='atv')s.dirt=ramps===tables&&dirt(s.x,s.z);
 if(board)surf(s,gas,boost,time);else powered(s,gas,boost,jet);
 const speed=hypot(s.vx,s.vz);
 if(speed>cap){s.vx*=cap/speed;s.vz*=cap/speed}
 contact(s,canGo,ramps);
 const S=sin(s.yaw),C=cos(s.yaw);
 s.speed=s.vx*S-s.vz*C;s.slip=s.vx*C+s.vz*S;
 if(abs(s.yaw)>PI)s.yaw=atan2(S,C);
 if(jet||board)hull(s,time,board);else quad(s,ramps);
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
 return s&&fields.map((k,i)=>clamp(Math.round(scales[i]*s[k]),-1500,1500))
}
export function readRide(s,packet,dt){
 if(!Array.isArray(packet)||packet.length!==9||!packet.every(Number.isFinite))return false;
 const w=1-Math.exp(-dt*17);
 for(let i=0;i<fields.length;i++){
  const k=fields[i],target=clamp(packet[i],-1500,1500)/scales[i];
  s[k]+=(target-s[k])*w
 }
 s.mode=packet[8]>0?2:packet[7]>480?1:0;
 s.air=s.kind==='atv'&&s.y>terrain(s.x,s.z,s.y)+.15;s.roll=(s.roll+s.speed*dt/.305)%(2*PI);
 if(s.kind==='atv'){
  s.dirt=dirt(s.x,s.z);s.slip=-s.lean*abs(s.speed)*.11;
  for(let i=0;i<4;i++){
   const dx=i<2?-.445:.445,dz=i%2?.635:-.635;
   s.wheels[i]=s.air?-.065:clamp(dz*sin(s.pitch)-dx*sin(s.bank)+s.compression,-.143,.154)
  }
 }
 return true
}
