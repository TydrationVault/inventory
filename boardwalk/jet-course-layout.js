export const jetGates=[[-46,96],[-54,111],[-68,118],[-82,111],[-97,123],[-108,133],[-117,122],[-115,106],[-103,94],[-90,99],[-77,90],[-62,94],[-54,85]];
// Each float is aligned with the straight, rather than the angle at the gate.
// The planing hull samples the same profile used by the renderer. There is
// room on either side to take the flat line, including during free cruise.
export const jumps=[0,3,7].map(i=>{
 const [x,z]=jetGates[i],[X,Z]=jetGates[i+1],len=Math.hypot(X-x,Z-z);
 const s=(X-x)/len,c=(Z-z)/len;
 return {x:(x+X)/2,z:(z+Z)/2,s,c,yaw:Math.atan2(s,c)}
});
export const lip=u=>-.115+.112*(u+2.65)+.0105*(u+2.65)**2;
export const heave=(x,z,t)=>.035*Math.sin(1.83*t+.26*x+1.12*z);
export function support(x,z,t,h){
 if(x>-45||z<91||x< -117||z>124)return h;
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
