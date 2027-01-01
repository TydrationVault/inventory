import {onTrack62} from './terrain518.js';
import {courses,ramps518} from './courses518.js';
import {createRide,stepRide,STEP} from './ride518.js';
import {waveHeight} from './waves518.js';

// Simulate the two pilot lines with player physics. One periodic lap per
// course, sampled on the room clock, shared by both visitors. No contact
// with local avatars or frame-rate-dependent resimulation after reconnect.
const laps={};
const atvLane=(x,z)=>onTrack62(x,z,-.35);
const fields=['x','z','yaw','speed','steer','lean','pitch','bank','y','compression','slip','air','dirt'];
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const clamp=x=>Math.max(-1,Math.min(1,x));
export function pilotLap(kind){
 const {gates}=courses[kind],jet=kind==='ski',n=gates.length;
 const s=createRide(kind,{x:gates[0][0],z:gates[0][1],yaw:jet?Math.atan2(gates[1][0]-gates[0][0],gates[0][1]-gates[1][1]):Math.atan2(-.819,-.574),speed:5});
 if(kind==='atv')s.y=3.92;
 let target=1,lap=0;
 const frames=[];
 for(let i=0;i<260/STEP;i++){
  const [x,z]=gates[target],next=gates[(target+1)%n];
  const range=Math.hypot(x-s.x,z-s.z);
  if(range<(jet?5.25:3.3)){
   if(!target&&++lap===2)break;
   target=(target+1)%n;
  }
  const desired=Math.atan2(x-s.x,s.z-z);
  const corner=Math.abs(wrap(Math.atan2(next[0]-x,z-next[1])-desired));
  const error=wrap(desired-s.yaw),steer=clamp(error*(jet?2.5:2.3)-s.rate*.23);
  const bend=Math.max(Math.abs(error),Math.min(1,corner)*Math.max(0,1-range/11));
  const speed=jet?(range>10.5&&bend<.23?11.72:8.25-3.2*Math.min(1,bend)):7.3-3.8*Math.min(1,bend);
  const gas=s.speed>speed+.8?-.15:jet?(speed>10?.97:.86):.91;
  stepRide(s,steer,gas,s.speed<speed,i*STEP,jet?undefined:atvLane,ramps518);
  if(lap===1&&i%8===0)frames.push([...fields.map(k=>s[k]),...s.wheels])
 }
 if(lap!==2||!frames.length)throw Error('Visitor course is incomplete');
 return frames
}
export function paceRider(kind,offset){
 const frames=laps[kind]??=pilotLap(kind),n=frames.length;
 const state=createRide(kind,{x:0,z:0});
 // The autopilot looks ahead to steer. Its first sample still lies before
 // the arch, so align race phase to the actual centre of the start gate.
 const [x,z]=courses[kind].gates[0];
 let start=0,nearest=Infinity;
 for(let i=0;i<n;i++){
  const d=(x-frames[i][0])**2+(z-frames[i][1])**2;
  if(d<nearest){start=i;nearest=d}
 }
 return (seconds,heat,side=1)=>{
  // A solo start reuses two visitor rigs and the calibrated pilot lap.
  // Each rider approaches race pace from rest and brakes into turns.
  let elapsed=seconds,phase=offset,shift=0,factor=1;
  const age=heat?Math.max(0,seconds-heat.at):Infinity;
  if(age<=courses[kind].laps*n*STEP*8*1.18+3){
   if(!heat.ai)return null;
   const rate=side>0?.99:.925,launch=1.8;
   phase=start/n;factor=Math.min(1,age/launch);
   elapsed=rate*(age<launch?.5*age*factor:age-launch*.5);
   shift=side*(kind==='ski'?1.7:1.18)*(1-.71*Math.min(1,age/3));
   if(elapsed>=courses[kind].laps*n*8*STEP+.65)return null
  }
  const t=(elapsed/(8*STEP)+phase*n)%n,i=Math.floor(t),a=frames[i],b=frames[(i+1)%n],f=t-i;
  for(let j=0;j<fields.length;j++)state[fields[j]]=a[j]+(j===2?wrap(b[j]-a[j]):b[j]-a[j])*f;
  for(let j=0;j<4;j++)state.wheels[j]=a[j+fields.length]*(1-f)+b[j+fields.length]*f;
  state.x+=shift*Math.cos(state.yaw);state.z+=shift*Math.sin(state.yaw);
  state.speed*=factor;
  state.roll=elapsed*18%(Math.PI*2);
  if(kind==='ski'){
   const water=waveHeight(state.x,state.z,seconds%86400)+.04;
   state.y=state.air>.5?Math.max(state.y,water):water
  }
  state.air=state.air>.5;state.dirt=state.dirt>.5;
  return state
 }
}
