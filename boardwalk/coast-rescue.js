// All dimensions in metres. Both buildings are static. Mack, the mission
// marker and his rotating nameplate still come from patrol515.
import {rentals,towerShift} from './beach.js?v=7f56554600';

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

// The kayak is racked on its gunwale. Bow rocker, chine, deck and rim
// share the same stations, so the two tapered ends stay closed.
function kayak(b,y,colour,trim){
 const stations=[[-1.59,.025],[-1.32,.071],[-.74,.135],[-.12,.16],[.57,.144],[1.24,.074],[1.59,.015]];
 function section([x,r]){
  const h=y+.047*x*x/2.53,d=.578;
  return [[x,h-r,d],[x,h-.75*r,d+.55*r],[x,h+.75*r,d+.55*r],[x,h+r,d],
          [x,h+.54*r,d-r],[x,h-.54*r,d-r]];
 }
 const sections=stations.map(section);
 for(let i=1;i<sections.length;i++){
  const a=sections[i-1],c=sections[i];
  for(let k=0;k<6;k++){
   const n=(k+1)%6;
   b.quad(a[k],c[k],c[n],a[n],k>2?trim:colour);
  }
 }
 for(const a of [sections[0],sections.at(-1)])
  for(let j=1;j<5;j++)b.tri(a[0],a[j],a[j+1],colour);
 // Recessed cockpit, coaming and the retaining straps.
 b.ball(-.082,y,.665,.426,.114,.031,trim,8);
 b.ball(-.082,y,.682,.361,.083,.023,'rubber:#203548',8);
 for(const s of sides){
  const x=s*.91;
  b.box(x,y+.018,.655,.054,.22,.023,blue);
  b.box(x,y+.018,.671,.065,.044,.012,brass);
 }
}

function board(b,x,z,lean,h,colour){
 const point=(v,w,d)=>[x+lean*v+w,1.06+v*h,z+d];
 const cut=[[0,.095],[.18,.151],[.52,.169],[.81,.124],[.955,.065],[1,0]];
 for(let i=1;i<cut.length;i++){
  const [v,w]=cut[i-1],[V,W]=cut[i];
  for(const s of sides){
   // Crown along the centre stringer and a fine ivory rail.
   const e=point(v,s*w,0),E=point(V,s*W,0);
   for(const f of sides){
    const a=point(v,s*w*.88,f*.031),A=point(V,s*W*.88,f*.031);
    b.quad(e,E,A,a,ivory);
    b.quad(a,A,point(V,0,f*.044),point(v,0,f*.044),i===3&&s===1?gold:colour);
   }
  }
 }
 for(const s of sides){
  b.quad(point(0,s*.095,0),point(0,s*.095*.88,.031),point(0,0,.044),point(0,0,0),colour);
  b.quad(point(0,s*.095,0),point(0,s*.095*.88,-.031),point(0,0,-.044),point(0,0,0),colour);
  const a=point(0,0,s*.043),c=point(.99,0,s*.043);
  beam(b,...a,...c,.013,.016,ivory);
  b.tri(point(.07,0,s*.044),point(.025,.012,s*.142),point(.172,0,s*.044),blue);
 }
}

// Striped canvas follows eight bent ribs. The scalloped skirt hangs
// clear of the counter and the boards rest behind it.
function parasol(b,x,z,c){
 const r=.467,y=2.17;
 b.tube(x,1,z,x,y+.05,z,.025,.019,pine);
 b.tube(x,1.025,z,x,1.116,z,.094,.063,iron);
 const p=(a,k,h)=>[x+Math.cos(a)*k*r,y+h,z+Math.sin(a)*k*r];
 for(let i=0;i<8;i++){
  const a=i*pi/4,A=a+pi/4,m=i%2?'fabric:#fff4cb':c;
  b.tri([x,y,z],p(a,.55,-.059),p(A,.55,-.059),m);
  b.quad(p(a,.55,-.059),p(a,1,-.17),p(A,1,-.17),p(A,.55,-.059),m);
  b.tri(p(a,1,-.17),p(a+pi/8,.924,-.26),p(A,1,-.17),m);
 }
 b.tube(x,y-.024,z,x,y+.053,z,.061,.029,brass);
}

function beachStand(kit){
 const b=kit.build('Beach Rentals',rentals.x,0,rentals.z);
 // A low board walk continues just past the kiosk on the walkable sand.
 for(let i=0;i<15;i++)b.box((i-7)*.266,.005,0,.258,.037,2.34,[pine,oak,'wood:#e5a964'][i%3]);
 b.box(0,.503,0,3.88,.947,.776,sea);
 b.box(0,.113,0,3.936,.143,.876,cedar);
 for(let i=0;i<18;i++)b.box((i-8.5)*.214,.541,0,.204,.743,.833,i%3?mint:sea);
 b.box(0,.947,0,3.968,.103,1.48,endgrain);
 b.box(0,1.02,0,4,.085,1.569,pine);
 for(const s of sides){
  // End posts and cantilever braces carry the overhanging gable.
  for(const f of sides){
   const x=s*1.903,z=f*.668;
   b.box(x,1.31,z,.136,2.56,.138,cedar);
   b.box(x,.18,z,.174,.312,.174,sea);
   b.box(x,1.136,z,.161,.138,.161,ivory);
   beam(b,x,2.17,z,x,2.566,f*1.027,.088,.088,oak);
  }
  b.box(s*1.903,2.554,0,.168,.138,2.169,oak);
  b.box(s*1.903,.529,0,.086,.738,1.34,blue);
  for(let i=-2;i<=2;i++)b.box(s*1.959,.529,i*.212,.044,.697,.197,sea);
  // Alternating ends keep both sides open for setting down a rental.
  for(const y of [1.171,1.781])b.box(s*1.451,y,s*.095,.887,.087,.096,oak);
  board(b,s*1.211,s*.204,-s*.093,1.443,s===1?orange:mint);
  board(b,s*1.606,s*.246,s*.064,1.343,s===1?sea:red);
  parasol(b,s*1.452,-s*.317,s===1?'fabric:#ff7356':'fabric:#ffb335');
  b.box(s*1.45,1.103,s*.239,.884,.093,.236,cedar);
  b.box(s*1.45,1.195,s*.37,.89,.067,.061,oak);
  // Slim carved ledger and striped canvas valance below the eaves.
  b.box(0,2.601,s*.936,4.416,.155,.123,cedar);
  for(let i=-8;i<=8;i++){
   const m=i%2?'fabric:#ff694b':'fabric:#fff3d0';
   b.box(i*.259,2.504,s*1.058,.26,.219,.032,m);
   b.tri([i*.259-.13,2.402,s*1.058],[i*.259,2.339,s*1.059],[i*.259+.13,2.402,s*1.058],m);
  }
  b.box(0,2.583,s*1.133,2.9,.54,.076,blue);
  b.sign('BEACH RENTALS',0,2.583,s*1.18,2.851,.489,'#124663','#fff6db',s>0?0:pi);
  for(const f of sides)b.box(f*1.451,2.582,s*1.14,.052,.506,.085,brass);
  const x=s*.782,z=s*.71;
  b.tube(x,2.598,z,x,2.267,z,.015,.015,iron,6);
  lamp(b,x,2.135,z);
  b.light(x,2.018,z,1.61,3.72);
 }
 // Two-tone stock racks and the working counter face both approaches.
 for(const s of sides){
  b.box(s*.91,.53,.455,.079,.85,.097,cedar);
  for(const y of [.165,.538])b.box(s*.91,y,.584,.092,.052,.346,oak);
 }
 kayak(b,.342,orange,ivory);
 kayak(b,.716,gold,red);
 b.sign('ATV   •   JET SKI',0,.553,-.434,2.509,.417,'#164764','#fff1cc',pi);
 b.sign('ATV   •   JET SKI',0,1.261,.325,1.535,.292,'#164764','#fff1cc');
 b.box(0,1.251,.291,1.574,.341,.052,blue);
 b.box(0,1.097,.269,1.589,.068,.156,oak);
 b.box(-.278,1.129,-.167,.558,.123,.377,iron);
 b.box(-.278,1.341,-.166,.545,.356,.074,blue,-.142);
 b.box(-.278,1.348,-.209,.49,.29,.016,'glass:#71e0dd',-.142);
 for(let i=0;i<3;i++)b.box(.418,1.086+i*.037,-.156,.442,.034,.28,[red,ivory,gold][i],0,i*.134);
 // Staggered courses of terracotta shingles over an exposed rafter roof.
 const roof=['shingle:#ee553d','shingle:#fc7951','shingle:#f46645','shingle:#e95139'];
 for(const s of sides){
  b.tri([s*1.981,2.594,-1.032],[s*1.981,2.594,1.032],[s*1.981,3.295,0],sea);
  for(let k=0;k<3;k++)b.box(s*1.999,2.752+k*.115,0,.032,.068,.807-k*.164,blue);
  for(const x of [-2.194,-1.33,-.441,.441,1.33,2.194])
   beam(b,x,3.285,0,x,2.568,s*1.11,.105,.129,oak);
  beam(b,0,3.339,0,0,2.603,s*1.134,4.435,.087,cedar);
  for(let i=0;i<4;i++){
   const z=i*.282,Z=z+.282,Y=3.39-i*.183,step=4.45/10;
   for(let j=0;j<10+i%2;j++){
    const x=Math.max(-2.225,-2.225+(j-.5*(i%2))*step),X=Math.min(2.225,-2.225+(j+1-.5*(i%2))*step);
    const a=[x,Y,s*z],c=[X,Y,s*z],d=[X,Y-.148,s*Z],e=[x,Y-.148,s*Z];
    b.quad(a,c,d,e,roof[(j+i*3+(i*j)%3)%4]);
    b.quad(e,d,[X,Y-.188,s*Z],[x,Y-.188,s*Z],'shingle:#be4233');
   }
  }
  for(const f of sides)beam(b,f*2.219,3.363,0,f*2.219,2.622,s*1.16,.113,.111,ivory);
 }
 b.box(0,3.399,0,4.58,.121,.149,orange);

 b.finish();
}

// Local z=0 is the front edge of the tower. Match the walking surface
// in land.js to the middle of each tread. The last rise meets Mack's deck.
function staircase(b){
 const run=3.62/10,rise=run*2/4.5;
 for(let i=0;i<10;i++){
  const y=(i+.5)*rise,z=-3.62+(i+.5)*run;
  b.box(0,y-.041,z,1.016,.082,run+.012,i%3?oak:pine);
  b.box(0,y-.021,z-run*.5,1.014,.042,.033,ivory);
 }
 for(const s of sides){
  const x=s*.506;
  beam(b,x,-.088,-3.58,x,1.562,.139,.067,.196,cedar);
  for(const u of [0,.334,.667,1]){
   const z=-3.557+3.593*u,y=(z+3.62)*2/4.5;
   b.box(x,y+.382,z,.059,1.043,.082,white);
   b.box(x,y+.935,z,.088,.077,.103,red);
  }
  for(const h of [.402,.858]){
   const mat=h>.5?red:ivory;
   beam(b,x,.029+h,-3.557,x,1.625+h,.036,.066,.074,mat);
   beam(b,x,1.625+h,.036,x,1.762+h,.161,.079,.074,mat);
  }
 }
}

function platform(b){
 const legs=[.426,3.032,5.738];
 for(const s of sides){
  for(const z of legs){
   const x=s*1.766;
   // A drift curls around the windward face of each stone footing.
   b.ball(x-.051*s,-.027,z,.428,.116,.363,'sand:#e4b976',9);
   b.ball(x+s*.232,.007,z-.17,.082,.063,.091,'stone:#bc9769',6);
   b.box(x,.109,z,.429,.232,.45,'stone:#ac9482');
   b.box(x,.926,z,.238,1.579,.238,oak);
   for(const y of [.291,1.306])b.box(x,y,z,.257,.094,.26,iron);
   b.box(x+s*.131,1.306,z,.026,.059,.062,brass);
  }
  for(let i=1;i<legs.length;i++){
   const z=legs[i-1],Z=legs[i];
   for(const f of sides){
    const x=s*(1.766+f*.162);
    beam(b,x,f===s?.269:1.399,z,x,f===s?1.399:.269,Z,.082,.164,f===1?cedar:oak);
   }
  }
  const z=s===1?5.738:.426;
  for(const f of sides)beam(b,-1.766,f===1?.279:1.394,z+s*f*.162,1.766,f===1?1.394:.279,z+s*f*.162,.082,.164,f===1?cedar:oak);
  b.box(s*1.766,1.487,3.067,.201,.194,6.102,cedar);
  b.box(s*2.045,1.644,3.067,.105,.169,6.075,ivory);
 }
 for(const z of [.095,1.622,3.067,4.514,6.036])b.box(0,1.634,z,4.167,.174,.142,cedar);
 for(let i=0;i<24;i++)b.box(0,1.761,(i+.5)*.255,4.192,.086,.249,[oak,pine,oak,'wood:#df9f5b'][i%4]);
 for(const z of [.022,6.103])b.box(0,1.648,z,4.19,.166,.042,red);
 // Rails terminate on either side of the stair opening. The deck stays
 // open at the centre in front of the guard and his mission prompt.
 for(const s of sides){
  const x=1.967*s;
  for(const z of [.161,1.696,3.066,4.44,5.964]){
   b.box(x,2.229,z,.108,.934,.108,white);
   b.box(x,2.656,z,.132,.094,.132,red);
  }
  for(const z of [.161,5.964])b.box(.541*s,2.223,z,.099,.922,.12,white);
  for(const y of [1.956,2.236,2.623]){
   const mat=y>2.6?red:ivory,h=y>2.6?.093:.058;
   b.box(x,y,3.062,.09,h,5.882,mat);
   b.box(s*1.236,y,.161,1.426,h,.089,mat);
   b.box(s*1.236,y,5.964,1.426,h,.089,mat);
  }
 }
 for(const y of [1.956,2.236,2.623])b.box(0,y,5.964,1.084,.089,.083,y>2.6?red:ivory);
 staircase(b);
}

// Four observation faces lean out over the sill. All share their corner
// coordinates. The sunlight streaks stay on the glass as the camera orbits.
function lookout(b){
 const z=3.242,sill=2.761,head=4.109,rx=1.246,rz=1.726;
 b.box(0,2.266,z,rx*2,.941,rz*2,ivory);
 for(let i=0;i<6;i++)b.box(0,1.908+i*.144,z,2.524,.131,3.491,i===3?red:white);
 b.box(0,1.877,z,2.593,.143,3.531,red);
 b.box(0,2.715,z,2.672,.105,3.654,oak);
 for(const s of sides){
  for(const t of sides)b.box(s*1.232,2.265,z+t*1.709,.129,.907,.129,cedar);
  // End wall and side wall. There is a safety stripe below the windows.
  for(const long of [false,true]){
   const N=long?4:3,d=long?rz:rx;
   const at=(u,v,off=0)=>{
    const h=sill+(head-sill)*v,l=u*(d+.195*v);
    return long?[s*(rx+.195*v+off),h,z+l]:[l,h,z+s*(rz+.195*v+off)];
   };
   for(let i=0;i<N;i++){
    const u=i*2/N-1,U=(i+1)*2/N-1;
    const pane=(p,q,a,c,m,off=0)=>{
     b.quad(at(p,a,off),at(q,a,off),at(q,c,off),at(p,c,off),m);
    };
    pane(u,U,0,.62,'glass:#3b8b9e');
    pane(u,U,.62,1,'glass:#215679');
    pane(u+.012,U-.012,.052,.089,'glass:#7bc7cc',.009);
    if(i%2===0){
     const h=u+.173;
     b.quad(at(h,.935,.012),at(h+.063,.935,.012),at(h-.083,.446,.012),at(h-.146,.446,.012),'glass:#9adce6');
    }
    if(i||!long)b.tube(...at(u,0,.008),...at(u,1,.008),.058,.05,white,5);
   }
   if(!long)b.tube(...at(1,0,.008),...at(1,1,.008),.058,.05,white,5);
   b.box(...at(0,.98),long?.097:2.973,.107,long?3.884:.097,ivory);
  }
  // Red lookout badges flanking the balcony.
  b.box(s*1.278,2.298,z,.074,.669,.736,red);
  b.box(s*1.321,2.298,z,.017,.489,.145,white);
  b.box(s*1.321,2.298,z,.017,.143,.506,white);
 }
 // Sliding door set behind Mack with a small brass grab handle.
 const f=z-rz;
 b.box(0,2.868,f-.101,.833,2.126,.202,sea);
 b.box(0,3.229,f-.207,.661,1.19,.019,'glass:#27536b');
 for(const x of [-.431,.431])b.box(x,2.89,f-.117,.076,2.146,.276,ivory);
 b.box(0,3.917,f-.121,.947,.133,.286,red);
 b.tube(.303,2.653,f-.27,.303,2.927,f-.27,.026,.026,brass);
 for(const y of [2.67,2.91])b.box(.303,y,f-.244,.048,.056,.077,brass);
 // Slim ledge sign on the ocean-facing side, away from Mack's label.
 b.box(0,2.339,6.044,2.073,.456,.064,red);
 b.sign('LIFEGUARD',0,2.339,6.085,2.011,.402,'#cc282c','#fff7de');
}

function lookoutRoof(b){
 const z=3.242;
 b.box(0,4.241,z,3.565,.146,4.558,cedar);
 for(const s of sides){
  // Exposed tails, fascia and a rolled drip edge beneath each hip.
  for(let i=-3;i<=3;i++)b.box(s*1.6,4.14,z+i*.573,.418,.134,.092,oak);
  for(let i=-2;i<=2;i++)b.box(i*.652,4.14,z+s*2.066,.094,.132,.497,oak);
  b.box(s*1.777,4.279,z,.119,.147,4.66,white);
  b.box(0,4.279,z+s*2.263,3.644,.147,.118,white);
  b.box(s*1.832,4.364,z,.106,.075,4.748,red);
  b.box(0,4.364,z+s*2.346,3.69,.075,.088,red);
  // Standing-seam panels meet the ridge at the two hip caps.
  const A=[s*1.879,4.385,z-2.377],B=[s*1.879,4.385,z+2.377];
  const C=[0,4.958,z+.498],D=[0,4.958,z-.498];
  b.quad(A,B,C,D,'metal:#e84036');
  b.tri([-1.879,4.385,z+s*2.377],[1.879,4.385,z+s*2.377],s===1?C:D,'metal:#fd5440');
  for(let j=-5;j<=5;j++){
   const a=j*.411,h=Math.max(0,Math.abs(a)-.498);
   beam(b,s*h,4.967-h*.305,z+a,s*1.882,4.394,z+a,.044,.036,red);
  }
  for(let j=-4;j<=4;j++){
   const x=j*.411,h=Math.abs(x);
   beam(b,x,4.967-h*.305,z+s*(.498+h),x,4.394,z+s*2.377,.044,.036,red);
  }
  for(const f of sides)b.tube(0,4.962,z+s*.498,f*1.879,4.387,z+s*2.377,.048,.039,red,6);
 }
 b.tube(0,4.967,z-.519,0,4.967,z+.519,.061,.061,red);
}

function flag(b){
 const x=-1.263,z=3.552;
 b.tube(x,4.471,z,x,5.936,z,.048,.032,ivory);
 b.ball(x,5.94,z,.066,.066,.066,brass,7);
 // Curved red-and-yellow swimming flag with a lifting trailing edge.
 const p=(i,v)=>[x+i*.288,5.839-.609*v+.074*Math.sin(i*1.59+v*.438)+i*i*.0018,z+.137*Math.sin(i*1.426+v*.39)];
 for(let i=0;i<6;i++)for(const v of [0,.5]){
  b.quad(p(i,v),p(i+1,v),p(i+1,v+.5),p(i,v+.5),v?'fabric:#ffd145':'fabric:#fb3b33');
 }
}

function rescueGear(b){
 // Straps and a grab line fitted around a classic thrown ring.
 const x=-1.307,y=2.289,z=.106;
 b.torus(x,y,z,.309,.084,orange,0,0,0,20);
 b.torus(x,y,z-.019,.407,.014,line,0,0,0,20);
 for(let j=0;j<4;j++){
  const a=j*pi/2+.785;
  b.box(x+.329*Math.cos(a),y+.329*Math.sin(a),z,.211,.101,.171,ivory,0,0,a);
 }
 // A rescue can hangs on the other rail beneath its coiled shoulder strap.
 const r=1.31;
 b.tube(r-.409,y,z,r+.409,y,z,.116,.101,red);
 for(const s of sides){
  b.tube(r+s*.398,y,z,r+s*.562,y,z,.113,.026,orange);
  b.tube(r+s*.27,y,z,r+s*.32,y,z,.12,.12,white);
  b.box(r+s*.153,y+.133,z,.042,.112,.068,red);
 }
 b.box(r,y+.186,z,.339,.042,.047,red);
 b.torus(r-.394,y-.2,z-.033,.136,.016,line,0,0,0,12);
 b.torus(r-.361,y-.211,z-.047,.122,.016,line,0,0,0,12);
 for(const s of sides){
  const x=s*1.095;
  b.tube(x,3.864,1.052,x,4.214,1.052,.016,.016,iron,6);
  lamp(b,x,3.735,1.052);
  b.light(x,3.57,.947,1.77,4.2);
 }

}

export function buildRescue(kit){
 beachStand(kit);
 const tower=kit.build('Lifeguard Shack',-20+towerShift[0],0,12.21+towerShift[1]);
 platform(tower);
 lookout(tower);
 lookoutRoof(tower);
 flag(tower);
 rescueGear(tower);
 tower.finish();
}
