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
import {boardWater25} from './board-water25.js';
import {waterHeight,roomTime518,surfFace,bankMin,bankMax} from './waves518.js';
import {tables,bridgeJump,C,S,width62,bermEdge} from './terrain518.js';
import {waterline} from './shore-depth20.js';
import {pierY,rampHeight,rampEnd,promenadeY,stairPairs} from './promenade-layout.js';

export const walk121=1.90;
const cruise=7.5,surge=2*cruise,minLip=cruise*.61,gravity=18.6,hover=.5,coreGap=.405;
// From a standing start the rise clears all sixteen risers over six metres,
// then meets the 3.15 m upper deck on descent, before the opposite stairs.
const impulse=Math.sqrt(2*gravity*(pierY+1.35));
const lengths={ollie:.48,kickflip:.62};
const decay=(rate,h)=>-Math.expm1(-rate*h);

// Use the track's own lip planes, including the diagonal cuts and the
// tapered shoulders. Do not launch off waves, piles or the lower ATV lane.
// The crossing is evaluated on each accepted sweep, even at low frame rates.
const floatGravity=14.4,duckHeight=1.64;
export function rampLift(x,z,px,pz,vx,vz,height,threshold=minLip){
 const lift=(speed,grade)=>speed<threshold?0:Math.min(7.3,3.72+speed*(.054+.31*grade));
 if(x<bermEdge){
  if(height>3.5){
   const u=Math.abs((x+124)*C-(z-30)*S);
   if(u<=bridgeJump.lip&&Math.abs((px+124)*C-(pz-30)*S)>bridgeJump.lip&&
    Math.abs((x+124)*S+(z-30)*C)<4.32)return lift(Math.abs(vx*C-vz*S),bridgeJump.slope)
  }else if(height>.07){
   for(const r of tables){
    const dx=x-r.x,dz=z-r.z;
    if(Math.abs(dx)>7+width62||Math.abs(dz)>7+width62)continue;
    const u=dx*r.dx+dz*r.dz-r.length,old=(px-r.x)*r.dx+(pz-r.z)*r.dz-r.length;
    if(!(old<0&&u>=0||old>0&&u<=0))continue;
    const offset=Math.abs(dx*r.dz-dz*r.dx);
    if(offset>width62-.1)continue;
    const speed=vx*r.dx+vz*r.dz;
    return lift(Math.abs(speed),r.height/(speed>0?r.length:r.runout)*Math.min(1,(width62-offset)/1.17))
   }
  }
 }else if(height>pierY-.18&&Math.abs(x)<5){
  if(pz<rampEnd&&z>=rampEnd&&Math.abs(x)<entranceWidth(z))
   return lift(vz,(pierY-promenadeY)/(rampEnd+1));
  for(const stair of stairPairs)if(Math.abs(z-stair.z)<=stair.half&&Math.abs(px)>stair.from&&Math.abs(x)<=stair.from)
   return lift(Math.abs(vx),pierY/(stair.to-stair.from))
 }
 return 0
}

// The lower passage continues out beyond the beach. Test the actual
// footprint so free water beside the pier does not inherit its ceiling.
export function belowPier30(x,z,y,f=surface(x,z,y)){
 return z>=underpassStart&&y<rampHeight(z)-.56&&
  (z<60.15?f?.[1]==='sand'&&Math.abs(x)<=entranceWidth(z)+.24:
   f?.[1]==='wood'&&f[0]>=pierY-.01)
}

// Both local and remote boards track the same break. Fade to neutral on
// a jump or as the crest fades, never tilting at a pier or a land ramp.
export function trimSovereign130(stance,p,yaw,dt,flying){
 let pitch=0,bank=0;
 if(!flying&&p.z>61&&p.z<160&&p.x>bankMin&&p.x<bankMax){
  const water=boardWater25(p.x,p.z,yaw,roomTime518()%86400,stance.water??={});
  const weight=clamp((water.y-.08)*2.8,0,1)*clamp((water.y+1.15-p.y)*2.5,0,1)*.81;
  pitch=clamp(water.pitch*weight,-.36,.36);
  bank=clamp(water.bank*weight,-.29,.29)
 }
 const follow=1-Math.exp(-dt*13);
 stance.pitch+=(pitch-stance.pitch)*follow;
 stance.bank+=(bank-stance.bank)*follow
}
export function createSovereignMotion(){
 const face={};
 let freeUntil=0;
 const state={mount,step,coast,dismount,reset,pause};
 const from={x:0,y:0,z:0},to={...from};
 let vx,vz,spring,clearance,ground,trickTime,boostHeld,ahead,hold,fall;

 // The original camera segment tracer indexes the actual stairs, hulls,
 // furniture and static + dynamic solids. Cast through the accepted layer
 // only, so the overhead pier cannot pull a rider out of the lower passage.
 // For open water and sand the vertical ray hits the animated heightfield
 // directly. Neither branch traverses the render scene or its particles.
 function down(x,z,y,allowance,time,out){
  const f=surface(x,z,y);
  const lower=out.under=belowPier30(x,z,y,f);
  const sea=lower?z>=waterline:!f&&onSea(x,z);
  if(lower){
   // A compressed stance keeps the rider below the timber without
   // transferring the hover spring to the roof or tunnelling in midair.
   const cap=rampHeight(z)-(sea?.50:.43)-duckHeight;
   if(y>cap+.055)return false;
   if(sea){
    if(!swimLane24(x,z))return false;
    out.ground=waterHeight(x,z,time)
   }else{
    if(!valid(x,z,Math.min(y,cap),duckHeight))return false;
    out.ground=Math.max(f[0],sandRise(x,z))
   }
   out.wet=sea;out.ceiling=Math.min(cap,out.ground+hover+.04);
   return out.ceiling>=out.ground+(state.active?coreGap:0)
  }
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
  fall=gravity;state.under=false;state.surfing=false;freeUntil=0;
  state.active=state.wet=state.coasting=state.tookOff=state.landed=false;
  state.boost=state.boostStarted=boostHeld=false;
  state.rechargeLeft=state.boostLeft=state.speed=state.progress=trickTime=vx=vz=spring=ground=hold=0;
  state.trick=null;clearance=2.1
 }
 // Consume time once, including fractional frames crossing the end of boost.
 function tick(dt){
  const remaining=state.boostLeft-dt;
  if(state.boostLeft>0&&remaining<1e-8)state.rechargeLeft=3;
  state.boostLeft=remaining<1e-8?0:remaining;
  state.rechargeLeft=Math.max(0,state.rechargeLeft+Math.min(0,remaining));
  if(state.rechargeLeft<1e-8)state.rechargeLeft=0
 }
 // Menus suspend displacement but never extend boost.
 function pause(dt){
  state.boostStarted=state.tookOff=state.landed=false;
  tick(dt);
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
   fall=gravity;
   state.speed=clamp(speed,0,cruise);
   vx=Math.sin(m.yaw)*state.speed;vz=-Math.cos(m.yaw)*state.speed
  }
  if(state.speed>cruise)pause(0);
  state.coasting=false;state.under=bed.under;state.wet=bed.wet;ground=bed.ground;
  state.tookOff=state.landed=false;
  air.glide=false;air.land=spring=hold=0;
  if(!air.flying)air.v=air.age=0;
  m.y=air.y=Math.min(bed.ceiling,air.flying?Math.max(m.y,ground+coreGap):ground+hover);
  air.lift=Math.max(0,m.y-ground);
  return true
 }
 function dismount(m,air){
  state.surfing=false;freeUntil=0;
  if(!state.active)return state.speed;
  state.active=state.boost=state.boostStarted=boostHeld=false;
  if(state.boostLeft)state.rechargeLeft=3;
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
  const px=m.x,pz=m.z,dx=vx*h,dz=vz*h,x=px+dx,z=pz+dz;
  const reach=air.flying?0:.73;
  if(down(x,z,m.y,reach,time,bed)){m.x=x;m.z=z}
  else if(dx&&down(x,m.z,m.y,reach,time,bed)){m.x=x;vz=0}
  else if(dz&&down(m.x,z,m.y,reach,time,bed)){m.z=z;vx=0}
  else {vx=vz=0;down(m.x,m.z,m.y,reach,time,bed)}
  state.speed=Math.hypot(vx,vz);
  if(state.active&&!air.flying&&!bed.under&&bed.ceiling>m.y+.35){
   const kick=state.speed>=minLip?rampLift(m.x,m.z,px,pz,vx,vz,bed.ground):0;
   if(kick||ground-bed.ground>1.5){
    // Release the suspension. The deck keeps its heading and the same
    // ballistic arc through tricks, boost expiry and midair toggles.
    fall=floatGravity;air.flying=state.tookOff=true;
    air.v=kick||Math.min(1.65,state.speed*.13);
    spring=hold=air.age=air.land=0
   }
  }
  state.under=bed.under;
  ground=bed.ground;state.wet=bed.wet;
  const rest=state.active?hover:0;
  if(air.flying){
   air.age+=h;
   m.y+=(air.v-.5*fall*h)*h;air.v-=fall*h;
   if(m.y>=bed.ceiling){m.y=bed.ceiling;air.v=Math.min(0,air.v)}
   if(m.y<=ground+rest&&air.v<=0){
    m.y=Math.min(ground+rest,bed.ceiling);air.flying=false;
    fall=gravity;air.age=air.v=spring=0;state.landed=true;state.coasting=false;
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
   // Use the very same moving crest as the rental surfboards. A lip can
   // pick up a rider coasting or cutting across its leading face. Steer
   // offshore, jump or boost to peel away. Preserve lateral control.
   freeUntil=Math.max(0,freeUntil-h);
   const breakWater=state.active&&state.wet&&!state.under&&m.x>bankMin&&m.x<bankMax&&m.z>61&&m.z<160;
   if(!breakWater||boosting||air.flying||az>.23){
    if(state.surfing)freeUntil=.56;
    state.surfing=false
   }else if(!freeUntil){
    surfFace(m.x,m.z,time-left-h,face);
    state.surfing=face.height>(state.surfing ? .18 : .48)&&
     face.offset>(state.surfing?-4.8:-3.72)&&face.offset<(state.surfing?1.3:.44)&&
     (state.surfing||vz<1.2)
   }
   if(state.surfing){
    vx+=(cruise*ax/Math.max(1,stick)-vx)*rate;
    const offset=-1.70+1.07*Math.min(0,az);
    const trim=face.slope*vx-face.speed+clamp(2.55*(offset-face.offset),-2.5,2.5);
    vz+=(trim-vz)*decay(10,h)
   }else if(state.active){
    if(stick>.001||boosting){
     const u=stick>.001?ax/stick:state.speed>.01?vx/state.speed:Math.sin(m.yaw);
     const w=stick>.001?az/stick:state.speed>.01?vz/state.speed:-Math.cos(m.yaw);
     const target=boosting?surge:cruise*Math.min(stick,1);
     vx+=(u*target-vx)*rate;vz+=(w*target-vz)*rate
    }else if(air.flying&&state.speed>cruise){
     // Off-throttle jumps preserve cruise momentum. Drain only the excess
     // from a finished boost.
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
   tick(h);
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
  if(boost&&!boostHeld&&!state.boostLeft&&!state.rechargeLeft){
   state.boostStarted=true;state.boostLeft=3
  }
  boostHeld=!!boost;
  if(jump&&!air.flying&&!state.under&&m.y+.08<bed.ceiling){
   fall=gravity;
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
