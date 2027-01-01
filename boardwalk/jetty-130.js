import * as T from './three.js';

// Jetty short-course chassis, dimensions in metres, +Z is the nose.
// The four contact patches share a mould. Their steering axes and
// suspension lengths are independent of the sprung shell.
const tau=Math.PI*2, {sin,cos,abs}=Math;
const limit=(x,a,b)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t;
const rubber=0x24242a,lip=0x11151c,dark=0x303339,steel=0x60626a,
 chrome=0xc8c9ce,lamp=0xeaf6ff,brake=0xcb181f,orange=0xfb9e24;
const tire=.057,halfTrack=.130,axle=.164,span=axle*2;
const mounts=[[-1,1],[1,1],[-1,-1],[1,-1]];
const V=(...p)=>new T.Vector3(...p);

// A single UV sheet for both sides, the hood, roof, gate and short bed.
// Separate islands leave the wheel arches and curved glazing free of seams.
function livery(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=1024;
 const c=canvas.getContext('2d');
 function fill(color,...box){c.fillStyle=color;c.fillRect(...box)}
 function shape(color,path,w=0){
  const p=new Path2D(path);
  if(w){c.strokeStyle=color;c.lineWidth=w;c.stroke(p)}
  else{c.fillStyle=color;c.fill(p)}
 }
 function stripe(color,pts){shape(color,'M'+pts.join(' L')+'Z')}
 const silver='#d5d6d8',jet='#15151b',red='#dc1925';
 fill(jet,0,0,1024,1024);
 let grad=c.createLinearGradient(0,14,0,350);
 for(const [y,t] of [[0,'#404249'],[.19,'#1f2025'],[.48,'#37373d'],[.71,'#11141a'],[1,'#24262a']])grad.addColorStop(y,t);
 fill(grad,0,0,1024,354);
 // Swept two-tone lightning wrapping around the front and rear quarters.
 stripe(red,[[0,183],[316,232],[451,151],[623,101],[801,50],[1024,31],[1024,221],[802,173],[525,266],[367,283]]);
 stripe('#89101f',[[63,182],[369,259],[744,105],[618,195],[406,301]]);
 stripe(jet,[[0,107],[372,209],[506,173],[773,80],[1024,49],[1024,75],[843,95],[613,181],[480,253],[347,253]]);
 stripe(silver,[[0,146],[364,228],[600,171],[475,232],[357,241]]);
 stripe('#fc4955',[[321,278],[579,194],[706,161],[626,197],[450,278]]);
 stripe(silver,[[287,344],[527,208],[657,164],[559,225],[711,172],[483,295],[550,228]]);
 stripe(jet,[[348,362],[631,243],[789,176],[946,156],[1024,156],[1024,227],[740,218],[710,329],[512,316]]);
 stripe(red,[[370,362],[653,235],[863,184],[775,219],[620,269],[574,326]]);
 stripe('#e7e6ea',[[398,360],[527,303],[641,281],[590,306]]);
 stripe('#262830',[[312,367],[498,339],[718,295],[867,334],[884,371]]);
 stripe('#96979e',[[683,144],[845,87],[1024,68],[1024,85],[828,111]]);
 stripe(jet,[[527,104],[691,50],[926,40],[805,69],[708,105]]);
 stripe(silver,[[294,173],[432,61],[560,34],[506,81],[371,159]]);
 shape('#0007','M341 132 L367 169 L372 294 L410 322 L601 301 L643 151 L647 54',3);
 shape('#fffa','M337 134 L361 169 L367 252',1.4);
 shape('#0a0d15','M486 37 Q508 26 531 26 L586 25 Q601 26 600 42 L600 104 Q600 115 585 116 L407 119 Q396 118 405 109 Z');
 shape('#292c34','M491 40 Q511 31 531 31 L582 30 Q591 31 591 45 L591 103 Q591 111 581 111 L420 113 Z');
 stripe('#101218',[[452,106],[521,35],[554,34],[498,110]]);
 shape('#04050a','M437 117 L563 40 M497 119 L583 47 M531 114 L590 66',7);
 shape('#aaaabb','M419 117 L587 115 Q599 115 599 108',1.5);
 // Short horizontal vent, panel catches and recessed bonnet flutes.
 for(let i=0;i<4;i++)shape('#080911','M'+(672+9*i)+' 68l5 1 -8 27 -6 2Z');
 for(let i=0;i<3;i++)shape('#14141d','M'+(410+15*i)+' 305l7 -1 -2 7 -7 1Z');
 for(const p of [[578,131],[623,282],[332,181],[353,315],[738,141],[903,118]]){
  c.beginPath();c.arc(...p,3.6,0,tau);c.fillStyle='#14141b';c.fill();c.strokeStyle='#b1b2bf';c.lineWidth=1;c.stroke()
 }
 for(const [x,y,w,h] of [[0,369,448,253],[466,369,440,253],[466,650,440,241]]){
  c.save();c.translate(x,y);c.scale(w/448,h/253);
  fill('#282b32',0,0,448,253);
  for(const s of [-1,1]){
   c.save();c.translate(224,0);c.scale(s,1);
   stripe(red,[[26,0],[107,0],[201,169],[212,213],[137,180]]);
   stripe('#121418',[[66,-1],[87,0],[218,215],[161,172]]);
   stripe(silver,[[49,0],[65,0],[128,93],[149,136]]);
   stripe('#171820',[[0,29],[131,187],[224,229],[224,253],[0,253]]);
   stripe(red,[[125,147],[165,188],[224,207],[224,230],[176,211]]);
   stripe('#9699a2',[[0,61],[96,156],[38,113],[0,76]]);
   c.restore()
  }
  c.restore()
 }
 // Backlight, window gasket, two visible cage braces and third brake light.
 shape('#181a22','M505 404 Q503 395 515 395 H850 Q863 395 862 405 L853 441 Q852 449 841 449 H524 Q515 449 514 441Z');
 const shade=c.createLinearGradient(0,401,0,446);
 shade.addColorStop(0,'#10141b');shade.addColorStop(.74,'#283542');shade.addColorStop(1,'#404750');
 shape(shade,'M512 404 Q512 400 522 400 H842 Q853 400 854 405 L846 438 Q845 444 839 444 H528 Q523 444 521 437Z');
 shape('#11131b','M532 400 L620 444 M610 400 L710 444 M815 400 L736 444 M736 400 L653 444',9);
 shape('#637385','M532 400 L620 444 M815 400 L736 444',1.4);
 fill('#070910',634,449,99,5);fill('#d32532',639,450,90,3);
 // Hood latches and narrow slatted vents.
 for(const x of [54,391]){
  for(let j=0;j<6;j++){
   fill('#090909',x-9,395+j*9,21,5);
   fill('#838589',x-9,395+j*9,21,1.5)
  }
  c.beginPath();c.arc(x,535,8,0,tau);c.fillStyle='#07080a';c.fill();c.strokeStyle='#9595a2';c.lineWidth=2;c.stroke();
  c.beginPath();c.arc(x,535,4,0,tau);c.fillStyle='#686b70';c.fill()
 }
 // Faint clear-coat breakup across the painted shell, independent of camera.
 let seed=192;
 for(let i=0;i<5700;i++){
  seed=seed*16807%2147483647;
  fill(seed&32?'#fff1':'#0002',seed&1023,seed>>10&1023,1,1)
 }
 const map=new T.CanvasTexture(canvas);
 map.flipY=false;map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 return map
}

// Loft and stitch section rings in one indexed draw per finish.
function mould(){
 const points=[],rgb=[],uv=[],index=[],color=new T.Color();
 function grid(cols,rows,sample,c){
  let start=points.length/3;
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
   const [x,y,z,u=0,v=0,shade=1,tint=c]=sample(i/cols,j/rows,i,j);
   points.push(x,y,z);uv.push(u/1024,v/1024);color.set(tint);rgb.push(color.r*shade,color.g*shade,color.b*shade);
   const a=start+j*(cols+1)+i,b=a+cols+1;
   if(i<cols&&j<rows)index.push(a,a+1,b,b,a+1,b+1)
  }
 }
 function rail(c,knots,r,sides=7,resolution=knots.length*2){
  const spline=new T.CatmullRomCurve3(knots.map(p=>V(...p)));
  spline.arcLengthDivisions=Math.max(18,resolution*2);
  const pts=spline.getSpacedPoints(resolution),axes=spline.computeFrenetFrames(resolution,false);
  const w=V();
  grid(sides,resolution,(u,v,i,j)=>{
   const radius=typeof r==='number'?r:r(v);
   return w.copy(pts[j]).addScaledVector(axes.normals[j],radius*cos(tau*u)).addScaledVector(axes.binormals[j],radius*sin(tau*u)).toArray()
  },c)
 }
 function geometry(){
  const g=new T.BufferGeometry();
  for(const [name,array,size] of [['position',points,3],['color',rgb,3],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(array,size));
  g.setIndex(index);g.computeVertexNormals();g.computeBoundingSphere();return g
 }
 return {grid,rail,geometry}
}
function* raceShell(paint,trim){
 // Cross sections run from the tailgate through the cab to the nose.
 // Each describes half-width at the shoulder, fender crown, bonnet and sill.
 const stations=[
  [-.250,.121,.119,.116,.074],[-.246,.140,.129,.124,.068],[-.233,.149,.134,.128,.064],
  [-.199,.154,.144,.132,.056],[-.170,.155,.148,.133,.055],[-.137,.154,.147,.135,.055],
  [-.104,.149,.144,.134,.049],[-.078,.142,.139,.132,.045],[-.025,.138,.136,.131,.044],
  [.052,.138,.136,.131,.045],[.082,.144,.141,.130,.048],[.122,.154,.146,.127,.054],
  [.164,.157,.146,.124,.059],[.189,.156,.142,.121,.061],[.219,.146,.134,.117,.066],
  [.235,.135,.124,.110,.072],[.243,.113,.116,.106,.078]
 ];
 function section(z){
  let k=0;
  while(k<stations.length-2&&z>stations[k+1][0])k++;
  const t=(z-stations[k][0])/(stations[k+1][0]-stations[k][0]);
  return stations[k].slice(1).map((v,i)=>mix(v,stations[k+1][i+1],t))
 }
 const zs=stations.map(t=>t[0]);
 for(const s of [-1,1])for(let i=0;i<=30;i++){
  const z=s*axle+.077*cos(i*Math.PI/30);
  if(z>-.25&&z<.243)zs.push(z)
 }
 zs.sort((a,b)=>a-b);
 const cross=zs.map(z=>{
  const [w,top,h0,low]=section(z);
  const h=Math.max(h0,.131-10*(abs(z)-axle)**2);
  const arc=Math.sqrt(Math.max(0,.077**2-(abs(z)-axle)**2));
  const bottom=Math.max(low,.057+arc);
  return [[w-.008,bottom],[w-.004,bottom+.002],[w-.002,mix(bottom,top,.42)],[w,mix(bottom,top,.8)],
    [w-.002,top-.004],[w-.007,top],[w-.018,top+.001],[w-.034,mix(top,h,.19)],
    [w-.045,mix(top,h,.69)],[w-.05,h-.001],[w-.055,h],[w*.33,h+.002],[0,h+.003]]
 });
 for(const s of [-1,1]){
  paint.grid(12,zs.length-1,(u,v,i,j)=>{
   const [x,y]=cross[j][i],z=zs[j];
   return [x*s,y,z,8+(.243-z)*2013,limit((.22-y)*1880,3,350),[.43,.76,.9,1,1.23,1.4,1.16,1.05,1,.91,.95,1,1][i]]
  },0xffffff);
  yield;
  // Return the edge of each flared wheel opening and finish with a rolled lip.
  trim.grid(2,zs.length-1,(u,v,i,j)=>{
   const [x,y]=cross[j][0];return [s*(x-u*.014),y+.003*u,zs[j],0,0,i?.43:1.3]
  },dark);
  for(const f of [-1,1]){
   const path=[];
   for(let i=0;i<=19;i++){
    const z=limit(f*axle-.077*cos(i*Math.PI/19),-.25,.243);
    const [w,,,low]=section(z);
    path.push([s*(w-.005),Math.max(low,.057+.077*sin(Math.PI*i/19))+.001,z])
   }
   trim.rail(lip,path,.0023,6,26)
  }
 }
 yield;
 // A sculpted hood insert, centre sill and roof, each on its own island.
 paint.grid(22,15,(u,v)=>{
  const x=u*2-1,z=.078+v*.165,[w,,h0]=section(z);
  const h=Math.max(h0,.131-10*(z-axle)**2);
  return [x*(w-.057),h+.005+.003*(1-x*x)+.003*Math.exp(-((abs(x)-.78)**2)/.009)-.006*x**16-.006*v**22,z,3+u*441,372+v*246]
 },0xffffff);
 const cabin=[
  [-.211,.089,.146,.142],[-.173,.097,.151,.137],[-.140,.102,.163,.133],[-.121,.103,.179,.133],
  [-.103,.101,.197,.133],[-.086,.099,.204,.132],[-.057,.098,.208,.132],[-.018,.098,.207,.132],
  [.004,.098,.204,.132],[.013,.099,.2,.132],[.031,.101,.188,.132],[.071,.107,.158,.131],
  [.086,.108,.147,.128],[.088,.106,.139,.127]
 ];
 function cabinSection(f,v){
  const t=limit(f,0,1)*(cabin.length-1),i=Math.min(cabin.length-2,t|0);
  const [z,w,y,b]=cabin[i].map((a,j)=>mix(a,cabin[i+1][j],t-i));
  return [w+.017*(1-v)-.002*v**4,mix(Math.min(b,.126),y-.004,v),z]
 }
 for(const s of [-1,1])paint.grid(10,cabin.length-1,(u,v)=>{
  const [x,y,z]=cabinSection(v,u);
  return [s*x,y,z,8+(.243-z)*2013,limit((.22-y)*1880,3,350),.94+.21*u]
 },0xffffff);
 paint.grid(24,cabin.length-1,(u,v,i,j)=>{
  const [z,w,y]=cabin[j],f=u*2-1;
  return [f*(w-.002),y-.004*f**6,z,470+u*431,372+v*246]
 },0xffffff);
 // Finish the rear edge of the cab with a turned rollover hem.
 for(const i of [0,cabin.length-1]){
  const [z,w,y]=cabin[i];
  paint.grid(18,3,(u,v)=>{
   const f=u*2-1;
   return [f*(w-.002+.019*(1-v)),mix(.125,y-.004*f**6,v),z,470+u*431,i?616:373]
  },0xffffff)
 }
 // Raked windscreen with a reflective rollover, rubber border and inset strips.
 function glass(u,v){
  const t=u*2-1,z=.081-.064*v,depth=1-t*t;
  const y=.149+.05*v;
  return [t*(.105-.011*v),y+.004*depth-.002*t**6,z+.005*depth+.003]
 }
 trim.grid(28,9,(u,v,i,j)=>{
  const shade=.6+.46*v+.24*abs(2*u-1)+.32*Math.exp(-((u-.3)**2)/.014);
  return [...glass(u,v),0,0,shade,(i===0||i===28||!j||j===9)?lip:0x283644]
 },0x263242);
 for(const s of [0,1]){
  const a=[];
  for(let i=0;i<=6;i++)a.push(glass(s,i/6));
  trim.rail(lip,a,.003,7,8)
 }
 for(const j of [0,1]){
  const a=[];
  for(let i=0;i<=8;i++)a.push(glass(i/8,j));
  trim.rail(lip,a,.0026,6,13)
 }
 yield;
 // Tail lights and stamped panels sit flush with each end cap.
 for(const f of [-1,1]){
  const z=f===1?.243:-.25,[w,top,h,b]=section(z);
  trim.grid(28,5,(u,v)=>{
   const x=2*u-1;
   return [x*(w-.002),mix(b,h+.003+(top-h)*x**4,v),z+f*.003*(1-x*x),0,0,.6+v*.6,abs(x)>.69?(f===1?0x50525b:0xa20e1e):lip]
  },lip);
  for(const v of [.14,.28,.42,.56,.70,.84])trim.rail(f===1?dark:0x35363a,[[-.072,mix(b,h,v),z+f*.002],[0,mix(b,h,v),z+f*.004],[.072,mix(b,h,v),z+f*.002]],.00135,5,5);
  for(const s of [-1,1]){
   const lens=(u,v)=>{
    const x=mix(.073,w+.016,u),y=mix(b+.007+u*.003,h+.005+u*.014,v);
    return [s*x,y,z+f*(.0045-.010*u**4)]
   };
   trim.grid(23,12,(u,v,i,j)=>{
    const r=Math.hypot((u-.41)*2.65,(v-.53)*1.55),edge=i===0||i===23||j===0||j===12;
    const c=edge?lip:f===-1?(j===3?chrome:j===5?0x84151a:brake):u>.83?0xffc445:r<.30?steel:r<.53?0x62646b:r<.74?dark:0x1d2327;
    return [...lens(u,v),0,0,j===5?1.2:.8,c]
   },steel);
   if(f===1){
    trim.grid(19,4,(u,v)=>{
     const p=lens(.4+.18*v*cos(u*tau),.55+.206*v*sin(u*tau));
     p[2]+=.0014-.0008*v;
     return [...p,0,0,.72+v*.59,v>.85?0x3b404a:v<.24?0xb6c7d0:v<.75?0x344254:0x8b9cac]
    },steel)
   }
   if(f===1)trim.rail(0xb8c8d5,[lens(.11,.63),lens(.13,.28),lens(.34,.21),lens(.68,.26),lens(.72,.65)],.0011,5,10);
   trim.rail(f===1?lamp:0xfb3d38,[lens(0,.94),lens(.35,1),lens(.81,.98),lens(.94,.31)],.0014,6,9)
  }
 }
 for(const s of [-1,1]){
  for(const f of [-1,1])trim.rail(dark,[[s*.079,.047,f*.064],[s*.12,.042,f*.069],[s*.132,.045,f*.076]],.0036,7,6);
  trim.rail(steel,[[.127*s,.045,-.087],[.132*s,.044,-.08],[.133*s,.044,.08],[.127*s,.045,.087]],.003,7,9);
  trim.rail(0x303135,[[.119*s,.047,.026],[.123*s,.108,.026],[.117*s,.138,.026]],.0015,6,5)
 }
 yield;
 // Bed shoulders, recessed tail deck and ribbed tow guard.
 paint.grid(24,10,(u,v)=>[(u-.5)*.177,.127+.009*v-.003*(2*u-1)**10-.009*(1-v)**11,-.25+.060*v,470+430*u,652+236*v],0xffffff);
 trim.rail(lip,[[-.129,.129,-.242],[-.106,.132,-.242],[-.065,.129,-.242],[0,.129,-.242],[.065,.129,-.242],[.106,.132,-.242],[.129,.129,-.242]],.0037,7,14);
 
 for(const e of [-1,1]){
  const z=e===1?.258:-.267;
  trim.rail(dark,[[-.122,.089,z-e*.016],[-.105,.081,z-e*.005],[-.076,.078,z],[0,.077,z], [.076,.078,z],[.105,.081,z-e*.005],[.122,.089,z-e*.016]],.0072,8,20);
  if(e===1){
   trim.grid(28,7,(u,v)=>[(u-.5)*(.139+.044*v),.024+.049*v,.183+.08*Math.sqrt(v)-.014*(2*u-1)**2,0,0,.6+v*.42],0x393b41);
   for(let i=-3;i<=3;i++){
    const x=i*.019;
    trim.grid(14,2,(u,v)=>[x+.0065*cos(u*tau),.059+.006*sin(u*tau),.183+.08*Math.sqrt(.71+.118*sin(u*tau))-.014*(x/.17*2)**2+.002*v,0,0,.3+v*.32],lip);
    trim.grid(14,1,(u,v)=>[x+.0065*v*cos(u*tau),.059+.006*v*sin(u*tau),.183+.08*Math.sqrt(.71+.118*v*sin(u*tau))-.014*(x/.17*2)**2+.0022],lip)
   }
   trim.rail(0x34353c,[[-.084,.075,.26],[-.072,.097,.259],[-.06,.13,.24],[-.042,.136,.235],[.042,.136,.235],[.06,.13,.24],[.072,.097,.259],[.084,.075,.26]],.005,8,28)
  }
  for(const side of [-1,1]){
   const x=side*.058;
   trim.rail(lip,[[x,.096,e*.185],[x,.054,e*.211],[x,.052,z-.003*e],[x,.077,z]],.006,7,10)
  }
 }
}

function mudTire(wheel){
 // Bellied sidewalls, undercut bead and stepped forged rim. Keep the
 // tread and wheel on the same axle so reverse changes their phase too.
 function turn(profile,n=32){
  wheel.grid(n,profile.length-1,(u,v,i,j)=>{
   const [x,r,c,ao=1]=profile[j];
   return [x,r*cos(u*tau),r*sin(u*tau),0,0,ao,c]
  },rubber)
 }
 turn([[-.025,.026,lip],[-.029,.03,rubber],[-.03,.043,rubber],[-.028,.049,rubber],[-.025,.053,dark],[-.014,.054,lip],
   [.014,.054,lip],[.025,.053,rubber],[.028,.05,rubber],[.03,.044,dark],[.0304,.038,dark],[.0307,.037,lip],[.031,.036,dark],
   [.03,.031,rubber],[.029,.029,lip],[.026,.028,lip],[-.025,.026,lip]],36);
 turn([[.026,.0292,lip],[.031,.0292,steel],[.032,.028,dark],[.031,.026,steel],[.028,.025,dark],[.008,.024,lip],[.006,.023,lip],[.006,0,0x19191e]]);
 turn([[-.046,0,lip],[-.046,.005,lip],[-.041,.006,dark],[-.04,.009,steel],[-.031,.009,dark],[-.028,.006,steel],[.012,.006,steel],[.012,0,lip]],12);
 turn([[.026,0,steel],[.026,.006,lip],[.029,.008,0x464851],[.026,.01,dark],[.013,.01,lip],[.012,0,lip]],14);
 for(let k=0;k<8;k++){
  const a=tau*k/8,arc=(x,y,z)=>[x,y*cos(a)-z*sin(a),y*sin(a)+z*cos(a)];
  wheel.grid(6,3,(u,v,i,j)=>{
   const [x,r]=[[.026,.0074],[.023,.014],[.024,.022],[.029,.026]][j];
   const t=2*u-1;
   return [...arc(x-.004*t**6,r,.004*t+.0015*sin(v*3)),0,0,.52+(.7-.36*t)*sin(u*Math.PI)]
  },0x363840);
  wheel.grid(6,2,(u,v,i,j)=>[...arc(.027+.003*v,.0223+.0015*cos(u*tau)*(j===2?.1:1),.0015*sin(u*tau)*(j===2?.1:1)),0,0,1,j===2?steel:lip],dark)
 }
 // Staggered chevrons and paired shoulder blocks. Each profile returns
 // into the carcass, turning its edge at the shoulder of the mould.
 const lug=[[-1,-.66],[-.58,-1],[.84,-1],[1,-.45],[.83,.84],[.26,1],[-1,.61],[-1,-.66]];
 for(let k=0;k<21;k++)for(const s of [-1,1])for(let j=0;j<=1;j++){
  const theta=(k+(s<0?.48:0)+j*.45)*tau/21;
  wheel.grid(lug.length-1,3,(u,v,i,h)=>{
   const shrink=[1,.88,.79,0][h],a=lug[i][0]*shrink,b=lug[i][1]*shrink;
   const x=s*((j?.021:.007)+a*(j?.0066:.0078)),t=theta+.087*b+(j?.016:-.045)*a;
   const r=[.0505,.0561,tire,tire][h]-.0031*Math.max(0,(abs(x)-.022)/.006);
   return [x,r*cos(t),r*sin(t),0,0,[.42,.86,1.25,1][h],rubber]
  },rubber);
  if(!j)continue;
  wheel.grid(3,1,(u,v)=>{
   const t=theta+.03*v+.037*u,r=.042+.01*v;
   return [s*(.0306-.002*v**2),r*cos(t),r*sin(t),0,0,.61+.7*sin(u*Math.PI)]
  },dark)
 }
}
function chassis(frame,spring,link){
 frame.grid(10,8,(u,v)=>{
  const z=(v-.5)*.413,x=2*u-1;
  return [x*(.096-.031*Math.min(1,Math.abs(z)/.112)**3),.029+.02*x**4+.034*(v-.5)**4,z]
 },lip);
 for(const s of [-1,1]){
  frame.grid(10,4,(u,v)=>{
   const t=u*2-1;
   return [s*(.06+v*.024-.015*Math.abs(t)**2),.035+v*.071,t*.206,0,0,.48+.4*v]
  },lip);
  for(const f of [-1,1]){
   const z=axle*f;
   frame.rail(dark,[[0,.04,z],[s*.045,.064,z],[s*.049,.108,z],[s*.063,.115,z]],.008,6,9);
   frame.rail(steel,[[0,.047,z],[s*.042,.052,z],[s*.070,.057,z],[s*.079,.057,z]],.004,6,6);
   // Lift the return flange into a dark wheel well behind each tire.
   frame.grid(18,3,(u,v)=>[s*mix(.079,.135,v),.055+.079*sin(Math.PI*u),z+.078*cos(Math.PI*u)],lip)
  }
 }
 // Double lower wishbone pivots between the hub carrier and the tub.
 for(const s of [-1,1])link.rail(dark,[[0,0,s*.003],[0,.014,s*.013],[0,.03,s*.02],[0,.045,s*.026]],.0048,7,7);
 link.rail(steel,[[0,0,-.009],[0,0,0],[0,0,.009]],.005,7,5);
 const profile=[[0,.007,steel],[.012,.007,dark],[.017,.004,chrome],[.048,.004,chrome],[.049,.006,steel],[.088,.006,steel],[.09,.008,brake],[.094,.008,lip],[.1,.005,lip]];
 spring.grid(9,profile.length-1,(u,v,i,j)=>[profile[j][1]*cos(u*tau),profile[j][0],profile[j][1]*sin(u*tau),0,0,1,profile[j][2]],steel);
 spring.grid(5,72,(u,v)=>{
  const a=7*tau*v;
  const r=.008+.00145*cos(tau*u);
  return [r*cos(a),.016+.071*v+.00145*sin(tau*u),r*sin(a)]
 },0xc23831);
}
function* materials(){
 const body=mould(),frame=mould(),wheel=mould(),strut=mould(),trim=mould(),link=mould();
 yield* raceShell(body,trim);yield;
 mudTire(wheel);yield;
 chassis(frame,strut,link);yield;
 const map=livery();
 const resources=[map],parts=[];
 for(const [name,part,roughness,metalness] of [['Clearcoat',body,.34,.08],['Grille and glazing',trim,.3,.17],['Tub',frame,.82,.04],['Damper',strut,.35,.31],['Beadlock',wheel,.68,.055],['Links',link,.42,.21]]){
  yield;
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness,metalness,side:T.DoubleSide,map:part===body?map:null});
  if(part===body||part===trim)mat.onBeforeCompile=shader=>{
   // Broad horizon reflections even when the local scene has no probe.
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 reflectedJetty=reflect(-normalize(vViewPosition),normal);
    float stripJetty=1.-smoothstep(.035,.18,abs(reflectedJetty.y-.68+reflectedJetty.x*.12));
    float edgeJetty=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
    outgoingLight+=vec3(.071,.078,.092)*(.44*stripJetty+.65*edgeJetty)+.11*diffuseColor.rgb;
    #include <opaque_fragment>`)
  };
  const geom=part.geometry();resources.push(geom,mat);
  const prototype=new T.Mesh(geom,mat);prototype.name=name;parts.push(prototype)
 }
 return {parts,uses:0,free:()=>resources.forEach(r=>r.dispose())}
}
// Warm the same mesh data in idle slices only for owners and people
// approaching Tyde Tech. If they equip midway, finish the remaining work
// immediately so an empty shell can never be displayed.
let moulds,builder,retained=false;
function advance(){
 if(moulds)return true;
 const step=(builder??=materials()).next();
 if(step.done){moulds=step.value;builder=null}
 return step.done
}
export function warmJetty130(signal){
 if(retained||signal.aborted)return;
 retained=true;
 const schedule=globalThis.requestIdleCallback?.bind(globalThis)??(fn=>setTimeout(fn,34));
 const cancel=globalThis.cancelIdleCallback?.bind(globalThis)??clearTimeout;
 let pending;
 function slice(){
  pending=null;
  if(!signal.aborted&&!advance())pending=schedule(slice)
 }
 if(!moulds)pending=schedule(slice);
 signal.addEventListener('abort',()=>{
  retained=false;
  if(pending!=null)cancel(pending);
  builder=null;
  if(moulds&&!moulds.uses){moulds.free();moulds=null}
 },{once:true})
}
const up=V(0,1,0);
export function jettyTruck(){
 while(!advance()){}
 const asset=moulds;asset.uses++;
 const root=new T.Group(),sprung=new T.Group(),shell=new T.Group();
 root.name='rc-car';root.add(sprung);sprung.add(shell);
 shell.position.y=-.075;
 for(let k=0;k<3;k++)shell.add(asset.parts[k].clone());
 const axles=mounts.map(([s,f])=>{
  const wheel=asset.parts[4].clone(),shock=asset.parts[3].clone(),link=asset.parts[5].clone();
  root.add(wheel,shock,link);
  wheel.scale.x=s;
  const high=V(s*.056,.04,f*axle),low=V(s*.095,0,f*axle);
  return {wheel,shock,s,f,high,low,link,hinge:V(s*.054,-.028,f*axle)}
 });
 const axis=V();
 let wheelPhase=0,done=false;
 root.ride130=(travel,steer,pitch,bank,compression,air,slope=0,camber=0)=>{
  wheelPhase=(wheelPhase+travel/tire)%tau;
  // The bump stops constrain relative wheel travel, including pitch and
  // roll at full steering lock. Follow the terrain before applying dive.
  const droop=limit(air*1.62,0,.016);
  const change=abs(pitch-slope)*axle+abs(bank-camber)*halfTrack;
  const scale=Math.min(1,(.009+droop)/Math.max(.0001,change-compression));
  pitch=mix(slope,pitch,scale);bank=mix(camber,bank,scale);
  sprung.position.y=.075+compression*scale;sprung.rotation.set(-pitch,0,-bank,'YXZ');
  for(const {wheel,shock,s,f,high,low,link,hinge} of axles){
   const contact=limit(f*axle*slope-s*halfTrack*camber,-.027,.027);
   const h=tire+contact-droop;
   const turn=f>0?-steer/(1+s*.27*steer):0;
   wheel.position.set(s*halfTrack,h,f*axle);
   wheel.rotation.set(wheelPhase,turn,s*.029,'YZX');
   low.y=h-.008;
   link.position.copy(low);
   axis.copy(hinge).applyQuaternion(sprung.quaternion).add(sprung.position).sub(low);
   link.scale.y=axis.length()/.045;link.quaternion.setFromUnitVectors(up,axis.normalize());
   shock.position.copy(low);
   axis.copy(high).applyQuaternion(sprung.quaternion).add(sprung.position).sub(low);
   shock.scale.y=axis.length()*10;shock.quaternion.setFromUnitVectors(up,axis.normalize())
  }
 };
 root.remote130=(dt,speed,turn,vy)=>{
  const travel=dt*speed;
  const steer=limit(Math.atan(turn*span/(Math.sign(speed||1)*Math.max(1.3,abs(speed)))),-.49,.49);
  root.ride130(travel,steer,limit(vy*.055,-.12,.14),limit(turn*speed*.004,-.074,.074),0,Math.abs(vy)>.6?.016:0)
 };
 root.ride130(0,0,0,0,0,0);
 root.dispose42=()=>{if(done)return;done=true;root.removeFromParent();if(!--asset.uses){asset.free();if(!retained)moulds=null}};
 return root
}
