import {courseStep,landing143,surface143,clear143,ceiling143,trim143} from './golf/terrain143.js';
import {summitPlot,summitFront,summitSurface,summitPass,summitRear,trimBanks146} from './summit146.js';
import {parkFloor} from './beach-park141.js';
import {techFloor42,tech42} from './tech-layout42.js';
import {garage} from './garage-layout.js';
import {fishingT} from './fishing-pier25.js';
import {lookout689 as post689} from './rescue-layout689.js';
import {sandCaps684} from './beach.js?v=7f56554600';
import {stringSolids} from './light-layout.js';
import {houseboat,lightStation} from './ocean-layout.js';
import {coastRise689,onTrack62,terrain,bridgeClear,bridgeUV,bermEdge} from './terrain518.js';
import {westEdge146,eastEdge146,deckInset146,pierY,flights,risers,curbZ,sidewalkEdge,promenadeY,onPromenade,rampHeight,rampEnd,underpassStart,stairPairs,stepsAt,stepHeight} from './promenade-layout.js';
import {amenitySolids,parlorSolids,pavilionSolids} from './amenity-layout.js';
import {pierPlan,trainerDeck,popDeck,arcadeSeats} from './layout.js?v=0728212e06';
import {ramps518,swimLadders,courses,beside} from "./courses518.js";
import {marinaDeck,marinaFloors,fishingDeck,charterDeck,deckLevel,mooringLimits,moor,wheelhouse} from './fishing-route5166.js?v=18cdd21ccb';
import {centerZ,radius,walkRadius,hubStringSolids} from './dock.js?v=7f56554600';
import boxes,{roofs,entranceWidth,pierGate} from './solids.js?v=0728212e06';
import {driftwood,duneLogs} from './shore-layout.js';
import {onHubWalk,beachToys,paths,sandClearings} from './hub-layout.js';
import {railBlocks,railSupport,balanceOnRail672} from './public-rails.js';
export {railBlocks,railSupport};
import {tikiFloor,tikiCeiling,deck as barDeck} from './tiki-layout140.js';
const barRamp=[20.57,23.43,15.21,16.16];
export const slots = [[0,-2.3],[-1.42,-2.3],[1.42,-2.3],[0,-.75],[-1.42,-.75],[1.42,-.75],[-2.84,-2.3],[2.84,-2.3],[-2.84,-.75],[2.84,-.75],[0,-3.85],[-1.42,-3.85],[1.42,-3.85]];
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export {risers,flights,promenadeY,underpassStart};
export const lift517=z=>rampHeight(z)-2;
// The entrance fans gently into the promenade. Keep this profile shared
// by the deck mesh, the guarded walking edge and the sand passage.
export {entranceWidth,pierGate};
export const walkEdge=z=>entranceWidth(z)-.51;
const arcadeFloor=(x,z)=>x>0&&x<=pierPlan.edge&&z>=popDeck.start&&z<66||z>=66&&z<=96&&(
 Math.abs(x)<=pierPlan.edge||
 z>=90.6&&z<=95.6&&x<0&&x>=-pierPlan.laserEdge||
 z>=trainerDeck.start&&z<=trainerDeck.end&&x>0&&x<=trainerDeck.edge);
export const ladderLane=(x,z)=>swimLadders.some(([a,b,u,v])=>Math.hypot(x-u,z-v)<1.58);

// Keep the original footprints for placement, digging and vehicles. For
// pedestrians, a short smooth ramp follows each rotated, tapered trunk.
// Sample the same support under local and networked characters.
const logBoxes=new Set(duneLogs),logCells=new Map();
for(const [x,z,a,k] of driftwood){
 const record={x,z,k,c:Math.cos(a)/k,s:Math.sin(a)/k};
 const radius=2.14*k;
 for(let i=Math.floor((x-radius)/4);i<=Math.floor((x+radius)/4);i++){
  for(let j=Math.floor((z-radius)/4);j<=Math.floor((z+radius)/4);j++){
   const id=i+64*j;
   if(!logCells.has(id))logCells.set(id,[]);
   logCells.get(id).push(record)
  }
 }
}
const stepEase=v=>v<=0?0:v>=1?1:v*v*(3-2*v);
function logFloor(x,z){
 const local=logCells.get(cell(x,z));
 if(!local)return 0;
 let top=0;
 for(const q of local){
  const dx=x-q.x,dz=z-q.z,u=dx*q.c-dz*q.s,v=dx*q.s+dz*q.c;
  const cross=stepEase((.91-Math.abs(v-.03))/.81);
  const end=stepEase((1.90-Math.abs(u))/.86);
  const taper=.393-.109*stepEase((Math.abs(u+.14)-.49)/.91);
  top=Math.max(top,taper*q.k*cross*end)
 }
 return top
}
export function surface(x,z,level=0){
 const upper=level>=pierY-.09,ring=upper?radius:walkRadius;
 // The beach continues to the west hairpin. Riders and people stepping
 // off the same bike must agree on the sand and both bridge layers.
 if(!Number.isFinite(x+z)||x>eastEdge146||x<(z>=0?-259.9:westEdge146)||z>fishingT.front)return null;
 if(z< -27.33&&summitPlot(x,z)){
  // On foot use the surveyed banks, including the flared stair landings.
  // Keep automated route probes on the designated stair crossing.
  if(!Number.isFinite(level)&&!summitPass(x,z))return null;
  return surface143(x,z,level)||summitSurface(x,z)
 }
 if(Math.abs(x)>sidewalkEdge&&z<curbZ&&!summitFront(x,z))return null;
 // The dirt circuit lies entirely west of the pier, marina, rescue
 // stairs and resort paths. Use the same surveyed deck and beach edge
 // without probing those distant structures for each wheel contact.
 if(x<bermEdge&&z>=0){
  const rise=coastRise689(x),edge=60+rise;
  if(z>=60.15+rise)return null;
  if(z>=edge)return [logFloor(x,z),'sand'];
  const h=terrain(x,z,level);
  return bridgeClear(x,z,h,.27)?[h,h>.01?'dirt':'sand']:null
 }
 if(z< -27.33)return (z>=-44.5&&x>=-32.7&&x<=-12.3||techFloor42(x,z))?[0,'street']:null;
 if(z< -26.25&&Math.abs(x+43)<8.84)return null;
 if(post689.onSteps(x,z))return [2.65*(post689.foot-z)/5.4,'wood'];
 if(x>=-54.1&&x<=-44.6&&z>=55&&z<=63)return [.86,'wood'];
 if(fishingDeck(x,z))return [pierY,"wood"];
 if(marinaDeck(x,z)||charterDeck(x,z,level>deckLevel(z)-.1))return [deckLevel(z),'wood'];
 if(mooringLimits(x,z)){
  // The gangway rail is still a barrier at walking height.
  if(level<deckLevel(z)+.78)return null;
  return [deckLevel(z),'wood']
 }
 if(z<=curbZ)return [0,'street'];
 if(z<=-1.38)return onPromenade(x,z);
 for(const [l,r,a,b] of flights){
  if(x<=l-.2||x>=r+.2)continue;
  const t=(z-a)/(b-a);
  if(t<-.18||t>1)continue;
  if(x<l+.44||x>r-.44)return null;
  // Keep the camera on a continuous ramp rather than snapping at every riser.
  return [promenadeY*clamp(1-t,0,1),'wood']
 }
 const steps=stepsAt(x,z);
 if(steps)return [stepHeight(steps,x),'wood'];
 const edge=entranceWidth(z);
 // Only low, explicitly grounded actors use the lower passage. Navigation
 // without a height continues to travel along the upper path.
 if(z>=underpassStart&&z<60.15&&Math.abs(x)<=edge&&Number.isFinite(level)&&level<rampHeight(z)-.56&&arguments.length>=3)
  return [0,'sand'];
 if(z>=-1.4&&((Math.abs(x)<=edge&&z<=centerZ)||arcadeFloor(x,z)||(x*x+(z-centerZ)**2<=ring**2)))return [rampHeight(z),'wood'];
 if(z>-.63&&z<60.15+coastRise689(x)&&Math.abs(x)>edge){
  const bar=tikiFloor(x,z,level);
  if(bar!=null)return [bar,'wood'];
  if(x<0){const finish=parkFloor(x,z);if(finish)return [.032,finish]}
  if(onHubWalk(x,z))return [.027,'wood'];
  return [logFloor(x,z),'sand']
 }
 return null
}
// The pathfinder's recessed deck edges leave gaps around the stringers.
// A foot over these margins has a real floor below it, even mid-jump.
// Keep the lower sand passage separate from the platform overhead.
function walkSurface(x,z,feet){
 const floor=surface(x,z,feet);
 if(floor||!Number.isFinite(feet))return floor;
 if(z>0&&z<60.15&&Math.abs(x)<6){
  if(Math.abs(x)<=entranceWidth(z)&&feet>=rampHeight(z)-.18)return [rampHeight(z),'wood'];
  if(Math.abs(x)>entranceWidth(z))return [0,'sand']
 }
 // Low promenade staircases have a short rail at either side. The treads
 // run all the way to the timber, including directly beneath the rail.
 for(const [l,r,a,b] of flights)
  if(x>l-.2&&x<r+.2&&z>a-.18*(b-a)&&z<=b)
   return [promenadeY*clamp(1-(z-a)/(b-a),0,1),'wood'];
 // Join the actual deck lip to the sand. The old route inset left a
 // 75 cm unsupported band and forced a fixed jump arc across the rail.
 if(z> -1.38&&z<=0&&x>=westEdge146+deckInset146&&x<=eastEdge146-deckInset146)
  return z<=-1?[promenadeY,'wood']:[0,'sand'];
 return null
}
const roofWest22=Math.min(...roofs.map(box=>box[0]))-.32;
export function headroom(x,z,feet=0){
 if(x<bermEdge&&feet<2.72){
  const [u,v]=bridgeUV(x,z);
  if(Math.abs(u)<6.5&&Math.abs(v)<4.75)return 3.44
 }
 const g=walkSurface(x,z,feet)||railSupport(x,z,feet);if(!g)return 0;
 if(x<Math.min(bermEdge,roofWest22))return Infinity;
 let h=z>=underpassStart&&z<60.15&&Math.abs(x)<=entranceWidth(z)+.24&&g[0]<.3?rampHeight(z)-.43:Infinity;
 h=Math.min(h,tikiCeiling(x,z,g[0]),ceiling143(x,z,g[0]));
 for(const [l,r,t,b,y] of roofs)if(x>l-.32&&x<r+.32&&z>t-.32&&z<b+.32)h=Math.min(h,y-g[0]);
 return h
}
// Index padded world-space boxes once. Short swept steps use the same
// circular capsule for the promenade, furniture, and diagonal booth corners.
const cells=new Map(),empty=[],radiusBody=.265;
// Low fixed furniture used to be an infinite wall even after the avatar
// cleared it. Dynamic quest characters and full buildings stay solid.
const top672=new Set(boxes.filter(b=>!b[6]&&b[4]>=0&&b[5]-b[4]<=1.8&&b[5]>b[4]&&
 (b[4]<=.33||Math.abs(b[4]-pierY)<.01)));
const topMaterial=b=>b[6]||(top672.has(b)?'wood':null);
// Slender lights stand just inside the rail. Leave space for feet along
// the outer cap instead of snagging a shoulder on an invisible corner.
const slender=new Set([...stringSolids,...hubStringSolids]);
const walkRadius672=(box,y)=>slender.has(box)&&y>box[4]+.86 ? .188 : radiusBody;
const cell=(x,z)=>Math.floor(x/4)+64*Math.floor(z/4);
for(const box of boxes){
 if(logBoxes.has(box))continue;
 for(let x=Math.floor((box[0]-.32)/4);x<=Math.floor((box[1]+.32)/4);x++){
  for(let z=Math.floor((box[2]-.32)/4);z<=Math.floor((box[3]+.32)/4);z++){
   const key=x+64*z;
   if(!cells.has(key))cells.set(key,[]);
   cells.get(key).push(box)
  }
 }
}
// 5.17. A figure that joins later gets the same solid footprint. The arrow
// drops the few links that would lead through it. Returns the way to undo it.
export const added517=[];
export function addSolid517(box){
 const spots=[];
 for(let x=Math.floor((box[0]-.32)/4);x<=Math.floor((box[1]+.32)/4);x++){
  for(let z=Math.floor((box[2]-.32)/4);z<=Math.floor((box[3]+.32)/4);z++){
   const key=x+64*z;
   if(!cells.has(key))cells.set(key,[]);
   cells.get(key).push(box);spots.push(cells.get(key))
  }
 }
 cameraBoxes.push(box);if(box[0]<bermEdge)westCamera22.push(box);added517.push(box);
 cameraCells23.clear();
 return ()=>{cameraCells23.clear();for(const list of [...spots,cameraBoxes,westCamera22,added517]){const i=list.indexOf(box);if(i>=0)list.splice(i,1)}}
}
function intersects(x,z,box,r){
 const dx=Math.max(box[0]-x,0,x-box[1]),dz=Math.max(box[2]-z,0,z-box[3]);
 return dx*dx+dz*dz<r*r
}
// Ground navigation and pets call valid with no height. Only a jumping
// player or one already standing on the prop can move across a raised top.
export function valid(x,z,feet=-Infinity,height=1.7,cycling=false){
 if(cycling&&z< -27.33||!clear143(x,z,feet,height))return null;
 const surfaceHere=walkSurface(x,z,feet);
 const y0=Math.max(feet,surfaceHere?.[0]??-Infinity);
 if(railBlocks(x,z,y0))return null;
 if(surfaceHere?.[1]==='sand'&&z>=underpassStart&&Math.abs(x)<=entranceWidth(z)+.12&&y0+height>rampHeight(z)-.4)return null;
 const rail=railSupport(x,z,y0);
 const floor=rail&&rail[0]>(surfaceHere?.[0]??-Infinity)?rail:surfaceHere;
 if(!floor)return null;
 if(x<bermEdge&&z>0&&z<60){
  if(!bridgeClear(x,z,feet,.27))return null;
  // This surface already sampled the same height and bridge layer.
  // Use a fresh height only if we got a rail or an off-mesh fallback.
  const h=!rail&&surfaceHere?surfaceHere[0]:terrain(x,z,feet);
  if(Number.isFinite(feet)&&h>feet+.28)return null;
  if(h>floor[0]){floor[0]=h;floor[1]='wood'}
 }
 const y=Math.max(floor[0],feet);
 for(const box of cells.get(cell(x,z))||empty){
  if(floor[0]>=box[5]||y+height<=box[4]||!intersects(x,z,box,walkRadius672(box,y)))continue;
  const podium=cycling&&sandCaps684.get(box);
  const top=podium?podium.y:box[5],material=podium?'sandstone':topMaterial(box);
  if(!material||y+.045<top)return null;
  if(floor[0]<top){floor[0]=top;floor[1]=material;floor[2]=true}
 }
 if(y>0&&x>=roofWest22)for(const box of roofs){
  if(box[4]<y+height-.00001&&intersects(x,z,box,.32))return null
 }
 return floor
}
// The pursuit jump uses the same rail and capsule clearance as an avatar.
export function airClear671(x,z,y){
 if(railBlocks(x,z,y)||y<(surface(x,z,y)?.[0]??-Infinity)-.08)return false;
 for(const box of cells.get(cell(x,z))||empty)
  if(y+.02<box[5]&&y+1.65>box[4]&&intersects(x,z,box,walkRadius672(box,y)))return false;
 for(const box of roofs)
  if(y+1.65>box[4]&&y<box[5]&&intersects(x,z,box,.32))return false;
 return true
}
// Sample the top under feet independently of the horizontal movement test.
// This also keeps remote players visible when their feet are above an object.
export function support(x,z,feet=0){
 const ground=walkSurface(x,z,feet),rail=railSupport(x,z,feet);
 const surfaceHere=z< -27.33&&summitPlot(x,z)?landing143(x,z,feet,ground):ground;
 const floor=rail&&rail[0]>(surfaceHere?.[0]??-Infinity)?rail:surfaceHere;
 if(!floor)return null;
 if(x<bermEdge&&feet>2.72)floor[0]=terrain(x,z,feet);
 for(const box of cells.get(cell(x,z))||empty){
  if(floor[0]>=box[5]||floor[0]+1.7<=box[4]||!intersects(x,z,box,walkRadius672(box,feet)))continue;
  const material=topMaterial(box);if(!material)return null;
  floor[0]=box[5];floor[1]=material;floor[2]=true
 }
 return floor
}
// Apply the same recovery on initial load and explicit relocation. Leave
// valid checkpoints and their headings alone. If a stall moved over a save,
// emerge on the counter side rather than inside the rail behind the stall.
export function recoverShore150(p){
 if(!p||!Number.isFinite(p.x+p.z))return p;
 // At the overhead track's lip a height-free walk probe would look
 // below the bridge and move a dismounted rider off the deck.
 if(p.x<bermEdge&&p.y>=2.72&&onTrack62(p.x,p.z)&&valid(p.x,p.z,p.y))return p;
 if(p.y>1.7&&tikiFloor(p.x,p.z,p.y)>1.6&&valid(p.x,p.z,p.y))return p;
 // A landing on a raised green or rail is valid at the saved height.
 // The height-free path probe is deliberately stricter than player motion.
 if(summitPlot(p.x,p.z)&&Number.isFinite(p.y)){
  const g=support(p.x,p.z,p.y);
  if(g&&Math.abs(g[0]-p.y)<=.08&&valid(p.x,p.z,g[0]))return p
 }
 if(valid(p.x,p.z)||railSupport(p.x,p.z,p.y)&&valid(p.x,p.z,p.y))return p;
 // A saved position on the old 16 m apron may now lie beyond the
 // waterline, further than the general search radius. Keep its bearing
 // from the old compass and bring it onto the open central floor.
 if(Math.hypot(p.x,p.z-115)<=16.03){
  const x=p.x*.285,z=centerZ+(p.z-115)*.271;
  if(valid(x,z))return {...p,x,z,y:pierY}
 }
 // A stale beach or pier save can now be over water. Search for dry ground
 // on the matching level, then use the existing welcome slots.
 if(p.z>=summitRear&&p.z<=fishingT.front+3.66&&p.x>=westEdge146-1&&p.x<=eastEdge146){
  const up=p.z>60+coastRise689(p.x)||(p.y>=1.75&&!summitPlot(p.x,p.z));
  for(let i=1;i<=42;i++)for(let j=0;j<24;j++){
   const x=p.x+i*.3*Math.cos(j*Math.PI/12),z=p.z+i*.3*Math.sin(j*Math.PI/12);
   const f=valid(x,z);
   if(f&&(!up||f[0]>.6))return {...p,x,z,y:f[0]}
  }
 }
 const [x,z]=slots[p.slot]||slots[0];
 return {...p,x,z,y:surface(x,z)?.[0]??promenadeY}
}
export function advance(p,dx,dz,feet=-Infinity,height=1.7){
 const count=Math.ceil(Math.hypot(dx,dz)/.06);
 if(!Number.isFinite(count)||count>150)return;
 // Sweep along the requested direction first, sliding along a blocked
 // axis only when necessary. Small risers are walkable, while a raised
 // platform must be approached from above instead of snapping up its side.
 const player=Number.isFinite(feet);
 const standing=player&&support(p.x,p.z,feet);
 const step=standing&&Math.abs(standing[0]-feet)<.04 ? .123 : 0;
 const course=player&&summitPlot(p.x,p.z);
 const clear=(x,z)=>{
  if(course){
   // Keep the head at its actual height. The generic step probe lifts
   // the whole body and can clear an edge that cannot support a landing.
   const floor=valid(x,z,feet,height);
   if(floor)return floor[0]<=feet+(step?courseStep:.036);
   if(!step)return false;
   // A coping strip is often just outside the last turf sample. Its
   // height above the lawn can be large despite a small step from turf.
   const edge=surface143(x,z,feet);
   return edge&&edge[0]>feet&&edge[0]<=feet+courseStep&&valid(x,z,edge[0],height)
  }
  // Under a low umbrella the extra step must not count as headroom.
  const floor=valid(x,z,feet+step,height)||step&&valid(x,z,feet,height-.05);
  return floor&&(!player||floor[0]<=feet+(step ? .17 : .076))
 };
 if(step&&standing[2]){
  const bias=balanceOnRail672(p,feet,dx,dz);
  if(bias&&clear(p.x+bias[0],p.z+bias[1])){p.x+=bias[0];p.z+=bias[1]}
 }
 for(let i=0;i<count;i++){
  const x=p.x+dx/count,z=p.z+dz/count;
  if(clear(x,z)){p.x=x;p.z=z;continue}
  if(course){
   // Project the blocked stride onto the tangent of the closest contact.
   // Keep the full collision check for the slide itself at inside corners.
   const normal={};
   if(!clear143(x,z,feet,height,normal)&&normal.x!=null){
    const nx=normal.x-dx/count,nz=normal.z-dz/count;
    const k=(dx*nx+dz*nz)/Math.max(1e-10,nx*nx+nz*nz);
    const sx=x-nx*k/count,sz=z-nz*k/count;
    if(k<0&&clear(sx,sz)){p.x=sx;p.z=sz;continue}
   }
  }
  if(dx&&dz){
   if(clear(x,p.z))p.x=x;
   else if(clear(p.x,z))p.z=z
  }
 }
}
// Clip the camera segment to solids including the underside of the raised walkway.
// The camera skips only the overhead deck during a beach crossing.
const crossing516=[
 ...Array.from({length:rampEnd+1},(_,i)=>[-entranceWidth(i-1),entranceWidth(i-1),i-1,i,
    i<underpassStart?.007:rampHeight(i-1)-.37,rampHeight(i)-.01]),
 [-pierPlan.stem,pierPlan.stem,rampEnd,66,pierY-.39,pierY-.01]];
const overhead=new Set(crossing516.filter(box=>box[2]>=underpassStart));
// Short boxes follow the keel; a single rotated bounding rectangle
// obscures too much of the water for the third-person camera.
const boatCamera=(x,z,yaw,h)=>[-4.84,-2.41,0,2.41,4.84,6.45].map(t=>{
 const X=x+t*Math.sin(yaw),Z=z+t*Math.cos(yaw),r=t>5?1.16:1.87;
 return [X-r,X+r,Z-r,Z+r,-.91,t===0?h:1.58]
});
// Slim light standards still block feet and vehicles. Exclude only
// those precise box references from spring-arm and spectator traces.
const transparentPosts=new Set([...stringSolids,...hubStringSolids]);
export const cameraSolid=b=>!transparentPosts.has(b);
// Only normal outdoor follow cameras may pass through these props.
// Keep the exact collision arrays for feet, vehicles, aiming and labels.
// Never classify floors, overhead slabs, roofs or live additions by height.
// The street strip holds the slatted seats, planting beds and rails.
const lowProps131=new Set(amenitySolids.filter(b=>b[5]-b[4]<=1.2&&
 !parlorSolids.includes(b)&&!pavilionSolids.includes(b)));
for(const box of boxes){
 const [l,r,t,b,y,h]=box;
 if(t>=-17.7&&b<=-13&&y===0&&h<=1.10)lowProps131.add(box);
 // Palm trunks, sail and pavilion posts, and the two longboard planters on
 // the same sidewalk. All narrower than the rider, so never pull the lens in.
 if(t>=-17.7&&b<=-11.6&&l>-45&&r<36&&y<.5&&(r-l<=.5&&b-t<=.5||r-l<=1.1&&b-t<=.95&&h<=2.2))lowProps131.add(box);
 if(y===pierY&&h-y<=1&&arcadeSeats.some(([x,z])=>
  l>=x-.24&&r<=x+.24&&t>=z-.84&&b<=z+.84))lowProps131.add(box)
}
export const followSolid131=b=>cameraSolid(b)&&!lowProps131.has(b);
const cameraBoxes=[...boxes.filter(cameraSolid),
 ...boatCamera(houseboat.x,houseboat.z,houseboat.yaw,3.901),
 ...boatCamera(54,177,-.515,2.39),
 ...roofs,wheelhouse,[moor.x+moor.stern,moor.x+moor.bow,moor.z-1.98,moor.z+1.98,-.45,moor.height],
 [westEdge146,eastEdge146,-8.2,-1,.005,promenadeY-.009],...crossing516,
 [-pierPlan.edge,pierPlan.edge,66,96,pierY-.44,pierY-.01],[-pierPlan.laserEdge,-pierPlan.edge,90.6,95.6,pierY-.44,pierY-.01],
 [pierPlan.stem,pierPlan.edge,popDeck.start,popDeck.end,pierY-.44,pierY-.01],
 [pierPlan.edge,trainerDeck.edge,trainerDeck.start,trainerDeck.end,pierY-.44,pierY-.01],
 [-pierPlan.stem,pierPlan.stem,96,100,pierY-.44,pierY-.01],[-2,2,118.69,fishingT.back,pierY-.44,pierY-.01],
 [-fishingT.half,fishingT.half,fishingT.back,fishingT.front,pierY-.44,pierY-.01],
 ...marinaFloors.map(([l,r,t,b])=>[l,r,Math.max(60,t),b,.44,.85]),[lightStation.x-3.6,lightStation.x+3.6,lightStation.z-3.6,lightStation.z+3.6,-12,16]];
for(const [l,r,a,b] of flights){
 for(let i=0;i<risers;i++){
  const z=a+(b-a)*i/risers,Z=z+(b-a)/risers;
  cameraBoxes.push([l,r,Math.min(z,Z),Math.max(z,Z),.01,promenadeY*(1-(i+.5)/risers)])
 }
}
for(const {z,half,from,to,risers:n} of stairPairs)for(const s of [-1,1])for(let i=0;i<n;i++){
 const a=s*(from+(to-from)*i/n),b=s*(from+(to-from)*(i+1)/n);
 cameraBoxes.push([Math.min(a,b),Math.max(a,b),z-half,z+half,.01,pierY*(1-(i+.5)/n)])
}
// A western chase ray cannot hit any of the hundreds of downtown
// colliders. Keep registration/removal in sync with addSolid517.
const westCamera22=cameraBoxes.filter(box=>box[0]<bermEdge);
// A normal camera spring spans at most 10 m. Pre-filter the candidate
// boxes for a whole 8 m cell, then keep the exact slab test below. Long
// spectator / aim rays still consider every box, including live additions.
const cameraCells23=new Map();
function cameraCandidates23(x0,x1,z0,z1){
 if(x1<bermEdge)return westCamera22;
 if(x1-x0>10||z1-z0>10||x0< -260||x1>210||z0< -100||z1>500)return cameraBoxes;
 const i=Math.floor(x0/8),j=Math.floor(z0/8),key=i+128*j;
 let list=cameraCells23.get(key);
 if(!list){
  list=cameraBoxes.filter(b=>b[0]<=8*i+18&&b[1]>=8*i&&b[2]<=8*j+18&&b[3]>=8*j);
  cameraCells23.set(key,list)
 }
 return list
}
export const quadRamps=ramps518;
// Gradually lower a high chase camera before the viewing ray meets
// the illuminated lintel. Preserve horizontal orbit and the user's pitch.
export function gateEye688(focus,eye,radius){
 const {z,sill}=pierGate;
 if(focus.y<2.94||focus.y>sill-.46||Math.abs(focus.x)>4.45||
    Math.abs(focus.z-z)>radius+3.5||eye.y<=sill-.68)return;
 const low=Math.min(focus.z,eye.z),high=Math.max(focus.z,eye.z);
 const gap=Math.max(0,z-high,low-z);
 const q=Math.min(1,Math.max(0,(3.35-gap)/2.6));
 eye.y+=(sill-.68-eye.y)*q*q*(3-2*q)
}
// Lower the chase camera under the transom as the sight line crosses a
// shop threshold. Release it toward ceiling height deeper in the aisle.
export function shopEye6817(focus,eye){
 if(focus.y>4.4||focus.z>-24.5)return;
 if((focus.x<-32.8||focus.x>-12.2)&&Math.abs(focus.x-tech42.x)>tech42.half+.1)return;
 const far=Math.min(focus.z,eye.z),near=Math.max(focus.z,eye.z);
 const gap=Math.max(0,-28.5-near,far+28.5);
 const k=clamp(1-gap/3.65,0,1);
 const ceiling=4.44-1.38*k*k*(3-2*k);
 const a=clamp((-24.5-focus.z)/3.65,0,1);
 eye.y+=(Math.min(ceiling,eye.y)-eye.y)*a*a*(3-2*a)
}
export function fraction(a,b,pad=.13,under=false,follow131=false){
 const x0=Math.min(a.x,b.x)-pad,x1=Math.max(a.x,b.x)+pad;
 const z0=Math.min(a.z,b.z)-pad,z1=Math.max(a.z,b.z)+pad;
 let best=1;
 if(x0<bermEdge+4&&z0<111&&z1>0){
  for(let i=1;i<=42;i++){
   const f=i/42,x=a.x+(b.x-a.x)*f,z=a.z+(b.z-a.z)*f,y=a.y+(b.y-a.y)*f;
   const [u,v]=bridgeUV(x,z);
   if(y<terrain(x,z,y)+pad||Math.abs(u)<6.2&&Math.abs(v)<4.5&&y>3.39&&y<4.13){
    best=(i-1)/42;break
   }
  }
 }
 // First intersection with the circular wooden platform including its fascia.
 if(z1>=centerZ-radius&&Math.min(a.y,b.y)<=pierY+pad&&Math.max(a.y,b.y)>=pierY-.50-pad){
  const dx=b.x-a.x,dz=b.z-a.z,dy=b.y-a.y;
  const top=pierY+pad,bottom=pierY-.50-pad;
  const lo=dy?Math.max(0,((dy<0?top:bottom)-a.y)/dy):0;
  const hi=dy?Math.min(1,((dy<0?bottom:top)-a.y)/dy):1;
  const A=dx*dx+dz*dz,B=a.x*dx+(a.z-centerZ)*dz;
  const C=a.x*a.x+(a.z-centerZ)**2-(radius+pad)**2;
  const disc=B*B-A*C;
  if(lo<=hi&&disc>=0){
   if(A<1e-9){if(C<=0)best=lo}
   else{
    const h=Math.sqrt(disc),enter=Math.max(lo,(-B-h)/A);
    if(enter<=Math.min(hi,(-B+h)/A))best=enter;
   }
  }
 }
 for(const box of cameraCandidates23(x0,x1,z0,z1)){
  if(under&&overhead.has(box))continue;
  if(box[0]>x1||box[1]<x0||box[2]>z1||box[3]<z0)continue;
  if(follow131&&lowProps131.has(box))continue;
  let lo=0,hi=best;
  for(const [key,k] of axes){
   const s=a[key],d=b[key]-s,m=box[k]-pad,M=box[k+1]+pad;
   if(Math.abs(d)<1e-6){if(s<m||s>M){hi=-1;break}continue}
   const q=(m-s)/d,w=(M-s)/d;lo=Math.max(lo,Math.min(q,w));hi=Math.min(hi,Math.max(q,w));
   if(hi<lo)break
  }
  if(lo<=hi)best=lo;
 }
 return Math.min(best,trim143(a,b,pad),trimBanks146(a,b,pad))
}
const axes=[['x',0],['z',2],['y',4]];

// Use the lower layer here, even where the deck is directly overhead.
const shoreBoxes=boxes.filter(b=>b[3]>-.7&&b[2]<60.2&&b[4]<1.95);
const stairs=flights;
const platform=[post689.stairs,barDeck,barRamp,[30.38,34.19,11.52,15.65],[14.46,16.31,15.21,16.06],[27.59,29.45,15.21,16.06],[-44.6,-41,54,61],
 ...stairPairs.flatMap(({from,to,z,half})=>[[from,to,z-half,z+half],[-to,-from,z-half,z+half]])];
// The rescue pilot probes thousands of positions when a rider leaves the
// marked route. Index the same static shore geometry once with a full ATV
// radius. Late pedestrian-only addSolid517 footprints never enter this layer.
const sandBins=new Map(),atvRadius=.86;
for(const b of [...stairs,...platform,...shoreBoxes]){
 for(let i=Math.floor((b[0]-atvRadius)/4);i<=Math.floor((b[1]+atvRadius)/4);i++){
  for(let j=Math.floor((b[2]-atvRadius)/4);j<=Math.floor((b[3]+atvRadius)/4);j++){
   const key=i+64*j;
   if(!sandBins.has(key))sandBins.set(key,[]);
   sandBins.get(key).push(b)
  }
 }
}
function sandClear(x,z,r){
 if(Math.abs(r)>atvRadius){
  for(const list of [stairs,platform,shoreBoxes])for(const b of list)if(intersects(x,z,b,r))return false
 }else for(const b of sandBins.get(cell(x,z))||empty)if(intersects(x,z,b,r))return false;
 return true
}
export function quadClear(x,z,rounding=0,extended=false){
 return Number.isFinite(x+z)&&x>=(extended?-259.3:-123)-rounding&&x<=89+rounding&&z>=(x< -76?.95:2.85)-rounding&&z<=59.82+(extended?coastRise689(x):0)+rounding&&
  (z>=underpassStart+.78-rounding||Math.abs(x)>entranceWidth(z)+.84-rounding)&&sandClear(x,z,.86-rounding)
}
export function quadFloor(x,z,extended=false){return quadClear(x,z,.04,extended)?[0,'sand']:null}
// Keep the whole 42 cm sweep circle on bare sand. Public walkways,
// practice lines, chairs, towels and plantings all use their real bounds.
const noSweep687=[...beachToys,...paths,...sandClearings];
export function treasureSand(x,z){
 if(!Number.isFinite(x+z)||x< -124||x>90||z<0||z>60.08||x>=garage.x-4&&x<=garage.x+7&&z>=garage.z-8&&z<=garage.z+6)return false;
 if(Math.abs(x)<Math.max(3.6,entranceWidth(z)+.5))return false;
 if(x< -59&&(onTrack62(x,z,.55)||beside(courses.atv.entry,x,z,5.8)))return false;
 if(!sandClear(x,z,.47)||noSweep687.some(b=>intersects(x,z,b,.47)))return false;
 return valid(x,z)?.[1]==='sand'
}
