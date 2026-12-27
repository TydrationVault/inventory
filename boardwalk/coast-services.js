// The two service counters open towards +Z. Keep the deck, stock and
// counters inside the original 4 × 2 m walls. Only the eaves overhang.
const pi=Math.PI,tau=2*pi;
const oak='wood:#d39257',pine='wood:#ecb972',cedar='wood:#9d5832',walnut='wood:#603623';
const navy='paint:#163e54',blue='paint:#227ca2',aqua='paint:#5dbac1',ivory='paint:#fff0ca';
const orange='paint:#f06422',rust='paint:#b64423',yellow='paint:#ffbb37';
const iron='metal:#364356',zinc='metal:#94acb9',brass='metal:#efa548',charcoal='metal:#1c2d3b';
const tire='rubber:#1c2533',tread='rubber:#394350',rope='rope:#f4c786',bulb='glow:#ffe49b';
const sides=[-1,1];

function deck(b,trim){
 // Tongue-and-groove floor, recessed joists, end grain and kick strip.
 b.box(0,.036,0,3.84,.14,1.878,walnut);
 for(let i=0;i<9;i++)b.box(0,.127,(i-4)*.22,3.986,.09,.214,[oak,pine,oak,cedar][i%4]);
 for(const s of sides){
  b.box(0,.091,.959*s,3.986,.085,.055,trim);
  b.box(1.956*s,.087,0,.073,.094,1.89,cedar);
  for(const x of [-1.81,-.74,.74,1.81])b.box(x,.09,s*.99,.043,.043,.019,brass)
 }
}

// A stock of used tyres with pitched shoulder blocks, recessed bead and
// deep-dish stamped wheel. One wheel is kept on the deck and one on a peg.
function spare(b){
 const x=0,y=0,z=0,r=.386,s=1;
 b.torus(x,y,z,r*.72,r*.263,tire,0,0,0,16);
 for(let i=0;i<16;i++){
  const a=i*tau/16;
  b.box(x+r*.954*Math.sin(a),y+r*.954*Math.cos(a),z,r*.29,r*.117,r*.4,tread,0,0,-a)
 }
 const hub=(a,c,radius,m)=>b.tube(x,y,z+a*r*s,x,y,z+c*r*s,radius*r,radius*r,m,12);
 hub(-.08,.154,.5,iron);hub(.154,.178,.455,zinc);hub(.178,.195,.324,charcoal);
 hub(.195,.244,.135,brass);
 for(let i=0;i<5;i++){
  const a=i*tau/5;
  b.box(x+r*.238*Math.cos(a),y+r*.238*Math.sin(a),z+s*r*.21,.032,.032,.02,zinc,0,0,a)
 }
}

function drum(b,x,z,r,h,paint){
 const y=.173;
 b.tube(x,y,z,x,y+h,z,r,r,paint,12);
 for(const t of [.032,.33,.66,.97]){
  const H=y+t*h;
  b.tube(x,H-.012,z,x,H+.012,z,r+.011,r+.011,t===.33||t===.66?iron:zinc,12)
 }
 b.tube(x,y+.425*h,z,x,y+.56*h,z,r+.004,r+.004,ivory,12);
 b.tube(x+r*.4,y+h,z,x+r*.4,y+h+.023,z,r*.22,r*.22,charcoal);
 b.tube(x-r*.49,y+h,z-.025,x-r*.49,y+h+.015,z-.025,r*.13,r*.13,brass)
}

function toolRack(b){
 // Open service hatch looks through to the wall-mounted tools.
 b.box(0,1.794,-.67,1.991,1.124,.059,iron);
 for(const y of [1.214,2.37])b.box(0,y,-.612,2.05,.079,.133,oak);
 for(const y of [1.434,1.719,2.092])b.box(0,y,-.632,1.93,.044,.05,charcoal);
 for(let i=0;i<4;i++){
  const x=-.781+.254*i;
  const y=1.437+i*.079;
  b.box(x,2.091,-.554,.036,.036,.159,brass);
  b.torus(x,2.05,-.525,.051,.018,zinc,0,0,0,8);
  b.box(x,(2.01+y)/2,-.525,.041,2.032-y,.038,zinc);
  // A recessed handle and paired open jaws on the spanner.
  b.box(x,(2.01+y)/2,-.503,.015,1.881-y,.012,iron);
  for(const s of sides)b.box(x+s*.043,y-.02,-.525,.038,.113,.044,zinc,0,0,s*.55)
 }
 b.box(.278,1.76,-.538,.061,.668,.057,oak);
 b.box(.278,2.11,-.538,.331,.115,.121,zinc);
 b.box(.278,1.536,-.538,.071,.266,.067,tire);
 for(let i=0;i<3;i++){
  const x=.545+i*.149;
  b.box(x,1.733,-.538,.026,.515,.026,zinc);
  b.box(x,2.018,-.538,.08,.238,.079,[orange,aqua,yellow][i]);
  b.box(x,1.879,-.538,.097,.038,.092,iron)
 }
 b.box(.692,1.814,-.55,.507,.061,.195,charcoal)
}

function garage(b){
 deck(b,iron);
 // A post-and-beam garage shell with board-and-batten returns.
 b.box(0,1.413,-.787,3.707,2.491,.156,walnut);
 for(let i=0;i<14;i++)b.box((i-6.5)*.264,1.414,-.871,.255,2.469,.047,i%3?oak:cedar);
 for(const s of sides){
  b.box(s*1.808,1.39,-.276,.119,2.441,1.189,walnut);
  for(let i=0;i<6;i++)b.box(s*1.877,1.393,-.742+.19*i,.04,2.44,.182,i%2?oak:cedar);
  for(const y of [.325,.481,2.268])b.box(s*1.897,y,-.269,.035,.105,1.126,y===.325?iron:orange);
  for(const z of [-.853,.258]){
   b.box(s*1.829,1.414,z,.191,2.503,.185,cedar);
   b.box(s*1.829,.333,z,.224,.322,.217,iron);
   b.box(s*1.829,2.344,z,.215,.127,.205,orange);
   b.box(s*1.829,.403,z+Math.sign(z)*.113,.049,.048,.018,zinc)
  }
  // Side ventilation grilles and a diagonal timber knee.
  b.box(1.906*s,1.733,-.272,.047,.51,.742,iron);
  for(let i=0;i<4;i++)b.box(1.936*s,1.562+i*.113,-.272,.06,.053,.655,zinc,0,0,-s*.38);
  b.box(1.096*s,1.381,.15,.142,2.438,.147,walnut);
  b.box(1.461*s,1.383,.062,.657,2.406,.13,oak);
  for(let i=0;i<4;i++)b.box((1.219+.161*i)*s,1.367,.137,.15,2.377,.05,i%2?rust:orange);
  b.box(1.455*s,1.69,.18,.548,.083,.062,walnut);
  b.box(s*1.824,2.276,.671,.111,.923,.112,cedar,.923);
  b.box(s*1.824,2.466,.792,.139,.067,.146,iron)
 }
 // The shop door, lock bar and track face the road.
 b.box(-.545,1.225,-.917,1.905,2.117,.058,walnut);
 for(let i=0;i<12;i++)b.box(-.545,.302+.17*i,-.952,1.771,.15,.036,i%3?iron:charcoal);
 b.box(-.546,2.323,-.934,2.122,.138,.108,zinc);
 b.box(-.545,.375,-.979,.415,.051,.039,brass);
 b.box(.991,1.55,-.912,1.002,1.319,.042,cedar);
 for(const y of [1.041,1.927])b.box(.991,y,-.95,1.09,.065,.059,iron);
 // Recess the rear tyre into its service bay.
 b.repeat('Garage spare',1.016,1.481,-.895,pi,spare,.353/.386);
 b.box(-.546,1.905,-.976,1.756,.132,.017,yellow);
 for(let i=0;i<11;i++)b.box(-1.337+i*.159,1.905,-.989,.061,.142,.01,charcoal,0,0,.58);
 toolRack(b);
 // Checkered enamel apron set between the tread boards, and an oak sill.
 b.box(0,.584,.502,2.232,.821,.757,iron);
 b.box(0,.515,.893,2.16,.609,.048,orange);
 b.box(0,.56,.925,2.047,.41,.029,ivory);
 for(let i=0;i<10;i++){
  const x=-1.023+i*.2046,y=.355+(i%2)*.2046;
  b.quad([x,y,.943],[x+.2046,y,.943],[x+.2046,y+.2046,.943],[x,y+.2046,.943],charcoal)
 }
 for(const s of sides)b.box(1.086*s,.589,.897,.087,.802,.102,iron);
 b.box(0,.974,.457,2.395,.122,1.051,cedar);
 b.box(0,1.049,.457,2.405,.057,1.071,pine);
 b.box(0,.951,.981,2.393,.045,.031,brass);
 b.repeat('Garage spare',-1.532,.58,.643,0,spare);
 for(const s of sides)b.box(-1.532+s*.218,.222,.647,.106,.107,.309,cedar);
 drum(b,1.476,.719,.216,.671,orange);
 drum(b,1.737,.432,.163,.842,navy);
 // Latching steel toolbox with stacked sliding trays and a wraparound handle.
 b.box(-.714,1.219,.29,.617,.286,.34,rust);
 b.box(-.714,1.38,.29,.655,.062,.359,orange);
 for(const y of [1.141,1.22,1.299])b.box(-.714,y,.468,.505,.024,.043,zinc);
 for(const x of [-.825,-.603])b.box(x,1.461,.287,.031,.108,.032,iron);
 b.box(-.714,1.524,.287,.258,.041,.041,tire);
 // A chunky helmet with a tinted visor and peak sits beside the tools.
 b.ball(.701,1.276,.429,.227,.218,.245,yellow,10);
 b.ball(.701,1.29,.56,.206,.111,.143,'glass:#243d52',10);
 b.box(.701,1.396,.624,.424,.036,.203,orange,-.11);
 b.box(.701,1.149,.619,.36,.095,.155,yellow);
 for(let i=-1;i<=1;i++)b.box(.701+.054*i,1.15,.701,.024,.06,.017,iron);
 // Corrugated shed roof above the timber trusses.
 for(const z of [-.843,.263])b.box(0,2.555,z,4.248,.165,.152,walnut);
 for(const x of [-1.839,-.898,0,.898,1.839])b.box(x,2.672,-.411,.114,.101,1.626,cedar,.128);
 b.box(0,2.74,-.435,4.56,.097,1.61,iron,.128);
 for(let i=-8;i<=8;i++)b.box(i*.27,2.801,-.427,.037,.047,1.6,zinc,.128);
 b.box(0,2.831,-1.226,4.592,.158,.075,rust);
 // Tensioned canvas runs out to a steel roller with a segmented scallop.
 b.box(0,2.544,1.016,4.425,.088,.108,iron);
 for(let i=0;i<13;i++){
  const l=(i-6.5)*.35,r=l+.35;
  const m=i%2?'fabric:#ffedc4':'fabric:#f35e1c';
  b.quad([l,2.751,.312],[l,2.569,1.289],[r,2.569,1.289],[r,2.751,.312],m);
  b.quad([l,2.569,1.289],[l,2.48,1.296],[r,2.48,1.296],[r,2.569,1.289],m);
  b.quad([l,2.48,1.296],[l+.057,2.451,1.296],[r-.057,2.451,1.296],[r,2.48,1.296],m)
 }
 for(const s of sides){
  b.box(1.399*s,2.905,.221,.108,.654,.112,iron);
  b.box(1.391*s,2.849,-.073,.068,.597,.068,iron,-1.104);
 }
 b.box(0,3.137,.301,4.082,.699,.162,charcoal);
 b.box(0,3.137,.398,3.992,.63,.056,orange);
 b.sign('ATV RENTALS',0,3.137,.44,3.492,.569,'#202d3d','#ffedac');
 b.sign('ATV RENTALS',0,3.137,.208,2.621,.54,'#202d3d','#ffedac',pi);
 for(const s of sides){
  for(const h of [-1,1])b.box(1.857*s,3.137+h*.09,.452,.071,.231,.052,yellow,0,0,-s*h*.522);
  for(const h of [-1,1])b.box(1.969*s,3.137+h*.239,.45,.042,.042,.04,bulb)
 }
 b.box(0,2.445,.293,1.823,.032,.12,bulb)
}

// Glazed sash with inset jambs, top light, putty bead and a proud sill.
// Turn the local frame for either gable end or the harbour-facing back.
function windowFrame(b,x,y,z,w,h,side=0){
 const place=(u,v,d,W,H,D,m)=>side?
  b.box(x+side*d,y+v,z-u*side,D,H,W,m):
  b.box(x-u,y+v,z-d,W,H,D,m);
 place(0,0,0,w+.135,h+.132,.052,navy);
 place(0,0,.029,w,h,.022,'glass:#407997');
 for(const s of sides){
  place(s*(w+.065)/2,0,.054,.07,h+.131,.072,ivory);
  place(0,s*(h+.056)/2,.053,w+.138,.062,.074,ivory)
 }
 place(0,0,.047,.035,h,.043,aqua);
 place(0,h*.17,.047,w,.035,.043,ivory);
 place(0,-h/2-.084,.06,w+.221,.062,.098,oak)
}

function lantern(b){
 b.box(0,0,0,.19,.294,.175,bulb);
 for(const i of sides)for(const j of sides)b.box(i*.094,.006,j*.086,.02,.308,.02,navy);
 b.box(0,-.16,0,.243,.051,.231,brass);
 b.box(0,.168,0,.268,.052,.264,navy);
 b.tube(0,.192,0,0,.298,0,.137,.044,brass,6);
 b.box(0,.359,0,.051,.14,.051,navy);
 b.box(0,.434,0,.126,.051,.138,brass)
}

function lifeRing(b){
 // Four white wraps follow the tube, rather than floating blocks.
 const x=0,y=0,z=0,r=.263,t=.071;
 b.torus(x,y,z,r,t,'rubber:#ff5735',0,0,0,16);
 const at=(a,v)=>[x+(r+t*1.047*Math.cos(v))*Math.cos(a),
                   y+(r+t*1.047*Math.cos(v))*Math.sin(a),z+t*1.047*Math.sin(v)];
 for(let i=0;i<4;i++){
  const a=i*pi/2+pi/4;
  for(let j=0;j<4;j++){
   const l=pi*j/4,h=l+pi/4;
   b.quad(at(a-.197,l),at(a+.197,l),at(a+.197,h),at(a-.197,h),'fabric:#fff6d8')
  }
  const p=a+pi/4;
  b.box(x+.31*Math.cos(p),y+.31*Math.sin(p),z-.069,.061,.061,.15,brass)
 }
}

function marineRoof(b){
 const ridge=3.016,edge=2.559,run=1.307,slope=(ridge-edge)/run;
 const height=d=>ridge-slope*d;
 const shingles=['shingle:#28718c','shingle:#2e7d97','shingle:#236685','shingle:#397e94'];
 for(const s of sides){
  const angle=s*Math.atan(slope);
  for(const x of [-2.106,-1.29,-.46,.46,1.29,2.106])
   b.box(x,2.728,s*.606,.105,.107,1.35,cedar,angle);
  // Each shingle course overlaps the previous one, with staggered joints,
  // a lightly varied glaze and a shadow lip at the drip edge.
  b.box(0,(ridge+edge)/2-.022,s*run*.5,4.505,.074,Math.hypot(run,ridge-edge),navy,angle);
  for(let row=0;row<5;row++){
   const d0=row*run/5,d1=(row+1)*run/5;
   for(let j=0;j<=12;j++){
    const u=(j-6-(row%2)*.5)*.374;
    const a=Math.max(-2.244,u+.004),c=Math.min(2.244,u+.37);
    if(a>=c)continue;
    const p=[a,height(d0)+.024,s*d0],q=[c,height(d0)+.024,s*d0];
    const h=height(d1)+.056;
    const r=[a,h,s*d1],t=[c,h,s*d1],m=shingles[(j+row*3+j*row)%4];
    if(s>0)b.quad(p,r,t,q,m);else b.quad(p,q,t,r,m);
    b.quad(r,[a,h-.038,s*d1],[c,h-.038,s*d1],t,navy)
   }
  }
  b.box(0,2.547,s*1.309,4.624,.127,.083,ivory);
  b.box(0,2.512,s*1.352,4.642,.04,.042,blue);
  // Enclose each gable under its rakes and cut a brass-rimmed bullseye.
  const X=1.926*s;
  b.tri([X,2.462,-1.068],[X,2.462,1.068],[X,2.966,0],blue);
  for(const dir of sides)b.box(s*2.25,2.795,dir*.646,.101,.118,1.398,ivory,dir*Math.atan(slope));
  b.box(s*1.938,2.454,0,.1,.112,1.991,ivory);
  b.tube(X,2.698,0,X+s*.022,2.698,0,.155,.155,brass,12);
  b.tube(X+s*.022,2.698,0,X+s*.034,2.698,0,.112,.112,'glass:#234265',12)
 }
 b.box(0,3.052,0,4.632,.098,.148,blue);
 // Louvered four-sided cupola, with a flashed skirt and hipped cap.
 b.box(0,2.996,0,.766,.183,.674,navy);
 b.box(0,3.066,0,.836,.077,.77,ivory);
 b.box(0,3.21,0,.656,.261,.55,navy);
 for(const s of sides){
  for(const d of sides)b.box(s*.335,3.211,d*.285,.079,.267,.079,ivory);
  for(let j=0;j<3;j++){
   b.box(0,3.133+j*.074,.289*s,.605,.035,.08,aqua,s*.45);
   b.box(.342*s,3.133+j*.074,0,.075,.035,.498,aqua,0,0,-s*.45)
  }
  b.tri([-.456,3.359,s*.397],[.456,3.359,s*.397],[0,3.507,0],shingles[1]);
  b.tri([s*.456,3.359,-.397],[s*.456,3.359,.397],[0,3.507,0],shingles[2])
 }
 b.box(0,3.334,0,.921,.063,.806,ivory);
 b.tube(0,3.479,0,0,3.536,0,.062,.026,brass,8)
}

function marina(b){
 deck(b,navy);
 // A working harbour office. The broad front window is the service hatch.
 b.box(0,1.333,-.702,3.695,2.306,.132,navy);
 for(const s of sides){
  b.box(1.795*s,1.317,-.019,.12,2.31,1.487,navy);
  b.box(1.395*s,1.306,.608,.871,2.282,.138,navy);
  for(let i=0;i<13;i++){
   const h=.263+.173*i;
   const m=i<3?blue:i===3?aqua:i%3?'wood:#ebd0a2':'wood:#f6dfb8';
   b.box(s*1.869,h,-.043,.042,.178,1.525,m,0,0,s*.086);
   b.box(s*1.402,h,.683,.917,.178,.042,m,-.086);
   if(s===1)b.box(0,h,-.767,3.633,.178,.043,m,.086)
  }
  for(const t of sides){
   const x=s*1.818,z=t*.711;
   b.box(x,1.36,z,.165,2.381,.16,ivory);
   b.box(x,.36,z,.184,.384,.183,blue);
   b.box(x,.582,z,.186,.074,.191,brass);
   b.box(x,2.22,t*.81,.129,.23,.153,navy);
   b.repeat('Marina lantern',x,1.914,.861*t,0,lantern)
  }
  windowFrame(b,s*1.887,1.425,-.04,.808,1.042,s);
  windowFrame(b,s*1.093,1.441,-.799,.841,.913);
  b.box(0,2.4,s*.761,3.888,.15,.232,navy);
  b.box(0,2.304,s*.785,3.871,.058,.201,ivory);
  b.box(s*.953,1.287,.682,.098,2.233,.117,ivory);
  b.repeat('Marina life ring',s*1.371,1.431,.802,0,lifeRing);
  // Short sections of rope rail leave the service counter open.
  for(const u of [1.213,1.839]){
   b.tube(u*s,.165,.9,u*s,.812,.9,.083,.074,cedar);
   b.tube(u*s,.799,.9,u*s,.838,.9,.086,.086,brass);
   b.tube(u*s,.625,.9,u*s,.719,.9,.084,.084,rope)
  }
  for(let i=0;i<4;i++){
   const h=t=>.668-.113*Math.sin(t*pi/4);
   b.tube(s*(1.213+i*.1565),h(i),.916,s*(1.213+(i+1)*.1565),h(i+1),.916,.024,.024,rope,6)
  }
 }
 // Weather-sealed rear door with brass threshold, porthole and latch.
 b.box(0,1.222,-.813,1.007,2.078,.075,navy);
 for(let i=0;i<6;i++)b.box((i-2.5)*.144,1.238,-.86,.137,2.011,.038,blue);
 for(const s of sides)b.box(s*.478,1.238,-.857,.096,2.131,.121,ivory);
 b.box(0,2.257,-.843,1.128,.103,.146,ivory);
 b.box(0,.251,-.901,.884,.133,.051,brass);
 b.tube(0,1.641,-.88,0,1.641,-.914,.228,.228,brass,16);
 b.tube(0,1.641,-.915,0,1.641,-.94,.184,.184,'glass:#153a56',16);
 b.box(.33,1.068,-.918,.081,.204,.059,brass);
 b.box(.27,1.06,-.96,.168,.038,.036,brass);
 // Half-height counter, brass foot rail, mullioned transom and timber sill.
 b.box(0,.571,.449,1.853,.79,.703,navy);
 for(let i=0;i<13;i++)b.box((i-6)*.138,.536,.818,.13,.644,.045,i%3?blue:'paint:#2388af');
 b.box(0,.91,.821,1.819,.1,.075,ivory);
 for(const s of sides)b.box(s*.756,.343,.861,.048,.05,.158,brass);
 b.tube(-.875,.343,.937,.875,.343,.937,.029,.029,brass);
 b.box(0,.998,.576,2.141,.113,.791,cedar);
 b.box(0,1.068,.576,2.146,.056,.81,pine);
 b.box(0,2.159,.596,1.854,.213,.058,'glass:#467e94');
 for(let k=-2;k<=2;k++)b.box(k*.306,2.159,.659,.032,.244,.055,ivory);
 b.box(0,2.015,.639,1.893,.064,.169,ivory);
 // Chart case, chart rolls, logbooks and mooring cleat behind the hatch.
 b.box(.247,1.591,-.551,1.123,.726,.054,oak);
 b.box(.247,1.591,-.505,1.022,.642,.042,'paint:#94d1ca');
 b.tri([-.262,1.91,-.481],[-.262,1.439,-.481],[.25,1.91,-.481],ivory);
 b.tri([.763,1.272,-.481],[.763,1.791,-.481],[.17,1.272,-.481],ivory);
 for(let i=0;i<5;i++)b.box(-.132+i*.181,1.345+i*.102,-.475,.075,.022,.012,rust,0,0,.5);
 // Slatted chart crate behind the rope coils. Brass nails and a pair
 // of battens follow the side grain and enclose the bottom of the rolls.
 b.box(-.661,1.119,-.063,.376,.513,.307,walnut);
 for(let j=0;j<5;j++)b.box(-.661,.914+.105*j,.104,.406,.092,.028,j%2?oak:pine);
 for(const side of sides){
  b.box(-.661+side*.172,1.124,.129,.046,.54,.029,cedar);
  for(const y of [1.151,1.314])b.ball(-.661+side*.172,y,.146,.011,.011,.009,brass,6)
 }
 b.box(-.661,1.388,.102,.417,.036,.088,oak);
 for(let i=0;i<3;i++)b.tube(-.72,1.278,-.082,-.893+i*.171,1.706+i*.049,-.082,.054,.054,ivory);
 for(let i=0;i<3;i++){
  b.box(.539+i*.021,1.135+i*.072,.498,.436,.064,.339,[blue,orange,navy][i],0,.071*i);
  b.box(.539+i*.021,1.135+i*.072,.667,.405,.036,.021,ivory,0,.071*i)
 }
 for(let i=0;i<3;i++)b.torus(-.648,1.127+i*.051,.615,.206-i*.021,.03,rope,pi/2,0,0,12);
 b.tube(-.472,1.142,.627,-.262,1.133,.928,.026,.026,rope);
 b.box(-.215,1.158,.835,.102,.121,.074,iron);
 b.box(-.215,1.216,.835,.296,.042,.085,brass);
 // A maritime emblem on the counter apron.
 b.torus(0,.698,.863,.062,.017,brass,0,0,0,10);
 b.box(0,.539,.864,.037,.243,.028,brass);
 b.box(0,.607,.864,.273,.036,.025,brass);
 for(const s of sides){
  b.box(s*.095,.459,.865,.223,.041,.035,brass,0,0,s*.419);
  b.tri([s*.123,.527,.884],[s*.221,.566,.884],[s*.196,.458,.884],brass)
 }
 marineRoof(b);
 // Back-to-back enamel name boards faced towards both dock and beach.
 for(const s of sides){
  b.box(0,2.884,1.236*s,2.964,.566,.167,navy);
  b.sign('MARINA',0,2.884,1.332*s,2.546,.513,'#12435b','#fff3c6',s===1?0:pi);
  for(const d of sides){
   b.box(d*1.37,2.884,1.329*s,.109,.109,.039,brass,0,0,pi/4);
   b.box(d*1.139,2.71,s*.949,.079,.249,.46,cedar)
  }
 }

}

export function buildServices(kit){
 const atv=kit.build('ATV Rentals',-63,0,33);
 garage(atv);
 atv.finish();
 const harbour=kit.build('Marina',-61,0,41);
 marina(harbour);
 harbour.finish()
}
