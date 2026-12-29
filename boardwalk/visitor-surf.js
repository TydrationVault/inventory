import {createRide,driveRide,leaveWave} from './ride518.js';
import {surfFace} from './waves518.js';
import {valid} from './land.js?v=2612271115';
import {rideWater} from './seas.js';
import {rentalBoard173} from './surfer.js';

const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
const turn=(goal,yaw)=>Math.atan2(Math.sin(goal-yaw),Math.cos(goal-yaw));
const clear=(x,z,kind)=>z>=60.44?rideWater(x,z,kind):valid(x,Math.min(60.075,z),0)?.[1]==='sand';
const lanes=[[55,130.5],[69,135.7],[84,141.0]];

export function surfPilot(lane){
 const [x,z]=lanes[lane];
 const s=createRide('surfboard',{x,z});
 const face={};
 let headingOut=false,phase='lineup',first=true,started=false,waited=0,clock=0;
 const steerTo=heading=>clamp(2.4*turn(heading,s.yaw)-.29*s.rate,-1,1);
 const headingTo=(toX,toZ)=>Math.atan2(toX-s.x,s.z-toZ);
 const paddle=(heading,dt,time,speed=1)=>{
  const error=Math.abs(turn(heading,s.yaw));
  driveRide(s,dt,steerTo(heading),error>1.25?Math.min(speed,.68):speed,false,time,clear)
 };
 function trim(f,dt,time){
  // Aim at the middle of the shoulder and match the wave's normal speed.
  // Adding full paddle effort all the way down the face outruns the swell.
  const wiggle=.18*Math.sin(clock*1.26+lane*1.9);
  const heading=clamp((x-s.x)*.25+wiggle,-.60,.60);
  const shoulder=f.span*(.37+.035*Math.sin(clock*.94+lane));
  const target=clamp(f.speed+1.34*(f.offset+shoulder)-f.slope*s.vx,2.35,6.5);
  const pace=Math.hypot(s.vx,s.vz),cos=Math.cos(s.yaw),sin=Math.sin(s.yaw);
  const depth=clamp(1+f.offset/f.span,0,1);
  const slope=6*depth*(1-depth)*f.height/f.span;
  const force=(cos+sin*f.slope)*(1.92+8.25*slope)*cos/Math.hypot(1,f.slope);
  const drag=(.136+.04*pace)*Math.max(0,-s.vz);
  const effort=clamp((drag+2.75*(target+s.vz))/Math.max(1,force),.013,1);
  const gas=s.rest<.56&&f.offset<-.11*f.span?1:.15+.85*effort;
  paddle(heading,dt,time,gas)
 }
 return {
  state:s,
  get phase(){return phase},
  tick(dt,time){
   clock+=dt;
   if(s.boardStep){
    started=false;
    // Walk out of the wash with the board before turning back to sea.
    // The same launch depth and foot placement drive the player.
    if(s.boardStep==='land'||s.boardStep==='coast')headingOut=false;
    if(s.z<60.93)headingOut=true;
    phase=headingOut?'return':'shore';
    s.walkX=clamp((x-s.x)*.29,-.42,.42);
    s.walkZ=headingOut?.54:-.43;
    driveRide(s,dt,0,1,false,time,clear);
    return
   }
   const f=surfFace(s.x,s.z,time,face);
   if(s.mode===1){
    phase='ride';started=true;first=false;
    const lost=f.height<.36||f.offset<-.79*f.span||f.offset>.34||
      s.rest>.65&&s.gliding;
    if(!lost){trim(f,dt,time);return}
    if(s.z<73&&s.vz<-.2){
     // Follow the long foam glide all the way to the shallow-water stop.
     paddle(headingTo(x,59),dt,time,1);
     return
    }
    // A missed wave or spent shore break is a paddle, including the
    // normal stand-to-prone transition. Keep the board's momentum.
    leaveWave(s)
   }
   if(phase==='ride'){phase=s.z<86?'shore':'return';started=false}
   if(phase==='shore'){
    paddle(headingTo(x,58.5),dt,time);

    return
   }
   if(phase==='return'){
    // Make an S-shaped paddle-out in the rider's lane. Commit to
    // turning toward land at the lineup, before the next set arrives.
    if(s.z<z+1.2){paddle(headingTo(x,z+4),dt,time,.98);return}
    phase='turn';waited=0;
   }
   if(phase==='turn'){
    paddle(0,dt,time,.34);
    if(Math.abs(turn(0,s.yaw))<.24){phase='lineup';waited=0}
    return
   }
   waited+=dt;
   const launch=first?lane*.46:.35;
   if(f.slot<=2&&f.offset>-10.2&&f.offset<-3.2&&waited>launch)started=true;
   if(f.offset>.56||f.slot>2)started=false;
   if(s.z<z-3.1||s.z>z+6||Math.abs(s.x-x)>4.5){phase='return';started=false}
   paddle(clamp((x-s.x)*.21,-.36,.36),dt,time,started?1:0)
  }
 }
}

export function surfVisitors(parent,make,visible,animate){
 const surfers=lanes.map((_,i)=>{
  const g=make(i),craft=rentalBoard173(g.root);
  g.root.name='Surf visitor '+(i+1);craft.base.visible=false;
  return {g,craft,pilot:surfPilot(i),i}
 });
 return (time,dt,cam,waterTime)=>{
  for(const {g,craft,pilot,i} of surfers){
   if(Math.hypot(cam.position.x-70,cam.position.z-101)>156&&!cam.userData.telescope518){
    g.root.visible=false;continue
   }
   pilot.tick(dt,waterTime);
   const s=pilot.state,p=g.root;
   p.position.set(s.x,s.y,s.z);
   p.rotation.set(s.pitch,Math.PI-s.yaw,s.bank,'YXZ');
   const update=visible(g,cam,dt,1.9,cam.userData.telescope518?185:112);
   craft.base.visible=p.visible;
   if(!p.visible)continue;
   if(!g.tintSurf657){
    craft.base.traverse(node=>{
     if(node.material&&!Array.isArray(node.material)&&node.material.color&&!node.material.userData?.coastShared)
      node.material.color.lerp({r:[.87,.36,.94][i],g:[.69,.87,.5][i],b:[.34,.72,.63][i]},.21)
    });
    g.tintSurf657=true
   }
   g.model.group.userData.ride518=s;
   if(update||s.boardStep&&s.boardStep!=='carry')animate(g,time,s.boardStep==='carry',null,'surfboard');
   craft.animate(time,Math.abs(s.speed),false,s,{model:g.model,pivot:p})
  }
 }
}
