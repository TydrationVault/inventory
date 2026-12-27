// Local player first, for both halves of a duel.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const smooth=x=>(x=clamp(x,0,1),x*x*(3-2*x));
const mix=(a,b,f)=>a+(b-a)*f;
export function ringside(v,asp,out,t,now=performance.now()){
 const [a,b]=v.actors;
 if(!a||!b)return 40*Math.PI/180;
 const sz=Math.max(a.size,b.size,.1),wide=smooth((asp-.6)/1.05);
 const end=v.finish5166,age=end?(now-end.start)/1000:0;
 const salute=end?smooth((age-.35)/.99):0;
 const settle=end?.panel?smooth((now-end.panel)/660):0;
 const motion=end?.still||v.calm5166;
 // Follow the local hero on both axes. Unwrap angles at the seam so a
 // circle strafe remains continuous. At contact keep the last good heading.
 const dx=v.aim11?.x??(b.x-a.x),dz=v.aim11?.z??((b.z||0)-(a.z||0));
 const delta=(x,y)=>Math.atan2(Math.sin(x-y),Math.cos(x-y));
 const heading=Math.atan2(dx,-dz);
 const state=v.footCam??={turn:heading,time:now};
 const dt=clamp((now-state.time)*.001,0,.09);
 state.time=now;
 if(!end&&Math.hypot(dx,dz)>.04){
  const diff=delta(heading,state.turn);
  state.turn+=clamp(diff*(1-Math.exp(-dt*24)),-dt*9.6,dt*9.6)
 }
 const fov=mix(mix(58,53,wide),mix(44,34,wide),salute)*Math.PI/180;
 const th=Math.tan(fov*.5),fh=th*asp;
 const reach=1.075*Math.max(1.835,.407/fh);
 let theta=state.turn,r=reach*sz,p=a.x,q=a.z||0,lead=0;
 let height=1.16,above=reach*mix(.375,.408,wide);
 if(end){
  const winner=v.actors[end.win],side=end.side;
  const arc=motion?.5:smooth((age-.66)/2.96);
  if(state.final11!==end){
   state.final11=end;
   state.arc11=theta+delta(-side*.68,theta);
  }
  theta=mix(theta,state.arc11+side*.62*arc,salute);
  p=mix(p,winner.x,salute);q=mix(q,winner.z||0,salute);
  r=mix(r,sz*(Math.max(mix(.875,.839,wide),.545/asp)+mix(.152,.073,wide)*settle)/th,salute);
  height=mix(height,mix(.76,.635-.12*(1-wide),settle),salute);
  above=mix(above,.10+.29*settle,salute);
  lead=mix(lead,-Math.atan(.425*fh)*settle*wide,salute)
 }
 out[0]=p-r*Math.sin(theta);out[1]=(height+above)*sz;out[2]=q+r*Math.cos(theta);
 t[0]=out[0]+r*Math.sin(theta+lead);t[1]=height*sz;t[2]=out[2]-r*Math.cos(theta+lead);
 return fov
}

import * as T from './three.js?v=18a1fb25';
// Two cannons share one draw call. Compute a trajectory from the event
// clock so low frame rates don't change the landing time or pile up timers.
export function saluteRig(room){
 const rig=new T.Group();room.add(rig);
 const g=new T.BufferGeometry(),N=200;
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
 // Two rings on the canvas echo the hands lifting overhead. Each ring
 // shares a single mesh and replays from the result clock on the next win.
 const points=[];
 for(let n=0;n<96;n++){
  const A=2*Math.PI*n/96,B=2*Math.PI*(n+.96)/96;
  for(const [h,r] of [[A,.964],[B,1],[A,1],[A,.964],[B,.964],[B,1]])points.push(r*Math.cos(h),.013,r*Math.sin(h))
 }
 const trail=new T.BufferGeometry();
 trail.setAttribute('position',new T.BufferAttribute(new Float32Array(points),3));
 const halos=[0xffdf77,0x96efff].map(color=>{
  const m=new T.Mesh(trail,new T.MeshBasicMaterial({color,transparent:true,side:T.DoubleSide,depthWrite:false}));
  rig.add(m);return m
 });
 const files=Array.from({length:N},(_,i)=>{
  const col=[[1,.57,.08],[1,.92,.56],[.2,.85,1],[1,.72,.17],[1,.98,.9]][i%5];
  for(let j=0;j<6;j++)rgb.set(col,i*18+j*3);
  return [i%2?1:-1,(i%4<2?0:.76)+Math.random()*.32,.16+Math.random()*.95,2.4+Math.random()*.83,Math.random()*.85-.65,Math.random()*6.28]
 });
 return (v,scale,deck)=>{
  const f=v?.finish5166,a=f&&v.actors[f.win],t=f?(performance.now()-f.start)*.001-(f.cheerAt??1.2)+.05:0;
  rig.visible=!!a&&!f.still&&t>0&&t<3.3&&!f.panel;
  if(!rig.visible)return;
  rig.position.set(a.x*scale,deck+.03,(a.z||0)*scale);rig.scale.setScalar(a.size*scale);
  const k=smooth(t*3)*smooth((3.3-t)*2);
  pool.material.opacity=.21*k;pool.scale.setScalar(.79+.07*Math.sin(t*3));
  halos.forEach((m,i)=>{
   const q=clamp((t-.28-i*.74)/.85,0,1);
   m.scale.setScalar(.18+.81*(1-(1-q)**3));
   m.material.opacity=.87*smooth(q*7)*smooth(1-q)
  });
  for(const m of rays)m.material.opacity=.065*k;
  files.forEach(([s,delay,vx,vy,z,h],i)=>{
   const d=t-delay,y=d*(vy-1.48*d);
   if(d<0||y<.012){pts.fill(0,i*18,i*18+18);return}
   const x=s*(.71-d*vx)+.078*Math.sin(d*5+h),w=.012*Math.cos(d*8+h),l=.024;
   const c=Math.cos(d*6+h),sn=Math.sin(d*6+h);
   let o=i*18;
   for(const j of [0,1,2,2,1,3]){
    const u=(j&1?w:-w),v=(j&2?l:-l);
    pts[o++]=x+c*u-sn*v;pts[o++]=y+sn*u+c*v;pts[o++]=z+.14*Math.cos(2*d+h)
   }
  });pos.needsUpdate=true
 }
}
