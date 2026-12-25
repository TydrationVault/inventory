import boxes from './solids.js?v=6dd16ae1';
export const slots = [[.55,22.7],[-1.65,26],[1.85,27],[-.64,30],[1.6,33],[-1.8,32]];
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const ramps=[[-48,1.23,-1,2.38],[36,1.23,-1,3.30],[-24,.94,-6,-9.38],[24,.94,-6,-9.38]];
// Separate decks and the two beach halves so a player cannot skip through the piles.
export function surface(x,z){
 if(!Number.isFinite(x+z)||Math.abs(x)>65.5||z< -27.33||z>78.42)return null;
 for(const [cx,w,a,b] of ramps){
  const t=(z-a)/(b-a);
  if(t>=-.13&&t<=1&&Math.abs(x-cx)<w+.28){
   if(Math.abs(x-cx)>w-.29)return null;
   return [2*clamp(1.04-.99*t,0,1),'wood']
  }
 }
 if(z>=-5.62&&z<=-1.40)return [2,'wood'];
 if(z<=-6.38)return [0,'street'];
 if(z>=-1.4 && ((Math.abs(x)<=3.24&&z<=47.56)||(Math.abs(x)<15.30&&z>=47.56&&z<=77.4)))return [2,'wood'];
 if(z>-.63&&z<33.15&&Math.abs(x)>(z<7.4?5.38:4.38))return [0,'sand'];
 return null;
}
export function valid(x,z){
 const ground=surface(x,z); if(!ground)return null;
 for(const [l,r,t,b,y,Y] of boxes)if(x>l-.29&&x<r+.29&&z>t-.29&&z<b+.29&&ground[0]<Y&&ground[0]+1.7>y)return null;
 return ground;
}
export function advance(p,dx,dz){
 const count=Math.ceil(Math.hypot(dx,dz)/.09);
 if(!Number.isFinite(count)||count>100)return;
 for(let i=0;i<count;i++){
  const x=p.x+dx/count,z=p.z+dz/count;
  if(valid(x,p.z))p.x=x;
  if(valid(p.x,z))p.z=z;
 }
}
// Clip the camera segment to solids including the underside of the raised walkway.
const cameraBoxes=[...boxes,[-66,66,-6,-1,.05,1.98],[-4,4,-1,47,.05,1.98],[-16,16,47,79,0,1.98]];
export function fraction(a,b,pad=.13){
 let best=1;
 for(const box of cameraBoxes){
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
