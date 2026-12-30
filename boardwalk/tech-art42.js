import * as T from './three.js';
import {createCycle682} from './cycle-art682.js';
import {createSovereignArt} from './sovereign-art29.js';

// +Z points downrange. Handled props put the palm at the origin.
// Bake hard surfaces by finish. Only the two rotors and bike mechanics move.
const ink=0x162339,metal=0xb5c5d3,white=0xe5f4ff,orange=0xff5330,sea=0x1498ac,
 ice=0x44fafe,sun=0xffcd51,pink=0xff55bc,blue=0x4073fa,lit=[ice,sun,pink];
const tau=Math.PI*2,carbon=0x10141a,copper=0xcf8847,slate=0x345371,brass=0xe8b460,glassBlue=0x174968;
function batch42(){
 const bins=new Map(),P=new T.Vector3(),N=new T.Vector3(),normal=new T.Matrix3(),I=new T.Matrix4();
 function add(geom,matrix,c){
  const finish=lit.includes(c)?2:[metal,copper,slate,brass,glassBlue].includes(c)?1:0;
  if(!bins.has(finish))bins.set(finish,{p:[],n:[],shade:[],indices:[]});
  const {p,n,shade,indices}=bins.get(finish),start=p.length/3,color=new T.Color(c);
  normal.getNormalMatrix(matrix);
  const {position,normal:norm}=geom.attributes;
  for(let j=0;j<position.count;j++){
   P.fromBufferAttribute(position,j).applyMatrix4(matrix);N.fromBufferAttribute(norm,j).applyNormalMatrix(normal);
   p.push(P.x,P.y,P.z);n.push(N.x,N.y,N.z);shade.push(color.r,color.g,color.b)
  }
  for(const i of geom.index.array)indices.push(start+i)
 }
 function grid(c,nu,nv,fn,flip=false){
  const pts=[],triangles=[];
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
   pts.push(...fn(i/nu,j/nv,i,j));const a=j*(nu+1)+i,b=a+nu+1;
   if(i<nu&&j<nv)triangles.push(...(flip?[a,b,a+1,a+1,b,b+1]:[a,a+1,b,b,a+1,b+1]))
  }
  const geom=new T.BufferGeometry();geom.setAttribute('position',new T.BufferAttribute(new Float32Array(pts),3));
  geom.setIndex(triangles);geom.computeVertexNormals();add(geom,I,c);geom.dispose()
 }
 function finish(g,dispose){
  for(const [type,{p,n,shade,indices}] of bins){
   const geom=new T.BufferGeometry();geom.setIndex(indices);
   for(const [k,v] of [['position',p],['normal',n],['color',shade]])geom.setAttribute(k,new T.BufferAttribute(new Float32Array(v),3));
   const mat=type===2?new T.MeshBasicMaterial({vertexColors:true}):new T.MeshStandardMaterial({vertexColors:true,metalness:type?.62:.12,roughness:type?.235:.386,side:T.DoubleSide});
   // Analytic softbox strips remain visible on polished metal at night.
   // No per-product light or environment texture.
   if(type===1)mat.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 rv43=reflect(-normalize(vViewPosition),normal);
     float sky43=.5+.5*rv43.y;
     float line43=1.-smoothstep(.026,.16,abs(rv43.x+.29*rv43.y-.53));
     float fill43=smoothstep(.71,.78,rv43.y)-smoothstep(.84,.96,rv43.y);
     outgoingLight+=diffuseColor.rgb*(.11+.19*sky43+.42*line43+.62*fill43)+vec3(.06,.115,.133)*line43;
     #include <opaque_fragment>`)
   };
   const m=new T.Mesh(geom,mat);g.add(m);dispose.push(()=>{geom.dispose();mat.dispose()})
  }
 }
 return {add,grid,finish}
}
// Sample a fillet on every edge. Compress the interior grid into a flat
// center panel. Keep highlights round even on a thin glass screen.
function fillet(w,h,d){
 // Use a compact silhouette for mic slots, tire lugs and pinstripes.
 if(Math.min(w,h,d)<.005||(Math.min(w,h,d)<=.008&&Math.max(w,h,d)<=.07))return new T.BoxGeometry(w,h,d);
 const r=Math.min(.031,Math.min(w,h,d)*.29,Math.max(w,h,d)*.106);
 const geo=new T.BoxGeometry(w,h,d,3,3,3),pos=geo.attributes.position,N=geo.attributes.normal;
 const axis=(p,len)=>Math.abs(p)>.34*len?Math.sign(p)*len*.5:Math.sign(p)*(len*.5-r);
 const clamp=(a,w)=>Math.sign(a)*Math.min(Math.abs(a),w*.5-r);
 for(let i=0;i<pos.count;i++){
  const x=axis(pos.getX(i),w),y=axis(pos.getY(i),h),z=axis(pos.getZ(i),d),a=clamp(x,w),b=clamp(y,h),c=clamp(z,d);
  const n=new T.Vector3(x-a,y-b,z-c).normalize();pos.setXYZ(i,a+r*n.x,b+r*n.y,c+r*n.z);N.setXYZ(i,n.x,n.y,n.z)
 }return geo
}
const cache=new Map();
// A tapered light tube with a white-hot center, colored fibre and soft
// edge. The falloff is evaluated locally without a scene bloom pass.
function beam43(group,dispose,tint,length){
 const geo=new T.CylinderGeometry(.063,.063,length,28,1,true);
 const mat=new T.ShaderMaterial({
  transparent:true,depthWrite:false,toneMapped:false,
  uniforms:{tone:{value:new T.Color(tint)},phase:{value:0}},
  vertexShader:`varying vec3 N,V,A;
   varying float u;
   void main(){
    vec4 p=modelViewMatrix*vec4(position,1.);
    u=uv.y;
    V=-p.xyz;
    A=normalMatrix*vec3(0.,1.,0.);
    N=normalMatrix*normal;
    gl_Position=projectionMatrix*p;
   }`,
  fragmentShader:`uniform vec3 tone;uniform float phase;varying vec3 N,V,A;varying float u;
   void main(){
    vec3 axis=normalize(A);
    vec3 transverse=V-dot(V,axis)*axis;
    float a=dot(normalize(N),transverse)/max(.0001,length(transverse));
    float d=sqrt(max(.0,1.-a*a));
    float end=1.-smoothstep(.956,1.,u);
    float glow=pow(1.-min(1.,d),2.);
    float pulse=pow(.5+.5*cos(phase-u*8.),4.);
    vec3 color=mix(tone,vec3(1.),1.-smoothstep(.12,.33,d));
    gl_FragColor=vec4(color,end*max(1.-smoothstep(.29,.465+.065*pulse,d),glow*.94));
    #include <colorspace_fragment>
   }`});
 const blade=new T.Mesh(geo,mat);blade.position.y=.133+length*.5;group.add(blade);
 const tube=new T.CylinderGeometry(.010,.010,length-.018,20),core=new T.MeshBasicMaterial({color:0xf2ffff});
 const bright=new T.Mesh(tube,core);bright.position.y=.132+(length-.018)*.5;group.add(bright);
 dispose.push(()=>{geo.dispose();mat.dispose();tube.dispose();core.dispose()})
}
function reservoir43(group,dispose){
 const geo=new T.SphereGeometry(1,24,16);
 const vessel=new T.MeshStandardMaterial({color:0x73f6ff,transparent:true,opacity:.39,roughness:.12,metalness:.12,depthWrite:false});
 const liquid=new T.MeshStandardMaterial({color:0x0aafcb,emissive:0x072439,roughness:.18});

 for(const [mat,x,y,z,r,h] of [[vessel,0,.172,.012,.054,.052],[liquid,0,.168,.012,.05,.025]]){
  const n=new T.Mesh(geo,mat);n.scale.set(r,h,r);n.position.set(x,y,z);group.add(n)
 }
 dispose.push(()=>{geo.dispose();vessel.dispose();liquid.dispose()})
}
// Rounded glass and machined device rails. Each surface contributes to
// an existing finish batch, including chamfers and raised camera islands.
function frame43(batch,c,x,y,z,w,h,d,r){
 const rings=[[-d*.5,.0009],[-d*.34,0],[d*.34,0],[d*.5,.0009]];
 function point(i,row){
  const a=Math.floor(i/9),u=(a+i%9/8)*Math.PI*.5;
  const [depth,pad]=rings[row],dx=a===0||a===3?1:-1,dy=a<2?1:-1;
  return [x+dx*(w*.5-r)+Math.cos(u)*(r-pad),y+dy*(h*.5-r)+Math.sin(u)*(r-pad),z+depth]
 }
 batch.grid(c,36,3,(u,v,i,j)=>point(i%36,j));
 for(const j of [0,3])batch.grid(c,36,1,(u,v,i,k)=>k?point(i%36,j):[x,y,z+rings[j][0]],!!j)
}

// Bake the device glass once, including the bathymetry, indicators and camera UI.
function glass(g,key,w,h,dispose){
 const wide=w>h,c=document.createElement('canvas');
 c.width=wide?640:288;c.height=wide?424:600;
 const ctx=c.getContext('2d'),W=c.width,H=c.height;
 ctx.beginPath();ctx.roundRect(0,0,W,H,wide?14:21);ctx.clip();
 const sky=ctx.createLinearGradient(0,0,W,H);
 sky.addColorStop(0,'#031d43');sky.addColorStop(.55,'#146589');sky.addColorStop(1,'#08b0b4');
 ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
 function circle(x,y,r,fill){
  ctx.beginPath();ctx.arc(x,y,r,0,tau);
  if(fill){ctx.fillStyle=fill;ctx.fill()}else ctx.stroke()
 }
 if(wide){
  for(let i=23;i>=0;i--){
   ctx.beginPath();
   for(let j=0;j<=110;j++){
    const f=j/110*tau,r=i*14+36+Math.sin(5*f)*14+Math.cos(3*f)*17;
    ctx.lineTo(W*.78+r*Math.sin(f),H*.48+r*.85*Math.cos(f))
   }
   ctx.fillStyle=i<2?'#fad69b':i<5?'#40d7ca':i<11?'#0ba6be':'#127598';
   if([1,4,10,16].includes(i))ctx.fill();
   ctx.strokeStyle='#b9ffff73';ctx.lineWidth=1.7;ctx.stroke()
  }
  ctx.strokeStyle='#a9ecff38';ctx.lineWidth=1.3;ctx.beginPath();
  for(let i=0;i<13;i++){ctx.moveTo(i*50,0);ctx.lineTo(i*50,H);ctx.moveTo(0,i*50);ctx.lineTo(W,i*50)}
  ctx.stroke();
  ctx.fillStyle='#031a39b8';ctx.fillRect(0,0,W,62);
  ctx.strokeStyle='#ffe88b';ctx.lineWidth=5;ctx.setLineDash([12,7]);ctx.beginPath();
  ctx.moveTo(81,322);ctx.bezierCurveTo(390,336,182,93,411,137);ctx.stroke();ctx.setLineDash([]);
  circle(411,137,16,'#ffc250');circle(411,137,7,'#163254');circle(81,322,12,'#fff');
  ctx.fillStyle='#092140cb';ctx.beginPath();ctx.roundRect(25,352,179,52,17);ctx.fill();
  ctx.fillStyle='#ffc766';ctx.font='bold 27px system-ui';ctx.fillText('2.6 NM',45,388)
 }else{
  const sea=ctx.createLinearGradient(0,240,0,523);
  sea.addColorStop(0,'#edb2a1');sea.addColorStop(.14,'#ffb66b');sea.addColorStop(.27,'#1ec4cc');sea.addColorStop(1,'#003768');
  ctx.fillStyle=sea;ctx.fillRect(0,239,W,318);
  const light=ctx.createLinearGradient(0,0,0,241);
  light.addColorStop(0,'#081d48');light.addColorStop(.63,'#5682ce');light.addColorStop(1,'#edb2a1');
  ctx.fillStyle=light;ctx.fillRect(0,0,W,241);
  circle(170,269,33,'#ffe8bc');
  for(let j=0;j<54;j++){
   const y=302+j*3.6;
   ctx.fillStyle=j%2?'#75fcff80':'#00306160';
   ctx.fillRect((207*j)%287-35,y,15+(43*j)%82,2);
   ctx.fillStyle='#ffecba88';ctx.fillRect(154+(13*j)%29,y,14+j%11,1.3)
  }
  ctx.fillStyle='#051f3b';ctx.fill(new Path2D('M0 286 L47 251 L111 295 L0 318 Z M288 270 L235 296 L288 298 Z'));
  ctx.lineWidth=3;ctx.strokeStyle='#fff';ctx.strokeRect(112,212,115,115);
  ctx.fillStyle='#001832cc';ctx.fillRect(0,459,W,H-459);
  circle(W/2,533,31);circle(W/2,533,25,'#fff');circle(W-47,533,17);
  ctx.fillStyle='#ffe898';ctx.font='bold 17px system-ui';ctx.fillText('PHOTO',111,487);
  ctx.fillStyle='#68f0ec';ctx.fillRect(32,518,30,30)
 }
 ctx.fillStyle='#efffff';ctx.font='bold '+(wide?29:22)+'px system-ui';ctx.fillText(wide?'COASTAL CHART':'CAMERA',18,40);
 ctx.fillRect(W-48,23,27,14);ctx.fillRect(W-19,26,3,7);
 const shine=ctx.createLinearGradient(0,0,W,H*.77);
 shine.addColorStop(0,'#ffffff61');shine.addColorStop(.42,'#ffffff09');shine.addColorStop(.424,'#ffffff00');
 ctx.fillStyle=shine;ctx.fillRect(0,0,W,H);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
 const geo=new T.PlaneGeometry(w-.01,h-.013),mat=new T.MeshBasicMaterial({map:tex,alphaTest:.45});
 const plane=new T.Mesh(geo,mat);plane.rotation.y=Math.PI;plane.position.set(0,.05,-.0105);g.add(plane);
 dispose.push(()=>{tex.dispose();geo.dispose();mat.dispose()})
}
export function gadget42(key){
 const g=new T.Group(),batch=batch42(),parts=new Map(),m=new T.Object3D(),dispose=[];
 g.name=key;
 const extra=[];
 const solid=()=>{const data=cache.get(key);data.refs++;
  for(const mesh of data.meshes){
   const part=mesh.clone(false);g.add(part);
   if(mesh.material.uniforms?.phase)g.light43=()=>{
    mesh.material.uniforms.phase.value=performance.now()*.0067
   }
  }
  dispose.push(()=>{if(--data.refs===0){cache.delete(key);data.release.forEach(fn=>fn())}})
 };
 function close(){g.removeFromParent();for(const f of dispose.splice(0))f()}
 if(cache.has(key)){solid();g.dispose42=close;return g}
 function part(type,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  const k=type+'_'+c+(type==='box'?'_'+[w,h,d].join('_'):'');
  if(!parts.has(k))parts.set(k,{type,c,w,h,d,list:[]});
  m.position.set(x,y,z);m.rotation.set(rx,ry,rz);if(type==='box')m.scale.setScalar(1);else m.scale.set(w,h,d);m.updateMatrix();
  parts.get(k).list.push(m.matrix.clone())
 }
 const box=(...a)=>part('box',...a),rod=(...a)=>part('rod',...a),orb=(...a)=>part('orb',...a),q=Math.PI/2;
 const barrel=(c,y,z,r,l,x=0)=>rod(c,x,y,z,r,l,r,q);
 const sides=[-1,1];
 function trim(c,x,y,z,r,t,rx=0,ry=0){
  m.position.set(x,y,z);m.rotation.set(rx,ry,0);m.scale.setScalar(1);m.updateMatrix();
  const geo=new T.TorusGeometry(r,t,6,r<.02?20:36);batch.add(geo,m.matrix,c);geo.dispose()
 }
 function hose(c,r,points){
  const curve=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)));
  const geo=new T.TubeGeometry(curve,Math.max(8,3*points.length),r,6,false);batch.add(geo,new T.Matrix4(),c);geo.dispose()
 }
 if(key==='tydal-sovereign'){
  const a=createSovereignArt(T,g),idle={active:true,x:0,y:0,z:0,yaw:0,speed:0};
  g.light43=dt=>a.update(dt,idle);g.light43(.5);dispose.push(a.dispose)
 }else if(key==='volt-bike'){
  const a=createCycle682(g);a.update({x:0,y:0,z:0,yaw:Math.PI});dispose.push(a.dispose);g.animate42=a.update;
  box(ink,0,.54,.12,.153,.156,.56,-.62);
  for(const s of sides){
   for(let j=0;j<6;j++)box(ink,s*.081,.489+j*.019,.039+j*.026,.009,.014,.008,-.62);
   box(ice,s*.078,.54,.12,.008,.035,.48,-.62);
   box(sea,s*.084,.59,-.485,.089,.16,.33);
   box(ice,s*.13,.616,-.49,.007,.025,.29);
   rod(ink,s*.024,.372,-.54,.15,.066,.15,0,0,q)
  }
  barrel(slate,.9,.564,.047,.086);barrel(metal,.9,.611,.045,.008);barrel(ice,.9,.62,.036,.016);
  trim(brass,0,.9,.63,.04,.004);
  box(ink,0,1.072,.376,.119,.025,.082,.42);
  box(ice,0,1.083,.375,.099,.008,.059,.42);
  for(const s of sides){
   // Brake hoses, shock stanchions and seat stays. The polished rings
   // sit outside the existing motor so spokes can turn unobstructed.
   hose(ink,.005,[[s*.227,1.13,.375],[s*.112,1.042,.5],[s*.063,.942,.527],[s*.057,.698,.443]]);
   hose(metal,.008,[[s*.067,.622,.443],[s*.065,.547,.454],[s*.074,.378,.5]]);
   trim(metal,s*.067,.342,.499,.093,.006,0,q);
   box(orange,s*.067,.414,.422,.028,.073,.04,-.52);
   trim(brass,s*.081,.345,.016,.086,.007,0,q);
   trim(slate,s*.085,.342,-.543,.093,.011,0,q);
   box(slate,s*.135,.53,-.49,.013,.05,.29);
   box(metal,s*.132,.657,-.51,.008,.018,.231);
   for(const z of [-.6,-.395])box(ink,s*.132,.596,z,.017,.16,.025);
   hose(ink,.014,Array.from({length:15},(_,i)=>{
    const t=-.79+i*.157;return [s*.031,.342+.367*Math.cos(t),.499+.367*Math.sin(t)]
   }))
  }
 }else if(key==='rc-car'){
  // Swept race shell, flared front fenders and smoke-glass cockpit.
  // The skin follows a continuous section from sill to hood centerline.
  box(carbon,0,.076,0,.245,.047,.423);
  function fairing(c,shape){
   batch.grid(c,28,shape.length-1,(u,v,i,j)=>{
    const [z,w,h,low]=shape[j],a=u*tau;
    return [w*Math.sign(Math.cos(a))*Math.abs(Math.cos(a))**.63,
      (h+low)*.5+(h-low)*.5*Math.sign(Math.sin(a))*Math.abs(Math.sin(a))**.68,z]
   },true)
  }
  fairing(orange,[[.235,.001,.105,.103],[.232,.105,.129,.082],[.207,.135,.144,.082],
   [.135,.138,.158,.092],[.076,.124,.157,.071],[-.048,.129,.152,.067],[-.135,.138,.154,.082],
   [-.20,.13,.147,.078],[-.213,.113,.136,.079],[-.217,.001,.116,.115]]);
  fairing(glassBlue,[[.108,.109,.15,.128],[.093,.108,.162,.135],[.026,.092,.204,.136],
   [-.048,.092,.207,.136],[-.112,.112,.173,.136],[-.13,.104,.14,.129]]);
  fairing(orange,[[.047,.084,.198,.195],[.024,.094,.21,.195],[-.053,.093,.214,.195],[-.081,.079,.2,.195]]);
  box(ink,0,.104,.233,.175,.038,.009,-.03);
  box(ink,0,.075,.225,.256,.013,.047);
  for(let j=-4;j<=4;j++)box(metal,j*.015,.104,.239,.003,.025,.002);
  for(const s of sides){
   box(slate,s*.123,.092,-.002,.028,.031,.126,.025);
   box(ice,s*.098,.123,.225,.048,.013,.016,-.12,s*.21);
   box(sun,s*.036,.152,.16,.015,.004,.112,.115);
   box(ink,s*.065,.19,-.168,.01,.09,.02,-.35);
   box(orange,s*.136,.235,-.186,.008,.043,.069,.22);
   box(orange,s*.095,.164,.038,.012,.013,.124,.56);
   box(orange,s*.107,.168,-.066,.011,.068,.012,-.11,0,s*.196);
   box(ink,s*.125,.171,.048,.023,.009,.018,-.08);
   box(0xff241a,s*.085,.113,-.211,.065,.015,.01);
   for(let i=-1;i<=1;i++)box(carbon,s*.071,.155,.126+i*.011,.03,.005,.006,.05);
   for(const z of [-.148,.148]){
    rod(carbon,s*.136,.069,z,.069,.07,.069,0,0,q);
    rod(slate,s*.17,.069,z,.048,.008,.048,0,0,q);
    rod(orange,s*.176,.069,z,.02,.006,.02,0,0,q);
    rod(carbon,s*.175,.069,z,.041,.005,.041,0,0,q);
    trim(brass,s*.177,.069,z,.042,.003,0,q);
    for(let j=0;j<6;j++){
     const a=tau*j/6;
     box(metal,s*.179,.069+.025*Math.cos(a),z+.025*Math.sin(a),.005,.035,.006,a+.22);
     rod(brass,s*.181,.069+.011*Math.cos(a),z+.011*Math.sin(a),.002,.005,.002,0,0,q)
    }
    for(let j=0;j<20;j++){
     const r=j*tau/20;
     // Tire lugs share a single low-cost bevel-free batch.
     box(0x232b32,s*.136,.069+.067*Math.cos(r),z+.067*Math.sin(r),.069,.008,.012,r,.23*(j%2?1:-1))
    }
   }
  }
  box(ink,0,.226,-.19,.274,.012,.06,.19);
  box(brass,0,.232,-.216,.269,.008,.009,.19);
  rod(ink,.066,.226,-.102,.003,.118,.003);orb(ice,.066,.287,-.102,.007,.007,.007)
 }else if(key==='pocket-phone'||key==='slate-tablet'){
  const tablet=key==='slate-tablet',w=tablet?.25:.091,h=tablet?.172:.18;
  const gx=-w*.5+.0215,gy=.05+h*.5-.022;
  // The screen is inset in a radiused alloy rail. Rear glass, paired
  // lenses, mic pinholes and antenna breaks share the same rigid batches.
  frame43(batch,metal,0,.05,0,w,h,.015,.011);
  frame43(batch,ink,0,.05,-.008,w-.003,h-.003,.004,.009);
  frame43(batch,tablet?slate:0x1b8b9b,0,.05,.007,w-.004,h-.004,.004,.01);
  frame43(batch,ink,gx,gy,.011,.031,.032,.006,.008);
  extra.push((group,trash)=>glass(group,key,w,h,trash));
  for(const s of sides){
   box(slate,s*w*.5,.073,0,.003,.028,.005);
   for(const bot of sides)box(ink,s*w*.5,.05+bot*(h*.5-.024),0,.001,.0015,.014);
   for(let i=0;i<4;i++)rod(ink,s*(.014+i*.005),.05-h*.5,.001,.0014,.001,.0014)
  }
  box(carbon,0,.05-h/2,.001,.016,.003,.006);
  for(const side of sides){
   const x=gx+side*.0066,y=gy+side*.0068;
   barrel(metal,y,.015,.0072,.003,x);barrel(ink,y,.017,.0064,.002,x);
   barrel(glassBlue,y,.018,.0048,.0018,x);barrel(blue,y+.001,.019,.002,.0007,x+.0012);
   barrel(white,y+.002,.0195,.0008,.0008,x+.0018)
  }
  barrel(white,gy+.007,.015,.003,.003,gx+.007);
  barrel(carbon,gy-.008,.015,.002,.002,gx-.007);
  trim(tablet?metal:slate,0,.044,.0091,tablet?.042:.024,.0009);
  box(ink,0,.05+h*.5-.003,-.0101,.021,.0015,.001);
 }else if(key==='remote'){
  box(ink,0,.034,0,.181,.082,.076);
  for(const side of sides){
   box(metal,side*.06,.057,.043,.054,.018,.016);
   for(let i=0;i<3;i++)barrel(i===0?orange:ice,.035+i*.01,-.04,.003,.004,side*.026)
  }
  for(const s of sides){orb(ink,.078*s,.02,0,.034,.063,.044);rod(metal,.054*s,.083,0,.009,.034,.009);rod(orange,.054*s,.102,0,.019,.012,.019)}
  box(ice,0,.077,0,.041,.005,.043);rod(ink,.04,.135,.027,.004,.16,.004)
 }else if(key==='sea-scooter'){
  // White hydrofoil, half-shell battery, wet grips and two ducted drives.
  const shell=0xfaf7ee,shade=0xb7c7c8,tint=0x243744,rotors=[];
  function lathe(c,x,y,profile,segments=36){
   batch.grid(c,segments,profile.length-1,(u,v,i,j)=>{
    const [z,r,h=r]=profile[j];return [x+Math.cos(u*tau)*r,y+Math.sin(u*tau)*h,z]
   })
  }
  lathe(shell,0,.014,[[-.151,.006],[-.148,.052,.041],[-.139,.082,.064],[-.106,.093,.076],[.008,.094,.082],[.124,.087,.077],[.164,.068,.065],[.201,.027,.032],[.205,.001]]);
  lathe(shade,0,.014,[[.033,.093,.082],[.036,.093,.082]]);
  lathe(carbon,0,.014,[[.165,.068,.062],[.19,.052,.048],[.203,.035,.032],[.212,.012,.011],[.213,0]]);
  // Swept outer tips, rounded leading edge and a low undercut on the trailing edge.
  batch.grid(shell,36,28,(u,v)=>{
   const t=u*2-1,a=tau*v,r=Math.sqrt(Math.max(0,1-t**6));
   return [.404*t,.178-.042*t*t+(.025+.007*Math.cos(a))*r*Math.sin(a),.066-.117*t*t+.108*r*Math.cos(a)]
  });
  for(const side of sides){
   for(const lag of [-.045,.102])box(shell,side*.067,.121,lag,.053,.104,.07,0,0,-side*.55);
   const x=.348*side,y=-.021;
   // Rear exit, bronze lip, deep charcoal inner shroud. Inboard/outboard guards are fixed.
   lathe(shell,x,y,[[-.138,.096],[-.125,.104],[-.094,.109],[.036,.112],[.108,.106],[.118,.1]],48);
   lathe(carbon,x,y,[[.119,.097],[.105,.09],[-.117,.089],[-.145,.094]],48);
   lathe(copper,x,y,[[.092,.108],[.11,.108],[.12,.105],[.125,.099],[.123,.092],[.117,.09]],48);
   lathe(tint,x,y,[[-.115,.106],[-.136,.106],[-.145,.101],[-.145,.092],[-.14,.089]]);
   lathe(carbon,x,y,[[-.15,.004],[-.144,.023],[-.105,.028],[.079,.031],[.11,.023],[.116,.003]]);
   for(const end of [-.138,.104]){
    for(let j=0;j<3;j++)box(carbon,x,y,end,.187,.005,.008,0,0,Math.PI*j/3+.26);
    for(const r of [.053,.077])lathe(carbon,x,y,[[end-.003,r-.002],[end+.003,r-.002],[end+.003,r+.002],[end-.003,r+.002],[end-.003,r-.002]])
   }
   const rotor=new T.Group(),blades=batch42();rotor.name='Ducted impeller';rotor.position.set(x,y,-.009);g.add(rotor);rotors.push(rotor);
   for(let j=0;j<6;j++)blades.grid(copper,9,7,(t,v)=>{
    const r=.021+t*.064,theta=tau*j/6+side*(.47*t+(.15+.61*Math.sin(.38+2.72*t))*(v-.5));
    return [Math.cos(theta)*r,Math.sin(theta)*r,(v-.5)*(.047-.024*t)+.019*t*t]
   });
   blades.finish(rotor,dispose);
   box(shell,side*.203,0,0,.253,.048,.056);
   rod(tint,side*.203,0,0,.024,.167,.024,0,0,q);
   for(let j=-6;j<=6;j++)rod(carbon,side*(.202+j*.009),0,0,.0248,.003,.0248,0,0,q);
   box(orange,side*.196,.021,.013,.037,.014,.02);
   for(const k of [.1,.281])rod(shade,side*k,0,0,.032,.018,.032,0,0,q);
   for(let j=0;j<3;j++)box(tint,side*.094,.011,-.074+.013*j,.005,.037,.007,.22);
   barrel(metal,.099,.143,.008,.011,side*.049);
   // Curved seam between motor pods, swept cooling fins and the outer
   // ceramic shell. Keep all details clear of the two hand targets.
   trim(brass,x,y,.122,.102,.0035);trim(metal,x,y,-.112,.106,.003);
   for(const a of [.72,1.57,2.42,3.99,4.86,5.61]){
    barrel(slate,y+.102*Math.sin(a),.119,.003,.004,x+.102*Math.cos(a))
   }
   for(const u of [-.06,-.042,-.024,-.006])box(tint,x+side*.111,y,u,.003,.052,.008,-.43);
   box(shade,x+side*.111,y,.021,.004,.059,.008,-.43);
   for(const z of [-.033,.033]){
    box(tint,side*.09,.027,z,.012,.024,.016);
    box(ice,side*.095,.027,z,.004,.012,.005)
   }
   hose(shade,.004,[[side*.018,.163,.167],[side*.14,.156,.148],[side*.25,.143,.106],[side*.36,.125,.025]]);
   trim(tint,side*.107,0,0,.028,.004,0,q);
   trim(copper,side*.268,0,0,.027,.003,0,q)
  }
  trim(metal,0,.014,.2,.035,.004);
  barrel(tint,.014,.213,.021,.01);barrel(glassBlue,.014,.219,.014,.005);
  box(tint,0,.091,-.062,.074,.014,.054);
  for(let j=0;j<4;j++)box(ice,-.0225+j*.015,.099,-.061,.009,.003,.018);
  g.turnFan42=angle=>{rotors[0].rotation.z=angle;rotors[1].rotation.z=-angle};
 }else{
  rod(ink,0,.011,0,.025,.177,.025);for(let j=0;j<5;j++)rod(metal,0,-.069+.029*j,0,.026,.006,.026);
  // Knurled collars on a rubberized grip with a recessed power rocker.
  for(let i=0;i<12;i++){
   const a=i*tau/12;box(carbon,.025*Math.cos(a),.002,.025*Math.sin(a),.004,.112,.002,0,-a)
  }
  rod(carbon,0,-.081,0,.027,.012,.027);
  box(metal,.026,.046,0,.007,.025,.014);box(sun,.030,.048,0,.004,.015,.009);
  if(key==='pulse-saber'||key==='glow-wand'){
   const blade=key==='pulse-saber',l=blade?.92:.38;
   rod(metal,0,.093,0,.035,.066,.035);rod(sun,0,.113,0,.038,.009,.038);
   for(let j=0;j<4;j++)rod(carbon,0,.079+j*.007,0,.036,.002,.036);
   for(const s of sides){
    box(ink,s*.03,.113,0,.014,.082,.037,0,0,-s*.084);box(metal,s*.038,.12,0,.004,.047,.016);
    for(const y of [.095,.138])rod(copper,s*.04,y,0,.004,.004,.004,0,0,q)
   }
   const tint=blade?ice:pink;
   for(const s of sides)for(let j=0;j<3;j++){
    const y=.098+j*.011;
    box(slate,0,y,.035*s,.028,.006,.005);
    box(tint,0,y,.037*s,.014,.003,.002)
   }
   trim(brass,0,.067,0,.035,.002,q);
   trim(metal,0,-.086,0,.024,.003,q);
   for(let j=0;j<3;j++)rod(j===1?tint:slate,0,.13+.008*j,0,.035-.003*j,.008,.035-.003*j);
   extra.push((group,trash)=>beam43(group,trash,tint,l));
   if(!blade){
    // A faceted prism and two open orbital halos at the wand tip.
    trim(brass,0,.518,0,.091,.005);
    trim(sun,0,.518,0,.068,.003,0,.72);
    batch.grid(pink,8,2,(u,v,i,j)=>[Math.cos(u*tau)*(j===1?.042:0),.454+v*.138,Math.sin(u*tau)*(j===1?.042:0)]);
    for(let i=0;i<8;i++){
     const a=i*Math.PI*.25,r=i%2?.075:.105;
     orb(i%2?white:sun,r*Math.cos(a),.518+r*Math.sin(a),0,.008,.008,.008)
    }
   }
  }else if(key==='bubble-jet'){
   barrel(0x086e86,.086,.032,.061,.217);barrel(orange,.086,.125,.069,.05);barrel(metal,.086,.154,.055,.018);
   orb(ink,0,.086,-.069,.061,.061,.03);
   for(let j=0;j<7;j++)barrel(ink,.086,.048+j*.007,.063,.003);
   for(const s of sides){
    box(white,.059*s,.089,-.014,.009,.024,.092);
    box(ice,.064*s,.089,-.012,.004,.009,.06);
    for(const k of [-.043,.019])rod(metal,.065*s,.089,k,.004,.005,.004,0,0,q)
   }
   box(ink,0,.024,.046,.019,.059,.012,-.35);box(orange,0,.032,.033,.014,.032,.012,.15);
   rod(ink,0,.135,.012,.054,.023,.054);rod(metal,0,.154,.012,.055,.007,.055);
   extra.push(reservoir43);
   for(const [x,y,z,r] of [[-.023,.194,.017,.006],[.011,.2,.032,.004],[.026,.192,.022,.009]])orb(white,x,y,z,r,r,r);
   trim(copper,0,.154,.012,.052,.003,q);
   barrel(ink,.086,.166,.039,.017);trim(slate,0,.086,.168,.047,.003);
   for(let i=0;i<6;i++)trim(metal,.025*Math.sin(i*1.047),.086+.025*Math.cos(i*1.047),.177,.008,.0018);
   barrel(glassBlue,.086,.175,.012,.009);trim(brass,0,.086,.181,.011,.002);
   for(const s of sides){
    hose(slate,.005,[[s*.011,.049,.072],[s*.011,.002,.065],[s*.011,-.006,.021]]);
    for(let j=0;j<4;j++)box(ink,.056*s,.065,-.043+j*.011,.007,.011,.006,.24)
   }
   for(let i=0;i<6;i++)barrel(ice,.086+.025*Math.cos(i*1.047),.176,.007,.004,.025*Math.sin(i*1.047))
  }else{
   barrel(metal,.072,.026,.027,.16);barrel(ink,.072,.101,.032,.046);barrel(glassBlue,.072,.131,.015,.01);
   trim(pink,0,.072,.137,.012,.002);
   orb(pink,0,.072,.138,.006,.006,.004);
   orb(white,-.002,.074,.141,.002,.002,.001);
   for(const s of sides){
    trim(metal,0,.072,.11+s*.011,.0316,.0012);
    box(slate,s*.026,.072,.003,.005,.029,.045);
    for(let j=0;j<4;j++)box(j<3?ice:ink,s*.029,.072,-.013+.01*j,.002,.014,.005);
    hose(ink,.004,[[s*.014,.047,.057],[s*.014,.012,.048],[s*.014,.003,.027]]);
    box(orange,s*.003,.035,.031,.013,.027,.008,-.23)
   }
   barrel(orange,.072,-.035,.029,.017);
   for(let i=0;i<5;i++)barrel(carbon,.072,.084+.007*i,.033,.003);
   barrel(copper,.072,.122,.024,.006);barrel(carbon,.072,.125,.018,.006);
   barrel(ink,.072,-.052,.022,.019);barrel(ice,.072,-.063,.008,.004);
   box(ink,0,.1,.031,.016,.009,.045);box(orange,0,.106,.026,.012,.004,.021);
   for(const side of sides)for(let j=0;j<3;j++)box(carbon,side*.027,.072,.032+.009*j,.003,.019,.004,-.26)
  }
 }
 for(const {type,c,list,w,h,d} of parts.values()){
  const geom=type==='box'?fillet(w,h,d):type==='rod'?new T.CylinderGeometry(1,1,1,Math.max(w,d)<.012?12:28):new T.SphereGeometry(1,w<.01?12:24,w<.01?8:16);
  for(const mat of list)batch.add(geom,mat,c);geom.dispose()
 }
 if(key==='sea-scooter'||key==='volt-bike'||key==='tydal-sovereign')batch.finish(g,dispose);
 else{
  const template=new T.Group(),release=[];batch.finish(template,release);for(const f of extra)f(template,release);cache.set(key,{refs:0,meshes:template.children,release});solid()
 }
 g.dispose42=close;return g
}
