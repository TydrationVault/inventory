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
 const pair=display?66:120,N=far?36:64,steps=far?10:20,cloth=weights115[p.fabric34];
 const thick=trail?28:open?19:slip||deck?20:24;
 let side=0,sign=1;
 // Zone 0 upper, 1 trim, 2 outsole, 3 thread, 4 lining, 5 hardware,
 // 6 skin, 7 traction rubber, 8 undyed quarter insert.
 function vertex(pt,zone,grain,shade=1){
  const {x,y,z}=pt,id=pos.length/3,t=S(z,49,155),X=sign*(pair+x)*.001;
  pos.push(X,y*.001,(z+(display?sign*15:0))*.001);
  surface.push(zone,grain,shade,sign*(64+x));
  if(!display){
   ids.push(side,side+2,0,0);wt.push(1-t,t,0,0);
   if(y<25&&zone!==6)points[side].push({v:V(X,y*.001,z*.001),toe:t})
  }
  return id
 }
 function grid(m,n,fn,zone,g=cloth,shade=1,reverse=false){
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
  grid(far?Math.max(3,Math.ceil(m*.72)):m,far?4:6,(u,v,i,j)=>{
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
 function seam(path,count,zone=3){
  if(far)return;
  for(let i=0;i<count;i++){
   const a=path((i+.06)/count),b=path((i+.76)/count),v=b.clone().sub(a);
   const n=V(a.x,a.y*.54,a.z-54).normalize();
   const l=v.cross(n).normalize().multiplyScalar(.61);
   grid(1,2,(u,t)=>a.clone().lerp(b,u).addScaledVector(l,2*t-1).addScaledVector(n,t===.5?.5:0),zone,2)
  }
 }
 const lift=z=>.0023*max(z-131,0)**2+.003*max(-z-35,0)**2;
 function sole(a,r=1){
  const u=cos(a),v=sin(a),z=56+130*r*sp(u,.855)-3*r*v*S(u,.45,1);
  const width=(female?44:46)+10*S(z,42,132)-4*exp(-(((z-14)/31)**2))+(trail||is('retro')?4:open?0:2);
  return V(r*width*sp(v,.77)+3*S(z,0,65)-9*S(z,113,187),lift(z),z)
 }
 function rim(a,y,r){const v=sole(a,r);v.y+=y;return v}
 function bottom(){
  const flat=is('slide'),boot=is('chelsea','reef'),gum=slip||is('cork');
  // A low rolled toe, arch cutaway, contact rubber and compressed welt.
  const rows=[[0,0],[.85,0],[.958,.028],[.99,.105],[1,.22],[.987,.255],[1,.31],[1,.64],[.997,.77],[.985,.83],[.991,.88],[.978,.99],[.93,1.045],[.875,1],[.73,1],[0,1]];
  for(let i=1;i<rows.length;i++){
   const [r0,h0]=rows[i-1],[r1,h1]=rows[i];
   const gore=trail||boot;
   const zone=flat?2:i<=5?7:i===9&&!gum&&!gore?4:i>=13&&!open?4:2;
   grid(1,N,(u,v)=>{
    const d=sole(TAU*v,mix(r0,r1,u)),h=mix(h0,h1,u);
    d.y+=thick*h+(gore?6:2)*S(-d.z,-66,41)*h*(1-h)*4;
    return d
   },zone,i<6?9:slip?3:gum?10:flat?7:11,i===5?.55:i===9?.73:i===14?.77:1)
  }
  if(!far){
   // Tread channels and alternating lug shoulders sit above ground plane.
   if(trail||boot||is('sport'))for(let j=0;j<32;j++)grid(3,4,(u,v)=>{
    const a=(j+.14+.72*v+.16*u)*TAU/32;
    return rim(a,.55+6.8*u,.957+.064*sin(PI*u)**.4)
   },7,9);
   if(slip)for(let j=0;j<3;j++)bind(t=>rim(t*TAU,7+j*4.2,1.001),1.58,2,3,88);
   else if(is('canvas','high','retro','deck'))bind(t=>rim(t*TAU,thick*.72,1),.92,deck?1:4,11,76);
   if(open&&!flat)seam(t=>rim(t*TAU,thick*1.06,.92),94)
  }
 }
 // The upper rolls inwards from the outsole and opens around the ankle.
 // A flared, padded top edge encloses a separate dark counter and footbed.
 function shell(a,v,extra=0){
  const d=sole(a,.945),front=max(cos(a),0),s=sin(a),f=front**3;
  const H=({canvas:83,high:148,deck:78,reef:151,chelsea:164,aqua:88,trail:105,retro:102})[k]||78;
  const throat=slip?53:deck?53:high?38:47;
  const c=V((high?37:34)*sp(s,.91),H+(deck?4:high?3:11)*cos(2*a)+f*(rubber?0:8),-5+(cos(a)>0?throat:47)*cos(a));
  const t=min(v*2,1),h=max(0,2*v-1),toe=S(cos(a),.28,.93);
  const top=thick-2+lift(d.z),rise=slip?48:deck?50:trail?63:high?56:55;
  // Tangent-continuous toe spring through the vamp and curved lacing throat.
  const curve=(a,b,c,d,t)=>mix(mix(mix(a,b,t),mix(b,c,t),t),mix(mix(b,c,t),mix(c,d,t),t),t);
  const crown=rise+4,delta=c.y-crown;
  const z1=mix(d.z,c.z,.52),L=(d.z-c.z)*.31;
  const z=mix(mix(d.z,c.z,v**1.84),v<=.5?curve(d.z,d.z,z1+L,z1,t):curve(z1,z1-L,c.z+2,c.z,h),toe);
  const y=mix(mix(top,c.y,v**.86),v<=.5?curve(top,rise+3,crown-4,crown,t):curve(crown,crown+4,crown+delta*.62,c.y,h),toe);
  const x=mix(d.x,c.x,v**(toe+1.85))*(1+.038*sin(v*TAU));
  const normal=V(s,v*f*4+.22,cos(a)).normalize();
  return V(x,y,z).addScaledVector(normal,extra)
 }
 function closedUpper(){
  const zipper=is('reef'),boot=is('chelsea');
  const mat=is('aqua','trail')?4:cloth;
  grid(far?12:24,N,(v,u)=>shell(TAU*u,v),0,mat,(v,u)=>.7+.3*S(v,0,.32));
  grid(3,N,(v,u)=>{const c=shell(TAU*u,1);c.x*=.88-v*.2;c.z*=.90-v*.19;c.y=mix(c.y,thick,v);return c},4,2,.8,true);
  const collar=trail||is('retro')?6.5:slip?2.5:4.1;
  tape(t=>shell(TAU*t,1),collar,collar*.91,slip||deck||high?1:0,cloth,N);
  if(!far)seam(t=>shell(t*TAU,.914,1.2),54,boot?1:3);
  for(const s of [-1,1]){
   const patch=(t,v)=>shell(s*mix(2.53,PI,t),mix(.045,.93,v),1.5);
   grid(5,7,patch,trail||deck?1:0,cloth,.88);
   bind(t=>patch(0,t),1.15,trail?1:0);
   seam(t=>shell(s*2.6,.09+.79*t,2.4),10,boot?1:3);
   if(boot){
    const panel=(u,v)=>shell(s*(1.10+(.7+.27*u)*v+.18*(1-u)),.43+.56*u-.09*sin(PI*v)*(1-u),2);
    grid(12,10,panel,1,8);
    for(const end of [0,1])bind(t=>panel(t,end),1.5,0)
   }
   if(trail||is('retro','reef')){
    // Layered saddle, swept quarter and mud guard.
    for(const [a,b,z] of [[.52,1.49,1],[1.47,2.66,0]]){
     const cut=(u,v)=>shell(s*mix(a,b,u),.11+.11*sin(u*PI)+.52*v+.14*u*v,2);
     grid(12,8,cut,z,is('aqua')?6:cloth,z===0?.72:1);
     bind(t=>cut(t,1),1.18,z);
     seam(t=>shell(s*mix(a,b,t),.58+.11*sin(t*PI)+.14*t,2.75),12,zipper?0:3)
    }
    grid(8,9,(u,v)=>shell(s*(1.77+.26*u+.11*sin(v*PI)),.20+.56*v,3.2),is('retro')?8:1,8,1.06)
   }
  }
  if(boot||zipper||trail||is('retro')){
   const y=shell(PI,1).y;
   tape(t=>V(0,y-32+51*sin(t*PI*.78),-53-13*sin(t*PI)+6*t),8,2,1,8,15,V(0,0,-1));
   if(boot)tape(t=>V(0,shell(0,1).y-27+45*sin(t*PI*.82),35+13*sin(t*PI)-7*t),7,1.7,0,8,14,V(0,0,1))
  }
  if(zipper){
   const zip=t=>shell(1.9,.18+.84*t,3.3);
   tape(zip,5,1.7,4,1,18,V(1,0,0));
   if(!far)for(let j=0;j<29;j++)bind(t=>zip(j/29).add(V(1,0,6*t-3)),.85,5,1,2);
   bind(t=>zip(.965).add(V(4+2*sin(t*TAU),-10+10*cos(t*TAU),3*sin(t*TAU))),1.7,1,6,14)
  }
  if(slip||deck){
   const edge=t=>shell((2*t-1)*1.22,.46+.37*abs(t*2-1),2);
   bind(edge,slip?1.9:2.55,1,slip?3:1,46);
   seam(t=>shell((2*t-1)*1.22,.39+.37*abs(t*2-1),2.3),42);
   if(slip)for(const s of [-1,1])grid(6,7,(u,v)=>shell(s*(.98+.28*u*v),.62+v*.37,2.3),1,8)
  }
  if(boot||zipper||slip)return;
  if(trail||is('retro')){
   grid(8,22,(u,v)=>shell((v-.5)*1.90,.03+(.25+.1*abs(2*v-1))*u,1.45),is('trail')?1:0,5,.81);
   seam(t=>shell((t-.5)*1.90,.265+.1*abs(2*t-1),2.15),22,3)
  }
  if(is('high')){
   grid(9,22,(u,v)=>shell((v-.5)*1.31,.02+.37*u,1.4),1,11);
   bind(t=>shell((t-.5)*1.31,.39,1.7),1.75,1,11);
   const disc=(u,v)=>shell(1.97+u*.28*cos(TAU*v),.762+u*.09*sin(TAU*v),3.1);
   grid(4,22,disc,1,2);bind(t=>disc(1,t),1.1,3,2,22)
  }
  if(deck)for(const s of [-1,1]){
   bind(t=>shell(s*(1.05+2.08*t),.76+.025*sin(t*TAU*3),3),2.25,1,1,38);
   for(const a of [1.36,2.11,2.68])bind(t=>shell(s*(a+.064*cos(t*TAU)),.76+.084*sin(t*TAU),3),1.48,5,1,12)
  }
  laces()
 }
 function laces(){
  const rows=deck?3:high?8:is('retro')?6:5;
  function tongue(x,t,lift=0){
   return shell(x*(.46+.15*t),mix(deck?.78:.565,1.026,t),3+lift+3*(1-x*x))
  }
  grid(15,12,(u,v)=>tongue(v*2-1,u),deck?0:trail?1:0,cloth,.87);
  for(const s of [-1,1]){
   grid(14,4,(u,v)=>tongue(s*(.72+.43*v),u,3),deck?1:0,cloth);
   seam(t=>tongue(s*1.109,t,4),17)
  }
  const eye=(s,i,d=0)=>tongue(s*.84,(i+.58)/(rows+.2),d);
  const thread=deck?1:is('aqua')?4:3;
  for(let i=0;i<rows;i++)for(const s of [-1,1]){
   if(!far)bind(t=>tongue(s*(.85+.10*cos(t*TAU)),(i+.58+.19*sin(t*TAU))/(rows+.2),4.4),1.25,5,1,11);
   if(i===rows-1&&s===-1)continue;
   const start=eye(s,i,5),end=eye(-s,min(rows-1,i+1),5);
   const path=t=>{
    const q=tongue(s*(1-2*t)*.84,(i+.58+(i===rows-1?0:t))/(rows+.2),5+(s>0?4:2)*sin(PI*t));
    return q.lerp(start.clone().lerp(end,t),.29)
   };
   tape(path,deck?1.65:2.8,1.45,thread,deck?1:2,far?5:11,V(0,.73,.66))
  }
  if(!far)for(const s of [-1,1]){
   const anchor=eye(0,rows-1,9);
   bind(t=>anchor.clone().add(V(s*28*sin(t*PI),6*sin(t*TAU),7*sin(t*TAU)+6*sin(PI*t))),1.82,thread,2,21);
   bind(t=>anchor.clone().add(V(s*21*t,4*sin(t*PI)-9*t,19*t)),1.57,thread,2,11)
  }
 }
 // Camber sampled along the instep. A ribbon has a lined inner face,
 // turned edges and its own stitch rows. Width follows the forefoot.
 function arch(u,z,r=0){
  const a=PI*u,b=max(0,sin(a)),w=(female?39:41)+6.9*S(z,43,94);
  const h=(female?85:89)-.394*(z-40);
  return V(2.2-(w+5*b+r)*cos(a),16+pow(b,.64)*(h-16+r+3*cos(a)),z)
 }
 function strap(z,w,buckle=false,slide=false){
  const at=(u,v,r)=>arch(u,z+w*(2*v-1)-5*sin(PI*u),r);
  const sz=slide?6:4;
  grid(steps,9,(u,v)=>at(u,v,sz+(slide?2*sin(v*PI):0)),0,cloth);
  grid(steps,3,(u,v)=>at(u,v,0),0,cloth,.61,true);
  for(const e of [0,1]){
   grid(steps,2,(u,v)=>at(u,e,v*sz),0,cloth,.75);
   bind(t=>at(t,e,sz*.76),1.45,slide?1:0);
   if(!slide)seam(t=>at(t,e?.90:.10,sz+.54),26,k==='sport'?1:3)
  }
  if(slide){
   for(let i=-1;i<=1;i++)bind(t=>at(.26+t*.48,.5+.10*i+.052*sin(TAU*t),8),1.35,1,7,20);
   for(let i=0;i<5;i++)bind(t=>at(.79+.033*i,.18+.64*t,6.1),.74,0,7,8)
  }
  if(buckle){
   for(const e of [0,1]){
    bind(t=>at(.61+.15*e,-.04+1.08*t,7),2.1,1,1,12);
    bind(t=>at(.61+.15*t,e?1.04:-.04,7),2.1,1,1,8)
   }
   bind(t=>at(.61+.11*t,.5,7.9),1.7,1,1,6);
   if(!far)for(let i=0;i<3;i++)bind(t=>at(.41+i*.062+.007*cos(t*TAU),.5+.046*sin(t*TAU),4.2),.96,4,1,8)
  }
 }
 function openUpper(){
  if(is('thong')){
   const x=female?-17.6:-19.4;
   const post=t=>V(x-.3*t,16+45*t,142-t);
   bind(post,2.22,0,1,6);
   for(const s of [-1,1]){
    const path=t=>V(mix(x-.3,s*41+2,t)+s*12*sin(PI*t),61+(female?17:21)*sin(PI*t)**1.38-46*t**5,141-104*t);
    tape(path,8.7,3.4,0,1,steps,V(0,1,.2));
    for(const d of [-1,1])seam(t=>path(t).add(V(6.45*d,3.1,d*s*3)),21,1)
   }
   bind(t=>post(1).add(V(4*cos(TAU*t),3,4*sin(TAU*t))),1.55,1,1,14)
  }else if(is('slide'))strap(83,32,false,true);
  else if(is('cork')){strap(119,17,true);strap(60,18,true)}
  else if(is('sport')){
   strap(112,14,true);strap(51,13);
   for(const s of [-1,1]){
    const vel=t=>V(s*(35+4*sin(PI*t)),21+t*47,-19+51*t);
    tape(vel,10,2.6,1,8,13,V(s,0,0))
   }
   tape(t=>V(37*cos(PI*t),62-9*sin(PI*t),30-88*sin(PI*t)),3,12,0,8,28);
   tape(t=>V(0,91-16*t,36+62*t),6,2,1,8,10)
  }else{
   // Diagonal interlacing follows the vamp. Separate quarter straps
   // cross above the lining, with openings along both sides.
   const at=(u,z,d)=>arch(u,z,d+2.2*sin((z-50)*.33)*cos(u*PI*11));
   for(let i=0;i<11;i++){
    const surf=(u,v)=>at(u,46+9.4*i+v*7.9-9*sin(PI*u),4.3);
    grid(steps,3,surf,0,1,i%2?.86:1);
    for(const e of [0,1])bind(t=>surf(t,e),1.05,0,1)
   }
   for(let i=-4;i<=4;i++)grid(17,3,(u,v)=>at(.5+i*.084+.063*(v-.5)+.045*sin(PI*u),45+98*u,5.1+3*sin(u*10*PI+i*PI)),i%3?0:1,1);
   grid(9,26,(u,v)=>shell((v-.5)*1.69,u*.48,3),0,1);
   grid(10,23,(u,v)=>shell(PI+(v-.5)*2.52,.01+.96*u),0,1);
   bind(t=>shell(PI+(t-.5)*2.52,.97),2,1);
   for(const s of [-1,1])for(let i=0;i<3;i++)tape(t=>V(s*(42+3*sin(PI*t)),32+i*15+9*t,-26+82*t),5.5,1.94,i===1?1:0,1,13,V(s,0,0))
  }
 }
 for(side=0;side<2;side++){
  sign=side?-1:1;
  bottom();if(open)openUpper();else closedUpper()
 }
 if(foot){
  const start=pos.length/3;
  for(let i=0;i<foot.pos.length;i+=3){
   let [x,y,z]=foot.pos.slice(i,i+3).map(v=>v*1000);side=+(x<0);sign=side?-1:1;
   x=abs(x)-120;
   // Splay only the gap between digits one and two. The narrow leather
   // thong fits through that gap before either toe is flexed.
   const mid=female?-17.6:-19.4;
   if(k==='thong'){
    const offset=x-mid;
    x+=Math.sign(offset)*4.15*S(z,129,138)*(1-S(abs(offset),5,18))
   }
   if(k==='braid'){z-=12*S(z,103,173);y-=6*S(z,98,144)*S(y,22,44)}
   // Feather the arch into the fitted ankle inside the retained calf.
   const join=S(y,64,102);x*=1-.31*join;z*=1-.26*join;
   if(k==='thong')y-=2.6*S(z,80,120)*S(y,23,50);
   x*=1-.062*S(z,57,89)*(1-S(z,116,133));
   y=max(y,18.9+lift(z));
   vertex(V(x,y,z),6,0,.94)
  }
  for(const i of foot.ix)faces.push(start+i)
 }
 const g=new T.BufferGeometry();
 for(const [name,data,n] of [['position',pos,3],['zone115',surface,4],['ids',ids,4],['weights',wt,4]])if(data.length)g.setAttribute(name,new T.Float32BufferAttribute(data,n));
 g.setIndex(faces);g.computeVertexNormals();
 return {g,item34:p,points,users:0}
}
const pigment=(v,d)=>new T.Color(/^#[0-9a-f]{6}$/i.test(v)?v:d);
export function pair115(data,row,pose=''){
 const p=data.item34;
 const mat=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.79});
 const u=mat.uniforms={
  upper115:{value:pigment(row.color,p.color)},edge115:{value:pigment(row.trim115,p.trim115)},
  sole115:{value:pigment(row.sole115,p.sole115)},accent:{value:V(.87,.68,.5)},
  bones:{value:new Float32Array(336)},time516:{value:new Float32Array(4)},event516:{value:new Float32Array(4)}
 };
 if(pose){mat.defines.FLEX=1;mat.defaultAttributeValues={motion516:[0,0,0,0]}}
 if(p.last115==='spiral')mat.defines.TIEDYE115=1;
 if(p.last115==='slide')mat.defines.WAVE115=1;
 mat.customProgramCacheKey=()=>pose?'coast115-fit':'coast115-show';
 mat.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,u);
  shader.vertexShader=pose+`
   attribute vec4 zone115;
   varying vec3 place115,info115;varying float right115;
  `+shader.vertexShader.replace('#include <beginnormal_vertex>',`
    place115=vec3(abs(zone115.w)-64.,position.y*1000.,position.z*1000.);
    info115=zone115.xyz;right115=sign(zone115.w);
    #ifndef FLEX
     place115.z-=right115*15.;
    #endif
    `+(pose?'vec3 pin115,objectNormal;coastalPose(pin115,objectNormal);':'#include <beginnormal_vertex>'));
  if(pose)shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','vec3 transformed=pin115;');
  shader.fragmentShader=`
   uniform vec3 upper115,edge115,sole115,accent;
   varying vec3 place115,info115;varying float right115;
   float grain115(vec2 v){
    vec3 h=fract(v.xyx*vec3(.1031,.1030,.0973));h+=dot(h,h.yzx+33.33);
    return fract((h.x+h.y)*h.z);
   }
  `+shader.fragmentShader.replace('#include <color_fragment>',`
    int zone=int(info115.x+.5),fabric=int(info115.y+.5);
    vec3 a=place115;
    vec3 tint=zone==0?upper115:zone==1?edge115:zone==2?sole115:zone==3?vec3(.98,.903,.72):
      zone==4?vec3(.035,.029,.026):zone==5?vec3(.81,.63,.407):
      zone==6?sRGBTransferEOTF(vec4(accent,1.)).rgb:zone==7?sole115*.15:vec3(.86,.75,.53);
    #ifdef WAVE115
     if(right115<0. && zone==0)tint=edge115;
     if(right115<0. && zone==2)tint=mix(edge115,sole115,.08);
     if(right115<0. && zone==1)tint=upper115;
    #endif
    vec2 st=vec2(a.x+.89*a.z,a.y+.19*a.z-.2*a.x);
    float scale=max(fwidth(st.x),fwidth(st.y));
    float near115=1.-smoothstep(.38,1.9,scale);
    float noise115=grain115(floor(st*2.))-.5;
    float relief=0.;
    if(fabric==1||fabric==5||fabric==6)relief=noise115*(fabric==5?.35:.16);
    if(fabric==2||fabric==8)relief=.14*sin(st.x*6.3)*cos(st.y*5.5)+noise115*.18;
    if(fabric==3)relief=.23*sin(st.y*3.4+sin(st.x*1.8))+.1*cos(st.x*3.4)+noise115*.29;
    if(fabric==4)relief=-.61*smoothstep(.22,.86,cos(2.2*st.x)*cos(2.77*st.y));
    if(fabric==10)relief=.46*noise115+.22*(grain115(floor(st*.65))-.5);
    if(fabric==9)relief=-.5*smoothstep(.48,.75,cos(a.z*1.07+.25*abs(a.x)));
    #ifdef TIEDYE115
     if(zone==0){
      vec2 q=(a.xz+vec2(3.,-116.))*.032;q.x+=sign(a.x)*max(0.,55.-a.y)*.023;
      float r=length(q),theta=atan(q.y,q.x);
      float spin=theta*2.+r*3.9+.21*sin(16.*r+3.*theta)+.11*sin(a.x*.87+a.z*.51)+.29*noise115*near115;
      float ridge=pow(abs(cos(spin*1.5)),5.);
      vec3 dye=mix(tint,edge115,.5-.5*cos(spin));
      dye=mix(dye,vec3(1.,.69,.16),.75*pow(.5+.5*sin(spin),4.));
      tint=mix(dye,vec3(1.,.965,.91),.1+.78*ridge);
     }
    #endif
    diffuseColor.rgb=tint*info115.z*(1.+near115*relief);
  `).replace('#include <roughnessmap_fragment>',`
    float roughnessFactor=zone==5?.28:fabric==1?.51:fabric==7?.68:fabric==5?.95:.83;
  `).replace('#include <metalnessmap_fragment>','float metalnessFactor=zone==5?.76:0.;')
 };
 const mesh=new T.Mesh(data.g,mat);mesh.name=p.sku;mesh.userData.item34={...p,...row};
 mesh.frustumCulled=!pose;return mesh
}
export function display115(row,far=false){
 const p=lasts115.get(row.sku);
 return pair115(draft115(p,false,far,null,true),row)
}
