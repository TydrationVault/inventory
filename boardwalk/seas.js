import {pickup,pitRadius} from './garage-layout.js';
import {fishingT} from './fishing-pier25.js';
import {coastRise689,inAtvPark,onTrack62} from './terrain518.js';
import {onPierStairs} from './promenade-layout.js';
import {shoreDepth,swimDepth,waterline as shore} from './shore-depth20.js';
import {oceanHulls,lightBase,openSeaLimit as far} from './ocean-layout.js';
import {pierPlan,arcadePiles,trainerDeck,popDeck} from './layout.js?v=0728212e06';
import {pierPiles} from './beach.js?v=7f56554600';
import {swimLadders,courses,beside} from './courses518.js';
import {charterHulls,charterDeck,marinaDeck,marinaFloors,marinaHulls} from './fishing-route5166.js?v=18cdd21ccb';
// Stand-alone ocean movement. Mission boards still belong to Kai's marked lane.
import * as land from './land.js?v=2612271115';
import {centerZ,radius,pileR} from './dock.js?v=7f56554600';
import boxes from './solids.js?v=0728212e06';
const edge=pierPlan.stem+.59;
const distance=(x,z)=>Math.hypot(x,z-centerZ);
export function onSea(x,z){
 // Include the arc from deck to sea and one packet of rounding at the waterline.
 return Number.isFinite(x+z)&&x>=-260.01&&x<=110.01&&z>=shore-.16+coastRise689(x)&&z<=far+.01
}
// Waterline capsules shared with the fleet's placement plan.
// The service ski sits east of the working launch. Reserve just its cradle.
const hulls=[...charterHulls,...marinaHulls,...oceanHulls,[-48.65,64,-46.55,64,.67]];
const hullFree=(x,z,pad)=>!hulls.some(([a,b,c,d,r])=>{
 const u=c-a,v=d-b,t=clamp(((x-a)*u+(z-b)*v)/(u*u+v*v||1),0,1);
 return (x-a-t*u)**2+(z-b-t*v)**2<(r+pad)**2
});
export function rideWater(x,z,kind){
 if(!onSea(x,z)||x< -122.9||x>109||z<60.44||z>far-1||distance(x,z)<radius+1.55)return false;
 if(z<100&&Math.abs(x)<(z<64.5||z>97.5?pierPlan.stem+1.49:pierPlan.edge+1.49)||
  x>0&&x<pierPlan.edge+1.49&&z>popDeck.start-1.49&&z<popDeck.end+1.49||
  x>0&&x<trainerDeck.edge+1.49&&z>trainerDeck.start-1.49&&z<trainerDeck.end+1.49||
  z>89.1&&z<97.1&&x<0&&x>-pierPlan.laserEdge-1.49||
  (Math.abs(x)<3.45&&z>117.3&&z<fishingT.back+1.46)||(Math.abs(x)<fishingT.half+1.45&&z>fishingT.back-1.45&&z<fishingT.front+1.45))return false;
 if(x> -54.86&&x< -43.84&&z<63.75)return false;
 if(marinaFloors.some(([l,r,a,b])=>x>l-.78&&x<r+.78&&z>a-.78&&z<b+.78))return false;
 if(kind==='kayak'&&z<61.15)return false;
 return hullFree(x,z,1.04)
}
// Rental wheels and hulls may cross the wet sand strip. Test both lips
// of the seam where the docks and pier meet land, never tunnel through
// those faces. Mack's patrol and surf lessons keep their own boundaries.
export function rentalGo(x,z,kind,ride){
 // Rental traffic stays on the loop and its short pit road. Mack's rescue
 // bike bypasses this filter and keeps access to the lifeguard route.
 if(kind==='atv')return x<=pickup[0]+pitRadius&&z<59.6+coastRise689(x)&&
  (onTrack62(x,z,-.15)||beside(courses.atv.entry,x,z,pitRadius)||
   (ride?.air||ride?.recoverAtv)&&inAtvPark(x,z))&&land.quadClear(x,z,0,true);
 if(z<=59.82)return land.quadClear(x,z);
 if(z<60.44)return land.quadClear(x,59.82)&&rideWater(x,60.44,kind);
 return rideWater(x,z,kind)
}
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
// The round pier uses every second post on its 50-segment perimeter.
const piles=Array.from({length:25},(_,i)=>{
 const angle=2*Math.PI*i/25;
 return [pileR*Math.sin(angle),centerZ-pileR*Math.cos(angle)]
});
const obstacles=boxes.filter(b=>b[3]>=-1.7&&b[5]>.99);
const reaches=[[1,0],[-1,0],[0,1],[0,-1],...[1,-1].flatMap(u=>[1,-1].map(v=>[u*Math.SQRT1_2,v*Math.SQRT1_2]))];
function blocked(x,z,floor){
 return obstacles.some(b=>x>b[0]-.27&&x<b[1]+.27&&z>b[2]-.27&&z<b[3]+.27&&
  b[5]>floor+.01&&!(b[5]===1.93&&b[4]===.86&&floor===.86))
}
// The low finger docks have only 44 cm under the deck. A head at
// the surface meets the fascia. Divers can pass beneath it.
function lowDock(x,z){
 return z>=59.85&&marinaFloors.some(([l,r,a,b])=>x>l-.14&&x<r+.14&&z>a-.14&&z<b+.14)
}
// Match the rotated frame in buildLadders. A capsule around each rung
// includes its tread, both rails and the swimmer's shoulder clearance.
const ladders=swimLadders.map(([x,z,X,Z])=>{
 const length=Math.hypot(x-X,z-Z);
 return {x,z,X,Z,u:(x-X)/length,v:(z-Z)/length}
});
const ladderBounds={
 left:Math.min(...ladders.map(l=>l.x))-1.1,right:Math.max(...ladders.map(l=>l.x))+1.1,
 front:Math.min(...ladders.map(l=>l.z))-1.1,back:Math.max(...ladders.map(l=>l.z))+1.1
};
function ladderContact(x,z,body,mx=0,mz=0){
 if(z<ladderBounds.front||z>ladderBounds.back||x<ladderBounds.left||x>ladderBounds.right)return false;
 for(const frame of ladders){
  const a=x-frame.x,b=z-frame.z;
  if(Math.abs(a)>1.1||Math.abs(b)>1.1)continue;
  const {u,v}=frame,side=clamp(a*v-b*u,-.49,.49);
  const dx=a-.2*u-side*v,dz=b-.2*v+side*u,d2=dx*dx+dz*dz;
  if(d2>=.39**2)continue;
  if(body){
   if(!mx&&!mz){
    // A restored swim or a diver rising inside the rungs has no inbound
    // direction. Recover on the open-water side where the grip is usable.
    const out=.59-(a*u+b*v);
    body.x=x+u*out;body.z=z+v*out;
    return true
   }
   // Preserve sideways movement. Swimming straight at the ladder must
   // hold the avatar at the rungs, without pushing them past the prompt.
   const d=Math.sqrt(d2);
   body.x=x-dx+.39*(d>1e-6?dx/d:u);
   body.z=z-dz+.39*(d>1e-6?dz/d:v);
   // Approaching the back from below the pier, glide around the nearest
   // outer rail rather than pinning a swimmer against the underside.
   const outward=mx*u+mz*v;
   if(outward>0&&dx*u+dz*v<0){
    const tangent=outward*.55*(side<0?-1:1);
    body.x+=v*tangent;body.z-=u*tangent
   }
  }
  return true
 }
 return false
}
// Where a climber is on the nearest ladder: deck height above the feet
// and metres travelled inland from the handhold. Every screen derives
// the same rungs from the position it already has.
export function onLadder23(x,y,z,out){
 for(const l of ladders){
  const a=x-l.x,b=z-l.z,along=a*l.u+b*l.v;
  if(along>1.15||along< -2.1||Math.abs(a*l.v-b*l.u)>.42)continue;
  l.h??=land.valid(l.X,l.Z)?.[0]??0;
  out.top=l.h-y;out.along=along;out.y=y;out.h=l.h;return out
 }
 return null
}
// Surface swimming may pass under high decks. Only the actual supports,
// ladder rungs, low docks, and hulls block a plotted course.
export function swimLane24(x,z){
 if(x< -259.9||x>109.9||z<59.68+coastRise689(x)||z>far||lowDock(x,z)||
  x> -54.4&&x< -44.3&&z<63.3||
  !hullFree(x,z,.1)||ladderContact(x,z))return false;
 if(pierPiles.some(([u,v])=>(u-x)**2+(v-z)**2<.34))return false;
 if(z>=63.6&&z<fishingT.front+.66&&arcadePiles.some(([a,b])=>(a-x)**2+(b-z)**2<.34))return false;
 return !(z>98.9&&Math.abs(distance(x,z)-pileR)<.7&&piles.some(([a,b])=>(a-x)**2+(b-z)**2<.36))
}
export function clearWater(x,z){
 if(!onSea(x,z)||z<shore+.2+coastRise689(x)||
  x> -54.4&&x< -44.3&&z<63.3||!hullFree(x,z,.1)||ladderContact(x,z))return false;
 // Keep the whole swimmer clear of the actual deck edge, including
 // the .35–.70 m rim outside the centre of a walking capsule.
 const pad=z>98.9&&Math.abs(x)<11?.96:.73;
 for(const [u,v] of reaches)if(land.surface(x+u*pad,z+v*pad)?.[1]==='wood')return false;
 return true
}
// Push out along a contact normal, retaining lateral travel. At a head-on
// collision ease sideways so holding "towards shore" clears the back of the dock.
function slide(p,x,z,r,dx,dz){
 const u=p.x-x,v=p.z-z,d=Math.hypot(u,v);
 if(d>=r)return;
 const a=d?u/d:1,b=d?v/d:0;
 const tangent=dx*b-dz*a,s=Math.hypot(dx,dz);
 const side=Math.abs(tangent)<s*.42 ? (tangent<0?-1:1)*(s*.42-Math.abs(tangent)):0;
 p.x=x+r*a+side*b;p.z=z+r*b-side*a
}
export function freeSea({m,player,inside,audio,changed},canEnter,lights){
 let climb=null, wet=false,arc=null,landward=false,depth=0,goal=0,held=0;
 const bed=()=>shoreDepth(m.z-coastRise689(m.x));
 const swim=()=>wet&&!landward&&!climb&&!arc&&bed()>=swimDepth;
 function vertical(dt,direction,pitch,forward){
  if(!swim()){depth=goal=held=0;return}
  if(direction<0){
   if(!held)goal=Math.max(goal,1.75);
   held+=dt;if(held>.22)goal+=dt*2.9
  }else{
   held=0;
   if(direction>0)goal=Math.max(0,depth-3.5*dt);
   else if(goal>.3&&Math.abs(pitch)>.21)goal+=forward*Math.sin(pitch)*dt*2.9
  }
  goal=clamp(goal,lowDock(m.x,m.z)?.44:0,bed()-.65);
  const last=depth;
  depth=Math.min(bed()-.65,depth+clamp(goal-depth,-dt*3.5,dt*2.95));
  if(last>=1.7&&depth<1.7)ladderContact(m.x,m.z,m)
 }
 function passage(x,z){
  if(z<land.underpassStart||z>shore||Math.abs(x)>land.entranceWidth(z)+1.52)return false;
  if(pierPiles.some(([px,pz])=>Math.abs(x-px)<.46&&Math.abs(z-pz)<.46))return false;
  if(onPierStairs(x,z,.3))return false;
  return true
 }
 function lower(dx,dz){
  const check=(x,z)=>passage(x,z)||Math.abs(x)>land.entranceWidth(z)&&land.valid(x,z)?.[1]==='sand';
  if(check(m.x+dx,m.z))m.x+=dx;
  if(m.z+dz>=shore){landward=false;m.z=shore+.01;return}
  if(check(m.x,m.z+dz))m.z+=dz;
  if(Math.abs(m.x)>land.entranceWidth(m.z)&&land.valid(m.x,m.z)?.[1]==='sand'){clear();changed()}
 }
 const clear=()=>{climb=null;wet=false;landward=false;depth=goal=held=0;arc=null};
 function enter(){
  wet=true;
  // Force a network sample even when movement was already active.
  changed()
 }
 function tryWater(dx,dz,dt){
  if(wet||inside()||!canEnter())return false;
  const x=m.x+dx,z=m.z+dz,air=player.air;
  if(land.railSupport(x,z,air.y)||land.railBlocks(x,z,air.y))return false;
  if(!air.flying&&charterDeck(m.x,m.z)&&!charterDeck(x,z))return false;
  // Jump from dry sand onto the low first finger. Check both the edge and
  // landing for clearance before the swim controller claims this step.
  if(air.flying&&air.y>=.86&&x>=-54.1&&x<=-41&&m.z>=59&&m.z<=60.26&&z>=shore&&z<=61.75&&
    land.valid(x,z,air.y)?.[1]==='wood')return false;
  // A dry spawn under the approach has no lower-lane flag yet.
  if(!air.flying&&m.y<.55&&m.z>=land.underpassStart&&m.z<=60.16&&z>=shore&&dz>0&&
     Math.abs(m.x)<=pierPlan.stem+.38&&land.surface(m.x,m.z,m.y)?.[1]==='sand'&&swimLane24(x,z)){
   m.x=x;m.z=z;enter();return true
  }
  if(m.z<shore&&m.y<.65&&passage(x,z)&&land.surface(m.x,m.z)?.[1]==='sand'&&land.surface(x,z)?.[1]!=='sand'){
   landward=true;enter();lower(dx,dz);return true
  }
  if((m.y<.55||air.flying&&land.surface(m.x,m.z)?.[1]==='sand')&&Math.abs(m.x)>pierPlan.stem+.38&&m.z<=60.16+coastRise689(m.x)&&z>=shore+coastRise689(x)&&(dz>0||x< -170)){
   // The new course beach extends past the swim lane. Do not snap a
   // runner beside the pool back to the old shoreline limit.
   if(x>110)return false;
   // Sand meets the sea on each side of the pier. Kai's launch prompts
   // retain priority whenever a mission board or landing is active.
   if(!land.valid(m.x,Math.min(m.z,shore+coastRise689(m.x))))return false;
   // A low dock is a wall when you come from the sand. Slide along it.
   if(lowDock(x,z)){if(!lowDock(x,m.z)&&land.valid(x,m.z))m.x=x;return true}
   m.x=Math.sign(m.x)*clamp(Math.abs(x),edge,x<0?259.9:109.9);m.z=z;
   enter();return true
  }
  if(m.z<59.75&&z<59.75&&(m.z<0||Math.abs(m.x)<10))return false;
  // At a real edge, continue the existing jump over the fascia. Only
  // unguarded fingers and gaps at ladders permit a walk-off.
  const onRail=land.railSupport(m.x,m.z,air.y);
  if(onRail&&land.valid(x,z,air.y))return false;
  const floor=onRail||land.surface(m.x,m.z);
  if(!floor||m.z< -1.8||m.z<54&&m.z>-.6&&Math.abs(m.x)>5.3)return false;
  const board=floor[1]==='wood',beach=!board&&m.z<0&&dz<0;
  if(!board&&!beach)return false;
  const nx=land.surface(x,z),marina=m.z>55&&m.x< -44.6&&m.x> -54.2&&m.z<63;
  if(nx&&(nx[1]===floor[1]||nx[1]==='street')&&(!marina||land.valid(x,z,air.y)))return false;
  const speed=Math.hypot(dx,dz);if(!speed)return false;
  const ux=dx/speed,uz=dz/speed;
  const open=!!onRail||m.z>60&&marinaDeck(m.x,m.z)||
   swimLadders.some(([a,b,c,d])=>(m.x-a)**2+(m.z-b)**2<.85**2&&(a-c)*ux+(b-d)*uz>.3);
  if(!open&&(!air.flying||air.y<floor[0]+1.045))return false;
  // No new vertical impulse. The same ballistic motion from world.js
  // determines when a walk-off or a running jump reaches the lower level.
  const y=air.flying?air.y:floor[0],v=air.flying?air.v:0;
  if(board&&z>=shore){
   if(!onSea(x,z)||!land.airClear671(x,z,y))return false;
   // Keep the current jump and real horizontal velocity when an ankle
   // leaves timber. A new stick direction can cross a narrow slip, return
   // to the deck or change course before touching the water.
   if(!air.flying)Object.assign(air,{flying:true,v:0,y,age:0,land:0});
   arc={free:true,vx:dx/Math.max(.001,dt),vz:dz/Math.max(.001,dt),bed:0};
   enter();fly(dt,ux,uz,speed/dt>3);return true
  }
  const time=(v+Math.sqrt(v*v+26.8*Math.max(0,y-(beach?land.promenadeY:0))))/13.4;
  if(time<=.08)return false;
  const max=Math.min(4.9,time*8),reach=Math.min(max,Math.max(open?1.08:1.82,speed*time/Math.max(.001,dt)));
  let target=null;
  // Sweep the whole capsule across narrow corners. Stop at the first
  // obstruction even if a farther sample would be clear on its other side.
  for(let k=1;k<=Math.ceil(max/.13);k++){
   const d=Math.min(max,k*.13),X=m.x+ux*d,Z=m.z+uz*d;
   if(blocked(X,Z,floor[0])||charterDeck(X,Z))break;
   if(d<.8)continue;
   const at=land.surface(X,Z);
   if(at){
    if(onSea(X,Z)&&d>.95)break;
    if(d<1.12||!(beach?Z< -1.58&&at[1]==='wood':at[1]==='sand')||!land.valid(X,Z))continue
   }else if(!clearWater(X,Z))continue;
   target={x:m.x,z:m.z,X,Z,time,age:0,dry:!!at};
   if(d>=reach)break
  }
  if(!target)return false;
  if(!air.flying)Object.assign(air,{flying:true,v:0,y,age:0,land:0});
  arc=target;fly(dt);enter();return true
 }
 // All vertical travel uses the world's regular jump integrator. Keep a
 // steerable horizontal arc until a *supported* landing, not simply the
 // first frame the player's centre crosses an edge on the map.
 function flight(dt,ax,az,jog){
  const a=player.air,r=arc;
  const stick=Math.min(1,Math.hypot(ax,az));
  if(stick>.08)r.aim=null;
  if(r.aim){
   const dx=r.aim.X-m.x,dz=r.aim.Z-m.z,scale=Math.min(1/Math.max(.001,dt),5.65/Math.max(.001,Math.hypot(dx,dz)));
   r.vx=dx*scale;r.vz=dz*scale
  }else if(stick>.08){
   const speed=jog?5.3125:r.fromSea?4.1:2.65;
   const ease=1-Math.exp(-dt*19);
   r.vx+=(ax*speed-r.vx)*ease;r.vz+=(az*speed-r.vz)*ease
  }else{
   const drag=Math.exp(-dt*2.25);
   r.vx*=drag;r.vz*=drag
  }
  const x=r.vx*dt,z=r.vz*dt,n=Math.max(1,Math.ceil(Math.hypot(x,z)/.065));
  const next=a.y+a.v*dt-6.7*dt*dt;
  const can=(x,z)=>{
   if(!onSea(x,z)&&!(z>=54&&land.valid(x,z,a.y)))return false;
   if(!land.airClear671(x,z,a.y))return false;
   // The upper planks are open underneath to swimmers only. A jumper
   // must be above the timber and any top rail on the frame of crossing.
   const deck=land.surface(x,z,a.y);
   if(deck?.[1]==='wood'&&a.y<deck[0]-.025)return false;
   if(!deck&&a.y<.68&&(!hullFree(x,z,.05)))return false;
   return true
  };
  for(let i=0;i<n;i++){
   if(can(m.x+x/n,m.z+z/n)){m.x+=x/n;m.z+=z/n;continue}
   if(r.aim)break;
   if(can(m.x+x/n,m.z))m.x+=x/n;
   if(can(m.x,m.z+z/n))m.z+=z/n
  }
  if(a.v<=0){
   const floor=land.valid(m.x,m.z,a.y);
   if(floor&&a.y>=floor[0]-.08&&next<=floor[0]+.04){
    clear();changed();return
   }
   if(next<=0||!a.flying){
    arc=null;
    // Do not leave a wader pinned inside the padded edge of a finger.
    if(lowDock(m.x,m.z)){
     outer:for(let d=.06;d<=1.3;d+=.06)for(const [u,v] of reaches){
      const X=m.x+u*d,Z=m.z+v*d;
      if(!lowDock(X,Z)&&swimLane24(X,Z)){m.x=X;m.z=Z;break outer}
     }
    }
    ladderContact(m.x,m.z,m);changed()
   }
  }
 }
 function fly(dt,ax=0,az=0,jog=false){
  if(!arc)return;
  if(arc.free)return flight(dt,ax,az,jog);
  arc.age+=dt;
  const u=Math.min(1,arc.age/arc.time);
  m.x=arc.x+u*(arc.X-arc.x);m.z=arc.z+u*(arc.Z-arc.z);
  if(u===1){
   const dry=arc.dry;arc=null;
   if(dry){clear();changed()}
  }
 }
 // Prefer real ladder landings. Else reach for the nearest exposed
 // stretch of deck. Do not pull up through a roof, booth or moored boat.
 let lastX,lastZ,exit;
 function ledge(){
  if(!wet||arc||climb||landward||depth>.52||player.air.flying)return;
  const {x,z}=m;
  // The input, interaction HUD and movement loop ask for the same
  // static geometry. Reuse that result while resting against a rail.
  if(x!==lastX||z!==lastZ){lastX=x;lastZ=z;exit=landing(x,z)}
  return exit
 }
 function landing(x,z){
  for(const {x:a,z:b,X,Z,u,v} of ladders){
   if((x-a)**2+(z-b)**2>1.7**2||(x-a)*u+(z-b)*v<0)continue;
   const floor=land.valid(X,Z);
   if(floor)return {X,Z,h:floor[0],rail:false,ladder:true,gripX:a+.59*u,gripZ:b+.59*v}
  }
  // A sandy approach is continuous. Only actual decks and ladders need a button.
  if(z>fishingT.front+2.66||x< -58||x>16||x< -16&&(x> -28||z>102))return;
  if(z<63&&Math.abs(x)>6&&x> -28)return;
  // A swimmer can coast slightly under a high deck while reaching for
  // the button. Keep the edge in reach, moving back into open water
  // before lifting. Never mantle through a floor or a cabin.
  if(land.surface(x,z)?.[1]==='wood'){
   if(lowDock(x,z)||charterDeck(x,z))return;
   for(const d of [.36,.75])for(const [u,v] of reaches){
    const X=x-.68*u,Z=z-.68*v,gripX=x+(d+.94)*u,gripZ=z+(d+.94)*v;
    if(land.surface(x+d*u,z+d*v)||!clearWater(gripX,gripZ))continue;
    const floor=land.valid(X,Z);
    if(!floor||floor[1]!=='wood'||floor[0]<.75||charterDeck(X,Z)||blocked(x,z,floor[0])||blocked(X,Z,floor[0]))continue;
    if(ladderContact(x+u*d,z+v*d)||ladderContact(x+u*(d+.45),z+v*(d+.45)))continue;
    return {X,Z,gripX,gripZ,h:floor[0],rail:true}
   }
   return
  }
  // Sample the whole route above the cap as well as the landing. A
  // clear gap between a lamp and a kiosk is usable even on the round pier.
  const clear=(X,Z,h)=>{
   const n=Math.ceil(Math.hypot(X-x,Z-z)/.095);
   for(let i=0;i<=n;i++){
    const u=x+(X-x)*i/n,v=z+(Z-z)*i/n;
    if(!land.airClear671(u,v,h+1.09)||!land.airClear671(u,v,h+1.82))return false
   }
   return true
  };
  let found,best=3.4;
  for(const [u,v] of reaches){
   for(let d=.20;d<2.54&&d<best;d+=.19){
    const a=x+u*d,b=z+v*d,edge=land.surface(a,b);
    if(!edge||edge[1]!=='wood'||edge[0]<.75)continue;
    const X=a+u*.90,Z=b+v*.90,floor=land.valid(X,Z);
    if(floor&&floor[1]==='wood'&&floor[0]>=.75&&!charterDeck(X,Z)&&!charterDeck(a,b)&&
     !blocked(a,b,floor[0])&&!blocked(X,Z,floor[0])&&!blocked((X+a)*.5,(Z+b)*.5,floor[0])&&d+.90<best&&clear(X,Z,floor[0])){
     best=d+.90;
     found={X,Z,h:floor[0],rail:!marinaDeck(X,Z)}
    }
    break
   }
  }
  if(found)return found;
  // The rear of an arcade cabinet or a kiosk may reserve the entire deck.
  // A reachable cap is still a valid place to stand and walk along.
  let cap;
  for(const [u,v] of reaches){
   for(let d=.12;d<Math.min(best,2.56);d+=.085){
    const X=x+u*d,Z=z+v*d;
    const rail=land.railSupport(X,Z,6);
    if(!rail||rail[0]<.75||charterDeck(X,Z,true))continue;
    if(land.valid(X,Z,rail[0])?.[0]!==rail[0]||!clear(X,Z,rail[0]-.68))continue;
    cap={X,Z,h:rail[0],rail:false,cap:true};
    best=d;
    break
   }
  }
  return cap
 }
 function pullUp(ax=0,az=0){
  const target=ledge();if(!target)return false;
  const {X,Z,h}=target;
  if(!target.ladder&&target.gripX==null){
   // Space / jump is edge-triggered. Swimming past a pier or holding
   // Rise to surface never starts a jump. No steering means land safely
   // inside the lip, but steering can take over at any point in flight.
   const y=swim()?-depth:-bed(),top=h+(target.rail?1.82:1.14);
   Object.assign(player.air,{flying:true,age:0,land:0,y,v:Math.sqrt(26.8*(top-y)),lift:0,onProp:false,glide:false});
   arc={free:true,fromSea:true,vx:ax*4.1,vz:az*4.1,aim:target,bed:y};
   m.yaw=Math.atan2(X-m.x,m.z-Z);
   depth=goal=held=0;audio.splash?.();changed();return true
  }
  const gripX=target.gripX??m.x,gripZ=target.gripZ??m.z;
  // Several rungs take longer than one pull onto a low finger.
  const duration=Math.max(target.ladder?1+.5*h:.82+.07*h,.51*Math.hypot(gripX-m.x,gripZ-m.z),.34*Math.hypot(X-gripX,Z-gripZ));
  // A swimmer's feet hang a metre below the surface. Start from there.
  climb={...target,gripX,gripZ,x:m.x,z:m.z,y:swim()?-Math.max(1,depth):-bed(),age:0,duration};
  m.yaw=Math.atan2(X-gripX,gripZ-Z);
  depth=goal=held=0;changed();return true
 }
 function move(dx,dz){
  if(arc||climb)return;if(landward)return lower(dx,dz);
  const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.085));
  if(n>100||!Number.isFinite(n))return;
  dx/=n;dz/=n;
  for(let j=0;j<n;j++){
   const surface=depth<.42&&!lowDock(m.x,m.z);
   if(!surface||!lowDock(m.x+dx,m.z))m.x=clamp(m.x+dx,-259.9,109.9);
   if(!surface||!lowDock(m.x,m.z+dz))m.z=Math.min(far,m.z+dz);
   if(depth>=1.7&&(m.x-lightBase[0])**2+(m.z-lightBase[1])**2<16)slide(m,lightBase[0],lightBase[1],lightBase[4],dx,dz);
   if(m.z<66)for(const [x,z] of pierPiles)slide(m,x,z,.49,dx,dz);
   if(m.z>=63.6&&m.z<fishingT.front+.66)for(const [x,z] of arcadePiles)if(Math.abs(m.z-z)<.51)slide(m,x,z,.49,dx,dz);
   if(m.z>98.9&&Math.abs(distance(m.x,m.z)-pileR)<.65)
    for(const [px,pz] of piles)slide(m,px,pz,.51,dx,dz);
   if(depth<1.7)
   for(const [a,b,c,d,r] of hulls){
    const vx=c-a,vz=d-b,t=clamp(((m.x-a)*vx+(m.z-b)*vz)/(vx*vx+vz*vz||1),0,1);
    slide(m,a+t*vx,b+t*vz,r,dx,dz)
   }
   if(depth<1.4)for(const l of lights())slide(m,l.x,l.z,1.15,dx,dz);
   if(depth<1.7)ladderContact(m.x,m.z,m,dx,dz);
   if(m.x> -54.4&&m.x< -44.3&&m.z<63.3){
    if(m.x-dx<=-54.4)m.x=-54.4;else if(m.x-dx>=-44.3)m.x=-44.3;else m.z=63.3
   }
   if(m.x< -170&&m.z<shore+coastRise689(m.x)){
    const edge=shore+coastRise689(m.x);
    if(!player.air.flying&&land.valid(m.x,edge-.1)){
     m.z=edge-.1;clear();audio.cue?.('land');changed();return
    }
    m.z=edge;continue
   }
   if(m.z<shore){
    m.z=shore;
    if(dz<0&&!player.air.flying&&Math.abs(m.x)<=pierPlan.stem+.45&&passage(m.x,shore-.1)){landward=true;m.z=shore-.1;changed();return}
    if(dz<0&&!player.air.flying&&land.valid(m.x,shore-.1)?.[1]==='sand'){
     m.z=shore-.1;clear();audio.cue?.('land');changed();return
    }
   }
  }
 }
 // A timed rental ends right where the rider is, even over deep water
 // or on the sand under the pier. Preserve the separate lower layer.
 function dismount(water){
  clear();landward=!water&&land.valid(m.x,m.z)?.[1]!=='sand';wet=water||landward;
  m.y=0;if(water){ladderContact(m.x,m.z,m);audio.splash?.()}changed()
 }
 // An even climb with a soft start and finish.
 const climbEase=t=>{const u=clamp((t-.15)/.65,0,1);return u<.15?u*u/.255:u>.85?1-(1-u)*(1-u)/.255:(u-.075)/.85};
 function ascend(dt){
  if(!climb)return;
  const c=climb,t=Math.min(1,(c.age+=dt)/c.duration);
  const ease=v=>v<=0?0:v>=1?1:v*v*(3-2*v);
  // Center on the handholds, climb vertically outside the fascia, then
  // move across the lip once the feet are high enough to clear the deck.
  const steep=c.ladder,grip=ease(t/.26),over=ease((t-(steep?.72:.57))/(steep?.28:.43)),rise=c.h===0?.11:c.rail?1.1:.19;
  m.x=c.x+(c.gripX-c.x)*grip+(c.X-c.gripX)*over;
  m.z=c.z+(c.gripZ-c.z)*grip+(c.Z-c.gripZ)*over;
  m.y=c.y+(c.h+rise-c.y)*(steep?climbEase(t):ease((t-.14)/.47))-rise*ease((t-.79)/.21);
  if(t===1){clear();player.air.y=m.y;audio.cue?.('land');changed()}
 }
 return {ascend,pullUp,get canClimb(){return !!ledge()},get climbKind(){
  const L=ledge();return !L?false:L.ladder?'ladder':L.cap?'rail':L.gripX==null?'jump':'dock'
 },get progress(){return climb?climb.age/climb.duration:0},get climbing(){return !!climb},dismount,vertical,swim,get depth(){return depth},passage,get lower(){return landward},get wading(){return wet&&(!arc||arc.dry)&&!swim()},get level(){return climb?m.y:landward?0:swim()?-depth:-bed()},tryWater,move,fly,clear,get wet(){return wet},get flightBed(){return arc?.bed??0},get diving(){return !!arc}}
}
