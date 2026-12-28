// Head offshore from the checker, round the light station at (70,164)
// and return on the seaward side of the moorings and the rescue swimmer.
export const jetGates=[[-76,116],[-76,150],[-74,174],[-61,188],[-36,192],[-2,192],[32,192],[62,192],[78,185],[84,170],[80,154],[66,146],[36,146],[6,146],[-23,151],[-43,150],[-54,139],[-55,115],[-59,105],[-69,105]];
// Each float is aligned with the straight, rather than the angle at the gate.
// The planing hull samples the same profile used by the renderer. There is
// room on either side to take the flat line, including during free cruise.
export const jumps=[0,4,6,12].map(i=>{
 const [x,z]=jetGates[i],[X,Z]=jetGates[i+1],len=Math.hypot(X-x,Z-z);
 const s=(X-x)/len,c=(Z-z)/len;
 return {x:(x+X)/2,z:(z+Z)/2,s,c,yaw:Math.atan2(s,c)}
});
// Kicker pontoons sit inside both lines of course buoys.
export const rampHalf=1.78;
const reach=Math.hypot(rampHalf+.22,3.15);
const jumpBounds=[Math.min(...jumps.map(j=>j.x))-reach,Math.max(...jumps.map(j=>j.x))+reach,
 Math.min(...jumps.map(j=>j.z))-reach,Math.max(...jumps.map(j=>j.z))+reach];
export const lip=u=>-.115+.112*(u+2.65)+.0105*(u+2.65)**2;
export const heave=(x,z,t)=>.035*Math.sin(1.83*t+.26*x+1.12*z);
export function support(x,z,t,h){
 if(x<jumpBounds[0]||x>jumpBounds[1]||z<jumpBounds[2]||z>jumpBounds[3])return h;
 for(const j of jumps){
  const a=x-j.x,b=z-j.z;
  if(a*a+b*b>reach*reach)continue;
  const u=a*j.s+b*j.c,w=Math.abs(a*j.c-b*j.s);
  if(u< -2.65||u>3.15||w>rampHalf+.22)continue;
  const edge=Math.min(1,(rampHalf+.22-w)/.47,(3.15-u)/.5);
  return h+Math.max(0,lip(Math.min(2.65,u))+heave(j.x,j.z,t)-h)*edge
 }
 return h
}

// 15 feet of clear water between the inner faces of 85 cm buoys.
// Sample ONE spline by distance and offset along its unit normal, so the
// pairs remain aligned through the lighthouse turn. Flare the tight bends.
export const halfLane=2.72;
export function courseEdges(width=halfLane,spacing=9.4){
 const n=jetGates.length,path=[],left=[],right=[];
 let total=0;
 for(let i=0;i<n;i++){
  const a=jetGates[(i+n-1)%n],b=jetGates[i],c=jetGates[(i+1)%n],d=jetGates[(i+2)%n];
  const point=t=>[0,1].map(k=>b[k]+.5*t*(c[k]-a[k]+t*(2*a[k]-5*b[k]+4*c[k]-d[k]+t*(3*(b[k]-c[k])+d[k]-a[k]))));
  for(let j=0;j<36;j++){
   const [x,z]=point(j/36),prev=path.at(-1);
   if(prev)total+=Math.hypot(x-prev.x,z-prev.z);
   path.push({x,z,at:total})
  }
 }
 const last=path.at(-1);
 total+=Math.hypot(path[0].x-last.x,path[0].z-last.z);
 path.push({...path[0],at:total});
 const count=Math.max(3,Math.round(total/Math.max(2,spacing)));
 for(let i=1,j=1;i<count;i++){
  const s=i*total/count;
  while(path[j].at<s)j++;
  const a=path[j-1],b=path[j],f=(s-a.at)/(b.at-a.at);
  const x=a.x+f*(b.x-a.x),z=a.z+f*(b.z-a.z);
  const length=path.length-1,near=path[(j-5+length)%length],far=path[(j+4)%length];
  const dx=far.x-near.x,dz=far.z-near.z;
  const bend=Math.abs((far.x-x)*(z-near.z)-(far.z-z)*(x-near.x))/
   (Math.hypot(far.x-x,far.z-z)*Math.hypot(x-near.x,z-near.z));
  // Protect the nearest buoy from the edge of a pontoon where the
  // spline rounds off the run-up. Widen both shoulders equally.
  const apron=jumps.some(p=>Math.hypot(p.x-x,p.z-z)<5)?.56:0;
  const w=(width+Math.max(apron,Math.min(1.12,bend*4.45)))/Math.hypot(dx,dz);
  left.push([x+dz*w,z-dx*w]);right.push([x-dz*w,z+dx*w])
 }
 return [left,right]
}
