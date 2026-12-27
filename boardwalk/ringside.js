// Local player first, for both halves of a duel.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const smooth=x=>(x=clamp(x,0,1),x*x*(3-2*x));
const mix=(a,b,f)=>a+(b-a)*f;
export function ringside(v,asp,out,t,now=performance.now()){
 const [a,b]=v.actors;
 if(!a||!b)return 40*Math.PI/180;
 const sz=Math.max(a.size,b.size,.1),span=b.x-a.x,wide=smooth((asp-.6)/1.05);
 const end=v.finish5166,age=end?(now-end.start)/1000:0;
 const salute=end?smooth((age-.45)/1.02):0;
 const settle=end?.panel?smooth((now-end.panel)/660):0;
 const motion=end?.still||v.calm5166;
 // A single elevated chase camera. Both combatants project onto the
 // same vertical line. Keep the lens and offset invariant through attacks,
 // jumps, corner pressure and changes of range. Flip only at a crossover.
 const state=v.footCam??={dir:Math.sign(span)||1};
 if(Math.abs(span)>.045)state.dir=Math.sign(span);
 const fov=mix(mix(58,53,wide),mix(44,34,wide),salute)*Math.PI/180;
 const th=Math.tan(fov*.5),fh=th*asp;
 const reach=Math.max(1.835,.407/fh);
 state.turn=state.dir*Math.PI/2;
 let theta=state.turn,r=reach*sz,p=a.x,lead=0;
 let height=1.16,above=reach*mix(.375,.408,wide);
 if(!end){
  out[0]=a.x-state.dir*r;out[1]=(height+above)*sz;out[2]=0;
  t[0]=a.x;t[1]=height*sz;t[2]=0;return fov
 }
 if(end){
  const winner=v.actors[end.win],side=end.side;
  const arc=motion?.5:smooth((age-.66)/2.96);
  theta=mix(theta,-side*mix(.68,.06,arc),salute);
  p=mix(p,winner.x,salute);
  r=mix(r,sz*(Math.max(mix(.888,.861,wide),.413/asp)+mix(.152,.073,wide)*settle)/th,salute);
  height=mix(height,mix(.798,.635-.12*(1-wide),settle),salute);
  above=mix(above,.10+.29*settle,salute);
  lead=mix(lead,-Math.atan(.425*fh)*settle*wide,salute)
 }
 out[0]=p-r*Math.sin(theta);out[1]=(height+above)*sz;out[2]=r*Math.cos(theta);
 t[0]=out[0]+r*Math.sin(theta+lead);t[1]=height*sz;t[2]=out[2]-r*Math.cos(theta+lead);
 return fov
}

import * as T from './three.js?v=18a1fb25';
// Two cannons share one draw call. Compute a trajectory from the event
// clock so low frame rates don't change the landing time or pile up timers.
export function saluteRig(room){
 const rig=new T.Group();room.add(rig);
 const g=new T.BufferGeometry(),N=148;
 const pts=new Float32Array(N*18),rgb=new Float32Array(N*18);
 const foil=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
 rig.add(foil);
 const pos=new T.BufferAttribute(pts,3);g.setAttribute('position',pos);g.setAttribute('color',new T.BufferAttribute(rgb,3));
 foil.frustumCulled=false;
 const pool=new T.Mesh(new T.CircleGeometry(.86,64),new T.MeshBasicMaterial({color:0xffdf82,transparent:true,depthWrite:false}));
 pool.rotation.x=-Math.PI/2;pool.position.y=.008;rig.add(pool);
 const rays=[];
 for(const s of [-1,1]){
  const b=new T.BufferGeometry(),p=[];
  for(let j=0;j<28;j++){
   const pt=(i,r,y)=>[Math.sin(i*Math.PI/14)*r+s*y*.48,y,Math.cos(i*Math.PI/14)*r-y*.23];
   p.push(...pt(j,.83,0),...pt(j+1,.83,0),...pt(j,.09,3.6),...pt(j,.09,3.6),...pt(j+1,.83,0),...pt(j+1,.09,3.6))
  }
  b.setAttribute('position',new T.BufferAttribute(new Float32Array(p),3));
  const m=new T.Mesh(b,new T.MeshBasicMaterial({color:s>0?0xffebba:0xbceaff,transparent:true,depthWrite:false,side:T.DoubleSide}));
  rig.add(m);rays.push(m);
 }
 const files=Array.from({length:N},(_,i)=>{
  const col=[[1,.57,.08],[1,.92,.56],[.2,.85,1],[1,.72,.17],[1,.98,.9]][i%5];
  for(let j=0;j<6;j++)rgb.set(col,i*18+j*3);
  return [i%2?1:-1,Math.random()*.56,.18+Math.random()*1.18,2.25+Math.random()*1.4,Math.random()*.85-.65,Math.random()*6.28]
 });
 return (v,scale,deck)=>{
  const f=v?.finish5166,a=f&&v.actors[f.win],t=f?(performance.now()-f.start)*.001-.87:0;
  rig.visible=!!a&&!f.still&&t>0&&t<3.3&&!f.panel;
  if(!rig.visible)return;
  rig.position.set(a.x*scale,deck+.03,0);rig.scale.setScalar(a.size*scale);
  const k=smooth(t*3)*smooth((3.3-t)*2);
  pool.material.opacity=.27*k;pool.scale.setScalar(.9+.13*Math.sin(t*3));
  for(const m of rays)m.material.opacity=.065*k;
  files.forEach(([s,delay,vx,vy,z,h],i)=>{
   const d=t-delay,y=d*(vy-1.48*d);
   if(d<0||y<.012){pts.fill(0,i*18,i*18+18);return}
   const x=s*(1.05-d*vx)+.065*Math.sin(d*6+h),w=.012*Math.cos(d*8+h),l=.023;
   const c=Math.cos(d*6+h),sn=Math.sin(d*6+h);
   let o=i*18;
   for(const j of [0,1,2,2,1,3]){
    const u=(j&1?w:-w),v=(j&2?l:-l);
    pts[o++]=x+c*u-sn*v;pts[o++]=y+sn*u+c*v;pts[o++]=z+.14*Math.cos(2*d+h)
   }
  });pos.needsUpdate=true
 }
}
