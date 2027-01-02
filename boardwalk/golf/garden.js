import {plaque} from './plaques.js'
import {canvas,group,badge,mesh,mat,surface,contour,beam,sweep,panel,PI,tau,sin,cos,V,T,rng,bake,cedar,tan,brass,iron,walnut,cream,teal,bulb,ink} from './craft.js';
import {level,cup,cap,greens} from './greens.js';
const stone=['#735d51','#645448','#806e61','#928174','#635d57'];
export function rock(p,x,y,z,r,i=0,k=1){
 const m=contour(p,stone[Math.abs(i)%5],x,y,z,[[-.35,0],[-.16,.91],[.26,.96],[.6,.78],[.775,.41],[.8,0]],9,.85,.128);
 m.scale.set(r,r*k,r);m.rotation.y=i*1.79;
 m.geometry.computeBoundingBox()
 const b=m.geometry.boundingBox;m.position.y=y-r*k*(b.min.y+.26*(b.max.y-b.min.y))
 return m
}
export function shrub(p,x,y,z,k=1,flower=false){
 let m=group(p,x,y,z);m.userData.survey="leaf";m.scale.setScalar(k);m.rotation.y=1.85*x+2.61*z;
 for(let j=0;j<15;j++){
  const a=2.4*j,d=.28+.18*sin(j*8+z),h=.17+.019*j+.061*sin(j+x);
  surface(m,['#25583b','#428040','#598832','#39733a'][j%4],6,4,(t,v)=>{
   let R=d*t,w=(v-.5)*sin(PI*t)*.23;
   return [cos(a)*R+sin(a)*w,sin(t*2)*h-Math.abs(w)*.36+.014*sin(17*t+j)*sin(v*PI),sin(a)*R-cos(a)*w]
  })
 }
 if(flower)for(let i=0;i<7;i++){
  let t=i*2.4,a=cos(t)*.21,b=sin(t)*.21;
  const f=group(m,a,.323+sin(i)*.045,b,t);f.rotation.x=.45;f.rotation.z=.21*cos(t);
  beam(m,'#44602b',[0,0,0],[a,.323+sin(i)*.045,b],.008)
  contour(f,'#ffd064',0,.035,0,[[0,.028],[.025,.018],[.035,0]],7);
  surface(f,i%2?'#f65d56':'#fec57b',3,21,(u,v)=>[cos(v*tau)*(.077+.021*sin(v*tau*5))*u,u*.044+sin(v*tau*5)*.014*u,sin(v*tau)*(.077+.021*sin(v*tau*5))*u])
 }
 m.updateWorldMatrix(true,true)
 let minY=Infinity
 const vertex=V()
 m.traverse(o=>{
  if(!o.isMesh)return
  const v=o.geometry.attributes.position
  for(let i=0;i<v.count;i++)minY=Math.min(minY,vertex.fromBufferAttribute(v,i).applyMatrix4(o.matrixWorld).y)
 })
 m.position.y+=y+p.getWorldPosition(vertex).y-minY
 return m
}
export function palm(p,x,z,k=1){
 let m=group(p,x,0,z);m.rotation.y=x;m.scale.setScalar(k);
 let profile=[];for(let i=0;i<22;i++){let v=i*.163,r=.178-i*.003,d=.4*sin(v*.7);profile.push([v,r,d],[v+.05,r+.016,d])}
 contour(m,'#7e5133',0,0,0,profile,8,1,.05);
 const leaves=group(m);leaves.userData.survey="leaf";for(let i=0;i<17;i++){
  let a=2.4*i,d=1.58+.38*sin(i),h=1-i*.031;
  for(let j of [-1,1])surface(leaves,['#2e653a','#487535','#467c37','#6d943b'][i%4],35,2,(u,v,ii)=>{
   let t=u+(ii%3===0?.009:-.011)*v,R=d*t-.09*v,W=.34*sin(t*PI)**.65*v*j*(ii%3===0?.23:1);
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
 const xs=[]
 for(let k=0;k<9;k++)xs.push(-h.apron+h.apron*k/9)
 for(let k=0;k<88;k++)xs.push(run*k/88)
 xs.push(run-cup)
 for(let k=1;k<=24;k++)xs.push(run-cup*cos(PI*k/24));
 for(let k=1;k<=14;k++)xs.push(run+cup+(heel-cup)*k/14);
 // Sample the exact ramp knuckles and take short chords on the eased parts.
 // A 4 cm chord on the steepest bridge stays within .14 mm of the solver.
 for(const [a,b] of h.ramps){
  const n=Math.ceil((b-a)/.04)
  for(let i=0;i<=n;i++)xs.push(a+(b-a)*i/n)
 }
 xs.sort((a,b)=>a-b)
 // Share patch cuts with the physics table. Separate strips meet edge to edge,
 // including where a bunker reaches a sloping side wall or the back of a cup.
 const cuts=[...new Set([xs[0],...h.patches.flatMap(([,x,X])=>[x,X]).filter(x=>x>xs[0]&&x<run+heel),run+heel])].sort((a,b)=>a-b)
 for(let n=1;n<cuts.length;n++){
  const x0=cuts[n-1],x1=cuts[n],midpoint=(x0+x1)*.5
  const strip=[x0,...xs.filter(x=>x>x0+1e-6&&x<x1-1e-6),x1]
  const spans=[...new Set([-1,0,1,...h.patches.filter(([,a,b])=>a<=midpoint&&b>=midpoint).flatMap(w=>w.slice(3))])].sort((a,b)=>a-b)
  for(let j=1;j<spans.length;j++){
   const lo=spans[j-1],hi=spans[j],side=lo<0?-1:1
   const material=h.materialAt(midpoint,line(midpoint)+width(midpoint)*(lo+hi)/2)
   const water=h.spill&&midpoint>=h.spill
   const tile=water?materials.pool:materials[material]||turf
   const section=surface(p,tile,strip.length-1,Math.max(3,Math.ceil(16*(hi-lo))),(u,v,i)=>{
    const x=strip[i],gap=Math.sqrt(Math.max(0,cup**2-(x-run)**2))
    const f=Math.abs(lo+(hi-lo)*v),z=(gap?cz:line(x))*(1-f)+line(x)*f+side*(gap+(edge(x)-gap)*f)
    return [x,floor(x,z)+(water?.005:.009),z,x/(material==='wood'?1.17:2.65),z/2.65]
   })
   // Adjacent material strips must have the same normal at a shared edge,
   // including the seam through a ramp and the two sides of the cup.
   const {position,normal}=section.geometry.attributes
   for(let i=0;i<position.count;i++){
    const x=position.getX(i),dx=(floor(x+.0001)-floor(x-.0001))/.0002
    const inv=1/Math.hypot(1,dx)
    normal.setXYZ(i,-dx*inv,inv,0)
   }
   section.userData.survey='floor'
  }
 }
 // A closed stone plinth beneath the whole lane. The open end of the
 // apron has a finished face against the lower flagstones, without a rail.
 surface(p,materials.stone,12,3,(u,v,i,j)=>{
  const z=h.start[1]+(2*u-1)*toe,y=[-.086,-.004,.005,.009][j]
  return [-h.apron-[.004,.004,.003,0][j],y,z,z/2.93,y/2.93]
 }).userData.survey='floor'
 for(const side of [-1,1]){
  surface(p,materials.stone,xs.length-1,2,(u,v,i)=>{
   const x=xs[i],z=line(x)+edge(x)*side,y=floor(x,z)+.009
   const a=-.086+(y+.086)*v
   return [x,a,z,x/2.93,a/2.93]
  }).userData.survey='floor'
 }
 const y=floor(cx,cz);
 contour(p,'#161812',cx,y,cz,[[-.093,0],[-.093,cup],[.009,cup]],36);
 contour(p,'#f6ead4',cx,y,cz,[[0,cup-.001],[.0095,cup],[.01,cup+.008]],36);
 edging(p,h,materials.stone)
 for(const [x,z,X,Z,k,H] of h.shell?[]:h.walls||[]){
  const d=Math.hypot(X-x,Z-z),a=(Z-z)/d,b=(x-X)/d
  for(const [material,profile] of [[k==='metal'?brass:k==='brick'?'#bd7956':materials.wood,[[0,-.025],[0,.91],[.003,.98],[.011,1],[.062,1],[.071,.97],[.074,.88],[.074,-.025]]],['#643c2c',[[.009,1.003],[.014,1.003]]]]){
   surface(p,material,16,profile.length-1,(u,v,i,j)=>{
    let [w,t]=profile[j],xx=x+u*(X-x)+a*(w-.037),zz=z+u*(Z-z)+b*(w-.037)
    return [xx,h.floor(xx,zz)+t*(H||.15),zz,u*d,v*.21]
   })
  }
 }
 // Put the front on the line of approach from the preceding cup.
 const prior=greens[h.id-2],approach=prior?prior.pos(...prior.end):[-43.02,0,-17.211];
 const [u,,v]=h.pos(...h.sign),dir=Math.atan2(approach[0]-u,approach[2]-v)+h.a;
 // The sign has two faces. Split the angle between the approach and the
 // open end so neither the arriving walker nor the player sees a thin edge.
 const front=Math.atan2(-2.72-h.sign[0],h.start[1]-h.sign[1])
 const turn=Math.atan2(sin(2*(front-dir)),cos(2*(front-dir)))/2
 const sign=group(p,h.sign[0],.018+.011*sin(1.23*u+.16*v)*cos(v*.84)+.004*cos(2.51*u+v)-level,h.sign[1],dir+(Math.abs(turn)>.91?turn*.5:0));
 // Side-mounted, two-sided course chart. Keep the approach free of posts.
 const post=group(sign)
 surface(post,materials.wood,16,6,(u,v,i,j)=>{
  const r=[.082,.083,.077,.073,.072,.067,.054][j],a=u*tau
  return [r*cos(a),[0,.018,.115,.165,.57,.683,.699][j],r*sin(a),u,v]
 })
 contour(sign,'#463f34:metal',0,0,0,[[0,.085],[.111,.085],[.12,.081],[.124,.074]],16)
 const chart=plaque(sign,h)
 chart.position.y=1.045

}
export function clubhouse(p,wood){
 let g=group(p,-41,0,-17,-PI/2);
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
  for(let y of [.2,.88])panel(g,walnut,1.75*k,y,1.863,.99,.093,.087);
  lantern(g,k*2.5,1.91,1.98)
 }
 // Keep the entire brass fascia, its pendant lights and the turned
 // wheel above the tallest supported avatar, including the deck rise.
 const header=group(g,0,.236,0)
 panel(header,brass,0,2.833,2.18,4.93,1.16,.12,.052);badge(header,0,2.83,2.25,4.83,1.09,'SHIPWRECK SHORES','M I N I   G O L F','#42221a');
 beam(header,brass,[0,3.6,-2.21],[0,3.6,2.22],.061);
 for(let j=-7;j<=7;j++)contour(header,bulb,j*.314,2.158,2.19,[[0,0],[.026,.036],[.079,.03],[.1,0]],8);
 // Turned eight-spoke helm and a two-ply rope around the fascia.
 const ring=group(header,0,3.64,2.25)
 for(const rr of [.284,.34]){
  sweep(ring,rr>.3?walnut:brass,Array.from({length:49},(_,i)=>[rr*cos(i*tau/48),rr*sin(i*tau/48),.021]),.031,56,9)
 }
 for(let j=0;j<8;j++){
  const hub=group(ring);hub.rotation.z=j*PI/4
  contour(hub,cedar,0,0,0,[[.03,.024],[.084,.033],[.145,.02],[.21,.014],[.29,.031],[.34,.029],[.372,.019],[.42,.027],[.446,.019],[.453,0]],10)
 }
 beam(ring,brass,[0,0,-.043],[0,0,.061],.087,.079,24)
 for(let sign of [-1,1])for(let j of [0,PI]){
  sweep(header,j===0?'#c69356':'#f2ce87',Array.from({length:313},(_,i)=>[i*4.91/312-2.455,2.83+.552*sign+.013*cos(i*.867+j),2.251+.012*sin(i*.867+j)]),.017,312,6)
 }
 for(let j=-4;j<5;j++)panel(g,wood,0,1.1+.26*j,-1.338,4.74,.052,.25)
}

// One batch follows the exact open collision polyline. Consecutive stones
// share the same mitre, with a recessed joint and a weathered rolled edge.
let paver
function cutStone(){
 if(paver)return paver
 const rand=rng(714)
 const map=canvas(512,512,(ctx,w,h)=>{
  const im=ctx.createImageData(w,h)
  for(let i=0;i<w*h;i++){
   const x=i%w,y=i/w|0
   const v=(rand()-.5)*35+6*sin(y*.071+x*.137)+3*cos(.11*y)+5*sin(.042*x+.01*y)+3*sin(x*.36+sin(y*.123))
   im.data.set([164+v,127+v,108+v,255],i*4)
  }
  ctx.putImageData(im,0,0)
 })
 return paver=new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.89})
}
function edging(p,h,stone){
 const rand=rng(h.id*719),points=h.ring
 const normals=points.map(([x,z],i)=>{
  const a=points[Math.max(i-1,0)],b=points[Math.min(i+1,points.length-1)]
  const nx=b[1]-a[1],nz=a[0]-b[0],d=Math.hypot(nx,nz)
  return [nx/d,nz/d]
 })
 // Fit a continuous recessed stone fascia below the rolled coping. The
 // stone runs to grade even at the apex of the bridge and on raised cups.
 const along=[0]
 for(let i=1;i<points.length;i++)along.push(along[i-1]+Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]))
 const profile=[[.108,-.086],[.108,-.053],[.116,-.046],[.116,-.029]]
 surface(p,stone,points.length-1,profile.length-1,(u,v,i,j)=>{
  const [x,z]=points[i],[nx,nz]=normals[i],[w,y]=profile[j]
  const a=j?y+h.floor(x,z):y
  return [x+w*nx,a,z+w*nz,along[i]/2.93,a/2.93]
 })
 // Include the inside face, rolled shoulders, outside and foot in each cut.
 const cut=[[0,-.04],[0,.084],[.003,.094],[.012,.10],[.116,.10],[.125,.094],[.128,.084],[.128,-.04]]
 for(let i=1;i<points.length;){
  const j=Math.min(i+(i<=89||i>=125?1:0),points.length-1)
  const slice=[]
  for(let k=i-1;k<=j;k++){
   slice.push([k,0,k===i-1||k===j?.008:0])
   if(k===i-1)slice.push([k,.046,0])
   if(k===j-1)slice.push([k,.954,0])
  }
  slice.sort((a,b)=>a[0]+a[1]-b[0]-b[1])
  const offset=rand()*.69,tint=rand()*.72
  const at=(step,l)=>{
   const [n,t,dip]=step,a=points[n],b=points[n+1]||a,m=normals[n],n2=normals[n+1]||m
   const x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t,[w,y]=cut[l]
   return [x+(m[0]+(n2[0]-m[0])*t)*w,h.floor(x,z)+y-dip,z+(m[1]+(n2[1]-m[1])*t)*w,offset+.285*(n+t-i+1)/(j-i+1),tint+l*.035]
  }
  surface(p,cutStone(),slice.length-1,cut.length-1,(u,v,a,b)=>at(slice[a],b))
  for(const end of [i===1?slice[0]:null,j===points.length-1?slice.at(-1):null])if(end){
   surface(p,cutStone(),3,1,(u,v,k,l)=>at(end,l?7-k:k))
  }
  i=j+1
 }
}
