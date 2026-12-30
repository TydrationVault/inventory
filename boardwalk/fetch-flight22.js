import {ball23} from './grip23.js';
// The marker is the first impact. Use the same launch solution for drawing
// and flight, then integrate spin, gravity, friction and ground rebounds in
// fixed time steps. This is visual only. Rewards remain server checked.
import * as T from './three.js?v=18a1fb25';
const g=9.81,hz=120,tau=Math.PI*2;
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
export function arc22(from,to,duration,u,out){
 out.lerpVectors(from,to,u);
 out.y+=.5*g*duration*duration*u*(1-u);
 return out
}
export function target22(m,range,valid,sku,room){
 const radius=sku==='chew'?.053:sku==='rope'?.034:ball23;
 // Aim down the visible lane. Only redirect a blocked throw when there
 // is insufficient room to lob it ahead of the thrower.
 let chosen={x:m.x,y:m.y,z:m.z},best=-1;
 for(const offset of [0,.36,-.36,.7,-.7,1.21,-1.21,1.79,-1.79,2.48,-2.48,Math.PI]){
  const heading=m.yaw+offset,s=Math.sin(heading),c=Math.cos(heading),weight=1+Math.abs(offset);
  if(best>=range/weight||best>=1.35)break;
  let y=m.y;
  const steps=Math.max(1,Math.ceil(range/.075));
  for(let j=1;j<=steps;j++){
   const d=range*j/steps,x=m.x+d*s,z=m.z-d*c,f=valid(x,z,y);
   if(!f||Math.abs(f[0]-y)>.23)break;
   y=f[0];
   if(d/weight>best){best=d/weight;chosen={x,y,z}}
  }
 }
 const distance=Math.hypot(chosen.x-m.x,chosen.z-m.z);
 const duration=clamp(.54+.074*distance,.6,room?.75:1.09);
 return {impact:chosen,radius,duration,target:new T.Vector3(chosen.x,chosen.y+radius,chosen.z)}
}
export function bounce22(f,valid,sku){
 const {target,impact,duration,from,radius}=f;
 const dx=target.x-from.x,dz=target.z-from.z,d=Math.max(.001,Math.hypot(dx,dz));
 const nx=dx/d,nz=dz/d,tennis=sku==='tennis';
 const samples=f.samples=[{x:target.x,y:target.y,z:target.z,spin:0}];
 let y=target.y,vy=(target.y-from.y)/duration-.5*g*duration;
 let v=Math.min(d/duration,4.55),run=0,floor=impact.y,rolling=false,spin=0,bounces=0;
 for(let step=1;step<=hz*2.3;step++){
  const dx=v/hz,next=run+dx;
  let x=target.x+nx*next,z=target.z+nz*next;
  const tile=valid(x,z,floor);
  if(!tile||Math.abs(tile[0]-floor)>.205){
   // Glance back off a curb or rail instead of rolling through it.
   v*=-.28;
   x=target.x+nx*run;z=target.z+nz*run
  }else run=next;
  const surface=tile?.[1],soft=surface==='sand'||surface==='grass';
  const y0=floor;
  if(tile&&Math.abs(tile[0]-floor)<=.205)floor=tile[0];
  if(rolling&&floor<y0-.03)rolling=false;
  if(rolling){
   const slope=clamp((floor-y0)/(Math.abs(dx)||1),-.35,.35);
   const drag=(soft?5.2:tennis?2.85:4.6)+g*slope;
   v=Math.sign(v)*Math.max(0,Math.abs(v)-drag/hz);
   y=floor+radius
  }else{
   vy-=g/hz;y+=vy/hz;
   if(y<=floor+radius){
    y=floor+radius;
    if(vy<0){
     bounces++;vy=-vy*(tennis?(soft?.37:.56):sku==='chew'?.32:.19);
     v*=tennis?(soft?.36:bounces===1?.44:.9):.47;
     rolling=vy<.58||bounces>5;
     if(rolling)vy=0
    }
   }
  }
  spin+=(rolling?v/radius:v*2.95)/hz;
  samples.push({x,y,z,spin});
  if(rolling&&Math.abs(v)<.012)break
 }
 const last=samples.at(-1);
 f.landing={x:last.x,y:floor,z:last.z};f.bounces=bounces;
 f.heading=Math.atan2(nx,nz);f.travel=f.duration+(samples.length-1)/hz
}
export function fly22(f,age,toy){
 const t=Math.max(0,age-f.release);
 if(t<=f.duration){
  const u=t/f.duration;
  arc22(f.from,f.target,f.duration,u,toy.position);
  toy.rotation.set(15*t,f.heading,.4*Math.sin(t*12),'YXZ')
 }else{
  const u=Math.min((t-f.duration)*hz,f.samples.length-1),i=Math.floor(u),a=f.samples[i],b=f.samples[i+1]||a;
  toy.position.lerpVectors(a,b,u-i);
  const spin=a.spin+(b.spin-a.spin)*(u-i);
  toy.rotation.set(15*f.duration+spin,f.heading,0,'YXZ')
 }
}
export function guide22(scene){
 const root=new T.Group();root.name='Fetch landing guide';scene.add(root);
 const ring=new T.Group();root.add(ring);
 const point=new T.Vector3(),tangent=new T.Vector3(),side=new T.Vector3(),up=new T.Vector3();
 const mat=(color,opacity=1)=>new T.MeshBasicMaterial({color,opacity,transparent:true,depthWrite:false,toneMapped:false,side:T.DoubleSide});
 const count=48,n=6;
 function tube(radius,color,opacity){
  const geo=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array((count+1)*n*3),3),index=[];
  geo.setAttribute('position',pos);
  for(let i=0;i<count;i++)for(let j=0;j<n;j++){
   const a=i*n+j,b=i*n+(j+1)%n;
   index.push(a,b,a+n,b,b+n,a+n)
  }
  geo.setIndex(index);const line=new T.Mesh(geo,mat(color,opacity));line.frustumCulled=false;
  root.add(line);return {pos,radius}
 }
 const beams=[tube(.037,0x0070ff,.44),tube(.021,0x189fff,1),tube(.012,0x71ecff,1)];
 function circle(inner,outer,color,opacity){
  const geo=new T.BufferGeometry(),points=[],idx=[];
  for(let i=0;i<52;i++){
   const a=tau*i/52,s=Math.sin(a),c=Math.cos(a),j=2*i,k=(j+2)%104;
   points.push(s*inner,c*inner,0,s*outer,c*outer,0);
   idx.push(j,k,j+1,j+1,k,k+1)
  }
  geo.setAttribute('position',new T.BufferAttribute(new Float32Array(points),3));geo.setIndex(idx);
  const disc=new T.Mesh(geo,mat(color,opacity));
  disc.rotation.x=-Math.PI/2;ring.add(disc);return disc
 }
 circle(0,.42,0x006fff,.27);circle(.32,.405,0x1290ff,.97);
 circle(.294,.316,0xc4ffff,1);circle(.0,.066,0xbfffff,1);
 const wave=circle(.405,.446,0x69e7ff,.95);
 return {
  tick(f,from,t){
   const {target,duration}=f;
   side.set(target.z-from.z,0,from.x-target.x).normalize();
   if(side.lengthSq()<.5)side.set(1,0,0);
   for(let i=0;i<=count;i++){
    const u=i/count;
    arc22(from,target,duration,u,point);
    tangent.subVectors(target,from);tangent.y+=g*duration*duration*(.5-u);
    up.crossVectors(side,tangent).normalize();
    for(let j=0;j<n;j++){
     const a=tau*j/n,s=Math.sin(a),c=Math.cos(a);
     for(const {pos,radius:r} of beams)
      pos.setXYZ(i*n+j,point.x+r*(s*side.x+c*up.x),point.y+r*c*up.y,point.z+r*(s*side.z+c*up.z))
    }
   }
   for(const beam of beams)beam.pos.needsUpdate=true;
   ring.position.set(target.x,f.impact.y+.026,target.z);
   const u=t*1.35%1;wave.scale.setScalar(1+u*.4);wave.material.opacity=1-u
  },
  dispose(){root.removeFromParent();root.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})}
 }
}
