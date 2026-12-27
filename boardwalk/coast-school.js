// Surf School and the static part of Kai's rack share one draw. Kai's
// movable board and its carry/paddle behaviour stay in surfer.js.
import {schoolSpot} from './hub-layout.js';
import {buildHub} from './coast-hub.js';
const pi=Math.PI,sides=[-1,1];
const pine='wood:#e8ad6e',ash='wood:#fac98a',teak='wood:#ac6540',cedar='wood:#77422e';
const aqua='paint:#30c3bd',teal='paint:#129992',deep='paint:#12717b',ink='paint:#12354d';
const ivory='paint:#fff5cd',white='paint:#fffcec',sun='paint:#ffbf3e',coral='paint:#ff5941';
const brass='metal:#e8ac55',iron='metal:#354756',line='rope:#ffe0a4',light='glow:#ffe5a0';

// The rounded rails, pinstripes and rocker all use the same section curve.
// Local +Z points out of the rack, towards the face of the board.
function board(b,x,y,z,yaw,h,r,base,edge,flash,style){
 const c=Math.cos(yaw),s=Math.sin(yaw);
 const section=[[0,.39],[.06,.66],[.18,.83],[.28,.91],[.48,1],[.62,.99],[.77,.86],[.9,.59],[.97,.33],[1,.05]];
 const ribs=[-1,-.83,-.68,-.11,.11,.68,.83,1];
 const outside=[edge,ivory,base,flash,base,ivory,edge];
 const reverse=[edge,ivory,base,ivory,base,ivory,edge];
 const place=(u,t,v)=>{
  const d=v-.178*t+.051*t**7;
  return [x+u*c+d*s,y+t*h,z-u*s+d*c]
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

function rack(b){
 // Keep the rack within its original 2.71 × .90 m solid. The landward
 // centre is deliberately open for the board that leaves with the player.
 const x=.635,z=3.5;
 for(const s of sides){
  const X=x+s*1.244;
  b.box(X,.077,z,.161,.154,.891,teak);
  b.box(X,.841,z-.103,.115,1.534,.112,pine);
  b.box(X,1.58,z-.103,.142,.094,.141,teal);
  for(const dir of sides){
   b.box(X,.396,z-.103+dir*.135,.087,.65,.084,teak,dir*-.445);
   b.box(X,.117,z+dir*.37,.168,.088,.081,brass)
  }
  for(const y of [.619,1.274,1.363])
   b.tube(X,y,z-.103,X,y+.064,z-.103,.084,.084,line,8)
 }
 for(const y of [.224,1.156]){
  b.box(x,y,z-.107,2.69,.107,.109,teak);
  b.box(x,y+.022,z-.04,2.592,.065,.03,'rubber:#293d42')
 }
 b.box(x,.054,z+.217,2.52,.078,.279,cedar);
 b.box(x,.088,z+.337,2.551,.11,.071,pine);
 for(let j=-2;j<=2;j++){
  const X=x+j*.595;
  b.tube(X,1.161,z-.052,X,1.161,z+.26,.028,.029,pine);
  b.tube(X,1.161,z+.189,X,1.161,z+.266,.036,.037,teal)
 }
 const schemes=[[coral,ink,sun],[sun,teal,coral],[aqua,ink,sun],['paint:#7864ba',coral,sun]];
 for(const [j,palette] of schemes.entries()){
  board(b,x+(j-1.5)*.595,.096,z+.173,0,[1.948,2.187,2.187,1.948][j],.269,...palette,j)
 }
}

function roof(b){
 const pitch=Math.atan2(.832,1.31),slope=Math.hypot(.832,1.31);
 for(const s of sides){
  b.box(0,2.979,s*.655,4.576,.094,slope,cedar,s*pitch);
  b.box(0,2.525,s*1.286,4.66,.146,.129,ivory);
  b.box(0,2.497,s*1.356,4.677,.049,.018,coral);
  for(const x of [-2.26,-1.56,-.78,0,.78,1.56,2.26]){
   b.box(x,2.929,s*.605,.104,.124,slope-.119,x===0?teak:pine,s*pitch)
  }
  // Folded sheet-metal courses. Actual raised ribs retain a readable
  // highlight along the pitch in both daylight and the porch lights.
  for(let i=0;i<24;i++){
   const x=(i-11.5)*.19;
   b.box(x,3.034,s*.687,.19,.031,slope,[teal,aqua,teal,deep,teal,aqua][i%6],s*pitch);
   b.box(x-.086,3.052,s*.701,.024,.045,slope,'metal:#4fb6ae',s*pitch);
   if(!(i%2))b.tube(x,2.678,s*1.186,x,2.727,s*1.217,.017,.016,brass,6)
  }
  for(const x of [-2.316,2.316])b.box(x,3.018,s*.675,.109,.144,slope+.047,ivory,s*pitch);
  b.tri([1.87*s,2.495,-1.233],[1.87*s,2.495,1.233],[1.87*s,3.351,0],teal);
  // Louvered gable and a turned ridge finial.
  for(let j=0;j<4;j++)b.box(1.885*s,2.638+j*.098,0,.061,.057,.85-j*.123,pine,0,0,-s*.26);
  b.tube(2.34*s,3.426,0,2.385*s,3.426,0,.088,.069,brass,10)
 }
 b.tube(-2.344,3.426,0,2.344,3.426,0,.099,.099,coral,10);
 for(let i=-3;i<=3;i++)b.tube(i*.705-.032,3.426,0,i*.705+.032,3.426,0,.103,.103,brass,10)
}

function signage(b,s){
 // Both approaches can read the school name. The weathered backboards
 // have uneven ends, recessed timber battens and brass carriage bolts.
 for(let j=0;j<3;j++)b.box(.029*(j-1),2.776+.229*j,1.272*s,3.955-.041*(j%2),.224,.127,[teak,pine,teak][j]);
 b.sign('SURF SCHOOL',0,3.005,1.344*s,2.947,.524,'#0c5060','#fff6cc',s===1?0:pi);
 for(const k of sides){
  const x=1.72*k;
  b.box(1.428*k,2.744,.978*s,.106,.102,.598,cedar);
  b.box(1.922*k,2.94,1.355*s,.048,.69,.039,brass);
  for(const y of [2.672,3.208])b.tube(x,y,s*1.331,x,y,s*1.363,.027,.023,iron,6);
  b.tube(x,2.947,s*1.332,x,2.947,s*1.353,.145,.145,sun,16);
  for(let j=0;j<3;j++)b.box(x,2.84+j*.043,1.361*s,.293+j*.018,.023,.014,j%2?ivory:coral);
  // Contrasting grain breaks where the varnish has worn away.
  for(let j=0;j<5;j++)b.box(k*(.211+.338*j),j%2?2.633:3.241,s*1.337,.189+j*.04,.009,.006,ash)
 }
}

function paddle(b,x,lean,z,color){
 const p=(y,w=0,d=0)=>[x+lean*y+w,y,z-.052*y+d];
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
 const x=1.305,y=1.612,z=.865;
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

// The back wall faces the road. A sunset and three crests run directly
// across the clapboards, echoing the little sunrise on each board.
function beachMural(b){
 b.tube(.56,1.418,-.916,.56,1.418,-.948,.585,.585,sun,36);
 for(let i=0;i<7;i++){
  const y=1.773+.035*i;
  b.box(.56,y,-.955,2*Math.sqrt(.585**2-(y-1.418)**2),.017,.009,aqua)
 }
 for(let i=0;i<3;i++){
  const a=-1.347+i*.391,h=1.854+.216*Math.sin(i*2.55),w=.132+.034*i;
  for(const s of sides)b.tri([a,h,-.951],[a+s*w,h+.062,-.951],[a+s*.069,h+.052,-.951],ivory)
 }
 for(let j=0;j<3;j++){
  const z=-.964-j*.011;
  const crest=x=>1.244-j*.234+.177*Math.sin(x*3.255+j*1.16)+.104*Math.cos(x*2.27);
  for(let i=0;i<38;i++){
   const a=(i-19)*.096,c=(i-18)*.096,p=crest(a),q=crest(c);
   b.quad([a,.192,z],[a,p,z],[c,q,z],[c,.192,z],[deep,aqua,ink][j]);
   b.quad([a,p,z],[a,p+.048,z],[c,q+.048,z],[c,q,z],j===2?sun:ivory)
  }
 }
}

function porch(b){
 b.box(0,.056,0,3.918,.121,1.94,cedar);
 for(let j=0;j<11;j++)b.box(0,.134,(j-5)*.18,3.992,.059,.174,[pine,ash,pine,teak][j%4]);
 for(const s of sides){
  b.box(0,.095,s*.982,3.988,.115,.036,teak);
  for(const X of [-1.912,1.912]){
   const z=s*.861;
   b.box(X,1.34,z,.145,2.512,.143,teak);
   b.box(X,.374,z,.166,.441,.165,deep);
   for(const y of [.587,.632,2.04])b.box(X,y,z,.169,.033,.169,sun);
   b.box(X-Math.sign(X)*.222,2.262,z,.068,.637,.085,pine,0,0,Math.sign(X)*.76)
  }
 }
 // Lap siding and an inset service window. All merchandise stays
 // inside the booth shell, clear of the narrow aisle to Kai's rack.
 for(let j=0;j<15;j++){
  const h=.234+j*.157,m=[aqua,teal,teal,deep,teal][j%5];
  b.box(0,h,-.889,3.788,.165,.091,m,.081);
  b.box(-1.593,h,0,.079,.165,1.714,m,0,0,-.079);
  b.box(1.862,h,0,.079,.165,1.714,m,0,0,.079)
 }
 for(const s of sides){
  b.box(1.319*s,1.68,.66,.997,1.685,.095,deep);
  for(let j=0;j<7;j++)b.box(s*(.911+j*.139),1.68,.722,.133,1.673,.046,j%2?teal:aqua);
  b.box(s*.821,1.675,.72,.079,1.701,.112,ivory);
  b.box(0,2.461,.86*s,3.93,.158,.157,ink);
  // Brass caged pendants and practical warm light under the canopy.
  const X=s*.631;
  b.tube(X,2.291,.521,X,2.645,.521,.015,.015,iron,6);
  b.tube(X,2.221,.521,X,2.326,.521,.139,.042,brass,10);
  b.tube(X,2.083,.521,X,2.219,.521,.081,.079,light,10);
  b.tube(X,2.052,.521,X,2.086,.521,.107,.107,iron,8);
  for(const g of sides)b.box(X+g*.084,2.15,.521,.014,.145,.021,iron);
 }
 // One counter milled from warm teak, over cream and coral surf stripes.
 b.box(0,.531,.305,1.726,.739,.774,deep);
 for(let j=0;j<11;j++)b.box((j-5)*.147,.53,.707,.142,.726,.063,j%2?aqua:teal);
 for(const [h,m] of [[.322,sun],[.39,ivory],[.458,coral]])b.box(0,h,.745,1.621,.059,.023,m);
 b.box(0,.931,.614,1.803,.115,.637,pine);
 b.box(0,.917,.945,1.803,.054,.028,teak);
 // Hang the service strip above the header. The tall board rack
 // in front of the school would mask a decal on the low till.
 b.box(0,3.465,1.276,2.218,.395,.134,teak);
 b.sign('LESSONS   •   RENTALS',0,3.465,1.354,2.15,.344,'#123d55','#ffedaf');
 // Stacked towels, wax tins and mineral sunscreen at the hatch.
 for(const s of sides)b.box(0,1.095+s*.389,-.522,3.257,.066,.52,pine);
 for(let i=0;i<5;i++){
  b.box(-.434,1.552+i*.078,-.45,.458,.073,.312,['fabric:#ff9d52','fabric:#f65346','fabric:#fff5d2','fabric:#139893','fabric:#62d3c4'][i]);
  b.box(-.571,1.552+i*.078,-.29,.041,.067,.012,ivory)
 }
 for(let i=0;i<3;i++){
  const x=.196+i*.146,h=1.691+i*.057;
  b.tube(x,1.509,-.442,x,h,-.442,.063,.054,[coral,ivory,sun][i]);
  b.tube(x,h,-.442,x,h+.064,-.442,.032,.032,teal);
  b.tube(x,1.557,-.442,x,1.622,-.442,.063,.061,ivory);
  b.tube(.509,.989+.047*i,.649,.509,1.034+.047*i,.649,.129,.129,[coral,ink,sun][i])
 }
 for(let j=0;j<3;j++){
  b.tube(-.558+j*.154,1.069,.555,-.558+j*.154,1.069,.786,.079,.079,['fabric:#44c6c2','fabric:#ffcc46','fabric:#fb7254'][j]);
  b.torus(-.558+j*.154,1.069,.788,.043,.009,ivory,0,0,0,9)
 }
 // Side rack and adjustable shutters on the opposite wall.
 for(const h of [.241,1.531])b.box(-1.671,h,0,.079,.085,1.578,teak);
 for(const z of [-.683,0,.683])b.box(-1.804,1.521,z,.291,.071,.064,pine);
 board(b,-1.93,.172,-.337,-pi/2,2.093,.286,sun,coral,teal,1);
 board(b,-1.93,.172,.337,-pi/2,2.163,.285,teal,ink,coral,0);
 b.box(1.918,1.468,0,.047,1.136,1.426,ink);
 for(let j=0;j<7;j++)b.box(1.947,1.023+j*.15,0,.044,.118,1.295,teal,0,0,.311);
 for(const s of sides){
  b.box(1.953,1.475,s*.689,.076,1.189,.082,ivory);
  b.box(1.953,1.475+s*.571,0,.076,.065,1.44,ivory)
 }
 paddle(b,-1.669,.165,.963,coral);paddle(b,-1.25,.114,.965,sun);buoy(b)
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

export function buildSchool(kit){
 buildHub(kit);
 const b=kit.build('Surf School',schoolSpot.x,0,schoolSpot.z);
 porch(b);roof(b);rack(b);beachMural(b);
 for(const s of sides){
  signage(b,s);
  grass(b,1.944*s,-.908,1.12);
  grass(b,1.948*s,.862,.85);
  grass(b,.635+s*1.261,3.625,.704)
 }
 return b.finish()
}
