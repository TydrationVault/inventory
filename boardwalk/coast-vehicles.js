// +Z is the nose. All dimensions are in the rider pivot's metre scale.
// Hubs, grips, saddle and foot plates follow ride518 and poses.js.
import * as T from './three.js?v=18a1fb25';
import {coastalKit} from './coast-kit.js';

const pi=Math.PI,tau=2*pi,sides=[-1,1];
const enamel='paint:#e93438',ivory='paint:#fff6df',gold='paint:#ffb42c',ink='paint:#142f45';
const cyan='paint:#3cdae1',navy='rubber:#273f55',grip='rubber:#222a35',tread='rubber:#35404a';
const steel='metal:#a5b5c0',iron='metal:#435362',chrome='metal:#e4edf3',bronze='metal:#e7a344';
const pad='fabric:#263343',stitch='fabric:#d39e57',lens='glow:#ffeda6',blue='glass:#246379';
const wheels='Knobby tires',springs='Coil-over shocks';
const pivotY=.305,halfAxle=.445,wheelbase=.635,shockX=.231,shockZ=.81,shockTop=.631,shockSpan=.34;

// A closed loft through successive transverse sections. Separate faces
// retain sharp chines, rub rails, contrasting stripes and stitched seams.
function loft(b,rows,section,finish,cap){
 let a=section(rows[0]);
 function end(r){
  for(let k=1;k<r.length-1;k++)b.tri(r[0],r[k],r[k+1],cap)
 }
 end(a);
 for(let i=1;i<rows.length;i++){
  const c=section(rows[i]);
  for(let k=0;k<a.length;k++){
   const n=(k+1)%a.length;
   b.quad(a[k],a[n],c[n],c[k],typeof finish==='function'?finish(k,i):finish[k])
  }
  a=c
 }
 end(a)
}

function saddle(b,boat){
 const rows=boat?
  [[-1.137,.098,.565],[-1.035,.173,.717],[-.907,.199,.746],[-.699,.207,.735],[-.45,.189,.711],
   [-.377,.183,.704],[-.301,.181,.722],[-.204,.172,.696],[.025,.166,.699],[.166,.161,.714],[.292,.117,.729]]:
  [[-.588,.136,.706],[-.489,.187,.754],[-.351,.202,.769],[-.259,.196,.746],[-.035,.175,.752],
   [.163,.171,.775],[.265,.146,.784],[.331,.104,.726]];
 const section=([z,w,h])=>[
  [-w*.79,h-.148,z],[-w,h-.078,z],[-w*.973,h-.037,z],[-w*.927,h-.029,z],
  [-w*.736,h-.006,z],[0,h,z],[w*.736,h-.006,z],[w*.927,h-.029,z],
  [w*.973,h-.037,z],[w,h-.078,z],[w*.79,h-.148,z]
 ];
 loft(b,rows,section,(j,i)=>{
  if(j===2||j===7)return stitch;
  if(j<2||j>7)return j===1||j===8?navy:grip;
  if(boat&&i<6)return 'fabric:#485972';
  return j===3||j===6?'fabric:#435d71':pad
 },grip)
}

function handgrip(b){
 b.tube(.082,-.052,0,.224,0,0,.02,.019,steel);
 b.tube(.193,0,0,.238,0,0,.042,.042,iron);
 b.tube(.228,0,0,.389,0,0,.021,.021,grip,10);
 for(let j=0;j<7;j++){
  const x=.241+j*.021;
  b.tube(x,0,0,x+.006,0,0,.022,.022,tread,9)
 }
 b.tube(.387,0,0,.398,0,0,.023,.021,bronze);
 b.tube(.228,0,0,.235,0,0,.029,.029,grip);
 b.tube(.198,.007,0,.219,.036,0,.012,.014,lens,6)
}
function steering(kit,boat){
 const b=kit.build('Steering',0,boat?.995:1.05,.522);
 b.caster(false);
 b.tube(-.098,-.051,0,.098,-.051,0,.024,.024,chrome,8);
 b.tube(0,-.154,0,0,-.018,0,.052,.043,iron);
 b.ball(0,-.014,0,.109,.066,.076,enamel,10);
 b.tube(0,.003,-.061,0,.015,-.079,.047,.042,grip,10);
 b.tube(0,.014,-.075,0,.018,-.082,.036,.035,'glass:#6fe4e4',10);
 for(const s of sides){
  b.repeat('Ribbed handgrips',0,0,0,s<0?pi:0,handgrip);
  b.tube(.212*s,-.011,.015,.244*s,-.018,.075,.011,.009,chrome,6);
  b.tube(.244*s,-.018,.075,.359*s,-.019,.069,.009,.007,chrome,6);
  b.tube(.183*s,-.029,0,.038*s,-.139,.025,.007,.006,grip,5)
 }
 return b.finish()
}

function tire(b){
 // The raised blocks reach the physics radius of .305. Recessed grooves
 // between the two rows remain visible even as a wheel steers and rolls.
 const section=[[-.124,.148],[-.131,.205],[-.117,.253],[-.092,.272],[.092,.272],[.117,.253],[.134,.208],[.141,.153]];
 const point=([x,r],a)=>[x,r*Math.cos(a),r*Math.sin(a)];
 for(let i=0;i<18;i++){
  const a=i*tau/18,c=(i+1)*tau/18;
  for(let j=1;j<section.length;j++){
   const l=section[j-1],r=section[j];
   b.quad(point(l,a),point(r,a),point(r,c),point(l,c),j===6?tread:grip)
  }
 }
 for(let i=0;i<14;i++)for(const s of sides){
  const a=(i+s*.129)*tau/14;
  b.box(.067*s,.282*Math.cos(a),.282*Math.sin(a),.13,.042,.067,tread,a,s*.429)
 }
 const hub=(a,c,r,R,m,n=14)=>b.tube(a,0,0,c,0,0,r,R,m,n);
 hub(-.124,.134,.153,.156,iron);
 hub(.129,.143,.171,.167,steel);
 hub(.14,.146,.143,.139,grip);
 hub(.144,.172,.062,.049,bronze,10);
 for(let i=0;i<5;i++){
  const a=i*tau/5,c=Math.cos(a),s=Math.sin(a);
  b.box(.15,.094*c,.094*s,.016,.099,.039,steel,a+.14);
  b.tube(.151,.068*c,.068*s,.171,.068*c,.068*s,.011,.011,chrome,5)
 }
}

function shock(b){
 // One open helical tube, anchored at the top. Its Y scale follows the
 // individual hub rather than the average chassis compression.
 const end=.058;
 b.tube(0,0,0,end,-shockSpan,0,.018,.017,chrome,7);
 b.tube(0,0,0,.028,-.16,0,.03,.028,iron,8);
 const wire=(i,j)=>{
  const t=i/32,a=t*4*tau,v=j*pi/2,r=.041+.01*Math.cos(v);
  return [.006+t*.046+r*Math.cos(a),-.037-t*(shockSpan-.074)+.01*Math.sin(v),r*Math.sin(a)]
 };
 for(let i=0;i<32;i++)for(let j=0;j<4;j++)
  b.quad(wire(i,j),wire(i+1,j),wire(i+1,j+1),wire(i,j+1),gold);
 for(const h of [0,shockSpan-.036]){
  const x=end*h/shockSpan;
  b.tube(x,-h,0,x+.009,-h-.036,0,.051,.051,iron,8)
 }
 b.tube(-.131,-.303,0,.112,-shockSpan,0,.023,.029,iron,6);
 b.tube(-.13,-.016,0,.008,-.016,0,.027,.033,iron,6)
}

function wing(b){
 const arch=[[-.362,.508],[-.311,.633],[-.222,.725],[-.117,.765],[0,.776],[.117,.765],[.222,.725],[.311,.633],[.362,.508]];
 loft(b,arch,([z,h])=>[
  [-.211,h-.063,z],[-.211,h,z],[.092,h+.009,z],[.159,h-.008,z],
  [.19,h-.039,z],[.19,h-.062,z],[.202,h-.071,z],[.202,h-.102,z]
 ],[ink,enamel,enamel,enamel,ivory,ink,grip,grip],grip)
}
function cargoRack(b){
 for(const s of sides){
  b.tube(.331*s,0,-.204,.331*s,0,.204,.021,.021,iron);
  b.tube(-.331,0,s*.204,.331,0,s*.204,.021,.021,iron);
  for(const d of sides)b.tube(s*.239,-.09,d*.153,s*.263,0,d*.153,.021,.018,steel,6)
 }
 for(let i=-2;i<=2;i++)b.tube(i*.113,0,-.194,i*.113,0,.194,.013,.013,steel,6)
}
function headlights(b){
 const disc=(z,Z,r,R,m)=>b.tube(0,0,z,0,0,Z,r,R,m,12);
 disc(-.105,0,.083,.087,grip);disc(-.006,.009,.088,.079,chrome);
 disc(.008,.021,.069,.064,lens);disc(.02,.024,.044,.041,'glow:#fff5d4');
 b.tube(0,-.07,-.061,0,-.128,-.061,.026,.028,iron,6)
}

function quad(kit){
 const b=kit.build('Beach ATV');b.caster(false);
 const rows=[[-1.012,.264,.55],[-.822,.319,.666],[-.623,.276,.669],[-.32,.196,.583],
  [.095,.167,.571],[.319,.198,.725],[.465,.251,.784],[.715,.291,.762],[.905,.283,.732],[1.005,.218,.58]];
 loft(b,rows,([z,w,h])=>{
  const chassis=Math.abs(z)>.44?.54:.97;
  const side=s=>[[s*w*chassis*.81,.313,z],[s*w*chassis,h-.144,z],[s*w,h-.132,z],
   [s*w,h-.097,z],[s*w*.875,h-.036,z]];
  return [...side(-1),[0,h,z],...side(1).reverse()]
 },[ink,grip,ivory,enamel,enamel,enamel,enamel,ivory,grip,ink,grip],ink);
 saddle(b,false);
 b.tube(0,.635,.527,0,.961,.522,.094,.057,iron,10);
 for(const s of sides){
  for(const end of sides){
   const z=end*wheelbase;
   b.repeat(wheels,s*halfAxle,pivotY,z,s<0?pi:0,tire);
   b.repeat(springs,s*shockX,shockTop,end*shockZ,s<0?pi:0,shock);
   b.repeat('Moulded mudguards',s*.422,0,z,s<0?pi:0,wing)
  }
  b.repeat('Tubular cargo racks',0,s<0?.803:.837,s*.729,s<0?pi:0,cargoRack);
  b.repeat('ATV headlamps',s*.294,.679,.981,0,headlights);
  b.box(s*.304,.264,.075,.255,.056,.613,grip);
  for(let j=0;j<6;j++)b.box(s*.304,.291,-.161+j*.088,.243,.009,.022,tread);
  b.tube(s*.406,.293,-.241,s*.406,.293,.373,.022,.022,steel);
  b.tube(s*.189,.373,-.24,s*.179,.518,.22,.051,.057,iron,8);
  b.tube(s*.19,.402,-.131,s*.238,.402,-.131,.079,.079,steel,10);
  for(let i=0;i<4;i++)b.box(s*.193,.42+i*.029,.129,.079,.013,.174,steel);
  b.tube(s*.263,.654,.872,s*.362,.425,.98,.031,.033,iron);
  b.box(s*.186,.545,-1.013,.124,.056,.018,'glow:#ff5033')
 }
 b.tube(-.411,.417,.988,.411,.417,.988,.045,.045,steel);
 b.box(0,.526,1.003,.392,.139,.018,grip);
 for(let i=-2;i<=2;i++)b.box(i*.069,.524,1.016,.019,.109,.011,steel);
 b.tube(.179,.395,-.361,.179,.438,-.919,.057,.073,iron,9);
 b.tube(.179,.438,-.914,.179,.447,-.982,.076,.06,chrome,9);
 b.tube(.179,.447,-.981,.179,.447,-.986,.046,.046,grip,9);
 return b.finish()
}

function intake(b){
 b.box(0,-.053,-.025,.158,.099,.301,enamel,.49);
 b.box(0,0,0,.148,.027,.29,ink,.49);
 for(let i=0;i<6;i++){
  const z=-.098+i*.04;
  b.box(0,.017-.535*z,z,.13,.016,.022,steel,.681)
 }
}

function ski(kit){
 const b=kit.build('Patrol jet ski');b.caster(false);
 // A shallow-V transom flows into the narrow rising bow. Keep the
 // recessed deck below ankle level along the two rider foot channels.
 const hull=[[-1.49,.403,.175],[-1.415,.477,.186],[-1.22,.516,.194],[-.97,.536,.207],
  [-.68,.546,.223],[-.38,.55,.228],[.005,.55,.239],[.192,.545,.255],[.42,.539,.281],
  [.64,.518,.32],[.865,.47,.37],[1.047,.401,.406],[1.213,.303,.435],
  [1.319,.198,.453],[1.386,.091,.466],[1.41,.002,.47]];
 const section=([z,w,h])=>{
  const p=(u,y)=>[w*u,y,z],keel=-.217+Math.max(0,z-.63)*.74;
  const side=s=>[p(.57*s,keel+(h-keel)*.284),p(.913*s,h-.16),p(.991*s,h-.078),
   p(s,h-.062),p(s,h-.021),p(.983*s,h),p(.87*s,h+.014),p(.8*s,Math.min(h,.179+Math.max(0,z-.32)*.27))];
  return [p(0,keel),...side(1),...side(-1).reverse()]
 };
 const paint=[ink,ivory,enamel,ivory,grip,tread,enamel,enamel];
 loft(b,hull,section,[...paint,navy,...paint.slice().reverse()],ink);
 const fairing=[[-1.246,.124,.376],[-1.102,.226,.581],[-.824,.215,.659],[-.411,.19,.637],
  [-.068,.168,.619],[.187,.157,.639],[.339,.158,.719],[.468,.221,.765],
  [.581,.354,.774],[.736,.384,.766],[.877,.376,.733],[1.025,.338,.654],
  [1.174,.255,.573],[1.315,.145,.491],[1.398,.012,.47]];
 loft(b,fairing,([z,w,h])=>{
  const low=.156+Math.max(0,z-.38)*.266;
  const side=s=>[[s*w*.85,low,z],[s*w,h-.191,z],[s*w*.977,h-.133,z],
   [s*w*.865,h-.114,z],[s*w*.71,h-.053,z],[s*w*.38,h-.015,z]];
  return [...side(1),[0,h,z],...side(-1).reverse()]
 },[ink,enamel,ivory,enamel,enamel,enamel,enamel,enamel,enamel,ivory,enamel,ink,ink],ink);
 for(const g of sides){
  b.box(g*.304,.173,-.257,.255,.056,1.337,grip);
  for(let i=0;i<12;i++)b.box(g*.307,.203,-.806+i*.097,.207,.009,.034,tread,0,.13*g);
  b.repeat('Water intake grilles',g*.137,.636,1.052,0,intake);
  b.tube(g*.161,.681,.75,g*.212,.764,.847,.033,.022,iron,6);
  b.tube(g*.212,.764,.847,g*.334,.826,.772,.022,.023,iron,6);
  b.ball(g*.341,.835,.759,.089,.049,.057,enamel,9);
  b.ball(g*.341,.837,.734,.078,.04,.043,'glass:#94c5ca',9);
  // Grab rails aft.
  b.tube(g*.302,.374,-1.19,g*.226,.591,-.989,.026,.02,chrome,7);
  b.tube(g*.302,.374,-1.19,g*.242,.207,-1.347,.026,.021,iron,7);
 }
 saddle(b,true);
 b.tube(0,.605,.519,0,.884,.53,.132,.082,ink,12);
 b.tube(0,.762,.594,0,.869,.559,.133,.107,navy,12);
 b.tube(0,.869,.559,0,.881,.554,.096,.086,'glass:#41bbbd',12);
 // Wraparound blue windscreen with a bright rim and rubber lower gasket.
 const glass=(u,t)=>[u*(.29-.093*t),.673+.022*(1-u*u)+(.228+.078*(1-u*u))*t,
  .946-.112*u*u-t*(.249-.048*u*u)];
 for(let i=-4;i<4;i++){
  const a=i/4,c=(i+1)/4;
  b.quad(glass(a,0),glass(c,0),glass(c,.46),glass(a,.46),'glass:#193d58');
  b.quad(glass(a,.46),glass(c,.46),glass(c,1),glass(a,1),blue);
  for(const t of [0,1])b.tube(...glass(a,t),...glass(c,t),t?.009:.017,t?.009:.017,t?chrome:grip,6)
 }
 b.tube(0,.094,-1.428,0,.094,-1.527,.094,.102,iron,14);
 b.tube(0,.094,-1.528,0,.094,-1.535,.076,.074,grip,14);
 b.tube(-.292,.231,-1.395,.292,.231,-1.395,.023,.023,steel);
 for(let j=-3;j<=3;j++)b.box(.081*j,.188,-1.34,.053,.019,.17,tread);
 return b.finish()
}

function ripple(b){
 // Uneven, interrupted highlights leave the middle and far side clear.
 const point=(t,r)=>[Math.sin(t)*(.523+.041*Math.sin(7*t)+r),0,Math.cos(t)*(1.37+r)-.14];
 for(let i=0;i<54;i++){
  if(i%9===0||i%13===2)continue;
  const a=i*tau/54,c=(i+1)*tau/54;
  b.quad(point(a,0),point(a,.023+.013*Math.sin(i)),point(c,.017),point(c,0),i%4?ivory:cyan)
 }
}
function waterline(kit){
 const b=kit.build('Waterline',0,.038,0);
 b.repeat('Foam ring',0,0,0,0,ripple);
 b.repeat('Foam ring',0,.001,0,.031,ripple,[1.18,1,1.067]);
 const g=b.finish(),ring=g.children[0],foam=ring.material.clone();
 foam.name='Translucent wake';foam.transparent=true;foam.opacity=.39;foam.depthWrite=false;
 foam.forceSinglePass=true;foam.userData.coastShared=true;ring.material=foam;
 kit.signal?.addEventListener('abort',()=>foam.dispose(),{once:true});
 return g
}
// A raised saddle over the rear rack. Grips and outboard pegs use the
// passenger contact targets in poses.js, in the same +Z chassis frame.
function rearSeat6812(kit){
 const b=kit.build('Passenger saddle',0,0,0);b.caster(false);
 b.box(0,.871,-.713,.422,.086,.454,navy);
 b.box(0,.914,-.713,.425,.012,.452,stitch);
 b.box(0,.927,-.713,.415,.027,.444,pad);
 b.box(0,1.032,-.947,.436,.23,.061,pad);
 for(const s of sides){
  b.tube(s*.224,.809,-.84,s*.314,1.06,-.694,.025,.022,steel);
  b.tube(s*.314,1.06,-.694,s*.314,1.06,-.495,.026,.026,grip);
  b.tube(s*.314,1.06,-.495,s*.239,.793,-.491,.023,.023,steel);
  b.box(s*.373,.402,-.293,.186,.042,.18,tread);
  b.tube(s*.222,.5,-.29,s*.346,.394,-.29,.024,.024,iron)
 }
 return b.finish()
}
function kitCase(kit){
 const b=kit.build('Rescue kit',0,.863,-.737);b.caster(false);
 b.box(0,.073,0,.56,.348,.353,'paint:#ba1737');
 b.box(0,.166,0,.576,.028,.37,ivory);
 b.box(0,.054,-.181,.18,.06,.014,ivory);
 b.box(0,.054,-.181,.06,.18,.015,ivory);
 b.box(0,.292,0,.204,.055,.056,grip);
 for(const s of sides){
  b.box(s*.189,.144,-.185,.039,.074,.022,steel);
  b.box(s*.091,.263,0,.023,.088,.056,grip)
 }
 const g=b.finish();g.visible=false;return g
}

// Each room owns one set of geometry templates. Copies have independent
// transforms and instance matrices. Disposing a rider never invalidates a
// different rider's geometry, texture atlas, material or animation.
const fleets=new WeakMap();
function fleet(signal){
 const key=signal||fleets;
 let assets=fleets.get(key);
 if(assets)return assets;
 const kit=coastalKit(new T.Group(),signal),active=new Set(),tints=new Map();
 assets={kit,active,tints};
 fleets.set(key,assets);
 signal?.addEventListener('abort',()=>{
  for(const release of active)release();
  for(const geo of tints.values())geo.dispose();
  fleets.delete(key)
 },{once:true});
 return assets
}
const red=new T.Color(0xe93438);
function repaint(root,paint,cache){
 const tint=new T.Color(paint);
 const match=(a,i)=>Math.abs(a.getX(i)-red.r)<.0001&&Math.abs(a.getY(i)-red.g)<.0001&&Math.abs(a.getZ(i)-red.b)<.0001;
 root.traverse(m=>{
  if(!m.isMesh)return;
  if(m.instanceColor){
   for(let i=0;i<m.count;i++)if(match(m.instanceColor,i))m.setColorAt(i,tint);
   return
  }
  const g=m.geometry,key=g.id+'/'+paint;
  if(cache.has(key)){m.geometry=cache.get(key);return}
  const rgb=g.attributes.color;
  let replacement;
  for(let i=0;i<rgb.count;i++)if(match(rgb,i)){
   replacement??=rgb.clone();replacement.setXYZ(i,tint.r,tint.g,tint.b)
  }
  if(!replacement)return;
  // Only pigment changes across the four visitors. Reuse every other
  // buffer including the original index ordering and bounding sphere.
  const copy=new T.BufferGeometry();
  for(const [name,a] of Object.entries(g.attributes))copy.setAttribute(name,name==='color'?replacement:a);
  copy.setIndex(g.index);copy.boundingSphere=g.boundingSphere;
  m.geometry=copy;cache.set(key,copy)
 })
}

function suspension(body){
 const rubber=body.getObjectByName(wheels),coil=body.getObjectByName(springs),pose=new T.Group();
 rubber.boundingSphere.radius+=.23;coil.boundingSphere.radius+=.19;
 return state=>{
  const roll=state?.roll||0,lock=-.51*(state?.steer||0);
  for(let i=0;i<4;i++){
   const s=i<2?-1:1,z=i%2?wheelbase:-wheelbase,yaw=s<0?pi:0;
   const travel=state?.wheels?.[i]||0;
   pose.position.set(s*halfAxle,pivotY+travel,z);
   pose.rotation.set(s*roll,yaw+(i%2?lock:0),0,'YXZ');
   pose.scale.set(1,1,1);pose.updateMatrix();
   rubber.setMatrixAt(i,pose.matrix);
   pose.position.set(s*shockX,shockTop,i%2?shockZ:-shockZ);
   pose.rotation.set(0,yaw,0);pose.scale.y=(shockSpan-travel)/shockSpan;pose.updateMatrix();
   coil.setMatrixAt(i,pose.matrix)
  }
  rubber.instanceMatrix.needsUpdate=coil.instanceMatrix.needsUpdate=true
 }
}

export function vehicleBody(parent,boat,signal,paint){
 const assets=fleet(signal),{kit,active,tints}=assets;
 const name=boat?'ski':'quad';
 if(!assets[name]){
  const source=boat?ski(kit):quad(kit);
  source.add(steering(kit,boat));
  if(boat)source.add(waterline(kit));
  else source.add(kitCase(kit),rearSeat6812(kit));
  assets[name]=source
 }
 const body=assets[name].clone(true);
 if(paint)repaint(body,paint,tints);
 parent.add(body);
 const bars=body.getObjectByName('Steering'),wash=body.getObjectByName('Waterline');
 const saddle=body.getObjectByName('Passenger saddle');
 const cargo=body.getObjectByName('Rescue kit'),move=boat?null:suspension(body);
 function release(){
  if(!active.delete(release))return;
  body.removeFromParent();
  body.traverse(m=>{if(m.isInstancedMesh)m.dispose()})
 }
 active.add(release);
 return {release,animate(t,speed,passenger,motion){
  bars.rotation.y=motion?.handleYaw25??(-.43*(motion?.steer||0));
  if(motion?.handleYaw25!=null)motion.handleYaw25=null;
  if(move)move(motion);
  if(cargo)cargo.visible=!!passenger&&!paint;
  if(saddle)saddle.visible=!cargo.visible;
  if(wash){
   wash.visible=!motion?.air&&!motion?.beaching&&!motion?.ramp&&Math.abs(speed)<4.2;
   if(wash.visible){
    wash.rotation.set(-.67*(motion?.pitch||0),0,-.6*(motion?.bank||0));
    wash.scale.set(1+.044*Math.sin(t*2.18),1,1+.027*Math.cos(t*2.11))
   }
  }
 }}
}
