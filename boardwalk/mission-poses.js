// Quest gestures are cosmetic, local to a single dressed avatar. Palm and
// ankle positions come from the bone solver used by normal play.
import * as T from './three.js?v=18a1fb25';
import {coastalKit} from './coast-kit.js';
import {avatarFinish} from './coast-atlas.js';

const tau=Math.PI*2,sin=Math.sin,cos=Math.cos;
const ease=x=>(x=Math.min(1,Math.max(0,x)),x*x*(3-2*x));
const X=[1,0,0],Y=[0,1,0],both=[['Right',-1],['Left',1]];
const steel='metal:#c7e6eb',gold='metal:#ffc653',wood='wood:#dc9456',
 ink='rubber:#15344c',red='paint:#eb472a',sea='paint:#168898',
 ivory='paint:#ffecc3',dark='metal:#355769',lamp='glow:#fff4b0';
const items=new WeakMap(),leftHeld=new Set(['repairLog','lightsReport','stow','twine']);
// While the body eases into a job, keep its prop in the moving hand.
export function followMission(group,right,left){
 const set=items.get(group);if(!set)return;
 if(set.bucket){set.bucket.position.add(left);set.rod?.position.add(right);return}
 set.root.position.add(set.kind==='map'||leftHeld.has(set.kind)?left:right)
}
export function clearMission(group){
 const old=items.get(group);if(!old)return;
 items.delete(group);old.root.removeFromParent();
 for(const m of [old.line,old.float])if(m){m.removeFromParent();m.geometry.dispose()}
 old.root.traverse(o=>o.geometry?.dispose());
 old.finish.dispose()
}
// All handles are authored at local (0,0,0). Their mesh follows the
// solved palm, including changes in model scale, gait and orientation.
function handKit25(state,kind,piece){
 const hemp='rope:#ebc168',cream='paint:#fff6e0';
 if(kind==='fishingKit'||kind==='bait'){
  state.bucket=piece('Enamel bait pail',b=>{
   b.tube(0,-.398,0,0,-.165,0,.109,.139,sea,20);
   b.tube(0,-.18,0,0,-.16,0,.145,.145,cream,20);
   b.tube(0,-.165,0,0,-.154,0,.131,.131,ink,20);
   b.tube(0,-.398,0,0,-.38,0,.113,.115,gold,20);
   for(let j=0;j<10;j++)b.ball(.082*cos(j*2.4),-.155+.013*cos(j),.079*sin(j*2.4),.026,.019,.033,j%3?red:hemp,7);
   for(let j=0;j<16;j++){
    const p=t=>[.144*cos(t),-.18+.18*sin(t),0];
    b.tube(...p(j*Math.PI/16),...p((j+1)*Math.PI/16),.007,.007,steel,6)
   }
   b.tube(-.055,0,0,.055,0,0,.016,.016,ink,8)
  });
  if(kind==='fishingKit')state.rod=piece('Starter rod and reel',b=>{
   b.tube(0,-.236,0,0,.174,0,.023,.021,wood,10);
   b.tube(0,.174,0,0,1.393,0,.02,.006,dark,8);
   for(let j=0;j<=4;j++){
    const y=.168+j*.302;
    b.tube(0,y,0,0,y+.024,0,.023-.003*j,.023-.003*j,gold,8);
    b.torus(0,y,.034,.014,.004,steel,Math.PI/2)
   }
   b.tube(0,.219,.018,0,.219,.072,.014,.014,steel,7);
   b.tube(-.041,.219,.073,.04,.219,.073,.049,.049,ink,12);
   b.tube(.04,.219,.073,.057,.219,.073,.045,.045,gold,12);
   b.tube(0,.235,.051,0,1.393,.04,.002,.002,cream,4)
  })
 }else if(kind==='twine'){
  piece('Coiled sail twine',b=>{
   for(let j=-3;j<4;j++)b.torus(0,-.125,j*.017,.122+.003*cos(j),.012,hemp);
   for(const x of [-1,1])b.box(x*.122,-.125,0,.037,.041,.139,sea);
   b.tube(-.085,-.215,.053,-.066,-.297,.072,.011,.009,hemp,7);
   b.tube(-.066,-.297,.072,.024,-.33,.077,.009,.008,hemp,7)
  })
 }else if(kind==='tickets'||kind==='lightsReport'||kind==='repairLog'||kind==='patch'){
  piece(kind==='tickets'?'Ticket strip':kind==='patch'?'Stitched sail patch':kind==='repairLog'?'Sail inspection log':'Beacon checklist',b=>{
   if(kind==='tickets'){
    for(let i=0;i<3;i++){
     const x=.084*i;
     b.box(x,0,0,.081,.145,.007,gold);
     b.box(x,0,.005,.067,.116,.004,cream);
     b.ball(x,0,.009,.024,.024,.006,sea,8);
     for(let s of [-1,1])b.box(x,s*.045,.01,.043,.007,.003,red)
    }
   }else if(kind==='patch'){
    b.box(.106,0,0,.241,.204,.012,cream);
    b.box(.106,0,.008,.158,.136,.012,gold);
    for(let j=-4;j<=4;j++)for(const s of [-1,1])b.box(.106+j*.016,s*.059,.016,.009,.004,.004,hemp)
   }else{
    b.box(-.081,0,0,.219,.268,.019,wood);b.box(-.081,0,.012,.199,.24,.01,cream);
    b.box(-.081,.123,.023,.09,.027,.018,steel);
    for(let j=-1;j<=1;j++){
     b.box(-.063,j*.065,.021,.089,.009,.005,sea);
     b.box(-.148,j*.065,.021,.019,.009,.005,sea,0,0,-.76);
     b.box(-.131,j*.065+.009,.021,.037,.009,.005,sea,0,0,.94)
    }
   }
  })
 }else if(kind==='key'){
  piece('Ignition key and lanyard',b=>{
   b.box(0,0,.013,.048,.059,.071,ink);
   b.tube(0,0,.046,0,0,.113,.011,.011,steel,7);
   b.torus(0,-.031,-.039,.03,.007,gold);
   for(let i=0;i<13;i++)b.torus(0,-.069-i*.01,-.039,.018,.006,red,Math.PI/2);
   b.box(0,-.225,-.039,.046,.084,.025,sea)
  })
 }else if(kind==='treatPack'||kind==='mealPack'){
  const dog=kind==='treatPack';
  piece(dog?'Biscuit pouch':'Kibble bag',b=>{
   // Cloth drawstring with an open lip, paw embroidery and visible food.
   const bag=dog?sea:red;
   b.tube(0,-.256,0,0,-.082,0,.107,.119,bag,16);
   b.tube(0,-.095,0,0,-.072,0,.12,.121,gold,16);
   for(const side of [-1,1])b.tube(.036*side,0,0,.105*side,-.085,0,.008,.007,hemp,8);
   b.tube(-.045,0,0,.045,0,0,.01,.01,hemp,8);
   b.ball(0,-.187,.115,.035,.025,.008,cream);
   for(const u of [-1,0,1])b.ball(.031*u,-.146+(.011*!u),.111,.012,.013,.007,cream);
   for(let i=0;i<15;i++){
    const x=.067*cos(i*2.4),z=.071*sin(i*2.4);
    b.ball(x,-.084+.019*sin(i),z,dog?.033:.019,.017,.02,wood,6)
   }
   if(dog)for(const x of [-.038,.038]){
    b.box(x,-.041,.036,.023,.108,.014,hemp);
    for(const t of [-1,1])b.ball(x+.011*t,.011,.036,.017,.017,.009,hemp)
   }
  })
 }else if(kind==='treasure'){
  piece('Recovered treasure',b=>{
   b.box(0,.079,0,.225,.134,.158,wood);
   for(let j=-2;j<=2;j++)b.box(0,.161+.037*cos(j*.61),j*.034,.227,.028,.034,wood);
   for(let s of [-1,1])b.box(s*.077,.096,0,.019,.175,.168,gold);
   b.box(0,.119,.082,.042,.051,.017,gold);b.box(0,.116,.094,.011,.027,.007,dark)
  })
 }else if(kind==='stow'){
  piece('Recovery sling',b=>{
   b.tube(-.065,0,0,.065,0,0,.016,.016,ink,8);
   for(const s of [-1,1]){
    b.tube(.065*s,0,0,.146*s,-.141,0,.011,.011,hemp,7);
    b.box(s*.116,-.239,0,.035,.252,.224,dark)
   }
   b.box(0,-.253,0,.345,.218,.21,red);
   b.tube(-.115,-.134,0,.115,-.134,0,.064,.064,gold,12)
  })
 }
}
function equipment(group,kind){
 const prev=items.get(group);
 if(prev?.kind===kind)return prev;
 clearMission(group);
 const root=new T.Group();root.name='Quest • '+kind;group.add(root);
 const kit=coastalKit(root),finish=avatarFinish().material.clone();
 finish.userData.coastShared=true;finish.emissiveIntensity=.73;
 function piece(name,model,parent=root){
  const b=kit.build(name,0,0,0,true);model(b);
  const m=new T.Mesh(b.finish(),finish);m.name=name;m.receiveShadow=true;parent.add(m);return m
 }
 const state={kind,root,finish};items.set(group,state);
 if(kind==='map'){
  piece('Folded route map',b=>{
   for(let j=-1;j<=1;j++){
    const y=j?.002:0;
    b.box(j*.119,y,0,.123,.008,.283,ivory,0,0,.073*j);
    b.box(j*.119,y+.006,0,.112,.004,.259,'paint:#76d6dd',0,0,.073*j)
   }
   b.ball(-.078,.009,.04,.066,.005,.078,'paint:#bace69',9);
   b.ball(.09,.009,-.04,.05,.005,.068,'paint:#96b24d',9);
   for(let i=0;i<12;i++)b.box(-.118+i*.019,.016,.059*cos(.257*i),.011,.002,.008,ink);
   for(const d of [-1,1])b.box(.109,.018,-.058,.05,.003,.011,red,0,d*.76);
   b.torus(.129,.015,.094,.026,.004,ink,tau/4)
  })
 }else if(kind==='dig'){
  piece('Field spade',b=>{
   b.tube(0,0,-.106,0,0,.71,.023,.019,wood,9);
   b.tube(-.092,0,-.077,.092,0,-.077,.023,.023,ink,8);
   for(const d of [-1,1]){
    b.tube(.089*d,0,-.077,0,0,.049,.014,.014,steel,6);
    b.quad([0,0,.641],[d*.104,.043,.641],[d*.091,.037,.831],[0,0,.911],steel)
   }
   b.tube(0,0,.58,0,0,.764,.029,.019,dark,8)
  })
 }else if(kind==='recovery'){
  piece('Dive lamp',b=>{
   b.tube(0,0,-.068,0,0,.083,.037,.044,ink,9);
   b.tube(0,0,.08,0,0,.14,.047,.075,gold,9);
   b.tube(0,0,.14,0,0,.158,.078,.078,dark,9);
   b.tube(0,0,.157,0,0,.165,.064,.064,lamp,10)
  });
 }else if(kind==='fish'){
  state.pole=piece('Rod and guides',b=>{
   b.tube(0,0,-.218,0,0,.22,.021,.023,wood,8);
   for(let i=0;i<6;i++){
    const a=i*.269,z=.22+a,y=-a*a*.054;
    b.tube(0,y,z,0,-((a+.269)**2)*.054,z+.269,.018-i*.002,.016-i*.002,i%2?sea:dark,7);
    b.torus(0,y-.023,z,.017,.005,gold,0,0,0,7)
   }
  });
  piece('Spool',b=>{
   b.tube(0,0,.041,0,-.091,.074,.014,.014,steel,6);
   b.tube(-.057,-.093,.074,.066,-.093,.074,.059,.059,ink,12);
   b.tube(-.035,-.093,.074,.048,-.093,.074,.061,.061,gold,12)
  });
  state.handle=piece('Reel crank',b=>{
   b.box(0,.026,0,.017,.062,.014,steel);
   b.tube(0,.052,0,.073,.052,0,.014,.014,ink,8)
  });state.handle.position.set(.066,-.093,.074);
  state.line=piece('Fishing line',b=>b.tube(0,0,0,0,0,1,.005,.005,ivory,5),group);
  state.float=piece('Float',b=>{
   b.ball(0,0,0,.049,.078,.049,ivory,8);
   b.tube(0,-.014,0,0,.021,0,.052,.052,red,10);
   b.tube(0,.058,0,0,.157,0,.009,.009,red,7)
  },group)
 }else handKit25(state,kind,piece)
 return state
}

const axis=new T.Vector3(0,0,1),delta=new T.Vector3();
function aim(o,x,y,z){
 delta.set(x,y,z);
 if(delta.lengthSq()>.000001)o.quaternion.setFromUnitVectors(axis,delta.normalize())
}
function cast(set,right,p,t,group,k,crank){
 const load=ease(p/.21),release=ease((p-.18)/.15),returning=ease((p-.66)/.25);
 const angle=.48+.96*load-1.19*release+.86*returning+.037*sin(t*8);
 const {root,pole,line,float,handle}=set;
 root.position.set(...right);pole.rotation.x=-angle;
 handle.rotation.x=crank;
 // The rod tip is the first endpoint of a real line. The other end
 // lands on sea level regardless of pier height, then winds back in.
 const tip=line.position.set(0,-(1.614**2)*.054,1.834).applyQuaternion(pole.quaternion);
 tip.multiplyScalar(k).add(root.position);
 const sent=ease((p-.235)/.21)*(1-returning);
 const h=-(group.position.y+(group.parent?.position.y||0))/group.scale.y;
 float.position.set(-.16,h+.025*sin(5*t),4.9);
 float.position.lerp(tip,1-sent);float.position.y+=1.01*sin(Math.PI*sent)-(.36+.41*returning)*(1-sent);
 delta.subVectors(float.position,tip);
 line.scale.set(k,k,delta.length());float.scale.setScalar(k);
 line.quaternion.setFromUnitVectors(axis,delta.normalize())
}

// The interaction clock is authoritative. Every phase uses elapsed seconds
// or normalized progress, so a frame drop cannot add a strike or delay exit.
export function foldPatch25(group,palm){
 const cloth=equipment(group,'patch').root;
 cloth.position.set(...palm('Right'));cloth.rotation.set(.02,.16,.015)
}
export function performMission(group,job,solve){
 const {crouch,body,rot,arm,palm,water}=solve,kind=job.kind;
 const p=Math.min(1,Math.max(0,job.progress||0)),t=job.t||0;
 const k=ease(p/.125)*ease((1-p)/.123),sweep=sin(t*3.73),pulse=.5+.5*sin(6.2*t);
 const right=(x,y,z,curl=1.54,axis=[0,-.08,1])=>arm('Right',[x,y,z],axis,curl);
 const left=(x,y,z,curl=.55,axis=[0,-.19,1])=>arm('Left',[x,y,z],axis,curl);
 const lift25=sin(Math.PI*p),offer=ease((p-.17)/.63);
 // The compass, beacon tether, patient and hoisted sail already exist
 // in the world. Only their owner moves them. Never spawn duplicate props.
 if(['compass','beacon','returnCompass','patient','rigging','shove','helm','transfer','rescue','scuba'].includes(kind)){
  clearMission(group);
  if(kind==='patient'){
   body(.17+.32*offer,0,0,-.11);
   for(const [side,g] of both)arm(side,[.26*g,.94-.25*offer,-.23+.1*offer],[0,1,0],1.14);
  }else if(kind==='returnCompass'){
   body(.06*lift25,-.18*offer,0,.11);
   left(.218-.106*offer,1.046+.201*offer,.233+.28*offer,1.06,[.01,.28,1])
  }else if(kind==='compass'||kind==='beacon'){
   const flip=kind==='compass'?1:-1;
   const reach=ease(p/.32)*(1-.66*ease((p-.51)/.43));
   body(-.24+.14*reach,.187*flip*reach,.081*flip*reach,-.46);
   arm(flip===1?'Right':'Left',[-flip*(.31+.131*reach),1.255+.245*reach,.08+.289*reach],[.18*flip,.62,.65],.75+.84*ease(p/.39));
   arm(flip===1?'Left':'Right',[flip*.279,1.079,.21],[0,.33,1],.59)
  }
  return
 }
 const set=equipment(group,kind),prop=set.root;
 prop.scale.setScalar(1);
 if(kind==='fishingKit'||kind==='bait'){
  body(.047,.048*lift25,-.031,.13);
  left(.372,1.01+.121*lift25,.253,1.55,[.12,-.56,1]);
  set.bucket.position.set(...palm('Left'));set.bucket.rotation.x=-.068*sweep;
  if(set.rod){
   right(-.353,1.02+.126*lift25,.321,1.56,[-.04,.06,1]);
   set.rod.position.set(...palm('Right'));set.rod.rotation.set(.48+.07*sweep,.055,.22)
  }
 }else if(kind==='twine'||kind==='tickets'||kind==='repairLog'||kind==='lightsReport'||kind==='patch'||kind==='key'||kind==='treasure'||kind==='treatPack'||kind==='mealPack'||kind==='stow'){
  const held=leftHeld.has(kind);
  const hand=held?'Left':'Right',sign=held?1:-1;
  const extend=job.carry?0:kind==='tickets'?1-offer:offer;
  body(.09+.066*extend,.12*sign*extend,0,job.carry?.01:.173);
  arm(hand,[sign*(.299-.114*extend),1.005+.179*extend+.026*sweep,.19+.339*extend],
   [sign*.069,kind==='treasure'?.08:-.035,1],kind==='treasure'?.23:1.26);
  prop.position.set(...palm(hand));prop.rotation.set(.024*sweep,-sign*.18,.05*lift25);
  if(kind==='key')prop.rotation.x=.2+.49*offer;
  if(kind==='patch'&&!job.carry)left(.181,1.245,.387,.32,[-.61,0,1]);
 }else if(kind==='map'){

  body(.128,.078*sin(t*2.5),-.017,.322);
  rot('Neck',Y,.22*sin(t*2.58));
  const y=1.16+.021*sweep;
  left(.183,y,.318,1.14,[-.42,.131,1]);
  right(-.122+.079*sweep,y+.118,.324+.053*sin(4*t),.08,[.53,-.47,1]);
  const hand=palm('Left');
  prop.position.set(hand[0]-.154,hand[1],hand[2]);prop.rotation.x=-.446+.051*sweep
 }else if(kind==='fish'){
  const wind=ease(p/.18)*(1-ease((p-.18)/.15)),flick=ease((p-.18)/.12)*(1-ease((p-.30)/.15));
  const reel=ease((p-.66)/.25),a=p>.602?9*t*(p-.602)/p:0;
  body(.062-.148*wind+.149*flick-.113*reel,.138-.356*wind,.032,.085-.129*wind-.149*reel);
  right(-.126-.154*wind,1.196+.26*wind+.14*reel,.267+.119*flick,1.54,[0,.05+.56*wind,1]);
  const hold=palm('Right');
  left(hold[0]+.175,hold[1]-.091+.052*cos(a),hold[2]-.018+.052*sin(a),1.39,[-.49,0,1]);
  cast(set,hold,p,t,group,1,a)
 }else if(kind==='recovery'){
  const dive=true,reach=ease((p-.22)/.27)*(1-ease((p-.63)/.22));
  if(water){
   // The water system already pitches the pelvis and follows the waves.
   body(-.22+.31*reach,.111*sweep,.077*sweep,-.401+.165*reach);
   for(const [side,g] of both){
    rot(side+'UpLeg',X,.193*g*sin(6.1*t)-.071);
    rot(side+'Leg',X,.16+.152*g*sin(6.1*t-.891));
    rot(side+'Foot',X,.762)
   }
   right(-.26+.188*sweep,1.385+.08*pulse,.418+.043*reach);
   left(.343-.228*reach,1.344+.281*reach,.281+.142*reach,dive?1.4*reach:.111,[-.11,.613,.682])
  }else{
   crouch(k*(.232+.227*reach));body(.397+.476*reach,.122*sweep,0,.249);
   right(-.296+.123*sweep,.71-.209*reach,.367);
   left(.32-.151*reach,.754-.372*reach,.284+.328*reach,1.13*reach)
  }
  prop.position.set(...palm('Right'));prop.rotation.set(water?-.583:.774,.416*sweep,0,'YXZ');
 }else if(kind==='dig'){
  const stroke=t*4.42,drive=.5+.5*sin(stroke),toss=cos(stroke);
  crouch(k*(.232+.269*drive),k*.08*toss);body(.463+.544*drive,.362*toss,-.047,.221);
  right(-.296+.07*toss,.969-.251*drive,.196+.103*drive);
  left(.041+.117*toss,.718-.353*drive,.461+.081*drive,1.586,[-.46,-.358,1]);
  const a=palm('Right'),b=palm('Left');prop.position.set(...a);
  aim(prop,b[0]-a[0],b[1]-a[1],b[2]-a[2])
 }
}
