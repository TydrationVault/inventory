// Front faces -Z, toward the Tiki Bar. Measured relative to schoolSpot.
// Leave the centre slot in the porch rack for Kai’s animated carry board.
// The architectural parts, lettering and trim all use the beach atlas.
import {schoolSpot} from './hub-layout.js';
import {buildHub} from './coast-hub.js';
const pi=Math.PI,sides=[-1,1];
const pine='wood:#e8ad6e',ash='wood:#fac98a',teak='wood:#ac6540',cedar='wood:#77422e';
const aqua='paint:#30c3bd',teal='paint:#129992',deep='paint:#12717b',ink='paint:#12354d';
const ivory='paint:#fff5cd',white='paint:#fffcec',sun='paint:#ffbf3e',coral='paint:#ff5941';
const brass='metal:#e8ac55',iron='metal:#354756',line='rope:#ffe0a4',light='glow:#ffe5a0';

// The rounded rails, pinstripes and rocker all use the same section curve.
// Local +Z points out of the rack, towards the face of the board.
function board(b,x,y,z,yaw,h,r,base,edge,flash,style,eave=false){
 const c=Math.cos(yaw),s=Math.sin(yaw);
 const section=[[0,.39],[.06,.66],[.18,.83],[.28,.91],[.48,1],[.62,.99],[.77,.86],[.9,.59],[.97,.33],[1,.05]];
 const ribs=[-1,-.83,-.68,-.11,.11,.68,.83,1];
 const outside=[edge,ivory,base,flash,base,ivory,edge];
 const reverse=[edge,ivory,base,ivory,base,ivory,edge];
 const place=(u,t,v)=>{
  const d=v-.178*t+.051*t**7;
  return eave?[x+(t-.5)*h,y+u,z-d]:[x+u*c+d*s,y+t*h,z-u*s+d*c]
 };
 const p=(i,a,f)=>place(section[i][1]*r*a,section[i][0],f*(.043-.031*a*a));
 for(let i=1;i<section.length;i++){
  for(const f of sides)for(let j=0;j<ribs.length-1;j++){
   const a=ribs[j],d=ribs[j+1];
   let paint=(f===1?outside:reverse)[j];
   if(f===1&&j>=2&&j<=4&&i<=3)paint='rubber:#233750';
   else if(i===6&&style%2===1)paint=flash;
   else if(i===7&&style%2===1)paint=ivory;
   b.quad(p(i-1,a,f),p(i-1,d,f),p(i,d,f),p(i,a,f),paint)
  }
  for(const v of sides)b.quad(p(i-1,v,1),p(i,v,1),p(i,v,-1),p(i-1,v,-1),edge)
 }
 for(const i of [0,section.length-1])for(let j=0;j<ribs.length-1;j++)
  b.quad(p(i,ribs[j],1),p(i,ribs[j+1],1),p(i,ribs[j+1],-1),p(i,ribs[j],-1),ivory);
 // Tail grip grooves, contrasting leashes and a sunset crest.
 for(let i=0;i<5;i++){
  const t=.061+i*.039;
  for(const g of sides)b.quad(place(0,t,.047),place(g*.11,t+.02,.047),
   place(g*.11,t+.026,.047),place(0,t+.006,.047),'rubber:#536376')
 }
 b.tube(...place(0,.796,.012),...place(0,.796,.053),.084,.084,flash,16);
 for(let j=0;j<3;j++){
  const t=.767+.011*j,w=.086+.008*j;
  b.quad(place(-w,t,.061),place(w,t,.061),place(w,t+.005,.061),place(-w,t+.005,.061),j===1?ink:ivory)
 }
}

function paddle(b,x,lean,z,color){
 const p=(y,w=0,d=0)=>[x+lean*y+w,y,z+.052*y+d];
 const blade=[[.168,.055],[.203,.119],[.491,.087],[.693,.021]];
 b.tube(...p(.42),...p(2.094),.025,.022,pine,8);
 b.tube(...p(2.086,-.077),...p(2.086,.077),.028,.028,teak,8);
 for(const v of [.845,.924,1.708])b.tube(...p(v),...p(v+.051),.029,.029,v===.924?ivory:color,8);
 for(let i=1;i<blade.length;i++){
  const [y,r]=blade[i-1],[Y,R]=blade[i];
  for(const s of sides)for(const f of sides)
   b.quad(p(y,s*r),p(Y,s*R),p(Y,0,.026*f),p(y,0,.026*f),i===3?teak:color)
 }
 b.quad(p(.28,-.102,.031),p(.32,.102,.031),p(.381,.096,.031),p(.341,-.096,.031),ivory)
}

function buoy(b){
 const x=0,y=0,z=0;
 for(const s of sides)b.tube(x+s*.138,y+.303,z,x,y+.65,z-.09,.014,.014,line,5);
 b.tube(x,y+.652,z-.183,x,y+.652,z-.041,.037,.034,brass,7);
 b.torus(x,y,z,.365,.013,line,0,0,0,24);
 // Four sewn bands around an orange rescue float.
 const arc=(i,j)=>{
  const a=i*pi/12,d=j*pi/4,r=.254+.082*Math.cos(d);
  return [x+r*Math.sin(a),y+r*Math.cos(a),z+.082*Math.sin(d)]
 };
 for(let i=0;i<24;i++)for(let j=0;j<8;j++)
  b.quad(arc(i,j),arc(i+1,j),arc(i+1,j+1),arc(i,j+1),i%6<2?white:coral);
 for(let i=0;i<4;i++){
  const a=i*pi/2+pi/12;
  b.tube(x+.307*Math.sin(a),y+.307*Math.cos(a),z,x+.373*Math.sin(a),y+.373*Math.cos(a),z,.019,.019,line,6)
 }
}

function grass(b,x,z,scale){
 b.repeat('Surf School • grass',x,0,z,x,tuft,scale)
}
function tuft(b){
 const x=0,z=0,scale=1;
 b.ball(x,-.033,z,.472*scale,.11*scale,.346*scale,'sand:#eac181',9);
 b.ball(x+.173,-.027,z+.051,.251*scale,.092*scale,.173*scale,'sand:#ffda97',7);
 for(let i=0;i<21;i++){
  const a=i*2.416,d=.117+.065*Math.sin(17*a);
  const h=(.282+.153*Math.cos(a*3))*scale;
  const p=(r,y,w)=>[x+Math.cos(a)*r-Math.sin(a)*w,y,z+Math.sin(a)*r+Math.cos(a)*w];
  const m=['leaf:#469448','leaf:#7da646','leaf:#c2c85b','leaf:#8aba64'][i%4];
  const l=p(d+.052,h*.69,-.031),r=p(d+.052,h*.69,.031);
  b.quad(p(d*.75,0,-.021),p(d*.75,0,.022),r,l,m);
  b.tri(l,r,p(d+.184,h,0),m)
 }
}

const navy='paint:#0e3655',mint='paint:#80dfc4',rose='paint:#eb4468';
const gold='fabric:#f4b649',stripe='fabric:#fff5d8',raisin='rubber:#1a2641';

function pierPost(b,x,z,top){
 b.caster(true);
 b.box(x,top*.5,z,.164,top,.17,teak);
 b.caster(false);
 b.box(x,.266,z,.208,.428,.207,deep);
 for(const [h,m] of [[.113,iron],[.468,ivory],[.525,coral],[top-.18,brass]])
  b.box(x,h,z,.218,.043,.219,m);
 b.box(x,top-.063,z,.262,.102,.244,pine)
}
function decking(b){
 b.caster(false);
 const west=-4.49,east=10,front=-2.299,back=3.19;
 // Flush with the beach path. Rows end on staggered joints over wall plates.
 for(let i=0;i<26;i++){
  const z=front+.105+i*.211;
  const a=-1.64+i%4*.45,d=3.8+(i%3-1)*.51,e=7.12+i%5*.31;
  const joints=[west,a,d,e,east];
  for(let j=0;j<4;j++){
   const l=joints[j],r=joints[j+1];
   b.box((l+r)/2,.003,z,r-l-.008,.065,.205,[pine,'wood:#cd945a',ash,'wood:#cb8e56',pine][(i+j*2)%5]);
   if(j&&i%2===0)b.box(l+.04,.037,z,.02,.006,.018,iron)
  }
 }
 for(const z of [front,back]){
  b.box((west+east)/2,-.022,z,east-west,.116,.072,teak);
  b.box((west+east)/2,.023,z,east-west,.031,.074,ash)
 }
 for(const [x,z,n] of [[-4.37,-1.93,4],[9.79,-1.92,4]]){
  for(let i=0;i<=n;i++){
   const v=z+1.22*i;
   b.box(x,.5,v,.129,1.02,.126,teak);
   b.box(x,1.03,v,.17,.062,.17,ivory);
   if(i===n)break;
   for(const [y,m] of [[.216,pine],[.904,ivory],[.967,teak]])b.box(x,y,v+.61,.112,.073,1.22,m);
   for(let j=1;j<=5;j++)b.box(x,.562,v+.198*j,.056,.644,.053,ivory)
  }
 }
 for(const [x,z,s] of [[-4.56,-1.26,1.08],[-4.7,.44,.81],[-4.61,2.77,1.24],[10.06,-1.86,1.18],[10.17,-1.22,.81],[10.21,1.33,1.18],[9.32,3.25,1.1],[4.2,3.31,.81],[-1.94,3.34,.94]])
  grass(b,x,z,s)
}

function joinery(b){
 b.caster(true);
 // Deep blue inset shop walls remain visible between the staggered siding.
 b.box(-.15,1.64,2.81,7.13,3.28,.154,deep);
 for(const x of [-3.62,3.32])b.box(x,1.64,1.126,.159,3.28,3.487,ink);
 for(const x of [-2.488,2.328])b.box(x,1.52,-.468,x<0?2.22:1.917,3.04,.206,deep);
 b.box(0,.498,-.478,2.875,.996,.327,navy);
 b.box(0,2.919,-.479,3.067,.728,.236,navy);
 b.caster(false);
 for(let i=0;i<19;i++){
  const y=.134+i*.17,m=[aqua,teal,teal,'paint:#19b5a9',aqua][i%5];
  b.box(-.15,y,2.916,7.09,.174,.078,m,.08);
  for(const [x,side] of [[-3.72,-1],[3.427,1]])b.box(x,y,1.119,.078,.174,3.475,m,0,0,-side*.08);
  for(const x of [-2.484,2.341])b.box(x,y,-.626,x<0?2.284:1.995,.173,.08,m,-.08)
 }
 for(const x of [-3.608,3.339])for(const z of [-.605,2.892])pierPost(b,x,z,3.31);
 for(const z of [-.703,2.996])for(const [y,m] of [[.165,teak],[.26,ivory],[3.025,ivory],[3.146,teak]])
  b.box(-.15,y,z,7.13,.09,.071,m);
 for(const side of sides){
  const x=side*1.321;
  b.box(x,1.607,-.654,.137,2.105,.191,ivory);
  b.box(x,1.616,-.746,.066,1.798,.025,pine);
  b.box(side*1.397,.959,-.639,.164,.261,.339,teak);
  b.box(-.15+side*2.458,1.826,3.005,1.55,1.389,.109,ivory);
  for(let i=0;i<2;i++)for(let j=0;j<2;j++)
   b.box(-.15+side*2.458+(i-.5)*.677,1.847+(j-.5)*.594,3.067,.626,.531,.025,'glass:#407fa0');
  b.box(-.15+side*2.458,1.092,3.043,1.727,.108,.203,teak)
 }
 // Rental counter, wax and folded towels visible through the hatch.
 for(let i=-8;i<=8;i++)b.box(.151*i,.474,-.663,.144,.852,.072,i%2?aqua:teal);
 for(const [y,m] of [[.2,navy],[.27,coral],[.336,ivory],[.404,sun]])b.box(0,y,-.713,2.561,.057,.042,m);
 b.box(0,.981,-.533,3.016,.116,.793,pine);
 b.box(0,.96,-.936,3.027,.065,.029,teak);
 b.box(0,2.524,-.616,3.083,.155,.526,ivory);
 b.box(0,1.687,.759,3.096,1.725,.16,cedar);
 for(let n=-8;n<=8;n++)b.box(n*.17,1.68,.665,.163,1.69,.088,n%2?teak:pine);
 for(const y of [1.113,1.686,2.278])b.box(0,y,.448,2.876,.069,.397,ash);
 for(let j=0;j<4;j++){
  const x=-.959+j*.633;
  for(let i=0;i<4;i++){
   b.box(x,1.767+i*.112,.446,.518,.107,.446,[stripe,'fabric:#dd5c59',gold,'fabric:#5cc5c4'][(i+j)%4]);
   b.box(x-.159,1.766+i*.112,.219,.061,.093,.013,ivory)
  }
  for(let i=0;i<3;i++){
   const u=x+(i-1)*.171,h=1.362+.054*(i%2);
   b.tube(u,1.154,.337,u,h,.337,.071,.063,[sun,coral,teal][i],8);
   b.tube(u,h,.337,u,h+.046,.337,.045,.045,ivory,8)
  }
 }
 for(let i=0;i<3;i++){
  b.tube(.624+i*.156,1.142,-.24,.624+i*.156,1.142,-.666,.084,.084,[gold,'fabric:#ff7b57','fabric:#24b4ab'][i],10);
  b.torus(.624+i*.156,1.142,-.67,.045,.009,white,0,0,0,12)
 }
 b.sign('BOARD RENTALS',0,.682,-.711,1.942,.327,'#123e56','#fff4cc',pi);
 b.box(-.15,1.723,3.02,2.47,.69,.118,teak);
 b.sign('SURF SCHOOL',-.15,1.723,3.088,2.321,.483,'#0c5060','#fff6cc')
}

function canopy(b){
 const ridge=-.43,eave=3.34,height=2.131,run=4.292;
 const slope=Math.hypot(height,run),pitch=Math.atan2(height,run);
 for(const s of sides){
  const X=ridge+s*run*.5;
  b.caster(true);
  b.box(X,eave+height*.5,.394,slope,.111,6.122,cedar,0,0,-s*pitch);
  b.caster(false);
  for(let i=0;i<9;i++){
   const f=(i+.5)/9;
   const m=['shingle:#1d6573','shingle:#247789','shingle:#237583'][i%3];
   b.box(ridge+s*run*f,eave+(1-f)*height+.117,.394,slope/9+.039,.074,6.19,m,0,0,-s*pitch+.016*s);
   b.box(ridge+s*run*(i+1)/9,eave+(8-i)/9*height+.082,.394,.06,.064,6.2,deep,0,0,-s*pitch)
  }
  // Rafter tails, trim returns, exposed king posts and outriggers under the ridge.
  for(let i=0;i<=7;i++)b.box(X,eave+height*.5-.119,-2.521+i*.826,slope+.035,.161,.116,pine,0,0,-s*pitch);
  for(const z of [-2.739,3.494]){
   b.box(X,eave+height*.5+.037,z,slope+.105,.258,.129,ivory,0,0,-s*pitch);
   b.box(X,eave+height*.5+.139,z+(z<0?-.062:.062),slope+.119,.067,.044,coral,0,0,-s*pitch)
  }
  b.box(ridge+s*run,3.283,.396,.15,.185,6.265,ivory);
  b.box(ridge+s*run,3.375,.396,.174,.065,6.267,coral)
 }
 b.tube(ridge,5.652,-2.751,ridge,5.652,3.514,.106,.106,coral,12);
 for(const z of [-2.618,3.128]){
  b.tri([ridge-run,3.337,z],[ridge+run,3.337,z],[ridge,5.449,z],'shingle:#e8a762');
  b.box(ridge,3.32,z,8.659,.273,.216,teak);
  b.box(ridge,4.291,z,.13,2.184,.143,ivory);
  for(const s of sides)b.box(ridge+s*.783,4.912,z-.032,1.675,.098,.097,pine,0,0,-s*.451)
 }
 for(const x of [-4.162,3.792]){

  b.box(x-.324*Math.sign(x),2.829,-2.009,.987,.136,.132,ash,0,0,-Math.sign(x)*.867);
  b.box(x,2.839,-1.689,.142,.131,.971,pine,-.781)
 }
 // Two colourful longboards lash to the eaves, framing the service hatch.
 for(const s of sides){
  const x=-.15+s*1.914;
  board(b,x,2.931,-2.367,0,3.157,.247,s<0?rose:aqua,navy,sun,s<0?0:1,true);
  for(const u of [-.906,.906])b.tube(x+u,2.696,-2.476,x+u,3.36,-2.476,.027,.027,line,6)
 }
 // Layered illuminated timber marquee. All letters and the halo share the atlas.
 const y=3.985,z=-2.676;
 for(let i=-2;i<=2;i++)b.box(ridge,y+i*.223,z,5.33-.057*Math.abs(i),.217,.174,[teak,pine,ash,pine,teak][i+2]);
 b.box(ridge,y,z-.096,5.022,.964,.066,light);
 b.sign('SURF SCHOOL',ridge,y,z-.149,4.939,.878,'#0c5060','#fff6cc',pi);
 for(const s of sides){
  const x=ridge+2.589*s;
  b.box(x,y,z-.103,.084,1.078,.052,brass);
  for(const d of sides)b.tube(x,y+d*.387,z-.149,x,y+d*.387,z-.185,.027,.031,iron,7);
  b.box(ridge,y+s*.523,z-.101,5.291,.068,.064,teak);
  for(let i=-8;i<=8;i++)b.repeat('Surf School • marquee gems',ridge+i*.283,y+s*.528,z-.158,0,jewel)
 }
 // The gable carries a rising sun crest with cut-out rays.
 b.tube(ridge,4.829,-2.664,ridge,4.829,-2.745,.241,.241,sun,18);
 for(let j=0;j<5;j++){
  const a=j*pi/4;
  b.tube(ridge+.284*Math.cos(a),4.837+.284*Math.sin(a),-2.741,ridge+.409*Math.cos(a),4.837+.409*Math.sin(a),-2.741,.027,.018,light,6)
 }
}
function jewel(b){
 b.tube(0,0,.024,0,0,-.024,.038,.034,brass,8);
 b.ball(0,0,-.036,.032,.032,.028,light,8)
}
function pendant(b){
 b.tube(0,0,0,0,-.188,0,.024,.024,iron,6);
 b.tube(0,-.174,0,0,-.262,0,.056,.164,brass,9);
 b.tube(0,-.26,0,0,-.519,0,.118,.094,light,10);
 b.tube(0,-.515,0,0,-.57,0,.127,.092,iron,9);
 for(const s of sides)b.box(s*.108,-.386,0,.017,.26,.027,iron)
}

function rack(b,x,z,yaw,mobile){
 const c=Math.cos(yaw),s=Math.sin(yaw),at=(u,h,v)=>[x+u*c+v*s,h,z+v*c-u*s];
 for(const j of sides){
  const u=j*1.026;
  b.box(...at(u,.126,0),.187,.162,.712,teak,0,yaw);
  b.box(...at(u,.903,-.078),.094,1.567,.135,pine,0,yaw);
  for(const y of [.39,1.346,1.603])b.tube(...at(u,y,-.078),...at(u,y+.067,-.078),.086,.086,line,8)
 }
 for(const y of [.274,1.245]){
  b.box(...at(0,y,-.083),2.054,.122,.113,teak,0,yaw);
  b.box(...at(0,y,-.016),2.037,.083,.046,raisin,0,yaw)
 }
 b.box(...at(0,.158,.128),2.083,.068,.269,ash,0,yaw);
 for(let j=0;j<4;j++){
  const u=-.969+j*.646;
  b.tube(...at(u,1.248,-.05),...at(u,1.248,.293),.03,.03,pine);
  b.tube(...at(u,1.248,.218),...at(u,1.248,.319),.038,.038,teal)
 }
 const scheme=[[coral,ink,sun],[mint,deep,coral],[sun,rose,teal],['paint:#7864ba',coral,sun],[aqua,ink,sun]];
 for(let i=-1;i<=1;i++){
  if(!i&&mobile)continue;
  const [X,y,Z]=at(i*.646,.197,.179),j=mobile?(i<0?3:0):i+2;
  board(b,X,y,Z,yaw,[1.952,2.041,2.28,2.192,2.003][j],.29,...scheme[j],j)
 }
}
function suit(b,x,y,z,m){
 const cloth='rubber:#162947';
 b.tube(x,y+.231,z,x,y,z,.021,.021,brass);
 for(const s of sides){
  const a=x+.152*s;
  b.tube(x,y+.026,z,a,y-.04,z,.023,.021,pine);
  b.tube(a,y-.106,z,a+.1*s,y-.328,z,.081,.065,m);
  b.tube(a+.1*s,y-.328,z,a+.128*s,y-.626,z,.067,.049,cloth);
  b.tube(a+.128*s,y-.626,z,a+.135*s,y-.676,z,.05,.05,m);
  const u=x+.081*s;
  b.tube(u,y-.59,z,u+.025*s,y-.984,z,.103,.081,cloth);
  b.tube(u+.025*s,y-.981,z,u+.03*s,y-1.4,z,.083,.055,cloth);
  b.tube(u+.03*s,y-1.4,z,u+.032*s,y-1.456,z,.056,.055,m)
 }
 b.tube(x,y-.632,z,x,y-.39,z,.17,.139,cloth,10);
 b.tube(x,y-.39,z,x,y-.228,z,.139,.181,cloth,10);
 b.tube(x,y-.229,z,x,y-.086,z,.183,.193,m,10);
 b.tube(x,y-.086,z,x,y+.003,z,.194,.086,cloth,10);
 b.tube(x,y+.005,z,x,y+.049,z,.086,.082,cloth,10);
 b.box(x,y-.2,z-.176,.026,.238,.026,ivory)
}
function equipment(b){
 b.caster(false);
 rack(b,-3.2,-1.93,pi,true);
 rack(b,-4.001,1.39,-pi/2,false);
 rack(b,9.931,.18,pi/2,false);
 paddle(b,-2.114,.114,-1.081,coral);paddle(b,-1.754,.085,-1.064,sun);
 b.tube(1.431,2.45,-.914,3.194,2.45,-.914,.041,.041,iron);
 for(const x of [1.486,3.101])b.tube(x,2.45,-.91,x,2.45,-.656,.029,.029,brass);
 suit(b,1.873,2.221,-.923,teal);suit(b,2.649,2.221,-.923,rose);
 for(const [x,y,z] of [[3.804,1.754,-2.177],[9.741,1.723,-2.161],[-4.131,1.712,2.901]])
  b.repeat('Surf School • rescue rings',x,y,z,z>0?0:pi,buoy);
 for(const [x,y,z] of [[-3.586,3.251,-1.251],[-1.621,2.731,-.973],[1.598,2.731,-.973],[3.153,3.22,-1.568],[4.412,3.047,-2.043],[9.183,3.047,-2.043],[4.812,3.397,2.37],[8.773,3.397,2.37]])
  b.repeat('Surf School • caged lanterns',x,y,z,0,pendant)
}
function lessonRoof(b){
 const x=6.792,y=3.435,z=.365,w=6.49,h=5.774;
 const pitch=-.118;
 b.caster(true);
 // The shade sail rises toward the ocean to catch the sea breeze.
 b.box(x,y-.066,z,w,.081,h,teak,pitch);

 b.caster(false);
 for(const [v,t] of [[-2.02,3.037],[2.734,3.658]]){
  b.box(x,t,v,6.071,.213,.173,teak);
  b.box(x,t+.043,v-.103,6.091,.063,.045,ash);
  for(const s of sides)b.box(x+2.601*s,t-.322,v,1.041,.132,.115,pine,0,0,s*.715)
 }
 for(let j=0;j<16;j++){
  const u=x-w/2+(j+.5)*w/16,p=j%2?stripe:gold;
  b.box(u,y,z,w/16+.001,.051,h+.027,p,pitch);
  if(j%2===0)b.box(u-.147,y-.159,z,.127,.153,h-.03,pine,pitch);
  for(let i=0;i<5;i++){
   const corner=k=>[u+(k/5-.5)*w/16,2.917-.07*Math.sin(pi*k/5),-2.516];
   b.quad([corner(i)[0],3.116,-2.507],corner(i),corner(i+1),[corner(i+1)[0],3.116,-2.507],p)
  }
 }
 b.box(x,2.538,-2.047,3.127,.564,.157,teak);
 for(const s of sides)b.tube(x+s*1.36,2.77,-2.041,x+s*1.36,3.061,-2.041,.022,.022,line);
 b.sign('LESSON DECK',x,2.538,-2.135,3.012,.476,'#0c6270','#fff5d8',pi);
}
function lessonDeck(b){
 const x=6.792;
 b.caster(false);
 // Beach chalkboard with three drawn pop-up positions, paddling direction and chalk ledge.
 b.box(x,1.893,2.628,4.596,1.76,.124,cedar);
 b.box(x,1.893,2.548,4.424,1.587,.069,'paint:#18423e');
 b.sign('PADDLE   •   POP UP   •   BALANCE',x,2.348,2.492,4.217,.382,'#18423e','#f7efd6',pi);
 b.box(x,1.093,2.418,4.611,.076,.341,ash);
 for(let i=0;i<4;i++)b.tube(x+.2*i,1.152,2.379,x+.12+.2*i,1.152,2.379,.02,.02,i%2?white:sun,6);
 for(const s of sides){
  b.box(x+s*2.257,1.912,2.489,.093,1.746,.098,pine);
  b.box(x+s*2.319,1.41,2.676,.144,2.765,.142,teak);
  b.box(x+s*2.319,2.829,2.676,.171,.067,.174,brass);
  b.box(x+s*2.319,.14,2.678,.186,.239,.198,deep)
 }
 const draw=(u,y,U,Y,m=ivory,r=.016)=>b.tube(x+u,y,2.482,x+U,Y,2.482,r,r,m,5);
 for(let i=0;i<3;i++){
  const u=1.435*(1-i);
  for(let j=0;j<10;j++){
   const V=k=>[u-.568+k*.1136,1.238+.029*Math.sin(k*1.27)];
   draw(...V(j),...V(j+1),mint,.013)
  }
  draw(u-.381,1.337,u+.414,1.337,sun,.026);draw(u-.381,1.337,u-.487,1.389,sun,.021);
  const h=[1.505,1.775,2.009][i],a=[-.302,-.212,-.053][i];
  b.tube(x+u+a,h,2.475,x+u+a,h,2.479,.061,.061,ivory,10);
  const c=[u+a+.033,h-.084],t=[u+.083,[1.409,1.54,1.609][i]];
  draw(...c,...t);
  for(const s of sides){
   draw(...c,u+a+.248*s,h-.137+s*.019);
   const knee=[u+.136*s,1.431+.052*i];draw(...t,...knee);draw(...knee,u+.194*s,1.364)
  }
 }
 // A sunset mural on the ocean side of the framed chalkboard.
 b.box(x,1.895,2.714,4.348,1.574,.029,mint);
 b.tube(x+.72,2.135,2.732,x+.72,2.135,2.746,.391,.391,sun,24);
 for(let j=0;j<3;j++){
  const z=2.759+j*.015;
  const wave=u=>1.889-.279*j+.138*Math.sin(u*3.92-j*1.82)+.084*Math.cos(u*2.43-j*.86);
  for(let i=0;i<36;i++){
   const u=(i-18)*.12,v=u+.12,y=wave(u),Y=wave(v);
   b.quad([x+u,1.114,z],[x+v,1.114,z],[x+v,Y,z],[x+u,y,z],[aqua,deep,navy][j]);
   b.quad([x+u,y,z],[x+v,Y,z],[x+v,Y+.043,z],[x+u,y+.043,z],j===2?sun:ivory)
  }
 }
 // Three flush mats, knotted towels and a rack of rolled mats on the back bench.
 b.box(x,.477,2.651,5.662,.103,.612,pine);
 for(const k of [-2.648,0,2.648])b.box(x+k,.258,2.66,.119,.437,.531,teak);
 for(let i=0;i<3;i++){
  const u=x+(i-1)*1.52,m=['fabric:#ff8157','fabric:#21a3a1','fabric:#e8b74e'][i];
  b.box(u,.045,.11,.943,.017,2.153,m);
  for(const s of sides)for(const v of [.844,.931])b.box(u,.056,.11+s*v,.914,.006,.043,stripe);
  const l=x-2.392+i*.299;
  b.tube(l,.667,2.417,l,.667,2.901,.124,.124,m,12);
  b.torus(l,.668,2.414,.071,.012,stripe,0,0,0,12);
  b.tube(l,.665,2.626,l,.665,2.697,.133,.133,raisin,12)
 }
}
export function buildSchool(kit){
 buildHub(kit);
 const b=kit.build('Surf School',schoolSpot.x,0,schoolSpot.z);
 decking(b);joinery(b);equipment(b);lessonDeck(b);
 for(const x of [-4.162,3.792])pierPost(b,x,-2.01,3.308);
 for(const [u,v] of [[9.751,-2.017],[9.751,2.736],[3.798,2.743]])pierPost(b,u,v,v<0?3.11:3.706);
 // Measure the high projecting awning independently from the footings.
 const roof=kit.build('Surf School • roof',schoolSpot.x,0,schoolSpot.z);
 canopy(roof);lessonRoof(roof);roof.finish();
 return b.finish()
}
