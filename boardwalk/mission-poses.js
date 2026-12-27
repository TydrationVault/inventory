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
const items=new WeakMap();
export function clearMission(group){
 const old=items.get(group);if(!old)return;
 items.delete(group);old.root.removeFromParent();
 for(const m of [old.line,old.float,old.clasp])if(m){m.removeFromParent();m.geometry.dispose()}
 old.root.traverse(o=>o.geometry?.dispose());
 old.finish.dispose()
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
 if(kind==='wrench'||kind==='hammer'){
  piece(kind,b=>{
   const wrench=kind==='wrench';
   b.tube(0,0,-.083,0,0,.299,.021,.017,wrench?steel:wood,8);
   b.tube(0,0,-.079,0,0,.061,.024,.024,wrench?sea:ink,8);
   for(const z of [-.079,.063,.252])b.tube(0,0,z,0,0,z+.017,.025,.025,gold,8);
   if(wrench){
    b.box(0,0,.281,.093,.039,.046,steel);
    for(const s of [-1,1]){
     b.box(s*.046,0,.318,.025,.041,.076,steel,0,s*.18);
     b.box(s*.048,0,.346,.025,.042,.023,dark)
    }
    b.torus(0,0,-.099,.025,.01,steel,tau/4)
   }else{
    b.box(0,0,.312,.077,.123,.081,dark);
    b.tube(0,-.057,.312,0,-.103,.312,.032,.049,steel,10);
    for(const s of [-1,1])b.box(.022*s,.082,.327,.028,.087,.055,steel,.53)
   }
  })
 }else if(kind==='toolbox'){
  piece('Enamel tool chest',b=>{
   b.box(0,.052,0,.424,.122,.237,red);
   b.box(0,.111,0,.404,.014,.215,ink);
   for(const x of [-.16,.16]){
    b.box(x,.052,-.121,.032,.112,.014,dark);
    b.box(x,.1,-.136,.039,.031,.009,gold)
   }
   for(let i=0;i<4;i++){
    const z=-.069+.045*i;
    b.tube(-.168,.13,z,.103,.13,z,.009,.009,steel,6);
    b.tube(.037,.13,z,.161,.13,z,.016,.016,i%2?sea:gold,8)
   }
  });
  state.lid=piece('Hinged lid',b=>{
   b.box(0,.032,-.118,.427,.057,.241,red);
   for(const d of [-1,1]){
    b.box(.159*d,.03,-.239,.037,.047,.017,steel);
    b.box(.097*d,.083,-.118,.023,.055,.028,ink)
   }
   b.box(0,.109,-.118,.215,.027,.037,ink)
  });
  state.lid.position.set(0,.115,.118)
 }else if(kind==='map'){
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
 }else if(kind==='pickup'||kind==='handoff'){
  piece('Supply parcel',b=>{
   b.box(0,.016,0,.321,.222,.249,wood);
   for(const s of [-1,1]){
    b.box(.104*s,.017,0,.031,.231,.257,ink);
    for(const y of [-.075,.103])b.box(0,y,.127*s,.316,.026,.013,gold)
   }
   b.box(0,.039,.131,.062,.061,.016,sea)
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
 }else if(kind==='inspect'||kind==='dive'){
  piece('Dive lamp',b=>{
   b.tube(0,0,-.068,0,0,.083,.037,.044,ink,9);
   b.tube(0,0,.08,0,0,.14,.047,.075,gold,9);
   b.tube(0,0,.14,0,0,.158,.078,.078,dark,9);
   b.tube(0,0,.157,0,0,.165,.064,.064,lamp,10)
  });
  if(kind==='dive')state.clasp=piece('Recovery clasp',b=>{
   b.torus(0,0,0,.074,.016,gold);b.box(.064,-.009,0,.032,.081,.037,steel,.012,0,-.35)
  },group)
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
 }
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
export function performMission(group,job,solve){
 const {crouch,body,rot,arm,palm,water}=solve,kind=job.kind;
 const p=Math.min(1,Math.max(0,job.progress||0)),t=job.t||0;
 const k=ease(p/.125)*ease((1-p)/.123),sweep=sin(t*3.73),pulse=.5+.5*sin(6.2*t);
 const right=(x,y,z,curl=1.54,axis=[0,-.08,1])=>arm('Right',[x,y,z],axis,curl);
 const left=(x,y,z,curl=.55,axis=[0,-.19,1])=>arm('Left',[x,y,z],axis,curl);
 if(kind==='controls'){
  clearMission(group);
  const tap=Math.pow(.5+.5*cos(t*8),2);
  body(.194+.051*tap,.139*sweep,.037*sweep,.094);
  right(-.178+.136*sweep,1.166-.132*sin(3*t),.422+.128*tap,.08);
  left(.316,1.167+.036*sin(4*t),.396+.052*cos(4*t),1.25);
  return
 }
 const set=equipment(group,kind),prop=set.root;
 prop.scale.setScalar(Math.max(.0001,k));
 if(kind==='wrench'||kind==='hammer'){
  const hit=Math.pow(.5-.5*cos(6.6*t),2),strike=kind==='hammer';
  const a=strike?hit:pulse;
  crouch(k*(.418+.061*a),k*(.052-.052*a));
  body(.7+.231*a,.17-.34*a,-.073,.302);
  left(.272,.478,.472,.23,[.142,-.72,.48]);
  if(strike){
   right(-.349+.154*hit,.864-.427*hit,.339+.125*hit);
   prop.rotation.set(-1.061+hit*1.44,.088,0,'YXZ')
  }else{
   const spin=.94*sweep;
   right(-.142-.293*sin(spin),.378+.026*hit,.73-.272*cos(spin));
   prop.rotation.set(.105,spin,.042,'YXZ')
  }
  prop.position.set(...palm('Right'))
 }else if(kind==='toolbox'){
  const opening=ease((p-.17)/.23)*(1-ease((p-.75)/.135));
  crouch(k*.189);body(.286,.065*sweep,-.021,.327);
  left(.163,.841,.309,.98,[-.62,.153,1]);
  const hold=palm('Left');
  prop.position.set(hold[0]-.113,hold[1]+.012,hold[2]);
  set.lid.rotation.x=1.773*opening;
  const search=ease((p-.39)/.093)*(1-ease((p-.68)/.071));
  right(-.097+.115*search*sweep,
   hold[1]+.212+.182*sin(1.77*opening)-.142*search,
   hold[2]-.121-.109*cos(1.77*opening)-search*.046,.56,[0,-.719,1])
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
  cast(set,hold,p,t,group,k,a)
 }else if(kind==='inspect'||kind==='dive'){
  const dive=kind==='dive',reach=ease((p-.22)/.27)*(1-ease((p-.63)/.22));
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
  if(set.clasp){
   set.clasp.position.set(...palm('Left'));set.clasp.position.y-=.059;
   set.clasp.scale.setScalar(Math.max(.0001,k*ease((p-.486)/.096)))
  }
 }else if(kind==='dig'){
  const stroke=t*4.42,drive=.5+.5*sin(stroke),toss=cos(stroke);
  crouch(k*(.232+.269*drive),k*.08*toss);body(.463+.544*drive,.362*toss,-.047,.221);
  right(-.296+.07*toss,.969-.251*drive,.196+.103*drive);
  left(.041+.117*toss,.718-.353*drive,.461+.081*drive,1.586,[-.46,-.358,1]);
  const a=palm('Right'),b=palm('Left');prop.position.set(...a);
  aim(prop,b[0]-a[0],b[1]-a[1],b[2]-a[2])
 }else if(kind==='pickup'||kind==='handoff'){
  const lift=ease((p-.321)/.33),take=ease(p/.28)*(1-lift),give=ease((p-.204)/.47);
  const pass=kind==='handoff',offer=pass?give:0,bend=pass?0:take;
  crouch(.558*bend*k,.028*bend*k);
  body(.105+.971*bend+.176*offer,-.096+.168*lift,0,.16+.184*bend);
  const y=.987-.713*bend+.176*offer,z=.241+.218*bend+.204*offer;
  for(const [side,d] of both)arm(side,[d*.216,y,z],[-d*.58,.098,1],.831);
  const a=palm('Right'),b=palm('Left');
  prop.position.set((a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5);
  prop.scale.multiplyScalar(Math.max(.0001,pass?1-ease((p-.787)/.088):ease((p-.199)/.094)))
 }
}
