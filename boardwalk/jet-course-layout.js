// The east-side loop rounds the lighthouse and stays offshore of both
// surf banks, with no race props in the west launch or the breaking surf.
export const jetGates=[[24,147],[36,150],[52,147],[66,144],[79,151],[82,167],[80,185],[73,204],[66,229],[72,254],[80,275],[80,298],[66,314],[46,317],[29,306],[20,290],[18,266],[20,238],[26,215],[30,194],[31,173],[27,157]];
export const marinaExit=[[-54,64],[-44,64],[-44,82],[-54,95],[-50,150],[-37,166],[-12,166],[13,164],jetGates[0]];
// Each float is aligned with the straight, rather than the angle at the gate.
// The planing hull samples the same profile used by the renderer. There is
// room on either side to take the flat line, including during free cruise.
// Start close to the beginning of the back straight to leave an entire
// flight plus a runout ahead of the lighthouse. All dimensions in metres.
export const rampHalf=1.86;
export const jumps=[2,7,11,16].map(i=>{
 const [x,z]=jetGates[i],[X,Z]=jetGates[i+1],len=Math.hypot(X-x,Z-z);
 const s=(X-x)/len,c=(Z-z)/len,big=i===16;
 const offset=big?12:len*.43;
 return {x:x+s*offset,z:z+c*offset,s,c,yaw:Math.atan2(s,c),big,
  half:big?5:2.65,width:big?2.65:rampHalf}
});
const reach=Math.max(...jumps.map(j=>Math.hypot(j.width+.22,j.half+.5)));
const jumpBounds=[Math.min(...jumps.map(j=>j.x))-reach,Math.max(...jumps.map(j=>j.x))+reach,
 Math.min(...jumps.map(j=>j.z))-reach,Math.max(...jumps.map(j=>j.z))+reach];
export const lip=(u,j)=>j?.big?-.115+.078*(u+5)+.0205*(u+5)**2:-.115+.112*(u+2.65)+.0105*(u+2.65)**2;
export const heave=(x,z,t)=>.035*Math.sin(1.83*t+.26*x+1.12*z);
export function support(x,z,t,h){
 if(x<jumpBounds[0]||x>jumpBounds[1]||z<jumpBounds[2]||z>jumpBounds[3])return h;
 for(const j of jumps){
  const a=x-j.x,b=z-j.z;
  if(a*a+b*b>reach*reach)continue;
  const u=a*j.s+b*j.c,w=Math.abs(a*j.c-b*j.s);
  if(u< -j.half||u>j.half+.5||w>j.width+.22)continue;
  const edge=Math.min(1,(j.width+.22-w)/.47,(j.half+.5-u)/.5);
  return h+Math.max(0,lip(Math.min(j.half,u),j)+heave(j.x,j.z,t)-h)*edge
 }
 return h
}

// Roughly 45 feet of clear water between the inner faces of the buoys.
// Sample ONE spline by distance and offset along its unit normal, so the
// pairs remain aligned through the lighthouse turn. Flare the tight bends.
export const halfLane=7.25;
export const jetGateRadius=8.1;
export function courseEdges(width=halfLane,spacing=31){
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
  const apron=jumps.some(p=>Math.hypot(p.x-x,p.z-z)<p.half+2.35)?.56:0;
  const w=width?Math.min(jetGateRadius-.20,width+Math.max(apron,Math.min(.65,bend*3.3)))/Math.hypot(dx,dz):0;
  left.push([x+dz*w,z-dx*w]);right.push([x-dz*w,z+dx*w])
 }
 return [left,right]
}
