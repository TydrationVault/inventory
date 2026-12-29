// [distance from pier centre, promenade end, sea end]. Interpolate the
// two edges independently so the spray fan follows each marked beach.
export const fans673={
 '-1':[[5,24,33],[12.5,6,48],[16,7,47],[20,11,44],[23,19,39]],
 '1':[[5,25,33],[12,12,44],[14,10,47],[18,16,43],[20.5,25,37]]
};
export function inside673(side,x,z){
 if((side!==1&&side!==-1)||!Number.isFinite(x)||!Number.isFinite(z))return false;
 const u=x*side,rows=fans673[side];
 if(u<rows[0][0])return false;
 for(let i=1;i<rows.length;i++){
  const [v,c,d]=rows[i];if(u>v)continue;
  const [w,a,b]=rows[i-1],t=(u-w)/(v-w);
  return z>=a+(c-a)*t&&z<=b+(d-b)*t
 }
 return false
}
// Clip a horizontal ray to the convex beach boundary. Limit rotation
// before computing near/far travel, so the sight never crosses the pier.
export function aim673(side,angle,range){
 const rows=fans673[side],points=rows.map(([x,z])=>[x-2.4,z-29])
  .concat(rows.slice().reverse().map(([x,,z])=>[x-2.4,z-29]));
 const turns=points.map(([x,z])=>Math.atan2(z,x));
 angle=Math.max(Math.min(...turns)+.009,Math.min(Math.max(...turns)-.009,angle));
 const dx=Math.cos(angle),dz=Math.sin(angle);
 let near=0,far=48;
 for(let i=0;i<points.length;i++){
  const [x,z]=points[i],[X,Z]=points[(i+1)%points.length];
  const k=(X-x)*dz-(Z-z)*dx,n=(X-x)*z-(Z-z)*x;
  if(k>0)near=Math.max(near,n/k);else if(k<0)far=Math.min(far,n/k)
 }
 range=Math.min(far-.02,Math.max(near+.02,range));
 return {angle,range,x:side*(2.4+dx*range),y:.85,z:29+dz*range}
}
