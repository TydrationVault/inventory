// Reuse the eleven original award atlases and their embroidered collar.
// Bind the cloth to the actual garment, including the hood on replacement tops.
import * as T from '../three.js?v=18a1fb25';
import {mastery} from '../mastery.js?v=c4d75a3f08';
import {packSize35} from '../outfitter35.js';
import {buildState} from './builds.js';

const names737=new Set(['Cape of Stars','Mastery Cape','Manta Cape','Phoenix Cape','Eclipse Cape','Tidefinder Cape',
 'Tidal Sovereign Cape','Gold Prize Cape','Fishing Mastery Cape','Ring Toss Mastery Cape',
 'Hoop Shot Mastery Cape','Can Knockdown Mastery Cape']);
export const capeName737=name=>name===true?'Mastery Cape':names737.has(name)?name:null;

const profiles=new WeakMap(),atlases=new Map();
const V=(...args)=>new T.Vector3(...args);
function sample(geometry,targets,front=false,upper=false,body){
 const {position:p,skinIndex,skinWeight}=geometry.attributes,I=geometry.index?.array;
 const A=V(),B=V(),C=V();
 for(let i=0;i<(I?.length??p.count);i+=3){
  const ia=I?I[i]:i,ib=I?I[i+1]:i+1,ic=I?I[i+2]:i+2;
  A.fromBufferAttribute(p,ia);
  if(A.y<.80||A.y>1.56||Math.abs(A.x)>.31)continue;
  B.fromBufferAttribute(p,ib);C.fromBufferAttribute(p,ic);
  if(upper){
   let y=A.y;A.y=A.z;A.z=y;
   y=B.y;B.y=B.z;B.z=y;
   y=C.y;C.y=C.z;C.z=y
  }
  const x0=Math.min(A.x,B.x,C.x),x1=Math.max(A.x,B.x,C.x);
  const y0=Math.min(A.y,B.y,C.y),y1=Math.max(A.y,B.y,C.y);
  B.sub(A);C.sub(A);
  const det=B.x*C.y-B.y*C.x;
  if(Math.abs(det)<1e-12)continue;
  for(const t of targets){
   const {x,y}=t;if(x<x0||x>x1||y<y0||y>y1)continue;
   const b=((x-A.x)*C.y-(y-A.y)*C.x)/det,c=((y-A.y)*B.x-(x-A.x)*B.y)/det;
   if(b<0||c<0||b+c>1)continue;
   const z=A.z+b*B.z+c*C.z;
   // Cast from behind to include the outer face of a folded hood.
   if(front?z<=t.z||upper&&z>t.limit:z>=t.z)continue;
   t.z=z;t.tri=[ia,ib,ic];t.w=[1-b-c,b,c]
  }
 }
 // Sleeveless and cropped garments have open armholes where the outer
 // shoulder or chest samples land. Fill only those misses from the body.
 const edge=targets.filter(t=>!t.tri);
 if(edge.length&&body&&body!==geometry){
  const repaired=sample(body,edge.map(t=>({...t})),front,upper);
  edge.forEach((t,i)=>t.repair=repaired[i])
 }
 return targets.map(t=>{
  if(t.repair)return t.repair;
  if(!t.tri&&upper){
   const best=targets.filter(p=>p.tri&&p.x*t.x>0).sort((a,b)=>Math.abs(a.y-t.y)-Math.abs(b.y-t.y))[0];
   if(best)t=best
  }
  if(!t.tri)throw Error('Could not locate cape seam');
  const links=[];
  for(let i=0;i<3;i++){
   const id=t.tri[i],rest=V().fromBufferAttribute(p,id);
   for(let j=0;j<4;j++){
    const w=skinWeight.getComponent(id,j)*t.w[i];
    if(w>0)links.push({rest,w,b:skinIndex.getComponent(id,j)})
   }
  }
  return links
 })
}
function pattern(source,body,female){
 if(profiles.has(source))return profiles.get(source);
 const row=(n,w,y,curve=0)=>Array.from({length:n},(_,i)=>{
  const f=2*i/(n-1)-1;
  return {x:w*f,y:y-curve*f*f,z:-.012}
 });
 const profile=[
  ...sample(source,[...row(17,female?.126:.16,female?1.358:1.459,.026),
   ...row(17,female?.109:.133,female?1.224:1.313,.012)],false,false,body),
  ...sample(body,[...row(3,.069,1.107),...row(3,.075,.966)])
 ];
 profiles.set(source,profile);return profile
}
// The shoulder edge follows the skinned cloth. Below the shoulder blades,
// gravity takes over. The hips limit inward travel without stretching a crest.
const vertex737=`
 #ifdef PACK737
 uniform mat4 load737,back737;
 uniform vec3 pad737;
 uniform float reach737;
 #endif
 uniform vec3 edge737[17], seam737[17], across737, rear737;
 uniform vec3 wind130;
 uniform float floor737, clock, spread, flying, fold, rush, extent737;
 varying vec2 st;
 varying float shade;
 void main(){
  float x=position.x,v=position.y,collar=position.z,w=abs(x);
  float col=(x+1.)*8.;
  int i=min(15,int(floor(col)));float k=col-float(i);
  vec3 edge=mix(edge737[i],edge737[i+1],k);
  vec3 seam=mix(seam737[i],seam737[i+1],k);
  float f=sin(12.*x+v*3.+clock*2.),a=clock*4.-v*5.+x*2.;
  float len=mix(1.07-.13*w*w-.018*cos(8.*x),.146-.041*w*w,collar)*extent737;
  float d=len*v,fall=smoothstep(.014,.41,d);
  float billow=rush*fall*(1.-collar);
  // The hem lags the yoke. Two out-of-phase travelling bends lift
  // different portions of the fabric as each stride feeds air under it.
  float flow=wind130.x*(1.-collar);
  float bend=clock*7.65-8.15*v+.92*x+.44*sin(clock*2.7+x);
  float roll=sin(bend)+.34*sin(1.83*bend+2.72*x);
  float trail=.082+.29*spread+.53*flying+.28*fold+.046*sin(a)*v;

  trail+=billow*(.45+.067*sin(12.*clock-7.*v));
  // Integrate the fabric tangent along the drop. The samples share
  // an arc length, so a crest can pass through without folding the end
  // over itself or stretching the embroidery.
  vec3 at=v*vec3(.112702,.5,.887298);
  vec3 phase=vec3(bend+8.15*v)-8.15*at;
  vec3 angle=trail+flow*(.368+.52*smoothstep(vec3(0.),vec3(.63),at)
    +.287*sin(phase)+.084*sin(1.83*phase+2.72*x)+.04*x*x)+.11*wind130.z*at;
  angle=clamp(angle,vec3(.016),vec3(1.64));
  const vec3 weights=vec3(.277778,.444444,.277778);
  float grow=.145*smoothstep(0.,.84,d)+d*(.038*spread+.217*flying+.13*billow);
  float ripple=(.009+.009*flying)*f+.019*sin(a)*v;
  ripple+=billow*.032*sin(7.*x+11.*clock-6.*v);
  ripple+=flow*(.017*f+.023*v*roll);
  float under=dot(seam-edge,rear737);
  float drape=max(-.008,under)*smoothstep(0.,.115,d);
  float clearance=floor737-dot(edge,rear737);
  float settling=1.-smoothstep(.85,1.18,edge737[8].y);
  drape=mix(drape,max(drape,clearance),smoothstep(mix(.058,-.012,settling),mix(.318,.145,settling),d));
  float depth=.004+.021*smoothstep(.0,.042,d)+d*dot(weights,sin(angle))+drape-fall*ripple;
  depth+=collar*(.002+.006*v);
  vec3 q=edge+rear737*depth+across737*(x*grow+.021*v*v*sin(a*.64)*fall);
  q.y-=d*dot(weights,cos(angle));
  float free130=v*fall*(1.-collar);
  #ifdef PACK737
  // Tuck the yoke under the moving pack, drawing the two sides inward
  // between its waist anchors. Release the train from the padded lower
  // seam, rather than letting the running flare start at the neck.
  vec3 shoulder=(load737*vec4(edge,1.)).xyz;
  float relax=1.-.47*settling;
  float narrow=mix(.253,.228,1.-smoothstep(.94,.99,extent737));
  float halfWidth=narrow*relax;
  vec3 end=vec3(x*halfWidth,-pad737.y,pad737.z);
  vec3 base=(back737*vec4(end,1.)).xyz;
  float section=max(.13,distance(edge,base));
  float t=min(d/section,1.),loose=max(0.,d-section);
  vec3 p=mix(shoulder,end,t);
  p.z-=.020+.017*sin(3.14159*t);
  p.z+=.006*x*x;
  float touch=1.-smoothstep(pad737.y-.026,pad737.y+.07,p.y);
  float trim=pad737.z-.0025*collar+.0012*f;
  float crease=smoothstep(pad737.x-.021,pad737.x+.13,abs(p.x));
  trim-=crease*(.012+.004*f);
  p.z=mix(p.z,trim,smoothstep(.008,.117,d)*touch);
  p.z=max(p.z,trim-.045*smoothstep(pad737.y-.087,pad737.y+.039,p.y));
  vec3 hinge=(back737*vec4(p,1.)).xyz;
  float sprint=smoothstep(.52,.95,spread);
  float sweep=.27+.31*spread+.77*sprint+.52*flying+.31*billow+.22*fold;
  float heel=reach737-dot(hinge,rear737);
  float clear=smoothstep(.13,.40,heel)*(1.-settling);
  sweep=max(sweep,1.51*clear);
  sweep=min(1.52,sweep)+.046*sprint-(.18+.55*sprint)*loose*loose;
  free130=smoothstep(.0,.51,loose)*(1.-collar);
  sweep+=.023*sin(a)+flow*free130*(.108*roll-.074);
  sweep=mix(sweep,.146,settling);
  float fan=smoothstep(0.,.49,loose);
  float edgeWidth=dot(edge-edge737[8],across737)+x*grow;
  float gathered=mix(.24,1.,smoothstep(.28,.50,loose))*settling;
  float targetX=edgeWidth*(1.-settling+gathered)+.019*v*v*sin(a*.64);
  float nowX=dot(hinge-edge737[8],across737);
  q=hinge+across737*((targetX-nowX)*fan);
  q+=rear737*(loose*sin(sweep)-fan*ripple+.002*f*t);
  q.y-=loose*cos(sweep)+fan*.035*w*w;
  float slack=smoothstep(.0,.096,loose);
  float hip=max(0.,floor737+.037-dot(q,rear737))*(1.-settling);
  q+=rear737*hip*slack;
  #endif
  q+=across737*free130*free130*(wind130.y+.042*flow*sin(bend*.61));
  q.y+=flow*free130*(.011*sin(1.36*bend+3.1*x)+.018*x*roll);
  // At ground level the hem falls into soft folds behind the seated body.
  float rest=.012+.005*sin(17.*x)+.005*cos(10.*x);
  float grounded=max(0.,rest-q.y);
  q+=grounded*rear737*.90;
  q.y=max(rest+.009*sin(grounded*26.)*smoothstep(0.,.08,grounded),q.y);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);
  shade=.915+.089*f+.021*cos(20.*x+v*2.);
  shade+=free130*flow*(.072*cos(bend)+.034*cos(2.*bend+3.*x));
  st=uv;
 }`;
export function fitCape737({man,group,body,name,far,dye,pack,cut}){
 const stars=name==='Cape of Stars';
 const female=body==='female',shape=buildState(man),base=shape?.src||man.geometry;
 const rows=pattern(shape?.shell||base,base,female);
 // Use each shoulder and the chest on either side of each clasp. Fit the
 // straps to the outer garment and let the two clasps stay rigid.
 const badge=[];
 if(stars)for(const side of [-1,1])for(const [a,b] of [[-1,0],[1,0],[0,-1],[0,1]])
  badge.push({x:side*(female?.092:.117)+a*.026,y:(female?1.304:1.405)+b*.027,z:-.04});
 const bridge=[];
 if(stars)for(const side of [-1,1])for(const z of [-.079,-.051,-.024,0,.022,.046])
  bridge.push({x:side*(female?.101:.128),y:z,z:1.23,limit:female?1.400:1.51});
 const anchors=stars?rows.concat(sample(shape?.shell||base,badge,true,false,base),sample(shape?.shell||base,bridge,true,true,base)):rows;
 // Distant webbing follows a single spine bone. Keep the two layers
 // aligned on a bend by sharing nine samples from the jacket panels.
 const sockets=[];
 if(pack&&far)for(const y of female?[.978,1.106,1.234]:[1.09,1.22,1.35]){
  for(const x of [-.098,0,.098])sockets.push({x:female?x*.79:x,y,z:female?-.016:-.04})
 }
 const points=(sockets.length?anchors.concat(sample(shape?.shell||base,sockets,false,false,base)):anchors).map(links=>({
  p:V(),links:links.map(l=>({...l,q:l.rest.clone()}))
 }));
 const used=[...new Set(points.flatMap(t=>t.links.map(l=>l.b)))],mats=[];
 for(const j of used)mats[j]=new T.Matrix4();
 const inv=new T.Matrix4(),tmp=V(),identity=new T.Matrix4().elements;
 const support=['LeftForeArm','RightForeArm','LeftHand','RightHand'].map(k=>man.skeleton.getBoneByName(k)).filter(Boolean);
 const {bones,boneInverses}=man.skeleton;
 const holder=new T.Group();holder.name='Award garment';
 // A single upload per visible design, even across near/far transitions.
 // A borrowed Arena texture remains owned by the exterior renderer.
 const u={};
 const heels=pack?['LeftFoot','RightFoot','LeftToeBase','RightToeBase'].map(k=>man.skeleton.getBoneByName(k)).filter(Boolean):null;
 if(pack){
  const [w,h,d]=packSize35(cut);
  u.pad737={value:V(w*.5,h*(cut==='board'?.67:.5)+(stars?.055:.027),d*.5+(far?.024:.031))};
  u.load737={value:new T.Matrix4()};u.back737={value:new T.Matrix4()};
  u.reach737={value:0}
 }
 const fitDistant=pack&&far?(()=>{
  const rear=points.slice(anchors.length).map(t=>t.p),X=V(),N=V(),U=V(),P=V();
  const depth=u.pad737.value.z*pack.scale.z;
  return frame=>{
   U.subVectors(rear[7],rear[1]).normalize();
   X.subVectors(rear[8],rear[6]).add(tmp.subVectors(rear[5],rear[3])).normalize();
   N.crossVectors(X,U).normalize();X.crossVectors(U,N).normalize();
   P.copy(rear[4]);
   let gap=0;
   for(const q of rear)gap=Math.max(gap,tmp.subVectors(P,q).dot(N));
   P.addScaledVector(N,-(depth+gap+.010));
   frame.makeBasis(X,U,N).scale(pack.scale).setPosition(P);
   pack.matrixAutoUpdate=false;
   pack.matrix.copy(pack.parent.matrixWorld).invert().multiply(group.matrixWorld).multiply(frame);
   pack.updateWorldMatrix(false,true)
  }
 })():null;
 const assign=()=>Object.assign(u,{
  wind130:{value:V()},edge737:{value:points.slice(0,17).map(t=>t.p)},seam737:{value:points.slice(17,34).map(t=>t.p)},
  across737:{value:V()},rear737:{value:V()},floor737:{value:0},extent737:{value:female?.938:1},
  badge737:{value:points.slice(40,anchors.length).map(t=>t.p)}
 });
 let entry,move,mat,cloth;
 if(stars){
  delete group.userData.capeSource20;
  assign();
  move=starCape737(holder,u,dye,far)
 }else{
 entry=atlases.get(name);
 holder.userData.capeSource20=entry||group.userData.capeSource20;
 delete group.userData.capeSource20;
 move=mastery(holder);cloth=holder.children[0];mat=cloth.material;
 move(identity,0,0,0,0,0,true,name);
 mat.vertexShader=vertex737;
 if(pack)mat.defines={...mat.defines,PACK737:1};
 // Keep every seam sample and the original embroidery in the distant
 // mesh. Skip alternate cells only on the regular two-panel cloth grid.
 if(far&&cloth.geometry.attributes.position.count===33*(49+13)){
  const ids=[];
  for(const [first,rows] of [[0,48],[49,12]])for(let v=2;v<=rows;v+=2){
   for(let j=2;j<=32;j+=2){
    const a=(v+first)*33+j;
    ids.push(a-68,a-2,a,a-68,a,a-66)
   }
  }
  cloth.geometry.setIndex(ids)
 }
 Object.assign(u,mat.uniforms);
 if(!entry&&!cloth.userData.borrowedCape){
  entry={name,map:u.map.value,refs:0};atlases.set(name,entry)
 }
 if(entry)entry.refs++;
 assign();
 Object.assign(mat.uniforms,u)
 }
 group.add(holder);
 let version=-1,flare=0,yaw130;
 const travel=V();
 function update(step,air,low,hidden){
  if(hidden){move(null);yaw130=undefined;u.wind130.value.set(0,0,0);return}
  if(shape&&shape.version!==version){
   for(const t of points)for(const l of t.links)shape.map(l.q.copy(l.rest));
   version=shape.version
  }
  inv.copy(group.matrixWorld).invert();
  for(const j of used)mats[j].multiplyMatrices(inv,bones[j].matrixWorld).multiply(boneInverses[j]).multiply(man.bindMatrix);
  for(const t of points){
   t.p.set(0,0,0);
   for(const l of t.links)t.p.addScaledVector(tmp.copy(l.q).applyMatrix4(mats[l.b]),l.w)
  }
  const x=u.across737.value.subVectors(points[16].p,points[0].p);
  x.y=0;x.normalize();const n=u.rear737.value.set(x.z,0,-x.x);
  let floor=-Infinity;
  for(let i=34;i<40;i++)floor=Math.max(floor,points[i].p.dot(n));
  const settling=1-T.MathUtils.smoothstep(points[8].p.y,.85,1.18);
  if(settling){
   let hands=floor;
   for(const b of support)hands=Math.max(hands,tmp.setFromMatrixPosition(b.matrixWorld).applyMatrix4(inv).dot(n)+.048);
   floor+=(hands-floor)*settling
  }
  u.floor737.value=floor+.012;
  if(pack){
   const frame=u.back737.value;
   if(fitDistant)fitDistant(frame);
   else frame.multiplyMatrices(inv,pack.matrixWorld);
   u.load737.value.copy(frame).invert();
   let heel=0;
   for(const b of heels){
    tmp.setFromMatrixPosition(b.matrixWorld).applyMatrix4(inv);
    heel=Math.max(heel,(tmp.dot(n)+.09)*T.MathUtils.smoothstep(tmp.y,.28,.56))
   }
   u.reach737.value=heel
  }
  const smooth=T.MathUtils.smoothstep,target=group.userData.tidalDoll?0:(air?.tidalFlare||0);
  flare+=(target-flare)*(1-Math.exp(-step.dt*(target>flare?29:16)));
  const lift=air?.flying?smooth(Math.min(air.age/.145,air.lift/.38)||0,0,1):0;
  const wind=u.wind130.value,dt=Math.min(.1,Math.max(.001,step.dt||0));
  travel.copy(n).transformDirection(group.matrixWorld);
  const yaw=Math.atan2(travel.x,travel.z),turn=yaw130==null?0:Math.sin(yaw-yaw130)/dt;
  yaw130=yaw;
  const flow=Math.max(smooth(step.speed,1.43,5.28),lift*.52,flare*.5)*(1-settling);
  wind.x+=(flow-wind.x)*(1-Math.exp(-dt*(flow>wind.x?7.5:3.85)));
  wind.y+=(-.032*T.MathUtils.clamp(turn,-5,5)*wind.x-wind.y)*(1-Math.exp(-dt*6));
  wind.z+=(wind.x-flow-wind.z)*(1-Math.exp(-dt*8));
  move(identity,step.time,smooth(step.speed,0,1.9),smooth(step.speed,1.9,5.31),lift,low||0,false,name,flare)
 }
 function dispose(){
  holder.removeFromParent();
  if(fitDistant){pack.matrixAutoUpdate=true;pack.updateMatrix()}
  if(stars){move.dispose();return}
  if(entry&&!--entry.refs){atlases.delete(name);entry.map.dispose()}
  mat.dispose();cloth.geometry.dispose()
 }
 return {update,dispose}
}

function starCape737(holder,u,dye,far){
 let active,closed=false,timer,asset,last;
 const load=(n=0)=>{
  const mod=n?import('./star-cape.js?retry='+Date.now()):import('./star-cape.js');
  mod.then(({starlit})=>{
   if(closed)return;
   asset=starlit(holder,u,dye,far);
   return asset.ready.then(next=>{if(!closed){active=next;if(last)active(...last);last=null}})
  }).catch(error=>{
   if(closed)return;
   asset?.dispose();asset=null;
   console.warn('[Boardwalk] Retrying Cape of Stars',error);
   timer=setTimeout(()=>load(n+1),Math.min(20000,750*2**n))
  })
 };
 load();
 const move=(spine,...a)=>{
  holder.visible=!!spine;
  if(spine){if(active)active(...a);else last=a}
 };
 move.dispose=()=>{closed=true;clearTimeout(timer);asset?.dispose()};
 return move
}
