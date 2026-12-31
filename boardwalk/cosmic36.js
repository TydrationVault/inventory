// Featured sets. One pattern makes the shop sculpture, the fitting cage,
// and four articulated pieces. Vertex bytes identify dye, metal, protected
// trim, powered trim and visor in that order. Units are bind-space metres.
import * as T from './three.js?v=18a1fb25';
import {court41} from './gear-coast36.js';
import {loom} from './city-gear17.js';
import {finish34} from './pbr34.js';
const {sin,cos,pow,PI,min,max}=Math,tau=PI*2;
const flat=0xffffff,fold=0xe7e9ef,
 graphite=0x21a2430,ink=0x20e1324,slate=0x2425265,lunar=0x2e1e6e8,
 chalk=0x2ffffff,alloy=0x1aebdcb,brass=0x1bb965d,red=0x2c6382a,
 amber=0x3ff9c26,ice=0x341f8ff,pin=0x3efffff,aqua=0x314e7ff,violet=0x39361ff,
 visor=0x4f8b132;
const sides=[-1,1];
const ring=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n*tau));
const curve=(points,steps=16)=>new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v))).getPoints(steps).map(v=>v.toArray());
const smooth=t=>(t=min(1,max(0,t)),t*t*(3-2*t));
const chest=y=>y<1.087?['Hips','Spine',smooth((y-1)/.087)]:y<1.21?['Spine','Spine1',smooth((y-1.087)/.123)]:['Spine1','Spine2',smooth((y-1.21)/.135)];
const joint=s=>s>0?'Left':'Right';
const memo=new Map();
export function bundlePanel36(slot,eva,far=false){
 const key=slot+eva+(far?'/far':'');
 if(memo.has(key))return memo.get(key);
 const b=loom(),splits=[];
 // Grade the original pattern for remote players, keeping all profile
 // heights, piping endpoints, closures, colour bands and joint boundaries.
 const {orb,bands,cushion:box,cord}=far?{
  orb(x,y,z,w,h,d,c,n=12,r=7){b.orb(x,y,z,w,h,d,c,max(7,Math.ceil(n*.55)),max(4,Math.ceil(r*.62)))},
  bands(rows,c,n=20,sq,f,include){b.bands(rows,c,include?n:max(10,2*Math.ceil(n/4)),sq,f,include)},
  cushion(x,y,z,w,h,d,c,s,n=16){b.cushion(x,y,z,w,h,d,c,s,min(n,8))},
  cord(route,w,c,n=7,t){
   const R=route.length>15?route.filter((_,j)=>!(j%2)||j===route.length-1):route;
   b.cord(R,w,c,4,t)
  }
 }:b;
 const skin=fn=>splits.push([b.mark()/3,typeof fn==='string'?()=>[fn,fn,0]:fn]);
 const fit=(profile,c=flat,sq=.936,n=32,f)=>bands(profile,c,n,sq,f);
 const rib=(y0,y1,rx,rz,c,cx=0,z=0)=>fit([[y0,rx*.96,rz*.96,cx,z],[y0+.003,rx,rz,cx,z],[y1-.003,rx,rz,cx,z],[y1,rx*.95,rz*.95,cx,z]],c,.94,28);
 const gasket=(y,rx,rz,c,r=.004,x=0,z=0)=>cord(ring(32,a=>[x+rx*sin(a),y,z+rz*cos(a)]),r,c,6);
 if(slot==='hat'){
  if(eva){
   // Shell, gold double visor seal and offset latch hardware.
   orb(0,.106,-.002,.162,.182,.166,flat,40,22);
   // A rolled bezel returns to the curved shell. The whole window
   // uses one polar chart, so the visor never intersects a second globe.
   const pane=(profile,c)=>{
    fit(profile.map(([k,h])=>[h,k*.144,k*.115]),c,.93,48,
     ([x,y,z])=>[x,.103-z,y-.021*(x/.144)**2+.004*(z/.115)**2])
   };
   pane([[1.071,.054],[1.089,.097],[1.084,.113],[1.048,.122]],graphite);
   pane([[1.048,.122],[1.044,.127],[1.016,.132]],alloy);
   pane([[1.016,.132],[1.009,.135],[.981,.14]],ink);
   pane(Array.from({length:20},(_,i)=>[.981*cos(i*PI/38),.14+.072*sin(i*PI/38)]),visor);
   const sill=(y,rx,rz,c)=>cord(ring(40,a=>[rx*sin(a),y+.008*cos(a),rz*cos(a)+.012]),.006,c,8);
   sill(-.01,.136,.143,alloy);sill(-.023,.134,.135,graphite);
   for(const s of sides){
    box(s*.153,.098,.018,.047,.152,.119,flat,.56);
    box(s*.177,.11,.02,.013,.102,.084,slate,.55);
    orb(s*.186,.109,.019,.01,.038,.038,alloy,14);
    orb(s*.192,.109,.019,.007,.021,.021,graphite,12);
    orb(s*.196,.109,.019,.005,.009,.009,ice,10);
    box(s*.148,.207,.024,.049,.075,.068,graphite);
    box(s*.148,.209,.055,.044,.05,.016,alloy);
    orb(s*.148,.209,.064,.016,.016,.006,pin);
    for(const a of [-1,0,1])box(s*.178,.052,.008+a*.012,.003,.022,.005,graphite,.43,8);
   }
   box(-.154,.193,-.027,.04,.069,.045,fold);
   cord([[-.154,.207,-.028],[-.157,.323,-.051]],.004,graphite);
   orb(-.157,.323,-.051,.006,.012,.006,amber);
   for(const s of sides)cord(curve([[.126*s,.203,.038],[.092*s,.258,.035],[.059*s,.276,.015],[.043*s,.269,-.071],[.087*s,.193,-.129]]),.006,fold);
  }else{
   // Cloth bucket hat, circumferential topstitch and a separate rolled brim.
   const drape=([x,y,z],a,j)=>[x,y+(1-smooth((y-.123)/.068))*(.008*sin(3*a)+.004*cos(5*a)-.006*cos(a)),z-.003];
   fit([[.136,.106,.118],[.157,.115,.129],[.169,.117,.127],[.183,.117,.128],[.19,.114,.122],[.205,.111,.119],[.23,.107,.116],[.247,.104,.113],[.257,.098,.106],[.26,.087,.096],[.256,.062,.071],[.254,.001,.001]],flat,.935,40,drape);
   fit([[.164,.105,.12],[.155,.124,.136],[.143,.145,.157],[.125,.164,.171],[.122,.166,.174],[.119,.165,.174],[.117,.162,.171],[.14,.137,.15],[.16,.102,.112]],j=>j===4||j===5?ice:j>=6?ink:flat,.974,48,drape);
   for(const h of [.174,.182,.246])gasket(h,h>.23?.104:.117,h>.23?.113:.128,h===.174?aqua:graphite,.0021,0,-.003);
   box(0,.206,.117,.067,.038,.011,graphite,.56);
   cord([[-.023,.202,.124],[-.009,.201,.124],[0,.217,.124],[.005,.195,.124],[.013,.206,.124],[.024,.207,.124]],.0018,pin);
   for(const s of sides)for(const z of [-.029,.029])orb(s*.108,.214,z,.005,.006,.006,alloy,8);
  }
 }
 if(slot==='top'){
  skin((x,y)=>chest(y));
  const rows=eva?
   [[.951,.175,.124],[.958,.191,.141],[.989,.194,.143],[1.008,.193,.139],[1.043,.185,.133],[1.077,.188,.131],[1.108,.185,.134],[1.139,.193,.133],[1.17,.186,.131],[1.2,.192,.134],[1.227,.187,.131],[1.26,.196,.139],[1.306,.199,.144],[1.37,.204,.144],[1.402,.207,.14],[1.435,.193,.126],[1.461,.151,.114],[1.477,.121,.112],[1.49,.088,.096]]:
   [[.916,.172,.129],[.919,.186,.14],[.926,.19,.14],[.95,.19,.14],[.966,.191,.139],[.982,.207,.151],[1.004,.213,.155],[1.035,.208,.153],[1.069,.205,.15],[1.099,.207,.153],[1.127,.203,.147],[1.158,.2,.143],[1.195,.2,.142],[1.243,.204,.149],[1.303,.21,.152],[1.36,.211,.147],[1.407,.205,.131],[1.432,.179,.116],[1.45,.144,.107],[1.469,.117,.1],[1.482,.093,.087],[1.481,.072,.069],[1.475,.058,.052]];
  fit(rows,j=>!eva&&j<5?j===2?ice:ink:flat,.95,44,([x,y,z],a,j)=>{
   const low=smooth((1.387-y)/.212),f=.0024*sin(12*a+y*19)+.0021*cos(5*a+y*64)+.0019*sin(21*a)*low;
   const front=max(0,cos(a));
   return [x+sin(a)*f,y-(eva?0:.028*front*front*smooth((y-1.432)/.045))+.0032*low*sin(4*a+.47),z+cos(a)*f]
  });
  if(eva){
   // Pressure collar and cinch belt, each with a dark insulation break.
   skin('Spine2');
   rib(1.426,1.481,.156,.147,fold);rib(1.467,1.507,.159,.151,graphite);
   gasket(1.462,.156,.151,alloy,.009);gasket(1.483,.161,.153,brass,.005);
   gasket(1.497,.161,.152,alloy,.009);
   rib(1.498,1.548,.146,.14,slate);
   gasket(1.521,.143,.14,graphite,.006);
   box(0,1.34,.127,.253,.157,.086,fold,.53);
   box(0,1.339,.169,.24,.148,.032,graphite,.36);
   box(0,1.338,.183,.229,.131,.02,alloy,.46);
   box(0,1.337,.194,.216,.117,.014,slate,.28);
   box(-.02,1.355,.204,.136,.057,.009,ink,.28);
   for(let i=0;i<6;i++)box(-.075+i*.011,1.35,.211,.006,.023+.011*sin(i),.005,i===5?amber:ice,.46,8);
   for(let i=0;i<3;i++)box(.016,1.34+i*.013,.212,.035-.006*i,.005,.004,i===2?ice:alloy,.42,8);
   for(let i=0;i<4;i++){
    const x=i*.052-.078;
    box(x,1.3,.203,.036,.019,.009,graphite,.46,8);
    box(x,1.304,.21,.022,.012,.009,i===1?red:lunar,.46,8)
   }
   for(let i=0;i<3;i++)orb(.079,1.329+i*.024,.21,.008,.008,.006,[red,amber,ice][i],9,5);
   for(const s of sides){
    for(const k of sides)orb(s*.104,1.338+k*.053,.203,.0045,.0045,.0045,chalk,7,5);
    cord(curve([[.103*s,1.423,.095],[.089*s,1.44,-.003],[.109*s,1.414,-.124],[.14*s,1.384,-.163]]),.015,fold);
    cord(curve([[.125*s,1.415,.094],[.15*s,1.302,.098],[.15*s,1.192,.098],[.106*s,1.138,.124]]),.0135,graphite);
    box(.15*s,1.21,.098,.042,.043,.03,alloy,.45,9)
   }
   // Life-support system with a two-stage enclosure, vent bank,
   // recessed radiator, battery door and plumbing to the pressure belt.
   box(0,1.293,-.165,.346,.469,.199,fold,.38);
   box(0,1.303,-.252,.353,.398,.079,graphite,.4);
   box(0,1.305,-.279,.344,.388,.067,flat,.38);
   box(0,1.328,-.31,.285,.247,.025,slate,.42);
   for(let i=0;i<12;i++)box(0,1.225+i*.0184,-.327,.245,.009,.017,lunar,.34,8);
   box(0,1.149,-.3,.225,.059,.052,fold);
   box(0,1.149,-.326,.166,.035,.012,graphite,.53);
   for(let i=0;i<5;i++)box(-.058+i*.029,1.149,-.335,.017,.014,.013,i===4?amber:ice,.42,8);
   for(const s of sides){
    box(s*.168,1.284,-.197,.056,.26,.082,alloy,.69);
    box(s*.178,1.319,-.19,.044,.179,.082,flat);
    box(s*.126,1.488,-.292,.048,.042,.024,lunar,.65);
    orb(s*.126,1.488,-.304,.013,.013,.004,s<0?amber:ice,10,6)
   }
   skin((x,y)=>chest(y));
   rib(.968,1.047,.201,.148,graphite);
   gasket(1.035,.201,.149,alloy,.005);
   box(0,1.011,.15,.109,.073,.031,alloy,.42);
   box(0,1.011,.167,.073,.038,.014,ink,.43);
   box(0,1.011,.179,.052,.018,.011,red,.43);
   for(const s of sides){
    box(s*.12,1.012,.108,.078,.086,.057,fold);
    box(s*.119,1.029,.14,.068,.026,.017,lunar);
    box(s*.119,.993,.141,.023,.024,.011,slate);
    const hose=curve([[.159*s,1.155,-.178],[.2*s,1.114,-.102],[.201*s,1.098,.005],[.153*s,1.11,.094],[.086*s,1.157,.141],[.068*s,1.206,.151]],32);
    cord(hose,.016,slate,9);
    for(let i=1;i<hose.length-1;i+=2)cord([hose[i],hose[i+1]],.0165,alloy,7);
    orb(.068*s,1.21,.143,.032,.035,.023,graphite);
    orb(.068*s,1.21,.159,.027,.029,.013,s>0?red:alloy);
    orb(.068*s,1.21,.169,.018,.019,.007,ink)
   }
  }else{
   const neckline=(r,dy,c)=>cord(ring(40,a=>[.09*r*sin(a),1.483+dy-.028*max(0,cos(a))**2,.083*r*cos(a)]),.004,c);
   neckline(1.01,0,ice);neckline(1.158,-.008,graphite);
   gasket(.933,.191,.142,aqua,.004);gasket(.956,.192,.142,pin,.0018);
   // Orbit insignia with an inclined pair of rings.
   orb(.071,1.334,.15,.024,.024,.008,violet,14);
   cord(ring(30,a=>[.071+.042*sin(a),1.334+.014*sin(a)+.009*cos(a),.149-.019*sin(a)+.009*cos(a)]),.0022,pin,7);
   for(const s of sides){
    cord(curve([[.093*s,1.468,.061],[.132*s,1.445,.078],[.184*s,1.407,.07],[.215*s,1.38,.067]]),.0032,aqua)
   }
  }
  for(const s of sides){
   const side=joint(s),cx=y=>s*(.187+(.25-.187)*min(1,(1.419-y)/.243)+.04*max(0,(1.176-y)/.219)),cz=y=>.008+.042*smooth((1.18-y)/.21);
   skin((x,y)=>y>1.35?['Spine2',side+'Arm',.75+.25*smooth((1.46-y)/.11)]:y>1.011?[side+'Arm',side+'ForeArm',smooth((1.267-y)/.18)]:[side+'ForeArm',side+'Hand',smooth((1.015-y)/.092)]);
   const arm=(rows,c,n=22)=>fit(rows.map(([y,r])=>[y,r,r*1.07,cx(y),cz(y)]),c,.994,n,([x,y,z],a)=>[x,y+.002*sin(3*a+9*y),z]);
   const rows=eva?[[.93,.04],[.952,.05],[.974,.05],[1.012,.066],[1.057,.068],[1.099,.065],[1.112,.058],[1.152,.061],[1.192,.062],[1.227,.064],[1.247,.069],[1.298,.072],[1.348,.078],[1.365,.079],[1.414,.08],[1.444,.069],[1.468,.042],[1.482,.002]]:
   [[.923,.037],[.927,.044],[.962,.046],[.982,.047],[.99,.059],[1.003,.076],[1.02,.077],[1.039,.074],[1.088,.078],[1.126,.069],[1.137,.066],[1.157,.078],[1.198,.076],[1.24,.08],[1.289,.085],[1.338,.085],[1.381,.09],[1.416,.087],[1.453,.064],[1.467,.034],[1.473,.005]];
   arm(rows,j=>!eva&&j<4?ink:flat);
   const band=(y,r,h,c)=>arm([[y-h/2,r-.004],[y-h/2+.002,r],[y+h/2-.002,r],[y+h/2,r-.004]],c);
   if(eva){
    const flex=(y,r,n)=>{
     band(y,r-.003,.015*n,slate);
     for(let i=0;i<n;i++)band(y+.014*(i-(n-1)/2),r,.012,i===0||i===n-1?alloy:fold)
    };
    flex(1.179,.069,8);flex(1.399,.084,5);
    band(1.338,.082,.033,red);
    band(.981,.059,.054,graphite);band(.969,.062,.016,alloy);band(.997,.062,.011,red);
    const x=s*.221;
    box(x,1.286,.078,.086,.065,.014,slate,.42);
    box(x,1.286,.086,.076,.056,.008,graphite,.42);
    orb(x,1.285,.092,.02,.02,.005,s>0?amber:lunar);
    cord([[x-.026,1.274,.095],[x+.026,1.298,.095]],.002,ice,5);
    box(s*.262,1.057,.113,.07,.071,.033,fold,.35);
    box(s*.262,1.057,.13,.046,.044,.012,graphite,.46,10);
    box(s*.262,1.061,.137,.034,.01,.008,ice,.46,8);
    skin(side+'Hand');
    arm([[.858,.016],[.872,.033],[.902,.045],[.931,.048],[.963,.039]],j=>j===1?graphite:flat,20);
    for(let i=0;i<4;i++)orb(s*(.296+.006*i),.861,.03+i*.016,.021,.036+.008*cos(i-1),.013,i===3?graphite:fold,9,6);
    orb(.265*s,.899,.087,.017,.044,.017,fold,10);
    box(.329*s,.898,.052,.017,.05,.059,alloy,.55,10)
   }else{
    band(.936,.046,.009,pin);band(.977,.05,.006,aqua);
    band(1.272,.089,.016,ink);band(1.269,.09,.006,aqua);
    const line=rows.slice(4,18).map(([y,r])=>[cx(y)+s*r*.72,y,cz(y)+r*.766]);
    cord(line,.0033,aqua,6)
   }
  }
 }
 if(slot==='bottom'){
  skin((x,y)=>chest(y));
  fit([[.79,.009,.006],[.803,.071,.066],[.824,.123,.104],[.851,.168,.124],[.881,.189,.129],[.933,.189,.129],[.97,.184,.131],[1.012,.177,.122],[1.035,.164,.111]],flat,.88);
  if(eva)for(const s of sides){
   cord(curve([[.043*s,.99,.125],[.072*s,.954,.124],[.111*s,.933,.116],[.154*s,.914,.088],[.185*s,.906,.045]]),.007,slate);
   cord(curve([[.018*s,.993,.138],[.013*s,.94,.134],[.014*s,.9,.131],[.011*s,.836,.117]]),.0024,alloy)
  }
  for(const s of sides){
   const side=joint(s),cx=y=>s*(.094+.026*(1-y)),cz=y=>.016*sin(PI*(y-.14)/.82);
   skin((x,y)=>y>.67?['Hips',side+'UpLeg',smooth((.95-y)/.18)]:[side+'UpLeg',side+'Leg',smooth((.64-y)/.182)]);
   const rows=eva?[[.179,.061],[.216,.069],[.25,.068],[.294,.074],[.343,.067],[.392,.079],[.427,.074],[.474,.071],[.52,.069],[.55,.069],[.58,.072],[.634,.079],[.709,.083],[.782,.088],[.824,.094],[.903,.093],[.98,.076]]:
   [[.119,.045],[.123,.058],[.143,.058],[.161,.061],[.177,.071],[.203,.083],[.231,.085],[.257,.078],[.284,.084],[.35,.08],[.392,.086],[.429,.08],[.46,.086],[.531,.078],[.554,.076],[.582,.085],[.63,.089],[.667,.09],[.728,.091],[.79,.095],[.859,.095],[.956,.083]];
   const leg=(profile,c)=>fit(profile.map(([y,r])=>[y,r,r*(1+.27*smooth((y-.536)/.325)),cx(y),cz(y)]),c,.932,28,([x,y,z],a)=>[x,y+.004*sin(a*2+6*y),z+.003*cos(11*a+9*y)]);
   leg(rows,j=>!eva&&j<4?ink:flat);
   const band=(y,r,h,c)=>leg([[y-h/2,r-.004],[y-h/2+.003,r],[y+h/2-.003,r],[y+h/2,r-.004]],c);
   if(eva){
    band(.552,.078,.145,slate);
    for(let i=0;i<9;i++)band(.487+.016*i,.084,.014,fold);
    band(.452,.08,.039,red);
    box(.108*s,.55,.088,.098,.108,.04,graphite,.62);
    box(.108*s,.556,.107,.092,.09,.022,lunar,.77);
    box(.108*s,.699,.103,.106,.112,.043,fold,.46);
    box(.108*s,.739,.122,.11,.034,.018,flat,.35,10);
    box(.108*s,.706,.128,.034,.051,.012,slate,.41,8);
    box(.108*s,.697,.137,.021,.021,.006,alloy,.4,8);
    band(.322,.078,.024,slate);
   }else{
    band(.132,.06,.009,aqua);band(.154,.063,.005,pin);
    for(let i=0;i<2;i++)cord(rows.slice(4,-1).map(([y,r])=>[cx(y)+s*r*(i?.84:.91),y,cz(y)+r*(i?.55:.43)*(1+.27*smooth((y-.536)/.325))]),i?.002:.0033,i?pin:aqua,6);
    box(.138*s,.688,.086,.094,.134,.036,fold,.46);
    box(.138*s,.744,.108,.102,.03,.014,ink);
    box(.138*s,.748,.117,.08,.005,.006,ice,.45,8)
   }
  }
 }
 if(slot==='shoes')for(const s of sides){
  const side=joint(s),x=.12*s;
  skin((x,y,z)=>y>.106?[side+'Foot',side+'Leg',smooth((y-.1)/.13)]:[side+'Foot',side+'ToeBase',.81*smooth((z-.103)/.085)]);
  if(!eva){
   court41(b,{cut:'sneakers',bundle36:'cosmic'}, {main:flat},true,s);
   continue
  }
  const start=b.mark();
  const foot=(rows,c)=>fit(rows.map(([y,rx,rz,z])=>[y,rx,rz,x,z]),c,.63,28,
   ([x,y,z])=>[x,y+.016*smooth((z-.13)/.08),z]);
  foot([[0,.069,.134,.06],[.006,.078,.143,.06],[.018,.078,.143,.06],[.025,.076,.14,.06],[.052,.077,.142,.06],[.056,.072,.138,.06]],j=>j<3?graphite:slate);
  foot([[.052,.073,.137,.06],[.077,.073,.133,.06],[.09,.069,.121,.05],[.105,.067,.099,.034],[.116,.067,.083,.017],[.134,.066,.078,.005],[.152,.063,.071,.004],[.155,.046,.053,.004]],j=>j<2?fold:flat);
  for(let i=0;i<5;i++){
   const y=.101+i*.009,z=.136-.014*i;
   cord([[x-.047,y-.007,z-.012],[x,y+.001,z+.004],[x+.047,y-.007,z-.012]],.005,slate,6)
  }
  foot([[.123,.068,.075,.004],[.139,.073,.081,.003],[.185,.074,.084,.004],[.213,.073,.082,.004],[.237,.077,.084,.004],[.243,.065,.075,.004]],j=>j===2?flat:graphite);
  box(x,.182,.083,.1,.049,.027,alloy,.45);
  box(x,.18,.096,.072,.026,.009,slate);
  box(x,.181,.101,.033,.018,.008,red);
  for(let i=0;i<8;i++)box(x,.014,.063+.031*(i-3.5),.158,.022,.018,graphite,.55,8)
  // Taper the moon boot below the pressure cuff. Keep tread and shaft
  // attached to the same rig while allowing clearance under the pants.
  b.shape(start,(X,y,z)=>[x+(X-x)*(.81+.16*smooth((y-.104)/.11)),y-.012*smooth(y/.068)*(1-smooth((y-.119)/.106)),z*.944]);
 }
 if(slot==='mannequin'){
  const clay=0x28a929e;
  fit([[1.39,.065,.062],[1.585,.053,.059]],clay);
  fit([[1.523,.027,.061,.0,.016],[1.544,.045,.073,.0,.019],[1.587,.077,.091,.0,.01],[1.631,.086,.102],[1.716,.092,.099],[1.77,.069,.073],[1.809,0,0]],clay,.79);
  for(const s of sides){
   orb(s*.086,1.612,.002,.014,.026,.016,clay);
   orb(s*.295,.89,.045,.026,.076,.041,clay,14,9);
   orb(s*.273,.894,.074,.011,.04,.011,clay)
  }
 }
 // Generate a single packed palette and geometry per pattern. The exact
 // same indexed vertices drive the rail, try-on, player and peer.
 const A=b.piece(slot,key,'Head').A;
 const tile=A.img.getContext('2d').getImageData(0,0,A.img.width,1).data;
 const tone=new Float32Array(A.pos.length);
 for(let i=0;i<A.dye34.length;i++){
  const j=4*Math.floor(A.uv[i*2]*A.img.width);
  for(let k=0;k<3;k++)tone[i*3+k]=tile[j+k]/255
 }
 const data={A,tone,splits};memo.set(key,data);return data
}
const fits=new WeakMap();
function rig36(slot,eva,base){
 if(fits.has(base)&&fits.get(base).eva===eva)return fits.get(base).result;
 const {A,splits}=bundlePanel36(slot,eva),names=Array.from(base.joints,j=>base.names[j].split(':').pop());
 const jidx=new Uint8Array(A.dye34.length*4),wts=new Float32Array(jidx.length);
 for(let k=0;k<splits.length;k++){
  const [start,fn]=splits[k],end=splits[k+1]?.[0]??A.dye34.length;
  for(let i=start;i<end;i++){
   const [a,b,q]=fn(A.pos[3*i],A.pos[3*i+1],A.pos[3*i+2]);
   const x=names.indexOf(a),y=names.indexOf(b);
   if(x<0||y<0)throw Error('Unknown bundle joint '+a+'/'+b);
   jidx[i*4]=x;jidx[i*4+1]=y;wts[i*4]=1-q;wts[i*4+1]=q
  }
 }
 const result={...A,skin:true,jidx,wts,joints:base.joints,names:base.names,ibm:base.ibm};
 fits.set(base,{result,eva});return result
}
const pieces=['top','bottom','hat','shoes'];
export function dress36(cfg,item,look){
 const eva=item.bundle36==='eva',dye=new T.Color(item.color).convertLinearToSRGB().toArray();
 const open=look?.reveal18||!cfg.parts.some(p=>p.slot==='hat');
 if(eva){
  // Keep the body sampler for hands and pose probes but omit exposed
  // regions. The closed helmet and pressure gloves replace them.
  cfg.cover=['arms','upperArm','hands','torso','hips','feet','legs','neck','midriff'];
  if(open)cfg.cover=cfg.cover.filter(k=>k!=='neck');
  for(const v of cfg.parts)if(!pieces.includes(v.slot)&&(!open||!(v.slot.startsWith('face/')||v.slot==='hair'||v.slot==='facial')))cfg.hide.push(v.slot);
  cfg.hide.push('back','keychain','neck','glasses','bracelet','earrings','watch')
 }
 for(const slot of pieces){
  if(slot==='hat'&&open)continue;
  const x=cfg.parts.find(q=>q.slot===slot);
  if(!x)continue;
  if(slot==='hat'){
   x.k='city/'+item.sku;
   x.e={bone:'Head',twoSided:true,pos:[0,eva?0:.018,0]};
   x.A=bundlePanel36(slot,eva).A
  }else{
   x.e={...x.e,twoSided:true};
   x.A=rig36(slot,eva,x.A)
  }
  x.item34={...item,part34:slot};
  x.t=[dye,[1,1,1]];
  delete x.city17
 }
}
export function display36(item,color=item.color){
 const eva=item.bundle36==='eva',root=new T.Group(),dye=new T.Color(color).convertLinearToSRGB().toArray();
 const parts=(eva?pieces:[...pieces,'mannequin']).map(slot=>({slot,...bundlePanel36(slot,eva)}));
 const nv=parts.reduce((n,{A})=>n+A.pos.length/3,0),ni=parts.reduce((n,{A})=>n+A.idx.length,0);
 const pos=new Float32Array(nv*3),nrm=new Float32Array(nv*3),colors=new Float32Array(nv*3),dye34=new Uint8Array(nv),idx=nv>65535?new Uint32Array(ni):new Uint16Array(ni);
 let v=0,j=0;
 for(const {A,slot,tone} of parts){
  const head=slot==='hat';
  pos.set(A.pos,3*v);nrm.set(A.nrm,3*v);dye34.set(A.dye34,v);
  for(let i=0;i<A.pos.length;i+=3){
   const k=3*v+i;
   if(head){pos[k+1]+=eva?1.555:1.573;pos[k+2]+=.009}
   const tint=A.dye34[i/3]===0;
   for(let c=0;c<3;c++){
    const h=tone[i+c]*(tint?dye[c]:1);
    colors[k+c]=h<=.04045?h/12.92:pow((h+.055)/1.055,2.4)
   }
  }
  for(const n of A.idx)idx[j++]=n+v;
  v+=A.dye34.length
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.BufferAttribute(pos,3));
 g.setAttribute('normal',new T.BufferAttribute(nrm,3));
 g.setAttribute('color',new T.BufferAttribute(colors,3));
 g.setAttribute('dye34',new T.BufferAttribute(dye34,1));
 g.setIndex(new T.BufferAttribute(idx,1));
 const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide});
 const form=new T.Mesh(g,m);
 finish34(m,{...item,color},'fabric',form);
 root.name=item.name;root.userData.keep36=true;
 root.add(form);return root
}
