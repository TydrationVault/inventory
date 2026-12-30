// World-space metres. m is player.target, with forward (sin(yaw), -cos(yaw)).
// mount(m,air,speed,clearance) returns true on success. step(dt,m,air,
// {ax,az,jump,boost,trick,clearance}) receives camera-relative movement
// already transformed into world axes and discrete action presses.
// step/coast write m and air once. Skip normal walk, swimming and integrateJump
// during the ride or an airborne dismount. Read landed, wet and tookOff for
// audio, swimming and replication. dismount(m,air) returns the carried speed.
// coast(dt,m,air,ax,az) continues the same arc until touchdown. reset() drops
// internal state when relocating or leaving the session.
import {valid,surface,headroom,fraction,clamp,airClear671,railSupport,entranceWidth,underpassStart} from './land.js?v=2612271115';
import {sandRise} from './coast-tide.js';
import {onSea,swimLane24} from './seas.js?v=2612271115';
import {waterHeight,roomTime518} from './waves518.js';
import {pierY,rampHeight} from './promenade-layout.js';

const cruise=9.25,surge=21,gravity=18.6,hover=.5,coreGap=.405;
// From a standing start the rise clears all sixteen risers over six metres,
// then meets the 3.15 m upper deck on descent, before the opposite stairs.
const impulse=Math.sqrt(2*gravity*(pierY+1.35));
const lengths={ollie:.48,kickflip:.62};
const decay=(rate,h)=>-Math.expm1(-rate*h);

export function createSovereignMotion(){
 const state={mount,step,coast,dismount,reset,pause};
 const from={x:0,y:0,z:0},to={...from};
 let vx,vz,spring,clearance,ground,trickTime,boostHeld,ahead,hold;

 // The original camera segment tracer indexes the actual stairs, hulls,
 // furniture and static + dynamic solids. Cast through the accepted layer
 // only, so the overhead pier cannot pull a rider out of the lower passage.
 // For open water and sand the vertical ray hits the animated heightfield
 // directly. Neither branch traverses the render scene or its particles.
 function down(x,z,y,allowance,time,out){
  const f=surface(x,z,y);
  const sea=!f&&onSea(x,z);
  // The 24 cm margin beyond the pier is a ceiling only for the lower
  // passage. A rider crossing its cap from above must be able to leave.
  const rim=f?.[1]==='sand'&&z>=underpassStart&&z<60.15&&
   Math.abs(x)<=entranceWidth(z)+.24&&y>rampHeight(z);
  const rail=(rim||sea)&&railSupport(x,z,y+allowance);
  if(sea&&!rail){
   if(!swimLane24(x,z))return false;
   out.ground=waterHeight(x,z,time);out.wet=true;out.ceiling=Infinity;
   return true
  }
  let floor=rail&&airClear671(x,z,y+allowance)?rail:valid(x,z,y,clearance);
  if(!floor&&allowance>0){
   // Low props and rails have real support above their lower collider.
   // Only use a higher sample if the raised rider still fits there.
   floor=valid(x,z,y+allowance,clearance);
   if(!floor||!floor[2])return false
  }
  if(!floor||floor[0]>y+allowance+.05)return false;
  let top=floor[0];
  if(floor[1]==='sand')top=Math.max(top,sandRise(x,z));
  if(floor[1]==='dirt')top+=.019;
  from.x=to.x=x;from.z=to.z=z;
  from.y=top+.335;to.y=top-.09;
  const hit=fraction(from,to,0);
  // Ignore a ray that starts inside a taller side wall.
  if(hit>0&&hit<1)top=Math.max(top,from.y-hit*(from.y-to.y));
  const ceiling=rim||sea?Infinity:(f?.[0]??floor[0])+headroom(x,z,y)-clearance;
  if(ceiling<top+(state.active?coreGap:0)-.001)return false;
  out.ground=top;out.wet=false;out.ceiling=ceiling;
  return true
 }
 const bed={},probe={};
 function reset(){
  state.active=state.wet=state.coasting=state.tookOff=state.landed=false;
  state.boost=state.boostStarted=boostHeld=false;
  state.boostLeft=state.speed=state.progress=trickTime=vx=vz=spring=ground=hold=0;
  state.trick=null;clearance=2.1
 }
 // Menus suspend displacement but cannot extend the four-second clock.
 function pause(dt){
  state.boostStarted=state.tookOff=state.landed=false;
  state.boostLeft=Math.max(0,state.boostLeft-dt);
  state.boost=state.boostLeft>0;
  if(!state.boost&&state.speed>cruise){
   vx*=cruise/state.speed;vz*=cruise/state.speed;state.speed=cruise
  }
 }
 function mount(m,air,speed=0,height=2.1){
  if(state.active)return true;
  clearance=height;
  state.active=true;
  if(!down(m.x,m.z,m.y,.05,roomTime518()%86400,bed)){
   state.active=false;return false
  }
  if(!state.coasting){
   state.speed=clamp(speed,0,surge);
   vx=Math.sin(m.yaw)*state.speed;vz=-Math.cos(m.yaw)*state.speed
  }
  state.coasting=false;state.wet=bed.wet;ground=bed.ground;
  state.tookOff=state.landed=false;
  air.glide=false;air.land=spring=hold=0;
  if(!air.flying)air.v=air.age=0;
  m.y=air.y=Math.min(bed.ceiling,air.flying?Math.max(m.y,ground+coreGap):ground+hover);
  air.lift=Math.max(0,m.y-ground);
  return true
 }
 function dismount(m,air){
  if(!state.active)return state.speed;
  state.active=state.boost=state.boostStarted=boostHeld=false;
  state.boostLeft=state.progress=0;state.trick=null;
  state.coasting=air.flying||m.y>ground+hover+.27;
  if(state.coasting){
   if(!air.flying)air.v=Math.min(0,spring);
   air.flying=true
  }else{
   m.y=air.y=state.wet?0:ground;
   air.lift=air.v=air.age=air.land=0
  }
  return state.speed
 }

 function move(m,h,air,time){
  // Sweep the controller in short intervals. The second test lets a glancing
  // impact slide along a wall, without applying a recoil or vertical kick.
  const dx=vx*h,dz=vz*h,x=m.x+dx,z=m.z+dz;
  const reach=air.flying?0:.73;
  if(down(x,z,m.y,reach,time,bed)){m.x=x;m.z=z}
  else if(dx&&down(x,m.z,m.y,reach,time,bed)){m.x=x;vz=0}
  else if(dz&&down(m.x,z,m.y,reach,time,bed)){m.z=z;vx=0}
  else {vx=vz=0;down(m.x,m.z,m.y,reach,time,bed)}
  state.speed=Math.hypot(vx,vz);
  // Gliding off a deck is a controlled ballistic drop, not a four-metre
  // spring correction. Preserve the outgoing heading until touchdown.
  if(!air.flying&&ground-bed.ground>1.5){
   air.flying=true;air.age=air.v=hold=0
  }
  ground=bed.ground;state.wet=bed.wet;
  const rest=state.active?hover:0;
  if(air.flying){
   air.age+=h;
   m.y+=(air.v-.5*gravity*h)*h;air.v-=gravity*h;
   if(m.y>=bed.ceiling){m.y=bed.ceiling;air.v=Math.min(0,air.v)}
   if(m.y<=ground+rest&&air.v<=0){
    m.y=Math.min(ground+rest,bed.ceiling);air.flying=false;
    air.age=air.v=spring=0;state.landed=true;state.coasting=false;
    state.trick=null;state.progress=0
   }
  }else{
   // Probe the leading and trailing ends and the braking distance. A spring
   // follows changes in support without stepping up a whole riser per frame.
   let target=ground+hover;
   if(state.speed>.015){
    const u=vx/state.speed,w=vz/state.speed;
    const look=.89+.115*state.speed;
    hold=Math.max(0,hold-h);
    for(const distance of [look,.86,-.86]){
     if(!down(m.x+distance*u,m.z+distance*w,m.y,reach,time,probe))continue;
     // Retain a narrow rail between probes. At boost speed the leading
     // and trailing rays can otherwise miss it on alternate frames.
     if(distance===look&&probe.ground-ground>.68){
      ahead=probe.ground;hold=.125
     }
     const weight=distance===look?.65:1;
     target=Math.max(target,ground+hover+weight*(probe.ground-ground))
    }
    if(hold)target=Math.max(target,ahead+hover)
   }else hold=0;
   const k=28,delta=m.y-target,j=(spring+k*delta)*h,fade=Math.exp(-k*h);
   m.y=target+(delta+j)*fade;
   spring=(spring-k*j)*fade;
   if(m.y<ground+coreGap){m.y=ground+coreGap;spring=Math.max(0,spring)}
   if(m.y>bed.ceiling){m.y=bed.ceiling;spring=Math.min(0,spring)}
  }
  air.y=m.y;air.lift=Math.max(0,m.y-ground)
 }

 function advance(dt,m,air,ax,az){
  const stick=Math.hypot(ax,az),time=roomTime518()%86400;
  // At most 9 cm per sweep even at peak boost. Integrate the exact remainder
  // and split at the end of the surge so a slow frame cannot extend it.
  let left=dt;
  while(left>1e-8){
   const boosting=state.boostLeft>0;
   const h=Math.min(left,boosting?state.boostLeft:Infinity,.09/Math.max(11,state.speed,boosting?surge:0));
   left-=h;
   const rate=decay(boosting?17:air.flying?6.5:12,h);
   if(state.active){
    if(stick>.001||boosting){
     const u=stick>.001?ax/stick:state.speed>.01?vx/state.speed:Math.sin(m.yaw);
     const w=stick>.001?az/stick:state.speed>.01?vz/state.speed:-Math.cos(m.yaw);
     const target=boosting?surge:cruise*Math.min(stick,1);
     vx+=(u*target-vx)*rate;vz+=(w*target-vz)*rate
    }else if(air.flying&&state.speed>cruise){
     // Off-throttle jumps preserve cruise momentum. Drain only the excess
     // from a finished boost, matching the room's four-second speed band.
     const drag=1-(1-cruise/state.speed)*rate;
     vx*=drag;vz*=drag
    }else if(!air.flying){
     vx*=1-rate;vz*=1-rate;
     if(Math.hypot(vx,vz)<.01)vx=vz=0
    }
   }else if(stick>.001){
    const speed=Math.max(state.speed,5.3125);
    vx+=(ax*speed/stick-vx)*rate;vz+=(az*speed/stick-vz)*rate
   }
   move(m,h,air,time-left);
   if(boosting)state.boostLeft-=h;
   if(state.boostLeft<1e-8)state.boostLeft=0;
   if(!state.active&&!state.coasting)break
  }
  state.boost=state.boostLeft>0;
  return state
 }
 function step(dt,m,air,input={}){
  const {ax=0,az=0,jump,boost,trick}=input;
  state.tookOff=state.landed=state.boostStarted=false;
  if(!state.active||dt<=0)return state;
  clearance=input.clearance??clearance;
  if(boost&&!boostHeld&&!state.boostLeft){
   state.boostStarted=true;state.boostLeft=4
  }
  boostHeld=!!boost;
  if(jump&&!air.flying&&m.y+.08<bed.ceiling){
   air.v=impulse;air.flying=state.tookOff=true;
   spring=air.age=air.land=hold=0
  }
  if(air.flying&&!state.trick&&(trick==='ollie'||trick==='kickflip')){
   state.trick=trick;trickTime=0
  }
  if(state.trick){
   state.progress=(trickTime+=dt)/lengths[state.trick];
   if(state.progress>=1){state.trick=null;state.progress=0}
  }
  return advance(dt,m,air,ax,az)
 }
 function coast(dt,m,air,ax=0,az=0){
  state.tookOff=state.landed=state.boostStarted=false;
  return state.coasting?advance(dt,m,air,ax,az):state
 }
 reset();
 return state
}
