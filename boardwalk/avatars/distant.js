import {cargoStyle} from './owned-packs.js';
import {rigidSocket} from './socket-fit.js';
import {fitWebbing,buildState} from './builds.js';
// At distance use the same catalogue cuts and colour channels. Less than
// a pixel of stitching can be omitted. Swim straps follow the existing torso bones.
import {loom,palette} from '../city-gear17.js';
import {baggage35,packSize35} from '../outfitter35.js';
import {hook36,tag36} from '../gear-coast36.js';
import {release,traceWeb} from './pack.js';

export function distantLoom(){
 const b=loom();
 return {...b,
  cord(route,w,c,n,t){
   if(w<.0016&&(c>>>24)!==3)return;
   const step=Math.max(1,Math.floor(route.length/9));
   b.cord(route.filter((_,i)=>i%step===0||i===route.length-1),w,c,4,t)
  },
  orb(x,y,z,w,h,d,c){if(Math.max(w,h,d)>.003)b.orb(x,y,z,w,h,d,c,7,4)},
  cushion(x,y,z,w,h,d,c,s){b.cushion(x,y,z,w,h,d,c,s,8)},
  bands(rows,c,n,s,f,include){b.bands(rows,c,include?n:Math.min(14,n||14),s,f,include)}
 }
}
export function distantItem(b,p){
 const m=b.show().children[0];
 m.name=p.name;m.userData.sku=p.sku;
 return m
}
// Distant swim harnesses use a bind-space tracing of the fitted near
// webbing in the Spine01 frame. Keep the diagonal of a sling separate
// over the front. Share the anchors and shape morphs with the other bags.
function swimPath(female,cut,sling,s){
 const band=cut==='bikini',tank=cut==='onepiece',rash=cut==='rash';
 // Anatomical stations in mm: x, y, z and optional cross-body x, z.
 const arc=female?band?[
  [90,1272,-100],[94,1341,-79],[96,1385,-58],[98,1404,-26],
  [99,1395,5],[99,1351,25,94,28],[93,1307,40,70,48],
  [86,1255,62,23,79],[88,1193,66,-25,87],[94,1124,49,-75,60],
  [106,1092,33,-99,38],[115,1061,14],[120,1031,-13],
  [111,1016,-53],[81,1012,-72]
 ]:[
  [89,1278,-116],[95,1344,-88],[97,1378,-59],[99,1396,-28],
  [99,1395,9],[99,1375,51,95,51],[92,1333,99,70,104],
  [86,1255,131,23,145],[88,1193,125,-24,145],[96,1124,94,-75,108],
  [106,1090,73,-100,78],[117,1061,rash?56:48],
  [130,1031,rash?21:12],[tank?129:134,1016,-40],[104,1012,-83]
 ]:band?[
  [108,1350,-136],[120,1406,-111],[121,1436,-89],[121,1455,-54],
  [120,1453,-14],[119,1428,21,114,22],[116,1372,39,88,48],
  [108,1316,48,29,69],[109,1258,45,-30,70],[120,1196,31,-94,47],
  [132,1166,19,-125,24],[145,1137,-2],[142,1109,-38],
  [117,1096,-76],[85,1093,-100]
 ]:[
  [109,1367,-174],[124,1441,-144],[128,tank?1465:1482,-99],[129,tank?1480:1496,-51],
  [127,tank?1466:1477,-6],[123,1445,39,118,40],[114,1390,82,88,86],
  [107,1315,96,29,112],[110,1258,85,-29,105],[120,1196,67,-93,76],
  [132,1165,51,-124,57],[147,1138,31],[rash?171:165,1109,-12],
  [rash?167:157,1094,-71],[rash?134:124,1091,-118]
 ];
 return arc.map(([x,y,z,cross,front],i)=>[
  s*(sling?(cross??(i>10?-x:x)):x)*.001,y*.001,(sling?(front??z):z)*.001
 ])
}
// Follow the waist through the twist of a stroke, with the harness
// endpoints held on the rigid cargo. Share the actor skeleton and the
// existing webbing draw. No extra simulation or per-frame measurements.
function waistWeb(T,web,man,female,spine){
 const mesh=web.children[0],g=mesh.geometry,p=g.attributes.position;
 const lower=man.skeleton.bones.findIndex(b=>b.name==='Spine02');
 const hip=man.skeleton.bones.findIndex(b=>b.name==='Hips');
 const I=new T.BufferAttribute(new Uint16Array(p.count*4),4);
 const W=new T.BufferAttribute(new Float32Array(p.count*4),4);
 const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
 for(let i=0;i<p.count;i++){
  const r=(i>>2)%17,y=p.getY(i);
  const waist=female?(y-.862)/1.046+.970:(y-.903)/1.166+.970;
  const seat=female?Math.max(smooth((1.049-y)/.085),smooth((1.118-y)/.168)*smooth(-p.getZ(i)/.056)):0;
  const blend=r===16?0:smooth((1.210-waist)/.123);
  I.setXYZW(i,spine,lower,hip,0);
  W.setXYZW(i,1-blend,blend*(1-seat),blend*seat,0)
 }
 g.setAttribute('skinIndex',I);g.setAttribute('skinWeight',W);
 const strap=new T.SkinnedMesh(g,mesh.material);
 strap.bind(man.skeleton,man.bindMatrix);
 web.remove(mesh);web.add(strap)
}
export function fixedPack({THREE:T,body,man,bones,group},bag,key,clips){
 bag=cargoStyle(bag);
 const female=body==='female',fit=female?.715:.786;
 const cut=man.children.find(n=>n.userData.item34?.department33==='wswim')?.userData.item34.shape36;
 const band=cut==='bikini';
 const spine=bones.Spine01;
 const origin=new T.Group();origin.name='Distant pack';origin.matrixAutoUpdate=false;
 const index=man.skeleton.bones.indexOf(spine);
 // The cargo, charm and both clip points share one rigid torso frame.
 // Strip bone stretch before translating from the spine to the pack.
 // The actor root supplies stature once, also for light visitors.
 const offset=rigidSocket(man.skeleton.boneInverses[index].clone().multiply(man.bindMatrix));
 function place(){
  origin.matrix.copy(group.matrixWorld).invert().multiply(spine.matrixWorld);
  rigidSocket(origin.matrix).multiply(offset);
  origin.matrixWorldNeedsUpdate=true
 }
 place();group.add(origin);
 const cargo=new T.Group();origin.add(cargo);
 const sockets={cargo};
 let pulse;
 const [w,h,d]=bag?.cargoSize||packSize35(bag?.cut||'canvas');
 cargo.scale.setScalar(fit);
 cargo.position.set(0,female?1.106:1.22,(female?-.145:-.174)-d*.5*fit);
 if(cut){
  const back=female?(band?.100:.128):(band?.153:.181);
  cargo.position.z=-back-d*.5*fit
 }
 if(bag){
  const b=distantLoom(),dye=palette(bag.sku,bag.color);
  const shape={w,h,d,y:0,z:0,f:-1};
  const detail=bag.craft?.(b,bag,dye,shape,true);
  if(!bag.craft)baggage35(b,bag,dye,shape);
  const hook=detail?.clip||hook36(b,bag,shape);
  const shell=distantItem(b,bag);cargo.add(shell);
  pulse=detail?.bind?.(T,shell);
  if(key){
   const tag=distantLoom();
   tag36(tag,key,palette(key.sku,key.color),{...hook,X:0,Y:0,Z:0});
   const charm=distantItem(tag,key);
   charm.position.set(hook.X,hook.Y,hook.Z);cargo.add(charm);sockets.hinge=charm
  }
 }
 const b=distantLoom();
 const traced=!cut&&!!buildState(man)?.shell;
 for(const s of [-1,1]){
  const clip=clips[s===1?'Left':'Right'];
  origin.add(clip);
  const reach=cut?(female?(band?.109:.137):(band?.135:.164)):(female?.16:.206);
  clip.position.set(reach*s,female?1.018:1.094,-.055);
  clip.rotation.y=s*1.85;
  const sling=bag?.cut==='sling';
  if(traced||sling&&s!==(bag.slingSide||1))continue;
  const t=sling?-s:s;
  if(cut){
   const arc=swimPath(female,cut,sling,s);
   const z=cargo.position.z+d*.245*fit;
   arc.unshift([s*w*.365*fit,cargo.position.y+h*.168*fit,z]);
   arc.push([t*w*.305*fit,cargo.position.y-h*.38*fit,z]);
   b.cord(arc,female?.017:.021,bag?palette(bag.sku,bag.color).main:0x2423642,4,.009);
   continue
  }
  const path=female?[
   [s*.07,1.21,-.161],[s*.09,1.35,-.109],[s*.1,1.389,-.061],
   [s*.099,1.39,.009],[s*.087,1.344,.076],[s*.087,1.295,.121],
   [sling?0:s*.086,1.22,.144],[t*.092,1.117,.112],[t*.115,1.073,.082],
   [t*.153,1.04,.022],[t*.162,1.02,-.041],[t*.147,1.02,-.104],[t*.058,1.02,-.162]
  ]:[
   [s*.077,1.294,-.217],[s*.116,1.413,-.177],[s*.124,1.474,-.138],
   [s*.128,1.499,-.106],[s*.129,1.505,-.06],[s*.13,1.475,-.004],
   [s*.118,1.413,.041],[s*.109,1.35,.081],[sling?0:s*.11,1.264,.101],
   [t*.126,1.191,.09],[t*.143,1.146,.081],[t*.186,1.115,.027],
   [t*.197,1.093,-.04],[t*.178,1.098,-.112],[t*.077,1.104,-.198]
  ];
  b.cord(path,female?.017:.021,bag?palette(bag.sku,bag.color).main:0x2423642,4,.009);
 }
 const web=traced?traceWeb(T,man,group,female,bag,b,cargo,fit,index):b.show();origin.add(web);
 if(band)waistWeb(T,web,man,female,index);
 const refit=fitWebbing(man,web,cargo,clips,body);
 return {sockets,update({pack,time=0,speed=0,action='idle'}){
  if(pack)pulse?.(time,speed,action);
  refit?.();place();origin.visible=pack;
  origin.updateMatrixWorld(true)
 },dispose(){
  for(const clip of Object.values(clips))if(clip.parent===origin)clip.removeFromParent();
  release(origin)
 }}
}
