import {courses,ramps518} from './courses518.js';
import {createRide,stepRide,STEP} from './ride518.js';
import {waveHeight} from './waves518.js';

// Simulate the two pilot lines with player physics. One periodic lap per
// course, sampled on the room clock, shared by both visitors. No contact
// with local avatars or frame-rate-dependent resimulation after reconnect.
const laps={};
const fields=['x','z','yaw','speed','steer','lean','pitch','bank','y','compression','slip','air','dirt'];
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const clamp=x=>Math.max(-1,Math.min(1,x));
export function pilotLap(kind){
 const {gates}=courses[kind],jet=kind==='ski',n=gates.length;
 const s=createRide(kind,{x:gates[0][0],z:gates[0][1],yaw:Math.atan2(gates[1][0]-gates[0][0],gates[0][1]-gates[1][1]),speed:5});
 let target=1,lap=0;
 const frames=[];
 for(let i=0;i<180/STEP;i++){
  const [x,z]=gates[target],next=gates[(target+1)%n];
  const range=Math.hypot(x-s.x,z-s.z);
  if(range<(jet?7.5:3.3)){
   if(!target&&++lap===2)break;
   target=(target+1)%n;
  }
  const desired=Math.atan2(x-s.x,s.z-z);
  const corner=Math.abs(wrap(Math.atan2(next[0]-x,z-next[1])-desired));
  const error=wrap(desired-s.yaw),steer=clamp(error*(jet?2.5:2.3)-s.rate*.23);
  const bend=Math.max(Math.abs(error),Math.min(1,corner)*Math.max(0,1-range/11));
  const speed=jet?(range>10.5&&bend<.23?11.72:8.25-3.2*Math.min(1,bend)):7.3-3.8*Math.min(1,bend);
  const gas=s.speed>speed+.8?-.15:jet?(speed>10?.97:.86):.91;
  stepRide(s,steer,gas,s.speed<speed,i*STEP,undefined,ramps518);
  if(lap===1&&i%8===0)frames.push([...fields.map(k=>s[k]),...s.wheels])
 }
 if(lap!==2||!frames.length)throw Error('Visitor course is incomplete');
 return frames
}
export function paceRider(kind,offset){
 const frames=laps[kind]??=pilotLap(kind),n=frames.length;
 const state=createRide(kind,{x:0,z:0});
 return seconds=>{
  const t=(seconds/(8*STEP)+offset*n)%n,i=Math.floor(t),a=frames[i],b=frames[(i+1)%n],f=t-i;
  for(let j=0;j<fields.length;j++)state[fields[j]]=a[j]+(j===2?wrap(b[j]-a[j]):b[j]-a[j])*f;
  for(let j=0;j<4;j++)state.wheels[j]=a[j+fields.length]*(1-f)+b[j+fields.length]*f;
  state.roll=seconds*18%(Math.PI*2);
  if(kind==='ski'){
   const water=waveHeight(state.x,state.z,seconds%86400)+.04;
   state.y=state.air>.5?Math.max(state.y,water):water
  }
  state.air=state.air>.5;state.dirt=state.dirt>.5;
  return state
 }
}
