// The three starboard shops use the same metre origins as gameplay. Local
// +Z is always the aisle. The outside faces of all rear walls end at -2.50.
import {market149,trainer149} from './layout.js?v=0728212e06';
import {counter} from './dock.js?v=7f56554600';

const pi=Math.PI,sides=[-1,1];
const oak='wood:#ba7243',pine='wood:#f9c582',cedar='wood:#9b5538',bark='wood:#684332',
 sand='paint:#fff2cb',brass='metal:#ffc465',bronze='metal:#ba7b41',gun='metal:#30475b',
 chrome='metal:#daede8',copper='metal:#ed8545',cord='rope:#f4c891',lit='glow:#ffe496',
 navy='paint:#14384f',sea='paint:#08777b',mint='paint:#46c7ab',teal='paint:#099997',
 cherry='paint:#e34742',tomato='paint:#ff704d',sky='paint:#65bbda',gold='paint:#ffc244',
 sail='fabric:#fff1d7',rubber='rubber:#243045',glass='glass:#79d5ed';

function board(b,title,x,y,z,w,h,bg,turn=0){
 const c=Math.cos(turn),s=Math.sin(turn);
 const beam=(u,v,d,W,H,D,m)=>b.box(x+c*u+s*d,y+v,z-s*u+c*d,W,H,D,m,0,turn);
 beam(0,0,-.055,w+.067,h+.074,.101,bark);
 for(const side of sides)beam(0,side*(h/2+.011),-.026,w+.087,.033,.041,brass);
 b.sign(title,x,y,z,w,h,bg,'#fff5cf',turn)
}
// Enamel letters set directly into the nameplate and wayfinding signs.
// These short cast letters use the existing metal tile, no extra textures.
const cast={
 P:['11110','10001','10001','11110','10000','10000','10000'],
 I:['11111','00100','00100','00100','00100','00100','11111'],
 F:['11111','10000','10000','11110','10000','10000','10000'],
 S:['01111','10000','10000','01110','00001','00001','11110'],
 H:['10001','10001','10001','11111','10001','10001','10001'],
 N:['10001','11001','11001','10101','10011','10011','10001'],
 G:['01111','10000','10000','10111','10001','10001','01110']
};
function enamel(b,label,x,y,z,size,turn=0){
 const c=Math.cos(turn),s=Math.sin(turn);
 const point=(u,v)=>[x+c*u*size,y+v*size,z-s*u*size];
 for(let i=0;i<label.length;i++)for(let j=0;j<7;j++){
  const bits=cast[label[i]][j];
  for(let k=0;k<5;k++)if(bits[k]==='1'){
   const u=7*(i-label.length/2)+k+1,v=2.5-j;
   let n=1;while(bits[k+n]==='1')n++;
   b.quad(point(u,v),point(u+n,v),point(u+n,v+1),point(u,v+1),brass);k+=n-1
  }
 }
}

function lamp(b){
 b.tube(0,.111,0,0,.236,0,.016,.016,bronze,5);
 b.tube(0,.091,0,0,.161,0,.117,.037,gun,8);
 b.tube(0,.078,0,0,.101,0,.116,.118,brass,8);
 b.tube(0,-.083,0,0,.081,0,.069,.079,lit,8);
 for(const s of sides)b.box(.08*s,0,0,.014,.195,.024,gun);
 b.tube(0,-.121,0,0,-.079,0,.056,.094,bronze,8)
}
function wall(b,w,h,tints){
 // Solid timber backing and proper clapboards on both sides. Keep the
 // handrail clear on the ocean side and bake the shadow from the core.
 b.caster(true);
 b.box(0,h/2,-2.402,w-.084,h,.144,tints[0]);
 b.caster(false);
 const n=Math.round(h/.196),pitch=h/n;
 for(let j=0;j<n;j++){
  const tint=tints[j%tints.length],y=(j+.5)*pitch;
  b.box(0,y,-2.484,w-.074,pitch-.006,.032,tint);
  b.box(0,y,-2.318,w-.106,pitch-.006,.032,tint)
 }
 for(const x of [-1,0,1])b.box(x*(w*.5-.149),h/2,-2.291,.079,h,.036,oak)
}
function counterTop(b,w,depth,y){
 b.caster(true);
 b.box(0,y-.088,-depth*.5,w,.156,depth,cedar);
 b.caster(false);
 const pitch=depth/Math.ceil(depth/.161);
 for(let j=0;j<depth/pitch-.1;j++)
  b.box(0,y-.016,-(j+.5)*pitch,w,.032,pitch-.005,j%3?pine:oak);
 b.box(0,y-.081,-.008,w,.027,.016,brass)
}
function picket(b,w,h,tint,accent){
 b.caster(true);b.box(0,h*.5,-.241,w-.122,h,.292,navy);b.caster(false);
 const n=Math.floor(w/.176),pitch=(w-.179)/n;
 for(let j=0;j<n;j++)
  b.box(pitch*(j+.5-n/2),h/2,-.078,pitch-.008,h-.014,.064,j%2?tint:accent);
 b.box(0,.079,-.08,w-.062,.147,.121,navy);
 b.box(0,.165,-.051,w-.043,.034,.081,brass)
}

// PIP'S TRADING POST
// A flared copper hip roof around a row of amber clerestory windows.
function tradingRoof(b){
 const tier=(w,d,y)=>[[-w,y,-1.25+d],[w,y,-1.25+d],[w,y,-1.25-d],[-w,y,-1.25-d]];
 const a=tier(1.76,1.231,2.694),c=tier(1.377,.831,3.124),e=tier(1.444,.863,3.371),f=tier(1.149,.565,3.602);
 b.caster(true);
 b.box(0,2.626,-1.25,3.543,.136,2.465,navy);
 b.box(0,3.244,-1.25,2.764,.239,1.667,navy);
 for(let j=0;j<4;j++){
  const k=(j+1)%4;
  b.quad(a[j],a[k],c[k],c[j],j%2?'shingle:#166e73':'shingle:#20a199');
  b.quad(e[j],e[k],f[k],f[j],copper)
 }
 b.quad(...f,copper);b.caster(false);
 for(let j=0;j<4;j++){
  const k=(j+1)%4;
  for(const [u,v] of [[a,c],[e,f]])b.tube(...u[j],...v[j],.018,.017,brass,6);
  b.tube(...f[j],...f[k],.021,.021,brass,6)
 }
 for(const s of sides){
  for(let j=-4;j<=4;j++)b.box(j*.282,3.244,-1.25+s*.836,.258,.153,.017,j%2?lit:glass);
  for(let j=-2;j<=2;j++)b.box(s*1.385,3.244,-1.25+j*.282,.021,.153,.254,lit);
  b.box(0,3.361,-1.25+s*.841,2.848,.047,.039,brass);
  b.box(s*1.721,2.661,-1.25,.108,.039,2.498,brass);
  b.box(0,2.661,-1.25+s*1.229,3.516,.039,.036,brass);
  board(b,'PIER SUPPLY',s*1.774,2.433,-1.25,2.077,.356,'#0a3a54',s*pi/2)
 }
 // Four curved segments per stripe, with a weighted scalloped hem.
 const point=(i,j)=>[-1.638+i*3.276/13,2.711-.198*(j/4)**2,-.44+.417*j/4];
 for(let i=0;i<13;i++){
  const m=i%2?sail:'fabric:#24bea6';
  for(let j=0;j<4;j++)b.quad(point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1),m);
  const hem=k=>[-1.638+(i+k/6)*3.276/13,2.453-.063*Math.sin(k*pi/6),-.023];
  b.quad(point(i,4),point(i+1,4),hem(6),hem(0),m);
  for(let j=0;j<6;j++)b.tri(hem(0),hem(j),hem(j+1),m);
  if(i%2===0)b.ball(hem(3)[0],2.471,-.021,.024,.024,.018,lit,6)
 }
 board(b,'PIER SUPPLY',0,2.996,-.021,3.071,.539,'#0a3a54');
 for(const s of sides)b.box(1.337*s,2.94,-.227,.068,.51,.272,cedar)
}
function parcel(b){
 b.box(0,.146,0,.295,.292,.28,cherry);
 b.box(0,.255,0,.313,.058,.307,tomato);
 b.box(0,.15,0,.048,.306,.321,sand);
 b.box(0,.298,0,.321,.022,.053,sand);
 for(const s of sides)b.ball(s*.05,.338,0,.063,.035,.033,brass,6)
}
function radio(b,x,y,z){
 b.box(x,y,z,.719,.419,.276,navy);
 b.box(x,y,z+.142,.694,.387,.016,mint);
 b.box(x,y+.318,z,.442,.042,.051,navy);
 for(const s of sides){
  b.box(x+s*.201,y+.256,z,.042,.131,.051,navy);
  b.box(x+s*.217,y-.221,z,.093,.024,.178,rubber);
  const p=x+s*.196;
  b.tube(p,y,z+.148,p,y,z+.171,.141,.14,brass,14);
  b.tube(p,y,z+.172,p,y,z+.197,.126,.121,rubber,14);
  b.tube(p,y,z+.198,p,y,z+.19,.079,.11,gun,12);
  b.ball(p,y,z+.198,.049,.049,.018,chrome,8)
 }
 b.box(x,y,z+.154,.093,.209,.022,navy);
 for(let i=-2;i<=2;i++)b.box(x,y+.039*i,z+.169,i?.056:.074,.023,.021,i?lit:tomato);
 b.tube(x-.213,y+.19,z-.081,x-.324,y+.54,z-.081,.015,.007,chrome,5);
 for(let i=-1;i<=1;i++)b.tube(x+.077*i,y+.202,z+.084,x+.077*i,y+.238,z+.084,.024,.027,i?brass:cherry,7)
}
function stock(b){
 radio(b,-1.082,1.269,-.276);
 const x=1.071,z=-.359;
 b.tube(x,1.038,z,x,1.097,z,.332,.317,navy,16);
 b.tube(x,1.096,z,x,1.526,z,.202,.252,navy,16);
 b.tube(x,1.113,z,x,1.221,z,.215,.226,cherry,16);
 b.tube(x,1.511,z,x,1.548,z,.256,.252,brass,16);
 b.ball(x,1.171,z+.224,.052,.055,.021,brass,8);
 // Shelves behind the gull carry parcels, tin cans and folded towels.
 for(const s of sides){
  const X=s*1.062;
  for(const y of [1.408,1.962]){
   b.box(X,y,-1.901,1.089,.068,.799,oak);
   b.box(X,y,-1.504,1.115,.037,.034,brass);
   for(const t of sides)b.box(X+.407*t,y-.092,-2.084,.056,.407,.045,cedar,.98)
  }
  for(let j=0;j<3;j++)b.repeat('Ribboned parcels',X+.342*(j-1),s<0?1.442:1.996,-1.704,.05*(j-1),parcel,j===1?1.06:.926);
  for(let j=0;j<3;j++){
   const u=X+.329*(j-1),tint=[gold,teal,cherry][j];
   if(s===1){
    b.tube(u,1.442,-1.717,u,1.754,-1.717,.12,.12,tint,10);
    for(const y of [1.462,1.743])b.tube(u,y,-1.717,u,y+.017,-1.717,.124,.124,brass,10);
    b.box(u,1.61,-1.596,.118,.096,.018,sand)
   }else{
    for(let k=0;k<3;k++)b.box(u,2.052+k*.106,-1.723,.296,.101,.393,k===1?sail:tint)
   }
  }
 }
}
function tradingPost(kit){
 const b=kit.build('Pier Supply • Pip’s trading post',market149.x,2,market149.z);
 wall(b,3.542,2.613,[sea,teal,sea]);
 picket(b,3.55,.879,sea,teal);
 counterTop(b,3.549,2.393,1.036);
 for(const s of sides){
  b.box(s*1.671,.48,-1.271,.106,.877,2.306,sea);
  for(let j=0;j<12;j++)b.box(s*1.724,.504,-.162-j*.191,.057,.764,.185,j%2?teal:sea);
  b.box(s*1.725,.119,-1.263,.072,.176,2.362,navy);
  for(const z of [-.123,-2.377]){
   b.box(s*1.656,1.336,z,.157,2.583,.153,navy);
   for(const y of [.127,1.129,2.391,2.506])b.box(s*1.656,y,z,.202,.072,.194,brass)
  }
  b.box(s*1.484,2.361,-.125,.076,.535,.075,oak,0,0,s*.802);
  b.repeat('Pip’s cabin lanterns',s*1.495,2.09,-.276,0,lamp,1.039);
  for(let i=-1;i<=1;i++)b.box(s*1.13,.489+i*.093,-.047,i?.491:.669,.036,.044,brass)
 }
 b.box(0,.517,-.039,1.203,.534,.059,navy);
 for(const y of [.291,.742])b.box(0,y,-.013,1.145,.027,.021,brass);
 enamel(b,'PIP',0,.517,-.005,.046);
 stock(b);tradingRoof(b);
 const group=b.finish();group.rotation.y=market149.yaw;return group
}

// ROSIE'S KENNEL
function paw(b){
 b.ball(0,-.056,0,.143,.091,.034,brass,9);
 for(const s of sides){
  b.ball(s*.064,.094,0,.047,.071,.032,brass,7);
  b.ball(s*.167,.023,0,.042,.06,.031,brass,7)
 }
}
function kennelRoof(b){
 const ridge=3.598,edge=2.724,half=1.598;
 const pitch=Math.atan2(ridge-edge,half),run=Math.hypot(ridge-edge,half);
 b.caster(true);
 for(const s of sides){
  b.box(s*half*.5,(ridge+edge)/2,-1.252,run,.076,2.478,'shingle:#ef5740',0,0,-s*pitch);
  b.tri([-half,edge,-1.25+1.122*s],[half,edge,-1.25+1.122*s],[0,ridge,-1.25+1.122*s],mint)
 }
 b.caster(false);
 b.box(0,edge-.049,-1.25,3.176,.117,2.446,navy);
 b.box(0,ridge+.018,-1.252,.145,.131,2.483,cherry);
 for(const s of sides){
  b.box(1.547*s,2.707,-1.25,.113,.158,2.475,cherry);
  for(let j=0;j<8;j++)b.box(s*1.559,2.628,-.186-j*.3,.113,.141,.087,oak);
  for(const d of sides){
   const z=-1.25+d*1.181;
   b.box(s*half*.5,(ridge+edge)*.5,z,run,.133,.114,sand,0,0,-s*pitch);
   b.box(s*(half*.5-.061),(ridge+edge)*.5-.096,z,run-.175,.052,.101,cherry,0,0,-s*pitch)
  }
  // The copper ridge paw sits in a round, recessed medallion.
  b.tube(0,3.255,-1.25+s*1.122,0,3.255,-1.25+s*1.17,.245,.245,brass,18);
  b.tube(0,3.255,-1.25+s*1.168,0,3.255,-1.25+s*1.193,.212,.212,navy,18);
  b.repeat('Kennel paw seals',0,3.25,-1.25+s*1.203,s>0?0:pi,paw,.86);
  for(const x of [.415,.619,.817]){
   const h=.367-(x-.415)*.51;
   b.box(s*x,2.776+h*.5,-.104,.079,h,.035,sea)
  }
 }
 board(b,'PET TRAINER',0,2.679,-.011,2.624,.48,'#076f69');
 for(const s of sides){
  board(b,'PET TRAINER',1.635*s,2.367,-1.258,1.943,.348,'#076f69',s*pi/2);
  for(const z of [-.46,-2.061])b.box(s*1.541,2.541,z,.089,.198,.072,brass)
 }
}
function kennelRack(b){
 // Peg rack with woven leads. Each one curves round a spindle and
 // finishes in a folded loop with a brass snap.
 b.box(0,2.183,-2.237,2.793,.205,.074,oak);
 const tints=['fabric:#d84141','fabric:#ffd05e','fabric:#35bfea','fabric:#ff7794'];
 for(let i=0;i<4;i++){
  const x=-1.194+.254*i,y=2.182,h=1.342+.114*(i%3),t=tints[i];
  b.tube(x,y,-2.227,x,y,-2.109,.031,.039,brass,7);
  b.torus(x,y,-2.151,.067,.018,t,0,0,0,10);
  b.box(x+.041,(y+h)/2,-2.149,.043,y-h,.036,t);
  b.box(x-.038,.5*(y+h+.115),-2.149,.033,y-h-.115,.036,t);
  b.torus(x-.038,h+.113,-2.15,.036,.009,brass,0,0,0,8);
  b.box(x+.041,h,-2.153,.056,.061,.044,brass)
 }
 for(const s of sides)b.repeat('Kennel paw seals',s*1.006,.737,-2.256,0,paw,1.211);
 // Collar cubbies and toy shelves on the opposite side.
 for(const y of [1.097,1.517,1.941])b.box(.924,y,-2.086,.919,.065,.435,pine);
 for(const x of [.457,1.399])b.box(x,1.513,-2.113,.056,.903,.386,cedar);
 for(let j=0;j<3;j++){
  const x=.641+j*.289;
  for(let i=0;i<2;i++){
   const y=1.176+i*.118;
   b.tube(x,y,-2.029,x,y+.091,-2.029,.119,.119,tints[(i+j)%4],12);
   b.box(x,y+.044,-1.911,.074,.06,.019,brass)
  }
  b.ball(x,1.681,-2.043,.124,.124,.124,tints[(j+1)%4],9);
  b.torus(x,1.681,-2.043,.12,.011,sand,0,.433,0,12)
 }
}
function biscuit(b){
 b.box(0,0,0,.212,.052,.046,'paint:#ffe5aa');
 for(const x of [-.101,.101])for(const y of [-.025,.025])
  b.ball(x,y,0,.034,.038,.024,'paint:#ffe5aa',6)
}
function kennel(kit){
 const b=kit.build('Pet Trainer • Rosie’s kennel',trainer149.x,2,trainer149.z);
 wall(b,3.239,2.691,[teal,mint,mint]);
 kennelRoof(b);
 // Keep the complete demonstration floor open for the shepherd's
 // sit, spin, jump and eat poses at x=.65, z=-.42.
 b.box(0,.012,-1.171,2.839,.024,2.331,'rubber:#107171');
 for(const s of sides){
  b.box(0,.026,-1.171+s*1.096,2.698,.006,.034,gold);
  b.box(s*1.337,.026,-1.171,.034,.006,2.161,gold);
  for(const z of [-.133,-2.344]){
   b.box(s*1.509,1.346,z,.165,2.67,.161,oak);
   for(const y of [.178,2.376])b.box(s*1.509,y,z,.202,.293,.205,sea);
   for(const y of [.062,.331,2.221,2.513])b.box(s*1.509,y,z,.212,.047,.209,brass)
  }
  b.box(1.523*s,.231,-1.245,.08,.337,2.259,sea);
  for(let j=0;j<8;j++){
   const z=-.321-.26*j;
   b.box(1.55*s,.32,z,.089,.578,.199,sand);
   b.box(1.559*s,.627,z,.091,.144,.144,sand,.785)
  }
  b.box(1.579*s,.242,-1.239,.078,.113,2.247,mint);
  b.repeat('Training yard lanterns',s*1.29,2.076,-.155,0,lamp,1.006);
  b.box(s*1.371,2.326,-.159,.255,.045,.078,gun);
  b.box(s*1.511,2.321,-.047,.123,.041,.047,brass);
  for(let j=0;j<4;j++)b.ball(s*1.509,.511+j*.441,-.055,.031,.031,.032,lit,6)
 }
 // An open counter on Rosie's left holds a ceramic biscuit jar, low
 // enough to keep the handler's hand signal visible from the aisle.
 b.box(-1.144,.453,-.351,.392,.898,.579,sea);
 for(let j=0;j<3;j++)b.box(-1.276+j*.134,.441,-.056,.129,.732,.053,j%2?mint:teal);
 b.box(-1.144,.084,-.318,.456,.112,.624,navy);
 b.box(-1.144,.896,-.347,.509,.101,.681,pine);
 b.box(-1.144,.833,-.344,.496,.034,.665,brass);
 b.repeat('Kennel paw seals',-1.144,.477,-.026,0,paw,.78);
 b.tube(-1.148,.944,-.38,-1.148,1.218,-.38,.117,.153,tomato,12);
 b.tube(-1.148,1.211,-.38,-1.148,1.265,-.38,.163,.127,sand,12);
 b.ball(-1.148,1.269,-.38,.038,.033,.038,brass,7);
 b.repeat('Dog biscuits',-1.148,1.091,-.237,0,biscuit,.721);
 for(const x of [-.287,.286])b.repeat('Dog biscuits',x,2.174,-2.151,0,biscuit,1.36);
 kennelRack(b);
 const group=b.finish();group.rotation.y=trainer149.yaw;return group
}

// MARLOW'S BAIT SHED
// A sprung, standing-seam barrel roof with a curved hardwood fascia.
function barrelRoof(b){
 const p=(j,z,offset=0)=>{const t=(j-7)*pi/22;return [1.604*Math.sin(t),1.395+1.604*Math.cos(t)+offset,z]};
 b.caster(true);
 for(let j=0;j<14;j++){
  const m=j%3?'metal:#1b6f83':'metal:#269196';
  b.quad(p(j,-2.496),p(j+1,-2.496),p(j+1,.058),p(j,.058),m);
  b.quad(p(j,-2.496,-.066),p(j+1,-2.496,-.066),p(j+1,.058,-.066),p(j,.058,-.066),navy)
 }
 b.caster(false);
 for(let j=0;j<=14;j++)b.tube(...p(j,-2.498),...p(j,.06),.018,.018,gun,5);
 for(const z of [-2.458,.021]){
  for(let j=0;j<14;j++){
   b.tri([0,2.224,z],p(j,z,-.042),p(j+1,z,-.042),sea);
   b.tube(...p(j,z),...p(j+1,z),.032,.032,brass,6);
   b.tube(...p(j,z,-.081),...p(j+1,z,-.081),.04,.04,cedar,6)
  }
 }
 board(b,'BAIT & TACKLE',0,2.464,.066,2.446,.447,'#083755');
 // An illuminated cutout on the crown, facing the walkway.
 b.ball(.052,2.807,.049,.163,.069,.012,lit,10);
 b.tri([-.077,2.807,.056],[-.216,2.862,.056],[-.216,2.747,.056],brass);
 b.ball(.134,2.817,.06,.014,.013,.005,navy,7)
}
function landingNet(b){
 // Diamond mesh clipped to the circular hoop. Flat woven ribbons use
 // two triangles per strand, with the handle behind the mesh.
 b.tube(0,-1.132,-.021,0,-.236,-.021,.027,.024,oak,7);
 b.tube(0,-.382,-.021,0,-.233,-.021,.033,.033,bronze,7);
 b.torus(0,0,0,.259,.016,pine,0,0,0,18);
 for(let i=-4;i<=4;i++){
  const d=.052*i,w=Math.sqrt(.259**2-d*d);
  for(const s of sides){
   const p=(x,y)=>[(x-y)*.707,s*(y+x)*.707,-.009];
   b.quad(p(-w,d-.004),p(w,d-.004),p(w,d+.004),p(-w,d+.004),cord)
  }
 }
}
function rod(b){
 b.tube(0,0,0,0,1.552,0,.015,.005,gun,6);
 b.tube(0,0,0,0,.389,0,.024,.022,pine,7);
 b.tube(0,.192,.042,0,.192,.111,.068,.068,navy,10);
 b.tube(0,.192,.11,0,.192,.125,.049,.049,brass,10);
 b.tube(0,.192,.125,.045,.149,.164,.011,.011,chrome,5);
 b.ball(.043,.142,.167,.017,.017,.017,rubber,6);
 for(const y of [.509,.832,1.153,1.49]){
  b.tube(0,y,0,0,y+.034,0,.016,.016,copper,6);
  b.torus(.022,y+.017,0,.012,.005,chrome,pi/2,0,0,7)
 }
}
function tackleTin(b){
 b.box(0,.085,0,.451,.161,.269,navy);
 b.box(0,.181,0,.47,.049,.283,tomato);
 for(const s of sides){
  b.box(s*.149,.143,.141,.045,.076,.018,brass);
  b.box(s*.098,.229,0,.025,.054,.027,gun)
 }
 b.box(0,.253,0,.214,.023,.029,gun)
}
function markerBuoy(b){
 // Cork float, painted bands, and a single hanging rope.
 b.tube(0,-.211,0,0,.391,0,.013,.011,cord,6);
 b.tube(0,-.16,0,0,-.083,0,.041,.083,tomato,8);
 b.tube(0,-.083,0,0,-.009,0,.083,.084,sand,8);
 b.tube(0,-.009,0,0,.041,0,.084,.076,tomato,8);
 b.tube(0,.041,0,0,.129,0,.076,.026,sand,8);
 b.tube(0,.13,0,0,.149,0,.026,.024,brass,8)
}
function baitShed(kit){
 const b=kit.build('Bait & Tackle • Marlow’s shed',counter.x,2,counter.z);
 wall(b,2.782,2.296,[cedar,oak,cedar]);
 barrelRoof(b);
 // Preserve the original badge plane at +.044 and 1.04 m counter top.
 picket(b,2.79,.887,sea,teal);
 counterTop(b,2.796,.66,1.04);
 b.box(0,.54,-.014,.832,.697,.081,navy);
 for(const s of sides){
  for(let j=-1;j<=1;j++)b.box(s*.784,.54+j*.078,-.034,j?.344:.536,j?.019:.028,.046,brass);
  b.tube(s*1.129,.54,-.047,s*1.129,.54,.004,.064,.057,brass,10);
  for(const z of [-.136,-2.352]){
   const x=s*1.257;
   b.box(x,1.18,z,.137,2.339,.149,oak);
   for(const y of [.146,.963,2.093,2.214])b.box(x,y,z,.179,.071,.186,brass);
   for(let j=0;j<3;j++)b.box(x,1.314+.037*j,z,.153,.032,.166,cord)
  }
  b.box(s*1.248,.549,-1.349,.093,.983,2.119,cedar);
  for(let j=0;j<11;j++)b.box(s*1.307,.509,-.224-j*.204,.043,.944,.197,j%2?sea:teal);
  b.box(s*1.254,.979,-1.323,.213,.122,2.15,pine);
  b.box(s*1.267,.124,-1.251,.19,.172,2.321,navy);
  b.box(s*1.345,.567,-1.241,.072,.422,1.915,navy);
  for(const y of [.371,.757])b.box(s*1.382,y,-1.241,.013,.029,1.919,brass);
  enamel(b,'FISHING',s*1.389,.561,-1.241,.036,s*pi/2);
  b.repeat('Bait shed lanterns',s*1.095,1.966,-.114,0,lamp,.829);
  b.box(s*1.146,2.153,-.119,.201,.051,.074,gun);
  b.box(s*1.247,2.192,-1.256,.101,.089,2.259,oak);
  for(let i=0;i<3;i++){
   const k=1.047-i*.158;
   b.repeat('Painted lobster floats',s*1.248,2.162-.388*k,-1.943+i*.194,0,markerBuoy,k)
  }
 }
 // Raised service floor and a three-rod rack behind Marlow's opposite
 // shoulder. A second row of tackle boxes goes below the landing net.
 b.box(0,.135,-1.49,2.41,.27,1.78,oak);
 for(const y of [.641,1.392])b.box(-.771,y,-2.167,.701,.087,.203,pine);
 for(let j=0;j<3;j++)b.repeat('Cork handled rods',-.973+.197*j,.668,-2.038,0,rod,1-.029*j);
 b.box(-.771,1.387,-2.01,.72,.055,.069,brass);
 b.box(.642,.869,-2.064,1.093,.068,.44,pine);
 for(const x of [.382,.902])b.repeat('Latched tackle boxes',x,.908,-2.027,0,tackleTin,.955);
 b.repeat('Landing nets',-.149,2.009,-2.197,0,landingNet,.947);
 b.repeat('Landing nets',.935,1.777,-2.197,0,landingNet,.793);
 b.repeat('Latched tackle boxes',-.358,1.04,-.229,.077,tackleTin,.856);
 // A rope coil and a bucket of vivid cork floats at either end.
 for(const s of sides){
  const x=s*.903;
  b.tube(x,1.04,-.33,x,1.307,-.33,.112,.148,navy,12);
  b.tube(x,1.292,-.33,x,1.334,-.33,.159,.159,brass,12);
  for(let j=-1;j<=1;j++){
   const u=x+.104*j,h=j?1.476:1.578;
   b.tube(x,1.211,-.33,u,h+.051,-.33,.009,.006,cord,5);
   b.ball(u,h,-.33,.036,.069,.036,j?tomato:sand,8);
   b.tube(u,h-.026,-.33,u,h-.008,-.33,.037,.038,j?sand:cherry,8)
  }
 }
 for(let i=0;i<3;i++)b.torus(.394,1.063+i*.039,-.285,.147,.023,cord,pi/2,0,0,13);
 b.box(.394,1.11,-.138,.047,.119,.042,sea);
 const group=b.finish();group.rotation.y=-pi/2;return group
}

export function buildCounters(kit){
 return [tradingPost(kit),kennel(kit),baitShed(kit)]
}
