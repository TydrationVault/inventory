import {moor} from './fishing-route5166.js?v=18cdd21ccb';
// Kai’s repaired sailboat and Mack’s recovery dive share the same landmark.
// Route stages and payouts are checkpointed by surf_step, not by these props.
import * as T from './three.js?v=18a1fb25';
import {batch} from './tackle.js?v=18cdd21ccb';
import {dispose} from './person.js?v=c4d75a3f08';
import {bearing148} from './directions.js?v=c4d75a3f08';

const {cos,sin,PI}=Math, tau=2*PI, gold=0xffbd39, cream=0xfff7da,ink=0x092b45,
 air=0x56dadd,red=0xd33e37,wood=0x9e633c,steel=0x8097a2;
const fleet=new WeakMap(),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const point=(x,z,desc,depth=0)=>({x,z,desc,depth});
const tower={x:32,z:61},slip=point(42.1,29.9,'Beside the patched sailboat');
const boat=point(58.7,50.6,'Surface at the yellow tanks');
const sites={
 slip,port:point(24.3,58.4,'First pennant · Pier side'),
 offshore:point(31.6,70.2,'Second pennant · Seaward side'),
 cargo:point(41.4,62.5,'Last pennant · Lost gear'),
 moor:point(43.9,36.85,'Bring the boat to the landing'),
 logbook:point(36.18,11.86,'Kai · Surfboard rack'),
 scuba:boat,case:point(50.6,53.2,'Orange case',7.05),
 reel:point(42.2,58.5,'Yellow reel',8.12),recorder:point(41.4,65,'Red recorder',8.12),stow:boat,
 debrief:point(-35,16.3,'Mack · Lifeguard tower')
};
const sailing=['port','offshore','cargo','moor'],salvage=['case','reel','recorder'];
const swimStops=['scuba',...salvage,'stow'],launch=sites.moor;
function node(parent,name,x=0,y=0,z=0){
 const g=new T.Group();g.name=name;g.position.set(x,y,z);parent.add(g);return g
}
// Isolate one intact, independently indexed vessel from the authored coast.
// This keeps the original hull, rudder, paint, mast and rigging at sea.
export function moveFleet(xyz,colors,normals,idx,scene){
 const move=(a,b,x,z)=>{for(let n=a*3;n<b*3;n+=3){xyz[n]+=x;xyz[n+2]+=z}};
 if(xyz.length!==330882*3)return;
 move(318233,319056,-10,-6);    // west entrance marker
 move(319056,319879,-20,23);     // eastern shoal beacon
 move(319879,321374,5,28);      // east reach, beyond the beacon course
 move(321374,322869,16,18);     // west sail clear of the jet ski circuit
 move(322869,326426,-7,17);     // deep harbour mooring for the large yacht
 // Leave the red launch, tanks, compass, dive line and quest dinghy in
 // their authored positions, with the six recovery and sailing lanes clear.
 const a=311033,b=312725,pos=xyz.slice(3*a,3*b),ids=[];
 for(let j=0;j<pos.length;j+=3){pos[j]-=43.9;pos[j+2]-=30.2}
 for(let i=0;i<idx.length;i+=3){
  if(idx[i]<a||idx[i]>=b)continue;
  ids.push(idx[i]-a,idx[i+1]-a,idx[i+2]-a);
  idx[i]=idx[i+1]=idx[i+2]=a
 }
 if(!ids.length)return;
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.BufferAttribute(pos,3));
 g.setAttribute('color',new T.BufferAttribute(colors.slice(3*a,3*b),3));
 g.setAttribute('normal',new T.BufferAttribute(normals.slice(3*a,3*b),3,true));g.setIndex(ids);
 const hull=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
 hull.name='Kai’s dinghy';hull.castShadow=hull.receiveShadow=true;
 hull.position.set(43.9,0,30.2);scene.add(hull);
 fleet.set(scene,hull)
}
function braces(parent){
 const b=batch();for(const z of [-1.61,-.1,1.64]){
  b.box(0,.076,z,1.53,.142,.151,wood);
  for(const d of [-1,1]){
   b.tube(.64*d,.076,z,.42*d,.65,z,.068,.068,wood,5);
   b.box(.436*d,.63,z,.131,.091,.348,ink)
  }
 }
 for(const d of [-1,1])b.box(d*.59,.137,0,.14,.13,3.9,wood);
 b.mesh(node(parent,'Cradle',43.9,0,30.2))
}
function skiff(actor,source){
 const deck=node(actor.pivot,'Beacon Run');
 // Boat points along +Z in actor space. Keep the helm behind the mast.
 const craft=node(deck,'Sailboat',0,-.76,.945);craft.rotation.y=PI;
 const swing=node(craft,'Mainsail',.17,0,-.96);swing.rotation.y=.68;
 if(source){
  const hull=new T.Mesh(source.geometry.clone(),source.material.clone());craft.add(hull);
  // The wrapped mainsail on the dry model is replaced by the unfurled cloth.
  const ids=hull.geometry.index.array;
  for(let i=0;i<ids.length;i+=3)if(ids[i]>=312446-311033&&ids[i]<312509-311033)ids[i+1]=ids[i+2]=ids[i];
  // While under way raise and sheet out the original boom. The offset
  // matches its slight rake on the beach and keeps it clear of the helm.
  const att=hull.geometry.attributes,a=.78,c=cos(a),s=sin(a);
  for(let j=312375-311033;j<312446-311033;j++){
   const p=att.position.array,n=att.normal.array,i=3*j,x=p[i]-.17,z=p[i+2]+.96;
   p[i]=.17+c*x+s*z;p[i+1]+=.65;p[i+2]=-.96+c*z-s*x;
   const nx=n[i],nz=n[i+2];
   n[i]=clamp(c*nx+s*nz,-127,127);n[i+2]=clamp(c*nz-s*nx,-127,127)
  }
 }
 let trim=batch();
 const seam=(u,v)=>[.055*sin(u*PI)*(1-v),2.765+v*4.24,.089+u*(1-v)*2.27];
 const colors=[ink,0x30c7cb,ink,cream,0xf4aa34,red,0x15506a,cream],bands=[0,.043,.124,.161,.62,.67,.75,.83,1];
 for(let i=0;i<8;i++)for(let j=0;j<6;j++){
  const a=bands[i],b=bands[i+1],u=j/6,v=(j+1)/6;
  trim.panel(seam(u,a),seam(v,a),seam(v,b),seam(u,b),colors[i])
 }
 // Distinctive hand-sewn patch and dark stitching on the convex leech.
 for(const h of [-1,1]){
  const x=h>0?.053:.012;
  trim.box(x,3.47,.969,.024,.705,.866,gold);
  for(const d of [-1,1])for(let i=-2;i<=2;i++){
   trim.box(x+h*.018,3.47+i*.137,.969+.381*d,.013,.079,.021,wood);
   trim.box(x+h*.018,3.47+.287*d,.969+.153*i,.013,.023,.094,wood)
  }
 }
 trim.mesh(swing);trim=batch();
 // Brass tiller and marine upholstery.
 trim.box(0,1.54,.981,.77,.104,.46,0x194b64);
 trim.box(0,1.41,.981,.536,.23,.29,wood);
 trim.tube(0,1.208,.5,0,1.789,.5,.047,.039,steel,10);
 trim.tube(-.37,1.79,.5,.37,1.79,.5,.029,.029,wood);
 for(const k of [-1,1])trim.tube(.22*k,1.79,.5,.37*k,1.79,.5,.042,.042,ink);
 trim.tri([.17,7.23,-.96],[.17,7.65,-.96],[.65,7.52,.01],gold);
 trim.mesh(craft);
 const b=batch(),wake=node(deck,'Stern wake');
 for(let k=0;k<2;k++)for(let j=0;j<28;j++){
  const s=k?1:-1,x=s*(.58+j*.031+.034*cos(j*4.55)),z=.56-.13*j,y=.027+.009*sin(j);
  b.tri([x-.06,y,z],[x+.07,y,z+.125],[x+.037*s,y+.051,z-.181],j%4?cream:0x8cdadd)
 }
 b.mesh(wake,true);
 return {deck,animate(t){
  const f=clamp(actor.speed/5,0,1);deck.rotation.z=.021*sin(2.3*t)+f*.023*cos(t);deck.rotation.x=-.025*f+.01*sin(t*2.8);
  deck.position.y=.035*sin(t*2.43);wake.visible=f>.05;wake.scale.z=.84+.26*f+.074*sin(t*9)
 }}
}
function bottle(b,x,y,z,scale=1){
 const tube=(lo,hi,r,R,c)=>b.tube(x,y+lo*scale,z,x,y+hi*scale,z,r*scale,R*scale,c,14);
 tube(-.29,-.26,.073,.094,ink);tube(-.26,.21,.094,.094,0xffcc23);tube(.21,.257,.094,.059,gold);
 tube(.257,.281,.059,.024,steel);tube(.281,.318,.025,.025,steel);
 for(const h of [-.174,.125])tube(h,h+.047,.097,.097,ink);
 b.tube(x-.048*scale,y+.305*scale,z,x+.047*scale,y+.305*scale,z,.014*scale,.014*scale,red)
}
function diveBoat(parent){
 // A small black rubber transom platform, clamped to the red boat's stern.
 const rig=node(parent,'Dive ladder and tank rack',59.86,0,52.12);
 rig.rotation.y=-.515;
 // The coast mesh already contains a higher aft shelf under the rack.
 // Bring the planks flush with it; keep the bottom rung submerged.
 const b=batch();
 rig.position.y=.289;
 b.box(0,.033,0,2.73,.464,1.31,ink);
 for(let j=0;j<13;j++)b.box((j-6)*.2,.29,0,.185,.078,1.18,wood);
 for(const x of [-1.20,1.20]){
  b.tube(x,.29,.48,x,1.33,.48,.044,.044,steel);
  b.tube(x,1.33,.48,x,1.42,1.81,.033,.033,steel);
  b.box(x,.3,.99,.18,.17,1.15,ink)
 }
 for(const x of [-.33,.33]){
  b.tube(x,-1.508,-.64,x,.761,-.64,.036,.036,steel);
  b.tube(x,.761,-.64,x,.761,-.248,.036,.036,steel);
  b.tube(x,.761,-.248,x,.308,-.248,.036,.036,steel)
 }
 for(let i=0;i<7;i++)b.box(0,.242-.278*i,-.67,.7,.054,.158,cream);
 for(const x of [-.92,-.61,.61,.92])bottle(b,x,.713,.035,1.34);
 b.tube(1.11,.38,.36,1.11,2.42,.36,.024,.019,steel);
 b.box(.701,2.148,.36,.801,.53,.021,red);
 b.panel([.297,2.412,.338],[.386,2.412,.338],[1.108,1.88,.338],[1.009,1.88,.338],cream);
 b.mesh(rig);return rig
}
function beacon(parent){
 const f=node(parent,'The Narrows',tower.x,0,tower.z),b=batch();
 const tube=(lo,hi,r,R,c)=>b.tube(0,lo,0,0,hi,0,r,R,c,18);
 tube(-.39,.36,1.96,1.83,ink);tube(.36,.52,1.91,1.88,cream);
 tube(.52,4.45,1.27,.94,red);
 for(let j=0;j<2;j++)tube(1.16+1.68*j,1.94+1.68*j,1.268-.139*j,1.199-.139*j,cream);
 tube(4.43,4.56,1.31,1.42,ink);tube(4.56,4.7,1.42,1.42,gold);
 tube(4.7,4.93,.766,.766,ink);tube(6,6.12,.776,.85,ink);tube(6.12,6.63,.91,.09,0x207171);
 tube(6.63,7,.057,.057,gold);
 for(let i=0;i<16;i++){
  const a=tau*i/16,n=tau*(i+1)/16;
  if(!(i%2))b.tube(.653*sin(a),4.92,.653*cos(a),.653*sin(a),6.04,.653*cos(a),.039,.039,ink);
  b.tube(1.345*sin(a),4.7,1.345*cos(a),1.345*sin(a),5.32,1.345*cos(a),.025,.025,ink);
  b.tube(1.345*sin(a),5.32,1.345*cos(a),1.345*sin(n),5.32,1.345*cos(n),.03,.03,ink)
 }
 b.mesh(f);const lamp=batch();lamp.tube(0,4.93,0,0,6,0,.61,.61,0xffdf8a,18);lamp.mesh(f,true)
}
function scuba(a){
 const b=batch(),h=batch(),black=0x05152b;
 b.box(0,-.049,-.137,.347,.446,.081,ink);
 // A fitted neoprene hood covers the hair cut-out of hats stowed on deck.
 function hood(i,j){
  const a=tau*i/28,w=j/11,b=(1.82-.52*cos(a))*w;
  return [.119*sin(a)*sin(b),.117+.154*cos(b),-.014+.146*cos(a)*sin(b)]
 }
 for(let i=0;i<28;i++)for(let j=0;j<11;j++){
  const edge=(i===0||i===27||i===13||i===14);
  h.panel(hood(i,j),hood(i+1,j),hood(i+1,j+1),hood(i,j+1),j===10?black:edge?gold:ink)
 }
 for(const k of [-1,1]){
  bottle(b,k*.099,-.042,-.219,.971);
  b.tube(k*.143,.145,-.13,k*.15,.186,.02,.023,.023,ink);
  b.tube(k*.15,.186,.02,k*.151,.147,.109,.023,.023,ink);
  b.tube(k*.151,.147,.109,k*.136,.097,.142,.023,.023,ink);
  b.tube(k*.136,.097,.142,k*.134,-.201,.146,.023,.023,ink);
  b.box(k*.135,.041,.152,.056,.047,.041,steel);
  b.tube(k*.134,-.201,.146,0,-.201,.17,.022,.022,ink);
  // Each lens has a silicone seal, yellow bevel and blue mirrored glass.
  const x=k*.061;
  h.tube(x,.101,.087,x,.101,.124,.069,.071,black,12);
  h.tube(x,.101,.124,x,.101,.136,.071,.066,gold,12);
  h.tube(x,.101,.136,x,.101,.145,.06,.055,0x0b5974,12);
  h.panel([x-.042,.112,.146],[x-.019,.134,.146],[x+.017,.134,.146],[x-.029,.088,.146],air);
  h.tube(.117*k,.1,.116,.11*k,.093,-.104,.018,.018,ink)
 }
 h.tube(0,.019,.12,0,.017,.168,.041,.034,steel);
 h.tube(0,.017,.168,0,.017,.177,.03,.029,black);
 // Curved mouthpiece and a high-visibility dry tip above the temple.
 const pipe=[[0,.017,.153],[-.088,.007,.147],[-.137,.026,.102],[-.149,.064,.052],[-.152,.267,-.027],[-.152,.324,-.068],[-.152,.382,-.077]];
 for(let i=1;i<pipe.length;i++){
  const r=i===6?.022:.016;
  h.tube(...pipe[i-1],...pipe[i],r,r,i===6?red:i>=4?gold:ink,10)
 }
 h.tube(-.152,.367,-.075,-.152,.376,-.076,.023,.023,cream,10);
 function flipper(){
  const f=batch();
  // Flexible, swept blades. The heel cup fits over the existing shoe.
  f.tube(0,-.052,-.076,0,-.047,.204,.071,.086,ink,12);
  f.tube(0,-.049,.109,0,-.049,.14,.088,.089,gold,12);
  for(const k of [-1,1]){
   const heel=[.073*k,-.104,.11],tip=[.128*k,-.083,.601],mid=[0,-.105,.551];
   f.panel([0,-.11,.105],heel,tip,mid,0x1595ad);
   f.tube(...heel,...tip,.013,.008,ink);
   f.tube(...mid,...tip,.008,.01,gold);
   f.tube(.032*k,-.101,.161,.059*k,-.096,.567,.011,.007,gold);
   f.panel([.021*k,-.094,.175],[.056*k,-.079,.16],[.105*k,-.078,.534],[.079*k,-.088,.524],gold)
  }
  return f.mesh(a.group)
 }
 const rig=b.mesh(a.group),mask=h.mesh(a.group),left=flipper(),right=flipper();
 rig.name='Twin scuba tanks';mask.name='Dive mask and snorkel';left.name='Left fin';right.name='Right fin';
 const anchors=[[left,'LeftFoot',2.62],[right,'RightFoot',3.7],[rig,'Spine2',4.21],[mask,'Head',4.71]];
 for(const [mesh] of anchors)mesh.matrixAutoUpdate=false;
 return {a,remove(){for(const [mesh] of anchors)dispose(mesh);a.group.userData.diveKit=false},update(age=10){
  for(const [mesh,bone,start] of anchors){
   const matrix=a.mount?.(bone);mesh.visible=!!matrix&&age>=start;
   if(!mesh.visible)continue;
   mesh.matrix.fromArray(matrix);
   const slide=clamp((start+.20-age)/.20,0,1)**2;
   if(slide&&mesh!==mask)mesh.matrix.multiply(mesh.matrix.clone().makeTranslation(0,slide*(mesh===rig?.22:.04),slide*(mesh===rig?-.1:.094)));
   mesh.matrixWorldNeedsUpdate=true
  }
 }}
}
// The landing is in open water and remains within the retry radius of
// the tanks. Only surf_step advances the saved mission or awards items.
function boarding(env,rig,done){
 const {player,m,audio,cam}=env;
 const pivot=player.pivot,origin=pivot.position.clone(),yaw=rig.rotation.y;
 const at=(x,y,z)=>new T.Vector3(x*cos(yaw)+z*sin(yaw),y,z*cos(yaw)-x*sin(yaw)).add(rig.position).setY(y);
 const floor=.329+rig.position.y;
 const land=at(-1.15,0,-2.55),towardCase=-1.45;
 let last=-1;
 const model=player.model;
 const splash=node(rig,'Dive spray',-1.11,-rig.position.y,-2.6),foam=batch();
 for(let j=0;j<44;j++){
  const a=j*2.4,r=.27+.47*(j%9)/9,h=.08+.57*(.5+.5*cos(j*3.61));
  foam.tube(r*sin(a),h,r*cos(a),1.08*r*sin(a),h+.057,1.08*r*cos(a),.022,.01,j%4?cream:air,5)
 }
 foam.mesh(splash,true);splash.visible=false;
 return {
  title(t){return t<1.89?'Boarding the red boat':t<4.16?'Fitting the fins':t<5.37?'Tanks, mask and snorkel':t<6.5?'Diving in':'Ready to explore'},
  pose(t){model.group.userData.divePrep=t;model.group.userData.diveKit=t>=4.71},
  frame(t){
   const ease=(a,b)=>{const u=clamp((t-a)/(b-a),0,1);return u*u*(3-2*u)};
   const climb=ease(.45,1.81),turn=ease(1.62,2.17),prep=ease(1.86,2.41)*(1-ease(5.05,5.74));
   const run=ease(5.29,6.16),u=clamp(t-5.89,0,1.19),strike=ease(6.65,7.24),step=ease(5.86,6.88);
   // Turn out of the splash toward the first recovery marker. Returning
   // control here keeps the follow camera clear of the red hull.
   const h=.94*model.group.scale.y,angle=yaw+PI*turn+.425*step-(yaw+.425+towardCase)*strike;
   const tip=1.87*ease(5.83,6.64)-.47*strike;
   const center=floor+h+u*(2.08-4.905*u);
   const y=t<5.89?-1.35+(1.35+floor)*climb:Math.max(-.36,center)*(1-strike)-h*cos(tip);
   const z=-.987+1.08*ease(1.13,1.85)-.39*run;
   const path=clamp(u,0,.85)+(u>.85?.15*ease(6.74,7.08):0);
   const pos=at(-1.15*path,y,z-2.253*path);
   pos.x-=h*sin(tip)*sin(angle);pos.z-=h*sin(tip)*cos(angle);
   pivot.position.copy(origin).setY(-1.35).lerp(pos,ease(0,.48));
   pivot.quaternion.setFromEuler(pivot.rotation.clone().set(tip,angle,0,'YXZ'));
   // Frame the whole figure when stepping onto the stern, push in to
   // see the mask go on, then track the jump from the side.
   const f=clamp(.84/cam.aspect,1,1.91),rise=ease(.2,1.93),wide=ease(5.13,6.4);
   const look=at(-.95*step,.33+(.94+rig.position.y)*rise-.13*prep-(1.26+rig.position.y)*ease(6.23,6.98),-.69+.69*rise-2.44*step);
   look.lerp(origin,.65*(1-ease(0,1)));look.y+=.34*strike;
   cam.position.copy(at((1.65-.66*prep+1.41*wide)*f,1.86+(.49+rig.position.y)*rise-(.93+rig.position.y)*step,-(2.94-.53*prep)*f-1.74*step));
   cam.position.y+=.52*strike;
   cam.lookAt(look);
   if(t>=6.56&&last<6.56)audio.splash?.();
   const spray=ease(6.53,7.21);
   splash.visible=spray>0&&spray<1;
   splash.scale.set(.34+spray,1.12*sin(spray*PI),.34+spray);
   last=t
  },
  end(ok){
   dispose(splash);delete model.group.userData.divePrep;
   if(ok){
    if(last<6.56)audio.splash?.();
    Object.assign(m,{x:land.x,z:land.z,yaw:towardCase});
    player.face=m.yaw;env.face(m.yaw);env.changed()
   }
   done(ok)
  }
 }
}
function bottom(parent,k){
 const p=sites[k],g=node(parent,'Recovery · '+k,p.x,-Math.min(9,(p.z-33.09)*.39),p.z),b=batch();
 if(k==='case'){
  b.box(0,.26,0,1.07,.467,.633,0xee6325);
  for(const z of [-.325,.325]){
   b.box(0,.359,z,1.09,.046,.03,ink);
   for(const x of [-.32,.32])b.box(x,.333,z,.085,.17,.053,steel)
  }
  for(const x of [-.123,.123])b.box(x,.55,0,.044,.134,.064,ink);
  b.box(0,.604,0,.27,.038,.063,ink)
 }else if(k==='reel'){
  for(const h of [.086,.593])b.tube(0,h-.04,0,0,h+.035,0,.444,.444,ink,24);
  for(let j=0;j<10;j++)b.tube(0,.11+j*.047,0,0,.149+j*.047,0,.36,.365,gold);
  b.tube(0,.632,0,0,.64,0,.154,.154,steel)
 }else{
  b.tube(0,.047,0,0,.624,0,.297,.225,red,18);
  for(const h of [.132,.468])b.tube(0,h,0,0,h+.057,0,.31-.129*h,.31-.129*h,cream,18);
  b.tube(0,.622,0,0,.69,0,.249,.219,ink,18);
  b.tube(0,.665,0,0,.81,0,.112,.082,air,16)
 }
 b.mesh(g);
 const pulse=batch();pulse.tube(0,.93,0,0,1.05,0,.067,.062,air);const marker=pulse.mesh(g,true);
 g.rotation.y=p.x;
 return {g,marker}
}
function pennant(parent){
 const n=node(parent,'Bearing pennant'),b=batch();
 b.tube(0,.06,0,0,2.34,0,.029,.017,ink);
 for(const d of [-1,1]){
  b.tri([.032,1.7,d*.019],[1.16,1.996,d*.019],[.032,2.3,d*.019],gold);
  b.tri([.125,1.841,d*.025],[.736,1.996,d*.025],[.125,2.151,d*.025],ink)
 }
 b.tube(0,.01,0,0,.16,0,.252,.184,gold);const v=(a,r)=>[r*sin(a),.057,r*cos(a)];
 for(let i=0;i<24;i++){
  const a=tau*i/24,c=a+.193;
  b.panel(v(a,2.34),v(a,2.4),v(c,2.4),v(c,2.34),gold)
 }
 b.mesh(n,true);
 return n
}
function pointer(parent){
 const g=node(parent,'Recovery bearing'),b=batch();
 for(const f of [-1,1]){
  b.panel([0,0,0],[.292*f,.29,0],[.292*f,.476,0],[0,.182,0],ink);
  b.panel([0,.059,.012],[.277*f,.335,.012],[.277*f,.414,.012],[0,.14,.012],gold)
 }
 b.mesh(g,true);return g
}
export function expedition(env,sea,direct){
 const {scene,m,player,face,cam,changed,inside,audio}=env;
 const root=node(scene,'Beacon Run · Deep Recovery'),boats=new Map(),dry=fleet.get(scene);
 braces(root);const transom=diveBoat(root);beacon(root);
 const cargo=salvage.map(k=>bottom(root,k)),flag=pennant(root),arrow=pointer(root);
 let active='',riding=false,equipment=null,episode=null,awaiting=false;
 const needsShip=()=>sailing.includes(active),rejoin=()=>needsShip()&&!riding;
 const suit=()=>salvage.includes(active)||active==='stow'||awaiting;
 function startDive(){
  if(episode||awaiting||active!=='scuba'||!player.model||near()?.id!=='scuba')return;
  return episode=boarding(env,transom,ok=>{episode=null;awaiting=ok})
 }
 function settleDive(){awaiting=false}
 function target(){return sites[rejoin()?'slip':active]}
 function near(){
  const t=target();if(!t||inside())return;
  const id=rejoin()?'slip':active;
  if(id==='logbook'||id==='debrief')return;
  if(id==='slip'){
   if(sea.wet||gap(t,m)>2.17)return
  }else if(riding){
   if(gap(t,m)>3.35)return
  }else if(!sea.swim()||gap(t,m)>2.42||Math.abs(sea.depth-t.depth)>(t.depth?1.47:.47))return;
  return {surf:true,id,label:t.desc,name:t.desc}
 }
 function goal(){
  const to=target();if(!to)return;
  let aim=to,hint=to.desc;
  if(riding&&active==='offshore'&&m.z<56.4){
   // A saved run resumes from the beach. Guide the player past the
   // western face before steering north, so the light stays to starboard.
   aim=sites.port;hint='Keep the beacon to your right'
  }else if(!riding&&(!sea.wet||sea.lower)){
   const wets=swimStops.includes(active);
   const dest=wets?{x:49,z:32.81}:to;
   aim=wets&&gap(m,dest)<1.25?to:direct(m,'voyage '+active,dest.x,dest.z);
   hint=aim.hint||(wets?'Enter the sea beyond Kai’s launch':to.desc)
  }else if(sea.wet&&!swimStops.includes(active)){
   aim={x:m.x<0?-24:46,z:32.01};hint='Swim back to the beach'
  }else if(sea.wet){
   if(to.depth){
    const delta=to.depth-sea.depth;
    hint=(delta>1.47?'Dive':delta< -1.47?'Rise':to.desc)+' · '+sea.depth.toFixed(1)+' / '+to.depth.toFixed(1)+' m deep'
   }else if(sea.depth>.47)hint='Rise beside the red boat'
  }
  return {...to,hint,aim,angle:bearing148(cam,m,aim),meters:Math.round(gap(m,to)),label:to.desc}
 }
 function launchShip(){
  if(!needsShip()||riding||inside()||sea.wet||gap(m,slip)>2.32)return false;
  riding=true;m.x=launch.x;m.z=launch.z;m.y=0;
  const t=active==='moor'?sites.moor:active==='offshore'?sites.port:target();
  m.yaw=Math.atan2(t.x-m.x,m.z-t.z);player.face=m.yaw;face(m.yaw);
  audio.splash?.();if(dry)dry.visible=false;
  env.refresh?.();changed();return true
 }
 function set(stage){
  if(active===stage)return;
  const was=active;active=stage;
  if(riding&&!needsShip()){
   riding=false;Object.assign(m,{x:slip.x,y:0,z:slip.z,yaw:-.29});
   player.face=m.yaw;face(m.yaw);audio.cue?.('land');if(dry)dry.visible=true;
   env.refresh?.();changed()
  }else if(was==='slip'&&active==='port')launchShip();
  else if(riding||suit()||active==='debrief')audio.cue?.('accent')
 }
 function move(p,dx,dz){
  if(!riding)return;
  // Keep the hull off both the round dock and the patrol channel. Slide
  // along obstructions instead of sticking the rudder against a corner.
  const segments=Math.ceil(Math.hypot(dx,dz)/.09);
  if(segments>128||!segments)return;
  for(let n=0;n<segments;n++){
   p.x=clamp(p.x+dx/segments,19.2,61.7);
   p.z=clamp(p.z+dz/segments,36.1,79.85);
   for(const [x,z,X,Z,r] of [[moor.x,moor.stern,moor.x,moor.bow-.97,4.58],[32,61,32,61,5.18],[59.8,52,54.1,64.1,5.78],[46.02,72.21,47.75,75.4,4.38]]){
    const u=clamp(((p.x-x)*(X-x)+(p.z-z)*(Z-z))/((X-x)**2+(Z-z)**2||1),0,1);
    const a=p.x-x-(X-x)*u,b=p.z-z-(Z-z)*u,d=Math.hypot(a,b);
    if(d<r&&d>.0001){p.x+=a*(r/d-1);p.z+=b*(r/d-1)}
   }
  }
 }
 function remove(a){const vessel=boats.get(a);if(vessel){dispose(vessel.deck);boats.delete(a)}}
 function peer(a,stage,t){
  if(stage!=='sail')return remove(a);
  if(!boats.has(a))boats.set(a,skiff(a,dry));
  boats.get(a).animate(t)
 }
 function unmount(){
  if(!equipment)return;
  equipment.remove();equipment=null
 }
 function tick(t){
  root.visible=!inside();
  peer(player,riding?'sail':'',t);
  if((suit()||episode)&&sea.swim()&&player.model){
   if(equipment?.a!==player.model){unmount();equipment=scuba(player.model)}
   const age=player.model.group.userData.divePrep;
   player.model.group.userData.diveKit=age==null||age>=4.71;
   equipment.update(age)
  }else unmount();
  for(let j=0;j<cargo.length;j++){
   cargo[j].g.visible=salvage.indexOf(active)===j;
   cargo[j].marker.visible=sin(5*t)>.2
  }
  const p=target(),nav=env.navigation!==false&&!env.touring?.();
  flag.visible=!!(riding&&nav);
  if(flag.visible){flag.position.set(p.x,.018,p.z);flag.rotation.y=Math.atan2(cam.position.x-p.x,cam.position.z-p.z)}
  arrow.visible=!!(p&&nav&&!riding&&!episode);
  if(!arrow.visible)return;
  const deep=p.depth>0&&sea.depth>.3;
  const size=clamp(1+.041*(gap(p,m)-6),.85,deep?1.35:2.6);
  arrow.position.set(p.x,deep?-p.depth+.43:p===slip?2.34:p===boat?1.93:active==='debrief'?5.85:active==='logbook'?4.02:1.35,p.z);
  arrow.position.y+=.09*sin(2.56*t);
  arrow.rotation.y=Math.atan2(cam.position.x-p.x,cam.position.z-p.z);arrow.scale.setScalar(size)
 }
 return {near,goal,set,startDive,settleDive,get episode(){return episode},resume:launchShip,move,peer,remove,tick,get rejoin(){return rejoin()},get riding(){return riding},get inMission(){return !!sites[active]},get gear(){return suit()},dispose(){unmount();for(const a of boats.keys())remove(a);dispose(root)}}
}
