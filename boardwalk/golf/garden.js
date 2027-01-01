import {group,badge,mesh,mat,surface,contour,beam,sweep,panel,PI,tau,sin,cos,V,T,rng,bake,cedar,tan,brass,iron,walnut,cream,teal,bulb,ink} from './craft.js';
import {level,cup,cap,greens} from './greens.js';
const stone=['#735d51','#645448','#806e61','#928174','#635d57'];
export function rock(p,x,y,z,r,i=0,k=1){
 const m=contour(p,stone[Math.abs(i)%5],x,y,z,[[-.35,0],[-.16,.91],[.26,.96],[.6,.78],[.775,.41],[.8,0]],9,.85,.128);
 m.scale.set(r,r*k,r);m.rotation.y=i*1.79;return m
}
export function shrub(p,x,y,z,k=1,flower=false){
 let m=group(p,x,y,z);m.scale.setScalar(k);
 for(let j=0;j<10;j++){
  const a=2.4*j,d=.28+.18*sin(j*8),h=.19+.024*j;
  surface(m,['#25583b','#428040','#598832','#39733a'][j%4],4,2,(t,v)=>{
   let R=d*t,w=(v-.5)*sin(PI*t)*.23;
   return [cos(a)*R+sin(a)*w,sin(t*2)*h-Math.abs(w)*.28,sin(a)*R-cos(a)*w]
  })
 }
 if(flower)for(let i=0;i<7;i++){
  let t=i*2.4,a=cos(t)*.21,b=sin(t)*.21;
  const f=group(m,a,.323+sin(i)*.045,b,t);f.rotation.x=.45;f.rotation.z=.21*cos(t);
  beam(m,'#44602b',[0,0,0],[a,.323+sin(i)*.045,b],.008)
  contour(f,'#ffd064',0,.035,0,[[0,.028],[.025,.018],[.035,0]],7);
  surface(f,i%2?'#f65d56':'#fec57b',3,21,(u,v)=>[cos(v*tau)*(.077+.021*sin(v*tau*5))*u,u*.044+sin(v*tau*5)*.014*u,sin(v*tau)*(.077+.021*sin(v*tau*5))*u])
 }
}
export function palm(p,x,z,k=1){
 let m=group(p,x,0,z);m.rotation.y=x;m.scale.setScalar(k);
 let profile=[];for(let i=0;i<22;i++){let v=i*.163,r=.178-i*.003,d=.4*sin(v*.7);profile.push([v,r,d],[v+.05,r+.016,d])}
 contour(m,'#7e5133',0,0,0,profile,8,1,.05);
 for(let i=0;i<13;i++){
  let a=2.4*i,d=1.58+.38*sin(i),h=1-i*.047;
  for(let j of [-1,1])surface(m,['#2e653a','#487535','#467c37','#6d943b'][i%4],19,1,(u,v,ii)=>{
   let t=u+(ii%3===0?.009:-.011)*v,R=d*t-.09*v,W=.34*sin(t*PI)**.65*v*j;
   if(!Number.isFinite(W))W=0;
   return [R*sin(a)+W*cos(a),3.43+sin(t*2.85)*h-.094*i*t-.12*v+.044*v*sin(ii*8),.27+R*cos(a)-W*sin(a)]
  })
 }
}
// Small hanging brass and frosted glass fixtures, no freestanding street posts.
export function lantern(p,x,z,h=1.48){
 const q=group(p,x,h,z);
 contour(q,brass,0,0,0,[[0,0],[.02,.105],[.061,.115],[.08,.09]],12);
 contour(q,bulb,0,0,0,[[.069,.082],[.17,.105],[.284,.079]],12);
 contour(q,brass,0,0,0,[[.273,.082],[.299,.13],[.338,.074],[.369,.044],[.389,0]],12);
 for(let i=0;i<6;i++)beam(q,brass,[.105*cos(i*PI/3),.054,.105*sin(i*PI/3)],[.105*cos(i*PI/3),.297,.105*sin(i*PI/3)],.006);
 beam(q,walnut,[0,.36,0],[0,.61,0],.012)
}
export function pond(p,x,z,w,d,fx,kind='water'){
 const c=kind==='lava'?'#ff8321:lit':'#278c9e';
 const g=group(p,x,.011,z);
 const fluid=new T.MeshStandardMaterial({color:kind==='lava'?0xff5109:0x258f9e,roughness:.14,metalness:.22,emissive:kind==='lava'?0xeb3608:0x053743,side:T.DoubleSide});
 fluid.userData.unique=true;
 let m=surface(g,fluid,12,48,(u,v)=>{const b=tau*v,t=u*(1+.045*sin(5*b)+.038*cos(3*b));return [w*t*cos(b),.003*sin(18*t+b)*t,d*t*sin(b)]});
 m.userData.skip=true;
 // Preserve the same waves and analytical surface normals. No per-frame
 // vertex reallocation, synchronous normal rebuild or geometry uploads.
 const time={value:0}
 fluid.customProgramCacheKey=()=>'shore-water143'
 fluid.onBeforeCompile=shader=>{
  shader.uniforms.waveTime143=time
  shader.vertexShader='uniform float waveTime143;\n'+shader.vertexShader.replace('#include <beginnormal_vertex>',`
   #include <beginnormal_vertex>
   float u143=position.x*8.+waveTime143*2., v143=position.z*11.-waveTime143*3., b143=position.x*17.+position.z+waveTime143;
   float slopeX143=.048*cos(u143)*cos(v143)-.068*sin(b143);
   float slopeZ143=-.066*sin(u143)*sin(v143)-.004*sin(b143);
   objectNormal=normalize(vec3(-slopeX143,1.,-slopeZ143))*sign(normal.y);
  `).replace('#include <begin_vertex>',`
   #include <begin_vertex>
   transformed.y=.006*sin(u143)*cos(v143)+.004*cos(b143);
  `)
 }
 fx.push(clock=>{
  time.value=clock
  if(kind==='lava')fluid.emissiveIntensity=1+.35*sin(4*clock)
 })
 for(let i=0;i<4;i++){
  const t=group(g);const rr=(i+1)*.178;
  let wave=surface(t,kind==='lava'?'#ffce50:lit':'#7ccecf',1,40,(u,v)=>[w*(rr+.012*u)*cos(v*tau),.012,d*(rr+.012*u)*sin(v*tau)]);
  wave.userData.skip=true;fx.push((clock)=>{let q=1+.11*sin(clock*2+i);t.scale.set(q,1,q)})
 }
 return m
}
export function green(p,h,materials,fx){
 const {line,width,run,floor,edge,toe,heel}=h,[cx,cz]=h.end;
 const turf=materials.turf;
 // Split the top around the actual exposed circular throat of the cup.
 const xs=[-toe];for(let k=1;k<73;k++)xs.push(-toe+(run+toe-cup)*k/72);
 for(let k=1;k<=24;k++)xs.push(run-cup*cos(PI*k/24));
 for(let k=1;k<=14;k++)xs.push(run+cup+(heel-cup)*k/14);
 for(const side of [-1,1]){
  surface(p,turf,xs.length-1,9,(u,v,i)=>{
   const x=xs[i],inCup=Math.abs(x-run)<cup,gap=Math.sqrt(Math.max(0,cup**2-(x-run)**2));
   const mid=inCup?cz:line(x),z=mid+side*gap+(line(x)+edge(x)*side-mid-side*gap)*v;
   return [x,floor(x,z)+.009,z,x/2.65,z/2.65]
  })
 }
 const y=floor(cx,cz);
 contour(p,'#161812',cx,y,cz,[[-.093,0],[-.093,cup],[.009,cup]],36);
 contour(p,'#f6ead4',cx,y,cz,[[0,cup-.001],[.0095,cup],[.01,cup+.008]],36);
 // Narrow smooth, rolled bank. No visible bricks around turf.
 surface(p,h.rail==='wood'?walnut:h.rail==='metal'?brass:'#b39a71',h.ring.length,4,(a,b,i,j)=>{
  let [x,z]=h.ring[i%h.ring.length],d=[0,0,.015,.056,.069][j],s=Math.max(0,Math.min(run,x)),q=z-line(s),m=Math.hypot(x-s,q);
  return [x+(x-s)/m*d,floor(x,z)+[0,.083,.102,.098,-.012][j],z+q/m*d]
 });
 for(const [x,z,X,Z,k,H] of h.walls||[]){
  let q=group(p,(x+X)/2,(H||.15)/2,(z+Z)/2,-Math.atan2(Z-z,X-x));
  panel(q,k==='metal'?brass:k==='brick'?'#bc8861':cedar,0,0,0,Math.hypot(X-x,Z-z),H||.15,.085)
 }
 // Put the front on the line of approach from the preceding cup.
 const prior=greens[h.id-2],approach=prior?prior.pos(...prior.end):[0,0,17.25];
 const [u,,v]=h.pos(...h.sign),dir=Math.atan2(approach[0]-u,approach[2]-v)+h.a;
 const sign=group(p,h.sign[0],0,h.sign[1],dir);
 beam(sign,walnut,[0,0,0],[0,1.08,0],.073,.064,8);panel(sign,cedar,0,.92,0,.74,.82,.12,.055);
 for(const yaw of [0,PI]){
  const face=group(sign,0,0,0,yaw);
  panel(face,brass,0,.92,.068,.705,.787,.021);
  const number=badge(face,0,.92,.088,.6615,.7035,String(h.id));
  badge(face,0,.608,.096,.51,.117,'PAR '+h.par)
 }
}
export function clubhouse(p,wood){
 let g=group(p,0,0,14);
 for(let j=0;j<22;j++)panel(g,wood,0,.04,(j-10.5)*.19,5.6,.105,.181);
 for(let x of [-2.4,2.4])for(let z of [-1.47,1.47]){
  contour(g,cedar,x,0,z,[[0,.17],[.21,.17],[.26,.125],[2.48,.125],[2.59,.162],[2.89,.165]],10);
  for(let y of [.26,1.92,2.31,2.38,2.46])contour(g,y>2?brass:walnut,x,y,z,[[0,.137],[.046,.137]],10)
 }
 for(let j=0;j<30;j++){
  panel(g,wood,(j-14.5)*.16,1.38,-1.49,.153,2.63,.082);
  panel(g,wood,(j-14.5)*.16,.508,1.46,.154,.89,.11)
 }
 for(let x of [-1.7,-.85,0,.85,1.7])panel(g,walnut,x,.5,1.55,.051,.8,.053);
 panel(g,walnut,0,.988,1.39,5.25,.158,.64,.051);panel(g,wood,0,1.077,1.39,5.36,.046,.664);
 for(let k of [-1,1]){
  const roof=group(g,1.49*k,3.096,0);roof.rotation.z=-.335*k;
  panel(roof,teal,0,0,0,3.22,.115,4.26);
  for(let j=0;j<18;j++)panel(roof,'#276789',.17*(j-8.5),.08,0,.035,.05,4.3);
  for(let t of [-1,1])panel(roof,walnut,0,-.061,t*2.122,3.29,.206,.096);
  for(let x of [1.06,1.56,2.06])beam(g,wood,[k*2.4,1.99,1.47],[x*k,2.93,1.47],.058);
  for(let j=0;j<6;j++){
   let x=k*(1.39+j*.142);beam(g,'#cedae3:metal',[x,.14,1.89],[x,1.23,1.8],.014);beam(g,['#cf4d38','#255681','#e6ae27'][j%3],[x,.94,1.824],[x,1.23,1.8],.029);
  }
  for(let y of [.2,.88])panel(g,walnut,1.75*k,y,1.863,.99,.093,.087);
  lantern(g,k*2.5,1.91,1.98)
 }
 panel(g,brass,0,2.833,2.18,4.93,1.16,.12,.052);badge(g,0,2.83,2.25,4.83,1.09,'SHIPWRECK SHORES','M I N I   G O L F','#42221a');
 beam(g,brass,[0,3.6,-2.21],[0,3.6,2.22],.061);
 for(let j=-7;j<=7;j++)contour(g,bulb,j*.314,2.158,2.19,[[0,0],[.026,.036],[.079,.03],[.1,0]],8);
 for(let j=-4;j<5;j++)panel(g,wood,0,1.1+.26*j,-1.338,4.74,.052,.25)
}
