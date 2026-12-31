// One pattern for the fitted shoe and the unworn shop pair. Dimensions are
// in the paw's bind space. The toe rolls up, the heel sits under the leg,
// and the padded collar follows the pastern instead of the widest toe.
const tau=2*Math.PI,{sin,cos,abs,max,pow}=Math;
const arc=v=>Math.sign(v)*pow(abs(v),.84);
export function trailBoot112(draw,{R,D,H,A,B,sx,sz,side,n,store=false}){
 // [height, width, depth, heel shift, breadth at shin, toe rise]
 const point=([y,r,d,f=0,l=0,lift=0],u,pad=0)=>{
  const a=tau*u,c=cos(a),s=sin(a),toe=max(0,c);
  const w=r*(R+(A-R)*l),z=d*(D+(B-D)*l);
  const crease=l>0&&y<.85?.014*sin(a*6+y*22)*sin(y*12):0;
  return [sx*f+arc(s)*(w+R*(pad+crease))*(1+.045*c*(1-l)),
    H*(y+lift*toe*toe+.012*l*cos(2*a-.53)),
    sz*f+arc(c)*(z+R*(pad+crease))]
 };
 const loft=(kind,rows)=>draw(kind,rows.length-1,n,(t,u)=>point(rows[Math.round(t*(rows.length-1))],u),true);
 const base=[.198,1,.99,0,0,.133];
 // Rolled rubber bumper, inset welt and gently rockered outsole.
 loft(0,[[.008,0,0],[.008,.75,.72,0,0,.012],[.016,.948,.938,0,0,.031],[.053,1.015,1,0,0,.043],[.122,1.032,1.013,0,0,.05],[.169,1.021,1.004,0,0,.138],base,[.196,.94,.95,0,0,.134]]);
 for(const foot of [-1,1])for(let k=-2;k<=2;k++){
  // Chevron ridges across the underside, tucked into the sidewall.
  draw(6,4,5,(t,u)=>{
   const v=(k*.326+(u-.5)*.235-.08*t),a=pow(max(0,1-abs(v)**2.4),1/2.4);
   const h=(.012+.049*max(0,v)**3)*t;
   return [foot*R*a*(.13+t*(.91-.014*cos(u*tau))),H*(h+.006-.017*sin(Math.PI*u)+.054*(t**7)+.01*cos(tau*u)),D*v]
  });
 }
 const vamp=[base,[.28,.988,.98,.027,0,.093],[.382,.956,.895,.15,.06,.068],[.458,.926,.798,.32,.16,.033],[.534,.93,.783,.60,.41,.004],[.599,.971,.934,.88,.87],[.688,1,1,1,1]];
 loft(1,[...vamp,[.817,1,1,1,1],[.932,.987,.982,1,1]]);
 loft(6,[[.157,1.024,1.01,0,0,.136],[.179,1.028,1.014,0,0,.143],[.207,1.001,.992,0,0,.138]]);
 // Curved retroreflective inlays and their stitched, bound outer margins.
 for(const sign of [-1,1]){
  for(const [kind,width,rise] of [[3,.032,.018],[2,.020,.030]]){
   draw(kind,vamp.length-1,4,(t,u)=>{
    const i=Math.round(t*(vamp.length-1));
    return point(vamp[i],sign*(.133-.054*t+.009*sin(Math.PI*t)+width*(u*2-1)),rise+.009*sin(Math.PI*u))
   })
  }
 }
 // Broad woven hook-and-loop tape, radiused overlap and bartack.
 const band=[[.567,.998,.89,.86,.84],[.583,1.064,.952,.86,.84],[.609,1.073,1.054,.96,.96],[.682,1.065,1.065,1,1],[.81,1.061,1.06,1,1],[.829,1.04,1.04,1,1],[.831,.94,.96,1,1]];
 loft(3,band);
 for(const [kind,start,end,pad] of [[6,.066,.305,.028],[5,.242,.27,.041]]){
  draw(kind,4,8,(t,u)=>point(band[Math.round(t*4)+1],side*(start+(end-start)*u-.027*pow(2*t-1,6)),pad+.009*sin(u*Math.PI)))
 }
 loft(4,[[.801,.978,.979,1,1],[.838,1.066,1.053,1,1],[.869,1.115,1.103,1,1],[.959,1.092,1.085,1,1],[.995,1.043,1.03,1,1],[1,.964,.96,1,1],[.978,.861,.851,1,1],[.946,.815,.817,1,1]]);
 loft(7,[[.955,.833,.829,1,1],[.925,.774,.769,1,1],store?[.53,.645,.61,.60,.41]:[.923,.56,.56,1,1],...(store?[[.416,0,0,.27,.22]]:[])]);
 loft(5,[[.839,1.075,1.069,1,1],[.854,1.099,1.096,1,1]])
}
