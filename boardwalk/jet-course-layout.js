export const jetGates=[[-94,225],[-106,255],[-111,282],[-106,309],[-86,325],[-59,324],[-42,305],[-40,276],[-47,247],[-43,219],[-46,194],[-65,181],[-82,195]];
// Each float is aligned with the straight, rather than the angle at the gate.
// The planing hull samples the same profile used by the renderer. There is
// room on either side to take the flat line, including during free cruise.
export const jumps=[0,4,8].map(i=>{
 const [x,z]=jetGates[i],[X,Z]=jetGates[i+1],len=Math.hypot(X-x,Z-z);
 const s=(X-x)/len,c=(Z-z)/len;
 return {x:(x+X)/2,z:(z+Z)/2,s,c,yaw:Math.atan2(s,c)}
});
// Six metres across allows a fast racing line to catch the lip after
// the outer turn while retaining a passable flat lane on both sides.
export const rampHalf=3;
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

// Construct a continuous sailing lane through every scored centre. Offset the
// two curves first and walk each by distance so neither inside turn bunches up.
export const halfLane=6.35;
export function courseEdges(width=halfLane,spacing=32.5){
 const n=jetGates.length;
 const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
 return [width,-width].map(side=>{
  // Offset the anchors before smoothing. A naive parallel offset along
  // every tangent doubles back on the inside of a hairpin.
  const outer=jetGates.map(([x,z],i)=>{
   const [a,b]=jetGates[(i+n-1)%n],[c,d]=jetGates[(i+1)%n];
   const u=c-a,v=d-b,k=side/Math.hypot(u,v);
   return [x+v*k,z-u*k]
  });
  const row=[];
  let total=0;
  for(let i=0;i<n;i++){
   const a=outer[(i+n-1)%n],b=outer[i],c=outer[(i+1)%n],d=outer[(i+2)%n];
   for(let j=0;j<24;j++){
    const t=j/24,axis=k=>b[k]+.5*t*(c[k]-a[k]+t*(2*a[k]-5*b[k]+4*c[k]-d[k]+t*(3*(b[k]-c[k])+d[k]-a[k])));
    const p=[axis(0),axis(1)];
    if(row.length)total+=dist(row.at(-1),p);
    row.push([...p,total])
   }
  }
  total+=dist(row.at(-1),row[0]);
  row.push([row[0][0],row[0][1],total]);
  const count=Math.max(3,Math.round(total/spacing));
  // Equal arc length understates the straight-line gap across a bend.
  // Relax along the curve only at construction, fixing both arch feet.
  let at=Array.from({length:count+1},(_,k)=>total*k/count),line;
  for(let pass=0;pass<5;pass++){
   line=[];let j=1;
   for(const position of at){
    while(j+1<row.length&&row[j][2]<position)j++;
    const a=row[j-1],b=row[j],t=(position-a[2])/(b[2]-a[2]);
    line.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])])
   }
   at=at.map((s,k)=>k===0||k===count?s:s+.27*(dist(line[k],line[k+1])-dist(line[k-1],line[k])))
  }
  return line.slice(1,-1)
 })
}
