// Boardwalk information booth. Built in local metres, oriented down the -Z
// axis. Four static batches share the scene's sun and hemisphere lighting.
import * as T from './three.js?v=18a1fb25';
import {letter} from './label-art.js';
import {signTexture,printLayer} from './sign-resolution.js';

const {PI,cos,sin,hypot}=Math,step=PI/4,C=cos(step/2),S=sin(step/2);
const shell=0xffefd0,ivory=0xfff6dd,blue=0x2674ae,navy=0x103458,
      ink=0x10273d,cove=0x145080,ocean=0x3289ae,oak=0xc88b52,
      brass=0xf6b95b,bronze=0xa76a30,honey=0xffde8e;
const V=(x,y,z)=>[x,y,z];
const world=(a,u,y,r)=>[sin(a)*r-cos(a)*u,y,-cos(a)*r-sin(a)*u];
const point=(a,u,y,r)=>(du,dy,dr)=>world(a,u+du,y+dy,r+dr);
const sub=(p,q)=>[p[0]-q[0],p[1]-q[1],p[2]-q[2]];
function random45(){
 let seed=463;
 return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
}
function grain(){
 const c=document.createElement('canvas');c.width=c.height=256;
 const g=c.getContext('2d'),rand=random45();
 g.fillStyle='#f2eee9';g.fillRect(0,0,256,256);
 for(let i=0;i<264;i++){
  const y=rand()*256,x=rand()*235;
  g.beginPath();g.strokeStyle=i%3?'#71482930':'#ffffffd7';g.lineWidth=.32+rand()*1.38;
  for(let j=0;j<=32;j++){
   const p=j/32*PI*2;
   const t=y+sin(p*2+y*.03)*2.5+sin(p+y*.19)*1.56+.34*rand()+sin(3*p+x)*.52;
   if(j===0)g.moveTo(0,t);else g.lineTo(j*8,t)
  }g.stroke()
 }
 for(const [x,y] of [[63,192],[192,59],[147,143]]){
  g.fillStyle='#7b533134';g.strokeStyle='#905c3833';g.lineWidth=1;
  for(let i=1;i<6;i++){g.beginPath();g.ellipse(x,y,4*i,i,.018*i,0,PI*2);if(i<2)g.fill();else g.stroke()}
 }
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=2;
 return t
}
// Print the fascia, information roundel, folded pocket maps and lamp
// diffusers together. No external artwork or font downloads.
function artwork(){
 const c=document.createElement('canvas');c.width=1024;c.height=512;
 const g=c.getContext('2d');
 const face=g.createLinearGradient(0,0,0,220);
 face.addColorStop(0,'#1a6482');face.addColorStop(.54,'#0e4465');face.addColorStop(1,'#062940');
 g.fillStyle=face;g.fillRect(0,0,1024,230);
 for(const [i,w,col] of [[9,4,'#ffeeaa'],[17,1.6,'#e6ac63']]){
  g.strokeStyle=col;g.lineWidth=w;g.strokeRect(i,i,1024-2*i,230-2*i)
 }
 const star=(x,y)=>{
  g.save();g.translate(x,y);g.fillStyle='#ffe099';
  for(let i=0;i<4;i++){g.beginPath();g.moveTo(-10,0);g.lineTo(0,-41);g.lineTo(10,0);g.fill();g.rotate(PI/2)}
  g.strokeStyle='#d9bc7b';g.lineWidth=2.3;g.beginPath();g.arc(0,0,25,0,2*PI);g.stroke();g.restore()
 };
 star(86,115);star(938,115);
 g.font='bold 170px Georgia,serif';letter(g,'WELCOME',512,115,717,137,'#fff6d8',6);
 g.fillStyle='#0d5072';g.fillRect(0,248,264,264);
 g.beginPath();g.arc(132,380,114,0,PI*2);g.strokeStyle='#ffd794';g.lineWidth=5;g.stroke();
 g.font='bold italic 228px Georgia,serif';letter(g,'i',130,380,97,173,'#fff4c6',4);
 for(let i=0;i<3;i++){
  g.save();g.translate(282+i*159,250);g.fillStyle=['#3085a2','#ed8c54','#278483'][i];g.fillRect(0,0,154,262);
  g.fillStyle='#fff1c7';g.beginPath();g.arc(79,139,45,0,2*PI);g.fill();
  g.fillStyle='#204769';g.beginPath();g.moveTo(0,140);g.quadraticCurveTo(64,194,154,116);g.lineTo(154,262);g.lineTo(0,262);g.fill();
  g.font='bold 58px sans-serif';letter(g,'MAP',77,51,121,36,'#fff7c9');
  g.restore()
 }
 g.fillStyle='#ffce7a';g.fillRect(780,250,244,262);
 const bulb=g.createLinearGradient(794,0,1002,0);
 bulb.addColorStop(0,'#ffab44');bulb.addColorStop(.4,'#ffebaf');bulb.addColorStop(.6,'#fffbd8');bulb.addColorStop(1,'#ffb254');
 g.fillStyle=bulb;g.fillRect(794,254,213,245);
 const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;return signTexture(texture)
}

function batch(){
 const pos=[],nrm=[],uv=[],idx=[],colors=[],cache=new Map();
 // Per-face indexing preserves planed edges and a continuous wood grain.
 function face(points,color,mapping,along=false){
  const [a,b,c]=points,base=pos.length/3;
  const [x,y,z]=sub(b,a),[i,j,k]=sub(c,a);
  const X=y*k-z*j,Y=z*i-x*k,Z=x*j-y*i,len=hypot(X,Y,Z);
  if(len<1e-9)return;
  if(!cache.has(color))cache.set(color,new T.Color(color));
  const tint=cache.get(color),L=hypot(x,y,z),H=hypot(i-x,j-y,k-z);
  const offset=(a[0]+a[2])*1.74+a[1]*.132;
  for(let n=0;n<points.length;n++){
   pos.push(...points[n]);nrm.push(X/len,Y/len,Z/len);colors.push(tint.r,tint.g,tint.b);
   if(mapping)uv.push(...mapping[n]);
   else if(points.length>4){
    const p=points[n];
    uv.push(1.3*p[0],2.4*(Math.abs(Y)>Math.abs(Z)?p[2]:p[1]))
   }
   else{
    const s=n===1||n===2?L:0,t=n>=2?H:0;
    if(along||H>L)uv.push(t*1.42,s*2.97+offset);else uv.push(s*1.42,t*2.97+offset)
   }
  }
  for(let n=2;n<points.length;n++)idx.push(base,base+n-1,base+n)
 }
 function span(p,q,col){
  for(let i=0;i<p.length;i++){const j=(i+1)%p.length;face([p[i],p[j],q[j],q[i]],col)}
 }
 function finish(parent,material,name){
  const g=new T.BufferGeometry();
  g.setIndex(idx);g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('normal',new T.Float32BufferAttribute(nrm,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.computeBoundingSphere();const mesh=new T.Mesh(g,material);
  mesh.name=name;mesh.matrixAutoUpdate=false;parent.add(mesh);return mesh
 }
 return {face,span,finish}
}
function section(s,f,w,d,y,edge=0){
 const a=w*.5,b=d*.5,e=Math.min(edge,a*.8,b*.8);
 return (e?[[-a+e,b],[a-e,b],[a,b-e],[a,-b+e],[a-e,-b],[-a+e,-b],[-a,-b+e],[-a,b-e]]:
  [[-a,b],[a,b],[a,-b],[-a,-b]]).map(([u,v])=>f(u,y,v))
}
function block(s,origin,w,h,d,color,edge=0){
 const low=section(s,origin,w,d,-h/2,edge),high=section(s,origin,w,d,h/2,edge);
 s.span(low,high,color);s.face(low.slice().reverse(),color);s.face(high,color)
}
function lathe(s,f,steps,rows){
 let first;
 for(const [height,radius,col] of rows){
  const ring=[];
  for(let i=0;i<steps;i++){const a=(i+.5)*2*PI/steps;ring.push(f(sin(a)*radius,height,cos(a)*radius))}
  if(first)s.span(first,ring,col);
  else s.face(ring.slice().reverse(),col);
  first=ring
 }
 s.face(first,rows.at(-1)[2])
}
function panel(s,f,w,h,rect){
 const [x,y,dx,dy]=rect;
 s.face([f(-w/2,-h/2,0),f(w/2,-h/2,0),f(w/2,h/2,0),f(-w/2,h/2,0)],
  0xffffff,[[0,1],[1,1],[1,0],[0,0]].map(([u,v])=>[(x+dx*u)/1024,1-(y+dy*v)/512]))
}
function frame(wood,metal,glass){
 // Octagonal water table and stepped skirt. The interior floor is flush
 // with its 40 mm sill and extends slightly below the host timber deck.
 lathe(wood,V,8,[[-.018,1.061,ink],[.015,1.08,navy],[.04,1.057,oak]]);
 // Leave the work area hollow, without a cap crossing the guide's ankles.
 const edge=(y,r)=>Array.from({length:8},(_,i)=>world(-(i+.5)*step,0,y,r));
 let lip=edge(.039,1.061);
 for(const [y,r,color] of [[.095,1.061,navy],[.117,1.036,blue],[.139,1.036,ivory],[.153,1.01,shell],[.153,.884,shell],[.04,.884,navy]]){
  const row=edge(y,r);wood.span(lip,row,color);lip=row
 }
 const sides=8;
 for(let i=0;i<sides;i++){
  const a=i*step,b=a+.5*step;
  const post=(y,r=1.002)=>point(b,0,y,r);
  const part=(u,y,r,w,h,d,c,e)=>block(wood,point(a,u,y,r),w,h,d,c,e);
  // Recessed tongue and groove panels behind the rails.
  part(0,.472,.86,.726,.665,.058,navy);
  for(let k=-4;k<=4;k++){
   part(k*.076,.482,.898,.074,.586,.028,k%2?blue:0x2e7bb4,.005)
  }
  for(const y of [.178,.756]){
   part(0,y,.913,.691,.069,.063,shell,.009);
   part(0,y+(y<.2?.04:-.04),.924,.688,.019,.037,ivory,.006)
  }
  for(const v of [-1,1])part(.322*v,.468,.917,.04,.513,.045,ivory,.006);
  // Deep open serving bay. Two tall primary uprights flank the front
  // opening, keeping the player's eye line to the guide unobstructed.
  block(wood,post(.451),.14,.675,.143,shell,.017);
  block(wood,post(.199),.165,.139,.162,ivory,.013);
  block(wood,post(.728),.16,.098,.156,shell,.014);
  part(0,.809,.918,.783,.046,.176,cove);
  if(i!==0){
   part(0,.852,.918,.806,.042,.19,oak,.01);
   part(0,.828,.994,.809,.017,.035,brass);
  }
  if(i!==0&&i!==7){
   block(wood,post(1.498,.988),.105,1.33,.11,ivory,.017);
   block(wood,post(.958,.988),.13,.179,.132,shell,.01);
   block(wood,post(1.085,.988),.145,.049,.145,ivory,.013);
   block(metal,post(1.119,.988),.112,.021,.114,brass,.008);
   block(wood,post(2.095,.988),.136,.151,.141,shell,.013);
   block(wood,post(2.165,.988),.177,.075,.18,ivory,.014);
  }
  if(i>=2&&i<=6){
   part(0,1.868,.916,.716,.039,.047,ivory);
   for(const v of [-1,1])part(v*.13,2.033,.912,.025,.30,.032,shell);
   // Open transoms and fixed side glazing. Keep all three front bays clear.
   const p=point(a,0,1.368,.914);
   glass.face([p(-.328,-.487,0),p(.328,-.487,0),p(.328,.48,0),p(-.328,.48,0)],0xffffff)
  }
 }
}
function roof(wood,metal){
 const rand=random45(),tiles=[0x286daa,0x2669a2,0x286ca3,0x226397,0x205e94,0x3172a3];
 // The bevels, recessed bead, copper drip edge and shaded soffit form
 // continuous octagonal rings. Overlapping courses sit above the roof deck.
 lathe(wood,V,8,[[2.184,1.121,shell],[2.209,1.151,ivory],[2.235,1.155,shell],[2.256,1.205,navy],
  [2.277,1.24,blue],[2.291,1.293,shell],[2.361,1.293,ivory],[2.388,1.327,shell],
  [2.409,1.327,cove],[2.422,1.346,navy],[2.442,1.346,navy],[3.002,.196,cove]]);
 lathe(metal,V,8,[[2.36,1.296,brass],[2.372,1.307,brass],[2.379,1.307,bronze]]);
 for(let i=0;i<8;i++){
  const a=i*step;
  for(let row=0;row<7;row++){
   const r=1.343-row*.163,R=r-.167,y=2.441+row*.08;
   const pieces=Math.max(2,Math.round((r+R)*S/.153)),shift=row%2*.5;
   for(let t=-shift;t<-.001+pieces;t++){
    const l=Math.max(0,t)/pieces*2-1,h=Math.min(pieces,t+1)/pieces*2-1;
    const p=world(a,l*r*S+.002,y+.021,r*C),q=world(a,h*r*S-.002,y+.021,r*C);
    const P=world(a,l*R*S+.002,y+.087,R*C),Q=world(a,h*R*S-.002,y+.087,R*C);
    const tint=tiles[Math.floor(rand()*tiles.length)];
    wood.face([p,q,Q,P],tint,null,true);
    wood.face([world(a,l*r*S+.002,y,r*C),world(a,h*r*S-.002,y,r*C),q,p],0x103d69)
   }
  }
  const A=a+.5*step;
  const seam=(u,y,r)=>world(A,u,y+.011,r);
  for(const side of [-1,1]){
   const s=.025*side;
   const strip=[seam(0,2.464,1.356),seam(s,2.437,1.357),seam(s,3.004,.19),seam(0,3.039,.19)];
   wood.face(side<0?strip.reverse():strip,0x5b99bc)
  }
 }
 // Turned bronze cap and finial, entirely under the quest indicator.
 lathe(wood,V,8,[[2.997,.225,navy],[3.032,.232,blue],[3.053,.178,ivory],[3.111,.081,cove]]);
 lathe(metal,V,24,[[3.098,.082,bronze],[3.126,.081,brass],[3.133,.045,honey],
  [3.154,.05,brass],[3.176,.046,brass],[3.202,.028,honey],[3.216,.004,brass]]);
}
function furnishings(wood,metal,print){
 const b=(u,y,r,w,h,d,c,edge=.008,m=wood)=>block(m,point(0,u,y,r),w,h,d,c,edge);
 // Varnished counter with a rounded bullnose, double trim and two corbels.
 b(0,.848,.905,1.253,.064,.352,oak,.064);
 b(0,.826,1.077,1.12,.018,.014,brass,.004,metal);
 for(const side of [-1,1]){
  const u=.369*side;
  b(u,.755,1.003,.083,.116,.142,ivory,.01);
  b(u,.679,.972,.067,.06,.094,shell,.008);
  b(u,.642,.948,.051,.054,.065,shell,.008)
 }
 // Embossed porcelain information badge fixed to the public face.
 const at=(x,y,z)=>[-x,.462+z,-.956-y];
 lathe(metal,at,40,[[-.052,.201,bronze],[.009,.216,brass],[.022,.204,honey],[.027,.192,bronze]]);
 const center=[0,.462,-.985],uv=(u,v)=>[(132+126*u)/1024,1-(380-126*v)/512];
 const loc=(u,v)=>[-u*.191,.462+v*.191,-.985];
 for(let i=0;i<40;i++){
  const t=i*PI/20,T=t+PI/20;
  print.face([center,loc(cos(t),sin(t)),loc(cos(T),sin(T))],0xffffff,[uv(0,0),uv(cos(t),sin(t)),uv(cos(T),sin(T))])
 }
 // Brass counter bell with a push button.
 lathe(metal,point(0,.421,.88,.938),24,[[0,.079,bronze],[.013,.078,ink],[.02,.068,bronze],[.032,.069,brass],
  [.057,.059,brass],[.072,.042,honey],[.08,.012,brass],[.092,.011,bronze],[.097,.023,brass],[.106,.022,honey]]);
 // Three differently bound maps fanned out in a wooden slotted holder.
 b(-.423,.943,.899,.278,.125,.147,navy,.018);
 for(let j=0;j<3;j++){
  const x=-.483+j*.06,r=.908+j*.026;
  b(x,1.049,r,.125,.213,.022,ivory,.003);
  panel(print,point(0,x,1.049,r+.0115),.124,.21,[285+j*159,252,148,256])
 }
 b(-.423,.984,.976,.268,.013,.016,brass,.003,metal);
 // Wide sign for approaching players. Four screws fasten the layered
 // enamel plaque to the front posts, below the metal roof flashing.
 b(0,2.323,1.237,1.739,.414,.085,navy,.041);
 b(0,2.323,1.284,1.692,.387,.041,brass,.019,metal);
 panel(print,point(0,0,2.323,1.305),1.664,.365,[3,3,1018,224]);
 for(const side of [-1,1]){
  const u=side*.857;
  // Nautical lamp brackets. The luminous panels face outwards all around.
  b(u,1.928,.447,.053,.052,.18,bronze,.006,metal);
  b(u,1.928,.564,.224,.045,.052,brass,.008,metal);
  b(u,1.873,.574,.03,.104,.03,bronze,.006,metal);
  lathe(metal,point(0,u,1.537,.57),8,[[0,.053,bronze],[.021,.112,brass],[.053,.109,bronze],[.057,.088,brass]]);
  lathe(metal,point(0,u,1.766,.57),8,[[0,.093,brass],[.028,.136,bronze],[.067,.054,brass],[.075,.044,honey]]);
  for(let i=0;i<8;i++){
   const dir=i*step,ptr=point(dir,0,1.679,.087);
   panel(print,(x,y,z)=>{const p=ptr(x,y,z);p[0]-=u;p[2]-=.57;return p},.073,.175,[794,254,210,241]);
   if(i%2===0)b(u+sin(dir+step*.5)*.098,1.679,.57+cos(dir+step*.5)*.098,.013,.196,.013,bronze,.002,metal)
  }
 }
}
export function buildKiosk45(scene,x,y,z,signal){
 const kiosk=new T.Group();kiosk.position.set(x,y,z);kiosk.name='Welcome • boardwalk guide';
 if(signal?.aborted)return kiosk;
 const wood=batch(),metal=batch(),print=batch(),glass=batch();
 frame(wood,metal,glass);roof(wood,metal);furnishings(wood,metal,print);
 const timber=grain(),labels=artwork();
 const paint=new T.MeshStandardMaterial({map:timber,bumpMap:timber,bumpScale:.0021,
  vertexColors:true,roughness:.61,metalness:.033,side:T.DoubleSide});
 // Baked lamplight falloff on the timber only. Warm pools beneath the
 // fixtures do not add lights, shadow passes or nearby shader variants.
 paint.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 boothPos;\n'+shader.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\nboothPos=position;');
  shader.fragmentShader='varying vec3 boothPos;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 q=vec3(abs(boothPos.x),boothPos.y,boothPos.z)-vec3(.857,1.67,-.57);
   float glow=max(0.,1.-dot(q,q)*1.26);
   float bounce=max(0.,1.-abs(boothPos.y-1.47)*1.3);
   outgoingLight+=diffuseColor.rgb*(vec3(.10,.095,.086)+vec3(1.08,.505,.156)*glow*glow+vec3(.11,.063,.022)*bounce);
   #include <opaque_fragment>`);
 };
 const hardware=new T.MeshStandardMaterial({vertexColors:true,metalness:.52,roughness:.32,
  side:T.DoubleSide,emissive:0x633911,emissiveIntensity:.41});
 const surface=wood.finish(kiosk,paint,'Seaside millwork • glazed cedar shingles');
 surface.castShadow=true;
 metal.finish(kiosk,hardware,'Bronze fittings • hand bell');
 print.finish(kiosk,printLayer(new T.MeshBasicMaterial({map:labels,toneMapped:false,side:T.DoubleSide})),'Welcome • pocket maps and lanterns');
 glass.finish(kiosk,new T.MeshStandardMaterial({color:0xaddffe,metalness:.16,roughness:.18,transparent:true,opacity:.125,depthWrite:false,side:T.DoubleSide,forceSinglePass:true}),'Wind screens');
 scene.add(kiosk);
 signal?.addEventListener('abort',()=>{
  kiosk.removeFromParent();timber.dispose();labels.dispose();
  for(const o of kiosk.children){o.geometry.dispose();o.material.dispose()}
 },{once:true});
 return kiosk
}
