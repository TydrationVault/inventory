// Measurements in metres in the course frame. x advances from start to cup.
export const center=[82,-72.5], level=.078, r=.021335, cup=.054, mass=.04593, G=9.80665;
export const cap=(x,a=0,b=1)=>Math.max(a,Math.min(x,b)), mix=(a,b,t)=>a+(b-a)*t;
export const greens=[];
export function lane(id,name,par,X,Z,angle,run,points,opt={}){
 const tier=id>9?3.24:0;
 const a=angle*Math.PI/180, c=Math.cos(a),s=Math.sin(a);
 function profile(x,k){
  let t=cap(x/run)*(points.length-1),i=Math.min(points.length-2,Math.floor(t)),u=t-i;
  const read=j=>points[cap(j,0,points.length-1)][k], p=read(i),q=read(i+1),m=(q-read(i-1))/2,n=(read(i+2)-p)/2;
  return mix(p,q,u*u*(3-2*u))+u*(1-u)*(m*(1-u)-n*u)
 }
 const line=x=>profile(x,0),width=x=>profile(x,1);
 const toe=width(0),heel=width(run),apron=opt.apron??Math.min(1.05,toe);
 const edge=x=>x<0?toe:x>run?Math.sqrt(Math.max(0,heel*heel-(x-run)**2)):width(x);
 const enclose=(x,z)=>x> -apron&&x<run+heel&&Math.abs(z-line(x))<edge(x);
 const pos=(x,z,y=0)=>[X+(x-run/2)*c-z*s,tier+level+y,Z+z*c+(x-run/2)*s];
 const inv=(u,v)=>[(u-X)*c+(v-Z)*s+run/2,(v-Z)*c-(u-X)*s];
 const world=(x,z,h=0)=>{const [u,y,v]=pos(x,z,h);return [center[0]+v,y,center[1]-u]};
 // The foundation is level from the apron through the cup. Only these
 // full-width transitions change it. Both ends have a horizontal tangent.
 // All distances are local to the lane, never sampled from the landscape.
 const bounds=[],ramps=opt.ramps||[];
 const floor=ramps.length?x=>{
  let y=0;
  for(const [begin,end,rise] of ramps){
   if(x<=begin)break;
   if(x>=end)y+=rise;
   else{const t=(x-begin)/(end-begin);y+=rise*t*t*(3-2*t);break}
  }
  return y
 }:()=>0;
 function wall(ax,az,bx,bz,kind='stone',height=.095){
  const dx=bx-ax,dz=bz-az,len=Math.hypot(dx,dz);
  if(len>.00001)bounds.push({ax,az,bx,bz,dx,dz,inv:1/(len*len),kind,height})
 }
 let ring=[];for(let i=0;i<=88;i++){const x=i*run/88;ring.push([x,line(x)-width(x)])}
 for(let i=1;i<36;i++){const b=Math.PI*(i/36-.5);ring.push([run+heel*Math.cos(b),line(run)+heel*Math.sin(b)])}
 for(let i=88;i>=0;i--){const x=i*run/88;ring.push([x,line(x)+width(x)])}
 // Open polyline, ending at the two shoulders. The apron has no rebound surface.
 ring.unshift([-.105,line(0)-toe]);ring.push([-.105,line(0)+toe]);
 for(let j=1;j<ring.length;j++)wall(...ring[j-1],...ring[j],opt.rail||'stone')
 const railCount=bounds.length;
 for(let b of opt.walls||[])wall(...b);
 for(const edge of opt.hull?.edges||[])wall(...edge);
 if(opt.loop){
  // One set of points drives the kerbs, the backstops and the collision bins.
  const track=opt.loop,{x,offset,half,neck,wing}=track
  track.wings=[]
  track.center=q=>-offset*Math.cos(q*.5)
  for(const side of [-1,1])for(const edge of [-1,1]){
   const z=side*offset+edge*half,path=[]
   for(let i=0;i<=20;i++){
    const t=i/20,xx=x+side*(neck+wing*t*t*(2-t))
    const zz=mix(z,line(xx)+edge*(width(xx)+.009),t)
    path.push([xx,zz])
    if(i)wall(...path[i-1],xx,zz,'wood',.135)
   }
   wall(x,z,...path[0],'metal',.086)
   track.wings.push({side,edge,z,path})
  }
 }
 // Bunker outlines and wear strips are fractions of the measured cross-section.
 // The rendered seams and the contact solver share these same boundaries.
 const patches=({
  1:[['rough',2.8,4.1,.67,1]], 3:[['stone',2.91,4.09,-1,1]],
  4:[['sand',2.43,3.84,-1,-.26],['rough',6.32,7.8,.48,1]],
  5:[['wood',4.04,6.41,-1,1]],6:[['wood',3.12,4.83,-1,1],['rough',5.01,6.11,-1,-.5]],
  7:[['rough',4.1,6.22,-1,-.59]],8:[['stone',4,6.88,-1,1]],
  9:[['sand',2.82,4.45,.3,1],['wood',4.94,6.21,-1,1]],
  10:[['rough',3.36,5.6,-1,-.36]],11:[['stone',1.3,3.44,-1,1]],
  12:[['sand',5.36,7.32,-1,-.51],['stone',3.02,4.66,-1,1]],
  13:[['stone',2,4.16,-1,1]],14:[['rough',3.12,6.54,-1,-.49]],
  15:[['wood',2.6,4.09,-1,1]],16:[['wood',2.44,8.12,-1,1]],
  17:[['sand',7.24,8.84,.34,1],['wood',3.28,4.47,-1,1]],
  18:[['stone',3.71,5.96,-1,1],['rough',7.05,9.19,-1,-.53]]
 })[id]||[];
 if(opt.spill)patches.push(["pool",opt.spill,run+heel,-1,1]);
 const materialAt=(x,z)=>{
  for(const [name,a,b,lo,hi] of patches)if(x>=a&&x<b){
    const fraction=(z-line(x))/width(x)
    if(fraction>=lo&&fraction<=hi)return name
  }
  return 'turf'
 }
 const bins=new Map;
 for(let b of bounds)for(let i=Math.floor((Math.min(b.ax,b.bx)-.06)*2);i<=Math.floor((Math.max(b.ax,b.bx)+.06)*2);i++){
  if(!bins.has(i))bins.set(i,[]);bins.get(i).push(b)
 }
 const h={id,name,par,tier,X,Z,a,run,patches,materialAt,line,width,edge,toe,heel,apron,enclose,pos,world,inv,ring,bins,bounds,railCount,start:[0,line(0)],end:[run,line(run)],...opt,ramps,floor};
 greens[id-1]=h;return h
}

// A level opening putt with an offset cup.
export const opening=lane(1,'First Tide',2,-30.1,-21.8,-25,9.95,[[.49,1.15],[.38,1.16],[-.04,1.32],[-.47,1.22],[-.6,1.19],[-.55,1.25],[-.36,1.21]]);
