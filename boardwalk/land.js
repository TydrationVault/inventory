import {charterDeck,deckLevel,mooringLimits,moor} from './fishing-route5166.js?v=18cdd21ccb';
import {centerZ,radius,walkRadius} from './dock.js?v=7f56554600';
import boxes,{roofs,entranceWidth,pierGate} from './solids.js?v=0728212e06';
export const slots = [[0,-2.3],[-1.42,-2.3],[1.42,-2.3],[0,-.75],[-1.42,-.75],[1.42,-.75],[-2.84,-2.3],[2.84,-2.3],[-2.84,-.75],[2.84,-.75]];
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// The geometry and the walking surface both use these flights. Dimensions are
// [left, right, top Z, bottom Z]. Top elevation is two metres above sea level.
export const risers=12;
export const flights=[
 [-66,66,-6,-9.4],
 [-53.7,-42.3,-1,2.4],[-10.9,-5.02,-1,2.4],
 [5.02,10.9,-1,2.4],[30.3,41.7,-1,3.3]
];
export const lift517=z=>1.15*Math.max(0,Math.min(1,(z-1)/7,(39-z)/7));
// The entrance fans gently into the promenade. Keep this profile shared
// by the deck mesh, the guarded walking edge and the sand passage.
export {entranceWidth,pierGate};
export const walkEdge=z=>entranceWidth(z)-.56;
export function surface(x,z){
 if(!Number.isFinite(x+z)||Math.abs(x)>65.5||z>centerZ+walkRadius)return null;
 if(z< -27.33||z< -26.25&&Math.abs(x-22)<8.84)return null;
 if(Math.abs(x+35)<.482&&z>=17.59&&z<=21.21)return [2*(z-17.59)/4.5,'wood'];
 if(charterDeck(x,z))return [deckLevel(z),'wood'];
 if(mooringLimits(x,z))return null;
 if(z<=-9.4)return [0,'street'];
 if(z>=-6&&z<=-1.4)return [2,'wood'];
 for(const [l,r,a,b] of flights){
  if(x<=l-.2||x>=r+.2)continue;
  const t=(z-a)/(b-a);
  if(t<-.123||t>1)continue;
  if(x<l+.4||x>r-.4)return null;
  // Keep the camera on a continuous ramp rather than snapping at every riser.
  return [2*clamp(1-t,0,1),'wood']
 }
 if(z>=-1.4&&((Math.abs(x)<=walkEdge(z)&&z<=centerZ)||(x*x+(z-centerZ)**2<=walkRadius**2)))return [2+lift517(z),'wood'];
 if(z>-.63&&z<33.15&&Math.abs(x)>entranceWidth(z)+.38){
  if(x>15.45&&x<23.55&&z>.46&&z<6.54)return [.45,'wood'];
  if(x>18.70&&x<20.30&&z>=6.54&&z<8.90)return [.45*(8.9-z)/2.36,'wood'];
  return [0,'sand']
 }
 return null
}
export function headroom(x,z){
 const g=surface(x,z);if(!g)return 0;
 let h=Infinity;
 for(const [l,r,t,b,y] of roofs)if(x>l-.32&&x<r+.32&&z>t-.32&&z<b+.32)h=Math.min(h,y-g[0]);
 return h
}
// Index padded world-space boxes once. Short swept steps use the same
// circular capsule for the promenade, furniture, and diagonal booth corners.
const cells=new Map(),empty=[],radiusBody=.265;
const cell=(x,z)=>Math.floor(x/4)+64*Math.floor(z/4);
for(const box of boxes){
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
 cameraBoxes.push(box);added517.push(box);
 return ()=>{for(const list of [...spots,cameraBoxes,added517]){const i=list.indexOf(box);if(i>=0)list.splice(i,1)}}
}
function intersects(x,z,box,r){
 const dx=Math.max(box[0]-x,0,x-box[1]),dz=Math.max(box[2]-z,0,z-box[3]);
 return dx*dx+dz*dz<r*r
}
// Ground navigation and pets call valid with no height. Only a jumping
// player or one already standing on the prop can move across a raised top.
export function valid(x,z,feet=-Infinity,height=1.7){
 const floor=surface(x,z);if(!floor)return null;
 const y=Math.max(floor[0],feet);
 for(const box of cells.get(cell(x,z))||empty){
  if(floor[0]>=box[5]||y+height<=box[4]||!intersects(x,z,box,radiusBody))continue;
  if(!box[6]||y+.00001<box[5])return null;
  if(floor[0]<box[5]){floor[0]=box[5];floor[1]=box[6];floor[2]=true}
 }
 if(y>0)for(const box of roofs){
  if(box[4]<y+height-.00001&&intersects(x,z,box,.32))return null
 }
 return floor
}
// Sample the top under feet independently of the horizontal movement test.
// This also keeps remote players visible when their feet are above an object.
export function support(x,z){
 const floor=surface(x,z);if(!floor)return null;
 for(const box of cells.get(cell(x,z))||empty){
  if(floor[0]>=box[5]||floor[0]+1.7<=box[4]||!intersects(x,z,box,radiusBody))continue;
  if(!box[6])return null;
  floor[0]=box[5];floor[1]=box[6];floor[2]=true
 }
 return floor
}
// Apply the same recovery on initial load and explicit relocation. Leave
// valid checkpoints and their headings alone. If a stall moved over a save,
// emerge on the counter side rather than inside the rail behind the stall.
export function recoverShore150(p){
 if(!p||!Number.isFinite(p.x+p.z))return p;
 const deck=p.z>=-1.4&&p.z<44&&Math.abs(p.x)<entranceWidth(p.z);
 const plaza=p.z>=44&&Math.hypot(p.x,p.z-centerZ)<walkRadius+.01;
 if(!plaza&&!deck&&(p.z< -27.4||p.z>28||Math.abs(p.x)>65.5)||support(p.x,p.z))return p;
 if(plaza){
  const d=Math.max(1,Math.hypot(p.x,p.z-centerZ));
  for(let r=.22;r<=7;r+=.22){
   const x=p.x*(1-r/d),z=p.z+(centerZ-p.z)*r/d;
   if(valid(x,z))return {...p,x,z}
  }
  return p
 }
 // Keep upper and lower approaches separate, including the tapered stretch
 // where an older client may have saved a position over the edge.
 const upper=deck||p.z>=-6&&p.z<=-1.4;
 for(let n=1;n<=28;n++)for(let j=0;j<24;j++){
  const a=j*Math.PI/12,x=p.x+.17*n*Math.sin(a),z=p.z+.17*n*Math.cos(a);
  const floor=valid(x,z);
  if(floor&&(floor[0]>=1)===upper)return {...p,x,z}
 }
 return p
}
export function advance(p,dx,dz,feet=-Infinity,height=1.7){
 const count=Math.ceil(Math.hypot(dx,dz)/.06);
 if(!Number.isFinite(count)||count>150)return;
 for(let i=0;i<count;i++){
  const x=p.x+dx/count,z=p.z+dz/count;
  if(valid(x,p.z,feet,height))p.x=x;
  if(valid(p.x,z,feet,height))p.z=z;
 }
}
// Clip the camera segment to solids including the underside of the raised walkway.
const crossing516=[-4,4,-1,44.5,.05,1.98];
const cameraBoxes=[...boxes,...roofs,[moor.x-1.76,moor.x+1.76,moor.stern,moor.bow,-.45,moor.height],[-66,66,-6,-1,.05,1.98],crossing516];
for(const [l,r,a,b] of flights){
 for(let i=0;i<risers;i++){
  const z=a+(b-a)*i/risers,Z=z+(b-a)/risers;
  cameraBoxes.push([l,r,Math.min(z,Z),Math.max(z,Z),.01,2-(2*i+1)/risers])
 }
}
// Use the actual rows of pier piles and the two pairs of course flags.
// The first two rows follow the tapered entrance (see architecture.js).
const quadPosts=[],quadCamera=[...cameraBoxes];
export const quadRamps=[-1,1].flatMap(side=>[false,true].map(deck=>({
 side,deck,x:side*11.9,lip:side*8.5,z:deck?16.5:8.6,width:2.5,height:1.8
})));
function quadPost(x,z,r,h){
 quadPosts.push([x,z,r]);
 quadCamera.push([x-r,x+r,z-r,z+r,0,h])
}
for(let i=0;i<=8;i++){
 const z=1.02+4*i,scale=i<2?entranceWidth(z)/5:1;
 for(const side of [-1,1]){
  const leg=side*(i<2?4.5:3.5)*scale;
  quadPost(leg,z,.18,2+lift517(z));
  quadPost(side*(i<2?1.5:1.17)*scale,z,.18,2+lift517(z));
  // Short diagonal knee braces hang below the side girders.
  const knee=leg-side*.66*scale;
  quadCamera.push([Math.min(knee,leg)-.1,Math.max(knee,leg)+.1,z-.1,z+.1,.88+lift517(z),1.7+lift517(z)])
 }
}
for(const x of [-5.22,5.22])for(const side of [-1,1])quadPost(x,23.02+side*1.55,.144,1.81);
export function fraction(a,b,pad=.13,under=false){
 const x0=Math.min(a.x,b.x)-pad,x1=Math.max(a.x,b.x)+pad;
 const z0=Math.min(a.z,b.z)-pad,z1=Math.max(a.z,b.z)+pad;
 let best=1;
 // First intersection with the circular wooden platform including its fascia.
 if(z1>=centerZ-radius&&Math.min(a.y,b.y)<=2+pad){
  const dx=b.x-a.x,dz=b.z-a.z,dy=b.y-a.y;
  const lo=dy<0?Math.max(0,(2+pad-a.y)/dy):0;
  const hi=dy>0?Math.min(1,(2+pad-a.y)/dy):1;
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
 for(const box of under==='quad'?quadCamera:cameraBoxes){
  if(under&&box===crossing516)continue;
  if(box[0]>x1||box[1]<x0||box[2]>z1||box[3]<z0)continue;
  let lo=0,hi=best;
  for(const [key,k] of axes){
   const s=a[key],d=b[key]-s,m=box[k]-pad,M=box[k+1]+pad;
   if(Math.abs(d)<1e-6){if(s<m||s>M){hi=-1;break}continue}
   const q=(m-s)/d,w=(M-s)/d;lo=Math.max(lo,Math.min(q,w));hi=Math.min(hi,Math.max(q,w));
   if(hi<lo)break
  }
  if(lo<=hi)best=lo;
 }
 return best
}
const axes=[['x',0],['z',2],['y',4]];

// On the sand, resolve the bike against individual pilings, never the
// guardrails or lamps on the pedestrian deck above. At the inland end,
// keep the sculpture stands, beach furniture and Tiki ramp solid.
const quadShore=boxes.filter(([l,r,a,b,y])=>b>=1.8&&a<=10.9&&l<38&&r> -40&&y<1.81);
quadShore.push([15.45,23.55,.46,6.54],[18.7,20.3,6.54,8.9]);
const quadSteps=flights.filter(([l,r,a,b])=>b>0);
export function quadClear(x,z,rounding=0){
 if(!Number.isFinite(x+z)||z<2.84-rounding||z>33.16+rounding||x< -38-rounding||x>36+rounding)return false;
 if(Math.abs(x)<6.5){
  for(const [px,pz,r] of quadPosts){
   if(Math.abs(pz-z)>1.13)continue;
   if((px-x)**2+(pz-z)**2<(.94+r-rounding)**2)return false
  }
 }
 if(z<11.9){
  // A broadside quad fits between the bottom stair and the second row.
  for(const step of quadSteps)if(intersects(x,z,step,.60-rounding))return false;
  if(Math.abs(x)>10)for(const box of quadShore)if(intersects(x,z,box,.94-rounding))return false
 }
 return true
}
// Rounded network samples use the same lower layer as the driver.
export function quadFloor(x,z){
 if(z>=33.09&&z<=34.12&&x>=-38.03&&x<=36.03&&Math.abs(x-moor.x)>2.1)return [0,'sand'];
 if(!quadClear(x,z,.025))return null;
 if(Math.abs(x)<6.5)return [0,'sand'];
 const g=support(x,z);
 return g&&g[1]==='sand'?g:null
}
