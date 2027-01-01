// Measurements in metres in the course frame. x advances from start to cup.
export const center=[-78,32], level=.078, r=.021335, cup=.054, mass=.04593, G=9.80665;
export const cap=(x,a=0,b=1)=>Math.max(a,Math.min(x,b)), mix=(a,b,t)=>a+(b-a)*t;
export const greens=[];
export function lane(id,name,par,X,Z,angle,run,points,opt={}){
 const a=angle*Math.PI/180, c=Math.cos(a),s=Math.sin(a);
 function profile(x,k){
  let t=cap(x/run)*(points.length-1),i=Math.min(points.length-2,Math.floor(t)),u=t-i;
  const read=j=>points[cap(j,0,points.length-1)][k], p=read(i),q=read(i+1),m=(q-read(i-1))/2,n=(read(i+2)-p)/2;
  return mix(p,q,u*u*(3-2*u))+u*(1-u)*(m*(1-u)-n*u)
 }
 const line=x=>profile(x,0),width=x=>profile(x,1);
 const toe=width(0),heel=width(run);
 const edge=x=>x<0?Math.sqrt(Math.max(0,toe*toe-x*x)):x>run?Math.sqrt(Math.max(0,heel*heel-(x-run)**2)):width(x);
 const enclose=(x,z)=>x> -toe&&x<run+heel&&Math.abs(z-line(x))<edge(x);
 const pos=(x,z,y=0)=>[X+(x-run/2)*c-z*s,level+y,Z+z*c+(x-run/2)*s];
 const inv=(u,v)=>[(u-X)*c+(v-Z)*s+run/2,(v-Z)*c-(u-X)*s];
 const world=(x,z,h=0)=>{const [u,y,v]=pos(x,z,h);return [center[0]+v,y,center[1]-u]};
 const floor=opt.floor||(()=>0),bounds=[];
 function wall(ax,az,bx,bz,kind='stone',height=.095){
  const dx=bx-ax,dz=bz-az,len=Math.hypot(dx,dz);
  if(len>.00001)bounds.push({ax,az,bx,bz,dx,dz,inv:1/(len*len),kind,height})
 }
 let ring=[];for(let i=0;i<=44;i++){const x=i*run/44;ring.push([x,line(x)-width(x)])}
 for(let i=1;i<24;i++){const b=Math.PI*(i/24-.5);ring.push([run+heel*Math.cos(b),line(run)+heel*Math.sin(b)])}
 for(let i=44;i>=0;i--){const x=i*run/44;ring.push([x,line(x)+width(x)])}
 for(let i=1;i<24;i++){const b=Math.PI*(i/24+.5);ring.push([toe*Math.cos(b),line(0)+toe*Math.sin(b)])}
 ring.forEach(([x,z],i)=>wall(x,z,...ring[(i+1)%ring.length],opt.rail||'stone'))
 const railCount=bounds.length;
 for(let b of opt.walls||[])wall(...b);
 const bins=new Map;
 for(let b of bounds)for(let i=Math.floor((Math.min(b.ax,b.bx)-.06)*2);i<=Math.floor((Math.max(b.ax,b.bx)+.06)*2);i++){
  if(!bins.has(i))bins.set(i,[]);bins.get(i).push(b)
 }
 const h={id,name,par,X,Z,a,run,line,width,edge,toe,heel,enclose,pos,world,inv,floor,ring,bins,bounds,railCount,start:[0,line(0)],end:[run,line(run)],...opt};
 greens[id-1]=h;return h
}
export const opening=lane(1,'First Tide',2,-15.5,12,-25,6.15,[[.3,.89],[.15,.74],[-.22,.83],[-.40,.76],[-.23,.98],[0,1.03]],{floor:(x,z)=>.04*Math.exp(-((x-3.1)**2/1.1+(z-.4)**2/1.2)),hint:'Follow the low left shoulder or cut across the rise.'});
