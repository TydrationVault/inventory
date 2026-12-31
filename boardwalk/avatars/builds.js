// Body shapes for both authored skins. All dimensions are in metres in the
// supplied GLB bind space. Shape state is private to the rendered actor.
const preset=(name,build,muscle,chest=0,arms=0,waist=0,hips=0,legs=0,shoulders=0,height=0)=>
 Object.freeze({name,build,muscle,height,shoulders,chest,arms,waist,hips,legs});
export const builds=Object.freeze([
 preset('Slim',-100,-12,-14,-8,-8,-10,-13,-21),
 preset('Average',0,0),
 preset('Athletic',-20,67,22,10,-31,0,15,18),
 preset('Muscular',12,100,44,56,-48,0,36,54),
 preset('Broad',58,10,46,18,36,33,22,100),
 preset('Curvy',37,-13,40,2,-85,100,47,-14),
 preset('Full',100,-22,15,20,39,47,17,17)
]);
const stateByMesh=new WeakMap(),variantsBySource=new WeakMap();
const clamp=(v,l=-1,h=1)=>Math.min(h,Math.max(l,v));
function ramp(x,a,b){
 const t=clamp((x-a)/(b-a),0,1);
 return t*t*(3-2*t)
}
function hill(x,a,b,c){
 return x<b?ramp(x,a,b):1-ramp(x,b,c)
}
function mix(a,b,t){return a+(b-a)*t}
// The authored standing heights are 1.80 m and 1.70 m. The entire
// skeleton, equipment and stride use one uniform scale. The old height
// slider is left exact (including out-of-range saves) until a new inch
// value is selected. Never scale just the vertical axis.
function statureScale(body,spec,legacy){
 const inches=spec.stature;
 if(!Number.isInteger(inches)||inches<48||inches>77)return legacy;
 return inches*.0254/(body==='female'?1.70:1.80)
}
function fields(body,spec){
 const female=body==='female',n=k=>clamp(Math.round(+spec[k]||0)/100);
 const b=n('build'),m=n('muscle'),s=n('shoulders'),w=n('waist'),h=n('hips'),c=n('chest'),l=n('legs'),a=n('arms');
 const strong=Math.max(0,m),soft=Math.max(0,-m),full=Math.max(0,b),lean=Math.max(0,-b),bulk=full-.74*lean;
 const waist=clamp(.26*bulk-.043*strong+.027*soft+.162*w,-.294,.365);
 const chest=clamp(.154*bulk+.061*m+.13*c,-.252,.235);
 const hip=clamp(.175*bulk+.017*strong+.123*h,-.225,.256);
 const leg=clamp(.19*bulk+.106*strong-.055*soft+.205*l,-.32,.37);
 const arm=clamp(.197*bulk+.173*strong-.073*soft+.208*a,-.315,.416);
 const shoulder=clamp(.072*bulk+.041*m+.025*c,-.09,.103);
 const neck=clamp(.123*bulk+.072*m+.017*c,-.147,.192);
 const hand=clamp(.055*b+.039*m+.022*a,-.085,.093);
 const mid=(female?.151:.185)*waist,ribs=(female?.129:.174)*chest,seat=(female?.196:.174)*hip;
 const stride=(female?.028:.032)*s;
 // Movement clearance comprises the torso envelope and the sleeve itself.
 // Limit the corrective translation for a narrow build with broad shoulders.
 const occlusion=Math.max(mid,seat*.91,ribs)+(female?.047:.062)*arm;
 const spread=occlusion*(female?.88:occlusion>0?.694:.83);
 const outward=clamp(spread+stride*(1-clamp((female?7.9:5.5)*occlusion,0,.50)),female?-.035:-.042,female?.080:.081);
 const faceShape=n('faceShape'),jaw=n('jaw'),cheeks=n('cheeks'),nose=n('nose'),eyes=n('eyes'),eyebrows=n('eyebrows'),lips=n('lips'),ears=n('ears');
 const faceActive=!!(faceShape||jaw||cheeks||nose||eyes||eyebrows||lips||ears);
 const key=[b,m,c,a,w,h,l,faceShape,jaw,cheeks,nose,eyes,eyebrows,lips,ears].join(',');
 return {female,faceActive,faceShape,jaw,cheeks,nose,eyes,eyebrows,lips,ears,full,lean,strong,soft,bulk,waist,chest,hip,leg,arm,hand,shoulder,neck,c,w,h,
  scale:statureScale(body,spec,1+n('height')*.15),armOffset:outward-stride,key,neutral:!faceActive&&!b&&!m&&!c&&!a&&!w&&!h&&!l}
}

// The sleeves follow the rest rig from the deltoid through the bent elbow
// to the cuff. Cross sections are perpendicular to the local limb axes.
function sleeve(o,p,x,y,z){
 const f=p.female;
 const ex=f?.237:.309,ey=f?1.15:1.184,ez=f?-.041:-.077;
 const ux=f?.454:.501,uy=f?-.889:-.841,uz=f?-.062:-.204;
 const vx=f?.539:.589,vy=f?-.807:-.795,vz=f?.248:.172;
 const a=x-ex,b=y-ey,c=z-ez;
 const u=a*ux+b*uy+c*uz,v=a*vx+b*vy+c*vz;
 const t=ramp((u+v)*.5,-.071,.071),dist=mix(u,v,t);
 const x0=ex+mix(u*ux,v*vx,t),y0=ey+mix(u*uy,v*vy,t),z0=ez+mix(u*uz,v*vz,t);
 const L=f?.234:.254;
 const biceps=hill(dist,-L*1.35,-L*.605,-.012);
 const forearm=hill(dist,-.01,.075,L*.94);
 const cap=hill(dist,-L-.08,-L,-.106);
 const arm=p.arm*(.62+.48*biceps+.135*forearm+.21*cap)+p.strong*(.11*biceps+.029*forearm);
 const pad=cap*(.014*p.strong+.019*p.bulk+.008*p.c);
 const width=arm*(x-x0)+pad;
 const capEdge=ramp(x,f?.123:.171,f?.182:.24);
 const round=capEdge*(f?.043:.031)*(Math.max(0,p.arm)+.11*p.full);
 const lift=arm*(y-y0)+cap*(.010*p.strong+.005*p.bulk-round);
 const depth=arm*(z-z0)+p.strong*.007*biceps;
 // Keep the palm centres and socket axes invariant. Add volume at the edge
 // of the hand and back of the knuckles, leaving the contact pad in place.
 const hand=ramp(dist,L-.055,L+.027);
 const wx=x-(f?.364:.46),wy=y-(f?.96:.983),wz=z-(f?.019:-.034);
 const axis=f?(-.918*wx-.361*wy-.111*wz):(-.912*wx-.413*wy+.014*wz);
 const spread=p.hand*axis;
 o.x=mix(width,spread*(f?-.918:-.912),hand);
 o.y=mix(lift,spread*(f?-.361:-.413),hand);
 o.z=mix(depth,p.hand*Math.min(.003,wz-(f?.018:0)),hand)
}
// Face is one surface with the original beard, ear accessories and hair.
// Shape the lower face using the eye line and nose tip of each bind pose.
// Keep the brow, eyes, lip corners and temple attachments in place.
function lowerFace(q,p,x,y,z){
 const f=p.female,side=x<0?-1:1,ax=Math.abs(x)*1000,depth=z*1000;
 const d=(f?1551:1660)-1000*y;
 if(d< -52||d>148||ax>113||depth< -54)return;
 // Preserve the painted features as complete patches. Spacing translates
 // each eye with its lid, and brow height stops below the hairline.
 if(p.eyes){
  const sideMask=ramp(ax,3,f?20:18)*(1-ramp(ax,f?48:46,f?67:63));
  const upper=ramp(d,f?-28:-20,f?-12:-9)*(1-ramp(d,f?12:10,f?32:29));
  const field=ramp(depth,f?57:29,f?83:57)*(1-ramp(depth,f?90:78,f?99:91));
  q.x+=side*(f?.0028:.0026)*p.eyes*upper*sideMask*field;
 }
 if(p.eyebrows){
  const h=ramp(d,f?-49:-39,f?-33:-26)*(1-ramp(d,f?-24:-17,f?-9:-6));
  const band=ramp(ax,3,15)*(1-ramp(ax,48,f?66:63));
  const slope=f?.40*Math.max(0,ax-19):0;
  const surface=ramp(depth,f?59:39,f?86:60)*(1-ramp(depth+slope,f?102:80,f?109:89));
  q.y+=.0029*p.eyebrows*h*band*surface;
 }
 if(p.lips){
  const edge=ramp(ax,0,23)*(1-ramp(ax,29,53));
  const region=hill(d,42,f?66:64,87)*ramp(depth,f?52:39,f?83:63);
  q.x+=side*.0032*edge*region*p.lips
 }
 if(p.ears){
  const near=ramp(ax,f?70:66,f?85:82)*hill(d,f?3:1,f?22:29,f?42:57)*(1-ramp(ax,f?88:90,f?97:106));
  const zBand=f?hill(depth,-10,2,18):hill(depth,-40,-17,4);
  q.x+=side*.0031*p.ears*near*zBand
 }

 if(d<8||d>148||ax>80||depth< -22)return;
 const mask=ramp(depth,f?-5:-18,f?36:26)*(1-ramp(ax,f?40:47,f?64:71));
 const sideFace=ramp(ax,4,42);
 // Maintain lip width as jaw and cheek volume change. Share the
 // deformation budget for the three controls at extreme combinations.
 const lip=hill(d,33,63,92)*(1-ramp(ax,15,47));
 const scale=(1-.23*ramp(Math.abs(p.faceShape)+Math.abs(p.jaw)+Math.abs(p.cheeks),1.05,3))*
  (1-.23*p.full-.09*p.lean-.08*p.strong);
 const local=mask*scale*(1-.90*lip);
 if(p.faceShape){
  const s=p.faceShape*mask*scale;
  const chin=hill(d,48,f?103:114,148);
  const taper=hill(d,11,58,119)*sideFace;
  q.y-=(f?.0077:.0084)*chin*s;
  q.x-=side*.0024*taper*s*(1-.86*lip);
  q.z+=.0011*chin*s
 }
 if(p.jaw){
  const s=local*p.jaw;
  const angle=hill(d,40,f?84:90,127);
  const edge=ramp(ax,11,41);
  q.x+=side*(f?.0060:.0068)*angle*edge*s;
  q.z+=.0022*hill(d,64,f?95:106,133)*(1-ramp(ax,10,42))*s
 }
 if(p.cheeks){
  const s=p.cheeks*hill(d,11,37,71)*local*sideFace;
  q.x+=side*.0044*s;
  q.y+=.0009*s;
  q.z+=(f?.0049:.0046)*s
 }
 if(p.nose){
  const width=1-ramp(ax,6,25);
  const bridge=ramp(depth,f?89:66,f?108:88);
  const s=width*hill(d,10,f?34:35,53)*bridge*p.nose;
  q.z+=(f?.0045:.0054)*s;
  q.x+=.15*x*s
 }
}

function project(q,p,x,y,z){
 if(p.inseam){
  // Bring the inside of the wide trouser cuff in along its local axis
  // while leaving the shoes and outside silhouette in place.
  const side=Math.sign(x),ax=Math.abs(x),across=ax+.096*y;
  const cloth=(1-ramp(across,.086,.185))*ramp(y,.153,.173)*ramp(ax,0,.019);
  const seam=(.043-.016*ramp(y,.26,.58))*(1-ramp(y,.646,.807));
  q.x=x+side*cloth*seam;q.y=y;q.z=z;return
 }
 if(y<.238||y>1.65){
  q.x=x;q.y=y;q.z=z;
  if(p.faceActive&&y>1.65)lowerFace(q,p,x,y,z);
  return
 }
 const f=p.female,ax=Math.abs(x),side=x<0?-1:1;
 let dx=0,dy=0,dz=0;
 if(y<.985){
  // Shape the outside seam of each trouser leg more than the inseam.
  // Preserve the hem, shoe fit and room for the opposing leg in stride.
  const seat=ramp(y,.655,f?.915:.906),bend=f?.542:.508;
  const axis=(f?.182:.187)-.096*y;
  const z0=-.062+.044*ramp(y,.26,.59);
  const calf=hill(y,.238,bend-.131,bend+.022),quad=hill(y,bend-.043,.688,.874);
  const taper=ramp(y,.238,bend-.089);
  const width=p.leg*(.54+.32*calf+.34*quad)+p.strong*(.041*calf+.062*quad);
  const u=ax-axis;
  const seam=.40+.60*ramp(u,-.078,.029);
  const legX=(u*width*seam+.012*p.leg)*ramp(ax,.001,.056)*taper;
  const legZ=(width*(z-z0)+p.strong*(.008*quad-.007*calf))*taper;
  const sideHip=ax*p.hip*(.934+.11*ramp(z,-.104,.038));
  const back=1-ramp(z,-.102,.038);
  const seatZ=(z+.027)*p.hip*(.68+.51*back)-.012*p.h*back;
  dx=mix(legX,sideHip,seat);
  dz=mix(legZ,seatZ,seat)
 }
 if(y>.848&&y<(f?1.475:1.567)){
  // The side, front and back respond independently. In front, the upper
  // chest and lower abdomen have separate peaks. On the back the scapula
  // and waist transition gradually into the existing clothing.
  const y0=f?.909:.882,ym=f?1.063:1.041,yc=f?1.243:1.269,ys=f?1.36:1.408;
  const mid=ramp(y,y0,ym),rib=ramp(y,ym,yc),shoulder=ramp(y,yc,ys);
  const neck=ramp(y,ys,f?1.467:1.556);
  const belt=mix(p.hip,p.waist,mid);
  const sideChest=mix(belt,p.chest,rib);
  const sideWidth=mix(sideChest,p.shoulder,shoulder);
  const front=ramp(z,-.046,.067),back=1-ramp(z,-.102,.038);
  const belly=hill(y,y0-.087,ym-.025,yc+.022);
  const pec=hill(y,ym+.018,yc+.031,ys+.084);
  const backZ=(z+.027)*p.hip*(.68+.51*back)-.012*p.h*back;
  const waistZ=(z+.029)*p.waist*(.71+.25*front);
  const chestZ=(z+.031)*p.chest*(.80+.36*front);
  const torsoZ=mix(mix(mix(backZ,waistZ,mid),chestZ,rib),(z+.032)*p.shoulder,shoulder);
  const center=1-.43*ramp(ax,.04,.165);
  const stomach=.031*p.full-.008*p.lean+.011*p.soft-.004*p.strong+.012*p.w;
  const chest=.012*p.strong+.009*p.c+.005*p.bulk;
  const trunkX=ax*sideWidth*(1-neck);
  const trunkY=(.011*p.strong+.004*p.bulk)*shoulder*(1-neck);
  const trunkZ=(torsoZ+front*center*(belly*stomach+pec*chest)-back*pec*.006*p.strong)*(1-neck);
  const t=ramp(y,.848,.973);
  dx=mix(dx,trunkX,t);dy=trunkY;dz=mix(dz,trunkZ,t)
 }
 // Face and neck. Keep the brow, eyes, mouth and hairlines invariant.
 const jaw=f?1.468:1.574;
 if(y>jaw-.152&&y<jaw+.080){
  const neck=hill(y,jaw-.152,jaw-.059,jaw+.004)*(1-ramp(ax,.064,.102))*(1-ramp(-z,.060,.117));
  const cheeks=hill(y,jaw-.047,jaw+.012,jaw+.069)*ramp(z,f?-.034:-.051,.039)*(1-ramp(ax,.074,.111));
  const chin=hill(y,jaw-.072,jaw-.026,jaw+.008)*ramp(z,.028,.076);
  dx+=ax*(neck*p.neck+cheeks*(.145*p.full-.092*p.lean+.058*p.strong)*ramp(ax,.011,.052));
  dy-=chin*(.004*p.full+.002*p.soft);
  dz+=(z+.018)*neck*p.neck+cheeks*ramp(ax,.019,.051)*(.004*p.full-.002*p.lean)+chin*(.003*p.strong+.002*p.full)
 }
 if(y>.748&&y<(f?1.44:1.52)){
  const edge=f?.148+.46*Math.max(0,1.19-y)-.189*Math.max(0,y-1.19):.218+.56*Math.max(0,1.16-y)-.248*Math.max(0,y-1.16);
  const band=(f?.041:.049)+.03*ramp(y,1.10,1.35);
  const mask=ramp(ax,edge-band,edge+band)*ramp(y,.748,.814)*(1-ramp(y,f?1.351:1.428,f?1.44:1.52));
  if(mask){
   sleeve(q,p,ax,y,z);
   dx=mix(dx,q.x,mask);dy=mix(dy,q.y,mask);dz=mix(dz,q.z,mask)
  }
 }
 q.x=x+side*dx;q.y=y+dy;q.z=z+dz;
 if(p.faceActive&&y>1.40)lowerFace(q,p,x,y,z)
}

// Derive normals from the differential of each fitted local patch. This
// preserves authored seams, the UV topology and the tangents of the fabric.
function resculpt(src,g,p,wear){
 const A=src.attributes,B=g.attributes,X=A.position.array,Y=B.position.array;
 const N=A.normal?.array,M=B.normal?.array,T=A.tangent?.array,U=B.tangent?.array;
 const v={x:0,y:0,z:0},u={...v},w={...v},eps=.00012;
 Y.set(X);if(M)M.set(N);if(U)U.set(T);
 if(!p.neutral)for(let i=0,j=0;i<X.length;i+=3,j+=4){
  const x=X[i],y=X[i+1],z=X[i+2];
  if(p.inseam?y<=.153||y>=.807:y<=.238||y>=(p.faceActive?1.720:1.65))continue;
  project(v,p,x,y,z);
  if(v.x===x&&v.y===y&&v.z===z)continue;
  Y[i]=v.x;Y[i+1]=v.y;Y[i+2]=v.z;
  if(!N)continue;
  const a=N[i],b=N[i+1],c=N[i+2];
  let tx,ty,tz;
  if(T){tx=T[j];ty=T[j+1];tz=T[j+2]}
  else if(Math.abs(a)<.78){tx=0;ty=c;tz=-b}
  else {tx=-c;ty=0;tz=a}
  project(u,p,x+eps*tx,y+eps*ty,z+eps*tz);
  project(w,p,x+eps*(b*tz-c*ty),y+eps*(c*tx-a*tz),z+eps*(a*ty-b*tx));
  const ax=u.x-v.x,ay=u.y-v.y,az=u.z-v.z,bx=w.x-v.x,by=w.y-v.y,bz=w.z-v.z;
  const nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx;
  const f=1/Math.sqrt(nx*nx+ny*ny+nz*nz);
  if(Number.isFinite(f)){M[i]=nx*f;M[i+1]=ny*f;M[i+2]=nz*f}
  if(T){const r=1/Math.sqrt(ax*ax+ay*ay+az*az);if(Number.isFinite(r)){U[j]=ax*r;U[j+1]=ay*r;U[j+2]=az*r}}
 }
 for(const k of ['position','normal','tangent']){
  if(!B[k])continue;
  B[k].needsUpdate=true;
  if(!wear||g===wear||wear.attributes[k]===B[k])continue;
  // Live equipped editor. Preserve every split edge at the trouser cuff.
  const dst=wear.attributes[k],n=B[k].itemSize;
  if(!dst||dst.count<B[k].count)continue;
  for(let i=0,j=0;i<X.length;i+=3,j+=n){
   if(X[i+1]<=.238||X[i+1]>=1.720)continue;
   for(let s=0;s<n;s++)dst.array[j+s]=B[k].array[j+s]
  }
  dst.needsUpdate=true
 }
 g.boundingBox=g.boundingSphere=null;
 if(wear)wear.boundingBox=wear.boundingSphere=null
}
// Called once on the source asset before it is shared or fitted.
export function drape708(geometry){
 resculpt(geometry,geometry,{inseam:true})
}
function own(src){
 const g=new src.constructor();
 g.setIndex(src.index);
 for(const [name,attr] of Object.entries(src.attributes))g.setAttribute(name,
  name==='position'||name==='normal'||name==='tangent'?attr.clone():attr);
 for(const {start,count,materialIndex} of src.groups)g.addGroup(start,count,materialIndex);
 g.setDrawRange(src.drawRange.start,src.drawRange.count);
 return g
}
function release(src,g){
 g.setIndex(null);
 for(const [name,attr] of Object.entries(src.attributes))if(g.attributes[name]===attr)g.deleteAttribute(name);
 g.dispose()
}
// Cache the clearance by skeleton, including for a live editor preview.
// Width comes from the fitted trouser seam, thigh and hand, in metres.
const resting710=new WeakMap();
let helpers710;
function handClearance710(bone,p){
 if(!bone)return;
 const hip=(p.female?.202:.187)*p.hip;
 const seam=.083*p.leg+.052*p.hip+.004*p.strong;
 const width=Math.max(hip,seam)+.040*p.hand;
 resting710.set(bone,width-.005)
}
export function fitBody(man,body,spec,{mutable=false}={}){
 const src=man.geometry;
 let p=fields(body,spec),entry,variants,active=true;
 if(mutable||!p.neutral){
  if(mutable){entry={g:own(src),users:0}}
  else {
   variants=variantsBySource.get(src);
   if(!variants){variants=new Map();variantsBySource.set(src,variants)}
   entry=variants.get(p.key);
   if(!entry){entry={g:own(src),users:0};variants.set(p.key,entry)}
  }
  if(!entry.users++&&!p.neutral)resculpt(src,entry.g,p);
  man.geometry=entry.g;
  man.boundingBox=man.boundingSphere=null
 }
 const hips=man.skeleton?.getBoneByName?.('Hips');
 handClearance710(hips,p);
 const state={src,version:0,map(q){project(q,p,q.x,q.y,q.z)}};
 if(entry)stateByMesh.set(man,state);
 function set(next){
  if(!active||!mutable)return false;
  const prior=p;p=fields(body,next);handClearance710(hips,p);
  if(prior.key===p.key)return true;
  resculpt(src,entry.g,p,man.geometry);state.version++;
  man.boundingBox=man.boundingSphere=null;
  return true
 }
 function dispose(){
  if(!active)return;
  active=false;
  if(hips)resting710.delete(hips);
  if(!entry)return;
  stateByMesh.delete(man);
  if(man.geometry===entry.g){man.geometry=src;man.boundingBox=man.boundingSphere=null}
  if(--entry.users)return;
  variants?.delete(p.key);
  release(src,entry.g)
 }
 return {get scale(){return p.scale},get armOffset(){return p.armOffset},set,dispose}
}
export const buildState=man=>stateByMesh.get(man);

// Distant webbing is bound to Spine01 instead of sampled every frame.
// Move its endpoints through the same sculpt as the jacket. Keep hard
// equipment rigid and follow the surface only at the cargo anchor.
export function fitWebbing(man,web,cargo,clips,body){
 const state=buildState(man);
 if(!state)return;
 const origin=cargo.position.clone(),q=origin.clone();
 const leather=body==='female'?-.145:-.174;
 const points=Object.values(clips).map(c=>[c,c.position.clone()]);
 const runs=[];
 web.traverse(o=>{
  const attr=o.geometry?.attributes.position;
  if(attr)runs.push([attr,attr.array.slice(),o.geometry])
 });
 let version=-1;
 return function refit(){
  if(version===state.version)return;
  version=state.version;
  q.copy(origin);q.z=leather;state.map(q);
  cargo.position.set(q.x,q.y,q.z+origin.z-leather);
  for(const [clip,rest]of points)state.map(clip.position.copy(rest));
  for(const [attr,raw,g] of runs){
   for(let i=0;i<attr.count;i++){
    state.map(q.fromArray(raw,i*3));
    attr.setXYZ(i,q.x,q.y,q.z)
   }
   attr.needsUpdate=true;g.boundingBox=g.boundingSphere=null
  }
 }
}

// A shoulder translation must not separate the two palms during a clap.
// Solve in the clavicle frame, keeping the authored wrist orientation,
// elbow bend plane, finger animation and hand-contact timing.
const solvers=new WeakMap();
function clapSolver(T,bones){
 const u=new T.Vector3(),l=u.clone(),target=u.clone(),bend=u.clone(),lower=u.clone();
 const q=new T.Quaternion(),elbow=q.clone(),hand=q.clone(),upper=q.clone();
 const chains=['Left','Right'].map(side=>[bones[side+'Arm'],bones[side+'ForeArm'],bones[side+'Hand']]);
 return (arms,amount)=>{
  for(let j=0;j<2;j++){
   const [a,b,c]=chains[j];
   upper.copy(a.quaternion);elbow.multiplyQuaternions(upper,b.quaternion);hand.multiplyQuaternions(elbow,c.quaternion);
   u.copy(b.position).applyQuaternion(upper);l.copy(c.position).applyQuaternion(elbow);
   target.addVectors(u,l).addScaledVector(arms[j][1],-amount);
   const A=u.length(),B=l.length(),d=clamp(target.length(),Math.abs(A-B)+.0001,A+B-.0001);
   target.normalize();
   const along=(A*A-B*B+d*d)/(2*d);
   bend.copy(u).addScaledVector(target,-u.dot(target));
   if(bend.lengthSq()<1e-12)continue;
   bend.setLength(Math.sqrt(Math.max(0,A*A-along*along))).addScaledVector(target,along);
   lower.copy(target).multiplyScalar(d).sub(bend);
   a.quaternion.premultiply(q.setFromUnitVectors(u.normalize(),bend.normalize()));
   elbow.premultiply(q.setFromUnitVectors(l.normalize(),lower.normalize()));
   b.quaternion.copy(a.quaternion).invert().multiply(elbow);
   c.quaternion.copy(elbow).invert().multiply(hand)
  }
 }
}
export function poseBuild(T,bones,arms,amount,action,p,standingMix=0){
 const weight=action==='idle'||action==='jump'?1:
  action==='jumpWalk'||action==='jumpRun'?1-.35*ramp(p,.96,1):standingMix;
 const stride=action==='walk'||action==='run';
 if(weight>0||stride){
  const clearance=resting710.get(bones.Hips);
  if(clearance!=null){
   const spacing=arms[0][1].length();
   const gap=clearance-spacing*amount;
   // Only custom shapes can exceed this reserve. All seven presets
   // retain their original shoulder placement during normal strides.
   const extra=gap*weight+(stride?Math.max(0,gap-.012)*(1-weight):0);
   if(extra>.00001){
    // Open the shoulder angle just enough to clear the fitted hips, keeping
    // both bone lengths, shoulder width and the elbow's relaxed bend.
    const {v,dir,axis,q}=helpers710??={v:new T.Vector3(),dir:new T.Vector3(),axis:new T.Vector3(),q:new T.Quaternion()};
    for(const [a,side] of arms){
     const left=a===bones.LeftArm,b=left?bones.LeftForeArm:bones.RightForeArm;
     const h=left?bones.LeftHand:bones.RightHand;
     v.copy(h.position).applyQuaternion(b.quaternion).add(b.position).applyQuaternion(a.quaternion);
     dir.copy(side).normalize();
     axis.crossVectors(v,dir);
     const radius=axis.length();
     if(radius>.18)a.quaternion.premultiply(q.setFromAxisAngle(axis.normalize(),Math.min(.17,extra/radius)))
    }
   }
  }
 }
 if(!amount)return;
 if(action==='clap'){
  let solve=solvers.get(bones);
  if(!solve){solve=clapSolver(T,bones);solvers.set(bones,solve)}
  const hold=ramp(p,0,.115)*(1-ramp(p,.855,1));
  solve(arms,amount*hold)
 }
 for(const [bone,axis] of arms)bone.position.addScaledVector(axis,amount)
}
