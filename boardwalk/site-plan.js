import {lookout689 as post689} from './rescue-layout689.js';
import {vaultCenter} from './layout.js?v=0728212e06';
import {pierY} from './promenade-layout.js';
import {houseboat,sloops} from './ocean-layout.js';
// One placement pass for the whole outdoor world. Heights use the same
// coordinate system as movement, including the higher games pier.
import solids,{roofs,vaultBounds} from './solids.js?v=0728212e06';
import {stringAnchors} from './dock.js?v=7f56554600';
import {keepOpen,stringSolids,poleBox,clearWalks} from './light-layout.js';
import {garage} from './garage-layout.js';
import {paths,porchLink} from './hub-layout.js';
import {placementGrid,overlaps,footprint} from './placement.js';
const rim=stringAnchors.map(([x,h,z])=>poleBox([x,z,pierY,h]));
const poles=[...stringSolids,...rim];
const poleAt=b=>poles.some(p=>Math.abs(p[0]-b[0])<.002&&Math.abs(p[2]-b[2])<.002&&Math.abs(p[1]-b[1])<.002);
const fixed=solids.filter(b=>!poleAt(b));
const lanes=[...clearWalks,// Reserve the clear run as far as the surf porch. The porch landing
 // itself belongs to the school and the flush timber treads to the path.
 ...paths.filter(b=>b!==porchLink).map(b=>[b[0],b[1]-.046,b[2],b[3],.117,2.1]),
 [-64,64,-10.12,-9.45,0,2.35],[-1.33,1.33,98,114,pierY,pierY+3],
 [-3.36,3.36,52.4,57.68,0,1.91],[-43.66,-41.96,56,98.65,.859,3.25]];
const lights=placementGrid();
lights.place('Architecture and access',[...fixed,...roofs,...keepOpen,...lanes]);
for(const [i,b] of poles.entries()){
 if(!lights.place('Railing '+i,[b],.06))throw Error('Obstructed light support '+i)
}
export const protectedVolumes=[...poles,...lanes];
export function sitePlan(){
 const all=placementGrid(),mounted=placementGrid(),parts=new Map();
 all.place('Reserved map geometry',[...solids,...roofs,...lanes,...keepOpen]);
 mounted.place('Deck lights and access',protectedVolumes);
 // Structural components of an authored fixture share a reservation.
 // Free-standing additions and moves must also clear every fixed solid.
 function place(id,boxes,gap=.055){
  if(all.conflict(id,boxes,gap)!==null||mounted.conflict(id,boxes,gap)!==null)return false;
  return all.place(id,boxes,gap)
 }
 function mount(id,boxes){
  const assembly=(parts.get(id)||[]).concat(boxes);
  const conflict=mounted.conflict(id,assembly,.012);
  if(conflict!==null)throw Error('Placement conflict: '+id+' / '+conflict);
  mounted.place(id,assembly,.012);
  parts.set(id,assembly)
 }
 return {place,mount,remove:id=>all.remove(id),conflict:(id,boxes)=>all.conflict(id,boxes,.055)}
}
// Measure a packed object before changing a single vertex. The pavement
// markings occupy the floor surface and are part of the walking lane.
export function packedBounds(vertices,a,b,tx,tz,sx,sz){
 let l=Infinity,r=-Infinity,t=Infinity,u=-Infinity,m=Infinity,M=-Infinity;
 for(let i=3*a;i<3*b;i+=3){
  const x=vertices[i]*sx+tx,y=vertices[i+1],z=vertices[i+2]*sz+tz;
  l=Math.min(x,l);r=Math.max(x,r);t=Math.min(z,t);u=Math.max(z,u);m=Math.min(y,m);M=Math.max(y,M)
 }
 return [l,r,t,u,m,M]
}
export function protectMove(box,label){
 const hazards=box[5]<.09?poles:protectedVolumes;
 if(hazards.some(b=>overlaps(box,b,.018)))throw Error('Blocked map move '+label+' '+box)
}
// World-space envelopes include displayed trim, overhangs and signs. Each
// instance is tested separately, never the huge empty span of a whole row.
export function measuredParts(group,yaw=0){
 const parts=[],x=group.position.x,y=group.position.y,z=group.position.z,fit=group.scale?.x??1,c=Math.cos(yaw),s=Math.sin(yaw);
 for(const o of group.children){
  const g=o.geometry;if(!g)continue;
  if(!g.boundingBox)g.computeBoundingBox();
  const {min:a,max:b}=g.boundingBox;
  const dx=fit*(b.x-a.x)/2,dy=(b.y-a.y)/2,dz=(b.z-a.z)/2;
  const X=fit*a.x+dx,Y=a.y+dy,Z=a.z+dz;
  if(!o.isInstancedMesh){parts.push(footprint(x+c*X+s*Z,z+c*Z-s*X,y+a.y,dx,dz,2*dy,yaw));continue}
  const v=o.instanceMatrix.array;
  for(let i=0;i<o.count*16;i+=16){
   const center=k=>(k?1:fit)*(v[i+k]*X/fit+v[i+k+4]*Y+v[i+k+8]*Z+v[i+k+12]);
   const size=(u,w)=>Math.abs(u*v[i]+w*v[i+2])*dx+Math.abs(u*v[i+4]+w*v[i+6])*dy+Math.abs(u*v[i+8]+w*v[i+10])*dz;
   const h=Math.abs(v[i+1])*dx+Math.abs(v[i+5])*dy+Math.abs(v[i+9])*dz;
   parts.push(footprint(x+c*center(0)+s*center(2),z+c*center(2)-s*center(0),y+center(1)-h,size(c,s),size(-s,c),2*h))
  }
 }
 return parts
}

// Builders make a local mesh batch before attachment. Check the envelope
// at its intended world rotation first, even for booths that are reparented.
export function guardScene(scene,signal){
 const plan=sitePlan(),key=Symbol.for('boardwalk.placement');
 const waterYaw=new Map(sloops.map(([name,x,z,yaw])=>[name,yaw]));
 waterYaw.set('West point • houseboat',houseboat.yaw);
 waterYaw.set('Deep recovery • diving tender',-.515);
 scene[key]=Object.assign(plan,{install(group){
  const {name,position:{x,z}}=group;
  const yaw=/^(Fishing launch · Starling|StarlingToolbox|StarlingLid|Ring Toss|Balloon Pop|Hoop Shot|Can Knockdown|Laser Challenger|Bait & Tackle)/.test(name)?Math.PI/2:
   /^(Prize Shop|Pier Supply|Dunk Tank|Pet Trainer)/.test(name)?-Math.PI/2:
   name==='Lifeguard Shack'?post689.yaw:name==='ATV Rentals'?garage.yaw:waterYaw.get(name)||0;
  // Multi-site infrastructure uses independent fixture bounds generated
  // with the collision plan, never an AABB of an entire beach or deck.
  if(/^(Pier •|Promenade • (three|[-0-9])|Marina •|Swimming •|Beach walk •|Sandbar •|.* • G40)/.test(name))return;
  // The portal's individual animated parts are built at the stage
  // origin before attachment and rotation. Check the complete installed
  // footprint instead of the empty corners of a rotated bounding box.
  if(name.startsWith('Vault •')){
   if(name==='Vault • stepped portal'){
    const privateStage=Math.hypot(x-vaultCenter.x,z-vaultCenter.z)>.1;
    plan.mount('Vault',privateStage?[footprint(x,z,pierY,1.5,1.5,5.1)]:vaultBounds)
   }
   return
  }
  const boxes=measuredParts(group,yaw);
  if(!boxes.length)return;
  // A post and its own sign, doors and their jambs, and the seats under
  // their own shade are parts of the same assembly. They retain all their
  // bounds against the next independent placement.
  if(name==='Promenade • public amenities'){
   for(const [i,b] of boxes.entries()){
    const center=(b[0]+b[1])/2;
    const shelter=[-76,53].find(u=>Math.abs(u-center)<2.3);
    plan.mount(shelter?'Shelter '+shelter:'Promenade prop '+i,[b])
   }
   return
  }
  const owner=/^(Salty Paws|City N Surf)/.test(name)?'Street shops • shared partition':name==='Rotating Fresnel lens'?'West Lighthouse':
   name.startsWith('Starling')?'Fishing launch · Starling':
   name.startsWith('Shelter •')?'Shelter '+x:
   name.startsWith('Promenade •')?name:name.split(' • ')[0];
  plan.mount(owner,boxes)
 }});
 signal?.addEventListener('abort',()=>delete scene[key],{once:true})
}
