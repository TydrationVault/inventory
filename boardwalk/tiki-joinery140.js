// Small structural vocabulary shared by the stage, seating and lodge.
// The cross sections are in metres. All of these surfaces go into the
// existing coast PBR atlas with per-channel grain and roughness.
export const teak='wood:#a36a45',heart='wood:#683f2c',edge='wood:#cf955b',nut='wood:#895031',
 cane='wood:#d69b58',reed='wood:#daa863',fiber='rope:#be8950',brass='metal:#dc9c4a',
 coal='wood:#42261f',chalk='paint:#f7dfaa',coral='paint:#cd462a',lagoon='paint:#1a756a';
const {cos,sin,sqrt,PI,abs,hypot,min}=Math;
const tau=PI*2;
export function lathe(b,x,z,n,rows,offset=0){
 const point=([h,r],a)=>[x+r*sin(a),h,z+r*cos(a)];
 for(let i=0;i<n;i++){
  const a=offset+tau*i/n,c=offset+tau*(i+1)/n;
  let p=point(rows[0],a),q=point(rows[0],c);
  for(let j=1;j<rows.length;j++){
   const row=rows[j],u=point(row,a),v=point(row,c),m=row[2];
   if(row[1]===0)b.tri(p,q,u,m);else if(rows[j-1][1]===0)b.tri(p,v,u,m);else b.quad(p,q,v,u,m);
   p=u;q=v
  }
 }
}
// Bevelled battens. Grain runs continuously from the first mitre to
// the second, even for stair stringers and raking gable rafters.
export function timber(b,a,d,w,h,m,k=.013){
 const X=d[0]-a[0],Y=d[1]-a[1],Z=d[2]-a[2],l=hypot(X,Z),r=hypot(l,Y);
 const c=l?X/l:1,s=l?Z/l:0,q=Y/r,t=l/r;
 w*=.5;h*=.5;k=min(k,h*.69,w*.69);
 const rim=[[-w,-h+k],[-w+k,-h],[w-k,-h],[w,-h+k],[w,h-k],[w-k,h],[-w+k,h],[-w,h-k]];
 const loop=o=>rim.map(([u,v])=>[o[0]-u*s-v*c*q,o[1]+v*t,o[2]+u*c-v*s*q]);
 const left=loop(a),right=loop(d);
 for(let i=0;i<8;i++){
  const j=(i+1)%8;
  b.quad(left[i],right[i],right[j],left[j],m);
  if(i>0&&i<7){
   b.tri(left[0],left[i],left[j],m);
   b.tri(right[0],right[j],right[i],m)
  }
 }
}
export function plank(b,x,y,z,w,h,d,m){
 if(w>d)timber(b,[x-w/2,y,z],[x+w/2,y,z],d,h,m);
 else timber(b,[x,y,z-d/2],[x,y,z+d/2],w,h,m)
}
// Split cane, with tapered ends, raised nodes and a softly bowed centre.
export function bamboo(b,a,d,r,m=cane,n=7){
 const x=d[0]-a[0],y=d[1]-a[1],z=d[2]-a[2],l=hypot(x,z),len=hypot(l,y);
 const c=l?x/l:1,s=l?z/l:0,v=y/len,f=l/len;
 const rings=len>1.32&&r>.049?[[0,.9],[.039,1.064],[.049,.975],[.481,.986],[.493,1.06],[.509,.97],[.95,.94],[.961,1.045],[1,.916]]:
 [[0,.938],[.47,1.013],[1,.899]];
 const row=(u,R)=>Array.from({length:n},(_,i)=>{
  const e=tau*i/n,X=sin(e)*R*r,Y=cos(e)*R*r+.18*r*sin(u*PI);
  return [a[0]+x*u-s*X-v*c*Y,a[1]+y*u+f*Y,a[2]+z*u+c*X-v*s*Y]
 });
 let last;
 for(const [j,[u,R]] of rings.entries()){
  const pts=row(u,R);
  for(let i=0;i<n;i++){
   const k=(i+1)%n;
   if(last)b.quad(last[k],pts[k],pts[i],last[i],R>1.039?nut:m);
   if(!j||j===rings.length-1)b.tri(j?d:a,pts[i],pts[k],m)
  }
  last=pts
 }
}
// Panels are woven from split bamboo with dark rattan ties at each stile.
export function guard(b,x,z,len,a,y){
 const p=(d,h)=>[x+d*cos(a),y+h,z+d*sin(a)];
 const n=Math.ceil(len/.187),gap=len/n;
 for(const h of [.187,.918])bamboo(b,p(0,h),p(len,h),h>.5?.058:.048,reed);
 for(let i=0;i<=n;i++){
  const u=gap*i;
  if(i===n||i%8===0){
   bamboo(b,p(u,0),p(u,1.045),.076,teak);
   bamboo(b,p(u,.864),p(u,.982),.089,fiber)
  }else{
   // The hundreds of cane balusters share one buffer per stain.
   const [x,base,z]=p(u,.172),shade=i%3?cane:edge;
   b.repeat('Louvre • '+shade,x,base,z,a,g=>bamboo(g,[0,0,0],[0,.755,0],.027,shade,5))
  }
 }
}
export function carving(b){
 lathe(b,0,0,16,[[0,.183],[.07,.194,nut],[.103,.192,heart],[.14,.172,reed],[.22,.168,nut],
  [.25,.179,brass],[.38,.179,heart],[.42,.173,lagoon],[.44,.159,reed],[.59,.148,nut],
  [.69,.164,teak],[.75,.18,heart],[.78,.18,coral],[.81,.163,fiber],[1.07,.156,nut],
  [1.18,.193,heart],[1.21,.189,edge],[1.25,.183,lagoon],[1.365,.179,heart],
  [1.383,.191,edge],[1.485,.196,teak],[1.522,.182,heart],[1.526,0,nut]]);
 // Inlaid chevrons wrap the post. Carve facets from the brow into
 // recessed sockets and continue the nose ridge to the upper lip.
 for(let i=0;i<12;i++){
  const p=(t,h,r=.184)=>[r*sin((i+t)*tau/12),h,r*cos((i+t)*tau/12)];
  for(const y of [.257,1.263]){
   b.tri(p(0,y),p(1,y),p(.5,y+.104),i%2?edge:chalk);
   b.tri(p(.27,y,.19),p(.73,y,.19),p(.5,y+.056,.19),i%2?lagoon:coral)
  }
 }
 for(const s of [-1,1]){
  const p=(u,v,w)=>[s*u,v,w];
  b.quad(p(0,1,.182),p(.135,1.076,.134),p(.143,1.146,.113),p(0,1.07,.209),nut);
  b.quad(p(0,1.07,.211),p(.143,1.146,.112),p(.125,1.182,.143),p(0,1.129,.2),edge);
  b.tri(p(0,.912,.255),p(.047,.88,.178),p(0,1.075,.208),teak);
  b.tri(p(0,.912,.255),p(.047,.88,.178),p(0,.87,.168),heart);
  b.tri(p(.018,.994,.183),p(.116,1.037,.142),p(.065,.972,.173),chalk);
  b.tri(p(.049,1.01,.188),p(.085,1.024,.168),p(.071,.973,.179),coal);
  b.quad(p(0,.82,.178),p(.09,.78,.159),p(.124,.804,.137),p(0,.86,.176),coral);
  b.quad(p(.111,.84,.145),p(.148,.886,.103),p(.129,1.016,.133),p(.096,.957,.16),edge);
  b.tri(p(.025,.469,.166),p(.116,.694,.142),p(.014,.641,.174),lagoon)
 }
}
export function pendant(b){
 const glow='glow:#ffcc67',sheen='glow:#ffeeaf';
 const loom=[[-.351,0],[-.34,.078,teak],[-.307,.097,reed],[-.28,.13,nut],
  [-.254,.162,glow],[-.218,.181,glow],[-.199,.187,cane],[-.119,.217,sheen],
  [-.107,.221,edge],[.023,.228,sheen],[.035,.232,edge],[.132,.216,sheen],
  [.145,.213,edge],[.207,.188,glow],[.218,.188,cane],[.283,.145,glow],
  [.31,.112,nut],[.328,.091,fiber],[.386,.055,nut],[.399,0,heart]];
 lathe(b,0,0,14,loom);
 for(let i=0;i<8;i++){
  const p=(r,y)=>[r*cos(i*PI/4),y,r*sin(i*PI/4)];
  for(const [a,y,d,v] of [[.122,-.286,.23,-.05],[.23,-.05,.219,.128],[.219,.128,.137,.285]]){
   const h=PI/4*i,u=.008*sin(h),w=.008*cos(h);
   const q=p(a,y),t=p(d,v);
   b.quad([q[0]-u,y,q[2]+w],[q[0]+u,y,q[2]-w],[t[0]+u,v,t[2]-w],[t[0]-u,v,t[2]+w],nut)
  }
 }
}
