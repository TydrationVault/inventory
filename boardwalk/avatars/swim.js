// City N Surf separates and sets, graded on the same articulated cut as
// their rail swatches. Keep every channel (including the neoprene seal,
// zip and luminous piping) on its original grain through the bend.
import {catalogCut35} from '../shared-tailor35.js';
import {displayCity19} from '../retail-fashion19.js';
import {entry} from '../store-layout6817.js';
import {releaseGarment} from './builds.js';
import {sleeve,fit,underlay,hem,raisedHem,turnedEdges,finishCityTop} from './jacket.js';
import {anchorSkin,bindSkin,dress,farShell,turnArmholes} from './short-sleeves.js';
const soft=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
const torso=1872,armsCount=2048;

// A separate seven-row neck seal plus the tape and turned zipper tab
// come before the two 32-column sleeves on the neoprene cut.
const neckSeal=461;
// On a cropped overlayer only the blouse is shortened. Carry the
// original cuff darts on the forearm instead of the high waist.
function coverSleeves(A){
 const src=catalogCut35('top','blouse');
 const copy={...A};
 copy.pos=A.pos.slice();
 for(let i=torso;i<torso+armsCount;i++){
  const x=src.pos[i*3],y=src.pos[i*3+1],z=src.pos[i*3+2];
  const lift=soft((1.174-y)/.180);
  copy.pos[3*i]=x-Math.sign(x)*lift*.009;
  copy.pos[3*i+1]=y+.046*lift;
  copy.pos[3*i+2]=z-.009*lift
 }
 for(const name of ['jidx','wts']){
  copy[name]=A[name].slice();
  copy[name].set(src[name].subarray(torso*4,(torso+armsCount)*4),torso*4)
 }
 return copy
}
// Finished binding follows the shoulder and narrows into the underband.
// These stations are the front, clavicle, shoulder and back on each rig.
// Retain all ten samples of the curved, doubled edge at each station.
function layBinding(T,anchor,guide,s){
 const {position:p,skinWeight:W}=anchor.attributes;
 const index=anchor.index.array,point=new T.Vector3(),normal=point.clone();
 const a=point.clone(),b=point.clone(),c=point.clone(),origin=point.clone();
 const u=point.clone(),v=point.clone(),h=point.clone(),q=point.clone(),offset=point.clone();
 function intersection(){
  u.subVectors(b,a);v.subVectors(c,a);h.crossVectors(v,normal);
  const det=u.dot(h);if(Math.abs(det)<1e-12)return Infinity;
  offset.subVectors(origin,a);
  const x=offset.dot(h)/det;if(x<0||x>1)return Infinity;
  q.crossVectors(offset,u);
  const y=-normal.dot(q)/det;if(y<0||x+y>1)return Infinity;
  const d=v.dot(q)/det;
  return d>0?d:Infinity
 }
 const stations=[];
 // Project the webbing onto each actual clavicle. Follow that same
 // shoulder's blend between the rib and arm rather than pulling the
 // entire strip away from the wearer when the arms are raised.
 for(let k=0;k<guide.length;k++){
  const [y,x,z]=guide[k],u=guide[Math.max(0,k-1)],v=guide[Math.min(17,k+1)];
  point.set(s*x*.001,y*.001,z*.001);
  normal.set(0,u[2]-v[2],v[0]-u[0]).normalize();
  origin.copy(point).addScaledVector(normal,.059);
  let radius=.14,weight=0;
  if(k>=2&&k<17)for(let j=0;j<index.length;j+=3){
   const t=index[j];
   if(Math.abs(p.getX(t)-point.x)>.046||Math.abs(p.getY(t)-point.y)>.091)continue;
   a.fromBufferAttribute(p,t);b.fromBufferAttribute(p,index[j+1]);c.fromBufferAttribute(p,index[j+2]);
   const dist=intersection();
   if(dist<radius){
    radius=dist;weight=W.getY(t)+W.getZ(t)
   }
  }
  const fall=soft((k-1)/3)*soft((17-k)/3);
  const lift=radius<.14?Math.max(-.027,Math.min(.012,.064-radius)):0;
  point.addScaledVector(normal,lift*fall);
  stations.push([point.y*1000,Math.abs(point.x)*1000,point.z*1000,weight*fall]);
 }
 return stations.map((p,j)=>p.map((v,k)=>j<2||j>=17?v:.60*v+.20*(stations[j-1][k]+stations[j+1][k])))
}
function straps(g,female,sk,T,anchor){
 const {position:p,skinIndex:I,skinWeight:W}=g.attributes;
 const block=female?[
  [1249,63,48],[1269,65,51],[1294,68,43],[1321,71,34],[1348,73,28],
  [1363,76,23],[1379,78,14],[1390,80,2],[1398,82,-16],[1397,83,-34],
  [1389,82,-54],[1371,81,-69],[1352,80,-79],[1329,78,-84],
  [1301,76,-87],[1275,74,-88],[1250,72,-87],[1215,69,-79]
 ]:[
  [1314,83,34],[1339,85,42],[1366,87,37],[1398,89,30],[1425,92,15],
  [1444,94,3],[1454,96,-9],[1462,98,-22],[1465,99,-38],[1463,99,-54],
  [1454,98,-71],[1441,96,-89],[1423,94,-104],[1401,92,-118],
  [1377,91,-126],[1353,90,-129],[1328,89,-126],[1285,87,-115]
 ];
 for(let side=0;side<2;side++){
  const s=side?1:-1;
  const guide=layBinding(T,anchor,block,s);
  const shoulder=sk.bones.findIndex(b=>b.name===(side?'Left':'Right')+'Shoulder');
  const chest=sk.bones.findIndex(b=>b.name==='Spine');
  for(let j=0;j<guide.length;j++){
   const [y,x,z]=guide[j],a=guide[Math.max(0,j-1)],b=guide[Math.min(17,j+1)];
   const dy=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dy,dz);
   for(let k=0;k<10;k++){
    const i=180*side+10*j+k,t=Math.PI*k/5,c=Math.cos(t),depth=.0032*Math.sin(t);
    const reach=soft((y-(female?1291:1352))/93);
    p.setXYZ(i,s*(x*.001+c*(female?.009:.011)),y*.001-depth*dz/l-.002*c*reach,
       z*.001+depth*dy/l-.002*c+soft((j-15)/2)*(female?.001:.004));
    const blend=Math.min(.35,guide[j][3]*.74);
    I.setXYZW(i,chest,shoulder,0,0);W.setXYZW(i,1-blend,blend,0,0)
   }
  }
 }
}
function coveredArms(anchor,arms,T){
 const p=anchor.attributes.position,v=new T.Vector3(),axis=v.clone();
 const covered=new Uint8Array(p.count),I=anchor.index.array,faces=[];
 // The turned cuff ends above the wrist. Ease the hidden end of
 // the skinned forearm inside the facing and omit the covered arm.
 for(let i=0;i<p.count;i++){
  v.fromBufferAttribute(p,i);
  if(Math.abs(v.x)<.105)continue;
  const {wrist,fore}=arms[+(v.x<0)];
  const h=axis.copy(wrist).sub(v).dot(fore);
  if(h>.113){covered[i]=1;continue}
  axis.copy(wrist).addScaledVector(fore,-h);
  v.lerp(axis,.86*soft((h-.055)/.052));
  p.setXYZ(i,v.x,v.y,v.z)
 }
 for(let i=0;i<I.length;i+=3)if(!covered[I[i]]&&!covered[I[i+1]]&&!covered[I[i+2]])faces.push(I[i],I[i+1],I[i+2]);
 anchor.setIndex(faces);
 anchor.computeVertexNormals()
}
function bareShoulder(anchor,female,band){
 const p=anchor.attributes.position;
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.abs(x);
  if(female&&y>1.321&&a<.090){
   const blend=soft((y-1.321)/.056)*soft((.090-a)/.056);
   p.setY(i,y+.076*blend)
  }
  if(!band&&a<.174){
   const socket=soft((a-.065)/.046)*soft((.174-a)/.047);
   const recess=socket*soft(((female?1.279:1.356)-y)/.076);
   p.setX(i,x*(1-.27*recess));
   p.setZ(i,z-.35*recess*(z+(female?.011:.038)))
  }
  if(band&&a<.170){
   // The swim rise has no denim fly. Carry the lower abdomen right
   // up to its curved elastic instead of tucking it under a placket.
   const top=soft((1.058-y)/.091),belly=soft((z+(female?.027:.042))/.054);
   const easing=top*belly*((female?.024:.008)*(1-soft(a/.096))+.007*(1-soft(a/.142)));
   const taper=soft((.135-a)/.040),rib=female?1.215:1.290;
   const curve=taper*Math.exp(-(((y-rib)/.071)**2));
   const front=soft((z+.024)/.049);
   const lower=soft((y-(female?1.079:1.149))/.076);
   const upper=1-soft((y-(female?1.190:1.273))/.119);
   const tuck=lower*upper*(1-soft((a-(female?.104:.129))/.033));
   const mid=female?-.016:-.034;
   // Taper the ribs into the band through the raised-arm bend.
   const side=soft((a-.071)/.028)*soft((.154-a)/.035);
   const flank=side*soft((y-(female?1.095:1.171))/.041)*soft(((female?1.274:1.354)-y)/.046);
   p.setX(i,x*(1-.099*tuck-(female?.122:.053)*flank));
   p.setZ(i,mid+(z-mid+curve*((female?.022:.008)*front-.009*(1-front)))*(1-.232*tuck-(female?.082:.046)*flank)+easing);
  }
 }
 anchor.computeVertexNormals()
}
function neckline(g,female){
 const {position:p,cuffPigment:dye}=g.attributes;
 for(let i=0;i<p.count;i++){
  const y=p.getY(i),a=Math.abs(p.getX(i)),z=p.getZ(i);
  if(female&&y>1.237&&y<1.408&&a<.097&&z>-.091){
   const pull=soft((1.410-y)/.031)*soft((.097-a)/.022);
   p.setXYZ(i,p.getX(i)*(1-.71*pull),y+.036*pull,z-(z+.019)*.83*pull)
  }else if(!female&&y>1.405&&y<1.558&&a<.096&&z<-.023){
   const amount=soft((1.558-y)/.038)*soft((-.023-z)/.027)*soft((.096-a)/.031);
   if(amount>dye.getX(i))dye.setX(i,amount)
  }
 }
}
function shapeShell(g,female,shape,sk,T,anchor){
 const {position:p,cutYard:cut,shade706:shade}=g.attributes;
 const mid=female?-.013:-.036,band=shape==='bikini',single=shape==='onepiece';
 if(band){
  straps(g,female,sk,T,anchor);
  for(let i=360;i<p.count;i++){
   const x=p.getX(i),z=p.getZ(i),lower=soft((1.312-cut.getY(i))/.088);
   const front=soft((z+.042)/.080);
   const bust=Math.exp(-(((cut.getY(i)-1.307)/.061)**2));
   const width=female?.868-.032*lower:.830-.027*lower;
   // Pull the underband snugly into the small of the back while
   // preserving the lifted front and the curve of the armhole.
   const depth=female?.668+.014*lower-.154*front+.054*bust:.693+.033*lower-.025*front;
   const back=(1-front)*soft((1.35-cut.getY(i))/.085);
   const rib=!female?(1-front)*soft((p.getY(i)-1.252)/.072):0;
   shade.setX(i,.988-.10*lower-.048*(1-front));
   p.setX(i,x*width);
   const top=soft((cut.getY(i)-1.299)/.054);
   p.setZ(i,mid+(z-mid)*depth*(1-.082*top)+back*(female?.0005:.001)+rib*.006)
  }
 }else for(let i=0;i<p.count;i++){
  const first=torso+(shape==='rash'?neckSeal:0);
  if(i>=first&&i<first+(single?2*266:armsCount))continue;
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),waist=soft((1.211-y)/.234);
  const tuck=single?.105:.008;
  p.setX(i,x*(1-tuck*waist));
  p.setZ(i,z-(z-mid)*waist*(single?.098:.014));
  if(shape==='rash'&&!female&&cut.getY(i)>1.354&&Math.abs(x)<.118){
   const nape=soft((cut.getY(i)-1.354)/.139)*soft((.118-Math.abs(x))/.056);
   const front=soft((cut.getZ(i)+.058)/.11);
   p.setY(i,y+nape*(.021*front-.022*(1-front)));
   p.setZ(i,z+nape*((i>=torso?.011:.042)*front+.008))
  }
  if(single&&i>=15*48&&i<35*48){
   const {skinIndex:I,skinWeight:W}=g.attributes;
   const r=(i/48)|0,t=Math.PI*(i%48)/24,s=Math.sin(t),c=Math.cos(t);
   const hips=sk.bones.findIndex(b=>b.name==='Hips');
   const y0=female?.971:.967,level=[.171,.151,.131,.109,.091,.075,.061,.048,.035,.025,.016,.009,.004,0,-.006,-.012,-.015,-.016,-.015,-.009][r-15];
   const width=(female?.144:.149)-.019*soft(level/.11);
   const depth=(female?.095:.098)-.011*soft(level/.09);
   const join=soft((r-15)/10),edge=soft((r-31)/3);
   const targetX=width*s*(1-.12*edge);
   const targetZ=depth*c*(1-.12*edge)-(female?.013:.031);
   p.setXYZ(i,p.getX(i)*(1-join)+targetX*join,y*(1-join)+(y0+level)*join,p.getZ(i)*(1-join)+targetZ*join);
   const wrap=soft((r-16)/9);
   W.setXYZW(i,W.getX(i)*(1-wrap),W.getY(i)*(1-wrap),W.getZ(i)*(1-wrap),W.getW(i)*(1-wrap)+wrap);
   I.setW(i,hips);
   cut.setXYZ(i,cut.getX(i)*(1-join)+s*.170*join,cut.getY(i)*(1-join)+(1.050+level)*join,cut.getZ(i));
   shade.setX(i,shade.getX(i)*(1-join)+join*(.99-.24*edge))
  }
 }
 g.computeVertexNormals()
}

// The underband tucks the hidden skin inwards. Project the pack's
// contact samples over its outer seam, with a smooth tangent into the
// exposed waist. Preserve the existing anatomical weights and shoulder.
function contact(anchor,female){
 const position=anchor.attributes.position.clone();
 // Height, half girth, front and back of the outer fabric in mm.
 const stations=female?[
  [1020,110,52,-64],[1050,113,54,-65],[1074,120,56,-71],
  [1113,120,64,-81],[1148,121,69,-84],[1188,123,78,-89],
  [1220,127,80,-91],[1255,128,72,-92],[1280,128,62,-91],
  [1315,128,46,-84],[1345,128,38,-81]
 ]:[
  [1090,133,47,-100],[1119,143,49,-108],[1150,152,53,-119],
  [1182,151,57,-134],[1210,151,57,-135],[1265,157,60,-137],
  [1300,162,61,-136],[1350,162,56,-126],[1380,162,47,-124],
  [1410,162,40,-120]
 ];
 for(let i=0;i<position.count;i++){
  const x=position.getX(i),y=position.getY(i)*1000,z=position.getZ(i),u=Math.abs(x);
  if(female&&y>1312){
   // The clavicle and shoulder overlap below their seam. Let the
   // inner contact surface converge to the crest of the deltoid.
   const crest=soft((y-1312)/50)*soft((u-.043)/.033)*soft((.080-Math.abs(z+.028))/.050);
   position.setY(i,.001*(y+Math.max(0,1412-y)*crest*.94))
  }
  const weight=soft((y-stations[0][0])/34)*soft((stations.at(-1)[0]-y)/51)*
   soft(((female?.166:.201)-u)/.029);
  if(!weight)continue;
  let k=1;while(stations[k][0]<y)k++;
  const a=stations[k-1],b=stations[k],t=(y-a[0])/(b[0]-a[0]);
  const lerp=n=>(a[n]+(b[n]-a[n])*t)*.001;
  const span=lerp(1),front=lerp(2),rear=lerp(3);
  const side=x/(female?.102:.137),depth=(z+(female?.012:.036))/(female?.057:.074);
  const scale=Math.max(.001,Math.hypot(side,depth));
  const aimX=side/scale*span,aimZ=(front+rear+(front-rear)*depth/scale)*.5;
  position.setX(i,x+(aimX-x)*weight);
  position.setZ(i,z+(aimZ-z)*weight)
 }
 return {attributes:{...anchor.attributes,position},index:anchor.index,openSwim:true}
}

export async function addSwim({THREE:T,man,body,bones,far,signal,avatar},item){
 const row=entry[item.sku],shape=row.shape36;
 const {sku}=row,meta={...row,color:item.color||row.color};
 const band=shape==='bikini',single=shape==='onepiece',guard=shape==='rash',tank=band||single;
 const source=man.geometry,sk=man.skeleton,female=body==='female';
 const separate=man.parent.children.some(o=>o.userData.shorts728);
 const arms=[1,-1].map(sign=>sleeve(T,sk,female,sign));
 signal?.throwIfAborted?.();
 const anchor=guard?null:await anchorSkin(T,body,sk,arms,tank?'tank':'tee',far,signal,separate,band?'bikini':single?'tank':'cover');
 if(tank)bareShoulder(anchor,female,band);else if(anchor)coveredArms(anchor,arms,T);
 signal?.throwIfAborted?.();
 const rack=displayCity19(sku,meta.color),sample=rack.getObjectByProperty('isMesh',true);
 // The independent lower layer has already been bound by addShorts.
 // Dispose the unused flat swatch without touching its shared pattern.
 rack.traverse(o=>{if(o.isMesh&&o!==sample){o.geometry.dispose();o.material.dispose()}});
 const g=sample.geometry,cut=catalogCut35('top',row.parts36.top,row);
 const A=tank||guard?cut:coverSleeves(cut),stand=guard?neckSeal:0;
 const short=tank?'tank':null;
 fit(T,g,A,sk,female,arms,separate,true,false,false,short,false,stand);
 const shirt=new T.SkinnedMesh(g,sample.material);
 shirt.name=sku;shirt.userData.item34=meta;shirt.userData.sku=sku;
 shirt.bind(sk,man.bindMatrix);shirt.frustumCulled=false;
 shirt.castShadow=man.castShadow;shirt.receiveShadow=man.receiveShadow;
 const mat=finishCityTop(shirt,meta,far,avatar.light70,female);
 if(single){
  dress(T,g,'tank',female,mat,far,true);
  // The underarm seam of a swimming suit fits higher than the
  // cotton tank. Wrap the facing around the moving underarm.
  const p=g.attributes.position;
  for(let r=7;r<20;r++)for(let k=0;k<48;k++){
   const i=r*48+k,x=p.getX(i),side=soft((Math.abs(Math.sin(k*Math.PI/24))-.65)/.30);
   const pull=side*Math.exp(-(((r-13)/3.4)**2));
   p.setX(i,x*(1+.052*pull));
   p.setY(i,p.getY(i)+.023*pull)
  }
  turnArmholes(g,female,false)
 }
 if(shape==='cover'){
  const {waist}=await import('./dresses.js');
  waist(g,female,false,torso,sk.bones.findIndex(b=>b.name==='Hips'),armsCount)
 }else shapeShell(g,female,shape,sk,T,anchor);
 if(!band&&!female){
  // Clear the nape and ease the rear facing against the neck.
  // The neoprene zipper and its rubber flange travel with the binding.
  const p=g.attributes.position;
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),z=p.getZ(i),y=p.getY(i);
   const rear=soft((-.083-z)/.061)*soft((.114-Math.abs(x))/.055);
   const lift=soft((y-1.328)/.153)*rear;
   if(!lift)continue;
   p.setXYZ(i,x,y-(guard?.018:.013)*lift,z+(guard?.025:.018)*lift)
  }
  g.computeVertexNormals()
 }
 if(guard)hem(T,g,female,true,female&&!separate,false,false,1024,stand);
 if(far&&!band)farShell(g,single?'tank':'flannel',stand);
 shirt.updateMorphTargets();
 const lining=underlay(T,source,female,arms,separate,true,sk,far,false,guard?null:short||'tee',guard);
 if(tank)neckline(lining,female);
 man.geometry=lining;man.add(shirt);
 const join=turnedEdges(T,man,female,avatar.island70,!female&&!separate,tank&&!female);
 const skin=anchor?bindSkin(T,anchor,man,female,avatar.island70):null;
 const update=guard?raisedHem(T,man,bones,shirt):()=>{};
 return {layers:skin?[shirt,skin.mesh]:[shirt],shell:band&&!far?contact(anchor,female):g,update,
  setSkin(look){join.setSkin(look);skin?.setSkin(look)},
  dispose(){
   skin?.dispose();join.dispose?.();
   man.geometry=source;
   shirt.removeFromParent();g.dispose();mat.dispose();releaseGarment(source,lining)
  }}
}

// Keep the authored panel indices, elastic binding and piping. The rise
// in the store pattern folds upward through the curved turn at its side.
// Spread those rows between the pelvic seam and each actual thigh so
// the side never reverses or forms a fin in a steep leg lift.
export function briefs(T,A,man,feet,female,{uv,arc}){
 const n=A.pos.length/3,p=new Float32Array(n*3),shade=new Float32Array(n);
 const ids=new Uint16Array(n*4),w=new Float32Array(n*4);
 const hips=man.skeleton.bones.findIndex(b=>b.name==='Hips');
 const print=A.pos.slice();
 const grade=[0,.078,.151,.224,.300,.376,.451,.515,.57,.622,.682,.737,.771,.807,.843,.948,.982,1,1,1,1];
 for(let i=0;i<n;i++){
  const j=i%32,k=3*i,r=((i/32)|0)%28,s=i<896?-1:1;
  const x=A.pos[k],h=A.pos[k+1],z=A.pos[k+2];
  const waist=soft((h-.900)/.150),mid=female?-.013:-.031;
  let X=Math.abs(x)*(.941-(female?.124:.100)*waist);
  let Y=(female?.624:.596)+(h-.656)*(female?.881:.942);
  let Z=mid+z*(.954-.109*waist);
  const t=r<8?0:grade[r-7],leg=soft(t/.68);
  if(r>7){
   const row=(i<896?0:896)+7*32+j;
   const a=j*Math.PI/16,cos=Math.cos(a),sin=Math.sin(a);
   const flank=(1-cos)*.5,side=soft(flank);
   const width=(female?.075:.078)+.003*sin*sin,depth=(female?.082:.086);
   const rise=A.pos[3*row+1],d=.0024*Math.sin(j*1.14+s*.64)*sin;
   const edge=(female?.735:.713)+.055*side-.003*sin;
   const inner=r<25?0:[.0024,.004,.0061][r-25];
   const start=(female?.624:.596)+(rise-.656)*(female?.881:.942);
   const upperX=Math.abs(A.pos[3*row])*.938;
   const upperZ=mid+A.pos[3*row+2]*.951;
   const endX=.093-(width-inner)*cos+(female?.002:.016)*Math.max(0,cos)**3;
   const endZ=(female?-.008:-.021)+(depth-inner)*sin+d;
   // Round off the top of the seat. Let the inside edges ease apart
   // gradually, so each has room to follow its own upper-leg joint.
   const roll=Math.sin(Math.PI*t);
   const support=.006*roll*(1-.42*side);
   X=upperX+(endX-upperX)*t+support*flank;
   Z=upperZ+(endZ-upperZ)*t+support*sin;
   Y=start+(edge-start)*t+inner;
   X+=.0014*Math.sin(2.7*j+.083*Y*1000)*roll*side;
   Z+=.0018*Math.cos(1.21*j+.091*Y*1000)*roll*sin;
  }
  p[k]=s*X;p[k+1]=Y;p[k+2]=Z;
  // Match the physical distance along the two sides of the piping.
  const paper=soft((1.044-h)/.137);
  print[k]=x+(s*X*1.092-x)*paper;
  print[k+1]=.656+(Y-(female?.624:.596))/(female?.881:.942);
  // Carry the centre of the saddle on both upper legs. A fixed
  // pelvis point would hang loose when the knees rise above the hip.
  const seat=.56*(1-leg)*soft((.125-Math.abs(Z-mid))/.110)*soft((.090-X)/.060)*soft((.915-Y)/.099);
  ids[4*i]=hips;ids[4*i+1]=feet[+(s<0)].up;ids[4*i+2]=feet[+(s>0)].up;
  w[4*i]=1-leg-seat;w[4*i+1]=leg+.5*seat;w[4*i+2]=.5*seat;
  shade[i]=.992-.13*soft((r-22)/4)-.05*Math.cos(Math.PI*j/16)**10
 }
 const g=new T.BufferGeometry();
 for(const [name,a,k] of [['position',p,3],['cut703',print,3],['shade706',shade,1],['uv',uv,2],['arc745',arc,1],['skinIndex',ids,4],['skinWeight',w,4],['dye34',A.dye34,1]])g.setAttribute(name,new T.BufferAttribute(a,k));
 // Continue the original top edge inward, over the elastic, then
 // return it down inside the waist. A forward swim stroke exposes
 // this seam when the spine bends and the waist rises on one side.
 const faces=Array.from(A.idx);
 const total=n+84;
 for(const [key,attr] of Object.entries(g.attributes)){
  const q=attr.itemSize,v=new attr.array.constructor(total*q);
  v.set(attr.array);
  for(let side=0;side<2;side++)for(let j=0;j<21;j++)for(let r=0;r<2;r++){
   const src=896*side+6+j,k=n+42*side+r*21+j;
   v.set(attr.array.subarray(src*q,src*q+q),k*q);
   if(key==='position'){
    const mid=female?-.013:-.031;
    const scale=r?.27:.932;
    v[k*3]*=scale;
    v[k*3+1]-=r?.026:.002;
    v[k*3+2]=mid+(v[k*3+2]-mid)*scale
   }
   if(key==='shade706')v[k]=r?.32:.621;
   if(key==='cut703')v[k*3+1]-=r?.027:.003;
   if(key==='position'&&j<20){
    const a=r?k-21:src;
    if(!side)faces.push(a,k,k+1,a,k+1,a+1);
    else faces.push(a+1,k+1,k,a+1,k,a)
   }
  }
  g.setAttribute(key,new T.BufferAttribute(v,q,attr.normalized))
 }
 g.setIndex(faces);g.computeVertexNormals();
 return g
}

