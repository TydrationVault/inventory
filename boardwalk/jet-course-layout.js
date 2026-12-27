export const jetGates=[[-36,96],[-40,113],[-60,122],[-75,138],[-93,132],[-109,136],[-115,115],[-114,89],[-104,71],[-85,72],[-77,92],[-62,99],[-48,87]];
// Each float is aligned with the straight, rather than the angle at the gate.
// The planing hull samples the same profile used by the renderer. There is
// room on either side to take the flat line, including during free cruise.
export const jumps=[1,6,9].map(i=>{
 const [x,z]=jetGates[i],[X,Z]=jetGates[i+1],len=Math.hypot(X-x,Z-z);
 const s=(X-x)/len,c=(Z-z)/len;
 return {x:(x+X)/2,z:(z+Z)/2,s,c,yaw:Math.atan2(s,c)}
});
export const lip=u=>-.115+.112*(u+2.65)+.0105*(u+2.65)**2;
export const heave=(x,z,t)=>.035*Math.sin(1.83*t+.26*x+1.12*z);
export function support(x,z,t,h){
 if(x>-45||z<77||x< -121||z>122)return h;
 for(const j of jumps){
  const a=x-j.x,b=z-j.z;
  if(a*a+b*b>15)continue;
  const u=a*j.s+b*j.c,w=Math.abs(a*j.c-b*j.s);
  if(u< -2.65||u>3.15||w>2.35)continue;
  const edge=Math.min(1,(2.35-w)/.47,(3.15-u)/.5);
  return h+Math.max(0,lip(Math.min(2.65,u))+heave(j.x,j.z,t)-h)*edge
 }
 return h
}

// Construct a continuous sailing lane through every scored centre. Offset the
// two curves first and walk each by distance so neither inside turn bunches up.
export const halfLane=5.74;
export function courseEdges(width=halfLane,spacing=5.85){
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
  // Where the rental channel joins, flare the last section to keep a
  // clear approach, then resample by the length of the revised curve.
  if(side>0){
   while(row.at(-1)[0]>-43)row.pop();
   const point=[-31.24,89.13];
   total=row.at(-1)[2]+dist(row.at(-1),point);
   row.push([...point,total])
  }
  total+=dist(row.at(-1),row[0]);
  row.push([row[0][0],row[0][1],total]);
  const count=Math.round(total/spacing),line=[];
  // Sample zero is the foot of the start arch itself.
  for(let k=1,j=1;k<count;k++){
   const position=total*k/count;
   while(row[j][2]<position)j++;
   const a=row[j-1],b=row[j],t=(position-a[2])/(b[2]-a[2]);
   line.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])])
  }
  return line
 })
}
