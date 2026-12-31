// All dimensions are in the characters' unscaled GLB bind frame.
function smooth(x,a,b){
 const t=Math.max(0,Math.min(1,(x-a)/(b-a)));
 return t*t*(3-2*t)
}
function arc(x,a,b,c){return smooth(x,a,b)*smooth(x,c,b)}
const types=['attached','detached','rounded','pointed'];
export const earType733=v=>types.includes(v)?v:'default';
export function earFields733(spec){
 const n=k=>Math.max(-100,Math.min(100,Math.round(+spec[k]||0)))/100;
 const type=earType733(spec.earType),size=n('earSize'),height=n('earHeight'),angle=n('earAngle'),extent=n('earProjection');
 const total=Math.abs(size)+Math.abs(height)+Math.abs(angle)+Math.abs(extent);
 if(!total&&type==='default')return null;
 const gain=1/(1+.19*Math.max(0,total-1)+(type==='default'?0:.14));
 return {size,height,angle,extent,type,gain,key:[type,size,height,angle,extent].join(':')}
}
// Keep the original hoop connected to the lobe. Sweep only the curl
// immediately over the upper helix on a pointed ear.
export function shapeEar733(q,f,p,side,x,y,z,insert=false){
 if(f?x<=50||y<1428||y>1648||z< -143||z>129:x<=49||y<1562||y>1704||z< -92||z>38)return;
 const {size,height,angle,extent,type,gain}=p;
 if(f&&!insert&&type!=='default'){
  const mask=smooth(y,1457,1518)*smooth(y,1629,1544)*smooth(z,-129,-14)*smooth(z,104,52)*smooth(x,83,108);
  const over=smooth(y,1516,1544)*smooth(y,1631,1561)*smooth(z,-63,23)*smooth(z,109,48)*smooth(x,65,96);
  const dip=smooth(x,65,81)*smooth(x,106,93)*smooth(y,1500,1517)*smooth(y,1570,1550)*smooth(z,-32,-7)*smooth(z,32,8);
  const lift=type==='pointed'&&side>0?smooth(y,1518,1544)*smooth(y,1630,1570)*smooth(z,-57,0)*smooth(z,108,49)*smooth(x,84,108):0;
  const tuck=type==='pointed'&&side>0?smooth(y,1432,1514)*smooth(y,1647,1557)*smooth(z,-142,0)*smooth(z,128,52)*smooth(x,76,125):0;
  const dx=-dip*6.6,dy=over*3.84+lift*14.5,dz=-(side>0?7.68:4.8)*mask-tuck*32;
  x+=dx;y+=dy;z+=dz;
  q.x+=side*.001*dx;q.y+=.001*dy;q.z+=.001*dz
 }
 y-=f?1527:1633;z-=f?3:-23;
 if(f&&insert&&type==='pointed'){
  const tip=smooth(x,75,99)*arc(y,-7,18,34)*smooth(z,-33,-9)*smooth(z,20,-3);
  x+=24*tip;z+=9.6*tip;
  q.x+=side*.024*tip;q.z+=.0096*tip
 }
 const m=smooth(x,f?54:50,f?79:76)*smooth(y,f?-98:-70,f?-58:-34)*smooth(y,f?74:70,f?29:31)*smooth(z,-68,-21)*smooth(z,60,f?16:17);
 if(!m)return;
 const lobe=smooth(y,5,f?-23:-27);
 const Y=Math.max(f?-19:-27,y)-(f?2:0)*lobe;
 const Z=z*(1-.87*lobe)+(f?8:13)*lobe;
 const turn=angle*(f?.184:.218);
 const rotate=(f?.144:.072)*angle;
 let dx=(.17*size*(x-(f?68:66))+(f?7:8.5)*extent-rotate*Y)*gain;
 let dy=((f?.229:.208)*size*Y+8.2*height-Z*turn+rotate*Math.max(-6,Math.min(f?27:20,x-(f?75:69))))*gain;
 let dz=(.188*size*Z+turn*Y-1.3*extent)*gain;
 if(type==='pointed'){
  if(!f){
   const tip=smooth(x,71,90)*smooth(y,-2,27)*smooth(z,-72,-20)*smooth(z,15,-8);
   dx+=(12.1-1.8*smooth(y,30,52))*tip;dy+=6.8*tip;dz-=6.2*tip
  }
 }else if(type==='rounded'){
  const mid=arc(y,-27,3,30);
  dx+=2.7*mid;dy-=5.6*smooth(y,-10,29);dz+=mid*(4.3*smooth(z,-1,20)-4.6*smooth(z,11,-10))
 }else if(type==='attached'){
  dx-=3.1*lobe;dy+=4.8*lobe;dz+=3.9*lobe
 }else if(type==='detached'){
  dx+=4*lobe;dy-=5.3*lobe;dz-=3.4*lobe
 }
 q.x+=side*m*.001*dx;q.y+=m*.001*dy;q.z+=m*.001*dz
}
