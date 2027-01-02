// One parametric last per pair. Dimensions are millimetres in the local
// foot frame. All layers share the same heel and metatarsal transforms.
import * as T from './three.js?v=18a1fb25';
import {lasts115} from './collection115.js';
const {sin,cos,abs,max,min,pow,exp,PI}=Math,TAU=2*PI,S=T.MathUtils.smoothstep;
const V=(x,y,z)=>new T.Vector3(x,y,z),sp=(x,n)=>Math.sign(x)*pow(abs(x),n);
const mix=(a,b,t)=>a+(b-a)*t,clamp=x=>max(0,min(1,x));
const weights115=Object.freeze({leather:1,canvas:2,jute:3,mesh:4,suede:5,neoprene:6,eva:7,webbing:8});
export function draft115(p,female=false,far=false,foot=null,display=false){
 const k=p.last115,is=(...kinds)=>kinds.includes(k),trail=is('aqua','trail'),deck=k==='deck',high=is('high','reef','chelsea');
 const braid=is('braid'),slip=is('jute','spiral'),rubber=is('reef','chelsea'),open=p.open115;
 const pos=[],surface=[],faces=[],ids=[],wt=[],points=[[],[]];
 const pair=display?64:120,N=far?44:80,steps=far?10:20,cloth=weights115[p.fabric34];
 // The source rig includes an oversized shoe in its bind mesh. Grade only
 // the worn City lasts to the actual ankle and leg, retaining the original
 // display patterns. All surfaces, including the sole contacts, skin and
 // toe post, share this frame. Nothing to resize on a moving avatar.
 const grade=display?1:female?.941:.925;
 const trimHeel=!display&&!open&&!high?11:0;
 const thick=({thong:17,slide:30,cork:22,braid:15,sport:23,high:24,canvas:25,reef:17,deck:19,trail:33,aqua:23,retro:32,chelsea:27,jute:20,spiral:19})[k];
 let side=0,sign=1;
 // Zone 0 upper, 1 trim, 2 outsole, 3 thread, 4 lining, 5 hardware,
 // 6 skin, 7 traction rubber, 8 undyed quarter insert.
 function vertex(pt,zone,grain,shade=1){
  const {x,y,z}=pt,id=pos.length/3,t=S(grade*z,49,155),X=sign*(pair+x)*.001;
  pos.push(X,y*.001,(z+(display?sign*15:0))*.001);
  surface.push(zone,grain,shade,sign*(96+x));
  if(!display){
   ids.push(side,side+2,0,0);wt.push(1-t,t,0,0);
   if((y<8||z>145&&(zone===7||zone===9||zone===2)&&y<lift(z)+.8)&&zone!==6)points[side].push({v:V(X,y*.001,z*.001),toe:t})
  }
  return id
 }
 function grid(m,n,fn,zone,g=cloth,shade=1,reverse=false){
  if(far){m=m>8?Math.ceil(.72*m):m;n=n>7?Math.ceil(.63*n):n}
  const start=pos.length/3;
  for(let i=0;i<=m;i++)for(let j=0;j<=n;j++){
   const u=i/m,v=j/n,a=vertex(fn(u,v,i,j),zone,g,typeof shade==='function'?shade(u,v):shade);
   if(i&&j){
    const b=a-n-1,c=a-1,d=b-1;
    if(!!side!==reverse)faces.push(d,b,a,d,a,c);else faces.push(d,a,b,d,c,a)
   }
  }
  return start
 }
 // Rounded leather bindings, folded tapes and topstitched seams follow
 // the panel tangent. Width and thickness are independent.
 function tape(path,w,h,zone,g=cloth,m=steps,up=V(0,1,0),tone=1,round=.7){
  let c,right,out;
  grid(far?Math.max(3,Math.ceil(m*.72)):m,far?5:8,(u,v,i,j)=>{
   if(j===0){
    c=path(u);const t=path(min(1,u+.001)).sub(path(max(0,u-.001))).normalize();
    right=up.clone().cross(t);
    if(right.lengthSq()<1e-5)right=V(1,0,0).cross(t);
    right.normalize();out=t.clone().cross(right)
   }
   const a=v*TAU;
   return c.clone().addScaledVector(right,w*sp(cos(a),round)).addScaledVector(out,h*sp(sin(a),round))
  },zone,g,tone)
 }
 function bind(path,r,zone=1,g=1,n=steps){tape(path,r,r,zone,g,n,V(0,1,0),1,1)}
 // Individual sole patterns measured along the medial axis. Each section
 // gives the height of the crown, toe spring and fullness at the waist.
 const [toe,rearLast,ball,heel,waist,shape,spring]={
  thong:[188,-69,55,44,43,.80,5], slide:[193,-76,59,50,51,.69,13],
  cork:[191,-72,57,48,45,.75,9],sport:[192,-76,58,49,45,.76,13],
  braid:[187,-69,53,43,42,.82,6], deck:[190,-75,55,45,46,.75,9],
  high:[195,-78,55,44,47,.73,11], canvas:[199,-78,56,46,48,.76,12],
  jute:[188,-74,53,45,44,.84,7],spiral:[192,-76,54,46,44,.78,9],
  retro:[199,-79,60,50,53,.72,12],aqua:[194,-76,56,48,45,.78,19],
  trail:[202,-82,60,51,49,.73,19],reef:[190,-70,53,42,42,.83,12],
  chelsea:[197,-78,56,46,46,.78,12]
 }[k];
 const back=rearLast+trimHeel;
 const lift=z=>spring*pow(clamp((z-121)/(toe-121)),2)+4*pow(clamp((-z-32)/(-back-32)),2);
 function outline(a,front=toe,rear=back,width=ball,h=heel,w=waist,n=shape){
  const c=cos(a),s=sin(a),q=sp(c,.87);
  const z=mix(rear,front,(q+1)/2);
  // An asymmetric big toe, indented medial arch and a narrow heel.
  const breadth=mix(mix(h,w,S(q,-.64,-.18)),width,S(q,-.18,.46));
  const arch=(s<0?4:1)*(1-S(abs(q+.18),0,.45))*S(front,55,160);
  return V(sp(s,n)*(breadth-arch)-9*S(q,.43,1)*S(front,65,178),0,z)
 }
 const edge=(a,i=0)=>outline(a,toe+i,back-i,ball+i,heel+i,waist+i);
 const deckY=z=>thick+lift(z)+(open?is('thong','cork')?4:2:trail?6:0)*(1-S(z,0,105));
 // Interpolating splines avoid angular creases at the transition from
 // vamp to shaft, while preserving the designed toe and topline heights.
 function curve(rows,f){
  let u=clamp(f)*(rows.length-1),i=min(rows.length-2,Math.floor(u)),t=u-i;
  const A=rows[max(0,i-1)],B=rows[i],C=rows[i+1],D=rows[min(i+2,rows.length-1)];
  return B.map((b,j)=>b+.5*t*(C[j]-A[j]+t*(2*A[j]-5*b+4*C[j]-D[j]+t*(3*(b-C[j])+D[j]-A[j]))))
 }
 function seam(path,size=.58,zone=3,n=28,shade=.8){
  if(!far)tape(path,size,size,zone,2,n,V(0,1,0),shade,1)
 }
 const rugged=is('chelsea','sport','trail','aqua');
 function bottom(){
  // All layers meet at a shared edge. Shape the outsole on the same
  // sprung axis so lug tips, tread and footbed stay in vertical register.
  const band=(a,t,inset=0)=>{
   const r=edge(a,-inset),z=r.z;
   r.y=mix(lift(z),deckY(z),t);
   if(rugged)r.y+=(1-t)*3.5*S(z,-16,30)*(1-S(z,40,87));
   if(trail)r.y+=sin(t*PI)*(1.55*sin(z*.095)+1.4*cos(z*.055));
   return r
  }
  const layers=k==='thong'?[[.18,0,7,7],[.34,0,0,1],[.43,.8,2,1],[.8,0,2,1],[.91,.7,0,1],[1,2,2,1]]:
   k==='cork'?[[.23,0,7,7],[.3,.55,7,7],[.9,1,2,10],[1,1.5,2,5]]:
   slip?[[.16,.4,7,7],[.23,0,2,3],[.83,0,2,3],[1,2,2,3]]:
   k==='slide'?[[.16,.15,2,7],[.29,0,2,7],[.87,.5,2,7],[1,2,2,7]]:
   k==='braid'?[[.23,0,7,7],[.41,0,0,1],[.8,.6,2,1],[1,1,2,1]]:
   is('high','canvas')?[[.1,0,k==='high'?7:9,7],[.18,0,2,7],[.25,0,7,7],[.93,0,2,7],[1,1,2,7]]:
   deck?[[.15,0,2,7],[.8,0,2,7],[.9,.1,0,1],[1,1,1,1]]:
   k==='retro'?[[.14,0,2,7],[.27,.7,2,7],[.83,0,2,7],[1,2,2,7]]:
   [[.26,0,k==='trail'?9:7,7],[.38,0,2,7],[.89,1,2,7],[1,2,2,7]];
  let t0=rugged?.155:0,d0=2;
  grid(N,3,(u,v)=>{const p=band(u*TAU,t0,d0);p.x*=v;p.z=mix(50,p.z,v);if(v<1)p.y=lift(p.z)+t0*thick;return p},k==='trail'?9:7,9,.8);
  for(const [t,d,zone,gr]of layers){
   grid(N,3,(u,v)=>band(u*TAU,mix(t0,t,v),mix(d0,d,v)-.35*sin(v*PI)),zone,gr,(u,v)=>.69+.27*S(v,0,.46));
   t0=t;d0=d
  }
  if(rugged){
   for(let i=0;i<17;i++){
    const z=back+12+(toe-back-24)*i/16;
    const a=Math.acos(sp((z-back)*2/(toe-back)-1,1/.87));
    const L=edge(-a,-2).x,R=edge(a,-2).x;
    for(const s of [-1,1])grid(6,9,(u,v)=>{
     const x=mix(s*1.8,s>0?R:L,u),z1=z+5*(1-u)+6*sp(cos(v*TAU),.44);
     return V(x,lift(z1)+thick*.131*(1+sp(sin(v*TAU),.46)),z1)
    },k==='trail'?9:7,7,.83)
   }
  }
  if(slip){
   for(let j=0;j<3;j++)for(let w=0;w<2;w++){
    const phase=w*PI;
    tape(u=>band(u*TAU,.337+.25*j+.066*sin(u*TAU*52+phase),-.9-.8*cos(u*TAU*64+phase)),1.66,1.32,2,3,far?132:260,V(0,1,0),w?.95:1.14)
   }
  }
  if(open){
   const cup=k==='slide'?10:k==='cork'?7:k==='sport'?4:1;
   const seat=(a,v)=>{
    let r=edge(a,-d0);r.x*=v;r.z=mix(45,r.z,v);
    r.y=deckY(r.z)+cup*S(v,.77,1)*(1-.64*S(r.z,0,116))+.012*r.x;
    return r
   }
   grid(N,14,(u,v)=>seat(u*TAU,v),2,k==='cork'?5:k==='thong'?1:7,(u,v)=>1-.22*S(v,.7,.98)-.17*(1-S(abs(v-.82),.04,.19)));
   grid(N,5,(u,v)=>seat(u*TAU,1).lerp(band(u*TAU,1,d0),v).addScaledVector(V(sin(u*TAU),0,cos(u*TAU)),1.4*sin(PI*v)),2,k==='cork'?10:7);
   if(is('thong','braid'))seam(u=>seat(u*TAU,.94).add(V(0,.25,0)),.53,1,N*2,.7)
  }
  return d0
 }
 // A rounded-edge ribbon with two faces and real thickness. The local
 // normal follows the curved surface even around a heel or toe.
 function leather(fn,m,n,th,zone,g=cloth,tone=1,edged=true){
  function at(u,v,h){
   const A=fn(min(1,u+.001),v).sub(fn(max(0,u-.001),v));
   const B=fn(u,min(1,v+.001)).sub(fn(u,max(0,v-.001)));
   return fn(u,v).addScaledVector(A.cross(B).normalize(),h)
  }
  for(const s of [-1,1])grid(m,n,(u,v)=>at(u,v,s*(th-.27*pow(abs(v*2-1),5))),zone,g,tone);
  for(const j of [0,1]){
   grid(m,2,(u,v)=>at(u,j,(2*v-1)*th),zone,g,tone*.66);
   grid(n,2,(u,v)=>at(j,u,(2*v-1)*th),zone,g,tone*.69);
   if(edged)bind(u=>fn(u,j),th*.99,zone,g,m)
  }
 }
 const gap=female?-17.6:-19.4;
 const footTop=z=>39+16*(1-S(z,62,133))+23*(1-S(z,10,72))+thick-17;
 function openUpper(){
  if(k==='thong'){
   // One folded strip, with a short narrow web at the interdigital gap.
   // Its ends turn down to meet the sole behind the ball of the foot.

   leather((t,v)=>V(gap+.55*sin(t*PI),deckY(144)-1+t*23,143.8+(v-.5)*(6+2*t)-1.5*t),6,4,1.29,0,8,.85);
   for(const s of [-1,1]){
    // The outside piece travels farther across the metatarsals.
    // Roll down around the ball before returning to the anchor slots.
    const sections=s>0?
     [[gap,41,142,14],[-7,43,130,21],[10,47,115,26],[27,51,97,29],[41,52,79,28],[48,42,66,26],[47,30,58,24],[43,18,53,22]]:
     [[gap,41,142,14],[-26,43,132,21],[-34,46,116,25],[-41,50,98,27],[-45,52,78,26],[-45,43,66,25],[-44,30,57,24],[-40,18,52,22]];
    const leaf=(t,v)=>{
     const [x,y,z,w]=curve(sections,t),r=(v-.5)*w,fold=sin(PI*t);
     // On the worn pair, draw the strip around the ball of the foot.
     // The leather remains fixed to the original post and side anchors.
     const ease=foot?S(t,.10,.49)*(1-S(t,.65,1)):0;
     return V(x+s*(r*.56*fold-ease*(female?4:2.8)),y-r*.19*fold+1.1*sin(PI*v)-(female?1.55:0)*fold-1.1*ease,z+r*(1-.13*fold))
    }
    leather(leaf,30,7,2.08,0,1,s>0?1:.97);
    for(const e of [.08,.92])seam(t=>leaf(t,e).add(V(1.95*s*S(t,.44,.78),2.04*(1-S(t,.51,.84)),0)),.42,1,29,.53)
   }
   return
  }
  function over(u,z,pad=0){
   const a=PI*u,sz=S(z,36,100),toeCurve=S(z,132,182);
   const r=mix(42,50,sz)-22*toeCurve;
   const y0=deckY(z);
   return V(-cos(a)*(r+pad)-12*toeCurve,y0+(footTop(z)-y0+pad+2.5)*pow(max(0,sin(a)),.64),z)
  }
  function band(z,width,zone,g,buckle=false,lean=0){
   const strip=(u,v)=>over(u,z+(v-.5)*width+lean*cos(PI*u)+3.8*sin(PI*u),k==='slide'?5:2);
   leather(strip,28,9,k==='slide'?4.2:2,zone,g);
   if(k==='slide'){
    for(let j=0;j<2;j++)bind(t=>over(.61+.29*t,z+9.5*sin(t*PI*2)+j*7,10),1.45,2,7,22)
   }else for(const v of [.09,.91])seam(u=>over(u,z+(v-.5)*width+lean*cos(PI*u)+3.8*sin(PI*u),4),.55,zone,24,1.36);
   if(buckle){
    const hardware=k==='cork'?5:1;
    bind(t=>over(.765+.097*sp(cos(TAU*t),.4),z+(width*.47+3)*sp(sin(TAU*t),.4)+3,6.6),2.25,hardware,1,30);
    bind(t=>over(.67+t*.19,z+3,7.6),1.5,hardware,1,10)
   }
  }
  if(k==='slide'){band(94,77,0,7);return}
  if(k==='cork'){band(116,40,0,1,true,2);band(57,43,0,1,true,-4);return}
  if(k==='sport'){
   band(113,27,0,8,true,7);band(42,28,0,8,true,-9);
   // The heel strap follows the Achilles as it narrows upward.
   leather((u,v)=>V(-44*cos(PI*u),53+23*v+3*sin(u*PI),8-(68-(foot?4+10*v:0))*sin(u*PI)),30,4,2.6,0,8);
   for(const s of [-1,1]){
    leather((u,v)=>V(s*(40+3*sin(PI*u)),22+49*u,-24+21*u+23*v),12,4,2.8,0,8);
    leather((u,v)=>V(s*(43+9*u),62-39*u+21*v,2+95*u),20,5,2,1,8)
   }
   return
  }
  // Closed heel and open sides. The two sets of strips have opposite
  // phases at every crossing so the plait can be seen in silhouette.
  leather((u,v)=>V(-42*cos(PI*u),deckY(-40)+v*(52-6*pow(abs(cos(PI*u)),3)),5-69*sin(PI*u)+6*v),30,6,2.4,0,1);
  for(const s of [-1,1])for(let j=0;j<3;j++){
   leather((u,v)=>V(s*(41+(6-4*j)*u+2*sin(PI*u)),22+j*13+8*v-1.8*j*u,-4+77*u),13,3,1.7,0,1,j===1?.78:1)
  }
  const weave=(a,b,dir)=>{
   const z=62+11.4*b,u=.5+.09*a+.014*b;
   return over(clamp(u),z,3+dir*1.96*cos(PI*a)*cos(PI*b))
  };
  for(let j=-5;j<=4;j++)leather((u,v)=>weave(j+.68*(v-.5),u*8.1,1),40,4,1.24,0,1,j%2?.94:1.08,false);
  for(let j=0;j<9;j++)leather((u,v)=>weave((u-.5-.014*j)/.09,j+.67*(v-.5),-1),42,4,1.26,0,1,j%2?.75:1.17,false);
  // Carry the lengthwise strips over the toe edge, leaving ventilation
  // slots in front of the digits instead of closing the toe with a cap.
  const wrap=(u,v)=>{
   const start=over(u,149,3),a=(u-.5)*1.29;
   const end=edge(a,-2.4);
   end.y=deckY(end.z);
   return start.lerp(end,v).add(V(0,6*sin(PI*v)*sin(PI*u),0))
  };
  for(let i=0;i<11;i++){
   leather((u,v)=>wrap((i+.5+(v-.5)*.686)/11,u),11,3,1.6,0,1,i%2?.9:1.18,false)
  }
  for(let i=0;i<3;i++){
   const path=t=>over(t,64+i*7,5.9+2.5*sin(PI*t));
   tape(path,3.9,1.45,0,1,30,V(0,1,0),1.19)
  }
  bind(t=>over(t,151,6),1.63,1,1,26);
  bind(t=>V(-42*cos(PI*t),deckY(-40)+52-6*pow(abs(cos(PI*t)),3),11-69*sin(PI*t)),1.9,1,1,36)
 }
 function closedUpper(inset){
  // Pattern stations, heel to crown. Front projection and elevation,
  // metatarsal radius, rear projection, heel radius, throat radius,
  // quarter elevation and back elevation (all in mm).
  const stations={
   high:[[193,45,54,-76,43,46,37,39],[183,54,51,-74,42,45,50,54],[151,59,48,-73,41,44,62,70],[114,62,44,-71,40,43,74,85],[76,71,41,-69,39,41,86,101],[49,89,39,-68,38,39,99,118],[39,116,37,-65,37,38,114,132],[34,145,36,-62,37,37,133,143],[32,164,36,-62,37,37,149,151]],
   canvas:[[196,44,55,-77,45,47,36,38],[185,54,52,-76,45,47,44,53],[160,61,50,-75,44,46,52,65],[118,66,46,-74,44,45,61,77],[86,76,43,-73,43,44,68,85],[56,93,41,-71,42,43,75,91],[41,102,40,-67,41,41,80,93]],
   reef:[[187,36,52,-69,41,42,30,35],[171,47,49,-66,40,42,45,49],[134,53,45,-65,39,41,56,69],[92,62,44,-63,39,40,71,88],[60,81,40,-60,38,39,90,100],[42,111,37,-57,37,37,109,115],[34,137,35,-55,36,36,133,133],[33,149,34,-55,35,35,144,144]],
   deck:[[187,37,53,-73,44,45,33,35],[183,49,52,-73,44,45,45,45],[171,56,49,-72,43,44,56,58],[145,60,46,-71,43,44,64,71],[95,68,42,-70,42,43,70,80],[67,81,40,-68,40,42,73,84],[49,92,39,-66,39,40,76,87]],
   jute:[[185,38,51,-73,44,44,34,39],[169,50,48,-72,43,43,44,56],[134,56,46,-71,42,42,54,69],[84,63,43,-70,42,42,62,78],[60,76,41,-69,41,41,66,83],[42,90,39,-67,40,40,69,87]],
   spiral:[[190,41,53,-75,45,44,33,40],[174,53,50,-74,44,44,46,57],[133,58,46,-73,44,43,57,71],[89,68,44,-71,43,43,63,79],[58,82,41,-70,42,42,68,85],[40,94,39,-68,41,41,73,88]],
   retro:[[197,55,58,-78,49,52,49,52],[184,67,56,-78,48,51,60,68],[149,73,54,-78,48,50,70,83],[115,79,51,-77,48,49,78,95],[88,89,49,-76,47,48,85,101],[61,106,47,-74,46,47,92,108],[44,116,46,-70,45,46,97,112]],
   trail:[[198,60,58,-81,50,48,51,55],[184,70,55,-79,49,48,64,73],[149,74,52,-77,48,47,75,91],[110,79,49,-76,47,47,82,102],[79,91,47,-74,46,46,88,108],[56,111,44,-71,44,45,92,112],[42,122,43,-69,43,43,95,116]],
   aqua:[[190,48,54,-74,47,45,41,43],[176,55,52,-72,46,45,54,61],[140,61,49,-71,45,44,65,76],[98,69,46,-70,44,43,73,87],[68,84,43,-68,43,43,79,94],[49,98,41,-66,41,42,84,100],[38,109,40,-64,41,41,88,106]],
   chelsea:[[194,54,55,-76,45,45,45,51],[181,63,52,-75,44,44,62,73],[148,69,48,-74,43,43,75,92],[109,75,45,-72,42,42,90,109],[71,88,43,-70,41,41,103,125],[47,111,41,-67,40,40,118,139],[40,139,40,-66,40,40,139,153],[39,166,41,-66,41,41,163,168]]
  }[k];
  const quarter=k==='retro',athletic=quarter||trail,ankle=k==='high';
  const lip=athletic?6.4:deck?4:slip?1.85:3.1;
  if(!display){
   // Draw the quarter gradually onto the Achilles. Match the *inside*
   // edge of the rolled lining, so a padded trainer and a thin linen
   // slip-on have the same ankle room. Leave the toe and vamp intact.
   const end=stations[stations.length-1],pad=2*lip;
   const rise=S(end[7],86,121);
   const heelRest=high?-(female?46:44)-pad-5*S(end[7],152,168):-(female?31:34)-6*rise-pad;
   const width=high?29+pad+2*S(end[7],152,168):26+rise+pad;
   const fore=high?(female?26:30)+pad:(female?31:34)+pad;
   const heelDelta=heelRest-end[3]-trimHeel;
   const frontDelta=fore-end[0];
   for(let i=0;i<stations.length;i++){
    const r=stations[i],u=(i+1)/stations.length;
    r[3]+=trimHeel+heelDelta*S(u,.16,1);
    r[0]+=frontDelta*S(u,.72,1);
    for(const j of [2,4,5])r[j]+=(width-end[j])*S(u,j===2?.62:.18,1)
   }
  }
  // The first row shares the exact outline and spring of the sole rim.
  // Match both sides of the seam even when the foot flexes or changes LOD.
  const rows=[[toe-inset,deckY(toe-inset),ball-inset,back+inset,heel-inset,waist-inset,thick,deckY(back+inset)],...stations];
  const cache=new Map();
  function shell(a,t,d=0){
   let r=cache.get(t);if(!r){r=curve(rows,t);cache.set(t,r)}
   const [front,fy,width,rear,h,w,sy,by]=r;
   const q=cos(a),c=S(q,-.06,.96),b=S(-q,.02,.92);
   const p=outline(a,front,rear,width,h,w,mix(shape,high?.96:.9,S(t,.24,1)));
   p.y=sy+(fy-sy)*c+(by-sy)*b;
   if(t<.12)p.y=mix(deckY(p.z),p.y,S(t,0,.12));
   const vamp=S(t,.11,.34)*(1-S(t,high?.54:.79,high?.71:.99));
   if(d){
    const flat=vamp*max(0,q);
    p.x+=sin(a)*d;p.y+=d*(.32+.68*flat);p.z+=q*d*(1-.72*flat)
   }
   return p
  }
  const liner=slip?1:deck?1:quarter||k==='trail'?8:4;
  grid(N,rows.length*(far?2:4),(u,v)=>shell(u*TAU,v),0,cloth,(u,v)=>.73+.27*S(v,.025,.18)-.15*S(v,.87,1));
  // Rolled topline with recessed lining, no cap across the ankle aperture.
  grid(N,10,(u,v)=>{
   const a=u*TAU,r=shell(a,1,-2*lip),p=shell(a,1,-6);
   p.y=thick+1;return r.lerp(p,v)
  },liner,cloth,(u,v)=>.56*(1-v)+.045);
  grid(N,2,(u,v)=>{const p=shell(u*TAU,1,-6);p.y=thick+1;p.x*=v;p.z=mix(-7,p.z,v);return p},4,1);
  grid(N,9,(u,v)=>{
   const a=u*TAU,p=shell(a,1,-lip+lip*cos(v*PI));
   p.y+=lip*sin(v*PI);return p
  },deck||slip?1:quarter?8:0,cloth);
  const patch=(a0,a1,lo,hi,zone,g=cloth,d=2.55,m=32,n=10,hem=false,tone=1)=>{
   const at=(u,v,o=0)=>{
    const a=mix(a0,a1,u),l=typeof lo==='function'?lo(a,u):lo,h=typeof hi==='function'?hi(a,u):hi;
    return shell(a,mix(l,h,v),d+o)
   }
   grid(m,n,atSurface,zone,g,tone);
   function atSurface(u,v){return at(u,v)}
   for(const b of [0,1]){
    grid(m,1,(u,v)=>at(u,b,-v*d),zone,g,tone*.67);
    grid(n,1,(u,v)=>at(b,u,-v*d),zone,g,tone*.74)
   }
   if(hem)seam(t=>at(t,.965,.52),.57,hem===true?3:hem,m,.76);
   return at
  };
  if(slip){
   const rise=(a,u)=>.71+.27*pow(sin(PI*u),.7);
   const vamp=patch(-1.26,1.26,.016,rise,0,cloth,1.75,44,19,1);
   bind(u=>vamp(u,1,.45),1.2,1,2,42);
   patch(PI-.31,PI+.31,.02,.983,0,3,2.3,10,15,1,.87);
   seam(t=>shell(t*TAU,.055,2),.73,1,N);
   return
  }
  if(deck){
   patch(1.14,TAU-1.14,.66,.995,1,1,2,55,7,3);
   const toeS=(a,u)=>.38+.34*pow(abs(2*u-1),1.8);
   const moc=patch(-1.25,1.25,.02,toeS,0,1,2.9,48,13);
   bind(u=>moc(u,1,1),1.75,0,1,46);seam(u=>moc(u,.96,1.75),.9,3,54);
   const rope=u=>shell(mix(1,TAU-1,u),.82,4.2+1.7*cos(12*PI*u));
   tape(rope,1.7,1.88,1,1,N,V(0,1,0),1.39);
   for(let i=0;i<6;i++)for(const s of [-.029,.029])bind(t=>shell(mix(1,TAU-1,(i+.5)/6)+s+.063*cos(t*TAU),.82+.056*sin(t*TAU),4.8),1.15,5,1,12);
  }
  const loop=(front,zone,len=23)=>{
   const a=front?0:PI,pt=shell(a,1);
   tape(t=>V(0,pt.y-8+len*sin(PI*t),pt.z+(front?1:-1)*(-2.8+8*sin(PI*t)-3.35*cos(PI*t))),7,1.75,zone,8,22,V(0,0,1))
  };
  if(rubber){
   if(k==='chelsea'){
    for(const s of [1,-1]){
     const lower=(a,u)=>.55+.19*pow(abs(2*u-1),2.7);
     const gore=patch(s*.92,s*2.24,lower,.987,1,11,2.35,32,17);
     bind(t=>gore(t,0,.3),1.1,0,6,30)
    }
    loop(true,1,28);loop(false,1,32)
   }else{
    // Colour boundaries in the neoprene are evaluated on the skin in
    // material coordinates. No second sheet lies on the same surface.
    loop(false,0,32);
    bind(t=>shell(t*TAU,.953,3.25),1.56,1,6,N);
    patch(0,TAU,.823,.975,0,8,2.8,N,6,false,.82);
    bind(t=>shell(t*TAU,.85,3.15),1.25,0,6,N)
   }
   return
  }
  if(ankle){
   const cap=patch(-1.16,1.16,.012,(a,u)=>.02+.374*pow(sin(PI*u),.49),1,7,2.7,52,11);
   bind(t=>cap(t,1,.3),.88,1,7,52);
   const patchAt=(u,v)=>shell(1.796+.45*v*cos(TAU*u),.763+.122*v*sin(TAU*u),5.38);
   grid(34,7,(u,v)=>patchAt(u,v),3,1);
   bind(t=>patchAt(t,1),1.1,1,2,36)
  }else if(!deck){
   const mud=(a,u)=>.07+(quarter?.39:trail?.33:.28)*pow(sin(PI*u),.87);
   patch(-1.39,1.39,.012,mud,quarter||k==='trail'?1:0,k==='aqua'?7:cloth,2.95,50,14,true,k==='aqua'?.55:1);
   if(athletic)for(const s of [1,-1]){
    const top=(a,u)=>.36+.38*pow(sin(PI*u),1.45)+.24*u;
    patch(1.13*s,2.65*s,.016,top,k==='aqua'?1:8,k==='aqua'?7:5,2.3,34,18,3);
    if(quarter||k==='trail'){
     const q=patch(s*1.26,s*2.22,(a,u)=>.1+.38*u,(a,u)=>.38+.38*u,quarter?8:0,5,4.85,26,8,true);
     bind(t=>q(t,0),.8,quarter?1:0,5,28)
    }else{
     for(let i=0;i<3;i++)bind(t=>shell(s*(1.38+.24*i+.2*t),.25+.27*t,5),1.95,2,7,11)
    }
   }
  }
  if(!deck){
   const top=(a,u)=>.32+(ankle?.22:.54)*pow(sin(PI*u),.88);
   patch(2.16,TAU-2.16,.022,top,k==='trail'?1:0,cloth,3.46,38,18,true,.91);
   if(ankle||k==='canvas')patch(PI-.176,PI+.176,.018,.986,0,cloth,4.65,9,20,true);
   if(trail)loop(false,1,26)
  }
  // Lace channel, tongue roll, two independently curved eyestays.
  const base=ankle?.409:deck?.693:quarter?.51:.49;
  const channel=k==='aqua'?.35:deck?.392:quarter?.49:.41;
  const tongue=patch(-channel-.11,channel+.11,base-.044,.999,deck||quarter?1:0,cloth,2.58,24,24,false,.86);
  tape(t=>tongue(t,1,1.5).add(V(0,3.2,0)),athletic?5:3,athletic?4:2.6,deck||quarter?1:0,cloth,23,V(0,0,1));
  const notch=ankle?.982:.974;
  function lace(s,f,r=0,d=0){
   const a=s*(channel+.111+.036*sin(PI*f))+r;
   return shell(a,mix(base,notch,f),6+d)
  }
  const count=ankle?8:deck?3:k==='aqua'?5:6;
  for(const s of [-1,1]){
   const tab=patch(s*(channel-.044),s*(channel+.34),base-.028,notch,deck||quarter?1:k==='trail'?8:0,cloth,5,12,22,true);
   seam(t=>tab(.9,t,.38),.66,3,23);
   for(let i=0;i<count;i++){
    const f=.028+.886*i/(count-1);
    const ring=(u,v)=>lace(s,f+.049*v*sin(u*TAU),.076*v*cos(u*TAU),.7);
    if(!far)grid(12,1,(u,v)=>ring(u,v),4,0);
    bind(t=>ring(t,1),1.15,deck?5:10,1,14)
   }
  }
  const laceColor=k==='aqua'||deck?1:3;
  for(let i=0;i<count-1;i++)for(const s of [-1,1]){
   const f=.028+.886*i/(count-1);
   const a=lace(s,f,0,1),b=lace(-s,f+.886/(count-1),0,1);
   tape(t=>{
    const p=a.clone().lerp(b,t),face=shell((1-2*t)*s*(channel+.11),mix(base,notch,f+t*.886/(count-1)),6.8);
    const bend=sin(t*PI)*(s>0?3.8:1.3);
    return p.lerp(face,.96).add(V(0,bend,ankle&&i>=3?bend:1.5))
   },deck?1.82:k==='aqua'?1.81:quarter?4.05:3.34,deck?1.4:1.45,laceColor,deck?1:2,15,V(0,1,ankle&&i>=3?3:.6),deck?1.57:1)
  }
  if(k==='aqua'){
   const p=shell(0,.894,11);
   tape(t=>p.clone().add(V(8*cos(t*TAU),5*sin(t*TAU),4*sin(t*TAU))),3,3,2,7,22)
  }else{
   const p=shell(0,.904,14);
   for(const s of [-1,1]){
    const path=t=>p.clone().add(V(31*s*sin(PI*t),4*sin(t*TAU)+4*sin(t*PI),9*sin(t*TAU)+3*sin(PI*t)));
    tape(path,deck?1.54:2.41,1.26,laceColor,2,30,V(0,1,0),deck?1.65:.96);
    bind(t=>p.clone().add(V(20*s*t,4*sin(PI*t)-8*t,23*t)),1.4,laceColor,2,16)
   }
  }
 }
 for(side=0;side<2;side++){
  sign=side?-1:1;
  const inset=bottom();if(open)openUpper();else closedUpper(inset)
 }
 const startFoot=pos.length/3;
 if(foot){
  for(let i=0;i<foot.pos.length;i+=3){
   let [x,y,z]=foot.pos.slice(i,i+3).map(v=>v*1000);side=+(x<0);sign=side?-1:1;
   x=abs(x)-120;
   // Splay only the gap between digits one and two. The narrow leather
   // thong fits through that gap before either toe is flexed.
   const mid=female?-17.6:-19.4;
   if(k==='thong'){
    const offset=x-mid-2.55*S(z,139,149);
    x+=Math.sign(offset)*4.85*S(z,129,138)*(1-S(abs(offset),5,18))
   }
   if(k==='braid')z-=14*S(z,103,173);
   // The source foot already tapers below the shin. Take in the heel
   // gradually, retaining its seated volume and the shape of the arch.
   const join=S(y,54,104),rear=1-S(z,-18,4);
   x*=1-.44*mix(join,S(y,37,107),rear);
   z*=1-.39*mix(join,S(y,33,104),rear);
   if(braid||k==='sport'){const heel=1-S(z,-25,4);x*=1-.13*heel;z+=7.1*heel}
   const base=deckY(z);
   const scale=1-.42*S(z,34,110);
   y=mix(base+max(0,y-19)*scale,y,join);
   if(k==='thong'){x*=1-.12*S(z,34,54)*(1-S(z,88,110));y-=3*S(z,77,123)*S(y,20,39);y-=7*S(z,42,78)*(1-S(z,95,125))*S(y,42,62)}
   x*=1-.064*S(z,57,89)*(1-S(z,116,133));

   if(k!=='thong'){
    // Bound the loaded foot by the same inner arch as the straps. Keep
    // the sole planted, easing the limit away from the throat and toes.
    const t=S(z,8,30)*(1-S(z,braid?145:139,braid?167:154));
    const r=39.5+8*S(z,36,100),f=x/r;
    x=mix(x,min(.965,max(-.965,f))*r,t);
    const cap=base+(footTop(z)-base-2.55)*pow(max(.01,1-(x/r)**2),.32);
    y=mix(y,min(y,cap),t);
   }
   vertex(V(x,y,z),6,0,.94)
  }
  for(const i of foot.ix)faces.push(startFoot+i)
 }
 const g=new T.BufferGeometry();
 for(const [name,data,n] of [['position',pos,3],['zone115',surface,4],['ids',ids,4],['weights',wt,4]])if(data.length)g.setAttribute(name,new T.Float32BufferAttribute(data,n));
 g.setIndex(faces);g.computeVertexNormals();
 if(foot){
  // Aim the skin normals along the shin where it meets this last. Keep
  // the original cut and normals of the leather, thread and outsole.
  const shade=V(),shin=V(),normal=g.attributes.normal;
  for(let i=startFoot;i<normal.count;i++){
   const j=3*i,t=S(pos[j+1],.042,.075);
   if(!t)continue;
   shin.set(pos[j]-Math.sign(pos[j])*.117,.001,pos[j+2]*.67).normalize();
   shade.fromBufferAttribute(normal,i).lerp(shin,t).normalize().toArray(normal.array,j)
  }
 }
 return {g,item34:p,points,grade,users:0}
}
// One shareable tile atlas. RG encodes micro normals, B occlusion and
// A surface roughness. Dye is evaluated independently of material relief.
let atlas;
function materials119(){
 if(atlas)return atlas;
 const N=128,L=N*4,rgba=new Uint8Array(L*L*4),h=new Float32Array(N*N);
 let seed=748123;
 const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296-.5);
 const at=(x,y)=>h[(y&127)*N+(x&127)],pack=n=>Math.round(255*clamp(n));
 const rough=[.76,.51,.87,.93,.86,.96,.73,.79,.9,.9,.95,.82];
 for(let m=0;m<12;m++){
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
   const a=x*TAU/N,b=y*TAU/N,f=noise(),twist=sin(7*b+1.5*sin(4*a)),mesh=cos(9*a)*cos(8*b);
   let z=0;
   switch(m){
    case 1:z=.27*f+.095*cos(8*a+sin(11*b))+.064*twist;break;
    case 2:z=.23*sin(19*a)*sin(18*b)+.13*f+.11*cos(36*b);break;
    case 3:z=.35*sin(9*a+1.8*sin(6*b))+.21*cos(6*b)+.34*f;break;
    case 4:z=-.84*S(mesh,.3,.72)+.18*f+.18*cos(32*a);break;
    case 5:z=.61*f+.09*sin(5*a+1.5*cos(b*3))+.055*twist;break;
    case 6:z=.17*f+.09*sin(22*a)*sin(22*b);break;
    case 7:z=.11*f+.044*twist;break;
    case 8:z=.24*cos(17*b)+.14*sin(21*a+cos(b*17))+.22*f;break;
    case 9:z=-.4*S(cos(7*a+2*abs(sin(b))),.22,.45);break;
    case 10:z=.73*f+.32*sin(11*a+sin(8*b))*cos(9*b)-.59*S(mesh,.64,.95);break;
    case 11:z=.39*sin(16*a)+.19*f;break
   }
   h[y*N+x]=z
  }
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
   const i=4*((Math.floor(m/4)*N+y)*L+(m%4)*N+x),z=at(x,y);
   rgba[i]=pack(.5+.39*(at(x-1,y)-at(x+1,y)));
   rgba[i+1]=pack(.5+.39*(at(x,y-1)-at(x,y+1)));
   rgba[i+2]=pack(.84+z*(m===10?.86:m===4?.72:.46));
   rgba[i+3]=pack(rough[m]+z*.14)
  }
 }
 atlas=new T.DataTexture(rgba,L,L);
 atlas.magFilter=T.LinearFilter;atlas.minFilter=T.LinearMipmapLinearFilter;
 atlas.generateMipmaps=true;atlas.needsUpdate=true;
 return atlas
}
const pigment=(v,d)=>new T.Color(/^#[0-9a-f]{6}$/i.test(v)?v:d);
export function pair115(data,row,pose=''){
 const p=data.item34;
 const mat=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.79});
 const u=mat.uniforms={
  textile119:{value:materials119()},upper115:{value:pigment(row.color,p.color)},edge115:{value:pigment(row.trim115,p.trim115)},
  sole115:{value:pigment(row.sole115,p.sole115)},accent:{value:V(.87,.68,.5)},
  bones:{value:new Float32Array(336)},time516:{value:new Float32Array(4)},event516:{value:new Float32Array(4)}
 };
 if(pose){mat.defines.FLEX=1;mat.defaultAttributeValues={motion516:[0,0,0,0]}}
 if(p.last115==='reef')mat.defines.DIVE119=1;
 if(p.last115==='spiral')mat.defines.TIEDYE115=1;
 if(p.last115==='slide')mat.defines.WAVE115=1;
 mat.customProgramCacheKey=()=>pose?'coast115-fit':'coast115-show';
 mat.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,u);
  shader.vertexShader=pose+`
   attribute vec4 zone115;
   varying vec3 place115,info115;varying float right115;
  `+shader.vertexShader.replace('#include <beginnormal_vertex>',`
    place115=vec3(abs(zone115.w)-96.,position.y*1000.,position.z*1000.);
    info115=zone115.xyz;right115=sign(zone115.w);
    #ifndef FLEX
     place115.z-=right115*15.;
    #endif
    `+(pose?'vec3 pin115,objectNormal;coastalPose(pin115,objectNormal);':'#include <beginnormal_vertex>'));
  if(pose)shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','vec3 transformed=pin115;');
  shader.fragmentShader=`
   uniform vec3 upper115,edge115,sole115,accent;
   varying vec3 place115,info115;varying float right115;
   uniform sampler2D textile119;
  `+shader.fragmentShader.replace('#include <color_fragment>',`
    int zone=int(info115.x+.5),fabric=int(info115.y+.5);
    vec3 a=place115;
    vec3 tint=zone==0?upper115:zone==1?edge115:zone==2?sole115:zone==3?vec3(.97,.91,.784):
      zone==4?vec3(.027,.021,.017):zone==5?vec3(.56,.29,.104):
      zone==6?sRGBTransferEOTF(vec4(accent,1.)).rgb:zone==7?sole115*.202:
      zone==9?vec3(.29,.135,.046):zone==10?vec3(.71,.694,.64):vec3(.654,.482,.315);
    #ifdef WAVE115
     if(right115>0. && zone==0)tint=edge115;
     if(right115>0. && zone==2)tint=mix(edge115,sole115,.045);
     if(right115>0. && zone==1)tint=upper115;
    #endif
    #ifdef DIVE119
     if(zone==0 && fabric==6){
      float y=a.y,z=a.z;
      float panel=abs(z-(98.-.91*y+15.*smoothstep(83.,118.,y)));
      float stripe=(1.-smoothstep(8.,9.3,panel))*smoothstep(17.,24.,y)*(1.-smoothstep(112.,118.,y));
      float flare=abs(y-(24.+.125*(z-73.)));
      stripe=max(stripe,(1.-smoothstep(4.,5.,flare))*smoothstep(65.,79.,z)*(1.-smoothstep(89.,131.,z)));
      stripe=max(stripe,smoothstep(129.,132.,y)*(1.-smoothstep(135.,137.,y)));
      stripe=max(stripe,.74*smoothstep(6.,16.,y)*(1.-smoothstep(44.,52.,y))*(1.-smoothstep(3.,5.,abs(y*.77+z+4.))));
      stripe*=smoothstep(19.,33.,abs(a.x));
      float toeWrap=smoothstep(136.,139.,z+max(0.,43.-y)*.86);
      float heelWrap=1.-smoothstep(-44.,-42.,z-.38*(67.-y));
      float cuff=smoothstep(94.,98.,y);
      float rand=clamp(max(toeWrap,heelWrap*(1.-cuff)),0.,1.);
      tint=mix(tint,sole115*1.90,rand);
      tint=mix(tint,edge115,stripe);
      if(rand>.55)fabric=7;
      float line=abs(z+max(0.,43.-y)*.86-134.);
      tint*=.78+.22*smoothstep(.3,1.4,line);
     }
    #endif
    // Millimetre projections are locked to bind space (including heels).
    vec2 uv119=vec2(a.z+.36*a.x+.17*a.y,a.y+.55*a.x-.13*a.z);
    if(fabric==11)uv119=vec2(a.z,a.y);
    if(fabric==3)uv119=vec2(a.z+.61*a.x,a.y+.07*a.x);
    float pitch119=fabric==11?31.:fabric==4?26.:fabric==10?32.:fabric==3?29.:fabric==2?19.:22.;
    vec2 t119=uv119/pitch119;
    vec2 cell=vec2(float(fabric%4),float(fabric/4));
    vec2 dx119=dFdx(t119),dy119=dFdy(t119);
    vec4 micro=textureGrad(textile119,(cell+.027+.946*fract(t119))*.25,dx119*.237,dy119*.237);
    float detail119=1.-smoothstep(.048,.19,max(length(dx119),length(dy119)));
    micro=mix(vec4(.5,.5,.84,.83),micro,detail119);
    #ifdef TIEDYE115
     if(zone==0){
      vec2 q=vec2(a.x+.54*a.y-24.,a.z-119.)*.034;
      float r=length(q);
      float theta=atan(q.y,q.x)+r*.83;
      float wash=.26*sin(q.x*4.+sin(q.y*7.))+.21*cos(q.y*6.+sin(q.x*5.))+.17*sin(a.z*.81+a.x*.52);
      float s=theta*3.+wash+.49*sin(5.*theta+wash)+.64*cos(3.6*r);
      vec3 pigment=mix(upper115,edge115,.5+.48*sin(s));
      pigment=mix(pigment,vec3(.984,.766,.313),.69*pow(.5+.5*cos(s),2.));
      pigment=mix(pigment,vec3(.556,.463,.848),.5*pow(.5-.5*cos(s),3.));
      tint=mix(pigment,vec3(1.,.936,.81),.16+.43*pow(.5+.5*cos(s*2.+wash),2.));
     }
    #endif
    float occlusion=micro.b/.843;
    if(zone==6){
     float ankle=smoothstep(37.,72.,a.y);
     // Blend out the woven texture at the calf and match the skin tint.
     micro=mix(micro,vec4(.5,.5,.84,.82),ankle);
     occlusion=mix(occlusion*(.84+.16*smoothstep(21.,66.,a.y)),.86,ankle);
    }
    diffuseColor.rgb=tint*(info115.z*occlusion);
  `).replace('#include <roughnessmap_fragment>',`
    float roughnessFactor=zone==5||zone==10?.34:micro.a;
  `).replace('#include <metalnessmap_fragment>','float metalnessFactor=zone==5||zone==10?.62:0.;')
    .replace('#include <normal_fragment_maps>',`
     vec3 dp1=dFdx(-vViewPosition),dp2=dFdy(-vViewPosition);
     vec3 B1=cross(dp2,normal),B2=cross(normal,dp1);
     vec3 U=B1*dx119.x+B2*dy119.x,V=B1*dx119.y+B2*dy119.y;
     float inv=inversesqrt(max(1e-20,max(dot(U,U),dot(V,V))));
     normal=normalize(normal+.68*inv*(U*(micro.r-.5)+V*(micro.g-.5)));
    `)

 };
 const mesh=new T.Mesh(data.g,mat);mesh.name=p.sku;mesh.userData.item34={...p,...row};
 mesh.frustumCulled=!pose;return mesh
}
export function display115(row,far=false){
 const p=lasts115.get(row.sku);
 return pair115(draft115(p,false,far,null,true),row)
}
