import {signTexture,printLayer} from './sign-resolution.js';
import {lookout689 as post689} from './rescue-layout689.js';
// All dimensions in metres. Both buildings are static. Mack, the mission
// marker and his rotating nameplate still come from patrol515.
import * as T688 from './three.js?v=18a1fb25';
import {rentals,towPosts688,towPostZ688} from './beach.js?v=7f56554600';

const sides=[-1,1],pi=Math.PI;
const oak='wood:#d49055',pine='wood:#f2be78',cedar='wood:#a15e3c',endgrain='wood:#78432d',
 ivory='paint:#fff1cc',white='paint:#fff9ec',blue='paint:#164764',sea='paint:#119b9b',
 mint='paint:#45c5b0',red='paint:#ec3e39',orange='paint:#ff702b',gold='paint:#ffd04d',
 iron='metal:#294251',brass='metal:#e9ac4c',line='rope:#ffe2a8',light='glow:#ffe399';

// A cut timber between two points in a vertical plane, square ends at
// the joints. Unlike a round rod it has a broad, sunlit face.
function beam(b,x,y,z,X,Y,Z,w,h,mat){
 const dx=X-x,dy=Y-y,dz=Z-z;
 if(dx)b.box((x+X)/2,(y+Y)/2,z,Math.hypot(dx,dy),h,w,mat,0,0,Math.atan2(dy,dx));
 else b.box(x,(y+Y)/2,(z+Z)/2,w,h,Math.hypot(dy,dz),mat,-Math.atan2(dy,dz));
}

function lamp(b,x,y,z){
 b.tube(x,y-.105,z,x,y+.086,z,.083,.093,light);
 b.tube(x,y+.085,z,x,y+.16,z,.135,.045,iron);
 b.tube(x,y-.13,z,x,y-.097,z,.107,.107,brass);
 for(const s of sides)b.box(x+s*.083,y,z,.017,.224,.026,iron);
}

// Each hull rests on its keel on the sand. The chine and the white seam
// between the moulded shells follow the same rocker all the way to the bow.
export function kayakHull23(b,x,z,paint,trim,seam=ivory){
 const cuts=[[-1.97,.014],[-1.78,.089],[-1.324,.268],[-.764,.4],[-.39,.441],
  [0,.45],[.586,.424],[1.17,.316],[1.698,.137],[1.963,.023]];
 const sections=cuts.map(([d,w])=>{
  const rise=.056*d*d;
  return [[0,.01],[.54,.055],[.91,.163],[1,.249],[1,.278],[.77,.347],[0,.375],
   [-.77,.347],[-1,.278],[-1,.249],[-.91,.163],[-.54,.055]].map(([a,h])=>[x+a*w,h+rise,z+d]);
 });
 for(let i=1;i<sections.length;i++){
  const a=sections[i-1],c=sections[i];
  for(let k=0;k<a.length;k++){
   const n=(k+1)%a.length;
   b.quad(a[k],c[k],c[n],a[n],k===3||k===8?seam:k<3||k>8?trim:paint);
  }
 }
 for(const ring of [sections[0],sections.at(-1)])
  for(let j=1;j<ring.length-1;j++)b.tri(ring[0],ring[j],ring[j+1],paint);
}
function kayak(b,x,z,paint,trim){
 kayakHull23(b,x,z,paint,trim);
 // Coaming, recessed seat, and the elastic deck lacing.
 b.ball(x,.383,z+.045,.338,.063,.671,trim,10);
 b.ball(x,.41,z+.044,.289,.057,.583,'rubber:#172c40',10);
 b.box(x,.477,z+.376,.416,.087,.114,blue,.553);
 for(const s of sides){
  for(let i=0;i<3;i++){
   const a=.782+.218*i;
   b.tube(x-s*(.244-.027*i),.373+.058*a*a,z-a,
    x+s*(.214-.027*i),.373+.058*(a+.218)**2,z-a-.218,.011,.011,iron,4);
  }
  b.tube(x-.081,.423,z+s*1.628,x+.081,.423,z+s*1.628,.025,.025,iron,6);
 }
}

function boardRack(b){
 // Longboards lie in pairs, supported by felt-lined timber arms.
 for(const z of [-.96,.96])b.repeat('Longboard racks',-3.608,0,z,0,q=>{
  q.box(0,1.157,0,.116,2.31,.142,cedar);
  q.box(0,.106,0,1.406,.177,.212,oak);
  q.box(0,2.305,0,.169,.091,.198,ivory);
  for(let i=0;i<3;i++){
   const h=.37+.671*i;
   q.box(0,h,0,1.376,.076,.119,oak);
   for(const s of sides){
    q.box(s*.369,h+.057,0,.503,.046,.118,blue);
    q.box(s*.657,h+.074,0,.066,.137,.115,ivory);
   }
  }
 });
 // A centre stringer, contrasting rails and a swept fin on each board.
 const dims=[[-1.546,.016],[-1.36,.132],[-.82,.228],[-.133,.261],[.672,.244],[1.196,.199],[1.517,.126]];
 for(const s of sides)for(let i=0;i<3;i++){
  const x=-3.608+s*.367,y=.508+i*.671;
  const color=[mint,gold,orange,sea,red,ivory][i+(s>0?3:0)];
  for(let j=1;j<dims.length;j++){
   const [d,w]=dims[j-1],[D,W]=dims[j];
   const point=(z,k,h)=>[x+k,y+.029*z*z+h,z];
   for(const t of sides){
    const a=point(d,t*w,0),c=point(D,t*W,0);
    b.quad(a,c,point(D,0,.053),point(d,0,.053),color);
    b.quad(a,c,point(D,t*W,-.038),point(d,t*w,-.038),ivory);
    b.quad(point(d,t*w,-.038),point(D,t*W,-.038),point(D,0,-.068),point(d,0,-.068),color);
   }
   b.quad(point(d,-.01,.056),point(D,-.01,.056),point(D,.01,.056),point(d,.01,.056),blue);
  }
  for(const [d,w] of [dims[0],dims.at(-1)]){
   const h=y+.029*d*d;
   b.quad([x-w,h,d],[x,h+.053,d],[x+w,h,d],[x,h-.068,d],color);
  }
  b.tri([x,y+.088,.95],[x,y+.311,1.38],[x,y+.099,1.273],blue);
 }
 // One full-length paddle clipped to the upper bar.
 b.tube(-3.608,2.171,-1.379,-3.608,2.171,1.379,.034,.034,iron);
 for(const s of sides)b.ball(-3.608,2.171,s*1.25,.068,.137,.332,orange,7);
}

function canopy(b){
 // A continuous, asymmetric wave of turquoise standing-seam metal.
 // Different elevations on the leading and trailing edge shed rain seaward.
 const y=(x,z)=>3.79+.378*Math.cos(x*1.06+1.074)-.065*z;
 const panel=(x,z,h)=>[x,y(x,z)+h,z];
 b.caster(true);
 for(let i=0;i<18;i++){
  const x=(i-9)*.32,X=x+.32;
  for(const h of [0,-.104])b.quad(panel(x,-2.105,h),panel(X,-2.105,h),panel(X,1.89,h),panel(x,1.89,h),
   h?oak:['metal:#159e9d','metal:#249ba2','metal:#37b8ad'][i%3]);
  for(const z of [-2.105,1.89])b.quad(panel(x,z,0),panel(X,z,0),panel(X,z,-.104),panel(x,z,-.104),oak);
 }
 b.caster(false);
 for(let i=0;i<=18;i++){
  const x=(i-9)*.32;
  beam(b,x,y(x,-2.111)+.008,-2.111,x,y(x,1.895)+.008,1.895,.043,.047,'metal:#55d4c2');
  if(i%3===0)beam(b,x,y(x,-2.09)-.161,-2.09,x,y(x,1.87)-.161,1.87,.123,.129,oak);
 }
 for(const s of sides){
  const post=s*2.296;
  beam(b,post,y(post,-1.719)-.164,-1.719,post,y(post,1.714)-.164,1.714,.188,.195,cedar);
  const x=s*2.884;
  beam(b,x,y(x,-2.162)-.053,-2.162,x,y(x,1.941)-.053,1.941,.116,.184,pine);
 }
 for(const z of [-2.139,1.925]){
  for(let i=0;i<18;i++){
   const x=(i-9)*.32,X=x+.32;
   beam(b,x,y(x,z)-.063,z,X,y(X,z)-.063,z,.091,.184,ivory);
   beam(b,x,y(x,z)-.179,z,X,y(X,z)-.179,z,.082,.065,sea);
  }
 }
 // Painted hanging boards and lanterns clear of the service opening.
 for(const s of sides){
  const z=s>0?1.748:-1.891,h=s>0?2.829:2.902;
  for(const x of [-1.345,1.345])b.tube(x,h+.17,z,x,y(x,z)-.064,z,.026,.026,iron);
  b.box(0,h,z,3.279,s>0?.469:.565,.108,blue);
  b.sign('BEACH RENTALS',0,h,z+s*.073,3.191,s>0?.419:.518,'#124663','#fff6db',s>0?0:pi);
  // Attach the list of rentals beneath the nameboard, above the
  // counter so the player and both hanging lanterns stay clear.
  const row=s>0?2.347:2.372;
  b.box(0,row,z,3.279,.445,.108,blue);
  b.sign('SURFBOARDS • KAYAKS • TOW RIDES',0,row,z+s*.073,3.19,.39,'#164764','#fff1cc',s>0?0:pi);
  const x=s*2.047;
  for(const Z of [-1.686,1.627]){
   b.tube(x,2.826,Z,x,y(x,Z)-.071,Z,.018,.018,iron,5);
   lamp(b,x,2.684,Z);
  }
 }
}

function beachStand(kit){
 const b=kit.build('Beach Rentals',rentals.x,0,rentals.z);
 // A weathered platform and four timber uprights. No front wall.
 b.box(0,.071,0,4.953,.146,3.226,cedar);
 for(const s of sides)for(const t of sides){
  const x=s*2.296,z=t*1.357;
  const h=3.598+.378*Math.cos(x*1.06+1.074)-.065*z;
  b.box(x,h*.5,z,.191,h,.193,oak);
  b.caster(false);
  b.box(x,.389,z,.234,.436,.23,sea);
  for(const y of [.643,.7,2.172,2.238])b.tube(x,y,z,x,y+.051,z,.144,.144,line,9);
  beam(b,x,h-.819,z,x-.511*s,h-.147,z,.119,.13,cedar);
  b.caster(true);
 }
 for(const s of sides){
  b.box(0,.618,s*1.335,4.5,.922,.356,sea);
  b.box(0,1.081,s*1.322,4.696,.149,.644,pine);
  b.box(2.237*s,.587,0,.192,.881,2.544,sea);
  b.box(2.237*s,1.059,0,.466,.154,2.457,oak);
 }
 b.caster(false);
 for(let i=-10;i<=10;i++)b.box(i*.236,.158,0,.229,.061,3.235,[oak,pine,oak][(i+12)%3]);
 for(const s of sides){
  for(let i=-11;i<=11;i++)b.box(i*.188,.579,s*1.526,.178,.875,.059,i%3?mint:sea);
  b.box(0,.213,s*1.573,4.369,.154,.067,cedar);
  b.box(0,.972,s*1.57,4.369,.093,.068,blue);

  for(let i=-5;i<=5;i++)b.box(2.355*s,.611,i*.206,.065,.718,.186,i%2?mint:sea);
  // Tall rack crate, spare paddle shafts and a rolled beach parasol.
  const x=2.054*s,z=-.344*s;
  for(const d of [-.14,0,.14])b.box(x+d,1.413,z,.129,.507,.46,cedar);
  for(const d of [-.22,.22])b.box(x,1.396,z+d,.454,.069,.057,pine);
  for(let j=0;j<2;j++){
   const X=x+s*(-.12+j*.138);
   b.tube(X,1.61,z-.081,X,2.598,z+.205,.028,.02,iron);
   b.ball(X,2.469,z+.169,.084,.221,.046,j?gold:orange,7);
  }
  const X=x+s*.25,Z=.569*s;
  b.tube(X,1.13,Z,X,2.698,Z,.029,.019,oak);
  b.tube(X,1.362,Z,X,2.702,Z,.179,.024,s>0?'fabric:#ff9247':'fabric:#ff5547',8);
  b.tube(X,1.787,Z,X,1.926,Z,.141,.125,ivory);
  b.ball(X,1.37,Z,.108,.048,.128,brass,7);
 }
 // Small register and fare cards, with a clear line of sight through the hut.
 b.box(.749,1.219,-1.33,.551,.119,.384,iron);
 b.box(.749,1.416,-1.309,.539,.359,.067,blue,-.15);
 b.box(.749,1.42,-1.353,.475,.291,.022,'glass:#6ddbd7',-.15);
 for(let i=0;i<3;i++)b.box(-.824,1.178+i*.044,-1.271,.536,.043,.324,[red,ivory,gold][i],0,i*.132);
 canopy(b);
 b.finish().scale.set(1.68,1.14,1.46);
 const gear=kit.build('Beach Rentals • shore rack',rentals.x,0,rentals.z);
 boardRack(gear);
 kayak(gear,3.421,-.136,orange,red);
 kayak(gear,4.699,.117,gold,sea);
 gear.finish().scale.set(1.59,1.02,1.04);
}

// The staircase and visible rails match the sloping support in land.js.
// The platform's local origin is the centre of the front landing.
function stairs(b){
 const run=5.4/16;
 b.box(0,.007,-5.43,1.558,.055,.085,oak);
 b.caster(false);
 for(let i=0;i<16;i++){
  const h=(i+.5)*2.65/16,z=-5.4+(i+.5)*run;
  b.box(0,h-.053,z,1.558,.106,run+.006,i%3?oak:pine);
  b.box(0,h-.031,z-run*.5+.009,1.558,.056,.025,ivory);
 }
 for(const s of sides){
  const x=.78*s;
  beam(b,x,-.102,-5.38,x,2.541,.042,.091,.192,cedar);
  for(let i=0;i<5;i++){
   const z=-5.345+i*1.346,h=(z+5.4)*2.65/5.4;
   b.box(x,h+.403,z,.089,1.098,.094,ivory);
   b.box(x,h+.931,z,.09,.075,.107,red);
  }
  for(const h of [.39,.871])beam(b,x,h+.033,-5.337,x,h+2.69,.082,.089,.078,h>.6?red:ivory);
 }
}

function platform(b){
 // Four splayed timbers carry the square lookout. Both diagonals lean
 // inward with each face of the support, keeping the ties on the piles.
 b.caster(true);
 const radius=y=>1.816-.219*(y-.125);
 for(const s of sides)for(const t of sides){
  const point=y=>[s*radius(y),y,2.2+t*radius(y)];
  const x=s*1.816,z=2.2+t*1.816;
  b.box(x,.112,z,.467,.234,.464,'stone:#b59c83');
  b.tube(...point(.118),...point(2.452),.199,.167,oak,6);
  b.caster(false);
  for(const h of [.27,2.02]){
   const r=h<1?.204:.186;
   b.tube(...point(h),...point(h+.102),r,r,iron,6);
  }
  b.ball(x,-.014,z,.355,.128,.346,'sand:#e4b976',8);
  b.caster(true);
 }
 for(const s of sides){
  for(const t of sides){
   const a=radius(.381),c=radius(2.148),tint=t===1?cedar:oak;
   b.tube(t*a,.381,2.2+s*a+t*.08,-t*c,2.148,2.2+s*c+t*.08,.094,.088,tint,5);
   b.tube(s*a+t*.08,.381,2.2+t*a,s*c+t*.08,2.148,2.2-t*c,.094,.088,tint,5);
  }
  b.box(1.335*s,2.289,2.2,.231,.243,4.318,cedar);
  b.box(0,2.453,2.2+s*1.951,4.328,.225,.198,oak);
  b.box(s*2.09,2.452,2.2,.135,.212,4.12,white);
  b.box(0,2.489,2.2+s*2.136,4.334,.167,.109,red);
 }
 b.box(0,2.468,2.2,4.274,.209,4.111,cedar);
 b.caster(false);
 for(let i=0;i<18;i++)b.box(0,2.606,(i+.5)*4.4/18,4.398,.088,.238,i%3?oak:pine);
 // Spaced posts on the wraparound deck, leaving the centre open for Mack.
 for(const s of sides){
  const x=s*2.061;
  for(const z of [.142,1.51,2.89,4.258])b.repeat('Lookout rail posts',x,2.637,z,0,q=>{
   q.box(0,.464,0,.107,.975,.107,white);
   q.box(0,.936,0,.14,.084,.142,red);
   q.box(0,.062,0,.135,.122,.136,blue);
  });
  for(const z of [.142,4.258])b.box(s*.78,3.109,z,.097,.963,.12,ivory);
  for(const y of [2.794,3.101,3.531]){
   const h=y>3.5?.098:.064,c=y>3.5?red:ivory;
   b.box(x,y,2.2,.09,h,4.137,c);
   b.box(1.415*s,y,.142,1.285,h,.09,c);
   b.box(1.415*s,y,4.258,1.285,h,.09,c);
   if(s===1)b.box(0,y,4.258,1.561,h,.09,c);
  }
 }
 stairs(b);
}

function lookout(b){
 const z=2.423,sill=3.781,head=5.072,r=1.066;
 b.caster(true);
 b.box(0,3.192,z,r*2,1.117,r*2,white);
 b.box(0,3.734,z,2.317,.126,2.317,oak);
 b.caster(false);
 for(let i=0;i<7;i++)b.box(0,2.734+i*.145,z,2.174,.133,2.174,i===2||i===3?red:white);
 b.box(0,2.701,z,2.238,.122,2.238,red);
 for(const s of sides){
  for(const t of sides)b.box(s*r,3.173,z+t*r,.118,1.027,.118,cedar);
  for(const side of [false,true]){
   const at=(u,v,d=0)=>{
    const h=sill+(head-sill)*v,l=r+.198*v;
    return side?[s*(l+d),h,z+u*l]:[u*l,h,z+s*(l+d)];
   };
   for(let i=0;i<3;i++){
    const u=i*2/3-1,U=(i+1)*2/3-1;
    const pane=(a,c,m,off=0)=>b.quad(at(u,a,off),at(U,a,off),at(U,c,off),at(u,c,off),m);
    pane(0,.59,'glass:#39889f');
    pane(.59,1,'glass:#215679');
    pane(.052,.089,'glass:#7bc7cc',.009);
    if(i!==1)b.quad(at(u+.246,.938,.013),at(u+.313,.938,.013),
     at(u+.137,.451,.013),at(u+.069,.451,.013),'glass:#abe0ea');
    if(i||!side)b.tube(...at(u,0,.008),...at(u,1,.008),.05,.053,white,5);
   }
   if(!side)b.tube(...at(1,0,.008),...at(1,1,.008),.05,.053,white,5);
   b.box(...at(0,.973),side?.098:2.643,.107,side?2.643:.098,ivory);
  }
  b.box(s*1.125,3.183,z,.073,.753,.787,red);
  b.box(s*1.17,3.183,z,.023,.529,.157,white);
  b.box(s*1.17,3.183,z,.023,.158,.534,white);
 }
 // Sliding door behind the guard, clear of the landing and stair opening.
 const f=z-r;
 b.box(0,3.744,f-.121,.809,2.16,.242,sea);
 b.box(0,4.157,f-.258,.652,1.197,.024,'glass:#215679');
 for(const x of [-.443,.443])b.box(x,3.763,f-.144,.081,2.181,.288,white);
 b.box(0,4.809,f-.134,.974,.119,.291,red);
 b.tube(.286,3.517,f-.319,.286,3.815,f-.319,.03,.03,brass);
 for(const h of [3.537,3.786])b.box(.286,h,f-.283,.049,.043,.084,brass);
 b.box(0,3.164,4.333,2.127,.503,.059,red);
 b.sign('LIFEGUARD',0,3.164,4.385,2.096,.45,'#cc282c','#fff7de');
}

function roofAndFlag(b){
 const z=2.423,R=1.539;
 b.caster(true);
 b.box(0,5.186,z,3.018,.188,3.018,cedar);
 for(const s of sides){
  b.tri([s*R,5.301,z-R],[s*R,5.301,z+R],[0,6.104,z],'metal:#df3734');
  b.tri([-R,5.301,z+s*R],[R,5.301,z+s*R],[0,6.104,z],'metal:#ff5042');
 }
 b.caster(false);
 for(const s of sides){
  for(let j=-2;j<=2;j++){
   const x=j*.546;
   b.box(s*1.419,5.095,z+x,.315,.113,.088,oak);
   b.box(x,5.095,z+s*1.419,.088,.113,.315,oak);
  }
  b.box(s*1.518,5.231,z,.119,.158,3.127,white);
  b.box(0,5.231,z+s*1.518,3.118,.158,.119,white);
  b.box(s*1.542,5.307,z,.093,.081,3.141,red);
  b.box(0,5.307,z+s*1.542,3.14,.081,.093,red);
  for(let j=-3;j<=3;j++){
   const a=j*.396,h=Math.abs(a),v=6.112-h*.522;
   beam(b,s*h,v,z+a,s*R,5.319,z+a,.049,.038,red);
   beam(b,a,v,z+s*h,a,5.319,z+s*R,.049,.038,red);
  }
  for(const t of sides)b.tube(0,6.128,z,s*R,5.322,z+t*R,.048,.041,red,6);
 }
 const x=-.956;
 b.tube(x,5.439,z,x,7.519,z,.046,.034,ivory);
 b.ball(x,7.527,z,.067,.066,.064,brass,7);
 const p=(i,v)=>[x+i*.327,7.401-.717*v+.081*sinWave(i,v),z+.157*Math.sin(i*1.426)*(.88+.12*v)];
 function sinWave(i,v){return Math.sin(i*1.59+v*.438)*Math.min(i,1)}
 for(let i=0;i<6;i++)for(const v of [0,.5])
  b.quad(p(i,v),p(i+1,v),p(i+1,v+.5),p(i,v+.5),v?'fabric:#ffd145':'fabric:#fb3b33');
}

function rescueGear(b){
 const x=-1.41,y=3.115,z=.098;
 b.torus(x,y,z,.309,.084,orange,0,0,0,20);
 b.torus(x,y,z-.019,.407,.014,line,0,0,0,20);
 for(let j=0;j<4;j++){
  const a=j*pi/2+.785;
  b.box(x+.329*Math.cos(a),y+.329*Math.sin(a),z,.211,.101,.171,ivory,0,0,a);
 }
 const r=1.435;
 b.tube(r-.409,y,z,r+.409,y,z,.116,.101,red);
 for(const s of sides){
  b.tube(r+s*.398,y,z,r+s*.562,y,z,.113,.026,orange);
  b.tube(r+s*.27,y,z,r+s*.32,y,z,.12,.12,white);
  b.box(r+s*.153,y+.133,z,.042,.112,.068,red);
  b.tube(s*1.053,4.792,.957,s*1.053,5.132,.957,.016,.016,iron,6);
  lamp(b,s*1.053,4.647,.957);
 }
 b.box(r,y+.186,z,.339,.042,.047,red);
 b.torus(r-.394,y-.2,z-.033,.136,.016,line,0,0,0,12);
 b.torus(r-.361,y-.211,z-.047,.122,.016,line,0,0,0,12);
}

// Two hand-painted, double-sided boards share a canvas per station.
// Lettering is fitted to the inner pinstripe, with a sunburst above the
// title and a double break of foam along the bottom of the board.
function towBoard688(label,cool){
 const c=document.createElement('canvas');c.width=1152;c.height=448;
 const g=c.getContext('2d'),plum=cool?'#00355e':'#89213e',reef=cool?'#078894':'#f04c31';
 g.translate(576,240);
 g.beginPath();g.moveTo(-555,0);
 g.bezierCurveTo(-510,-150,-226,-147,-116,-147);
 g.bezierCurveTo(-55,-214,55,-214,116,-147);
 g.bezierCurveTo(226,-147,510,-150,555,0);
 g.bezierCurveTo(491,163,275,167,0,167);g.bezierCurveTo(-275,167,-491,163,-555,0);g.closePath();
 const graded=g.createLinearGradient(0,-179,0,166);
 graded.addColorStop(0,reef);graded.addColorStop(.84,plum);
 g.lineJoin='round';
 for(const [w,hue] of [[32,plum],[19,'#ffb33c'],[8,'#fff4ba']]){
  g.strokeStyle=hue;g.lineWidth=w;g.stroke()
 }
 g.fillStyle=graded;g.fill();g.save();g.clip();
 g.fillStyle='#ffdf6a';
 g.beginPath();g.arc(0,-105,71,Math.PI,2*Math.PI);g.fill();
 for(let i=-6;i<=6;i++){
  g.save();g.translate(0,-105);g.rotate(i*Math.PI/13);
  g.fillRect(-4,-107,8,26);g.restore()
 }
 for(const [y,hue] of [[99,'#ffe390'],[107,'#fff7d1'],[120,'#19d5c9'],[147,'#0360a4']]){
  g.fillStyle=hue;g.beginPath();g.moveTo(-560,215);
  for(let x=-560;x<=560;x+=8)g.lineTo(x,y+13*Math.sin((x+y)/69)+7*Math.sin(x/33));
  g.lineTo(560,215);g.fill()
 }
 g.restore();
 g.font='italic 1000 218px "Arial Black",Arial,sans-serif';g.textBaseline='middle';g.textAlign='center';
 g.scale(Math.min(1,854/g.measureText(label).width),1);
 for(const [dy,w,hue] of [[16,24,'#101d40'],[7,23,'#101d40'],[2,8,'#fff7cf']]){
  g.strokeStyle=hue;g.lineWidth=w;g.strokeText(label,0,dy)
 }
 g.fillStyle='#fff8d9';g.fillText(label,0,2);
 const map=new T688.CanvasTexture(c);map.colorSpace=T688.SRGBColorSpace;signTexture(map);
 return printLayer(new T688.MeshBasicMaterial({map,toneMapped:false,alphaTest:.44}))
}
function towLanes(kit){
 const el=kit.build('Pier • Tow lanes'),z=towPostZ688;
 for(const [i,x] of towPosts688.entries()){
  el.tube(x,-.085,z,x,3.23,z,.122,.095,oak,12);
  for(const h of [.17,1.19,2.21]){
   el.tube(x,h-.04,z,x,h+.047,z,.128,.13,i?orange:sea,12);
   for(const d of [-.07,.07])el.tube(x,h+d-.017,z,x,h+d+.016,z,.13,.13,ivory,12)
  }
  for(const d of [-1,1]){
   el.tube(x,1.84,z,x+d*1.01,2.94,z,.061,.071,cedar,10);
   if(d===1)for(let j=0;j<4;j++)el.torus(x,1.73+.048*j,z,.13,.024,line,pi/2,0,0,10)
  }
  el.box(x,3.08,z,3.68,.58,.257,i?red:blue);
  el.box(x,3.08,z,3.17,.85,.25,i?orange:sea)
 }
 const group=el.finish();
 if(!group?.add)return;
 const geo=new T688.PlaneGeometry(4.42,4.42*448/1152);
 for(const [i,x] of towPosts688.entries()){
  const label=i?'InnerTube':'Parasail',mat=towBoard688(label,!i);
  for(const side of sides){
   const sign=new T688.Mesh(geo,mat);sign.name=label+' • shore sign';
   sign.position.set(x,3.1,z+.143*side);sign.rotation.y=side<0?pi:0;
   group.add(sign)
  }
  kit.signal?.addEventListener('abort',()=>{mat.map.dispose();mat.dispose();if(!i)geo.dispose()},{once:true})
 }
}
export function buildRescue(kit){
 towLanes(kit);
 beachStand(kit);
 const tower=kit.build('Lifeguard Shack',post689.x,0,post689.z);
 platform(tower);
 lookout(tower);
 roofAndFlag(tower);
 rescueGear(tower);
 tower.finish().rotation.y=post689.yaw;
}
