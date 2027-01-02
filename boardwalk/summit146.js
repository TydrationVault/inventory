// Shore Street elevations in metres. The Starter garden ends at 50.852,
// leaving 3.048 m of planting before the western boundary of the course.
export const summitWest=53.9,summitEast=110.1,summitRear=-117.5,summitStreet=-27.33;
export const summitPlot=(x,z)=>x>=summitWest&&x<=summitEast&&z>=summitRear&&z<=summitStreet;
export const summitFront=(x,z)=>x>=summitWest&&x<=summitEast&&z>=summitStreet&&z<=-9.4;
const mix=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
export const summitBase=z=>3.24*mix((-68.2-z)/8.6);
// The gap between the terraces is a planted bank, not a 3 m step.
// While the detailed survey streams in, keep a continuous stair profile.
export function summitPass(x,z){
 return z>=-68.2||z<=-76.8||x>=86&&x<=89.6
}
export function summitSurface(x,z){
 if(!summitPlot(x,z)||!summitPass(x,z))return null;
 return [3.24*Math.min(1,Math.max(0,(-68.2-z)/8.6)),'stone']
}

// Continue the original survey outside the cut. The mesh generator, tree
// roots and camera spring all sample this same vertical datum.
export function ridge146(x,z){
 const {sin,cos}=Math,rise=mix((-z-57)/69),back=mix((-z-105)/255);
 const head=.74+.23*cos(x*.0403-z*.0225)+.14*cos(.067*x+.036*z)+.11*sin(.121*x-.042*z);
 const hills=12.7+6.52*cos(.054*x+.096*z)+2.37*sin(.138*x-.166*z);
 const crags=64+34*cos(.0095*x-.023*z)+37*sin(.026*x+.034*z)+23*cos(.045*x-.029*z);
 return -.144+rise*(hills*head+back*crags)
}
// s increases upstream. The spring widens into a small pool above the
// falls. The lip meets the downstream sheet at exactly 7.74 m.
export const springX=s=>82+mix(s/3.5)*(.63*Math.sin(s*.48)+.085*s-.36*Math.sin(.84*s));
export const springWidth=s=>.81+mix(s/2.3)*(.55+.085*Math.sin(s*1.87)-.12*Math.sin(.47*s)+.47*mix((s-11)/4));
export const springY=s=>7.74+.069*s+.74*mix((s-1.5)/3.8)+5.86*mix((s-6.9)/1.21)+.60*mix((s-10.6)/2.3);
// Sample the perimeter in the same coordinates and intervals as the soil
// mesh. Interpolating these vertices prevents sub-triangle daylight gaps.
function borderSide(x,z){
 const v=x<82?-28.1:28.1,t=(-27.33-z)*350/90.17,i=Math.floor(t);
 const at=j=>{
  const u=-45.17+j*90.17/350;
  return summitBase(-72.5-u)+(.27+.18*Math.sin(u*.76+v*.88)+.085*Math.sin(u*2.6+v*.35))*mix((4.3-Math.abs(u))/1.13)
 };
 return (1-t+i)*at(i)+(t-i)*at(i+1)
}
function borderRear(x){
 const t=(x-summitWest)*184/56.2,i=Math.floor(t);
 const at=j=>3.24+4.5*(1-mix((Math.abs((j-92)*56.2/184)-1)/2));
 return (1-t+i)*at(i)+(t-i)*at(i+1)
}
export function bank146(x,z){
 const d=Math.max(summitWest-x,x-summitEast,0),s=summitRear-z;
 const base=summitBase(z),{sin,cos,abs}=Math;
 // Recess the substrate under the rendered gardens. It is never a second
 // playing surface, including underneath the stream and stair footings.
 if(!d&&s<0)return x===summitWest||x===summitEast?borderSide(x,z):-.144;
 const valley=ridge146(x,z),r=Math.hypot(d,Math.max(s,0));
 const fold=.45*sin(.39*x+.16*z)+.34*cos(.21*x-.47*z)+.16*cos(1.09*x+.78*z)+.05*sin(2.65*x-1.64*z);
 const rise=mix((-z-40)/23);
 const mound=rise*(1.36+.75*fold+2.61*mix((-z-63)/16)+1.54*mix((-z-93)/21));
 const cut=base+mound*mix(r/(6.7+2.25*fold))+rise*mix(r/3)*(.62*fold+.092*sin(4.2*fold));
 // Feather the shaped shoulders into the existing hill on both sides.
 let h=cut+(valley-cut)*mix((r-7)/13);
 if(s>=0){
  const off=abs(x-springX(s)),width=springWidth(s);
  const high=Math.max(valley,13.6+fold*2.62+3.86*cos(.066*(x-80)));
  const natural=base+(high-base)*mix(s/(19+fold*3.6));
  h=Math.max(h,natural*mix((25-d)/16)+h*(1-mix((25-d)/16)));
  // Scoured channel, wet sill, exposed strata, then the planted hillside.
  const margin=off-width,depth=mix(s/.42)*.112;
  const rim=mix((margin+.08)/.42);
  const bank=springY(s)-depth+rim*(.23+mix(s/3.4)*(1.61+.77*fold+.25*cos(6.1*fold)));
  const head=mix((s-14.1)/3),lip=1-mix((off-1.12)/(1.88+mix(s/7)*5));
  const channel=bank+(h-bank)*mix((margin-.26)/(1.93+mix(s/6)*5));
  h+=(channel-h)*lip*(1-head);
  h+=(valley-h)*mix((s-19.7)/9);
  h+=(borderRear(x)-h)*(1-mix(s/.93))*(1-mix(d/2.1))
 }else if(d<1.92){
  h+=(borderSide(x,z)-base)*(1-mix(d/1.92))
 }

 // Maintain the curb and house garden datum, including the brick return.
 return -.144+(h+.144)*mix((-z-27.9)/1.41)
}

// The background slopes are outside the course survey. A chase camera
// can still sweep through a bank at the plot perimeter.
export function trimBanks146(a,b,pad){
 if(Math.min(a.z,b.z)>-39||Math.max(a.x,b.x)<38||Math.min(a.x,b.x)>126||
    Math.min(a.x,b.x)>=summitWest&&Math.max(a.x,b.x)<=summitEast&&Math.min(a.z,b.z)>=summitRear)return 1;
 const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,n=Math.min(240,Math.max(1,Math.ceil(Math.hypot(dx,dz)*5)));
 for(let i=1;i<=n;i++){
  const t=i/n,x=a.x+dx*t,z=a.z+dz*t;
  if(z< -146||z> -39||x<38||x>126||summitPlot(x,z))continue;
  if(a.y+dy*t<bank146(x,z)+pad+.12)return (i-1)/n
 }
 return 1
}
