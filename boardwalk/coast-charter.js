import {ripples} from './coast-boats.js';
import {coastalKit} from './coast-kit.js';
import {moor,hullWidth,repairPoint,wheelhouse} from './fishing-route5166.js?v=18cdd21ccb';
const tau=Math.PI*2;
// Charter fishing launch. Ring stations follow the same taper and
// waterline used by walking and swimming. Static fittings share the shore atlas.
export function charterBoat(scene){
 const {stern,bow,x,height:H}=moor;
 const kit=scene[Symbol.for('boardwalk.shoreKit')]||coastalKit(scene);
 const b=kit.build('Fishing launch · Starling',x);
 const sea='paint:#15868d',ink='paint:#15384e',cream='paint:#fff3ce',brass='metal:#de9e45',
  steel='metal:#bdccd0',signal='paint:#f16939';
 const pole=(a,c,r,tint,n=8)=>b.tube(...a,...c,r,r,tint,n);
 function rope(a,c,sag,r=.023){
  let last=a;
  for(let i=1;i<=7;i++){
   const t=i/7,next=a.map((v,k)=>v+(c[k]-v)*t-(k===1?sag*4*t*(1-t):0));
   pole(last,next,r,'rope:#e5c994',5);last=next
  }
 }
 b.caster(false);
 // The hull clears the end of the timber finger. Only the removable
 // boarding plate bridges the opening. The tour approach stays at x=−55.
 const start=moor.pierEnd-.285,length=stern+.205-start;
 b.box(-.26,H+.007,start+length*.5,1.603,.042,length,steel);
 for(let i=0;i<9;i++)b.box(-.26,H+.036,start+(i+.5)*length/9,1.564,.016,length/9-.021,teak);
 for(const side of [-1.095,.551]){
  pole([side,H,stern-.04],[side,1.52,stern-.04],.073,ink);
  pole([side,1.45,stern-.04],[side,1.54,stern-.04],.088,brass)
 }
 // Marine stripe, rub rail, flared topside, chine and keel.
 const sections=[stern,stern+.85,stern+2.21,bow-2.913,bow-2.51,bow-2,bow-1.57,bow-1.09,bow-.72,bow-.382,bow-.147,bow-.05,bow];
 for(const s of [-1,1]){
  const ring=z=>{
   const w=s*hullWidth(z),rise=Math.max(0,z-(bow-2.32))*.076;
   return [[0,-.62,z],[w*.74,-.37,z],[w*.91,.028,z],[w*.918,.12,z],[w*.978,.47,z],[w*.99,.594,z],
    [w,.72,z],[w*1.02,H+.055+rise,z],[w*1.02,H+.143+rise,z],[w*.93,H+.143+rise,z],[w*.93,H,z]]
  };
  for(let i=1;i<sections.length;i++){
   const z=sections[i-1],Z=sections[i],a=ring(z),c=ring(Z);
   b.caster(true);
   [ink,ink,signal,sea,cream,sea,cream,ink,brass,cream].forEach((color,k)=>b.quad(a[k],c[k],c[k+1],a[k+1],color));
   b.caster(false);
   // Thin stanchions and handrail leave the bow open for the cast.
   for(const lift of [.35,.664]){
    const point=(p)=>[p[0]*.982,p[1]+lift,p[2]];
    const p=point(a[8]),q=point(c[8]);
    pole(p,q,lift>.4?.032:.018,steel);
    if(lift>.4&&(i<5||i%2===0))pole(a[8],p,.035,steel)
   }
  }
  for(const z of [stern,bow]){
   const pts=ring(z);
   for(let k=0;k<7;k++)b.quad([0,pts[k][1],z],pts[k],pts[k+1],[0,pts[k+1][1],z],k===2?signal:k===4?cream:sea)
  }
 }
 b.caster(true);
 // Cambers cut to the hull stations, with narrow dark caulk seams.
 for(let i=0;i<28;i++){
  const z=stern+(bow-stern)*i/28,q=z+(bow-stern)/28;
  for(const [a,c,tint] of [[z,q-.011,['wood:#d59a64','wood:#e1ad73','wood:#daa36b'][i%3]],[q-.011,q,'wood:#714222']]){
   const u=hullWidth(a)*.956,v=hullWidth(c)*.956;
   b.quad([-u,H,a],[-v,H,c],[v,H,c],[u,H,a],tint)
  }
 }
 b.caster(false);
 for(const s of [-1,1]){
  // Cleats, mooring ropes, paired cylindrical fenders and stern bench boxes.
  const u=1.416*s;
  if(s<0)b.box(u-.064,H+.174,69.15,.647,.348,1.16,cream);
  for(const z of [stern+1.45,stern+2.92]){
   const h=1.963*s;
   pole([h,.942,z],[h,1.09,z],.04,steel);
   pole([h,1.09,z-.16],[h,1.09,z+.16],.038,steel);
   rope([h,1.09,z],[2.088*s,.725,z],.036,.015);
   b.repeat('Charter fenders',2.088*s,.102,z,0,f=>{
    f.tube(0,.068,0,0,.57,0,.107,.107,cream);
    for(const y of [.053,.571]){
     f.tube(0,y-.031,0,0,y+.031,0,.11,.11,ink);
     f.ball(0,y,0,.092,.055,.092,cream,8)
    }
   })
  }
  // A ring buoy fixed to each aft quarter.
  b.repeat('Charter life rings',2.015*s,1.254,stern+.808,0,f=>{
   f.torus(0,0,0,.345,.068,signal,0,Math.PI/2,0,20);
   for(let j=0;j<4;j++){
    const a=tau*j/4+.71;
    f.box(0,.345*Math.cos(a),.345*Math.sin(a),.141,.145,.114,cream,a)
   }
  })
 }
 // Centered bow roller and outboard fairleads.
 for(const s of [-1,1])pole([.134*s,H+.165,bow],[.134*s,H+.211,bow+.135],.039,steel);
 pole([-.134,H+.211,bow+.135],[.134,H+.211,bow+.135],.069,ink);
 wheelHouse(b);tackle(b);
 const boat=b.finish();
 ripples(boat,sections.map(z=>[z,hullWidth(z)*.916]));
 return {boat,repairPoint,...repairKit(kit,boat)}
}

const teak='wood:#ca8041',sea='paint:#15868d',ink='paint:#143c54',cream='paint:#fff5d8',
 brass='metal:#e6ac4e',steel='metal:#d6dee2',glass='glass:#6aa9b7',line='rope:#e4c58d',
 scarlet='paint:#ed4738',lit='glow:#ffd277',sides=[-1,1];
function wheelHouse(b){
 const [left,right,a,c]=wheelhouse,L=left-moor.x,R=right-moor.x;
 const x=(L+R)/2,z=(a+c)/2,w=R-L,d=c-a;
 // Port-side pilot station. The after face stays open to the helm and
 // captain's instruments, with a raked wraparound windscreen facing sea.
 b.caster(true);
 b.box(x,1.306,c-.05,w,.892,.11,cream);
 b.box(R-.043,1.305,z,.092,.892,d,cream);
 b.box(x,2.981,z,w+.211,.144,d+.278,cream);
 b.caster(false);
 for(const side of sides){
  const u=side>0?R:L;
  b.box(u,1.826,a,.082,1.962,.094,ink);
  b.box(u,2.295,z,.09,1.234,.093,cream);
  for(const q of [z-.309,z+.309]){
   if(side>0||q>z)b.box(u,2.318,q,.033,1.054,.554,glass)
  }
  b.box(u,1.714,z,.094,.11,d,teak);
  b.box(u,2.876,z,.079,.092,d,ink);
  b.box(u,2.291,c+.063,.098,1.185,.095,cream,.124);
  b.box(x+.342*side,2.303,c+.073,.612,1.053,.05,glass,.124);
  b.box(u,2.934,a-.127,.14,.086,.114,lit);
  b.box(u,3.086,z+.062,.114,.084,.244,side>0?scarlet:'paint:#26c479')
 }
 b.box(x,2.306,c+.07,.078,1.197,.086,cream,.124);
 b.box(x,1.694,c,w+.036,.137,.086,ink);
 for(const y of [1.086,1.161])b.box(x,y,c+.019,w-.037,.041,.054,sea);
 b.box(x,3.064,z,w+.249,.067,d+.311,sea);
 b.box(x,3.127,z,w+.138,.089,d+.175,cream);
 b.box(x,2.843,a-.016,w+.123,.153,.161,sea);
 for(let j=0;j<4;j++)b.box(x,2.812,z-.504+j*.339,w,.068,.057,teak);
 // Compact radar dome, VHF aerial and masthead light.
 b.tube(x,3.15,z,x,3.279,z,.249,.271,ink,10);
 b.tube(x,3.269,z,x,3.435,z,.286,.274,cream,10);
 b.ball(x,3.424,z,.267,.079,.267,cream,10);
 b.tube(R-.169,3.162,a+.145,R-.168,4.012,a-.051,.027,.013,steel,6);
 b.tube(R-.169,3.16,a+.145,R-.169,3.318,a+.124,.041,.042,ink,6);
 b.ball(R-.168,4.012,a-.051,.044,.043,.044,lit,6);
 // Pedestal, pressure gauges, lever and a six-spoke varnished wheel.
 b.box(x,1.257,c-.239,w-.147,.772,.424,sea);
 b.box(x,1.649,c-.346,w-.059,.161,.581,ink,-.218);
 for(const side of sides){
  const u=x+side*.263;
  b.tube(u,1.678,c-.636,u,1.678,c-.664,.108,.109,brass,10);
  b.tube(u,1.678,c-.664,u,1.678,c-.672,.082,.082,cream,10);
  b.box(u,1.697,c-.678,.008,.082,.011,scarlet,0,0,side*.56)
 }
 b.box(x,1.804,c-.39,.373,.236,.092,ink);
 b.box(x,1.807,c-.444,.324,.18,.019,lit);
 b.tube(x,1.445,c-.425,x,1.591,c-1.063,.086,.079,steel);
 b.torus(x,1.591,c-1.035,.311,.029,teak,.141,0,0,24);
 for(let j=0;j<6;j++){
  const v=Math.sin(j*tau/6),u=Math.cos(j*tau/6);
  b.tube(x,1.591,c-1.035,x+.343*u,1.591+.343*v,c-1.035+.048*v,.018,.014,brass,6);
  b.ball(x+.342*u,1.591+.343*v,c-1.035+.048*v,.024,.024,.024,teak,6)
 }
 b.tube(x,1.591,c-1.06,x,1.591,c-1.109,.076,.063,brass);
 b.tube(x+.48,1.644,c-.544,x+.484,1.84,c-.781,.021,.024,steel);
 b.ball(x+.484,1.84,c-.781,.062,.062,.062,scarlet,8)
}
function tackle(b){
 for(const s of sides){
  b.repeat('Deck coils',s*1.353,.895,72.241,s*.471,p=>{
   for(let i=0;i<5;i++)p.torus(0,0,0,.106+i*.048,.025,line,Math.PI/2,0,0,16);
   p.tube(-.023,.031,.121,.41,.06,-.139,.026,.026,line,5);
   p.tube(.41,.06,-.139,.445,.056,-.26,.026,.026,line,5)
  });
  for(const z of [70.376,71.453]){
   b.repeat('Gunwale rod holders',s*1.836,1.018,z,s<0?Math.PI:0,p=>{
    p.box(0,0,0,.21,.061,.193,ink);
    p.tube(0,0,0,.145,.317,0,.061,.061,steel,7);
    p.tube(.136,.298,0,.16,.337,0,.084,.084,brass,7);
    p.tube(.16,.338,0,.162,.34,0,.06,.06,ink,7)
   })
  }
 }
}
function repairKit(kit,boat){
 const {x,y,z}=repairPoint,b=kit.build('StarlingToolbox',x,y,z);
 b.caster(false);
 b.box(0,.039,0,.71,.091,1.016,ink);
 for(const s of sides){
  b.box(s*.321,.191,0,.062,.318,.993,scarlet);
  b.box(0,.191,s*.459,.623,.319,.075,scarlet);
  b.box(s*.324,.321,0,.069,.036,1.016,lit);
  b.box(0,.321,s*.468,.703,.036,.081,lit);
  b.box(.363,.203,s*.327,.051,.235,.086,brass)
 }
 // Offset screwdriver, spanner and a hammer inside the repair tray.
 b.box(0,.205,0,.587,.07,.832,ink);
 b.box(.162,.266,0,.064,.052,.573,steel);
 for(const s of sides)b.torus(.162,.269,s*.329,.063,.017,steel,Math.PI/2,0,0,8);
 b.box(-.138,.287,.023,.059,.055,.542,teak);
 b.box(-.138,.292,.303,.213,.082,.078,steel);
 b.tube(0,.265,-.317,0,.265,.177,.017,.017,steel,6);
 b.tube(0,.265,.089,0,.265,.274,.052,.048,scarlet,6);
 const toolbox=b.finish();toolbox.position.x-=moor.x;boat.add(toolbox);
 const t=kit.build('StarlingLid',x,y+.362,z-.513);t.caster(false);
 t.box(0,.047,.513,.755,.116,1.045,scarlet);
 for(const s of sides){
  t.box(s*.321,.109,.513,.041,.026,.99,lit);
  t.box(0,.111,.513+s*.468,.68,.026,.056,lit);
  t.box(.367,.036,.513+s*.328,.048,.082,.082,brass)
 }
 // Crossed tools in raised enamel and a grip on the outer face.
 t.box(0,.144,.513,.057,.031,.472,lit,0,.74);
 t.box(.159,.149,.684,.201,.046,.064,lit,0,.74);
 t.box(0,.144,.513,.063,.034,.452,cream,0,-.736);
 t.torus(-.148,.146,.682,.061,.022,cream,Math.PI/2,0,0,8);
 t.torus(.148,.146,.345,.062,.021,cream,Math.PI/2,0,0,8);
 for(const side of sides)t.box(.394,.034,.513+side*.148,.116,.071,.051,ink);
 t.box(.448,.038,.513,.06,.071,.336,ink);
 const lid=t.finish();lid.position.set(0,.362,-.513);toolbox.add(lid);
 return {toolbox,lid}
}
